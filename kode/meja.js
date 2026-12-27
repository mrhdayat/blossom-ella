// Buket di meja sungguhan: bunga yang ia petik dirakit jadi satu berkas USDZ, lalu kamera iPhone menaruhnya di meja (AR Quick Look).
// USDZ = zip tanpa kompresi berisi teks USDA dan gambar. iPhone tidak mengenal shader kita maupun warna per titik, jadi warna dan teduhnya dipanggang ke gambar dulu, dengan rumus warna yang sama seperti di taman.
import * as THREE from '../pustaka/three.module.js';
import { lerp, ss } from './dunia.js';
import { bahan } from './cahaya.js';
import { bahanBunga } from './ladang.js';
import { setangkai, TINGGI_LAVENDER } from './tanaman.js';
import { IKAT, bungkus, kertas, F_KERTAS } from './buket.js';

const ALAS = 0.105, MEKAR = 0.92, TAU = Math.PI * 2, V = () => new THREE.Vector3(); // ALAS: kaki kertasnya sejauh ini di bawah ikatan, jadi di situlah permukaan meja
const bobot = (b) => { if (b < 0.35) return [1 - b / 0.35, b / 0.35, 0, 0]; if (b < 0.68) return [0, (0.68 - b) / 0.33, (b - 0.35) / 0.33, 0]; const t = Math.min(1, (b - 0.68) / 0.32); return [0, 0, 1 - t, t]; }; // sama dengan bobot() di ladang.js

// Satu tangkai yang mekarnya sudah tetap, dalam meter, titik nolnya di ikatan. d dan b: teduh muka depan dan belakang
function matang(nama, B) {
  const g = setangkai(nama, B), A = g.attributes, tg = nama === 'lavender' ? TINGGI_LAVENDER : 1, p = [], n = [], d = [], b = [], v = V(), w = V(), q = new THREE.Quaternion();
  for (let i = 0; i < A.position.count; i++) {
    const c = A.aPusat.getW(i); let td = A.aF.getX(i), tb = td; v.fromBufferAttribute(A.position, i).multiplyScalar(tg); w.fromBufferAttribute(A.normal, i);
    if (c > 0) { const bw = bobot(MEKAR * Math.floor(c * 0.1) * 0.1), jum = (a, k) => a.reduce((s, x, j) => s + A[x].getComponent(i, k === undefined ? j : k) * bw[j], 0), P = ['position', 'p1', 'p2', 'p3'], N = ['normal', 'n1', 'n2', 'n3'], sat = (x) => [0, 1, 2, 3].reduce((s, j) => s + A[x].getComponent(i, j) * bw[j], 0); q.fromBufferAttribute(A.aSumbu, i); v.set(jum(P, 0), jum(P, 1), jum(P, 2)).applyQuaternion(q).multiplyScalar(c % 10); v.x += A.aPusat.getX(i) * tg; v.y += A.aPusat.getY(i) * tg; v.z += A.aPusat.getZ(i) * tg; w.set(jum(N, 0), jum(N, 1), jum(N, 2)).applyQuaternion(q); td = sat('aF'); tb = sat('aB'); }
    w.normalize(); v.y -= IKAT; const teduh = 0.30 + 0.70 * ss(-0.02, 0.15, v.y * 0.9); p.push(v.x, v.y, v.z); n.push(w.x, w.y, w.z); d.push(td * teduh); b.push(tb * teduh); // makin ke dalam bungkusnya makin teduh
  }
  return { p, n, d, b, uv: A.aA, a: A.aA, ix: g.index.array, jenis: (i) => Math.floor(A.aA.getW(i) * 8 + 0.02) };
}

// Tiap keping (satu kelopak, satu daun) mendapat petak sendiri di gambar N x N, besarnya menurut luasnya. Yang tipis punya dua muka: iPhone hanya menggambar muka depan
function bentang(m, N, ikut, tipis) {
  const akar = Array.from({ length: m.p.length / 3 }, (_, i) => i), cari = (x) => { while (akar[x] !== x) x = akar[x] = akar[akar[x]]; return x; }, keping = new Map(), a = V(), b = V(), c = V(), ix = m.ix, petak = [];
  for (let i = 0; i < ix.length; i += 3) { akar[cari(ix[i + 1])] = cari(ix[i]); akar[cari(ix[i + 2])] = cari(ix[i]); }
  for (let i = 0; i < ix.length; i += 3) { const j = m.jenis(ix[i]); if (!ikut(j)) continue; const r = cari(ix[i]); let k = keping.get(r); if (!k) keping.set(r, k = { segi: [], luas: 0, tipis: tipis(j), u: [9, -9], v: [9, -9] }); k.segi.push(ix[i], ix[i + 1], ix[i + 2]); a.fromArray(m.p, ix[i] * 3); b.fromArray(m.p, ix[i + 1] * 3).sub(a); c.fromArray(m.p, ix[i + 2] * 3).sub(a); k.luas += b.cross(c).length() / 2; for (let e = 0; e < 3; e++) { const u = m.uv.getX(ix[i + e]), v = m.uv.getY(ix[i + e]); k.u = [Math.min(k.u[0], u), Math.max(k.u[1], u)]; k.v = [Math.min(k.v[0], v), Math.max(k.v[1], v)]; } }
  for (const k of keping.values()) for (const muka of k.tipis ? [1, -1] : [1]) petak.push({ k, muka, w: Math.sqrt(k.luas) }); petak.sort((x, y) => y.w - x.w);
  for (let f = N / petak[0].w; ; f *= 0.97) { let x = 0, y = 0, t = 0; if (petak.every((o) => { o.s = Math.max(6, Math.floor(o.w * f)); if (x + o.s > N) { x = 0; y += t; t = 0; } o.x = x; o.y = y; x += o.s; t = Math.max(t, o.s); return y + o.s <= N; })) break; } // deretan demi deretan, dikecilkan sampai muat
  const r = { p: [], n: [], st: [], ix: [], asal: [], teduh: [] };
  for (const { k, muka, x, y, s } of petak) { const baru = new Map(), titik = (i) => { let j = baru.get(i); if (j === undefined) { baru.set(i, j = r.asal.length); r.asal.push(i); r.p.push(m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]); r.n.push(m.n[i * 3] * muka, m.n[i * 3 + 1] * muka, m.n[i * 3 + 2] * muka); r.teduh.push((muka > 0 ? m.d : m.b)[i]); r.st.push(...[[m.uv.getX(i), k.u, x], [m.uv.getY(i), k.v, y]].map(([u, [u0, u1], o]) => (o + 2 + (s - 4) * (u - u0) / (u1 - u0 || 1)) / N)); } return j; }; for (let i = 0; i < k.segi.length; i += 3) { const [e, f, g] = [titik(k.segi[i]), titik(k.segi[i + 1]), titik(k.segi[i + 2])]; r.ix.push(e, ...(muka > 0 ? [f, g] : [g, f])); } }
  return r;
}

// Memanggang: permukaannya digelar rata di gambar, lalu diwarnai shader yang sama dengan taman. Digambar sembilan kali, delapan yang pertama digeser sedikit, supaya warna tepinya merembes ke luar petaknya
const F_GELAR = 'sela = min(1., sela * 1.2); c = pow(alb, vec3(1.7 - .9 * sela)) * mix(.6, 1., sela); c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));'; // di celah kelopak warnanya makin pekat, bukan makin abu-abu; di tempat terang lebih muda, sebab kelopak meneruskan cahaya. Lalu ke sRGB
const GELAR = { ujung: 'gl_Position = vec4(aPusat.xy * 2. - 1. + p1.xy, 0., 1.); vAlfa = p1.z;', akhir: F_GELAR, alfa: '1.); gl_FragColor = vec4(c, vAlfa', jatuh: false, depthTest: false, depthWrite: false }; // alfa: menggantikan keluaran yang berkabut dengan warnanya saja. aPusat: letak di gambar dan teduhnya, p1: geserannya; menumpang nama yang sudah dideklarasikan ladang.js, sebab kartu grafis menolak lebih dari 16 atribut
async function panggang(renderer, r, N, m, titipan, latar, alfa) {
  const g = new THREE.InstancedBufferGeometry(), F = (n, d, l) => g.setAttribute(n, new THREE.Float32BufferAttribute(d, l)), G = 2 / N; F('position', r.p, 3); F('aPusat', r.teduh.flatMap((x, i) => [r.st[i * 2], r.st[i * 2 + 1], x, 0]), 4); for (const [n, a] of Object.entries(titipan)) F(n, r.asal.flatMap((i) => Array.from({ length: a.itemSize }, (_, k) => a.getComponent(i, k))), a.itemSize);
  g.setAttribute('p1', new THREE.InstancedBufferAttribute(new Float32Array([[-2, -2], [2, -2], [-2, 2], [2, 2], [-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]].flatMap(([x, y], i) => [x * G, y * G, alfa && i < 8 ? 0.3 : 1])), 3)); g.instanceCount = 9; g.setIndex(r.ix);
  const s = new THREE.Scene(), b = new THREE.Mesh(g, m), rt = new THREE.WebGLRenderTarget(N, N, { depthBuffer: false }), lama = renderer.getClearColor(new THREE.Color()), la = renderer.getClearAlpha(), isi = new Uint8ClampedArray(N * N * 4); b.frustumCulled = false; s.add(b);
  renderer.setClearColor(new THREE.Color(...latar), alfa ? 0 : 1); renderer.setRenderTarget(rt); renderer.clear(); const oto = renderer.autoClear; renderer.autoClear = false; renderer.render(s, new THREE.Camera()); renderer.readRenderTargetPixels(rt, 0, 0, N, N, isi); renderer.autoClear = oto; renderer.setRenderTarget(null); renderer.setClearColor(lama, la); g.dispose(); m.dispose(); rt.dispose();
  const k = new OffscreenCanvas(N, N); k.getContext('2d').putImageData(new ImageData(isi, N, N), 0, 0); return new Uint8Array(await (await k.convertToBlob({ type: alfa ? 'image/png' : 'image/jpeg', quality: 0.88 })).arrayBuffer());
}

// ---------- Berkasnya ----------
const deret = (a, l, d) => { let s = ''; for (let i = 0; i < a.length; i += l) { s += i ? ',(' : '('; for (let k = 0; k < l; k++) s += (k ? ',' : '') + a[i + k].toFixed(d); s += ')'; } return s; };
const usdBentuk = (r) => `#usda 1.0
(
    defaultPrim = "Bentuk"
    metersPerUnit = 1
    upAxis = "Y"
)
def Mesh "Bentuk"
{
    int[] faceVertexCounts = [${Array(r.ix.length / 3).fill(3).join()}]
    int[] faceVertexIndices = [${r.ix.join()}]
    normal3f[] normals = [${deret(r.n, 3, 2)}] (
        interpolation = "vertex"
    )
    point3f[] points = [${deret(r.p, 3, 5)}]
    texCoord2f[] primvars:st = [${deret(r.st.map((x, i) => (i % 2 ? 1 - x : x)), 2, 4)}] (
        interpolation = "vertex"
    )
    uniform token subdivisionScheme = "none"
}
`;
const usdBahan = (nama, berkas, kasar) => `
        def Material "${nama}"
        {
            token outputs:surface.connect = </Buket/Bahan/${nama}/Muka.outputs:surface>
            def Shader "Muka"
            {
                uniform token info:id = "UsdPreviewSurface"
                color3f inputs:diffuseColor.connect = </Buket/Bahan/${nama}/Gambar.outputs:rgb>${berkas.endsWith('png') ? `
                float inputs:opacity.connect = </Buket/Bahan/${nama}/Gambar.outputs:a>
                float inputs:opacityThreshold = 0.6` : ''}
                float inputs:metallic = 0
                float inputs:roughness = ${kasar}
                token outputs:surface
            }
            def Shader "Gambar"
            {
                uniform token info:id = "UsdUVTexture"
                asset inputs:file = @gambar/${berkas}@
                float2 inputs:st.connect = </Buket/Bahan/${nama}/Letak.outputs:result>
                token inputs:sourceColorSpace = "sRGB"
                token inputs:wrapS = "clamp"
                token inputs:wrapT = "clamp"
                float3 outputs:rgb
                float outputs:a
            }
            def Shader "Letak"
            {
                uniform token info:id = "UsdPrimvarReader_float2"
                token inputs:varname = "st"
                float2 outputs:result
            }
        }`;
const usdBenda = (nama, bentuk, bahan, M) => `
    def "${nama}" (
        prepend apiSchemas = ["MaterialBindingAPI"]
        prepend references = @bentuk/${bentuk}.usda@</Bentuk>
    )
    {
        rel material:binding = </Buket/Bahan/${bahan}>${M ? `
        matrix4d xformOp:transform = ( ${deret(M.elements, 4, 5)} )
        uniform token[] xformOpOrder = ["xformOp:transform"]` : ''}
    }`;

const TABEL = new Uint32Array(256).map((_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? 0xedb88320 ^ (i >>> 1) : i >>> 1; return i; });
export const crc32 = (b) => { let c = -1; for (let i = 0; i < b.length; i++) c = TABEL[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
// Zip tanpa kompresi. Syarat USDZ: isi tiap berkasnya mulai di kelipatan 64 bita
export function zip(berkas) {
  const potong = [], daftar = []; let o = 0; const tulis = (tujuan, angka, ...sisa) => { const b = new Uint8Array(angka.reduce((s, [, l]) => s + l, 0)), v = new DataView(b.buffer); let i = 0; for (const [x, l] of angka) { l === 4 ? v.setUint32(i, x, true) : v.setUint16(i, x, true); i += l; } tujuan.push(b, ...sisa); return b.length + sisa.reduce((s, x) => s + x.length, 0); };
  for (const [nama, isi] of berkas) {
    const nm = new TextEncoder().encode(nama); let ganjal = (64 - ((o + 30 + nm.length) % 64)) % 64; if (ganjal && ganjal < 4) ganjal += 64; const g = new Uint8Array(ganjal); if (ganjal) g.set([0x86, 0x19, ganjal - 4]);
    const sama = [[0, 2], [0, 2], [0, 2], [33, 2], [crc32(isi), 4], [isi.length, 4], [isi.length, 4], [nm.length, 2]], mulai = o; o += tulis(potong, [[0x04034b50, 4], [20, 2], ...sama, [ganjal, 2]], nm, g, isi); daftar.push([sama, mulai, nm]);
  }
  const pusat = o; for (const [sama, mulai, nm] of daftar) o += tulis(potong, [[0x02014b50, 4], [20, 2], [20, 2], ...sama, [0, 2], [0, 2], [0, 2], [0, 2], [0, 4], [mulai, 4]], nm);
  tulis(potong, [[0x06054b50, 4], [0, 2], [0, 2], [daftar.length, 2], [daftar.length, 2], [o - pusat, 4], [pusat, 4], [0, 2]]); return potong;
}

// Di kamera buketnya bisa dilihat dari segala sisi, jadi tidak boleh ada yang menembus kertas. Kertasnya dibuka lebih lebar menurut banyaknya bunga, dan yang masih menembus ditarik ke dalam
const lebarKertas = (y, buka, dalam) => 1 + (buka * (1 - 0.07 * dalam) - 1) * ss(0, 0.15, y);
function kedalam(v, buka) { // v: titik di buket, nolnya di ikatan
  const f = Math.atan2(v.x, v.z); let u = (f - 0.95) / (TAU * 1.1) + 0.5; if (u < 0) u += 1 / 1.1; const k = kertas(u, 1), r = Math.hypot(v.x, v.z), batas = k.jari(v.y) * lebarKertas(v.y, buka, 1) - 0.004; v.y = Math.max(v.y, 0.002 - ALAS); if (v.y < k.atas && r > batas) { v.x *= batas / r; v.z *= batas / r; }
}

// tangkai: bunga yang sekarang ada di buketnya (lihat tambah() di buket.js)
export async function buatUsdz(renderer, tangkai, bentuk, gambar) {
  const teks = new TextEncoder(), berkas = [], bahanUsd = [], benda = [], jenis = {}, warnaJadi = new Set(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = V(), w = V(), ATAS = new THREE.Vector3(0, 1, 0), buka = lerp(0.85, 1.28, Math.sqrt(Math.min(1, tangkai.length / 24)));
  const simpan = async (r, N, m, titipan, latar, nama, kasar, alfa) => { const f = nama + (alfa ? '.png' : '.jpg'); berkas.push(['gambar/' + f, await panggang(renderer, r, N, m, titipan, latar, alfa)]); bahanUsd.push(usdBahan(nama, f, kasar)); }, taruh = (nama, r) => berkas.push(['bentuk/' + nama + '.usda', teks.encode(usdBentuk(r))]);
  const gelar = (nama, w) => bahanBunga(nama, gambar, { ...GELAR, defines: { RINCI: 1, HIDUP: 1 }, kepalaV: 'uniform vec3 uWarna; varying float vAlfa;\n', kepalaF: 'varying float vAlfa;\n', uniforms: { uWarna: { value: new THREE.Vector3(...w) } }, v: 'vA = aA; vSel = vec3(aPusat.zz, 1.); vWr = uWarna; vX = vec2(.5, 1.); vNy = vec2(0.);' });
  for (const [i, b] of tangkai.entries()) {
    const { nama } = b, warna = b.warna < 0 ? 0xffffff : b.warna, kunci = nama + '_' + warna.toString(16).padStart(6, '0'), rgb = [warna >> 16, (warna >> 8) & 255, warna & 255].map((x) => x / 255); let j = jenis[nama];
    if (!j) { const m = matang(nama, nama === 'mawar' ? [[0, bentuk.mawar[0][0]]] : bentuk[nama]), tipis = (j) => j < 2 || j > 4, mekar = (j) => j < 4 || j === 7; /* mawar: kuntumnya yang paling rinci, sebab di meja ia bisa mendekat */ j = jenis[nama] = { m, N: nama === 'mawar' ? 1024 : 512, w: bentang(m, nama === 'mawar' ? 1024 : 512, mekar, tipis), h: bentang(m, 512, (j) => !mekar(j), tipis), p: [], n: [], st: [], ix: [] }; taruh(nama, j.w); await simpan(j.h, 512, gelar(nama, [1, 1, 1]), { aA: m.a }, [0.33, 0.42, 0.22], nama + '_hijau', 0.6, nama === 'mawar'); }
    if (!warnaJadi.has(kunci)) { warnaJadi.add(kunci); await simpan(j.w, j.N, gelar(nama, rgb.map((x) => x ** 2.2)), { aA: j.m.a }, rgb, kunci, 0.75); } // bunga yang warnanya sama memakai gambar yang sama
    const d = v.copy(ATAS).applyQuaternion(b.q), rebah = Math.acos(Math.min(1, d.y)); q.setFromAxisAngle(w.crossVectors(ATAS, d).normalize(), -rebah * 0.12).multiply(b.q); M.makeRotationFromQuaternion(q).setPosition(0, ALAS, 0); // sedikit lebih tegak daripada di tangan, supaya kuntum pinggirnya di dalam kertas
    benda.push(usdBenda('Bunga_' + i, nama, kunci, M)); const o = j.p.length / 3; // batang dan daunnya digabung per jenis, sebab tiap tangkai tertarik ke dalam kertas dengan cara berbeda
    for (let k = 0; k < j.h.p.length; k += 3) { v.fromArray(j.h.p, k).applyQuaternion(q); kedalam(v, buka); j.p.push(v.x, v.y + ALAS, v.z); w.fromArray(j.h.n, k).applyQuaternion(q); j.n.push(w.x, w.y, w.z); } for (const x of j.h.st) j.st.push(x); for (const x of j.h.ix) j.ix.push(x + o);
  }
  for (const [nama, j] of Object.entries(jenis)) { taruh(nama + '_hijau', j); benda.push(usdBenda(nama + '_batang', nama + '_hijau', nama + '_hijau')); }
  const g = bungkus(), A = g.attributes, p = [...A.position.array], luar = []; for (let i = 0; i < p.length; i += 3) { const lapis = A.aK.array[i], l = p[i + 1] > 0 && lapis < 2 ? lebarKertas(p[i + 1], buka, lapis) : 1; luar.push(A.normal.array[i] * p[i] + A.normal.array[i + 2] * p[i + 2] > 0 ? 1 : 0); p[i] *= l; p[i + 1] = Math.max(p[i + 1], -ALAS); p[i + 2] *= l; } // ekor pitanya berhenti di meja
  const k = bentang({ p, n: [...A.normal.array], d: luar, b: luar.map((x) => 1 - x), uv: { getX: (i) => A.aK.getY(i), getY: (i) => A.aK.getZ(i) }, ix: g.index.array, jenis: () => 0 }, 1024, () => true, () => true); for (let i = 1; i < k.p.length; i += 3) k.p[i] += ALAS;
  taruh('bungkus', k); await simpan(k, 1024, bahan({ ...GELAR, defines: { HIDUP: 1 }, kepalaV: 'attribute vec4 aPusat; attribute vec3 p1, aK; varying vec3 vK, vL; varying float vAlfa, vLuar;\n', kepalaF: 'varying float vAlfa, vLuar; varying vec3 vK, vL;\n', v: 'vL = position; vK = aK; vLuar = aPusat.z;', f: F_KERTAS + ' sela = max(sela, vLuar);' }), { aK: A.aK }, [0.6, 0.5, 0.4], 'bungkus', 0.8); benda.push(usdBenda('Bungkus', 'bungkus', 'bungkus')); // sisi luarnya terang, sisi dalamnya teduh
  berkas.unshift(['buket.usda', teks.encode(`#usda 1.0
(
    defaultPrim = "Buket"
    metersPerUnit = 1
    upAxis = "Y"
)
def Xform "Buket"
{
    def Scope "Bahan"
    {${bahanUsd.join('')}
    }${benda.join('')}
}
`)]); return new Blob(zip(berkas), { type: 'model/vnd.usdz+zip' });
}