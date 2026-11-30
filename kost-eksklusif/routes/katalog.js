const router = require('express').Router();
const pool = require('../db');
const { httpErr } = require('../lib/util');

// Katalog publik dengan filter (memakai view v_katalog_kamar)
router.get('/katalog', async (req, res) => {
  const { status, tipe, jenis, min, max } = req.query;
  const fasilitas = [].concat(req.query.fasilitas || []);
  let sql = 'SELECT * FROM v_katalog_kamar WHERE 1 = 1';
  const p = [];
  if (status) { sql += ' AND status_kamar = ?'; p.push(status); }
  if (tipe) { sql += ' AND tipe_kamar = ?'; p.push(tipe); }
  if (jenis) { sql += ' AND jenis_kamar = ?'; p.push(jenis); }
  if (min) { sql += ' AND tarif_bulanan >= ?'; p.push(Number(min)); }
  if (max) { sql += ' AND tarif_bulanan <= ?'; p.push(Number(max)); }
  for (const f of fasilitas) {
    sql += ` AND id_kamar IN (SELECT kf.id_kamar FROM kamar_fasilitas kf
             JOIN fasilitas f ON f.id_fasilitas = kf.id_fasilitas WHERE f.nama_fasilitas = ?)`;
    p.push(f);
  }
  sql += ' ORDER BY nomor_kamar';
  const [rows] = await pool.query(sql, p);
  res.json(rows);
});

router.get('/katalog/:id', async (req, res) => {
  const [[k]] = await pool.query(
    `SELECT k.*, ko.nama_kost, ko.alamat_lengkap, ko.tautan_peta, ko.peraturan
     FROM kamar k JOIN kost ko ON ko.id_kost = k.id_kost
     WHERE k.id_kamar = ? AND k.status_kamar <> 'Nonaktif'`,
    [req.params.id]
  );
  if (!k) throw httpErr(404, 'Kamar tidak ditemukan');
  const [foto] = await pool.query(
    'SELECT path_foto, teks_alternatif FROM foto_kamar WHERE id_kamar = ? ORDER BY adalah_utama DESC, urutan, id_foto',
    [k.id_kamar]
  );
  const [fas] = await pool.query(
    `SELECT f.nama_fasilitas FROM kamar_fasilitas kf JOIN fasilitas f ON f.id_fasilitas = kf.id_fasilitas WHERE kf.id_kamar = ?`,
    [k.id_kamar]
  );
  const daftar = fas.map((f) => f.nama_fasilitas);
  res.json({ ...k, foto, fasilitas: daftar, daftar_fasilitas: daftar.join(', ') });
});

// Profil publik (tanpa data rekening)
router.get('/kost', async (req, res) => {
  const [[k]] = await pool.query('SELECT nama_kost, alamat_lengkap, tautan_peta, deskripsi, peraturan FROM kost ORDER BY id_kost LIMIT 1');
  // Kontak publik diambil dari akun pemilik (telepon dan email), agar skema database tidak perlu berubah
  const [[pemilik]] = await pool.query(
    "SELECT no_telepon, email FROM pengguna WHERE peran = 'Pemilik' ORDER BY id_pengguna LIMIT 1"
  );
  res.json({ ...(k || {}), kontak: pemilik ? { telepon: pemilik.no_telepon, email: pemilik.email } : null });
});

router.get('/fasilitas', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM fasilitas ORDER BY nama_fasilitas');
  res.json(rows);
});

module.exports = router;
