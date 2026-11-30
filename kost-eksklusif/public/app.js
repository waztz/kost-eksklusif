// ===== Utilitas =====
const app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rp = (n) => 'Rp' + Math.round(Number(n || 0)).toLocaleString('id-ID');
const tgl = (s) => (s ? String(s).slice(0, 10).split('-').reverse().join('-') : '-');
const jam = (s) => (s ? String(s).slice(11, 16) : '');
const lines = (t) => String(t || '').split('\n').filter((x) => x.trim()).map((x) => `<li>${esc(x)}</li>`).join('');
const listLines = (t) => String(t || '').split('\n').filter((x) => x.trim());
const note = (t) => `<p class="note">${esc(t)}</p>`;
const hariIni = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Bangkok' });
const token = () => localStorage.getItem('token');
const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');
const initials = (n) => String(n || '').trim().split(/\s+/).slice(0, 2).map((x) => x[0] || '').join('').toUpperCase();
const formObj = (f) => Object.fromEntries(new FormData(f).entries());
const fdBersih = (f) => {
  const fd = new FormData(f);
  for (const [k, v] of [...fd.entries()]) if (v instanceof File && !v.name) fd.delete(k);
  return fd;
};

const BADGE = {
  Tersedia: 'ok', Dipesan: 'warn', Terisi: '', Nonaktif: '',
  Menunggu: 'warn', Disetujui: 'ok', Ditolak: 'bad', Terkonfirmasi: 'ok', Dibatalkan: '', Kedaluwarsa: '',
  'Menunggu Verifikasi': 'info', 'Belum Dibayar': 'bad', Lunas: 'ok', 'Tidak Valid': 'bad',
  Valid: 'ok', Dikirim: 'warn', Diproses: 'info', Selesai: 'ok', Aktif: 'ok',
};
const TXT = { Menunggu: 'Menunggu Persetujuan' };
const badge = (s) => `<span class="badge ${BADGE[s] ?? ''}">${esc(TXT[s] || s)}</span>`;
const stat = (l, v, s) => `<div class="stat"><span class="muted small">${l}</span><strong>${v}</strong><small class="muted">${s}</small></div>`;
const head = (t, s = '', extra = '') => `<div class="page-head"><div><h1>${t}</h1>${s ? `<p class="muted">${s}</p>` : ''}</div>${extra}</div>`;
const tabel = (heads, rows) => {
  if (!rows.length) return '<p class="muted">Belum ada data.</p>';
  return `<div class="table-wrap"><table><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
  <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
};

const ICON_HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>';
const ICON_BIG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>';
const ICON_WIFI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 8.8a15 15 0 0 1 20 0"/><path d="M5 12.6a10 10 0 0 1 14 0"/><path d="M8.5 16.2a5 5 0 0 1 7 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/></svg>';
const ICON_SNOW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/></svg>';
const ICON_DROP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2.5s6.5 7 6.5 12a6.5 6.5 0 0 1-13 0c0-5 6.5-12 6.5-12z"/></svg>';
const ICON_BED = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18V6M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
const ICON_TELEPON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
const ICON_EMAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>';
const ICON_PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const ICON_OUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>';

const toast = (msg, ok = true) => {
  const t = document.createElement('div');
  t.className = 'toast ' + (ok ? 'ok' : 'err');
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), 3500);
};

// ===== API =====
async function api(url, opts = {}) {
  const headers = {};
  let body = opts.body;
  if (body instanceof FormData) {
    // browser mengatur boundary multipart
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }
  if (token()) headers.Authorization = 'Bearer ' + token();
  const res = await fetch('/api' + url, { method: opts.method || 'GET', headers, body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token()) logout(false);
    throw new Error(data.message || 'Permintaan gagal');
  }
  return data;
}
function simpanSesi(t, user) {
  localStorage.setItem('token', t);
  localStorage.setItem('user', JSON.stringify(user));
}
function logout(pindah = true) {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  if (pindah) location.hash = '#/';
  route();
}

// ===== Delegasi event =====
const actions = {};
const forms = {};
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  e.preventDefault();
  try { await actions[el.dataset.act](el); } catch (err) { toast(err.message, false); }
});
document.addEventListener('submit', async (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  try { await forms[f.dataset.form](f); } catch (err) { toast(err.message, false); }
});
const onDurasi = (e) => {
  if (!e.target.matches('[data-durasi]')) return;
  const t = e.target.closest('form').querySelector('[data-total]');
  t.textContent = rp(Number(t.dataset.tarif) * Number(e.target.value || 0));
  const teks = e.target.closest('form').querySelector('[data-durasi-teks]');
  if (teks) teks.textContent = `${e.target.value} bulan`;
};
document.addEventListener('change', (e) => {
  const sel = e.target.closest('[data-filter-rows]');
  if (!sel) return;
  const nilai = sel.value;
  (sel.closest('.page') || document).querySelectorAll('[data-scope] tbody tr[data-status]').forEach((tr) => {
    tr.hidden = Boolean(nilai) && tr.dataset.status !== nilai;
  });
});
document.addEventListener('input', (e) => {
  onDurasi(e);
  if (e.target.classList.contains('otp')) {
    const f = e.target.form;
    const boxes = [...f.querySelectorAll('.otp')];
    e.target.value = e.target.value.replace(/\D/g, '').slice(-1);
    const i = boxes.indexOf(e.target);
    if (e.target.value && boxes[i + 1]) boxes[i + 1].focus();
    f.elements.kode.value = boxes.map((b) => b.value).join('');
  }
});
document.addEventListener('change', onDurasi);


// ===== Kolom kata sandi dengan tombol tampil/sembunyi =====
const ICON_MATA_TUTUP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.9 10.9 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24M1 1l22 22"/></svg>';
const ICON_MATA_BUKA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
// Kembalikan <input type="password"> yang dibungkus tombol mata. attrs: atribut tambahan untuk input.
const passField = (name, attrs = '') => `<span class="pw-wrap">
  <input type="password" name="${name}" ${attrs}>
  <button type="button" class="pw-toggle" data-act="pw" aria-pressed="false" aria-label="Tampilkan kata sandi" title="Tampilkan kata sandi">${ICON_MATA_TUTUP}</button>
</span>`;
actions.pw = (el) => {
  const input = el.closest('.pw-wrap').querySelector('input');
  const tampil = input.type === 'password';
  input.type = tampil ? 'text' : 'password';
  const label = tampil ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi';
  el.setAttribute('aria-label', label);
  el.setAttribute('title', label);
  el.setAttribute('aria-pressed', String(tampil));
  el.innerHTML = tampil ? ICON_MATA_BUKA : ICON_MATA_TUTUP;
  input.focus({ preventScroll: true });
};

// ===== Kerangka =====
const NAV_SVG = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON_NAV = {
  grid: NAV_SVG('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  calendar: NAV_SVG('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>'),
  card: NAV_SVG('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>'),
  building: NAV_SVG('<path d="M4 21V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v16M16 9h4a1 1 0 0 1 1 1v11M2 21h20M8 8h2M8 12h2M8 16h2"/>'),
  users: NAV_SVG('<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 3.1a4 4 0 0 1 0 7.8M22 21a7 7 0 0 0-4-6.3"/>'),
  wrench: NAV_SVG('<path d="M14.7 6.3a4 4 0 0 0 5 5L22 14l-3 3-5-5-5.3 5.3a2.1 2.1 0 0 1-3-3L11 9.6a4 4 0 0 0 3.7-3.3z"/>'),
  home: NAV_SVG('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
};
const ROLE_OK = { pencari: ['Pencari', 'Penghuni'], penghuni: ['Penghuni'], pemilik: ['Pemilik'] };
const ROLE_NAV = {
  pencari: { label: 'RUANG PENCARI', items: [['reservasi', 'Reservasi saya'], ['survei', 'Survei saya']] },
  penghuni: { label: 'RUANG PENGHUNI', items: [['tagihan', 'Tagihan saya'], ['laporan', 'Laporan kerusakan']] },
  pemilik: {
    label: 'RUANG PEMILIK',
    items: [['dashboard', 'Dashboard', 'grid'], ['reservasi', 'Reservasi & survei', 'calendar'], ['pembayaran', 'Pembayaran', 'card'],
      ['kamar', 'Kamar & tarif', 'building'], ['penghuni', 'Data penghuni', 'users'], ['laporan', 'Laporan kerusakan', 'wrench'], ['profil', 'Profil kost', 'home']],
  },
};

// Halaman utama tiap peran. Dipakai tombol profil di pojok kanan atas.
const TUJUAN_PERAN = {
  Pencari: '#/pencari/reservasi',   // Reservasi saya
  Penghuni: '#/penghuni/tagihan',   // Dashboard penghuni (Tagihan saya)
  Pemilik: '#/pemilik/dashboard',   // Dashboard pemilik kost
};
// Foto/inisial dan nama pengguna menjadi tombol ke halaman utama peran yang sedang login.
// Tombol keluar tetap terpisah. Status login tidak diubah oleh tombol ini.
function userChip(u) {
  const tujuan = TUJUAN_PERAN[u.peran] || '#/pencari/reservasi';
  return `<a class="chip-user chip-link" href="${tujuan}" title="Buka halaman utama ${esc(u.peran)}" aria-label="Buka halaman utama ${esc(u.peran)}">
      <span class="av">${esc(initials(u.nama))}</span>
      <span class="who"><b>${esc(u.nama)}</b><small>${esc(u.peran)}</small></span>
    </a>
    <button class="icon-btn" data-act="keluar" title="Keluar">${ICON_OUT}</button>`;
}
function publicHeader() {
  const u = getUser();
  const kanan = u ? userChip(u) :'<a class="btn ghost" href="#/masuk">Masuk</a><a class="btn" href="#/daftar">Daftar</a>';
  const link = (to, label) => `<a data-act="scroll" data-to="${to}" href="#/">${label}</a>`;
  return `<header class="top">
    <a class="brand" href="#/"><span class="logo">${ICON_HOME}</span>Kost Eksklusif</a>
    <nav class="menu">${link('top', 'Beranda')}${link('kontak', 'Kontak')}${link('lokasi', 'Lokasi')}${link('fasilitas', 'Fasilitas')}${link('peraturan', 'Peraturan')}</nav>
    <div class="row">${kanan}</div></header>`;
}
let footerKost = {};
const ICON_PERISAI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>';
const ICON_KUNCI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/></svg>';
function publicLayout(content) {
  const nama = footerKost.nama_kost || 'Kost Eksklusif';
  const tahun = new Date(Date.now() + 7 * 3600e3).getFullYear();
  const kontak = footerKost.kontak || {};
  return `${publicHeader()}<main class="pub">${content}</main>
  <footer id="footer" class="foot-wrap">
    <div class="foot">
      <div class="foot-kiri">
        <div class="foot-judul"><strong>${esc(nama)}</strong><span class="tag-peach">KHUSUS WANITA</span></div>
        <p>${esc(footerKost.deskripsi || 'Hunian nyaman, tenang, dan aman khusus wanita dengan sentuhan arsitektur modern bernuansa hangat dan penuh privasi.')}</p>
        <div class="foot-pills">
          <span class="pill-green">${ICON_PERISAI} Keamanan 24 Jam</span>
          <span class="pill-green">${ICON_KUNCI} Access Card</span>
        </div>
      </div>
      <div class="foot-kanan">
        <span class="foot-h">KONTAK &amp; LOKASI</span>
        <div>${ICON_TELEPON}<span>${esc(kontak.telepon || '-')}</span></div>
        <div>${ICON_EMAIL}<span>${esc(kontak.email || '-')}</span></div>
        <div>${ICON_PIN}<span>${esc(footerKost.alamat_lengkap || '-')}</span></div>
      </div>
    </div>
    <div class="foot-bawah">
      <small class="muted">© ${tahun} ${esc(nama)}. Seluruh hak cipta dilindungi.</small>
      <small class="foot-tag">Hunian Eksklusif Mahasiswi &amp; Karyawati</small>
    </div>
  </footer>`;
}
function layoutRole(kind, active, body) {
  const nav = ROLE_NAV[kind];
  return `<div class="app-shell">
    <aside class="side">
      <a class="brand" href="#/"><span class="logo">${ICON_HOME}</span>Kost Eksklusif</a>
      <div class="side-label">${nav.label}</div>
      ${nav.items.map(([k, l, ic]) => `<a href="#/${kind}/${k}" class="${k === active ? 'on' : ''}">${ICON_NAV[ic] || ''}<span>${esc(l)}</span></a>`).join('')}
    </aside>
    <div class="app-main">
      <header class="topbar"><a class="home" href="#/">Beranda</a><div class="row">${userChip(getUser())}</div></header>
      <div class="page">${body}</div>
    </div></div>`;
}

const PAGES = { '': home, kamar: kamarDetail, masuk, daftar, lupa, pencari, penghuni, pemilik };

async function route() {
  const [a = '', b] = location.hash.replace(/^#\/?/, '').split('/');
  const u = getUser();
  footerKost = await api('/kost').catch(() => ({}));
  let html;
  try {
    if (ROLE_OK[a]) {
      if (!u) html = publicLayout('<div class="card center">Silakan <a href="#/masuk">masuk</a> terlebih dahulu.</div>');
      else if (!ROLE_OK[a].includes(u.peran)) html = publicLayout('<div class="card center">Halaman ini tidak tersedia untuk akun Anda. <a href="#/">Kembali ke beranda</a></div>');
      else html = await PAGES[a](b, u);
    } else if (PAGES[a]) {
      html = publicLayout(await PAGES[a](b, u));
    } else {
      html = publicLayout('<div class="card center">Halaman tidak ditemukan. <a href="#/">Kembali ke beranda</a></div>');
    }
  } catch (err) {
    html = publicLayout(`<div class="card error">${esc(err.message)}</div>`);
  }
  app.innerHTML = html;
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

actions.scroll = (el) => {
  const t = document.getElementById(el.dataset.to);
  if (t) t.scrollIntoView({ behavior: 'smooth' });
  else location.hash = '#/';
};
actions.keluar = () => logout();

// ===== Beranda =====
const FOTO_DEFAULT = ['/img/kamar-1.jpg', '/img/kamar-2.jpg'];
const FOTO_GALERI = ['/img/kamar-2.jpg', '/img/kamar-1.jpg', '/img/kamar-mandi.jpg'];
// Katalog beranda: tampilkan 6 kamar dulu, lalu tambah 6 setiap klik "Tampilkan lebih banyak".
let katalogData = [];
let katalogTampil = 6;
const KATALOG_LANGKAH = 6;

function kartuKamar(k) {
  const foto = k.foto_utama || FOTO_DEFAULT[Number(k.id_kamar) % 2];
  const tersedia = k.status_kamar === 'Tersedia';
  const fasilitas = k.daftar_fasilitas ? ' • ' + esc(String(k.daftar_fasilitas).split(',').map((x) => x.trim()).join(' • ')) : '';
  return `
    <article class="kamar-card">
      <div class="kamar-img" style="background-image:url('${esc(foto)}')"></div>
      <div class="kamar-body">
        <div class="kamar-head"><strong>Kamar ${esc(k.nomor_kamar)}</strong>${badge(k.status_kamar)}</div>
        <p class="kamar-meta">${esc(k.tipe_kamar)} • ${esc(k.jenis_kamar)}${fasilitas}</p>
        <div class="kamar-foot">
          <div><strong class="price">${rp(k.tarif_bulanan)}</strong><small>per bulan</small></div>
          ${tersedia
            ? `<a class="btn small outline" href="#/kamar/${k.id_kamar}">Lihat &amp; reservasi</a>`
            : '<button class="btn small" disabled>Tidak tersedia</button>'}
        </div>
      </div>
    </article>`;
}

function renderKatalog() {
  const tampil = katalogData.slice(0, katalogTampil);
  const grid = $('#daftar-kamar');
  if (!grid) return;
  grid.innerHTML = katalogData.length ? tampil.map(kartuKamar).join('') : '<p class="muted">Tidak ada kamar yang sesuai filter.</p>';
  $('#jumlah').textContent = `Menampilkan ${tampil.length} dari ${katalogData.length} kamar • Data contoh`;
  const more = $('#lebih');
  if (more) more.hidden = katalogTampil >= katalogData.length;
}

function ikonFasilitas(nama) {
  const n = String(nama || '').toLowerCase();
  if (n.includes('wi-fi') || n.includes('wifi')) return ICON_WIFI;
  if (n.includes('ac')) return ICON_SNOW;
  if (n.includes('mandi')) return ICON_DROP;
  if (n.includes('kasur') || n.includes('tidur')) return ICON_BED;
  return ICON_CHECK;
}

async function home() {
  const [fas, kost, list] = await Promise.all([api('/fasilitas'), api('/kost'), api('/katalog')]);
  const aturan = listLines(kost.peraturan);
  katalogData = list;
  katalogTampil = KATALOG_LANGKAH;
  const awal = list.slice(0, katalogTampil);
  return `
  <section class="hero" id="top">
    <div>
      <h1>Hunian kost nyaman untuk mahasiswa dan pekerja</h1>
      <p class="lead">Lihat kamar, harga, dan ketersediaan secara langsung. Pesan kamar atau jadwalkan survei setelah masuk ke akun Anda.</p>
      <button class="btn" data-act="scroll" data-to="katalog">Lihat katalog kamar</button>
    </div>
    <div class="hero-art" style="background-image:url('/img/kamar-1.jpg')"></div>
  </section>

  <section class="section" id="katalog">
    <form data-form="filter" class="filters">
      <div class="filter-title span-all"><h2>Katalog Kamar</h2>
        <p class="muted">Gabungkan pencarian dan semua filter, lalu terapkan sekaligus.</p></div>
      <label>Ketersediaan<select name="status"><option value="">Semua status</option><option>Tersedia</option><option>Dipesan</option><option>Terisi</option></select></label>
      <label>Rentang harga / bulan<select name="rentang">
        <option value="">Semua harga</option>
        <option value="0-1500000">Sampai Rp1.500.000</option>
        <option value="1500000-2000000">Rp1.500.000 – Rp2.000.000</option>
        <option value="2000000-3000000">Rp2.000.000 – Rp3.000.000</option>
        <option value="3000000-">Di atas Rp3.000.000</option></select></label>
      <label>Tipe<select name="tipe"><option value="">Semua tipe</option><option>Standar</option><option>Deluxe</option></select></label>
      <label>Jenis kost<select name="jenis"><option value="">Semua jenis</option><option>Campur</option><option>Putra</option><option>Putri</option></select></label>
      <div class="filter-bottom span-all">
        <div class="fas-filter"><span class="label-sm">Fasilitas</span>
          <div class="chips">${fas.map((f) => `<label class="chip-check"><input type="checkbox" name="fasilitas" value="${esc(f.nama_fasilitas)}"><span>${esc(f.nama_fasilitas)}</span></label>`).join('')}</div></div>
        <div class="filter-actions"><button type="button" class="btn ghost" data-act="reset-filter">Reset</button><button class="btn">Terapkan filter</button></div>
      </div>
    </form>
    <div class="result-head"><strong>Katalog Kamar</strong><small class="muted" id="jumlah">Menampilkan ${awal.length} dari ${list.length} kamar • Data contoh</small></div>
    <div id="daftar-kamar" class="grid-kamar">${list.length ? awal.map(kartuKamar).join('') : '<p class="muted">Belum ada kamar yang tersedia.</p>'}</div>
    <div class="more-row"><button class="btn ghost" id="lebih" data-act="lebih-kamar" ${list.length <= awal.length ? 'hidden' : ''}>Tampilkan lebih banyak</button></div>
  </section>

  <section class="section" id="peraturan">
    <div class="center-head"><span class="eyebrow">Peraturan kost</span><h2>Harap dibaca sebelum memesan kamar</h2>
      <p>Peraturan yang sama juga tampil di halaman detail kamar.</p></div>
    <div class="rules">${aturan.map((t, i) => `<div class="rule"><span class="num">${i + 1}</span><p>${esc(t)}</p></div>`).join('') || '<p class="muted">Belum ada peraturan.</p>'}</div>
  </section>

  <section class="section" id="fasilitas">
    <div class="center-head"><span class="eyebrow">Kenyamanan hunian</span><h2>Fasilitas untuk kebutuhan sehari-hari</h2>
      <p>Daftar fasilitas dapat disesuaikan dengan kebutuhan Anda.</p></div>
    <div class="fas-grid">${fas.slice(0, 6).map((f) => `<div class="fas-card"><span class="fas-ico">${ikonFasilitas(f.nama_fasilitas)}</span><b>${esc(f.nama_fasilitas)}</b><p>${esc(f.deskripsi || 'Fasilitas dapat disesuaikan dengan kebutuhan penghuni.')}</p></div>`).join('') || '<p class="muted">Belum ada fasilitas.</p>'}</div>
  </section>

  <section class="section" id="lokasi">
    <div class="center-head"><h2>Lokasi kost</h2><p>Akses mudah dan lingkungan yang aman serta tenang untuk istirahat optimal.</p></div>
    <div class="lokasi">
      <div class="map" style="background-image:url('/img/peta.jpg')"><span class="pin">${ICON_PIN}</span></div>
      <div class="card addr">
        <span class="eyebrow">Alamat lengkap</span>
        <p>${esc(kost.alamat_lengkap || '-')}</p>
        <ul class="check"><li>Akses mudah ke area komersial &amp; transportasi</li><li>Lingkungan aman &amp; nyaman untuk wanita</li></ul>
        ${kost.tautan_peta ? `<a class="btn ghost full" target="_blank" rel="noopener" href="${esc(kost.tautan_peta)}">Buka di peta</a>` : ''}
      </div>
    </div>
  </section>

  <section class="section" id="kontak">
    <div class="center-head"><span class="eyebrow">Hubungi kami</span><h2>Kontak &amp; informasi</h2>
      <p>Tanyakan ketersediaan kamar, jadwal survei, atau hal lain seputar hunian.</p></div>
    <div class="kontak-grid">
      <a class="card kontak-item" href="${kost.kontak?.telepon ? 'tel:' + esc(kost.kontak.telepon) : '#/'}">
        <span class="fas-ico">${ICON_TELEPON}</span>
        <span class="eyebrow">Nomor telepon</span>
        <strong>${esc(kost.kontak?.telepon || 'Belum diisi pemilik')}</strong>
        <small class="muted">Hubungi pengelola pada jam kerja</small>
      </a>
      <a class="card kontak-item" href="${kost.kontak?.email ? 'mailto:' + esc(kost.kontak.email) : '#/'}">
        <span class="fas-ico">${ICON_EMAIL}</span>
        <span class="eyebrow">Email pengelola</span>
        <strong>${esc(kost.kontak?.email || 'Belum diisi pemilik')}</strong>
        <small class="muted">Balasan dikirim ke alamat email ini</small>
      </a>
      <div class="card kontak-item">
        <span class="fas-ico">${ICON_PIN}</span>
        <span class="eyebrow">Alamat kost</span>
        <strong>${esc(kost.alamat_lengkap || '-')}</strong>
        ${kost.tautan_peta ? `<a class="link" target="_blank" rel="noopener" href="${esc(kost.tautan_peta)}">Buka di peta →</a>` : '<small class="muted">Tautan peta belum tersedia</small>'}
      </div>
    </div>
  </section>`;
}
forms.filter = async (f) => {
  const p = new URLSearchParams();
  for (const [k, v] of new FormData(f)) {
    if (!v) continue;
    if (k === 'rentang') {
      const [min, max] = v.split('-');
      if (min) p.append('min', min);
      if (max) p.append('max', max);
    } else p.append(k, v);
  }
  katalogData = await api('/katalog?' + p);
  katalogTampil = KATALOG_LANGKAH;
  renderKatalog();
};
actions['lebih-kamar'] = () => {
  katalogTampil += KATALOG_LANGKAH;
  renderKatalog();
};
actions['reset-filter'] = () => {
  const f = $('form[data-form="filter"]');
  if (!f) return;
  f.reset();
  forms.filter(f);
};

// ===== Detail kamar =====
const FASILITAS_MANDI = /mandi|shower|wastafel|toilet|kloset|closet|air panas|bathtub|bak/i;
const ICON_SPEC = {
  tipe: NAV_SVG('<path d="M3 18V6M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>'),
  jenis: NAV_SVG('<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 3.1a4 4 0 0 1 0 7.8M22 21a7 7 0 0 0-4-6.3"/>'),
};
async function kamarDetail(id, u) {
  const k = await api('/katalog/' + id);
  const foto = k.foto || [];
  const bg = (i) => `background-image:url('${esc(foto[i] ? foto[i].path_foto : FOTO_GALERI[i])}')`;
  const fas = k.fasilitas || [];
  const fasKamar = fas.filter((f) => !FASILITAS_MANDI.test(f));
  const fasMandi = fas.filter((f) => FASILITAS_MANDI.test(f));
  const daftarFas = (list, kosong) => list.length
    ? `<ul class="fas-detail">${list.map((f) => `<li><span class="fas-ico">${ikonFasilitas(f)}</span>${esc(f)}</li>`).join('')}</ul>`
    : `<p class="muted small">${kosong}</p>`;
  return `
  <section class="page-narrow detail-page">
    <div class="row between detail-title"><h1>Kamar ${esc(k.nomor_kamar)}</h1>${badge(k.status_kamar)}</div>
    <p class="crumb"><a href="#/">Kost Eksklusif</a> / Katalog / Kamar ${esc(k.nomor_kamar)}</p>
    <div class="gallery">
      <div class="g-main" style="${bg(0)}"></div>
      <div class="g-item" style="${bg(1)}"></div>
      <div class="g-item" style="${bg(2)}"></div>
    </div>
    <div class="detail">
      <div class="card detail-main">
        <h3>Spesifikasi tipe kamar</h3>
        <ul class="spec-list">
          <li><span class="fas-ico">${ICON_SPEC.tipe}</span><span>Tipe ${esc(k.tipe_kamar)}</span></li>
          <li><span class="fas-ico">${ICON_SPEC.jenis}</span><span>Jenis ${esc(k.jenis_kamar)}</span></li>
        </ul>
        ${k.deskripsi ? `<p class="deskripsi">${esc(k.deskripsi)}</p>` : ''}
        <h3>Fasilitas kamar</h3>
        ${daftarFas(fasKamar, 'Belum ada fasilitas kamar.')}
        <h3>Fasilitas kamar mandi</h3>
        ${daftarFas(fasMandi, 'Belum ada fasilitas kamar mandi.')}
        <div class="rules-box"><span class="eyebrow">Peraturan kost</span><ul>${lines(k.peraturan)}</ul></div>
      </div>
      <aside class="card sticky price-card">
        <h3>Rencanakan masa tinggal</h3>
        <div class="price-big">${rp(k.tarif_bulanan)}</div>
        <p class="muted small" style="margin:0">per bulan • Tipe ${esc(k.tipe_kamar)}</p>
        ${aksiKamar(k, u)}
      </aside>
    </div>
  </section>`;
}
function aksiKamar(k, u) {
  if (!u) return '<p class="muted small">Masuk diperlukan untuk reservasi atau survei. Ketersediaan diperiksa kembali saat pengajuan.</p><a class="btn full" href="#/masuk">Masuk</a>';
  if (u.peran === 'Pemilik') return '<p class="note">Akun pemilik tidak dapat memesan kamar.</p>';
  const reservasi = k.status_kamar === 'Tersedia'
    ? formReservasi(k)
    : `<p class="note">Kamar ini sedang ${esc(k.status_kamar.toLowerCase())}. Ketersediaan diperiksa kembali saat pengajuan.</p>`;
  return reservasi + `<details class="survey"><summary class="btn ghost full">Ajukan survei dulu</summary>
    ${formSurvei(`<input type="hidden" name="id_kamar" value="${k.id_kamar}">`)}</details>`;
}
function formReservasi(k) {
  const opsi = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${i === 2 ? 'selected' : ''}>${i + 1} bulan</option>`).join('');
  return `<form data-form="reservasi" data-kamar="${k.id_kamar}" class="stack">
    <label>Tanggal mulai sewa<input type="date" name="tgl_mulai_sewa" min="${hariIni()}" required></label>
    <label>Durasi sewa<select name="durasi_sewa" data-durasi>${opsi}</select></label>
    <label>Catatan untuk pemilik<textarea name="catatan_pengguna" rows="2" maxlength="1000" placeholder="Opsional"></textarea></label>
    <div class="total-rows">
      <div><span class="muted small">Harga per bulan</span><span>${rp(k.tarif_bulanan)}</span></div>
      <div><span class="muted small">Durasi</span><span data-durasi-teks>3 bulan</span></div>
      <div class="total-akhir"><span class="muted small">Estimasi total</span><strong data-total data-tarif="${Number(k.tarif_bulanan)}">${rp(k.tarif_bulanan * 3)}</strong></div>
    </div>
    <label class="chk"><input type="checkbox" name="setuju" required> Saya telah membaca informasi dan contoh peraturan kost.</label>
    <button class="btn full">Reservasi kamar</button>
    <p class="muted small" style="margin:0">Setelah dikirim, kamar berstatus Dipesan dan menunggu persetujuan pemilik.</p>
  </form>`;
}
function formSurvei(refHtml) {
  return `<form data-form="survei" class="stack">
    <p class="muted small" style="margin:0">Tanggal dan jam adalah usulan. Jadwal berlaku setelah disetujui pemilik.</p>
    <label>Tanggal kunjungan<input type="date" name="tanggal_kunjungan" min="${hariIni()}" required></label>
    <label>Waktu kunjungan (WIB)<input type="time" name="waktu_kunjungan" required></label>
    ${refHtml}
    <label>Catatan<textarea name="catatan_pengguna" rows="2" maxlength="1000" placeholder="Opsional"></textarea></label>
    <button class="btn ghost full">Ajukan survei</button>
  </form>`;
}
forms.reservasi = async (f) => {
  await api('/pencari/reservasi', {
    method: 'POST',
    body: {
      id_kamar: f.dataset.kamar,
      tgl_mulai_sewa: f.elements.tgl_mulai_sewa.value,
      durasi_sewa: f.elements.durasi_sewa.value,
      catatan_pengguna: f.elements.catatan_pengguna.value,
    },
  });
  toast('Reservasi diajukan. Menunggu persetujuan pemilik.');
  location.hash = '#/pencari/reservasi';
};
forms.survei = async (f) => {
  await api('/pencari/survei', { method: 'POST', body: formObj(f) });
  toast('Survei diajukan. Menunggu persetujuan pemilik.');
  location.hash = '#/pencari/survei';
};

// ===== Autentikasi =====
const PERAN_HINT = {
  Pencari: 'Masuk sebagai pencari kost untuk melihat reservasi dan survei. Pencari yang pembayarannya diverifikasi pemilik otomatis menjadi Penghuni, tanpa daftar ulang.',
  Penghuni: 'Gunakan akun yang sama dan pilih Penghuni. Akses penghuni aktif setelah pembayaran reservasi awal diverifikasi pemilik.',
  Pemilik: 'Masuk dengan akun Pemilik Kost untuk mengelola kamar, reservasi, dan pembayaran.',
};
function masuk() {
  return `<div class="auth-wrap"><section class="auth-card">
    <h1>Masuk ke akun Anda</h1>
    <p class="muted" style="margin:0">Gunakan email yang terdaftar.</p>
    <div class="pills-role" role="group" aria-label="Masuk sebagai">
      ${['Pencari', 'Penghuni', 'Pemilik'].map((r, i) => `<button type="button" class="pill-role${i ? '' : ' on'}" data-act="peran" data-v="${r}" aria-pressed="${i ? 'false' : 'true'}">${ICON_CHECK}<span>${r} Kost</span></button>`).join('')}
    </div>
    <p class="hint" id="peran-hint">${esc(PERAN_HINT.Pencari)}</p>
    <form data-form="masuk" class="stack">
      <input type="hidden" name="peran" value="Pencari">
      <label>Email *<input type="email" name="email" required></label>
      <label>Password *${passField('password', 'required autocomplete="current-password"')}</label>
      <button class="btn full">Masuk</button>
    </form>
    <a class="btn ghost full" href="#/daftar">Daftar sebagai pencari</a>
    <p class="center" style="margin:0"><a href="#/lupa">Lupa password?</a></p>
  </section></div>`;
}
actions.peran = (el) => {
  document.querySelectorAll('.pill-role').forEach((t) => {
    t.classList.toggle('on', t === el);
    t.setAttribute('aria-pressed', String(t === el));
  });
  $('[name=peran]').value = el.dataset.v;
  $('#peran-hint').textContent = PERAN_HINT[el.dataset.v];
};
const HALAMAN_PERAN = { Pemilik: '#/pemilik', Penghuni: '#/penghuni', Pencari: '#/pencari' };
forms.masuk = async (f) => {
  const r = await api('/auth/masuk', { method: 'POST', body: formObj(f) });
  simpanSesi(r.token, r.user);
  // Tanpa toast sambutan: desain langsung menampilkan dashboard.
  location.hash = HALAMAN_PERAN[r.user.peran] || '#/pencari';
};

function daftar() {
  return `<div class="auth-wrap"><section class="auth-card wide">
    <h1>Daftar pencari</h1>
    <p class="muted" style="margin:0">Kolom bertanda * wajib diisi.</p>
    <form data-form="daftar" class="stack">
      <label>Nama lengkap *<input name="nama_lengkap" required maxlength="120"></label>
      <label>Email *<input type="email" name="email" required></label>
      <label>Nomor telepon *<input name="no_telepon" required placeholder="0812 3456 7890"></label>
      <small class="muted">Gunakan format Indonesia: 08… atau +62…</small>
      <div class="two">
        <label>Password *${passField('password', 'required minlength="8" autocomplete="new-password"')}</label>
        <label>Konfirmasi password *${passField('konfirmasi', 'required minlength="8" autocomplete="new-password"')}</label>
      </div>
      <small class="muted">Minimal 8 karakter.</small>
      <label class="chk"><input type="checkbox" name="setuju" required> Saya menyetujui penggunaan data untuk pengelolaan reservasi dan layanan Kost Eksklusif.</label>
      <button class="btn full">Daftar</button>
    </form>
    <p class="center" style="margin:0"><a href="#/masuk">Sudah punya akun? Masuk</a></p>
  </section></div>`;
}
forms.daftar = async (f) => {
  const d = formObj(f);
  if (d.password !== d.konfirmasi) throw new Error('Konfirmasi password tidak sama');
  delete d.konfirmasi;
  d.setuju = !!d.setuju;
  await api('/auth/daftar', { method: 'POST', body: d });
  toast('Berhasil! Akun terdaftar. Silakan masuk.');
  location.hash = '#/masuk';
};

function lupa() {
  const kotakOtp = '<input class="otp" inputmode="numeric" maxlength="1" autocomplete="one-time-code">'.repeat(6);
  return `<div class="auth-wrap"><section class="auth-card">
    <h1>Pemulihan akun</h1>
    <p class="muted" style="margin:0">Gunakan email yang terdaftar.</p>
    <form data-form="otp" class="stack">
      <label>Email *<input type="email" name="email" required></label>
      <button class="btn full">Kirim kode verifikasi</button>
    </form>
    <form data-form="reset" id="form-reset" class="stack" hidden>
      <h2>Masukkan kode OTP</h2>
      <p class="muted small" style="margin:0">Ketik 6 digit angka yang Anda terima di kotak masuk email atau folder spam.</p>
      <input type="hidden" name="email">
      <input type="hidden" name="kode">
      <div class="otp-row">${kotakOtp}</div>
      <label>Password baru *${passField('password_baru', 'required minlength="8" autocomplete="new-password"')}</label>
      <button class="btn full">Ubah</button>
    </form>
    <p class="center" style="margin:0"><a href="#/masuk">Kembali ke masuk</a></p>
  </section></div>`;
}
forms.otp = async (f) => {
  const d = formObj(f);
  await api('/auth/otp', { method: 'POST', body: d });
  const r = $('#form-reset');
  r.hidden = false;
  r.elements.email.value = d.email;
  toast('Jika email terdaftar, kode OTP telah dikirim.');
};
forms.reset = async (f) => {
  await api('/auth/reset', { method: 'POST', body: formObj(f) });
  toast('Sandi diperbarui. Silakan masuk.');
  location.hash = '#/masuk';
};

// ===== Komponen bersama (pencari & penghuni) =====
function transferInfo(rek, jumlah) {
  if (!rek.nama_bank) return note('Data rekening belum diisi pemilik. Silakan hubungi pengelola.');
  return `<div class="rek"><strong>Transfer manual</strong> ke ${esc(rek.nama_bank)} ${esc(rek.nomor_rekening)}
    a.n. ${esc(rek.nama_pemilik_rekening)}<br>Jumlah <strong>${rp(jumlah)}</strong>. Website tidak memproses transfer otomatis.</div>`;
}
function uploadBukti(idTagihan) {
  return `<form data-form="bukti" data-id="${idTagihan}" class="stack upload">
    <label>Bukti transfer (JPG, PNG, atau PDF, maks. 2 MB)<input type="file" name="bukti" accept=".jpg,.jpeg,.png,.pdf" required></label>
    <input name="catatan_pengguna" placeholder="Catatan pembayaran (opsional)" maxlength="500">
    <button class="btn">Kirim bukti pembayaran</button>
    <p class="muted small" style="margin:0">Setelah dikirim, status berubah menjadi Menunggu Verifikasi. Pengiriman bukti belum berarti pembayaran valid.</p>
  </form>`;
}
forms.bukti = async (f) => {
  const file = f.elements.bukti.files[0];
  if (!file) throw new Error('Pilih berkas bukti');
  if (file.size > 2 * 1024 * 1024) throw new Error('Berkas melebihi 2 MB');
  await api(`/tagihan/${f.dataset.id}/bukti`, { method: 'POST', body: new FormData(f) });
  toast('Bukti terkirim. Menunggu verifikasi pemilik.');
  route();
};
const stepFor = (r) => ({ Menunggu: 3, Disetujui: 4, Terkonfirmasi: 5, Ditolak: 2, Dibatalkan: 2, Kedaluwarsa: 2 })[r.status_reservasi] || 2;
function stepper(n) {
  const L = ['Pilih kamar', 'Ajukan reservasi', 'Persetujuan pemilik', 'Bayar & verifikasi'];
  return `<ol class="steps">${L.map((l, i) => `<li class="${i + 1 < n ? 'done' : i + 1 === n ? 'cur' : ''}"><span>${i + 1}</span>${l}</li>`).join('')}</ol>`;
}

// ===== Ruang pencari =====
async function pencari(tab = 'reservasi', u) {
  const rek = await api('/tagihan/rekening');
  if (tab === 'survei') {
    return layoutRole('pencari', 'survei', `${head('Survei saya', 'Survei bersifat opsional dan dapat diajukan tanpa membuat reservasi.')}${await pencariSurvei()}`);
  }
  return layoutRole('pencari', 'reservasi', `${head('Reservasi saya', 'Pantau status pengajuan, invoice, dan pembayaran Anda di sini.')}${await pencariReservasi(rek, u)}`);
}
async function pencariReservasi(rek, u) {
  const list = await api('/pencari/reservasi');
  if (!list.length) return '<div class="card empty">Belum ada reservasi. <a href="#/">Lihat katalog kamar</a>.</div>';
  return list.map((r) => {
    let bayar = '';
    if (r.status_reservasi === 'Menunggu') bayar = note('Menunggu keputusan pemilik. Pembayaran dibuka setelah reservasi disetujui.');
    if (r.status_reservasi === 'Ditolak') bayar = note('Alasan: ' + (r.catatan_pemilik || '-'));
    if (r.status_reservasi === 'Disetujui' && ['Belum Dibayar', 'Tidak Valid'].includes(r.status_tagihan)) {
      bayar = transferInfo(rek, r.total) + uploadBukti(r.id_tagihan);
    }
    if (r.status_tagihan === 'Menunggu Verifikasi') bayar = note('Bukti sedang diperiksa pemilik.');
    if (r.status_reservasi === 'Terkonfirmasi') bayar = note('Pembayaran terverifikasi. Akses penghuni aktif. Masuk sebagai Penghuni untuk melihat tagihan.');
    const batal = ['Menunggu', 'Disetujui'].includes(r.status_reservasi)
      ? `<button class="btn danger small" data-act="batal" data-id="${r.id_reservasi}">Batalkan reservasi</button>` : '';
    const langkah = [
      ['Reservasi dikirim', `${tgl(r.tgl_pengajuan)} · ${jam(r.tgl_pengajuan)} WIB · ${esc(u.nama)}`],
      ['Invoice diterbitkan', r.tanggal_terbit ? tgl(r.tanggal_terbit) : tgl(r.tgl_pengajuan)],
    ];
    const statusTxt = {
      Menunggu: 'Menunggu keputusan pemilik', Disetujui: 'Disetujui pemilik', Ditolak: 'Ditolak pemilik',
      Terkonfirmasi: 'Terkonfirmasi', Dibatalkan: 'Dibatalkan', Kedaluwarsa: 'Kedaluwarsa',
    }[r.status_reservasi] || r.status_reservasi;
    return `<article class="card rsv">
      <div class="row between">
        <div><span class="muted small">${esc(r.kode_reservasi)} · Diajukan ${tgl(r.tgl_pengajuan)}</span>
          <h3>Kamar ${esc(r.nomor_kamar)} · ${esc(r.tipe_kamar)}</h3></div>
        ${badge(r.status_reservasi)}
      </div>
      ${stepper(stepFor(r))}
      <div class="grid2">
        <div class="invoice-card">
          <div class="row between"><strong>Kost Eksklusif</strong><span class="muted small">${esc(r.nomor_tagihan || '')}</span></div>
          <div class="muted small">Ditagihkan kepada ${esc(u.nama)} · Mulai sewa ${tgl(r.tgl_mulai_sewa)}</div>
          <table>
            <thead><tr><th>Keterangan</th><th>Tarif / bulan</th><th>Durasi</th><th>Jumlah</th></tr></thead>
            <tbody><tr><td>${esc(r.nomor_kamar)} • ${esc(r.tipe_kamar)}</td><td>${rp(r.tarif_bulanan_saat_pesan)}</td><td>${r.durasi_sewa} bulan</td><td>${rp(r.total_perkiraan)}</td></tr></tbody>
          </table>
          <div class="row between"><strong>Total invoice</strong><strong>${rp(r.total_perkiraan)}</strong></div>
          ${r.status_tagihan ? `<div>Status tagihan ${badge(r.status_tagihan)}</div>` : ''}
          ${bayar}
        </div>
        <div>
          <h4>Perjalanan pengajuan</h4>
          <ul class="timeline">
            ${langkah.map(([t, s]) => `<li><b>${t}</b><small>${s}</small></li>`).join('')}
            <li><b>${statusTxt}</b><small>${r.status_reservasi === 'Ditolak' ? esc(r.catatan_pemilik || '') : 'Kamar ' + esc(r.nomor_kamar) + ' berstatus ' + esc(r.status_reservasi === 'Terkonfirmasi' ? 'Terisi' : 'Dipesan')}</small></li>
          </ul>
          ${batal}
          <p class="muted small" style="margin-top:12px">Pembatalan tersedia sampai sebelum Terkonfirmasi. Reservasi yang dibatalkan atau ditolak membebaskan kamar kembali.</p>
        </div>
      </div>
    </article>`;
  }).join('');
}
actions.batal = async (el) => {
  if (!confirm('Batalkan reservasi ini? Kamar akan kembali tersedia.')) return;
  await api(`/pencari/reservasi/${el.dataset.id}/batal`, { method: 'POST', body: {} });
  toast('Reservasi dibatalkan');
  route();
};
async function pencariSurvei() {
  const [list, kamar] = await Promise.all([api('/pencari/survei'), api('/katalog')]);
  const opsi = kamar.map((k) => `<option value="${k.id_kamar}">${esc(k.nomor_kamar)} — ${esc(k.tipe_kamar)}</option>`).join('');
  const ref = `<label>Referensi kamar (opsional)<select name="id_kamar"><option value="">Tanpa referensi</option>${opsi}</select></label>`;
  return `<div class="grid2">
    <section class="card"><h3>Ajukan jadwal survei</h3>${formSurvei(ref)}</section>
    <section class="card"><h3>Survei saya</h3>
      ${list.length ? list.map((s) => `<div class="item"><div class="row between">
        <div><strong>${tgl(s.waktu_survei)} · ${jam(s.waktu_survei)} WIB</strong>
        <div class="muted small">${s.nomor_kamar ? 'Kamar ' + esc(s.nomor_kamar) : 'Tanpa referensi kamar'} · diajukan ${tgl(s.waktu_diajukan)}</div>
        ${s.catatan_pemilik ? note(s.catatan_pemilik) : ''}</div>${badge(s.status_survei)}</div></div>`).join('')
        : '<p class="muted">Belum ada survei.</p>'}
    </section></div>`;
}

// ===== Ruang penghuni =====
async function penghuni(tab = 'tagihan', u) {
  if (tab === 'laporan') {
    return layoutRole('penghuni', 'laporan', `${head('Laporan kerusakan', 'Hanya laporan milik akun Anda yang ditampilkan.')}${await penghuniLaporan()}`);
  }
  return layoutRole('penghuni', 'tagihan', await penghuniTagihan(u));
}
let tagihanSaya = [];
let namaPenyewa = '';
async function penghuniTagihan(u) {
  const [list, rek, sewa] = await Promise.all([
    api('/tagihan/saya'), api('/tagihan/rekening'), api('/penghuni/sewa').catch(() => null),
  ]);
  tagihanSaya = list;
  namaPenyewa = u.nama;
  const jumlah = (a) => a.reduce((s, t) => s + Number(t.total), 0);
  const belum = list.filter((t) => t.status_tagihan === 'Belum Dibayar');
  const verif = list.filter((t) => t.status_tagihan === 'Menunggu Verifikasi');
  const awal = list.find((t) => t.jenis_tagihan === 'Reservasi' && t.status_tagihan === 'Lunas');
  const info = sewa ? `Kamar ${esc(sewa.nomor_kamar)} • ${esc(sewa.tipe_kamar)} • ${rp(sewa.tarif_bulanan)} / bulan` : '';
  return `${head('Tagihan saya', `${esc(u.nama)}${info ? ' • ' + info : ''}`)}
    <div class="stats">
      ${stat('Belum dibayar', rp(jumlah(belum)), `${belum.length} tagihan${belum.length ? ' • Terlambat' : ''}`)}
      ${stat('Menunggu verifikasi', rp(jumlah(verif)), `${verif.length} bukti sedang diperiksa`)}
      ${stat('Pembayaran reservasi awal', awal ? rp(awal.total) : 'Rp0', awal ? 'Lunas' : 'Belum lunas')}
    </div>
    <section class="card">
      <h3>Riwayat tagihan</h3>
      <p class="muted small">Periode mengikuti tanggal mulai sewa. Klik baris periode untuk melihat kuitansi. Kuitansi hanya tersedia untuk pembayaran Lunas.</p>
      ${list.length ? `<div class="table-wrap"><table>
        <thead><tr><th>Periode / jatuh tempo</th><th>Jumlah</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${list.map((t) => `<tr class="klik" data-kuitansi="${esc(t.id_tagihan)}" tabindex="0" role="button"
          aria-label="Lihat kuitansi periode ${tgl(t.periode_mulai)} sampai ${tgl(t.periode_selesai)}">
          <td><strong>${tgl(t.periode_mulai)} – ${tgl(t.periode_selesai)}</strong><br>
            <small class="${t.status_tagihan === 'Belum Dibayar' ? 'danger-text' : 'muted'}">Jatuh tempo ${tgl(t.tanggal_jatuh_tempo)}</small></td>
          <td>${rp(t.total)}</td><td>${badge(t.status_tagihan)}</td><td>${aksiTagihan(t, rek)}</td>
        </tr>`).join('')}</tbody></table></div>` : '<p class="muted">Belum ada data.</p>'}
    </section>`;
}

// ----- Pop-up kuitansi -----
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const bulanTahun = (s) => { if (!s) return '-'; const [y, m] = String(s).slice(0, 10).split('-'); return `${BULAN[Number(m) - 1]} ${y}`; };
const sudahLunas = (t) => t.status_tagihan === 'Lunas' && Boolean(t.nomor_kuitansi);
const PESAN_BELUM = {
  'Belum Dibayar': 'Tagihan ini belum dibayar. Lakukan pembayaran lewat kolom Aksi pada riwayat tagihan.',
  'Menunggu Verifikasi': 'Bukti pembayaran untuk tagihan ini sedang diperiksa pemilik.',
  'Tidak Valid': 'Bukti pembayaran tidak valid. Silakan unggah ulang bukti transfer.',
};

function dataKuitansi(t) {
  const lunas = sudahLunas(t);
  return {
    lunas,
    nomor: lunas ? t.nomor_kuitansi : 'Belum diterbitkan',
    invoice: t.nomor_tagihan,
    nama: namaPenyewa,
    kamar: `Kamar ${t.nomor_kamar} • ${t.tipe_kamar}`,
    periode: bulanTahun(t.periode_mulai),
    jenis: t.jenis_tagihan,
    jumlah: lunas ? Number(t.jumlah_dibayar ?? t.total) : Number(t.total),
    tanggalBayar: lunas ? tgl(t.tanggal_transfer) : '-',
    tanggalVerif: lunas ? tgl(t.tgl_verifikasi) : '-',
    jatuhTempo: tgl(t.tanggal_jatuh_tempo),
    pemilik: t.nama_pemilik || t.nama_kost || 'Pengelola kost',
  };
}

function kuitansiHTML(t) {
  const d = dataKuitansi(t);
  const status = d.lunas ? '<span class="badge ok">Lunas • Terverifikasi</span>' : badge(t.status_tagihan);
  const kanan = d.lunas
    ? `<dt>Invoice</dt><dd>${esc(d.invoice)}</dd><dt>Tanggal pembayaran</dt><dd>${esc(d.tanggalBayar)}</dd><dt>Tanggal verifikasi</dt><dd>${esc(d.tanggalVerif)}</dd>`
    : `<dt>Invoice</dt><dd>${esc(d.invoice)}</dd><dt>Jatuh tempo</dt><dd>${esc(d.jatuhTempo)}</dd><dt>Status</dt><dd>${status}</dd>`;
  const catatan = d.lunas
    ? '<strong>Transfer bank • Diverifikasi manual</strong><p class="muted small">Kuitansi ini diterbitkan setelah pemilik memeriksa bukti pembayaran yang valid. Simpan sebagai bukti pembayaran sewa.</p>'
    : `<strong>Belum ada kuitansi</strong><p class="muted small">Kuitansi pembayaran hanya diterbitkan untuk tagihan Lunas. ${esc(PESAN_BELUM[t.status_tagihan] || 'Tagihan ini belum berstatus lunas.')}</p>`;
  return `<div class="kw" role="dialog" aria-modal="true" aria-labelledby="kw-judul">
    <div class="kw-head">
      <div><h2 id="kw-judul">KUITANSI</h2>
        <p class="kw-no">${esc(d.nomor)}</p>${status}</div>
      <button class="kw-x" data-kw-tutup aria-label="Tutup kuitansi" title="Tutup">×</button>
    </div>
    <div class="kw-dua">
      <div><small class="muted">Telah diterima dari</small>
        <strong class="kw-nama">${esc(d.nama)}</strong>
        <div class="muted small">${esc(d.kamar)}</div></div>
      <dl class="kw-dl">${kanan}</dl>
    </div>
    <div class="kw-tabelwrap"><table class="kw-tabel">
      <thead><tr><th>Keterangan pembayaran</th><th>Periode</th><th>Jumlah</th></tr></thead>
      <tbody><tr><td>Sewa kamar ${esc(t.nomor_kamar)} • ${esc(d.jenis)}</td><td>${esc(d.periode)}</td><td>${rp(d.jumlah)}</td></tr></tbody>
    </table></div>
    <div class="kw-total"><span>${d.lunas ? 'Total diterima' : 'Total tagihan'}</span><strong>${rp(d.jumlah)}</strong></div>
    <div class="kw-foot">
      <div>${catatan}</div>
      <div><small class="muted">Penerima / pemilik kost</small>
        <strong class="kw-nama">${esc(d.pemilik)}</strong>
        ${d.lunas ? `<div class="muted small">${esc(d.tanggalVerif)}</div>` : ''}</div>
    </div>
    ${d.lunas ? `<button class="btn full" data-act="kuitansi-pdf" data-id="${esc(t.id_tagihan)}">Unduh PDF</button>` : ''}
  </div>`;
}

let fokusSebelumKuitansi = null;
function bukaKuitansi(id) {
  const t = tagihanSaya.find((x) => String(x.id_tagihan) === String(id));
  if (!t) return;
  tutupKuitansi(false);
  fokusSebelumKuitansi = document.activeElement;
  const latar = document.createElement('div');
  latar.className = 'kw-latar';
  latar.dataset.kwLatar = '';
  latar.innerHTML = kuitansiHTML(t);
  document.body.append(latar);
  document.body.classList.add('kw-terbuka');
  latar.querySelector('[data-kw-tutup]').focus();
}
function tutupKuitansi(kembalikanFokus = true) {
  const latar = document.querySelector('[data-kw-latar]');
  if (!latar) return;
  latar.remove();
  document.body.classList.remove('kw-terbuka');
  if (kembalikanFokus && fokusSebelumKuitansi?.focus) fokusSebelumKuitansi.focus();
  fokusSebelumKuitansi = null;
}
// Baris tagihan dibuka dengan klik atau Enter; klik pada kontrol di dalam baris (Bayar, formulir bukti) tidak membukanya.
document.addEventListener('click', (e) => {
  const latar = e.target.closest('[data-kw-latar]');
  if (latar && (e.target === latar || e.target.closest('[data-kw-tutup]'))) return tutupKuitansi();
  const baris = e.target.closest('tr[data-kuitansi]');
  if (!baris || e.target.closest('details, form, a, button, input, label')) return;
  bukaKuitansi(baris.dataset.kuitansi);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.querySelector('[data-kw-latar]')) return tutupKuitansi();
  const baris = e.target.closest?.('tr[data-kuitansi]');
  if (baris && e.key === 'Enter') bukaKuitansi(baris.dataset.kuitansi);
});
actions['kuitansi-pdf'] = (el) => {
  const t = tagihanSaya.find((x) => String(x.id_tagihan) === String(el.dataset.id));
  if (!t || !sudahLunas(t)) throw new Error('Kuitansi hanya tersedia untuk tagihan Lunas');
  unduhKuitansiPdf(t);
};

// PDF dibuat langsung di browser (teks Helvetica, A4) tanpa pustaka tambahan.
function pdfTeks(s) {
  return String(s ?? '').replace(/•/g, '-').replace(/–/g, '-').normalize('NFKD').replace(/[^\x20-\x7E]/g, '')
    .replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}
function unduhKuitansiPdf(t) {
  const d = dataKuitansi(t);
  const H = 842;
  const y = (v) => (H - v).toFixed(2);
  const lebar = (s, size) => String(s).length * size * 0.52;
  const cmd = [];
  const txt = (x, v, size, s, bold = false, rata = 'kiri') => {
    const px = rata === 'kanan' ? x - lebar(s, size) : x;
    cmd.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${px.toFixed(2)} ${y(v)} Td (${pdfTeks(s)}) Tj ET`);
  };
  const garis = (x1, v, x2) => cmd.push(`0.82 0.85 0.83 RG 0.8 w ${x1} ${y(v)} m ${x2} ${y(v)} l S`);
  const kotak = (x, v, w, h, rgb) => cmd.push(`${rgb} rg ${x} ${(H - v - h).toFixed(2)} ${w} ${h} re f`);
  const hijau = '0.11 0.37 0.32';
  const abu = '0.42 0.48 0.46';

  txt(50, 70, 22, 'KUITANSI', true);
  txt(50, 92, 12, d.nomor, true);
  txt(50, 110, 9, d.lunas ? 'Status: Lunas - Terverifikasi' : `Status: ${t.status_tagihan}`, false);
  garis(50, 128, 545);

  txt(50, 152, 9, 'Telah diterima dari', false);
  txt(50, 170, 13, d.nama, true);
  txt(50, 186, 10, d.kamar, false);
  const kanan = [['Invoice', d.invoice], d.lunas ? ['Tanggal pembayaran', d.tanggalBayar] : ['Jatuh tempo', d.jatuhTempo],
    d.lunas ? ['Tanggal verifikasi', d.tanggalVerif] : ['Status', t.status_tagihan]];
  kanan.forEach(([label, nilai], i) => {
    txt(330, 152 + i * 18, 9, label, false);
    txt(545, 152 + i * 18, 9, nilai, false, 'kanan');
  });

  garis(50, 228, 545);
  txt(56, 246, 9, 'Keterangan pembayaran', true);
  txt(330, 246, 9, 'Periode', true);
  txt(539, 246, 9, 'Jumlah', true, 'kanan');
  garis(50, 254, 545);
  txt(56, 274, 10, `Sewa kamar ${t.nomor_kamar} - ${d.jenis}`, false);
  txt(330, 274, 10, d.periode, false);
  txt(539, 274, 10, rp(d.jumlah), false, 'kanan');
  garis(50, 288, 545);

  kotak(50, 306, 495, 52, '0.906 0.945 0.933');
  txt(70, 337, 11, d.lunas ? 'Total diterima' : 'Total tagihan', false);
  txt(525, 340, 18, rp(d.jumlah), true, 'kanan');

  txt(50, 390, 10, d.lunas ? 'Transfer bank - Diverifikasi manual' : 'Belum ada kuitansi', true);
  const catatan = d.lunas
    ? 'Kuitansi ini diterbitkan setelah pemilik memeriksa bukti pembayaran yang valid.'
    : 'Kuitansi pembayaran hanya diterbitkan untuk tagihan Lunas.';
  txt(50, 406, 9, catatan.slice(0, 72), false);
  txt(50, 418, 9, catatan.slice(72), false);
  txt(330, 390, 9, 'Penerima / pemilik kost', false);
  txt(330, 406, 12, d.pemilik, true);
  if (d.lunas) txt(330, 422, 9, d.tanggalVerif, false);
  garis(50, 800, 545);
  txt(50, 816, 8, 'Dokumen ini dibuat otomatis oleh sistem Kost Eksklusif.', false);

  const stream = cmd.join('\n');
  const objek = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offset = [];
  objek.forEach((o, i) => { offset.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objek.length + 1}\n0000000000 65535 f \n`
    + offset.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')
    + `trailer\n<< /Size ${objek.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;

  const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `Kuitansi-${d.nomor.replace(/[^\w-]+/g, '_')}.pdf`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function aksiTagihan(t, rek) {
  if (t.nomor_kuitansi) return `Kuitansi ${esc(t.nomor_kuitansi)}`;
  if (['Belum Dibayar', 'Tidak Valid'].includes(t.status_tagihan)) {
    return `<details><summary>Bayar</summary>${transferInfo(rek, t.total)}${uploadBukti(t.id_tagihan)}</details>`;
  }
  if (t.status_tagihan === 'Menunggu Verifikasi') return 'Menunggu verifikasi';
  return '-';
}
async function penghuniLaporan() {
  const list = await api('/penghuni/laporan');
  return `<div class="grid2">
    <section class="card"><h3>Buat laporan kerusakan</h3>
      <form data-form="laporan" class="stack">
        <label>Judul / fasilitas *<input name="judul" required maxlength="150" placeholder="Lampu kamar berkedip"></label>
        <label>Deskripsi *<textarea name="deskripsi" required rows="4" maxlength="5000" placeholder="Jelaskan lokasi dan kondisi kerusakan"></textarea></label>
        <label>Foto kerusakan (JPG atau PNG, maks. 2 MB, opsional)<input type="file" name="foto" accept=".jpg,.jpeg,.png"></label>
        <button class="btn">Kirim laporan</button>
        <p class="muted small" style="margin:0">Setelah dikirim, laporan berstatus Dikirim. Catatan dan perubahan status dapat dilihat pada halaman ini.</p>
      </form></section>
    <section class="card"><h3>Laporan saya</h3>
      ${list.length ? list.map((l) => `<article class="item">
        <div class="row between"><div><strong>${esc(l.judul_laporan)}</strong>
        <div class="muted small">${esc(l.kode_laporan)} · ${tgl(l.dibuat_pada)}</div></div>${badge(l.status_laporan)}</div>
        <p>${esc(l.deskripsi)}</p>
        ${(l.riwayat || []).map((r) => `<div class="log">${badge(r.status_log)} ${tgl(r.tgl_log)} ${jam(r.tgl_log)} ${r.catatan_tindak ? '— ' + esc(r.catatan_tindak) : ''}</div>`).join('')}
      </article>`).join('') : '<p class="muted">Belum ada laporan.</p>'}
    </section></div>`;
}
forms.laporan = async (f) => {
  await api('/penghuni/laporan', { method: 'POST', body: fdBersih(f) });
  toast('Laporan dikirim');
  route();
};

// ===== Ruang pemilik =====
const PEMILIK_TABS = [
  ['dashboard', pDashboard],
  ['reservasi', pReservasi],
  ['survei', pSurvei],
  ['pembayaran', pPembayaran],
  ['kamar', pKamar],
  ['penghuni', pPenghuni],
  ['laporan', pLaporan],
  ['profil', pProfil],
];
async function pemilik(tab = 'dashboard') {
  const t = PEMILIK_TABS.find((x) => x[0] === tab) || PEMILIK_TABS[0];
  const active = t[0] === 'survei' ? 'reservasi' : t[0];
  return layoutRole('pemilik', active, await t[1]());
}
async function pDashboard() {
  const { kamar, antrean, daftar, tindakan, layanan } = await api('/pemilik/dashboard');
  const me = getUser();
  const baris = (items) => items.map((x) => `<div>${x}</div>`).join('') || '<div class="muted">Tidak ada</div>';
  const statCard = (label, nilai, pill, kelas, catatan = '') => `<div class="dash-stat">
      <span class="muted">${label}</span><strong>${nilai}</strong>
      <span class="pill ${kelas}">${esc(pill)}</span>${catatan}</div>`;
  const aksi = (to, teks) => `<a class="link" href="#/pemilik/${to}">${teks} →</a>`;
  return `
    <div class="dash-head"><h1>Selamat datang, ${esc(me.nama)}.</h1>
      <a class="btn ghost" href="#/pemilik/kamar">Kelola kamar</a></div>
    <div class="dash-stats">
      ${statCard('Total kamar', kamar.total, 'Satu properti', 'pill-mute')}
      ${statCard('Tersedia', kamar.tersedia, 'Dapat direservasi', 'pill-ok')}
      ${statCard('Dipesan', kamar.dipesan, daftar.dipesan.length > 2 ? `${daftar.dipesan.length} kamar` : daftar.dipesan.join(' dan ') || 'Tidak ada', 'pill-warn')}
      ${statCard('Terisi', kamar.terisi, 'Penghuni aktif', 'pill-info')}
    </div>
    <div class="dash-grid">
      <section class="card dash-tindakan"><h3>Menunggu Tindakan</h3>
        <table class="tbl"><thead><tr><th>Antrean</th><th>Permintaan</th><th>Aksi</th></tr></thead><tbody>
          <tr><td>${antrean.reservasi} reservasi menunggu</td>
            <td>${baris(tindakan.reservasi.map((r) => `${esc(r.nama)} • ${esc(r.kamar)}`))}</td><td>${aksi('reservasi', 'Tinjau')}</td></tr>
          <tr><td>${antrean.survei} survei menunggu</td>
            <td>${baris(tindakan.survei.map((r) => `${esc(r.nama)} • ${tgl(r.waktu_survei)}, ${jam(r.waktu_survei)} WIB`))}</td><td>${aksi('reservasi', 'Tinjau')}</td></tr>
          <tr><td>${antrean.pembayaran} bukti pembayaran</td>
            <td>${baris(tindakan.bayar.map((r) => `${esc(r.nama)} • ${esc(r.kamar || '-')} • ${rp(r.jumlah_dibayar)}`))}</td><td>${aksi('pembayaran', 'Periksa')}</td></tr>
          <tr><td>${antrean.laporan} laporan Dikirim</td>
            <td>${baris(tindakan.laporan.map((r) => `${esc(r.judul)} • ${esc(r.kamar)}`))}</td><td>${aksi('laporan', 'Tindak lanjut')}</td></tr>
        </tbody></table>
      </section>
      <div class="stack">
        <section class="card"><h3>Kondisi hunian</h3>
          <ul class="kv"><li><span>Terisi</span><b>${kamar.terisi} dari ${kamar.total} kamar</b></li></ul>
          <hr class="sep">
          <ul class="kv"><li><span>Tersedia</span><b>${daftar.tersedia.join(', ') || '-'}</b></li>
          <li><span>Dipesan</span><b>${daftar.dipesan.join(', ') || '-'}</b></li></ul></section>
        <section class="card"><h3>Layanan penghuni</h3>
          <ul class="kv"><li><span>Dikirim</span><b>${antrean.laporan} laporan</b></li>
          <li><span>Diproses</span><b>${layanan.diproses} laporan</b></li>
          <li><span>Selesai bulan ini</span><b>${layanan.selesai} laporan</b></li></ul>
          <a class="btn ghost full" href="#/pemilik/laporan">Lihat laporan kerusakan</a></section>
      </div>
    </div>`;
}

const STATUS_RSV = ['Menunggu', 'Disetujui', 'Terkonfirmasi', 'Ditolak', 'Dibatalkan', 'Kedaluwarsa'];
const STATUS_SRV = ['Menunggu', 'Disetujui', 'Ditolak', 'Dibatalkan', 'Selesai'];
const opsiStatus = (daftar) => ['<option value="">Semua status</option>', ...daftar.map((x) => `<option value="${x}">${TXT[x] || x}</option>`)].join('');
const hariIniTgl = () => tgl(new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
function rsvSurveiToolbar(aktif, nRsv, nSrv, daftarStatus) {
  return `<div class="toolbar">
    <div class="seg"><a class="${aktif === 'reservasi' ? 'on' : ''}" href="#/pemilik/reservasi">Reservasi • ${nRsv}</a><a class="${aktif === 'survei' ? 'on' : ''}" href="#/pemilik/survei">Survei • ${nSrv}</a></div>
    <select class="select-sm" data-filter-rows aria-label="Filter status">${opsiStatus(daftarStatus)}</select></div>`;
}
async function pReservasi() {
  const [list, survei] = await Promise.all([api('/pemilik/reservasi'), api('/pemilik/survei')]);
  const nRsv = list.filter((r) => r.status_reservasi === 'Menunggu').length;
  const nSrv = survei.filter((s) => s.status_survei === 'Menunggu').length;
  const baris = list.map((r) => `<tr data-status="${esc(r.status_reservasi)}">
      <td><b>${esc(r.nama_pemesan)}</b> • ${esc(r.nomor_kamar)}<br><small class="muted">${esc(r.kode_reservasi)}</small></td>
      <td>${tgl(r.tgl_mulai_sewa)}<br><small class="muted">${r.durasi_sewa} bulan</small></td>
      <td>${rp(r.total_perkiraan)}</td>
      <td>${badge(r.status_reservasi)}</td>
      <td>${r.status_reservasi === 'Menunggu'
        ? `<div class="row gap-s"><button class="btn small" data-act="rsv-ok" data-id="${r.id_reservasi}">Setujui</button>
           <button class="btn danger small" data-act="rsv-tolak" data-id="${r.id_reservasi}">Tolak</button></div>`
        : '<span class="muted">Lihat detail</span>'}</td></tr>`).join('');
  return `${head('Reservasi & survei')}
    ${rsvSurveiToolbar('reservasi', nRsv, nSrv, STATUS_RSV)}
    <section class="card" data-scope><h3>Reservasi masuk</h3>
      <p class="muted small">${nRsv} pengajuan menunggu keputusan • ${hariIniTgl()}</p>
      <div class="table-wrap"><table class="compact"><thead><tr><th>Pemesan / kamar</th><th>Mulai / durasi</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${baris || '<tr><td colspan="5" class="muted">Belum ada reservasi.</td></tr>'}</tbody></table></div>
      <div class="info-banner">ⓘ Setujui membuka akses unggah bukti pembayaran; belum mengonfirmasi hunian. Penolakan harus disertai alasan.</div>
    </section>`;
}
actions['rsv-ok'] = async (el) => {
  await api(`/pemilik/reservasi/${el.dataset.id}/setujui`, { method: 'POST', body: {} });
  toast('Reservasi disetujui');
  route();
};
actions['rsv-tolak'] = async (el) => {
  const alasan = prompt('Alasan penolakan (wajib, akan terlihat oleh pemesan):');
  if (!alasan) return;
  await api(`/pemilik/reservasi/${el.dataset.id}/tolak`, { method: 'POST', body: { alasan } });
  toast('Reservasi ditolak');
  route();
};

async function pSurvei() {
  const [list, reservasi] = await Promise.all([api('/pemilik/survei'), api('/pemilik/reservasi')]);
  const nRsv = reservasi.filter((r) => r.status_reservasi === 'Menunggu').length;
  const nSrv = list.filter((s) => s.status_survei === 'Menunggu').length;
  const baris = list.map((s) => `<tr data-status="${esc(s.status_survei)}">
      <td><b>${esc(s.nama_pemohon)}</b><br><small class="muted">${s.nomor_kamar ? 'Kamar ' + esc(s.nomor_kamar) : 'Tanpa referensi'}</small></td>
      <td>${tgl(s.waktu_survei)}<br><small class="muted">${jam(s.waktu_survei)} WIB</small></td>
      <td>${badge(s.status_survei)}</td>
      <td>${s.status_survei === 'Menunggu'
        ? `<div class="row gap-s"><button class="btn small" data-act="srv-ok" data-id="${s.id_survei}">Setujui</button>
           <button class="btn danger small" data-act="srv-tolak" data-id="${s.id_survei}">Tolak</button></div>`
        : '<span class="muted">-</span>'}</td></tr>`).join('');
  return `${head('Reservasi & survei')}
    ${rsvSurveiToolbar('survei', nRsv, nSrv, STATUS_SRV)}
    <section class="card" data-scope><h3>Survei masuk</h3>
      <p class="muted small">${nSrv} jadwal menunggu keputusan • ${hariIniTgl()}</p>
      <div class="table-wrap"><table class="compact"><thead><tr><th>Pemohon</th><th>Tanggal & jam</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${baris || '<tr><td colspan="4" class="muted">Belum ada survei.</td></tr>'}</tbody></table></div>
      <div class="info-banner">ⓘ Tanggal dan waktu dalam WIB. Periksa bentrok jadwal sebelum menyetujui.</div>
    </section>`;
}
actions['srv-ok'] = async (el) => {
  await api(`/pemilik/survei/${el.dataset.id}/setujui`, { method: 'POST', body: {} });
  toast('Survei disetujui');
  route();
};
actions['srv-tolak'] = async (el) => {
  const alasan = prompt('Alasan penolakan (wajib):');
  if (!alasan) return;
  await api(`/pemilik/survei/${el.dataset.id}/tolak`, { method: 'POST', body: { alasan } });
  toast('Survei ditolak');
  route();
};

const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const labelBulan = (ym) => { const [y, m] = ym.split('-'); return `${NAMA_BULAN[Number(m) - 1]} ${y}`; };
async function pPembayaran() {
  const [list, penghuniList] = await Promise.all([api('/pemilik/pembayaran'), api('/pemilik/penghuni')]);
  const opsi = penghuniList.map((p) => `<option value="${p.id_sewa}">${esc(p.nomor_kamar)} — ${esc(p.nama_lengkap)}</option>`).join('');
  const menunggu = list.filter((p) => p.status_pembayaran === 'Menunggu Verifikasi');
  const valid = list.filter((p) => p.status_pembayaran === 'Valid');
  const bulanTerbaru = valid.map((p) => String(p.tanggal_transfer).slice(0, 7)).sort().pop() || new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 7);
  const rekap = valid.filter((p) => String(p.tanggal_transfer).slice(0, 7) === bulanTerbaru);
  const totalRekap = rekap.reduce((a, p) => a + Number(p.jumlah_dibayar), 0);
  return `${head('Pembayaran', 'Verifikasi dilakukan manual oleh pemilik. Mengunggah bukti tidak otomatis berarti pembayaran valid.')}
    <section class="card"><h3>Menunggu verifikasi</h3>
      <p class="muted small">Bukti terbaru • Status belum Lunas sebelum pemeriksaan valid.</p>
      <div class="table-wrap"><table class="compact"><thead><tr><th>Invoice / penghuni</th><th>Tanggal transfer</th><th>Jumlah</th><th>Bukti</th><th>Aksi</th></tr></thead>
        <tbody>${menunggu.map((p) => `<tr>
          <td><b>${esc(p.nomor_tagihan)}</b><br><small class="muted">${esc(p.nama_penghuni)} · ${esc(p.nomor_kamar)}</small></td>
          <td>${tgl(String(p.tanggal_transfer).slice(0, 10))}</td>
          <td>${rp(p.jumlah_dibayar)}</td>
          <td><button class="linkbtn" data-act="open-bukti" data-file="${esc(p.path_bukti)}">Lihat bukti</button></td>
          <td><div class="row gap-s"><button class="btn small" data-act="bayar" data-id="${p.id_pembayaran}" data-status="Valid">Setujui</button>
            <button class="btn danger small" data-act="bayar" data-id="${p.id_pembayaran}" data-status="Tidak Valid">Tolak</button></div></td></tr>`).join('')
          || '<tr><td colspan="5" class="muted">Tidak ada bukti yang menunggu.</td></tr>'}</tbody></table></div>
    </section>
    <section class="card"><div class="form-card-title"><h3>Rekap pembayaran bulanan</h3><span class="pill pill-mute">${labelBulan(bulanTerbaru)}</span></div>
      <p class="muted small">Hanya pembayaran valid • Diurutkan menurut tanggal pembayaran.</p>
      <div class="rekap-total"><span>Total: <b>${rp(totalRekap)}</b></span></div>
      <div class="table-wrap"><table class="compact"><thead><tr><th>Tanggal</th><th>Penghuni / kamar</th><th>Invoice</th><th>Jumlah</th></tr></thead>
        <tbody>${rekap.map((p) => `<tr><td>${tgl(String(p.tanggal_transfer).slice(0, 10))}</td><td>${esc(p.nama_penghuni)} • ${esc(p.nomor_kamar)}</td><td>${esc(p.nomor_tagihan)}</td><td>${rp(p.jumlah_dibayar)}</td></tr>`).join('')
          || '<tr><td colspan="4" class="muted">Belum ada pembayaran valid bulan ini.</td></tr>'}</tbody></table></div>
      <p class="muted small">${rekap.length} pembayaran valid • Format laporan unduhan belum ditetapkan.</p>
    </section>
    <section class="card"><div class="form-card-title"><h3>Buat / koreksi tagihan manual</h3></div>
      <p class="muted small">Pilih penghuni dan pastikan periode serta nominal sesuai sebelum menyimpan.</p>
      <form data-form="tagihan" class="grid-form four">
        <label>Penghuni / kamar *<select name="id_sewa" required>${opsi}</select></label>
        <label>Periode mulai *<input type="date" name="periode_mulai" required></label>
        <label>Periode selesai *<input type="date" name="periode_selesai" required></label>
        <label>Jatuh tempo *<input type="date" name="tanggal_jatuh_tempo" required></label>
        <label>Jumlah (subtotal) *<input type="number" name="subtotal" min="1" required></label>
        <label>Denda<input type="number" name="denda" min="0" value="0"></label>
        <label class="span2">Catatan<input name="catatan" maxlength="1000"></label>
        <div class="row span-all gap-s"><button class="btn">Buat tagihan</button><button type="reset" class="btn ghost">Reset</button></div>
      </form>
      <div class="info-banner">ⓘ Untuk pembayaran reservasi yang valid: reservasi Terkonfirmasi, kamar Terisi, dan akses penghuni aktif. Verifikasi selalu dilakukan pemilik; tidak otomatis karena berkas diunggah.</div>
    </section>`;
}
actions['open-bukti'] = async (el) => {
  const res = await fetch('/api/tagihan/berkas/bukti/' + encodeURIComponent(el.dataset.file), {
    headers: { Authorization: 'Bearer ' + token() },
  });
  if (!res.ok) throw new Error('Berkas tidak dapat dibuka');
  window.open(URL.createObjectURL(await res.blob()), '_blank');
};
actions.bayar = async (el) => {
  const status = el.dataset.status;
  let catatanVer = '';
  if (status === 'Tidak Valid') {
    catatanVer = prompt('Catatan jika bukti tidak valid (wajib):');
    if (!catatanVer) return;
  } else if (!confirm('Nyatakan bukti ini valid? Tagihan menjadi Lunas dan kuitansi diterbitkan.')) {
    return;
  }
  await api(`/pemilik/pembayaran/${el.dataset.id}/verifikasi`, { method: 'POST', body: { status, catatan: catatanVer } });
  toast(status === 'Valid' ? 'Pembayaran valid' : 'Bukti ditandai tidak valid');
  route();
};
forms.tagihan = async (f) => {
  await api('/pemilik/tagihan', { method: 'POST', body: formObj(f) });
  toast('Tagihan dibuat');
  route();
};

async function pKamar() {
  const [list, fas] = await Promise.all([api('/pemilik/kamar'), api('/pemilik/fasilitas')]);
  const pilihFasilitas = fas.length
    ? `<div class="fas-check-grid">${fas.map((f) => `<label class="chip-check"><input type="checkbox" name="fasilitas" value="${f.id_fasilitas}"><span>${esc(f.nama_fasilitas)}</span></label>`).join('')}</div>`
    : '<p class="muted small">Belum ada fasilitas. Tambahkan dulu di bagian Fasilitas di atas.</p>';
  return `${head('Kamar & tarif', 'Atur fasilitas yang tersedia, lalu pilih fasilitas untuk setiap kamar. Kamar dengan reservasi aktif atau penghuni aktif tidak dapat dihapus.',
    '<button class="btn" data-act="kamar-tambah">+ Tambah kamar</button>')}
    <section class="card" id="fas-wrap">
      <div class="form-card-title"><h3 id="fas-judul">Fasilitas yang tersedia</h3><span class="muted small">${fas.length} fasilitas</span></div>
      <p class="muted small">Fasilitas ini dapat dipilih untuk setiap kamar dan menjadi filter di katalog.</p>
      <form data-form="fasilitas" class="fas-form">
        <input type="hidden" name="id">
        <label>Nama fasilitas *<input name="nama_fasilitas" required maxlength="100" placeholder="mis. Water heater"></label>
        <label>Keterangan<input name="deskripsi" maxlength="255" placeholder="opsional"></label>
        <div class="row gap-s"><button class="btn">Simpan fasilitas</button><button type="button" class="btn ghost" data-act="fas-reset">Batal</button></div>
      </form>
      <div class="fas-list">${fas.map((f) => `<div class="fas-item">
          <div><b>${esc(f.nama_fasilitas)}</b>${f.deskripsi ? `<br><small class="muted">${esc(f.deskripsi)}</small>` : ''}<br><small class="muted">Dipakai ${f.dipakai} kamar</small></div>
          <div class="row gap-s"><button class="btn ghost small" data-act="fas-ubah" data-fas='${esc(JSON.stringify(f))}'>Ubah</button>
          <button class="btn danger small" data-act="fas-hapus" data-id="${f.id_fasilitas}" data-nama="${esc(f.nama_fasilitas)}">Hapus</button></div>
        </div>`).join('') || '<p class="muted">Belum ada fasilitas.</p>'}</div>
    </section>
    <section class="card" id="form-wrap">
      <div class="form-card-title"><h3 id="kamar-judul">Tambah kamar</h3></div>
      <form data-form="kamar" class="grid-form" id="form-kamar">
        <input type="hidden" name="id">
        <label>Nomor kamar *<input name="nomor_kamar" required maxlength="20" placeholder="mis. A-01"></label>
        <label>Tipe *<select name="tipe_kamar"><option>Standar</option><option>Deluxe</option></select></label>
        <label>Jenis *<select name="jenis_kamar"><option>Campur</option><option>Putra</option><option>Putri</option></select></label>
        <label>Harga / bulan *<input type="number" name="tarif_bulanan" min="0" step="50000" required></label>
        <label>Status<select name="status_kamar"><option>Tersedia</option><option>Nonaktif</option></select></label>
        <label class="span2">Deskripsi<textarea name="deskripsi" rows="2"></textarea></label>
        <fieldset class="span2 fas-field"><legend>Fasilitas kamar</legend>${pilihFasilitas}</fieldset>
        <label class="span2">Foto utama (JPG/PNG, maks. 2 MB)<input type="file" name="foto" accept=".jpg,.jpeg,.png"></label>
        <label class="span2">Foto kedua (JPG/PNG, maks. 2 MB, opsional)<input type="file" name="foto2" accept=".jpg,.jpeg,.png"></label>
        <label class="span2">Foto ketiga (JPG/PNG, maks. 2 MB, opsional)<input type="file" name="foto3" accept=".jpg,.jpeg,.png"></label>
        <div class="row span2"><button class="btn">Simpan kamar</button><button type="button" class="btn ghost" data-act="kamar-reset">Batal</button></div>
      </form>
    </section>
    <section class="card"><h3>Daftar kamar</h3>
      ${tabel(['Kamar / jenis', 'Fasilitas', 'Tarif bulanan', 'Status', 'Aksi'], list.map((k) => [
        `<strong>${esc(k.nomor_kamar)}</strong> · ${esc(k.tipe_kamar)}<br><small class="muted">${esc(k.jenis_kamar)}</small>`,
        `<small>${esc(k.daftar_fasilitas || 'Belum ada fasilitas')}</small>`,
        rp(k.tarif_bulanan), badge(k.status_kamar),
        `<div class="row"><button class="btn ghost small" data-act="kamar-edit" data-kamar='${esc(JSON.stringify(k))}'>Ubah</button>
         <button class="btn danger small" data-act="kamar-hapus" data-id="${k.id_kamar}">Hapus</button></div>`,
      ]))}
    </section>`;
}
const centangFasilitas = (ids) => {
  const set = new Set(String(ids || '').split(',').filter(Boolean));
  document.querySelectorAll('#form-kamar input[name=fasilitas]').forEach((c) => { c.checked = set.has(c.value); });
};
actions['kamar-tambah'] = () => {
  actions['kamar-reset']();
  $('#form-wrap').scrollIntoView({ behavior: 'smooth' });
};
actions['kamar-edit'] = (el) => {
  const k = JSON.parse(el.dataset.kamar);
  const f = $('#form-kamar');
  f.elements.id.value = k.id_kamar;
  for (const n of ['nomor_kamar', 'tipe_kamar', 'jenis_kamar', 'tarif_bulanan', 'deskripsi']) f.elements[n].value = k[n] ?? '';
  f.elements.status_kamar.value = k.status_kamar === 'Nonaktif' ? 'Nonaktif' : 'Tersedia';
  centangFasilitas(k.fasilitas_ids);
  $('#kamar-judul').textContent = 'Ubah kamar ' + k.nomor_kamar;
  $('#form-wrap').scrollIntoView({ behavior: 'smooth' });
};
actions['kamar-reset'] = () => {
  const f = $('#form-kamar');
  f.reset();
  f.elements.id.value = '';
  centangFasilitas('');
  $('#kamar-judul').textContent = 'Tambah kamar';
};
actions['kamar-hapus'] = async (el) => {
  if (!confirm('Hapus kamar ini? Pastikan tidak ada reservasi atau penghuni aktif.')) return;
  const r = await api(`/pemilik/kamar/${el.dataset.id}`, { method: 'DELETE' });
  toast(r.message);
  route();
};
forms.kamar = async (f) => {
  const id = f.elements.id.value;
  const fd = fdBersih(f);
  fd.delete('id');
  await api(id ? `/pemilik/kamar/${id}` : '/pemilik/kamar', { method: id ? 'PUT' : 'POST', body: fd });
  toast(id ? 'Kamar diperbarui' : 'Kamar ditambahkan');
  route();
};

actions['fas-reset'] = () => {
  const f = $('.fas-form');
  f.reset();
  f.elements.id.value = '';
  $('#fas-judul').textContent = 'Fasilitas yang tersedia';
};
actions['fas-ubah'] = (el) => {
  const x = JSON.parse(el.dataset.fas);
  const f = $('.fas-form');
  f.elements.id.value = x.id_fasilitas;
  f.elements.nama_fasilitas.value = x.nama_fasilitas;
  f.elements.deskripsi.value = x.deskripsi || '';
  $('#fas-judul').textContent = 'Ubah fasilitas';
  $('#fas-wrap').scrollIntoView({ behavior: 'smooth' });
};
actions['fas-hapus'] = async (el) => {
  if (!confirm(`Hapus fasilitas "${el.dataset.nama}"?`)) return;
  const r = await api(`/pemilik/fasilitas/${el.dataset.id}`, { method: 'DELETE' });
  toast(r.message);
  route();
};
forms.fasilitas = async (f) => {
  const id = f.elements.id.value;
  const body = { nama_fasilitas: f.elements.nama_fasilitas.value, deskripsi: f.elements.deskripsi.value };
  await api(id ? `/pemilik/fasilitas/${id}` : '/pemilik/fasilitas', { method: id ? 'PUT' : 'POST', body });
  toast(id ? 'Fasilitas diperbarui' : 'Fasilitas ditambahkan');
  route();
};

async function pPenghuni() {
  const list = await api('/pemilik/penghuni');
  return `${head('Data penghuni', 'Status dipantau melalui website.')}
    <section class="card"><h3>Penghuni aktif</h3>
      ${tabel(['Kamar / penghuni', 'Kontak', 'Mulai tinggal', 'Tarif', 'Aksi'], list.map((p) => [
        `<strong>${esc(p.nomor_kamar)}</strong> · ${esc(p.nama_lengkap)}`,
        `${esc(p.no_telepon)}<br><small class="muted">${esc(p.email)}</small>`,
        tgl(p.tanggal_mulai_sewa), rp(p.tarif_bulanan),
        `<button class="btn danger small" data-act="sewa-akhiri" data-id="${p.id_sewa}">Akhiri masa tinggal</button>`,
      ]))}
    </section>`;
}
actions['sewa-akhiri'] = async (el) => {
  const tglKeluar = prompt('Tanggal keluar (YYYY-MM-DD). Kamar akan kembali Tersedia dan akses penghuni dinonaktifkan. Riwayat tetap disimpan.', hariIni());
  if (!tglKeluar) return;
  if (!confirm('Konfirmasi akhiri masa tinggal?')) return;
  await api(`/pemilik/sewa/${el.dataset.id}/akhiri`, { method: 'POST', body: { tanggal_keluar: tglKeluar } });
  toast('Masa tinggal diakhiri');
  route();
};

async function pLaporan() {
  const list = await api('/pemilik/laporan');
  const hitung = (s) => list.filter((l) => l.status_laporan === s).length;
  return `${head('Laporan kerusakan', 'Setiap perubahan menyimpan pelaku serta tanggal dan waktu, tanpa notifikasi otomatis.')}
    <div class="pills"><a class="on" href="#/pemilik/laporan">Semua • ${list.length}</a>
      <a href="#/pemilik/laporan">Dikirim • ${hitung('Dikirim')}</a>
      <a href="#/pemilik/laporan">Diproses • ${hitung('Diproses')}</a>
      <a href="#/pemilik/laporan">Selesai • ${hitung('Selesai')}</a></div>
    <section class="card">
      ${list.length ? list.map((l) => `<form data-form="lap" data-id="${l.id_laporan}" class="item row">
        <div class="grow"><strong>${esc(l.judul_laporan)}</strong> ${badge(l.status_laporan)}
          <div class="muted small">${esc(l.kode_laporan)} · ${esc(l.nama_lengkap)} · Kamar ${esc(l.nomor_kamar)} · ${tgl(l.dibuat_pada)}</div>
          <p style="margin:6px 0 0">${esc(l.deskripsi)}</p></div>
        <select name="status" style="width:auto">${['Dikirim', 'Diproses', 'Selesai'].map((s) => `<option ${s === l.status_laporan ? 'selected' : ''}>${s}</option>`).join('')}</select>
        <input name="catatan" placeholder="Catatan tindak lanjut" maxlength="1000" style="width:260px">
        <button class="btn small">Simpan</button>
      </form>`).join('') : '<p class="muted">Belum ada laporan.</p>'}
    </section>`;
}
forms.lap = async (f) => {
  await api(`/pemilik/laporan/${f.dataset.id}`, { method: 'PATCH', body: formObj(f) });
  toast('Status laporan disimpan');
  route();
};

async function pProfil() {
  const k = await api('/pemilik/profil');
  return `${head('Profil kost', 'Ditampilkan kepada pencari dan penghuni. Rekening dipakai untuk instruksi transfer manual.')}
    <form data-form="profil" class="grid2">
      <section class="card stack">
        <h3>Identitas &amp; lokasi</h3>
        <label>Nama kost *<input name="nama_kost" required value="${esc(k.nama_kost)}"></label>
        <label>Alamat lengkap *<textarea name="alamat_lengkap" required rows="2">${esc(k.alamat_lengkap)}</textarea></label>
        <label>Tautan peta<input name="tautan_peta" value="${esc(k.tautan_peta)}"></label>
        <label>Deskripsi<textarea name="deskripsi" rows="2">${esc(k.deskripsi)}</textarea></label>
        <label>Peraturan kost (satu baris satu aturan)<textarea name="peraturan" rows="5">${esc(k.peraturan)}</textarea></label>
      </section>
      <div class="stack">
        <section class="card stack">
          <h3>Rekening pembayaran</h3>
          <label>Nama bank<input name="nama_bank" value="${esc(k.nama_bank)}"></label>
          <label>Nomor rekening<input name="nomor_rekening" value="${esc(k.nomor_rekening)}"></label>
          <label>Nama pemegang rekening<input name="nama_pemilik_rekening" value="${esc(k.nama_pemilik_rekening)}"></label>
          <p class="muted small" style="margin:0">Periksa kembali nama dan nomor rekening. Website tidak menggunakan payment gateway dan tidak memproses transfer otomatis.</p>
        </section>
        <section class="card stack">
          <h3>Sebelum menyimpan</h3>
          <p class="muted small" style="margin:0">Pastikan alamat, tautan peta, peraturan, dan rekening benar serta konsisten dengan informasi yang diberikan kepada penghuni.</p>
          <button class="btn full">Simpan profil kost</button>
          <button type="reset" class="btn ghost full">Batalkan perubahan</button>
        </section>
      </div>
    </form>`;
}
forms.profil = async (f) => {
  await api('/pemilik/profil', { method: 'PUT', body: formObj(f) });
  toast('Profil kost disimpan');
  route();
};

// ===== Mulai =====
route();
