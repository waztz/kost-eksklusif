# Kost Eksklusif

Platform kost: katalog kamar publik, reservasi, survei, pembayaran transfer manual (verifikasi pemilik), kuitansi, dan laporan kerusakan.

Stack: Node.js + Express (backend, REST + JWT), MySQL 8 (skema di `database/schema.sql`), HTML/CSS/JavaScript (frontend di `public/`, tanpa build).

## Instalasi

1. Pastikan MySQL 8.0 (skema memakai collation `utf8mb4_0900_ai_ci`, tidak tersedia di MariaDB). Buat database: jalankan `database/schema.sql` di MySQL Workbench (atau `mysql -u root -p < database/schema.sql`).
2. Salin `.env.example` menjadi `.env`, lalu isi `DB_PASSWORD` dan `JWT_SECRET`.
3. Pasang dependensi: `npm install`
4. Buat akun pemilik: `npm run seed -- wazznxz126@gmail.com Fawwaz123.@! "Pak Fawwaz"`
   (ini juga membuat profil kost dasar, daftar fasilitas, dan 12 kamar contoh (blok A–D) jika tabel kamar masih kosong. Ubah atau hapus kamar contoh melalui menu Kamar & tarif.)
5. Cek koneksi database: `npm run cek-db` (menampilkan versi MySQL dan memastikan semua tabel tersedia).
6. Jalankan: `npm start`, lalu buka http://localhost:3000. Server berhenti dengan pesan jelas bila database tidak dapat dihubungi.
7. (Opsional) Data contoh untuk melihat seluruh alur: `npm run seed-demo -- wazznxz126@gmail.com Fawwaz123.@! "Pak Fawwaz"` (jalankan setelah server aktif).
8. Untuk AKUN pengguna pencari dan Penghuni bisa di buat secara mandiri untuk demo,di buat setelah server aktif
9. langkah- langkahnya ( daftar akun-> login)

## Alur

- Pencari: daftar → jelajahi katalog → ajukan reservasi/survei → tunggu persetujuan pemilik → unggah bukti transfer → verifikasi pemilik → reservasi Terkonfirmasi, kamar Terisi, sewa aktif.
- Penghuni: masuk dengan peran Penghuni (hanya jika ada sewa aktif); melihat tagihan, membayar, dan melapor kerusakan.
- Pemilik: mengelola reservasi, survei, pembayaran, kamar & tarif, penghuni, laporan, dan profil kost (termasuk rekening).

## Catatan

- Kode OTP lupa password dicetak ke konsol server (belum ada layanan email).
- Bukti pembayaran dan foto laporan disimpan di `uploads/` (bukan folder publik) dan hanya dapat diakses pengunggah atau pemilik. Batas 2 MB, format JPG/PNG/PDF.
- Logika transaksi (kunci `FOR UPDATE`, cek reservasi aktif, verifikasi pembayaran) mengikuti catatan implementasi di skema SQL.
- Data rekening di profil kost adalah placeholder sampai diisi pemilik.
