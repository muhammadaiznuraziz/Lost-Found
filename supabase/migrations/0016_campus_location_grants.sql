-- =========================================================
-- 0016 — GRANT TULIS UNTUK ADMIN PADA CAMPUS_LOCATIONS
-- =========================================================
-- 0006_fix_grants.sql hanya memberi `select` pada campus_locations untuk
-- anon/authenticated. Policy RLS `locations_admin_write` sudah mengizinkan
-- admin menulis, tetapi GRANT dasar tabel belum ada sehingga admin mendapat
-- "permission denied for table campus_locations" saat CRUD lokasi/pin.
--
-- RLS tetap membatasi: hanya user dengan public.is_admin() = true yang bisa
-- insert/update/delete.

grant insert, update, delete on public.campus_locations to authenticated;

-- Anon hanya perlu membaca (halaman publik /peta, pencarian, formulir).
revoke insert, update, delete on public.campus_locations from anon;

-- Pastikan sequence identity untuk insert tersedia bagi role aplikasi.
grant usage, select on all sequences in schema public to authenticated;
