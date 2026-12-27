// Lembah: tinggi tanah, jalan setapak, danau, dan lukisan warna bunga. Dihitung sekali di awal,
// lalu dipakai bersama oleh JS (menaruh tanaman, tinggi mata) dan shader (lewat tekstur).
import * as THREE from '../pustaka/three.module.js';
import { ELLA, kotak, petaTulisan } from './nama.js';
export const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = klem((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const acak = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const derau = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = ss(0, 1, x - i), g = ss(0, 1, y - j); return lerp(lerp(h2(i, j), h2(i + 1, j), f), lerp(h2(i, j + 1), h2(i + 1, j + 1), f), g); };
export const derau2 = (x, y) => derau(x, y) * 0.65 + derau(x * 2.1 + 7, y * 2.1 + 3) * 0.35;
// Safari 18 sangat lambat saat angka pecahan disimpan ke larik bilangan bulat, dan di dalam XxxArray.from. Karena itu di sini diisi satu per satu, dan di mana pun dibulatkan dulu dengan | 0
export const isiLarik = (n, f) => { const h = new Float32Array(n); for (let i = 0; i < n; i++) h[i] = f(i); return h; };
export const keSetengah = (d) => { const h = new Uint16Array(d.length); for (let i = 0; i < d.length; i++) h[i] = THREE.DataUtils.toHalfFloat(d[i]) | 0; return h; };

export const LUAS = 200, AX = -100, AZ = -114, N = 256, M = 512; // petak dunia 200 x 200 m
export const DANAU = { x: 5, z: -5, air: -0.35 }, POHON = { x: 31.5, z: -26.5 }, PUNCAK = { x: 17.8, z: 12.6 };
export const jarakDanau = (x, z) => { const dx = x - DANAU.x, dz = z - DANAU.z, a = Math.atan2(dz, dx); return Math.sqrt((dx / 1.25) ** 2 + dz * dz) + 1.1 * Math.sin(a * 3 + 0.6) + 0.5 * Math.sin(a * 5); };

// ---------- Jalan setapak: dari padang, lewat terowongan bunga, kaki lereng nama, tepi danau, pohon besar, lalu ke puncak.
// Dilihat dari langit bentuknya hati yang mengelilingi danau; bagian terakhirnya (TUTUP) baru mekar saat ia diangkat ke sana ----------
const T0 = [17.8, 12.6], T1 = [-14.3, 18.4], isiTutup = (n) => Array.from({ length: n + 1 }, (_, i) => new THREE.Vector3(T0[0] + (T1[0] * i) / n, 0, T0[1] + (T1[1] * i) / n)); // sisi penutup hatinya: garis lurus dari puncak kembali ke awal jalan
export const tutupDi = (x, z) => { const t = klem(((x - T0[0]) * T1[0] + (z - T0[1]) * T1[1]) / (T1[0] ** 2 + T1[1] ** 2)); return [Math.hypot(x - T0[0] - T1[0] * t, z - T0[1] - T1[1] * t), t]; }; // [jarak ke garisnya, urutan mekarnya 0 sampai 1]
const lengkung = (p, n) => new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal').getSpacedPoints(n);
export const JALAN = lengkung([[3.5, 31], [-0.4, 26], [-4.2, 21], [-8.8, 14.5], [-14.2, 6.5], [-19.2, -2.5], [-22.3, -11], [-20.8, -19.5], [-14.6, -25], [-6.4, -25.2], [0.3, -21.4], [4.6, -16.4], [8.9, -21.4], [15.2, -25.4], [23, -25], [29, -19.6], [31, -10.6], [28.6, 0], [23.4, 8], [17.8, 12.6]], 560), TUTUP = isiTutup(82);
const petakJalan = new Float32Array(M * M).fill(9), petakMaju = new Float32Array(M * M), px = LUAS / M;
JALAN.forEach((p, k) => { const ci = (p.x - AX) / px, cj = (p.z - AZ) / px, r = Math.ceil(9 / px); for (let j = Math.max(0, (cj - r) | 0); j < Math.min(M, cj + r); j++) for (let i = Math.max(0, (ci - r) | 0); i < Math.min(M, ci + r); i++) { const d = Math.sqrt((i + 0.5 - ci) ** 2 + (j + 0.5 - cj) ** 2) * px, q = j * M + i; if (d < petakJalan[q]) { petakJalan[q] = d; petakMaju[q] = k / 560; } } });
const baca = (a, n, x, z) => { const u = klem((x - AX) / LUAS * n - 0.5, 0, n - 1.001), v = klem((z - AZ) / LUAS * n - 0.5, 0, n - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, q = j * n + i; return (a[q] * (1 - f) + a[q + 1] * f) * (1 - g) + (a[q + n] * (1 - f) + a[q + n + 1] * f) * g; };
export const jalur = (x, z) => baca(petakJalan, M, x, z); // jarak ke tengah jalan, paling jauh 9 m
export const majuDi = (x, z) => petakMaju[(klem((z - AZ) / px, 0, M - 1) | 0) * M + (klem((x - AX) / px, 0, M - 1) | 0)]; // 0 di awal jalan, 1 di puncak
// Lebar jalan setapak, 1 = 0,62 m ke tiap sisi. Tanjakan bukit paling sempit: di layar HP yang tegak, jalan yang lebar menutupi bunganya
const sempit = (m) => lerp(lerp(0.62, 0.42, ss(0.82, 0.87, m)), 0.85, ss(0.94, 0.985, m));
// Kemajuan cerita mengikuti tempatnya di jalan setapak. Kalau ia memotong jauh ke depan, waktunya menyusul pelan-pelan, jadi lentera dan suratnya selalu bisa dicapai
export const susul = (capai, m, dt) => Math.max(capai, m < capai + 0.2 ? m : capai + dt * 0.009);
// Titik jalan terdekat yang boleh ditunjukkan kupu-kupu biru: tidak melompati cerita. Hasilnya [urutan titik, jaraknya]
export const titikTerdekat = (x, z, capai) => { let k = 0, d = 1e9; for (let i = 0, akhir = Math.min(560, (capai + 0.2) * 560); i <= akhir; i++) { const e = (JALAN[i].x - x) ** 2 + (JALAN[i].z - z) ** 2; if (e < d) { d = e; k = i; } } return [k, Math.sqrt(d)]; };

// ---------- Tinggi tanah ----------
const bukit = (x, z, cx, cz, r, t) => { const k = klem(1 - ((x - cx) ** 2 + (z - cz) ** 2) / (r * r)); return t * k * k * (3 - 2 * k); };
function bentukTanah(x, z) {
  const d = jarakDanau(x, z), jauh = Math.hypot(x, z + 8);
  let h = (0.35 * Math.sin(x * 0.07 + 1.3) * Math.cos(z * 0.06) + 0.12 * Math.sin(x * 0.21 + z * 0.17) + 0.1 * Math.sin(x * 0.5 - z * 0.37)) * ss(8, 20, d);
  h += 1.7 * ss(8.5, 26, d) - 1.9 * (1 - ss(6, 9.8, d));
  h += 15 * ss(-29, -60, z) * (0.5 + 0.5 * ss(-62, -26, x) * ss(64, 30, x));
  h += 12 * ss(46, 92, jauh) * (0.45 + 0.75 * derau2(x * 0.03 + 9, z * 0.03));
  return h + bukit(x, z, 23.5, 15.5, 23, 5.6) + bukit(x, z, POHON.x, POHON.z, 10, 1.3) + bukit(x, z, -3, 25, 17, 1.5) - 0.06 * (1 - ss(0.35, 1.1, jalur(x, z)));
}
const TINGGI = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) TINGGI[j * N + i] = bentukTanah(AX + ((i + 0.5) * LUAS) / N, AZ + ((j + 0.5) * LUAS) / N);
export const tinggi = (x, z) => baca(TINGGI, N, x, z);
// Occlusion culling: benda selebar r dengan puncak setinggi y tidak perlu digambar kalau tanah di antaranya lebih tinggi daripada garis pandang ke puncaknya, di tengah dan di kedua tepinya.
// dp: jarak ke sisi yang paling mudah terlihat. Puncak yang lebih tinggi dari mata paling menonjol di sisi depan, yang lebih rendah di sisi belakang
export function tertutup(m, x, y, z, r) {
  const dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz); if (d < r + 7) return false; const n = Math.min(26, Math.ceil(d / 2.2)), dp = d + (y > m.y ? -r : r), sx = (-dz / d) * r, sz = (dx / d) * r;
  for (let q = -1; q < 2; q++) { let kena = false; for (let i = 1; i < n && !kena; i++) { const f = i / n; if (f * d > d - r) break; kena = tinggi(m.x + (dx + sx * q) * f, m.z + (dz + sz * q) * f) > m.y + ((y - m.y) * f * d) / dp + 0.12; } if (!kena) return false; }
  return true;
}

// ---------- Nama di lereng ----------
const KN = kotak(ELLA), BN = { x0: KN.x0 - 0.5, x1: KN.x1 + 0.5, y0: KN.y0 - 0.35, y1: KN.y1 + 0.35 }, PN = petaTulisan(ELLA, 420, 200, BN, 0.145, 0.62, 0.4), SKX = 5.75, SKZ = 9.3; // satuan huruf ke meter; ke arah z lebih panjang karena lerengnya dilihat miring
export const NAMA = { x: 1.5, z: -34.5, lebar: (KN.x1 - KN.x0) * SKX };
export const huruf = (x, z) => [(x - NAMA.x) / SKX + (KN.x0 + KN.x1) / 2, (NAMA.z - z) / SKZ];
export function namaDi(x, z) { const [u, v] = huruf(x, z), i = ((u - BN.x0) / (BN.x1 - BN.x0)) * PN.w, j = ((v - BN.y0) / (BN.y1 - BN.y0)) * PN.h; if (i < 0 || j < 0 || i >= PN.w || j >= PN.h) return null; const q = (j | 0) * PN.w + (i | 0); return { jarak: PN.jarak[q] * SKX, urut: PN.urut[q] }; }

// ---------- Pohon berbunga: terowongan di sisi barat, lalu beberapa di sekeliling lembah ----------
export const POHON2 = [];
for (let k = 100, s = 1; k < 240; k += 12, s = -s) { const p = JALAN[k], q = JALAN[k + 1], dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz), r = 2.7 + h2(k, s) * 0.8; POHON2.push({ x: p.x - (dz / l) * r * s, z: p.z + (dx / l) * r * s, sk: 0.94 + h2(s, k) * 0.2, biji: k + s }); } // berselang-seling kiri dan kanan, dahannya bertemu di atas jalan
for (const [x, z, sk] of [[-31, 13, 1.1], [-36, -4, 1.2], [-33, -20, 1.15], [39, -9, 1.1], [40, 2, 1.2], [14, 33, 1.1], [-20, 30, 1.15], [-29, -34, 1.1], [34, -40, 1.2], [43, 22, 1.1]]) POHON2.push({ x, z, sk, biji: x * 7 + z, jauh: true });

// ---------- Benda taman: gerbang dan pagar di mulut terowongan sakura, lentera batu, bangku ----------
export const BENDA = []; { const di = (k, s) => { const p = JALAN[k], q = JALAN[k + 1], l = Math.hypot(q.x - p.x, q.z - p.z), dx = (q.x - p.x) / l, dz = (q.z - p.z) / l; return { x: p.x - dz * s, z: p.z + dx * s, yaw: Math.atan2(-dx, -dz) }; }, G = 90; BENDA.push({ jenis: 'gerbang', ...di(G, 0) }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) BENDA.push({ jenis: 'pagar', ...di(G, s * (2.24 + i * 1.8)) });
  for (const [k, s] of [[78, 1.7], [246, -1.6], [322, 1.5], [430, -1.6], [518, -1.6]]) BENDA.push({ jenis: 'lentera', ...di(k, s) }); BENDA.push({ jenis: 'lentera', x: 2.4, z: 5.6, yaw: 0.4 });
  for (const [k, s] of [[68, -1.75], [462, 1.8]]) { const b = di(k, s); BENDA.push({ jenis: 'bangku', ...b, yaw: Math.atan2(DANAU.x - b.x, DANAU.z - b.z) }); } } // bangkunya menghadap kolam

// ---------- Lukisan warna bunga ----------
const W = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
export const WARNA = { magenta: W(0xbd1a78), pink: W(0xe2569f), muda: W(0xf08fc0), pucat: W(0xf8cade), putih: W(0xfff7f0), krem: W(0xfdeccb), persik: W(0xf7a78d), ungu: W(0x7f68c6), lila: W(0xb79be0), biru: W(0x7fa8e8), langit: W(0xa9c8f2), kuning: W(0xf4c94f), merah: W(0x9e1b2b), anggur: W(0x5e3570), gading: W(0xf6ecc6), aprikot: W(0xeeb48a), mentega: W(0xf2dc8c) };
const pilih = (daftar, t) => daftar[Math.min(daftar.length - 1, Math.max(0, Math.floor(t * daftar.length)))];
const pita = (x, z, f, geser = 0) => { const a = derau2(x * 0.045 + geser, z * 0.045), b = x * 0.05 + z * 0.12 + a * f; return b - Math.floor(b); };
export function warnaDi(jenis, x, z, ac = 0.5, polos) { // ac: ragam per bunga; 0.5 = warna rata-rata untuk dilihat dari jauh
  const w = WARNA;
  if (jenis === 'karpet') { // lereng nama: latar putih dan pucat, hurufnya merah muda tua
    const n = z < -27 && !polos ? namaDi(x, z) : null; if (n && n.jarak < 0) return n.jarak < -0.22 ? w.magenta : w.pink;
    if (n && n.jarak < 1.3) return w.putih;
    const t = klem(derau2(x * 0.035 + 4 + (ac - 0.5) * 0.34, z * 0.05 + 9 + (ac - 0.5) * 0.2) * 1.7 - 0.35); if (z < -27 && Math.abs(x) < 40 && z > -58) return pilih([w.pucat, w.putih, w.putih, w.putih, w.pucat, w.putih], t);
    return pilih([w.gading, w.putih, w.mentega, w.putih, w.gading, w.lila, w.putih], t); // merah muda hanya untuk sakura dan lereng nama
  }
  if (jenis === 'tulip') return pilih([w.gading, w.putih, w.anggur, w.putih, w.aprikot, w.gading, w.merah, w.putih, w.mentega], pita(x + (ac - 0.5) * 1.1, z + (ac - 0.5) * 0.9, 1.5));
  if (jenis === 'kosmos') return pilih([w.putih, w.putih, w.gading, w.putih, w.lila, w.pucat, w.putih], klem(derau2(x * 0.11 + 20, z * 0.11) * 1.5 - 0.25) * 0.7 + ac * 0.3);
  if (jenis === 'lavender') return derau(x * 0.4, z * 0.4) > 0.6 ? w.lila : w.ungu;
  return w.putih;
}
// Seberapa rapat tiap jenis tumbuh di suatu titik (0 sampai 1). Dihitung sekaligus karena hitungannya berbagi; d: jarak ke danau
const kerapatan = { tulip: 0, kosmos: 0, lavender: 0, karpet: 0, margerit: 0, mawar: 0 }, dari = (x, z, a, b) => Math.sqrt((x - a) ** 2 + (z - b) ** 2);
function rapatDi(x, z, d) {
  const k = kerapatan, j = jalur(x, z), m = majuDi(x, z), s = sempit(m), p = dari(x, z, POHON.x, POHON.z); k.tulip = k.kosmos = k.lavender = k.karpet = k.margerit = k.mawar = 0; if (j < 0.62 * s || d < 9.3 || p < 1.5 || BENDA.some((b) => b.jenis !== 'pagar' && dari(x, z, b.x, b.z) < (b.jenis === 'bangku' ? 1.15 : 0.6))) return k; if (tutupDi(x, z)[0] < 0.95) { k.karpet = 1; return k; }
  // Mawar tumbuh sebagai semak: di sekitar pohon besar, di tepi jalan awal, dan di dekat puncak
  if (j >= 1.35 && d >= 11) k.mawar = Math.max(ss(2.2, 3, p) * ss(8.5, 7, p) * 0.75, j < 3.1 ? ss(0.053, 0.071, m) * ss(0.214, 0.178, m) * 0.42 : 0, j < 3.4 ? ss(0.91, 0.94, m) * 0.6 : 0, j < 2.8 ? ss(0.446, 0.472, m) * ss(0.65, 0.61, m) * 0.3 : 0);
  const ragam = derau2(x * 0.13 + 3, z * 0.13), tepi = ss(0.62, 1.0, j / s), darat = ss(9.3, 10.4, d), lereng = ss(-26.5, -29.5, z + derau(x * 0.3, 1) * 1.5) * ss(44, 38, Math.abs(x));
  const hampar = ss(0.44, 0.53, derau2(x * 0.075 + 40, z * 0.13 + 6) * 0.72 + derau2(x * 0.31 + 5, z * 0.42) * 0.28), bingkai = ss(7, 3, Math.max(Math.abs(x - 1.5) - 13.7, Math.abs(z + 44) - 9.5)); // rapat penuh hanya di sekitar nama
  k.karpet = Math.max(lereng * Math.max(bingkai, hampar * ss(17, 5, Math.max(Math.abs(x - 1.5) - 13.7, Math.abs(z + 44) - 9.5))), ss(30, 38, dari(x, z, 2, -3) + ragam * 8) * ss(0.47, 0.58, derau2(x * 0.075 + 40, z * 0.13 + 6) * 0.6 + derau2(x * 0.31 + 5, z * 0.42) * 0.4) * 0.8) * tepi; if (lereng > 0.5) return k;
  const sisa = tepi * darat * (1 - lereng), baris = Math.abs(((j - 0.95 * s) / 0.85) % 1), lav = j < 8.9 ? Math.max(ss(0.178, 0.214, m) * ss(0.419, 0.392, m) * ss(3.6, 2.9, j), ss(0.665, 0.695, m) * ss(0.865, 0.83, m) * ss(4.6, 3.8, j)) : 0; k.lavender = lav * sisa * ss(0.32, 0.12, Math.min(baris, 1 - baris));
  const tul = ss(0.5, 0.56, ragam + 0.35 * ss(15, 5, dari(x, z, -13, 9)) + 0.22 * ss(12, 5, dari(x, z, -24, -10)) + 0.28 * ss(8, 3, dari(x, z, 5, 15)) - 0.3 * ss(24, 34, dari(x, z, -6, 4))) * (1 - lav); const gerombol = lerp(0.52, 1, ss(0.32, 0.52, derau2(x * 0.42 + 9, z * 0.42))); k.tulip = tul * sisa * gerombol; /* tumbuh bergerombol, ada rumput di antaranya */
  k.kosmos = ss(0.44, 0.52, 1 - ragam + 0.18 * ss(16, 6, dari(x, z, -1, 19)) + 0.25 * ss(16, 8, dari(x, z, 24, 16)) - 0.4 * ss(30, 42, dari(x, z, 0, 2))) * (1 - tul) * (1 - lav) * sisa * 0.95 * lerp(0.6, 1, ss(0.30, 0.50, derau2(x * 0.36 + 27, z * 0.36)));
  k.margerit = sisa * (1 - tul * 0.85) * (1 - lav * 0.9) * (0.35 + 0.65 * ss(0.35, 0.6, derau2(x * 0.22 + 11, z * 0.22))) * ss(48, 36, dari(x, z, 0, -2)); return k; // margerit mengisi sela-sela
}

// ---------- Tekstur untuk shader ----------
export const RAPAT = Object.fromEntries(Object.keys(kerapatan).map((n) => [n, new Uint8Array(M * M)]));
export const rapatPeta = (jenis, x, z) => baca(RAPAT[jenis], M, x, z) / 255;
const lukis = new Uint8Array(M * M * 4), peta = new Uint8Array(M * M * 4), KUAT = [['tulip', 1], ['kosmos', 0.75], ['lavender', 1], ['karpet', 1.3], ['margerit', 0.35], ['mawar', 0]];
for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
  const x = AX + (i + 0.5) * px, z = AZ + (j + 0.5) * px, o = j * M + i, q = o * 4, d = jarakDanau(x, z), rapat = rapatDi(x, z, d), kuncup = tutupDi(x, z)[0] < 0.95; let r = 0, g = 0, b = 0, a = 0;
  for (const [jenis, kuat] of KUAT) { const s = rapat[jenis], k = kuncup ? 0 : s * kuat; if (!s) continue; RAPAT[jenis][o] = (s * 255) | 0; if (k > 0.01) { const c = warnaDi(jenis, x, z, 0.5, true); r += c[0] * k; g += c[1] * k; b += c[2] * k; a += k; } }
  if (a) { lukis[q] = (r / a) | 0; lukis[q + 1] = (g / a) | 0; lukis[q + 2] = (b / a) | 0; } lukis[q + 3] = (klem(a) * 255) | 0;
  peta[q] = (klem(petakJalan[o] / sempit(petakMaju[o]) / 6) * 255) | 0; peta[q + 1] = (petakMaju[o] * 255) | 0; peta[q + 2] = (klem((d - 5) / 10) * 255) | 0;
}
for (const [x, z, dekat, jauh] of [...POHON2.map((p) => [p.x, p.z, 1.5, 4.2 * p.sk]), [POHON.x, POHON.z, 3, 8.5]]) { // teduh di bawah tajuk tiap pohon
  const ci = (x - AX) / px - 0.5, cj = (z - AZ) / px - 0.5, r = jauh / px; for (let j = Math.max(0, Math.ceil(cj - r)); j <= Math.min(M - 1, cj + r); j++) for (let i = Math.max(0, Math.ceil(ci - r)); i <= Math.min(M - 1, ci + r); i++) { const q = (j * M + i) * 4 + 3; peta[q] = Math.max(peta[q], ((1 - ss(dekat, jauh, Math.sqrt((i - ci) ** 2 + (j - cj) ** 2) * px)) * 255) | 0); }
}
const tekstur = (d, n, f, t, mip) => { const x = new THREE.DataTexture(d, n, n, f, t); x.magFilter = THREE.LinearFilter; x.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; x.generateMipmaps = !!mip; x.anisotropy = mip ? 8 : 1; x.needsUpdate = true; return x; };
export const uDunia = { uTinggi: { value: tekstur(keSetengah(TINGGI), N, THREE.RedFormat, THREE.HalfFloatType) }, uPeta: { value: tekstur(peta, M, THREE.RGBAFormat, THREE.UnsignedByteType) }, uLukis: { value: tekstur(lukis, M, THREE.RGBAFormat, THREE.UnsignedByteType, true) }, uTulisan: { value: null } };
{ const d = new Uint8Array(PN.w * PN.h * 2); for (let i = 0; i < PN.w * PN.h; i++) { d[i * 2] = (klem((PN.jarak[i] * SKX) / 4 + 0.5) * 255) | 0; d[i * 2 + 1] = (PN.urut[i] * 255) | 0; } const t = new THREE.DataTexture(d, PN.w, PN.h, THREE.RGFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; uDunia.uTulisan.value = t; }
export const DUNIA = /* glsl */ `
uniform sampler2D uTinggi, uPeta, uLukis, uTulisan;
vec2 tulisan(vec2 p) { vec2 u = (vec2((p.x - ${NAMA.x.toFixed(2)}) / ${SKX.toFixed(3)} + ${((KN.x0 + KN.x1) / 2).toFixed(4)}, (${NAMA.z.toFixed(2)} - p.y) / ${SKZ.toFixed(3)}) - vec2(${BN.x0.toFixed(4)}, ${BN.y0.toFixed(4)})) / vec2(${(BN.x1 - BN.x0).toFixed(4)}, ${(BN.y1 - BN.y0).toFixed(4)}); if (any(lessThan(u, vec2(0.))) || any(greaterThan(u, vec2(1.)))) return vec2(9., 0.); vec2 t = textureLod(uTulisan, u, 0.).rg; return vec2((t.r - .5) * 4., t.g); } // jarak ke goresan (m), urutan menulis
vec2 tutup(vec2 p) { vec2 a = vec2(${T0}), b = vec2(${T1}); float t = clamp(dot(p - a, b) / dot(b, b), 0., 1.); return vec2(distance(p, a + b * t), t); } // sama dengan tutupDi
vec2 keDunia(vec2 p) { return (p - vec2(${AX.toFixed(1)}, ${AZ.toFixed(1)})) / ${LUAS.toFixed(1)}; }
float tinggi(vec2 p) { return textureLod(uTinggi, keDunia(p), 0.).r; }
float acak21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float derau(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(acak21(i), acak21(i + vec2(1, 0)), f.x), mix(acak21(i + vec2(0, 1)), acak21(i + vec2(1, 1)), f.x), f.y); }
`;
export { lukis, peta };
