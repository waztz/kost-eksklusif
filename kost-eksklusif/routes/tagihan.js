const router = require('express').Router();
const path = require('path');
const pool = require('../db');
const { auth } = require('../middleware');
const { httpErr, uploader, UPLOAD_DIR, tx } = require('../lib/util');

const upBukti = uploader('bukti', ['image/jpeg', 'image/png', 'application/pdf']);

router.get('/rekening', auth(), async (req, res) => {
  const [[k]] = await pool.query('SELECT nama_bank, nomor_rekening, nama_pemilik_rekening FROM kost ORDER BY id_kost LIMIT 1');
  res.json(k || {});
});

// Tagihan milik pengguna (sebagai pemesan reservasi atau penyewa)
router.get('/saya', auth(), async (req, res) => {
  const [rows] = await pool.query(
    `SELECT t.*, k.nomor_kamar, k.tipe_kamar, ku.nomor_kuitansi, ku.tgl_verifikasi,
            pv.tanggal_transfer, pv.jumlah_dibayar,
            (SELECT nama_kost FROM kost ORDER BY id_kost LIMIT 1) AS nama_kost,
            (SELECT nama_lengkap FROM pengguna WHERE peran = 'Pemilik' AND status_akun = 'Aktif' ORDER BY id_pengguna LIMIT 1) AS nama_pemilik
     FROM tagihan t
     LEFT JOIN reservasi r ON r.id_reservasi = t.id_reservasi
     LEFT JOIN sewa s ON s.id_sewa = t.id_sewa
     JOIN kamar k ON k.id_kamar = COALESCE(r.id_kamar, s.id_kamar)
     LEFT JOIN kuitansi ku ON ku.id_tagihan = t.id_tagihan
     LEFT JOIN pembayaran pv ON pv.id_pembayaran = ku.id_pembayaran
     WHERE COALESCE(r.id_pengguna, s.id_pengguna) = ?
     ORDER BY t.tanggal_terbit DESC, t.id_tagihan DESC`,
    [req.user.id]
  );
  res.json(rows);
});

// Unggah bukti transfer manual -> status pembayaran Menunggu Verifikasi
router.post('/:id/bukti', auth('Pencari', 'Penghuni'), upBukti.single('bukti'), async (req, res) => {
  if (!req.file) throw httpErr(400, 'Pilih berkas bukti pembayaran (JPG, PNG, atau PDF, maks. 2 MB)');
  await tx(async (c) => {
    const [[t]] = await c.query(
      `SELECT t.*, r.id_pengguna AS pemesan, r.status_reservasi, s.id_pengguna AS penyewa
       FROM tagihan t
       LEFT JOIN reservasi r ON r.id_reservasi = t.id_reservasi
       LEFT JOIN sewa s ON s.id_sewa = t.id_sewa
       WHERE t.id_tagihan = ? FOR UPDATE`,
      [req.params.id]
    );
    if (!t || (t.pemesan ?? t.penyewa) !== req.user.id) throw httpErr(404, 'Tagihan tidak ditemukan');
    if (!['Belum Dibayar', 'Tidak Valid'].includes(t.status_tagihan)) throw httpErr(409, 'Tagihan ini tidak menerima bukti pembayaran');
    if (t.id_reservasi && t.status_reservasi !== 'Disetujui') throw httpErr(409, 'Pembayaran dibuka setelah pemilik menyetujui reservasi');

    await c.query(
      `INSERT INTO pembayaran (id_tagihan, diunggah_oleh, jumlah_dibayar, tanggal_transfer, path_bukti, catatan_pengguna)
       VALUES (?, ?, ?, NOW(), ?, ?)`,
      [t.id_tagihan, req.user.id, t.total, req.file.filename, String(req.body.catatan_pengguna || '').slice(0, 500) || null]
    );
    await c.query("UPDATE tagihan SET status_tagihan = 'Menunggu Verifikasi' WHERE id_tagihan = ?", [t.id_tagihan]);
  });
  res.status(201).json({ message: 'Bukti terkirim. Menunggu verifikasi pemilik.' });
});

// Berkas bukti: hanya pengunggah dan pemilik
router.get('/berkas/bukti/:name', auth(), async (req, res) => {
  const name = path.basename(req.params.name);
  const [[p]] = await pool.query('SELECT diunggah_oleh FROM pembayaran WHERE path_bukti = ? LIMIT 1', [name]);
  if (!p) throw httpErr(404, 'Berkas tidak ditemukan');
  if (req.user.peran !== 'Pemilik' && p.diunggah_oleh !== req.user.id) throw httpErr(403, 'Akses ditolak');
  res.sendFile(path.join(UPLOAD_DIR, 'bukti', name));
});

// Foto laporan: hanya penghuni pelapor dan pemilik
router.get('/berkas/laporan/:name', auth(), async (req, res) => {
  const name = path.basename(req.params.name);
  const [[l]] = await pool.query(
    'SELECT s.id_pengguna FROM laporan_kerusakan l JOIN sewa s ON s.id_sewa = l.id_sewa WHERE l.path_foto = ?',
    [name]
  );
  if (!l) throw httpErr(404, 'Berkas tidak ditemukan');
  if (req.user.peran !== 'Pemilik' && l.id_pengguna !== req.user.id) throw httpErr(403, 'Akses ditolak');
  res.sendFile(path.join(UPLOAD_DIR, 'laporan', name));
});

module.exports = router;
