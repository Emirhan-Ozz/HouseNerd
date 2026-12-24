# Daire çizim rehberi

Her daire bir betiktir: `cizim/<ad>.mjs` çalışınca `web/assets/img/daireler/<ad>.svg` dosyasını yazar. Örnek daire: `cizim/wordnerd.mjs`. Ortak parçalar: `cizim/lib.mjs`.

Bakmak için repo kökünde `python -m http.server 5180`, sonra:
`http://localhost:5180/cizim/onizle.html?d=<ad>` (`&karanlik` ışık kapalı, `&zil` zil çalınca, `&w=390&h=330` telefon kırpması).

## Tuval
- 1600 x 1000, önden kesit (bebek evi gibi): arka duvar, y 820 civarında başlayan zemin.
- Telefonda ve geniş ekranda yanlardan kırpılır: karakter ve önemli her şey x 280-1320 arasında olsun. Yanlar yine de dolu olsun.
- Karakter ortada, 330-430 birim boyunda, ayakları y 880-930'da. Odanın en okunur şeyi odur; arkasında ona benzer renkte bir şey olmasın.
- Karakterin arkasında, y 100-560 arasında, oyunun kendisini anlatan BÜYÜK bir öğe bulunur (WordNerd'de tahta). Odaya bakan, oyunun ne yaptığını yazı okumadan sezmeli.

## Çizim dili
- Düz renk + yumuşak iki duraklı geçiş. Her nesnede üç ton: ana renk, gölge yüzü (`dark`), ince üst ışık (`lite` ya da beyaz, %50). `slab()` bunu hazır yapar.
- Köşeler yuvarlak, siluetler sade ve iri. Işık yukarı soldan ya da odanın kendi lambasından gelir; nesnelerin yere düşen gölgesi vardır (`shadow`).
- 4-5 derinlik katmanı. Odanın tek bir baskın rengi, bir yardımcı rengi, bir keskin vurgusu olur.
- Karakterin beyaz iri gözleri, `class="goz"` göz bebekleri, yanak kızarıklığı, kısa kol ve bacakları vardır. Nerdy'nin akrabası gibi durur ama kopyası değildir.
- Duvar boş kalmasın: hafif desenli kâğıt, çerçeve, raf. Küçük şakalar ve gözlem ayrıntıları serbest, hatta istenir.

## Teknik sözleşme
- Bütün `id`, `class` ve `@keyframes` adları dairenin iki harfli önekiyle başlar (`wn-` gibi). Tek istisnalar aşağıdaki ortak sınıflar.
- `class="kisi"`: karakterin grubu. `class="goz" data-r="6"`: göz bebeği grubu; sayfa bunu imlece doğru en çok 6 birim kaydırır (bu gruba başka transform/animasyon verme).
- `.zil .xx-...{animation:...}`: zil çalınca 3 saniye boyunca `.zil` sınıfı dışarıdan eklenir; karakter el sallar, zıplar, şaşırır.
- `ortu`: ışık kapanınca görünen katman. Altta yarı saydam koyu dikdörtgen, üstünde karanlıkta parlayan küçük bir SIR (oyunla ilgili bir şaka ya da sürpriz) ve karakterin gözleri.
- Animasyonda yalnızca `transform` ve `opacity`. `filter`, `mix-blend-mode`, `mask`, `foreignObject`, `<image>`, `<script>`, dış adres yok; hale için saydama giden `rad()` kullan.
- `@media(prefers-reduced-motion:reduce)` içinde bütün hareketler kapanır.
- Dosya 130 KB altında. Yazı varsa Türkçesi doğru olsun.
