// Nama di halaman depan: goresan yang sama dengan bunga di lereng, tertulis seiring taman selesai dimuat.
import { ELLA, kotak } from './nama.js';
const g = ELLA[0], k = kotak(ELLA), Y = (y) => +(k.y1 - y).toFixed(3), X = (x) => +(x - k.x0).toFixed(3), kiri = [], kanan = [];
for (let i = 0; i < g.length; i += 2) { // pita: garis turun tebal, garis naik tipis
  const [x, y] = g[i], a = g[Math.max(0, i - 1)], b = g[Math.min(g.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = 0.028 + 0.052 * Math.max(0, -dy / l) ** 1.2;
  kiri.push([X(x - (dy / l) * w), Y(y + (dx / l) * w)]); kanan.unshift([X(x + (dy / l) * w), Y(y - (dx / l) * w)]);
}
document.getElementById('nama').innerHTML = `<mask id="tulis" maskUnits="userSpaceOnUse" x="-1" y="-1" width="9" height="5"><path class="pena" pathLength="1" stroke-width=".3" d="M${g.map(([x, y]) => X(x) + ' ' + Y(y)).join('L')}"/></mask><g mask="url(#tulis)"><path class="tinta garis" stroke-width=".05" d="M${g.map(([x, y]) => X(x) + ' ' + Y(y)).join('L')}"/><path class="tinta" stroke-width=".012" d="M${[...kiri, ...kanan].map((p) => p.join(' ')).join('L')}Z"/></g>`;
document.getElementById('nama').setAttribute('viewBox', `-.1 -.1 ${(k.x1 - k.x0 + 0.2).toFixed(2)} ${(k.y1 - k.y0 + 0.2).toFixed(2)}`);
