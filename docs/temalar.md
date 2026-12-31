# Oyuna özgü temalar

Emirhan'ın isteği (30.12.2026): temaların adı oyunlarda çoğunlukla ortak kalsın, ama her oyun o temayı kendine özgü yapsın. FightNerd, WordNerd ve ChessNerd olduğu gibi kalır. Öteki yedi oyun yeni temalar alır.

## Kural

- On dört tema ve adları ortaktır (`oyunlar/ortak/js/tema.js`): Klasik, Klasik Koyu, Okyanus, Neon, Granit, Toprak, Yakut, Orman, Retro Dalga, Altın, Yıldız Tozu, 29 Ekim, 23 Nisan, X-mas. Kimlikleri değişmez, kayıtlar bozulmaz.
- Her oyunun tek bir büyük fikri vardır; on dört temanın hepsi o fikrin içinden çıkar. Aynı fikir iki oyunda kullanılmaz, FightNerd'ün dünyaları (Batık Okul, Neon Çatılar, Rün Tapınağı, Kar Küresi …) tekrarlanmaz.
- Eskisinin rengini değiştirmek yeni tema sayılmaz. Yer, eşya, ışık, malzeme ve havadaki hareket yenidir. Bir ekran görüntüsünden hangi oyun ve hangi tema olduğu anlaşılmalıdır.
- Oyunun kendi görünümü durur ve listede ilk sıradadır: 8BallNerd'in altı salonu, CandyNerd'in şekerci dükkânı, NoWorryNerd'ün tatil adası, RunNerd'ün İstanbul'u.
- Tema yalnız görüntü ve sestir. Kural, parkur, fizik, puan, tohum ve sunucuya giden hiçbir değer değişmez. TennisNerd'de kortların sekme ve sürtünme sayıları (`e`, `mu`) aynı temada aynı kalır.
- Oynanan şey (top, taş, şeker, engel, çizgi) her temada ilk bakışta seçilir. Yazı karşıtlığı normal yazıda en az 4,5, büyük yazıda en az 3.
- Az hareket ayarında süsler durur. Telefonda daha az parça çizilir.
- 29 Ekim ve 23 Nisan saygılı ve doğru çizilir: bayrağın oranı, ay ve yıldızın yeri, "29 Ekim 1923", "23 Nisan 1920". Bu iki tema bayram neşesi taşır, şaka konusu yapılmaz.

## Oyunların fikirleri

**8BallNerd: on dört salon.** Tema, masanın durduğu salonun tamamıdır. Masanın çuhası, ahşabı, köşeleri ve lambaları salona uyar.
**CandyNerd: on dört tatlıcı.** Her tema başka bir tatlının dükkânıdır; vitrin, tepsi ve arka plan o tatlının malzemesinden yapılır.
**NoWorryNerd: on dört ada.** Her tema başka bir tatil yeridir; adanın kendisi, denizi ve gökyüzü değişir.
**RunNerd: on dört şehir.** Koşu dünyanın başka bir şehrine taşınır.
**FastNerd: küçücük araba, kocaman ev.** Oyuncak araba dev eşyaların arasındaki yolda gider.
**BlockNerd: on dört atölye.** Bloklar her temada başka bir el işinin malzemesidir; tahta o ustanın tezgâhıdır.
**TennisNerd: olmayacak yerde kort.** Kort, kimsenin kort yapmayacağı bir yere kurulmuştur.

| Tema | 8BallNerd | CandyNerd | NoWorryNerd | RunNerd |
| --- | --- | --- | --- | --- |
| Klasik | Limonluk: camlı sera, saksılar, sabah güneşi | Mahalle pastanesi: ekler, kremalı pasta, mermer tezgâh | Yelken koyu: beyaz evler, begonviller | Paris: gri çatılar, kafeler, kule |
| Klasik Koyu | Caz kulübü: loş sahne, kontrbas, duman | Gece fırını: ay ışığı, sıcak vitrin, kruvasan | Fener adası: deniz feneri, yakamoz | Londra gecesi: yağmur, kırmızı otobüs, saat kulesi |
| Okyanus | Denizaltı: lomboz, bakır borular, dışarıda balina | Dondurma iskelesi: külahlar, buzlu şerbet, martılar | Mercan atolü: cam gibi su, kazık evler | Venedik: kanallar, gondollar, köprüler |
| Neon | Karaoke barı: ışıklı tabelalar, ayna küre | Patlayan şeker laboratuvarı: tüpler, parıltı | Gece plajı: ışıklı sandallar, lazer | Tokyo: tabelalar, kavşak, trenler |
| Granit | Şato mahzeni: taş kemerler, meşaleler, fıçılar | Çikolata ocağı: bitter kayalar, kakao şelalesi | Fiyort: dik kayalar, sis, küçük kayık | Edinburgh: taş sokak, kale, sis |
| Toprak | Kervansaray: kilimler, bakır, avlu ışığı | Lokumcu: gül, fıstık, pudra şekeri, bakır tepsi | Çöl vahası: kum tepeleri, hurmalar, çadırlar | Marakeş: çarşı, fenerler, kızıl duvarlar |
| Yakut | Opera locası: kadife, yaldız, avize | Elma şekeri panayırı: kızıl cam, nar, vişne | Yanardağ adası: lav, kara kum, buhar | Pekin: kızıl kapılar, ejderha, kâğıt fenerler |
| Orman | Ağaç ev: dallar, ip köprü, ateşböcekleri | Bal evi: petek, böğürtlen, meşe dalı | Yağmur ormanı: şelale, papağan, sarmaşık | Rize: çay bahçeleri, ahşap evler, dere |
| Retro Dalga | Bowling salonu 86: çizgiler, müzik kutusu | Milkshake büfesi: damalı yer, krom, kiraz | Miami 86: pastel oteller, flamingo | Los Angeles 86: palmiyeler, araba sineması |
| Altın | Saat kulesinin içi: dev çarklar, pirinç | Baklavacı: altın tepsi, şerbet, yufka | Nil kıyısı: piramit, felluka, papirüs | Kahire: pazar, minare, piramitler |
| Yıldız Tozu | Gözlemevi: dev teleskop, açık kubbe | Pamuk şekeri bulutları: ay, yıldız şekeri | Ay tatil köyü: kubbeler, Dünya manzarası | Mars kolonisi: cam tüneller, gezgin araç |
| 29 Ekim | Cumhuriyet balosu: 1923 salonu, bayraklar | Bayram pastası: kırmızı beyaz, meşale, bayrak | Boğaz: vapur, bayraklar, havai fişek | Ankara: bulvar, Anıtkabir, fener alayı |
| 23 Nisan | Oyun odası: tahta tren, uçurtma, küpler | Çocuk panayırı: lolipop, balon, atlıkarınca | Lunapark adası: dönme dolap, balonlar | Oyuncak şehir: küp evler, tahta tren |
| X-mas | Dağ evi: şömine, çam, dışarıda kar | Zencefilli kurabiye evi: krema, şeker baston | Kutup kıyısı: iglo, penguen, kutup ışığı | Laponya: kütük evler, geyik, kar |

| Tema | FastNerd | BlockNerd | TennisNerd |
| --- | --- | --- | --- |
| Klasik | Çocuk odası: halıdan yol, kitap yığınları, küpler | Marangoz: boyalı ahşap küpler, talaş | Açık kitap: kort dev bir kitabın sayfası |
| Klasik Koyu | Gece çalışma masası: masa lambası, mürekkep, defter | Matbaa: kurşun harf, mürekkep, kâğıt | Tren garı: gece peronu, saat, buhar |
| Okyanus | Banyo: köpük, sabun, lastik ördek | Deniz camı mozaiği: yuvarlanmış cam, midye | Gemi güvertesi: açık deniz, can simitleri |
| Neon | Bilgisayar kasası: devre yolları, pervane, ışık | Mekanik klavye: ışıklı tuşlar | Metro istasyonu: gece treni, ışıklı hatlar |
| Granit | Mutfak tezgâhı: tencere, musluk, mermer | Taş ustası: beton, yosun, keski | Kale burcu: surlar, sancaklar, uçurum |
| Toprak | Kum havuzu: kova, kürek, kumdan kale | Dokuma tezgâhı: yün, kilim, örgü | Peribacaları: balonlar, kum, güvercinlik |
| Yakut | Mücevher kutusu: kadife, yüzük, inci | Vitray: kurşun çizgili renkli cam | Yanardağ ağzı: lav, kara taş |
| Orman | Çimenlerin arası: uğur böceği, mantar, dev yaprak | Teraryum: yosun, cam kavanoz, minik mantar | Ağacın tepesi: dallar arasında platform |
| Retro Dalga | Atari kabininin içi: ekran, jeton, düğmeler | Kartuş ve kaset: oyun kartuşları, bantlar | Tilt makinesi: çarpan lambalar, yaylar |
| Altın | Kumbara: paralar, saat çarkları | Kuyumcu: külçe, altın yaldızlı çatlak | Güneş tapınağı: altın basamaklar, sarmaşık |
| Yıldız Tozu | Tavandaki yıldızlar: gece lambası, asılı gezegenler | Göktaşı: kristal kesit, küçük gökada | Satürn'ün halkası: buz taşları, uydular |
| 29 Ekim | Bayram sofrası ve vitrin: küçük bayraklar, fener alayı | Çini atölyesi: lale, karanfil, kırmızı beyaz | Boğaz'da duba: köprü, vapurlar, havai fişek |
| 23 Nisan | Doğum günü masası: pasta, mum, balon | Origami: katlanmış renkli kâğıt, turna | Atlıkarınca: tahta atlar, dönme dolap, okul |
| X-mas | Ağacın altı: paketler, oyuncak tren, ışık | Kurabiye: zencefil, krema, şeker | Buzdağı: kutup ışığı, penguen seyirciler |

## Yapılırken

- 8BallNerd, CandyNerd ve NoWorryNerd ortak manzaraları (`scenery.css`, `holidays.css`, `themefx.js`, `.theme-fx`) artık yüklemez. Sahne oyunun kendi dosyasındadır, göz düğmesinde görünür kalması için `ek-kalir` sınıfını taşır. Renkler oyunun `tema.css`'inde, tema tema verilir.
- Tema listesinde ortak adın altında oyunun kendi yer adı yazar (`ekosistem` içindeki `temaYeri`).
- RunNerd'ün eski tema kayıtları okunmaya devam eder: `istanbul` oyunun kendi görünümüdür, `yilbasi` → `xmas`, `bahar` → `nisan23`; `retro` ve `neon` aynı adla kalır.
- Seçilmeyen temanın dosyası, modeli ya da gölgelendiricisi açılışta inmez ve derlenmez.
- Denetim: her tema telefonda (390×844) ve masaüstünde (1280×800) ana sayfada ve oyun içinde açılır, ekran görüntüsüne bakılır, `oyunlar/ortak/test/kontrast.js` ile yazılar ölçülür, oyunun kendi testleri geçer.
