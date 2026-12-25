#!/bin/sh
# Bütün dosya bağlantılarındaki ?v= numarasını bir artırır (ya da verileni yazar). Yayından önce çalıştır:  sh test/surum.sh [numara]
cd "$(dirname "$0")/.."
eski=$(grep -o '?v=[0-9]*' index.html | head -1 | tr -dc 0-9); yeni=${1:-$((eski + 1))}
sed -i "s/?v=[0-9]*/?v=$yeni/g" index.html
sed -i -E "s#(from |import\()'(\./[a-z0-9-]+\.js)(\?v=[0-9]+)?'#\1'\2?v=$yeni'#g" assets/js/*.js
sed -i -E "s#(\.\./img/[A-Za-z0-9/_-]+\.(svg|webp|png))(\?v=[0-9]+)?#\1?v=$yeni#g" assets/css/*.css
echo "$eski -> $yeni"
