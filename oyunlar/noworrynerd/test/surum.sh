#!/bin/sh
# Bütün ?v= numaralarını bir artırır (ya da verileni yazar). Ortak paketin numarası ayrıdır (ortak/test/surum.sh). Yayından önce çalıştır:  sh test/surum.sh [numara]
cd "$(dirname "$0")/.."
eski=$(grep -v ortak/ index.html | grep -o '?v=[0-9]*' | head -1 | tr -dc 0-9); yeni=${1:-$((eski + 1))}
sed -i -E "/ortak\//!s/\?v=[0-9]+/?v=$yeni/g" index.html assets/js/*.js assets/js/oyun/*.js assets/css/*.css test/esya.html
# Oyun modülleri, ortak yolunun da geçtiği bir satırdan yükleniyor; yukarıdaki süzgeç onu atlar.
sed -i -E 's#(oyun/\$\{id\}\.js)\?v=[0-9]+#\1?v='"$yeni"'#' assets/js/sayfa-oyun.js
echo "$eski -> $yeni"
