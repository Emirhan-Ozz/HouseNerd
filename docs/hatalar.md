# Hata günlüğü

## Ana ekranın yenilenmesi (01.01.2027, ortak sürüm 35)

İlk satır yayındaydı, öbürleri yayına çıkmadan bulundu. Denemeler `test/skin.mjs` ve `test/portal.mjs`'tedir.

| Hata ve tekrarlama | Düzeltme |
| --- | --- |
| Skinler, oyun şeridi: bilgisayarda yana kaydırmak. | Şeridi ilerletecek ok yoktu, fare tekeri de işlemiyordu. Ok, teker, sürükleme ve klavye eklendi. |
| Aynı yerde oka art arda basmak. | Her basış kaymayı baştan başlatıyor, yavaş bilgisayarda beş basış bir adım ediyordu; basışlar eklenir. |
| Oka basıp hemen yana kaydırmak ya da simgeden tutup sürüklemek. | Şerit okun hedefine dönüyor, simge resim olarak sürükleniyordu. |
| 320 piksellik telefonda çift katların tanıtım paneli ekrana girerken. | Panel sağdan geldiği için sayfa bir an 20 piksel genişliyordu; dar ekranda soldan gelir. |
| Zile basmak. | Çizimleri 30 karede ilerleten kod, iptal edilmiş hareketi yeniden başlatıyordu; ona dokunmaz. |
| WordNerd ve ChessNerd tanıtım görüntüleri. | Yanları bulanık dolguydu; ekranın kendisinden 16:10 kesit alındı. |

Hız (1600×900, 165 Hz ekran, aynı bilgisayarda art arda): CandyNerd katında 132 → 73, WordNerd katında 161 → 98, ChessNerd katında 134 → 97 kare/sn. Sahne zenginleştiği için düştü. Kare süresi ortalaması 34 ms'yi geçen cihazda `guzel.js` `.hafif` sınıfını ekler, uçuşan süsler kapanır.

## Skinlerin denetimi (01.01.2027)

Hiçbiri yayına çıkmadı. "Eski" yazan satırlar skinlerden önce de vardı. Denemeler `test/skin.mjs`, `supabase/test/skin.mjs`, `test/profil.mjs` ve `test/uctan.mjs`'tedir.

| Hata ve tekrarlama | Düzeltme |
| --- | --- |
| FightNerd sıralaması: satırında build listesi olan oyuncudan sonrakiler. | Avatar ve renk başka oyuncunun satırına kayıyordu; yalnız listenin kendi satırları alınır. |
| Skinler: kayıt sürerken başka sekmede hesap değişir. | Pencere açık kalıyor, sonraki kayıt öbür hesaba gidebiliyordu; pencere kapanır. |
| Skinler, yönetici: seçim yapıp "Hepsini aç"a basmak. | Seçim siliniyordu; durur, kilitlenen parça bırakılır. İki işlem aynı anda gönderilmez. |
| 8BallNerd: maç sürerken başka sekmede hesap değişir. | Sonuçta öbür hesabın adı kalıyordu; ad maç başında alınır. |
| ChessNerd profili: bilgisayara karşı maç başka cihazdan ya da başkasınca açılır. | Sunucudaki maç geçmişte görünmüyordu; görünür, bu tarayıcıdakiyle iki kez yazılmaz. |
| ChessNerd (eski): başkasının profili. | "Kazandın" yazıyordu; kazanan rengin adı yazar. |
| NoWorryNerd: süren bir oyunda uzun kalmak. | İki dakikada bir giden ara durum "Elli oyun oyna"ya sayılıyordu; sayılmaz. |
| TennisNerd: masa tenisinde 11-1'lik set, eksik set kaydı. | "Simit" ilkinde açılmıyor, ikincisinde açılıyordu; oyundaki kuralla aynı. |
| 8BallNerd: iki galibiyetin arasında canlı yenilgi. BlockNerd: bölümde ×5 kombo. | Seri bozuluyor, kombo sayılmıyordu; ikisi de oyundaki gibi. |
| NerdHouse `web/#skinler` ile açılınca. | Adres temizlenince apartman kodu boş öğeye kaydırıyordu (konsol hatası); öğe yoksa kaydırmaz. |
| Skinler: 320×480 ekran. | İki sütuna geçip yana taşıyordu; iki sütun yalnız yan tutulan telefonda. |
| Ana sayfadaki Skinler düğmesi telefonda. | Ekran okuyucuda adı yoktu, eklendi. |
| Oyundayken arkadaş daveti gelir ya da yarış başlar. | Eski düzenleyicinin stilleri silinirken davet kartı, yarış çubuğu, gezen Nerdy ve dar ekran kuralları da gitmişti; kart sayfanın altına düşüyor, arkadaş listesinde adlar kesiliyordu. Geri kondu. |
| Altı oyunda, skin seçmemiş ya da misafir oyuncunun profili. | Başta boş gri bir şerit duruyordu; gizli kapak artık yer tutmaz. |
| RunNerd profili. | Kullanıcı adı büyük harfe çevriliyordu; yazıldığı gibi görünür. |
| BlockNerd (eski, yayında da var): Sonsuz'da 20 çizgiyi geçmek. | Ödül gücü iki kez veriliyordu. Sunucu bir tane saydığı için fazladan güç harcanınca sonuç reddediliyor, puan sıralamaya girmiyordu. Ödülü yalnız `cizgiOdulu` verir. Düzeltmeden önce yarım kalmış oyun yine reddedilebilir. |

Düzeltilmedi: 8BallNerd geçmişinde rakibin adı maçın oynandığı dilde kalır. TennisNerd'de 20. vuruşu rakip yapsa da "20 vuruşluk ralli" sayılır.

## Yeni temaların yayın öncesi denetimi (31.12.2026)

Hatalar yeni tema kodundaydı, yayına çıkmadan bulundu. Dik tablet ve üst çubuk satırları eski BlockNerd'de de vardı. Denemeler oyunların `test/hiz-turu.mjs`'indedir.

| Hata ve tekrarlama | Düzeltme |
| --- | --- |
| FastNerd, BlockNerd, TennisNerd: seçilen temanın dosyası hiç gelmez. | Perde ya da maç sonsuza dek bekliyordu. En çok 8 saniye beklenir, açık tema kullanılır, günlük hak gitmez. |
| BlockNerd, TennisNerd: tema inerken başka sayfaya geçilir. | Geç gelen sayfa sahneyi, TennisNerd'de günlük hakkı da alıyordu. Bırakılan sayfa artık durur. |
| FastNerd, BlockNerd: çok tema gezilir. | Bellekten çıkan dünyanın örgüleri ekran kartında kalıyordu, siliniyor. |
| BlockNerd: 29 Ekim ve 23 Nisan, yatay iPad. | Bayrak ve tarih oyunda hiç görünmüyordu, puan kartının altına kondu. |
| BlockNerd: dik tablette bölüm sayfası. | Tahta görünmüyordu (768, 820 ve 1024 piksel), görünür. |
| BlockNerd: üç haneli yıldızla 412 pikselden dar telefon. | Ayar düğmesi ikinci satıra düşüyordu, tek satırda kalır. |
| TennisNerd: Güverte'de geminin köpük izi. | Negatif sayının kuvveti alınıyordu, bazı ekran kartlarında bozulabilirdi. Kendisiyle çarpılıyor. |

**Bilerek bırakıldı:** birkaç gölgelendiricide `smoothstep` sınırları büyükten küçüğe yazılı. Tanımı belirsiz sayılır, bu bilgisayarda doğru çizildi ve yayındaki eski kodda da var.

**Denenmedi:** gerçek telefon, Safari, Firefox.

## Uçtan uca test (31.12.2026, ortak sürüm 33)

`test/uctan.mjs` dokuz oyunu dört durumda baştan sona oynuyor: misafir, eski kayıtla gelen oyuncu, gerçek SQL'e bağlı üye, oyun ortasında ağ ve oturum kesintisi. "Kanıt" sütunu düzeltmeden önceki koddan (`cf8d6b6`) okundu. Orada 37 testin 18'i düştü; bunların bir kısmı testin kendi beklentisi ve bekleme süresiydi, aşağıdakiler gerçek hatalardı. Düzeltmeden sonra 37/37.

| Hata ve tekrarlama | Düzeltme öncesi kanıt | Düzeltme |
| --- | --- | --- |
| ChessNerd: puanlı oyunda oturum düşer, oyuncu yeniden giriş yapmak ister. | "Giriş yap" uyarısı çıkıyor, düğme "Oyun sürüyor" deyip pencereyi açmıyordu: oyuncu süreden kaybederdi. | Oyun girişe bağlıysa pencere açılır (`hesap-menu.js` `girisGerek`). Tahtanın yanında "Oturumun kapandı" ve "Giriş yap" düğmesi görünür. |
| RunNerd: koşu biter, oturum düşer ya da misafir sonuç ekranından giriş yapar. | Sonuç ekranı kayboluyor, kendiliğinden yeni koşu başlıyordu. | Sonuç ekranı kalır. Günün Koşusu'nda "Bir daha", yeni hesabın hakkına bakar. |
| FastNerd: sonuç ekranındaki "Giriş yap". | "Oyun sürüyor" deyip pencereyi açmıyordu. | Sonuç ekranı "oyun sürüyor" sayılmaz. İki oyunda da girişten sonra "Bir sonraki … sıralamaya girer" yazar. |
| FastNerd, FightNerd, RunNerd, TennisNerd: ağ yokken biten oyun, sonra yalnız ana sayfa açılır. | FightNerd ve TennisNerd'de sonuç 20 saniyede gitmedi. Bilet 24 saatte ölür, sonuç sıralamaya girmezdi. | Bekleyen sonuçları artık ortak giriş gönderir (`hesap-menu.js`), dokuz oyunda ve portalda. |
| FightNerd: kayıtlı koşu bırakılıp yenisine başlanır. | Birinci sayfada bırakılan koşu 0. sayfa yazıldı ve sunucuya gitmedi; bırakılan her koşu bir eksik sayfa yazıyordu. | Koşu kaldığı sayfayla yazılır. |
| TennisNerd: profilde, sunucudan gelen bilgisayar maçı. | "Rakip: Ada / Ralli Rana" (oyuncunun kendi adı da rakipti). | "Rakip: Ralli Rana". |
| 8BallNerd: eski sürümde bilgisayara karşı yarım kalmış maç. | "Yarım maça devam et" yoktu; kayıt bozuk sayılıp siliniyordu (`ad: null`). | Eski biçim tanınır. |
| CandyNerd, FightNerd, NoWorryNerd: eski rekorlarla sıralama sayfası. | "Bu tarayıcıda" kutusu "Burada henüz kayıtlı sonuç yok" diyordu. | Eski en iyi, geçmişte daha iyisi yoksa listenin başında durur (`siralama.js` `eski`). |
| RunNerd: Günün Koşusu sonucundaki sıra bağlantısı. | `#/siralama` açılıyor, serbest koşu listesi geliyordu. | Bağlantı modu taşır, sayfa o modla açılır. |
| FastNerd, RunNerd: ağ yokken biten koşu. | "Doğrulama bekliyor" yazıyordu; sonuç hiç gönderilmemişti. | "Henüz gönderilemedi, sırada bekliyor". |
| Sunucunun alıp reddettiği FightNerd sonucu. | Geçmişte kabul edilmiş gibi duruyordu. | "kabul edilmedi" (`test/sonuc.mjs`). |
| Aynı dosya iki ayrı `?v=` ile yükleniyordu. | 12 dosya: NoWorryNerd `oyunlar.js` ve 8BallNerd `dil.js` sayfada iki kopyaydı; profil ve yönetim paneli eski sürümü istiyordu. | `surum.sh` en büyük numaradan devam eder, profili ve yönetim panelini de günceller. `test/surum.mjs` denetler. |

ChessNerd sıralaması rating'i "1.662" diye yazıyordu; artık her yerdeki gibi "1662".

**Bilerek bırakıldı:** FastNerd ve RunNerd'ün eski rekorları çarpanlıdır, sıralama puanıyla karşılaştırılamaz; "Bu tarayıcıda" kutusuna konmaz. CandyNerd'de biletsiz (ağsız) geçilen bölüm sonrakilerin sunucuda reddine yol açar, bu `docs/plan.md`'deki kararın sonucudur.

**Denenmedi:** gerçek sunucu, gerçek telefon, Safari. BallNerd'in topu elle verilen fizikle, FightNerd'in koşusu birinci sayfada bitirildi. RunNerd'de Günün Koşusu sonucundaki bağlantı kodda düzeltildi; test o adresin günlük listeyi açtığını sınıyor, sonuç ekranından basılmasını değil.

## Portal ve ortak paket hata ve hız turu (30.12.2026, ortak sürüm 32)

"Kanıt" sütunu düzeltmeden önceki koddan (`e243ea4`) okundu. Her satırın testi `test/portal.mjs`'tedir: eski kodda 14 testin 13'ü düşüyor, yeni kodda hepsi geçiyor. İkisinde de geçen, sahte WordNerd sayfası testidir (koruma testi). Anlık hat sayfadaki sahte WebSocket ile denendi, canlıya gidilmedi.

### Hatalar

| Hata ve tekrarlama | Düzeltme öncesi kanıt | Düzeltme |
| --- | --- | --- |
| Arkadaş kaydında (`nerd-1`) tek bozuk satır. | `TypeError`; portalda Arkadaşlar ve Giriş düğmeleri, denenen beş oyunda (ChessNerd, CandyNerd, RunNerd, FightNerd, TennisNerd) arkadaş düğmesi hiç gelmiyordu. | `arkadas.js` `saglam`: bozuk satır atlanır, sağlam arkadaşlar kalır. |
| Bir pencerede adı fareyle seçerken düğmeyi pencerenin dışında bırak. | Pencere kapanıyordu; portalda da oyunların kendi pencerelerinde de. | `arkadas-ekran.js` `ekranKur`: basış içeride başladıysa dışına basılmış sayılmaz. Dışına basmak yine kapatır. |
| Arkadaş penceresinde klavyeyle gezerken bir arkadaş çevrimiçi olur ya da ayrılır. | Liste yeniden çizilince odak "Arkadaş ekle", "Bana bağlantı geldi" ve "Çevrimiçi görün" düğmelerinden sayfanın başına düşüyordu. Çağrı listesinde "Canlı masa tenisi"nden "Canlı tenis"e atlıyordu. | `ciz`: odak aynı düğmeye döner, çağrı düğmesi türüyle birlikte aranır. Düğme kalktıysa (iptal edilen bağlantı, silinen arkadaş) pencerenin içinde kalır. |
| Ağ değişir ya da bilgisayar uyur, bağlantı sessizce ölür. | Arka arkaya 13 nabız yanıtsız kaldı, yeni bağlantı hiç kurulmadı: arkadaşlar sayfa yenilenene kadar eski hâliyle duruyordu. | `hat.js`: son nabızdan beri hiçbir şey gelmediyse yenisi kurulur (en geç 50 saniyede). |
| Sunucu bir arkadaşın kanalına girişi reddeder. | 7 saniyede tek deneme; o arkadaş bağlantı kopana kadar çevrimdışı görünüyordu. | 4, 8, 16 … en çok 60 saniye arayla yeniden denenir. |
| İnternet kesilip geri gelir. | Yeni deneme için 9,5 saniye beklendi (sınır 30 saniye). | Ağ gelir gelmez bağlanır (0,4 saniye). |
| Portalda bir daireye in (`#wordnerd`), arkadaş penceresini aç, geri bas. | Arkadaki sayfa değişiyor, pencere üstünde açık kalıyordu. | `pencere.js`: geri tuşu sayfayı değiştirdiyse pencere kapanır. |
| Zili çal, 3 saniye sonra yeniden çal. | Yeni balon 4,2 saniye yerine 1,1 saniyede kapanıyordu. | `apartman.js` `zil`: ilk çalışın kapatma sayacı da durdurulur. |
| Asansöre art arda üç kez bas. | Masaüstünde 1, telefonda 2 kat iniyordu. | Kayma bitmeden gelen basış da sayılır: üç basış üç kat. |

**Denendi, hata çıkmadı:** depo kapalıyken açılış; bozuk ve olmayan adresler (`#%E0%A4%A`, `#yok`, `#/arkadas/kisa`); düğmelerin çakışması (320, 360, 390, 740, 1024, 1280, 1440 piksel; misafir, üye, yönetici); Esc ile kapanış ve odağın açan düğmeye dönüşü; hesap penceresinde geri tuşu; dosyadan açılış (on kat, ziller ve balon çalışıyor; Arkadaşlar ve Giriş düğmeleri gelmiyor, oyunlar sunucu istiyor). Mobil denetimin portaldaki 13 bulgusu yeniden ölçüldü, hiçbiri artık oluşmuyor (`docs/devir.md`).

**WordNerd köprüsü:** sahte sayfada misafir ve üye olarak denendi. Arkadaşlar ve NerdHouse düğmeleri geliyor, pencere açılıyor, dil değişince yazılar değişiyor. `hesap.js`, `hesap-ekran.js`, `hesap-ayar.js` ve `supabase.js` inmiyor. `hesap-menu.js` (5 KB) `arkadaslik.js` ile birlikte iniyor ama çalışmıyor.

### Hız

Başsız Chrome, 1280×800, 165 Hz ekran. Eski ve yeni kod aynı tarayıcıda dönüşümlü açıldı (eski, yeni, yeni, eski); bilgisayarda başka işler de vardı, bu yüzden aralık verildi. "Kare başına iş" ana iş parçacığının bir kareye harcadığı süredir.

| Ölçüm | Önce | Sonra |
| --- | ---: | ---: |
| Portalın açılışında yerel istek / KB (misafir ve üye) | 54 / 921 | 51 / 830 |
| Portalın üstü, boşta: kare başına iş (ms) | 9,2–14,4 | 5,0–7,2 |
| Aynı yerde saniyedeki kare | 62–95 | 107–150 |
| Aynı yerde kare aralığı, en kötü %1 (ms) | 18–103 | 15–20 |
| Portal, 6. kat: kare başına iş (ms) | 11,0–16,0 | 10,3–13,6 |
| ChessNerd ana sayfası, boşta: kare başına iş (ms) | 5,3–5,6 | 3,4–3,9 |
| CandyNerd ana sayfası, boşta: kare başına iş (ms) | 4,3–5,9 | 3,1 |

- **Yönetim paneli** (95 KB, 3 dosya) herkese iniyordu. Artık yalnız yöneticide iner (`web/assets/js/arkadas.js` `panelBak`).
- **Görünmeyen süsler** oynamaya devam ediyordu: sokak çizimi, bütün katların düğme ve çerçeveleri, ekranın 80 piksel altındaki ilk oda. Artık ekrana girince başlar.
- **Oyna düğmesinin parıltısı** `left` ile kaydığı için her karede yerleşim hesaplatıyordu; `translate` ile aynı yolu gider. Yedi ayrı anda ekran görüntüsü eskisiyle piksel piksel aynı.
- **Maskot** (`ortak/js/nerdy.js`, dokuz oyun ve WordNerd): bilgisayarda ekran kaç Hz ise o kadar çiziliyordu. Artık duran Nerdy saniyede 30, hareket eden ya da imleci izleyen 60–80 kare. Telefonda değişiklik yok (15 ve 30).

**Kalan:** portalda kalan yük çizimlerin içindeki CSS animasyonlarıdır (çatı tabelasındaki maskotta 62, ilk odada 34). SVG'nin içi ekran kartına verilemediği için her karede yeniden çizilir; azaltmak süsleri azaltmak demektir, dokunulmadı. Gerçek telefon, Safari ve gerçek sunucuda kopma denenmedi. Android'in geri tuşu taklit edilemedi, tarayıcının geri düğmesi denendi.

## TennisNerd hata ve hız turu (29.12.2026, sürüm 22)

"Kanıt" sütunu, `oyunlar/tennisnerd/test/hiz-turu.mjs` aynı testlerle `TENNISNERD_ONCE=0c5cc83` (düzeltmeden önceki kod) üzerinde koşunca çıkan sonuçtur. Servis sırası `test/motor.mjs`'te denenir. Düzeltmeden sonra hepsi geçiyor.

### Hatalar

| Hata ve tekrarlama | Düzeltme öncesi kanıt | Düzeltme |
| --- | --- | --- |
| Maç sayısını al, sonuç kartı çıkmadan çık ya da sayfayı yenile. | Tur yıldızı 1 yerine 0. Kupada tur atlanmıyor (`D.kupa.tur` 1 yerine 0), aynı maç yeniden oynanıyordu. | `akis.js` `isle`: karne, yıldız, ödül ve kupa maç biter bitmez bir kez yazılır; kart yalnız gösterir (`sayfa-mac.js` `turIsle`, `kupaIsle`). |
| Günün antrenmanını ya da bir antrenmanı bitir, kart çıkmadan çık. | Puan 21 yerine 0; günlük hak yine de gidiyordu. | `dril.js`: puan antrenman biter bitmez yazılır. |
| Günlük hak bitince `#/gun/oyna`, ya da olmayan `#/antrenman/yok` adresini aç. | Sayfa açılıyor ama menü gizli kalıyordu. | Adres doğru sayfaya yönlendirilir. |
| Bozuk adres (`#/tur/%`). | `URIError`, boş sayfa. | `uygulama.js`: çözülemeyen parça olduğu gibi alınır. |
| Biten kupadan geri tuşuyla çık. | Üç kez geri basınca hâlâ `#/kupa`. | Yönlendirmeler geçmişe yeni adım eklemez (`location.replace`). |
| Sayı biter bitmez molayı aç. | Tekrar, mola penceresinin altında başlıyordu. | Tekrar mola kapanınca başlar. |
| Canlı maçta ralli sürerken biri sayfayı yeniler. | 30 saniye sonra bir ekran "servis", öteki "ralli, bekliyor": maç kilitleniyordu. Kuran yenilese de katılan yenilese de. | `motor.js`: karşının sonucu 5 saniyede gelmezse sayı kimseye yazılmadan yeniden oynanır. Geç gelen sonuç alınmaz, kuranın skoru esastır. |
| Biten canlı maçın sayfasını yenile. | Karne ikinci kez artıyordu: `[1,1,1]` yerine `[2,2,2]`. | `sayfa-canli.js`: maç sayıldığı kayıtta durur (`sayildi`). |
| Uzun biçimde (tenis) 4-4'ten eşitlik oyunu oyna. | Sonraki sette servise, eşitlik oyununa başlayan kişi yeniden başlıyordu. | `kural.js`: eşitlik oyunu da oyun sayılır, sıra öteki oyuncuya geçer. |
| Bozuk kayıt: `kupa: 7`, tablosu yarım kupa, bilinmeyen spor. | Kupa, Tur, ana sayfa ve canlı maç sayfaları açılmıyordu (`TypeError`). | `kayit.js` `duzelt`: bilinmeyen spor ve biçim ilk hâline döner, tablosu eksik kupa silinir. Sağlam kupa aynen kalır. |
| Aynı cihazda iki kişilik maç, tenis. | Servisi kameraya yakın köşede karşılayan oyuncu 16:9 ekranda da görünmüyordu (ekran yarısının 1,09 katında). 4:3 ekranda ve tablette iki oyuncu da dışarıdaydı. | `sahne.js` `oyunKam`: görüş açısı ekran oranına göre iki oyuncuyu alacak kadar açılır. 16:9'da tenis 39 dereceden 45'e çıktı; masa tenisi 16:9'da aynı. |
| 320 ve 360 piksel, Türkçe: alt menü. | "Antrenman" yazısı kutusundan taşıyordu. | `menu.css`: 400 piksele kadar sekme yazısı kadar yer alır. |

### Hız

Başsız Chrome, masaüstü 960×600 ve telefon taklidi 390×760, dış bağlantılar kesik. Önce `0c5cc83`, sonra sürüm 22; `TENNISNERD_OLC=1`, art arda. Yavaş ağ: 150 ms gecikme, 6,4 Mbit/sn, önbellek kapalı, üçer kez.

| Ölçüm | Önce | Sonra |
| --- | ---: | ---: |
| Kort değişimi, ilk kare dahil, 28 kort: ilk tur / sonraki turlar (ms) | 233 / 152–154 | 113 / 34–36 |
| Yavaş ağda açılış, perde kalkana kadar (ms) | 3704–3761 | 2739–2801 |
| Açılış: istek / KiB | 61 / 1288 | 61 / 1293 |
| İlk çizim, masaüstü / telefon (ms) | 104 / 103 | 92 / 96 |
| Kare, masaüstü tenis: ortalama / en kötü %1 (ms) | 2,26 / 4,25 | 2,49 / 4,74 |
| Kare, masaüstü masa tenisi (ms) | 2,13 / 4,41 | 2,19 / 4,66 |
| Kare, telefon tenis (ms) | 2,66 / 5,80 | 1,98 / 4,16 |
| Kare, telefon masa tenisi (ms) | 2,73 / 7,27 | 1,89 / 4,57 |
| 12.000 kare sonunda bellek, masaüstü / telefon (MiB) | 10,0 → 10,7 / 9,8 → 10,6 | 10,2 → 10,8 / 10,0 → 10,7 |

Düzeltilen iki pahalı şey:

- **Kort değişimi.** Eski kortun malzemeleri yenisi çizilmeden atılınca ortak gölgelendiriciler de siliniyor, her geçişte baştan derleniyordu (sürenin üçte ikisi). Artık eski kort ve oyuncular ilk çizimden sonra atılır, malzemeler bırakılır (`sahne.js` `atik`, `kurucu.js` `at`). 84 geçişte geometri 79, doku 17, program 43'te sabit.
- **Açılış zinciri.** 3D dosyaları birbirini bekleyerek iniyordu. `index.html` hepsini baştan ister (`modulepreload`).

Kare süresi, ilk çizim ve bellekte anlamlı fark yok: aynı eski kod başka saatte 1,4–1,6 ms verdi, fark makinenin yüküdür. İki kişilik maçta çizim çağrısı arttı (telefonda teniste 14 kortun ortalaması 89 → 134), çünkü oyuncular artık ekranda; tek kişilikte aynı (132–138).

**Kalan:** Klasik Koyu kortunda karede 1,5 milyon üçgen çiziliyor, %97'si 1.119 seyirci. Kameranın görmediklerini atmak yalnız %20–55 kazandırır, sadeleştirmek görünüşü değiştirir. Dokunulmadı; gerçek telefonda takılma görülürse ilk bakılacak yer burası.

### Denenenler

- `test/tur-tarayici.js`: iki sporda dört biçim, üç turluk kupa ve iki sporda dört antrenman sonuna kadar; on sayfada dil ve tema değişimi; altı bozuk kayıt × beş sayfa. Maçta menü gizli, molada da dil ve tema yok; süren maç bunlarla bozulamıyor.
- Gerçek hızda dokunma ve fareyle 75'er saniye oyun, tekrarlar; maçta ekran döndürme, sekmeyi arkaya alma (mola açılıyor, motor duruyor), ağ kesilmesi.
- Eski telefon bulguları 56–63 (`docs/devir.md`) beş ekran boyunda iki dilde yeniden ölçüldü. 62 sürüyordu, düzeltildi. 60'ın telefon kısmı "Telefonu yan çevir" ekranıyla çözülmüştü, tablette sürüyordu. Ötekiler önceden düzelmiş.
- Denenmeyen: gerçek telefon ve tablet, Safari, oyun kolu, gerçek sunucuda canlı maç, gerçek GPU'da kare süresi.

## TennisNerd modları ve ikinci SQL uygulaması (29.12.2026)

İzin testi iki bilgisayar modunu beklemiyordu. Artık dört modun ve test kaydının adlarını da denetliyor. SQL betiklerini iki kez uygulayan test, aynı oyunun kayıtlarını yalnız oyun adına göre sıraladığı için değişmeyen veriyi farklı görebiliyordu. Karşılaştırma artık oyun ve mod adına göre sıralanıyor.

## Huni sayacında eşzamanlı sekmeler (29.12.2026)

İki sekme aynı gün kaydını yazmadan önce okuyabiliyordu. Okuma ve yazma artık destekleyen tarayıcılarda oyun başına tek Web Locks kilidi altında. Bozuk dizi kaydı da düzeltilir. Kontrol için `node --test test/huni.mjs test/huni-tarayici.mjs`.

## CandyNerd Telaş eksik hamle testi (29.12.2026)

Rastgele bir tahtada altıncı hamle çıkarılınca test ret bekledi, sonuç onaylandı. İlk tohum kaydedilmedi. Tek hamle silmek her tahtada geçersiz dizi veya farklı puan garantisi vermez. Ret örneği artık 42 tohumuyla iki düzende de çalışıyor. Diğer Telaş senaryoları rastgele biletle sürüyor.

## Tekrar süresinin aşılması (29.12.2026)

Taşınmış düzende 7. BlockNerd oyunu toplu koşuda reddedildi, tek başına aynı test geçti. Bu koşudaki ret nedeni kesinleşmedi. Kodda dört motorun süre dolduğunda da geçersiz kayıtta da boş sonuç döndüğü görüldü. `hn-dogrula` artık süre dolduğunda boş sonucu kesinleştirmiyor. `guvenlik.mjs` saati ileri alarak dört motor için de 503 döndüğünü ve yazma çağrısı yapılmadığını denetliyor.

## BlockNerd tekrar testinin yeniden üretimi (29.12.2026)

Bekçi çıktısında 20 bitmiş oyun testi başarısızdı. Tek başına yeniden çalıştırıldığında geçti. Önceki oyunların tohumları ve hata ayrıntısı kayıtta yoktu, kesin neden bilinmiyor. Artık iki şemada aynı 20 bitmiş oyun ve üç değiştirilmiş kayıt deneniyor. Bekleme durumuna geçilemezse test oyun numarasını, tohumu ve SQL yanıtını bildiriyor.

## SQL tekrar kontrolü ve sayaçlar (29.12.2026)

Taşınmış düzende test yardımcısı ikinci turu tamamen atlıyordu. Artık dosyaların tamamını çalıştırıyor. Taşıma öncesi dosyalar taşınmış tabloları yeniden kurmuyor. Ortak sayacın ayrı sayım ve ekleme adımlarını HouseNerd çağrılarında aynı işlem ve hesap için sıraya aldık. PGlite tek bağlantılı olduğundan gerçek kilit bekleme süresi ölçülmedi.

## Sıralama SQL testi gece yarısından hemen sonra düşüyordu (29.12.2026)

- **Hata** — `node kontrol.mjs` 00:04'te "okuma RPC'leri" testinde `['ayse','Ali']` / beklenen `['ayse','veli']` ile düştü: test `veli`'nin sonucunu "dün 23:59:59"a taşıyor; İstanbul saatiyle 00:00–00:05 arasında bu, `Ali`'nin 300 sn önceki sonucundan sonradır ve eşitlikte sıra döner. Oyunda hata değil. Dönem denetiminden sonra eski zaman geri konuyor.

## CandyNerd SQL testi arada düşüyordu (28.12.2026)

- **Hata** — `node kontrol.mjs` bir kez "bölüm 11 bu tohumda geçilemedi" ile düştü: tohum sunucudan rastgele gelir, testteki bot zor tohumda 250 denemede geçemeyebiliyor. Oyunda hata değil. Deneme sayısı 3000'e çıkarıldı, beklenen sonuçlar aynı.

## FastNerd hata ve hız turu (28.12.2026, sürüm 20)

Chrome'da masaüstü (1280×720) ve telefon taklidiyle (390×760, dokunmatik; ölçümlerde 4× yavaş işlemci) denendi; ekran kartı RTX 5060, gerçek telefon değil. Dış bağlantılar kesildi. Beş sürüş biçimi, 14 dünya, garaj, görevli sayfalar, 55 km'lik uzun sürüş, dört kalite ayarı.

### Hatalar

1. **Hata:** sürüşün ortasında geri tuşuna basınca ya da menüden çıkınca sürüş hiç olmamış sayılıyordu: para, rekor, görevler, dünya yıldızı kayda geçmiyordu.
   **Kanıt:** 1.068 m ve 41 paralık sürüşten çıkınca `localStorage['fastnerd-1']` = `{}`.
   **Düzeltme:** `sayfa-oyun.js`: hesap `isle()` işlevine ayrıldı; sonuç ekranı da yarıda bırakma (`yarida()`) da oradan geçiyor.
2. **Hata:** sayfa yenilenince ya da kapanınca aynı kayıp; Günün Yolu'nda hak gidiyor, metre 0 kalıyordu.
   **Kanıt:** `gun: {n: 1, p: 0, m: 0}`, para 0, oyun 0.
   **Düzeltme:** `kayit.js` `kapanis` kümesi. Dinleyici `kayitKur`'dan önce bağlanır: ortak paket bekleyen kaydı `pagehide`'da yazdığı için sonradan bağlanan dinleyicinin kaydı yazılmıyordu.
3. **Hata:** Mola → Ayarlar → Dil, sürüşü baştan kuruyordu.
   **Kanıt:** 441 m'deki sürüş dil değişince 23 m'den yeniden başladı.
   **Düzeltme:** `uygulama.js`: sürüş sürerken ayarlarda dil satırı yok.
4. **Hata:** moladan sonraki "Hazır ol" sayımında (ve bilet beklenirken) pencere odağı gidince sürüş kendiliğinden başlıyordu.
   **Kanıt:** `blur` sonrası `hal` = `sur`.
   **Düzeltme:** sayımda da mola verilir; sürüş arka planda başlarsa hemen durur.
5. **Hata:** "Devam et" teklifi sekme arkadayken süresi dolup kendiliğinden "Bitir" oluyordu.
   **Kanıt:** 6,5 saniye gizli sekmeden sonra `hal` = `sonuc`.
   **Düzeltme:** gizliyken sayaç durur, dönünce 5,2 saniye baştan başlar.
6. **Hata:** ilk 8 saniyede moladan "Sürüşü bitir" demek "Günaydın" (kaza yaptın) çıkartmasını veriyordu (`cikartma.js`).

Test: `oyunlar/fastnerd/test/hiz-turu.mjs` (6 test; `FASTNERD_ONCE=d7e8658` ile eski dosyalarda 6'sı da kalıyor).

### Hız

En pahalı iş yeni dünyanın yol ve zemin resimlerini tek karede çizmekti (Dünya Turu'nda her kapıdan önce takılma). Artık sıradaki dünya 700 yol birimi kala her karede bir adım kurulur (`yuzey.js` `yuzeyAdim`, `dunyalar.js` `DunyaKur.adim`, `sahne.js` `hazirla`). 14 dünyanın resimleri eskisiyle piksel piksel aynı.

| Beş dünya geçişinin her birinde en yavaş kare (`gl.finish` dahil) | Önce | Sonra |
|---|---|---|
| Masaüstü | 52–161 ms | 8–19 ms |
| Telefon taklidi, 4× yavaş | 261–523 ms | 46–114 ms |

Başka darboğaz çıkmadı, değiştirilmedi:

- Açılış: 63 istek, açılmış hâliyle yaklaşık 870 KB (telefon 59 istek, 794 KB); ana sayfa masaüstünde 2,2, telefonda 1,0 saniyede hazır (ilk açılış gölgelendiricileri de derliyor; yerel sunucu, ağ gecikmesi yok).
- Kare işi (beş biçim): masaüstü ortalama 0,3–0,5 ms, en kötü %1 en çok 1,3 ms; telefon taklidi (yavaşlatmasız) 0,7–0,9 ms; 4× yavaşta 14 dünyada ortalama 2,3–4,5 ms. Kare aralığı 6,9 ms (144 Hz ekran).
- Bellek: 14 dünya ve 55 km sonunda JS yığını 2,7 → 5,5 MB ve orada kalıyor; doku 18–23, tampon yaklaşık 900'de duruyor (her örgü bir kez kuruluyor). 15 garaj-sürüş turunda DOM büyümedi.

### Ayrıca denenip sorun çıkmayanlar

- Bozuk kayıt (yarım JSON, `null`, dizi, olmayan araba/dünya/görev, `null` alanlar): hepsinde oyun açıldı, sürüş bitti.
- Sürüş sırasında ekran döndürme (760×390, 390×760, 320×568): taşma ve ekran dışı düğme yok.
- Ağ kesikken sürüş bitiyor; ilk kez açılan sayfa "Sayfa açılamadı" ve Yenile düğmesi gösteriyor.
- 11 adreste taşma, eksik resim/simge, adsız düğme yok.
- Denenmeyen: gerçek telefon, gerçek üyeyle sıralama, arkadaş yarışından yarıda çıkma, tarayıcının geri-ileri önbelleğinden dönüş.

## FastNerd tekrarında trafik ve dünya sırası (28.12.2026)

Rastgele karşılaştırıcıyla `sort` kullanımı tarayıcı ve Edge'in tohumu farklı sayıda ilerletmesine yol açabilirdi. Trafik şeritleri ve Dünya Turu'nun devamı artık Fisher–Yates ile karıştırılıyor. Yerel Chrome'dan gönderilen sürüşler Node'daki Edge motorunda aynı puan ve metreyi verdi.

## FastNerd tekrarında tarayıcıya göre değişen hesap (28.12.2026)

**Hata:** `motor.js` hız ve zorluk için `Math.exp`, mıknatıs yolu için `Math.sin/cos` kullanıyordu. Bunların son basamağı tarayıcıdan tarayıcıya ayrılabilir; fark uzun sürüşte büyüyüp dürüst bir kaydın reddine yol açabilir (RunNerd'deki sorunun aynısı). **Düzeltme:** dört işlemli `us` ve `sinus`; `supabase/test/calistir.mjs` motorda bu çağrıların kalmadığını denetler. Firefox ve Safari'de elle denenmedi.

## NoWorryNerd oyun modülleri eski sürümle yükleniyordu (27.12.2026)

**Hata:** `sayfa-oyun.js` oyunları `./oyun/<id>.js?v=12` ile yüklüyordu, sürüm 13 olduğu halde. Satırda `ortak/` yolu da geçtiği için `test/surum.sh` bütün satırı atlıyordu; oyun dosyasını değiştirmek önbellekteki eskisini yenilemezdi. **Düzeltme:** betik bu yolu ayrıca günceller.

## ChessNerd maç geçmişi

- Defterim’in oyun listesi 200 kayıtla sınırlıydı. Profildeki eski oyun özeti ayrı bir kaynaktan geldiği için o satırlardan analiz açılamıyordu. Tamamlanan maçlar şimdi ortak arşivde duruyor ve analiz, çalışma listesinden çıkan oyunu arşivden açıyor.
- Ortak arşiv eklendiğinde ChessNerd ana sayfası hesap kodunu açılışta indirmeye başladı. Rakip seçici oyun başlatma modülünü yalnızca oyuncu başlat düğmesine bastığında veya seçili rakibe çift tıkladığında yüklüyor. Tam taramanın misafir açılışı testi geçti.

## BlockNerd tekrar doğrulaması

- Ek şansın temizleyeceği kareler rastgele bir sıralama karşılaştırıcısıyla seçiliyordu. Karşılaştırma çağrı sırası tarayıcı motoruna göre değişebildiği için aynı tohumla aynı kareler garanti edilemiyordu. `motor.js` sabit sırayla örnek alıyor. Çizgi ödülü de oyun tohumunu kullanıyor. PGlite ve Chrome denemeleri güçleri ve yeniden oynatmayı kapsıyor.

## Ortak profil

- RunNerd'de profil düğmesi ana içerikten gelen işaretçi kısıtlamasını devralıyordu. Telefon dokunuşu testi düğmenin merkezine erişemedi. Ortak profil işaretçi etkileşimini açıyor ve RunNerd'de sabit üst menü için sıralamayla aynı boşluğu kullanıyor. Hesap testi profilin stili ve yerel bölüm hazırken düğmeyi gerçek dokunuşla deniyor.

## Hesapta ilerleme

- A hesabındaki kayıt okunurken B hesabına girildiğinde A'nın gecikmiş 401 yanıtı B'yi de çıkarıyordu. `test/bulut.mjs` içindeki geciken 401 denemesinde beklenen `veli` yerine `undefined` geldi. `hesap.js` RPC reddinde yalnız isteği yapan oturumu kapatıyor. Profil yanıtı da yalnız hâlâ aynı kullanıcı açıksa işleniyor.
- CandyNerd ve NoWorryNerd'de silme sonrası `pagehide` eski kaydı geri yazabiliyordu. Silme zamanlayıcıyı -1 yapıyor, kapanıştaki koşul bunu bekleyen yazma sayıyordu. Ortak `bulut.js` silinen kaydı tekrar yazmıyor. Üye sıfırlaması ve eski misafir kaydı Chrome'da sınanıyor.
- Tam taramanın tekrarlarında TennisNerd masaüstünde başlatma düğmesi 8 saniyede bulunamadı. İki Three.js oyununu başa alınca bu kez FightNerd ve TennisNerd'de Chrome yanıtı zaman aşımına uğradı. `kontrol.mjs` bu oyunları BallNerd ve BlockNerd'den sonra, birbirleriyle çakışmadan tarıyor. Sayfa, WebGL ve süre denetimleri aynı.

## Giriş ekranı

- Yeni düğme eklendiğinde ChessNerd'in sekiz sayfası 390 piksel telefonda 393 piksele taşıyordu. BlockNerd'de 768, FightNerd'de 862 pikselde hesap düğmesi ekran dışında kalıyordu. Ortak CSS dar menülerde marka ve gezinme alanını küçültüyor. `test/hesap-ekran.mjs` düğmeyi 320, 768, 862 ve 1440 pikselde de denetliyor.
- İlk sürüm 360 pikselden kısa görünür alanda formun tamamını kaydırıyordu. Düğmeler klavyenin altında kalabiliyordu. Kısa görünümde işlemler yan yana duruyor ve yalnızca alanlar kayıyor. Test hata iletisi varken de düğmelerin ekranda kaldığını ölçüyor.
- Çoklu sekme testinde arka plandaki portalın giriş düğmesi ve NoWorryNerd'in yarım formu 10 saniyede güncellenmedi. Aynı iki test tek başına geçti. Menü ve oturum artık sekme yeniden görünür olduğunda da depoyu kontrol ediyor. Testler kullanıcının döndüğü sekmeyi öne alıyor.
- Eşzamanlı taramada TennisNerd ve BallNerd'in klasik desen kontrolleri farklı turlarda dosya yanıtını kaçırdı. `kontrol.mjs` temayı değiştirmeden önce CSS isteğinin tamamlanmasını bekliyor ve başarılı ağ yanıtını yine zorunlu tutuyor. Hesap testlerinin iki Chrome süreci sırayla çalışıyor.

## FightNerd ve TennisNerd

- **Hata** — Three.js CDN'i erişilemediğinde FightNerd sahnesi ve TennisNerd kortu yüklenemiyordu.
- **Kanıt** — Kısıtlı bağlantıda jsDelivr isteği bağlantı hatasıyla durdu. İki oyunun import haritaları, çizim modülünü ve FightNerd'in efekt eklentilerini bu adresten istiyordu.
- **Düzeltme** — Aynı Three.js 0.180.0 sürümünün kullanılan modülleri ve MIT lisansı `oyunlar/ortak/js/vendor/three/` altına eklendi. Oyun ve yerel deneme sayfaları bu dosyalara bağlandı. Three.js için dışarıdan yüklenen modül sayısı sıfıra indi.

## ChessNerd tahtaları

- **Hata:** WordNerd'de renk körü modu açıkken ChessNerd `data-renkkoru` niteliğini koyuyordu ama hiçbir stil bunu okumuyordu; tahta aynı görünüyordu. **Kanıt:** değişiklikten önce `renkkoru` sözcüğü CSS dosyalarında hiç geçmiyordu. **Düzeltme:** `chessnerd.css` içinde renk körü işaretleri, `uygulama.js` içinde ayar anahtarı.
- **Hata:** Ayarlarda başka bir tahta seçiliyken "Temaya uygun" örneği de o tahtanın renklerini gösteriyordu. **Kanıt:** telefon görüntüsünde neon seçiliyken örnek neon renklerindeydi. **Düzeltme:** `uygulama.js`, örnek temanın renklerini `data-theme` ile alır.

## ChessNerd analiz tahtası (27.12.2026)

- **Paylaşım ve PGN.** Önceki sayfada yan dal seçilmişken bağlantı ana yolun sonunu açıyordu. `agacPgn` yalnız ana yolun hamlelerini yazıyor, `pgnOku` sayısal işaretleri atlıyordu. Artık bağlantı seçili konumu ve yönü, PGN ise iç içe dalları, yorumları ve altı hamle işaretini taşır. `test/analiz.mjs` ve `test/analiz-tarayici.js` içinde 1. e4 e5 (1... c5!?) örneğiyle doğrulanır.
- **İnceleme.** Canlı arama, incelemenin en iyi hamlesini içeren `ev` alanını yalnız puanla değiştiriyordu. İnceleme sırasında oyun açmak da eski işçilerin yeni ağaca rapor yazmasına yol açabiliyordu. Canlı puan, önizleme, kullanıcı notu ve inceleme ayrı tutuluyor. Ağaç değiştiğinde eski inceleme iptal ediliyor. Sayfa kapanınca canlı arama, grafik, içe aktarma ve inceleme işçileri sonlandırılıyor.

- **Tehditte pat.** `7k/5Q2/6K1/8/8/8/8/8 w - - 0 1` konumunda beyaz oynayabilir, fakat pas varsayımında siyahın hamlesi yoktur. Boş motor yanıtı ekranda sürekli hesaplanıyor görünüyordu. Bu durumda tehdit satırı artık rakibin hamlesinin olmadığını bildirir. Chrome testinde ok çizilmediği de doğrulanır.

### Aynı 20 konumda önce ve sonra

ChessNerd klasöründe `node test/analiz-olc.js`. Başlangıç kodu `4ded08c`, son sürüm 19. Chrome'da her FEN ayrı analiz sayfası olarak açılır. Konumlar `assets/js/unlu.js` içindeki 0, 1 ve 3 numaralı oyunların belirtilen yarım hamlesinden sonra oluşur. İki turdaki 20 FEN birebir eşleşti. Her konumda kendi motorumuz, yeni işçi, üç yol (en çok yasal hamle sayısı) ve 4000 ms bütçe kullanıldı. Süre sayfanın işçiye istek göndermesinden son yanıta kadar geçer. İlk yanıt ilk ara değerlendirmedir. Derinlik tamamlanan son arama derinliğidir.

| Oyun | Yarım hamle | Derinlik önce | Sonra | Süre önce (ms) | Sonra (ms) | İlk yanıt önce (ms) | Sonra (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Opera | 0 | 14 | 14 | 2529 | 2543 | 122 | 57 |
| Opera | 3 | 13 | 13 | 2483 | 2366 | 144 | 34 |
| Opera | 6 | 12 | 13 | 4022 | 3923 | 107 | 34 |
| Opera | 10 | 13 | 13 | 3325 | 3157 | 137 | 39 |
| Opera | 13 | 13 | 13 | 3303 | 3157 | 129 | 34 |
| Opera | 18 | 13 | 14 | 2226 | 2829 | 135 | 29 |
| Opera | 23 | 15 | 15 | 2720 | 2485 | 127 | 33 |
| Opera | 28 | 17 | 17 | 2808 | 2621 | 136 | 26 |
| Ölümsüz | 4 | 13 | 13 | 3220 | 3128 | 129 | 36 |
| Ölümsüz | 9 | 13 | 13 | 2982 | 2918 | 134 | 33 |
| Ölümsüz | 14 | 12 | 12 | 3126 | 2926 | 116 | 43 |
| Ölümsüz | 19 | 14 | 14 | 4025 | 4017 | 130 | 29 |
| Ölümsüz | 24 | 14 | 14 | 3050 | 3109 | 144 | 40 |
| Ölümsüz | 31 | 12 | 13 | 4019 | 3787 | 162 | 40 |
| Yüzyılın oyunu | 7 | 13 | 13 | 4027 | 4027 | 136 | 41 |
| Yüzyılın oyunu | 22 | 15 | 15 | 2873 | 2677 | 121 | 31 |
| Yüzyılın oyunu | 35 | 15 | 15 | 2475 | 2446 | 103 | 24 |
| Yüzyılın oyunu | 46 | 15 | 15 | 2639 | 2468 | 150 | 27 |
| Yüzyılın oyunu | 57 | 18 | 18 | 2520 | 2390 | 128 | 15 |
| Yüzyılın oyunu | 64 | 13 | 14 | 2252 | 2874 | 172 | 29 |
| **Ortalama** | | **13,85** | **14,05** | **3031,2** | **2992,4** | **133,1** | **33,7** |

İşçi ilk ara sonucu artık derinlik 3'te gönderiyor. Önceden en az 6 gerekiyordu ve zaman eşiği vardı. Böylece ilk öneri daha erken ve daha sığ geliyor. Arama algoritması aynı kaldı. Bütçenin sonuna yakın yeni derinliğe başlanmadığından süreler değişiyor. Tek turdaki küçük derinlik ve toplam süre farkı motorun güçlendiğini göstermez.

## ChessNerd oyun incelemesi (27.12.2026)

- **Hata:** 1440 px civarında (kaydırma çubuklu masaüstü) ChessNerd üst çubuğunun ayar ve dil düğmeleri ekrandan taşıyor, yatay kaydırma çıkıyordu. Ana sayfa ve analiz de aynıydı.
- **Kanıt:** `test/inceleme-tarayici.js` 1440 px: `scrollWidth` 1449, `clientWidth` 1425.
- **Düzeltme:** `assets/css/chessnerd.css`, 1300–1520 px arasında menü simgeleri gizli. Test 1300, 1440, 1520 ve 1600 px genişlikleri de deniyor.

## ChessNerd hata ve hız turu (27.12.2026, sürüm 22)

Testler: `oyunlar/chessnerd` içinde `node --test test/tur-tarayici.js` (7 senaryo). Aynı dosya düzeltmeden önceki kodda (7ef67df) 7/7 kaldı, şimdi 7/7 geçiyor.

### Hatalar

- **Hata:** Bir taş sürüklenirken ikinci parmak tahtaya değerse (kendi başka taşına), ilk taş parmağın kaldığı yerde havada asılı kalıyor, hamle oynanmıyordu. **Kanıt:** `.tas.elde` sayısı 1, hamle listesi boş. **Düzeltme:** `tahta.js`, taş tutulurken başka işaretçinin basışı yok sayılır.
- **Hata:** Terfi penceresi açıkken süre biterse ya da hamle geri alınırsa pencere eski konumun üstünde açık kalıyordu. **Kanıt:** oyun `sure` ile bittikten sonra `.terfi` sayısı 1. **Düzeltme:** `tahta.js` konum değişince, `ekran.js` hamle izni kalkınca pencereyi kapatır.
- **Hata:** Saatli oyunda (Nerdy'ye karşı, aynı ekranda) sayfayı yenilemek, sırası gelenin harcadığı süreyi geri veriyordu. **Kanıt:** yenilemeden önce 0:56, sonra 1:00. **Düzeltme:** `ekran.js` kapanışta ve sekme arkaya giderken işleyen süreyi kayda yazar. Kayıt katmanının kapanış yazması önce çalıştığı için kanca `kayit.js` içinde ondan önce kaydedilir (`kapanista`). Günün bulmacasının süresi de aynı yolla korunur.
- **Hata:** Günün bulmacasında iki yanlıştan sonra sayfadan çıkıp girmek (ya da yenilemek) üç canı geri veriyor, paylaşılan sonuç hatasız görünüyordu. **Kanıt:** giden can 2 → 0. **Düzeltme:** `sayfa-bulmaca.js` bulmacayı baştan oynatır ama yanlışları ve ipucunu saklar.
- **Hata:** Fırtına sonucu penceresi çarpıyla kapatılınca sayfada "Bir daha" kalmıyordu; aynı sekmeye tıklamak da yeniden başlatmıyordu. **Kanıt:** kapatınca `#main` içinde hiç düğme yok. **Düzeltme:** aynı düğmeler panelde de durur. Süre, rakip hamlesi beklenirken biterse tahta yeniden açılmaz (`cozucu.js`).
- **Hata:** Canlı oyunda ağ değişince ya da bağlantı sessizce ölünce soket "açık" sanılıyor, hamleler boşa gidiyor, yeniden bağlanılmıyordu. **Kanıt:** sahte sokette `offline` + `online` sonrası tek soket, durum hâlâ "açık". **Düzeltme:** `canli.js` kalp atışının yanıtını bekler (15 sn), `online` olayında hemen, sekme öne gelince 4 sn içinde yanıt yoksa yeniden bağlanır.
- **Test yarışı (uygulama hatası değil):** `test/inceleme-tarayici.js` Defterim senaryosu 7ef67df'de de kalıyordu: incelemenin sonunda planlanan kayıt, testin elle yaptığı `localStorage` düzenlemesinin üstüne kapanışta yazıyordu. Test düzenlemeden önce 400 ms bekliyor; denetimleri aynı.

### Hız

`node test/tur-olc.js`. Telefon ekranı (390×844), CPU 4 kat yavaş, başsız Chrome, yazılım çizimi, yılbaşı süsü açık. Gerçek telefon değil; sayılar yalnız önce/sonra karşılaştırması içindir.

| Ölçüm | Önce | Sonra |
| --- | ---: | ---: |
| Defterim açılışı, 200 kayıt (ms, ortanca / 5) | 2164 | 753 |
| Ana sayfaya dönüş, 200 kayıt (ms) | 417 | 273 |
| Sürüklerken ortalama kare (ms) | 19,2 | 10,2 |
| Sürüklerken en kötü %1 kare (ms) | 57,9 | 36,2 |
| Boşta stil hesabı payı, oyun / analiz (%) | 29 / 31 | 18 / 15 |
| Boşta ana iş parçacığı, ana / kur / defter / analiz / oyun (%) | 99 / 99 / 86 / 99 / 99 | 97 / 94 / 83 / 80 / 99 |
| Açılış: istek / KB / ilk çizim (ms) | 55 / 687 / 112 | 55 / 684 / 104 |

Düzeltilen iki pahalı şey: taş başına hiç durmayan göz kırpma animasyonu (kırpma artık yalnız kırpılan anda çalışır, görünüş aynı) ve Defterim'deki 30 küçük tahtanın ekran dışındayken de çizilmesi (`content-visibility`). Açılışta anlamlı bir fark yok.

**Kalan:** boşta yük hâlâ yüksek. En büyük payı ortak maskot döngüsü (`ortak/js/nerdy.js`, saniyede 60 kare SVG yazar): ana sayfada maskot gizlenince %99 → %43, maskot ve bütün CSS animasyonları kapalıyken %0. Maskot döngüsü portal ve ortak paket turunda seyreltildi (30.12.2026, en üstteki bölüm).

### Ayrıca denenip sorun çıkmayanlar

Bütün sayfalar 390, 844 (yatay) ve 1280 pikselde Türkçe ve İngilizce (taşma, boş sayfa, hata yok); terfi seçimi; ön hamle (tıklama ve sürükleme); ipucu, geri alma, hata uyarısı, beraberlik, terk, mat; 3B tahtada 390 ve 1280 pikselde kare eşlemesi, sürükleme ve terfi düğmeleri; bozuk kayıt (dört biçim); 3 tur bütün sayfa gezintisinde işçi, zamanlayıcı ve bellek sızıntısı (yığın 3,0 → 3,2 MB); canlı puanlı ve puansız oyun (`test/puanli.mjs`).

- CandyNerd, 320 px genişlikte oyun ekranı: sipariş kâğıdının sağ kenarı 2-3 px saatin altında kalıyor (ölçüm: kâğıt 78-130, saat 128). Görünen bilgi kaybı yok, düzeltilmedi; hata turunda bakılabilir. **Güncelleme:** üç hedefli bölümlerde kayıp vardı, aşağıdaki turda düzeltildi.

## CandyNerd hata ve hız turu (27.12.2026, sürüm 15)

Testler: `oyunlar/candynerd` içinde `node --test test/tur-tarayici.js` (10 senaryo). İlk altı senaryo düzeltmeden önce 6/6 kaldı. 320 ve 390 px senaryoları da sipariş kâğıdı ve alt menü düzeltilmeden kaldı. Şimdi 10/10 geçiyor.

### Hatalar

- **Hata:** "Baştan başla" (ya da bitiş penceresinde Tekrar, Telaş'ta Bir daha aynı sayfada) sonrasında dokunarak iki şekeri değiştirmek çalışmıyordu; kaydırma da iki kez işleniyordu. **Kanıt:** bir kez baştan başlatıp iki kareye dokununca hamle sayısı düşmüyor. Tepsi öğesi aynı kaldığı için eski sahnenin dokunma dinleyicileri de duruyor, ilki seçiyor, ikincisi bırakıyordu. **Düzeltme:** `sahne.js`, dinleyiciler sahne kapanınca kalkar.
- **Hata:** Günün Tepsisi'nde süren asıl tur, sayfadan çıkınca ya da yenileyince baştan başlıyordu. Aynı tepsi beğenilen puan çıkana dek denenebiliyordu (baştan başlat düğmesi bunu zaten engelliyordu). **Kanıt:** 3 hamle, 1920 puan; çıkıp girince 20 hamle, 0 puan. **Düzeltme:** hamleler kayda yazılır (`D.gunYari`), dönüşte motorda yeniden oynatılır. Bozuk kayıt yok sayılır.
- **Hata:** Son hamleden sonra, zincir ve "Sipariş tamam!" gösterisi sürerken çıkılırsa ya da sayfa yenilenirse bölüm kazanılmamış sayılıyordu. Telaş rekoru ve Günün Tepsisi puanı da aynı yolla kayboluyordu. **Kanıt:** 9. bölüm kazanılıp haritaya dönülünce `acik` 9'da kalıyor. **Düzeltme:** `sayfa-oyun.js`, sonuç hamle motorda bittiği anda hesaplanıp kaydedilir ve gönderilir; gösteri sonra oynar.
- **Hata:** Telaş'ta süre, eşleşmeyen bir hamlenin geri dönüş animasyonu sırasında dolarsa oyun bitmiyor, saat 0'da oynanabiliyordu. **Kanıt:** 5 sn sonra bitiş penceresi yok. **Düzeltme:** animasyon bitince süre yeniden denetlenir.
- **Hata:** Süren oyunda ayarlardan dil değiştirmek oyunu sormadan baştan başlatıyordu. **Düzeltme:** `uygulama.js`, önce "Oyun baştan başlasın mı?" sorar. Günün Tepsisi kaldığı yerden sürdüğü için orada sormaz.
- **Hata:** Her oyun açılışı pencereye kaldırılmayan bir `resize` dinleyicisi ve ekran boyunda bir tuval bırakıyordu. Bayram temasında arka plan gizliyken de resim yüklenip bulanıklaştırılıyordu. **Kanıt:** 4 giriş çıkışta dinleyici 3 → 7. **Düzeltme:** `parca.js`, `ResizeObserver` ile yalnız görünürken çizilir.
- **Hata:** 390 px ve altında saat, sipariş kâğıdının üstüne biniyordu; 320 px'te ikinci hedef tamamen örtülüyordu. **Kanıt:** 390 px, 9. bölüm: kâğıt 206, saat 198. **Düzeltme:** `candynerd.css`, dar ekranda saat, kavanoz ve maskot küçülür; 370 px altında oyun maskotu gizlenir.
- **Hata:** 320 px'te haritanın süs satırı görünüm alanını 326 px'e genişletiyor, alt menüdeki "Sıralama" kesiliyordu. Defter'de 3 px, masaüstü ana sayfada 8 px yatay kaydırma vardı. **Düzeltme:** `candynerd.css`.

### Hız

`node --test test/tur-olc.js`. Telefon ekranı (390×844, 2x), CPU 4 kat yavaş, başsız Chrome, yazılım çizimi, yılbaşı süsü açık, 200 bölümü bitmiş kayıt. Gerçek telefon değil; sayılar yalnız önce/sonra karşılaştırması içindir.

| Ölçüm | Önce | Sonra |
| --- | ---: | ---: |
| Haritayı kaydırırken ortalama kare (ms) | 50,8 | 32,7 |
| Haritayı kaydırırken en kötü %1 kare (ms) | 145,8 | 117,9 |
| 200 bölümlük harita açılışı (ms, ortanca / 5) | 494 | 410 |
| Uzun zincir (çifte Dahi) ortalama / en kötü %1 kare (ms) | 10,9 / 44,1 | 11,1 / 45,6 |
| Telaş yarışı, 12 sn aralıksız, ortalama / en kötü %1 (ms) | 8,4 / 30,0 | 8,4 / 30,0 |
| Aletler (çırpıcı, kaşık), ortalama / en kötü %1 (ms) | 8,0 / 27,7 | 7,9 / 27,7 |
| Günün Tepsisi, 6 hamle, ortalama / en kötü %1 (ms) | 8,7 / 31,0 | 8,6 / 28,4 |
| Açılış: istek / KB / ilk çizim (ms) | 47 / 624 / 88 | 47 / 625 / 88 |
| Boşta ana iş parçacığı, harita / tepsi (%) | 100 / 76 | 100 / 77 |

Düzeltilen pahalı şey: haritada ekran dışındaki katların içi artık çizilmiyor (`content-visibility`). Tepsinin kendisi hafif: bir kareyi çizmek ortalama 1,7 ms.

**Kalan:** boşta yük yüksek. Haritada ortak maskot döngüsü, kat resimlerindeki SVG animasyonları ve kış süsü, her biri tek başına ana iş parçacığını dolduruyor; tepside maskot gizlenince %77 → %39, CSS animasyonları da kapanınca %22. Maskot döngüsü portal ve ortak paket turunda seyreltildi (30.12.2026, en üstteki bölüm); kış süsüne dokunulmadı. Uçan hedef şekerlerinin ve "Tatlı!" yazısının gölgesi en kötü kareye yaklaşık 4 ms ekliyor; görünüş değişmesin diye bırakıldı.

### Ayrıca denenip sorun çıkmayanlar

Bozuk kayıt (7 biçim) ana sayfa, bölüm ve Günün Tepsisi'nde; 320, 360, 844 (yatay) ve 1280 pikselde Türkçe ve İngilizce 7 sayfa; yarıştan sayfa içinden çıkış (ortak modül zaten soruyor); bölüm, Telaş ve sunucu doğrulaması (`test/bolum-tarayici.js`, `test/siralama-tarayici.js`). Ağ kesikken oyun yerel sürer (testlerde dış ağ hep kesik). Tarayıcının geri tuşuyla süren yarıştan çıkış sormaz: puan yine yazılır.

## NoWorryNerd hata ve hız turu (27.12.2026, sürüm 15)

Testler: `oyunlar/noworrynerd` içinde `node --test test/tur-tarayici.js` (13 senaryo). İlk dokuz hatanın testleri düzeltmeden önce kaldı, şimdi 13/13 geçiyor.

### Hatalar

- **Hata:** Demli'ye girip "Başla"ya basmadan çıkınca sen yokken demlenen çay siliniyordu. **Kanıt:** 1 saat önceki kayıtla girip çık, sonra başlat: 9000 çay gelmiyor. **Düzeltme:** `oyun/cay.js`, hiç başlamamış oyun `son` zamanına dokunmaz.
- **Hata:** Demli açıkken sekme ya da uygulama arkaya alınınca geçen süre hiç demlenmiyordu; dönünce ilk kayıt o süreyi de siliyordu. **Kanıt:** saat 1 saat ileri alındığında yalnız 3 çay arttı. **Düzeltme:** `oyun/cay.js`, iki kare arası 1 dakikayı geçerse çevrimdışı kazanç yeniden hesaplanır.
- **Hata:** Günün Üçlüsü "bir hakkın var" diyor ama oyun yarıda bırakılıp ya da sayfa yenilenip sınırsız yeniden denenebiliyordu. **Kanıt:** geri okuna basınca soru sorulmadan çıkılıyor, aynı oyun baştan açılıyor. **Düzeltme:** `sayfa-oyun.js`, hak oyun başladığı anda kayda girer, yarıda kalan tur o anki puanla sayılır; çıkarken sorulur.
- **Hata:** Süren oyunda sol üstteki geri oku sormadan çıkıyor, tur kayboluyordu. **Düzeltme:** kaydı saklanmayan oyunlarda "Oyundan çıkılsın mı?" sorulur. Demli, Mutfak ve Düğme kaldığı yeri sakladığı için sormaz; yarışta ortak modül zaten soruyordu.
- **Hata:** Kelime Yağmuru yatay telefonda oynanamıyordu: ekran klavyesi yalnız dikeyde çiziliyordu. **Kanıt:** 844×390, dokunarak hiçbir harf yazılamıyor. **Düzeltme:** `oyun/yagmur.js`, dokunmatik ekranda yatayda da klavye.
- **Hata:** Parmak ya da fare oyun duraklamışken kalkarsa (telefonda uygulama değiştirme) oyun bunu hiç öğrenmiyordu; Aşağı Yukarı'nın bardağı dönüşte kendi kendine taşıyordu. **Kanıt:** duraklatılmış sahnede `pointercancel` oyuna ulaşmıyor. **Düzeltme:** `cekirdek.js`, bırakma her zaman iletilir.
- **Hata:** Geri sayım sırasında sekme arkaya alınırsa oyun duraklatılmadan başlıyordu. **Düzeltme:** `sayfa-oyun.js`, başlarken sayfa gizliyse mola açılır.
- **Hata:** Düğme'nin kırkıncı basışından sonraki 1,6 saniyede çıkılırsa sonuç, rekor ve madalya yazılmıyordu. **Düzeltme:** `oyun/dugme.js`, dönüşte bitiş tamamlanır.
- **Hata:** Düğme'nin molasında "Baştan" düğmesi vardı ama kaldığı yer saklandığı için hiçbir şeyi baştan başlatmıyordu. **Düzeltme:** birikimli oyunlarda düğme gösterilmez.
- Elle bozulmuş kayıtta (`gun` içinde boş gün) Defter açılmıyordu. `kayit.js` böyle girdileri atar.

### Hız

`node --test test/tur-olc.js`. Telefon ekranı (390×844, 2x), CPU 4 kat yavaş, başsız Chrome, yazılım çizimi, yılbaşı süsü açık. KB değeri yerel yanıt gövdelerinin açılmış boyutunu, ilk çizim FCP'yi gösterir.

| Ölçüm | Önce | Sonra |
| --- | ---: | ---: |
| Donuk sahnede (giriş kartı) saniyedeki çizim, 18 oyun | 75–142 | 0–1 |
| Donuk sahnede çizime giden süre, 18 oyun ortalaması (ms/sn) | 110 | 0 |
| Aynı ölçü, en ağır altı oyun: yengeç, yağmur, zar, çay, kule, düğme (ms/sn) | 205–270 | 0 |
| Oynanırken ortalama / en kötü %1 kare, 18 oyun (ms) | 7,0 / 11,4 | değişmedi (aşağıya bak) |
| Açılış ana sayfa: istek / KB / ilk çizim (ms) | 49 / 553 / 100 | 49 / 554 / 116 |
| Açılış Kelime Yağmuru: istek / KB / ilk çizim (ms) | 57 / 845 / 108 | 57 / 848 / 152 |

Düzeltilen pahalı şey: giriş kartı ve mola açıkken donmuş sahne her karede yeniden çiziliyordu. Artık yalnız boyut ya da yazı tipi değişince çizilir. Oynanış sırasındaki çizim yolu aynıdır.

**Ölçümün sınırı:** "Sonra" koşuları sırasında makinede başka işler vardı. Aynı saatte eski kod da ölçüldü: ortalama kare 17,2 ms, yeni kod 9,6 ms. İlk çizim de eski kodla 132 / 160 ms çıktı. Bu yüzden kare ve ilk çizim süreleri arasındaki farklar gürültüdür. Ana iş parçacığının toplam yükünde de (giriş ve mola, eski ve yeni çizim art arda) gürültünün üstünde bir fark ölçülemedi: asıl yük maskot döngüsü ve CSS animasyonlarıdır.

### Ayrıca denenip sorun çıkmayanlar

18 oyunun her biri telefon ve masaüstünde botla baştan sona (`test/tablo-tarayici.js`, `test/sonuc-tarayici.js`); Günün Üçlüsü'nün üç oyunu, çark; Türkçe klavyenin bütün harfleri (ı, i, ğ, ü, ş, ö, ç) Kelime Yağmuru'nda; ekran döndürme; bozuk kayıt (5 biçim). Gerçek telefon, gerçek dokunmatik klavye ve ses denenmedi. Tarayıcının geri tuşu süren turdan sormadan çıkar (Günün Üçlüsü'nde puan yine yazılır). Oyun bitmeden önceki son gösteri sırasında (1-2 sn) geri tuşuyla çıkılırsa genel rekora yazılmaz.

### Yarışın tekrar denetimi (sürüm 16)

| Hata | Kanıt (`test/tur-tarayici.js`, sürüm 15) | Düzeltme (`sayfa-oyun.js`) |
| --- | --- | --- |
| Tamamlanan yarışın adresi yenilendiğinde puan tablosuyla birlikte yeniden “Başla” çıkıyordu. | Yerel rakip sonucu ile yarış bitirildikten sonra yenileme başlangıç düğmesini gösterdi. | Tamamlanan adres sonuç çubuğunu gösterir ve kayıtlı puanı korur. Oyun sahnesinin yüklenmesini atlar. |
| Sıfır puanda geri oku doğrudan çıkıyordu. Moladaki çıkış da onaysızdı. | Sıfır puanda geri okuna basınca yarıştan çıkış onayı açılmadı. | Her iki düğme puanı gösterip onay alır. Sıfır puan da yarış sonucu olarak yazılır. Kayıtsız normal oyunların mola çıkışı da geri okuyla aynı onayı kullanır. |
| Geçerli daveti olmayan yarış adresi normal bir tur başlatabiliyordu. | Geçersiz adreste başlangıç kartı açıldı. | Oyuncu adaya döner ve davetin bulunamadığı bildirilir. |

Üç yarış regresyonu sürüm 15'te 0/3 geçti. Sürüm 16'da devam eden yarışı yenileme kontrolüyle birlikte 4/4 geçti. Yarışı açarken mini oyun dizininden iki istek yapıldı. Tamamlanan sonuç yeniden açılınca yalnız ortak puan biçimleyicisinin kullandığı Demli modülü istendi. Yarış, kayda yerleştirilen rakip sonucu ile tarayıcıda oynandı. Bağlantı üzerinden davet ve karşılıklı puan aktarımı bu koşuda denenmedi.

Ek kontrollerde Chrome ağ bağlantısı kapalıyken Demli bir saatlik kazancı bir kez ekledi. İngilizce ve Klasik tema yenilemede kaldı. Hesap oyununda 12 yeniden başlatma ile dokuz dakika simüle edildi. Her eski sahne kapandı ve tuvali DOM'dan ayrıldı. Çöp toplama sonrası JS heap iki koşuda 1932 → 2165 KiB ve 1908 → 2173 KiB ölçüldü. Bunlar aynı sürümde oturumun başı ve sonudur.

Sürüm 16 açılış tekrarı aynı Chrome ayarlarıyla ana sayfada 49 istek, 568 KiB aktarım, 553 KiB açılmış gövde ve 156 ms FCP verdi. Kelime Yağmuru'nda 57 istek, 865 KiB aktarım, 848 KiB açılmış gövde ve 152 ms FCP ölçüldü. FCP ölçülürken tarayıcı testleri de çalışıyordu. Aynı koşuda 18 oyunun giriş kartında eski çizim yolu tekrar etkinleştirildiğinde ortalama çizim yükü 94 ms/sn, güncel yolda 0 ms/sn ölçüldü.

Oynanışta tarihsel ortalama ve en kötü %1 kare aralığı 7,0 / 11,4 ms, sürüm 16'nın ayrı koşusunda 40,7 / 639,8 ms. Güncel koşuda sahnenin ortalama çizimi 2,2 ms sürdü. Örneğin Bir Zar Daha'da en kötü %1 kare aralığı 4389,5 ms, aynı oyunda en kötü %1 çizim süresi 10,5 ms ölçüldü. Ayrı koşulardaki bu kesintiler nedeniyle oynanış farkının değişiklikten kaynaklanıp kaynaklanmadığı belirlenemedi.

`test/surum.sh` içindeki dinamik oyun yolu eşleşmesi düzeltildi. Geçici depo içi kopyada 16 → 17 çalıştırıldığında `oyun/${id}.js?v=17` oluştu. Önceki betik sürüm 15'te bu yolu 14'te bırakmıştı.

### Bekçi kontrolünün tekrar denetimi

Önceki bekçi koşusunda CDP ve ortak hesap zaman aşımlarıyla 146,0 saniyede 11 sorun bildirildi. Sürüm 16 ile tek başına tekrarlanan `node kontrol.mjs` koşusunda FightNerd ve TennisNerd'in dört CDN kapalı başlangıcı doğrulandı. Birim testleri genel süre sınırında kesildi ve komut 145,7 saniyede 2 sorunla çıktı.

NoWorryNerd'e özel kontrol 16 sayfa açılışında 0 sorunla 11,2 saniyede bitti. `tur-tarayici.js`, `tablo-tarayici.js` ve `sonuc-tarayici.js` birlikte 26/26 geçti. 18 oyun telefon ve masaüstü Chrome görünümünde oynandı. Günün Üçlüsü, çark, dört yarış senaryosu, Türkçe klavye ve ağ kapalı Demli senaryosu geçti. Dokuz dakikalık oyun simülasyonunda 12 eski tuval kaldırıldı, çöp toplama sonrası JS heap 1911 → 2167 KiB ölçüldü. Yarış sonucunun yenilenmesi yine oyun dizininden istek sayısını 2'den 1'e indirdi.

Motor ve SQL grubu tek başına 59/59 geçti (72,5 sn). Genel koşuda yalnız bir kez bildirilen RunNerd profil taşması, 20 açılışlı `node kontrol.mjs runnerd` koşusunda yeniden oluşmadı (0 sorun, 11,4 sn).

**Kanıt ve düzeltme.** Bir tam koşuda ortak hesapta 30 dakika senaryosu `wn_auth` silinmesini beklerken kaldı. Ayrı koşuda ortak hesapta 20 test geçti, 1 isteğe bağlı test atlandı (16,6 sn), puanlı maç 4/4 geçti (35,6 sn). Farklı Chrome seçenekleri ve test sıraları 145 saniyelik sınır içinde temiz sonuç vermedi. Bu denemeler geri alındı. `kontrol.mjs` kesilen test dosyalarını ve kesinti nedenini yazıyor. Test listesi, süre sınırı ve kontroller korunuyor.

Son tam koşu 145,6 saniyede 3 sorunla çıktı. Genel süre sınırı motor/SQL grubunu ve `test/sonuc.mjs` dosyasını kesti. Ortak sonuç dosyası ayrı çalıştırıldığında 8/8 geçti (8,5 sn). Son `node kontrol.mjs noworrynerd` koşusu 16 açılışta 0 sorunla 10,9 saniyede tamamlandı.

## BallNerd hata ve hız turu (27.12.2026, sürüm 16)

Testler: `oyunlar/ballnerd` içinde `node --test test/tur-tarayici.js` (7 senaryo). Düzeltmeden önceki kodda (4264efd) ilk altısı kaldı, yedincisi (2B masa) geçti. Şimdi 7/7.

### Hatalar

| Hata (nasıl tekrarlanır) | Kanıt (düzeltmeden önce) | Düzeltme |
| --- | --- | --- |
| İki kişi: açılışı hep 1. oyuncu yapıyordu, rövanşta da. Sıra yalnız bota karşı oynanan maç sayısıyla değişiyordu. | Üç maçta açan: Ada, Ada, Ada. | `sayfa-mac.js`, `kayit.js`: `ikiSira` her biten iki kişilik maçta döner (Ada, Deniz, Ada). |
| Maç ortasında sayfayı yenilemek (ya da tema değiştirmek) yeni maç açıyor, ilk vuruşta yarım kalan maçın üstüne yazıyordu. | Yenilemeden sonra sokulan 3 numara masaya dönmüş. | `sayfa-mac.js`: ilk kayıtla adres `#/mac/devam` olur, aynı maç sürer. |
| Günün Masası: sayılan denemeden çıkıp girmek (ya da yenilemek) masayı ve vuruş sayısını sıfırlıyordu. Toplar dönerken çıkmak kötü vuruşu siliyordu. | Bir vuruş sonrası kart yine "Masaya geç" diyor. | `sayfa-gunluk.js`: deneme her vuruşta, sonuç belli olur olmaz (animasyondan önce) `gunYari`'ye yazılır. Kartta "Devam et". |
| Bozuk kayıtta Salon açılmıyordu. | `{"mac":{}}` ile ana menü hiç çizilmiyor. | `kayit.js`, `duzelt`: tanınmayan maç, seçim, gün, atış ve rakip kayıtları varsayılana döner. |
| Canlı maç: ağ değişince ya da bağlantı sessizce ölünce soket "açık" sanılıyor, vuruşlar boşa gidiyor, yeniden bağlanılmıyordu (ChessNerd'deki hatanın aynısı). | Sahte sokette `offline` + `online` sonrası tek soket. | `canli.js`: kalp atışının yanıtı beklenir (15 sn), `online` olayında hemen, sekme öne gelince 4 sn içinde yanıt yoksa yeniden bağlanır. |
| Rakip elde beyazı yerleştirirken ekran donuyordu: konum taraması tek karede yapılıyordu. | Node'da seviye 10: en uzun düşünme parçası 136 ms. | `rakip.js`, `yerSec` üreteç oldu; her konum ayrı parça. Seçtiği atış aynı. |

### Hız

Telefon ekranı (390×844, 2x), CPU 4 kat yavaş, başsız Chrome, yazılım çizimi. Gerçek telefon değil; sayılar yalnız önce/sonra karşılaştırması içindir.

| Ölçüm | Önce | Sonra |
| --- | ---: | ---: |
| Rakip 10 elde beyaz, dağılmış masa: en uzun oda güncellemesi (ms, 3 masa) | 197 / 267 / 132 ve 204 / 254 / 135 | 18 / 29 / 19 ve 56 / 20 / 18 |
| Açılış: istek / KB (açılmış) | 59 / 654 | 59 / 654 |
| Açılış: ilk çizim, 5 açılışın ortancası (ms) | 112–116 | 116–136 |
| Açılış vuruşu, 3B: ortalama / en kötü %1 kare (ms) | 9,1 / 7,3 ve 7,3 / 8,2 | 8,5 / 7,1 ve 7,3 / 7,6 |
| Açılış vuruşu, 2B: ortalama / en kötü %1 kare (ms) | 8,9 / 53,8 ve 7,1 / 7,2 | 7,3 / 7,2 ve 8,8 / 34,5 |

Kare ve ilk çizim farkları gürültüdür (tek tük uzun kare ortalamayı %1 değerinin üstüne çıkarabiliyor); bu yollar değişmedi.

**Fizik adımı** (Node, bu bilgisayar, 60 tam güçte açılış): ortalama 2,6 µs, %99 7,8 µs, en uzun 0,95 ms; bir açılışın tamamını baştan hesaplamak ortalama 2,4 ms, %95 3,1 ms. Hızlandırmaya gerek yok, fizik koduna dokunulmadı.

### Ayrıca denenip sorun çıkmayanlar

8 ve 9 Top kural köşeleri (açılışta 8, erken 8, 8 + beyaz, açık masada 8, faulde 9, kombine 9; `test/fizik.mjs` 425/425); falso (geri çekme, takip, yan falsonun banttan sapma yönü); Atış Okulu'nun 48 atışı ve nişan payları (`test/icerik.mjs`); WebGL2 yokken 2B masa (`getContext('webgl2')` kapatılarak ve `?duz` ile telefon dikey/yatay: bota karşı 8 ve 9 Top, iki kişi 8 Top, Atış Okulu, Günün Masası); 3B masaüstünde aynı maçlar; canlı maçta ortada kaybolan vuruş iletisinin nabızla tamamlanması (gerçek fizik, iki tarafta aynı top konumları). Gerçek telefon, gerçek ağ kopması ve canlı Supabase denenmedi.

**Kalan:** bota ve aynı ekranda oynanan maçta toplar dönerken çıkılırsa o vuruş geri alınmış olur (maç vuruş bitince kaydedilir). Skora başka kimse bağlı olmadığı için bırakıldı.

## RunNerd hata ve hız turu (28.12.2026, sürüm 22)

| Hata ve tekrarlama | Düzeltme öncesi kanıt | Düzeltme |
| --- | --- | --- |
| Telefonda birinci parmakla sola kaydırırken ikinci parmağı da ekrana koy. | CDP dokunma dizisinde koşu girdisi boş kaldı. Birinci parmağın hareketi işlenmedi. | `sayfa-kos.js` ilk parmağın kimliğini bırakılana veya hareket iptal edilene kadar korur. Mola ve çıkışta bekleyen hareket temizlenir. `runnerd.css` yarışta da koşunun dokunma kurallarını uygular. |
| 1000 puanlık meydan okumada tam 1000 puana gel ve koşuyu bitir. | Hedef göstergesi eşitlikte “Hedefi geçtin” dedi. Sonuçta eşitlik kazanma sayılmıyordu. | `hud.js` göstergenin dolmasını ayrı, hedefi geçmeyi ayrı hesaplar. Günün Koşusu da kişisel rekor bildirimini ancak eski puan aşılınca verir. |
| Yarışta son ara güncelleme 71,9, mevcut puan 87,9 iken geri tuşuyla çık. | Tarayıcıda bitmiş yarış `{p:72,b:1}` olarak kaldı. | `sayfa-kos.js` ara göstergeyi ve bitişi sonuç ekranındaki tam puanla günceller. Çıkışta son puanı kullanır. `uygulama.js` bağlantı ve geri tuşu için tek çıkış onayı açar. Ortak yarış çubuğu RunNerd kendi onayını yönetirken bağlantıya ayrıca müdahale etmez. |
| Serbest koşuda ceza öde, kayıt kuyruğunun boşalmasını bekle ve sayfayı yenile. | `pagehide` sonunda yerel kayıtta 500 simit ve 0 koşu kaldı. Beklenen 400 simit ve 1 koşuydu. | `sayfa-kos.js` sonucu `pagehide` sırasında hesaplar ve ortak kayıt modülünün `hemenSakla` işleviyle bekleyen ilerlemeyi aynı olay içinde yazar. |
| 3000 metre koş ve parkur rota dizisini say. | Aynı tohumla tutulan rota işareti 50 m civarında 14, 3000 m civarında 192 oldu. Gerideki işaretler çizim ve oyun girdileri için gereksizdi. | `sahne.js` 30 m'den fazla geride kalan işaretleri bırakır ve test sürücüsünün dizinini buna göre düzeltir. Kural motoru ve sunucu tekrar biçimi aynı kalır. |

### Önce ve sonra

Başsız Chrome, masaüstü 960×600 ve dokunmatik telefon taklidi 390×760, DPR 1. Dış HTTP ve WebSocket bağlantıları kesildi. `d62745a` ve çalışma ağacı aynı düzenekte ve sırayla ölçüldü. İstek sayısı ve kaynak gövdeleri ana menü ile ilk WebGL çizimi hazır olduğunda alındı. İlk çizim süresi gezinmeden ilk WebGL çizim komutuna kadardır. Adaptif çözünürlük koşu örneklerinde sabitlendi. Sabit 15838 tohumunda gerçek motor 3000 m'yi geçti. Örnek araları çizimsiz ilerletildi. 50, 950, 1950 ve 3000 m civarında 50'şer çizilmiş kare ölçüldü. “En kötü %1”, 200 örnekteki en uzun iki sürenin ortalamasıdır.

| Ölçüm | Masaüstü önce → sonra | Telefon önce → sonra |
| --- | ---: | ---: |
| Açılış istek sayısı | 52 → 52 | 52 → 52 |
| Açılış kaynak gövdeleri (KiB) | 600,5 → 601,3 | 600,5 → 601,3 |
| İlk WebGL çizim komutu (ms) | 698,8 → 494,0 | 508,6 → 504,4 |
| Kare aralığı, ortalama / en kötü %1 (ms) | 7,64 / 65,95 → 7,05 / 13,95 | 14,34 / 58,95 → 14,34 / 59,00 |
| Kare işlevi, ortalama / en kötü %1 (ms) | 1,49 / 2,45 → 1,37 / 2,70 | 1,50 / 2,90 → 1,36 / 2,05 |
| CDP düzen hesapları, adet / toplam ms | 84 / 20,86 → 67 / 20,11 | 130 / 40,58 → 109 / 28,72 |
| Çöp toplamadan sonra JS belleği, 50 m → 3000 m (MiB) | 2,96 → 3,33 / 3,05 → 3,37 | 3,08 → 3,30 / 3,53 → 3,42 |
| 3000 m civarında rota işareti / sürücü girdisi | 192 / 136 → 14 / 136 | 192 / 136 → 14 / 136 |

`hud.js` simit sıçramasını düzen okumadan yeniden başlatır ve sayaç sayılarını tam değer değiştiğinde biçimlendirir. `sahne.js` tuvalin CSS boyutunu `ResizeObserver` ile izler. Düzen hesapları iki ekranda da azaldı. Eşleştirilmiş ölçümde telefonun kare aralığı aynı kaldı. Son kayıt düzeltmesinden sonraki tekrar ölçümünde 52 istek ve 601,4 KiB, masaüstünde 64 ve telefonda 104 düzen hesabı görüldü. İlk çizim ve en kötü kareler çalıştırmalar arasında değişti. Toplam JS belleğinde ölçülebilir bir düşüş görülmedi. Ölçüm GPU belleğini kapsamaz.

### Denetim

- İki ekranda da 3000 m geçildi, 697 simit toplandı ve beş güç doğal parkurda alındı. Çift Puan 2, Martı 1, Mıknatıs 5, Baret 2, Zıpzıp Pabuç 1. `node oyunlar/runnerd/test/parkur.mjs 40 3000` aynı fizik motorunda 40/40 parkuru geçti.
- CDP ile tek ve çift parmak, uzun kaydırmada tek şerit, zıplama, kayma, hareket iptali ve ekran döndürme denendi. Mola, devam sayacı, geri tuşu, bağlantıdan ayrılma, çevrimdışı ceza ödeme, bozuk ve eski kayıt, dil, tema ve yenileme için tarayıcı regresyonları eklendi. Yarışta rakiple eşit tam puan berabere gösterildi.
- Başsız Chrome arka plan sekmelerini görünür sayabildiği için görünürlük olayı denetimli üretildi. Geri sayım sırasında gizlenince koşu yeniden molaya döndü. Yarış yerelde hazırlanmış arkadaş kaydıyla başlatıldı. Gerçek telefon, Safari ve iki oyuncu arasında canlı yarış aktarımı ölçülmedi.
- Son hedefli kontrolde `node kontrol.mjs runnerd` 6 test dosyası ve 20 sayfa açılışını 0 sorunla tamamladı. `node supabase/motor-kopyala.mjs --kontrol` ve `git diff --check` geçti.
- Tekrar: `RUNNERD_OLC=1` ile `node --test oyunlar/runnerd/test/hiz-turu.mjs`. Önceki sürüm için ayrıca `RUNNERD_ONCE=d62745a` ve `--test-name-pattern 3000` kullanılır.

## BlockNerd sıralaması (28.12.2026, sürüm 20)

- Sonsuz sıralaması hiç açılamıyordu: `hn_oyun`daki `blocknerd/sonsuz` satırında `siralama` kapalı ve `goster` boştu; SQL uygulansa bile sayfa "henüz açılmadı" diyecekti. Düzeltme `20261227200400_hn_blocknerd.sql`; SQL testinde `hn_siralama('blocknerd','sonsuz')` artık `ok`.
- Yalnız güçle (0 hamlede) geçilen bölümün en az hamle kaydı, sonraki daha kötü geçişle eziliyordu (`e?.h || 1e9`, 0'ı "yok" sayıyordu). `??` yapıldı.

## BlockNerd hata ve hız turu (28.12.2026, sürüm 20)

| Hata ve tekrarlama | Düzeltme öncesi kanıt | Düzeltme |
| --- | --- | --- |
| Sonsuz'da yeni oyun başlat, birkaç hamle yap, sayfayı yenile. | Boş tahta geldi (6 hamle, 50 puan yerine 0). İlk hamlede yarım oyunun üstüne yazılıyordu. | `sayfa-oyun.js`: ilk hamleden sonra adres `#/oyna/sonsuz/devam` olur. |
| Moladan Ayarlar'ı açıp dili değiştir (hesaptan kayıt gelmesi de aynı yolu kullanır). | Bölüm baştan kuruldu, Günün Tahtası'nda bir hak daha gitti, sonsuzda yeni oyun açıldı, yarış "bitti" oldu. | Aynı adreste yeniden çizimde süren oyun, bileti, tekrar kaydı ve yarış çubuğu yeni sayfaya devredilir. `uygulama.js` temizliğe bunun yeniden çizim olduğunu söyler. |
| Bölümü bitiren parçayı koy, kutlama penceresi gelmeden geri dön ya da sayfayı yenile. | `D.bolum[1]` boştu: yıldız, güç ödülü ve sunucuya gidecek sonuç kayboldu. | Kazanma, hamlenin olduğu anda yazılır (`kazanKaydet`), pencere yalnızca gösterir. |
| Sonsuz oyun bitsin, "Bir şans daha" sorulurken yenile ya da çık. | `D.skor` boş, `D.yarim` null: 61 puanlık oyun hiçbir yerde yoktu. | Çıkışta ve `pagehide`'da bitmiş ama yazılmamış sonuç bir kez yazılır (`sonKaydet`, `hemenSakla`). |
| Günün Tahtası'nda birkaç hamle yapıp "Geri"ye bas. | Hak harcandı, bugünkü en iyi puan 0 kaldı (76 olmalıydı). | En iyi puan ve madalya her hamlede yazılır. |
| Parçayı fareyle tutarken `1`, `Enter` ya da `E` tuşuna bas. | Tutulan parça klavyeden oynandı ya da tepsi parmağın altında değişti. | Sürüklerken oyun tuşları ve güç düğmeleri çalışmaz; `Esc` parçayı geri koyar; mola sürüklemeyi bırakır. |
| Odak bir düğmedeyken (moladan dönünce "Mola" düğmesi) `1` ve `Enter`. | Parça konmadı, Enter düğmeye bastı. | Parça klavyeyle seçilince düğme odağı bırakılır. |
| Yarım sonsuz oyun varken "Yeni oyun" ya da moladan "Baştan başla". | Oyun sorulmadan siliniyordu. | "Sil" / "Vazgeç" onayı. |

### Hız

Başsız Chrome, masaüstü 960×600 ve telefon taklidi 390×760. `HEAD` ve çalışma ağacı aynı düzenekte, ikişer kez.

| Ölçüm | Önce | Sonra |
| --- | ---: | ---: |
| 28 günü oynanmış takvim, ilk açılış (telefon) | 708–931 ms | 749–786 ms |
| Aynı takvim, sonraki açılışlar | 703–777 ms | 39–43 ms |
| Açılış istek sayısı / kaynak gövdeleri | 49 / 576,4 KiB | 49 / 576,4 KiB |
| Kare işlevi ortalaması, masaüstü / telefon (ms) | 0,20–0,22 / 0,19–0,24 | 0,24–0,37 / 0,22 |
| Kare aralığı ortalaması, masaüstü / telefon (ms) | 6,94 / 13,89 | 6,94 / 13,89 |

Takvim her açılışta oynanmış her gün için bilgisayar oyuncuyu yeniden koşturuyordu. Madalya artık güne bir kez bulunup kayda yazılıyor. Kare döngüsü değiştirilmedi: işlev 1 ms'nin altında ve oyun sırasında düzen hesabı 0; aradaki fark ölçüm gürültüsü. İlk WebGL çizimi koşudan koşuya 207–1030 ms arasında oynadı, iki sürüm arasında ayırt edilebilir fark yok.

### Denenenler

- `oyunlar/blocknerd/test/hiz-turu.mjs` 10 tarayıcı testi; 100 bölümün hepsi telefon taklidinde açıldı ve birer hamle oynandı. Ölçüm testleri `BLOCKNERD_OLC=1` ile, eski sürüm `BLOCKNERD_ONCE=<git sürümü>` ile koşar.
- Kural ve güç testleri (`test/motor.mjs`, `test/icerik.mjs`) ve ortak `test/sonuc.mjs` 9/9 geçti. Gerçek telefon, Safari ve iki oyunculu canlı yarış denenmedi. Uzun oyunda bellek bu turda ölçülmedi.

## FightNerd hata ve hız turu (28.12.2026, sürüm 20)

"Kanıt" sütunu, `oyunlar/fightnerd/test/hiz-turu.mjs` aynı testlerle `FIGHTNERD_ONCE=HEAD` (düzeltmeden önceki `6a5b8c5`) üzerinde koşunca çıkan sonuçtur. Düzeltmeden sonra hepsi geçiyor.

| Hata ve tekrarlama | Düzeltme öncesi kanıt | Düzeltme |
| --- | --- | --- |
| Uzun koşu: her sayfada açılan kapıların ve ödülün geometrisi, malzemesi ve dokusu sahneden çıkarılıyor ama bırakılmıyordu. | 71. sayfada 643 geometri / 214 doku, 141. sayfada 1106 / 410. | `sahne.js`: kapı çerçevesi, düzlem ve malzemeler bir kez kurulur; sayfaya özel doku ve geometri `kapat` / `odulSil` ile bırakılır. |
| Pencere boyu değişince (telefonda adres çubuğu, döndürme) ya da görüntü kademesi düşünce. | 12 boy değişiminde doku 22 → 34: her seferinde bir render hedefi kalıyordu. | `isle.js`: eski `EffectComposer` bütünüyle bırakılır (iki hedef), baskı geçişi yeniden kullanılır. |
| Öl ve gazete gelmeden (yaklaşık 2 sn) geri dön ya da sayfayı yenile. | `D.yarim` duruyordu: ölen koşu "Devam et" ile sürüyor, sonuç yazılmıyordu. | `sayfa-oyun.js`: koşu ölüm anında yazılır (`kapanis`), gazete yalnızca gösterir. |
| Gazetede sayfayı yenile (ya da Masa'dan geri dön). | Adres `#/oyna/devam` kaldığı için sormadan yeni koşu başlıyordu. | Kayıt yoksa `oyna/devam` kapağa döner. |
| Kayıtlı koşu varken paylaşılan `#/oyna` ya da `#/oyna/gunluk` bağlantısını aç. | Kayıtlı koşu sorulmadan bitiriliyordu. | Adresten gelen yeni koşu da "Kayıtlı koşun var" penceresini açar. |
| Günün sayısında sayfayı yenile ya da "Devam et". | Başlık "Dövüş"; "Tekrar dövüş" ve paylaşım normal koşu sayıyordu. | Günün sayısı olduğu kayıttaki `mod`dan okunur. |
| Kırtasiyede kesirli jetonla (39,6) 40 jetonluk ürüne bas. | Kese "40" gösteriyor, ürün alınamıyordu. | Jeton aşağı yuvarlanarak gösterilir. |
| Arkadaş yarışında geri tuşu ya da sayfayı yenileme. | O ana kadar kazanılan mürekkep ve kötüler kayboluyordu (12 → 0). | Yarıda bırakılan yarış kazandıklarıyla yazılır. Yarışın "bitti" sayılması eskisi gibi ortak paketindir. |
| Oyun kolu: Başlat ile molayı aç, yine Başlat'a bas; moladan "Koşuyu bitir" de ve onayı kolla seç. | Başlat molayı kapatmıyordu; odak alttaki pencerede kaldığı için onay yanıtlanamıyordu. | Kol en üstteki pencereyi yönetir; Başlat ve B pencereyi kapatır. |
| Sayfa çevrilirken sekmeyi arkaya al. | Dönüşte dalga molasız sürüyordu. | Çevirme bitince sekme gizliyse mola açılır. |

Testsiz bir düzeltme daha: koşu sürerken ya da gazete açıkken hesaptan kayıt gelirse sayfa artık baştan kurulmaz (`uygulama.js`); önceden süren koşu sayfa başına, yarış sıfıra dönerdi.

### Hız

Başsız Chrome, masaüstü 960×600 ve telefon taklidi 390×760, DPR 1, görüntü "Orta", dış bağlantılar kesik. Önce `6a5b8c5`, sonra çalışma ağacı; `FIGHTNERD_OLC=1`, ikişer kez. Kare: 31–35. sayfalarda beşer × 80 kare (motor adımı, sahne çizimi ve `readPixels` ile GPU'nun bitirmesi). Bellek: çöp toplandıktan sonra, 36. ve 106. sayfada.

| Ölçüm | Masaüstü önce → sonra | Telefon önce → sonra |
| --- | ---: | ---: |
| Açılış istek sayısı | 61 → 56–61 | 52–55 → 50–52 |
| Açılış kaynak gövdeleri (KiB) | 1396 → 1342–1397 | 1312–1338 → 1248–1312 |
| İlk WebGL çizim komutu (ms) | 205–226 → 215–305 | 316–334 → 214–222 |
| Kare süresi, ortalama (ms) | 1,32–1,34 → 1,34–1,37 | 1,63–1,69 → 1,51–1,68 |
| Kare süresi, en kötü %1 (ms) | 3,5–4,0 → 3,8–4,1 | 4,5–6,9 → 3,9–4,7 |
| Geometri, 36. → 106. sayfa | 319 → 846 / 117 → 182 | 319 → 839 / 117 → 182 |
| Doku, 36. → 106. sayfa | 106 → 302 / 20 → 20 | 105 → 294 / 20 → 20 |
| JS belleği, 36. → 106. sayfa (MiB) | 22,9 → 45,6 / 15,3 → 20,3 | 22,8 → 45,4 / 15,2 → 20,2 |

Bellek satırlarında eğik çizginin solu önce, sağı sonradır. Açılışa dokunulmadı; istek, KB ve ilk çizim farkı koşudan koşuya oynamadır. Kare süresinde anlamlı fark yok. Kazanç bellekte. Geometrideki kalan artış yeni görülen kötülerin bir kez kurulan modelleridir: 70 sayfalık ikinci turda sayı 185'te sabit kaldı.

### Denenenler

- Motor: altı silah × üç tohum, vurulmaz bilgisayar oyuncuyla 40–76. sayfalara kadar (patronlar ve ikinci baskı dahil). Hata, NaN ya da sınırsız büyüyen liste görülmedi. Tarayıcıda altı silahın her biri 5. sayfada patrona karşı kısa oynandı.
- Telefonda kol ve "Vur" düğmesi aynı anda (CDP dokunma), `node kontrol.mjs` (38 test dosyası, 174 sayfa, 0 sorun), `test/siralama-tarayici.js`.
- Gerçek telefon, gerçek oyun kolu, Safari, iki oyunculu canlı yarış ve gerçek GPU'da kare süresi denenmedi.

## Açık: genel kontrole girmeyen iki tarayıcı turu düşüyor (29.12.2026)

- `oyunlar/chessnerd/test/tur-tarayici.js` 5/7 test (`Cannot read properties of undefined`: `xy`, `kok`, `izin`).
- `oyunlar/noworrynerd/test/tur-tarayici.js` "Kelime Yağmuru: yatay telefonda ekran klavyesiyle yazılır".
- Huni sayacı değişikliği olmadan (`git stash`) da aynı testler düşüyor. Nedeni araştırılmadı.
