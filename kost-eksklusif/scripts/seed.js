// Pemakaian: npm run seed -- <email> <password (min 8)> ["Nama Pemilik"]
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../db');

(async () => {
  const [email, password, nama = 'Pemilik Kost'] = process.argv.slice(2);
  if (!email || !password || password.length < 8) {
    console.log('Pemakaian: npm run seed -- <email> <password min 8> ["Nama Pemilik"]');
    process.exit(1);
  }
  const hash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO pengguna (nama_lengkap, email, no_telepon, password_hash, peran, persetujuan_data, tgl_persetujuan_data)
     VALUES (?, ?, '081234567890', ?, 'Pemilik', 1, NOW())`,
    [nama, email.toLowerCase(), hash]
  );
  await pool.query(
    `INSERT INTO kost (nama_kost, alamat_lengkap, peraturan)
     SELECT 'Kost Eksklusif', 'Jl. Contoh No. 1, Jakarta Selatan', 'Jaga kebersihan kamar dan area bersama.
Hormati ketenangan serta privasi penghuni lain.
Laporkan kerusakan melalui layanan penghuni.'
     FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM kost)`
  );
  for (const f of ['Wi-Fi', 'AC', 'Kamar mandi dalam', 'Kasur', 'Lemari', 'Meja', 'TV', 'Kulkas']) {
    await pool.query('INSERT IGNORE INTO fasilitas (nama_fasilitas) VALUES (?)', [f]);
  }
  const [[kostRow]] = await pool.query('SELECT id_kost FROM kost ORDER BY id_kost LIMIT 1');
  const [[{ jumlahKamar }]] = await pool.query('SELECT COUNT(*) AS jumlahKamar FROM kamar');
  if (jumlahKamar === 0) {
    // Data contoh agar katalog tidak kosong (12 kamar, blok A-D). Ubah atau hapus melalui menu Kamar & tarif.
    const statusContoh = { 'A-02': 'Terisi', 'B-02': 'Terisi', 'C-02': 'Terisi', 'A-03': 'Dipesan' };
    const fasilitasContoh = ['AC', 'Wi-Fi', 'Kamar mandi dalam'];
    let jumlah = 0;
    for (const blok of ['A', 'B', 'C', 'D']) {
      for (let n = 1; n <= 3; n++) {
        const nomor = `${blok}-0${n}`;
        const deluxe = (blok === 'B' || blok === 'D') && n !== 2;
        const tipe = deluxe ? 'Deluxe' : 'Standar';
        const tarif = deluxe ? (n === 1 ? 1850000 : 2300000) : (n === 1 ? 1500000 : 1850000);
        const jenis = blok === 'D' ? 'Putri' : 'Campur';
        const status = statusContoh[nomor] || 'Tersedia';
        const [r] = await pool.query(
          `INSERT INTO kamar (id_kost, nomor_kamar, tipe_kamar, jenis_kamar, deskripsi, tarif_bulanan, status_kamar)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [kostRow.id_kost, nomor, tipe, jenis, `Kamar ${tipe.toLowerCase()} ${jenis.toLowerCase()} dengan fasilitas lengkap.`, tarif, status]
        );
        await pool.query(
          `INSERT IGNORE INTO kamar_fasilitas (id_kamar, id_fasilitas)
           SELECT ?, id_fasilitas FROM fasilitas WHERE nama_fasilitas IN (?)`,
          [r.insertId, fasilitasContoh]
        );
        jumlah++;
      }
    }
    console.log(`${jumlah} kamar contoh ditambahkan.`);
  }
  console.log('Akun pemilik dibuat untuk', email, '— profil kost dan fasilitas dasar siap.');
  process.exit(0);
})().catch((e) => {
  console.error('Gagal:', e.message);
  process.exit(1);
});
