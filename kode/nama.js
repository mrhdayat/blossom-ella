// Satu tulisan tangan "Ella" yang dipakai di semua tempat: bunga di lereng, awan, ukiran pohon, dan kunang-kunang.
// Koordinat: garis dasar y = 0, tinggi huruf besar sekitar 2.
const E = [[1.16, 1.60], [1.02, 1.86], [0.70, 1.98], [0.40, 1.82], [0.32, 1.50], [0.50, 1.20], [0.84, 1.09], [0.58, 1.06], [0.24, 0.86], [0.08, 0.50], [0.20, 0.14], [0.56, -0.02], [0.96, 0.08], [1.28, 0.38]];
const l = (x) => [[x + 0.30, 0.86], [x + 0.56, 1.46], [x + 0.62, 1.86], [x + 0.48, 2.02], [x + 0.32, 1.82], [x + 0.26, 1.30], [x + 0.26, 0.66], [x + 0.34, 0.18], [x + 0.56, -0.01], [x + 0.80, 0.12]];
const a = [[3.08, 0.40], [3.34, 0.74], [3.62, 0.86], [3.38, 0.82], [3.14, 0.58], [3.10, 0.24], [3.28, 0.00], [3.54, 0.10], [3.76, 0.44], [3.86, 0.80], [3.84, 0.44], [3.92, 0.10], [4.16, -0.02], [4.48, 0.14], [4.86, 0.50]];
export const ELLA = [halus([...E, ...l(1.30), ...l(2.08), ...a])];
export const LOVE = [
  halus([[0.1, 1.9], [0.1, 1.0], [0.1, 0.08], [0.5, 0.06], [0.92, 0.08]]),
  halus([...Array(17)].map((_, i) => [1.98 + 0.66 * Math.sin((i / 16) * Math.PI * 2), 1 + 0.94 * Math.cos((i / 16) * Math.PI * 2)])),
  halus([[3.02, 1.92], [3.36, 1.0], [3.68, 0.08], [4.0, 1.0], [4.34, 1.92]]),
  halus([[5.86, 1.90], [5.4, 1.92], [4.98, 1.90], [4.96, 1.45], [4.96, 1.0], [4.96, 0.5], [4.98, 0.1], [5.4, 0.07], [5.88, 0.09]]), halus([[4.98, 1.02], [5.3, 1.03], [5.66, 1.02]]),
];
export const HATI = [halus([...Array(49)].map((_, i) => { const t = (i / 48) * Math.PI * 2; return [1.1 + 0.066 * 16 * Math.sin(t) ** 3, 1.12 + 0.066 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }))];

// Kata yang ditulis kelopak saat waktu berhenti, dengan tangan yang sama. Tiap huruf: [lebar, titik-titiknya]. Mengganti katanya cukup di baris KATA; huruf yang belum ada ditambahkan di sini
const HURUF = {
  a: [1.12, [[0.30, 0.74], [0.56, 0.86], [0.34, 0.83], [0.10, 0.58], [0.06, 0.24], [0.24, 0.00], [0.50, 0.12], [0.70, 0.46], [0.78, 0.82], [0.76, 0.42], [0.86, 0.06]]],
  b: [0.94, [[0.10, 0.44], [0.36, 1.20], [0.50, 1.76], [0.40, 2.02], [0.24, 1.84], [0.16, 1.30], [0.14, 0.60], [0.22, 0.10], [0.44, -0.02], [0.66, 0.16], [0.70, 0.48], [0.56, 0.78], [0.62, 0.62]]],
  e: [0.78, [[0.16, 0.42], [0.42, 0.62], [0.46, 0.82], [0.30, 0.88], [0.14, 0.68], [0.10, 0.34], [0.24, 0.04], [0.48, 0.00]]],
  m: [1.52, [[0.10, 0.52], [0.24, 0.84], [0.30, 0.50], [0.28, 0.02], [0.36, 0.46], [0.54, 0.82], [0.68, 0.72], [0.70, 0.36], [0.68, 0.02], [0.76, 0.46], [0.94, 0.82], [1.10, 0.72], [1.12, 0.34], [1.22, 0.02]]],
  r: [0.80, [[0.08, 0.44], [0.24, 0.92], [0.34, 0.98], [0.40, 0.82], [0.58, 0.80], [0.56, 0.50], [0.52, 0.18], [0.62, 0.00]]],
  s: [0.82, [[0.10, 0.30], [0.30, 0.70], [0.42, 0.96], [0.44, 0.74], [0.58, 0.44], [0.56, 0.12], [0.34, -0.02], [0.16, 0.10], [0.40, 0.02]]],
  u: [1.12, [[0.10, 0.52], [0.22, 0.84], [0.20, 0.40], [0.30, 0.04], [0.52, 0.02], [0.72, 0.36], [0.82, 0.84], [0.80, 0.40], [0.90, 0.04]]],
};
const kata = (s) => { let x = 0; const p = [[-0.24, 0.10]]; for (const h of s) { const [w, t] = HURUF[h]; p.push(...t.map(([a, b]) => [x + a, b])); x += w; } p.push([x + 0.10, 0.30]); return [halus(p)]; };
export const KATA = kata('bersamamu');

// Lengkung mulus lewat semua titik (Catmull-Rom sentripetal), dibagi rata menurut panjangnya
function halus(titik, langkah = 0.045) {
  const P = (i) => titik[Math.max(0, Math.min(titik.length - 1, i))], kasar = [];
  for (let i = 0; i < titik.length - 1; i++) {
    const p = [P(i - 1), P(i), P(i + 1), P(i + 2)], t = [0]; for (let k = 1; k < 4; k++) t[k] = t[k - 1] + Math.max(1e-4, Math.sqrt(Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])));
    for (let s = 0; s < 12; s++) {
      const u = t[1] + ((t[2] - t[1]) * s) / 12, L = (a, b, ta, tb) => [0, 1].map((c) => ((tb - u) * a[c] + (u - ta) * b[c]) / (tb - ta));
      const A1 = L(p[0], p[1], t[0], t[1]), A2 = L(p[1], p[2], t[1], t[2]), A3 = L(p[2], p[3], t[2], t[3]), B1 = L(A1, A2, t[0], t[2]), B2 = L(A2, A3, t[1], t[3]); kasar.push(L(B1, B2, t[1], t[2]));
    }
  }
  kasar.push(P(titik.length)); const rata = [kasar[0]]; let sisa = 0;
  for (let i = 1; i < kasar.length; i++) { const [ax, ay] = kasar[i - 1], [bx, by] = kasar[i], d = Math.hypot(bx - ax, by - ay); let s = langkah - sisa; while (s <= d) { rata.push([ax + ((bx - ax) * s) / d, ay + ((by - ay) * s) / d]); s += langkah; } sisa = d - (s - langkah); }
  rata.push(kasar.at(-1)); return rata;
}
export function kotak(goresan) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const g of goresan) for (const [x, y] of g) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1 }; }
// Untuk tiap titik gambar: jarak ke goresan terdekat (dikurangi tebalnya: garis turun tebal, garis naik tipis) dan urutan menulisnya (0 sampai 1).
// jangkau: sejauh mana jaraknya perlu tepat, dalam satuan huruf; lebih jauh dari itu cukup dianggap jauh (9)
export function petaTulisan(goresan, w, h, batas, tebal = 0.16, kaligrafi = 0.45, jangkau = 1.1) {
  const jarak = new Float32Array(w * h).fill(9), urut = new Float32Array(w * h), jx = (batas.x1 - batas.x0) / w, jy = (batas.y1 - batas.y0) / h; let total = 0, k = 0; for (const g of goresan) total += g.length;
  for (const g of goresan) for (let i = 0; i < g.length; i++, k++) { // tiap titik goresan hanya menyentuh piksel di sekitarnya
    const [x, y] = g[i], n = g[Math.min(i + 1, g.length - 1)], b = g[Math.max(0, i - 1)], dx = n[0] - b[0], dy = n[1] - b[1], turun = dy / (Math.hypot(dx, dy) || 1), t = tebal * (1 - kaligrafi * 0.5 + kaligrafi * -turun * 0.5), r = jangkau + t, cx = (x - batas.x0) / jx - 0.5, cy = (y - batas.y0) / jy - 0.5;
    for (let j = Math.max(0, Math.ceil(cy - r / jy)); j <= Math.min(h - 1, cy + r / jy); j++) for (let c = Math.max(0, Math.ceil(cx - r / jx)); c <= Math.min(w - 1, cx + r / jx); c++) {
      const o = j * w + c, p = (c - cx) * jx, q = (j - cy) * jy, e = p * p + q * q, m = jarak[o] + t; if (m > 0 && e < m * m) { jarak[o] = Math.sqrt(e) - t; urut[o] = k / total; }
    }
  }
  return { jarak, urut, w, h };
}
