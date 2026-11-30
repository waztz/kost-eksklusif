// Cek koneksi ke MySQL dan kelengkapan skema. Jalankan: npm run cek-db
require('dotenv').config();
const pool = require('../db');

const WAJIB = ['pengguna', 'kost', 'kamar', 'reservasi', 'sewa', 'tagihan', 'pembayaran', 'kuitansi', 'laporan_kerusakan', 'v_katalog_kamar'];

(async () => {
  try {
    const [[{ versi }]] = await pool.query('SELECT VERSION() AS versi');
    console.log(`Terhubung ke MySQL ${versi} di ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 3306}`);
    const [rows] = await pool.query('SHOW FULL TABLES WHERE Table_type IN ("BASE TABLE","VIEW")');
    const ada = new Set(rows.map((r) => Object.values(r)[0]));
    const hilang = WAJIB.filter((t) => !ada.has(t));
    if (hilang.length) {
      console.error('Skema belum lengkap. Tabel/view yang hilang:', hilang.join(', '));
      console.error('Jalankan: mysql -u <user> -p < database/schema.sql');
      process.exitCode = 1;
    } else {
      const [[{ kamar }]] = await pool.query('SELECT COUNT(*) AS kamar FROM kamar');
      console.log(`Skema lengkap (${ada.size} tabel/view). Jumlah kamar: ${kamar}.`);
    }
  } catch (err) {
    console.error('Gagal terhubung ke database:', err.code || err.message);
    console.error('Periksa DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, dan DB_NAME di file .env.');
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
