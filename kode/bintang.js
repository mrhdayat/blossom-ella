// Langit malam yang bisa ia lukisi: di sepanjang goresan jarinya bintang berdatangan dari seluruh langit, lalu menetap di sana.
import * as THREE from '../pustaka/three.module.js';
import { acak } from './dunia.js';
import { bahan, uC } from './cahaya.js';
const RASI = 240, JARAK = 0.0085, RENDAH = 0.03; // tempat khusus untuk rasi dandelionnya; jarak antarbintang di goresannya (radian); lebih rendah dari ini sudah bukan langit

// Titik-titik berjarak sama dari arah a menuju b. Arah a ikut maju ke titik terakhirnya, jadi sisanya terhitung di goresan berikutnya
export function langkahi(a, b, tiap) { const s = a.angleTo(b), n = Math.min(160, Math.floor(s / JARAK)), awal = a.clone(); for (let i = 1; i <= n; i++) tiap(a.copy(awal).lerp(b, (i * JARAK) / s).normalize()); }

export function buatBintang(scene, { hemat, tenang, kirim }) {
  const N = hemat ? 2400 : 3600, R = acak(77), JUMLAH = N + RASI, geo = new THREE.InstancedBufferGeometry(), P = [0, 0, 0], ix = [], larik = () => new THREE.InstancedBufferAttribute(new Float32Array(JUMLAH * 4), 4), iB = larik(), iC = larik(), uHapus = { value: -1 }, q = new THREE.Vector3(); let ke = 0, langkah = 0, tNada = 0, ada = false;
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 0.32 : 1; P.push(Math.sin(a) * r, Math.cos(a) * r, 0); ix.push(0, 1 + ((i + 1) % 8), 1 + i); } // bersudut empat
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(ix); geo.setAttribute('iB', iB); geo.setAttribute('iC', iC);
  geo.instanceCount = JUMLAH; // yang belum terpakai besarnya nol
  // iB: arahnya di langit, saat lahirnya. iC: besarnya (radian), acak, warnanya (biru ke merah muda), dan sejauh apa ia datang (0: langsung di tempat; negatif: tidak ikut terhapus)
  const m = new THREE.Mesh(geo, bahan({ titik: true, jatuh: false, uniforms: { uHapus }, kepalaV: 'attribute vec4 iB, iC; uniform float uHapus; varying float vK;\n', v: `
    float j = abs(iC.w), u = clamp((uWaktu - iB.w - .3 * fract(iC.y * 7.) * step(.01, j)) / mix(.35, 1.8, j), 0., 1.), s = 1. - pow(1. - u, 3.), h = iB.w <= uHapus && iC.w >= 0. ? clamp((uWaktu - uHapus) / 1.7, 0., 1.) : 0.; vec3 a = normalize(fract(sin(iC.y * vec3(127.1, 311.7, 74.7)) * 4375.85) - .5 + 1e-3), d = iB.xyz;
    d = normalize(mix(normalize(d + a * .6 * j), d, s) + cross(d, a) * sin(s * 3.1416) * .10 * j + (a * .7 + vec3(0., .25, 0.)) * h * h); vK = iC.z;
    float r = 200. * iC.x * smoothstep(0., .12, u) * (1. - h) * (.80 + .20 * sin(uWaktu * mix(1.2, 3.4, iC.y) + iC.y * 90.)) * smoothstep(.35, .95, uMalam) * (1. + .7 * (1. - s) * j);
    P = cameraPosition + d * 200. + (vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * position.x + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * position.y) * r;`,
    kepalaF: 'varying float vK;\n', f: '', akhir: 'c = vK < .5 ? mix(vec3(2.3, 3.2, 5.6), vec3(5.4, 4.7, 3.7), vK * 2.) : mix(vec3(5.4, 4.7, 3.7), vec3(5.4, 2.1, 3.3), vK * 2. - 1.);' }));
  m.frustumCulled = false; m.visible = false; m.layers.enable(1); scene.add(m);
  const tulis = (i, d, lahir, besar, warna, jauh) => { iB.array.set([d.x, d.y, d.z, lahir], i * 4); iC.array.set([besar, R(), warna, jauh], i * 4); for (const a of [iB, iC]) { a.addUpdateRange(i * 4, 4); a.needsUpdate = true; } ada = true; }, tambah = (d, lahir, besar, warna, jauh) => tulis(ke++ % N, d, lahir, besar, warna, tenang ? 0 : jauh);
  const debu = (d, t, n, lebar) => { for (let k = 0; k < n; k++) tambah(q.set(R() + R() - 1, R() + R() - 1, R() + R() - 1).multiplyScalar(lebar).add(d).normalize(), t, 0.0011 + 0.0016 * R(), R(), 0.4 + 0.6 * R()); }, bunyi = (d, t) => { langkah = 0; tNada = t; kirim({ j: 'bintang', tinggi: d.y }); };
  return {
    get banyak() { return ke; }, perbarui() { m.visible = ada && uC.uMalam.value > 0.35; },
    titik(d, t) { if (d.y < RENDAH) return; tambah(d, t, 0.0075, 0.5, 0); debu(d, t, 14, 0.035); bunyi(d, t); }, // sentuhan singkat: satu bintang besar
    gores(a, b, t) { langkahi(a, b, (d) => { if (d.y < RENDAH) return; tambah(d, t, 0.0034 + 0.0026 * R() ** 2, 0.40 + 0.5 * R() ** 2, 0); debu(d, t, 3, 0.022); if (++langkah >= 5 && t - tNada > 0.11) bunyi(d, t); }); },
    hapus(t) { uHapus.value = t; },
    // Biji dandelion yang tadi ditiup: gambarnya dandelion juga, dengan beberapa biji yang sedang lepas. bagian: seberapa banyak yang tertiup
    rasi(yaw, tegak, t, bagian) {
      const az = yaw + (tegak ? -0.06 : 0.12), el = 0.47, S = 1.55, maju = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)), kanan = new THREE.Vector3(Math.cos(az), 0, Math.sin(az)), atas = new THREE.Vector3().crossVectors(kanan, maju); let i = N;
      const taruh = (x, y, besar, warna) => { if (i < JUMLAH) tulis(i++, q.copy(maju).addScaledVector(kanan, x * S).addScaledVector(atas, y * S).normalize(), t + R() * 5, besar * 1.25, warna, tenang ? -1e-3 : -0.5 - 0.5 * R()); }, biji = (x, y, a, r) => { const s = Math.sin(a), c = Math.cos(a); taruh(x + s * r, y + c * r, 0.0036 + 0.0012 * R(), 0.1 + 0.3 * R()); for (const k of [0.4, 0.72]) taruh(x + s * r * k, y + c * r * k, 0.0013, 0.25); };
      for (let k = 0; k < 24; k++) taruh(-0.030 * (k / 23) ** 2, -0.008 - 0.155 * (k / 23), 0.0019, 0.45); for (let k = 0, n = Math.ceil(44 * bagian); k < n; k++) biji(0, 0, k * 2.39996, 0.076 * (0.5 + 0.5 * Math.sqrt(k / 44))); for (let k = 0, n = Math.ceil(12 * bagian); k < n; k++) { const s = (k + 0.5) / 12; biji(0.085 + 0.17 * s + 0.02 * R(), 0.03 + 0.10 * s * (0.4 + R()), -0.5 + R(), 0.013); }
    },
  };
}