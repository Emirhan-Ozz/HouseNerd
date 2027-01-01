# NerdHouse

**Hemen oyna: https://emirhan-ozz.github.io/HouseNerd/**

Her dairede başka bir oyunun oturduğu oyun portalı. Portal oyunları barındırmaz; yalnızca bağlantılarını, görsellerini ve açıklamalarını gösterir. Burada yapılan oyunlar kendi klasöründe, kendi başına çalışan ayrı sitelerdir.

Düz HTML/CSS/JS, derleme adımı yok. Portal `web/`, oyunlar `oyunlar/` klasöründedir.

## Yerelde açmak

```
python -m http.server 5180
```

Komutu deponun kökünde çalıştır, sonra:

- Portal: `http://localhost:5180/web/`
- ChessNerd: `http://localhost:5180/oyunlar/chessnerd/`
- CandyNerd: `http://localhost:5180/oyunlar/candynerd/`
- NoWorryNerd: `http://localhost:5180/oyunlar/noworrynerd/`
- 8BallNerd: `http://localhost:5180/oyunlar/ballnerd/`
- RunNerd: `http://localhost:5180/oyunlar/runnerd/`
- FastNerd: `http://localhost:5180/oyunlar/fastnerd/`
- BlockNerd: `http://localhost:5180/oyunlar/blocknerd/`
- FightNerd: `http://localhost:5180/oyunlar/fightnerd/`
- TennisNerd: `http://localhost:5180/oyunlar/tennisnerd/`

WordNerd ayrı bir depodadır (`WordNerdRevolution`); portal ona yalnızca bağlantı verir.

(Portal dosyaya çift tıklayınca da açılır ama gözler, zil ve ışık çalışmaz. Oyunlar sunucu olmadan açılmaz.)

## Otomatik kontrol

Node.js 24 ve kurulu Chrome ile depo kökünde çalıştır:

```sh
npm ci
node kontrol.mjs
node kontrol.mjs chessnerd
```

`npm ci` yerel SQL testleri için PGlite'ı kurar (Apache-2.0, yalnızca geliştirme bağımlılığı). `node kontrol.mjs` portalı ve dokuz oyunu, oyun adı verilirse yalnızca seçilen oyunu denetler. Betik kendi yerel sunucusunu açar, `uygulama.js` içindeki `SAYFA` yollarını 390 × 844 dokunmatik telefon ve 1440 × 900 masaüstü boyutlarında ziyaret eder. JavaScript hatalarını, işlenmemiş Promise retlerini, `console.error` çağrılarını, yerel kaynak hatalarını ve telefondaki yatay taşmayı oyun ve sayfa adıyla yazar. Seçilen oyunların birim ve içerik testlerini de çalıştırır. Üretim, fotoğraf ve denge betikleri kapsam dışındadır.

Chrome standart konumunda değilse `CHROME_PATH` ile çalıştırılabilir dosyanın yolunu belirt. Geçici profil `.ekip/` altında oluşturulur ve çıkışta temizlenir. Supabase ve WebSocket trafiği kesilir. Başarısız dış kaynak isteği bir kez tekrar denenir. Sorun bulunursa çıkış kodu **1**, tüm kontroller geçerse **0** olur.

FightNerd ve TennisNerd, `oyunlar/ortak/js/vendor/three/` altındaki Three.js 0.180.0 dosyalarını kullanır. İki oyun da ortak WebGL modüllerini yükler. FightNerd ayrıca görüntü efektleri için gereken modülleri yükler. Dosyalar resmi `three` npm paketinden alınmıştır. MIT lisansı aynı klasördedir.

## Yayınlamak

Portaldaki oyun bağlantıları `../oyunlar/chessnerd/` biçimindedir; `web/` ve `oyunlar/` yan yana yayınlanmalı, yani GitHub Pages'te kaynak olarak `main` dalının kökü (`/`) seçilmeli. Kökteki `index.html` ziyaretçiyi `web/` klasörüne götürür. Yalnızca `web/` yayınlanacaksa bağlantıları oyunların tam adresiyle değiştir.

## Yeni oyun eklemek

1. `web/assets/js/oyunlar.js` listesine bir kayıt ekle. Alanların anlamı dosyanın başında yazıyor.
2. Çizimini `web/assets/img/daireler/<id>.svg` olarak koy.

Kat numaraları, zil paneli ve asansör kendiliğinden güncellenir. Listedeki sıra, binadaki sıradır.

**Bir fikir oyun olunca:** kaydında `durum: 'acik'` yap ve `link` ekle (bu depodaki oyun için `'../oyunlar/<id>/'`, başka yerdeki için `'https://...'`).

CSS ya da betik değişince `web/index.html` içindeki `?v=` sayısını artır; yoksa tarayıcı eski dosyayı kullanabilir.

## Klasörler

- `web/` : portal
- `oyunlar/chessnerd/`, `oyunlar/candynerd/`, `oyunlar/noworrynerd/`, `oyunlar/ballnerd/`, `oyunlar/runnerd/`, `oyunlar/fastnerd/`, `oyunlar/blocknerd/`, `oyunlar/fightnerd/`, `oyunlar/tennisnerd/` : tek başına çalışan oyunlar
- `oyunlar/ortak/` : oyunların ortak temaları, Nerdy'si ve bütün oyunları birbirine bağlayan arkadaş sistemi
- `cizim/` : dairelerin, binanın ve oyunların çizim betikleri (`node cizim/<ad>.mjs`, oyunlarınki `<ad>-oyun.mjs`, sayfanın en üstündeki maskot `maskot.mjs`). Kurallar `cizim/REHBER.md` içinde.
- `docs/fikirler.md` : binadan çıkarılan eski oyun fikirlerinin notları

## Ortak paket (`oyunlar/ortak/`)

Portal ve dokuz oyun aynı giriş penceresini ve arkadaş listesini kullanır. ChessNerd, CandyNerd, NoWorryNerd, 8BallNerd ve TennisNerd ayrıca temaları, manzaraları, Nerdy'yi, dil ve göz düğmelerini paylaşır. Oyunlar yayınlanırken `ortak/` da yanlarında olmalı.

| Dosya | İşi |
| --- | --- |
| `js/basla.js` | Sayfa çizilmeden temayı ve dili uygular (yanıp sönme olmasın diye) |
| `js/ekosistem.js` | Oyunun çağırdığı tek dosya; alanların anlamı başında yazıyor |
| `js/tema.js`, `js/themefx.js`, `css/temalar.css`, `css/scenery.css`, `css/holidays.css` | Tema seçimi, manzaralar, özel günlerde kendiliğinden açılan temalar |
| `js/nerdy.js`, `js/hayat.js` | Nerdy'nin çizimi ve sayfada gezmesi, konuşması |
| `js/arkadas.js`, `js/arkadas-ekran.js`, `js/hat.js` | Arkadaş listesi, selam, çağrı, yarış; penceresi; canlı bağlantı |
| `js/hesap.js`, `js/vendor/supabase.js` | Ortak oturum: WordNerd hesabıyla giriş, kayıt, çıkış, profil özeti, RPC. Kitaplık (supabase-js, MIT) yalnızca gerekince iner |
| `js/hesap-menu.js`, `js/hesap-ekran.js` | Hesap düğmesi, giriş, kayıt, kurtarma kodu ve çıkış onayı. Pencere ilk tıklamada yüklenir. Oyun sürerken açılmaz. |
| `js/ara.js`, `js/ara-ekran.js` | Oyuncu arama: portalda ve dokuz oyunun menüsündeki düğme ve penceresi. WordNerd'deki aramayla aynı sunucu fonksiyonlarını (`search_users`, `set_follow`) ve aynı son aramalar kaydını kullanır; arkadaşlar girişsiz de aranır. Testi `test/ara.mjs` |
| `js/bulut.js` | Dokuz oyunun yerel kaydı, üye değişimi ve hesaptaki ilerlemeyle eşitleme |
| `js/ev.js` | NerdHouse'e dönüş düğmesi. Üst menüde oyunun adının solunda durur; `eko.tazele()` her çağrıldığında yerinde mi diye bakar |
| `js/arkadaslik.js`, `css/arkadas.css` | Hafif giriş: arkadaşlar ve NerdHouse'e dönüş düğmesi (RunNerd, FastNerd, BlockNerd, FightNerd, portal, WordNerd). CSS'i `test/arkadas-css.mjs` üretir |
| `js/pencere.js`, `css/pencere.css` | Kendi penceresi olmayan sayfalar (portal, WordNerd) için pencere, soru, bildirim |
| `js/wordnerd.js` | WordNerd köprüsü: orada arkadaş düğmesi, davet kartı ve günün kelimesinin sonucu |

**Oturum** aynı tarayıcı ve adreste WordNerd ile paylaşılır. Misafirler doğrudan oynayabilir. Üye girişi ve çıkışı açık sekmelere de yansır. Kayıtta kurtarma kodu yalnızca bir kez gösterilir. Şifre yenileme ve hesap ayarları WordNerd'de açılır.

**İlerleme** her oyun için ayrı saklanır. İlk üye eski misafir ilerlemesinin kopyasıyla başlar. Çıkışta misafir kaydı geri gelir. Sonraki üyelerin kendi kayıtları vardır. Ağ veya SQL yoksa ilerleme tarayıcıda kalır. Yeniden bağlanınca ya da oyun yeniden açılınca hesapla karşılaştırılır. İki ayrı ilerleme varsa oyuncu özetlerden birini seçebilir veya kararı sonraki açılışa bırakabilir. Hesaptakini seçerse önceki yerel ilerleme tarayıcıda yedeklenir. Bu veriler sıralama için kullanılmaz.

**Arkadaşlık** için hesap gerekmez. Arkadaşlar giriş yapınca hesap adını, çıkınca yerel takma adı görür. Bağlantıyı açan kişi iki tarafın da listesine girer. Liste tarayıcıda durur (`nerd-1`, en çok 30 kişi) ve bütün oyunlarda, portalda ve WordNerd'de ortaktır. WordNerd'deki takip listesiyle birleşmez. Çevrimiçi bilgisi, selam ve çağrı WordNerd'in Supabase projesinin anlık yayın kanalından geçer, veritabanına yazılmaz ama o projenin kotasını kullanır.

**Arkadaşla ne oynanır:** ChessNerd, 8BallNerd ve TennisNerd'de (tenis, masa tenisi) canlı maç. Ötekilerde yarış: ikisi aynı anda, kendi ekranında, aynı kodla kurulan aynı oyunu oynar, puanlar çubukta karşılaşır (`#/yaris/<kod>`, CandyNerd'de `#/telas/<kod>`). Yarış sayfası `eko.yaris(kod)` alır, `puan(p)`, `bitti(p)` ve `kapat()` çağırır. Yarış, tek kişilik kayıtları (FightNerd'de yarım kalan koşu gibi) değiştirmez.

**WordNerd bağlantısı:** WordNerd'in `web/assets/js/layout.js` dosyasındaki tek satır `/HouseNerd/oyunlar/ortak/js/wordnerd.js` dosyasını yükler. Köprü sayfayı yalnızca okur; hesaplara, kayıtlara ve sunucuya dokunmaz. O satır yoksa WordNerd eskisi gibi çalışır, yalnızca arkadaş düğmesi görünmez.

**Yeni oyunu bağlamak:**

1. `index.html` başına `ortak/js/basla.js` (`data-kayit` oyunun kayıt adı, `data-kendi` kendi görünümünün adı; `data-sessiz` özel gün teması kendiliğinden açılmasın, `data-yok` oyunda bulunmayan temalar), sonra `ortak` CSS'leri, `nerdy.js`, `themefx.js` ve `<div class="theme-fx">`. Örnek: `candynerd/index.html`. Yalnızca arkadaşları isteyen oyun `arkadaslik({ … })` çağırır ve renklerini `:root` altında verir; örnek: `runnerd/`.
2. `uygulama.js` içinde `ekosistem({ … })` çağır; dönen `arac()` üst çubuğun düğmeleri (oyuncu arama, hesap ve arkadaşlar), `gorunum(sinif)` Ayarlar'ın tema satırı, `ayarlar` ayar satırları, `sayfa()` sayfa değişince gezen Nerdy içindir.
3. Oyunun kendi görünümünü `html.kendi` altına al, ortak tema renklerini oyunun değişkenlerine `assets/css/tema.css` içinde bağla.
4. Oyunun adını `arkadas.js` içindeki `OYUNLAR` listesine ekle. Arkadaş çağrılabilecekse `arkadas-ekran.js` içindeki `CAGRI` listesine de bir satır ekle.
5. Oyunun `test/surum.sh` betiği `ortak/` geçen satırlara dokunmamalı; ortak paketin sayısı ayrıdır. Bu yüzden `ortak/` içe aktarması kendi satırında durur.

- `node oyunlar/ortak/test/hat.mjs` iki kullanıcıyla canlı bağlantıyı (internet ister), `node oyunlar/ortak/test/arkadas.mjs` yarış kaydını dener.
- `node --test test/hesap.mjs` oturumu WordNerd'ün kendi `auth.js` dosyasıyla iki sekmede dener (kurulu Chrome ve `../DencoreX/urunler/wordnerd` ya da `WORDNERD` ister, yoksa atlar). Sunucu `test/sahte-supabase.mjs`; canlıya gidilmez. Tam `node kontrol.mjs` bunu da çalıştırır.
- `node --test test/hesap-ekran.mjs` portal ve dokuz oyunda hesap penceresini aynı sahte sunucuyla sınar. Tam kontrole dahildir.
- `node --test test/ara.mjs` portalda ve dokuz oyunda oyuncu aramayı aynı sahte sunucuyla sınar.
- `node --test test/skin.mjs` skin listesini, bütün çizimleri, NerdHouse'taki Skinler penceresini ve yanda `../WordNerdRevolution` varsa WordNerd'in profilini sınar (yeri `WORDNERD_REPO` ile verilir). Kilitlerin SQL testi `supabase/test/skin.mjs`. Tam kontrole dahildir.
- `node --test test/portal.mjs` portalı (zil, asansör, yönetim panelinin yalnız yöneticide inmesi), ortak pencereleri, arkadaş hattını sahte WebSocket ile ve WordNerd köprüsünü sahte bir WordNerd sayfasında sınar. Tam kontrole dahildir.
- `node --test test/uctan.mjs` dokuz oyunu baştan sona oynar: misafir, eski kayıtla gelen, üye, oyun ortasında ağ ve oturum kesintisi. Sahte sunucunun arkasında gerçek migration'lar ve gerçek Edge kodu çalışır (`test/gercek-sunucu.mjs`, PGlite). 2-4 dakika sürer, tam kontrole dahil değildir; bir oyunun kaydına, sonucuna ya da sayfalarına dokununca ayrıca çalıştır. Tek oyun: `UCTAN=fastnerd`, süreler: `UCTAN_SURE=1`.
- `node --test test/surum.mjs` hiçbir dosyanın iki ayrı `?v=` ile yüklenmediğini denetler. Tam kontrole dahildir.
- `node --test test/bulut.mjs` dokuz oyunda kayıtları sahte sunucuyla, `node supabase/test/calistir.mjs` migration'ları bellekte PostgreSQL ile dener. Tam kontrol ikisini de çalıştırır.
- `oyunlar/ortak/test/kontrast.js` açık sayfayı bütün temalarda gezip okunmayan yazıları listeler; nasıl çağrılacağı başında yazıyor.
- Pakette bir dosya değişince `sh oyunlar/ortak/test/surum.sh` çalıştır; paketi kullanan bütün oyunları ve portalı birlikte günceller.

## Adsız huni sayacı

Oyun ve gün başına üç sayı tutulur: açıldı, ilk tur bitti, ertesi gün dönüldü (`hn.huni`, migration `20261229000000_hn_huni.sql`). İstemci `ortak/js/huni.js`'tir: her olayı tarayıcı ve oyun başına günde en çok bir kez yollar, günleri Türkiye saatine göre tarayıcıda karşılaştırır ve oturum bilgisi göndermez. Kimlik, ad ve IP tutulmaz. Sunucudaki sınır `hn_sayac`'ın sayacıdır (oyun ve olay başına saatte 500). Yönetici, yönetim panelindeki "Huni" sekmesinde son 14 günü görür. Fonksiyon yoksa ya da ağ kapalıysa oyun etkilenmez; `localhost`'ta hiç gönderilmez.

Yeni oyun eklerken sayfaya `ortak/js/huni.js` betiğini koy ve her biten turda `globalThis.dispatchEvent?.(new Event('nerd:tur'))` çağır.

## SQL ve Edge güvenlik sınırları

`node --test supabase/test/guvenlik.mjs` iki ayrı boş PGlite veritabanında WordNerd için küçük bir örnek kurar. Birinde taşıma hariç SQL dosyalarını, diğerinde tüm dosyaları ad sırasıyla iki kez çalıştırır. Taşıma tamamlanınca `nerdhouse.tasima_islev` tablosu kalır. Bu durumda taşıma ve ondan önceki dosyalar ikinci turda eski şemayı yeniden kurmadan döner. Sonraki dosyalar tekrar uygulanır. Bu kontrol yarım kalmış veya elle değiştirilmiş bir şemayı onarmaz.

`node --test supabase/test/calistir.mjs` bu denetimi ve oyun senaryolarını çalıştırır. Oyun senaryolarını taşınmış düzende denemek için PowerShell'de önce `$env:BOLUM='1'` ayarla. Testler canlı Supabase yapılandırmasını, tüm WordNerd nesnelerini, Deno dağıtımını veya iki bağımsız PostgreSQL bağlantısının aynı anda kilit beklemesini doğrulamaz.

- **Görünürlük.** Doğrudan tablo okuması ile profil yanıtları farklıdır. Kayıtlar sahibine, maç satırları katılımcılara aittir. Oyun kuralları ve rating tabloları herkese açıktır. Sıralama, profil ve geçmiş işlevleri girişsiz de oyuncu adı, sonuç ve seçilmiş oyun ayrıntıları döndürür. Yönetici işlemleri ortak hesabı etkiler. Ad değişikliği ve hesap silme WordNerd işlevlerini kullanır. Şema taşıması ayrıca ortak tabloların yerini ve bunlara başvuran işlevleri değiştirir.
- **Skorlar.** Tekrar doğrulaması kaydedilen girdilerin motorla uyumunu sınar. Oyuncunun insan olduğunu, tüm yükseltmeleri satın aldığını veya istemci saatini doğrulamaz. İki tarafın aynı sonucu bildirmesi anlaşmalı oyunu engellemez. Yalnız süre, tavan ve oyun kurallarıyla denetlenen sonuçlarda makul görünen yanlış puanlar kabul edilebilir. Tarayıcıdaki ilerleme kaydı skor kanıtı sayılmaz.
- **Eşzamanlılık.** Bilet tek güncellemeyle kullanılır. Maç bildirimi satır kilidi, satranç yazımı sürüm kontrolü kullanır. Hız sayacı kullanan yedi RPC, aynı işlem türü ve hesap için sayımı işlem sonuna kadar kilitler. Bu düzen PostgreSQL'in `READ COMMITTED` düzeyini varsayar. Geri alınan işlemin sayaç kaydı da geri alınır. Hesap başına sınırlar IP, toplam trafik, Auth istekleri veya bütün okuma çağrıları için kota sağlamaz.
- **Edge.** İki işlev de kullanıcının kimliğini Auth üzerinden alır. Servis yetkisi yalnız sunucudaki RPC çağrısında kullanılır. HTTP yönlendirmeleri izlenmez. CORS tüm kökenlere açıktır. Servis anahtarının, yönetici hesabının ve aynı kökendeki oturumun korunması gerekir.

Yerel katalog testi tablo ve fonksiyon sahiplerini migration'ı çalıştıran rolle karşılaştırır. RLS politikalarının hedef rollerini, iki turda okuma koşullarının aynı kaldığını ve istemci rollerine tablo izninden ayrı bir sütun okuma izni kalmadığını denetler. Bu testte tek kurulum rolü vardır. Canlı ortamda miras alınan roller ve önceden verilmiş izinler ayrıca doğrulanmalıdır.

Her turda örnek WordNerd profilleri, takip ilişkisi ve sayaç kaydı ile bunların tablo kimlikleri ve izinleri karşılaştırılır. Taşımadan sonra `public.profiles` ve `public.words` görünümlerinde çağıranın yetkilerinin kullanıldığı da denetlenir. Taşıma, işlev tanımlarındaki tablo adlarını metin olarak değiştirir. Örnek kurulum, gerçek WordNerd işlevlerindeki dinamik SQL'in ve dış istemcilerin yeni adlarla çalışacağını garanti etmez.

Taşınmış düzende oyun testleri eski tablo adlarını kullanabilmek için geçici test görünümleri oluşturur ve istemci rollerine `chessnerd` şemasında kullanım izni verir. Katalog testi bu ekler olmadan çalışır. Oyun testlerinde bir satranç tablosunun okunabilmesi, aynı tabloya canlı API üzerinden doğrudan erişilebildiğini göstermez.

Tekrar motoru aynı puanı veren iki geçerli hamle dizisinden hangisinin ekranda oynandığını ayırt edemez. Motor süre sınırına ulaşıp sonuç üretemezse `hn-dogrula` 503 döndürür. Sonuç beklemede kalır ve sıralamaya girmez. Kuyruk yeniden deneyebilir. Sürekli süreyi aşan kayıtların doğrulanacağı garanti edilmez.

## ChessNerd

Lichess ve chess.com düzeninde, kodu ve çizimleri bu depoya özgü satranç sitesi. Masaüstünde menü solda, ayardan istenirse sağda, telefonda alttadır (`assets/css/duzen.css`). Ana sayfa lobidir: süreye basınca aynı süreyi arayan biriyle eşleşirsin.

Varsayılan görünüm Satranç salonudur; özel günlerde de o açılır, günün teması yalnızca listede durur. On dört temanın arka planı Blender'da çizilen ayrı bir 3B sahnedir: `cizim/chessnerd3b/sahneler.py` (taşlar `taslar3b.py`). Çıktılar `assets/img/tema/<tema>.webp`, telefon için `<tema>-dar.webp`, tema listesi için `<tema>-kucuk.webp`; yalnızca seçili temanınki iner. Klasik, Klasik Koyu ve Altın göz yormasın diye `isik.py`'den geçer (yalnız Pillow ister; yumuşatılmamış resme bir kez uygulanır). Sayfa ve tahta renkleri `assets/css/tema.css` içindedir. ChessNerd ortak paketteki `scenery.css` ve `holidays.css` dosyalarını kullanmaz. Sahnenin önünde süzülen zerreler `zerre.js`'tedir.

Ayarlarda 17 tahta vardır: beşi yalnız renk, on ikisi dokulu ve çerçeveli (ceviz, akçaağaç, kiraz, mermer, arduvaz, kâğıt, buz, zümrüt, gece mavisi, mercan, kum, neon ızgara). Dokuların çizimini ve renklerini `test/tahta-uret.mjs` yazar (`assets/img/tahta/`, `assets/css/tahta.css`); elle düzenlenmez. Renk körü modu ayarlardan açılır, seçilmemişse WordNerd'deki seçime uyar; işaretleri renk yanında biçimle de ayırır.

| Dosya (`oyunlar/chessnerd/assets/js/`) | İşi |
| --- | --- |
| `satranc.js`, `motor.js` | Kurallar ve bilgisayar rakip; motor `isci.js` içinde ayrı iş parçacığında çalışır, `beyin.js` onu çağırır |
| `tahta.js`, `taslar.js` | Tahta (sürükleme, dokunma, klavye, ok, ön hamle, 3B) ve yedi taş takımı: `taslar.js` içinde canlı, klasik, harf; `taslar-ek.js` içinde turnuva, cam, ahşap oyma, piksel (hepsi burada çizildi; `test/icerik.mjs` eksiksizliği ve tahtalarda seçilmeyi denetler) |
| `tahtalar.js` | Ayarlardaki tahta listesi |
| `ekran.js`, `sayfa-oyun.js` | Ortak oyun ekranı, Nerdy'ye karşı ve aynı ekranda oyun |
| `lobi.js`, `sayfa-ana.js`, `puanli-secim.js` | Lobi: aynı süreyi arayan iki kişiyi anlık kanalda eşler, açık ilanları listeler, arama çubuğunu çizer. Sunucuda kayıt tutmaz |
| `glicko.js` | Glicko-2; bulmaca ve bilgisayar rating'i tarayıcıda bununla yürür. Sunucudaki `hn.glicko2` ile aynı hesap (`node test/glicko.mjs`) |
| `canli.js`, `sayfa-canli.js` | Arkadaşla ya da lobide bulunan rakiple canlı oyun. WordNerd'in Supabase projesinin anlık yayın kanalını kullanır; puansız oyunda hamleler veritabanına yazılmaz |
| `puanli.js`, `rating-profil.js` | Puanlı canlı oyun: hakem `hn-satranc` fonksiyonudur (saat, sonuç, Glicko-2 rating). İki üye ve fonksiyon yayındaysa açılır; profilde tür başına rating ve grafik. Lobi dahil uçtan uca denemesi `test/puanli.mjs` |
| `bulmacalar.js`, `cozucu.js`, `sayfa-bulmaca.js` | 670 bulmaca; günün bulmacası, Fırtına, Seri, konular |
| `sayfa-analiz.js`, `sayfa-kur.js`, `sayfa-ogren.js`, `sayfa-defter.js` | Oyun incelemesi, konum kurma, dersler, kayıtlı oyunlar |
| `nerdy-arka.js`, `zerre.js` | Sahnede yaşayan Nerdy: boş yere göre yürür, piyon iter, ata biner, kaleden çıkar, balonla süzülür, kartın arkasından bakar (`test/nerdy-tarayici.js`); süzülen zerreler |
| `uygulama.js`, `dil.js`, `kayit.js` | Menü, temalar, ayarlar; Türkçe/İngilizce; tarayıcıdaki kayıt (`chessnerd-1`) |

- `node test/kural.mjs`, `node test/motor.mjs`, `node test/icerik.mjs`: kurallar, motor ve bütün içerik (bulmaca, ders, açılış). Bu dosyalardan biri değişince çalıştır.
- Tahta rengi ya da çizimi değişince `node test/tahta-uret.mjs`, ardından `node --test test/tahta.mjs`.
- `node test/bulmaca-uret.mjs` yeni bulmaca üretir; `test/surucu.js` tarayıcıda oyunu kendi kendine oynar.
- CSS ya da betik değişince `sh test/surum.sh 3` gibi bir komutla bütün `?v=` sayılarını birlikte artır.

## CandyNerd

Üçlü eşleştirme oyunu: on katlı bir pasta, 200 bölüm. Şekerler, engeller, manzaralar ve bölümler bu depoya özgüdür; başka bir oyundan çizim, ses ya da bölüm alınmadı.

| Dosya (`oyunlar/candynerd/assets/js/`) | İşi |
| --- | --- |
| `motor.js` | Kurallar. Ekranı bilmez, olan biteni olay listesi olarak döndürür |
| `sahne.js`, `sekerler.js`, `yigin.js` | Olayları tuvalde canlandıran sahne, bütün şeker çizimleri, vitrindeki şeker yığını |
| `bolumler.js`, `katlar.js` | 200 bölüm (elle değiştirme, `test/bolum-uret.mjs` yazar) ve on katın adı, rengi, yeni kuralı |
| `sayfa-oyun.js` | Bölüm, Günün Tepsisi (herkese aynı, 20 hamle) ve Telaş (90 saniye) |
| `tekrar.js` | Hamle kaydını yeniden oynatır. Oyun kaydı tutar, `hn-dogrula` aynı dosyayla puanı kendisi hesaplar |
| `sayfa-ana.js`, `sayfa-harita.js`, `sayfa-defter.js` | Vitrin, pasta haritası, şeker defteri |
| `uygulama.js`, `basarim.js`, `dil.js`, `kayit.js` | Menü ve ayarlar, çıkartmalar, Türkçe/İngilizce, tarayıcıdaki kayıt (`candynerd-1`) |
| `dukkan.js` | On dört temanın tatlıcısı: yer adları, tepsinin çerçevesi. Katmanların kuralları `css/dukkan.css`, resimleri `img/dukkan/` |

- Sıralama: üyenin bölüm ve Telaş oyunu sunucunun tohumuyla kurulur, sonuç `hn-dogrula`'da yeniden oynatılınca sayılır. Bölümler sırayla sayılır (n için n-1 doğrulanmış geçilmiş olmalı). Sunucu oyuncunun alet sayısını bilmez, bir geçişte en çok 30 alet kabul eder; hamleleri bilgisayarın seçmesi de engellenemez. `motor.js` ya da `bolumler.js` değişince `node supabase/motor-kopyala.mjs` çalıştır, fonksiyonu yeniden yayınla ve kural değiştiyse `tekrar.js` içindeki `SURUM`'u artır. Tarayıcı testi: `node --test test/siralama-tarayici.js`.
- `node test/motor.mjs` kuralları, `node test/bolum-dene.mjs` 200 bölümün hepsinin kazanılabildiğini dener. Kural ya da bölüm değişince ikisini de çalıştır.
- `node test/bolum-uret.mjs` bölümleri ve hamle sayılarını yeniden üretir. Zorluk bilgisayar oyuncuyla ölçülür (`bolumler.js` içindeki `OLCUM`); gerçek oyuncu verisi değildir.
- `node test/gunluk.mjs` ve `node test/telas.mjs` günlük tepsinin ve Telaş'ın puan aralığını gösterir; `test/surucu.js` tarayıcıda oyunu kendi kendine oynar.
- Kat manzaraları `node cizim/candynerd-oyun.mjs`, portaldaki daire `node cizim/candynerd.mjs` ile çizilir.
- Temaların dükkân resimleri elle düzenlenmez: `cizim/` altındaki betik değiştirilir, sonra `oyunlar/candynerd` içinden `node cizim/dukkan.mjs [tema]` çalıştırılır. Tema başına sınır 120 KB. Denemesi: `node --test test/tema-tarayici.js`.
- CSS ya da betik değişince `sh test/surum.sh` bütün `?v=` sayılarını birlikte artırır.

## NoWorryNerd

Bir adada on sekiz küçük oyun. Oyun fikirlerinin çoğu `DeenizAcar/Mbp281Proje` deposundan esinlendi; o deponun lisansı olmadığı için kod, çizim ve metin alınmadı, hepsi baştan yazıldı.

| Dosya (`oyunlar/noworrynerd/assets/js/`) | İşi |
| --- | --- |
| `oyun/*.js` | On sekiz oyunun her biri kendi dosyasında; `oyunlar.js` adlarını, kurallarını ve madalya eşiklerini tutar |
| `cekirdek.js`, `cizgi.js`, `esya.js`, `sahneler.js` | Ortak oyun döngüsü, tuval çizimi, eşya ve manzara çizimleri |
| `hava-<tema>.js` | On dört temanın her biri başka bir ada: oyunların içindeki gök, deniz, kum ve ağaç. Yalnız seçilen inerek `sahneler.js`'teki `HV`'ye yazılır; boşsa oyunun kendi görünümü çizilir |
| `ada.js`, `yerler.js`, `cark.js` | Ana sayfadaki ada haritası, on sekiz yerin çizimi, sıkıntı çarkı |
| `sayfa-*.js`, `uygulama.js` | Ana sayfa, liste, oyun, Günün Üçlüsü, defter; menü ve ayarlar |
| `oyunlar.js` `tablo` alanı | Her mini oyunun sıralama ölçüsü, birimi, tavanı ve en az süresi. Değişince `node supabase/noworry-uret.mjs` |
| `kayit.js`, `dil.js`, `cikartma.js` | Tarayıcıdaki kayıt (`noworrynerd-1`), Türkçe/İngilizce, çıkartmalar |
| `skor.js`, `sayfa-siralama.js` | Oyun girişinde ve sonunda ilk beş ile kendi sıran; `#/siralama/<oyun>` seçicisi ve profilde oyun başına en iyi. Tarayıcı testi: `node --test test/tablo-tarayici.js` |

- `node test/icerik.mjs` bütün içeriği denetler; `test/surucu.js` tarayıcıda oyunları kendi kendine oynar.
- Ana sayfadaki adaların yerleşimi `assets/css/adalar.css`'te, resimleri `assets/img/ada/` içindedir. Resimler elle düzenlenmez: `cizim/adalar-1.mjs`, `-2` ya da `-3` değiştirilir, sonra `node cizim/adalar.mjs [tema]` çalıştırılır. Denemesi: `node --test test/tema-tarayici.js`.
- Madalya eşikleri bilgisayar denemesine göre seçildi, gerçek oyuncu verisi değildir.
- CSS ya da betik değişince `sh test/surum.sh` bütün `?v=` sayılarını birlikte artırır.

## 8BallNerd

Üç boyutlu bilardo. Oyuncunun gördüğü ad 8BallNerd'dir; klasör, adres ve kayıt adı `ballnerd` olarak kaldı. Fizik ve kurallar CueStrike (React Native) projesinden taşındı; çizim motoru, oda, karakterler ve kipler burada yazıldı. Dış kitaplık yok, WebGL2 doğrudan kullanılır.

| Dosya (`oyunlar/ballnerd/assets/js/`) | İşi |
| --- | --- |
| `fizik.js`, `kural.js`, `rakip.js` | Top fiziği (falso, kayma, bant), 8 Top ve 9 Top kuralları, bilgisayar rakip. Ekranı bilmezler |
| `masa3b.js`, `golge.js`, `gl.js` | WebGL2 çizici ve gölgelendiriciler; WebGL2 yoksa `masa2b.js` düz masa çizer (`index.html?duz` ile denenir) |
| `sahne.js`, `nerdy3b.js`, `oda.js` | Tek 3B oda: kamera, ıstaka, vuruşun oynatılması, masanın çevresinde yürüyen rakip ve oyuncunun kendisi |
| `karakter.js`, `kostum.js`, `vitrin.js`, `kendim.js`, `yuz.js` | Oyuncunun karakteri: on bölümde 96 parça, üç boyutlu parçalar, dolaptaki önizleme ve "Karakterim" bölümü, iki boyutlu yüz |
| `mekan.js`, `rakipler.js` | Altı salon, altı ıstaka, dört top takımı; on rakip ve kilitler |
| `salonlar.js`, `salon-<tema>.js`, `salon-cizim.js` | On dört temanın salonu: limonluk, caz kulübü, denizaltı... Yalnız seçilen temanın dosyası iner, arka planda derlenir. Altı kendi salonu temada çıkmaz |
| `akis.js`, `hud.js` | Bir maçın akışı; güç, falso, ince ayar ve klavye |
| `sayfa-*.js` | Maç, Atış Okulu (48 atış), Günün Masası, Doksan Saniye, iki kişi, canlı maç, Dolap |
| `canli.js` | WordNerd'in Supabase projesinin anlık yayın kanalı; veritabanına yazmaz. Vuran hesaplar, karşı taraf aynı vuruşu oynatır |
| `kayit.js`, `dil.js`, `cikartma.js` | Tarayıcıdaki kayıt (`ballnerd-1`), Türkçe/İngilizce, 32 çıkartma |

- Beyaz eldeyken önce koyma aşaması gelir: masaya tepeden bakılır. Fareyle top imleci izler ve tıklanan yere konur; telefonda dokunulan yere gelir, "Buraya koy" ile nişana geçilir. Dolu yere konmaz, en yakın boş yere kayar. Nişandayken "Beyazı taşı" geri döndürür. Denemesi: `node --test test/koyma-tarayici.js`.
- Karakterin denemesi `node --test test/karakter-tarayici.js` (dolap, her mod, maç sonu ekranı, canlı maç); bütün parçaların resmi `test/karakter.html`.
- `node test/fizik.mjs`, `node test/icerik.mjs`, `node test/ana.mjs`: fizik ve kurallar, bütün içerik (48 atışın çözümü, 400 günün masası, çıkartmalar), ana sayfadaki menü topları.
- `node test/rakip.mjs 40 8 3-5` iki seviyeyi 40 maç kapıştırır. `node test/atis-uret.mjs <kurs>` yeni atış üretir.
- `test/surucu.js` tarayıcıda maçı kendi kendine oynar; `test/masa.html` salonları, ıstakaları ve karakterleri tek tek gösterir.
- Temada çuha ya da ahşap rengi değişirse `salon-<tema>.js` ile `tema.css`'teki `--masa-cuha` ve `--masa-ah` birlikte değişir (`test/icerik.mjs` denetler). Denemesi: `node --test test/tema-tarayici.js`.
- CSS ya da betik değişince `sh test/surum.sh` bütün `?v=` sayılarını birlikte artırır.

## RunNerd

Üç şeritli, bitmeyen koşu oyunu: Nerdy iade tarihi geçmiş kitaptan İstanbul sokaklarında kaçar, simit toplar. Çizim motoru, sokak, eşyalar ve parkur bu depoya özgüdür; depo dışındaki hiçbir oyundan çizim, ses ya da kod alınmadı. Dış kitaplık yok, WebGL2 doğrudan kullanılır.

| Dosya (`oyunlar/runnerd/assets/js/`) | İşi |
| --- | --- |
| `motor.js`, `parkur.js` | Koşunun kuralları ve parkur üreticisi. Ekranı bilmezler; aynı tohum herkese aynı sokağı verir. `Surucu` parkuru kendi kendine koşar |
| `gl.js`, `cizer.js`, `orgu.js`, `atlas.js` | WebGL2 çizici, gölge, 3B modelleri kuran araçlar, tabela ve yüz dokuları |
| `mekan.js`, `esyalar.js`, `esyalar2.js`, `dunya.js`, `kosan.js`, `kilik.js` | Şehir listesi ve semtler, araçlar ve engeller, sokağın dizilişi, Nerdy'nin 3B hâli |
| `sehir.js`, `sehir-<tema>.js`, `sehir-ortak.js` | İstanbul'dan başka on dört şehir: her birinin binaları, yolu, göğü ve şarkısı kendi dosyasında. Yalnız seçilen iner; "Karışık"ta sıradaki koşarken hazırlanır |
| `sahne.js`, `sahnem.js` | Kamera, koşunun oynatılması, sayfa değişince aynı kalan tek tuval |
| `sayfa-*.js`, `hud.js`, `uygulama.js` | Ana sayfa, koşu, Günün Koşusu, görevler, dolap, defter, meydan okuma; göstergeler; menü ve ayarlar |
| `gorevler.js`, `guc.js`, `kiyafet.js`, `cikartma.js` | 40 görev takımı ve kalıcı çarpan, güçler (altı kademe), 62 kıyafet, 36 çıkartma |
| `kelime.js`, `meydan.js` | Sokakta harf harf toplanan kelimeler; meydan okuma bağlantısı |
| `kayit.js`, `dil.js`, `ses.js`, `muzik.js`, `sarkilar.js` | Tarayıcıdaki kayıt (`runnerd-1`), Türkçe/İngilizce, kodla üretilen ses; müzik motoru ve 16 şarkı |

- `node test/parkur.mjs 40 3000` 40 sokağın 3000 metreye kadar koşulabildiğini, `node test/icerik.mjs 1` görev, çıkartma ve kıyafetleri, `node test/orgu.mjs` 3B modelleri ve martının yolunun boş olduğunu, `node test/muzik.mjs` şarkıları denetler; `node test/zorluk.mjs` bilgisayar koşucuyla zorluğu ölçer. Kural, parkur ya da model değişince çalıştır.
- `test/surucu.js` tarayıcıda koşuyu kendi kendine sürer; `test/sahne.html` 3B sahneyi tek başına açar.
- Zorluk bilgisayar koşucusuyla ayarlandı, gerçek oyuncu verisi değildir.
- Portaldaki daire `node cizim/runnerd.mjs` ile çizilir.
- CSS ya da betik değişince `sh test/surum.sh` bütün `?v=` sayılarını birlikte artırır.
- Kendi teması ve kendi Nerdy'si var; ortak paketten yalnızca arkadaşları kullanır. Arkadaşla yarış: `sayfa-kos.js`.

- Sıralama: serbest koşu sunucunun tohumuyla, Günün Koşusu tarihin tohumuyla oynanır; `tekrar.js` girdi kaydını tutar, `hn-dogrula` aynı `motor.js` ile yeniden oynatıp puanı kendisi hesaplar. Sıralama puanında kalıcı çarpan yoktur ve gecikme cezasıyla sürdürülen kısım sayılmaz. Güç yükseltmeleri koşuyu değiştirdiği için sayılır ama 0-6 ile sınırlıdır (sunucu neyin satın alındığını bilmez). Günün Koşusu yükseltmesizdir, günde ilk üç bilet sayılır. Hamleleri bilgisayarın seçmesi engellenemez. `motor.js`, `parkur.js` ya da `tekrar.js` değişince `node supabase/motor-kopyala.mjs` çalıştır, fonksiyonu yeniden yayınla ve kural değiştiyse `SURUM`'u artır. Tarayıcı testi: `node --test test/siralama-tarayici.js`.

## FastNerd

Üstten görünen üç boyutlu trafik yarışı: şerit değiştir, arabalara çarpma, hızlan. Dış kitaplık yok, WebGL2 doğrudan kullanılır.

| Dosya (`oyunlar/fastnerd/assets/js/`) | İşi |
| --- | --- |
| `motor.js`, `modlar.js`, `gorev.js` | Yol, trafik, çarpışma, puan ve güçler; beş sürüş biçimi, günün yolu, görevler. Ekranı bilmezler |
| `kelime.js` | Yolda harf harf toplanan 40 kelime; aynı sıradaki Türkçe ve İngilizce kelime aynı uzunlukta |
| `araclar.js`, `kasa.js`, `araba3b.js` | Trafik modelleri ve Nerdy'nin on dört arabası: sayıları ve üç boyutlu gövdeleri |
| `dunyalar.js`, `dunya/<kimlik>.js`, `dekor.js`, `yuzey.js` | On dört dünya: oyuncak araba kocaman bir evin içinde gider. Her dünyanın sahnesi kendi dosyasında, yalnız seçilince iner; ortak eşya ve yol boyası öteki ikisinde |
| `cizer.js`, `golge.js`, `gl.js`, `sahne.js`, `oda.js` | WebGL2 çizici, gölgelendiriciler ve bütün sayfaların arkasında duran tek sahne |
| `sayfa-*.js`, `hud.js` | Ana sayfa, sürüş, garaj, Günün Yolu, skorlar |
| `kayit.js`, `dil.js`, `cikartma.js` | Tarayıcıdaki kayıt (`fastnerd-1`), Türkçe/İngilizce, çıkartmalar |

- `node test/motor.mjs`, `node test/icerik.mjs`: kurallar ve bütün içerik. `test/surucu.js` tarayıcıda kendi kendine sürer, `test/galeri.html` arabaları gösterir.
- Arkadaşla yarış (`#/yaris/<kod>`) `sayfa-oyun.js` içindedir; `modlar.js` yolu koddan kurar.
- CSS ya da betik değişince `sh test/surum.sh` bütün `?v=` sayılarını birlikte artırır.

## BlockNerd

8x8 tahtaya parça yerleştirme. Yüz bölüm, sonsuz oyun, her gün yeni tahta. Dış kitaplık yok, WebGL2 doğrudan kullanılır.

| Dosya (`oyunlar/blocknerd/assets/js/`) | İşi |
| --- | --- |
| `motor.js`, `kurallar.js`, `gunluk.js` | Tahta, tepsi, kırılma, özel taşlar, hedefler, günün tahtası. Ekranı bilmezler |
| `bolumler.js` | Yüz bölüm. Elle değiştirme: `node test/bolum-uret.mjs` yazar, zorluğu bilgisayar oyuncuyla ölçer |
| `atolye.js`, `atolye/<kimlik>.js`, `kurucu.js`, `dunya-ad.js` | On dört atölye: her birinin tezgâhı, blok malzemesi, eşyası, ışığı ve Nerdy'nin kılığı kendi dosyasında, yalnız açılınca iner. Ortak örgüler `kurucu.js`'te, adlar ve renkler `dunya-ad.js`'te |
| `sahne.js`, `bloklar.js`, `cizer.js`, `golge.js`, `gl.js` | Tahtanın üç boyutlu görüntüsü ve WebGL2 çizici |
| `sayfa-*.js` | Ana sayfa, piksel albümü, oyun, sonsuz, Günün Tahtası, skorlar |
| `kayit.js`, `dil.js`, `rozet.js` | Tarayıcıdaki kayıt (`blocknerd-1`), Türkçe/İngilizce, rozetler |

- `node test/motor.mjs`, `node test/icerik.mjs`: kurallar ve bütün içerik. `test/surucu.js` tarayıcıda kendi kendine oynar.
- Arkadaşla yarış (`#/yaris/<kod>`) günün tahtası gibi oynanır; tahta koddan kurulur.
- CSS ya da betik değişince `sh test/surum.sh` bütün `?v=` sayılarını birlikte artırır.

## FightNerd

Sonu olmayan üç boyutlu dövüş (roguelite): sayfa sayfa gelen kötüler, konuklardan güçler, koşu bitince mürekkeple kalıcı geliştirme. Üç boyutlu çizim için gereken Three.js dosyaları oyunla birlikte aynı sunucudan yüklenir.

| Dosya (`oyunlar/fightnerd/assets/js/`) | İşi |
| --- | --- |
| `motor.js`, `akil.js`, `dalgalar.js` | Dövüş, düşman davranışları, sayfaların kuruluşu ve giderek artan zorluk. Ekranı bilmezler |
| `dusmanlar.js`, `konuklar.js`, `silahlar.js`, `masa.js` | Yetmiş kötü, yedi konuğun güçleri, altı silah ve kalemtıraşları, kalıcı geliştirmeler. Dengenin bütün sayıları burada |
| `sahne.js`, `efekt.js`, `isle.js`, `malzeme.js` | Üç boyutlu sahne, kamera, parçacıklar, çizgi roman görünümü (mürekkep, noktalı baskı) |
| `dunyalar.js`, `dunyalar2.js`, `kurucu.js` | On dört dünya |
| `yontu.js`, `model-dusman.js`, `model-nerdy.js`, `resim.js` | Kodla kurulan modeller ve sayfalardaki portreleri |
| `girdi.js`, `ses.js` | Klavye, fare, dokunma, oyun kolu; tarayıcıda üretilen sesler ve müzik |
| `sayfa-*.js` | Kapak, dövüş, çalışma masası, kalemlik, kötüler albümü, günün sayısı, skorlar |
| `kayit.js`, `dil.js`, `rozet.js` | Tarayıcıdaki kayıt (`fightnerd-1`), Türkçe/İngilizce, rozetler |

- `node test/motor.mjs`, `node test/icerik.mjs`: kurallar ve bütün içerik. `node test/denge.mjs 3` bilgisayar oyuncuyla kaçıncı sayfaya varıldığını ölçer.
- Sıralama: ulaşılan sayfa, Koşu ve Günün sayısı ayrı; satır açılınca koşunun build'i görünür. Sunucu yalnız sınır denetler (en az süre, alınabilir build): `supabase/migrations/20261227200500_hn_fightnerd.sql`. Konuk, silah ya da dalga süreleri değişince `node supabase/fightnerd-uret.mjs`. Tarayıcı testi: `node --test test/siralama-tarayici.js`.
- Güdümlü mermi (Soru İşareti, Fısıltı ve dört patron): oyuncu kaçarak mermiyi 60 derece döndürürse mermi mavileşir ve atanın kendisine de çarpar. Kural `motor.js` içindeki `dondur`.
- Arkadaşla yarış (`#/yaris/<kod>`) günün sayısı gibi kurulur, yarım kalan koşuyu bozmaz.
- `test/surucu.js` tarayıcıda kendi kendine oynar; `test/dunya.html?d=<dünya>` bir dünyayı, `test/model.html` modelleri gösterir (`?d=0..13` bir dünyanın beşlisini, `?n=0..2` oyuncu kılıklarını dört yönden). Paylaşım resmi: `node test/foto-al.mjs`, sonra `test/foto.html`.
- CSS ya da betik değişince `sh test/surum.sh` bütün `?v=` sayılarını birlikte artırır.

## TennisNerd

Üç boyutlu tenis ve masa tenisi. On dört temanın her biri bir kort ve bir masadır. Üç boyutlu çizim için gereken Three.js dosyaları oyunla birlikte aynı sunucudan yüklenir. Arkadaşla canlı maç için internet bağlantısı gerekir.

| Dosya (`oyunlar/tennisnerd/assets/js/`) | İşi |
| --- | --- |
| `fizik.js`, `kural.js`, `motor.js` | Topun uçuşu, falsosu ve sekmesi; iki sporun sayısı; maçın kendisi. Ekranı bilmezler, saniyede 240 adım |
| `rakip.js`, `rakipler.js` | Bilgisayar oyuncu ve on dört rakibin huyu, gücü, sözleri |
| `sahne.js`, `isle.js`, `malzeme.js`, `efekt.js`, `gok.js` | Üç boyutlu sahne, kameralar, tekrarlar, seyirci, gökyüzü |
| `kortlar.js`, `kort/<kimlik>.js`, `kort/bayrak.js`, `kurucu.js`, `dunya-ad.js` | On dört kort ve masa: her birinin yeri, eşyası ve göğü kendi dosyasında, yalnız seçilince iner. Adlar, renkler ve zeminin topa etkisi (`e`, `mu`; oyunu etkiler, değiştirilmez) `dunya-ad.js`'te |
| `nerdy3b.js`, `raket.js`, `sapka.js`, `esya.js` | Oyuncular, raketler, kılıklar, şapkalar |
| `akis.js`, `hud.js`, `girdi.js`, `dril.js` | Maçın akışı (ağır çekim, tekrar, çizgi incelemesi), göstergeler, fare/dokunma/klavye/oyun kolu, antrenmanlar |
| `canli.js`, `sayfa-canli.js` | Arkadaşla canlı maç. WordNerd'in Supabase projesinin anlık yayın kanalı; veritabanına yazmaz |
| `sayfa-*.js`, `uygulama.js` | Ana sayfa, tur, kupa, antrenman, günün antrenmanı, dolap, karne; menü ve ayarlar |
| `kayit.js`, `dil.js`, `ses.js`, `cikartma.js` | Tarayıcıdaki kayıt (`tennisnerd-1`), Türkçe/İngilizce, sesler, 24 madalya |
| `../ses/`, `hakem-ses.js` | Hakem, alkış ve tribün kayıtları, hakem sözlerinin yerleri. `cizim/tennis-ses.py` üretir |

- `node test/motor.mjs`, `node test/icerik.mjs`: fizik ve kurallar, bütün içerik. `node test/denge.mjs 10` rakipleri birbirine karşı oynatıp zorluk sırasını ölçer.
- `node --test test/hiz-turu.mjs` tarayıcıdaki hata testleridir (genel kontrolde koşar), `node --test test/tur-tarayici.js` uzun oyun turudur (iki dakika, genel kontrole girmez). İkisi de kurulu Chrome ister.
- Yeni bir üç boyutlu dosya eklenince `index.html`'deki `modulepreload` listesine de yazılır, yoksa açılışta zincirin sonunu bekler.
- `test/oto.js` tarayıcıda maçı kendi kendine oynar, `test/cift.html` iki oyuncuyu yan yana canlı maça sokar, `test/foto.html` kortları tek tek gösterir.
- CSS ya da betik değişince `sh test/surum.sh` bütün `?v=` sayılarını birlikte artırır.
- **Kayıtların kaynağı:** Alkış, BigSoundBank'in 3518, 3521 ve 3523 numaralı "Applause from 40 people" kayıtlarından kesildi (CC0). Hakemin sesi yapay zekâ ile üretildi (Supertonic 3'ün hazır M2 sesi, OpenRAIL-M). Tribünün "ooo" sesi kodla kuruldu. Hakem yalnız kayıttaki sözleri söyler, oyuncu adlarını söylemez.
