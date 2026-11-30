const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const pool = require('../db');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const httpErr = (status, message) => Object.assign(new Error(message), { status });
const kodeBaru = (prefix) => `${prefix}-${new Date().getFullYear()}-${crypto.randomInt(10000, 100000)}`;
const hariIni = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Bangkok' });

// Transaksi dengan konteks @id_pengguna_aktif (dipakai trigger log penanganan).
async function tx(fn, idPengguna) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    if (idPengguna) await c.query('SET @id_pengguna_aktif = ?', [idPengguna]);
    const hasil = await fn(c);
    await c.commit();
    return hasil;
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
}

// Unggahan: berkas disimpan di uploads/<sub> dengan nama acak, maks. 2 MB.
function uploader(sub, mimes, maxMB = 2) {
  const dir = path.join(UPLOAD_DIR, sub);
  fs.mkdirSync(dir, { recursive: true });
  return multer({
    storage: multer.diskStorage({
      destination: dir,
      filename: (req, file, cb) => cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase()),
    }),
    limits: { fileSize: maxMB * 1024 * 1024 },
    fileFilter: (req, file, cb) => (mimes.includes(file.mimetype)
      ? cb(null, true)
      : cb(httpErr(400, 'Format berkas tidak didukung'))),
  });
}

module.exports = { UPLOAD_DIR, httpErr, kodeBaru, hariIni, tx, uploader };
