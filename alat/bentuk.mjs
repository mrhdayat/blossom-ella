
// Bentuk kelopak: garis tengah diintegralkan dari sudut phi(v), penampangnya dilengkungkan mengelilingi sumbu.
export const TAU = Math.PI * 2, D = Math.PI / 180;
export const lerp = (a, b, t) => a + (b - a) * t, klem = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const ss = (a, b, x) => { const t = klem((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const acak = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const M = 40;
export const jarakU = (i, n) => Math.sin((Math.PI / 2) * ((2 * i) / n - 1)), jarakV = (j, n, k) => { const t = j / n; return lerp(t, 0.5 - 0.5 * Math.cos(Math.PI * t), k); };
export function garis(p, b) {
  const r = new Float64Array(M + 1), y = new Float64Array(M + 1), ph = new Float64Array(M + 1); let R = p.r0(b), Y = p.y0;
  for (let k = 0; k <= M; k++) { const f = p.phi(k / M, b); ph[k] = f; r[k] = R; y[k] = Y; R = Math.max(0.004, R + ((Math.sin(f) * p.L) / M) * (p.kr ? p.kr(b) : 1)); Y += (Math.cos(f) * p.L) / M; }
  return { r, y, ph };
}
const baca = (t, v) => { const x = klem(v) * M, i = Math.min(M - 1, x | 0); return t[i] + (t[i + 1] - t[i]) * (x - i); };
export function titik(p, b, g, u, v) {
  const vv = v * p.ujung(u), r = baca(g.r, vv), y = baca(g.y, vv), f = baca(g.ph, vv), w = p.W * p.lebar(vv);
  const rho = p.rho(r, f, w, b), a = (u * w) / rho, lat = rho * Math.sin(a), inn = rho * (1 - Math.cos(a)) + p.riak(u, vv, b);
  const rr = r - inn * Math.cos(f), yy = y + inn * Math.sin(f), c = Math.cos(p.th), s = Math.sin(p.th);
  return [rr * c - lat * s + (p.mx || 0) * yy * b, yy, rr * s + lat * c + (p.mz || 0) * yy * b];
}
const tiga = (s, a, b, c, d) => (s < 0.3 ? lerp(a, b, s / 0.3) : s < 0.62 ? lerp(b, c, (s - 0.3) / 0.32) : lerp(c + (d - c) * 0.25, d, (s - 0.62) / 0.38));
export function mawar(biji, N = 38) {
  // Mangkuk mawar kebun: inti menutup ke dalam, kelopak tengah tegak melengkung dengan bibir tergulung ke luar, kelopak luar lebar dan rebah
  const R = acak(biji), j = () => R() - 0.5, k = [], mx = j() * 0.16, mz = j() * 0.16;
  for (let i = 0; i < N; i++) {
    const s = i / (N - 1), f1 = R() * TAU, f2 = R() * TAU, f3 = R() * TAU, tk = R(), lk = ss(0.02, 0.4, s), jr = j() * 26 * lk;
    const a0 = lerp(34, 86, Math.pow(s, 0.8)), a1 = tiga(s, 0, 12, 36, 80) + jr, a2 = tiga(s, -44, -14, 16, 78) + jr * 1.1, bibir = tiga(s, 6, 38, 66, 50) * (0.35 + R() * 1.05), mb = lerp(0.8, 0.6, ss(0.2, 0.9, s)) - R() * 0.08;
    const L = lerp(0.58, 1.04, Math.pow(s, 0.62)) * (1 + j() * 0.24), W = lerp(0.27, 0.66, Math.pow(s, 0.72)) * (1 + j() * 0.26), mulai = lerp(0.42, 0, s), maju = (b) => ss(mulai, mulai + 0.58, b);
    const amp = lerp(0.016, 0.062, s) * L * (0.6 + R() * 0.9), gulung = lerp(0.02, 0.3, ss(0.25, 0.9, s)) * (0.2 + R() * 1.2), puntir = 0.1 + j() * 0.4 * lk;
    k.push({ jenis: 0, s, acak: R(), L, W, th: i * 2.39996 + j() * lerp(0.9, 0.5, s), y0: lerp(0.07, 0, s) + j() * 0.09 * (1 - s), kv: 0.55, mx: mx * (1 - s) + j() * 0.2 * (1 - 0.6 * s), mz: mz * (1 - s) + j() * 0.2 * (1 - 0.6 * s), r0: (b) => lerp(0.006, 0.1, s) + 0.03 * s * b,
      phi: (v, b) => { const t = maju(b), K = lerp(24, 54, s) * D * Math.pow(1 - v, 1.1) - lerp(34, 88, s) * D * Math.pow(v, 1.45), B = (v < 0.45 ? lerp(a0, a1, ss(0, 0.45, v)) : lerp(a1, a2, ss(0.45, 0.8, v))) * D + bibir * D * Math.pow(ss(mb, 1, v), 1.35); return lerp(K, B, t); },
      lebar: (v) => (v < 0.6 ? 0.26 + 0.74 * Math.pow(Math.sin((Math.PI / 2) * (v / 0.6)), 0.95) : 1),
      ujung: (u) => { const q = Math.abs(u); return 0.46 + 0.54 * Math.sqrt(Math.max(0, 1 - q * q * (0.35 + 0.65 * q * q))) - (0.045 * tk * Math.exp(-Math.pow((u - 0.3 * (tk - 0.5)) / 0.24, 2)) + 0.03 * Math.sin(u * 3.6 + f1)) * (1 - q * q); },
      rho: (r, f, w, b) => { const t = maju(b), kr = r / Math.max(Math.cos(f), 0.32); return Math.max(lerp(kr, lerp(0.42, 0.95, s) * L, t * ss(0.2, 0.9, s) * 0.8), w / lerp(2.2, 1.2, s)); },
      riak: (u, v, b) => { const t = maju(b), q = Math.abs(u); return puntir * u * W * ss(0.05, 0.6, v) * (0.25 + 0.75 * t) - gulung * W * Math.pow(q, 3) * ss(0.4, 1, v) * (0.04 + 0.96 * t) + amp * lerp(0.3, 1, t) * ss(0.25, 1, v) * (0.35 + 0.65 * q) * (Math.sin(u * 3.1 + f1 + v * 2.2) * 0.62 + Math.sin(u * 6.4 + f3) * 0.38) + amp * 0.3 * t * ss(0.72, 1, v) * Math.sin(u * 7.5 + f2); } });
  }
  for (let i = 0; i < 5; i++) { // kelopak hijau (sepal)
    const f1 = R() * TAU, buka = (118 + j() * 40) * D;
    k.push({ jenis: 1, s: 1, acak: R(), L: 0.66 * (1 + j() * 0.2), W: 0.115, th: i * TAU / 5 + 0.3 + j() * 0.2, y0: -0.01, r0: () => 0.125,
      phi: (v, b) => { const t = ss(0.05, 0.75, b); return lerp(56 * D * Math.pow(1 - v, 1.05) - 34 * D * Math.pow(v, 1.3), lerp(80 * D, buka, ss(0, 0.5, v)) + 0.5 * ss(0.6, 1, v), t); },
      lebar: (v) => Math.pow(1 - v, 0.72) * Math.pow(v + 0.28, 0.34) * 1.35, ujung: () => 1,
      rho: (r, f, w) => Math.max(r / Math.max(Math.cos(f), 0.4), w / 0.9), riak: (u, v, b) => 0.02 * Math.sin(v * 5 + f1) * v * b });
  }
  return k;
}
export function tulip(biji) {
  const R = acak(biji), j = () => R() - 0.5, k = [];
  for (let i = 0; i < 6; i++) {
    const luar = i % 2 === 0 ? 1 : 0, f1 = R() * TAU, f2 = R() * TAU, L = (luar ? 1 : 0.96) * (1 + j() * 0.05), buka = lerp(0.12, 0.27, luar) + j() * 0.12, amp = 0.014;
    k.push({ jenis: 0, s: luar, acak: R(), L, W: 0.41 * (1 + j() * 0.06), th: i * TAU / 6 + j() * 0.1, y0: luar ? 0 : 0.03, r0: (b) => (luar ? 0.075 : 0.042) + 0.01 * b, kr: (b) => (luar ? 1 : lerp(0.8, 0.93, b)),
      phi: (v, b) => { const t = ss(0, 1, b), K = lerp(1.25, 0.02, ss(0, 0.3, v)) - 0.66 * ss(0.36, 1, v), B = lerp(1.36, buka, ss(0, 0.33, v)) - 0.1 * ss(0.3, 0.7, v) + (0.2 + 0.2 * luar) * Math.pow(ss(0.68, 1, v), 1.3); return lerp(K, B, t); },
      lebar: (v) => (v < 0.5 ? lerp(0.4, 1, Math.sin((Math.PI / 2) * (v / 0.5))) : Math.pow(Math.max(0, Math.cos((Math.PI / 2) * Math.pow((v - 0.5) / 0.5, 1.35))), 0.58)) + 0.012,
      ujung: () => 1, kv: 0.85, rho: (r, f, w, b) => Math.max((r / Math.max(Math.cos(f), 0.35)) * lerp(1, 1.12, b), w / 1.5),
      riak: (u, v, b) => 0.02 * Math.exp(-Math.pow(u / 0.1, 2)) * Math.sin(Math.PI * Math.min(1, v * 1.1)) * (luar ? 1 : -0.6) + amp * ss(0.35, 1, v) * Math.abs(u) * (Math.sin(v * 9 + f1) * 0.6 + Math.sin(v * 15 + f2) * 0.4) * lerp(0.4, 1, b) });
  }
  return k;
}
// Kosmos: delapan kelopak lebar berlekuk tiga di ujungnya, sedikit berlipat memanjang
export function kosmos(biji) {
  const R = acak(biji), j = () => R() - 0.5, k = [];
  for (let i = 0; i < 8; i++) {
    const s = i % 2, f1 = R() * TAU, f2 = R() * TAU, buka = 82 + j() * 17, lepas = 5 + R() * 13, lekuk = 0.05 + R() * 0.035, gel = 0.03 + R() * 0.03;
    k.push({ jenis: 0, s: 0.55 + 0.45 * s, acak: R(), L: 1 + j() * 0.1, W: 0.43 * (1 + j() * 0.12), th: (i * TAU) / 8 + j() * 0.12, y0: s ? 0.02 : 0, kv: 0.35, r0: () => 0.12,
      phi: (v, b) => { const t = ss(0, 1, b), K = lerp(52, -46, Math.pow(v, 0.8)) * D, B = (lerp(buka - 26, buka, ss(0, 0.4, v)) + lepas * ss(0.55, 1, v)) * D; return lerp(K, B, t); },
      lebar: (v) => (v < 0.74 ? 0.17 + 0.83 * Math.pow(Math.sin((Math.PI / 2) * (v / 0.74)), 0.92) : 1 - 0.10 * Math.pow((v - 0.74) / 0.26, 2)),
      ujung: (u) => { const q = Math.abs(u); return 0.76 + 0.24 * Math.sqrt(Math.max(0, 1 - Math.pow(q, 3.4))) - lekuk * Math.pow(1 - Math.abs(Math.cos(u * Math.PI * 1.5 + (f1 - 3) * 0.08)), 1.6) * (1 - q * 0.5); },
      rho: (r, f, w, b) => { const t = ss(0.1, 0.9, b); return lerp(Math.max(r / Math.max(Math.cos(f), 0.4), w / 1.3), 1.9, t); },
      riak: (u, v, b) => { const t = ss(0.1, 1, b), q = Math.abs(u); return t * (0.011 * Math.cos(u * 15 + f2) * ss(0.12, 0.6, v) * (1 - q * q) + gel * ss(0.2, 1, v) * Math.sin(u * 2.4 + f1 + v * 1.8) - 0.05 * q * q * ss(0.3, 1, v)); } });
  }
  return k;
}
// Margerit: banyak kelopak sempit di sekeliling cakram kuning
export function margerit(biji, N = 22) {
  const R = acak(biji), j = () => R() - 0.5, k = [];
  for (let i = 0; i < N; i++) {
    const f1 = R() * TAU, buka = 86 + j() * 20, s = i % 2;
    k.push({ jenis: 0, s: 0.5 + 0.5 * s, acak: R(), L: 1 * (1 + j() * 0.14), W: 0.125 * (1 + j() * 0.25), th: (i * TAU) / N + j() * 0.1, y0: s * 0.03, kv: 0.3, r0: () => 0.31,
      phi: (v, b) => { const t = ss(0, 1, b), K = lerp(20, -62, Math.pow(v, 0.7)) * D, B = (lerp(buka - 18, buka, ss(0, 0.3, v)) + (8 + 14 * (0.5 + 0.5 * Math.sin(f1))) * ss(0.5, 1, v)) * D; return lerp(K, B, t); },
      lebar: (v) => 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.62)), ujung: (u) => 0.84 + 0.16 * Math.sqrt(Math.max(0, 1 - u * u)) - 0.03 * Math.exp(-Math.pow(u / 0.22, 2)),
      rho: (r, f, w, b) => lerp(Math.max(0.33, w / 1.2), 0.42, ss(0, 1, b)), riak: (u, v, b) => ss(0.2, 1, b) * (0.008 * Math.cos(u * 6.3) + 0.025 * Math.sin(v * 2.6 + f1) * v) });
  }
  return k;
}
// Floks: lima kelopak rata berbentuk hati, untuk karpet bunga
export function floks(biji) {
  const R = acak(biji), j = () => R() - 0.5, k = [];
  for (let i = 0; i < 5; i++) {
    const f1 = R() * TAU, buka = 84 + j() * 14, takik = 0.10 + R() * 0.06;
    k.push({ jenis: 0, s: 1, acak: R(), L: 1 + j() * 0.08, W: 0.50 * (1 + j() * 0.1), th: (i * TAU) / 5 + j() * 0.08, y0: 0, kv: 0.3, r0: () => 0.07,
      phi: (v, b) => { const t = ss(0, 1, b), K = lerp(16, -40, v) * D, B = (lerp(30, buka, ss(0, 0.2, v)) + 8 * ss(0.6, 1, v)) * D; return lerp(K, B, t); },
      lebar: (v) => (v < 0.7 ? 0.22 + 0.78 * Math.sin((Math.PI / 2) * (v / 0.7)) : 1 - 0.16 * Math.pow((v - 0.7) / 0.3, 2)), ujung: (u) => { const q = Math.abs(u); return 0.72 + 0.28 * Math.sqrt(Math.max(0, 1 - q * q * q)) - takik * Math.exp(-Math.pow(u / 0.2, 2)); },
      rho: (r, f, w, b) => lerp(Math.max(r / Math.max(Math.cos(f), 0.4), w / 1.6), 1.6, ss(0.1, 0.9, b)), riak: (u, v, b) => ss(0.1, 1, b) * (0.03 * Math.sin(u * 2.2 + f1 + v) * v - 0.04 * u * u * v) });
  }
  return k;
}
// Benda putar sederhana (dasar bunga, putik, benang sari). profil: [[r,y],...]
export function putar(profil, seg, jenis, pusat = [0, 0, 0], miring = 0, arah = 0) {
  const pos = [], idx = [], uv = [];
  profil.forEach(([r, y], a) => { for (let i = 0; i <= seg; i++) { const t = (i / seg) * TAU; let x = Math.cos(t) * r, z = Math.sin(t) * r, yy = y; const cx = Math.cos(miring), sx = Math.sin(miring); const x2 = x * cx + yy * sx, y2 = -x * sx + yy * cx; const ca = Math.cos(arah), sa = Math.sin(arah); pos.push([x2 * ca - z * sa + pusat[0], y2 + pusat[1], x2 * sa + z * ca + pusat[2]]); uv.push([(i / seg) * 2 - 1, a / (profil.length - 1)]); if (a && i) { const w = seg + 1, d = a * w + i, c = d - 1, q = d - w, e = q - 1; idx.push(e, c, q, q, c, d); } } });
  return { pos, idx, uv, jenis };
}
