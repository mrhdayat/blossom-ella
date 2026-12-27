// Akhir cerita: kelopak mengangkatnya ke langit, dan dari sana jalan yang tadi ia lewati ternyata berbentuk hati.
import * as THREE from '../pustaka/three.module.js';
import { JALAN, TUTUP, acak, isiLarik, klem, lerp, ss } from './dunia.js';
import { bahan, uC } from './cahaya.js';
const landai = (t) => { t = klem(t); return t * t * t * (t * (t * 6 - 15) + 10); }, panjangnya = (p) => p.reduce((a, q, i) => a + (i ? q.distanceTo(p[i - 1]) : 0), 0);
const ANGKAT = 2.4, NAIK = 17, LARI = 9, MEKAR = 4, DIAM = 24, PULANG = 13; // detik tiap bagian

export function buatTerbang(scene, { hemat, tenang, kirim }) {
  const R = acak(91), L1 = panjangnya(JALAN), L2 = panjangnya(TUTUP), wajik = (p, ix, nama, larik) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.setAttribute(nama, new THREE.InstancedBufferAttribute(larik, 4)); g.instanceCount = larik.length / 4; return g; };
  // Lampu kecil di kedua tepi jalan. iH: x, z, urutannya (0 sampai 1 di jalan, 1 sampai 2 di bagian penutup), dan acak
  const jarak = hemat ? 0.42 : 0.30, n = Math.floor((L1 + L2) / jarak) * 2, h = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const s = ((i >> 1) + R() * 0.8) * jarak, [G, u] = s < L1 ? [JALAN, s / L1] : [TUTUP, Math.min(1, (s - L1) / L2)], k = Math.min(G.length - 2, Math.floor(u * (G.length - 1))), p = G[k], q = G[k + 1], f = u * (G.length - 1) - k, dx = q.x - p.x, dz = q.z - p.z, r = ((i & 1 ? 1 : -1) * (0.62 + R() * 0.3)) / Math.hypot(dx, dz); h.set([p.x + dx * f - dz * r, p.z + dz * f + dx * r, G === JALAN ? u : 1 + u, R()], i * 4); }
  const uDenyut = { value: 0 }, uAngkat = { value: 0 }, hati = new THREE.Mesh(wajik([0, 1, 0, -1, 0, 0, 1, 0, 0, 0, -1, 0], [0, 1, 2, 2, 1, 3], 'iH', h), bahan({ titik: true, jatuh: false, uniforms: { uDenyut }, kepalaV: 'attribute vec4 iH; uniform float uDenyut; varying float vK;\n', v: `
    float lalu = (uHati - iH.z) * (iH.z < 1. ? ${L1.toFixed(1)} : ${L2.toFixed(1)}), kepala = exp(-abs(lalu - 1.) * .45); vec3 a = vec3(iH.x, tinggi(iH.xy) + .22 + iH.w * .34 + sin(uWaktu * .9 + iH.w * 40.) * .05, iH.y); float d = distance(a, cameraPosition);
    float r = clamp(d * .0026, .011, .27) * smoothstep(0., 1.6, lalu) * (.80 + .20 * sin(uWaktu * 2.1 + iH.w * 60.)) * (1. + kepala * .9 + uDenyut * .45); vK = kepala * .8 + uDenyut * .35;
    P = a + (vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * position.x + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * position.y) * r; Nw = vec3(0., 1., 0.);`, kepalaF: 'varying float vK;\n', f: '', akhir: 'c = mix(vec3(3.4, 1.35, .36), vec3(3.3, .62, 1.30), max(clamp(uHati - 2.1, 0., 1.), step(1., iH.z))) * (1. + vK);' }));
  // Kelopak yang berputar naik di sekelilingnya
  const pusar = new THREE.Mesh(wajik([0, 0, -1, -0.5, 0.12, -0.2, 0.5, 0.12, -0.2, -0.44, 0.14, 0.55, 0.44, 0.14, 0.55, 0, 0.02, 0.78], [0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5], 'iG', isiLarik((hemat ? 190 : 340) * 4, R)), bahan({ jatuh: false, uniforms: { uAngkat }, kepalaV: 'attribute vec4 iG; uniform float uAngkat; varying float vG;\n', v: `
    float u = fract(uWaktu * mix(.10, .17, iG.w) + iG.y), a = iG.x * 6.2832 + u * 6. + uWaktu * .55, r = mix(1.1, 3.0, iG.z) * mix(.75, 1.1, u); vec3 o = uDiri + vec3(cos(a) * r, (u - .62) * 5.2, sin(a) * r); float s = sin(uWaktu * 2.4 + iG.w * 40.), g = cos(uWaktu * 1.9 + iG.x * 40.);
    float uk = .030 * mix(.7, 1.35, iG.y) * smoothstep(0., .18, u) * smoothstep(1., .82, u) * smoothstep(iG.w * .6, iG.w * .6 + .4, uAngkat); vec3 q = position * uk; q = vec3(q.x * g - q.z * s, q.y + q.z * g * .7 + q.x * s * .5, q.z * g + q.x * s); P = o + q; Nw = normalize(vec3(s, 1., g)); vG = iG.z;`, kepalaF: 'varying float vG;\n', f: 'alb = mix(vec3(.90, .42, .58), vec3(.97, .74, .82), vG); tembus = alb * .9; kilap = .1;', akhir: 'c += alb * .30 * uMalam;' }));
  for (const m of [hati, pusar]) { m.frustumCulled = false; m.visible = false; scene.add(m); } hati.layers.enable(1);

  let terbang = false, t0 = 0, dasar = null, pulang = false, utuh = false; const lirik = { yaw: 0, pitch: 0 }, uHati = uC.uHati;
  // Tempat melihat seluruh hati dan namanya sekaligus: makin sempit layarnya, makin jauh
  const puncak = (fov, aspek) => { const tv = Math.tan((fov * Math.PI) / 360), d = Math.max(33 / (tv * aspek), 40 / tv); return { x: 4.5, y: 1 + d * 0.72, z: d * 0.8 - 6, yaw: 0, pitch: -0.79 }; };
  return {
    get aktif() { return terbang; }, get tapak() { return terbang ? dasar : null; }, // tapak: tempat ia berpijak tadi
    mulai(t, diri) { if (terbang) return; terbang = true; t0 = t; pulang = utuh = false; uHati.value = 0; dasar = { x: diri.x, y: diri.y, z: diri.z, yaw: diri.yaw, pitch: diri.pitch, lx: 0, lz: 0 }; lirik.yaw = lirik.pitch = 0; lirik.y0 = undefined; kirim({ j: 'terbang', nada: 'naik' }); },
    turun(t) { if (terbang && utuh && !pulang) { pulang = true; t0 = t; kirim({ j: 'terbang', nada: 'turun' }); } },
    // Menggantikan langkahnya selama di udara. Jari yang digeser tetap bisa melirik sedikit
    gerak(diri, tuju, dt, t, aspek, maksFov, disentuh) {
      const u = t - t0, F = puncak(maksFov, aspek), px = diri.x, py = diri.y, pz = diri.z, naik = (tunda) => landai(pulang ? 1 - u / (PULANG - tunda) : (u - ANGKAT - tunda) / (NAIK - tunda)), m = 1 - Math.exp(-dt * 10); let toleh;
      if (tenang) { const mula = pulang ? 0 : ANGKAT, diAtas = pulang ? u < 1.3 : u > ANGKAT + 1.3, q = diAtas ? F : dasar; uC.uTersingkap.value = 1 - ss(mula, mula + 1.1, u) * (1 - ss(mula + 1.5, mula + 2.8, u)); diri.x = q.x; diri.y = q.y; diri.z = q.z; toleh = diAtas ? 1 : 0; } // tanpa gerak: berpindah di balik kabut
      else { const e = naik(0), f = naik(2); diri.x = lerp(dasar.x, F.x, e); diri.y = lerp(dasar.y, F.y, e) + Math.sin(t * 0.6) * 0.18 * ss(0, 0.25, e); diri.z = lerp(dasar.z, F.z, f); toleh = f; }
      const yaw = lerp(dasar.yaw, F.yaw + Math.PI * 2 * Math.round(dasar.yaw / (Math.PI * 2)), toleh) /* arah pandangnya sudah berputar mengikuti jalannya: menoleh lewat sisi terdekat, jangan satu putaran penuh */, pitch = lerp(dasar.pitch, F.pitch, toleh); if (lirik.y0 !== undefined) { lirik.yaw = klem(lirik.yaw + tuju.yaw - lirik.y0, -0.6, 0.6); lirik.pitch = klem(lirik.pitch + tuju.pitch - lirik.p0, -0.4, 0.5); } if (!disentuh) { lirik.yaw *= Math.exp(-dt * 0.5); lirik.pitch *= Math.exp(-dt * 0.5); }
      lirik.y0 = tuju.yaw = yaw + lirik.yaw; lirik.p0 = tuju.pitch = pitch + lirik.pitch; diri.yaw += (tuju.yaw - diri.yaw) * m; diri.pitch += (tuju.pitch - diri.pitch) * m; diri.fov += (tuju.fov - diri.fov) * m; diri.lx = diri.lz = 0; diri.terbang = [diri.x - px, diri.y - py, diri.z - pz]; // kupu-kupunya ikut terbawa
      uAngkat.value = pulang ? ss(0.5, 3, u) * (1 - ss(PULANG - 3, PULANG, u)) : ss(0, ANGKAT + 1, u) * (1 - 0.75 * ss(ANGKAT + NAIK - 3, ANGKAT + NAIK, u)); pusar.visible = !tenang && uAngkat.value > 0;
      if (pulang) { uDenyut.value *= Math.exp(-dt); uHati.value = Math.min(3.1, uHati.value + dt / 3); /* warnanya diselesaikan walau ia turun lebih cepat */ if (u > (tenang ? 3 : PULANG)) { terbang = pusar.visible = false; diri.terbang = null; if (tenang) uC.uTersingkap.value = 1; kirim({ j: 'terbang', nada: 'mendarat' }); } return; }
      const v = u - ANGKAT - (tenang ? 3.4 : NAIK), w = v - LARI - MEKAR - 0.6; if (v < 0) return; hati.visible = true; const lama = uHati.value; uHati.value = Math.max(lama, v < LARI ? landai(v / LARI) : 1 + 1.1 * ss(LARI + 0.6, LARI + 0.6 + MEKAR, v)); if (lama <= 1 && uHati.value > 1) kirim({ j: 'terbang', nada: 'mekar' });
      if (w > 0) { if (!utuh) { utuh = true; kirim({ j: 'terbang', nada: 'hati' }); } uHati.value = 2.1 + ss(0, 3, w); uDenyut.value = Math.max(0, Math.sin(w * 1.9)) ** 3 * Math.exp(-w * 0.12); if (w > DIAM) this.turun(t); }
    },
  };
}