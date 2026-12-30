#!/bin/sh
# Bütün ?v= numaralarını bir artırır (ya da verileni yazar). Ortak paketin numarası ayrıdır (ortak/test/surum.sh). Yayından önce çalıştır:  sh test/surum.sh [numara]
cd "$(dirname "$0")/.."
eski=$(grep -hv ortak/ index.html assets/js/*.js | grep -o '?v=[0-9]*' | tr -dc '0-9\n' | sort -n | tail -1); yeni=${1:-$((eski + 1))}
sed -i -E "/ortak\//!s/\?v=[0-9]+/?v=$yeni/g" index.html assets/js/*.js assets/js/oyun/*.js assets/css/*.css test/esya.html
# Oyun modülleri, ortak yolunun da geçtiği bir satırdan yükleniyor; yukarıdaki süzgeç onu atlar.
sed -i -E 's#(oyun/\$\{id\}\.js)\?v=[0-9]+#\1?v='"$yeni"'#' assets/js/sayfa-oyun.js
# Bu oyunun dosyalarını yükleyen iki yer daha var: ortak profil sayfası (değişirse ortak/test/surum.sh da çalıştırılır) ve yönetim paneli. test/surum.mjs denetler.
g=$(basename "$PWD"); sed -i -E "s#($g/[A-Za-z0-9/._-]+)\?v=[0-9]+#\1?v=$yeni#g" ../ortak/js/profil.js ../../web/assets/js/yonetim-kayit.js
echo "$eski -> $yeni"
