// Membuka taman di komputer ini. Tambahkan --hp supaya bisa dibuka dari HP di Wi-Fi yang sama.
import http from 'node:http'; import path from 'node:path'; import os from 'node:os'; import { createReadStream } from 'node:fs'; import { stat } from 'node:fs/promises'; import { execFile } from 'node:child_process'; import { createGzip } from 'node:zlib'; import { fileURLToPath } from 'node:url'; import { randomBytes } from 'node:crypto'; import { pipeline } from 'node:stream';
const AKAR = path.resolve(import.meta.dirname, '..'), JENIS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.bin': 'application/octet-stream' };
// Hanya berkas taman yang boleh keluar; isi folder lain tidak pernah dikirim
export const bolehKirim = (url) => { let p; try { p = decodeURIComponent(url.split('?')[0]); } catch { return null; } if (p === '/') p = '/index.html'; return /^\/(index\.html|sayap\.html|petak\.html|gaya\.css|surat\.txt|(kode|aset|pustaka)\/[\w.-]+\.\w+)$/.test(p) && JENIS[path.extname(p)] ? path.join(AKAR, p) : null; };
export const layani = async (q, s) => {
  const f = bolehKirim(q.url), i = f && (q.method === 'GET' || q.method === 'HEAD') && await stat(f).catch(() => null); if (!i || !i.isFile()) return s.writeHead(404).end();
  const tanda = `"${i.size}-${Math.round(i.mtimeMs)}"`; if (q.headers['if-none-match'] === tanda) return s.writeHead(304).end(); const teks = /^(text|application)/.test(JENIS[path.extname(f)]) && /gzip/.test(q.headers['accept-encoding'] || '');
  s.writeHead(200, { 'content-type': JENIS[path.extname(f)], etag: tanda, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', ...(teks && { 'content-encoding': 'gzip' }) }); if (q.method === 'HEAD') return s.end(); pipeline([createReadStream(f), ...(teks ? [createGzip()] : []), s], () => {}); // pipeline ikut menutup berkasnya kalau halamannya dimuat ulang di tengah jalan
};
// /angin: HP yang memegang kuncinya mengirim letak kupu-kupu birunya, dan taman Ella mengirim balik gambar kecil dari yang ia lihat. Semuanya langsung diteruskan, tidak ada yang disimpan
const angka = (x, a, b) => (Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : 0);
export const relai = (kunci) => {
  const taman = new Set(), pemandu = new Set(), siar = (ke, p) => { for (const s of ke) if (s.writableLength > 4e5) s.destroy(); else s.write('data: ' + JSON.stringify(p) + '\n\n'); }; // yang sudah tidak membaca diputus, supaya antreannya tidak menumpuk
  return async (q, s) => {
    const k = new URLSearchParams(q.url.split('?')[1]).get('k'), pilot = k === kunci, asal = q.headers.origin; if ((k !== null && !pilot) || (asal && asal !== 'http://' + q.headers.host)) return s.writeHead(403).end();
    if (q.method === 'GET') {
      const ke = pilot ? pemandu : taman, hitung = () => siar(taman, { pemandu: pemandu.size }); if (ke.size > 7) [...ke][0].destroy(); s.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); s.write(':\n\n'); ke.add(s); s.on('close', () => { ke.delete(s); if (pilot) hitung(); }); return hitung();
    }
    if (q.method !== 'POST') return s.writeHead(405).end(); let isi = '', p; q.setEncoding('utf8'); try { for await (const b of q) if ((isi += b).length > 8e4) break; } catch { return s.destroy(); } // sambungannya putus di tengah jalan
    try { p = Object(JSON.parse(isi)); } catch { return s.writeHead(400).end(); }
    if (pilot) siar(taman, { x: angka(p.x, -1, 1), y: angka(p.y, -1, 1), ...(['hati', 'ella'].includes(p.gambar) && { gambar: p.gambar }) });
    else siar(pemandu, { x: angka(p.x, -99, 99), z: angka(p.z, -99, 99), lebar: angka(p.lebar, 0.3, 3) || 1, ...(typeof p.foto === 'string' && /^data:image\/jpeg;base64,[\w+/]+={0,2}$/.test(p.foto) && { foto: p.foto }) });
    s.writeHead(204).end();
  };
};
// /buket.usdz: taman menitipkan buket yang baru dirakitnya, lalu iPhone yang sama mengambilnya untuk kamera. Hanya di memori, paling banyak tiga, hilang saat jendela ini ditutup
export const titipan = () => {
  const ada = new Map(); return async (q, s) => {
    if (q.method === 'GET' || q.method === 'HEAD') { const b = ada.get(new URLSearchParams(q.url.split('?')[1]).get('n')); return b ? s.writeHead(200, { 'content-type': 'model/vnd.usdz+zip', 'content-length': b.length, 'x-content-type-options': 'nosniff' }).end(q.method === 'GET' ? b : undefined) : s.writeHead(404).end(); }
    if (q.method !== 'POST') return s.writeHead(405).end(); if (q.headers.origin && q.headers.origin !== 'http://' + q.headers.host) return s.writeHead(403).end();
    const potong = []; let n = 0; try { for await (const b of q) { if ((n += b.length) > 16e6) return s.writeHead(413, { connection: 'close' }).end(); potong.push(b); } } catch { return s.destroy(); }
    const isi = Buffer.concat(potong), nama = randomBytes(8).toString('hex'); if (isi.length < 4 || isi.readUInt32LE(0) !== 0x04034b50) return s.writeHead(400).end(); // bukan zip
    ada.set(nama, isi); if (ada.size > 3) ada.delete(ada.keys().next().value); s.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }).end('./buket.usdz?n=' + nama);
  };
};
// Hanya alamat angka, localhost, atau nama .local. Situs lain yang mengarahkan namanya ke komputer ini tidak bisa membaca surat dan gambarnya
export const dikenal = (host) => /^(localhost|[\d.]+|[\w-]+\.local)(:\d+)?$/i.test(host || '');
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const hp = process.argv.includes('--hp'), kunci = randomBytes(4).toString('hex'), angin = hp ? relai(kunci) : (q, s) => s.writeHead(204).end(), meja = titipan(), srv = http.createServer(async (q, s) => { if (!dikenal(q.headers.host)) return s.writeHead(403).end(); try { await (/^\/angin(\?|$)/.test(q.url) ? angin : hp && /^\/buket\.usdz(\?|$)/.test(q.url) ? meja : layani)(q, s); } catch (e) { console.error(e); s.destroy(); } }); /* satu permintaan yang aneh tidak boleh mematikan tamannya */ let port = 8090;
  srv.on('error', (e) => { if (e.code === 'EADDRINUSE' && port < 8110) srv.listen(++port, hp ? '0.0.0.0' : '127.0.0.1'); else throw e; });
  srv.on('listening', () => { const a = 'http://localhost:' + port; console.log('\n  Taman terbuka di ' + a); if (hp) for (const n of Object.values(os.networkInterfaces()).flat()) if (n.family === 'IPv4' && !n.internal) console.log(`  Di HP Ella (Wi-Fi yang sama): http://${n.address}:${port}\n  Di HP Anda, untuk menerbangkan kupu-kupu birunya: http://${n.address}:${port}/sayap.html#${kunci}`); console.log('\n  Tutup jendela ini kalau sudah selesai.\n'); execFile('open', [a], () => {}); });
  srv.listen(port, hp ? '0.0.0.0' : '127.0.0.1');
}