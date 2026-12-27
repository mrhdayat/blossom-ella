
// Memanggang bentuk bunga: 4 tahap mekar x 4 tingkat detail, cahaya sela (AO) dua sisi per titik.
// Pemakaian: npm i three three-mesh-bvh, lalu node panggang.mjs <folder hasil> <jumlah sinar, 44> <mawar|tulip|kosmos|margerit|floks>
import fs from 'node:fs'; import * as THREE from 'three'; import { MeshBVH } from 'three-mesh-bvh';
import { mawar, tulip, kosmos, margerit, floks, garis, titik, putar, acak, lerp, jarakU, jarakV } from './bentuk.mjs';
const TAHAP = [0, 0.35, 0.68, 1], keluar = process.argv[2], hanya = process.argv[4];
function kisi(p, b, nu, nv) {
  const g = garis(p, b), P = [], N = [], e = 1e-3, t = (u, v) => titik(p, b, g, u, v);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = jarakU(i, nu), v = jarakV(j, nv, p.kv || 0), vn = Math.min(0.985, Math.max(0.004, v)); P.push(t(u, v));
    const a = t(u + e, vn), c = t(u - e, vn), d = t(u, vn + e), f = t(u, vn - e);
    const x = [a[0] - c[0], a[1] - c[1], a[2] - c[2]], y = [d[0] - f[0], d[1] - f[1], d[2] - f[2]];
    const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...n) || 1; N.push(n.map((q) => q / l));
  }
  return { P, N };
}
function susun(kelopak, tambahan, nu, nv, pilih = () => true, dgTambahan = true) {
  const T = TAHAP.map(() => ({ P: [], N: [] })), A = [], I = []; let dasar = 0;
  for (const p of kelopak) { if (!pilih(p)) continue; const mu = p.jenis === 1 ? Math.min(nu, 2) : nu === 10 ? (p.s > 0.6 ? 18 : p.s > 0.28 ? 16 : 12) : nu === 6 && p.s < 0.6 ? 8 : nu, mv = p.jenis === 1 ? Math.min(nv, 6) : nu === 10 && p.s <= 0.28 ? 8 : nv;
    TAHAP.forEach((b, k) => { const g = kisi(p, b, mu, mv); T[k].P.push(...g.P); T[k].N.push(...g.N); });
    for (let j = 0; j <= mv; j++) for (let i = 0; i <= mu; i++) { A.push([jarakU(i, mu) * 0.5 + 0.5, jarakV(j, mv, p.kv || 0), p.s, (p.jenis + p.acak * 0.9) / 4]); if (i < mu && j < mv) { const a = dasar + j * (mu + 1) + i, b = a + 1, c = a + mu + 1, d = c + 1; I.push(a, b, c, b, d, c); } }
    dasar += (mu + 1) * (mv + 1);
  }
  if (dgTambahan) for (const q of tambahan) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.pos.flat(), 3)); g.setIndex(q.idx); g.computeVertexNormals(); const n = g.attributes.normal; T.forEach((t) => { t.P.push(...q.pos); for (let i = 0; i < n.count; i++) t.N.push([n.getX(i), n.getY(i), n.getZ(i)]); }); q.uv.forEach(([u, v]) => A.push([u * 0.5 + 0.5, v, 0, (q.jenis + 0.4) / 4])); I.push(...q.idx.map((x) => x + dasar)); dasar += q.pos.length; }
  return { T, A, I };
}
const K = +(process.argv[3] || 44), arah = Array.from({ length: K }, (_, i) => { const z = Math.sqrt(1 - (i + 0.5) / K), r = Math.sqrt(1 - z * z), a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a), z]; });
function cahaya(target, acuan) { // rata-rata cahaya yang tembus: tiap kelopak meneruskan 58 persen
  return TAHAP.map((_, k) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(acuan.T[k].P.flat(), 3)); g.setIndex(acuan.I.slice()); const bvh = new MeshBVH(g), ray = new THREE.Ray(), n = new THREE.Vector3(), q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1), d = new THREE.Vector3();
    return target.T[k].P.map((p, i) => [1, -1].map((sisi) => { n.set(...target.T[k].N[i]).multiplyScalar(sisi); q.setFromUnitVectors(z, n); let j = 0; for (const a of arah) { d.set(...a).applyQuaternion(q); ray.origin.set(...p).addScaledVector(n, 0.012); ray.direction.copy(d); const kena = bvh.raycast(ray, THREE.DoubleSide).filter((h) => h.distance > 0.006).length; j += Math.pow(0.58, kena); } return j / K; })); });
}
const jenisBunga = {
  mawar: { biji: [7, 23], buat: (b) => mawar(b), tambahan: () => [putar([[0.032, -0.3], [0.045, -0.24], [0.1, -0.17], [0.135, -0.09], [0.12, -0.01], [0.05, 0.02]], 9, 1)], kisi: [[10, 10], [6, 5], [4, 3], [3, 2]], pilih: [() => true, (p) => p.s > 0.12, (p) => p.jenis === 0 && Math.round(p.s * 37) % 2 === 1, (p) => p.jenis === 0 && [5, 11, 17, 22, 26, 29, 32, 34, 36, 37].includes(Math.round(p.s * 37))] },
  kosmos: { biji: [4, 19], buat: kosmos, tambahan: () => [putar([[0.03, -0.12], [0.07, -0.09], [0.11, -0.03], [0.13, 0.01]], 8, 1), putar([[0.125, 0.0], [0.16, 0.035], [0.15, 0.085], [0.10, 0.12], [0.045, 0.135], [0.001, 0.138]], 12, 3)], kisi: [[9, 9], [5, 5], [3, 3], [2, 2]], pilih: Array(4).fill(() => true) },
  margerit: { biji: [6], buat: margerit, tambahan: () => [putar([[0.04, -0.16], [0.16, -0.13], [0.30, -0.05], [0.33, 0.02]], 9, 1), putar([[0.33, 0.0], [0.36, 0.05], [0.32, 0.12], [0.22, 0.17], [0.11, 0.185], [0.001, 0.18]], 13, 3)], kisi: [[4, 6], [2, 4], [2, 2], [1, 1]], pilih: Array(4).fill(() => true) },
  floks: { biji: [9], buat: floks, tambahan: () => [putar([[0.03, -0.30], [0.04, -0.12], [0.07, 0.0]], 6, 1), putar([[0.05, 0.02], [0.045, 0.045], [0.001, 0.05]], 6, 3)], kisi: [[8, 7], [4, 4], [2, 3], [2, 1]], pilih: Array(4).fill(() => true) },
  tulip: { biji: [3, 11], buat: (b) => tulip(b), tambahan: () => { const R = acak(5), x = [putar([[0.03, -0.06], [0.05, -0.03], [0.085, 0], [0.06, 0.02]], 8, 1), putar([[0.055, 0], [0.062, 0.2], [0.05, 0.33], [0.085, 0.37], [0.05, 0.41], [0.001, 0.4]], 8, 3)]; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; x.push(putar([[0.008, 0], [0.01, 0.2], [0.03, 0.21], [0.034, 0.32], [0.016, 0.44], [0.001, 0.45]], 6, 2, [Math.cos(a) * 0.075, 0.01, Math.sin(a) * 0.075], 0.2 + R() * 0.12, -a)); } return x; }, kisi: [[8, 14], [6, 7], [4, 4], [2, 3]], pilih: [() => true, () => true, () => true, () => true] },
};
const potong = [], daftar = []; let off = 0;
const simpan = (arr) => { const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), p = Buffer.alloc((4 - (b.length % 4)) % 4); potong.push(b, p); const o = off; off += b.length + p.length; return o; };
for (const [nama, j] of Object.entries(jenisBunga)) for (const [vi, biji] of j.biji.entries()) { if (nama !== hanya) continue;
  const kl = j.buat(biji), tb = j.tambahan(), LOD = j.kisi.map(([u, v], l) => susun(kl, tb, u, v, j.pilih[l], l < 2)), skala = Math.max(...LOD[0].T.flatMap((t) => t.P.flat().map(Math.abs))) * 1.001;
  LOD.forEach((m, l) => { const c = cahaya(m, LOD[Math.min(1, l)]), nv = m.A.length, h = { nama: nama + vi, lod: l, nv, ni: m.I.length, skala, p: [], n: [] };
    TAHAP.forEach((_, k) => { const P = new Int16Array(nv * 4), N = new Int8Array(nv * 4); for (let i = 0; i < nv; i++) { for (let a = 0; a < 3; a++) { P[i * 4 + a] = Math.round((m.T[k].P[i][a] / skala) * 32767); N[i * 4 + a] = Math.round(m.T[k].N[i][a] * 127); } } h.p.push(simpan(P)); h.n.push(simpan(N)); });
    const F = new Uint8Array(nv * 4), B = new Uint8Array(nv * 4), A = new Uint8Array(nv * 4); for (let i = 0; i < nv; i++) for (let k = 0; k < 4; k++) { F[i * 4 + k] = Math.round(c[k][i][0] * 255); B[i * 4 + k] = Math.round(c[k][i][1] * 255); A[i * 4 + k] = Math.round(m.A[i][k] * 255); }
    h.f = simpan(F); h.b = simpan(B); h.a = simpan(A); h.i = simpan(new Uint16Array(m.I)); daftar.push(h); });
}
fs.writeFileSync(keluar + '/' + hanya + '.json', JSON.stringify({ daftar, isi: Buffer.concat(potong).toString('base64') }));
console.log(daftar.map((h) => h.nama + ' L' + h.lod + ' titik ' + h.nv + ' segitiga ' + h.ni / 3 + ' skala ' + h.skala.toFixed(2)).join('\n'), '\nukuran', (off / 1024).toFixed(0) + ' KB');
