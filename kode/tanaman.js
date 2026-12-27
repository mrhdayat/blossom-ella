// Bentuk tiap tanaman dalam enam tingkat detail. Kuntumnya dari berkas hasil panggangan (alat/panggang.mjs), batang dan daunnya dirakit di sini.
// Ukuran: tinggi tanaman = 1. Bagian (jenis): 0 kelopak, 1 kelopak hijau, 2 benang sari, 3 putik atau cakram, 4 batang, 5 daun, 6 daun mawar (gambar), 7 kuntum lavender.
import * as THREE from '../pustaka/three.module.js';
import { acak, ss, klem, lerp } from './dunia.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ATAS = V(0, 1, 0), TAU = Math.PI * 2;

export async function muatBentuk(nama, tambah) { // dibaca sepotong-sepotong supaya kemajuannya bisa ditampilkan
  const r = await fetch(new URL('../aset/' + nama + '.json', import.meta.url)); if (!r.ok) throw new Error(nama + ' ' + r.status);
  const baca = r.body.pipeThrough(new TextDecoderStream()).getReader(); let teks = ''; for (;;) { const { done, value } = await baca.read(); if (done) break; teks += value; tambah(value.length); }
  const { daftar, isi } = JSON.parse(teks), huruf = atob(isi), bita = new Uint8Array(huruf.length), bin = bita.buffer, hasil = {}; for (let i = 0; i < bita.length; i++) bita[i] = huruf.charCodeAt(i);
  for (const h of daftar) (hasil[h.nama] ||= [])[h.lod] = { nv: h.nv, s: h.skala / 32767, p: h.p.map((o) => new Int16Array(bin, o, h.nv * 4)), n: h.n.map((o) => new Int8Array(bin, o, h.nv * 4)), f: new Uint8Array(bin, h.f, h.nv * 4), b: new Uint8Array(bin, h.b, h.nv * 4), a: new Uint8Array(bin, h.a, h.nv * 4), i: new Uint16Array(bin, h.i, h.ni) };
  return Object.values(hasil);
}

class Rakit {
  p = [[], [], [], []]; n = [[], [], [], []]; f = []; b = []; a = []; c = []; s = []; i = []; jum = 0;
  titik(p, n, u, v, s, jenis, ac = 0.5, teduh = 1, c = p, sb = [0, 0, 0, 1]) { // c: titik susutnya saat berganti tingkat detail (sumbu batang, tulang daun); untuk kuntum: [pusat, tanda]
    if (c.isVector3) c = [c.x, c.y, c.z, 0]; for (let k = 0; k < 4; k++) { this.p[k].push(p.x, p.y, p.z); this.n[k].push(n.x, n.y, n.z); this.f.push(teduh); this.b.push(teduh); } this.a.push(u, v, s, (jenis + ac * 0.9) / 8); this.c.push(...c); this.s.push(...sb); return this.jum++; }
  segi(...k) { for (let j = 2; j < k.length; j++) this.i.push(k[0], k[j - 1], k[j]); }
  tabung(kurva, jari, ruas, sisi, jenis = 4, teduh = (c) => 0.3 + 0.7 * ss(0, 0.7, c.y)) {
    const w = sisi + 1; for (let j = 0; j <= ruas; j++) { const t = j / ruas, c = kurva.getPoint(t), T = kurva.getTangent(t), a = V().crossVectors(T, Math.abs(T.x) > 0.8 ? V(0, 0, 1) : V(1, 0, 0)).normalize(), b = V().crossVectors(T, a);
      for (let i = 0; i <= sisi; i++) { const f = (i / sisi) * TAU, n = V().addScaledVector(a, Math.cos(f)).addScaledVector(b, Math.sin(f)), k = this.titik(c.clone().addScaledVector(n, jari(t)), n, i / sisi, t, 0, jenis, 0.5, teduh(c), c); if (j && i) this.i.push(k, k - 1, k - w, k - w, k - 1, k - w - 1); } }
  }
  helai({ dasar, arah, sisi, nor, L, W, nt, ns, lengkung, lipat, profil = () => 1, teduh = 0.8, jenis = 5, ac = 0.5, petak }) {
    const awal = this.jum; for (let j = 0; j <= nt; j++) for (let i = 0; i <= ns; i++) {
      const t = j / nt, s = (i / ns) * 2 - 1, w = W * 0.5 * profil(t), tulang = dasar.clone().addScaledVector(arah, L * t * (1 - 0.25 * lengkung * t)).addScaledVector(nor, -lengkung * L * t * t), p = tulang.clone().addScaledVector(nor, Math.abs(s) * lipat * w).addScaledVector(sisi, s * w), n = nor.clone().addScaledVector(sisi, -s * lipat * 0.9).addScaledVector(arah, 2 * lengkung * t).normalize();
      this.titik(p, n, petak ? petak[0] + (petak[1] - petak[0]) * (s * 0.5 + 0.5) : s * 0.5 + 0.5, petak ? petak[2] + (petak[3] - petak[2]) * t : t, 0, jenis, ac, teduh * lerp(0.7, 1, t), tulang); if (i && j) { const d = awal + j * (ns + 1) + i, c = d - 1, b = d - ns - 1, a = b - 1; this.i.push(a, b, d, a, d, c); }
    }
  }
  // Kuntum panggangan: pusat = tempat menempel, w = ukuran dalam meter, kap = seberapa jauh boleh mekar (0.1 sampai 1)
  kepala(k, pusat, q, w, kap = 1) { const awal = this.jum, c = [pusat.x, pusat.y, pusat.z, Math.round(kap * 10) * 10 + w], s = q.toArray(); for (let i = 0; i < k.nv; i++) { const o = i * 4; for (let t = 0; t < 4; t++) { this.p[t].push(k.p[t][o] * k.s, k.p[t][o + 1] * k.s, k.p[t][o + 2] * k.s); this.n[t].push(k.n[t][o] / 127, k.n[t][o + 1] / 127, k.n[t][o + 2] / 127); this.f.push(k.f[o + t] / 255); this.b.push(k.b[o + t] / 255); } const z = (k.a[o + 3] / 255) * 4, j = Math.floor(z + 0.01); this.a.push(k.a[o] / 255, k.a[o + 1] / 255, k.a[o + 2] / 255, (j + klem(z - j, 0, 0.9)) / 8); this.c.push(...c); this.s.push(...s); this.jum++; } for (const x of k.i) this.i.push(awal + x); }
  // Untuk tingkat jauh: kuntum panggangan yang sudah mekar, langsung dalam ukuran tanaman
  kepalaJauh(k, pusat, q, w) { const awal = this.jum, p = V(), n = V(); for (let i = 0; i < k.nv; i++) { const o = i * 4, z = (k.a[o + 3] / 255) * 4, j = Math.floor(z + 0.01); p.set(lerp(k.p[2][o], k.p[3][o], 0.69), lerp(k.p[2][o + 1], k.p[3][o + 1], 0.69), lerp(k.p[2][o + 2], k.p[3][o + 2], 0.69)).multiplyScalar(k.s * w).applyQuaternion(q).add(pusat); n.set(k.n[3][o], k.n[3][o + 1], k.n[3][o + 2]).normalize().applyQuaternion(q); this.titik(p, n, k.a[o] / 255, k.a[o + 1] / 255, k.a[o + 2] / 255, j, klem(z - j, 0, 0.9), (k.f[o + 3] + k.b[o + 3]) / 510, [pusat.x, pusat.y, pusat.z, 1]); } for (const x of k.i) this.i.push(awal + x); }
  // Kuntum paling sederhana: kipas bersisi n (tinggi: cekungnya; tengah: jenis di pusatnya)
  kipas(pusat, q, r, n, tinggi, tengah = 0, ac = 0.5, bawah = 0, teduh = 1) { const c = [pusat.x, pusat.y, pusat.z, 1], T = (x, y, z) => V(x, y, z).applyQuaternion(q).add(pusat), N = (x, y, z) => V(x, y, z).normalize().applyQuaternion(q), k0 = this.titik(T(0, bawah, 0), N(0, 1, 0), 0.5, tengah ? 0.9 : 0.15, 1, tengah, ac, 0.75 * teduh, c); let lalu, awal; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, k = this.titik(T(Math.cos(a) * r, tinggi, Math.sin(a) * r), N(Math.cos(a) * 0.5, 0.8, Math.sin(a) * 0.5), 0.5, 1, 1, 0, ac, teduh, c); if (i) this.i.push(k0, k, lalu); else awal = k; lalu = k; } this.i.push(k0, awal, lalu); }
  wajik(pusat, q, r, ac = 0.5, naik = 0) { const c = [pusat.x, pusat.y, pusat.z, 1], n = V(0, 1, 0.15).normalize().applyQuaternion(q); this.segi(...[0, 1, 2, 3].map((k) => this.titik(V(Math.cos(k * 1.5708) * r, k % 2 ? naik : 0, Math.sin(k * 1.5708) * r).applyQuaternion(q).add(pusat), n, 0.5, 0.85, 1, 0, ac, 0.95, c))); }
  // Kelopak satu-satu, dua segitiga tiap kelopak, dengan cakram di tengah
  bungaRingan(pusat, q, r, n, cekung, rj, ac = 0.5) { const c = [pusat.x, pusat.y, pusat.z, 1], T = (a, d, y) => V(Math.cos(a) * d, y, Math.sin(a) * d).applyQuaternion(q).add(pusat), N = (a, k) => V(Math.cos(a) * -k, 1, Math.sin(a) * -k).normalize().applyQuaternion(q); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, w = (Math.PI / n) * 0.92, y = cekung * (0.8 + 0.4 * (i % 2)); this.segi(this.titik(T(a, r * 0.14, 0), N(a, 0.3), 0.5, 0.05, i % 2, 0, ac, 0.7, c), this.titik(T(a - w, r * 0.74, y * 0.7), N(a - w, 0.3), 0, 0.7, i % 2, 0, ac, 1, c), this.titik(T(a, r, y), N(a, 0.2), 0.5, 1, i % 2, 0, ac, 1, c), this.titik(T(a + w, r * 0.74, y * 0.7), N(a + w, 0.3), 1, 0.7, i % 2, 0, ac, 1, c)); } if (rj) { const k = [...Array(5)].map((_, i) => this.titik(T((i / 5) * TAU, rj, r * 0.05), N(0, 0), i / 5, 0.1, 0, 3, 0.5, 1, c)), p = this.titik(T(0, 0, r * 0.14), N(0, 0), 0.5, 1, 0, 3, 0.5, 1, c); for (let i = 0; i < 5; i++) this.i.push(p, k[(i + 1) % 5], k[i]); } }
  helaiJauh({ dasar, arah, sisi, nor, L, W, lengkung, ac }, lebar) { this.segitiga(dasar.clone().addScaledVector(sisi, -W * 0.5 * lebar), dasar.clone().addScaledVector(sisi, W * 0.5 * lebar), dasar.clone().addScaledVector(arah, L * (1 - 0.25 * lengkung)).addScaledVector(nor, -lengkung * L), 5, ac); } // daun yang sama, cukup satu segitiga
  segitiga(a, b, c, jenis, ac = 0.5, teduh = [0.35, 0.6, 1]) { const n = V().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize(); if (n.y < 0) n.negate(); n.y += 0.6; n.normalize(); const m = a.clone().lerp(b, 0.5); this.segi(this.titik(a, n, 0, 0, 0, jenis, ac, teduh[0], m), this.titik(b, n, 1, 0.1, 0, jenis, ac, teduh[1], m), this.titik(c, n, 0.5, 1, 0, jenis, ac, teduh[2])); }
  geo(rinci) {
    const g = new THREE.BufferGeometry(), F = (n, d, l) => g.setAttribute(n, new THREE.Float32BufferAttribute(d, l)), B = (n, d, l) => { const h = new Uint8Array(d.length); for (let i = 0; i < h.length; i++) h[i] = (klem(d[i]) * 255) | 0; g.setAttribute(n, new THREE.BufferAttribute(h, l, true)); };
    const S = (n, d) => { const h = new Int8Array((d.length / 3) * 4); for (let i = 0, o = 0; i < d.length; i += 3, o += 4) { h[o] = (klem(d[i], -1, 1) * 127) | 0; h[o + 1] = (klem(d[i + 1], -1, 1) * 127) | 0; h[o + 2] = (klem(d[i + 2], -1, 1) * 127) | 0; } g.setAttribute(n, new THREE.BufferAttribute(h, 4, true)); }; // empat bita per titik, bukan tiga: kartu grafis Apple harus menyalin ulang data yang tidak kelipatan empat
    if (rinci) { ['position', 'p1', 'p2', 'p3'].forEach((n, k) => F(n, this.p[k], 3)); ['normal', 'n1', 'n2', 'n3'].forEach((n, k) => S(n, this.n[k])); B('aF', this.f, 4); B('aB', this.b, 4); F('aSumbu', this.s, 4); } else { F('position', this.p[3], 3); S('normal', this.n[3]); }
    F('aA', this.a, 4); if (!rinci) { const t = this.f.filter((_, i) => i % 4 === 3); for (let i = 0; i < this.jum; i++) this.c[i * 4 + 3] = this.c[i * 4 + 3] ? 1 + t[i] : -t[i]; } F('aPusat', this.c, 4); g.setIndex(this.i); return g; // tingkat jauh: teduhnya dititipkan di aPusat.w (minus = bukan kuntum)
  }
}
const arahKe = (d, putar = 0) => new THREE.Quaternion().setFromUnitVectors(ATAS, d.clone().normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(ATAS, putar));

// Kerangka tiap tanaman (letak kuntum, arah, daun utama) dibuat sekali dan dipakai semua tingkat detail, jadi bentuknya tidak bergeser saat didekati
// ---------- Tulip ----------
function tulip(K, biji) {
  const H = 0.42, w = 0.064, R = acak(biji), lx = (R() - 0.5) * 0.18, lz = (R() - 0.5) * 0.18, k = new THREE.QuadraticBezierCurve3(V(0, -0.05, 0), V(lx * -0.3, 0.55, lz * -0.3), V(lx, 1, lz)), q = arahKe(k.getTangent(1).add(V((R() - 0.5) * 0.2, 0, (R() - 0.5) * 0.2)), R() * 6);
  const daun = [0, 1, 2].map((i) => { const az = i * 2.2 + R() * 0.7, arah = V(Math.cos(az) * 0.38, 0.95 - i * 0.12, Math.sin(az) * 0.38).normalize(), sisi = V(-Math.sin(az), 0, Math.cos(az)), nor = V().crossVectors(arah, sisi).normalize(); if (nor.y < 0) nor.negate(); return { dasar: V(Math.cos(az) * 0.012, i * 0.05 - 0.03, Math.sin(az) * 0.012), arah, sisi, nor, L: 0.86 - i * 0.14 + R() * 0.08, W: 0.18 - i * 0.03, lengkung: 0.24 + R() * 0.22, teduh: 0.8 - i * 0.05, ac: R() }; });
  return [0, 1, 2, 3, 4, 5].map((l) => {
    const r = new Rakit(), dr = [[7, 7], [5, 5], [3, 3], [2, 3]][l], dd = [[10, 4], [6, 2], [4, 2], [2, 1]][l];
    if (l < 4) { r.tabung(k, (t) => 0.0098 - 0.0016 * t, ...dr); for (const d of daun) r.helai({ ...d, nt: dd[0], ns: dd[1], lipat: 0.42, profil: (t) => Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(t * 0.9 + 0.1, 0.72))), 0.85) }); }
    else { for (const d of daun.slice(0, l === 4 ? 3 : 1)) r.helaiJauh(d, l === 4 ? 1.15 : 2); if (l === 4) r.segitiga(V(-0.02, 0.1, 0), V(0.02, 0.1, 0), V(lx, 1, lz), 4); }
    if (l < 3) r.kepala(K[l], V(lx, 1, lz), q, w); else if (l === 3) r.kepalaJauh(K[3], V(lx, 1, lz), q, w / H);
    else if (l === 5) { const c = [lx, 1, lz, 1], W = w / H, a = r.titik(V(lx, 0.99, lz), V(0, 0, 1), 0.5, 0.3, 1, 0, 0.5, 0.75, c), b = [0, 1, 2].map((i) => r.titik(V(lx + Math.cos(i * 2.094) * W * 0.5, 1 + W * 0.95, lz + Math.sin(i * 2.094) * W * 0.5), V(Math.cos(i * 2.094), 0.4, Math.sin(i * 2.094)).normalize(), 0.5, 0.9, 1, 0, 0.5, 1, c)); r.segi(a, b[0], b[1]); r.segi(a, b[1], b[2]); r.segi(a, b[2], b[0]); }
    else { const c = [lx, 1, lz, 1], n = 4, W = w / H, a = r.titik(V(lx, 0.99, lz), V(0, -0.4, 1).normalize(), 0.5, 0.1, 1, 0, 0.5, 0.6, c), at = [], bt = []; for (let i = 0; i < n; i++) { const f = (i / n) * TAU + 0.4, x = Math.cos(f), z = Math.sin(f); bt.push(r.titik(V(lx + x * W * 0.42, 1 + W * 0.38, lz + z * W * 0.42), V(x, 0.15, z).normalize(), 0.5, 0.45, 1, 0, 0.5, 0.85, c)); at.push(r.titik(V(lx + x * W * 0.33, 1 + W * (0.95 + 0.12 * (i % 2)), lz + z * W * 0.33), V(x, 0.5, z).normalize(), 0.5, 0.95, 1, 0, 0.5, 1, c)); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; r.segi(bt[i], at[i], at[j], bt[j]); } r.segi(bt[0], bt[1], bt[2], bt[3]); }
    return { geo: r.geo(l < 3), rinci: l < 3 };
  });
}
// ---------- Kosmos: batang ramping bercabang, daunnya sehalus benang ----------
function kosmos(K, biji) {
  const H = 0.66, w = 0.036, A = acak(biji), lx = (A() - 0.5) * 0.2, batang = new THREE.QuadraticBezierCurve3(V(0, -0.04, 0), V(-lx * 0.6, 0.5, -0.05), V(lx, 0.97, 0.05)), s = A() < 0.5 ? -1 : 1, p1 = batang.getPoint(0.52), cab = new THREE.QuadraticBezierCurve3(p1, V(p1.x + s * 0.10, 0.62, 0.02), V(p1.x + s * 0.17, 0.80 + A() * 0.08, 0.06));
  const kun = [[batang, V((A() - 0.5) * 0.5, 0.72, 0.62), 1], [cab, V(s * 0.45 + (A() - 0.5) * 0.3, 0.8, 0.4), 0.86]].map(([k, d, b]) => ({ p: k.getPoint(1), q: arahKe(d, A() * 6), b, ac: A() }));
  return [0, 1, 2, 3, 4, 5].map((l) => {
    const R = acak(biji + 5), r = new Rakit(), dr = [[8, 5], [6, 4], [3, 3], [2, 3]][l]; if (l < 4) { r.tabung(batang, (t) => 0.0052 - 0.0024 * t, ...dr); r.tabung(cab, (t) => 0.0030 - 0.0010 * t, Math.max(2, dr[0] - 3), 3); }
    const jd = [15, 9, 5, 3, 1, 1][l], simpul = l < 3 ? 5 : l < 5 ? 3 : 1; for (let m = 0; m < simpul; m++) for (const u of [-1, 1]) { const t = 0.05 + (m / simpul) * 0.62, c = batang.getPoint(t), az = m * 1.7 + u * 1.5 + R(), d = V(Math.cos(az), 0.75, Math.sin(az)).normalize(), P = 0.24 * (1.1 - t), sm = V(-Math.sin(az), 0, Math.cos(az)); for (let i = 0; i < jd; i++) { const f = l < 3 ? (i + 0.5) / jd : 0.4, a = c.clone().addScaledVector(d, P * f * 0.75), arah = d.clone().addScaledVector(sm, (i % 2 ? 1 : -1) * (l < 3 ? 0.85 : 0.3 * i)).add(V(0, (R() - 0.4) * 0.5, 0)).normalize(), tb = [0.0016, 0.0026, 0.005, 0.012, 0.03, 0.05][l], x = V().crossVectors(arah, ATAS).normalize(); r.segitiga(a.clone().addScaledVector(x, -tb), a.clone().addScaledVector(x, tb), a.clone().addScaledVector(arah, P * (0.55 - 0.25 * f) * (l > 3 ? 1.5 : 1)), 5, R(), [0.45, 0.5, 0.95]); } }
    kun.forEach(({ p, q, b, ac }, i) => { if (l < 3) r.kepala(K[l], p, q, w * b); else if (l === 3) r.bungaRingan(p, q, (w * b * 1.1) / H, 8, 0.006, 0.010, ac); else if (l === 4) r.kipas(p, q, (w * b * 1.02) / H, 7, 0.016, 3); else if (!i) r.wajik(p, q, (w * 1.2) / H, 0.5, 0.012); }); return { geo: r.geo(l < 3), rinci: l < 3 };
  });
}
// ---------- Margerit: serumpun, tiap tangkai satu bunga ----------
function margerit(K, biji) {
  const H = 0.34, w = 0.0215, A = acak(biji), tangkai = [0, 1, 2, 3].map((i) => { const az = i * 2.4 + A(), d = 0.10 + 0.24 * A(), h = 1 - 0.32 * A() * (i ? 1 : 0), u = V(Math.cos(az) * d, h, Math.sin(az) * d); return { u, k: new THREE.QuadraticBezierCurve3(V(u.x * 0.1, -0.05, u.z * 0.1), V(u.x * 0.25, h * 0.55, u.z * 0.25), u), q: arahKe(V(u.x * 0.9 + (A() - 0.5) * 0.3, 1, u.z * 0.9 + 0.35), A() * 6), ac: A() }; });
  return [0, 1, 2, 3, 4, 5].map((l) => {
    const R = acak(biji + 5), r = new Rakit(), dr = [[6, 5], [4, 4], [2, 3], [1, 3]][l]; for (const { u, k, q, ac } of tangkai.slice(0, [4, 4, 4, 4, 3, 2][l])) { if (l < 4) r.tabung(k, () => 0.0058, ...dr); if (l < 3) r.kepala(K[l], u, q, w); else if (l === 3) r.bungaRingan(u, q, (w * 1.4) / H, 9, -0.006, 0.026, ac); else if (l === 4) r.kipas(u, q, (w * 1.28) / H, 6, 0.012, 3); else r.wajik(u, q, (w * 1.35) / H, 0.5, 0.01); }
    const nd = [14, 11, 8, 5, 2, 1][l]; for (let i = 0; i < nd; i++) { const az = i * 2.4 + R(), a = V(Math.cos(az), 0.7 + R() * 0.9, Math.sin(az)).normalize(), s = V(-Math.sin(az), 0, Math.cos(az)), L = 0.30 + R() * 0.25, lk = R(); if (l < 2) r.helai({ dasar: V(Math.cos(az) * 0.02, 0, Math.sin(az) * 0.02), arah: a, sisi: s, nor: V().crossVectors(s, a).normalize().multiplyScalar(-1), L, W: 0.075, nt: l ? 2 : 3, ns: 1, lengkung: 0.35, lipat: 0.1, profil: (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.75 + 0.16)), 0.8), teduh: 0.6, ac: lk }); else r.segitiga(s.clone().multiplyScalar(-0.042 * (l > 3 ? 2.2 : 1)), s.clone().multiplyScalar(0.042 * (l > 3 ? 2.2 : 1)), a.multiplyScalar(L * 1.1), 5, lk, [0.4, 0.4, 0.95]); }
    return { geo: r.geo(l < 3), rinci: l < 3 };
  });
}
// ---------- Karpet floks: bantalan rendah yang tertutup bunga ----------
function karpet(K, biji) {
  const H = 0.10, w = 0.0145, A = acak(biji), muka = (x, z, RJ) => 1 - 0.55 * (x * x + z * z) / (RJ * RJ), tabur = (n, RJ) => [...Array(n)].map((_, i) => { const a = i * 2.39996 + A() * 0.3, d = RJ * Math.sqrt((i + 0.5) / n), x = Math.cos(a) * d, z = Math.sin(a) * d; return { x, z, p: V(x, muka(x, z, RJ) + (A() - 0.5) * 0.16, z), q: arahKe(V(x * 0.35 + (A() - 0.5) * 0.6, 1, z * 0.35 + (A() - 0.5) * 0.6 + 0.2), A() * 6), b: 0.85 + A() * 0.3, ac: A() }; }), bunga = tabur(34, 1.75), kasar = tabur(3, 1.4);
  return [0, 1, 2, 3, 4, 5].map((l) => {
    const R = acak(biji + 5), r = new Rakit(), RJ = l === 5 ? 1.4 : 1.75;
    if (l < 3) for (const { p, q, b } of bunga) r.kepala(K[l + 1], p, q, w * b); else if (l === 3) for (const { p, q, b, ac } of bunga) r.kipas(p, q, (w * b * 0.98) / H, 5, 0.03, 0, ac, -0.05); else if (l === 4) for (let i = 0; i < 13; i++) { const { p, q, b, ac } = bunga[Math.floor((i + 0.5) * 34 / 13)]; r.wajik(p, q, (w * b * 1.74) / H, ac, 0.03); } else for (const { x, z, p, ac } of kasar) { const c = [p.x, p.y, p.z, 1], s = ac * TAU; r.segi(...[0, 1, 2].map((k) => r.titik(V(p.x + Math.cos(s + k * 2.094) * 0.72, p.y + (k ? 0 : 0.25), p.z + Math.sin(s + k * 2.094) * 0.72), V(x * 0.3, 1, z * 0.3 + 0.2).normalize(), 0.5, 1, 1, 0, ac, 0.9, c))); }
    const nd = [60, 40, 24, 12, 5, 0][l]; for (let i = 0; i < nd; i++) { const a = R() * TAU, d = RJ * Math.sqrt(R()) * 0.95, x = Math.cos(a) * d, z = Math.sin(a) * d, b = [0.07, 0.09, 0.13, 0.25, 0.55, 0.9][l], y = muka(x, z, RJ) * 0.55, s = R() * TAU; r.segitiga(V(x - Math.cos(s) * b, y - 0.35, z - Math.sin(s) * b), V(x + Math.cos(s) * b, y - 0.35, z + Math.sin(s) * b), V(x + (R() - 0.5) * 0.5, y + 0.42, z + (R() - 0.5) * 0.5), 5, R(), [0.3, 0.3, 0.8]); }
    return { geo: r.geo(l < 3), rinci: l < 3 };
  });
}
// ---------- Lavender: serumpun tangkai dengan kuntum bersusun ----------
function lavender(_, biji, banyak = 15, sebar = 0.34, tingkat = [0, 1, 2, 3, 4, 5]) {
  const A = acak(biji), tangkai = [...Array(banyak)].map((_, i) => { const az = i * 2.4 + A() * 0.5, d = sebar * Math.sqrt((i + 0.4) / banyak) * (0.85 + A() * 0.3), h = 1 - 0.5 * d * d - A() * 0.16, u = V(Math.cos(az) * d, h, Math.sin(az) * d); return { i, az, u, k: new THREE.QuadraticBezierCurve3(V(u.x * 0.25, 0, u.z * 0.25), V(u.x * 0.6, h * 0.55, u.z * 0.6), u), t0: 0.60 + A() * 0.06, rj: 0.0205 * (0.9 + A() * 0.25) }; });
  return tingkat.map((l) => {
    const R = acak(biji + 5), r = new Rakit(), n = Math.min(banyak, [15, 15, 14, 11, 7, 4][l]); for (let e = 0; e < n; e++) {
      const { i, az, u, k, t0, rj } = tangkai[Math.floor((e + 0.5) * banyak / n)];
      if (l < 3) { r.tabung(k, () => 0.0042, [5, 3, 1][l], 3); const lingkar = [8, 7, 6][l], per = [7, 5, 3][l]; for (let m = 0; m < lingkar; m++) { const f = m / (lingkar - 1), t = m === 0 ? t0 - 0.035 : lerp(t0 + 0.04, 0.995, f), c = k.getPoint(t), T = k.getTangent(t), a = V().crossVectors(T, V(1, 0, 0)).normalize(), b = V().crossVectors(T, a), rr = rj * (m === 0 ? 0.75 : Math.sin(Math.PI * (0.25 + 0.62 * f)) * 1.05); for (let j = 0; j < per; j++) { const g = (j / per) * TAU + m * 0.6 + R() * 0.3, o = V().addScaledVector(a, Math.cos(g)).addScaledVector(b, Math.sin(g)), s = V().crossVectors(T, o), p = c.clone().addScaledVector(o, rr * 0.35), uj = c.clone().addScaledVector(o, rr * (l ? 1.35 : 1.15)).addScaledVector(T, rr * 0.95), lb = rr * [0.34, 0.5, 0.95][l], ac = R(), nn = o.clone().addScaledVector(T, 0.5).normalize(); r.segi(r.titik(p.clone().addScaledVector(s, -lb), nn, 0, 0, 0, 7, ac, 0.5, c), r.titik(p.clone().addScaledVector(s, lb), nn, 1, 0, 0, 7, ac, 0.5, c), r.titik(uj.clone().addScaledVector(s, lb * 0.8), nn, 1, 0.8, 0, 7, ac, 0.95, c), r.titik(uj.clone().addScaledVector(s, -lb * 0.8), nn, 0, 0.8, 0, 7, ac, 0.95, c)); if (!l) { const w2 = rr * 0.5, uu = uj.clone().addScaledVector(o, rr * 0.3); r.segi(r.titik(uj.clone().addScaledVector(s, -w2), o, 0, 1, 1, 7, ac, 1, c), r.titik(uj.clone().addScaledVector(s, w2), o, 1, 1, 1, 7, ac, 1, c), r.titik(uu.clone().addScaledVector(T, rr * 0.55), o, 0.5, 1, 1, 7, ac, 1, c)); r.segi(r.titik(uj.clone().addScaledVector(s, w2), o, 1, 1, 1, 7, ac, 1, c), r.titik(uj.clone().addScaledVector(s, -w2), o, 0, 1, 1, 7, ac, 1, c), r.titik(uu.clone().addScaledVector(T, -rr * 0.35), o, 0.5, 1, 1, 7, ac, 1, c)); } } } }
      else { const a = k.getPoint(t0), b = k.getPoint(1), g = az + 0.8, s = V(Math.cos(g), 0, Math.sin(g)).multiplyScalar(rj * (l === 5 ? 2.2 : l === 4 ? 1.6 : 1.25)), s2 = V(-s.z, 0, s.x), m = a.clone().lerp(b, 0.4), o = V(Math.cos(az) * 0.5, 0.6, Math.sin(az) * 0.5).normalize(), T = (p, v, t, c) => r.titik(p, o, 0.5, v, 0, 7, (i % 5) / 5, t, c); if (l === 3) r.segitiga(V(u.x * 0.2 - 0.006, 0.05, u.z * 0.2), V(u.x * 0.2 + 0.006, 0.05, u.z * 0.2), a, 4); for (const e of l === 3 ? [s, s2] : [s]) r.segi(T(a, 0, 0.55), T(m.clone().add(e), 0.4, 0.85, m), T(b, 1, 1), T(m.clone().sub(e), 0.4, 0.85, m)); }
    }
    const nd = banyak < 15 ? 0 : [54, 34, 20, 9, 4, 2][l]; for (let i = 0; i < nd; i++) { const az = i * 2.4 + R(), a = V(Math.cos(az) * (0.3 + R() * 0.5), 1, Math.sin(az) * (0.3 + R() * 0.5)).normalize(), s = V(-Math.sin(az), 0, Math.cos(az)).multiplyScalar([0.006, 0.009, 0.014, 0.03, 0.08, 0.14][l]), o = V(Math.cos(az), 0, Math.sin(az)).multiplyScalar(0.10 * R()); r.segitiga(o.clone().sub(s), o.clone().add(s), o.clone().addScaledVector(a, 0.34 + R() * 0.28), 5, R(), [0.3, 0.3, 0.9]); }
    return { geo: r.geo(l < 3), rinci: l < 3 };
  });
}

// ---------- Mawar: semak dengan ranting, daun majemuk, dan puluhan kuntum ----------
// Kotak enam daun utuh di daun.webp: kiri, kanan, pangkal, ujung (1024 x 676)
const DAUN = [[48, 296, 7, 334], [400, 624, 4, 329], [737, 971, 7, 330], [54, 285, 353, 670], [399, 629, 361, 675], [736, 964, 348, 676]].map(([a, b, c, d]) => [a / 1024, b / 1024, 1 - d / 676, 1 - c / 676]);

function daunMajemuk(R, c, T, sudut, besar, rendah, rinci, teduh) { // lima helai pada satu tangkai daun
    const a = V().crossVectors(T, ATAS).normalize(); if (!a.lengthSq()) a.set(1, 0, 0);
    const keluar = a.applyAxisAngle(T, sudut).addScaledVector(T, 0.55).normalize(); keluar.y -= 0.1 + 0.3 * rendah; keluar.normalize();
    const sisi = V().crossVectors(keluar, ATAS).normalize(), nor = V().crossVectors(sisi, keluar).normalize(), P = 0.092 * besar;
    return [[1, 0, 1], [0.72, 1, 0.86], [0.72, -1, 0.86], [0.38, 1, 0.68], [0.38, -1, 0.68]].map(([t, s, k]) => {
      const dasar = c.clone().addScaledVector(keluar, P * t).addScaledVector(nor, -0.18 * P * t * t), arah = keluar.clone().multiplyScalar(s ? 0.42 : 1).addScaledVector(sisi, s * 0.9).addScaledVector(nor, (R() - 0.45) * 0.35).normalize();
      const sd = V().crossVectors(arah, nor).normalize(), nn = V().crossVectors(sd, arah).normalize().addScaledVector(sd, (R() - 0.5) * 0.35).normalize(), L = 0.058 * besar * k * (0.9 + R() * 0.25);
      return { dasar, arah, sisi: sd, nor: nn, L, W: L * 0.74, nt: rinci ? 2 : 1, ns: rinci ? 2 : 1, lengkung: 0.12 + R() * 0.22, lipat: rinci ? 0.22 : 0, petak: DAUN[(R() * 6) | 0], teduh: teduh(dasar) };
    });
}
function semakMawar(biji, rinci) {
  const R = acak(biji), r = new Rakit(), ujung = [], helaian = [], teduh = (p) => 0.22 + 0.78 * klem(Math.hypot(p.x, p.z) / 0.42 * 0.55 + ss(0.15, 0.85, p.y) * 0.6);
  const cabang = (P0, P1, P2, jari, nDaun, dari) => {
    const k = new THREE.QuadraticBezierCurve3(P0, P1, P2); r.tabung(k, (t) => jari * (1 - 0.42 * t), rinci ? 6 : 2, rinci ? 5 : 3, 4, teduh);
    for (let i = 0; i < nDaun; i++) { const t = dari + (0.8 - dari) * ((i + 0.3) / nDaun); const muda = t > 0.7 ? 1.15 : 1; helaian.push(...daunMajemuk(R, k.getPoint(t), k.getTangent(t), i * 2.4 + R(), (1.14 - 0.3 * t) * (0.85 + R() * 0.35), ss(0.4, 0.8, t), rinci, (p) => teduh(p) * muda)); }
    ujung.push({ p: P2.clone(), utama: jari > 0.005, arah: k.getTangent(1).lerp(V(P2.x, 0.12, P2.z).normalize(), 0.42).normalize() }); return k;
  };
  const ranting = []; // ranting utama dulu, supaya ranting samping bisa mencari celah di antara bunganya
  for (let i = 0; i < 10; i++) {
    const az = i * 2.4 + R() * 0.6, d = 0.07 + 0.34 * Math.sqrt((i + 0.4) / 10), h = 0.82 - d * 0.62 + (R() - 0.5) * 0.14, cx = Math.cos(az), cz = Math.sin(az);
    ranting.push([az, cabang(V(cx * 0.045, -0.04, cz * 0.045), V(cx * d * 0.3, h * 0.62, cz * d * 0.3), V(cx * d, h, cz * d), 0.0048, 14, 0.09)]);
  }
  for (const [az, k] of ranting) for (let s = 0; s < 3; s++) {
    const c = k.getPoint(0.42 + s * 0.17 + R() * 0.08); let pilih, lega = -1;
    for (let j = 0; j < 8; j++) { const b = az + (j % 2 ? 1 : -1) * (0.4 + R() * 1.3), l = 0.12 + R() * 0.09, p = c.clone().add(V(Math.cos(b) * l * 0.95, l * 1.05, Math.sin(b) * l * 0.95)), d = Math.min(...ujung.map((u) => u.p.distanceTo(p))); if (d > lega) { lega = d; pilih = [c.clone().add(V(Math.cos(b) * l * 0.55, l * 0.45, Math.sin(b) * l * 0.55)), p]; } }
    cabang(c, ...pilih, 0.0029, 6, 0.1);
  }
  // daun yang memotong bunga tidak dibuat
  const menembus = (h) => [[0.15, 0], [0.5, 0.5], [0.5, -0.5], [0.6, 0], [1, 0]].some(([t, s]) => { const q = h.dasar.clone().addScaledVector(h.arah, h.L * t).addScaledVector(h.sisi, h.W * s); return ujung.some((u) => { const x = q.x - u.p.x, y = q.y - u.p.y, z = q.z - u.p.z, naik = x * u.arah.x + y * u.arah.y + z * u.arah.z; return naik > -0.006 && naik < 0.09 && x * x + y * y + z * z - naik * naik < 0.0025; }); });
  const daun = helaian.filter((h) => !menembus(h)); for (const h of daun) r.helai({ ...h, jenis: 6 });
  return { r, ujung, daun };
}

function mawar(K, biji, K2) {
  const { ujung, daun } = semakMawar(biji, false), A = acak(biji + 9), kuntum = ujung.map((u, i) => { const kecil = !u.utama && A() < 0.34, w = (kecil ? 0.031 : u.utama ? 0.050 : 0.043) * (0.9 + A() * 0.25), kap = kecil ? 0.1 + 0.1 * Math.round(A() * 3) : 0.8 + 0.1 * Math.round(A() * 2); return { ...u, K: i % 2 ? K : K2, w, kap, kecil, p: u.p.clone().addScaledVector(u.arah, w * 0.28), q: arahKe(u.arah, A() * 6), ac: A() }; });
  return [0, 1, 2, 3, 4, 5].map((l) => {
    if (l < 3) { const { r } = semakMawar(biji, l < 2); for (const { K, utama, p, q, w, kap } of kuntum) r.kepala(K[[utama ? 1 : 2, 2, 3][l]], p, q, w, kap); return { geo: r.geo(true), rinci: true }; }
    if (l === 3) { // masih cukup dekat untuk terlihat bentuknya: kuntum panggangan, daun utuh, dan tangkai supaya tidak ada yang melayang
      const r = new Rakit(), t = (p, n, h, v, u) => r.titik(p, n, u, v, 0, 5, h.ac ?? 0.5, Math.min(1, h.teduh) * lerp(0.7, 1, v), h.dasar); for (const h of daun) { const n = h.nor.clone().add(V(0, 0.5, 0)).normalize(), m = h.dasar.clone().addScaledVector(h.arah, h.L * 0.5); r.segi(t(h.dasar, n, h, 0, 0.5), t(m.clone().addScaledVector(h.sisi, h.W * 0.55), n, h, 0.5, 1), t(h.dasar.clone().addScaledVector(h.arah, h.L), n, h, 1, 0.5), t(m.addScaledVector(h.sisi, -h.W * 0.55), n, h, 0.5, 0)); }
      for (const { p, q, w, kecil, ac, arah } of kuntum) { const b = p.clone().addScaledVector(arah, -0.30), s = V(-arah.z, 0, arah.x + 0.01).normalize().multiplyScalar(0.005); r.segitiga(b.clone().sub(s), b.add(s), p, 4, ac); if (kecil) r.kipas(p, q, w * 0.6, 6, 0.024, 0, ac, -0.012, 0.80); else r.kepalaJauh(K[3], p, q, w); } return { geo: r.geo(false), rinci: false };
    }
    const r = new Rakit(), nd = [150, 44][l - 4], s = [0.074, 0.140][l - 4]; for (let i = 0; i < nd; i++) { const h = daun[Math.floor((i + 0.5) * daun.length / nd)]; r.segitiga(h.dasar.clone().addScaledVector(h.sisi, -s * 0.5), h.dasar.clone().addScaledVector(h.sisi, s * 0.5), h.dasar.clone().addScaledVector(h.arah, s * 1.3), 5, (i % 5) / 5, Array(3).fill(Math.min(1, h.teduh))); }
    const pilih = kuntum.filter((k) => !k.kecil), n = [kuntum.length, 12][l - 4]; for (const { p, q, w, ac } of pilih.slice(0, n)) r.kipas(p, q, w * [1.02, 1.85][l - 4], [6, 4][l - 4], 0.024, 0, ac, -0.012, 0.80); return { geo: r.geo(false), rinci: false };
  });
}
export const RAKIT = { tulip: (B) => [tulip(B[0], 51), tulip(B[1], 51)], kosmos: (B) => [kosmos(B[0], 61), kosmos(B[1], 61)], margerit: (B) => [margerit(B[0], 71)], karpet: (B) => [karpet(B[0], 81)], lavender: () => [lavender(null, 91)], mawar: (B) => [mawar(B[0], 31, B[1]), mawar(B[1], 33, B[0])] };

// ---------- Setangkai bunga yang dipetik, untuk buket ----------
// Satuannya meter, pangkal batang di y = 0, kuntum di sekitar PANJANG
export const PANJANG = 0.34, TINGGI_LAVENDER = 0.37;
export function setangkai(nama, B) {
  if (nama === 'lavender') return lavender(null, 93, 5, 0.085, [0])[0].geo; // satuannya tinggi rumpun, lihat TINGGI_LAVENDER
  const r = new Rakit(), R = acak(23), K = B[0], batang = (x, z, y, jari, dari = V()) => { const k = new THREE.QuadraticBezierCurve3(dari, V(dari.x - x * 0.25, (dari.y + y) * 0.5, dari.z - z * 0.25), V(x, y, z)); r.tabung(k, (t) => jari * (1 - 0.25 * t), 8, 6, 4, () => 0.8); return k; };
  if (nama === 'tulip') {
    const k = batang(0.006, 0.004, PANJANG - 0.03, 0.0036); r.kepala(K[0], k.getPoint(1), arahKe(k.getTangent(1), 1), 0.058);
    for (const [i, t] of [[0, 0.44], [1, 0.58]]) { const az = 0.6 + i * 2.7, arah = V(Math.cos(az) * 0.42, 0.95, Math.sin(az) * 0.42).normalize(), sisi = V(-Math.sin(az), 0, Math.cos(az)), nor = V().crossVectors(arah, sisi).normalize(); if (nor.y < 0) nor.negate(); r.helai({ dasar: k.getPoint(t), arah, sisi, nor, L: 0.155 - i * 0.03, W: 0.036, lengkung: 0.24, nt: 9, ns: 4, lipat: 0.42, profil: (t) => Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(t * 0.9 + 0.1, 0.72))), 0.85), teduh: 0.85, ac: R() }); }
  } else if (nama === 'mawar') {
    const k = batang(0.004, -0.005, PANJANG - 0.03, 0.0031); r.kepala(K[1], k.getPoint(1), arahKe(k.getTangent(1), 2), 0.036, 0.9); for (let i = 0; i < 3; i++) { const t = 0.66 + i * 0.10; for (const h of daunMajemuk(R, k.getPoint(t), k.getTangent(t), i * 2.4, 0.84 - i * 0.08, 0.35, true, () => 0.85)) r.helai({ ...h, jenis: 6 }); }
  } else if (nama === 'kosmos') {
    const k = batang(0.010, 0.012, PANJANG, 0.0017), c = batang(-0.045, 0.02, PANJANG - 0.055, 0.0012, k.getPoint(0.55)); r.kepala(K[0], k.getPoint(1), arahKe(V(0.1, 0.8, 0.55), 1), 0.030); r.kepala(B[1][0], c.getPoint(1), arahKe(V(-0.4, 0.8, 0.4), 2), 0.026);
    for (let m = 0; m < 4; m++) for (const u of [-1, 1]) { const p = k.getPoint(0.54 + m * 0.09), az = m * 1.7 + u * 1.5, d = V(Math.cos(az), 0.9, Math.sin(az)).normalize(), sm = V(-Math.sin(az), 0, Math.cos(az)); for (let i = 0; i < 9; i++) { const f = (i + 0.5) / 9, a = p.clone().addScaledVector(d, 0.075 * f), arah = d.clone().addScaledVector(sm, i % 2 ? 0.85 : -0.85).normalize(), x = V().crossVectors(arah, ATAS).normalize().multiplyScalar(0.0011); r.segitiga(a.clone().sub(x), a.clone().add(x), a.clone().addScaledVector(arah, 0.045 * (1 - 0.5 * f)), 5, R(), [0.6, 0.6, 0.95]); } }
  } else if (nama === 'margerit') {
    const simpul = V(0, 0.15, 0); batang(0, 0, 0.15, 0.0022); for (let i = 0; i < 3; i++) { const az = i * 2.1 + 0.5, k = batang(Math.cos(az) * 0.034, Math.sin(az) * 0.034, PANJANG - 0.035 * i, 0.0014, simpul); r.kepala(K[0], k.getPoint(1), arahKe(V(Math.cos(az) * 0.35, 1, Math.sin(az) * 0.35 + 0.3), i), 0.0175); }
    for (let i = 0; i < 7; i++) { const az = i * 2.4, a = V(Math.cos(az), 1.1, Math.sin(az)).normalize(), s = V(-Math.sin(az), 0, Math.cos(az)); r.helai({ dasar: V(0, 0.10 + i * 0.017, 0), arah: a, sisi: s, nor: V().crossVectors(s, a).normalize().negate(), L: 0.05, W: 0.014, nt: 3, ns: 1, lengkung: 0.35, lipat: 0.1, profil: (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.75 + 0.16)), 0.8), teduh: 0.8, ac: R() }); }
  } else { // floks: kuntum kecil berkumpul jadi satu bulatan
    const k = batang(0.003, 0.002, PANJANG - 0.055, 0.0021), u = k.getPoint(1); for (let i = 0; i < 15; i++) { const f = Math.sqrt((i + 0.5) / 15), az = i * 2.39996, d = V(Math.cos(az) * f, 1.15 - f * f * 0.75, Math.sin(az) * f).normalize(), p = u.clone().addScaledVector(d, 0.034 + R() * 0.004), x = V(-d.z, 0, d.x).normalize().multiplyScalar(0.0008); r.segitiga(u.clone().sub(x), u.clone().add(x), p, 4, 0.5, [0.7, 0.7, 0.9]); r.kepala(K[1], p, arahKe(d, i), 0.0128); }
    for (let i = 0; i < 6; i++) { const az = Math.floor(i / 2) * 1.57 + (i % 2) * Math.PI, a = V(Math.cos(az), 0.7, Math.sin(az)).normalize(), s = V(-Math.sin(az), 0, Math.cos(az)); r.helai({ dasar: k.getPoint(0.45 + Math.floor(i / 2) * 0.2), arah: a, sisi: s, nor: V().crossVectors(s, a).normalize().negate(), L: 0.062, W: 0.016, nt: 4, ns: 2, lengkung: 0.3, lipat: 0.25, profil: (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.12)), 0.8), teduh: 0.85, ac: R() }); }
  }
  return r.geo(true);
}

export function helaiRumput(ruas) {
  const p = [], i = []; for (let k = 0; k < ruas; k++) { const t = k / ruas, w = Math.pow(1 - t, 0.6); p.push(-w, t, 0, w, t, 0); if (k) { const a = k * 2; i.push(a - 2, a - 1, a, a, a - 1, a + 1); } }
  p.push(0, 1, 0); const a = ruas * 2; i.push(a - 2, a - 1, a); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i); return g;
}
