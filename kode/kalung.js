// Taman mendekat kalau ia diam: bunga tumbuh melingkar di sekeliling kakinya, kupu-kupu datang hinggap, dan lagunya melambat.
import * as THREE from '../pustaka/three.module.js';
import { DANAU, POHON, POHON2, WARNA, acak, klem, lerp, ss, tinggi } from './dunia.js';
import { AKHIR, CADANGAN, V_ISI, bahanBunga } from './ladang.js';
const DIAM = 2.6, LINGKAR = 2; // berapa detik diam sebelum tumbuh, dan berapa lingkaran yang bisa ada sekaligus
// Dari dalam ke luar: jumlah, jari-jari (m), tinggi (m), warna
const ISI = { karpet: { n: 90, r: [1.75, 2.3], tg: [0.10, 0.13], w: ['putih', 'gading', 'lila'] }, tulip: { n: 120, r: [1.95, 2.7], tg: [0.34, 0.50], w: ['putih', 'gading', 'aprikot', 'lila'] }, kosmos: { n: 90, r: [2.35, 3.0], tg: [0.48, 0.68], w: ['putih', 'lila', 'pucat'] } };

export function buatKalung(scene, ladang, { tKelopak, tDaun, hemat, bayangan, kirim }) {
  const R = acak(88), nama = Object.keys(ISI), N = nama.map((n) => Math.round(ISI[n].n * (hemat ? 0.62 : 1))), tiap = CADANGAN / LINGKAR, D = ladang.data, kepak = (w) => w[0] * 65536 + w[1] * 256 + w[2];
  const benda = nama.map((n, j) => { const k = ladang.kelompok.find((k) => k.nama === n), g = k.ragam[0][2].geo, geo = new THREE.InstancedBufferGeometry(); geo.index = g.index; Object.assign(geo.attributes, g.attributes); const no = new THREE.InstancedBufferAttribute(new Float32Array(N[j] * LINGKAR), 1).setUsage(THREE.DynamicDrawUsage); geo.setAttribute('iNo', no); geo.instanceCount = 0;
    const m = new THREE.Mesh(geo, bahanBunga(n, { tKelopak, tDaun }, { v: V_ISI, akhir: AKHIR, defines: { RINCI: 1, DEKAT: 1, KALUNG: 1 }, uniforms: { uTanam: { value: ladang.uTanam }, uLentur: { value: k.a.lentur }, uTipis: { value: 0 }, uSisa: { value: 1 } } })); m.frustumCulled = m.visible = false; bayangan.tambah(m); scene.add(m); return { m, geo, no, k }; });
  const C = [...Array(LINGKAR)].map((_, i) => ({ awal: ladang.cadangan + i * tiap, ada: false, layu: 0, lahir: 0, x: 0, z: 0, B: [], singgah: new THREE.Vector3() })); let diam = 0, di = null;
  const nomor = (c, j, i) => c.awal + (j > 0 ? N[0] : 0) + (j > 1 ? N[1] : 0) + i, susun = () => benda.forEach((b, j) => { b.k.tambahan.length = 0; for (const c of C) if (c.ada) for (let i = 0; i < N[j]; i++) b.k.tambahan.push(nomor(c, j, i)); b.no.array.set(b.k.tambahan); b.no.needsUpdate = true; b.geo.instanceCount = b.k.tambahan.length; b.m.visible = b.geo.instanceCount > 0; });
  function tumbuh(c, diri, t) {
    Object.assign(c, { ada: true, layu: 0, lahir: t, x: diri.x, z: diri.z, B: [] }); ladang.lupakan(c.awal, tiap);
    nama.forEach((n, j) => { const s = ISI[n]; for (let i = 0; i < N[j]; i++) {
      const u = ((i + R() * 0.8) / N[j]) * 2 - 1, q = Math.abs(u), a = diri.yaw + Math.sign(u) * (q < 0.65 ? q * 1.9 : lerp(1.235, Math.PI, (q - 0.65) / 0.35)), r = lerp(s.r[0], s.r[1], (i * 0.618 + R() * 0.12) % 1), x = c.x + Math.sin(a) * r, z = c.z - Math.cos(a) * r, o = nomor(c, j, i) * 8, depan = Math.abs(Math.atan2(Math.sin(a - diri.yaw), Math.cos(a - diri.yaw))), bisa = tinggi(x, z) > DANAU.air + 0.05 && ![POHON, ...POHON2].some((p) => Math.hypot(x - p.x, z - p.z) < (p === POHON ? 1.6 : 0.6)); // tidak di air dan tidak di dalam batang pohon
      D.set([x, tinggi(x, z) - 0.006, z, 0, kepak(WARNA[s.w[(R() * s.w.length) | 0]]), ((R() * 256) | 0) + R() * 0.42, 0, 0], o); c.B.push({ o, tg: bisa ? lerp(s.tg[0], s.tg[1], R()) : 0, bs: bisa ? 0.92 + R() * 0.22 : 0, tunda: 0.1 + depan * 0.75 + (r - 2.1) * 0.35 + R() * 0.3, k: -1, r }); } }); // paling rapat di depannya; tumbuhnya mulai dari sana dan menutup di belakangnya
    c.singgah.set(c.x + Math.sin(diri.yaw - 0.2) * 2.6, 0, c.z - Math.cos(diri.yaw - 0.2) * 2.6); c.singgah.y = tinggi(c.singgah.x, c.singgah.z) + 0.95; susun(); kirim({ j: 'kalung' });
  }
  return {
    C, get singgah() { return di && di.singgah; }, get diam() { return !!di; },
    perbarui(diri, dt, t, boleh, kupu) {
      diam = boleh && Math.hypot(diri.lx, diri.lz) < 0.06 ? diam + dt : 0; const jauh = (c) => Math.hypot(c.x - diri.x, c.z - diri.z), dekat = C.reduce((a, c) => (c.ada && !c.layu && jauh(c) < (a ? jauh(a) : 5.6) ? c : a), null); di = diam > 0 && dekat && jauh(dekat) < 2.2 ? dekat : null;
      if (diam > DIAM && !dekat) { const c = C.find((c) => !c.ada); if (c) tumbuh(c, diri, t); else C.reduce((a, b) => (jauh(b) > jauh(a) ? b : a)).layu ||= t; } // yang terjauh layu dulu
      for (const c of C) { if (!c.ada) continue; if (!c.layu && jauh(c) > 16) c.layu = t; const layu = c.layu ? 1 - ss(0, 1.8, t - c.layu) : 1; let ubah = false;
        for (const b of c.B) { const u = klem((t - c.lahir - b.tunda) / 1.5), k = (1 + 2.3 * (u - 1) ** 3 + 1.3 * (u - 1) ** 2) * layu; if (k === b.k || (u === 1 && !c.layu && b.k > 0) || !ladang.utuh(b.o)) continue; b.k = k; ubah = true; D[b.o + 3] = b.tg * Math.max(0, k); D[b.o + 6] = b.bs * Math.max(0, k); D[b.o + 7] = ss(0.35, 1, u); } // sedikit melampaui tingginya, lalu kembali. Setelah penuh datanya dibiarkan, supaya bisa dipetik
        if (ubah) ladang.segarkan(c.awal, tiap); if (c.layu && t - c.layu > 1.8) { c.ada = false; ladang.lupakan(c.awal, tiap); susun(); }
        if (c === di && !c.tamu && t - c.lahir > 3.2) { c.tamu = true; kupu.undang(c.B.filter((b) => b.r > 2.6 && b.tg && b.tunda < 1.2).slice(0, 4).map((b) => ({ o: b.o, x: D[b.o], y: D[b.o + 1] + b.tg + 0.045, z: D[b.o + 2], tg: b.tg * 1.15, biji: D[b.o + 5] % 1 }))); } if (c !== di) c.tamu = false; }
    },
  };
}