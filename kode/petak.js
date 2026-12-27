// Halaman petak contoh: kendali dan tulisannya. Gambarnya dihitung di petak-lukis.js, di pekerja terpisah, supaya halaman selalu menjawab sentuhan.
const $ = (s) => document.querySelector(s), kanvas = $('canvas'), tombol = $('#jalan'), cara = $('#cara'), muat = $('#muat'), cari = new URLSearchParams(location.search);
const ukuran = () => ({ w: kanvas.clientWidth, h: kanvas.clientHeight, dpr: devicePixelRatio }), awal = { kanvas, alamat: location.search, tenang: matchMedia('(prefers-reduced-motion: reduce)').matches, ...ukuran() };
const siap = () => { muat.remove(); if (cari.get('hud') === '0') return; tombol.hidden = false; cara.classList.remove('hilang'); setTimeout(() => cara.classList.add('hilang'), 7000); };
const gagal = (e) => { console.error(e); muat.textContent = 'Petak contoh gagal dimuat. Coba muat ulang halamannya.'; };
let kirim = () => {};
if (!cari.has('utama') && kanvas.transferControlToOffscreen && new OffscreenCanvas(1, 1).getContext('webgl2')) {
  const pekerja = new Worker(new URL('./petak-lukis.js', import.meta.url), { type: 'module' }); pekerja.onmessage = ({ data }) => (data === 'siap' ? siap() : gagal(data)); pekerja.onerror = (e) => gagal(e.message || 'petak-lukis.js tidak termuat');
  awal.kanvas = kanvas.transferControlToOffscreen(); pekerja.postMessage(awal, [awal.kanvas]); kirim = (p) => pekerja.postMessage(p);
} else import('./petak-lukis.js').then(({ mulai, terima }) => { kirim = terima; return mulai(awal); }).then(siap, gagal);

const tekan = (k, ya) => kirim({ j: 'tekan', k, ya });
addEventListener('resize', () => kirim({ j: 'ukur', ...ukuran() })); addEventListener('blur', () => kirim({ j: 'lepas' }));
addEventListener('keydown', (e) => { if (/^(Key[WASD]|Arrow)/.test(e.code) && !e.metaKey && !e.ctrlKey) { tekan(e.code, true); if (e.target === kanvas) e.preventDefault(); } }); addEventListener('keyup', (e) => tekan(e.code, false));
let pegang = null; kanvas.addEventListener('pointerdown', (e) => { pegang = [e.pointerId, e.clientX, e.clientY]; kanvas.setPointerCapture(e.pointerId); });
kanvas.addEventListener('pointermove', (e) => { if (pegang?.[0] !== e.pointerId) return; kirim({ j: 'toleh', x: e.clientX - pegang[1], y: e.clientY - pegang[2] }); pegang = [e.pointerId, e.clientX, e.clientY]; });
for (const k of ['pointerup', 'pointercancel']) kanvas.addEventListener(k, () => { pegang = null; });
tombol.addEventListener('pointerdown', () => tekan('jalan', true)); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) tombol.addEventListener(k, () => tekan('jalan', false));
tombol.addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'Enter') tekan('jalan', true); }); tombol.addEventListener('keyup', () => tekan('jalan', false)); tombol.addEventListener('contextmenu', (e) => e.preventDefault());
