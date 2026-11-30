const router = require('express').Router();
const pool = require('../db');
const { auth } = require('../middleware');
const { httpErr, kodeBaru, hariIni, tx, uploader } = require('../lib/util');

router.use(auth('Pemilik'));
const upFoto = uploader('foto', ['image/jpeg', 'image/png']);
const isTanggal = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');

// ---------- Dashboard ----------
router.get('/dashboard', async (req, res) => {
  const [[kamar]] = await pool.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(status_kamar = 'Tersedia'), 0) AS tersedia,
            COALESCE(SUM(status_kamar = 'Dipesan'), 0) AS dipesan,
            COALESCE(SUM(status_kamar = 'Terisi'), 0) AS terisi
     FROM kamar WHERE status_kamar <> 'Nonaktif'`
  );
  const [[antrean]] = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM reservasi WHERE status_reservasi = 'Menunggu') AS reservasi,
       (SELECT COUNT(*) FROM survei WHERE status_survei = 'Menunggu') AS survei,
       (SELECT COUNT(*) FROM pembayaran WHERE status_pembayaran = 'Menunggu Verifikasi') AS pembayaran,
       (SELECT COUNT(*) FROM laporan_kerusakan WHERE status_laporan = 'Dikirim') AS laporan`
  );
  const [kamarStatus] = await pool.query(
    `SELECT nomor_kamar, status_kamar FROM kamar WHERE status_kamar <> 'Nonaktif' ORDER BY nomor_kamar`
  );
  const daftarKamar = (st) => kamarStatus.filter((k) => k.status_kamar === st).map((k) => k.nomor_kamar);
  const [reservasi] = await pool.query(
    `SELECT p.nama_lengkap AS nama, k.nomor_kamar AS kamar FROM reservasi r
     JOIN pengguna p ON p.id_pengguna = r.id_pengguna JOIN kamar k ON k.id_kamar = r.id_kamar
     WHERE r.status_reservasi = 'Menunggu' ORDER BY r.tgl_pengajuan LIMIT 3`
  );
  const [survei] = await pool.query(
    `SELECT p.nama_lengkap AS nama, s.waktu_survei, k.nomor_kamar AS kamar FROM survei s
     JOIN pengguna p ON p.id_pengguna = s.id_pengguna LEFT JOIN kamar k ON k.id_kamar = s.id_kamar
     WHERE s.status_survei = 'Menunggu' ORDER BY s.waktu_survei LIMIT 3`
  );
  const [bayar] = await pool.query(
    `SELECT pg.nama_lengkap AS nama, t.nomor_tagihan, pb.jumlah_dibayar,
            COALESCE(se.id_kamar, rs.id_kamar) AS id_kamar, k.nomor_kamar AS kamar
     FROM pembayaran pb
     JOIN tagihan t ON t.id_tagihan = pb.id_tagihan
     LEFT JOIN sewa se ON se.id_sewa = t.id_sewa
     LEFT JOIN reservasi rs ON rs.id_reservasi = t.id_reservasi
     LEFT JOIN kamar k ON k.id_kamar = COALESCE(se.id_kamar, rs.id_kamar)
     JOIN pengguna pg ON pg.id_pengguna = pb.diunggah_oleh
     WHERE pb.status_pembayaran = 'Menunggu Verifikasi' ORDER BY pb.dibuat_pada LIMIT 3`
  );
  const [laporan] = await pool.query(
    `SELECT l.judul_laporan AS judul, l.kode_laporan AS kode, pg.nama_lengkap AS nama, k.nomor_kamar AS kamar
     FROM laporan_kerusakan l JOIN sewa se ON se.id_sewa = l.id_sewa
     JOIN pengguna pg ON pg.id_pengguna = se.id_pengguna JOIN kamar k ON k.id_kamar = se.id_kamar
     WHERE l.status_laporan = 'Dikirim' ORDER BY l.dibuat_pada LIMIT 3`
  );
  const [[laporanBulanIni]] = await pool.query(
    `SELECT
       COALESCE(SUM(status_laporan = 'Diproses'), 0) AS diproses,
       COALESCE(SUM(status_laporan = 'Selesai' AND MONTH(diperbarui_pada) = MONTH(CURDATE()) AND YEAR(diperbarui_pada) = YEAR(CURDATE())), 0) AS selesai
     FROM laporan_kerusakan`
  );
  const [[sewaAktif]] = await pool.query(`SELECT COUNT(*) AS n FROM sewa WHERE status_sewa = 'Aktif'`);
  res.json({
    kamar,
    antrean,
    daftar: { tersedia: daftarKamar('Tersedia'), dipesan: daftarKamar('Dipesan'), terisi: daftarKamar('Terisi') },
    tindakan: { reservasi, survei, bayar, laporan },
    layanan: { ...laporanBulanIni, penghuni: sewaAktif.n },
  });
});

// ---------- Reservasi ----------
router.get('/reservasi', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT r.*, p.nama_lengkap AS nama_pemesan, p.no_telepon, k.nomor_kamar, k.tipe_kamar, t.nomor_tagihan, t.status_tagihan
     FROM reservasi r
     JOIN pengguna p ON p.id_pengguna = r.id_pengguna
     JOIN kamar k ON k.id_kamar = r.id_kamar
     LEFT JOIN tagihan t ON t.id_reservasi = r.id_reservasi
     ORDER BY r.tgl_pengajuan DESC`
  );
  res.json(rows);
});

router.post('/reservasi/:id/setujui', async (req, res) => {
  await tx(async (c) => {
    const [[r]] = await c.query('SELECT status_reservasi FROM reservasi WHERE id_reservasi = ? FOR UPDATE', [req.params.id]);
    if (!r) throw httpErr(404, 'Reservasi tidak ditemukan');
    if (r.status_reservasi !== 'Menunggu') throw httpErr(409, 'Reservasi tidak menunggu persetujuan');
    await c.query(
      `UPDATE reservasi SET status_reservasi = 'Disetujui', diputuskan_oleh = ?, diputuskan_pada = NOW(), catatan_pemilik = ?
       WHERE id_reservasi = ?`,
      [req.user.id, String(req.body.catatan || '').trim() || null, req.params.id]
    );
  }, req.user.id);
  res.json({ message: 'Reservasi disetujui. Pencari dapat mengunggah bukti pembayaran.' });
});

router.post('/reservasi/:id/tolak', async (req, res) => {
  const alasan = String((req.body || {}).alasan || '').trim();
  if (!alasan) throw httpErr(400, 'Alasan penolakan wajib diisi');
  await tx(async (c) => {
    const [[r]] = await c.query('SELECT status_reservasi FROM reservasi WHERE id_reservasi = ? FOR UPDATE', [req.params.id]);
    if (!r) throw httpErr(404, 'Reservasi tidak ditemukan');
    if (r.status_reservasi !== 'Menunggu') throw httpErr(409, 'Reservasi tidak menunggu persetujuan');
    await c.query(
      `UPDATE reservasi SET status_reservasi = 'Ditolak', diputuskan_oleh = ?, diputuskan_pada = NOW(), catatan_pemilik = ?
       WHERE id_reservasi = ?`,
      [req.user.id, alasan, req.params.id]
    );
    await c.query(`UPDATE tagihan SET status_tagihan = 'Dibatalkan' WHERE id_reservasi = ? AND status_tagihan <> 'Lunas'`, [req.params.id]);
  }, req.user.id);
  res.json({ message: 'Reservasi ditolak' });
});

// ---------- Survei ----------
router.get('/survei', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT s.*, p.nama_lengkap AS nama_pemohon, k.nomor_kamar
     FROM survei s JOIN pengguna p ON p.id_pengguna = s.id_pengguna
     LEFT JOIN kamar k ON k.id_kamar = s.id_kamar
     ORDER BY s.waktu_survei`
  );
  res.json(rows);
});

router.post('/survei/:id/setujui', async (req, res) => {
  await tx(async (c) => {
    const [[s]] = await c.query('SELECT * FROM survei WHERE id_survei = ? FOR UPDATE', [req.params.id]);
    if (!s) throw httpErr(404, 'Survei tidak ditemukan');
    if (s.status_survei !== 'Menunggu') throw httpErr(409, 'Survei tidak menunggu persetujuan');
    const [[bentrok]] = await c.query(
      `SELECT id_survei FROM survei WHERE status_survei = 'Disetujui' AND waktu_survei = ? AND id_survei <> ? LIMIT 1`,
      [s.waktu_survei, s.id_survei]
    );
    if (bentrok) throw httpErr(409, 'Jadwal bentrok dengan survei yang sudah disetujui');
    await c.query(
      `UPDATE survei SET status_survei = 'Disetujui', diputuskan_oleh = ?, diputuskan_pada = NOW(), catatan_pemilik = ? WHERE id_survei = ?`,
      [req.user.id, String(req.body.catatan || '').trim() || null, s.id_survei]
    );
  }, req.user.id);
  res.json({ message: 'Survei disetujui' });
});

router.post('/survei/:id/tolak', async (req, res) => {
  const alasan = String((req.body || {}).alasan || '').trim();
  if (!alasan) throw httpErr(400, 'Alasan penolakan wajib diisi');
  await tx(async (c) => {
    const [[s]] = await c.query('SELECT status_survei FROM survei WHERE id_survei = ? FOR UPDATE', [req.params.id]);
    if (!s) throw httpErr(404, 'Survei tidak ditemukan');
    if (s.status_survei !== 'Menunggu') throw httpErr(409, 'Survei tidak menunggu persetujuan');
    await c.query(
      `UPDATE survei SET status_survei = 'Ditolak', diputuskan_oleh = ?, diputuskan_pada = NOW(), catatan_pemilik = ? WHERE id_survei = ?`,
      [req.user.id, alasan, req.params.id]
    );
  }, req.user.id);
  res.json({ message: 'Survei ditolak' });
});

// ---------- Pembayaran ----------
router.get('/pembayaran', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT p.*, t.nomor_tagihan, t.total, t.jenis_tagihan, t.status_tagihan,
            pg.nama_lengkap AS nama_penghuni, k.nomor_kamar
     FROM pembayaran p
     JOIN tagihan t ON t.id_tagihan = p.id_tagihan
     JOIN pengguna pg ON pg.id_pengguna = p.diunggah_oleh
     LEFT JOIN reservasi r ON r.id_reservasi = t.id_reservasi
     LEFT JOIN sewa s ON s.id_sewa = t.id_sewa
     JOIN kamar k ON k.id_kamar = COALESCE(r.id_kamar, s.id_kamar)
     ORDER BY p.dibuat_pada DESC`
  );
  res.json(rows);
});

// Verifikasi manual: Valid -> tagihan Lunas (trigger), reservasi Terkonfirmasi, sewa aktif, kuitansi
router.post('/pembayaran/:id/verifikasi', async (req, res) => {
  const { status, catatan } = req.body || {};
  if (!['Valid', 'Tidak Valid'].includes(status)) throw httpErr(400, 'Status verifikasi tidak valid');
  if (status === 'Tidak Valid' && !String(catatan || '').trim()) throw httpErr(400, 'Catatan wajib diisi jika bukti tidak valid');

  await tx(async (c) => {
    const [[p]] = await c.query('SELECT * FROM pembayaran WHERE id_pembayaran = ? FOR UPDATE', [req.params.id]);
    if (!p) throw httpErr(404, 'Pembayaran tidak ditemukan');
    if (p.status_pembayaran !== 'Menunggu Verifikasi') throw httpErr(409, 'Bukti ini sudah diverifikasi');
    const [[t]] = await c.query('SELECT * FROM tagihan WHERE id_tagihan = ? FOR UPDATE', [p.id_tagihan]);

    let reservasi = null;
    if (status === 'Valid' && t.id_reservasi) {
      const [[rsv]] = await c.query('SELECT * FROM reservasi WHERE id_reservasi = ? FOR UPDATE', [t.id_reservasi]);
      if (rsv.status_reservasi !== 'Disetujui') throw httpErr(409, 'Reservasi belum berstatus Disetujui');
      reservasi = rsv;
    }

    // Trigger pembayaran akan menulis log dan mengubah status tagihan
    await c.query(
      `UPDATE pembayaran SET status_pembayaran = ?, catatan_verifikasi = ?, diverifikasi_oleh = ?, diverifikasi_pada = NOW()
       WHERE id_pembayaran = ?`,
      [status, String(catatan || '').trim() || null, req.user.id, p.id_pembayaran]
    );

    if (status === 'Valid') {
      if (reservasi) {
        await c.query(
          `UPDATE reservasi SET status_reservasi = 'Terkonfirmasi', diputuskan_oleh = ?, diputuskan_pada = NOW()
           WHERE id_reservasi = ?`,
          [req.user.id, reservasi.id_reservasi]
        );
        const [sw] = await c.query(
          `INSERT INTO sewa (id_reservasi, id_pengguna, id_kamar, tanggal_mulai_sewa, tanggal_selesai_sewa, tarif_bulanan, status_sewa)
           VALUES (?, ?, ?, ?, DATE_SUB(DATE_ADD(?, INTERVAL ? MONTH), INTERVAL 1 DAY), ?, 'Aktif')`,
          [reservasi.id_reservasi, reservasi.id_pengguna, reservasi.id_kamar, reservasi.tgl_mulai_sewa,
            reservasi.tgl_mulai_sewa, reservasi.durasi_sewa, reservasi.tarif_bulanan_saat_pesan]
        );
        await c.query('UPDATE tagihan SET id_sewa = ? WHERE id_tagihan = ?', [sw.insertId, t.id_tagihan]);
      }
      await c.query(
        'INSERT INTO kuitansi (id_tagihan, id_pembayaran, nomor_kuitansi) VALUES (?, ?, ?)',
        [t.id_tagihan, p.id_pembayaran, kodeBaru('KTN')]
      );
    }
  }, req.user.id);

  res.json({ message: status === 'Valid' ? 'Pembayaran valid. Kuitansi diterbitkan.' : 'Bukti ditandai tidak valid.' });
});

// Tagihan bulanan / koreksi manual untuk penghuni aktif
router.post('/tagihan', async (req, res) => {
  const { id_sewa, periode_mulai, periode_selesai, tanggal_jatuh_tempo, subtotal, denda, catatan } = req.body || {};
  const sub = Number(subtotal);
  const den = Number(denda || 0);
  if (!(sub > 0) || den < 0) throw httpErr(400, 'Jumlah tagihan tidak valid');
  if (!periode_mulai || !periode_selesai || !tanggal_jatuh_tempo) throw httpErr(400, 'Periode dan jatuh tempo wajib diisi');
  const [[s]] = await pool.query("SELECT id_sewa FROM sewa WHERE id_sewa = ? AND status_sewa = 'Aktif'", [id_sewa]);
  if (!s) throw httpErr(404, 'Sewa aktif tidak ditemukan');
  await pool.query(
    `INSERT INTO tagihan (nomor_tagihan, id_sewa, jenis_tagihan, periode_mulai, periode_selesai, tanggal_terbit,
                          tanggal_jatuh_tempo, subtotal, denda, total, status_tagihan, catatan)
     VALUES (?, ?, 'Sewa Bulanan', ?, ?, CURDATE(), ?, ?, ?, ?, 'Belum Dibayar', ?)`,
    [kodeBaru('INV'), s.id_sewa, periode_mulai, periode_selesai, tanggal_jatuh_tempo, sub, den, sub + den, catatan || null]
  );
  res.status(201).json({ message: 'Tagihan dibuat' });
});

// ---------- Kamar & tarif ----------
router.get('/kamar', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT k.*, (SELECT f.path_foto FROM foto_kamar f WHERE f.id_kamar = k.id_kamar
                  ORDER BY f.adalah_utama DESC, f.urutan, f.id_foto LIMIT 1) AS foto_utama,
            (SELECT GROUP_CONCAT(kf.id_fasilitas) FROM kamar_fasilitas kf WHERE kf.id_kamar = k.id_kamar) AS fasilitas_ids,
            (SELECT GROUP_CONCAT(f.nama_fasilitas ORDER BY f.nama_fasilitas SEPARATOR ', ') FROM kamar_fasilitas kf
               JOIN fasilitas f ON f.id_fasilitas = kf.id_fasilitas WHERE kf.id_kamar = k.id_kamar) AS daftar_fasilitas
     FROM kamar k ORDER BY k.nomor_kamar`
  );
  res.json(rows);
});

// ---------- Master fasilitas (dikelola pemilik) ----------
router.get('/fasilitas', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT f.*, (SELECT COUNT(*) FROM kamar_fasilitas kf WHERE kf.id_fasilitas = f.id_fasilitas) AS dipakai
     FROM fasilitas f ORDER BY f.nama_fasilitas`
  );
  res.json(rows);
});

const fieldsFasilitas = (b) => {
  const nama = String(b.nama_fasilitas || '').trim().replace(/\s+/g, ' ');
  if (!nama) throw httpErr(400, 'Nama fasilitas wajib diisi');
  if (nama.length > 100) throw httpErr(400, 'Nama fasilitas maksimal 100 karakter');
  const deskripsi = String(b.deskripsi || '').trim().slice(0, 255) || null;
  return { nama, deskripsi };
};

router.post('/fasilitas', async (req, res) => {
  const f = fieldsFasilitas(req.body || {});
  const [r] = await pool.query('INSERT INTO fasilitas (nama_fasilitas, deskripsi) VALUES (?, ?)', [f.nama, f.deskripsi]);
  res.status(201).json({ id_fasilitas: r.insertId, message: 'Fasilitas ditambahkan' });
});

router.put('/fasilitas/:id', async (req, res) => {
  const f = fieldsFasilitas(req.body || {});
  const [r] = await pool.query('UPDATE fasilitas SET nama_fasilitas = ?, deskripsi = ? WHERE id_fasilitas = ?', [f.nama, f.deskripsi, req.params.id]);
  if (!r.affectedRows) throw httpErr(404, 'Fasilitas tidak ditemukan');
  res.json({ message: 'Fasilitas diperbarui' });
});

router.delete('/fasilitas/:id', async (req, res) => {
  const [[{ n }]] = await pool.query('SELECT COUNT(*) AS n FROM kamar_fasilitas WHERE id_fasilitas = ?', [req.params.id]);
  if (Number(n) > 0) throw httpErr(409, `Fasilitas masih dipakai ${n} kamar. Lepas dari kamar terlebih dahulu.`);
  const [r] = await pool.query('DELETE FROM fasilitas WHERE id_fasilitas = ?', [req.params.id]);
  if (!r.affectedRows) throw httpErr(404, 'Fasilitas tidak ditemukan');
  res.json({ message: 'Fasilitas dihapus' });
});

// Fasilitas kamar dikirim sebagai daftar id (boleh berulang di form-data)
const idFasilitas = (b) => [...new Set([].concat(b.fasilitas || []).map(Number).filter((n) => Number.isInteger(n) && n > 0))];
async function simpanFasilitasKamar(c, idKamar, ids) {
  await c.query('DELETE FROM kamar_fasilitas WHERE id_kamar = ?', [idKamar]);
  if (ids.length) {
    await c.query('INSERT INTO kamar_fasilitas (id_kamar, id_fasilitas) SELECT ?, id_fasilitas FROM fasilitas WHERE id_fasilitas IN (?)', [idKamar, ids]);
  }
}

const fieldsKamar = (b) => {
  const nomor = String(b.nomor_kamar || '').trim();
  const tipe = String(b.tipe_kamar || '').trim();
  const jenis = String(b.jenis_kamar || '').trim();
  const tarif = Number(b.tarif_bulanan);
  if (!nomor || !tipe || !jenis) throw httpErr(400, 'Nomor, tipe, dan jenis kamar wajib diisi');
  if (!(tarif >= 0)) throw httpErr(400, 'Harga per bulan tidak valid');
  return { nomor, tipe, jenis, tarif, deskripsi: b.deskripsi || null, status: b.status_kamar || 'Tersedia' };
};

// Foto kamar: "foto" = foto utama (urutan 1, adalah_utama 1);
// "foto2" = foto kedua (urutan 2) dan "foto3" = foto ketiga (urutan 3), keduanya di posisi galeri tetap.
const upFotoKamar = upFoto.fields([
  { name: 'foto', maxCount: 1 },
  { name: 'foto2', maxCount: 1 },
  { name: 'foto3', maxCount: 1 },
]);
async function simpanFotoKamar(c, idKamar, files = {}) {
  const utama = files.foto && files.foto[0];
  const kedua = files.foto2 && files.foto2[0];
  const ketiga = files.foto3 && files.foto3[0];
  if (utama) {
    // Foto utama lama didorong ke urutan 4 agar tidak menggeser foto kedua dan ketiga di galeri
    await c.query('UPDATE foto_kamar SET adalah_utama = 0, urutan = 4 WHERE id_kamar = ? AND adalah_utama = 1', [idKamar]);
    await c.query('INSERT INTO foto_kamar (id_kamar, path_foto, adalah_utama, urutan) VALUES (?, ?, 1, 1)',
      [idKamar, '/uploads/foto/' + utama.filename]);
  }
  for (const [berkas, urutan] of [[kedua, 2], [ketiga, 3]]) {
    if (!berkas) continue;
    await c.query('DELETE FROM foto_kamar WHERE id_kamar = ? AND adalah_utama = 0 AND urutan = ?', [idKamar, urutan]);
    await c.query('INSERT INTO foto_kamar (id_kamar, path_foto, adalah_utama, urutan) VALUES (?, ?, 0, ?)',
      [idKamar, '/uploads/foto/' + berkas.filename, urutan]);
  }
}

router.post('/kamar', upFotoKamar, async (req, res) => {
  const f = fieldsKamar(req.body || {});
  if (!['Tersedia', 'Nonaktif'].includes(f.status)) throw httpErr(400, 'Status awal hanya Tersedia atau Nonaktif');
  const id = await tx(async (c) => {
    const [r] = await c.query(
      `INSERT INTO kamar (id_kost, nomor_kamar, tipe_kamar, jenis_kamar, deskripsi, tarif_bulanan, status_kamar)
       VALUES ((SELECT id_kost FROM kost ORDER BY id_kost LIMIT 1), ?, ?, ?, ?, ?, ?)`,
      [f.nomor, f.tipe, f.jenis, f.deskripsi, f.tarif, f.status]
    );
    await simpanFotoKamar(c, r.insertId, req.files);
    await c.query('INSERT INTO riwayat_tarif_kamar (id_kamar, tarif_bulanan, berlaku_mulai, diubah_oleh) VALUES (?, ?, CURDATE(), ?)',
      [r.insertId, f.tarif, req.user.id]);
    await simpanFasilitasKamar(c, r.insertId, idFasilitas(req.body || {}));
    return r.insertId;
  }, req.user.id);
  res.status(201).json({ id_kamar: id, message: 'Kamar ditambahkan' });
});

router.put('/kamar/:id', upFotoKamar, async (req, res) => {
  const f = fieldsKamar(req.body || {});
  await tx(async (c) => {
    const [[k]] = await c.query('SELECT * FROM kamar WHERE id_kamar = ? FOR UPDATE', [req.params.id]);
    if (!k) throw httpErr(404, 'Kamar tidak ditemukan');
    // Status Dipesan/Terisi dikelola sistem; pemilik hanya bisa mengubah Tersedia/Nonaktif
    const status = ['Dipesan', 'Terisi'].includes(k.status_kamar)
      ? k.status_kamar
      : (['Tersedia', 'Nonaktif'].includes(f.status) ? f.status : k.status_kamar);

    if (Number(k.tarif_bulanan) !== f.tarif) {
      await c.query('UPDATE riwayat_tarif_kamar SET berlaku_sampai = DATE_SUB(CURDATE(), INTERVAL 1 DAY) WHERE id_kamar = ? AND berlaku_sampai IS NULL', [k.id_kamar]);
      await c.query('INSERT INTO riwayat_tarif_kamar (id_kamar, tarif_bulanan, berlaku_mulai, diubah_oleh) VALUES (?, ?, CURDATE(), ?)',
        [k.id_kamar, f.tarif, req.user.id]);
    }
    await c.query(
      'UPDATE kamar SET nomor_kamar = ?, tipe_kamar = ?, jenis_kamar = ?, deskripsi = ?, tarif_bulanan = ?, status_kamar = ? WHERE id_kamar = ?',
      [f.nomor, f.tipe, f.jenis, f.deskripsi, f.tarif, status, k.id_kamar]
    );
    await simpanFasilitasKamar(c, k.id_kamar, idFasilitas(req.body || {}));
    await simpanFotoKamar(c, k.id_kamar, req.files);
  }, req.user.id);
  res.json({ message: 'Kamar diperbarui' });
});

// Hapus: kamar aktif ditolak; kamar yang punya riwayat dinonaktifkan agar data historis tetap utuh
router.delete('/kamar/:id', async (req, res) => {
  const hasil = await tx(async (c) => {
    const [[k]] = await c.query('SELECT * FROM kamar WHERE id_kamar = ? FOR UPDATE', [req.params.id]);
    if (!k) throw httpErr(404, 'Kamar tidak ditemukan');
    if (['Dipesan', 'Terisi'].includes(k.status_kamar)) throw httpErr(409, 'Kamar dengan reservasi aktif atau penghuni aktif tidak dapat dihapus');
    const [[riwayat]] = await c.query(
      `SELECT (SELECT COUNT(*) FROM reservasi WHERE id_kamar = ?) + (SELECT COUNT(*) FROM sewa WHERE id_kamar = ?) AS n`,
      [k.id_kamar, k.id_kamar]
    );
    if (Number(riwayat.n) > 0) {
      await c.query("UPDATE kamar SET status_kamar = 'Nonaktif' WHERE id_kamar = ?", [k.id_kamar]);
      return 'nonaktif';
    }
    await c.query('DELETE FROM riwayat_tarif_kamar WHERE id_kamar = ?', [k.id_kamar]);
    await c.query('DELETE FROM kamar WHERE id_kamar = ?', [k.id_kamar]);
    return 'hapus';
  }, req.user.id);
  res.json({ message: hasil === 'hapus' ? 'Kamar dihapus' : 'Kamar dinonaktifkan dan disembunyikan dari katalog karena memiliki riwayat' });
});

// ---------- Penghuni ----------
router.get('/penghuni', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT s.id_sewa, s.tanggal_mulai_sewa, s.tanggal_selesai_sewa, s.tarif_bulanan,
            k.nomor_kamar, p.nama_lengkap, p.no_telepon, p.email
     FROM sewa s
     JOIN pengguna p ON p.id_pengguna = s.id_pengguna
     JOIN kamar k ON k.id_kamar = s.id_kamar
     WHERE s.status_sewa = 'Aktif' ORDER BY k.nomor_kamar`
  );
  res.json(rows);
});

router.post('/sewa/:id/akhiri', async (req, res) => {
  const tglKeluar = (req.body || {}).tanggal_keluar;
  if (!isTanggal(tglKeluar)) throw httpErr(400, 'Tanggal keluar wajib diisi (YYYY-MM-DD)');
  await tx(async (c) => {
    const [[s]] = await c.query('SELECT * FROM sewa WHERE id_sewa = ? FOR UPDATE', [req.params.id]);
    if (!s) throw httpErr(404, 'Sewa tidak ditemukan');
    if (s.status_sewa !== 'Aktif') throw httpErr(409, 'Sewa tidak aktif');
    await c.query("UPDATE sewa SET status_sewa = 'Selesai', tanggal_keluar = ? WHERE id_sewa = ?", [tglKeluar, s.id_sewa]);
    await c.query("UPDATE kamar SET status_kamar = 'Tersedia' WHERE id_kamar = ?", [s.id_kamar]);
  }, req.user.id);
  res.json({ message: 'Masa tinggal diakhiri' });
});

// ---------- Laporan kerusakan ----------
router.get('/laporan', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT l.*, p.nama_lengkap, k.nomor_kamar
     FROM laporan_kerusakan l
     JOIN sewa s ON s.id_sewa = l.id_sewa
     JOIN pengguna p ON p.id_pengguna = s.id_pengguna
     JOIN kamar k ON k.id_kamar = s.id_kamar
     ORDER BY l.dibuat_pada DESC`
  );
  res.json(rows);
});

router.patch('/laporan/:id', async (req, res) => {
  const { status, catatan } = req.body || {};
  if (!['Dikirim', 'Diproses', 'Selesai'].includes(status)) throw httpErr(400, 'Status tidak valid');
  await tx(async (c) => {
    const [[l]] = await c.query('SELECT * FROM laporan_kerusakan WHERE id_laporan = ? FOR UPDATE', [req.params.id]);
    if (!l) throw httpErr(404, 'Laporan tidak ditemukan');
    const catatanBersih = String(catatan || '').trim();
    if (l.status_laporan !== status) {
      // Trigger mencatat perubahan status; catatan ditempel ke log tersebut
      await c.query('UPDATE laporan_kerusakan SET status_laporan = ? WHERE id_laporan = ?', [status, l.id_laporan]);
      if (catatanBersih) {
        const [[lg]] = await c.query('SELECT id_log_pen FROM log_penanganan WHERE id_laporan = ? ORDER BY id_log_pen DESC LIMIT 1', [l.id_laporan]);
        await c.query('UPDATE log_penanganan SET catatan_tindak = ? WHERE id_log_pen = ?', [catatanBersih, lg.id_log_pen]);
      }
    } else if (catatanBersih) {
      await c.query(
        'INSERT INTO log_penanganan (id_laporan, status_sebelumnya, status_log, catatan_tindak, diubah_oleh) VALUES (?, ?, ?, ?, ?)',
        [l.id_laporan, status, status, catatanBersih, req.user.id]
      );
    }
  }, req.user.id);
  res.json({ message: 'Status laporan disimpan' });
});

// ---------- Profil kost ----------
router.get('/profil', async (req, res) => {
  const [[k]] = await pool.query('SELECT * FROM kost ORDER BY id_kost LIMIT 1');
  res.json(k || {});
});

router.put('/profil', async (req, res) => {
  const b = req.body || {};
  if (!b.nama_kost || !b.alamat_lengkap) throw httpErr(400, 'Nama dan alamat kost wajib diisi');
  const [[k]] = await pool.query('SELECT id_kost FROM kost ORDER BY id_kost LIMIT 1');
  if (!k) throw httpErr(404, 'Profil kost belum dibuat (jalankan seed)');
  await pool.query(
    `UPDATE kost SET nama_kost = ?, alamat_lengkap = ?, tautan_peta = ?, deskripsi = ?, peraturan = ?,
            nama_bank = ?, nomor_rekening = ?, nama_pemilik_rekening = ?
     WHERE id_kost = ?`,
    [b.nama_kost, b.alamat_lengkap, b.tautan_peta || null, b.deskripsi || null, b.peraturan || null,
      b.nama_bank || null, b.nomor_rekening || null, b.nama_pemilik_rekening || null, k.id_kost]
  );
  res.json({ message: 'Profil kost disimpan' });
});

module.exports = router;
