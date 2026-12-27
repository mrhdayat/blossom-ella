// Dari hasil gambar 3D ke layar: teduh di celah, blur lensa halus, pendar dari yang menyala, lalu warna akhir (ACES).
import * as THREE from '../pustaka/three.module.js';
import { uC } from './cahaya.js';
export class Layar { // satu segitiga yang menutupi seluruh bidang
  static V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  constructor(renderer) { this.r = renderer; this.kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); this.m = new THREE.Mesh(g); this.m.frustumCulled = false; }
  gambar(bahan, tujuan) { this.m.material = bahan; this.r.setRenderTarget(tujuan); this.r.render(this.m, this.kam); }
}
const TINGKAT = 5;
export function buatGambar(renderer, kamera, contoh) {
  const layar = new Layar(renderer), hf = { type: THREE.HalfFloatType, depthBuffer: false }, utama = new THREE.WebGLRenderTarget(1, 1, { format: THREE.RGBFormat, type: THREE.UnsignedInt101111Type, samples: contoh, depthTexture: new THREE.DepthTexture(1, 1) }), kecil = new THREE.WebGLRenderTarget(1, 1, hf), pendar = Array.from({ length: TINGKAT }, () => new THREE.WebGLRenderTarget(1, 1, hf));
  const u = { tGambar: { value: utama.texture }, tKecil: { value: kecil.texture }, tPendar: { value: pendar[0].texture }, tAsal: { value: null }, tDalam: { value: utama.depthTexture }, uDalam: { value: new THREE.Vector2(1 / kamera.near, 1 / kamera.far - 1 / kamera.near) }, uAmbang: { value: 0 }, uTeduh: { value: 1 }, uPx: { value: new THREE.Vector2() }, fokus: { value: 3 }, buka: { value: 0.003 }, rasio: { value: 1 }, uPendar: { value: 0.16 }, toneMappingExposure: { value: 1 }, uSketsa: { value: new THREE.Vector4(0, 0, 0, 0) }, uKupu: { value: new THREE.Vector3(0, -99, 0) }, uSudut: { value: new THREE.Vector2() }, uKam: { value: kamera.matrixWorld }, uDerau: uC.uDerau, uAsal: uC.uAsal };
  // Peta kedalaman gambar 3D sebanding dengan 1 / jarak, jadi cukup dikali dan ditambah. Yang di tangan (buket) digambar paling depan dan selalu tajam
  const K = 'varying vec2 vUv; uniform sampler2D tGambar, tKecil, tPendar, tAsal; uniform vec2 uPx; uniform sampler2D tDalam; uniform vec2 uDalam; uniform float fokus, buka, rasio, uPendar, uAmbang, uTeduh; float seper(float d) { return d < .101 ? 1. / fokus : uDalam.x + uDalam.y * d; } float lebar(float a) { float s = 1. - fokus * a; return min(abs(s), s < 0. ? .6 : .55) * buka; }\n';
  // Pembukaan: tamannya sketsa pensil di kertas putih, lalu warnanya merembes dari langkah pertama. uSketsa: kuat, sejauh mana sudah digambar (0 sampai 1), jari-jari warnanya (m)
  const SKETSA = /* glsl */ `
uniform vec4 uSketsa; uniform vec3 uKupu; uniform vec2 uSudut, uAsal; uniform mat4 uKam; uniform sampler2D uDerau;
float tk(vec3 c) { return log2(dot(c, vec3(.24, .64, .12)) + .03); }
vec3 sketsa(vec3 w, vec4 g, ivec2 i) {
  vec3 ar = mat3(uKam) * normalize(vec3((vUv * 2. - 1.) * uSudut, -1.)); float a = max(g.a, .004), j = 1. / a; vec3 P = uKam[3].xyz + ar * j; vec2 k = vec2(atan(ar.x, -ar.z), asin(clamp(ar.y, -1., 1.))); // goresannya menempel pada arah pandang, jadi tidak ikut bergeser saat ia menoleh
  ivec2 b = textureSize(tGambar, 0) - 1, s = ivec2(max(1, b.y / 900)); ivec2 i1 = min(i + s * ivec2(1, 0), b), i2 = max(i - s * ivec2(1, 0), ivec2(0)), i3 = min(i + s * ivec2(0, 1), b), i4 = max(i - s * ivec2(0, 1), ivec2(0)); vec4 r1 = baca(i1), r2 = baca(i2), r3 = baca(i3), r4 = baca(i4); r1.a = max(r1.a, .004); r2.a = max(r2.a, .004); r3.a = max(r3.a, .004); r4.a = max(r4.a, .004);
  float tepi = max(abs(r1.a + r2.a - 2. * a), abs(r3.a + r4.a - 2. * a)) / max(a, max(max(r1.a, r2.a), max(r3.a, r4.a))), urat = length(vec2(tk(r1.rgb) - tk(r2.rgb), tk(r3.rgb) - tk(r4.rgb)));
  float dekat = 1. / (1. + j * .06), gr = texture(uDerau, vec2(dot(k, vec2(.8, .6)) * .24, dot(k, vec2(-.6, .8)) * 3.1)).b, gs = texture(uDerau, vec2(dot(k, vec2(.5, -.86)) * .24, dot(k, vec2(.86, .5)) * 3.1)).b, serat = texture(uDerau, k * 4.3).b, pekat = max(w.r, max(w.g, w.b)) - min(w.r, min(w.g, w.b)), gelap = 1. - dot(w, vec3(.24, .64, .12)) + pekat * .55; bool langit = j > 150.;
  float tinta = min(smoothstep(.10, .45, tepi) * .80 + smoothstep(.40, 1.6, urat) * .42, .85) * mix(.26, 1., dekat);
  tinta += langit ? smoothstep(.0, .30, (w.b - w.r - .10) * 1.6 - (texture(uDerau, vec2(dot(k, vec2(.8, .6)) * .42, dot(k, vec2(-.6, .8)) * 6.5)).b - .5) * 1.1) * .15 : smoothstep(.0, .24, (gelap - mix(.40, .58, dekat)) * .9 - (gr - .5) * mix(.45, .62, dekat)) * mix(.40, .34, dekat) + smoothstep(.0, .24, (gelap - .86) * .9 - (gs - .5) * .62) * .24 * dekat; // langit birunya diarsir, awannya dibiarkan putih
  tinta *= .62 + .62 * smoothstep(.30, .62, serat); float urut = .55 * texture(uDerau, k * .35).r + .42 * min(j / 70., 1.); tinta *= smoothstep(urut * .92, urut * .92 + .09, uSketsa.y);
  vec3 kertas = vec3(.968, .948, .918) * (1. - .045 * (serat - .5)), c;
  float D = langit ? 96. + 80. * max(ar.y, 0.) : min(length(P.xz - uAsal), 100.), n = texture(uDerau, langit ? k * .3 : P.xz * .045 + P.y * .03).r - .5, f = uSketsa.z - D * (1. + n * .55) + n * 1.2, l = .35 + D * .06; // langitnya terwarnai terakhir, dari cakrawala ke atas
  float cat = max(smoothstep(-l, l, f), 1. - smoothstep(.16, .40, distance(P, uKupu))), pigmen = exp(-pow((f - l * .4) / (l * .8), 2.)); c = mix(kertas, w * (1. - .16 * pigmen), cat);
  return mix(w, c * (1. - clamp(tinta, 0., .92) * (1. - vec3(.27, .22, .30)) * (1. - smoothstep(l * 2., l * 7., f))), uSketsa.x);
}
`;
  const kaca = (isi, lain) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: Layar.V, fragmentShader: K + isi, ...lain });
  // Teduh di celah: enam pasang titik di sekeliling piksel. 1 / jarak berubah lurus di permukaan datar, jadi rata-rata sepasang titik yang berseberangan hanya lebih dekat daripada tengahnya kalau di situ ada lekukan
  const buram = kaca(`float celah(float a, float j) { if (a < .013 || a > 6.) return 1.; const float R = .42; float r = clamp(R * a * .95, .004, .09), o = 0.;
    for (int i = 0; i < 6; i++) { float f = (float(i) + j) / 6., s = float(i) * 1.0472 + j * 3.1416; vec2 q = r * f * vec2(cos(s), sin(s) * rasio); float p = (seper(texture2D(tDalam, vUv + q).r) - a) / (a * a), n = (seper(texture2D(tDalam, vUv - q).r) - a) / (a * a); o += clamp((min(p, .5) + min(n, .5)) / (R * f + .05) - .06, 0., 1.) * step(max(p, n), 1.1); }
    return 1. - o / 6.; }
  void main() { float a = seper(texture2D(tDalam, vUv).r), c = lebar(a); vec4 n = vec4(min(texture2D(tGambar, vUv).rgb, vec3(12.)), 1.);
    if (c > .0003) for (int i = 0; i < 14; i++) { float f = float(i) + .5, r = c * sqrt(f / 14.), s = f * 2.39996; vec2 q = vUv + r * vec2(cos(s), sin(s) * rasio); float b = smoothstep(.35 * r, r + 1e-5, lebar(seper(texture2D(tDalam, q).r))); n += vec4(min(texture2D(tGambar, q).rgb, vec3(6.)) * b, b); }
    gl_FragColor = vec4(n.rgb / n.a, celah(a, fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005837)))))); }`);
  const turun = kaca('void main() { vec3 c = texture2D(tAsal, vUv + uPx).rgb + texture2D(tAsal, vUv - uPx).rgb + texture2D(tAsal, vUv + vec2(uPx.x, -uPx.y)).rgb + texture2D(tAsal, vUv - vec2(uPx.x, -uPx.y)).rgb; c *= .25; if (uAmbang > 0.) c *= smoothstep(uAmbang, uAmbang * 2.2, max(c.r, max(c.g, c.b))); gl_FragColor = vec4(c, 1.); }'); // hanya yang benar-benar menyala yang berpendar
  const naik = kaca('void main() { vec3 c = vec3(0.); for (int i = 0; i < 8; i++) { float a = float(i) * .7854; c += texture2D(tAsal, vUv + uPx * 1.6 * vec2(cos(a), sin(a))).rgb; } gl_FragColor = vec4(c * .125 * .62, 1.); }', { blending: THREE.AdditiveBlending, transparent: true });
  const akhir = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'in vec3 position; in vec2 uv; out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'precision highp float;\n#define varying in\n#define texture2D texture\n#include <tonemapping_pars_fragment>\n#include <colorspace_pars_fragment>\nout vec4 hasil;\n' + K + 'vec4 baca(ivec2 i) { return vec4(texelFetch(tGambar, i, 0).rgb, seper(texelFetch(tDalam, i, 0).r)); }\n' + SKETSA + `void main() {
    ivec2 i = ivec2(gl_FragCoord.xy), e = textureSize(tDalam, 0) - 1; vec4 g0 = baca(i); float c = min(lebar(g0.a), min(min(lebar(seper(texelFetch(tDalam, min(i + ivec2(1, 0), e), 0).r)), lebar(seper(texelFetch(tDalam, max(i - ivec2(1, 0), ivec2(0)), 0).r))), min(lebar(seper(texelFetch(tDalam, min(i + ivec2(0, 1), e), 0).r)), lebar(seper(texelFetch(tDalam, max(i - ivec2(0, 1), ivec2(0)), 0).r))))); // tepi benda yang tajam tetap tajam
    vec2 q = 1.2 / vec2(textureSize(tKecil, 0)); vec4 k = texture(tKecil, vUv); float td = (k.a + texture(tKecil, vUv + q).a + texture(tKecil, vUv - q).a + texture(tKecil, vUv + vec2(q.x, -q.y)).a + texture(tKecil, vUv - vec2(q.x, -q.y)).a) * .2;
    vec3 w = mix(g0.rgb, k.rgb, smoothstep(.0005, .0018, c)); w *= mix(vec3(1.), mix(vec3(.20, .21, .25), vec3(1.), td), uTeduh * smoothstep(.014, .05, g0.a)); w += texture(tPendar, vUv).rgb * uPendar;
    vec3 x = ACESFilmicToneMapping(max(w, 0.)); float l = dot(x, vec3(.2126, .7152, .0722)); x = mix(vec3(l), x, 1.06); x += (vec3(.012, .002, -.012) * smoothstep(.35, .9, l) + vec3(-.006, .001, .009) * smoothstep(.4, .0, l)) * smoothstep(0., .05, l); vec2 g = vUv - .5; x *= 1. - .30 * dot(g, g); // sedikit hangat di terang, sejuk di gelap
    hasil = sRGBTransferOETF(vec4(clamp(x, 0., 1.), 1.)); if (uSketsa.x > 0.) hasil.rgb = sketsa(hasil.rgb, g0, i); hasil.rgb += (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005837)))) - .5) / 255.; }` });
  return { u, utama,
    ukuran(w, h) { utama.setSize(w, h); const a = Math.ceil(w / 2), b = Math.ceil(h / 2); kecil.setSize(a, b); pendar.forEach((t, i) => t.setSize(Math.max(2, a >> (i + 1)), Math.max(2, b >> (i + 1)))); u.rasio.value = w / h; },
    gambar(scene) {
      renderer.setRenderTarget(utama); renderer.clear(); renderer.render(scene, kamera); layar.gambar(buram, kecil);
      let asal = kecil; for (const t of pendar) { u.uAmbang.value = asal === kecil ? 1.9 / u.toneMappingExposure.value : 0; u.tAsal.value = asal.texture; u.uPx.value.set(0.5 / asal.width, 0.5 / asal.height); layar.gambar(turun, t); asal = t; }
      const ac = renderer.autoClear; renderer.autoClear = false; for (let i = TINGKAT - 1; i > 0; i--) { u.tAsal.value = pendar[i].texture; u.uPx.value.set(1 / pendar[i].width, 1 / pendar[i].height); layar.gambar(naik, pendar[i - 1]); } renderer.autoClear = ac;
      layar.gambar(akhir, null);
    } };
}
