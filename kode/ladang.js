// Padang bunga. Puluhan ribu tanaman ditaruh sekali di awal; datanya disimpan di satu tekstur.
// Tiap bingkai, JS hanya memilih petak yang terlihat dan tingkat detailnya; bentuk, angin, mekar, dan sibakan dihitung kartu grafis.
import * as THREE from '../pustaka/three.module.js';
import { AX, AZ, LUAS, tertutup, rapatPeta, warnaDi, namaDi, tutupDi, tinggi, jalur, WARNA, acak, klem, ss, lerp, isiLarik } from './dunia.js';
import { bahan, uC, pitaTingkat, naik, turun } from './cahaya.js';
import { RAKIT, helaiRumput } from './tanaman.js';
import { Layar } from './gambar.js';

const SEL = 4, KOTAK = LUAS / SEL;
export const CADANGAN = 600; // paling banyak 1024: satu baris tekstur
const TABUR = { // jarak antar tanaman (m), tinggi (m), ukuran kuntum, batas tiap tingkat detail (m), dan sisa tanaman di kejauhan
  mawar: { jarak: 1.12, tg: [0.92, 1.22], besar: [0.94, 1.1], batas: [1.7, 3.2, 7, 18, 34], tipis: 1, lentur: 0.45 },
  tulip: { jarak: 0.172, tg: [0.36, 0.52], besar: [0.92, 1.16], batas: [1.15, 2.2, 4.6, 9.5, 19], tipis: 0.30, lentur: 1 },
  kosmos: { jarak: 0.255, tg: [0.54, 0.84], besar: [0.92, 1.14], batas: [1.2, 2.4, 5, 10.5, 21], tipis: 0.32, lentur: 1.15 },
  lavender: { jarak: 0.29, tg: [0.50, 0.64], besar: [1, 1], batas: [1.2, 2.6, 5.5, 12, 24], tipis: 0.45, lentur: 0.8 },
  margerit: { jarak: 0.27, tg: [0.25, 0.40], besar: [0.9, 1.15], batas: [1.0, 2.0, 4.2, 8.5, 17], tipis: 0.32, lentur: 0.9 },
  karpet: { jarak: 0.265, tg: [0.088, 0.118], besar: [0.94, 1.14], batas: [1.1, 2.2, 5, 12, 27], tipis: 0.42, lentur: 0.25 },
};
const DAUN = { mawar: [[0.050, 0.105, 0.035], [0.090, 0.165, 0.050]], tulip: [[0.085, 0.170, 0.075], [0.150, 0.250, 0.105]], kosmos: [[0.085, 0.175, 0.040], [0.160, 0.275, 0.070]], lavender: [[0.150, 0.200, 0.130], [0.235, 0.290, 0.185]], margerit: [[0.060, 0.130, 0.030], [0.120, 0.215, 0.050]], karpet: [[0.055, 0.120, 0.028], [0.110, 0.200, 0.050]] };
const NOMOR = { tulip: 0, kosmos: 1, margerit: 2, karpet: 3, mawar: 4, lavender: 5 };

const V_TANAM = /* glsl */ `
attribute float iNo; attribute vec4 aA, aPusat; uniform highp sampler2D uTanam; uniform float uLentur, uTipis, uSisa; varying vec4 vA; varying vec3 vWr, vSel; varying vec2 vX, vNy;
#ifdef RINCI
attribute vec3 p1, p2, p3, n1, n2, n3; attribute vec4 aF, aB, aSumbu;
vec3 putarQ(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 bobot(float b) { if (b < .35) { float t = b / .35; return vec4(1. - t, t, 0., 0.); } if (b < .68) { float t = (b - .35) / .33; return vec4(0., 1. - t, t, 0.); } float t = min(1., (b - .68) / .32); return vec4(0., 0., 1. - t, t); }
#endif
vec3 putarY(float a, vec3 v) { float c = cos(a), s = sin(a); return vec3(v.x * c + v.z * s, v.y, v.z * c - v.x * s); }
`;
export const V_ISI = /* glsl */ `
int no = int(iNo + .5); ivec2 al = ivec2((no & 1023) * 2, no >> 10); vec4 ta = texelFetch(uTanam, al, 0), tb = texelFetch(uTanam, al + ivec2(1, 0), 0);
float biji = fract(tb.y), yaw = floor(tb.y) * .0245437, tg = ta.w, jr = distance(ta.xz, uAsal), dk = distance(ta.xz, uDiri.xz);
// Seberapa utuh tanaman ini digambar pada tingkat ini. Goyangan kecil per tanaman membuat sepetak bunga tidak berganti serentak
#ifdef BY
float pd = pita(dk * (1. + .12 * (fract(biji * 43.7) - .5)));
#else
float pd = pita(dk * uZoom * (1. + .12 * (fract(biji * 43.7) - .5)));
#endif
pd *= smoothstep(0., .16, mix(1., uSisa, clamp((dk - 14.) * .02, 0., 1.)) / uBeban + .16 - biji); // di kejauhan tanamannya lebih jarang; yang tersisih menyusut pelan-pelan
if (pd <= 0.) { gl_Position = vec4(0., 0., 2., 1.); return; }
#ifdef KALUNG
float mk = tb.w;
#else
float mk = tb.w >= 2. ? smoothstep(tb.w - 2., tb.w - 1.95, uNama) : tb.w < 0. ? smoothstep(-tb.w, .08 - tb.w, uHati) : smoothstep(0., 1., (uGelombang - jr - fract(biji * 31.7) * 3.) / (2.2 + 2. * fract(biji * 57.3)));
#endif
float bs = tb.z * (1. + uTipis * smoothstep(14., 64., dk)) * (1. + .16 * sin(3.1416 * mk) + .22 * exp(-pow((uSapu - jr - 1.) * .5, 2.))), hh; vec3 lok, q = vec3(0.), nl;
#ifdef RINCI
if (aPusat.w > 0.) {
  float kap = floor(aPusat.w * .1) * .1, w = mod(aPusat.w, 10.); vec4 bw = bobot(mix(.03 + .10 * fract(biji * 91.7), .80 + .20 * fract(biji * 13.3), mk) * kap);
  q = putarQ(aSumbu, position * bw.x + p1 * bw.y + p2 * bw.z + p3 * bw.w) * w * bs * mix(.70, 1., mk) * pd; nl = putarQ(aSumbu, normal * bw.x + n1 * bw.y + n2 * bw.z + n3 * bw.w); lok = aPusat.xyz * tg; hh = aPusat.y; vSel = vec3(dot(aF, bw), dot(aB, bw), 1.);
} else { lok = mix(aPusat.xyz, position, pd) * tg; nl = normal; hh = position.y; vSel = vec3(aF.x, aF.x, 0.); }
#else
if (aPusat.w > 0.) { q = (position - aPusat.xyz) * tg * bs * mix(.42, 1., mk) * pd; lok = aPusat.xyz * tg; hh = aPusat.y; vSel = vec3(vec2(aPusat.w - 1.), 1.); } else { lok = mix(aPusat.xyz, position, pd) * tg; hh = position.y; vSel = vec3(vec2(-aPusat.w), 0.); } nl = normal;
#endif
lok = putarY(yaw, lok); q = putarY(yaw, q); nl = putarY(yaw, nl);
#if JENIS == 3
lok.y += .07 * smoothstep(9., 26., dk); // jala tanah di kejauhan lebih kasar; diangkat sedikit supaya tidak terbenam
#endif
vec2 tk = angin(ta.xz, biji) * uLentur; float kena = clamp(dot(tk, uAngin) / (.275 * uLentur), 0., 1.) * smoothstep(8., 24., dk); // seberapa kena embusan: di kejauhan terlihat sebagai gelombang terang di padang
tk += (ta.xz - uAsal) / max(jr, .5) * exp(-pow((uSapu - jr) * .55, 2.)) * .42 * uLentur;
#ifdef DEKAT
tk += tersibak(ta.xz) * uLentur;
#endif
#if JENIS == 3
vec2 lr = (vec2(tinggi(ta.xz + vec2(.5, 0.)), tinggi(ta.xz + vec2(0., .5))) - ta.y - .006) * 2.; lok.y += dot(lr, lok.xz + q.xz); nl = normalize(nl - vec3(lr.x, 0., lr.y) * .8); // rumpun mengikuti kemiringan lereng
#endif
float f = clamp(hh, 0., 1.15), g = f * (.25 + .75 * f), tt = dot(tk, tk);
q += (vec3(tk.x, 0., tk.y) * q.y - vec3(0., 1., 0.) * dot(q.xz, tk)) * f * 1.3;
P = ta.xyz + lok + q + vec3(tk.x, -tt * .5, tk.y) * tg * g / (1. + tt * .4); Nw = nl; vA = aA; vWr = tb.x < 0. ? vec3(1.) : pow(vec3(floor(tb.x / 65536.), floor(mod(tb.x, 65536.) / 256.), mod(tb.x, 256.)) / 255., vec3(2.2)); vX = vec2(biji, mk); 
#ifdef KALUNG
vNy = vec2(0., mk * uMalam * .30 + riakan(ta.xz));
#else
vNy = vec2(tb.w >= 2. ? uMalam * mk * (.5 + 1.1 * exp(-pow((fract(uWaktu * .055) * 1.4 - .2 - tb.w + 2.) * 7., 2.))) : tb.w < 0. ? uMalam * mk * mix(.28, 1.2, smoothstep(5., 40., dk)) : 0., riakan(ta.xz)); // huruf menyala, cahayanya berjalan mengikuti arah menulis
#endif
`;
const F_TANAM = /* glsl */ `
uniform sampler2D tKelopak, tDaun; uniform vec3 uDaunA, uDaunB; varying vec4 vA; varying vec3 vWr, vSel; varying vec2 vX, vNy;
vec3 kelopak(vec3 w, vec3 tx, float ac) {
  float u = vA.x * 2. - 1., q = abs(u), v = vA.y, s = vA.z; vec3 tua = pow(w, vec3(1.9)) * .92, tepi = mix(w, vec3(1.), .42 * smoothstep(.12, .60, dot(w, vec3(.3, .59, .11)))), c;
#if JENIS == 0
  c = mix(tua, w, smoothstep(0., 1., q * .75 + (1. - s) * .15 + smoothstep(.5, 1., v) * .4)); c = mix(c, tepi, smoothstep(.55, 1., max(q * q * .85, v)) * .45); c = mix(c, vec3(.90, .86, .50), (1. - smoothstep(.02, .22, v)) * .65);
#elif JENIS == 1
  c = mix(tua, w, smoothstep(.02, .62, v + (tx.r - .5) * .5)); c = mix(c, tepi, smoothstep(.62, 1., v) * .40); c *= 1. - .10 * smoothstep(.2, .0, abs(fract(u * 3.5 + .5) - .5)) * (1. - v * .6);
#elif JENIS == 2
  c = mix(vec3(.80, .82, .58), w * vec3(.98, .97, .94), smoothstep(.0, .30, v)); c *= 1. - .10 * smoothstep(.14, .0, abs(q - .42));
#elif JENIS == 3
  c = mix(w, tepi, smoothstep(.45, 1., v) * .35); c = mix(c, tua * vec3(.85, .55, .80), (1. - smoothstep(.16, .36, v)) * .8);
#else
  c = mix(tua, w, smoothstep(.10, .95, v * .42 + s * .82 - .02 + (ac - .5) * .16)); c = mix(c, tepi, smoothstep(.5, 1., max(q * q * .85, v)) * (.15 + .55 * s)); c = mix(c, vec3(.88, .78, .48), (1. - smoothstep(.02, .2, v)) * .5);
#endif
#ifndef TITIK
  float urat = derau(vec2(vA.x * 46. + ac * 9., v * 3.5)) * .6 + derau(vec2(vA.x * 118., v * 7. + ac * 5.)) * .4; c *= .80 + .32 * urat; // urat halus searah kelopaknya
#endif
  c *= (.93 + .14 * fract(vX.x * 71.3 + ac * .6)) * .90; return c * mix(vec3(1.), pow(c, vec3(.55)), clamp((.6 - tx.r) * 1.0, -.35, .8));
}
`;
const F_ISI = /* glsl */ `
float jn = floor(vA.w * 8. + .02), ac = clamp((vA.w * 8. - jn) / .9, 0., 1.); vec3 tx = vec3(.6, .5, .5); sela = DEPAN ? vSel.x : vSel.y;
#ifdef RINCI
if (jn < .5) tx = texture2D(tKelopak, vA.xy).rgb;
#endif
if (jn < .5) { alb = kelopak(vWr, tx, ac); sela = mix(.22, 1., sela); tembus = pow(alb, vec3(1.35)) * 1.2; kilap = .16; tajam = 14.;
#ifdef RINCI
  N = condong(N, vW, vA.xy, (tx.gb - .5) * vec2(.45, .32) * (gl_FrontFacing ? 1. : -1.));
#endif
} else if (jn < 1.5) { alb = mix(vec3(.085, .17, .045), vec3(.20, .27, .10), vA.y * .7 + ac * .3); tembus = alb * .3; }
else if (jn < 2.5) alb = vec3(.10, .045, .075);
else if (jn < 3.5) {
#if JENIS == 1 || JENIS == 2
  float r = 1. - vA.y, th = vA.x * 6.2832, k = .5 + .5 * sin(21. * th + 34. * r) * sin(-13. * th + 34. * r); alb = mix(mix(vec3(.62, .24, .010), vec3(1., .60, .030), k), vec3(.80, .62, .08), smoothstep(.55, .0, r) * .5); sela *= .55 + .45 * k; tembus = alb * .2;
#elif JENIS == 3
  alb = mix(vec3(.85, .62, .12), vWr, .3);
#else
  alb = vec3(.62, .66, .28);
#endif
} else if (jn < 4.5) { alb = mix(uDaunA * 1.1, uDaunB * 1.15, vA.y); tembus = alb * .35; kilap = .10; }
else if (jn < 5.5) { alb = mix(uDaunA, uDaunB, clamp(vA.y * .75 + ac * .35, 0., 1.)) * (.85 + .3 * fract(vX.x * 37.1)); tembus = alb * vec3(1.6, 1.75, .75); kilap = .12; tajam = 20.;
#if defined(RINCI) && JENIS == 0
  float gr = sin(vA.x * 95.) * .5 + sin(vA.x * 41. + 1.) * .5; alb *= 1. + gr * .12; alb = mix(alb, vec3(.25, .33, .15), smoothstep(.44, .5, abs(vA.x - .5)) * .45);
#endif
}
#ifdef RINCI
else if (jn < 6.5) { vec4 d = texture2D(tDaun, vA.xy); if (d.a < .4) discard; alb = d.rgb * mix(vec3(.22, .36, .27), vec3(.36, .45, .28), ac) * mix(.7, 1.15, sela); tembus = alb * vec3(1.7, 2., .7); kilap = .18; tajam = 30.; }
#endif
else { alb = mix(pow(vWr, vec3(1.5)) * .55, mix(vWr, vec3(1.), .12), smoothstep(-.1, 1., vA.y) * (.70 + .3 * ac)) * (.8 + .4 * fract(ac * 7.7 + vX.x)); alb = mix(alb, mix(vWr, vec3(1.), .22), vA.z * .7); alb = mix(alb, vec3(.30, .36, .22), (1. - vX.y) * .6); tembus = alb * .75; }
#ifdef TITIK
alb *= .96 + .16 * kena;
#else
sela *= mix(.34, 1., smoothstep(-.02, .24, vW.y - tinggi(vW.xz))); // makin dekat tanah makin sedikit langit yang terlihat
#endif
#ifdef RINCI
if (jn < .5 || jn > 4.5 && jn < 6.5) { vec2 q = vA.xy * (jn < .5 ? vec2(10., 12.) : jn < 5.5 ? vec2(8., 34.) : vec2(26.)), id = floor(q), o = fract(q) - .5 - (vec2(acak21(id), acak21(id + 7.3)) - .5) * .5; float jr = .08 + .17 * acak21(id + 3.1), e = length(o) / jr;
  if (e < 1. && acak21(id + floor(vX.x * 97.)) > .80) { N = condong(N, vW, vA.xy, o / jr * .9); kasar = .07; kilap = 4.; alb *= .80 + .35 * e; } } // butir embun
#endif
`;

export const AKHIR = 'c += vec3(1., .16, .46) * vNy.x * (.25 + dot(alb, vec3(.6))) + alb * vec3(1., .88, .92) * vNy.y * (jn < .5 || jn > 6.5 || abs(jn - 3.) < .5 ? 3.2 : .8);';
// Bahan satu jenis bunga: dipakai padangnya dan buket di tangan. gambar: { tKelopak, tDaun }
export const bahanBunga = (nama, gambar, { defines, uniforms, kepalaV = '', kepalaF = '', ...lain }) => bahan({ kepalaV: V_TANAM + kepalaV, kepalaF: F_TANAM + kepalaF, f: F_ISI, defines: { JENIS: NOMOR[nama], ...defines }, uniforms: { tKelopak: { value: gambar.tKelopak }, tDaun: { value: gambar.tDaun }, uDaunA: { value: new THREE.Vector3(...DAUN[nama][0]) }, uDaunB: { value: new THREE.Vector3(...DAUN[nama][1]) }, ...uniforms }, ...lain });
// Letak kuntum untuk disentuh: bagian tinggi tanaman, jari-jarinya (m), dan apakah tanamannya habis kalau dipetik
const SENTUH = { tulip: [1.06, 0.045, true], kosmos: [0.95, 0.09, true], margerit: [0.9, 0.08, true], karpet: [1, 0.14, false], mawar: [0.68, 0.40, false], lavender: [0.78, 0.13, false] };

// Arah pandang di bidang tanah: maju (fx, fz) dan lebar kerucutnya (th)
export const kerucut = (diri, aspek) => ({ fx: Math.sin(diri.yaw), fz: -Math.cos(diri.yaw), th: (Math.tan((diri.fov * Math.PI) / 360) * aspek * 1.06) / Math.max(0.5, Math.cos(diri.pitch)) });

export function buatLadang(scene, bentuk, { tKelopak, tDaun, mutu, bayangan }) {
  // ---------- Menabur ----------
  const R = acak(2024), isi = [], jenisnya = {}, terisi = new Set(), kunci = (x, z) => ((x + 200) * 2.2 | 0) * 1000 + ((z + 200) * 2.2 | 0), kepak = (w) => w[0] * 65536 + w[1] * 256 + w[2];
  const terlihat = new Uint8Array(KOTAK * KOTAK), mata = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j < 7) mata.push([2 + i * 19, -8 + j * 19]); for (let c = 0; c < KOTAK * KOTAK; c++) { const x = AX + (c % KOTAK) * SEL + 2, z = AZ + ((c / KOTAK) | 0) * SEL + 2, y = tinggi(x, z) + 0.8; terlihat[c] = mata.some(([mx, mz]) => { const my = tinggi(mx, mz) + 1.6; for (let s = 1; s < 22; s++) { const f = s / 22; if (tinggi(lerp(mx, x, f), lerp(mz, z, f)) > lerp(my, y, f)) return false; } return true; }) ? 1 : 0; }
  let jumlah = 0; for (const [nama, a] of Object.entries(TABUR)) {
    const awal = new Uint32Array(KOTAK * KOTAK + 1), n = Math.round(SEL / a.jarak), langkah = SEL / n, urut = [...Array(n * n).keys()], pangkal = jumlah; let ada = 0;
    for (let c = 0; c < KOTAK * KOTAK; c++) {
      awal[c] = jumlah; const cx = AX + (c % KOTAK) * SEL, cz = AZ + ((c / KOTAK) | 0) * SEL; if (!terlihat[c] || Math.hypot(cx, cz + 10) > (nama === 'karpet' ? 88 : 64)) continue;
      let m = 0; for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) m = Math.max(m, rapatPeta(nama, cx + i, cz + j)); if (m < 0.02) continue; const mula = jumlah;
      for (let k = urut.length - 1; k > 0; k--) { const r = (R() * (k + 1)) | 0; [urut[k], urut[r]] = [urut[r], urut[k]]; }
      for (const u of urut) {
        const x = cx + ((u % n) + 0.5 + (R() - 0.5) * 0.9) * langkah, z = cz + (((u / n) | 0) + 0.5 + (R() - 0.5) * 0.9) * langkah, d = rapatPeta(nama, x, z), huruf = nama === 'karpet' && z < -27 ? namaDi(x, z) : null, dalam = huruf && huruf.jarak < 0, tp = nama === 'karpet' && z > 9 ? tutupDi(x, z) : null, penutup = tp && tp[0] < 0.95; if (!dalam && R() > d) continue; if (mutu < 1 && R() > mutu) continue;
        if (nama === 'mawar') { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) terisi.add(kunci(x + i * 0.4, z + j * 0.4)); } else if (terisi.has(kunci(x, z))) continue;
        const ac = R(), y = tinggi(x, z), j = jalur(x, z), rendah = nama === 'kosmos' ? lerp(0.72, 1, ss(0.8, 2.4, j)) : 1; let w = nama === 'mawar' ? [WARNA.merah, WARNA.putih, WARNA.krem, WARNA.aprikot, WARNA.putih, WARNA.pucat][(R() * 6) | 0] : warnaDi(nama, x, z, ac), sk = a.tg[0] + (a.tg[1] - a.tg[0]) * R(), bs = a.besar[0] + (a.besar[1] - a.besar[0]) * R();
        if (dalam || penutup) sk *= 1.3; if (penutup) w = tp[0] < 0.5 ? WARNA.magenta : WARNA.pink; // huruf sedikit lebih tinggi dari latarnya
        const kejalan = nama === 'kosmos' || nama === 'margerit' ? Math.atan2(-x * 0.03 + 0.4, 1) + (R() + R() - 1) * 2.3 : R() * 6.2832, yaw = Math.floor((((kejalan % 6.2832) + 6.2832) % 6.2832) / 0.0245437);
        R(); isi.push(x, y - 0.006, z, sk * rendah, kepak(w), yaw, bs, dalam ? 2 + huruf.urut : penutup ? -1 - tp[1] : 0); jumlah++; ada++;
      }
      for (let i = mula; i < jumlah; i++) isi[i * 8 + 5] += (i - mula + 0.5) / (jumlah - mula + 0.5); // biji tiap tanaman = urutannya di petak ini (letaknya sudah acak). Yang urutannya terakhir paling dulu tersisih di kejauhan
    }
    awal[KOTAK * KOTAK] = jumlah; jenisnya[nama] = { awal, a, pangkal, ada };
  }
  const cadangan = Math.ceil(jumlah / 1024) * 1024, baris = cadangan / 1024 + 1, data = new Float32Array(2048 * baris * 4); /* baris terakhir: tempat bunga yang tumbuh belakangan (kalung.js). Sebaris sendiri, sebab kiriman sebagian ke tekstur tidak boleh melewati ujung baris */ data.set(isi); const uTanam = new THREE.DataTexture(data, 2048, baris, THREE.RGBAFormat, THREE.FloatType); uTanam.needsUpdate = true;
  // ---------- Benda per jenis, ragam, dan tingkat ----------
  const kelompok = [], urutan = isiLarik(jumlah, (i) => i), DEKAT_BY = [1.8, 3.8, 15.5], NB = DEKAT_BY.map(naik), TB = DEKAT_BY.map(turun); // bayangan: jarak tiap tingkatnya
  for (const nama of Object.keys(TABUR)) {
    const ragam = RAKIT[nama](bentuk[nama]), j = jenisnya[nama], daftar = [];
    const buat = (g, muat, lapis, l, uPita) => { // lapis: 0 dekat, 1 jauh (cahaya per titik), 2 bayangan
      const geo = new THREE.InstancedBufferGeometry(); geo.index = g.geo.index; Object.assign(geo.attributes, g.geo.attributes); const no = new THREE.InstancedBufferAttribute(new Float32Array(muat), 1).setUsage(THREE.DynamicDrawUsage); geo.setAttribute('iNo', no); geo.instanceCount = 0;
      const m = new THREE.Mesh(geo, bahanBunga(nama, { tKelopak, tDaun }, { v: V_ISI, akhir: AKHIR, defines: { ...(g.rinci && { RINCI: 1 }), ...(l < 4 && { DEKAT: 1 }), ...(lapis === 1 && l === 4 && { PETA: 1 }), ...(lapis === 2 && { BY: 1 }) }, uniforms: { uPita: { value: uPita }, uTanam: { value: uTanam }, uLentur: { value: j.a.lentur }, uTipis: { value: nama === 'mawar' ? 0 : 0.95 }, uSisa: { value: j.a.tipis } }, jatuh: lapis === 2, titik: lapis === 1 }));
      m.frustumCulled = false; if (lapis === 2) { bayangan.tambah(m); m.layers.set(2); } scene.add(m); return { m, geo, no, n: 0, muat };
    };
    for (let l = 0; l < 6; l++) daftar.push((l < 2 || nama === 'mawar' ? ragam : ragam.slice(0, 1)).map((r) => buat(r[l], Math.min(j.ada, [500, 2200, 7500, 20000, 45000, 70000][l]) || 1, l > 3 ? 1 : 0, l, pitaTingkat(j.a.batas, l))));
    const by = (nama === 'karpet' ? [2, 3] : [2, 3, 4]).map((l, i) => buat(ragam[0][l], Math.min(j.ada, [4000, 6000, 16000][i]) || 1, 2, l, pitaTingkat(DEKAT_BY, i))); kelompok.push({ nama, ...j, daftar, by, N: j.a.batas.map(naik), T: j.a.batas.map(turun), ragam, tambahan: [] }); // tambahan: nomor bunga yang tumbuh belakangan
  }
  // ---------- Memilih yang terlihat ----------
  const puncak = new Float32Array(KOTAK * KOTAK).fill(-99); for (const { awal } of kelompok) for (let c = 0; c < KOTAK * KOTAK; c++) for (let i = awal[c]; i < awal[c + 1]; i++) puncak[c] = Math.max(puncak[c], data[i * 8 + 1] + data[i * 8 + 3] * 1.15 + 0.06); // kuntum tertinggi di tiap petak
  let lalu = [], giliran = 0, segar = 0; const balik = new Uint8Array(KOTAK * KOTAK), dipetik = [], lihatPetak = [], isi1 = (w, i) => { if (w.n < w.muat) w.no.array[w.n++] = i; }, isiPetak = (w, a, n) => { n = Math.min(n, w.muat - w.n); if (n > 0) { w.no.array.set(urutan.subarray(a, a + n), w.n); w.n += n; } };
  return {
    jumlah, cadangan, jenisnya, kelompok, data, uTanam, segarkan(i, n) { uTanam.addUpdateRange(i * 8, n * 8); uTanam.needsUpdate = true; }, lupakan(i, n) { for (let a = dipetik.length - 1; a >= 0; a--) if (dipetik[a].o >= i * 8 && dipetik[a].o < (i + n) * 8) dipetik.splice(a, 1); },
    bungaDi(x, z, R) { const c = Math.floor((x - AX) / SEL) + Math.floor((z - AZ) / SEL) * KOTAK, k = kelompok[(R() * 5) | 0], a = k.awal[c], b = k.awal[c + 1]; if (!(b > a)) return null; const o = (a + ((R() * (b - a)) | 0)) * 8; return this.utuh(o) && { o, x: data[o], y: data[o + 1] + data[o + 3] * (k.nama === 'mawar' ? 0.96 : 1) + 0.045, z: data[o + 2], tg: data[o + 3] * k.a.lentur, biji: data[o + 5] % 1 }; }, // satu bunga acak di petak itu, untuk dihinggapi
    utuh: (o) => !dipetik.some((b) => b.o === o), // yang dipetik atau sedang tumbuh lagi belum bisa dihinggapi
    // Bunga yang disentuh: yang kuntumnya paling dekat dengan titik itu di layar (x, y dari -1 sampai 1), dalam jangkauan beberapa langkah. longgar: selisih yang masih dimaafkan, dalam setengah tinggi layar
    tunjuk(kamera, x, y, longgar) {
      const M = kamera.position, tv = Math.tan((kamera.fov * Math.PI) / 360), v = new THREE.Vector3(); let pilih = null, skor = 1e9;
      for (const k of kelompok) { const [h, r, habis] = SENTUH[k.nama], periksa = (i) => {
        const o = i * 8, d = Math.hypot(data[o] - M.x, data[o + 2] - M.z); if (!data[o + 3] || d > 10) return; v.set(data[o], data[o + 1] + data[o + 3] * h, data[o + 2]).project(kamera); if (v.z > 1) return;
        const selisih = Math.max(0, Math.hypot((v.x - x) * kamera.aspect, v.y - y) - r / (Math.hypot(d, data[o + 1] - M.y) * tv)), s = selisih + d * 0.02; if (selisih < longgar && s < skor) { skor = s; pilih = { i, nama: k.nama, habis, warna: data[o + 4], biji: data[o + 5] % 1, yaw: Math.floor(data[o + 5]) * 0.0245437, x: data[o], y: data[o + 1] + data[o + 3] * h, z: data[o + 2] }; } };
        for (let q = -3; q <= 3; q++) for (let p = -3; p <= 3; p++) { const c = Math.floor((M.x - AX) / SEL) + p + (Math.floor((M.z - AZ) / SEL) + q) * KOTAK; for (let i = k.awal[c]; i < k.awal[c + 1]; i++) periksa(i); } k.tambahan.forEach(periksa); }
      if (pilih && !pilih.habis) { const a = v.set(x, y, 0.5).unproject(kamera).sub(M).normalize(), d = Math.hypot(pilih.x - M.x, pilih.y - M.y, pilih.z - M.z); pilih.x = M.x + a.x * d; pilih.y = M.y + a.y * d; pilih.z = M.z + a.z * d; } // semak dan rumpun: tepat dari titik yang disentuh
      return pilih;
    },
    // Yang dipetik hilang dari padang, lalu tumbuh lagi dari tanah setelah beberapa saat, jadi tamannya tidak pernah gundul
    cabut(i, t) { const o = i * 8, b = dipetik.find((b) => b.o === o); if (b) b.t = t; else dipetik.push({ o, t, tg: data[o + 3], bs: data[o + 6] }); this.tumbuhkan(t); },
    tumbuhkan(t) { for (const b of dipetik) { const k = ss(24, 32, t - b.t); if (k === b.k) continue; b.k = k; data[b.o + 3] = b.tg * k; data[b.o + 6] = b.bs * k; uTanam.addUpdateRange(b.o, 8); uTanam.needsUpdate = true; lalu = []; } while (dipetik[0]?.k === 1) dipetik.shift(); },
    // Di sini cukup daftar calonnya, sedikit berlebih; seberapa utuh tiap tanaman digambar diputuskan kartu grafis dari jaraknya (lihat pita di cahaya.js)
    perbarui(diri, { fx, fz, th }, sisi, zoom, beban = 1) { // sisi: bidang kanan, kiri, bawah, dan atas layar
      const L = uC.uSurya.value, kini = [diri.x, diri.y, diri.z, diri.yaw, diri.pitch, th, zoom, beban, L.y]; if (kini.every((v, i) => Math.abs(v - lalu[i]) < 1e-4)) { if (segar > 16) return; segar++; } else segar = 0; giliran++; lalu = kini; // diam: daftarnya masih sama
      const [ax, ay, az, aw, bx, by, bz, bw, cx, cy, cz, cw, ex, ey, ez, ew] = sisi.slice(0, 4).flatMap((p) => [p.normal.x, p.normal.y, p.normal.z, p.constant]), luar = (x, y, z, r) => ax * x + ay * y + az * z + aw < -r || bx * x + by * y + bz * z + bw < -r || cx * x + cy * y + cz * z + cw < -r || ex * x + ey * y + ez * z + ew < -r; // bola yang seluruhnya di luar layar
      lihatPetak.length = 0; const pj = Math.min(9, 0.8 / Math.max(L.y, 0.05)), masuk = (dx, dz) => { const m = dx * fx + dz * fz; return m > -3 && Math.abs(dz * fx - dx * fz) < m * th + 3.4; }; // pj: panjang bayangan bunga di tanah
      for (let c = 0; c < KOTAK * KOTAK; c++) { const x = AX + (c % KOTAK) * SEL + 2, z = AZ + ((c / KOTAK) | 0) * SEL + 2, dx = x - diri.x, dz = z - diri.z, d = Math.hypot(dx, dz), dekat = d < 9.2, depan = dekat ? !luar(x, tinggi(x, z) + 0.5, z, 4.6) : masuk(dx, dz); if (depan && d > 12 && (c + giliran) % 12 === 0) balik[c] = tertutup(diri, x, puncak[c], z, 2.9) ? 1 : 0; const lihat = depan && (d <= 12 || !balik[c]); /* petak di balik bukit tidak digambar; diperiksa bergiliran */ if (dekat || lihat || (d < 18 && masuk(dx - L.x * pj, dz - L.z * pj))) lihatPetak.push(c, Math.max(0, d - 2.83), d + 2.83, lihat); } // di luar layar pun ikut bila bayangannya jatuh ke dalam layar
      for (const k of kelompok) {
        for (const r of k.daftar) for (const v of r) v.n = 0; for (const v of k.by) v.n = 0; const { N, T } = k, bola = k.nama === 'karpet' ? 2 : 1.05; // bola pembungkus tanaman (kali tingginya), sudah memuat goyangan dan sibakannya
        for (let q = 0; q < lihatPetak.length; q += 4) {
          const c = lihatPetak[q], a = k.awal[c], b0 = k.awal[c + 1]; if (a === b0) continue; const dmin = lihatPetak[q + 1], dmaks = lihatPetak[q + 2], x0 = dmin * zoom * 0.94, x1 = dmaks * zoom * 1.06;
          const b = a + Math.min(b0 - a, Math.ceil((b0 - a) * (lerp(1, k.a.tipis, klem((dmin - 14) / 50)) / beban + 0.17))); let l = 0; while (l < 5 && x0 > T[l]) l++; const satu = l === 5 || x1 < N[l]; // seluruh petak di satu tingkat?
          if (k.by[2] && dmaks > NB[1] && dmin < TB[2]) isiPetak(k.by[2], a, b - a); if (!lihatPetak[q + 3] && dmin * 0.94 > TB[1]) continue;
          if (satu && dmin > 6.4 && k.daftar[l].length === 1) { isiPetak(k.daftar[l][0], a, b - a); continue; }
          for (let i = a; i < b; i++) {
            const o = i * 8, dx = data[o] - diri.x, dz = data[o + 2] - diri.z, tg = data[o + 3], j = Math.sqrt(dx * dx + dz * dz), sembunyi = luar(data[o], data[o + 1] + tg * 0.5, data[o + 2], tg * bola + 0.08); if (sembunyi && dmin * 0.94 > TB[1]) continue; const jt = 1 + 0.12 * (((data[o + 5] % 1) * 43.7) % 1 - 0.5), y = j * jt;
            if (y < TB[1]) { if (y < TB[0]) isi1(k.by[0], i); if (y > NB[0]) isi1(k.by[1], i); } // juga yang di belakang pengunjung: bayangannya bisa jatuh ke depan
            if (sembunyi) continue; const x = y * zoom; let t = l; while (t < 5 && x > T[t]) t++; const r = k.daftar[t]; isi1(r[i % r.length], i); if (t < 5 && x > N[t]) { const r2 = k.daftar[t + 1]; isi1(r2[i % r2.length], i); }
          }
        }
        for (const r of [...k.daftar, k.by]) for (const v of r) { v.m.visible = v.n > 0; v.geo.instanceCount = v.n; if (v.n) { v.no.clearUpdateRanges(); v.no.addUpdateRange(0, v.n); v.no.needsUpdate = true; } }
      }
    },
  };
}

// ---------- Rumput: tiga lapis yang terus berulang mengikuti kamera ----------
// Tiap helai punya jarak lenyapnya sendiri (antara dari dan sampai), jadi rumputnya makin jarang sedikit demi sedikit dan tidak ada tepi yang ikut berjalan
export function buatRumput(scene, mutu) {
  return [{ petak: 8.4, dalam: 0, dari: 1.8, sampai: 6.4, lebar: 0.0050, n: 25000 * mutu, ruas: 3 }, { petak: 19, dalam: 0, dari: 4, sampai: 14.5, lebar: 0.0072, n: 19000 * mutu, ruas: 2 }, { petak: 41, dalam: 4, dari: 13, sampai: 31, lebar: 0.0105, n: 36000 * mutu, ruas: 1 }].map((r, i) => {
    const n = Math.round(r.n), g = new THREE.InstancedBufferGeometry(), b = helaiRumput(r.ruas), K = acak(90 + i), a = isiLarik(n * 4, K), pusat = new THREE.Vector2(), p = r.petak.toFixed(1); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('iG', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const m = new THREE.Mesh(g, bahan({ jatuh: false, titik: true, defines: i < 2 ? { PETA: 1 } : {}, uniforms: { uPusat: { value: pusat } }, kepalaV: 'attribute vec4 iG; uniform vec2 uPusat; varying vec4 vR;\n', v: `
      vec2 sel = iG.xy * ${p}, pw = sel + ${p} * floor((uPusat - sel) / ${p} + .5); float dk = distance(pw, uDiri.xz), lenyap = mix(${r.dari.toFixed(1)}, ${r.sampai.toFixed(1)}, fract(iG.w * 91.7)), ada = 1. - smoothstep(lenyap * .78, lenyap, dk)${r.dalam ? ` * smoothstep(0., 2., dk - ${r.dalam.toFixed(1)} * (.6 + .8 * fract(iG.z * 53.1)))` : ''}; if (ada <= 0.) { gl_Position = vec4(0., 0., 2., 1.); return; }
      vec4 pt = textureLod(uPeta, keDunia(pw), 0.); float jl = pt.r * 6., rum = textureLod(uDerau, pw * .16, 0.).r, rum2 = textureLod(uDerau, pw * .05, 0.).g; ada *= smoothstep(.40, .95, jl + (iG.z - .5) * .4) * smoothstep(.36, .44, pt.b);
      float tg = mix(.09, .27, iG.w) * mix(.6, 1.35, rum) * ada * mix(.45, 1., smoothstep(.6, 1.8, jl)); if (tg < .004) { gl_Position = vec4(0., 0., 2., 1.); return; } float yaw = iG.z * 44., le = iG.w * 31.4; vec3 sisi = vec3(cos(yaw), 0., sin(yaw)), cd = vec3(cos(le), 0., sin(le)) * mix(.2, .8, fract(iG.z * 13.7)); vec2 tk = angin(pw, iG.z); float kena = clamp(dot(tk, uAngin) / .275, 0., 1.); tk = tk * 1.5${i ? '' : ' + tersibak(pw) * 1.2'}; cd.xz += tk;
      float h = position.y; vec3 ak = vec3(pw.x, tinggi(pw) - .01, pw.y), mk = normalize(cross(sisi, vec3(0., 1., 0.) + cd * h));
      P = ak + sisi * position.x * ${r.lebar.toFixed(4)} * (1. + dk * .16) + tg * (vec3(0., 1., 0.) * h * (1. - .22 * h * length(cd)) + cd * h * h * .8); Nw = normalize(mk * sign(dot(mk, uDiri - ak)) * .55 + vec3(0., .75, 0.) + sisi * position.x * .35); vR = vec4(h, rum, fract(iG.w * 17.3), rum2);`,
      kepalaF: 'varying vec4 vR;\n', f: 'alb = mix(vec3(.050, .110, .020), vec3(.150, .235, .052), vR.x * .8 + vR.y * .25); alb = mix(alb, vec3(.26, .24, .10), step(.88, vR.z) * .7 * vR.x); alb = mix(alb, alb * vec3(.74, .95, .9), vR.w * .6); alb *= .92 + .24 * kena * vR.x; sela = mix(.16, 1., vR.x); tembus = alb * vec3(1.5, 1.45, .8); kilap = .10 * vR.x;', akhir: 'c += alb * vec3(.35, .9, 1.) * riakan(vW.xz) * .8;' }));
    m.frustumCulled = false; scene.add(m); return { m, pusat, maju: r.sampai * 0.5, perbarui(diri) { pusat.set(diri.x + Math.sin(diri.yaw) * this.maju, diri.z - Math.cos(diri.yaw) * this.maju); } };
  });
}

// ---------- Sibakan: tiap titik tanah punya pegas teredam, jadi tanaman yang dilewati berayun kembali ----------
export function buatJejak(renderer) {
  const layar = new Layar(renderer), rt = [0, 1].map(() => { const t = new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType, depthBuffer: false }); t.texture.wrapS = t.texture.wrapT = THREE.RepeatWrapping; return t; }), u = { tLama: { value: null }, uKaki: { value: new THREE.Vector4() }, uDt: { value: 0.016 } }; let k = 0;
  const b = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: Layar.V, fragmentShader: `varying vec2 vUv; uniform sampler2D tLama; uniform vec4 uKaki; uniform float uDt;
    void main() { vec4 s = texture2D(tLama, vUv); vec2 a = vUv * 16., w = a + 16. * floor((uKaki.xy - a) / 16. + .5), d = w - uKaki.xy; if (max(abs(d.x), abs(d.y)) > 7.7) { gl_FragColor = vec4(0.); return; }
      float j = length(d), t = 1. - smoothstep(.12, .62, j), laju = length(uKaki.zw); vec2 arah = d / max(j, .05), tuju = (arah * .95 + uKaki.zw * .28) * t; float k = mix(46., 190., t), r = mix(3.1, 17., t); // disentuh: tersibak cepat; dilepas: berayun pelan sampai diam
      for (int i = 0; i < 2; i++) { s.zw += ((tuju - s.xy) * k - s.zw * r) * uDt * .5; s.xy += s.zw * uDt * .5; } gl_FragColor = clamp(s, -9., 9.); }` });
  return { perbarui(diri, dt) { u.tLama.value = rt[k].texture; k ^= 1; u.uKaki.value.set(diri.x, diri.z, diri.lx || 0, diri.lz || 0); u.uDt.value = Math.min(dt, 0.033); layar.gambar(b, rt[k]); uC.uJejak.value = rt[k].texture; } };
}
