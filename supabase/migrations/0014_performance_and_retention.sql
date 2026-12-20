-- =========================================================
-- MIGRATION 0014: PERFORMA QUERY & PENJAGA UKURAN DATA
-- =========================================================
-- Tujuan:
-- 1. Pencarian teks (ilike) memakai indeks trigram, bukan seq scan.
-- 2. Indeks komposit mengikuti pola query daftar/filter yang dipakai app.
-- 3. Indeks parsial mendukung view item_report_status.
-- 4. Notifikasi tiap pengguna dibatasi (hanya yang sudah dibaca & lama)
--    sehingga tabel tidak terus membengkak.
-- 5. Fungsi prune_old_data() untuk membersihkan data lama (opsional via cron).
-- 6. Policy SELECT laporan memakai (select auth.uid()) agar initplan
--    dievaluasi sekali per statement, bukan per baris.

-- ---------------------------------------------------------
-- 1. Trigram untuk pencarian ilike
-- ---------------------------------------------------------
create extension if not exists pg_trgm;

create index if not exists item_reports_item_name_trgm_idx
  on public.item_reports using gin (item_name gin_trgm_ops);
create index if not exists item_reports_report_number_trgm_idx
  on public.item_reports using gin (report_number gin_trgm_ops);
create index if not exists item_reports_description_trgm_idx
  on public.item_reports using gin (description_public gin_trgm_ops);

-- ---------------------------------------------------------
-- 2. Indeks komposit query daftar & filter
-- ---------------------------------------------------------
create index if not exists item_reports_status_created_idx
  on public.item_reports (report_status, created_at desc);
create index if not exists item_reports_status_type_created_idx
  on public.item_reports (report_status, report_type, created_at desc);
create index if not exists item_reports_status_category_created_idx
  on public.item_reports (report_status, category_id, created_at desc);
create index if not exists item_reports_status_location_created_idx
  on public.item_reports (report_status, location_id, created_at desc);

create index if not exists claims_status_created_idx
  on public.claims (claim_status, created_at desc);
create index if not exists handovers_status_created_idx
  on public.handovers (handover_status, created_at desc);
create index if not exists report_flags_report_created_idx
  on public.report_flags (report_id, created_at desc);

-- ---------------------------------------------------------
-- 3. Indeks parsial pendukung view item_report_status
-- ---------------------------------------------------------
create index if not exists handovers_completed_report_idx
  on public.handovers (item_report_id)
  where handover_status = 'COMPLETED';

create index if not exists claims_active_report_idx
  on public.claims (item_report_id)
  where claim_status in ('PENDING', 'IN_REVIEW');

create index if not exists claims_approved_report_idx
  on public.claims (item_report_id)
  where claim_status = 'APPROVED';

-- ---------------------------------------------------------
-- 4. Policy SELECT laporan: initplan sekali per query
--    (definisi sama dengan 0012, hanya auth.uid() dibungkus subselect)
-- ---------------------------------------------------------
drop policy if exists "reports_select_visible" on public.item_reports;
create policy "reports_select_visible"
on public.item_reports for select
to anon, authenticated
using (
  report_status = 'ACTIVE'
  or user_id = (select auth.uid())
  or public.is_admin()
  or (
    report_status <> 'REJECTED'
    and public.owns_referenced_report(id)
  )
);

drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
on public.notifications for select
to authenticated
using (user_id = (select auth.uid()) or public.is_admin());

-- ---------------------------------------------------------
-- 5. Batasi notifikasi per pengguna (maks 100 terbaru; unread dipertahankan)
-- ---------------------------------------------------------
create or replace function public.trim_user_notifications()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.notifications
  where user_id = new.user_id
    and read_at is not null
    and id not in (
      select id
      from public.notifications
      where user_id = new.user_id
      order by created_at desc, id desc
      limit 100
    );
  return null;
end;
$$;

revoke execute on function public.trim_user_notifications() from public, anon, authenticated;

drop trigger if exists notifications_trim_per_user on public.notifications;
create trigger notifications_trim_per_user
after insert on public.notifications
for each row execute function public.trim_user_notifications();

-- ---------------------------------------------------------
-- 6. Pembersihan data lama (retensi)
--    Jalankan manual atau via pg_cron, contoh:
--      select cron.schedule('prune-lostfound', '0 3 * * 0',
--        $$select * from public.prune_old_data(90, 180)$$);
-- ---------------------------------------------------------
create or replace function public.prune_old_data(
  p_notification_days integer default 90,
  p_audit_days integer default 180
)
returns table (deleted_notifications bigint, deleted_audit_logs bigint)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_notifications bigint;
  v_audit bigint;
begin
  if coalesce(p_notification_days, 0) < 1 or coalesce(p_audit_days, 0) < 1 then
    raise exception 'Batas hari minimal 1.';
  end if;

  delete from public.notifications
  where read_at is not null
    and created_at < now() - make_interval(days => p_notification_days);
  get diagnostics v_notifications = row_count;

  delete from public.audit_logs
  where created_at < now() - make_interval(days => p_audit_days);
  get diagnostics v_audit = row_count;

  return query select v_notifications, v_audit;
end;
$$;

revoke all on function public.prune_old_data(integer, integer)
  from public, anon, authenticated;
grant execute on function public.prune_old_data(integer, integer)
  to service_role;
