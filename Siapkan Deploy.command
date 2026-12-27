#!/bin/zsh
# Menyalin berkas yang perlu diunggah ke folder deploy/. Isinya diperbarui tiap kali dijalankan, jadi surat yang baru ikut terbawa. Berkas milik hosting (.vercel, CNAME) dibiarkan
cd "${0:A:h}" || exit 1
mkdir -p deploy && rm -rf deploy/{kode,aset,pustaka} && cp -R index.html gaya.css surat.txt kode aset pustaka deploy/ || exit 1
echo "Siap. Unggah isi folder deploy ke hosting Anda ($(du -sh deploy | cut -f1))."
[[ -n $TANPA_BUKA ]] || open deploy
