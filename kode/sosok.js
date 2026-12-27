// Dua sosok cahaya yang hanya ada di pantulan danau: berjalan bergandengan di seberang, padahal tepi yang sungguhan kosong.
import * as THREE from '../pustaka/three.module.js';
import { DANAU, jarakDanau, klem, lerp, ss, tinggi } from './dunia.js';
const BESAR = 2.5, LANGKAH = 1.35 * BESAR, LAJU = 1.25; // ukurannya dibanding orang sungguhan supaya jelas dari seberang; jarak dua langkah (m); laju berjalan (m/detik)
// Tebal tiap ruas di kedua ujungnya: badan, leher, kepala, lengan luar (2), lengan yang bergandengan (2), kaki (4)
const TEBAL = [[0.125, 0.150], [0.075, 0.055], [0.108, 0.108], [0.052, 0.043], [0.043, 0.034], [0.052, 0.043], [0.043, 0.034], [0.088, 0.062], [0.060, 0.036], [0.088, 0.062], [0.060, 0.036]], RUAS = TEBAL.length;

export const uS = { uTulang: { value: [...Array(RUAS * 2)].map(() => new THREE.Vector4()) }, uSosok: { value: new THREE.Vector4() }, uKanan: { value: new THREE.Vector2(1, 0) } }; // dipakai bahan air dan ikannya
export const SOSOK = /* glsl */ `uniform vec4 uTulang[${RUAS * 2}], uSosok; uniform vec2 uKanan; const vec2 TEBAL[${RUAS}] = vec2[${RUAS}](${TEBAL.map(([a, b]) => `vec2(${a.toFixed(3)}, ${b.toFixed(3)})`)});
float tubuh(vec2 p, int awal) { float m = 9.; for (int i = 0; i < ${RUAS}; i++) { vec4 s = uTulang[awal + i]; vec2 a = p - s.xy, b = s.zw - s.xy; float h = clamp(dot(a, b) / max(dot(b, b), 1e-5), 0., 1.), d = length(a - b * h) - mix(TEBAL[i].x, TEBAL[i].y, h), k = max(.06 - abs(m - d), 0.) / .06; m = min(m, d) - k * k * .015; } return m; }
vec4 sosok(vec3 w, vec3 V, vec2 r) { // rgb: cahayanya; a: seberapa ia menutupi pantulan di belakangnya. Garis pandang yang memantul di air bertemu bidang tegak tempat keduanya berjalan
  if (uSosok.w <= 0.) return vec4(0.); vec3 R = vec3(-V.x, V.y, -V.z), d = uSosok.xyz - w; vec2 n = vec2(-uKanan.y, uKanan.x); float s = dot(d.xz, n) / dot(R.xz, n); if (s < 0.) return vec4(0.);
  vec2 p = (vec2(dot(R.xz * s - d.xz, uKanan), R.y * s - d.y) + r * vec2(.022, .040) * s) / ${BESAR.toFixed(2)}; if (abs(p.x) > 1.5 || p.y < -.25 || p.y > 2.2) return vec4(0.);
  float a = tubuh(p, 0), b = tubuh(p, ${RUAS}), kaki = smoothstep(-.12, .55, p.y), kl = texture2D(uDerau, vec2(p.x * .55, p.y * .30 - uWaktu * .035)).r, t = uTulang[6].z; vec2 j = p - uTulang[6].zw;
  vec3 A = vec3(.30, .74, 1.9), B = vec3(1.9, .42, 1.0), c = A * exp(-max(a, 0.) * 11.) * .42 + B * exp(-max(b, 0.) * 11.) * .42; float ia = smoothstep(.025, -.035, a), ib = smoothstep(.025, -.035, b);
  c += (mix(A, vec3(1.6, 1.9, 2.2), smoothstep(.0, -.10, a)) * ia + mix(B, vec3(2.3, 1.7, 1.9), smoothstep(.0, -.10, b)) * ib) * (.75 + .7 * kl) + vec3(2.6, 1.9, 1.1) * exp(-dot(j, j) * 160.);
  return vec4(c * mix(.25, 1., kaki) * mix(.34, .8, uMalam), max(ia, ib) * .8 * kaki) * uSosok.w; }
`;

// Letak tiap ruas (x, y, x, y; satuan orang sungguhan). fase: ayunan kaki; jalan: 0 berdiri, 1 berjalan; arah: 1 ke kanan, -1 ke kiri
function rangka(fase, jalan, arah, T) {
  const tangan = [0, lerp(0.80, 0.92, jalan) + 0.012 * jalan * Math.sin(fase * 2)];
  for (let k = 0; k < 2; k++) {
    const sisi = k ? -1 : 1, p = fase + k * 0.4, tb = k ? 0.95 : 1, x = sisi * lerp(0.29, 0.35, jalan), pinggul = [x, (0.92 + 0.018 * jalan * Math.cos(p * 2)) * tb], dada = [x + 0.035 * arah * jalan, pinggul[1] + 0.42 * tb], bahu = lerp(0.145, 0.05, jalan), condong = -sisi * 0.085 * (1 - jalan); let i = k * RUAS;
    const ruas = (a, b) => T[i++].set(a[0], a[1], b[0], b[1]), dari = ([a, b], sudut, l) => [a + Math.sin(sudut) * l * tb, b - Math.cos(sudut) * l * tb], leher = [dada[0] + condong * 0.4 + 0.012 * arah * jalan, dada[1] + 0.13 * tb], kepala = [dada[0] + condong + 0.035 * arah * jalan, dada[1] + 0.275 * tb];
    ruas(pinggul, dada); ruas(dada, leher); ruas(kepala, [kepala[0], kepala[1] + 0.03]);
    const luar = [dada[0] + sisi * bahu, dada[1] + 0.03], ay = -0.42 * jalan * Math.sin(p) * arah + sisi * 0.22 * (1 - jalan), siku = dari(luar, ay, 0.29); ruas(luar, siku); ruas(siku, dari(siku, ay + 0.35 * arah * jalan, 0.27));
    const dalam = [dada[0] - sisi * bahu, dada[1] + 0.03], dx = tangan[0] - dalam[0], dy = tangan[1] - dalam[1], l = Math.hypot(dx, dy), tekuk = Math.sqrt(Math.max(0, 0.29 ** 2 - (l / 2) ** 2)), lutut = [dalam[0] + dx / 2 - sisi * Math.abs(dy / l) * tekuk * 0.4, dalam[1] + dy / 2 - Math.abs(dx / l) * tekuk]; ruas(dalam, lutut); ruas(lutut, tangan);
    for (const q of [p, p + Math.PI]) { const buka = 0.40 * jalan * Math.sin(q) * arah + (q === p ? 0.10 : -0.10) * (1 - jalan), tk = jalan * (0.10 + 0.80 * Math.max(0, Math.cos(q - 0.3)) ** 2) * arah, dengkul = dari(pinggul, buka, 0.46); ruas(pinggul, dengkul); ruas(dengkul, dari(dengkul, buka - tk, 0.46)); }
  }
  return T;
}

const beda = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export function buatSosok(kirim) {
  const T = uS.uTulang.value, pos = uS.uSosok.value, kanan = uS.uKanan.value, singgah = new THREE.Vector3();
  const tepi = Array.from({ length: 256 }, (_, i) => { const a = (i / 256) * Math.PI * 2; let r = 5; while (jarakDanau(DANAU.x + Math.cos(a) * r, DANAU.z + Math.sin(a) * r) < 9.7) r += 0.05; return r; }), jari = (a) => { const v = (((a / (Math.PI * 2)) % 1) + 1) * 256; return lerp(tepi[(v | 0) % 256], tepi[((v | 0) + 1) % 256], v % 1); }; // jarak tepi danau dari tengahnya, ke tiap arah
  let sudut = null, laju = 0, fase = 0, jalan = 0, arah = 1, kuat = 0, dilihat = 0, ajak = false, jeda = 0, geser = 0;
  return {
    get dilihat() { return dilihat; }, get kuat() { return kuat; }, get singgah() { return ajak && singgah; },
    perbarui(diri, dt, capai, boleh) {
      const ex = diri.x - DANAU.x, ez = diri.z - DANAU.z, jauh = Math.hypot(ex, ez), ada = boleh && capai > 0.485 && jauh < 27; kuat = klem(kuat + (ada ? dt / 2.5 : -dt / 1.5)); pos.w = ss(0, 1, kuat); if (!kuat) { sudut = null; ajak = false; return; }
      const seberang = Math.atan2(-ez, -ex), fx = Math.sin(diri.yaw), fz = -Math.cos(diri.yaw), b = ex * fx + ez * fz, c = jauh * jauh - 100, dalam = b * b - c; let tuju = seberang; if (dalam > 0 && b < 0) { const s = -b + Math.sqrt(dalam); tuju += klem(beda(Math.atan2(ez + fz * s, ex + fx * s), seberang) * 0.6, -0.7, 0.7); } // titik di seberang yang sedang ia pandang
      tuju += geser / jari(tuju); if (laju || !jalan) jeda = 0; else if ((jeda += dt) > 5) geser = geser > 0 ? -3 : 3; // berdiri sebentar, lalu berjalan lagi
      if (sudut === null) { sudut = tuju + 7 / jari(tuju); if (!dilihat) kirim({ j: 'sosok' }); } // datang dari samping, jadi pertama kali terlihat mereka sedang berjalan
      const r = jari(sudut), sisa = beda(tuju, sudut) * r, mau = Math.abs(sisa) < 0.5 ? 0 : Math.sign(sisa) * LAJU * klem(Math.abs(sisa) / 1.6, 0.35, 1); laju += (mau - laju) * (1 - Math.exp(-dt * 2.2)); if (Math.abs(laju) < 0.02) laju = 0; sudut += (laju * dt) / r; fase += (Math.abs(laju) * dt * Math.PI * 2) / LANGKAH; jalan += (klem(Math.abs(laju) / LAJU * 1.15) - jalan) * (1 - Math.exp(-dt * 5));
      pos.x = DANAU.x + Math.cos(sudut) * r; pos.z = DANAU.z + Math.sin(sudut) * r; pos.y = tinggi(pos.x, pos.z); const dx = pos.x - diri.x, dz = pos.z - diri.z, l = Math.hypot(dx, dz); kanan.set(-dz / l, dx / l);
      const ke = (-Math.sin(sudut) * kanan.x + Math.cos(sudut) * kanan.y) * laju; if (Math.abs(ke) > 0.1) arah += (Math.sign(ke) - arah) * (1 - Math.exp(-dt * 6)); rangka(fase, jalan, arah, T);
      if (kuat > 0.6 && dx / l * fx + dz / l * fz > 0.9) dilihat += dt; ajak = dilihat < 3.5 && capai < 0.66 && jauh < 24; if (ajak) { const s = Math.min(l * 0.42, 8); singgah.set(diri.x + (dx / l) * s, DANAU.air + 1.15, diri.z + (dz / l) * s); singgah.y = Math.max(singgah.y, tinggi(singgah.x, singgah.z) + 0.9); } // kupu-kupu biru menunjukkannya dari atas air
    },
  };
}