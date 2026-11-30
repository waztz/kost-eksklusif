require('dotenv').config();
const path = require('path');
const express = require('express');
const pool = require('./db');

const app = express();
app.use(express.json({ limit: '100kb' }));
app.use((req, res, next) => { req.body = req.body || {}; next(); });

// Hanya foto kamar yang publik. Bukti pembayaran & laporan lewat endpoint berotorisasi.
app.use('/uploads/foto', express.static(path.join(__dirname, 'uploads', 'foto')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api', require('./routes/katalog'));
app.use('/api/pencari', require('./routes/pencari'));
app.use('/api/tagihan', require('./routes/tagihan'));
app.use('/api/penghuni', require('./routes/penghuni'));
app.use('/api/pemilik', require('./routes/pemilik'));
app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }));

app.use(express.static(path.join(__dirname, 'public')));

app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'Berkas melebihi 2 MB' });
  if (typeof err.code === 'string' && err.code.startsWith('LIMIT_')) return res.status(400).json({ message: 'Unggahan tidak valid' });
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Data sudah ada (duplikat)' });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? 'Terjadi kesalahan pada server' : err.message });
});

const port = Number(process.env.PORT || 3000);
(async () => {
  try {
    await pool.query('SELECT 1');
  } catch (err) {
    console.error('Tidak dapat terhubung ke MySQL:', err.code || err.message);
    console.error('Periksa file .env (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME), lalu jalankan: npm run cek-db');
    process.exit(1);
  }
  app.listen(port, () => console.log(`Kost Eksklusif berjalan di http://localhost:${port}`));
})();
