// Kupu-kupu biru yang diterbangkan orang lain dari HP-nya (sayap.html): letaknya di layar Ella sama dengan letak jari orang itu.
import * as THREE from '../pustaka/three.module.js';
import { klem, ss, tinggi } from './dunia.js';
import { ELLA, HATI, kotak } from './nama.js';
const JAUH = 2.7, LEPAS = 3, RAPAT = 0.028, TAMPIL = 5; // meter di depan matanya; detik sesudah jarinya diangkat sampai ia menuntun lagi sendiri; jarak antartitik cahaya di gambarnya (m); detik gambarnya tinggal sesudah jadi
const RUPA = { hati: [HATI[0], 1.3, 3.4], ella: [ELLA[0], 2.7, 6.5] }; // garisnya, lebarnya (m), lama menggambarnya (detik)

export function buatPandu(kupu, kamera, kirim) {
  const tuju = new THREE.Vector3(), jari = { x: 0, y: 0, sampai: -1 }; let gambar = null;
  function siapkan([garis, lebar, lama], kini) { // berdiri tegak di depan matanya, dan selalu muat di layarnya. Dari udara, saat ia melihat ke bawah, gambarnya ikut miring menghadapnya
    const k = kotak([garis]), jauh = 3.1, tampak = 2 * jauh * Math.tan((kamera.fov * Math.PI) / 360) * kamera.aspect, sk = Math.min(lebar, tampak * 0.8) / (k.x1 - k.x0), [kanan, atas, depan] = [0, 1, 2].map((i) => new THREE.Vector3().setFromMatrixColumn(kamera.matrixWorld, i)), titik = [];
    depan.negate(); if (kamera.position.y - tinggi(kamera.position.x, kamera.position.z) < 3) { depan.setY(0).normalize(); atas.set(0, 1, 0); } const pusat = kamera.position.clone().addScaledVector(depan, jauh).addScaledVector(atas, 0.12); pusat.y = Math.max(pusat.y, tinggi(pusat.x, pusat.z) + ((k.y1 - k.y0) / 2) * sk + 0.5); let sisa = 0;
    for (let i = 1; i < garis.length; i++) { const [ax, ay] = garis[i - 1], [bx, by] = garis[i], l = Math.hypot(bx - ax, by - ay) * sk; for (; sisa < l; sisa += RAPAT) { const u = sisa / l; titik.push(pusat.clone().addScaledVector(kanan, (ax + (bx - ax) * u - (k.x0 + k.x1) / 2) * sk).addScaledVector(atas, (ay + (by - ay) * u - (k.y0 + k.y1) / 2) * sk)); } sisa -= l; }
    return { titik, lama, mulai: kini + 0.9, ke: 0, bawah: pusat.y - ((k.y1 - k.y0) / 2) * sk, tinggi: (k.y1 - k.y0) * sk }; // hampir sedetik untuk terbang ke ujung garisnya
  }
  return {
    terima({ x, y, gambar: g }, kini) { if (RUPA[g]) gambar ||= siapkan(RUPA[g], kini); else Object.assign(jari, { x, y }); jari.sampai = kini + LEPAS; },
    // Letak yang dituju kupu-kupunya, atau null kalau tidak ada yang menerbangkannya. kini: detik sungguhan, t: detik di taman
    letak(kini, t) {
      tuju.menggambar = !!gambar;
      if (gambar) { const G = gambar, n = G.titik.length, u = klem((kini - G.mulai) / G.lama), sampai = Math.ceil((0.5 * u + 0.5 * ss(0, 1, u)) * n);
        for (; G.ke < sampai; G.ke++) { const q = G.titik[G.ke]; kupu.taburkan(q.x, q.y, q.z, t, G.lama * (1 - u) + TAMPIL); if (G.ke % 11 === 0) kirim({ j: 'nada', tinggi: (q.y - G.bawah) / G.tinggi }); }
        if (u >= 1) { gambar = null; jari.sampai = kini + LEPAS; kirim({ j: 'terkumpul' }); } return tuju.copy(G.titik[Math.min(sampai, n - 1)]); }
      if (kini > jari.sampai) return null; const s = Math.tan((kamera.fov * Math.PI) / 360) * 0.92; tuju.set(jari.x * s * kamera.aspect, jari.y * s, -1).normalize().multiplyScalar(JAUH).applyMatrix4(kamera.matrixWorld); tuju.y = Math.max(tuju.y, tinggi(tuju.x, tuju.z) + 0.35); return tuju;
    },
  };
}