const router = require('express').Router();
const pool = require('../db');
const { auth } = require('../middleware');
const { httpErr, uploader, kodeBaru } = require('../lib/util');

const PENGHUNI = auth('Penghuni');
const upLaporan = uploader('laporan', ['image/jpeg', 'image/png']);

router.get('/sewa', PENGHUNI, async (req, res) => {
  const [[s]] = await pool.query(
    `SELECT s.*, k.nomor_kamar, k.tipe_kamar, k.jenis_kamar
     FROM sewa s JOIN kamar k ON k.id_kamar = s.id_kamar
     WHERE s.id_pengguna = ? AND s.status_sewa = 'Aktif' LIMIT 1`,
    [req.user.id]
  );
  if (!s) throw httpErr(404, 'Tidak ada masa tinggal aktif');
  res.json(s);
});

// Laporan milik penghuni, lengkap dengan riwayat tindak lanjut dari pemilik
router.get('/laporan', PENGHUNI, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT l.* FROM laporan_kerusakan l JOIN sewa s ON s.id_sewa = l.id_sewa
     WHERE s.id_pengguna = ? ORDER BY l.dibuat_pada DESC`,
    [req.user.id]
  );
  const [log] = await pool.query(
    `SELECT lp.id_laporan, lp.status_log, lp.catatan_tindak, lp.tgl_log
     FROM log_penanganan lp
     JOIN laporan_kerusakan l ON l.id_laporan = lp.id_laporan
     JOIN sewa s ON s.id_sewa = l.id_sewa
     WHERE s.id_pengguna = ? ORDER BY lp.tgl_log`,
    [req.user.id]
  );
  res.json(rows.map((l) => ({ ...l, riwayat: log.filter((x) => x.id_laporan === l.id_laporan) })));
});

router.post('/laporan', PENGHUNI, upLaporan.single('foto'), async (req, res) => {
  const { judul, deskripsi } = req.body || {};
  if (!judul || !deskripsi) throw httpErr(400, 'Judul dan deskripsi wajib diisi');
  const [[s]] = await pool.query("SELECT id_sewa FROM sewa WHERE id_pengguna = ? AND status_sewa = 'Aktif' LIMIT 1", [req.user.id]);
  if (!s) throw httpErr(403, 'Laporan hanya untuk penghuni aktif');
  const kode = kodeBaru('LPR');
  await pool.query(
    'INSERT INTO laporan_kerusakan (kode_laporan, id_sewa, judul_laporan, deskripsi, path_foto) VALUES (?, ?, ?, ?, ?)',
    [kode, s.id_sewa, String(judul).slice(0, 150), deskripsi, req.file ? req.file.filename : null]
  );
  res.status(201).json({ kode_laporan: kode, message: 'Laporan dikirim' });
});

module.exports = router;
