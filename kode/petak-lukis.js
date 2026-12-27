// Petak contoh: 25 meter lorong sakura saat berawan. Pohon, tanah, dan cahayanya disiapkan di Blender (lihat acuan/bengkel), berkas ini hanya menggambarnya, di pekerja terpisah kalau perambannya bisa.
import * as T from '../pustaka/three.module.js';
let cari, tenang, diam, gambar, W = 1, H = 1, DPR = 1; // diisi di mulai()
const ambil = (n) => fetch(new URL('../aset/' + n, import.meta.url)).then((r) => { if (!r.ok) throw new Error(n + ' ' + r.status); return n.endsWith('json') ? r.json() : n.endsWith('webp') ? r.blob() : r.arrayBuffer(); });
const JENIS = { float32: Float32Array, int16: Int16Array, uint16: Uint16Array, int8: Int8Array, uint8: Uint8Array };
const isi = (M, B, k) => { const [awal, n, j] = M[k]; return new JENIS[j](B, awal, n); };

const muatTek = async (n, warna, ulang = true) => { // gambar bitmap: bisa dimuat di pekerja, dan warnanya tidak diubah peramban
  const t = new T.Texture(await createImageBitmap(await ambil(n), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; t.needsUpdate = true;
  t.colorSpace = warna ? T.SRGBColorSpace : T.NoColorSpace; if (ulang) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = /jalan|hamparan|gugur|tepi/.test(n) ? 8 : 2; return t; // tanah dilihat miring sekali, yang lain hampir tegak lurus
};

const GAMBAR = ['sakura', 'kulit', 'jalan', 'tepi', 'hamparan', 'gugur', 'hijauan', 'rumpun', 'bunga'].flatMap((k) => [k, k + '_n']).concat('langit', 'lumut', 'kayu', 'daun-b', 'daun-c', 'daun-d', 'daun-w'), ULANG = /^(kulit|jalan|tepi|hamparan|gugur|lumut|kayu|langit)/;

// ---- cahaya: tiap titik di udara menyimpan terang langit dan arah datangnya, dihitung dari sela-sela bunga
const CAHAYA = /* glsl */ `
precision highp float; precision highp sampler3D;
uniform sampler3D tCahaya; uniform sampler2D tDerau; uniform vec3 uAsal, uUkur, uKabut; uniform float uPekat;
vec4 volume(vec3 p) { vec4 v = texture(tCahaya, vec3(p.x - uAsal.x, -p.z - uAsal.y, p.y - uAsal.z) / uUkur); vec3 a = v.yzw * 2.0 - 1.0; return vec4(a.x, a.z, -a.y, v.x * (1.6 - 1.2 * v.x)); } // cahaya yang memantul berkali-kali di antara kelopak ikut dihitung
float terima(vec4 v, vec3 n) { return max(0.0, v.w + 0.667 * dot(v.xyz, n)) + 0.055 * (0.5 - 0.5 * n.y); }
vec3 pantul(vec4 v) { return mix(vec3(1.10, 1.0, 1.02), vec3(0.985, 1.0, 1.02), clamp(v.w * 2.2, 0.0, 1.0)); } // di bawah kanopi cahayanya ikut memerah sedikit
vec3 kabut(vec3 c, float d, float y) { float k = 1.0 - exp(-uPekat * max(0.0, d - 3.0) * exp(-0.05 * max(y, 0.0))); return mix(c, uKabut, k); }
float derau(vec2 p) { vec2 i = floor(p), f = fract(p); return textureLod(tDerau, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0, 0.0).r; }
`;
const acak = new T.DataTexture(Uint8Array.from({ length: 65536 }, () => Math.random() * 256), 256, 256, T.RedFormat); acak.wrapS = acak.wrapT = T.RepeatWrapping; acak.minFilter = acak.magFilter = T.LinearFilter; acak.needsUpdate = true;
const uni = { tCahaya: { value: null }, tDerau: { value: acak }, uAsal: { value: new T.Vector3() }, uUkur: { value: new T.Vector3() }, uKabut: { value: new T.Color(0.88, 0.91, 0.95) }, uPekat: { value: 0.0012 }, uT: { value: 0 } };
const bahan = (vs, fs, u = {}, lain = {}) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...uni, ...u }, vertexShader: CAHAYA + 'uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition; uniform float uT;\n' + vs, fragmentShader: CAHAYA + 'uniform vec3 cameraPosition; uniform float uT; out vec4 warna;\n' + fs, ...lain });

// ---- rumpun bunga: kartu bergambar rumpun asli dari Blender, berputar sebagian ke arah mata agar tidak pernah terlihat pipih
const bahanRumpun = (tW, tN) => ({ tW: { value: tW }, tN: { value: tN } });
const VS_RUMPUN = /* glsl */ `
in vec2 position; in vec4 aA, aB; in float aT; uniform float uBaris, uBulat, uBagian, uBesar, uJumlah; uniform vec3 uTengah;
out vec2 vUv; out vec3 vP, vS, vD, vN, vAtas; out vec4 vV; out float vTerang;
void main() {
  vec3 akar = (modelMatrix * vec4(aA.xyz * 8.0, 1.0)).xyz, d = normalize(mat3(modelMatrix) * aB.xyz), arah = normalize(cameraPosition - akar); float dd = dot(d, arah); d = normalize(d - arah * dd * 0.85 * smoothstep(0.4, 1.0, abs(dd))); float sk = aB.w * 2.0 * uBesar * length(modelMatrix[0].xyz);
  sk *= clamp((uBagian - float(gl_InstanceID) / uJumlah) * 14.0, 0.0, 1.0); // yang di ujung daftar mengecil dulu sebelum hilang, jadi tidak ada yang muncul tiba-tiba
  vec3 s = normalize(vec3(0, 1, 0) - d * d.y + vec3(1e-3, 0, 0)), b = cross(d, s); float g = aA.w * 3.14159 * 0.34; s = s * cos(g) + b * sin(g);
  vec3 mata = normalize(cameraPosition - akar - d * 0.28 * sk), ke = normalize(cross(mata, d) + 1e-4); float sj = dot(s, ke), dl = atan(dot(cross(s, ke), d) * sign(sj), abs(sj)), p = dl * (1.0 - smoothstep(0.72, 1.0, abs(dl) / 1.5708)), sisa = cos(dl - p); sk *= smoothstep(0.08, 0.32, sisa); s = s * cos(p) + cross(d, s) * sin(p);
  float a = uT * 1.3 + akar.x * 0.7 + akar.z * 0.5; vec3 tiup = vec3(sin(a), 0.35 * sin(a * 1.7 + 1.0), cos(a * 0.8)) * 0.012 * (0.4 + position.x);
  vec3 q = akar + d * (position.x * 0.56 - 0.01) * sk + s * (position.y - 0.5) * 0.28 * sk * smoothstep(0.05, 0.5, sisa) - vec3(0, 0.03 * position.x * position.x * sk, 0) + tiup;
  vUv = vec2((position.x * 0.996 + 0.002 + mod(aT, 2.0)) * 0.5, 1.0 - (floor(aT * 0.5) + 1.0 - position.y) / uBaris); vP = q; vS = s; vD = d; vN = cross(d, s); vAtas = normalize(q - uTengah); vV = volume(q); vTerang = (0.86 + 0.28 * fract(aB.x * 91.7 + aB.y * 57.3)) * (uBulat > 0.0 ? 1.0 : mix(0.58, 1.18, smoothstep(0.16, 0.56, vV.w))); if (uBulat > 0.0) vV *= mix(0.22, 1.0, smoothstep(0.35, 1.15, length((q - uTengah) / uBulat) * 0.75 + 0.55 * (q.y - uTengah.y) / uBulat)); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
}`;
const FS_RUMPUN = /* glsl */ `
uniform sampler2D tW, tN; uniform vec4 uRona; uniform float uKilap; in vec2 vUv; in vec3 vP, vS, vD, vN, vAtas; in vec4 vV; in float vTerang;
void main() {
  vec4 c = texture(tW, vUv); vec2 l = fwidth(vUv) * 2048.0; float mip = max(0.0, log2(max(l.x, l.y))), a = c.a * (1.0 + mip * 0.22); a = clamp((a - 0.42) / max(fwidth(a), 0.001) + 0.5, 0.0, 1.0); if (a < 0.03) discard;
  vec3 v = cameraPosition - vP; float jauh = length(v); v /= jauh; vec3 n = texture(tN, vUv).xyz * 2.0 - 1.0, m = vN * sign(dot(vN, v)); n = normalize(vD * n.x + vS * n.y + m * n.z); n = normalize(mix(n, vAtas, 0.18));
  float muka = terima(vV, n), balik = terima(vV, -n); vec3 w = c.rgb / max(c.a, 0.05); w = max(mix(vec3(dot(w, vec3(0.3, 0.59, 0.11))), w, uRona.a), 0.0) * uRona.rgb;
  vec3 r = reflect(-v, n); float f = (0.02 + 0.25 * pow(1.0 - max(dot(n, v), 0.0), 5.0)) * uKilap; vec3 cah = (w * (muka * 0.78 + balik * 0.32) * mix(0.60, 1.22, smoothstep(-0.55, 0.75, n.y)) * pantul(vV) * vTerang + f * terima(vV, r));
  warna = vec4(kabut(cah, jauh, vP.y), a);
}`;

// ---- batang: kulit sakura asli, digelapkan seperti kayu lembap
const VS_KULIT = /* glsl */ `
in vec4 position, normal; in vec2 uv; out vec3 vP, vN, vL, vNl; out vec2 vUv; out vec4 vV;
void main() { vL = position.xyz * 8.0; vNl = normal.xyz; vec4 p = modelMatrix * vec4(position.xyz * 8.0, 1.0); vP = p.xyz; vN = mat3(modelMatrix) * normal.xyz; vUv = uv * 16.0; vV = volume(p.xyz + normalize(vN) * 0.22); gl_Position = projectionMatrix * viewMatrix * p; }`;
const FS_KULIT = /* glsl */ `
uniform sampler2D tW, tN, tLumut; uniform float uDasar; uniform mat4 modelMatrix; in vec3 vP, vN, vL, vNl; in vec2 vUv; in vec4 vV;
void main() {
  vec3 n = normalize(vN), v = cameraPosition - vP; float jauh = length(v); v /= jauh; vec3 w;
#ifdef TIGA_SISI
  vec2 bb = pow(abs(normalize(vNl).xz), vec2(4.0)); bb /= bb.x + bb.y; vec2 ua = vL.zy / 0.44 + 0.31, ub = vL.xy / 0.44; vec3 qa = texture(tN, ua).xyz * 2.0 - 1.0, qb = texture(tN, ub).xyz * 2.0 - 1.0; w = texture(tW, ua).rgb * bb.x + texture(tW, ub).rgb * bb.y;
  n = normalize(n + normalize(mat3(modelMatrix) * (vec3(0.0, qa.y, qa.x) * bb.x + vec3(qb.x, qb.y, 0.0) * bb.y) + 1e-5) * length(qa.xy * bb.x + qb.xy * bb.y) * 2.6); vec2 vv = ub;
#else
  vec3 dx = dFdx(vP), dy = dFdy(vP); vec2 ux = dFdx(vUv), uy = dFdy(vUv); vec3 t = normalize(dx * uy.y - dy * ux.y + 1e-5), b = normalize(cross(n, t)); t = cross(b, n);
  vec3 q = texture(tN, vUv).xyz * 2.0 - 1.0; q.xy *= 1.5; n = normalize(t * q.x + b * q.y + n * q.z); w = texture(tW, vUv).rgb; vec2 vv = vUv;
#endif
  float g = dot(w, vec3(0.3, 0.59, 0.11)); w = mix(vec3(g), w, 0.72) * vec3(0.205, 0.192, 0.180) * (0.45 + 1.1 * derau(vP.xz * 5.0 + vP.y * 2.3)) * clamp(pow(g / 0.155, 1.7), 0.18, 1.9) * (0.78 + 0.36 * derau(vec2(atan(vNl.x, vNl.z) * 5.0, vP.y * 17.0))); w = mix(w, vec3(0.13, 0.135, 0.115) * (0.5 + g), smoothstep(0.70, 0.90, derau(vec2(vP.x + vP.z, vP.y) * 11.0) * 0.65 + derau(vec2(vP.x - vP.z, vP.y) * 31.0) * 0.35) * 0.75); // bercak lumut kerak
  float h = vP.y - uDasar, lm = smoothstep(0.45, 0.75, derau(vP.xz * 7.0 + vP.y * 3.0) * 0.5 + max(0.0, n.y) * 0.35 + 0.55 * exp(-h * 1.6) - 0.12); w = mix(w, texture(tLumut, vv * 1.7).rgb * vec3(0.42, 0.50, 0.26), lm * 0.7);
  float e = terima(vV, n) * mix(0.45, 1.0, smoothstep(-0.05, 0.5, h)); vec3 r = reflect(-v, n); float f = 0.035 + 0.5 * pow(1.0 - max(dot(n, v), 0.0), 5.0); vec3 c = w * e + f * terima(vV, r) * 0.45 * (1.0 - lm);
  warna = vec4(kabut(c * pantul(vV), jauh, vP.y), 1.0);
}`;

// ---- tanah: tanah berkerikil, tepi berlumut, lalu kelopak gugur di atasnya
const VS_TANAH = 'in vec3 position, normal; out vec3 vP, vN; void main() { vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }';
const FS_TANAH = /* glsl */ `
uniform sampler2D tJalan, tJalanN, tTepi, tTepiN, tHamparan, tHamparanN, tGugur, tGugurN, tPeta; uniform vec4 uPeta; in vec3 vP, vN;
vec2 dx, dy; const mat2 PT = mat2(0.584, 0.438, -0.438, 0.584);
vec3 lapis(sampler2D s, vec2 u, float z, float k) { // dua putaran dicampur, supaya ulangannya tidak terlihat
  vec3 c = vec3(0); if (k < 0.99) c = textureGrad(s, u * z, dx * z, dy * z).rgb * (1.0 - k); if (k > 0.01) c += textureGrad(s, PT * u * z + 0.37, PT * dx * z, PT * dy * z).rgb * k; return c;
}
void main() {
  vec2 p = vec2(vP.x, -vP.z); dx = dFdx(p); dy = dFdy(p); vec4 m = texture(tPeta, (p - uPeta.xy) / uPeta.zw); vec3 v = cameraPosition - vP; float jauh = length(v); v /= jauh; float k = smoothstep(0.35, 0.65, derau(p * 0.55));
  float hij = smoothstep(0.16, 0.42, m.b + (derau(p * 3.1) - 0.5) * 0.30 + (derau(p * 11.0) - 0.5) * 0.16); vec3 a = vec3(0.1), t = vec3(0), an = vec3(0.5, 0.5, 1), tn = vec3(0); // hanya lapisan yang terlihat di titik itu yang dibaca
  if (m.r > 0.04) { a = lapis(tJalan, p, 1.0 / 1.7, k); an = lapis(tJalanN, p, 1.0 / 1.7, k); }
  if (m.r < 0.96) {
    if (hij < 0.99) { vec3 b = lapis(tTepi, p, 1.0 / 2.1, k); t = mix(vec3(dot(b, vec3(0.33))), b, 0.55) * vec3(0.46, 0.43, 0.34) * (1.0 - hij); tn = lapis(tTepiN, p, 1.0 / 2.1, k) * (1.0 - hij); }
    if (hij > 0.01) { t += lapis(tHamparan, p, 1.0 / 1.1, 1.0 - k) * mix(vec3(2.9, 2.55, 1.6), vec3(2.15, 2.25, 1.5), derau(p * 0.6)) * hij; tn += lapis(tHamparanN, p, 1.0 / 1.1, 1.0 - k) * hij; }
  }
  float ha = dot(a, vec3(0.33)), hb = dot(t, vec3(0.33)), j = smoothstep(-0.16, 0.16, (m.r - 0.5) * 0.9 + (ha - hb) * 0.6 + (derau(p * 9.0) - 0.5) * 0.35); a = mix(vec3(dot(a, vec3(0.33))), a, 0.42) * vec3(1.62, 1.56, 1.42); vec3 w = mix(t, a, j), q = mix(tn, an, j) * 2.0 - 1.0;
  w *= 0.95 + 0.5 * derau(p * 0.9 + 3.0); float basah = 0.55 * smoothstep(0.52, 0.80, derau(p * 0.7 + 21.0) * 0.6 + derau(p * 2.3) * 0.4) * j; w *= 1.0 - 0.38 * basah;
  vec2 ug = p / 1.5; vec4 g = texture(tGugur, ug); vec3 gi = texture(tGugurN, ug).xyz; float ada = g.a * smoothstep(-0.10, 0.10, m.g * 1.22 - gi.z), bayang = texture(tGugur, ug + vec2(0.0025, 0.004), 1.5).a * smoothstep(-0.12, 0.12, m.g * 1.22 - texture(tGugurN, ug + vec2(0.0025, 0.004), 1.5).z);
  float rata = clamp(fwidth(ug.x) * 220.0 - 0.6, 0.0, 1.0); ada = mix(smoothstep(0.25, 0.6, ada), ada, rata); w *= 1.0 - 0.36 * bayang * (1.0 - ada); vec3 wg = g.rgb / max(g.a, 0.08); wg = pow(wg, vec3(1.0, 1.06, 1.04)); w = mix(w, wg * vec3(0.78, 0.675, 0.735) * (0.62 + 0.55 * fract(gi.z * 7.0)) * (0.82 + 0.3 * derau(p * 4.0)), ada); /* tiap kelopak punya terangnya sendiri */ q = normalize(mix(vec3(q.xy * 1.25, q.z), vec3(gi.xy * 2.0 - 1.0, 0.75), ada));
  vec3 n = normalize(vN), n2 = normalize(n * q.z + vec3(q.x, 0.0, -q.y)); vec4 vol = volume(vP + n * 0.18); float ao = m.a * (1.0 - 0.30 * m.b); float e = terima(vol, n2) * ao;
  float f = 0.02 + 0.30 * pow(1.0 - max(dot(n2, v), 0.0), 5.0); vec3 r = reflect(-v, normalize(mix(n2, n, basah * 0.7))); vec3 c = w * e + f * terima(vol, r) * (0.25 + 1.5 * basah) * (1.0 - ada * 0.7) * ao;
  warna = vec4(kabut(c * pantul(vol), jauh, vP.y), 1.0);
}`;

// ---- rumput, gulma, dan bunga liar: bentuk serta warnanya dari tanaman asli yang dipindai
const VS_RUMPUT = /* glsl */ `
in vec3 position; in vec4 normal; in vec2 uv; in vec4 aA, aB; uniform float uTinggi, uJauh; out vec3 vP, vN; out vec2 vUv; out vec4 vV; out float vH, vAcak;
void main() {
  float s = aB.x, c = cos(aA.w), z = sin(aA.w), jauh = distance(cameraPosition.xz, aA.xz); s *= 1.0 - smoothstep(uJauh * 0.72, uJauh, jauh + aB.w * 2.0); vec3 p = position * s; vec3 n = normal.xyz; p.xz = mat2(c, z, -z, c) * p.xz; n.xz = mat2(c, z, -z, c) * n.xz; p.xz += aB.yz * p.y;
  float h = position.y / uTinggi, a = uT * 1.6 + aA.x * 1.3 + aA.z * 0.9; p.xz += vec2(sin(a), cos(a * 0.7)) * 0.035 * h * h * uTinggi * s * 3.0; vP = aA.xyz + p; vN = n; vUv = uv; vH = h; vAcak = aB.w; vV = volume(vP + vec3(0, 0.12, 0)); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}`;
const FS_RUMPUT = /* glsl */ `
uniform sampler2D tW; uniform vec3 uWarna; in vec3 vP, vN; in vec2 vUv; in vec4 vV; in float vH, vAcak;
void main() {
  vec4 c = texture(tW, vUv); vec2 l = fwidth(vUv) * 1024.0; float a = c.a * (1.0 + max(0.0, log2(max(l.x, l.y))) * 0.35); a = clamp((a - 0.45) / max(fwidth(a), 0.001) + 0.5, 0.0, 1.0); if (a < 0.03) discard;
  vec3 v = cameraPosition - vP; float jauh = length(v); v /= jauh; vec3 n = normalize(vN); n *= sign(dot(n, v) + 1e-4); vec3 w = c.rgb * uWarna * mix(vec3(1.12, 1.0, 0.72), vec3(0.86, 0.98, 0.95), vAcak);
  float e = terima(vV, normalize(n + vec3(0, 0.9, 0))) * 0.75 + terima(vV, -n) * 0.45, ao = mix(0.30, 1.0, smoothstep(0.0, 0.55, vH)); vec3 r = reflect(-v, n); float f = 0.03 + 0.35 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  warna = vec4(kabut((w * e * 1.15 + f * terima(vV, r) * 0.55) * ao * pantul(vV), jauh, vP.y), a);
}`;

// ---- rumpun rumput: gambar rumpun detail dari Blender, di dekat banyak rumpun kecil dan di jauh sedikit rumpun lebar, selalu menghadap mata dan sedikit rebah kalau dilihat dari atas
const VS_RUMPUT2 = /* glsl */ `
in vec2 position; in vec4 aA, aB; out vec2 vUv; out vec3 vP, vS, vD, vN; out vec4 vV; out float vH, vAcak, vRona; out vec2 vX;
void main() {
  vRona = derau(aA.xz * 0.6); vec3 k = cameraPosition - aA.xyz; float jauh = length(k.xz), lebar = mix(0.46, 1.0, smoothstep(3.5, 11.0, jauh)), s = aB.x * (1.0 - smoothstep(26.0, 34.0, jauh + aB.y * 4.0)) * clamp((0.48 / lebar + 0.06 - fract(aB.y * 7.13)) * 14.0, 0.0, 1.0); vec3 v = normalize(k); float curam = smoothstep(0.42, 0.78, v.y); vec3 t = normalize(mix(vec3(0, 1, 0), vec3(0, 1, 0) - v * v.y, 0.6 + 0.36 * curam)), r = normalize(cross(vec3(0, 1, 0), v)), tetap = vec3(cos(aB.z * 6.283), 0, sin(aB.z * 6.283)); r = normalize(mix(r, tetap * (dot(tetap, r) < 0.0 ? -1.0 : 1.0), 0.6)); s *= 1.0 - 0.5 * curam; // yang dilihat dari atas merebah dan mengecil, supaya kartunya tidak tampak sebagai jalur tipis
  float b = aB.z > 0.5 ? 1.0 : -1.0, a = uT * 1.5 + aA.x * 1.1 + aA.z * 0.8;
  vec3 q = aA.xyz + r * (position.x - 0.5) * 0.5 * lebar * s + t * position.y * 0.25 * s + vec3(sin(a), 0, cos(a * 0.7)) * 0.012 * position.y * position.y * s; vUv = vec2((mod(aA.w, 2.0) + 0.5 + (position.x - 0.5) * b * lebar + (fract(aB.z * 13.7) - 0.5) * (1.0 - lebar) * 0.92) * 0.5, 1.0 - (floor(aA.w * 0.5) + 1.0 - position.y) * 0.5); vX = vec2((position.x - 0.5) * 2.0, 1.0 - smoothstep(0.7, 1.0, lebar));
  vP = q; vS = t; vD = r * b; vN = v; vH = position.y; vAcak = aB.y; vV = volume(q + vec3(0, 0.12, 0)); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
}`;
const FS_RUMPUT2 = /* glsl */ `
uniform sampler2D tW, tN; in vec2 vUv; in vec3 vP, vS, vD, vN; in vec4 vV; in float vH, vAcak, vRona; in vec2 vX;
void main() {
  vec4 c = texture(tW, vUv); if (c.a < 0.12) discard; vec2 l = fwidth(vUv) * 2048.0; float a = c.a * (1.0 + max(0.0, log2(max(l.x, l.y))) * 0.28) * smoothstep(0.0, 0.16, vH + 0.10 * sin(vUv.x * 190.0) * sin(vUv.x * 71.0 + vAcak * 9.0)) * (1.0 - smoothstep(0.93, 0.975, vH)); if (vX.y > 0.01) a *= 1.0 - smoothstep(0.82, 1.0, vH / mix(1.3, (1.0 - pow(abs(vX.x), 3.5)) * (0.26 + 0.86 * derau(vec2(vUv.x * 90.0, vAcak * 50.0))) + 0.02, vX.y)); a = clamp((a - 0.40) / max(fwidth(a), 0.001) + 0.5, 0.0, 1.0); if (a < 0.03) discard;
  vec3 v = cameraPosition - vP; float jauh = length(v); v /= jauh; vec3 n = texture(tN, vUv).xyz * 2.0 - 1.0; n = normalize(vD * n.x + vS * n.y + vN * n.z + vec3(0, 0.55, 0)); vec3 w = c.rgb / max(c.a, 0.05);
#ifdef BUNGA
  w = mix(vec3(dot(w, vec3(0.3, 0.59, 0.11))), w, 1.12) * vec3(1.02, 1.0, 0.96) * mix(0.50, 1.18, smoothstep(-0.45, 0.85, n.y)) * mix(0.45, 1.0, smoothstep(0.0, 0.42, vH));
  float biru = smoothstep(0.02, 0.22, w.b - max(w.r, w.g)); w = mix(w, vec3(dot(w, vec3(0.4, 0.4, 0.2))) * vec3(1.05, 0.98, 1.25), 0.34 * biru); // biru murni tidak ada di taman sungguhan
#else
  w *= mix(vec3(1.48, 1.40, 0.92), vec3(1.10, 1.22, 0.86), smoothstep(0.25, 0.75, vRona * 0.8 + vAcak * 0.3)) * (0.82 + 0.36 * fract(vAcak * 17.0));
#endif
  float ao = mix(0.42, 1.0, smoothstep(0.0, 0.30, vH)); vec3 r = reflect(-v, n); float f = 0.02 + 0.22 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  if (jauh < 2.6) { vec2 e = vUv * 620.0, i = floor(e); float h = fract(sin(dot(i + floor(vAcak * 90.0), vec2(12.99, 78.23))) * 43758.5); f += step(0.982, h) * (1.0 - smoothstep(0.16, 0.42, length(fract(e) - 0.5))) * smoothstep(2.6, 1.0, jauh) * 0.7; } // butir embun
  warna = vec4(kabut((w * (terima(vV, n) * 0.72 + terima(vV, -n) * 0.45) + f * terima(vV, r) * 0.5) * ao * pantul(vV), jauh, vP.y), a);
}`;

// ---- bunga: satu gambar per tanaman, dirender detail di Blender
const VS_BUNGA = /* glsl */ `
in vec2 position; in vec4 aA, aB; out vec2 vUv; out vec3 vP, vS, vD, vN; out vec4 vV; out float vH, vAcak, vRona; out vec2 vX;
void main() {
  vRona = 0.0; vec3 k = cameraPosition - aA.xyz, v = normalize(k), r = normalize(cross(vec3(0, 1, 0), v)), tetap = vec3(cos(aA.w * 6.283), 0, sin(aA.w * 6.283)), t = normalize(vec3(0, 1, 0) - v * v.y * 0.45); r = normalize(mix(r, tetap * (dot(tetap, r) < 0.0 ? -1.0 : 1.0), 0.38)); float b = fract(aA.w * 7.3) > 0.5 ? 1.0 : -1.0, a = uT * 1.2 + aA.x * 1.1 + aA.z * 0.8 + aA.w * 2.0;
  vec3 q = aA.xyz + r * (position.x - 0.5) * aB.z * 2.0 * aB.x + t * position.y * 0.5 * aB.x + vec3(sin(a), 0, cos(a * 0.7)) * 0.014 * position.y * position.y * aB.x; vUv = vec2(aB.y + (0.5 + (position.x - 0.5) * b) * aB.z, 1.0 - (aB.w + 1.0 - position.y) * 0.25); vX = vec2(0);
  vP = q; vS = t; vD = r * b; vN = v; vH = position.y; vAcak = aA.w; vV = volume(q + vec3(0, 0.12, 0)); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
}`;

// ---- bangku kayu tua dan lentera batu: teduh di celahnya dihitung di Blender, tekstur kayu dan batunya dari foto
const VS_BENDA = 'in vec4 position, normal; out vec3 vP, vN, vL, vNl; out vec4 vV; out vec2 vA; void main() { vL = position.xyz * 2.0; vNl = normal.xyz; vA = vec2(position.w, normal.w); vec4 p = modelMatrix * vec4(vL, 1.0); vP = p.xyz; vN = mat3(modelMatrix) * normal.xyz; vV = volume(p.xyz + normalize(vN) * 0.15); gl_Position = projectionMatrix * viewMatrix * p; }';
const FS_BENDA = /* glsl */ `
uniform sampler2D tW; in vec3 vP, vN, vL, vNl; in vec4 vV; in vec2 vA;
void main() {
  vec3 n = normalize(vN), v = cameraPosition - vP, w; float jauh = length(v), lumut, h; v /= jauh;
#ifdef KAYU
  float lintang = vA.y > 0.5 ? (vL.x + vL.z) / 0.075 + 40.0 : vL.y < 0.5 ? (0.221 - vL.z) / 0.112 + 8.0 : (vL.y - 0.5425) / 0.155 + 20.0, papan = floor(lintang), acak = fract(sin(papan * 91.7) * 437.5); vec2 u0 = vec2(vA.y > 0.5 ? vL.y : vL.x, lintang * 0.075) / vec2(1.5, 0.98), u = vec2(u0.x + acak * 7.0, (floor(acak * 13.0) + 0.10 + 0.80 * fract(lintang)) / 13.0);
  w = textureGrad(tW, u, dFdx(u0), dFdy(u0)).rgb; h = dot(w, vec3(0.33)); w = mix(vec3(h), w, 0.55) * vec3(1.55, 1.52, 1.45) * (0.75 + 0.5 * acak); lumut = smoothstep(0.58, 0.80, derau(vP.xz * 9.0) * 0.55 + derau(vP.zy * 23.0) * 0.45) * (0.25 + 0.5 * vA.y);
#else
  vec3 b = pow(abs(vNl), vec3(4.0)); b /= b.x + b.y + b.z; vec3 q = vL / 0.55; w = texture(tW, q.zy).rgb * b.x + texture(tW, q.xz + 0.3).rgb * b.y + texture(tW, q.xy + 0.6).rgb * b.z; h = dot(w, vec3(0.33)); w = mix(vec3(h), w, 0.35) * 1.25 + 0.035; w *= 0.72 + 0.55 * derau(vec2(vL.x + vL.z, vL.y) * 160.0); w *= 0.70 + 0.5 * derau(vec2(atan(vNl.x, vNl.z) * 3.0, vL.y * 2.2)); lumut = smoothstep(0.42, 0.75, derau(vP.xz * 8.0 + vP.y * 5.0) * 0.6 + derau(vP.zx * 27.0) * 0.25 + 0.42 * max(n.y, 0.0) + 0.25 * exp(-vL.y * 5.0) - 0.14);
#endif
  vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1); n = normalize(abs(det) * n - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2) * 0.05); // tonjolan halus dari terang gelap teksturnya
  w = mix(w, vec3(0.10, 0.125, 0.035) * (0.7 + 1.4 * h), lumut * 0.85); float ao = mix(0.16, 1.0, clamp(vA.x * 1.35, 0.0, 1.0)); vec3 r = reflect(-v, n); float f = 0.03 + 0.30 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  warna = vec4(kabut((w * (terima(vV, n) + 0.05) + f * terima(vV, r) * 0.5 * (1.0 - lumut)) * ao * pantul(vV), jauh, vP.y), 1.0);
}`;

// ---- langit putih berawan
const VS_LANGIT = 'in vec3 position; out vec3 vA; void main() { vA = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; }';
const FS_LANGIT = 'uniform sampler2D tL; in vec3 vA; void main() { vec3 a = normalize(vA); vec2 u = vec2(atan(a.x, -a.z) / 6.28318 + 0.5, clamp(asin(a.y) / 1.5708, 0.004, 0.996)); vec3 c = textureLod(tL, u, 0.0).rgb; float g = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(g), c, 0.45); c = 0.80 + 0.55 * c; warna = vec4(mix(uKabut * 1.12, c, smoothstep(-0.02, 0.35, a.y)), 1.0); }';

// ---- kelopak yang sedang jatuh
const VS_JATUH = /* glsl */ `
in vec3 position; in vec4 aA; out vec3 vP, vN; out vec4 vV; out vec2 vU;
void main() {
  float t = uT * (0.42 + 0.25 * aA.w) + aA.y * 7.0; vec3 o = vec3(aA.x * 16.0 + 0.7 * sin(t * 0.9 + aA.z * 40.0) + uT * 0.12, 6.0 - mod(t, 6.4), aA.z * 16.0 + 0.5 * cos(t * 0.7 + aA.x * 30.0)); o.xz = cameraPosition.xz + mod(o.xz - cameraPosition.xz + 8.0, 16.0) - 8.0;
  float a = t * 2.2 + aA.w * 20.0, b = t * 1.5 + aA.x * 20.0; mat3 R = mat3(cos(a), 0, -sin(a), 0, 1, 0, sin(a), 0, cos(a)) * mat3(1, 0, 0, 0, cos(b), sin(b), 0, -sin(b), cos(b)); vP = o + R * position * 0.0135; vN = R * vec3(0, 0, 1); vU = position.xy; vV = volume(vP); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}`;
const FS_JATUH = 'in vec3 vP, vN; in vec4 vV; in vec2 vU; void main() { vec3 v = cameraPosition - vP; float j = length(v); vec3 n = normalize(vN); vec3 w = mix(vec3(0.80, 0.50, 0.58), vec3(0.90, 0.80, 0.83), smoothstep(-0.5, 0.2, vU.y)); warna = vec4(kabut(w * (terima(vV, n) + terima(vV, -n)) * 0.62, j, vP.y), 1.0); }';

const pentas = new T.Scene(), kamera = new T.PerspectiveCamera(52, 1, 0.06, 220);
const layar = new T.WebGLRenderTarget(4, 4, { format: T.RGBFormat, type: T.UnsignedInt101111Type, samples: 4 }), akhir = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: layar.texture }, uPx: { value: new T.Vector2() } },
  vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: /* glsl */ `uniform sampler2D t; uniform vec2 uPx; varying vec2 u;
  void main() {
    vec3 c = texture2D(t, u).rgb, s = texture2D(t, u + vec2(uPx.x, 0)).rgb + texture2D(t, u - vec2(uPx.x, 0)).rgb + texture2D(t, u + vec2(0, uPx.y)).rgb + texture2D(t, u - vec2(0, uPx.y)).rgb; c = max(c + (c - s * 0.25) * 0.22, 0.0);
    vec2 d = u - 0.5; c *= 1.0 - 0.28 * dot(d, d); gl_FragColor = vec4(c * 2.5, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    vec3 w = gl_FragColor.rgb; float g = dot(w, vec3(0.3, 0.59, 0.11)); w = mix(vec3(g), w, 1.36); w = pow(max(w, 0.0), vec3(1.34)) * 1.06; w = mix(w, w * w * (3.0 - 2.0 * w), 0.50); w += vec3(-0.004, 0.0, 0.006) * (1.0 - g); gl_FragColor.rgb = w;
  }` })), pentasAkhir = new T.Scene().add(akhir), kamAkhir = new T.Camera();

const berdiri = { x: 0, z: 0, putar: 0, angguk: 0.02 }, tekan = new Set(); let tinggiTanah = () => 0, jalurX = () => 0, pohon = [], siap = false;
let tajam = 1.5;
function ukur() { const w = W, h = H, r = Math.min(DPR, tajam); gambar.setPixelRatio(r); gambar.setSize(w, h, false); layar.setSize(Math.round(w * r), Math.round(h * r)); akhir.material.uniforms.uPx.value.set(1 / (w * r), 1 / (h * r)); kamera.aspect = w / h; kamera.updateProjectionMatrix(); }

async function siapkan() {
  const [M, B, R, C, tek] = await Promise.all([ambil('petak.json'), ambil('petak.bin'), ambil('petak-rumput.json'), ambil('petak-rumput.bin'), Promise.all(GAMBAR.map((k) => muatTek(`petak-${k}.webp`, !k.endsWith('_n'), ULANG.test(k)).then((t) => [k, t]))).then(Object.fromEntries)]);
  const V = M.volume, vol = new T.Data3DTexture(isi(M, B, 'cahaya'), ...V.n); vol.minFilter = vol.magFilter = T.LinearFilter; vol.unpackAlignment = 1; vol.needsUpdate = true; uni.tCahaya.value = vol; uni.uAsal.value.set(V.asal[0], -V.asal[2], V.asal[1]); uni.uUkur.value.set(...V.n.map((n) => n * V.g));
  // tanah
  const [nx, ny] = M.tanah, tz = isi(M, B, 'tz'), G = new T.BufferGeometry(), idx = []; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; idx.push(a, a + 1, a + nx + 1, a, a + nx + 1, a + nx); } G.setAttribute('position', new T.BufferAttribute(tz, 3)); G.setIndex(idx); G.computeVertexNormals();
  const [pw, ph, ...kotak] = M.petaUkuran, peta = new T.DataTexture(isi(R, C, 'peta'), pw, ph); peta.minFilter = peta.magFilter = T.LinearFilter; peta.needsUpdate = true;
  const u = Object.fromEntries(['Jalan', 'Tepi', 'Hamparan', 'Gugur'].flatMap((k) => [['t' + k, { value: tek[k.toLowerCase()] }], ['t' + k + 'N', { value: tek[k.toLowerCase() + '_n'] }]])), tanah = new T.Mesh(G, bahan(VS_TANAH, FS_TANAH, { ...u, tPeta: { value: peta }, uPeta: { value: new T.Vector4(...kotak) } })); tanah.renderOrder = 5; pentas.add(tanah); // paling akhir, supaya yang tertutup rumput tidak ikut dihitung
  const baris = (z) => Math.min(ny - 2, Math.max(0, ((-z + 13) / 80) * (ny - 1))); // baris kisi tanah berjarak tetap
  tinggiTanah = (x, z) => { const j = baris(z), a = Math.floor(j) * nx, f = j - Math.floor(j); let i = 0; while (i < nx - 2 && tz[(a + i + 1) * 3] < x) i++; const g = Math.min(1, Math.max(0, (x - tz[(a + i) * 3]) / (tz[(a + i + 1) * 3] - tz[(a + i) * 3]))), y = (k) => tz[(k + i) * 3 + 1] * (1 - g) + tz[(k + i + 1) * 3 + 1] * g; return y(a) * (1 - f) + y(a + nx) * f; };
  jalurX = (z) => tz[(Math.round(baris(z)) * nx + (nx - 1) / 2) * 3];
  // pohon
  const kulit = bahan(VS_KULIT, FS_KULIT, { tW: { value: tek.kulit }, tN: { value: tek.kulit_n }, tLumut: { value: tek.lumut }, uDasar: { value: 0 } }), sudut = new T.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2);
  const model = [0, 1, 2, 3].map((i) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(isi(M, B, `k${i}p`), 4, true)); g.setAttribute('normal', new T.BufferAttribute(isi(M, B, `k${i}n`), 4, true)); g.setAttribute('uv', new T.BufferAttribute(isi(M, B, `k${i}u`), 2, true)); g.setIndex(new T.BufferAttribute(isi(M, B, `k${i}i`), 1)); const a = isi(M, B, `r${i}a`); const d = new T.BufferGeometry(); d.setAttribute('position', new T.BufferAttribute(isi(M, B, `b${i}p`), 4, true)); d.setAttribute('normal', new T.BufferAttribute(isi(M, B, `b${i}n`), 4, true)); d.setIndex(new T.BufferAttribute(isi(M, B, `b${i}i`), 1)); return { g, d, n: a.length / 4, a: new T.InstancedBufferAttribute(a, 4, true), b: new T.InstancedBufferAttribute(isi(M, B, `r${i}b`), 4, true), t: new T.InstancedBufferAttribute(isi(M, B, `r${i}t`), 1), besar: M[`k${i}b`] }; });
  const bola = new T.Sphere(new T.Vector3(0, 3, 0), 7), dasarR = bahan(VS_RUMPUN, FS_RUMPUN, { ...bahanRumpun(tek.sakura, tek.sakura_n), uBaris: { value: 4 }, uBulat: { value: 0 }, uKilap: { value: 0 }, uRona: { value: new T.Vector4(1.68, 1.59, 1.80, 0.92) } }, { side: T.DoubleSide, alphaToCoverage: true });
  pohon = M.letak.map(([m, x, y, z, putar, sk]) => { const o = model[m], P = new T.Group(); P.position.set(x, z, -y); P.rotation.y = putar; P.scale.setScalar(sk); const gb = o.g.clone(); gb.boundingSphere = bola; const kb = kulit.clone(); Object.assign(kb.uniforms, kulit.uniforms, { uDasar: { value: z } }); const batang = new T.Mesh(gb, kb), kd = kb.clone(); Object.assign(kd.uniforms, kb.uniforms); kd.defines = { TIGA_SISI: 1 }; const gd = o.d.clone(); gd.boundingSphere = bola; const dekat = new T.Mesh(gd, kd);
    const gr = new T.InstancedBufferGeometry(); gr.setAttribute('position', sudut); gr.setIndex([0, 1, 2, 0, 2, 3]); gr.setAttribute('aA', o.a); gr.setAttribute('aB', o.b); gr.setAttribute('aT', o.t); gr.boundingSphere = bola; const mr = dasarR.clone(); mr.uniforms = { ...dasarR.uniforms, uBagian: { value: 1 }, uBesar: { value: 1 }, uJumlah: { value: o.n }, uTengah: { value: new T.Vector3(x, z + 2.4, -y) } };
    const rumpun = new T.Mesh(gr, mr); rumpun.renderOrder = 1; P.add(batang, dekat, rumpun); pentas.add(P); return { P, batang, dekat, rumpun, n: o.n, besar: o.besar, penuh: gb.index.count }; });
  // pepohonan hijau di latar dan semak azalea yang dipangkas bulat
  const hijau = (m, x, y, z, putar, sk, n, tengah, bulat, rona) => { const o = model[m], g = new T.InstancedBufferGeometry(); g.setAttribute('position', sudut); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aA', o.a); g.setAttribute('aB', o.b); g.setAttribute('aT', o.t); g.boundingSphere = bola; g.instanceCount = Math.min(n, o.n); const q = dasarR.clone(); q.uniforms = { ...dasarR.uniforms, ...bahanRumpun(tek.hijauan, tek.hijauan_n), uBaris: { value: 2 }, uKilap: { value: 1 }, uBulat: { value: bulat }, uRona: { value: rona }, uBagian: { value: 2 }, uJumlah: { value: o.n }, uBesar: { value: Math.pow(g.instanceCount / o.n, -0.44) }, uTengah: { value: new T.Vector3(x, z + tengah, -y) } }; const p = new T.Mesh(g, q); p.renderOrder = 2; p.position.set(x, z, -y); p.rotation.y = putar; p.scale.setScalar(sk); pentas.add(p); return p; };
  { const a = isi(M, B, 'r4a'); model[4] = { n: a.length / 4, a: new T.InstancedBufferAttribute(a, 4, true), b: new T.InstancedBufferAttribute(isi(M, B, 'r4b'), 4, true), t: new T.InstancedBufferAttribute(isi(M, B, 'r4t'), 1) }; }
  const ronaL = new T.Vector4(1.5, 1.5, 1.5, 0.85), ronaS = new T.Vector4(2.1, 2.4, 1.2, 1.1), ronaP = new T.Vector4(1.25, 1.55, 1.0, 1.0), uLatar = new T.InstancedBufferAttribute(Uint8Array.from({ length: 3000 }, (_, i) => i & 1), 1); for (const [m, x, y, z, p, s] of M.latar) { hijau(m, x, y, z, p, s, 330, 3, 0, ronaL).geometry.setAttribute('aT', uLatar); const b = new T.Mesh(model[m].g, kulit); b.position.set(x, z, -y); b.rotation.y = p; b.scale.setScalar(s); pentas.add(b); } model.slice(0, 4).forEach((o) => o.g.setDrawRange(0, 12000)); for (const [x, y, z, p, k] of M.semak) semak.push(hijau(4, x, y, z, p, k, 999, 0.1 * k, 0.5 * k, ronaS)); for (const [x, y, z, p, k] of M.pagar) hijau(4, x, y, z, p, k, 150, 0.1 * k, 0.5 * k, ronaP);
  // rumput, dipotong per 6 meter supaya yang di luar pandangan tidak ikut digambar
  const tekR = Object.fromEntries(['b', 'c', 'd', 'w'].map((k) => [k, tek['daun-' + k]])), WARNA = { b: [1.2, 1.3, 0.85], c: [1.05, 1.15, 0.9], d: [1.05, 1.15, 0.9], w: [1.1, 1.2, 0.9] }, JAUH = { b: 9, c: 14, d: 13, w: 10 };
  for (const [t, k, tinggi] of R.kelompok) { const a = isi(R, C, k + 'a'), b = isi(R, C, k + 'b'), pos = new T.BufferAttribute(isi(R, C, k + 'p'), 3), nor = new T.BufferAttribute(isi(R, C, k + 'n'), 4, true), uv = new T.BufferAttribute(isi(R, C, k + 'u'), 2, true), id = new T.BufferAttribute(isi(R, C, k + 'i'), 1), mat = bahan(VS_RUMPUT, FS_RUMPUT, { tW: { value: tekR[t] }, uTinggi: { value: tinggi }, uJauh: { value: JAUH[t] }, uWarna: { value: new T.Vector3(...WARNA[t]) } }, { side: T.DoubleSide, alphaToCoverage: true });
    for (let i = 0, n = a.length / 4; i < n;) { const z0 = a[i * 4 + 2]; let j = i; while (j < n && z0 - a[j * 4 + 2] < 6) j++; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('uv', uv); g.setIndex(id); g.setAttribute('aA', new T.InstancedBufferAttribute(a.subarray(i * 4, j * 4), 4)); g.setAttribute('aB', new T.InstancedBufferAttribute(b.subarray(i * 4, j * 4), 4)); g.instanceCount = j - i; g.boundingSphere = new T.Sphere(new T.Vector3(jalurX(z0 - 3), 0.3, z0 - 3), 7); const o = new T.Mesh(g, mat); o.userData.jauh = JAUH[t]; o.userData.z = z0 - 3; pentas.add(o); rumput.push(o); i = j; } }
  for (const [ka, kb, vs, t, jauh, lain] of [['Ra', 'Rb', VS_RUMPUT2, 'rumpun', 34, {}], ['Fa', 'Fb', VS_BUNGA, 'bunga', 44, { defines: { BUNGA: 1 } }]]) { const a = isi(R, C, ka), b = isi(R, C, kb), mat = bahan(vs, FS_RUMPUT2, bahanRumpun(tek[t], tek[t + '_n']), { side: T.DoubleSide, alphaToCoverage: true, ...lain });
    for (let i = 0, n = a.length / 4; i < n;) { const z0 = a[i * 4 + 2]; let j = i; while (j < n && z0 - a[j * 4 + 2] < 4) j++; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', sudut); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aA', new T.InstancedBufferAttribute(a.subarray(i * 4, j * 4), 4)); g.setAttribute('aB', new T.InstancedBufferAttribute(b.subarray(i * 4, j * 4), 4)); g.instanceCount = j - i; g.boundingSphere = new T.Sphere(new T.Vector3(jalurX(z0 - 2), 0.3, z0 - 2), 11); const o = new T.Mesh(g, mat); o.userData.jauh = jauh; o.userData.z = z0 - 2; o.renderOrder = 3; pentas.add(o); rumput.push(o); i = j; } }
  for (const [k, x, y, z, putar] of M.benda) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(isi(R, C, k + 'p'), 4, true)); g.setAttribute('normal', new T.BufferAttribute(isi(R, C, k + 'n'), 4, true)); g.setIndex(new T.BufferAttribute(isi(R, C, k + 'i'), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.5, 0), 1.1); const o = new T.Mesh(g, bahan(VS_BENDA, FS_BENDA, { tW: { value: k === 'bangku' ? tek.kayu : tek.lumut } }, k === 'bangku' ? { defines: { KAYU: 1 } } : {})); o.position.set(x, z, -y); o.rotation.y = putar; pentas.add(o); }
  const langit = new T.Mesh(new T.SphereGeometry(1, 48, 24), bahan(VS_LANGIT, FS_LANGIT, { tL: { value: tek.langit } }, { side: T.BackSide, depthWrite: false })); langit.frustumCulled = false; langit.renderOrder = 9; pentas.add(langit);
  const nj = tenang ? 60 : 320, gj = new T.InstancedBufferGeometry(); gj.setAttribute('position', new T.BufferAttribute(new Float32Array([0, -0.55, 0.1, -0.34, -0.1, 0.12, 0, -0.1, 0, 0.34, -0.1, 0.12, -0.36, 0.3, 0.16, 0, 0.36, 0.06, 0.36, 0.3, 0.16]), 3)); gj.setIndex([0, 2, 1, 0, 3, 2, 1, 2, 4, 2, 5, 4, 2, 3, 6, 2, 6, 5]); gj.setAttribute('aA', new T.InstancedBufferAttribute(Float32Array.from({ length: nj * 4 }, Math.random), 4)); const jatuh = new T.Mesh(gj, bahan(VS_JATUH, FS_JATUH, {}, { side: T.DoubleSide })); jatuh.frustumCulled = false; pentas.add(jatuh);
  berdiri.z = -(+(cari.get('y') || 0)); berdiri.x = jalurX(berdiri.z) + +(cari.get('x') || 0); berdiri.putar = +(cari.get('p') || 0); berdiri.angguk = +(cari.get('a') || 0.02); siap = true;
}
const rumput = [], semak = [], bagian = (d) => Math.min(1, Math.max(0.16, 1.18 - d * 0.045));
function atur(dt) { // jalan dan pandangan
  const maju = (tekan.has('KeyW') || tekan.has('ArrowUp') || tekan.has('jalan') ? 1 : 0) - (tekan.has('KeyS') || tekan.has('ArrowDown') ? 1 : 0), samping = (tekan.has('KeyD') ? 1 : 0) - (tekan.has('KeyA') ? 1 : 0); berdiri.putar += ((tekan.has('ArrowLeft') ? 1 : 0) - (tekan.has('ArrowRight') ? 1 : 0)) * dt * 1.2;
  const s = Math.sin(berdiri.putar), c = Math.cos(berdiri.putar), l = dt * 1.35; berdiri.z = Math.min(5, Math.max(-31, berdiri.z - (maju * c + samping * s) * l)); berdiri.x += (-maju * s + samping * c) * l; const j = jalurX(berdiri.z); berdiri.x = Math.min(j + 1.9, Math.max(j - 1.9, berdiri.x));
  kamera.position.set(berdiri.x, tinggiTanah(berdiri.x, berdiri.z) + +(cari.get('t') || 1.56), berdiri.z); kamera.rotation.set(berdiri.angguk, berdiri.putar, 0, 'YXZ'); kamera.updateMatrixWorld();
  for (const p of pohon) { const d = p.P.position.distanceTo(kamera.position), f = bagian(d); p.rumpun.material.uniforms.uBagian.value = f + 0.0715; p.rumpun.geometry.instanceCount = Math.min(p.n, Math.ceil(p.n * (f + 0.0715))); p.rumpun.material.uniforms.uBesar.value = Math.pow(f, -0.44); const dk = d < 13; p.dekat.visible = dk; const n = dk ? p.besar + (p.penuh - p.besar) * Math.min(1, (13 - d) / 7) : p.besar * Math.min(1, Math.max(0.42, 1.416 - d * 0.032)), awal = dk ? 3900 : 0; p.batang.geometry.setDrawRange(awal, Math.floor(n / 3) * 3 - awal); } // ranting terhalus ada di ujung daftar, jadi berkurang satu per satu di balik bunganya
  for (const o of semak) { const f = Math.min(1, Math.max(0.2, 1.25 - o.position.distanceTo(kamera.position) * 0.075)); o.geometry.instanceCount = Math.ceil(o.material.uniforms.uJumlah.value * f); o.material.uniforms.uBesar.value = Math.pow(f, -0.44); }
  for (const o of rumput) o.visible = Math.abs(o.userData.z - kamera.position.z) < o.userData.jauh + 3;
}
function lukis() { gambar.info.reset(); gambar.setRenderTarget(layar); gambar.render(pentas, kamera); gambar.setRenderTarget(null); gambar.render(pentasAkhir, kamAkhir); }
// Lama satu gambar sampai kartu grafisnya benar-benar selesai, dalam milidetik (seperempat tercepat dari n kali)
function biaya(n) { const gl = gambar.getContext(), px = new Uint8Array(4), w = []; for (let i = 0; i < n; i++) { const t = performance.now(); lukis(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); w.push(performance.now() - t); } return w.sort((a, b) => a - b)[n >> 2]; } // program lain hanya bisa menambah waktu, jadi yang tercepat paling jujur
function pilihTajam() { // dicoba dulu di balik tulisan pembuka: setajam mungkin asalkan masih sekitar 60 gambar per detik
  for (tajam of [1.5, 1.25, 1]) { ukur(); if (tajam <= DPR && biaya(7) < 13) break; }
}
let lambat = 0, batas = 90;
function jagaTajam(dt) { // kalau perangkatnya kepanasan di tengah jalan
  lambat = Math.max(0, lambat + (dt > 0.0215 ? 1 : -2)); if (lambat < batas || tajam <= 0.75) return; lambat = 0;
  if (biaya(3) < 20) { batas = 1800; return; } // gambarnya ringan, jadi perambannya yang membatasi (Safari di Mode Daya Rendah: 30 per detik) dan mengaburkan gambar tidak menolong
  tajam -= 0.25; ukur();
}
let lalu = 0;
function bingkai(t) { const dt = Math.min(0.05, (t - lalu) / 1000); lalu = t; if (!cari.has('r')) jagaTajam(dt); if (!diam) uni.uT.value += tenang ? dt * 0.25 : dt; atur(dt); lukis(); }
// Pesan dari halaman: ukuran layar, tombol yang ditekan, dan arah menoleh
export function terima(p) {
  if (p.j === 'ukur') { ({ w: W, h: H, dpr: DPR } = p); ukur(); }
  else if (p.j === 'tekan') { if (p.ya) tekan.add(p.k); else tekan.delete(p.k); }
  else if (p.j === 'lepas') tekan.clear();
  else if (p.j === 'toleh') { berdiri.putar += p.x * 0.0032; berdiri.angguk = Math.min(1.35, Math.max(-1.2, berdiri.angguk + p.y * 0.0032)); }
}
export async function mulai(awal) {
  ({ w: W, h: H, dpr: DPR, tenang } = awal); cari = new URLSearchParams(awal.alamat); diam = cari.has('diam'); tajam = +(cari.get('r') || 1.5);
  gambar = new T.WebGLRenderer({ canvas: awal.kanvas, antialias: false, powerPreference: 'high-performance' });
  gambar.toneMapping = T.AgXToneMapping; gambar.toneMappingExposure = 1; gambar.info.autoReset = false; gambar.setOpaqueSort((a, b) => a.renderOrder - b.renderOrder || a.z - b.z); // yang dekat dulu, supaya yang tertutup tidak dihitung
  if (!gambar.extensions.has('EXT_color_buffer_float')) Object.assign(layar.texture, { format: T.RGBAFormat, type: T.HalfFloatType });
  ukur(); await siapkan(); atur(0); lukis(); if (!cari.has('r')) pilihTajam();
  gambar.setAnimationLoop(bingkai); self.petak = { tajam: () => tajam, lukis, atur, pentas, gambar, kamera, berdiri, uni, layar, pohon, rumput, siap: () => siap };
}
if (!self.document) self.onmessage = ({ data }) => { if (data.kanvas) mulai(data).then(() => self.postMessage('siap'), (e) => self.postMessage(String(e?.stack || e))); else terima(data); };
