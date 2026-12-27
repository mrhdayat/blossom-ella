// Tamannya: merangkai semua bagian tiga dimensi, mengatur langkah pengunjung, waktu, dan cerita.
// Berjalan di worker, jadi halamannya tetap lancar selama taman dirakit. Di browser tanpa WebGL di worker (iOS 16 ke bawah) dijalankan langsung oleh halaman.
import * as THREE from '../pustaka/three.module.js';
import { uC, aturWaktu, arahSurya, buatBayangan, terang } from './cahaya.js';
import { tinggi, jalur, majuDi, susul, jarakDanau, JALAN, klem, lerp, ss, POHON, POHON2 } from './dunia.js';
import { buatLangit } from './langit.js';
import { buatTanah, buatDanau } from './tanah.js';
import { buatGambar } from './gambar.js';
import { muatBentuk } from './tanaman.js';
import { buatLadang, buatRumput, buatJejak, kerucut } from './ladang.js';
import { buatPohon } from './pohon.js';
import { buatBenda } from './benda.js';
import { buatKupu } from './kupu.js';
import { buatMalam } from './malam.js';
import { buatSatwa } from './satwa.js';
import { buatBuket } from './buket.js';
import { buatUsdz } from './meja.js';
import { buatLembar } from './lembar.js';
import { buatTerbang } from './terbang.js';
import { buatHenti } from './henti.js';
import { buatKalung } from './kalung.js';
import { buatSosok } from './sosok.js';
import { buatBintang } from './bintang.js';
import { buatTiup } from './tiup.js';
import { buatPandu } from './pandu.js';

// layar: { w, h, dpr }. kirim: mengirim pesan { j: jenis, ... } ke halaman. Hasilnya: penerima pesan dari halaman
export async function buka({ kanvas, hemat, tenang, akhir, ...layar }, kirim) {
  const napas = () => new Promise((ok) => setTimeout(ok, 0)), renderer = new THREE.WebGLRenderer({ canvas: kanvas, antialias: false, powerPreference: 'high-performance' }); renderer.info.autoReset = false;
  const scene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(52, 1, 0.08, 420); kanvas.addEventListener('webglcontextrestored', () => kirim({ j: 'ulang' })); // HP bisa mencabut WebGL saat berpindah aplikasi

  // ---------- Memuat: 70% pertama unduhan, sisanya merakit ----------
  const TOTAL = 19e6; let terima = 0, batas = 1 / 52; const maju = (p) => kirim({ j: 'maju', p }), tambah = (n) => { terima += n; maju(Math.min(70, (terima / TOTAL) * 70)); };
  { const s = []; let lalu = 0; const ukur = (k) => { if (lalu) s.push(k - lalu); lalu = k; if (s.length < 15) requestAnimationFrame(ukur); else batas = klem((s.sort((a, b) => a - b)[3] * 1.15) / 1000, 1 / 52, 1 / 26); }; requestAnimationFrame(ukur); } // HP yang sedang hemat daya hanya memberi 30 gambar per detik: itu bukan tanda keteteran
  const gambar = async (n, warna) => { const b = await (await fetch(new URL('../aset/' + n, import.meta.url))).blob(), t = new THREE.Texture(await createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; if (warna) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; tambah(b.size); return t; };
  const [tAwan, tKelopak, tDaun, tulip, kosmos, margerit, mawar, floks] = await Promise.all([gambar('awan.webp'), gambar('kelopak.jpg'), gambar('daun.webp', true), ...['tulip', 'kosmos', 'margerit', 'mawar', 'floks'].map((n) => muatBentuk(n, tambah))]);
  const berkas = async (n) => { const r = await fetch(new URL('../aset/' + n, import.meta.url)); if (!r.ok) throw new Error(n + ' ' + r.status); const b = await r.arrayBuffer(); tambah(b.byteLength); return b; }, bacaJson = async (n) => JSON.parse(new TextDecoder().decode(await berkas(n)));
  const TEK = ['sakura', 'sakura_n', 'hijauan', 'hijauan_n', 'kulit', 'kulit_n', 'lumut', 'kayu', 'kasar-benda', 'jalan', 'jalan_n', 'tepi', 'tepi_n', 'hamparan', 'hamparan_n', 'gugur', 'gugur_n', 'kasar-tanah'], [M, B, tek] = await Promise.all([bacaJson('taman.json'), berkas('taman.bin'), Promise.all(TEK.map(async (n) => [n, await gambar('petak-' + n + '.webp', !/_n$|^kasar/.test(n))])).then(Object.fromEntries)]);
  const nol = new THREE.DataTexture(new Uint8Array(4), 1, 1); nol.needsUpdate = true; uC.uJejak.value = nol; uC.uAnginKuat.value = tenang ? 0.35 : 1; aturWaktu(0); await napas();
  const langit = buatLangit(renderer, scene, tAwan, hemat); maju(76); await napas(); buatTanah(scene, tek); const danau = buatDanau(scene, renderer), bayangan = buatBayangan(renderer, hemat ? 1536 : 2048), citra = buatGambar(renderer, kamera, 4);
  const ladang = buatLadang(scene, { tulip, kosmos, margerit, mawar, karpet: floks }, { tKelopak, tDaun, mutu: hemat ? 0.55 : 1, bayangan }); maju(86); await napas(); const pohon = buatPohon(scene, renderer, { M, B, tek, bayangan, hemat }), benda = buatBenda(scene, { M, B, tek, bayangan }); maju(94); await napas();
  const rumput = buatRumput(scene, hemat ? 0.55 : 1), jejak = buatJejak(renderer), kupu = buatKupu(scene, ladang, hemat), malam = buatMalam(scene, hemat), satwa = buatSatwa(scene, ladang, danau, { hemat, tenang, kirim }), bentukBunga = { tulip, kosmos, margerit, mawar, karpet: floks, lavender: null }, buket = buatBuket(scene, bentukBunga, { tKelopak, tDaun, tenang }), lembar = buatLembar(kupu, kirim), terbang = buatTerbang(scene, { hemat, tenang, kirim }), henti = buatHenti(scene, { hemat, kirim }), kalung = buatKalung(scene, ladang, { tKelopak, tDaun, hemat, bayangan, kirim }), sosok = buatSosok(kirim), bintang = buatBintang(scene, { hemat, tenang, kirim }), tiup = buatTiup(scene, { hemat, kirim }), pandu = buatPandu(kupu, kamera, kirim);

  // ---------- Layar ----------
  const tajamMin = hemat ? Math.min(1.5, layar.dpr) : 1; let maksFov = 52, tajam = klem(Math.sqrt((hemat ? 0.94e6 : 1.73e6) / (layar.w * layar.h)), 1, Math.min(layar.dpr, 2));
  function ukuran() { const { w, h } = layar; maksFov = w < h ? 64 : 52; kamera.aspect = w / h; renderer.setPixelRatio(tajam); renderer.setSize(w, h, false); citra.ukuran(Math.round(w * tajam), Math.round(h * tajam)); }
  ukuran();

  // Riak cahaya: empat yang terakhir, masing-masing tiga detik (lihat riakan() di cahaya.js)
  const RIAK = uC.uRiak.value.elements, lahir = [-9, -9, -9, -9]; let keR = 0; const riak = () => { keR = (keR + 1) % 4; lahir[keR] = t; RIAK[keR] = diri.x; RIAK[4 + keR] = diri.z; }, jalankanRiak = () => { for (let i = 0; i < 4; i++) { const u = klem((t - lahir[i]) / 3); RIAK[8 + i] = 0.2 + 15 * u; RIAK[12 + i] = 1.1 * (1 - u) ** 1.7 * ss(0, 0.06, u); } };

  // ---------- Berjalan dan melihat ----------
  const arahAwal = layar.w < layar.h ? 0.075 : 0.02, diri = { x: -4, z: 21, y: tinggi(-4, 21) + 1.35, yaw: arahAwal, pitch: -0.04, fov: maksFov, lx: 0, lz: 0, langkah: 0 }, tuju = { yaw: arahAwal, pitch: -0.04, fov: maksFov }, jari = new Map(), tombol = new Set(); let jepit = 0, dibuka = false, beku = false, lihatSendiri = false;
  const BATANG = [{ ...POHON, r: 1.25 }, ...POHON2.map((p) => ({ ...p, r: 0.42 * p.sk })), tiup.batang, ...benda.batang];
  function gerak(dt) {
    const ada = (...k) => (k.some((x) => tombol.has(x)) ? 1 : 0); let maju = ada('KeyW', 'ArrowUp') - ada('KeyS', 'ArrowDown'), geser = ada('KeyD') - ada('KeyA'); tuju.yaw += (ada('ArrowRight') - ada('ArrowLeft')) * dt * 1.25;
    if (jari.size === 1 && !lukis) { const [j] = jari.values(); if (j.sentuh && j.surya === false && !j.tiup && (j.jalan ||= performance.now() - j.t > 220 && j.geser < 14)) maju = 1; } // ditahan diam = berjalan; langsung digeser = hanya melihat
    const laju = (ada('ShiftLeft', 'ShiftRight') ? 2.6 : 1.3) * (0.45 + 0.55 * (diri.fov / maksFov)), s = Math.sin(diri.yaw), c = Math.cos(diri.yaw), n = Math.hypot(maju, geser) || 1, h = 1 - Math.exp(-dt * 4.5);
    diri.lx += (((s * maju + c * geser) / n) * laju - diri.lx) * h; diri.lz += (((-c * maju + s * geser) / n) * laju - diri.lz) * h; diri.x += diri.lx * dt; diri.z += diri.lz * dt;
    for (const p of BATANG) { const dx = diri.x - p.x, dz = diri.z - p.z, d = Math.hypot(dx, dz); if (d < p.r) { diri.x = p.x + (dx / d) * p.r; diri.z = p.z + (dz / d) * p.r; } }
    for (let k = 0; k < 3 && jarakDanau(diri.x, diri.z) < 9.0; k++) { const e = 0.05, a = jarakDanau(diri.x, diri.z), gx = (jarakDanau(diri.x + e, diri.z) - a) / e, gz = (jarakDanau(diri.x, diri.z + e) - a) / e, g = gx * gx + gz * gz || 1; diri.x += (gx * (9.0 - a)) / g; diri.z += (gz * (9.0 - a)) / g; } // tepi danau
    const ex = (diri.x - 2) / 41, ez = (diri.z + 8) / 42, e = Math.hypot(ex, ez); if (e > 1) { diri.x = 2 + (ex / e) * 41; diri.z = -8 + (ez / e) * 42; } // batas lembah
    if (tengadah !== null) { const s = tengadah - tuju.pitch; tuju.pitch += klem(s, -0.35 * dt, 0.35 * dt); if (Math.abs(s) < 0.005) tengadah = null; } const m = 1 - Math.exp(-dt * 12); diri.yaw += (tuju.yaw - diri.yaw) * m; diri.pitch += (tuju.pitch - diri.pitch) * m; diri.fov += (tuju.fov - diri.fov) * m; const l = Math.hypot(diri.lx, diri.lz), lama = Math.floor(diri.langkah / 0.92); diri.langkah += l * dt; if (Math.floor(diri.langkah / 0.92) > lama) { kirim({ j: 'langkah' }); riak(); } // satu nada tiap langkah
    diri.y += (tinggi(diri.x, diri.z) + 1.35 + (tenang ? 0 : Math.sin(diri.langkah * 4.4) * 0.012 * Math.min(1, l)) - diri.y) * (1 - Math.exp(-dt * 7));
  }

  // Memetik: x, y titik di layar (-1 sampai 1). longgar: setengah tinggi layar
  function petik(x, y, longgar) { if (!dibuka || beku || terbang.aktif || henti.laju < 0.5) return; const b = ladang.tunjuk(kamera, x, y, longgar); if (!b) return; if (b.habis) ladang.cabut(b.i, t); buket.tambah(b, t); kirim({ j: 'petik', nama: b.nama }); }

  // Sesudah turun dari langit, waktunya ada di tangannya: lewat lengkung di atas layar, atau dengan menarik mataharinya langsung. jamBebas: jam yang ia minta, -1 selama ceritanya belum selesai
  let jamBebas = -1, lukis = false, tengadah = null, ganda = false; const bidik = new THREE.Vector3(), surya = new THREE.Vector3(), arahJari = (x, y) => bidik.set((x / layar.w) * 2 - 1, 1 - (y / layar.h) * 2, 0.5).unproject(kamera).sub(kamera.position).normalize();
  const minta = (v) => { jamBebas = v; kirim({ j: 'jam', nilai: v }); }, tarik = (d) => { let b = jamBebas, m = -2; if (d.y < 0 && b > 2 && b < 3.5) b += 0.05; /* jarinya sudah di bawah cakrawala: mataharinya ikut tenggelam */ else for (let q = -0.3; q <= 0.3; q += 0.02) { const s = klem(jamBebas + q, 0, 4); arahSurya(s, surya); const e = surya.dot(d); if (e > m) { m = e; b = s; } } minta(b); }; // dicari jam yang letak mataharinya paling dekat dengan jarinya

  // Jari yang turun di bola dandelionnya meniupnya, bukan berjalan atau memetik
  const kenaDandelion = (x, y) => { if (!tiup.dekat) return false; bidik.copy(tiup.titik).project(kamera); return bidik.z < 1 && Math.hypot(((bidik.x + 1) / 2) * layar.w - x, ((1 - bidik.y) / 2) * layar.h - y) < 44 + (tiup.jari / kamera.position.distanceTo(tiup.titik) / Math.tan((diri.fov * Math.PI) / 360)) * layar.h * 0.6; };

  let ke = 0, terbangNanti = false; async function potret(ar) { // layarnya langsung digambar ulang, jadi pemotretannya tidak kelihatan
    const foto = buket.potret({ renderer, citra, kamera, scene, jam }), ini = ++ke; if (!foto) return; ukuran(); tata(0); citra.gambar(scene); kirim({ j: 'potret', gambar: await foto, isi: buket.isi });
    if (ar) try { hitung = -1e9; /* merakitnya menahan beberapa gambar: itu bukan tanda perangkatnya keteteran */ const berkas = await buatUsdz(renderer, buket.tangkai.filter((b) => b.lepas > 1e8), bentukBunga, { tKelopak, tDaun }); if (ini === ke) kirim({ j: 'meja', berkas }); } catch (e) { console.error(e); } finally { hitung = -30; lamanya = 0; } // tanpa berkas ini suratnya tetap utuh, hanya tidak ada ajakan ke mejanya
  }

  // ---------- Cerita ----------
  let t = 0, jam = 0, capai = 0, rasi = false, mulai = -1, tertulis = false, dibaca = false, tiba = false, lewat = 0; const JAM = [[0, 0], [0.16, 0.45], [0.32, 1], [0.47, 1.4], [0.60, 1.75], [0.70, 2.1], [0.78, 2.35], [0.87, 3], [0.93, 3.6], [0.965, 4], [1, 4]];
  const jamDi = (m) => { let i = 0; while (i < JAM.length - 2 && m > JAM[i + 1][0]) i++; return lerp(JAM[i][1], JAM[i + 1][1], klem((m - JAM[i][0]) / (JAM[i + 1][0] - JAM[i][0]))); };
  function masuk({ lama = [] } = {}) { if (dibuka) return; dibuka = true; mulai = t; lembar.mulai(lama, capai > 0.9); langit.mulaiCerita(t + 3); satwa.mulai(t); uC.uTersingkap.value = 1; uC.uGelombang.value = 400; }
  // Pembukaan: tamannya digambar pensil dulu, lalu warnanya menyebar dari langkah pertamanya sampai ke langit. Kalau ia diam saja, warnanya datang sendiri
  const sketsa = citra.u.uSketsa.value.set(akhir ? 0 : 1, 0, -9, 0), diDepan = new THREE.Vector3(); let warnai = -1; function pembukaan(u) {
    if (!sketsa.x) return; sketsa.y = Math.min(1.1, u / 3.4); if (warnai < 0 && u > 1 && (diri.langkah > 0.35 || u > 16)) { warnai = t; uC.uAsal.value.set(diri.x, diri.z); kirim({ j: 'warna' }); } if (warnai < 0) return; const w = t - warnai;
    if (tenang) sketsa.x = 1 - ss(0, 2.5, w); else { sketsa.z = uC.uSapu.value = 0.6 * (Math.exp(w * 0.85) - 1) + w * 1.2; if (w > 7.6) { sketsa.x = 0; uC.uSapu.value = -99; } }
  }
  function cerita(dt) {
    if (mulai < 0) { uC.uTersingkap.value = 0; uC.uGelombang.value = 0; uC.uNama.value = 0; return; } const u = t - mulai; const tahap = diri.langkah > 5 && u > 11 ? 2 : diri.langkah > 1.5 ? 1 : 0; if (tahap > lewat) { lewat = tahap; kirim({ j: 'petunjuk', tahap }); }
    if (!terbang.aktif) uC.uTersingkap.value = 1; pembukaan(u); if (u > 1.6 && !tertulis) { tertulis = true; kirim({ j: 'tulis' }); } uC.uNama.value = klem((u - 1.6) / 6, 0, 1.1); // namanya ikut digambar
    if (!rasi && tiup.bagian > 0.15 && !tiup.dekat && uC.uMalam.value > 0.55 && !terbang.aktif) { rasi = true; bintang.rasi(diri.yaw, layar.w < layar.h, t, tiup.bagian); kirim({ j: 'dandelion', tahap: 'bintang' }); } // biji yang tadi ditiup muncul lagi di langit yang sedang ia pandang
    if (!terbang.aktif && jalur(diri.x, diri.z) < 6) capai = susul(capai, majuDi(diri.x, diri.z), dt); jam += jamBebas < 0 ? klem(jamDi(capai) - jam, -dt * 0.05, dt * 0.05) : (jamBebas - jam) * (1 - Math.exp(-dt * 5)); aturWaktu(jam); if (capai > 0.955 && jam > 3.7 && lembar.selesai && malam.mulai(t)) lihatSendiri = false;
    if (malam.menoleh && !lihatSendiri && !jari.size && !tombol.size) { const s = malam.menoleh(diri); tuju.yaw += klem(s, -0.22 * dt, 0.22 * dt); } // lentera mulai naik: pandangan menoleh pelan ke arah namanya, kecuali ia memilih melihat ke arah lain
  }

  // Selama ada yang menerbangkan kupu-kupunya dari HP lain, orang itu melihat yang sedang Ella lihat: satu gambar kecil tiap detik
  const kecil = self.document ? document.createElement('canvas') : new OffscreenCanvas(1, 1); let intip = Infinity;
  async function fotoIntip() { const s = 340 / Math.max(layar.w, layar.h); kecil.width = layar.w * s; kecil.height = layar.h * s; kecil.getContext('2d').drawImage(renderer.domElement, 0, 0, kecil.width, kecil.height); const b = await (kecil.convertToBlob ? kecil.convertToBlob({ type: 'image/jpeg', quality: 0.6 }) : new Promise((ok) => kecil.toBlob(ok, 'image/jpeg', 0.6))), f = new FileReader(); f.onload = () => kirim({ j: 'intip', x: diri.x, z: diri.z, lebar: layar.w / layar.h, foto: f.result }); f.readAsDataURL(b); }

  // ---------- Tiap bingkai ----------
  const pusat = new THREE.Vector3(), pandang = new THREE.Frustum(), mPandang = new THREE.Matrix4(); let fokus = 6, bingkai = 0, lalu = 0, hitung = -60, lamanya = 0;
  function tata(dt, dw = dt) { // dw: detik di taman, 0 saat waktunya berhenti
    kamera.position.set(diri.x, diri.y, diri.z); kamera.rotation.set(diri.pitch, -diri.yaw, 0, 'YXZ'); if (kamera.fov !== diri.fov || !bingkai) { kamera.fov = diri.fov; kamera.updateProjectionMatrix(); } kamera.updateMatrixWorld(); langit.kubah.position.copy(kamera.position); uC.uDiri.value.copy(kamera.position);
    const zoom = Math.tan((diri.fov * Math.PI) / 360) / Math.tan((52 * Math.PI) / 360) * (hemat ? 1.35 : 1.25) * Math.sqrt(beban); uC.uZoom.value = zoom; uC.uBeban.value = beban; const krc = kerucut(diri, kamera.aspect); ladang.tumbuhkan(t); ladang.perbarui(diri, krc, pandang.setFromProjectionMatrix(mPandang.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse)).planes, zoom, beban); pohon.perbarui(diri, krc, zoom); benda.perbarui(kamera.position, krc); for (const r of rumput) r.perbarui(diri); jejak.perbarui(terbang.tapak || diri, dt); langit.perbarui(t, diri.yaw); jalankanRiak(); bintang.perbarui(); sosok.perbarui(diri, dw, capai, dibuka && !sketsa.x && !terbang.aktif); tiup.tahan = [...jari.values()].some((j) => j.tiup); tiup.perbarui(diri, dw, t, dibuka && !sketsa.x && !terbang.aktif && !henti.berhenti && !lembar.sibuk); kalung.perbarui(diri, dw, t, dibuka && !sketsa.x && !terbang.aktif && !henti.berhenti && !tiup.dekat, kupu); diri.pandu = pandu.letak(lalu / 1000, t); kupu.perbarui(diri, dt, dw, t, uC.uTersingkap.value, capai, dibaca, sketsa.x && warnai < 0 ? diDepan.set(diri.x + Math.sin(arahAwal - 0.13) * 2.7, diri.y + 0.02, diri.z - Math.cos(arahAwal - 0.13) * 2.7) : henti.singgah || lembar.singgah(diri, capai) || tiup.singgah(diri, capai) || sosok.singgah || kalung.singgah); buket.perbarui(diri, dt, t, kamera, maksFov, malam.amplop); malam.perbarui(diri, t, kamera.aspect); lembar.perbarui(diri, dw, t, capai, kamera, malam.amplop); satwa.perbarui(diri, dw, t, danau.terlihat(kamera)); if (malam.tiba && !tiba) { tiba = true; kirim({ j: 'tiba' }); } if (bingkai % 4 === 0) kirim({ j: 'udara', dt: dt * 4, t, laju: Math.hypot(diri.lx, diri.lz), gelap: uC.uMalam.value, henti: 1 - henti.laju, sketsa: sketsa.x && 1 - ss(0, 5, warnai < 0 ? 0 : t - warnai), danau: jarakDanau(diri.x, diri.z), santai: kalung.diam, napas: tiup.kuat });
    let f = 0.8; const n = Math.cos(diri.pitch), dx = Math.sin(diri.yaw) * n, dy = Math.sin(diri.pitch), dz = -Math.cos(diri.yaw) * n; while (f < 60 && diri.y + dy * f > tinggi(diri.x + dx * f, diri.z + dz * f) + 0.4) f *= 1.12; // fokus mengikuti yang dilihat
    fokus *= (f / fokus) ** (1 - Math.exp(-dt * 4)); citra.u.uSudut.value.set(Math.tan((diri.fov * Math.PI) / 360) * kamera.aspect, Math.tan((diri.fov * Math.PI) / 360)); citra.u.uKupu.value.copy(kupu.K[0].p); citra.u.fokus.value = fokus; citra.u.buka.value = lerp(0.0040, 0.0015, ss(1, 7, fokus)) / Math.sqrt(Math.max(diri.fov / maksFov, 0.3)); citra.u.toneMappingExposure.value = terang * 1.22;
    if (bingkai % 2 === 0) { pusat.set(diri.x + Math.sin(diri.yaw) * 7, tinggi(diri.x, diri.z) + 0.3, diri.z - Math.cos(diri.yaw) * 7); bayangan.gambar(scene, pusat, 12); } else if (danau.terlihat(kamera)) danau.pantulkan(kamera);
  }

  // Perangkat keteteran: ketajaman dulu, lalu tanaman jauh dijarangkan
  let beban = 1, bebanTuju = 1, lambat = 0; function ringankan() { if (tajam > tajamMin) { tajam = Math.max(tajamMin, tajam - 0.25); ukuran(); } else bebanTuju = Math.min(2.2, bebanTuju * 1.25); }
  function putaran(kini) {
    const asli = Math.max(0, kini - lalu) / 1000, dt = Math.min(0.05, asli); lalu = kini;
    if (++hitung > 0) lamanya += Math.min(asli, 0.1); if (hitung >= 45 || (hitung > 14 && lamanya > 1)) { const r = lamanya / hitung; lambat = r > batas ? lambat + 1 : 0; if (lambat > 1 || r > batas * 1.8) { ringankan(); lambat = 0; } hitung = lamanya = 0; } // sebelum menggambar, karena mengganti ukuran mengosongkan kanvas. Satu sendatan sebentar tidak menurunkan ketajamannya; dua hitungan berturut-turut baru dianggap keteteran
    if (dibuka && !beku) henti.perbarui(diri, dt, t, lembar.sibuk || terbang.aktif); if (terbangNanti && henti.laju === 1) { terbangNanti = false; tuju.fov = maksFov; terbang.mulai(t, diri); } const dw = dt * henti.laju; t += dw; uC.uWaktu.value = t; beban += klem(bebanTuju - beban, 0, dt * 0.04); /* pelan-pelan, supaya penjarangannya tidak kelihatan */ renderer.info.reset(); if (!beku) { if (terbang.aktif) { terbang.gerak(diri, tuju, dt, t, kamera.aspect, maksFov, jari.size); if (!terbang.aktif) jamBebas = jam; } else gerak(dt); cerita(dw); } tata(dt, dw); citra.gambar(scene); if (kini > intip) { intip = kini + 1000; fotoIntip(); } if (++bingkai === 2) { maju(100); kirim({ j: 'siap' }); }
  }
  if (akhir) { const i = Math.round(0.955 * (JALAN.length - 1)), p = JALAN[i], q = JALAN[i + 6]; diri.x = p.x; diri.z = p.z; diri.y = tinggi(p.x, p.z) + 1.35; tuju.yaw = diri.yaw = Math.atan2(q.x - p.x, p.z - q.z); capai = 0.955; jam = jamDi(capai); } // alamat berakhiran ?akhir: langsung ke dekat puncak, untuk melihat bagian penutup
  self.taman = { petik, buket, lembar, putaran, diri, tuju, uC, langit, ladang, pohon, kupu, satwa, danau, terbang, henti, kalung, sosok, bintang, tiup, citra, scene, renderer, kamera, aturWaktu, masuk, bekukan: (b = true) => { beku = b; }, malam, status: () => ({ jam, capai, tajam, beban, contoh: citra.utama.samples, batas }), sketsa, lompat: (m) => { capai = m; jam = jamDi(m); }, info: () => ({ gambar: renderer.info.render.calls, segitiga: renderer.info.render.triangles, bunga: ladang.jumlah, tajam }) }; // untuk memeriksa dari konsol
  const nyalakan = () => renderer.setAnimationLoop((kini) => { try { putaran(kini); } catch (e) { console.error(e); } }); nyalakan(); // satu gambar yang gagal tidak boleh membekukan tamannya

  // ---------- Pesan dari halaman ----------
  const TERIMA = {
    masuk, baca({ ar }) { dibaca = true; potret(ar); }, terbang() { terbangNanti = true; }, /* kalau waktunya sedang berhenti, menunggu sampai berjalan lagi */ mendarat() { terbang.turun(t); }, jam({ nilai }) { if (jamBebas >= 0) jamBebas = klem(nilai, 0, 4); }, hapus() { bintang.hapus(t); },
    lukis({ nyala }) { lukis = nyala; if (!nyala) { tengadah = null; return; } jamBebas = 4; const naik = Math.max(tuju.pitch, layar.w < layar.h ? 0.42 : 0.34); if (tenang) diri.pitch = tuju.pitch = naik; else tengadah = naik; }, petik() { if (tiup.dekat) tiup.embuskan(); else petik(0, -0.3, 0.8); }, // dari papan ketik: bunga terdekat di depannya, atau meniup dandelionnya
    tiup({ kuat }) { tiup.mikrofon(kuat, t); }, sayap(p) { if (p.pemandu === undefined) pandu.terima(p, lalu / 1000); else intip = p.pemandu ? 0 : Infinity; },
    jeda({ diam }) { hitung = -30; lamanya = 0; if (diam) renderer.setAnimationLoop(null); else nyalakan(); }, // tab tersembunyi: berhenti menggambar, hemat baterai
    ukuran({ w, h, dpr }) { Object.assign(layar, { w, h, dpr }); const lama = maksFov; ukuran(); tuju.fov *= maksFov / lama; },
    turun({ id, x, y, sentuh, kanan }) { const d = arahJari(x, y); ganda ||= jari.size > 0; jari.set(id, { x, y, t: performance.now(), sentuh, geser: 0, dari: lukis && !kanan && d.clone(), tiup: !lukis && !jari.size && kenaDandelion(x, y), surya: jamBebas >= 0 && !lukis && !jari.size && d.dot(uC.uSurya.value) > 0.99 && jamBebas }); jepit = 0; }, // surya: jari yang turun di dekat matahari atau bulan memegangnya
    angkat({ id, batal }) { // sentuhan singkat: memetik bunga di bawah jari, atau menaruh satu bintang
      const j = jari.get(id); if (j && !batal && !j.jalan && !j.tiup && !ganda && j.geser < 14 && performance.now() - j.t < 400) { if (j.dari) { if (j.geser <= 3) bintang.titik(j.dari, t); } else petik((j.x / layar.w) * 2 - 1, 1 - (j.y / layar.h) * 2, 96 / layar.h); }
      if (j && j.surya !== false && (Math.abs(jamBebas - 3.5) < 0.2 || (jamBebas > 2 && jamBebas < 3.5 && arahJari(j.x, j.y).y < 0))) minta(j.surya < 3.5 ? 4 : 3); /* matahari yang ditarik sampai tenggelam: malamnya datang sendiri. Bulan yang diturunkan: senjanya kembali */ jari.delete(id); jepit = 0; if (!jari.size) ganda = false;
    },
    geser({ id, x, y }) {
      const j = jari.get(id); if (!j) return; const dx = x - j.x, dy = y - j.y; j.x = x; j.y = y; j.geser += Math.abs(dx) + Math.abs(dy);
      if (jari.size === 2) { const [a, b] = [...jari.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (jepit) tuju.fov = klem((tuju.fov * jepit) / d, 14, maksFov); jepit = d; if (!lukis) return; }
      if (lukis && !ganda && j.dari) { if (j.geser > 3) bintang.gores(j.dari, arahJari(x, y), t); return; } if (j.surya !== false && !ganda) return tarik(arahJari(x, y));
      if (j.tiup && !ganda) return; const k = (0.0040 * diri.fov) / 52 * (j.sentuh ? 1.3 : 1) * (jari.size === 2 ? 0.5 : 1); lihatSendiri = true; tengadah = null; /* saat melukis, dua jari menoleh */ tuju.yaw += dx * k; tuju.pitch = klem(tuju.pitch - dy * k, -1.25, 1.1);
    },
    roda({ d }) { tuju.fov = klem(tuju.fov * Math.exp(d * 0.0014), 14, maksFov); }, tekan({ kode }) { tombol.add(kode); }, lepas({ kode }) { if (kode) tombol.delete(kode); else { tombol.clear(); jari.clear(); } },
  };
  return (p) => TERIMA[p.j](p);
}

// Di worker: pesan pertama berisi kanvasnya, berikutnya langkah pengunjung
if (!self.document) { let terima; self.onmessage = async ({ data }) => { if (terima) return terima(data); terima = () => {}; const kirim = (p) => self.postMessage(p); try { terima = await buka(data, kirim); } catch (e) { kirim({ j: 'gagal', pesan: String(e?.stack || e) }); } }; }