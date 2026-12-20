-- =========================================================
-- MIGRATION 0017: LOKASI MANUAL ("LAINNYA") PADA LAPORAN
-- =========================================================
-- Pengguna dapat memilih opsi "Lainnya" pada lokasi kejadian lalu
-- menuliskan nama lokasinya sendiri. Saat itu `location_id` dikosongkan
-- dan teks lokasi disimpan di `location_other`.

alter table public.item_reports
  add column if not exists location_other text;

alter table public.item_reports
  alter column location_id drop not null;

alter table public.item_reports
  drop constraint if exists item_reports_location_required;

alter table public.item_reports
  add constraint item_reports_location_required
  check (
    location_id is not null
    or (
      location_other is not null
      and length(btrim(location_other)) > 0
    )
  );

comment on column public.item_reports.location_other is
  'Nama lokasi manual ketika pengguna memilih opsi "Lainnya" pada lokasi kejadian.';

-- Grants kolom baru (grant insert/select/update di tabel ini berbasis kolom).
grant select (location_other) on public.item_reports to anon, authenticated;
grant insert (location_other) on public.item_reports to authenticated;
grant update (location_other) on public.item_reports to authenticated;
