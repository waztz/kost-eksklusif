// Data contoh untuk melihat seluruh alur aplikasi (sesuai desain "Data contoh").
// Jalankan setelah server aktif:  npm run seed-demo -- pemilik@email.com passwordPemilik
// Skrip memakai API aplikasi, jadi trigger log dan aturan bisnis tetap berjalan.
const BASE = process.env.BASE_URL || 'http://localhost:3000/api';
const [emailPemilik, passwordPemilik] = process.argv.slice(2);
if (!emailPemilik || !passwordPemilik) {
  console.error('Pemakaian: npm run seed-demo -- <email-pemilik> <password-pemilik>');
  process.exit(1);
}

async function api(method, path, { body, token, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  let payload;
  if (form) payload = form;
  else if (body) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  const r = await fetch(BASE + path, { method, headers, body: payload });
  const data = await r.json().catch(() => null);
  if (r.status >= 400) throw new Error(`${method} ${path} → ${r.status}: ${data?.message || 'gagal'}`);
  return data;
}
const PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13]);
const bukti = () => {
  const fd = new FormData();
  fd.append('bukti', new Blob([PNG], { type: 'image/png' }), 'bukti.png');
  fd.append('catatan_pengguna', 'Transfer manual via BCA');
  return fd;
};

async function daftarMasuk(nama, email, peran) {
  const password = 'Demo12345';
  await api('POST', '/auth/daftar', { body: { nama_lengkap: nama, email, no_telepon: '0812' + Math.floor(1e7 + Math.random() * 9e7), password, setuju: true } }).catch(() => {});
  const { token } = await api('POST', '/auth/masuk', { body: { email, password, peran } });
  return token;
}

(async () => {
  const pemilik = (await api('POST', '/auth/masuk', { body: { email: emailPemilik, password: passwordPemilik, peran: 'Pemilik' } })).token;
  const tag = Date.now().toString(36);
  const orang = {
    nabila: await daftarMasuk('Nabila Putri', `nabila.${tag}@contoh.test`, 'Pencari'),
    raka: await daftarMasuk('Raka Saputra', `raka.${tag}@contoh.test`, 'Pencari'),
    dimas: await daftarMasuk('Dimas Pratama', `dimas.${tag}@contoh.test`, 'Pencari'),
    fajar: await daftarMasuk('Fajar Hidayat', `fajar.${tag}@contoh.test`, 'Pencari'),
    eka: await daftarMasuk('Eka Pratama', `eka.${tag}@contoh.test`, 'Pencari'),
  };
  const kamarList = await api('GET', '/katalog');
  const kamarDi = (no) => {
    const k = kamarList.find((x) => x.nomor_kamar === no);
    if (!k) throw new Error('Kamar ' + no + ' tidak ditemukan');
    return k.id_kamar;
  };
  const mulai = '2026-12-01';

  // 1) Penghuni aktif: Eka di D-02 (reservasi → setujui → bayar → verifikasi)
  const rEka = await api('POST', '/pencari/reservasi', { token: orang.eka, body: { id_kamar: kamarDi('D-02'), tgl_mulai_sewa: mulai, durasi_sewa: 6, catatan_pengguna: 'Mohon kamar yang tenang.' } });
  await api('POST', `/pemilik/reservasi/${rEka.id_reservasi || rEka.id}/setujui`, { token: pemilik, body: { catatan: 'Disetujui' } });
  let tg = (await api('GET', '/tagihan/saya', { token: orang.eka })).find((t) => t.status_tagihan !== 'Lunas');
  await api('POST', `/tagihan/${tg.id_tagihan}/bukti`, { token: orang.eka, form: bukti() });
  let bayar = (await api('GET', '/pemilik/pembayaran', { token: pemilik })).find((p) => p.status_pembayaran === 'Menunggu Verifikasi');
  await api('POST', `/pemilik/pembayaran/${bayar.id_pembayaran}/verifikasi`, { token: pemilik, body: { status: 'Valid', catatan: 'Sesuai' } });

  // 2) Reservasi menunggu: Nabila (A-01) dan Raka (C-01)
  await api('POST', '/pencari/reservasi', { token: orang.nabila, body: { id_kamar: kamarDi('A-01'), tgl_mulai_sewa: mulai, durasi_sewa: 6, catatan_pengguna: '' } });
  await api('POST', '/pencari/reservasi', { token: orang.raka, body: { id_kamar: kamarDi('C-01'), tgl_mulai_sewa: mulai, durasi_sewa: 3, catatan_pengguna: '' } });

  // 3) Bukti bayar menunggu verifikasi: Dimas (B-01) dan Fajar (B-03)
  for (const [who, no] of [['dimas', 'B-01'], ['fajar', 'B-03']]) {
    const r = await api('POST', '/pencari/reservasi', { token: orang[who], body: { id_kamar: kamarDi(no), tgl_mulai_sewa: mulai, durasi_sewa: 6, catatan_pengguna: '' } });
    await api('POST', `/pemilik/reservasi/${r.id_reservasi || r.id}/setujui`, { token: pemilik, body: { catatan: 'Disetujui' } });
    const t = (await api('GET', '/tagihan/saya', { token: orang[who] })).find((x) => x.status_tagihan !== 'Lunas');
    await api('POST', `/tagihan/${t.id_tagihan}/bukti`, { token: orang[who], form: bukti() });
  }

  // 4) Survei menunggu: Nabila dan Raka
  await api('POST', '/pencari/survei', { token: orang.nabila, body: { tanggal_kunjungan: '2026-12-05', waktu_kunjungan: '10:00', id_kamar: kamarDi('A-01'), catatan_pengguna: 'Ingin melihat kamar' } });
  await api('POST', '/pencari/survei', { token: orang.raka, body: { tanggal_kunjungan: '2026-12-05', waktu_kunjungan: '10:00', id_kamar: kamarDi('C-03'), catatan_pengguna: '' } });

  // 5) Laporan kerusakan dari penghuni aktif (satu sudah diproses)
  const tokenPenghuni = (await api('POST', '/auth/masuk', { body: { email: `eka.${tag}@contoh.test`, password: 'Demo12345', peran: 'Penghuni' } })).token;
  const lapor = (judul, deskripsi) => { const f = new FormData(); f.append('judul', judul); f.append('deskripsi', deskripsi); return f; };
  await api('POST', '/penghuni/laporan', { token: tokenPenghuni, form: lapor('Keran bocor', 'Keran di kamar mandi menetes terus.') });
  await api('POST', '/penghuni/laporan', { token: tokenPenghuni, form: lapor('Lampu mati', 'Lampu di area tidur tidak menyala.') });
  const laporan = await api('GET', '/pemilik/laporan', { token: pemilik });
  const pertama = laporan.find((l) => l.judul_laporan === 'Keran bocor');
  if (pertama) await api('PATCH', `/pemilik/laporan/${pertama.id_laporan}`, { token: pemilik, body: { status: 'Diproses', catatan: 'Teknisi dijadwalkan' } });

  console.log('Data contoh dibuat: 1 penghuni aktif, 2 reservasi menunggu, 2 bukti bayar menunggu, 2 survei menunggu, 2 laporan.');
})().catch((err) => { console.error('Gagal membuat data contoh:', err.message); process.exit(1); });
