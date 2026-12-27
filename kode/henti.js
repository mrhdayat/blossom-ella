// Di bawah pohon besar waktu berhenti: warna dan suara surut, semuanya diam di tempat. Yang masih bergerak hanya Ella dan kupu-kupu biru.
// Kelopak yang menggantung di udara terlihat acak, tetapi dari lingkaran kelopak di jalan terbaca sebagai satu kata.
import * as THREE from '../pustaka/three.module.js';
import { JALAN, acak, klem, lerp, ss, tinggi } from './dunia.js';
import { KATA, kotak } from './nama.js';
import { bahan, uC } from './cahaya.js';
const TITIK = 0.725, MULAI = 4.6, MELAMBAT = 2.4, LAMA = 40, NAIK = 0.30, LEBAR = 0.58; // titik bacanya di jalan (0 sampai 1), jarak mulainya (m), lama melambat dan berhenti (detik), tinggi tulisan di atas mata dan lebarnya (radian)

export function buatHenti(scene, { hemat, kirim }) {
  const R = acak(64), i0 = Math.round(TITIK * (JALAN.length - 1)), p = JALAN[i0], q = JALAN[i0 + 14], yaw = Math.atan2(q.x - p.x, p.z - q.z), V = (x, y, z) => new THREE.Vector3(x, y, z), maju = V(Math.sin(yaw) * Math.cos(NAIK), Math.sin(NAIK), -Math.cos(yaw) * Math.cos(NAIK)), kanan = V(Math.cos(yaw), 0, Math.sin(yaw)), atas = V(0, 0, 0).crossVectors(kanan, maju);
  const titik = V(p.x, tinggi(p.x, p.z) + 1.35, p.z), K = [], A = [], U = [], arah = V(0, 0, 0), k = kotak(KATA), per = LEBAR / (k.x1 - k.x0), tambah = (x, y, z, w, uk, urut, hadap = R()) => { K.push(x, y, z, w); A.push(hadap, R(), R(), R()); U.push(uk, urut); };
  const ke = (x, y) => arah.copy(maju).addScaledVector(kanan, x).addScaledVector(atas, y).normalize();
  for (const g of KATA) for (let i = 0; i < g.length; i += hemat ? 0.62 : 0.5) { const j = Math.min(g.length - 2, i | 0), x = lerp(g[j][0], g[j + 1][0], i - j), y = lerp(g[j][1], g[j + 1][1], i - j), a = R() * 7, r = R() * 0.042, d = 4.2 + R() * 4.4; ke((x + Math.cos(a) * r - (k.x0 + k.x1) / 2) * per, (y + Math.sin(a) * r - 0.7) * per); tambah(arah.x, arah.y, arah.z, d, d * 0.0045, (x - k.x0) / (k.x1 - k.x0), Math.atan2(x - g[j + 1][0], g[j + 1][1] - y) / 6.2832 + (R() - 0.5) * 0.14); } // tiap kelopak ada di garis pandang yang sama, tetapi jaraknya berbeda-beda
  for (let i = 0; i < (hemat ? 260 : 460);) { const a = R() * 7, e = R() * 1.1 - 0.12; arah.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); const m = arah.dot(maju); if (m > 0 && Math.abs(arah.dot(kanan) / m) < LEBAR * 0.6 && Math.abs(arah.dot(atas) / m) < 0.16) continue; tambah(arah.x, arah.y, arah.z, 1.2 + R() * 6, 0.020 + R() * 0.016, -1); i++; }
  for (let i = 0; i < 80; i++) { const a = (i / 80) * Math.PI * 2, r = 0.44 + R() * 0.13; tambah(Math.cos(a) * r, 0, Math.sin(a) * r, -1, 0.026 + R() * 0.01, -2); }
  const geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, -0.5, -0.2, 0.12, 0.5, -0.2, 0.12, -0.44, 0.55, 0.14, 0.44, 0.55, 0.14, 0, 0.78, 0.02], 3)); geo.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5]); for (const [n, a, l] of [['iK', K, 4], ['iR', A, 4], ['iU', U, 2]]) geo.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(a), l)); geo.instanceCount = U.length / 2;
  const u = { uTitik: { value: titik }, uLekat: { value: 0 }, uBeku: { value: 1e9 }, uKilau: { value: -1 } }, m = new THREE.Mesh(geo, bahan({ jatuh: false, defines: { HIDUP: 1 }, uniforms: u, kepalaV: 'attribute vec4 iK, iR; attribute vec2 iU; uniform vec3 uTitik; uniform float uLekat, uBeku; varying vec2 vU; varying float vR;\nvec2 putar(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(v.x * c - v.y * s, v.x * s + v.y * c); }\n', v: `
    float s = uBeku - uWaktu; vec3 a, f, r, t; // s: sisa waktu sebelum berhenti; negatif setelah waktunya berjalan lagi
    if (iK.w < 0.) { a = uTitik + iK.xyz; a.y = tinggi(a.xz) + .04; f = vec3(0., 1., 0.); r = vec3(1., 0., 0.); t = vec3(0., 0., 1.); } else { a = mix(uTitik, uDiri, uLekat) + iK.xyz * iK.w; f = -iK.xyz; r = normalize(cross(vec3(0., 1., 0.), f)); t = cross(f, r); }
    a += (vec3(0.) - normalize(vec3(uAngin.x, .10, uAngin.y) + (iR.xyz - .5) * .9)) * s * mix(1.4, 3.2, iR.w) + (sin(vec3(2.1, 1.7, 1.3) * s + iR.xyz * 40.) - sin(iR.xyz * 40.)) * .30; a.y -= .30 * pow(max(-s, 0.), 2.);
    vec3 q = position; q.yz = putar(q.yz, (iR.y - .5) * (iK.w < 0. ? .5 : 1.5) + s * 2.6); q.xy = putar(q.xy, iR.x * 6.2832 + s * 2.2); vec3 n = vec3(0., 0., 1.); n.yz = putar(n.yz, (iR.y - .5) * 1.5 + s * 2.6); n.xy = putar(n.xy, iR.x * 6.2832 + s * 2.2);
    P = a + (r * q.x + t * q.y + f * q.z) * iU.x * smoothstep(1.2, .4, s) * smoothstep(-5.5, -3., s); Nw = r * n.x + t * n.y + f * n.z; vU = iU; vR = iR.z;`,
    kepalaF: 'varying vec2 vU; varying float vR; uniform float uKilau;\n', f: 'alb = vU.y < -1.5 ? mix(vec3(.95, .50, .66), vec3(.98, .80, .88), vR) : vU.y < 0. ? mix(vec3(.88, .36, .54), vec3(.95, .66, .77), vR) : mix(vec3(.66, .035, .22), vec3(.84, .10, .34), vR); tembus = alb * .9; kilap = .12;', akhir: 'c += alb * (uMalam * .9 + (vU.y < -1.5 ? .35 : vU.y < 0. ? 0. : .10 + 1.6 * exp(-pow((vU.y - uKilau) * 9., 2.))));' }));
  m.frustumCulled = false; m.visible = false; scene.add(m);

  let tahap = 0, lama = 0, lewat = 0, laju = 1, terbaca = false; const singgah = V(0, 0, 0); // tahap: 0 belum, 1 melambat dan berhenti, 2 berjalan lagi, 3 selesai
  return {
    m, titik, yaw, get laju() { return laju; }, get berhenti() { return tahap === 1; },
    // Tempat yang ditunjukkan kupu-kupu biru: lingkarannya dulu, lalu menyusuri bawah tulisannya
    get singgah() { return tahap === 1 ? singgah : null; },
    perbarui(diri, dt, t, sibuk) { // sibuk: potongan surat sedang dibuka
      if (tahap === 3) return; const dx = diri.x - titik.x, dz = diri.z - titik.z, d = Math.hypot(dx, dz);
      if (!tahap) { if (sibuk || d > MULAI || dx * Math.sin(yaw) - dz * Math.cos(yaw) > 0.6) return; /* hanya saat ia mendekat dari arah jalannya */ tahap = 1; lama = 0; u.uBeku.value = t + MELAMBAT / 2; m.visible = true; kirim({ j: 'henti', nada: 'berhenti' }); }
      lama += dt; const uH = uC.uHenti.value;
      if (tahap === 1) {
        const l = klem(lama / MELAMBAT); laju = 1 - ss(0, 1, l); u.uBeku.value = t + MELAMBAT * (0.5 - l + l ** 3 - l ** 4 / 2); /* sisa waktunya persis: kelopaknya berhenti tepat di tempatnya */ uH.set(1, Math.max(0, lama - 0.7) * 34); const sisi = (dx * kanan.x + dz * kanan.z) / 0.8, sumbu = (dz * kanan.x - dx * kanan.z) / 1.7, dekat = 1 - ss(0.45, 1.15, Math.hypot(sisi, sumbu)); u.uLekat.value += (dekat - u.uLekat.value) * (1 - Math.exp(-dt * 3));
        const lihat = Math.cos(diri.yaw - yaw) > 0.9 && u.uLekat.value > 0.75 && lama > MELAMBAT; if (lihat && !terbaca) { terbaca = true; lewat = 0; kirim({ j: 'henti', nada: 'terbaca' }); } if (terbaca) { lewat += dt; u.uKilau.value = -0.3 + lewat * 0.45; }
        if (d > 1.7 && !terbaca) singgah.set(titik.x, 0, titik.z); else { const s = klem(terbaca ? lewat / 3.6 : 0); ke((s - 0.5) * LEBAR * 1.05, -0.15); singgah.copy(titik).addScaledVector(arah, 3.6); }
        if (lama > LAMA || (lama > 7 && d > (terbaca ? 3.4 : 6))) { tahap = 2; lama = 0; kirim({ j: 'henti', nada: 'berjalan' }); }
      } else { laju = ss(0, 2, lama); uH.x = 1 - ss(0, 2.4, lama); if (u.uBeku.value - t < -5.5) { tahap = 3; laju = 1; uH.x = 0; m.visible = false; } }
    },
  };
}
