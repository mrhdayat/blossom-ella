// Mendengar tiupan: hanya mengukur seberapa keras dan serata apa desis yang masuk ke mikrofon. Tidak ada yang direkam, disimpan, atau dikirim.
export const bisa = () => isSecureContext && !!navigator.mediaDevices?.getUserMedia; // di alamat http biasa (HP lewat Wi-Fi) browser tidak memberikan mikrofon
// d: kekuatan tiap pita nada (0 sampai 255), hz: lebar satu pita. Hasilnya: kerasnya, dan geriginya. Desis tiupan rata; suara orang dan musik bergerigi, karena nada-nadanya berjarak tetap
export const dengar = (d, hz) => { let a = 0, g = 0, n = 0; for (let i = Math.max(4, Math.ceil(85 / hz)); i * hz < 700; i++, n++) { a += d[i]; g += Math.abs(d[i - 4] - 2 * d[i] + d[i + 4]); } return [a / n, g / n]; };
// Seberapa kuat tiupannya, dibandingkan dengan suara ruangannya yang diikuti pelan-pelan: cepat turun, lambat naik
export const pengukur = () => { let dasar = null, gerigi = 40; const klem = (x) => Math.min(1, Math.max(0, x)); return ([a, g]) => { dasar = dasar === null ? a : dasar + (a - dasar) * (a < dasar ? 0.3 : 0.003); gerigi += (g - gerigi) * 0.1; return klem((a - dasar - 22) / 55) * klem((40 - gerigi) / 7); }; };

// tiap(kuat): dipanggil tiap bingkai, 0 sampai 1. Hasilnya: cara berhentinya
export async function dengarkan(tiap) {
  const sesi = navigator.audioSession, jenis = sesi?.type, pulih = () => { if (sesi) sesi.type = jenis; }; if (sesi) sesi.type = 'play-and-record'; // iPhone: sesi 'playback' menolak mikrofon
  let aliran; try { aliran = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { pulih(); throw e; }
  const ac = new (globalThis.AudioContext || globalThis.webkitAudioContext)(), a = ac.createAnalyser(), d = new Uint8Array(2048), ukur = pengukur(); a.fftSize = 4096; a.smoothingTimeConstant = 0.2; a.minDecibels = -90; a.maxDecibels = -10; ac.createMediaStreamSource(aliran).connect(a); ac.resume();
  let id, mulai = 0; const putar = (k) => { mulai ||= k; a.getByteFrequencyData(d); const q = dengar(d, ac.sampleRate / 4096); if (q[0] > 0 && k - mulai > 250) tiap(ukur(q)); id = requestAnimationFrame(putar); }; id = requestAnimationFrame(putar); // seperempat detik pertama mikrofonnya belum stabil
  return () => { cancelAnimationFrame(id); aliran.getTracks().forEach((q) => q.stop()); ac.close(); pulih(); };
}