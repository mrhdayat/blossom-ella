#!/bin/zsh
cd "${0:A:h}"
command -v node >/dev/null || { [ -s ~/.nvm/nvm.sh ] && source ~/.nvm/nvm.sh }
command -v node >/dev/null || { echo "Node.js belum terpasang. Unduh di https://nodejs.org lalu buka lagi berkas ini."; exit 1 }
exec node alat/server.mjs --hp
