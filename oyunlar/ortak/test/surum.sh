#!/bin/sh
# Ortak paketin ?v= numarasını, paketin içinde ve onu kullanan bütün oyunlarda birlikte artırır. Pakette bir dosya değişince çalıştır:  sh ortak/test/surum.sh [numara]
cd "$(dirname "$0")/../.."
node ortak/test/arkadas-css.mjs || exit 1
eski=$(grep -oh "ortak/js/basla.js?v=[0-9]*" */index.html | head -1 | sed 's/.*=//'); yeni=${1:-$((eski + 1))}
sed -i -E "s#('\./([a-z0-9-]+/)?[a-z0-9-]+\.js)\?v=[0-9]+'#\1?v=$yeni'#g" ortak/js/*.js
sed -i -E "s#(\.\./css/[a-z0-9-]+\.css)\?v=[0-9]+#\1?v=$yeni#g" ortak/js/*.js
sed -i -E "s#(\.\./img/[A-Za-z0-9/_-]+\.svg)\?v=[0-9]+#\1?v=$yeni#g" ortak/css/*.css
sed -i -E "s#(\\.css)\?v=[0-9]+#\1?v=$yeni#g" ortak/js/wordnerd.js
grep -l "ortak/" */index.html */assets/js/*.js ../web/index.html ../web/assets/js/*.js | while read -r d; do sed -i -E "s#(ortak/[A-Za-z0-9/_-]+\.(js|css))\?v=[0-9]+#\1?v=$yeni#g" "$d"; done
echo "ortak: $eski -> $yeni"
