# Rancangan: taman yang terasa nyata

Status: petak contohnya dinilai cocok pada 26 Desember 2026, dan malam itu juga seluruh taman dibuat ulang dengan gaya yang sama. Laptop didahulukan, iPhone menyusul. Taman yang lama tersimpan di `cadangan/`.

## Tujuan

Ella harus merasa berada di taman sungguhan. Taman pertama semua bagiannya masih kartunis; targetnya mendekati hasil render Unreal Engine, dan tetap bisa dibuka di browser.

## Yang sudah diputuskan (QNA 26 Desember 2026)

| Hal | Keputusan |
|---|---|
| Cara bermain | Bebas berjalan. Dua momen dibuat setara foto, di sana Ella berhenti dan menoleh: pembuka, serta malam lentera dan surat |
| Tempat | Taman sakura Jepang, terawat tapi alami |
| Cahaya | Berawan lembut, lalu sore, lalu malam. Gambarnya sinematik |
| Warna | Alami tapi kaya. Merah muda hanya di sakura dan satu hamparan |
| Bunga | Ukuran asli, ada kuncup dan yang layu, berembun. Detail di dekat Ella, padat di kejauhan |
| Pohon | Lorong sakura, pohon tua, dan sakura gantung |
| Tanah dan air | Jalan tanah berkerikil, kolam taman Jepang berbatu |
| Benda | Bangku kayu tua, lentera batu, pagar atau gerbang kayu |
| Tulisan | Awan tetap menulis tapi samar. Nama di lereng dibuat seperti tanaman hias taman wisata |
| Fitur lama | K1 sampai K12 semuanya dipertahankan |
| Batas | Unduhan sampai sekitar 40 MB, mutu di laptop didahulukan |

## Pilihan cara membuatnya

1. **Blender sebagai bengkel, taman tetap di browser (dipilih).** Tanaman dibuat sangat detail di Blender, lalu disimpan jadi bentuk ringan dan gambar. Cahaya di taman ditulis ulang untuk hari berawan.
2. Unreal Engine sungguhan. Tidak dipakai, karena Ella harus memasang aplikasi atau perlu server khusus yang mengirim gambarnya terus-menerus.
3. Semua tempat dirender dulu. Paling mirip foto, tapi Ella tidak bisa bebas berjalan.

## Petak contoh: lorong sakura dan jalannya

Halaman terpisah, supaya taman yang lama tetap utuh selama dinilai. Isinya sepotong jalan sekitar 25 meter:

- Pohon sakura dengan batang gelap yang berkelok, kulit kayu dari foto, dan rumpun bunga yang dibuat dari kuntum detail.
- Jalan tanah berkerikil, kelopak gugur, daun kering, gulma, dan rumput dengan beberapa panjang.
- Tulip, mawar, lavender, dan bunga liar di tepi jalan, dari kuncup sampai layu.
- Langit putih, bayangan lembut, kabut tipis di kejauhan, embun.
- Satu bangku kayu dan satu lentera batu.

## Syarat lulus sebelum ditunjukkan

- Dibandingkan berdampingan dengan foto acuan yang dipilih, dari jauh dan dari dekat.
- Kepekatan warna sakura 9 sampai 15%. Sekarang 31%, di foto asli 9 sampai 12%.
- Batang gelap dan langit putih seperti di foto, diukur dengan cara yang sama.
- Minimal 50 gambar per detik di mesin Safari Mac ini pada jendela 1280×760.
- Keputusan akhirnya di tangan pemilik proyek: "nyata" atau belum.

## Keputusan yang saya ambil sendiri

- Satu hamparan merah muda itu adalah lereng dengan nama Ella.
- Langit berawan menyulitkan awan tulisan terbaca, jadi awannya baru menulis saat langit terbuka menjelang sore.
- Bahan luar hanya yang berlisensi CC0, misalnya dari Poly Haven. Di sana tidak ada pohon sakura, jadi sakuranya dibuat sendiri.

## Hasil petak contoh

Diukur 26 Desember 2026 malam di MacBook M1 dengan baterai dan Mode Daya Rendah menyala. Foto pembandingnya nomor 1 dan 2.

| Syarat | Hasil |
|---|---|
| Kepekatan warna sakura 9 sampai 15% | 8, 11, dan 15% di tiga titik. Fotonya 11% |
| Langit putih, batang gelap | Langit `#f1f1f1`, batang `#38342a` |
| Minimal 50 gambar per detik, mesin Safari 1280×760 | 52 sampai 54 di ketajaman tertinggi, tiga kali ukur. Turun ke 40 sampai 43 saat Blender lain ikut merender |
| Unduhan sampai 40 MB | Sekitar 25 MB |
| Terasa nyata | Diputuskan pemilik proyek |

Lighthouse mode HP: 100 di keempat kategori, dua kali ukur. Gambar berdampingan dengan fotonya ada di `banding.jpg`.

Yang masih terlihat buatan komputer: tulip kalau didekati, karena kelopaknya terlalu mulus, dan bunga sakura yang lebih rapat dan rata daripada di foto, sehingga ranting halusnya kurang terlihat.

## Hasil seluruh taman

Dipasang 27 Desember 2026 dini hari, MacBook M1.

| Syarat | Hasil |
|---|---|
| Minimal 50 gambar per detik, mesin Safari 1440×900 | 54 sampai 59 di sepuluh tempat, dengan 113 ribu bunga dan tanpa program berat lain. Padang yang sekarang (190 ribu bunga) sama cepatnya saat diukur bergantian dengan versi itu, tapi belum sempat diukur dengan pengisi daya dan tanpa Blender. Di baterai dengan Mode Daya Rendah: 40 sampai 53, syaratnya tidak tercapai |
| Unduhan sampai 40 MB | Sekitar 21 MB |
| Fitur K1 sampai K12 | Semuanya dijalankan dalam satu kunjungan utuh, dari sketsa sampai melukis bintang |
| Tidak ada benda yang muncul mendadak | 3.790 langkah sepanjang 4 sentimeter di seluruh jalan: tidak ada tanaman yang meloncat |

Keputusan yang diambil sendiri di tahap ini:

- Bunga di padang tidak merah muda, supaya sakura dan nama Ella yang menonjol.
- Letak gerbang, pagar, dua bangku, dan enam lentera batu.
- Burung terbang paling rendah 8 meter dari tanah.
- Dua momen "setara foto" (pembuka dan malam lentera) memakai mutu yang sama dengan bagian taman lainnya. Gambarnya tetap dihitung langsung, tidak dirender dulu di Blender.

## Cara membuat ulang bahannya

Semua skrip Blendernya ada di `acuan/bengkel/`, urutannya di `bengkel.sh`. Bahan dari Poly Haven (78 MB) dan hasil render mentahnya (124 MB) tidak disimpan. Alamat dan nama berkasnya ada di `KREDIT.md`. Batang, letak pohon, dan rumputnya sudah dicoba dibuat ulang dari folder itu dan hasilnya sama persis. Render mawar dan langitnya juga sudah dicoba, isinya sama.

## Yang belum diketahui

- Lama render momen setara foto (pembuka dan malam lentera) di M1 dengan memori 8 GB. Belum dicoba, karena tamannya tidak memakainya.
- Kelancaran di iPhone sungguhan.
