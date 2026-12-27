// Langit berawan: dua lapis derau yang hanyut dengan laju berbeda, tebal tipisnya menentukan terangnya. Makin sore makin terbuka.
// Satu gugus di antaranya pelan-pelan berkumpul menjadi LOVE, hati, atau Ella, lalu buyar lagi menjadi awan biasa.
import * as THREE from '../pustaka/three.module.js';
import { uC, KEPALA_LANGIT } from './cahaya.js';
import { uDunia, acak, ss, klem, lerp, isiLarik } from './dunia.js';
import { ELLA, LOVE, HATI, kotak } from './nama.js';
import { Layar } from './gambar.js';
const TAU = Math.PI * 2, LAJU = 0.0137, bungkus = (a) => a - TAU * Math.floor(a / TAU + 0.5); // LAJU: jalannya awan tiap detik, dalam satuan tinggi awan

function derau3(n = 48) { // gumpalan bulat (Worley) yang bersambung di semua sisi
  const R = acak(17), d = new Uint8Array(n * n * n), lap = [[4, 0.58], [8, 0.28], [16, 0.14]].map(([s, k]) => [s, k, isiLarik(s * s * s * 3, R)]);
  for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let v = 0; for (const [s, k, p] of lap) { const fx = (x / n) * s, fy = (y / n) * s, fz = (z / n) * s, ix = fx | 0, iy = fy | 0, iz = fz | 0; let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const q = (((iz + c + s) % s) * s * s + ((iy + b + s) % s) * s + ((ix + a + s) % s)) * 3, ex = ix + a + p[q] - fx, ey = iy + b + p[q + 1] - fy, ez = iz + c + p[q + 2] - fz, e = ex * ex + ey * ey + ez * ez; if (e < m) m = e; } v += k * (1 - Math.min(1, Math.sqrt(m))); }
    d[(z * n + y) * n + x] = (klem((v - 0.12) * 1.35) * 255) | 0;
  }
  const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RedFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
// Awan disusun dari gumpalan bulat. Tebal gabungannya = maksimum yang dihaluskan: tiap gumpalan menambah exp(26 x tebal), lalu dibaca lagi dengan log
const V_GUMPAL = 'attribute vec4 iA; attribute vec2 iB; uniform vec4 uBingkai; varying vec2 vO, vC; varying float vR, vS; void main() { vO = position.xy * (iA.z + .2); vC = iB + vO; vR = iA.z; vS = iA.w; gl_Position = vec4((iA.xy + vO * iA.w - uBingkai.xy) / uBingkai.zw * 2. - 1., 0., 1.); }';
const F_GUMPAL = 'varying vec2 vO, vC; varying float vR, vS; void main() { float l = length(vO * vec2(1., 1.12)), m = l < vR ? sqrt(vR * vR - l * l) : vR - l, w = exp(26. * (m - .2)) - 3.04e-5; if (w <= 0.) discard; gl_FragColor = w * vec4(1., vS, vC.y, vC.x); }';
// Cahaya dihitung menembus gumpalan sepanjang garis pandang. S: ukuran awannya (radian); hasilnya: r cahaya matahari, g cahaya langit, a tebal
const F_AWAN = /* glsl */ `
precision highp sampler3D; uniform sampler3D uD3; uniform sampler2D uT; uniform vec4 uBingkai; uniform vec3 uMatahari; uniform float uAlas, uUrai, uArah, uJam, uPadat; varying vec2 vUv; vec3 geser; vec2 p0, P0; float S;
float gumpal(vec3 p) { return texture(uD3, p).r * .62 + texture(uD3, p * 2.63 + .3).r * .27 + texture(uD3, p * 6.1 + .7).r * .11; }
float gumpalKasar(vec3 p) { return texture(uD3, p).r * .62 + texture(uD3, p * 2.63 + .3).r * .27 + .055; }
float tebal(vec2 q) { vec4 h = texture2D(uT, (p0 + (q - P0) * S - uBingkai.xy) / uBingkai.zw); float w = max(h.r, 1e-5); return min(log(w) / 26. + .2, (h.b / w - uAlas) * 1.3); } // alasnya datar
float rapat(vec3 p, bool halus) { vec3 q = p * .93 + geser; float n = halus ? gumpal(q) : gumpalKasar(q), h = tebal(p.xy + (n - .5) * .07); return clamp((h - abs(p.z) + (n - .62 - uUrai * .36) * (.34 + uUrai * .30)) * 6.5, 0., 1.) * uPadat; }
float sinar(vec3 a, vec3 L) { float t = 0., s = .035; for (int k = 0; k < 5; k++) { a += L * s; t += rapat(a, false) * s; s *= 1.55; } return exp(-t * 11.) * .78 + exp(-t * 2.6) * .22; }
void main() {
  p0 = uBingkai.xy + vUv * uBingkai.zw; vec4 h = texture2D(uT, vUv); if (h.r < 2.4e-4) { gl_FragColor = vec4(0.); return; } S = h.g / h.r; P0 = h.ab / h.r; geser = uJam * vec3(.0030, -.0022, .0036);
  float a = p0.x + uArah, T = 1., sa = 0., am = 0., j = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005837)))); vec3 L = normalize(vec3(uMatahari.x * cos(a) + uMatahari.z * sin(a), max(.25, uMatahari.y), uMatahari.z * cos(a) - uMatahari.x * sin(a))); const float D = .34; // x: ke kanan, z: ke arah penonton
  for (int i = 0; i < 30; i++) { vec3 q = vec3(P0, D - (float(i) + j) * D * 2. / 30.); float d = rapat(q, true); if (d < .01) continue; float o = T * (1. - exp(-d * D * 2. / 30. * 34.)); sa += o * sinar(q, L); am += o * (.62 + .38 * smoothstep(-.6, .6, P0.y + q.z)); T -= o; if (T < .02) break; }
  gl_FragColor = vec4(sa, am, 0., 1. - T);
}`;

// Satu lapis awan. Tiap beberapa detik ada gambar baru; di antaranya dua gambar terakhir dicampur, dan gambar berikutnya dicicil beberapa baris tiap bingkai supaya tidak ada bingkai yang berat
class Lapis {
  constructor(layar, d3, { w, h, wt = w, ht = h, jeda, bingkai, muat, siapkan }) {
    const hf = { type: THREE.HalfFloatType, depthBuffer: false, wrapS: bingkai.z > 6 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping }, geo = new THREE.InstancedBufferGeometry(), satu = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true, depthTest: false, depthWrite: false }; Object.assign(this, { layar, jeda, siapkan, muat, tA: 0, baris: 0 });
    this.rt = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(w, h, hf)); this.rtT = new THREE.WebGLRenderTarget(wt, ht, hf); this.iA = new THREE.InstancedBufferAttribute(new Float32Array(muat * 4), 4); this.iB = new THREE.InstancedBufferAttribute(new Float32Array(muat * 2), 2);
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.setAttribute('iA', this.iA); geo.setAttribute('iB', this.iB); const uB = { value: bingkai }; this.gumpal = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...satu, uniforms: { uBingkai: uB }, vertexShader: V_GUMPAL, fragmentShader: F_GUMPAL })); this.gumpal.frustumCulled = false;
    this.u = { uD3: { value: d3 }, uT: { value: this.rtT.texture }, uBingkai: uB, uMatahari: { value: new THREE.Vector3() }, uAlas: { value: -0.36 }, uUrai: { value: 0 }, uArah: { value: 0 }, uJam: { value: 0 }, uPadat: { value: 1 } }; this.bahan = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: Layar.V, fragmentShader: F_AWAN });
  }
  tambah(x, y, r, s, xr, yr) { if (this.n >= this.muat) return; this.iA.array.set([x, y, r, s], this.n * 4); this.iB.array.set([xr, yr], this.n * 2); this.n++; }
  rancang(t) { this.n = 0; this.u.uJam.value = t; this.u.uMatahari.value.copy(uC.uSurya.value); this.siapkan(t, this); this.gumpal.geometry.instanceCount = this.n; this.iA.needsUpdate = this.iB.needsUpdate = true; const r = this.layar.r, ca = r.getClearAlpha(); r.setClearAlpha(0); r.setRenderTarget(this.rtT); r.render(this.gumpal, this.layar.kam); r.setClearAlpha(ca); this.baris = 0; }
  cicil(sampai) { const rt = this.rt[2], y = (b) => Math.round((b * rt.height) / 64); rt.scissorTest = true; if (sampai > this.baris) { rt.scissor.set(0, y(this.baris), rt.width, y(sampai) - y(this.baris)); this.layar.gambar(this.bahan, rt); this.baris = sampai; } }
  putar() { this.cicil(64); this.rt.push(this.rt.shift()); }
  mulai(t) { this.tA = t - this.jeda * 2; for (let k = 0; k < 2; k++) { this.rancang(t + k * this.jeda); this.putar(); this.tA += this.jeda; } this.rancang(t + 2 * this.jeda); }
  perbarui(t) { if (t - this.tA >= this.jeda) { this.putar(); this.tA += this.jeda; this.rancang(this.tA + 2 * this.jeda); } this.cicil(Math.min(64, Math.ceil(((t - this.tA) / this.jeda) * 70))); }
}

export function buatLangit(renderer, scene, tAwan, hemat) {
  const d3 = derau3(), layar = new Layar(renderer), R = acak(23);
  // ---- Awan yang menulis ----
  const N = 190, W = 0.125, urut = (a) => a.sort((p, q) => p.x - q.x), titik = (goresan, lebar, jari, penuh) => { // satu satuan = W radian
    const k = kotak(goresan), s = lebar / (k.x1 - k.x0), poli = goresan[0], semua = goresan.flat(), P = []; let i = 0;
    const halton = (n, b) => { let f = 1, h = 0; while (n) { f /= b; h += f * (n % b); n = Math.floor(n / b); } return h; }, dalam = (x, y) => { let d = false; for (let a = 0, b = poli.length - 1; a < poli.length; b = a++) if (poli[a][1] > y !== poli[b][1] > y && x < ((poli[b][0] - poli[a][0]) * (y - poli[a][1])) / (poli[b][1] - poli[a][1]) + poli[a][0]) d = !d; return d; };
    while (P.length < N) { i++; const [x, y] = penuh ? [lerp(k.x0, k.x1, halton(i, 2)), lerp(k.y0, k.y1, halton(i, 3))] : semua[Math.floor(((i - 0.5) / N) * semua.length)]; if (!penuh || dalam(x, y)) P.push({ x: (x - (k.x0 + k.x1) / 2) * s + (R() - 0.5) * 0.05, y: (y - (k.y0 + k.y1) / 2) * s + (R() - 0.5) * 0.05, r: jari * (0.84 + 0.32 * R()) }); } return urut(P);
  };
  const biasa = () => { const m = R() < 0.5 ? -1 : 1, T = [[0.1 * m, 0.88, 1.35, 0.46], [-1.05 * m, 0.7, 0.75, 0.24], [1.1 * m, 0.72, 0.9, 0.24], [-1.95 * m, 0.42, 0.4, 0.06]], P = []; for (const [x, w, h, n] of T) for (let i = 0; i < Math.round(N * n); i++) { const u = (R() + R() + R() - 1.5) * 1.35, k = Math.max(0.12, 1 - Math.abs(u) / 1.75); const r = (0.10 + 0.20 * R()) * (0.42 + 0.58 * k) * (0.62 + 0.38 * h), dasar = R() < 0.4; P.push({ x: x + u * w, y: -0.36 + r * 0.6 + (dasar ? 0.1 : 0.72) * R() * k * k * h, r, naik: dasar ? 0 : k * h }); } while (P.length < N) P.push({ ...P[(R() * P.length) | 0], r: 0.08 }); return urut(P.slice(0, N)); }; // tiga sampai empat gundukan, alasnya sejajar
  const TULIS = [titik(LOVE, 3.15, 0.150), titik(HATI, 1.14, 0.155, true), titik(ELLA, 3.05, 0.112)], BIASA = [biasa(), biasa(), biasa()], sifat = [...Array(N)].map(() => ({ a: R(), b: R(), c: R(), d: R() })); // LOVE, hati, Ella; di antaranya awan biasa yang tidak pernah sama
  const LAMA = [15, 22, 19, 19], PUTARAN = LAMA.reduce((a, b) => a + b), tata = new THREE.Vector4(-0.13, 0.315, 6.4 * W, 2.4 * W); let mulai = 1e9, tahap = -1, tLalu = 0; // awan biasa, berkumpul, terbaca, buyar (detik). tata: arah, tinggi, lebar, tinggi jendelanya (radian)
  const penulis = new Lapis(layar, d3, { w: hemat ? 768 : 1024, h: hemat ? 288 : 384, wt: 512, ht: 192, jeda: 0.4, bingkai: new THREE.Vector4(-3.2 * W, -1.2 * W, 6.4 * W, 2.4 * W), muat: N, siapkan(t, l) {
    const s0 = Math.max(0, t - mulai), ke = Math.floor(s0 / PUTARAN) % 3, s = s0 % PUTARAN, w = s < LAMA[0] ? 0 : klem((s - LAMA[0]) / LAMA[1]), w2 = klem((s - LAMA[0] - LAMA[1] - LAMA[2]) / LAMA[3]), bubar = w2 > 0, A = BIASA[bubar ? (ke + 1) % 3 : ke], B = TULIS[ke], hidup = (s0 < PUTARAN ? 1 : ss(0, 0.7, s / LAMA[0])) * (1 - ss(0.4, 1, w2)); // awan pertama sudah ada sejak layar pembuka
    l.u.uAlas.value = lerp(-0.36, -1.5, ss(0, 0.45, w) * (1 - ss(0.5, 1, w2))); l.u.uUrai.value = 0.12 + 0.24 * Math.sin(Math.PI * (bubar ? w2 : w)) + 0.45 * (1 - hidup); l.u.uPadat.value = hidup * hidup; l.u.uArah.value = tata.x; // lahir dan habisnya sebagai kabut tipis
    for (let i = 0; i < N; i++) {
      const a = A[i], b = B[i], q = sifat[i], tunda = 0.45 * (bubar ? 0.2 * (i / N) + 0.8 * q.a : 0.6 * (i / N) + 0.4 * q.a), e = bubar ? 1 - ss(0, 1, klem(w2 * 1.45 - tunda)) : ss(0, 1, klem(w * 1.45 - tunda)), g = Math.sin(Math.PI * e), n = (t / (34 + 36 * q.b) + q.c) % 1; // e: 0 awan biasa, 1 tulisan. Tiap gumpalan berangkat pada waktunya sendiri
      const xa = a.x + 0.02 * Math.sin(t * 0.21 + q.d * 9), ya = a.y + 0.15 * (n - 0.4) * a.naik, ra = a.r * (a.naik ? 1.15 * Math.sin(Math.PI * n) ** 0.5 : 1), xb = b.x + 0.018 * Math.sin(t * 0.33 + b.x * 1.3), yb = b.y + 0.032 * Math.sin(t * 0.40 + b.x * 1.5) + 0.010 * Math.sin(t * 0.9 + q.d * 9), rb = b.r * (1 + 0.06 * Math.sin(t * 0.6 + q.c * 9));
      const x = lerp(xa, xb, e) + g * (q.b - 0.5) * 0.22, y = lerp(ya, yb, e) + g * (0.02 + 0.16 * q.d), r = lerp(ra, rb, e) * (1 - 0.06 * g) * (0.7 + 0.3 * hidup); if (hidup > 0.03) l.tambah(x * W, y * W, r, W, x, y);
    }
  } });

  const uL = { ...uC, tAwan: { value: tAwan }, uT0: { value: null }, uT1: { value: null }, uTf: { value: 0 }, uTata: { value: tata } }, pasang = (t) => { uL.uT0.value = penulis.rt[0].texture; uL.uT1.value = penulis.rt[1].texture; uL.uTf.value = klem((t - penulis.tA) / penulis.jeda); };
  penulis.mulai(0); pasang(0);
  const kubah = new THREE.Mesh(new THREE.SphereGeometry(380, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...uL, ...uDunia }, vertexShader: 'varying vec3 vA; void main() { vA = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: KEPALA_LANGIT + LANGIT + 'varying vec3 vA; void main() { gl_FragColor = vec4(pudar(langit(normalize(vA), true), 90.), 1.); }' }));
  kubah.renderOrder = -10; kubah.frustumCulled = false; kubah.layers.enable(1); scene.add(kubah);

  return { kubah, uL, mulaiCerita(t) { mulai = t; },
    perbarui(t, yaw) {
      if (t > mulai) { tata.x = bungkus(tata.x + (t - tLalu) * LAJU * 0.29); const k = Math.floor((t - mulai) / PUTARAN); if (k !== tahap) { if (k) tata.x = bungkus(yaw - 0.185); tahap = k; } } // hanyut ke timur seperti awan lain. Tiap awan baru lahir sedikit di kiri pandangan, jadi saat terbaca ia ada di tengah, juga di layar HP yang sempit
      tLalu = t; penulis.perbarui(t); pasang(t);
    },
  };
}
const LANGIT = /* glsl */ `
uniform sampler2D tAwan, uT0, uT1; uniform vec4 uTata; uniform float uTf;
float acakB(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 langit(vec3 d, bool rinci) {
  float y = max(d.y, 0.), s = max(dot(d, uSurya), 0.), el = asin(clamp(d.y, -1., 1.)), az = atan(d.x, -d.z), pg = smoothstep(-.02, .05, uSurya.y);
  vec3 c = mix(uUfuk, uLangitT, 1. - exp(-y * 6.)); c = mix(c, uLangitA, smoothstep(.06, .75, y)); vec3 hl = uHalo * (pow(s, 6.) * .20 + pow(s, 40.) * .34) * pg;
  if (uMalam > .02 && rinci) { vec3 q = d * 190., i = floor(q); float h = acakB(i), r = length(fract(q) - .5 - (vec3(acakB(i + 7.), acakB(i + 13.), acakB(i + 19.)) - .5) * .5); c += vec3(.85, .92, 1.1) * smoothstep(.24, .0, r) * step(.986, h) * (.4 + 2.2 * fract(h * 917.)) * (.75 + .25 * sin(uWaktu * (1. + 3. * fract(h * 331.)) + h * 90.)) * uMalam * uMalam * smoothstep(.02, .22, y) * 2.4; }
  vec3 cakram = mix(uSinar * 5., vec3(2.2, 2.3, 2.5) * (.82 + .3 * acakB(floor(d * 260.))), uMalam) * smoothstep(.99955, .99985, s) * pg * (uMalam > .5 ? smoothstep(.5, 1., uMalam) : 1.);
  // Awan tulisan: di sekitarnya lapisan awan menipis, jadi tulisannya terbaca sebagai awan di celah langit
  float da = az - uTata.x; vec2 p = vec2(da - 6.28318 * floor(da / 6.28318 + .5), el - uTata.y) / uTata.zw + .5; vec4 tl = vec4(0.); if (all(greaterThan(p, vec2(0.))) && all(lessThan(p, vec2(1.)))) tl = mix(texture2D(uT0, p), texture2D(uT1, p), uTf);
  vec2 cl = (p - .5) * vec2(2.1, 2.3); float celah = exp(-dot(cl, cl) * 1.5);
  // Lapisan awannya: digambar di bidang datar jauh di atas, jadi merapat ke arah cakrawala. Yang tebal lebih gelap, yang menghadap matahari lebih terang
  vec2 b = d.xz / (y + .12), g = uAngin * uWaktu; vec2 ks = uSurya.xz / max(length(uSurya.xz), .05) * .022; vec4 a1 = texture2D(tAwan, b * .075 + g * .0007), a2 = texture2D(tAwan, b * .21 + .3 + g * .0015 + a1.b * .05); float t = a1.r * .60 + a2.r * .15 + a2.g * .25, am = 1.02 - uMendung - celah * -.22, ta = smoothstep(am - .22, am + .16, t) * smoothstep(.0, .07, y);
  float sisi = (a1.b - texture2D(tAwan, b * .075 + g * .0007 + ks).b) * 2.6, terangnya = clamp(.70 - (t - .42) * 1.15 + sisi, 0., 1.); vec3 ck = mix(uAwanB, uAwanA, terangnya * terangnya * (3. - 2. * terangnya)) + hl * (1.25 - t);
  c = mix(c + hl * .8 + cakram, ck + cakram * .10 * (1. - t), ta);
  if (tl.a > .002) { float urai = smoothstep(.10, .85, tl.a + (a2.g - .5) * .5 + (a2.r - .5) * .35); c = mix(c, mix(mix(uAwanB, uAwanA, .55), mix(uAwanB, uAwanA * 1.06, clamp(tl.r / tl.a * 1.15 + tl.g / tl.a * .34, 0., 1.)), .62) + hl * .3 + vec3(.03, .02, .03) * uMalam, tl.a * urai * .80); } // tepinya ikut terurai oleh angin yang sama dengan awan lain
  return mix(c, warnaKabut(d), (1. - smoothstep(-.01, .16, d.y)) * .90);
}
`;
