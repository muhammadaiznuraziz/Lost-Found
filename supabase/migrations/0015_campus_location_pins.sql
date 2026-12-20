-- =========================================================
-- 0015 — PIN LOKASI PADA DENAH KAMPUS
-- =========================================================
-- Menambahkan informasi kampus dan koordinat pin pada denah SVG
-- (public/kampus/kampus2.svg, viewBox 1536 x 990) sehingga admin bisa
-- menempatkan lokasi langsung di atas peta.
--
-- Jalankan file ini di Supabase SQL Editor atau lewat `supabase db push`.
-- Aplikasi tetap bisa dibuka sebelum migrasi dijalankan, tetapi fitur pin
-- akan dinonaktifkan sampai kolom-kolom di bawah tersedia.

alter table public.campus_locations
  add column if not exists campus smallint not null default 2,
  add column if not exists pin_x numeric(8, 2),
  add column if not exists pin_y numeric(8, 2),
  add column if not exists updated_at timestamptz not null default now();

-- Nomor kampus yang valid: 1, 2, atau 3.
alter table public.campus_locations
  drop constraint if exists campus_locations_campus_check;
alter table public.campus_locations
  add constraint campus_locations_campus_check
  check (campus between 1 and 3);

-- Pin harus lengkap: X dan Y diisi bersama, atau keduanya kosong.
alter table public.campus_locations
  drop constraint if exists campus_locations_pin_pair_check;
alter table public.campus_locations
  add constraint campus_locations_pin_pair_check
  check ((pin_x is null) = (pin_y is null));

-- Rentang koordinat mengikuti viewBox denah Kampus 2 (1536 x 990).
alter table public.campus_locations
  drop constraint if exists campus_locations_pin_range_check;
alter table public.campus_locations
  add constraint campus_locations_pin_range_check
  check (
    (pin_x is null and pin_y is null)
    or (
      pin_x between 0 and 1536
      and pin_y between 0 and 990
    )
  );

create index if not exists campus_locations_campus_active_idx
  on public.campus_locations (campus, is_active);

-- Jaga kolom updated_at tetap akurat saat admin mengubah lokasi.
drop trigger if exists campus_locations_set_updated_at on public.campus_locations;
create trigger campus_locations_set_updated_at
before update on public.campus_locations
for each row execute function public.set_updated_at();

comment on column public.campus_locations.campus is
  'Nomor kampus UMC: 1 (Tuparev), 2 (Watubelah), 3 (Pengembangan).';
comment on column public.campus_locations.pin_x is
  'Koordinat X pin pada denah SVG kampus (viewBox 1536 x 990).';
comment on column public.campus_locations.pin_y is
  'Koordinat Y pin pada denah SVG kampus (viewBox 1536 x 990).';

-- Data lama: tandai semua lokasi yang sudah ada sebagai Kampus 2 karena
-- denah yang tersedia saat ini adalah denah Kampus 2. Admin dapat
-- memindahkannya lewat halaman /admin/lokasi.
update public.campus_locations
set campus = 2
where campus is null;
