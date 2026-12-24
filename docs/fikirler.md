# Oyun fikirleri

İlk 8'i binada "Fikir" etiketiyle duruyor, kalan 8'i yedek. Hiçbirinin prototipi yapılmadı. "En yakın benzer" satırları kısa web aramalarına dayanır; adların marka ve mağaza kontrolü yapılmadı.

| Oyun | Tür | Zorluk (5 üstünden) | Sunucu gerekir mi |
|---|---|---|---|
| Noktasız | harf bulmacası | 3 | hayır |
| Ebruli | renk ve su bulmacası | 2 | hayır |
| Püfür | arkadaşla saklambaç | 2,5 | evet (küçük kayıtlar) |
| Gidiyorum Bak | şansını zorla | 3 | hayır |
| Tıkırtı | dinleyerek çıkarım | 3 | hayır |
| Eğri Büğrü | çizim becerisi | 2 | hayır |
| Islıkça | ses çözme | 3 | hayır |
| Çivisi Çıktı | ip ve mantık | 3 | hayır |

## Binadakiler

### Noktasız (Ilgın)
- **Kural:** ı kafasında aynı anda tek işaret taşır (¸, ¨ ya da ·). Dokununca yürür, nesneden işaret alır ya da takar. Sonuç gerçek kelime değilse işaret tutmaz.
- **Örnek yol:** taş, cam, göl, koy, kir. Taşın çengelini sök (tas), cama tak (çam). Gölün noktalarını sök (gol), koya tak (köy). Kirin noktasını al (kır) ve i ol.
- **Kelime çiftleri:** cam/çam, tas/taş, koy/köy, gol/göl, sal/şal, kir/kır, sac/saç, can/çan, kor/kör, kas/kaş, kul/kül, un/ün, kıl/kil, ılık/ilik, dış/diş. 10 çiftle başlamak yeter.
- **Günlük:** yolu ve en kısa çözümü kod üretir. Paylaşım: "Noktasız #41, 14 adım (en iyi 12)".
- **En yakın benzer:** Counterfeit Monkey (İngilizce, harf silme), Baba Is You (his olarak).
- **Risk:** çizim yükü; her çift iki çizim ve bir geçiş ister. İngilizcesi yapılamaz.

### Ebruli (Kitre)
- **Durum:** yapıldı, `oyunlar/ebruli/`.
- **Kural:** yeni damla eski noktaları iter: `p' = c + (p - c) * sqrt(1 + r² / |p - c|²)`. Bu, ebru simülasyonlarının bilinen formülüdür; dairedeki desen de onunla çizildi.
- **Günlük:** yıldızlar rastgele dizilir, damlalar sondan başa ters hesaplanır; böylece her gün kesin çözümlüdür. Günde 3 kâğıt (3, 4 ve 5 damla).
- **Oynarken değişen:** "renk yıldızı örtsün" kuralı fazla kolaydı; doğrudan yıldıza damlatan 1. kâğıdı %90 geçiyordu. Şimdi yıldız, rengin ortasındaki küçük açık halkada (göz) kalmalı.
- **Ölçülen zorluk** (400 bulmaca, bilgisayar denemesi, kâğıt 1/2/3): doğrudan yıldıza damlatan %0/0/0, yalnız bir sonraki damlayı hesaplayan %47/8/0, çözümü 14 birim hatayla bilen %86/80/74 geçer. Gerçek oyuncuyla henüz denenmedi.
- **Paylaşım:** herkesin ebrusu farklıdır, resmin kendisi paylaşılır.
- **En yakın benzer:** ebru simülatörleri (amaçları yok), Droplets (blok tabanlı görünüyor, doğrulanamadı).
- **Risk:** itmenin ne kadar olacağı ilk oyunda sezilmeyebilir. İki damlalık alıştırma ve basılıyken hafif itme okları.

### Püfür (Patiska)
- **Kural:** 12 saniye boyunca çarşafını sallarsın, 6 sahte çarşaf oyundan gelir. Arkadaşın kaydı en çok iki kez izler, bir mandal çeker.
- **Kayıt:** yaklaşık 240 sayı. Boş sitede kimse yalnız kalmasın diye başlangıçta 20-30 hazır kayıt gerekir.
- **Günlük:** rüzgâr her gün değişir (lodos, poyraz, meltem). Sabah karne: "9 kişi baktı, 6'sı seni bulamadı."
- **En yakın benzer:** SpyParty (canlı PC oyunu).
- **Risk:** sahte çarşaflar fazla düzgün sallanırsa insan hemen belli olur. Yedisi de aynı yay fiziğinden geçmeli. İlk iş, görselsiz prototiple bulunma oranını ölçmek (hedef %35-50; şans %14).

### Gidiyorum Bak (Tıngır)
- **Kural:** basılı tut, uzaklaş; satıcı arkandan fiyat kırar. Bırakınca o fiyata alırsın, geç kalırsan ilk fiyatı ödersin. Turda 5 tezgâh.
- **Satıcı huyları:** her satıcının sesi bir çalgı, blöfünün belli bir işareti var. Tur sonunda "işte burada sesi inceldi" diye gösterilmeli.
- **En yakın benzer:** "şansını zorla" oyunları; yürüyerek pazarlık bulunamadı.
- **Risk:** şansa bağlı hissettirmesi. Huylar tam kurallı olmalı.

### Tıkırtı (Müzeyyen)
- **Durum:** yapıldı, `oyunlar/tikirti/`.
- **Kural:** koku bir üst kata çıkar, su bir alt kata damlar, ses iki yan komşuya geçer. Dokununca dairenin içindekini değil, oraya dışarıdan geleni öğrenirsin. Dinleme 1 saat, yanlış kapı 2 saat, doğru kapı bedava. Saat 06.00'da gün ağarır.
- **Komşular:** koku, su ve sesin yedi birleşimi, her birinin izi farklı (mantıcı, küvetçi, balıkçı, davulcu, mısırcı, çamaşırcı, bebek).
- **Günlük:** 12 daire, 7 komşu. Her apartmanın tahmin etmeden çözülebildiğini üretici kendisi doğrular. Sınırsız'da 4, 5 ve 7 komşulu evler var.
- **Oynarken değişen:** boş daireler gizliyken 12 daireden 9'unu dinlemek gerekiyordu; şimdi dolu dairelerin perdesi baştan görünür. Yanlış kapı 1 saatken rastgele kapı çalmak küçük evde dinlemekten iyiydi, 2 saate çıktı.
- **Ölçülen zorluk** (her boyda 400 ev, bilgisayar denemesi, sabaha yetişme küçük/orta/büyük): hatasız oynayan %100/100/100, insan gibi oynayan %96/94/92, dalgın oynayan %92/72/46, rastgele kapı çalan %48/14/2. Gerçek oyuncuyla henüz denenmedi.
- **En yakın benzer:** mayın tarlası (komşuluk mantığı), Unheard (dinleyerek dedektiflik).
- **Risk:** portal da apartman olduğu için karışabilir; bu yüzden bebek evi olarak çizildi. Her ses simgeyle ve yazıyla da gösterilir, sessiz oynanabilir.

### Eğri Büğrü (Cıva)
- **Kural:** silindir ayna anamorfozu. Masadaki nokta kutupsal dönüşümle aynadaki noktaya gider. Mürekkep 20 saniyede kurur, 3 hak.
- **Günlük:** ayna biçimi değişir (silindir, küre, fıçı, dalgalı, koni). 60 resim × 5 ayna = 300 gün.
- **Paylaşım:** yalnızca çarpık karalama ve "Bu ne?". Çizgi bağlantının içinde taşınır.
- **En yakın benzer:** TU Delft çizim aracı ve Wolfram gösterimi; ikisi de oyun değil.
- **Risk:** puanın adil hissettirmemesi ya da herkesin %97 alması.

### Islıkça (Fiyu)
- **Kural:** Kuşköy ıslık dilinden sadeleştirilmiş dört perde: en tiz i, sonra ü/ı, sonra e/ö/u, en pes a/o. Kelimeyi hece ezgisinden tanırsın.
- **Günlük:** 5 mesajlık küçük bir köy hikâyesi, ertesi gün sürer. Kendi ıslığını bağlantıyla yollayabilirsin.
- **En yakın benzer:** 2017'de haberi çıkan bir kuş dili çeviri uygulaması; oyun değil.
- **Risk:** aynı ezgiye birden çok kelime uyar; elle seçilmiş seçenekler gerekir. "Gerçek dilin sadeleştirilmişi" notu ve Kuşköy'e saygılı bir tanıtım şart.

### Çivisi Çıktı (Kıskaç)
- **Kural:** çekilen çivinin dolamaları silinir, yan yana kalan ters dolamalar birbirini götürür; hiçbir şey kalmazsa tablo düşer. İki çivide çözüm: kırmızı, mavi, ters kırmızı, ters mavi.
- **Günlük:** rastgele koşul kartı; bilgisayar kısa dolamaları deneyip en iyi skoru bulur.
- **En yakın benzer:** matematikçilerin "picture-hanging puzzles" makalesi; oynanabilir oyunu bulunamadı.
- **Risk:** zorluk birden artar (3 çivide yaklaşık 10 dolama). Haftanın ilk günleri çok kolay olmalı.

## Yedektekiler

- **Kestirme** (zorluk 2, en hızlı yapılacaklardan): gözünü kapat, tam istenen saniyede uyan. Tek saatin ev sesleri (damlayan musluk, horlayan dede) ve birer birer susuyorlar. "Ses doğru söyler, rüya yalan söyler." Karakter: yastık Mışıl.
- **Komşuca** (2): duvarın iki yanındaki iki komşu yalnızca tıklatarak aynı resmi anlatmaya çalışır, günler içinde kendi gizli dillerini icat eder. Karakter: ağaçkakan Tıkır Bey.
- **Dedikodu** (2): her komşu duyduğu kelimeyi kendi huyuyla bozar (fısıltıcı sertleştirir, nezleli m'yi b yapar, uykucu ilk harfi kaçırır). Komşuları katlara diz, kelime tepede hedefe dönüşsün. Örnek: yaz, yas, say, ay.
- **Dilim Dolandı** (2): bukalemunun dilini tekerlemenin hecelerine sırayla dokundur, dil kendi üstünden geçemez.
- **Tepetaklak** (3): iki kişi aynı resmi ters yönlerden yapar; senin kaplumbağan onun vapuru olmalı.
- **Ters Çizme** (3,5): karda yürüyüp saklan, ayak izlerinle yalan söyle. Yakın benzeri var: Tricky Tracks.
- **Şipşak** (4): donmuş bir kaza anında zaman yalnızca fenerinin ışığında akar; herkesi çarptırmadan yere indir.
- **Ünlü** (4): ünlüleri silinmiş atasözünü bir divanın ağzını biçimlendirerek söylet. Önce yalnızca ses denenmeli.

Elenenler, tekrar önerilmesin: ıslak mürekkepli kâğıt katlama, çiçek dürbünü (Kalei), asılı heykel dengeleme (Counterweight), su halkası kesiştirme (Ripple), gelgitle gemi (Tricky Tides), iki gölgeden cisim (.projekt), gölgeden yürüme (SCHiM), sesten çay doldurma (Perfect Pour), deyimi sahnede yapma (The Game is ON).
