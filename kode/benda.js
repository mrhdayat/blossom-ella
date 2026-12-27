// Benda taman Jepang: batu di tepi kolam dan jalan, lentera batu, bangku kayu, gerbang, dan pagar. Bentuknya dibuat di Blender (acuan/bengkel/benda.py dan gerbang.py)
import * as THREE from '../pustaka/three.module.js';
import { acak, tinggi, tertutup, jalur, isiLarik, BENDA, DANAU, JALAN, POHON, POHON2 } from './dunia.js';
import { bahan } from './cahaya.js';

const V_BENDA = 'attribute vec4 aT, aN, iP; attribute vec3 iS; varying vec3 vL, vNl; varying vec2 vUv, vX;\n', U_BENDA = `
vL = aT.xyz * BESAR * iS.x; vNl = aN.xyz; vUv = uv * 8.; vX = vec2(aT.w, iS.z); float c = cos(iP.w), s = sin(iP.w); mat3 m = mat3(c, 0., -s, 0., 1., 0., s, 0., c); P = iP.xyz + m * vL; P.y += vL.x * iS.y; Nw = m * aN.xyz;`;
const K_BENDA = 'uniform sampler2D tW, tKasar; varying vec3 vL, vNl; varying vec2 vUv, vX;\n', F_BENDA = /* glsl */ `
vec3 w; float h, lm;
#ifdef KAYU
w = texture2D(tW, vUv).rgb; h = dot(w, vec3(.33)); w = mix(vec3(h), w, .55) * vec3(1.20, 1.15, 1.06) * (.75 + .5 * fract(floor(vUv.y * 13.) * .37 + vX.y)); kasar = texture2D(tKasar, vUv).b * .75 + .2; lm = smoothstep(.56, .80, derau(vW.xz * 9.) * .55 + derau(vW.zy * 23.) * .45) * (.15 + .45 * max(N.y, 0.) + .5 * exp(-vL.y * 4.));
#else
vec3 b = pow(abs(vNl), vec3(4.)); b /= b.x + b.y + b.z; vec3 q = vL / .55 + vX.y * 7.; w = texture2D(tW, q.zy).rgb * b.x + texture2D(tW, q.xz + .3).rgb * b.y + texture2D(tW, q.xy + .6).rgb * b.z; h = dot(w, vec3(.33)); w = (mix(vec3(h), w, .35) * 1.05 + .02) * (.72 + .55 * derau(vec2(vL.x + vL.z, vL.y) * 160.)) * (.70 + .5 * derau(vec2(atan(vNl.x, vNl.z) * 3., vL.y * 2.2 + vX.y * 9.))) * mix(vec3(.82, .86, .92), vec3(1.12, 1.04, .92), vX.y);
kasar = (texture2D(tKasar, q.zy).g * b.x + texture2D(tKasar, q.xz + .3).g * b.y + texture2D(tKasar, q.xy + .6).g * b.z) * .8 + .15; lm = smoothstep(.42, .75, derau(vW.xz * 8. + vW.y * 5.) * .6 + derau(vW.zx * 27.) * .25 + .42 * max(N.y, 0.) + .16 * exp(-max(vL.y, 0.) * 5.) - .14);
#endif
vec3 ddx = dFdx(vW), ddy = dFdy(vW), r1 = cross(ddy, N), r2 = cross(N, ddx); float det = dot(ddx, r1); N = normalize(abs(det) * N - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2) * .05); // tonjolan halus dari terang gelap teksturnya
alb = mix(w, vec3(.10, .125, .035) * (.7 + 1.4 * h), lm * .85); kasar = mix(kasar, .95, lm); kilap = 1. - .6 * lm; sela = mix(.16, 1., clamp(vX.x * 1.35, 0., 1.));
#ifdef BATU
float air = (1. - smoothstep(.02, .15, vW.y - (${DANAU.air.toFixed(2)}) + (h - .3) * .2)) * step(length((vW.xz - vec2(${DANAU.x.toFixed(1)}, ${DANAU.z.toFixed(1)})) * vec2(.8, 1.)), 13.); alb *= 1. - .55 * air; kasar = mix(kasar, .16, air); kilap += air; // batas basah di batu kolam
#endif
`;

export function buatBenda(scene, { M, B, tek, bayangan }) {
  const ambil = (k, T, n) => { const [a, l] = M[k]; return new THREE.BufferAttribute(new T(B, a, l), n, T !== Uint16Array); }, R = acak(61), isi = {}, taruh = (jenis, x, z, yaw, sk = 1, miring = 0, r = sk, tg = sk, turun = 0) => (isi[jenis] ||= []).push({ x, z, y: tinggi(x, z) - turun, yaw, sk, miring, r, tg, a: R() });
  for (const b of BENDA) { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); taruh(b.jenis, b.x, b.z, b.yaw, 1, b.jenis === 'pagar' ? (tinggi(b.x + c * 0.9, b.z - s * 0.9) - tinggi(b.x - c * 0.9, b.z + s * 0.9)) / 1.8 : 0, 1.8, 2.7, 0.03); }
  // Batu kolam: berkelompok di garis air, yang besar ditemani yang kecil
  const garisAir = (a) => { let p = 4, q = 16; for (let k = 0; k < 18; k++) { const m = (p + q) / 2; if (tinggi(DANAU.x + Math.cos(a) * m * 1.25, DANAU.z + Math.sin(a) * m) < DANAU.air) p = m; else q = m; } return [DANAU.x + Math.cos(a) * p * 1.25, DANAU.z + Math.sin(a) * p]; };
  for (let a = 0; a < Math.PI * 2;) { const n = 2 + ((R() * 6) | 0), besar = 0.55 + R() * 0.75; for (let k = 0; k < n; k++) { const sk = k ? besar * (0.18 + 0.5 * R()) : besar, [x, z] = garisAir(a + (R() - 0.5) * 0.13 * (k ? 1.4 : 0)), g = (R() - 0.35) * 0.5 * (k ? 1.5 : 0.6), d = Math.hypot(x - DANAU.x, z - DANAU.z); taruh('batu' + ((R() * 5) | 0), x + ((x - DANAU.x) / d) * g, z + ((z - DANAU.z) / d) * g, R() * 6.28, sk, 0, sk, sk * 0.4, -sk * 0.08); } a += 0.10 + R() * 0.24; }
  // Batu kecil di pinggir jalan dan di pangkal pohon
  for (let k = 0; k < 150; k++) { const i = 6 + ((R() * 545) | 0), p = JALAN[i], q = JALAN[i + 1], l = Math.hypot(q.x - p.x, q.z - p.z), s = (R() < 0.5 ? -1 : 1) * (0.74 + R() * R() * 0.9), sk = 0.10 + R() ** 3 * 0.42; const x = p.x - ((q.z - p.z) / l) * s, z = p.z + ((q.x - p.x) / l) * s; if (jalur(x, z) > 0.6) taruh('batu' + ((R() * 5) | 0), x, z, R() * 6.28, sk, 0, sk, sk * 0.4, -sk * 0.04); }
  for (const p of [...POHON2, POHON]) for (let k = 0; k < 3; k++) { const a = R() * 6.28, r = (p === POHON ? 1.5 : 0.55) + R() * 0.6, sk = 0.16 + R() * 0.4; taruh('batu' + ((R() * 5) | 0), p.x + Math.cos(a) * r, p.z + Math.sin(a) * r, R() * 6.28, sk, 0, sk, sk * 0.4, -sk * 0.05); }

  const semua = Object.entries(isi).map(([k, d]) => {
    const kayu = k === 'bangku' || k === 'gerbang' || k === 'pagar', n = d.length, g = new THREE.InstancedBufferGeometry(), iP = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage), iS = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aT', ambil(k + 'p', Int16Array, 4)); g.setAttribute('aN', ambil(k + 'n', Int8Array, 4)); if (kayu) g.setAttribute('uv', ambil(k + 'u', Int16Array, 2)); g.setIndex(ambil(k + 'i', Uint16Array, 1)); g.setAttribute('iP', iP); g.setAttribute('iS', iS);
    const lentera = k === 'lentera', m = new THREE.Mesh(g, bahan({ kepalaV: V_BENDA, v: U_BENDA, kepalaF: K_BENDA, f: F_BENDA, sisi: THREE.FrontSide, defines: { BESAR: k === 'bangku' || lentera ? '2.' : '4.', ...(kayu && { KAYU: 1 }), ...(k.startsWith('batu') && { BATU: 1 }) }, uniforms: { tW: { value: tek[kayu ? 'kayu' : 'lumut'] }, tKasar: { value: tek['kasar-benda'] } }, akhir: lentera ? 'c += vec3(1., .50, .17) * smoothstep(.17, .11, length(vL.xz)) * smoothstep(.70, .74, vL.y) * smoothstep(.93, .90, vL.y) * uMalam * (2.6 + .3 * sin(uWaktu * 5. + vX.y * 40.) * sin(uWaktu * 3.1));' : '' })); // api kecil di ruang lenteranya saat malam
    m.frustumCulled = false; if (!k.startsWith('batu')) m.layers.enable(1); bayangan.tambah(m); scene.add(m); return { m, g, iP, iS, d };
  });
  let giliran = 0;
  return { semua, batang: BENDA.flatMap((b) => (b.jenis === 'lentera' ? [{ x: b.x, z: b.z, r: 0.5 }] : b.jenis === 'gerbang' ? [-1.3, 1.3].map((t) => ({ x: b.x + Math.cos(b.yaw) * t, z: b.z - Math.sin(b.yaw) * t, r: 0.36 })) : [-0.6, 0, 0.6].map((t) => ({ x: b.x + Math.cos(b.yaw) * t, z: b.z - Math.sin(b.yaw) * t, r: b.jenis === 'bangku' ? 0.55 : 0.42 })))),
    perbarui(diri, k) { giliran++; for (const o of semua) { let n = 0; for (let i = 0; i < o.d.length; i++) { const b = o.d[i], dx = b.x - diri.x, dz = b.z - diri.z, m = dx * k.fx + dz * k.fz, d = Math.hypot(dx, dz); if (d > 6 && (m < -b.r || Math.abs(dz * k.fx - dx * k.fz) > m * k.th + b.r * 1.5) || d > 26 + b.tg * 90) continue; // di luar pandangan, atau sudah lebih kecil dari beberapa piksel
        if (b.tutup === undefined || (i + giliran) % 12 === 0) b.tutup = tertutup(diri, b.x, b.y + b.tg, b.z, b.r); if (b.tutup) continue; o.iP.array.set([b.x, b.y, b.z, b.yaw], n * 4); o.iS.array.set([b.sk, b.miring, b.a], n * 3); n++; } o.m.visible = n > 0; o.g.instanceCount = n; o.iP.needsUpdate = o.iS.needsUpdate = true; } } };
}
