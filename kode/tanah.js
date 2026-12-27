// Tanah lembah, bukit di kejauhan, dan danau yang memantulkan langit dan lereng nama.
import * as THREE from '../pustaka/three.module.js';
import { AX, AZ, DANAU, tinggi, derau2 } from './dunia.js';
import { bahan, uC } from './cahaya.js';
import { SOSOK, uS } from './sosok.js';

const K_TANAH = /* glsl */ `uniform sampler2D tJalan, tJalanN, tTepi, tTepiN, tHamparan, tHamparanN, tGugur, tGugurN, tKasar;
vec2 dx, dy; const mat2 PT = mat2(.584, .438, -.438, .584);
vec3 lapis(sampler2D s, vec2 u, float z, float k) { vec3 c = vec3(0.); if (k < .99) c = textureGrad(s, u * z, dx * z, dy * z).rgb * (1. - k); if (k > .01) c += textureGrad(s, PT * u * z + .37, PT * dx * z, PT * dy * z).rgb * k; return c; } // dua putaran dicampur, supaya ulangannya tidak terlihat
`;

// tek: jalan, tepi, hamparan, gugur (masing-masing dengan arah permukaannya), dan kasar-tanah
export function buatTanah(scene, tek) {
  const N = 185, g = new THREE.BufferGeometry(), p = new Float32Array(N * N * 3), n = new Float32Array(N * N * 3), idx = new Uint32Array((N - 1) * (N - 1) * 6), v = new THREE.Vector3(), t = (i) => { const u = (i / (N - 1)) * 2 - 1; return (0.52 * u + 0.48 * u ** 3) * 99.6; };
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = (j * N + i) * 3, x = AX + 100 + t(i), z = AZ + 100 + t(j); p[q] = x; p[q + 1] = tinggi(x, z); p[q + 2] = z; v.set(tinggi(x - 0.8, z) - tinggi(x + 0.8, z), 1.6, tinggi(x, z - 0.8) - tinggi(x, z + 0.8)).normalize(); n[q] = v.x; n[q + 1] = v.y; n[q + 2] = v.z; if (i < N - 1 && j < N - 1) { const a = j * N + i; idx.set([a, a + N, a + 1, a + 1, a + N, a + N + 1], k); k += 6; } }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  const T = (n) => ({ value: tek[n] }), m = new THREE.Mesh(g, bahan({ jatuh: false, sisi: THREE.FrontSide, uniforms: { tJalan: T('jalan'), tJalanN: T('jalan_n'), tTepi: T('tepi'), tTepiN: T('tepi_n'), tHamparan: T('hamparan'), tHamparanN: T('hamparan_n'), tGugur: T('gugur'), tGugurN: T('gugur_n'), tKasar: T('kasar-tanah') }, kepalaF: K_TANAH, v: 'P = position; Nw = normal;', f: `
    vec2 pw = vW.xz, p = vec2(pw.x, -pw.y); dx = dFdx(p); dy = dFdy(p); vec4 pt = texture2D(uPeta, keDunia(pw)), lk = texture2D(uLukis, keDunia(pw)); float j = distance(vW, cameraPosition), jl = pt.r * 6., nr = derau(p * 3.1) - .5, nh = derau(p * 11.) - .5, md = texture2D(uDerau, pw * .045).r, hl = texture2D(uDerau, pw * .37).b, lb = texture2D(uDerau, pw * .013 + .2).g;
    // Jalan berkerikil, pinggirnya serasah daun, lalu hamparan rumput dan semanggi: hanya lapisan yang terlihat di titik itu yang dibaca
    float k = smoothstep(.35, .65, derau(p * .55)), mr = 1. - smoothstep(.48, 1.08, jl + nr * .34), hij = smoothstep(.16, .42, smoothstep(.80, 1.60, jl) * (1. - pt.a * .34) + nr * .30 + nh * .16); vec3 a = vec3(.1), t = vec3(0.), an = vec3(.5, .5, 1.), tn = vec3(0.); vec2 ks = vec2(.8);
    if (mr > .04) { a = lapis(tJalan, p, 1. / 1.7, k); an = lapis(tJalanN, p, 1. / 1.7, k); ks.x = texture2D(tKasar, p / 1.7).r; }
    if (mr < .96) {
      if (hij < .99) { vec3 b = lapis(tTepi, p, 1. / 2.1, k); t = mix(vec3(dot(b, vec3(.33))), b, .55) * vec3(.46, .43, .34) * (1. - hij); tn = lapis(tTepiN, p, 1. / 2.1, k) * (1. - hij); ks.y = texture2D(tKasar, p / 2.1).g; }
      if (hij > .01) { vec3 h = lapis(tHamparan, p, 1. / 1.1, 1. - k); t += h * mix(vec3(1.75, 1.72, .98), vec3(1.30, 1.55, .84), derau(p * .6)) * mix(vec3(1.16, 1.02, .80), vec3(.80, .92, .84), smoothstep(.30, .70, lb)) * (.70 + .60 * mix(hl, md, .5)) * hij; tn += lapis(tHamparanN, p, 1. / 1.1, 1. - k) * hij; ks.y = mix(ks.y, .82, hij); }
    }
    float ha = dot(a, vec3(.33)), hb = dot(t, vec3(.33)), jj = smoothstep(-.16, .16, (mr - .5) * .9 + (ha - hb) * .6 + (derau(p * 9.) - .5) * .35); a = mix(vec3(ha), a, .42) * vec3(1.62, 1.56, 1.42); alb = mix(t, a, jj); vec3 q = mix(tn, an, jj) * 2. - 1.; kasar = mix(ks.y, ks.x, jj); kilap = 1.;
    alb *= .92 + .4 * derau(p * .9 + 3.); float lembap = .55 * smoothstep(.52, .80, derau(p * .7 + 21.) * .6 + derau(p * 2.3) * .4) * jj, air = 1. - smoothstep(.03, .34, vW.y - (${DANAU.air.toFixed(2)}) + nr * .10); air *= step(pt.b, .8); lembap = max(lembap, air); alb = mix(alb, vec3(.105, .092, .070) * (.6 + hb * 3.), air * .75) * (1. - .38 * lembap); kasar = mix(kasar, .30, lembap * .8); // tanah lembap lebih gelap dan lebih licin
    float rumpunan = smoothstep(6., 26., j) * hij; vec2 gn = texture2D(uDerau, pw * .17).rg + texture2D(uDerau, pw * .61).gb * .6 - .8; // dari jauh, rumpun rumputnya tetap punya sisi terang dan gelap
    sela = 1. - .50 * lk.a * hij * smoothstep(30., 6., j);

    // Hamparan bunga di kejauhan
    float muncul = smoothstep(0., 5., uGelombang - distance(pw, uAsal)), bt = texture2D(uDerau, mat2(.79, .61, -.61, .79) * pw * .53).a * .5 + texture2D(uDerau, pw * .213 + .37).b * .5, kp = lk.a * hij * max(uCermin, smoothstep(6., 34., j)) * mix(smoothstep(.66 - lk.a * .40, .80 - lk.a * .30, bt), 1., max(uCermin, smoothstep(55., 110., j) * .55)) * .8 * muncul;
    vec3 bg = pow(lk.rgb, vec3(2.2)); vec2 tl = pw.y < -30. ? tulisan(pw) : vec2(9., 0.); float hr = smoothstep(.22, -.12, tl.x) * smoothstep(tl.y, tl.y + .03, uNama); bg = mix(mix(bg, vec3(.90, .84, .82), smoothstep(1.7, 1.1, tl.x)), vec3(.50, .012, .20), hr); alb = mix(alb, bg * (.62 + .5 * bt) * (.95 + .13 * hembus(pw)), kp); tembus = bg * kp * .6; kasar = mix(kasar, .9, kp);
    vec2 tt = pw.y > 9. ? tutup(pw) : vec2(9., 0.); float ht = smoothstep(1.05, .7, tt.x) * smoothstep(1. + tt.y, 1.08 + tt.y, uHati) * hij; alb = mix(alb, vec3(.50, .012, .20) * (.62 + .5 * bt), ht * .8 * smoothstep(2., 20., j));

    // Kelopak gugur di bawah pohon: tiap kelopak punya ambang munculnya sendiri, jadi menipis satu per satu ke luar tajuk
    float gg = pt.a * (.62 + .5 * texture2D(uDerau, pw * .43).g) * mix(1., .72, hij) * muncul, ada = 0.; if (gg > .02) { vec2 ug = p / 1.5, us = ug + vec2(.0025, .004); vec4 g = texture2D(tGugur, ug); vec3 gi = texture2D(tGugurN, ug).xyz; ada = g.a * smoothstep(-.10, .10, gg * 1.10 - gi.z); float by = textureLod(tGugur, us, 1.5).a * smoothstep(-.12, .12, gg * 1.10 - textureLod(tGugurN, us, 1.5).z);
      float rata = clamp(fwidth(ug.x) * 220. - .6, 0., 1.); ada = mix(smoothstep(.25, .6, ada), ada, rata); alb *= 1. - .36 * by * (1. - ada); vec3 wg = g.rgb / max(g.a, .08); alb = mix(alb, wg * vec3(.92, .76, .84) * (.66 + .5 * fract(gi.z * 7.)) * (.84 + .3 * derau(p * 4.)), ada); q = normalize(mix(vec3(q.xy * 1.25, q.z), vec3(gi.xy * 2. - 1., .75), ada)); kasar = mix(kasar, .55, ada); tembus = mix(tembus, alb * .25, ada); }
    N = normalize(N * max(q.z, .2) + vec3(q.x, 0., -q.y) * (1. - .5 * lembap) + vec3(gn.x, 0., gn.y) * .55 * rumpunan);`, akhir: 'c += (alb + .01) * vec3(1., .72, .8) * riakan(pw) * .7 + vec3(1., .12, .42) * (hr * kp * uMalam * (.55 + 1.1 * exp(-pow((fract(uWaktu * .055) * 1.4 - .2 - tl.y) * 7., 2.))) + ht * uMalam * .75 * smoothstep(3., 30., j)) + smoothstep(4., 40., j) * mix(vec3(1., .46, .20), vec3(1., .20, .46), clamp(uHati - 2.1, 0., 1.)) * (.05 + .42 * exp(-pow((jl - 1.05) * 1.7, 2.))) * smoothstep(1.9, 1.2, jl) * smoothstep(0., .02, uHati - pt.g) * uMalam;' })); // cahaya lampu kecilnya jatuh di tepi jalan
  m.frustumCulled = false; m.layers.enable(1); m.renderOrder = 4; scene.add(m); // digambar sesudah tanamannya: yang tertutup bunga tidak ikut dihitung
  // Bukit berhutan di kejauhan, makin jauh makin menyatu dengan kabut. Garis tepinya bergerigi oleh pucuk-pucuk pohon
  for (const [r, t, s, w, gr] of [[128, 21, 5, 0.42, 1.7], [185, 34, 4, 0.72, 1.9], [265, 52, 3, 0.88, 2.2]]) {
    const q = [], ix = [], n = 900; for (let i = 0; i <= n; i++) { const a = ((i % n) / n) * Math.PI * 2, y = t * (0.45 + 0.75 * derau2(Math.cos(a) * s + r, Math.sin(a) * s)) + gr * (derau2((i % n) * 0.55, r) + 0.6 * derau2((i % n) * 0.13, r + 7)); q.push(Math.sin(a) * r, -14, -14 - Math.cos(a) * r, Math.sin(a) * r, y, -14 - Math.cos(a) * r); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); b.setIndex(ix);
    const c = new THREE.Mesh(b, bahan({ jatuh: false, v: 'P = position; Nw = normalize(vec3(-position.x, 60., -position.z));', f: 'vec2 ub = vec2(atan(vW.x, vW.z) * ' + (r * 0.11).toFixed(1) + ', vW.y * .13); vec4 dr = texture2D(uDerau, ub * .5), ds = texture2D(uDerau, ub * 1.7); float tj = dr.r * .5 + ds.g * .5; alb = mix(vec3(.030, .052, .022), vec3(.105, .130, .050), smoothstep(.28, .72, tj)); alb = mix(alb, vec3(.30, .19, .21), smoothstep(.62, .74, dr.a) * .5); N = normalize(N + vec3(ds.r - .5, (ds.b - .5) * 1.6, ds.a - .5) * 1.2); sela = mix(.45, 1., tj);', akhir: 'c = mix(c, warnaKabut(vW - cameraPosition), ' + w.toFixed(2) + ' * (1. - .30 * smoothstep(0., 40., vW.y)));' })); c.renderOrder = -9; c.frustumCulled = false; c.layers.enable(1); scene.add(c);
  }
}

// Danau: permukaannya memantulkan gambar lembah yang dibalik (dirender kecil), ditambah riak. Ikan di bawahnya memakai hitungan yang sama, jadi menyatu dengan airnya
export const MUKA_AIR = /* glsl */ `uniform sampler2D tPantul; uniform mat4 uProj; uniform vec4 uCincin[6]; ${SOSOK}
vec2 riakAir(vec2 p, float j) { float t = uWaktu; vec2 r = (texture2D(uDerau, p * .16 + vec2(t * .012, t * .007)).rg + texture2D(uDerau, p * .43 - vec2(t * .019, -t * .013)).gb - 1.) * .5;
  for (int i = 0; i < 6; i++) { vec4 k = uCincin[i]; float u = t - k.z; if (u > 5.) continue; vec2 d = p - k.xy; float l = length(d), g = l - u * .36; r += d / max(l, .03) * sin(g * 27.) * exp(-g * g * 20. - u * .85) * k.w; } // lingkaran yang melebar dari ikan atau tetes air
  return r * mix(1., .35, smoothstep(6., 40., j)); }
vec4 pantulan(vec3 w, vec3 V, vec2 r) { vec4 k = uProj * vec4(w, 1.), s = sosok(w, V, r); float f = min(1., .03 + .97 * pow(1. - max(dot(V, normalize(vec3(r.x * .16, 1., r.y * .16))), 0.), 4.2)); return vec4(texture2D(tPantul, clamp(k.xy / k.w + vec2(r.x * .035, r.y * .09), .002, .998)).rgb * (1. - s.a) + s.rgb, max(f, min(.8, s.a + dot(s.rgb, vec3(.12))))); } // a: seberapa kuat pantulannya
vec3 dasarAir(float dl) { return mix(vec3(.16, .19, .12), vec3(.020, .065, .070), smoothstep(0., 1.2, dl)) * (uAtas * .9 + uSinar * .08); }
`;
export function buatDanau(scene, renderer) {
  const rt = new THREE.WebGLRenderTarget(640, 360, { type: THREE.HalfFloatType }), kam = new THREE.PerspectiveCamera(), uv = new THREE.Matrix4(), g = new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2); kam.layers.set(1);
  const uAir = { ...uS, tPantul: { value: rt.texture }, uProj: { value: uv }, uCincin: { value: [...Array(6)].map(() => new THREE.Vector4(0, 0, -99, 0)) } }; let ke = 0;
  const m = new THREE.Mesh(g, bahan({ jatuh: false, sisi: THREE.FrontSide, uniforms: uAir, v: `P = vec3(position.x * 17. + ${DANAU.x.toFixed(1)}, ${DANAU.air.toFixed(2)}, position.z * 14. + ${DANAU.z.toFixed(1)});`, kepalaF: MUKA_AIR, f: `
    float dl = ${DANAU.air.toFixed(2)} - tinggi(vW.xz); if (dl < -.02) discard; vec2 r = riakAir(vW.xz, distance(vW, cameraPosition)); vec4 pt = pantulan(vW, V, r); alb = vec3(0.);
    float kilat = pow(max(dot(reflect(-V, normalize(vec3(r.x * .5, 1., r.y * .5))), uSurya), 0.), 420.) * 26.;`, akhir: 'c = mix(dasarAir(dl), pt.rgb, pt.a) + uSinar * kilat * .5; c = mix(c, vec3(.9) * (uAtas + uSinar * .2), (1. - smoothstep(.0, .05, dl + r.x * .06)) * .35);' }));
  m.frustumCulled = false; m.renderOrder = 5; scene.add(m);
  const BIAS = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1), arah = new THREE.Vector3(), bidang = new THREE.Plane(), kl = new THREE.Vector4(), q = new THREE.Vector4();
  const bola = new THREE.Sphere(new THREE.Vector3(DANAU.x, DANAU.air, DANAU.z), 15), pandang = new THREE.Frustum(), pv = new THREE.Matrix4();
  return { m, u: uAir, riak(x, z, t, kuat) { uAir.uCincin.value[ke = (ke + 1) % 6].set(x, z, t, kuat); }, terlihat: (kamera) => pandang.setFromProjectionMatrix(pv.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse)).intersectsSphere(bola), pantulkan(kamera) {
    const y = DANAU.air; kam.position.set(kamera.position.x, 2 * y - kamera.position.y, kamera.position.z); kamera.getWorldDirection(arah); arah.y *= -1; kam.up.set(0, 1, 0); kam.fov = kamera.fov; kam.aspect = kamera.aspect; kam.near = 0.3; kam.far = 420; kam.updateProjectionMatrix(); kam.lookAt(arah.add(kam.position)); kam.updateMatrixWorld(); kam.matrixWorldInverse.copy(kam.matrixWorld).invert();
    uv.multiplyMatrices(BIAS, kam.projectionMatrix).multiply(kam.matrixWorldInverse);
    bidang.set(new THREE.Vector3(0, 1, 0), -y + 0.02).applyMatrix4(kam.matrixWorldInverse); kl.set(bidang.normal.x, bidang.normal.y, bidang.normal.z, bidang.constant); const e = kam.projectionMatrix.elements; q.set((Math.sign(kl.x) + e[8]) / e[0], (Math.sign(kl.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); kl.multiplyScalar(2 / kl.dot(q)); e[2] = kl.x; e[6] = kl.y; e[10] = kl.z + 1; e[14] = kl.w; kam.projectionMatrixInverse.copy(kam.projectionMatrix).invert(); // yang di bawah air tidak ikut terpantul
    m.visible = false; uC.uCermin.value = 1; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, kam); m.visible = true; uC.uCermin.value = 0; // di pantulan, bunganya cukup dari lukisan di tanah
  } };
}
