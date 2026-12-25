#!/bin/sh
# Bütün ?v= numaralarını bir artırır (ya da verileni yazar). Yayından önce çalıştır:  sh test/surum.sh [numara]
cd "$(dirname "$0")/.."
eski=$(grep -o '?v=[0-9]*' index.html | head -1 | tr -dc 0-9); yeni=${1:-$((eski + 1))}
sed -i -E "s/\?v=[0-9]+/?v=$yeni/g" index.html assets/js/*.js assets/js/oyun/*.js assets/css/*.css test/esya.html
echo "$eski -> $yeni"
