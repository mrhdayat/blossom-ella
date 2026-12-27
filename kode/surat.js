// Isi surat.txt: paragraf untuk suratnya, dan potongan yang ditemukan di jalan. Dipisah dari utama.js supaya bisa diuji tanpa browser
export const sapaan = (s) => s.length < 40; // paragraf pertama yang pendek ("Ella,") ditulis besar

export function uraikan(teks) {
  const p = teks.trim().split(/\s*\n\s*\n/), isi = p.length > 1 && sapaan(p[0]) ? [p[0] + '\n' + p[1], ...p.slice(2)] : p; // sapaan tidak pernah jadi potongan sendirian
  const jalan = isi.length > 1 ? isi.slice(0, -1) : isi; // paragraf terakhir baru datang bersama lenteranya, kecuali suratnya memang hanya satu
  return { p, potongan: jalan.filter(Boolean).slice(0, 5).map((q) => (q.length > 220 ? q.slice(0, 215).replace(/\s+\S*$/, '') + ' …' : q)) };
}
