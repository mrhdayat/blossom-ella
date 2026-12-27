// Menerbangkan kupu-kupu biru di taman Ella dari HP ini. Yang dikirim hanya letak jarinya, ke server di alamat yang sama.
const $ = (id) => document.getElementById(id), bidang = $('bidang'), alamat = './angin?k=' + encodeURIComponent(location.hash.slice(1)), foto = bidang.querySelectorAll('img'), titik = $('peta').querySelector('circle'), TOMBOL = [...document.querySelectorAll('[data-gambar]')], LAMA = { hati: 5000, ella: 8200 };
let x = 0, y = 0.1, dipegang = false, berubah = false, sibuk = false, terakhir = 0, ke = 0, sepi;
const kabar = (s) => { if ($('kabar').textContent !== s) $('kabar').textContent = s; }, tunggu = () => { kabar('Menunggu Ella membuka tamannya.'); };

// ---------- Yang sedang Ella lihat ----------
function sambung() {
  const a = new EventSource(alamat); a.onopen = tunggu; a.onerror = () => kabar(a.readyState === 2 ? 'Alamatnya tidak dikenal. Salin lagi dari jendela servernya.' : 'Sambungannya putus. Mencoba lagi.');
  a.onmessage = async ({ data }) => {
    const p = JSON.parse(data); clearTimeout(sepi); sepi = setTimeout(tunggu, 5000); kabar('Ini yang sedang Ella lihat.'); bidang.style.setProperty('--lebar', p.lebar); titik.setAttribute('cx', p.x); titik.setAttribute('cy', p.z);
    if (p.foto) { const g = foto[++ke % 2]; g.src = p.foto; await g.decode().catch(() => {}); g.classList.add('depan'); foto[(ke + 1) % 2].classList.remove('depan'); }
  };
}

// ---------- Terbang ----------
async function kirim(p) { sibuk = true; terakhir = performance.now(); try { await fetch(alamat, { method: 'POST', body: JSON.stringify(p) }); } catch { kabar('Sambungannya putus. Mencoba lagi.'); } sibuk = false; }
const klem = (v) => Math.min(1, Math.max(-1, v)), letakkan = (a, b) => { x = klem(a); y = klem(b); berubah = true; $('kupu').style.setProperty('--x', x * 0.92); $('kupu').style.setProperty('--y', y * 0.92); bidang.classList.add('terbang'); };
const jari = (e) => { const r = bidang.getBoundingClientRect(); letakkan((((e.clientX - r.left) / r.width) * 2 - 1) / 0.92, (1 - ((e.clientY - r.top) / r.height) * 2) / 0.92); };
bidang.addEventListener('pointerdown', (e) => { if (e.button || dipegang) return; dipegang = true; bidang.setPointerCapture(e.pointerId); jari(e); });
bidang.addEventListener('pointermove', (e) => { if (bidang.hasPointerCapture(e.pointerId)) jari(e); });
bidang.addEventListener('lostpointercapture', () => { dipegang = false; setTimeout(() => { if (!dipegang) bidang.classList.remove('terbang'); }, 3000); });
bidang.addEventListener('contextmenu', (e) => e.preventDefault());
bidang.addEventListener('keydown', (e) => { const g = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (!g) return; e.preventDefault(); letakkan(x + g[0], y + g[1]); });
setInterval(() => { if (!sibuk && (berubah || (dipegang && performance.now() - terakhir > 500))) { berubah = false; kirim({ x, y }); } }, 60); // jari yang diam tetap berarti sedang memegang kupu-kupunya
for (const t of TOMBOL) t.addEventListener('click', () => { for (const q of TOMBOL) q.disabled = true; setTimeout(() => { for (const q of TOMBOL) q.disabled = false; }, LAMA[t.dataset.gambar]); kirim({ gambar: t.dataset.gambar }); });

addEventListener('hashchange', () => location.reload()); // kunci baru ditempel di tab yang sama
if (location.hash.length > 1) sambung(); else kabar('Alamatnya belum lengkap. Salin lagi dari jendela servernya.');