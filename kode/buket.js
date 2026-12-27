// Buket di tangan Ella: bunga yang disentuh terbang ke sini, setangkai demi setangkai. Di akhir, gambarnya ikut di dalam surat.
import * as THREE from '../pustaka/three.module.js';
import { acak, klem, lerp, ss } from './dunia.js';
import { bahan, uC, aturWaktu, terang } from './cahaya.js';
import { bahanBunga } from './ladang.js';
import { setangkai, PANJANG, TINGGI_LAVENDER } from './tanaman.js';

export const IKAT = 0.13; // tinggi ikatannya, dari pangkal batang (m)
const MUAT = 24, BARIS = 64, TERBANG = 0.95, LAPIS = 6, TAU = Math.PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ATAS = V(0, 1, 0);
// Buketnya selalu paling depan di layar, tapi bunga yang baru dipetik berangkat dari tempatnya di antara bunga lain
const DEPAN = 'gl_Position.z = mix(gl_Position.z, gl_Position.z * .1 - gl_Position.w * .9, dpn);';
const V_BUKET = /* glsl */ `
int no = int(iNo + .5); vec4 iA = texelFetch(uPetik, ivec2(0, no), 0), iB = texelFetch(uPetik, ivec2(1, no), 0), iC = texelFetch(uPetik, ivec2(2, no), 0); // iA: tempat asal dan putarannya, iB: putaran di buket, iC: warna, biji, waktu dipetik, waktu dilepas
float biji = iC.y, e = clamp((uWaktu - iC.z) / ${TERBANG.toFixed(2)}, 0., 1.); e = e * e * (3. - 2. * e); dpn = smoothstep(.08, .5, e); vec3 s, nl;
if (aPusat.w > 0.) { float kap = floor(aPusat.w * .1) * .1, w = mod(aPusat.w, 10.); vec4 bw = bobot((.84 + .16 * fract(biji * 13.3)) * kap); nl = putarQ(aSumbu, normal * bw.x + n1 * bw.y + n2 * bw.z + n3 * bw.w); vSel = vec3(dot(aF, bw), dot(aB, bw), 1.);
  s = aPusat.xyz * uTg + putarQ(aSumbu, position * bw.x + p1 * bw.y + p2 * bw.z + p3 * bw.w) * w * (.94 + .12 * fract(biji * 57.3)); } else { s = position * uTg; nl = normal; vSel = vec3(aF.xx, 0.); }
vec3 b = putarQ(iB, s - vec3(0., ${IKAT.toFixed(2)}, 0.)) * (1. - smoothstep(0., .45, uWaktu - iC.w)); vec2 ay = uAyun + vec2(sin(uWaktu * 1.3 + biji * 40.), cos(uWaktu * 1.1 + biji * 31.)) * .10 * uAnginKuat; b.xz += ay * b.y * abs(b.y);
vSel.xy *= mix(1., .30 + .70 * smoothstep(-.02, .15, b.y), e); // makin ke dalam bungkusnya makin teduh
P = mix(iA.xyz + putarY(iA.w, s), (uTangan * vec4(b, 1.)).xyz, e) + vec3(0., sin(3.1416 * e) * .16, 0.); Nw = normalize(mix(putarY(iA.w, nl), mat3(uTangan) * putarQ(iB, nl), e));
vA = aA; vWr = pow(vec3(floor(iC.x / 65536.), floor(mod(iC.x, 65536.) / 256.), mod(iC.x, 256.)) / 255., vec3(2.2)); vX = vec2(biji, 1.); vNy = vec2(0.);
`;

export const F_KERTAS = `
float serat = texture2D(uDerau, vL.xy * 9. + vL.z * 5.).b * .6 + texture2D(uDerau, vec2(vK.y * 9., vK.z * 2.)).g * .4;
if (vK.x < .5) { alb = vec3(.50, .325, .205) * (.78 + .42 * serat); tembus = alb * .35; kilap = .04; } // kertas cokelat
else if (vK.x < 1.5) { alb = vec3(.86, .60, .62) * (.90 + .16 * serat); tembus = alb * 1.0; } // kertas tipis merah muda
else { alb = vec3(.40, .012, .10); kilap = .55; tajam = 18.; tembus = alb * .3; }
sela = vK.x > 1.5 ? .9 : mix(.35, 1., smoothstep(-.02, .11, vL.y)) * mix(1., .75, step(vL.y, 0.));`;
// Selembar kertas yang dililitkan 1,1 putaran. u: 0 sampai 1 sepanjang lilitannya, dalam: 0 kertas luar, 1 kertas tipis. f: sudutnya, atas: tinggi bibirnya, jari: jari-jarinya di ketinggian y.
// Mulutnya bersudut-sudut seperti kertas persegi yang dilipat, bagian belakang lebih tinggi
const runcing = (x) => 1 - Math.abs(((x % 1) + 1) % 1 * 2 - 1);
export function kertas(u, dalam) {
  const f = (u - 0.5) * TAU * 1.10 + 0.5 + dalam * 0.45, sudut = runcing(u * 4 + dalam * 0.5) ** 1.3;
  return { f, atas: 0.078 + 0.029 * (1 - Math.cos(f)) + 0.052 * sudut + dalam * 0.012, jari(y) { const k = Math.max(0, y) / 0.15, bawah = klem(-y / 0.105); return (0.017 + 0.030 * bawah ** 1.3 + (0.102 - dalam * 0.007) * k ** 0.86) * (1 + (0.13 * Math.exp(-k * 5) + 0.030) * Math.sin(f * 13 + dalam * 2 + Math.sin(f * 3)) * (0.5 + bawah)) + 0.012 * sudut * k * k + (u - 0.5) * 0.004; } };
}
// Kertas pembungkus dua lapis, pita, dan simpulnya. Depan = +z. jenis: 0 kertas luar, 1 kertas tipis di dalam, 2 pita
export function bungkus() {
  const p = [], a = [], ix = [], jala = (nu, nv, jenis, f) => { const w = p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu, j / nv)); a.push(jenis, i / nu, j / nv); if (i && j) { const k = w + j * (nu + 1) + i; ix.push(k - nu - 2, k - nu - 1, k, k - nu - 2, k, k - 1); } } };
  const lipat = (dalam) => (u, v) => { const { f, atas, jari } = kertas(u, dalam), y = v < 0.3 ? lerp(-0.105, 0, v / 0.3) : lerp(0, atas, (v - 0.3) / 0.7), r = jari(y); return [Math.sin(f) * r, y, Math.cos(f) * r]; };
  jala(110, 16, 0, lipat(0)); jala(110, 16, 1, lipat(1)); jala(40, 3, 2, (u, v) => { const f = u * TAU, r = 0.0225 + 0.0016 * Math.sin(f * 7) + 0.002 * Math.sin(v * Math.PI); return [Math.sin(f) * r, lerp(-0.012, 0.012, v), Math.cos(f) * r]; });
  for (const s of [-1, 1]) { jala(22, 3, 2, (u, v) => { const l = Math.sin(u * Math.PI), w = 0.007 + 0.008 * l; return [s * 0.060 * l ** 0.8, 0.021 * Math.sin(u * TAU) * -1 + (v - 0.5) * w * 1.3 + 0.004 * l, 0.024 + 0.016 * l + (v - 0.5) * w * (u < 0.5 ? 0.9 : -0.9)]; }); jala(16, 2, 2, (u, v) => [s * (0.006 + 0.030 * u + 0.006 * Math.sin(u * 5)) + (v - 0.5) * 0.016, -0.115 * u, 0.026 + 0.018 * Math.sin(u * 3.4) + (v - 0.5) * 0.004]); } // dua telinga pita dan dua ekornya
  jala(10, 6, 2, (u, v) => { const f = u * TAU, h = v * Math.PI; return [Math.sin(f) * Math.sin(h) * 0.0085, Math.cos(h) * 0.0095, 0.029 + Math.cos(f) * Math.sin(h) * 0.007]; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(a, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

export function buatBuket(scene, bentuk, { tKelopak, tDaun, tenang }) {
  const uTangan = { value: new THREE.Matrix4() }, uAyun = { value: new THREE.Vector2() }, uBungkus = { value: 0 }, tangkai = [], R = acak(77), data = new Float32Array(BARIS * 12), uPetik = { value: new THREE.DataTexture(data, 3, BARIS, THREE.RGBAFormat, THREE.FloatType) }, umum = { jatuh: false, ujung: DEPAN }, pasang = (g, b) => { const m = new THREE.Mesh(g, b); m.frustumCulled = false; m.visible = false; m.layers.enable(LAPIS); m.renderOrder = -1; scene.add(m); return m; };
  const jenis = Object.fromEntries(Object.keys(bentuk).map((nama) => { const g = new THREE.InstancedBufferGeometry().copy(setangkai(nama, bentuk[nama])), no = new THREE.InstancedBufferAttribute(new Float32Array(BARIS), 1).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iNo', no); return [nama, { no, g, m: pasang(g, bahanBunga(nama, { tKelopak, tDaun }, { ...umum, kepalaV: 'uniform highp sampler2D uPetik; uniform mat4 uTangan; uniform vec2 uAyun; uniform float uTg; float dpn;\n', v: V_BUKET, defines: { RINCI: 1, HIDUP: 1 }, uniforms: { uPetik, uTangan, uAyun, uTg: { value: nama === 'lavender' ? TINGGI_LAVENDER : 1 } } })) }]; }));
  const kertas = pasang(bungkus(), bahan({ ...umum, defines: { HIDUP: 1 }, uniforms: { uTangan, uBungkus }, kepalaV: 'attribute vec3 aK; uniform mat4 uTangan; uniform float uBungkus; varying vec3 vK, vL; float dpn = 1.;\n', v: 'vec3 q = position; q.xz *= mix(.35, 1., uBungkus); q.y *= mix(.2, 1., uBungkus); vL = position; vK = aK; P = (uTangan * vec4(q, 1.)).xyz; Nw = mat3(uTangan) * normal;', kepalaF: 'varying vec3 vK, vL;\n', f: F_KERTAS }));
  // Latar putih untuk potret buketnya
  const latar = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'void main() { gl_FragColor = vec4(vec3(90.), .5); }' })); latar.layers.set(LAPIS); latar.frustumCulled = false; scene.add(latar);

  // Tempat tiap tangkai: dari tengah melingkar ke luar, makin ke tepi makin rebah
  const SLOT = [...Array(MUAT)].map((_, i) => { const r = Math.sqrt((i + 0.35) / MUAT), a = i * 2.39996 + 0.6, m = r * 0.66; return V(Math.sin(m) * Math.cos(a), Math.cos(m), Math.sin(m) * Math.sin(a)); });
  function susun() { for (const [nama, j] of Object.entries(jenis)) { let n = 0; for (const b of tangkai) { if (b.nama !== nama) continue; data.set([b.x, b.y, b.z, b.yaw, ...b.q.toArray(), b.warna, b.biji, b.t, b.lepas], b.no * 12); j.no.array[n++] = b.no; } j.g.instanceCount = n; j.m.visible = n > 0; j.no.needsUpdate = true; } uPetik.value.needsUpdate = true; }
  let ke = 0, angkat = 0, simpan = 0, terakhir = -99, hy = null, hp = 0, buka = 0; const lokal = new THREE.Matrix4(), sumbu = V(), kanan = V(), blk = V(), pos = V(), q = new THREE.Quaternion();
  const letak = (cx, cy, cz, ax, ay, az, sk) => { sumbu.set(ax, ay, az).normalize(); kanan.set(1, 0, 0).addScaledVector(sumbu, -sumbu.x).normalize(); blk.crossVectors(kanan, sumbu); lokal.makeBasis(kanan, sumbu, blk); q.setFromRotationMatrix(lokal); lokal.compose(pos.set(cx, cy, cz).addScaledVector(sumbu, -0.165 * sk), q, kanan.setScalar(sk)); }; // cx, cy, cz: pusat kuntumnya dilihat dari kamera
  return {
    tangkai,
    get isi() { const h = {}; for (const b of tangkai) if (b.lepas > 1e8) h[b.nama] = (h[b.nama] || 0) + 1; return h; },
    tambah(b, t) { // kalau sudah penuh, yang paling lama memberi tempat
      const no = ke % BARIS, i = ke++ % MUAT, d = SLOT[i], putar = b.nama === 'kosmos' || b.nama === 'margerit' ? Math.atan2(d.x, d.z + 0.5) + (R() - 0.5) * 0.8 : R() * TAU; for (const l of tangkai) if (l.i === i && l.lepas > 1e8) l.lepas = t + TERBANG * 0.75; while (tangkai[0] && t > tangkai[0].lepas + 0.5) tangkai.shift();
      tangkai.push({ ...b, y: b.y - PANJANG, i, no, q: new THREE.Quaternion().setFromUnitVectors(ATAS, d).multiply(new THREE.Quaternion().setFromAxisAngle(ATAS, putar)), t, lepas: 1e9 }); terakhir = t; susun();
    },
    perbarui(diri, dt, t, kamera, maksFov, rendah) { // rendah: jangan menutupi amplop dan tombol suratnya
      if (!ke) return; const tv = Math.tan((kamera.fov * Math.PI) / 360), tegak = kamera.aspect < 1, D = (tegak ? 0.84 : 0.66), sk = tegak ? 0.86 : 1, laju = tenang ? 0 : Math.min(1, Math.hypot(diri.lx, diri.lz)), ay = diri.langkah * 2.2; hy ??= diri.yaw;
      const m = 1 - Math.exp(-dt * 8), g = 1 - Math.exp(-dt * 4.2); hy += (diri.yaw - hy) * m; hp += (diri.pitch - hp) * m; angkat += ((t - terakhir < 2.1 && !rendah ? 1 : 0) - angkat) * g; buka += ((ke > 4 && t - terakhir > TERBANG * 0.6 || ke > 5 ? 1 : 0) - buka) * g; uBungkus.value = buka; kertas.visible = buka > 0.02;
      const lx = klem(hy - diri.yaw, -0.3, 0.3), ly = klem(diri.pitch - hp, -0.3, 0.3), e = ss(0, 1, angkat); simpan += ((rendah && tegak ? 0.5 : 0) - simpan) * g * 0.4; const turun = Math.max(simpan, ss(0.94, 0.7, kamera.fov / maksFov)); uAyun.value.set(lx * 9 + Math.sin(ay) * 0.12 * laju, -ly * 7); // saat dilihat dengan zoom, tangannya turun
      letak((tegak ? lerp(0.34, 0.10, e) : lerp(0.68, 0.50, e)) * tv * kamera.aspect * D + lx * 0.30 + Math.sin(ay) * 0.006 * laju, ((tegak ? lerp(-0.97, -0.60, e) : lerp(-1.02, -0.56, e)) - turun * 0.7) * tv * D - ly * 0.22 - Math.abs(Math.cos(ay)) * 0.008 * laju, -D, tegak ? -0.05 : -0.14, 0.86, 0.5, sk); uTangan.value.multiplyMatrices(kamera.matrixWorld, lokal);
    },
    // Potret buket di atas kertas putih, dengan cahaya siang. Hasilnya janji berisi gambar, atau null kalau belum ada bunganya
    potret({ renderer, citra, kamera, scene, jam }) {
      if (!ke) return null; const W = 960, H = 1140, waktu = uC.uWaktu.value, pendar = citra.u.uPendar.value, S = uC.uSurya.value, kanvas = renderer.domElement; aturWaktu(0.5); uC.uMalam.value = 1; uC.uDiri.value.set(999, 0, 999); uC.uWaktu.value = Math.max(waktu, terakhir + 2); uAyun.value.set(0, 0); uBungkus.value = 1; kertas.visible = true;
      renderer.setPixelRatio(1); renderer.setSize(W, H, false); citra.ukuran(W, H); citra.u.uPendar.value = 0; citra.u.buka.value = 0; citra.u.toneMappingExposure.value = terang * 1.22;
      const a = Math.atan2(S.x, S.z) + 0.7, T = V(5, 30, -5); kamera.layers.set(LAPIS); kamera.aspect = W / H; kamera.fov = 18.5; kamera.position.set(T.x + Math.sin(a) * 1.25, T.y + 0.34, T.z + Math.cos(a) * 1.25); kamera.lookAt(T); kamera.updateProjectionMatrix(); kamera.updateMatrixWorld(); latar.position.copy(T).addScaledVector(blk.copy(T).sub(kamera.position).normalize(), 2); latar.quaternion.copy(kamera.quaternion); latar.updateMatrixWorld();
      uTangan.value.compose(V(T.x, T.y - 0.062, T.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.16, a, -0.06, 'YXZ')), V(1, 1, 1)); citra.gambar(scene); const jadi = kanvas.convertToBlob ? kanvas.convertToBlob({ type: 'image/jpeg', quality: 0.92 }) : new Promise((ok) => kanvas.toBlob(ok, 'image/jpeg', 0.92));
      kamera.layers.set(0); citra.u.uPendar.value = pendar; uC.uWaktu.value = waktu; aturWaktu(jam); return jadi; // ukuran layar dan kameranya dikembalikan oleh pemanggilnya
    },
  };
}