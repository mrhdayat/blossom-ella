# Taman Ella

Taman bunga 3D yang dijelajahi seperti berjalan sendiri di dalamnya. Dibuka lewat browser, di laptop dan di HP.

## Membukanya

Di Mac:

1. Klik dua kali `Buka Taman.command`. Browser terbuka sendiri.
2. Kalau sudah selesai, tutup jendela Terminal yang ikut terbuka.

Di HP:

1. Sambungkan HP dan Mac ke Wi-Fi atau hotspot yang sama.
2. Klik dua kali `Buka Taman di HP.command`. Kalau macOS bertanya soal koneksi masuk untuk `node`, izinkan.
3. Ketik alamat pertama yang muncul di jendela Terminal ke Safari di HP.

Selama jendela Terminal itu terbuka, siapa pun di Wi-Fi yang sama bisa membuka alamatnya, termasuk suratnya. Pakai Wi-Fi rumah atau hotspot sendiri.

Folder ini boleh diganti namanya atau dipindah. Mac-nya perlu Node.js.

## Memasangnya daring

1. Pastikan `surat.txt` sudah berisi tulisan Anda. Siapa pun yang punya alamat tamannya bisa membaca surat itu.
2. Klik dua kali `Siapkan Deploy.command`. Folder `deploy` terbuka, isinya sekitar 33 MB.
3. Buka Terminal di folder ini, lalu jalankan `npx wrangler pages deploy deploy --project-name blossom-ella --branch main`. Isinya naik ke https://blossom-ella.pages.dev (Cloudflare Pages).
4. Buka alamatnya sekali di laptop dan jalan sampai suratnya datang, sebelum alamatnya dikirim ke Ella.

Setiap kali taman atau suratnya diubah, ulangi dari langkah 2. Hosting berkas statis lain juga bisa dipakai: unggah saja isi folder `deploy`. Kunjungan pertama mengunduh sekitar 20 MB, jadi di Wi-Fi yang lambat halaman pembukanya bisa bertahan beberapa detik lebih lama.

Tampilan yang sekarang disetel untuk laptop. iPhone menyusul. Menerbangkan kupu-kupu dari HP lain hanya jalan lewat `Buka Taman di HP.command`, tidak di alamat daring.

## Berjalan dan memetik bunga

- HP: tahan satu jari untuk berjalan, geser untuk melihat, cubit untuk mendekat, sentuh bunga untuk memetiknya.
- Laptop: panah atau W A S D untuk berjalan, Shift untuk lebih cepat, geser tetikus untuk melihat, gulir untuk mendekat. Klik bunga untuk memetiknya, atau tekan E untuk bunga terdekat di depan.

Bunga yang dipetik jadi buket, dan gambarnya muncul bersama surat. Tautan "Simpan gambar buketnya" menyimpan gambar itu ke perangkat yang sedang dipakai.

## Yang bisa ditemukan Ella

| Yang ia lakukan | Yang terjadi |
|---|---|
| Melangkah pertama kali | Sketsa pensilnya berwarna, mulai dari kakinya |
| Berdiri diam sekitar tiga detik | Bunga tumbuh melingkar di sekelilingnya, kupu-kupu datang hinggap |
| Menahan jari di dandelion besar sesudah terowongan bunga, atau menekan E | Bijinya terbang, dan malamnya jadi rasi bintang |
| Melihat ke danau dari kaki lereng namanya | Di pantulannya ada dua sosok yang berjalan bergandengan |
| Mendekati lingkaran kelopak di bawah pohon besar | Waktu berhenti, dan kelopak yang menggantung terbaca sebagai satu kata |
| Berjalan setelah malam turun | Bunga dan rumput menyala di sekitar langkahnya |
| Melipat suratnya | Ia diangkat ke langit dan melihat jalannya tadi berbentuk hati |

Setelah turun dari langit, tamannya bebas dipakai:

- Lengkung kecil di atas layar mengatur waktu, dari pagi sampai malam. Matahari dan bulannya juga bisa ditarik langsung di langit.
- "Lukis langit" mengubah goresan jarinya jadi bintang. Sentuhan singkat menaruh satu bintang besar.
- "Buka suratnya" membuka surat itu lagi.

## Menerbangkan kupu-kupu birunya dari HP Anda

1. Klik dua kali `Buka Taman di HP.command`. Jendela Terminal menampilkan dua alamat.
2. Buka alamat pertama di HP Ella.
3. Buka alamat kedua, yang berisi `sayap.html#`, di HP Anda. HP-nya harus di Wi-Fi yang sama.
4. Tahan dan geser jari di layar. Kupu-kupu biru di taman Ella mengikuti jari itu. Tiga detik setelah dilepas, ia menuntun Ella sendiri lagi.

Tombol "Gambar hati" dan "Tulis Ella" membuat kupu-kupunya menggambar dengan cahaya di depan Ella.

Di layar Anda terlihat gambar kecil dari yang sedang ia lihat. Gambarnya berganti tiap detik dan tidak disimpan. Bagian di belakang tanda `#` adalah kunci yang berganti tiap kali jendela Terminal dibuka, jadi pakai alamat yang terbaru.

## Buket di meja sungguhan (iPhone)

1. Petik beberapa bunga, lalu buka suratnya.
2. Ketuk gambar buketnya.
3. Arahkan kamera ke meja.

Ajakan mengetuknya hanya muncul di perangkat yang mendukung (iPhone dan iPad). Berkas buketnya dirakit di HP itu dan dititipkan di memori Mac sampai jendela Terminal ditutup. Bagian ini belum dicoba di iPhone sungguhan.

## Meniup lewat mikrofon

Browser hanya mengizinkan mikrofon di alamat yang aman: `http://localhost` di Mac, atau `https` kalau nanti tamannya dipasang daring. Di sana ada tombol "Tiup lewat mikrofon". Lewat alamat Wi-Fi di HP tombol itu tidak muncul, dan dandelionnya ditiup dengan menahan jari. Suaranya tidak direkam dan tidak dikirim ke mana pun.

## Mengganti surat

Buka `surat.txt`, ganti isinya, lalu simpan. Pisahkan paragraf dengan satu baris kosong. Paragraf pertama tampil lebih besar kalau isinya kurang dari 40 huruf, jadi pakai untuk sapaan. Isi yang sekarang masih draf.

Semua paragraf kecuali yang terakhir juga muncul satu per satu di jalan sebagai potongan surat, paling banyak lima. Sapaan yang pendek digabung dengan paragraf sesudahnya. Kalau suratnya hanya sapaan dan satu paragraf, atau satu paragraf saja, seluruh isinya sudah terbaca di jalan. Paragraf terakhir baru terbaca saat suratnya datang, jadi taruh kalimat yang paling penting di sana. Potongan yang lebih dari 220 huruf dipendekkan di jalan, tapi di suratnya tetap utuh.

Untuk melihat hasilnya tanpa berjalan dari awal, tambahkan `?akhir` di belakang alamatnya, misalnya `http://localhost:8090/?akhir`. Maju sedikit, lalu tunggu sekitar setengah menit sampai lenteranya datang.

Kata "bersamamu" di bawah pohon besar diganti di baris `KATA` dalam `kode/nama.js`. Huruf yang sudah digambar baru a, b, e, m, r, s, dan u.

## Petak contoh bergaya nyata

Potongan lorong sakura sepanjang sekitar 30 meter, yang dipakai untuk menilai gaya ini sebelum seluruh taman dibuat ulang. Sekarang tamannya sudah memakai gaya itu, jadi halaman ini tinggal pembanding dan tidak ikut diunggah.

1. Klik dua kali `Buka Taman.command`.
2. Buka `http://localhost:8090/petak.html` di Safari atau Chrome.
3. Tahan W atau tombol "Jalan" untuk berjalan, geser untuk melihat.

Kalau jendela Terminal menampilkan angka lain selain 8090, pakai angka itu.

## Isi folder

| Bagian | Isinya |
|---|---|
| `index.html`, `gaya.css`, `surat.txt` | Halaman, tampilannya, dan isi surat |
| `sayap.html` | Halaman untuk menerbangkan kupu-kupu birunya |
| `petak.html` | Petak contoh lorong sakura. Tamannya memakai sebagian besar bahan yang sama, `aset/petak-*` |
| `kode/` | `taman.js` merangkai taman, `utama.js` mengurus halaman, sisanya satu berkas per bagian |
| `aset/` | Tekstur, bentuk bunga, dan bentuk pohon, bangku, lentera, gerbang, pagar, dan batunya (`taman.bin`) |
| `alat/` | Server lokal, tes (`node alat/uji.mjs`), dan pembuat bentuk bunga |
| `pustaka/` | three.js |
| `acuan/` | Foto acuan, rancangan taman yang nyata, dan skrip Blender-nya. Tidak ikut dikirim ke browser |
| `cadangan/` | Dua salinan lama: sebelum tambahan K1 sampai K12, dan sebelum tampilannya dibuat nyata. Boleh dihapus kalau sudah yakin |
| `deploy/` | Dibuat oleh `Siapkan Deploy.command`. Boleh dihapus, nanti dibuat lagi |

Beberapa berkas di `aset/` tidak dipakai lagi, misalnya `tanah.webp` dan `kulit.webp` dari taman lama. Browser tidak mengunduhnya; folder `deploy` saja yang jadi lebih besar.

## Sumber

Bahan dan foto acuan untuk tampilan yang sekarang dicatat di `acuan/KREDIT.md`. Hampir semuanya dari Poly Haven, CC0.

- three.js r186, lisensi MIT (`pustaka/LISENSI-three.txt`).
- ambientCG, CC0: daun (`LeafSet024`).
- Bunga, buket, kupu-kupu, awan, semua tulisan tangan, dan semua suara dibuat dari kode di folder ini. Pohon, semak, bangku, lentera, gerbang, pagar, dan batunya dibuat di Blender dengan skrip di `acuan/bengkel/`.
