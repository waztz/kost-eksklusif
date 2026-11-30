const router = require('express').Router();
const pool = require('../db');
const { auth } = require('../middleware');
const { httpErr, kodeBaru, hariIni, tx } = require('../lib/util');

const PENCARI = auth('Pencari', 'Penghuni');
const isTanggal = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && s >= hariIni();

router.get('/reservasi', PENCARI, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT r.*, k.nomor_kamar, k.tipe_kamar, k.jenis_kamar,
            t.id_tagihan, t.nomor_tagihan, t.total, t.status_tagihan, t.tanggal_terbit
     FROM reservasi r
     JOIN kamar k ON k.id_kamar = r.id_kamar
     LEFT JOIN tagihan t ON t.id_reservasi = r.id_reservasi
     WHERE r.id_pengguna = ?
     ORDER BY r.tgl_pengajuan DESC`,
    [req.user.id]
  );
  res.json(rows);
});

// Ajukan reservasi: kunci baris kamar, cek ketersediaan, lalu buat reservasi + invoice awal
router.post('/reservasi', PENCARI, async (req, res) => {
  const { id_kamar, tgl_mulai_sewa, durasi_sewa, catatan_pengguna } = req.body || {};
  const durasi = Number(durasi_sewa);
  if (!id_kamar) throw httpErr(400, 'Kamar wajib dipilih');
  if (!isTanggal(tgl_mulai_sewa)) throw httpErr(400, 'Tanggal mulai tidak valid atau sebelum hari ini');
  if (!Number.isInteger(durasi) || durasi < 1 || durasi > 24) throw httpErr(400, 'Durasi sewa 1–24 bulan');

  const hasil = await tx(async (c) => {
    const [[kamar]] = await c.query('SELECT * FROM kamar WHERE id_kamar = ? FOR UPDATE', [id_kamar]);
    if (!kamar || kamar.status_kamar !== 'Tersedia') throw httpErr(409, 'Kamar tidak tersedia. Silakan pilih kamar lain.');
    const [[pending]] = await c.query(
      `SELECT id_reservasi FROM reservasi WHERE id_kamar = ? AND status_reservasi IN ('Menunggu','Disetujui') LIMIT 1 FOR UPDATE`,
      [id_kamar]
    );
    if (pending) throw httpErr(409, 'Kamar sedang dalam proses reservasi lain');

    const total = Number(kamar.tarif_bulanan) * durasi;
    const kode = kodeBaru('RSV');
    const [r] = await c.query(
      `INSERT INTO reservasi (kode_reservasi, id_pengguna, id_kamar, tgl_mulai_sewa, durasi_sewa,
                              tarif_bulanan_saat_pesan, total_perkiraan, status_reservasi, catatan_pengguna)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Menunggu', ?)`,
      [kode, req.user.id, id_kamar, tgl_mulai_sewa, durasi, kamar.tarif_bulanan, total, catatan_pengguna || null]
    );
    await c.query(
      `INSERT INTO tagihan (nomor_tagihan, id_reservasi, jenis_tagihan, periode_mulai, periode_selesai,
                            tanggal_terbit, tanggal_jatuh_tempo, subtotal, denda, total, status_tagihan)
       VALUES (?, ?, 'Reservasi', ?, DATE_SUB(DATE_ADD(?, INTERVAL ? MONTH), INTERVAL 1 DAY),
               CURDATE(), ?, ?, 0, ?, 'Belum Dibayar')`,
      [kodeBaru('INV'), r.insertId, tgl_mulai_sewa, tgl_mulai_sewa, durasi, tgl_mulai_sewa, total, total]
    );
    return { id_reservasi: r.insertId, kode_reservasi: kode };
  });
  res.status(201).json(hasil);
});

router.post('/reservasi/:id/batal', PENCARI, async (req, res) => {
  await tx(async (c) => {
    const [[r]] = await c.query('SELECT * FROM reservasi WHERE id_reservasi = ? AND id_pengguna = ? FOR UPDATE', [req.params.id, req.user.id]);
    if (!r) throw httpErr(404, 'Reservasi tidak ditemukan');
    if (!['Menunggu', 'Disetujui'].includes(r.status_reservasi)) throw httpErr(409, 'Reservasi tidak dapat dibatalkan pada status ini');
    await c.query(`UPDATE reservasi SET status_reservasi = 'Dibatalkan', diputuskan_pada = NOW() WHERE id_reservasi = ?`, [r.id_reservasi]);
    await c.query(`UPDATE tagihan SET status_tagihan = 'Dibatalkan' WHERE id_reservasi = ? AND status_tagihan <> 'Lunas'`, [r.id_reservasi]);
  });
  res.json({ message: 'Reservasi dibatalkan' });
});

router.get('/survei', PENCARI, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT s.*, k.nomor_kamar FROM survei s LEFT JOIN kamar k ON k.id_kamar = s.id_kamar
     WHERE s.id_pengguna = ? ORDER BY s.waktu_diajukan DESC`,
    [req.user.id]
  );
  res.json(rows);
});

router.post('/survei', PENCARI, async (req, res) => {
  const { tanggal_kunjungan, waktu_kunjungan, id_kamar, catatan_pengguna } = req.body || {};
  if (!isTanggal(tanggal_kunjungan)) throw httpErr(400, 'Tanggal kunjungan tidak valid');
  if (!/^\d{2}:\d{2}$/.test(waktu_kunjungan || '')) throw httpErr(400, 'Waktu kunjungan tidak valid');
  const [r] = await pool.query(
    'INSERT INTO survei (id_pengguna, id_kamar, waktu_survei, catatan_pengguna) VALUES (?, ?, ?, ?)',
    [req.user.id, id_kamar || null, `${tanggal_kunjungan} ${waktu_kunjungan}:00`, catatan_pengguna || null]
  );
  res.status(201).json({ id_survei: r.insertId, message: 'Survei diajukan' });
});

module.exports = router;
