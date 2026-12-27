// Pohon: sakura di terowongan dan di sekeliling lembah, satu pohon tua menjuntai dengan ukiran "Ella", semak yang dipangkas bulat, hutan di bukit, dan kelopak yang gugur.
// Batang dan letak rumpun bunganya dibuat di Blender (acuan/bengkel); tiap rumpun adalah kartu bergambar bunga asli yang berputar sebagian ke arah mata.
import * as THREE from '../pustaka/three.module.js';
import { acak, klem, lerp, ss, tinggi, tertutup, rapatPeta, derau2, isiLarik, JALAN, POHON, POHON2, PUNCAK, DANAU, jalur } from './dunia.js';
import { ELLA, HATI, kotak, petaTulisan } from './nama.js';
import { bahan, uC } from './cahaya.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ATAS = V(0, 1, 0), KANAN = V(1, 0, 0), TAU = Math.PI * 2;
const silangKe = (T, u, w) => { u.crossVectors(T, Math.abs(T.y) > 0.92 ? KANAN : ATAS).normalize(); w.crossVectors(T, u); }, silang = (T) => { const u = V(), w = V(); silangKe(T, u, w); return [u, w]; }; // dua arah tegak lurus terhadap T

// ---------- Kerangka: tiap tingkat cabang tumbuh dari cabang sebelumnya ----------
function tumbuhkan(biji, atur, batasi = () => true) {
  const R = acak(biji), cabang = [];
  (function tumbuh(p0, d0, k, L, r, lemas, lurus) {
    const a = atur[k], P = [p0.clone()], d = d0.clone().normalize(), n = a.ruas; for (let i = 1; i <= n; i++) { d.x += (R() - 0.5) * a.goyah; d.z += (R() - 0.5) * a.goyah; d.y += a.naik * (a.naik < -0.3 ? 1 : 1 - i / n * 0.4); d.normalize(); P.push(P[i - 1].clone().addScaledVector(d, L / n)); }
    const c = { lurus, k: new THREE.CatmullRomCurve3(P), r0: r, r1: r * a.runcing, tk: k, L, lemas0: lemas, lemas1: lemas + a.lemas * L }; cabang.push(c); const b = atur[k + 1]; if (!b) return;
    for (let i = 0; i < b.jumlah; i++) {
      const terus = !k && !i, s = terus ? 1 : lerp(b.dari, k ? 1 : 0.97, (i + 0.15 + R() * 0.7) / b.jumlah), p = c.k.getPoint(s), T = c.k.getTangent(s), [u, w] = silang(T), az = k ? i * 2.399 + R() * 0.9 : (i / b.jumlah) * TAU + R() * 0.5, sd = terus ? 0.24 : b.sudut * (0.78 + R() * 0.44), arah = T.clone().multiplyScalar(Math.cos(sd)).addScaledVector(u, Math.cos(az) * Math.sin(sd)).addScaledVector(w, Math.sin(az) * Math.sin(sd));
      const pj = b.L * (k ? 1.2 - 0.55 * s : 1) * (0.8 + R() * 0.4), sisa = batasi(p, arah, k + 1, pj); if (sisa) tumbuh(p, arah, k + 1, sisa === true ? pj : sisa, Math.max(0.004, lerp(c.r0, c.r1, s) * (terus ? 1 : b.tebal)), lerp(c.lemas0, c.lemas1, s), terus);
    }
  })(V(0, -0.15, 0), V((R() - 0.5) * 0.16, 1, (R() - 0.5) * 0.16), 0, atur[0].L, atur[0].r, 0);
  return cabang;
}
const JUNTAI = [{ L: 3.5, r: 0.98, ruas: 7, goyah: 0.09, naik: 0.05, runcing: 0.56, lemas: 0.001 }, { jumlah: 8, dari: 0.72, sudut: 0.92, L: 5.8, tebal: 0.44, ruas: 13, goyah: 0.42, naik: 0.035, runcing: 0.2, lemas: 0.006 }, { jumlah: 7, dari: 0.22, sudut: 0.84, L: 2.7, tebal: 0.40, ruas: 7, goyah: 0.42, naik: 0.0, runcing: 0.34, lemas: 0.03 }, { jumlah: 8, dari: 0.10, sudut: 1.15, L: 3.4, tebal: 0.30, ruas: 7, goyah: 0.10, naik: -0.62, runcing: 0.3, lemas: 0.085 }];


// Titik-titik batang dan dahan pohon tua, langsung dalam bentuk ringkas yang dibaca kartu grafis
const lepas = function () { this.array = null; }; // sesudah tersalin ke kartu grafis, salinan di memori tidak diperlukan lagi
class Tumpuk {
  jum = 0; ni = 0;
  constructor(titik, segitiga, bunga) { this.p = new Float32Array(titik * 3); this.n = new Int8Array(titik * 4); this.k = new Uint16Array(titik * 2); this.i = new Uint32Array(segitiga * 3); if (bunga) { this.b = new Uint8Array(titik * 4); this.o = new Int16Array(titik * 4); } else this.a = new Float32Array(titik * 4); }
  titik(p, n, a0, a1, a2, a3, lemas, teduh, o) {
    const q = this.jum++, t = q * 3, e = q * 4; this.p[t] = p.x; this.p[t + 1] = p.y; this.p[t + 2] = p.z; this.n[e] = (n.x * 127) | 0; this.n[e + 1] = (n.y * 127) | 0; this.n[e + 2] = (n.z * 127) | 0; this.k[q * 2] = (lemas * 65535) | 0; this.k[q * 2 + 1] = (teduh * 65535) | 0;
    if (o) { this.b[e] = (a0 * 255) | 0; this.b[e + 1] = (a1 * 255) | 0; this.b[e + 2] = (a2 * 255) | 0; this.b[e + 3] = (a3 * 255) | 0; this.o[e] = (o.x * 65534) | 0; this.o[e + 1] = (o.y * 65534) | 0; this.o[e + 2] = (o.z * 65534) | 0; } else { this.a[e] = a0; this.a[e + 1] = a1; this.a[e + 2] = a2; this.a[e + 3] = a3; }
    return q;
  }
  segi(a, b, c) { this.i[this.ni++] = a; this.i[this.ni++] = b; this.i[this.ni++] = c; }
  geo() { const g = new THREE.BufferGeometry(), A = (nama, d, l, rata) => d && g.setAttribute(nama, new THREE.BufferAttribute(d, l, rata).onUpload(lepas)); A('position', this.p, 3); A('normal', this.n, 4, true); A('aK', this.k, 2, true); A('aA', this.b || this.a, 4, !!this.b); A('aO', this.o, 4, true); g.setIndex(new THREE.BufferAttribute(this.i, 1).onUpload(lepas)); return g; }
}
// Batang dan dahan. rapat: 0 paling rinci; akar: pangkal pohon tua yang melebar
function kayu(cabang, rapat, akar) {
  let titik = 0, segi = 0; const pakai = cabang.filter((c) => !rapat || c.r0 >= [0, 0.012, 0.035][rapat]).map((c) => { const besar = c.r0 > 0.4, sisi = besar ? [40, 20, 10][rapat] : Math.max(3, Math.round((c.r0 > 0.09 ? 9 : c.r0 > 0.03 ? 6 : c.r0 > 0.01 ? 4 : 3) / (1 + rapat * 0.6))), ruas = besar ? [30, 14, 6][rapat] : Math.max(2, Math.round((c.L > 2 ? 10 : c.L > 1 ? 6 : 3) / (1 + rapat * 0.7))); titik += (sisi + 1) * (ruas + 1); segi += sisi * ruas * 2; return [c, besar, sisi, ruas]; });
  const t = new Tumpuk(titik, segi); for (const [c, besar, sisi, ruas] of pakai) {
    const ul = Math.max(1, Math.round((c.r0 * TAU) / 0.9)), w = sisi + 1;
    for (let j = 0; j <= ruas; j++) { const s = j / ruas, p = c.k.getPoint(s), T = c.k.getTangent(s), [u, v] = silang(T), r = lerp(c.r0, c.r1, Math.pow(s, 0.8)) * (c.tk ? Math.min(1, (1 - s) * 6 + 0.15) : 1) * (1 + (c.tk && !c.lurus ? 0.55 * Math.exp(-s * c.L / (c.r0 * 2.2)) : 0));
      for (let i = 0; i <= sisi; i++) { const f = ((i % sisi) / sisi) * TAU, n = V().addScaledVector(u, Math.cos(f)).addScaledVector(v, Math.sin(f)), rr = besar && akar ? r * (1 + 0.62 * Math.exp(-Math.max(0, p.y) * 1.9) * (1 + 0.55 * Math.sin(f * 5 + 1)) + 0.035 * Math.sin(f * 3 + p.y * 1.6) + 0.02 * Math.sin(f * 7 - p.y * 2.3)) : r * (1 + 0.07 * Math.sin(f * 2 + s * 9 + c.L * 7) + 0.05 * Math.sin(f * 3 - s * 14)), q = t.titik(p.clone().addScaledVector(n, rr), n, (i / sisi) * ul, (s * c.L) / 0.9 + c.r0 * 7, 0, rr, lerp(c.lemas0, c.lemas1, s), 0.55 + 0.45 * ss(0, 1.2, p.y)); if (j && i) { t.segi(q, q - 1, q - w); t.segi(q - w, q - 1, q - w - 1); } } }
  } return t.geo();
}

// Seberapa banyak langit yang terlihat dari tiap rumpun, dan ke arah mana terbukanya: dihitung dari rumpun lain di sekitarnya
function selaRumpun(p, s, n) {
  const h = new Float32Array(n * 4), langkah = Math.max(1, Math.floor(n / 1100));
  for (let i = 0; i < n; i++) { let w = 0, ax = 0, ay = 0, az = 0; for (let j = i % langkah; j < n; j += langkah) { const dx = p[j * 3] - p[i * 3], dy = p[j * 3 + 1] - p[i * 3 + 1], dz = p[j * 3 + 2] - p[i * 3 + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 > 9 || j === i) continue; const d = 1 / Math.sqrt(d2 + 0.01), a = (s[j] * s[j] * 0.030 * langkah) / (d2 + 0.06); w += a * (0.30 + 0.70 * Math.max(0, dy * d)); ax += dx * d * a; ay += dy * d * a; az += dz * d * a; }
    const l = Math.hypot(ax, ay, az) + 0.4; h[i * 4] = -ax / l; h[i * 4 + 1] = -ay / l + 0.35; h[i * 4 + 2] = -az / l; h[i * 4 + 3] = Math.exp(-w * 1.05); }
  return h;
}

const V_RUMPUN = 'attribute vec4 aA, aB, aL; attribute float aT; uniform float uBagian, uBesar, uJumlah, uMuat, uBaris, uLemas; varying vec2 vUv, vT; varying vec3 vS, vD, vK, vBuka;\n', U_RUMPUN = /* glsl */ `
vec3 akar = (modelMatrix * vec4(aA.xyz * uMuat, 1.)).xyz, d = normalize(mat3(modelMatrix) * aB.xyz), arah = normalize(cameraPosition - akar); float dd = dot(d, arah); d = normalize(d - arah * dd * .85 * smoothstep(.4, 1., abs(dd))); float sk = aB.w * 2. * uBesar * length(modelMatrix[0].xyz);
sk *= clamp((uBagian - float(gl_InstanceID) / uJumlah) * 14., 0., 1.); if (sk <= 0.) { gl_Position = vec4(0., 0., 2., 1.); return; } // yang di ujung daftar mengecil dulu sebelum hilang, jadi tidak ada yang muncul tiba-tiba
vec3 s = normalize(vec3(0., 1., 0.) - d * d.y + vec3(1e-3, 0., 0.)), b = cross(d, s); float g = aA.w * 1.068; s = s * cos(g) + b * sin(g);
vec3 mata = normalize(cameraPosition - akar - d * .28 * sk), ke = normalize(cross(mata, d) + 1e-4); float sj = dot(s, ke), dl = atan(dot(cross(s, ke), d) * sign(sj), abs(sj)), pt = dl * (1. - smoothstep(.72, 1., abs(dl) / 1.5708)), sisa = cos(dl - pt); sk *= smoothstep(.08, .32, sisa); s = s * cos(pt) + cross(d, s) * sin(pt);
vec2 tk = angin(akar.xz * .7 + akar.y * .3, aB.x); P = akar + d * (position.x * .56 - .01) * sk + s * (position.y - .5) * .28 * sk * smoothstep(.05, .5, sisa) - vec3(0., .03 * position.x * position.x * sk, 0.) + vec3(tk.x, -abs(tk.x) * .3, tk.y) * uLemas * (.4 + position.x);
vUv = vec2((position.x * .996 + .002 + mod(aT, 2.)) * .5, 1. - (floor(aT * .5) + 1. - position.y) / uBaris); vS = s; vD = d; vK = cross(d, s); Nw = vK; vBuka = mat3(modelMatrix) * aL.xyz; vT = vec2(aL.w, fract(aB.x * 91.7 + aB.y * 57.3));`;
const K_RUMPUN = 'uniform sampler2D tW, tN; uniform vec4 uRona; uniform float uKilap; varying vec2 vUv, vT; varying vec3 vS, vD, vK, vBuka;\n', F_RUMPUN = /* glsl */ `
vec4 tx = texture2D(tW, vUv); float al = potong(tx.a, vUv, 2048.); vec3 n = texture2D(tN, vUv).xyz * 2. - 1., m = normalize(vK); m *= sign(dot(m, V)); N = normalize(normalize(vD) * n.x + normalize(vS) * n.y + m * n.z); N = normalize(mix(N, normalize(vBuka), .24));
vec3 w = tx.rgb / max(tx.a, .05); alb = max(mix(vec3(dot(w, vec3(.3, .59, .11))), w, uRona.a), 0.) * uRona.rgb * (.88 + .24 * vT.y); sela = (.34 + .66 * vT.x * (1.7 - .7 * vT.x)) * mix(.78, 1.10, smoothstep(-.55, .75, N.y)); tembus = alb * uTembus; kilap = uKilap; kasar = .58;
#ifdef CETAK
N = normalize(mix(N, normalize(vBuka), .72)); sela = mix(.12, 1.25, vT.x) * mix(.6, 1.15, smoothstep(-.7, .8, N.y)); // dari jauh yang terbaca bentuk tajuknya
#endif
`;

// Batang: kulit sakura asli, digelapkan seperti kayu lembap, dengan lumut di pangkal dan lumut kerak. Licin kasarnya dari peta kekasaran kulitnya
const K_KULIT = 'uniform sampler2D tW, tN, tLumut, tKasar, tUkir; uniform float uHadap; varying vec3 vL, vNl; varying vec2 vUv, vT;\n', F_KULIT = /* glsl */ `
vec3 w; vec2 vv = vUv; float ks;
#ifdef TIGA_SISI
vec2 bb = pow(abs(normalize(vNl).xz), vec2(4.)); bb /= bb.x + bb.y; vec2 ua = vL.zy / .44 + .31, ub = vL.xy / .44; vec3 qa = texture2D(tN, ua).xyz * 2. - 1., qb = texture2D(tN, ub).xyz * 2. - 1.; w = texture2D(tW, ua).rgb * bb.x + texture2D(tW, ub).rgb * bb.y; ks = texture2D(tKasar, ua).r * bb.x + texture2D(tKasar, ub).r * bb.y;
N = normalize(N + normalize(uPutar * (vec3(0., qa.y, qa.x) * bb.x + vec3(qb.x, qb.y, 0.) * bb.y) + 1e-5) * length(qa.xy * bb.x + qb.xy * bb.y) * 2.6); vv = ub;
#else
w = texture2D(tW, vUv).rgb; ks = texture2D(tKasar, vUv).r; vec3 q = texture2D(tN, vUv).xyz * 2. - 1.; N = condong(N, vW, vUv, q.xy * -1.5);
#endif
float g = dot(w, vec3(.3, .59, .11)), h = vW.y - tinggi(vW.xz); w = mix(vec3(g), w, .72) * vec3(.255, .236, .218) * (.45 + 1.1 * derau(vW.xz * 5. + vW.y * 2.3)) * clamp(pow(g / .155, 1.7), .18, 1.9) * (.78 + .36 * derau(vec2(atan(vNl.x, vNl.z) * 5., vW.y * 17.)));
w = mix(w, vec3(.15, .155, .13) * (.5 + g), smoothstep(.70, .90, derau(vec2(vW.x + vW.z, vW.y) * 11.) * .65 + derau(vec2(vW.x - vW.z, vW.y) * 31.) * .35) * .75);
float lm = smoothstep(.45, .75, derau(vW.xz * 7. + vW.y * 3.) * .5 + max(0., N.y) * .35 + .55 * exp(-h * 1.6) - .12); alb = mix(w, texture2D(tLumut, vv * 1.7).rgb * vec3(.42, .50, .26), lm * .7);
sela = mix(.42, 1., smoothstep(-.05, .5, h)) * vT.x; kasar = clamp(ks * .85 + lm * .2, .3, 1.); kilap = 1. - lm * .7;
#ifdef UKIR
vec2 mk = vec2(0.); float dlm = 0.; { float at = mod(atan(vL.z, vL.x) - uHadap + 3.14159, 6.28318) - 3.14159; vec2 uk = vec2(-at * 1.0, vL.y - 1.42) / 1.8 + .5; if (all(greaterThan(uk, vec2(.01))) && all(lessThan(uk, vec2(.99)))) {
  float e = 1. / 200., d = (textureLod(tUkir, uk, 0.).r - .5) * .2; vec2 gr = vec2(textureLod(tUkir, uk + vec2(e, 0.), 0.).r - textureLod(tUkir, uk - vec2(e, 0.), 0.).r, textureLod(tUkir, uk + vec2(0., e), 0.).r - textureLod(tUkir, uk - vec2(0., e), 0.).r) * 10.;
  dlm = smoothstep(.003, -.009, d); float tebing = exp(-pow((d + .002) / .009, 2.)), br = (d - .014) / .010, bibir = exp(-br * br); vec3 kn = normalize(cross(vec3(0., 1., 0.), N)); N = normalize(mix(N, normalize(vN), dlm * .75) + (kn * gr.x + vec3(0., 1., 0.) * gr.y) * (br * bibir * 1.1 - tebing * 1.9));
  vec3 kyu = mix(vec3(.34, .235, .135), vec3(.50, .37, .225), g * 2.2); alb = mix(alb, kyu, dlm); alb = mix(alb, alb * .34, tebing * .8); alb *= 1. + bibir * .25; sela *= 1. - dlm * .18; kasar = mix(kasar, .55, dlm); } }
#endif
`;
function ukiran() { // hati dengan nama di dalamnya, disimpan sebagai jarak ke goresan (meter)
  const n = 200, s = 1.8, d = new Uint8Array(n * n), buat = (g, sk, x, y, tebal, kal) => { const k = kotak(g), cx = (k.x0 + k.x1) / 2 - x / sk, cy = (k.y0 + k.y1) / 2 - y / sk, h = s / 2 / sk; return [petaTulisan(g, n, n, { x0: cx - h, x1: cx + h, y0: cy - h, y1: cy + h }, tebal / sk, kal, 0.11 / sk).jarak, sk]; }, a = buat(HATI, 0.70, 0, 0, 0.026, 0), b = buat(ELLA, 0.198, 0, 0.09, 0.026, 0.5);
  for (let i = 0; i < n * n; i++) d[i] = (klem(Math.min(a[0][i] * a[1], b[0][i] * b[1]) / 0.2 + 0.5) * 255) | 0; const t = new THREE.DataTexture(d, n, n, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}


// Rumpun di pohon tua: berjajar di sepanjang ranting yang menjuntai, menghadap ke bawah mengikuti rantingnya
function rumpunJuntai(cabang, biji) {
  const R = acak(biji), hasil = []; for (const c of cabang) { if (c.tk < 2) continue; const j = c.tk === 3 ? 0.17 : 0.34; for (let l = c.L * (c.tk === 3 ? 0.04 : 0.45); l < c.L; l += j * (0.6 + R() * 0.8)) { if (R() < 0.10) continue; const s = l / c.L, T = c.k.getTangent(s), p = c.k.getPoint(s), d = T.clone().add(V(R() - 0.5, (R() - 0.5) * 0.6, R() - 0.5).multiplyScalar(c.tk === 3 ? 0.9 : 1.5)).normalize(); hasil.push([p, d, 0.50 + 0.34 * R() * (1.15 - 0.5 * s), R() * 8 | 0, R()]); } }
  hasil.sort((a, b) => a[4] - b[4]); const n = hasil.length, a = new Float32Array(n * 4), b = new Float32Array(n * 4), t = new Float32Array(n); hasil.forEach(([p, d, sk, m], i) => { a.set([p.x, p.y, p.z, R() * 2 - 1], i * 4); b.set([d.x, d.y, d.z, sk / 2], i * 4); t[i] = m; }); return { n, a, b, t };
}

// M, B: letak dan isi model dari Blender (aset/taman.json, aset/taman.bin; dirakit acuan/bengkel/kumpul.py). tek: tekstur menurut namanya
export function buatPohon(scene, renderer, { M, B, tek, bayangan, hemat }) {
  const JENIS = { float32: Float32Array, int16: Int16Array, uint16: Uint16Array, int8: Int8Array, uint8: Uint8Array }, ambil = (k) => { const [awal, n, j] = M[k]; return new JENIS[j](B, awal, n); };
  const hadapTitik = JALAN.reduce((a, p) => (Math.hypot(p.x - POHON.x, p.z - POHON.z) < Math.hypot(a.x - POHON.x, a.z - POHON.z) ? p : a), JALAN[0]), uHadap = { value: Math.atan2(hadapTitik.z - POHON.z, hadapTitik.x - POHON.x) };
  const sudut = new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3), segi = new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1), R = acak(5), semua = [], T = (n) => ({ value: tek[n] });
  const kartu = (a, b, t, n, muat, bola) => { // atribut rumpun; langit yang terlihat dihitung sekali di sini
    const p = new Float32Array(n * 3), s = new Float32Array(n), ka = a instanceof Int16Array ? muat / 32767 : 1, kb = b instanceof Int16Array ? 2 / 32767 : 2; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) p[i * 3 + k] = a[i * 4 + k] * ka; s[i] = b[i * 4 + 3] * kb; } const l = selaRumpun(p, s, n), rata = a instanceof Int16Array, A = new THREE.InstancedBufferAttribute(a, 4, rata), Bb = new THREE.InstancedBufferAttribute(b, 4, rata), L = new THREE.InstancedBufferAttribute(l, 4), Tt = new THREE.InstancedBufferAttribute(t, 1);
    return () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', sudut); g.setIndex(segi); g.setAttribute('aA', A); g.setAttribute('aB', Bb); g.setAttribute('aL', L); g.setAttribute('aT', Tt); g.boundingSphere = bola; g.instanceCount = n; return g; };
  };
  const RONA = { sakura: new THREE.Vector4(1.42, 1.33, 1.46, 0.96), pohon: new THREE.Vector4(1.75, 1.95, 1.15, 0.8), semak: new THREE.Vector4(1.5, 1.72, 0.95, 1.05) };
  const bRumpun = (hijau, rona, n, muat, lain = {}) => bahan({ kepalaV: V_RUMPUN, v: U_RUMPUN, kepalaF: K_RUMPUN + '#define uTembus ' + (hijau ? '.75' : '.62') + '\n', f: F_RUMPUN, akhir: 'c += alb * riakan(vW.xz) * 1.2;', alfa: 'al', bayangF: 'if (texture2D(tW, vUv).a < .42) discard;', alphaToCoverage: true, uniforms: { tW: T(hijau ? 'hijauan' : 'sakura'), tN: T(hijau ? 'hijauan_n' : 'sakura_n'), uRona: { value: rona }, uKilap: { value: hijau ? 1.1 : 0.5 }, uBagian: { value: 1.08 }, uBesar: { value: 1 }, uJumlah: { value: n }, uMuat: { value: muat }, uBaris: { value: hijau ? 2 : 4 }, uLemas: { value: hijau ? 0.03 : 0.10 } }, ...lain, defines: { GESER: '.45', TANPA_NAUNG: 1, ...lain.defines } });
  const bKulit = (defines, muat, lain = {}) => bahan({ kepalaV: K_KULIT.replace('uniform sampler2D tW, tN, tLumut, tKasar, tUkir; uniform float uHadap;', '') + (defines.TUA ? 'attribute vec2 aK; attribute vec4 aA;\n' : ''), v: defines.TUA ? 'vL = position; vNl = normal; vec4 pw = modelMatrix * vec4(position, 1.); P = pw.xyz; Nw = mat3(modelMatrix) * normal; vUv = aA.xy * 1.45; vT = vec2(aK.y, 0.); vec2 tk = angin(P.xz * .7 + P.y * .3, .3) * aK.x * 1.6; P += vec3(tk.x, -abs(tk.x) * .3, tk.y);' : 'vL = position * ' + muat.toFixed(1) + '; vNl = normal; P = (modelMatrix * vec4(vL, 1.)).xyz; Nw = mat3(modelMatrix) * normal; vUv = ' + (defines.TIGA_SISI ? 'vec2(0.)' : 'uv * 16.') + '; vT = vec2(1., 0.);', kepalaF: 'uniform mat3 uPutar;\n' + K_KULIT, f: F_KULIT, sisi: THREE.FrontSide, uniforms: { tW: T('kulit'), tN: T('kulit_n'), tLumut: T('lumut'), tKasar: T('kasar-benda'), uHadap, uPutar: { value: new THREE.Matrix3() } }, defines: { TANPA_NAUNG: 1, ...defines }, ...lain });
  const bolaP = new THREE.Sphere(V(0, 3.0, 0), 5.7), model = [0, 1, 2, 3].map((i) => { const k = 'k' + i, b = 'b' + i, g = new THREE.BufferGeometry(), d = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(ambil(k + 'p'), 4, true)); g.setAttribute('normal', new THREE.BufferAttribute(ambil(k + 'n'), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(ambil(k + 'u'), 2, true)); g.setIndex(new THREE.BufferAttribute(ambil(k + 'i'), 1)); g.boundingSphere = bolaP; d.setAttribute('position', new THREE.BufferAttribute(ambil(b + 'p'), 4, true)); d.setAttribute('normal', new THREE.BufferAttribute(ambil(b + 'n'), 4, true)); d.setIndex(new THREE.BufferAttribute(ambil(b + 'i'), 1)); d.boundingSphere = bolaP;
    const t = ambil('r' + i + 't'), n = t.length; return { g, d, n, besar: M[k + 'b'], penuh: g.index.count, kartu: kartu(ambil('r' + i + 'a'), ambil('r' + i + 'b'), t, n, 8, bolaP), daun: Float32Array.from({ length: n }, (_, q) => q & 1) }; });
  const semakG = kartu(ambil('r4a'), ambil('r4b'), ambil('r4t'), ambil('r4t').length, 8, new THREE.Sphere(V(0, 0.4, 0), 0.9)), nSemak = ambil('r4t').length;

  const daftarkan = (o, lapis) => { for (const m of o.semua) { m.layers.enable(1); if (lapis !== false) bayangan.tambah(m); scene.add(m); } semua.push(o); return o; };
  // ---------- Sakura: di terowongan condongnya ke arah jalan ----------
  POHON2.forEach((p, i) => {
    const o = model[(i * 7 + (p.jauh ? 1 : 0)) % 4], y = tinggi(p.x, p.z); let a = R() * TAU; if (!p.jauh) { let q = null, m = 1e9; for (const t of JALAN) { const d = Math.hypot(t.x - p.x, t.z - p.z); if (d < m) { m = d; q = t; } } a = Math.atan2(-(q.z - p.z), q.x - p.x); } // sumbu x modelnya menghadap jalan
    const taruh = (g, b) => { const m = new THREE.Mesh(g, b); m.position.set(p.x, y - 0.03, p.z); m.rotation.y = a; m.scale.setScalar(p.sk); m.updateMatrixWorld(); b.uniforms.uPutar?.value.setFromMatrix4(m.matrixWorld); return m; };
    const gb = new THREE.BufferGeometry(); gb.index = o.g.index; Object.assign(gb.attributes, o.g.attributes); gb.boundingSphere = bolaP; const batang = taruh(gb, bKulit({}, 8)), dekat = taruh(o.d, bKulit({ TIGA_SISI: 1 }, 8)), mekar = taruh(o.kartu(), bRumpun(false, RONA.sakura, o.n, 8)); mekar.renderOrder = 1;
    daftarkan({ x: p.x, z: p.z, y: y + 6.9 * p.sk, r: 5.2 * p.sk, dasar: y, semua: [batang, dekat, mekar], atur(d) { const f = Math.min(1, Math.max(0.16, 1.18 - d * 0.045)) * (hemat ? 0.7 : 1), dk = d < 13; mekar.material.uniforms.uBagian.value = f + 0.0715; mekar.geometry.instanceCount = Math.min(o.n, Math.ceil(o.n * (f + 0.0715))); mekar.material.uniforms.uBesar.value = f ** -0.44; dekat.visible = dk; const n = dk ? o.besar + (o.penuh - o.besar) * Math.min(1, (13 - d) / 7) : o.besar * Math.min(1, Math.max(0.42, 1.416 - d * 0.032)), mula = dk ? 3900 : 0; gb.setDrawRange(mula, Math.floor(n / 3) * 3 - mula); } });
  });
  // ---------- Pohon tua yang menjuntai ----------
  {
    const terbuka = (p, arah) => { const a = Math.atan2(p.z + arah.z, p.x + arah.x) - uHadap.value; return Math.abs(((a + Math.PI * 3) % TAU) - Math.PI); }, cabang = tumbuhkan(77, JUNTAI, (p, arah, tk, pj) => { if (tk < 3) return true; const sisa = p.y - (terbuka(p, arah) < 0.75 ? 3.3 : 2.1) - 0.4; return sisa > 0.6 && Math.min(pj, sisa); }), y = tinggi(POHON.x, POHON.z), bola = new THREE.Sphere(V(0, 5, 0), 11), rp = rumpunJuntai(cabang, 78), tUkir = { value: ukiran() }, taruh = (g, b) => { const m = new THREE.Mesh(g, b); m.position.set(POHON.x, y, POHON.z); m.updateMatrixWorld(); g.boundingSphere = bola; return m; };
    const bK = bKulit({ TUA: 1, UKIR: 1 }, 1, { akhir: 'c += vec3(1., .34, .55) * dlm * (.03 + 1.15 * uMalam * (.8 + .2 * sin(uWaktu * 1.3)));' }); bK.uniforms.tUkir = tUkir; bK.userData.bayang.uniforms = bK.uniforms; const batang = [0, 1, 2].map((r) => taruh(kayu(cabang, r, true), bK)), mekar = taruh(kartu(rp.a, rp.b, rp.t, rp.n, 1, bola)(), bRumpun(false, RONA.sakura, rp.n, 1)); mekar.material.uniforms.uLemas.value = 0.42; mekar.renderOrder = 1;
    daftarkan({ x: POHON.x, z: POHON.z, y: y + 9, r: 9, dasar: y, semua: [...batang, mekar], atur(d) { const f = Math.min(1, Math.max(0.15, 1.30 - d * 0.034)) * (hemat ? 0.7 : 1); mekar.material.uniforms.uBagian.value = f + 0.0715; mekar.geometry.instanceCount = Math.min(rp.n, Math.ceil(rp.n * (f + 0.0715))); mekar.material.uniforms.uBesar.value = f ** -0.44; batang.forEach((m, i) => { m.visible = i === (d < 14 ? 0 : d < 32 ? 1 : 2); }); } });
  }
  // ---------- Semak yang dipangkas bulat, khas taman Jepang: di tepi kolam dan di tikungan jalan ----------
  for (let i = 0, n = 0; i < 900 && n < 26; i++) { const kolam = i % 3 < 2, a = R() * TAU, r = 10.4 + R() * 2.2, k = 40 + ((R() * 490) | 0), s = R() < 0.5 ? -1 : 1, q = JALAN[k], t = JALAN[k + 1], l = Math.hypot(t.x - q.x, t.z - q.z), jr = 1.5 + R() * 0.8, x = kolam ? DANAU.x + Math.sin(a) * r * 1.25 : q.x - ((t.z - q.z) / l) * jr * s, z = kolam ? DANAU.z + Math.cos(a) * r : q.z + ((t.x - q.x) / l) * jr * s; if (jalur(x, z) < 1.25 || POHON2.some((p) => Math.hypot(p.x - x, p.z - z) < 1.3) || Math.hypot(x - POHON.x, z - POHON.z) < 3 || semua.some((o) => o.semak && Math.hypot(o.x - x, o.z - z) < (kolam ? 1.1 : 6))) continue; n++;
    const sk = 0.75 + R() * 0.75, y = tinggi(x, z), g = semakG(), m = new THREE.Mesh(g, bRumpun(true, RONA.semak, nSemak, 8)); m.position.set(x, y - 0.04, z); m.rotation.y = R() * TAU; m.scale.setScalar(sk); m.material.uniforms.uLemas.value = 0.01; m.renderOrder = 2; m.updateMatrixWorld(); daftarkan({ semak: true, x, z, y: y + 0.9 * sk, r: 0.8 * sk, dasar: y, semua: [m], atur(d) { const f = Math.min(1, Math.max(0.2, 1.25 - d * 0.075)); m.material.uniforms.uBagian.value = f + 0.0715; g.instanceCount = Math.min(nSemak, Math.ceil(nSemak * (f + 0.0715))); m.material.uniforms.uBesar.value = f ** -0.44; } }); }

  // ---------- Hutan di bukit: delapan pohon dipotret sekali saat dibuka, lalu dipakai sebagai kartu yang tetap kena cahaya dan kabut ----------
  const UK = 512, LB = 12.4, rtJ = [0, 1].map(() => new THREE.WebGLRenderTarget(UK * 4, UK * 2, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 2 }));
  { const s = new THREE.Scene(), kam = new THREE.OrthographicCamera(-LB / 2, LB / 2, LB - 0.35, -0.35, 0.1, 40), warnaLama = renderer.getClearColor(new THREE.Color()), aL = renderer.getClearAlpha(), oto = renderer.autoClear; kam.position.set(0, 0, 20); kam.updateMatrixWorld(); uC.uCermin.value = 1; renderer.autoClear = false;
    for (const c of [1, 2]) for (let i = 0; i < 8; i++) { const o = model[i % 4], hijau = i > 3, g = o.kartu(); if (hijau) g.setAttribute('aT', new THREE.InstancedBufferAttribute(o.daun, 1)); const bk = bKulit({ CETAK: c }, 8), br = bRumpun(hijau, hijau ? RONA.pohon : RONA.sakura, o.n, 8, { defines: { CETAK: c } }); br.uniforms.uBesar.value = hijau ? 1.7 : 1.05; const a = new THREE.Mesh(o.g, bk), m = new THREE.Mesh(g, br); for (const q of [a, m]) { q.rotation.y = i * 1.9; q.scale.setScalar(1.12); q.frustumCulled = false; s.add(q); }
      const rt = rtJ[c - 1]; rt.viewport.set((i % 4) * UK, (i >> 2) * UK, UK, UK); rt.scissor.copy(rt.viewport); rt.scissorTest = true; renderer.setRenderTarget(rt); renderer.setClearColor(c === 2 ? new THREE.Color(0.5, 0.65, 0.9) : hijau ? new THREE.Color(0.28, 0.34, 0.16) : new THREE.Color(0.8, 0.7, 0.75), 0); renderer.clear(); renderer.render(s, kam); s.remove(a, m); bk.dispose(); br.dispose(); }
    uC.uCermin.value = 0; renderer.autoClear = oto; renderer.setClearColor(warnaLama, aL); renderer.setRenderTarget(null); }
  const hutan = []; for (let i = 0; i < 9000 && hutan.length < 620; i++) { const x = -97 + R() * 194, z = -111 + R() * 194, d = Math.hypot(x - 2, z + 8); if (d < 50 || d > 108 || Math.hypot(x - PUNCAK.x, z - PUNCAK.z) < 35 || z < -24 && z > -62 && Math.abs(x - 1.5) < 29 || rapatPeta('karpet', x, z) > 0.5 || derau2(x * 0.05 + 5, z * 0.05 + 2) < 0.36 + R() * 0.16 || hutan.some((q) => Math.hypot(q[0] - x, q[2] - z) < 2.3)) continue; const merah = derau2(x * 0.045 + 31, z * 0.045 + 8) > 0.60 ? R() < 0.7 : R() < 0.07; hutan.push([x, tinggi(x, z) - 0.15, z, 0.8 + R() * 0.75, (merah ? 0 : 4) + ((R() * 4) | 0), R() < 0.5 ? -1 : 1, R()]); }
  const nH = hutan.length, gH = new THREE.InstancedBufferGeometry(), iP = new THREE.InstancedBufferAttribute(new Float32Array(nH * 4), 4).setUsage(THREE.DynamicDrawUsage), iC = new THREE.InstancedBufferAttribute(new Float32Array(nH * 4), 4).setUsage(THREE.DynamicDrawUsage), tampak = new Uint8Array(nH).fill(1), KK = 16, titik = [], muka = []; for (let j = 0; j <= KK; j++) for (let i = 0; i <= KK; i++) { titik.push(i / KK, j / KK, 0); const a = j * (KK + 1) + i; if (i < KK && j < KK) muka.push(a, a + 1, a + KK + 2, a, a + KK + 2, a + KK + 1); } gH.setAttribute('position', new THREE.Float32BufferAttribute(titik, 3)); gH.setIndex(muka); gH.setAttribute('iP', iP); gH.setAttribute('iC', iC);
  // ujung: tiap gumpal tajuk maju atau mundur sampai 1 m di kedalaman saja. Tanpa itu, dua kartu yang hampir sama jauhnya saling memotong di satu garis lurus
  const mH = new THREE.Mesh(gH, bahan({ jatuh: false, ujung: `float maju = (acak21(position.xy * ${KK}. + floor(iC.z * 91.) * 19.) - .5) * 2. * smoothstep(.12, .3, position.y); vec4 q = projectionMatrix * viewMatrix * vec4(P + k * maju, 1.); gl_Position.z = q.z / q.w * gl_Position.w;`, kepalaV: 'attribute vec4 iP, iC; varying vec2 vUv; varying vec3 vS, vK; varying float vR;\n', v: `vec3 k = cameraPosition - iP.xyz; k = normalize(vec3(k.x, 0., k.z)); vS = vec3(k.z, 0., -k.x) * iC.y; vK = k; vec2 tk = angin(iP.xz, iC.z); P = iP.xyz + vS * (position.x - .5) * ${LB.toFixed(2)} * iP.w + vec3(tk.x, 0., tk.y) * position.y * position.y * .25; P.y += (position.y * ${LB.toFixed(2)} - .35) * iP.w; Nw = k; vR = iC.z; vUv = (vec2(mod(iC.x, 4.), floor(iC.x * .25)) + .004 + position.xy * .992) * vec2(.25, .5);`,
    kepalaF: 'uniform sampler2D tW, tN; varying vec2 vUv; varying vec3 vS, vK; varying float vR;\n', f: `vec4 tx = texture2D(tW, vUv); float al = potong(tx.a, vUv, 2048.); vec3 n = texture2D(tN, vUv).xyz * 2. - 1.; N = normalize(normalize(vS) * n.x + vec3(0., 1., 0.) * n.y + normalize(vK) * n.z); float ty = fract(vUv.y * 2.) * ${(LB / 8.4).toFixed(3)}; alb = tx.rgb * tx.rgb * mix(vec3(.72, .86, .80), vec3(1.30, 1.12, .82), vR) * mix(.62, 1.18, smoothstep(.15, .85, ty)); tembus = alb * .5; sela = mix(.55, 1., smoothstep(.1, .6, ty));`, alfa: 'al', alphaToCoverage: true, defines: { TANPA_NAUNG: 1 }, uniforms: { tW: { value: rtJ[0].texture }, tN: { value: rtJ[1].texture } } })); mH.frustumCulled = false; mH.layers.enable(1); mH.renderOrder = 3; scene.add(mH);

  // ---------- Kelopak gugur di bawah tajuk pohon; sebagian terbawa angin jauh ke padang ----------
  const nG = hemat ? 520 : 1150, gG = new THREE.InstancedBufferGeometry(); gG.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -1, -0.62, 0.16, 0, 0.62, 0.16, 0, 0, 0.05, 1], 3)); gG.setIndex([0, 1, 2, 2, 1, 3]); gG.setAttribute('iG', new THREE.InstancedBufferAttribute(isiLarik(nG * 4, R), 4)); gG.instanceCount = nG;
  const gugur = new THREE.Mesh(gG, bahan({ jatuh: false, kepalaV: 'attribute vec4 iG; varying float vG;\nmat3 guling(vec3 a, float s) { float c = cos(s), q = sin(s); vec3 k = a * (1. - c); return mat3(k.x * a.x + c, k.x * a.y + a.z * q, k.x * a.z - a.y * q, k.y * a.x - a.z * q, k.y * a.y + c, k.y * a.z + a.x * q, k.z * a.x + a.y * q, k.z * a.y - a.x * q, k.z * a.z + c); }\n', v: `
    float lama = mix(9., 15., iG.w), t = uWaktu / lama + iG.y, f = fract(t), ke = floor(t); vec2 s = fract(iG.xz + ke * vec2(.37, .61)), w = (s - .5) * 24. + uAngin * (f * lama * .20) + vec2(sin(uWaktu * 1.1 + iG.w * 40.), cos(uWaktu * .9 + iG.x * 40.)) * .22;
    bool lepas = iG.w < .25; if (lepas) w = iG.xz * 24. + uAngin * uWaktu * mix(1., 1.7, iG.y) + vec2(sin(uWaktu * .7 + iG.y * 40.), cos(uWaktu * .6 + iG.x * 40.)) * .6;
    vec2 p = uDiri.xz + mod(w - uDiri.xz + 12., 24.) - 12.; float tj = textureLod(uPeta, keDunia(p), 0.).a, y0 = tinggi(p); P = vec3(p.x, y0 + (lepas ? .3 + (.3 + iG.z * 1.6) * (.45 + .55 * hembus(p)) + .22 * sin(uWaktu * 1.1 + iG.x * 50.) : .015 + (1. - f) * 4.6), p.y); float jd = distance(P, uDiri); vec3 ax = normalize(vec3(iG.x - .5, iG.z - .3, iG.w - .5)); mat3 m = guling(ax, uWaktu * mix(1.2, 2.8, iG.z) + iG.x * 30.);
    float uk = .0135 * mix(.8, 1.25, iG.z) * (lepas ? smoothstep(12., 9.5, jd) : smoothstep(.12, .4, tj) * smoothstep(0., .06, f) * smoothstep(0., .02, 1. - f)) * smoothstep(.6, 1.1, jd) * smoothstep(2., 8., uGelombang - distance(p, uAsal)); P += m * position * uk; Nw = m * vec3(0., 1., 0.); vG = iG.z;`, kepalaF: 'varying float vG;\n', f: 'alb = mix(vec3(.90, .42, .58), vec3(.95, .68, .78), vG); tembus = alb * .9; kilap = .1;' })); gugur.frustumCulled = false; scene.add(gugur);


  let giliran = 0; const mata = { x: 0, y: 0, z: 0 };
  return { semua, uHadap, hadapTitik, hutan, perbarui(diri, k) { // k: kerucut pandang { fx, fz, th }. Yang tertutup bukit tidak digambar (diperiksa bergiliran), yang di luar pandangan disaring three.js lewat bola pembungkusnya
    mata.x = diri.x; mata.y = diri.y; mata.z = diri.z; giliran++;
    for (let i = 0; i < semua.length; i++) { const o = semua[i]; if (o.tutup === undefined || (i + giliran) % 8 === 0) o.tutup = tertutup(mata, o.x, o.y, o.z, o.r); const d = Math.hypot(o.x - diri.x, o.dasar + 1.5 - diri.y, o.z - diri.z); if (!o.tutup) { for (const m of o.semua) m.visible = true; o.atur(d); } else for (const m of o.semua) m.visible = false; }
    let n = 0; for (let i = 0; i < nH; i++) { const h = hutan[i], dx = h[0] - diri.x, dz = h[2] - diri.z, m = dx * k.fx + dz * k.fz, s = Math.abs(dz * k.fx - dx * k.fz); if (m < -5 || s > m * k.th + 9) continue; if ((i + giliran) % 16 === 0) tampak[i] = tertutup(mata, h[0], h[1] + 8 * h[3], h[2], 6.2 * h[3]) ? 0 : 1; if (!tampak[i]) continue; iP.array.set([h[0], h[1], h[2], h[3]], n * 4); iC.array.set([h[4], h[5], h[6], 0], n * 4); n++; } gH.instanceCount = n; iP.needsUpdate = iC.needsUpdate = true; } };
}
