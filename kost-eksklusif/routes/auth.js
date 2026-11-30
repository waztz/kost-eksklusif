const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const pool = require('../db');
const { auth } = require('../middleware');
const { httpErr } = require('../lib/util');

const normHp = (s) => String(s || '').replace(/[\s-]/g, '');
const PERAN = ['Pencari', 'Penghuni', 'Pemilik'];

// Daftar pencari (persetujuan data wajib)
router.post('/daftar', async (req, res) => {
  const { nama_lengkap, email, no_telepon, password, setuju } = req.body || {};
  if (!nama_lengkap || !email || !no_telepon || !password) throw httpErr(400, 'Kolom bertanda * wajib diisi');
  if (!setuju) throw httpErr(400, 'Anda perlu menyetujui penggunaan data');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw httpErr(400, 'Format email tidak valid');
  if (!/^(08\d{8,11}|\+62\d{9,12})$/.test(normHp(no_telepon))) throw httpErr(400, 'Gunakan format Indonesia: 08… atau +62…');
  if (password.length < 8) throw httpErr(400, 'Password minimal 8 karakter');

  const hash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO pengguna (nama_lengkap, email, no_telepon, password_hash, peran, persetujuan_data, tgl_persetujuan_data)
     VALUES (?, ?, ?, ?, 'Pencari', 1, NOW())`,
    [nama_lengkap.trim(), email.toLowerCase(), normHp(no_telepon), hash]
  );
  res.status(201).json({ message: 'Akun terdaftar. Silakan masuk.' });
});

// Masuk. Peran menentukan tampilan; Penghuni hanya jika ada sewa aktif.
router.post('/masuk', async (req, res) => {
  const email = String((req.body || {}).email || '').toLowerCase();
  const password = String((req.body || {}).password || '');
  const peran = (req.body || {}).peran || 'Pencari';
  if (!PERAN.includes(peran)) throw httpErr(400, 'Peran tidak dikenal');

  const [[u]] = await pool.query("SELECT * FROM pengguna WHERE email = ? AND status_akun = 'Aktif'", [email]);
  if (!u || !(await bcrypt.compare(password, u.password_hash))) throw httpErr(401, 'Email atau password salah');

  if (u.peran === 'Pemilik' && peran !== 'Pemilik') throw httpErr(403, 'Akun pemilik hanya masuk lewat tab Pemilik Kost');
  if (peran === 'Pemilik' && u.peran !== 'Pemilik') throw httpErr(403, 'Akun ini bukan akun Pemilik Kost');
  if (peran === 'Penghuni') {
    const [[s]] = await pool.query("SELECT id_sewa FROM sewa WHERE id_pengguna = ? AND status_sewa = 'Aktif' LIMIT 1", [u.id_pengguna]);
    if (!s) throw httpErr(403, 'Belum ada masa tinggal aktif. Pembayaran harus diverifikasi pemilik terlebih dahulu.');
  }

  const token = jwt.sign({ id: u.id_pengguna, nama: u.nama_lengkap, peran }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: u.id_pengguna, nama: u.nama_lengkap, peran } });
});

// Kirim OTP reset password (respons selalu sama agar email tidak bisa ditebak)
router.post('/otp', async (req, res) => {
  const email = String((req.body || {}).email || '').toLowerCase();
  const [[u]] = await pool.query('SELECT id_pengguna FROM pengguna WHERE email = ?', [email]);
  if (u) {
    const kode = String(crypto.randomInt(100000, 1000000));
    await pool.query(
      `INSERT INTO otp_verifikasi (id_pengguna, kode_otp, tujuan, tgl_kadaluarsa)
       VALUES (?, ?, 'Reset Password', DATE_ADD(NOW(), INTERVAL 10 MINUTE))`,
      [u.id_pengguna, kode]
    );
    // Belum ada layanan email. Untuk pengembangan, kode ditampilkan di konsol server.
    console.log(`[OTP] ${email} -> ${kode}`);
  }
  res.json({ message: 'Jika email terdaftar, kode OTP 6 digit telah dikirim.' });
});

router.post('/reset', async (req, res) => {
  const { email, kode, password_baru } = req.body || {};
  if (!password_baru || password_baru.length < 8) throw httpErr(400, 'Password minimal 8 karakter');
  const [[u]] = await pool.query('SELECT id_pengguna FROM pengguna WHERE email = ?', [String(email || '').toLowerCase()]);
  if (!u) throw httpErr(400, 'Kode OTP salah atau kedaluwarsa');
  const [[o]] = await pool.query(
    `SELECT id_otp FROM otp_verifikasi
     WHERE id_pengguna = ? AND tujuan = 'Reset Password' AND kode_otp = ? AND tgl_digunakan IS NULL AND tgl_kadaluarsa > NOW()
     ORDER BY id_otp DESC LIMIT 1`,
    [u.id_pengguna, String(kode || '')]
  );
  if (!o) throw httpErr(400, 'Kode OTP salah atau kedaluwarsa');
  await pool.query('UPDATE pengguna SET password_hash = ? WHERE id_pengguna = ?', [await bcrypt.hash(password_baru, 12), u.id_pengguna]);
  await pool.query('UPDATE otp_verifikasi SET tgl_digunakan = NOW() WHERE id_otp = ?', [o.id_otp]);
  res.json({ message: 'Sandi diperbarui' });
});

router.get('/saya', auth(), async (req, res) => {
  const [[u]] = await pool.query('SELECT id_pengguna AS id, nama_lengkap AS nama, email, no_telepon FROM pengguna WHERE id_pengguna = ?', [req.user.id]);
  res.json({ ...u, peran: req.user.peran });
});

module.exports = router;