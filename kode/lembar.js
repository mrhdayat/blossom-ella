// Potongan surat: kupu-kupu kertas yang menunggu di tepi jalan. Saat didekati ia terbang ke depan Ella dan membuka jadi selembar kertas,
// lalu ikut terbang bersama yang biru. Di akhir semuanya masuk ke amplop yang dibawa lentera.
import * as THREE from '../pustaka/three.module.js';
import { JALAN, klem, lerp, ss, tinggi } from './dunia.js';
import { uC } from './cahaya.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, DATANG = 1.7, SK = 0.17;

export function buatLembar(kupu, kirim) {
  const L = [], depan = V(), tuju = V(), ndc = V(); let jejak = 0, jeda = 0;
  return {
    L, get sibuk() { return L.some((l) => l.tahap === 'datang' || l.tahap === 'baca'); }, get selesai() { return L.every((l) => l.tahap === 'ikut'); },
    // lama: detik membaca tiap potongan. sudah: mulai dari dekat puncak, semuanya dianggap sudah ditemukan
    mulai(lama, sudah) { // tidak ada yang menunggu di dekat pohon besar: di sana waktunya berhenti
      lama.forEach((lama, i, { length: n }) => { const r = n > 1 ? lerp(0.13, 0.85, i / (n - 1)) : 0.46, m = r > 0.6 && r < 0.78 ? 0.6 : r, j = Math.round(m * (JALAN.length - 1)), p = JALAN[j], q = JALAN[j + 4], l = Math.hypot(q.x - p.x, q.z - p.z), x = p.x - ((q.z - p.z) / l) * 0.9, z = p.z + ((q.x - p.x) / l) * 0.9, yaw = Math.atan2(p.x - q.x, q.z - p.z); L.push({ i, m, lama, tahap: sudah ? 'ikut' : 'tunggu', x, y: tinggi(x, z) + 1.22, z, p: V(x, tinggi(x, z) + 1.22, z), yaw, angguk: 0.2, bk: 0.5, A: 0.5, fase: i * 2, sk: SK }); }); },
    // Yang sedang ditunjukkan kupu-kupu biru
    singgah(diri, capai) { const l = L.find((l) => l.tahap === 'tunggu'); return l && capai < l.m && Math.hypot(l.x - diri.x, l.z - diri.z) < 11 ? l : null; },
    perbarui(diri, dt, t, capai, kamera, amplop) { // amplop: letaknya, kalau sudah dekat
      const tv = Math.tan((kamera.fov * Math.PI) / 360); depan.set(0, 0.30 * tv * 1.35, -1.35).applyMatrix4(kamera.matrixWorld); const berikut = L.find((l) => l.tahap !== 'ikut');
      for (const l of L) {
        const u = t - l.t; let laju = 2.2, sk = SK, angguk = 0.2, bk = 0.42, A = 0.75, kepak = 9; tuju.copy(l.p);
        if (l.tahap === 'tunggu') {
          tuju.set(l.x + Math.sin(t * 0.7 + l.i) * 0.08, l.y + Math.sin(t * 1.3) * 0.06, l.z + Math.cos(t * 0.6) * 0.08); kepak = 4.4; l.yaw += dt * 0.25;
          if (l === berikut && Math.hypot(l.x - diri.x, l.z - diri.z) < 14 && (jeda -= dt) < 0) { jeda = 0.09; const a = t * 5; kupu.taburkan(l.p.x + Math.sin(a) * 0.16, l.p.y + Math.sin(a * 1.7) * 0.10, l.p.z + Math.cos(a) * 0.16, t); }
          if (l === berikut && (Math.hypot(l.x - diri.x, l.z - diri.z) < 2.9 || capai > l.m + 0.025)) { l.tahap = 'datang'; l.t = t; l.asal = l.p.clone(); kirim({ j: 'hinggap' }); }
        } else if (l.tahap === 'datang') { // melengkung ke depan matanya, lalu sayapnya membuka rata menghadap ke arahnya
          const e = klem(u / DATANG), k = ss(0, 1, e), b = ss(0.62, 1, e); tuju.lerpVectors(l.asal, depan, k); tuju.y += Math.sin(Math.PI * k) * 0.22; laju = 60; angguk = lerp(0.25, Math.PI / 2 + diri.pitch, b); bk = lerp(0.42, 0, b); A = 0.8 * (1 - b); const s = Math.atan2(Math.sin(diri.yaw - l.yaw), Math.cos(diri.yaw - l.yaw)); l.yaw += s * (1 - Math.exp(-dt * (2 + 9 * b))); sk = SK * lerp(1, 1.25, b);
          if (e >= 1) { l.tahap = 'baca'; l.t = t; jejak = diri.langkah; ndc.copy(l.p).project(kamera); kirim({ j: 'lembar', i: l.i, x: ndc.x, y: ndc.y }); }
        } else if (l.tahap === 'baca') { // kertasnya sekarang ada di halaman (lihat #lembar)
          tuju.copy(depan); laju = 60; sk = 0; if (u > l.lama && (diri.langkah - jejak > 2.5 || u > l.lama + 9)) { l.tahap = 'ikut'; l.t = t; l.p.copy(depan); ndc.copy(depan).project(kamera); kirim({ j: 'lipat', x: ndc.x, y: ndc.y }); }
        } else { // ikut yang biru, atau masuk ke amplopnya
          const q = kupu.K[0].p, a = t * 0.55 + (l.i * TAU) / L.length; if (amplop) { l.a ??= t + l.i * 0.7; tuju.copy(amplop); if (t < l.a) tuju.y += 0.35; laju = t < l.a ? 1.5 : 3.2; if (t > l.a && l.p.distanceTo(amplop) < 0.22) { if (!l.masuk) { l.masuk = true; kirim({ j: 'terkumpul' }); for (let i = 0; i < 9; i++) kupu.taburkan(amplop.x + Math.sin(i * 0.7) * 0.16, amplop.y + Math.cos(i * 0.7) * 0.11, amplop.z, t + i * 0.02); } } } else tuju.set(q.x + Math.sin(a) * 0.62, q.y + 0.10 + Math.sin(t * 1.1 + l.i * 2) * 0.13, q.z + Math.cos(a) * 0.62);
          if (l.p.y < -40) l.p.copy(tuju); if (l.masuk) sk = 0;
        }
        const x = l.p.x, z = l.p.z; l.p.lerp(tuju, 1 - Math.exp(-dt * laju)); if (l.tahap === 'ikut') { const vx = l.p.x - x, vz = l.p.z - z, v = Math.hypot(vx, vz); if (v > dt * 0.05) { const s = Math.atan2(vx, -vz) - l.yaw; l.yaw += Math.atan2(Math.sin(s), Math.cos(s)) * (1 - Math.exp(-dt * 4)); } }
        const h = 1 - Math.exp(-dt * (l.tahap === 'datang' ? 30 : 6)); l.sk += (sk - l.sk) * h; l.angguk += (angguk - l.angguk) * h; l.bk += (bk - l.bk) * h; l.A += (A - l.A) * h; l.fase += dt * kepak; kupu.kertas(l.i, l.p, l.sk * uC.uTersingkap.value, l.yaw, l.angguk, l.fase, l.A, l.bk);
      }
    },
  };
}
