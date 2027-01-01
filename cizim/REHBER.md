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

## Işık, vakit ve derinlik (`cizim/isik.mjs`)
- `isikDefs('xx')` ve `isikCss('xx')` çizimin geçişlerini ve hareketlerini ekler; hepsi dairenin önekini alır. Parçalar: pencere göğü (`gok`, `bulut`, `sehir`), ışık huzmesi (`huzme`), lamba halesi (`lamba`), ampul dizisi (`ampuller`), yerdeki yansıma (`yansima`), loşluk (`los`).
- Odalar günün saatini sayfadan okur: `--g1..4`, `--gunes`, `--bulut`, `--pencere` ve `--oda-*` (isin, guc, lamba, los, los-renk, yildiz). Değerleri `web/assets/css/guzel.css` verir; çizimde her değişkenin bir yedeği yazılır.
- Ana öğe solmasın: loşluk `los()` ile çizildikten sonra tahta ve karakter eklenir (örnek: `wordnerd.mjs`).
- `derin(1|3|4|5, çizim)` katmanı imleçle birlikte kayar: 1 en arkada, 5 en önde. `dk1`, `dk3`, `dk4`, `dk5` sınıfları ortaktır, önek almaz.
- Oda geniş ekranda iki yandan 130 birime kadar kırpılır: okunacak yazı x 130 ile 1470 arasında kalsın.

## Tanıtım ekranı (`cizim/cerceve.mjs`)
- `web/assets/img/cerceve/<ad>.svg` oyunun çerçevesidir: tuval 640x450, görüntünün yeri (26, 54) noktasından 588x367,5. Süsler üst kenara oturur, 45 birimden çok yukarı taşmaz. Önek: `f` + odanın öneki.
- `zerre-<ad>.svg` panelin arkasında süzülen parçalardır; rengini panelin yazı renginden alır.
- İngilizcesi ayrı olan yazıya `data-en="..."` eklenir, sayfa dili İngilizceyse o yazı görünür.
- Görüntüler `node cizim/oyun-kaydi.mjs [oyun...]` ile oyunun kendisinden çekilir (720x450, 24 kare). `kirp` seçicisi ya da `[x, y, en, boy]` 16:10 olursa yanlarda bulanık dolgu çıkmaz.
