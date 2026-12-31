#!/bin/sh
# Bütün dosya bağlantılarındaki ?v= numarasını bir artırır (ya da verileni yazar). Ortak paketin numarası ayrıdır (ortak/test/surum.sh). Yayından önce çalıştır:  sh test/surum.sh [numara]
cd "$(dirname "$0")/.."
eski=$(grep -hv ortak/ index.html assets/js/*.js | grep -o '?v=[0-9]*' | tr -dc '0-9\n' | sort -n | tail -1); yeni=${1:-$((eski + 1))}
sed -i "/ortak\//!s/?v=[0-9]*/?v=$yeni/g" index.html
sed -i -E "s#(from |import\()'(\./[a-z0-9-]+\.js)(\?v=[0-9]+)?'#\1'\2?v=$yeni'#g" assets/js/*.js
sed -i -E "s#(\.\./img/[A-Za-z0-9/_-]+\.(svg|webp|png))(\?v=[0-9]+)?#\1?v=$yeni#g" assets/css/*.css
sed -i -E "s#(assets/img/tema/[a-z0-9-]+\.webp)\?v=[0-9]+#\1?v=$yeni#g" assets/js/*.js
# Bu oyunun dosyalarını yükleyen iki yer daha var: ortak profil sayfası (değişirse ortak/test/surum.sh da çalıştırılır) ve yönetim paneli. test/surum.mjs denetler.
g=$(basename "$PWD"); sed -i -E "s#($g/[A-Za-z0-9/._-]+)\?v=[0-9]+#\1?v=$yeni#g" ../ortak/js/profil.js ../../web/assets/js/yonetim-kayit.js
echo "$eski -> $yeni"
