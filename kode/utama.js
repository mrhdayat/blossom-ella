// Halamannya: tulisan pembuka, jari dan tombol, suara, dan surat. Tamannya sendiri ada di taman.js.
import { buatSuara } from './suara.js';
import { bisa, dengarkan } from './mikrofon.js';
const $ = (id) => document.getElementById(id), kanvas = $('layar'), suara = buatSuara(), media = (q) => matchMedia(q).matches, layar = () => ({ w: kanvas.clientWidth, h: kanvas.clientHeight, dpr: devicePixelRatio });
const sapaan = (s) => s.length < 40; // paragraf pertama yang pendek ("Ella,") ditulis besar
const WAKTU = ['pagi', 'siang', 'sore', 'senja', 'malam'], tampilJam = (v) => { const m = $('matahari'), w = WAKTU[Math.round(v)]; m.style.setProperty('--u', v / 4); m.dataset.waktu = w; $('jam').setAttribute('aria-valuetext', w); suara.jam(v); }; tampilJam(4);
const NAMA_BUNGA = { tulip: 'tulip', kosmos: 'kosmos', margerit: 'margerit', karpet: 'floks', mawar: 'mawar', lavender: 'lavender' };
const asalLembar = (e, x, y) => { e.style.setProperty('--x', ((x + 1) / 2) * innerWidth - e.offsetLeft - e.offsetWidth / 2 + 'px'); e.style.setProperty('--y', ((1 - y) / 2) * innerHeight - e.offsetTop - e.offsetHeight / 2 + 'px'); }; // titik kupu-kupu kertasnya, dilihat dari tengah lembarnya
let kirim = () => {}, dibuka = false, dipetik = false, pernahTerbang = false, berbintang = false, lembar = [], jedaAjak; // lembar: potongan suratnya
const ajak = (nyala = false) => { clearTimeout(jedaAjak); $('petunjuk2').classList.toggle('muncul', nyala && !dipetik && $('tiup').hidden); if (nyala) jedaAjak = setTimeout(ajak, 12000); }; // mengajak memetik bunga, sampai pernah memetik
function gagal(e) { console.error(e); if (window.siap) return; $('gagal').hidden = false; $('gagal').firstElementChild.textContent = /webgl/i.test(e?.message || e) ? 'Browser ini belum bisa menampilkan tamannya. Coba buka lewat Safari atau Chrome versi terbaru.' : 'Tamannya belum bisa dibuka. Cek internetnya, lalu muat ulang.'; }
for (const n of ['error', 'unhandledrejection']) addEventListener(n, (e) => gagal(e.reason || e.message));

// ---------- Pesan dari taman ----------
const TERIMA = {
  maju({ p }) { p = Math.round(p); $('persen').textContent = p + '%'; $('muat').setAttribute('aria-valuenow', p); document.documentElement.style.setProperty('--muat', p / 100); },
  siap() { window.siap = true; document.body.classList.add('siap'); kirim({ j: 'ukuran', ...layar() }); }, gagal: (p) => gagal(p.pesan), ulang: () => location.reload(),
  langkah: () => suara.langkah(), warna: () => suara.mekar(), tulis: () => suara.tulis(), udara: (p) => suara.perbarui(p.dt, p), cebur: (p) => suara.cebur(p.kuat),
  petunjuk({ tahap }) { $('petunjuk').classList.add('pergi'); if (tahap > 1 && !$('lembar').matches('.buka')) ajak(true); },
  petik() { dipetik = true; ajak(); suara.petik(); },
  hinggap: () => suara.kertas(), terkumpul: () => suara.terkumpul(),
  lembar({ i, x, y }) { const e = $('lembar'); e.dataset.sapa = !i && sapaan(lembar[0]); e.firstElementChild.textContent = lembar[i]; asalLembar(e, x, y); e.className = 'buka'; ajak(); suara.lembar(); },
  lipat({ x, y }) { const e = $('lembar'); asalLembar(e, x, y); e.className = 'lipat'; ajak(true); suara.kertas(); },
  potret({ gambar, isi }) { const f = $('buket'), a = f.querySelector('[download]'), lama = f.querySelector('[rel], img'), g = new Image(960, 1140); URL.revokeObjectURL(a.href); URL.revokeObjectURL(lama?.href); lama?.remove(); $('meja').hidden = true; g.alt = 'Buket dari bunga yang kamu petik: ' + new Intl.ListFormat('id').format(Object.entries(isi).map(([n, b]) => b + ' ' + NAMA_BUNGA[n])) + '.'; g.src = a.href = URL.createObjectURL(gambar); f.prepend(g); f.hidden = false; $('surat').classList.add('berbuket'); },
  async meja({ berkas }) { // iPhone: gambarnya jadi pintu ke kamera, yang menaruh buket itu di meja sungguhan. Safari mensyaratkan tautannya hanya berisi satu gambar
    const g = $('buket').querySelector('img'), a = document.createElement('a'), titip = await fetch('./buket.usdz', { method: 'POST', body: berkas }).then((r) => (r.ok ? r.text() : ''), () => ''); if (!g.isConnected) return;
    a.rel = 'ar'; a.href = /^\.\/buket\.usdz\?n=\w+$/.test(titip) ? titip : URL.createObjectURL(berkas); a.setAttribute('aria-describedby', 'meja'); g.replaceWith(a); a.append(g); $('meja').hidden = false; // server.mjs memberinya alamat biasa; di hosting lain dipakai alamat blob
  },
  tiba: () => document.body.classList.add('tiba'),
  henti({ nada }) { ajak(); suara.henti(nada); }, // selama waktunya berhenti bunganya tidak bisa dipetik, jadi ajakannya ikut hilang
  kalung: () => suara.kalung(), sosok: () => suara.sosok(),
  dandelion({ tahap, n }) {
    if (tahap === 'biji') { clearTimeout(jedaTiup); return suara.biji(n); } berhentiDengar(); ajak();
    if (tahap === 'ajak') ajakTiup(); else if (tahap === 'pergi') kataTiup(''); else { kataTiup(tahap === 'habis' ? 'Bijinya naik ke langit. Nanti malam, lihat ke atas.' : 'Lihat ke atas. Bijinya sudah jadi bintang.'); suara.rasi(); jedaTiup = setTimeout(kataTiup, 9000, ''); }
  },
  intip({ x, z, lebar, foto }) { fetch('./angin', { method: 'POST', body: JSON.stringify({ x, z, lebar, foto }) }).catch(() => {}); }, // untuk yang sedang menerbangkan kupu-kupu birunya
  jam({ nilai }) { $('jam').value = nilai; tampilJam(nilai); $('ajakJam').classList.add('pergi'); }, // mataharinya ditarik langsung di langit
  bintang({ tinggi }) { suara.bintang(tinggi); berbintang = true; if (document.body.dataset.lukis !== undefined) document.body.dataset.lukis = 'ada'; }, nada: (p) => suara.bintang(p.tinggi),
  terbang({ nada }) { suara.terbang(nada); if (nada === 'mendarat') { delete document.body.dataset.terbang; document.body.classList.add('bebas'); setTimeout(() => $('ajakJam').classList.add('pergi'), 15000); } else document.body.dataset.terbang = nada; },
}, terima = (p) => TERIMA[p.j](p);

// ---------- Meniup dandelion lewat mikrofon ----------
let jedaTiup, tutupMik = null, mendengar = false, giliran = 0; const kataTiup = (kata, mik = false) => { clearTimeout(jedaTiup); $('tiup').hidden = !kata; $('kataTiup').textContent = kata; $('mik').hidden = !mik; }, berhentiDengar = () => { mendengar = false; giliran++; tutupMik?.(); tutupMik = null; suara.pelan(false); };
const ajakTiup = () => kataTiup(media('(pointer: coarse)') ? 'Sentuh dan tahan dandelionnya untuk meniup.' : 'Klik dan tahan dandelionnya untuk meniup, atau tekan E.', bisa());
$('mik').addEventListener('click', async () => {
  berhentiDengar(); mendengar = true; const ini = giliran; kataTiup('Tiup ke arah mikrofon. Suaranya tidak direkam.'); suara.pelan(true);
  try { const tutup = await dengarkan((kuat) => kirim({ j: 'tiup', kuat })); if (ini !== giliran) return tutup(); /* ia sudah pergi sebelum izinnya dijawab */ tutupMik = tutup; jedaTiup = setTimeout(kataTiup, 9000, 'Belum terdengar. Tiup lebih dekat, atau tahan dandelionnya.'); }
  catch { if (ini === giliran) { berhentiDengar(); kataTiup('Mikrofonnya tidak aktif. Tahan saja dandelionnya.'); } }
});

// ---------- Menyalakan taman ----------
const awal = { kanvas, ...layar(), hemat: media('(pointer: coarse)'), tenang: media('(prefers-reduced-motion: reduce)'), akhir: new URLSearchParams(location.search).has('akhir') };
if (kanvas.transferControlToOffscreen && new OffscreenCanvas(1, 1).getContext('webgl2')) {
  const pekerja = new Worker(new URL('./taman.js', import.meta.url), { type: 'module' }); pekerja.onmessage = (e) => terima(e.data); pekerja.onerror = (e) => gagal(e.message || 'taman.js tidak termuat');
  awal.kanvas = kanvas.transferControlToOffscreen(); pekerja.postMessage(awal, [awal.kanvas]); kirim = (p) => pekerja.postMessage(p);
} else import('./taman.js').then(async ({ buka }) => { kirim = await buka(awal, terima); });

// ---------- Jari, tetikus, dan papan ketik ----------
kanvas.addEventListener('pointerdown', (e) => { if (!dibuka) return; kanvas.setPointerCapture(e.pointerId); kirim({ j: 'turun', id: e.pointerId, x: e.clientX, y: e.clientY, sentuh: e.pointerType !== 'mouse', kanan: e.button === 2 }); });
kanvas.addEventListener('pointermove', (e) => { if (dibuka && (e.buttons || e.pointerType !== 'mouse')) kirim({ j: 'geser', id: e.pointerId, x: e.clientX, y: e.clientY }); });
for (const n of ['pointerup', 'pointercancel']) kanvas.addEventListener(n, (e) => kirim({ j: 'angkat', id: e.pointerId, batal: n === 'pointercancel' }));
kanvas.addEventListener('wheel', (e) => { e.preventDefault(); if (dibuka) kirim({ j: 'roda', d: e.deltaY }); }, { passive: false });
addEventListener('keydown', (e) => { if (/^(Key[WASDE]|Arrow|Shift)/.test(e.code) && !e.metaKey && !e.ctrlKey && !e.altKey && dibuka && !$('surat').open && !(e.target === $('jam') && e.code.startsWith('Arrow'))) { if (e.code === 'KeyE') { if (!e.repeat) kirim({ j: 'petik' }); return; } kirim({ j: 'tekan', kode: e.code }); if (!e.code.startsWith('Shift')) e.preventDefault(); } });
addEventListener('keyup', (e) => kirim({ j: 'lepas', kode: e.key === 'Meta' ? '' : e.code })); // Mac tidak mengabarkan tombol yang dilepas selama Command ditekan
addEventListener('pointerup', () => { if (document.activeElement === $('jam')) kanvas.focus({ preventScroll: true }); }); // sesudah mataharinya digeser dengan tetikus, tombol panah kembali untuk berjalan
addEventListener('blur', () => kirim({ j: 'lepas' })); new ResizeObserver(() => kirim({ j: 'ukuran', ...layar() })).observe(kanvas);
kanvas.addEventListener('contextmenu', (e) => e.preventDefault()); // tekan lama di HP berarti berjalan
const terjaga = () => navigator.wakeLock?.request('screen').catch(() => {}); // layar HP tidak meredup saat menunggu lenteranya datang
document.addEventListener('visibilitychange', () => { kirim({ j: 'jeda', diam: document.hidden }); suara.tidur(document.hidden); if (document.hidden && mendengar) { berhentiDengar(); ajakTiup(); } if (dibuka && !document.hidden) terjaga(); });

// Kupu-kupu birunya bisa diterbangkan dari HP lain (sayap.html), selama tamannya dibuka lewat server.mjs --hp. Tanpa --hp servernya menjawab 204 dan tidak ada yang tersambung
const tungguSayap = () => { if (location.protocol === 'http:') new EventSource('./angin').onmessage = (e) => kirim({ j: 'sayap', ...JSON.parse(e.data) }); };

// ---------- Tombol dan surat ----------
$('masuk').addEventListener('click', () => { if (dibuka) return; dibuka = true; document.body.classList.add('masuk'); $('pembuka').inert = true; kanvas.focus({ preventScroll: true }); suara.mulai(); suara.sketsa(); terjaga(); tungguSayap(); kirim({ j: 'masuk', lama: lembar.map((s) => 3 + s.length * 0.06) }); });
$('suara').addEventListener('click', () => { const nyala = $('suara').getAttribute('aria-pressed') !== 'true'; $('suara').setAttribute('aria-pressed', nyala); suara.bisu(!nyala); });
$('buka').addEventListener('click', () => { kirim({ j: 'baca', ar: document.createElement('a').relList.supports('ar') }); $('surat').showModal(); $('surat').scrollTop = 0; }); $('turun').addEventListener('click', () => { kirim({ j: 'mendarat' }); kanvas.focus({ preventScroll: true }); });
$('surat').addEventListener('close', () => { kanvas.focus({ preventScroll: true }); if (pernahTerbang) return; pernahTerbang = true; document.body.dataset.terbang = 'tunggu'; setTimeout(() => kirim({ j: 'terbang' }), 2200); }); // pertama kali suratnya dilipat: ia diangkat ke langit. Sesudah itu tombolnya kembali, suratnya bisa dibaca lagi
$('jam').addEventListener('input', () => { const nilai = $('jam').valueAsNumber; tampilJam(nilai); $('ajakJam').classList.add('pergi'); kirim({ j: 'jam', nilai }); });
$('lukis').addEventListener('click', () => { const nyala = document.body.dataset.lukis === undefined; if (nyala) { document.body.dataset.lukis = berbintang ? 'ada' : ''; $('jam').value = 4; tampilJam(4); } else delete document.body.dataset.lukis; $('lukis').textContent = nyala ? 'Selesai' : 'Lukis langit'; kirim({ j: 'lukis', nyala }); }); // hanya bisa di malam hari, jadi waktunya ikut berpindah
$('hapus').addEventListener('click', () => { berbintang = false; document.body.dataset.lukis = ''; suara.hapus(); kirim({ j: 'hapus' }); $('lukis').focus(); });
// Isi surat ada di surat.txt supaya mudah diganti; paragraf dipisah satu baris kosong
fetch('./surat.txt').then((r) => (r.ok ? r.text() : Promise.reject('surat.txt tidak terbaca'))).then((s) => {
  const p = s.trim().split(/\n\s*\n/); $('isi').dataset.sapa = sapaan(p[0]); for (const q of p) $('isi').appendChild(document.createElement('p')).textContent = q;
  lembar = p.slice(0, -1).slice(0, 5).map((q) => (q.length > 220 ? q.slice(0, 215).replace(/\s+\S*$/, '') + ' …' : q)); // ditemukan satu per satu di jalan; paragraf terakhir baru datang bersama lenteranya
});