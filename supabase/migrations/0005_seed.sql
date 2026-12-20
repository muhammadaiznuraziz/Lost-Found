-- Lost&Found — data referensi awal.

insert into public.categories (name, slug, description)
values
  ('Elektronik', 'elektronik', 'Ponsel, laptop, charger, earphone, dan perangkat elektronik lain.'),
  ('Dompet dan Uang', 'dompet-uang', 'Dompet, tas kecil, uang tunai, dan kartu.'),
  ('Kartu Identitas', 'kartu-identitas', 'KTM, KTP, SIM, dan kartu identitas lain.'),
  ('Tas', 'tas', 'Tas punggung, tas jinjing, tas laptop, dan sejenisnya.'),
  ('Alat Tulis', 'alat-tulis', 'Buku, pulpen, alat gambar, dan perlengkapan belajar.'),
  ('Pakaian', 'pakaian', 'Jaket, kemeja, kaos, dan pakaian lain.'),
  ('Aksesori', 'aksesori', 'Jam tangan, gelang, cincin, kacamata, dan aksesori lain.'),
  ('Kunci', 'kunci', 'Kunci kendaraan, kunci kamar, dan gantungan kunci.'),
  ('Lainnya', 'lainnya', 'Barang yang belum masuk kategori lain.')
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description;

insert into public.campus_locations (name, building, description, latitude, longitude)
values
  ('Perpustakaan Pusat', 'Gedung A', 'Area baca, ruang diskusi, dan lobi perpustakaan.', -6.7533000, 108.5135000),
  ('Gedung Fakultas Teknik', 'Gedung B', 'Ruang kelas dan lobi fakultas teknik.', -6.7540000, 108.5150000),
  ('Laboratorium Komputer', 'Gedung C', 'Laboratorium komputer lantai 2 dan 3.', -6.7545000, 108.5140000),
  ('Kantin Kampus', 'Area Terbuka', 'Kantin utama dan area makan bersama.', -6.7525000, 108.5120000),
  ('Area Parkir Utama', 'Area Terbuka', 'Parkir motor dan mobil dekat gerbang utama.', -6.7520000, 108.5130000),
  ('Auditorium', 'Gedung D', 'Aula serbaguna dan ruang seminar.', -6.7550000, 108.5160000),
  ('Masjid Kampus', 'Area Terbuka', 'Masjid dan area wudu kampus.', -6.7515000, 108.5110000),
  ('Gedung Layanan Terpadu', 'Gedung E', 'Titik penyerahan barang temuan dan layanan administrasi.', -6.7530000, 108.5130000)
on conflict (name) do update
set building = excluded.building,
    description = excluded.description,
    latitude = excluded.latitude,
    longitude = excluded.longitude;

-- =========================================================
-- PROMOSI ADMIN
-- =========================================================
-- Daftarkan akun admin lewat halaman /registrasi terlebih dahulu,
-- lalu jalankan perintah berikut dengan email admin kampus:
--
--   update public.profiles
--   set role = 'ADMIN'
--   where email = 'admin@kampus.ac.id';
--
-- Jangan pernah mengubah role dari metadata pendaftaran pengguna.
