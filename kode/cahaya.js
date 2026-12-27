// Satu matahari (atau bulan) untuk semuanya: warna langit, kabut, bayangan, dan cahaya yang menembus kelopak.
import * as THREE from '../pustaka/three.module.js';
import { DUNIA, uDunia, klem, lerp, isiLarik } from './dunia.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), u = (value) => ({ value });

// Lima waktu; nilai di antaranya dicampur. az: 0 utara, 90 timur, 270 barat (derajat)
const WAKTU = [ // awanA: awan yang tersinari, awanB: sisi teduhnya, mendung: seberapa penuh langitnya
  { az: 98, el: 27, sinar: [2.9, 2.5, 2.05], atas: [0.66, 0.73, 0.84], tepi: [0.60, 0.62, 0.65], pantul: [0.17, 0.17, 0.12], langitA: [0.40, 0.54, 0.76], langitT: [0.64, 0.74, 0.87], ufuk: [0.94, 0.94, 0.93], halo: [0.60, 0.47, 0.32], awanA: [1.06, 1.03, 0.99], awanB: [0.66, 0.70, 0.76], mendung: 0.92, kabut: [0.80, 0.84, 0.89], kabutH: [0.98, 0.94, 0.86], rapat: 0.0052, terang: 1.0, malam: 0 },
  { az: 160, el: 50, sinar: [3.3, 3.1, 2.75], atas: [0.74, 0.81, 0.92], tepi: [0.68, 0.71, 0.74], pantul: [0.20, 0.21, 0.14], langitA: [0.30, 0.47, 0.76], langitT: [0.56, 0.70, 0.88], ufuk: [0.96, 0.97, 0.98], halo: [0.60, 0.55, 0.44], awanA: [1.12, 1.11, 1.09], awanB: [0.68, 0.73, 0.80], mendung: 0.80, kabut: [0.80, 0.86, 0.93], kabutH: [0.95, 0.94, 0.91], rapat: 0.0042, terang: 0.96, malam: 0 },
  { az: 250, el: 19, sinar: [4.7, 3.0, 1.55], atas: [0.44, 0.51, 0.66], tepi: [0.74, 0.61, 0.49], pantul: [0.22, 0.18, 0.10], langitA: [0.24, 0.38, 0.64], langitT: [0.54, 0.62, 0.74], ufuk: [1.16, 0.90, 0.64], halo: [1.6, 0.92, 0.44], awanA: [1.36, 1.04, 0.76], awanB: [0.50, 0.50, 0.58], mendung: 0.56, kabut: [0.72, 0.69, 0.68], kabutH: [1.26, 0.90, 0.58], rapat: 0.0058, terang: 1.02, malam: 0.08 },
  { az: 279, el: 4, sinar: [2.2, 0.92, 0.52], atas: [0.26, 0.28, 0.44], tepi: [0.62, 0.43, 0.42], pantul: [0.14, 0.11, 0.11], langitA: [0.10, 0.14, 0.32], langitT: [0.36, 0.30, 0.42], ufuk: [1.16, 0.58, 0.35], halo: [1.7, 0.64, 0.30], awanA: [1.10, 0.52, 0.37], awanB: [0.22, 0.21, 0.32], mendung: 0.46, kabut: [0.38, 0.33, 0.42], kabutH: [1.02, 0.52, 0.35], rapat: 0.0068, terang: 1.24, malam: 0.45 },
  { az: 205, el: 44, sinar: [0.52, 0.68, 1.02], atas: [0.088, 0.128, 0.265], tepi: [0.115, 0.135, 0.25], pantul: [0.036, 0.045, 0.075], langitA: [0.008, 0.016, 0.055], langitT: [0.024, 0.042, 0.108], ufuk: [0.066, 0.086, 0.170], halo: [0.16, 0.22, 0.36], awanA: [0.105, 0.135, 0.225], awanB: [0.022, 0.032, 0.066], mendung: 0.34, kabut: [0.055, 0.075, 0.155], kabutH: [0.095, 0.115, 0.205], rapat: 0.0060, terang: 1.6, malam: 1 },
];
export const uC = { uWaktu: u(0), uSurya: u(V(0, 1, 0)), uSinar: u(V()), uAtas: u(V()), uTepi: u(V()), uPantul: u(V()), uLangitA: u(V()), uLangitT: u(V()), uUfuk: u(V()), uHalo: u(V()), uAwanA: u(V()), uAwanB: u(V()), uMendung: u(1), uKabut: u(V()), uKabutH: u(V()), uRapat: u(0.01), uMalam: u(0), uTersingkap: u(1), uBayang: u(null), uMatBayang: u(new THREE.Matrix4()), uDerau: u(null), uAngin: u(new THREE.Vector2(0.8, 0.35)), uAnginKuat: u(1), uJejak: u(null), uDiri: u(V()), uGelombang: u(0), uCermin: u(0), uAsal: u(new THREE.Vector2(-4, 21)), uNama: u(0), uHati: u(0), uHenti: u(new THREE.Vector2()), uSapu: u(-99), uRiak: u(new THREE.Matrix4().multiplyScalar(0)), uZoom: u(1), uBeban: u(1) }; // uSapu: jari-jari gelombang warna saat pembukaan. uRiak: empat riak cahaya dari langkahnya; tiap kolom berisi x, z, jari-jari, atau terangnya. uHenti: waktu berhenti (seberapa pudar warnanya, sejauh mana pudarnya sudah menjalar). uHati: 0 sampai 1 cahayanya menelusuri jalan, 1 sampai 2 bagian penutup hatinya mekar, 2,1 sampai 3,1 semuanya memerah muda. uZoom: jarak pandang dikalikan ini saat memilih tingkat detail; uBeban > 1: perangkat keteteran
export let terang = 1;
export function aturWaktu(t) { // t: 0 pagi, 1 siang, 2 sore, 3 senja, 4 malam
  t = klem(t, 0, 4); const i = Math.min(3, Math.floor(t)), a = WAKTU[i], b = WAKTU[i + 1], f = t - i, f2 = f * f * (3 - 2 * f), c = (n) => lerp(a[n], b[n], f2);
  for (const [n, k] of [['uSinar', 'sinar'], ['uAtas', 'atas'], ['uTepi', 'tepi'], ['uPantul', 'pantul'], ['uLangitA', 'langitA'], ['uLangitT', 'langitT'], ['uUfuk', 'ufuk'], ['uHalo', 'halo'], ['uAwanA', 'awanA'], ['uAwanB', 'awanB'], ['uKabut', 'kabut'], ['uKabutH', 'kabutH']]) uC[n].value.set(lerp(a[k][0], b[k][0], f2), lerp(a[k][1], b[k][1], f2), lerp(a[k][2], b[k][2], f2));
  uC.uRapat.value = c('rapat'); uC.uMalam.value = c('malam'); uC.uMendung.value = c('mendung'); terang = c('terang');
  uC.uSinar.value.multiplyScalar(arahSurya(t, uC.uSurya.value));
}
// Letak matahari pada jam t; hasilnya seberapa terang ia. Sesudah senja matahari tenggelam dulu, baru bulan terbit di sisi lain
export function arahSurya(t, arah) {
  t = klem(t, 0, 4); const i = Math.min(3, Math.floor(t)), a = WAKTU[i], b = WAKTU[i + 1], f = t - i, g = f * 2 - 1, [az, el, terangnya] = i < 3 ? [lerp(a.az, b.az, f), lerp(a.el, b.el, f), 1] : g < 0 ? [lerp(279, 284, f * 2), lerp(4, 1.2, f * 2), -g] : [lerp(172, 205, g), lerp(14, 44, g), g], p = (az * Math.PI) / 180, q = (el * Math.PI) / 180;
  arah.set(Math.sin(p) * Math.cos(q), Math.sin(q), -Math.cos(p) * Math.cos(q)); return terangnya;
}

// Derau 128 x 128 yang bersambung di tepinya: dipakai angin, tanah, dan air
{
  const n = 128, d = new Uint8Array(n * n * 4), R = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  for (let c = 0; c < 4; c++) { const h = new Float32Array(n * n); let kuat = 1, jum = 0; for (const s of [[4, 8, 16, 32], [8, 16, 32, 64], [16, 32, 64, 128], [6, 12, 24, 48]][c]) { const k = isiLarik(s * s, R), q = (x, y) => k[(y % s) * s + (x % s)]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i / n) * s, y = (j / n) * s, a = x | 0, b = y | 0, f = (x - a) ** 2 * (3 - 2 * (x - a)), g = (y - b) ** 2 * (3 - 2 * (y - b)); h[j * n + i] += kuat * lerp(lerp(q(a, b), q(a + 1, b), f), lerp(q(a, b + 1), q(a + 1, b + 1), f), g); } jum += kuat; kuat *= 0.5; } let lo = 9, hi = -9; for (const x of h) { lo = Math.min(lo, x); hi = Math.max(hi, x); } for (let i = 0; i < n * n; i++) d[i * 4 + c] = (((h[i] - lo) / (hi - lo)) * 255) | 0; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; uC.uDerau.value = t;
}

const UMUM = Object.keys(uC).filter((k) => !['uBayang', 'uDerau', 'uJejak'].includes(k)).map((k) => { const v = uC[k].value; return 'uniform ' + (typeof v === 'number' ? 'float' : v.isVector2 ? 'vec2' : v.isMatrix4 ? 'mat4' : 'vec3') + ' ' + k + ';'; }).join(' ') + '\nuniform sampler2D uDerau, uJejak;\n';
const KABUT = /* glsl */ `
vec3 warnaKabut(vec3 d) { float s = dot(normalize(d.xz + 1e-5), normalize(uSurya.xz + 1e-5)) * .5 + .5; return mix(uKabut, uKabutH, pow(max(s, 0.), 4.)); }
vec3 pudar(vec3 c, float j) { return mix(c, dot(c, vec3(.24, .64, .12)) * vec3(1.22, 1.23, 1.32) + .03, uHenti.x * .74 * smoothstep(0., 14., uHenti.y - j)); }
#ifdef HIDUP
bool hidup = true; // tetap berwarna saat waktu berhenti
#endif
vec3 kabuti(vec3 c, vec3 w) { vec3 d = w - cameraPosition; float j = length(d), tk = .5 * (exp(-max(cameraPosition.y, 0.) * .10) + exp(-max(w.y, 0.) * .10));
  float k = 1. - exp(-pow(max(j - 3., 0.) * uRapat * tk, 1.25)); k = max(k, smoothstep(6., 26., j) * (1. - uTersingkap) * .97); c = mix(max(c, 0.), warnaKabut(d), k);
#ifdef HIDUP
  if (!hidup)
#endif
  c = pudar(c, j);
  return c; }
`;
const CAHAYA = /* glsl */ `
uniform highp sampler2DShadow uBayang;
#ifndef GESER
#define GESER 0.
#endif
#ifdef TITIK
#define DEPAN depan
#else
#define DEPAN gl_FrontFacing
vec3 condong(vec3 N, vec3 pos, vec2 st, vec2 m) { vec3 a = dFdx(pos), b = dFdy(pos); vec2 c = dFdx(st), d = dFdy(st); vec3 bt = cross(b, N), an = cross(N, a), T = bt * c.x + an * d.x, B = bt * c.y + an * d.y; float k = max(dot(T, T), dot(B, B)); return k == 0. ? N : normalize(N + (T * m.x + B * m.y) * inversesqrt(k)); }
#endif
// Di dekat pengunjung bayangannya dari peta bayangan. Antara 8 dan 16 m berganti pelan ke rata-ratanya, menurut jarak dari pengunjung, supaya tidak ada garis bayangan yang ikut berjalan
float bayang(vec3 w, vec3 N) {
  float luar = smoothstep(8., 16., distance(w.xz, uDiri.xz)), raya = 1.;
#if defined(TITIK) && !defined(PETA)
  luar = 1.;
#else
  vec3 c = (uMatBayang * vec4(w + uSurya * GESER + N * .012, 1.)).xyz; vec2 tp = abs(c.xy - .5); luar = max(luar, smoothstep(.46, .5, max(tp.x, tp.y)));
#endif
#ifdef TANPA_NAUNG
#define RAYA false
#else
#define RAYA luar > 0.
#endif
  if (RAYA) raya = 1. - .62 * textureLod(uPeta, keDunia(w.xz + uSurya.xz / max(uSurya.y, .25) * 3.6), 0.).a * smoothstep(.25, .65, textureLod(uDerau, w.xz * .09 + uWaktu * .004, 0.).b + .12);
#if defined(TITIK) && !defined(PETA)
  return raya;
#else
  if (luar >= 1.) return raya;
#ifdef TITIK
  float b = .5 * (texture(uBayang, c + vec3(.0006, .0006, 0.)) + texture(uBayang, c - vec3(.0006, .0006, 0.)));
#else
  float a = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005837)))) * 6.2832; vec2 r = vec2(cos(a), sin(a)) * .0013, s = vec2(-r.y, r.x) * .6;
  float b = .25 * (texture(uBayang, vec3(c.xy + r, c.z)) + texture(uBayang, vec3(c.xy - r, c.z)) + texture(uBayang, vec3(c.xy + s, c.z)) + texture(uBayang, vec3(c.xy - s, c.z)));
#endif
  return mix(b, raya, luar);
#endif
}
// Bayangan awan yang menyapu lembah, searah angin
float teduhAwan(vec2 p) { return 1. - .40 * (1. - uMalam) * smoothstep(.44, .70, textureLod(uDerau, p * .0075 - uAngin * uWaktu * .0155 + .31, 0.).r); }
// Kanopi pohon menutupi sebagian langit, jadi di bawahnya cahaya langit berkurang; makin tinggi letaknya makin sedikit yang tertutup
float naung(vec3 w) {
#ifdef TANPA_NAUNG
  return 1.;
#else
  float a = textureLod(uPeta, keDunia(w.xz), 0.).a; return a < .02 ? 1. : 1. - .52 * a * smoothstep(5., 2., w.y - tinggi(w.xz));
#endif
}
vec3 dariLangit(vec3 d) { return d.y > 0. ? mix(uTepi, uAtas, d.y) : mix(uTepi, uPantul, -d.y); }
// alb: warna, sela: cahaya langit yang sampai ke celah, tembus: warna cahaya dari balik kelopak, kilap: kuat pantulannya (1 = permukaan biasa), kasar: 0 licin seperti air, 1 kusam seperti tanah
vec3 sinari(vec3 alb, vec3 N, vec3 V, vec3 w, float sela, vec3 tembus, float kilap, float kasar) {
  float by = bayang(w, N) * teduhAwan(w.xz), nl = dot(N, uSurya), nv = clamp(dot(N, V), .04, 1.), cl = mix(.35, 1., smoothstep(0., .55, sela)), lt = sela * naung(w);
  vec3 lang = dariLangit(N), sr = uSinar * by * cl;
  vec3 c = alb * (sr * .3183 * max(nl, 0.) + lang * lt * mix(min(vec3(1.), alb * 1.35 + .12), vec3(1.), smoothstep(.1, .85, sela)));
  // Cahaya yang menembus kelopak dan daun: menyebar dari sisi belakangnya, dan paling terang saat dilihat menghadap matahari
  float blk = clamp(-nl * .8 + .2, 0., 1.), maju = pow(clamp(dot(-V, uSurya), 0., 1.), 4.); c += tembus * (sr * (blk * .30 + maju * .34) + dariLangit(-N) * lt * .22);
  // Pinggiran: permukaan yang dilihat hampir sejajar memantulkan langit di belakangnya
  float tp = pow(1. - nv, 5.); c += (alb * .5 + .035 * (1. - kasar * .7)) * uTepi * lt * pow(1. - nv, 3.) * .42;
  if (kilap > 0.) { vec3 H = normalize(uSurya + V); float a2 = kasar * kasar; a2 *= a2; float nh = max(dot(N, H), 0.), lh = max(dot(uSurya, H), .1), d = nh * nh * (a2 - 1.) + 1.;
    c += kilap * (sr * max(nl, 0.) * a2 / (12.566 * d * d * lh * lh * (kasar + .5)) * (.04 + .96 * pow(1. - lh, 5.)) + dariLangit(reflect(-V, N)) * lt * (.04 * (1. - kasar * .6) + max((1. - kasar) * (1. - kasar), .03) * .8 * tp)); }
  return c;
}
// Kartu bergambar daun atau bunga: tepinya tetap rapat dari jauh, dan dihaluskan lewat banyak titik per piksel
#ifdef TITIK
#define potong(a, b, c) (a)
#else
float potong(float a, vec2 uv, float px) { vec2 l = fwidth(uv) * px; a *= 1. + max(0., log2(max(l.x, l.y))) * .24; a = clamp((a - .42) / max(fwidth(a), .001) + .5, 0., 1.); if (a < (uCermin > .5 ? .5 : .03)) discard; return a; }
#endif
`;

// Angin dua lapis: hembusan besar yang menyapu seluruh padang + riak kecil. Rumus yang sama untuk semua tanaman.
const ANGIN = /* glsl */ `
float hembus(vec2 p) { return smoothstep(.36, .74, textureLod(uDerau, p * .020 - uAngin * uWaktu * .062, 0.).r); } // gelombang angin yang merambat di padang, hampir 3 m per detik
vec2 angin(vec2 p, float fase) {
  float s = hembus(p), k = textureLod(uDerau, p * .11 - uAngin * uWaktu * .15, 0.).g - .5, t = uWaktu;
  return uAnginKuat * (uAngin * (s * .36 + k * .16 - .04) + vec2(sin(t * 1.7 + fase * 6.3), cos(t * 1.4 + fase * 9.1)) * (.022 + .045 * s));
}
// Malam hari tiap langkahnya mengirim riak cahaya: terang di tepi depannya, lalu meredup pelan di belakangnya
float riakan(vec2 p) { if (uMalam < .3) return 0.; vec4 a = p.x - uRiak[0], b = p.y - uRiak[1], d = sqrt(a * a + b * b) - uRiak[2]; return uMalam * dot(uRiak[3], exp(min(d, 0.) * 1.5 - max(d, 0.) * max(d, 0.) * 7.)); }
vec2 tersibak(vec2 p) { vec2 d = abs(p - uDiri.xz); float m = 1. - smoothstep(6.4, 7.6, max(d.x, d.y)); return m > 0. ? textureLod(uJejak, p / 16., 0.).xy * m : vec2(0.); }
`;
// Pergantian tingkat detail yang tidak kelihatan. uPita: x..y tumbuh, z..w menyusut (jarak dikali uZoom). Tingkat berikutnya tumbuh penuh dulu di dalam tingkat sebelumnya, baru yang lama menyusut
const PITA = 'uniform vec4 uPita; float pita(float j) { return smoothstep(uPita.x, uPita.y, j) * (1. - smoothstep(uPita.z, uPita.w, j)); }\n';
export const naik = (b) => b - Math.max(0.3, b * 0.1), turun = (b) => b + Math.max(0.3, b * 0.1), pitaTingkat = (batas, l) => new THREE.Vector4(l ? naik(batas[l - 1]) : -2, l ? batas[l - 1] : -1, l < batas.length ? batas[l] : 1e8, l < batas.length ? turun(batas[l]) : 2e8);
const V_UMUM = UMUM + DUNIA + ANGIN + PITA + 'varying vec3 vW, vN;\n', F_UMUM = UMUM + DUNIA + ANGIN + 'varying vec3 vW, vN;\n' + KABUT + CAHAYA;

// v: menghitung P (posisi dunia) dan Nw (arah permukaan). f: mengisi alb, sela, tembus, kilap, tajam; boleh mengubah N dan c.
// titik: cahaya dihitung per titik, bukan per piksel. Untuk benda jauh yang di layar hanya beberapa piksel: jauh lebih ringan, hasilnya sama.
// ujung: mengubah gl_Position setelah dihitung. alfa: seberapa penuh pikselnya tertutup, untuk kartu bergambar. bayangF: potongan kartu itu di peta bayangan.
export function bahan({ v, f, akhir = '', kepalaV = '', kepalaF = '', uniforms = {}, sisi = THREE.DoubleSide, defines = {}, jatuh = true, titik = false, ujung = '', alfa = '1.', bayangF = '', ...lain }) {
  const U = { ...uC, ...uDunia, uPita: { value: new THREE.Vector4(-2, -1, 1e8, 2e8) }, ...uniforms }, isi = 'void main() { vec3 P = vec3(0.), Nw = vec3(0., 1., 0.); ' + v, warna = ' vec3 alb = vec3(.5), tembus = vec3(0.), c; float sela = 1., kilap = 0., tajam = 24., kasar = -1.; c = vec3(0.);\n' + f + '\n if (kasar < 0.) { kasar = pow(2. / (tajam + 2.), .25); kilap *= 6.; } \n#ifndef CETAK\n c = sinari(alb, N, V, vW, sela, tembus, kilap, kasar);\n#endif\n ' + akhir;
  const m = titik ? new THREE.ShaderMaterial({ uniforms: U, side: sisi, defines: { ...defines, TITIK: 1 }, vertexShader: V_UMUM + KABUT + CAHAYA + kepalaV + kepalaF.replace(/varying [^;]*;/g, '') + 'centroid varying vec4 vCh;\n' + isi + '\n vW = P; vN = Nw; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); vec3 V = normalize(cameraPosition - P), N = normalize(Nw); bool depan = dot(N, V) > 0.; if (!depan) N = -N;' + warna + ' vCh = vec4(kabuti(c, P), 1.); }', fragmentShader: 'centroid varying vec4 vCh; void main() { gl_FragColor = vCh; }', ...lain }) : new THREE.ShaderMaterial({ uniforms: U, side: sisi, defines, vertexShader: V_UMUM + kepalaV + isi + '\n vW = P; vN = Nw; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); ' + ujung + ' }',
    fragmentShader: F_UMUM + kepalaF + 'void main() { vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (!gl_FrontFacing) N = -N;' + warna + '\n#ifdef CETAK\n#if CETAK == 2\n gl_FragColor = vec4(N * .5 + .5, 1.);\n#else\n gl_FragColor = vec4(sqrt(alb * (.30 + .70 * sela)), 1.);\n#endif\n#else\n gl_FragColor = vec4(kabuti(c, vW), ' + alfa + ');\n#endif\n }', ...lain });
  if (jatuh) m.userData.bayang = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, defines: { ...defines, BAYANG: 1 }, vertexShader: V_UMUM + kepalaV + isi + '\n vW = P; vN = Nw; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }', fragmentShader: bayangF ? F_UMUM + kepalaF + 'void main() { ' + bayangF + ' gl_FragColor = vec4(1.); }' : 'void main() { gl_FragColor = vec4(1.); }' });
  return m;
}
export const KEPALA_LANGIT = UMUM + KABUT;

// ---------- Bayangan matahari di sekitar pengunjung ----------
export function buatBayangan(renderer, ukur) {
  const rt = new THREE.WebGLRenderTarget(ukur, ukur, { format: THREE.RedFormat, depthTexture: new THREE.DepthTexture(ukur, ukur, THREE.UnsignedIntType) }), d = rt.depthTexture; d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
  const kam = new THREE.OrthographicCamera(), BIAS = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.4992, 0, 0, 0, 1), penjatuh = [], sx = V(), sy = V(), c = V(); kam.layers.set(2); uC.uBayang.value = d;
  return {
    tambah: (m) => { m.layers.enable(2); penjatuh.push(m); },
    gambar(scene, pusat, lebar) {
      const L = uC.uSurya.value, t = lebar * Math.max(0.34, Math.min(1, L.y + 0.12)); Object.assign(kam, { left: -lebar, right: lebar, top: t, bottom: -t, near: 0.5, far: 60 }); kam.updateProjectionMatrix();
      sx.crossVectors(V(0, 1, 0), L).normalize(); sy.crossVectors(L, sx); const p = (2 * lebar) / ukur, q = (2 * t) / ukur; c.copy(pusat); c.addScaledVector(sx, Math.round(c.dot(sx) / p) * p - c.dot(sx)).addScaledVector(sy, Math.round(c.dot(sy) / q) * q - c.dot(sy));
      kam.position.copy(c).addScaledVector(L, 30); kam.up.copy(sy); kam.lookAt(c); kam.updateMatrixWorld(); uC.uMatBayang.value.multiplyMatrices(BIAS, kam.projectionMatrix).multiply(kam.matrixWorldInverse);
      const asli = penjatuh.map((m) => m.material); penjatuh.forEach((m) => { m.material = m.material.userData.bayang; }); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, kam); penjatuh.forEach((m, i) => { m.material = asli[i]; });
    },
  };
}
