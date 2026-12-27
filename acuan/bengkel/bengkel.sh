#!/bin/sh
# Membuat ulang semua bahan taman dan petak contohnya. Jalankan dari mana saja: sh acuan/bengkel/bengkel.sh
# Perlu Blender 5.3, cwebp, ffmpeg, dan bahan Poly Haven di kerja/unduh (daftarnya di acuan/KREDIT.md). Hasilnya masuk ke kerja/hasil, bukan langsung ke aset/.
set -e; cd "$(dirname "$0")"; mkdir -p kerja/kartu kerja/hasil
B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}; PY=$(ls -d "$(dirname "$B")"/../Resources/*/python/bin/python3* | grep -v config | head -1)
b() { n=$1; shift; "$B" -b --factory-startup -noaudio --python-exit-code 1 -P "$n.py" -- "$@"; }
b ranting 0 8; b gabung; b gugur; b hijau; b rumput; b bunga; b hamparan; b langit; b benda; b batang; b gerbang
"$PY" adegan.py; "$PY" tanaman.py; cd kerja/hasil; W() { cwebp -quiet -mt "$@"; }; K=../kartu; X=../unduh/tex
for p in atlas:sakura:88 gugur:gugur:86 hijau:hijauan:86 rumput:rumpun:86 bunga:bunga:86; do a=${p%%:*}; q=${p##*:}; c=${p#*:}; c=${c%:*}; W -q $q -exact -sharp_yuv $K/${a}_w.png -o petak-$c.webp; W -q $q -sharp_yuv -noalpha $K/${a}_n.png -o petak-${c}_n.webp; done
W -q 86 -sharp_yuv -noalpha $K/hamparan_w.png -o petak-hamparan.webp; W -q 86 -sharp_yuv -noalpha $K/hamparan_n.png -o petak-hamparan_n.webp; W -q 90 -noalpha $K/langit.png -o petak-langit.webp
W -q 82 $X/stony_dirt_path_warna.jpg -o petak-jalan.webp; W -q 84 -sharp_yuv $X/stony_dirt_path_nor.jpg -o petak-jalan_n.webp
W -q 82 $X/forest_leaves_02_warna.jpg -o petak-tepi.webp; W -q 84 -sharp_yuv -resize 1024 1024 $X/forest_leaves_02_nor.jpg -o petak-tepi_n.webp
W -q 84 -resize 1024 1024 $X/sakura_bark_warna.jpg -o petak-kulit.webp; W -q 86 -sharp_yuv -resize 1024 1024 $X/sakura_bark_nor.jpg -o petak-kulit_n.webp
W -q 80 -resize 1024 1024 $X/mossy_rock_warna.jpg -o petak-lumut.webp; W -q 82 -resize 1024 1024 $X/weathered_brown_planks_warna.jpg -o petak-kayu.webp
for p in b:grass_bermuda_01 c:celandine_01 d:dandelion_01 w:weed_plant_02; do k=${p%%:*}; n=${p#*:}; ffmpeg -nostdin -v error -y -i ../unduh/model/$n/textures/${n}_diff_1k.jpg -i ../unduh/model/$n/alpha.jpg -filter_complex "[1]format=gray[a];[0]format=rgb24[c];[c][a]alphamerge,format=rgba" -frames:v 1 $k.png; W -q 86 -exact -sharp_yuv $k.png -o petak-daun-$k.webp; rm $k.png; done
# Peta kekasaran, satu saluran warna untuk tiap bahan. benda: merah kulit pohon, hijau batu, biru kayu. tanah: merah jalan, hijau tepinya
A='scale=1024:1024,format=gray'; G() { ffmpeg -nostdin -v error -y "$@"; }
G -i $X/sakura_bark_rough.jpg -i $X/mossy_rock_rough.jpg -i $X/weathered_brown_planks_rough.jpg -filter_complex "[0]$A[a];[1]$A[b];[2]$A[c];[b][c][a]mergeplanes=0x001020:gbrp" -frames:v 1 benda.png
G -i $X/stony_dirt_path_rough.jpg -i $X/forest_leaves_02_rough.jpg -filter_complex "[0]$A,split[a][c];[1]$A[b];[b][c][a]mergeplanes=0x001020:gbrp" -frames:v 1 tanah.png
for n in benda tanah; do W -q 82 -sharp_yuv $n.png -o petak-kasar-$n.webp; rm $n.png; done
"$PY" ../../awan.py awan.ppm; W -q 88 -sharp_yuv awan.ppm -o awan.webp; rm awan.ppm
cd ../..; "$PY" kumpul.py kerja/hasil
echo "Selesai. Periksa kerja/hasil, lalu salin petak*, taman.*, dan awan.webp ke aset/."
