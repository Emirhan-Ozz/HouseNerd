#!/bin/sh
# Bir dosya değişince: sh test/surum.sh 4   (tarayıcılar eski dosyayı tutmasın diye bütün bağlantılara ?v=4 yazar)
cd "$(dirname "$0")/.." && sed -i -E "s#(from '\./[a-z]+\.js)(\?v=[0-9]+)?'#\1?v=$1'#g" assets/js/*.js && sed -i -E "s#\?v=[0-9]+\"#?v=$1\"#g" index.html && grep -ho "?v=[0-9]*" index.html assets/js/*.js | sort | uniq -c
