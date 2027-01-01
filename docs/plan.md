# Plan: ortak hesap, sonuçlar ve liderlik

## 0. Değişmez kurallar (her görevde geçerli)

1. **Commit ve push atma, dal değiştirme, `main`'e dokunma.** Genel talimatlarında "bitince commit ve push" yazsa bile burada geçerli değildir; commit ve push'u bekçi yapar. `main` canlı siteyi yayınlar.
2. **Canlı Supabase'e hiçbir şey yazma, hesap açma, SQL uygulama, fonksiyon yayınlama.** Denemeler sahte sunucuyla (`test/sahte-supabase.mjs`) ve yerel PGlite ile yapılır. Tarayıcı testlerinde `*.supabase.co` istekleri ve WebSocket bağlantıları kesilir.
3. Bu klasörün dışına yazma. `C:\GitHub\DencoreX\urunler\wordnerd` yalnızca okunur. `C:\GitHub\DencoreX\urunler\housenerd` eski kopyadır, oraya bakma. WordNerd'in kendi reposuna dokunma.
4. Şifre, gizli anahtar, `service_role` anahtarı yazma. İstemcideki `sb_publishable_…` anahtarı zaten herkese açıktır.
5. Lichess ve chess.com yalnızca özellik örneğidir. Kodlarını, taş çizimlerini, seslerini, metinlerini kopyalama. Bütün çizimler bu repoda, elle ya da betikle yapılır.
6. Kontrol komutu (`node kontrol.mjs`) senin işinle ilgisiz bir yerden kırıksa önce onu düzelt, yoksa sonraki bütün görevler takılır. Kontrolü gevşeterek geçirme. Göreve sığmayan işi yarım ve bozuk bırakma: çalışan kısmı bırak, kalanı `docs/devir.md`'ye yaz.
7. (29.12.2026: Deniz'in Supabase erişimi var; veritabanı işleri Emirhan'ı beklemez ama canlıya uygulama Deniz'in onayına bağlıdır, 2. kural sürer.) Emirhan'ın hesabı gereken her şeyi (SQL, fonksiyon yayınlama, canlıda deneme, WordNerd reposu) `docs/emirhan.md`'ye ekle.
8. Verdiğin kararı bu dosyadaki "Karar günlüğü"ne, bulduğun hatayı `docs/hatalar.md`'ye yaz.

## 1. Emirhan'ın listesi (aynen)

- Bütün sitelerdeki ana sayfaya dönme butonunu en sola yasla.
- WordNerd'deki giriş sistemini tüm sitelere uygula: her oyuna ortak hesapla girilsin, oyuncuların verileri tutulsun. Her siteye misafir olarak da girilebilsin.
- Sitelerin temalarına bak. Satranç sitesinde hâlâ WordNerd arka planları var, bu değişmeli.
- Optimize edilecek ne varsa optimize et, bugları bul. Genel olarak siteyi 20-50 kat daha yüksek seviyeye çıkar.
- ChessNerd: yeni, muazzam satranç tahtası ve taş temaları.
- ChessNerd: arkadaş ve profil sistemlerinde maç geçmişleri gözüksün, analiz tahtaları olsun. Lichess örnek alınsın.
- ChessNerd: Klasik ve Koyu Klasik temalarını değiştir, arkada harfler yerine taşlar olsun.
- ChessNerd: rating/elo sistemi ekle, lichess veya chess.com referans alınsın.
- CandyNerd: kayıtlı ve oynayan herkesin kaçıncı levelda olduğu, profillerde eski levelları kaç hareket, kombo, puan ve yıldızla geçtiği gözüksün. Yoksa her bölüm için yıldız sistemi ekle.
- NoWorryNerd: her mini oyunun içeriğine göre leaderboardu olsun.
- BallNerd: yalnızca maç geçmişi tutulsun. Kim yendi gözüksün, tıklanınca hangi topların sokulduğu, kaç vuruş ve kaç faul olduğu görülsün.
- RunNerd: leaderboardda en yüksek skor gözüksün.
- FastNerd: RunNerd ile aynı mantık.
- BlockNerd: leaderboardda bölüm başı yıldız ve hamle, kimin hangi bölümde olduğu gözüksün. Bunlar profilde de olsun.
- FightNerd: leaderboardda gelinen en yüksek seviye ve yapılan build gözüksün.
- TennisNerd: bilgisayara karşı ve 1v1 bütün maç geçmişleri tutulsun. Leaderboardda her modda en çok kazananlar gözüksün.

"20-50 kat" ölçülemediği için her oyuna bir **hata ve hız turu** kondu (bölüm 8).

## 2. Repo hakkında bilinmesi gerekenler

- Düz HTML/CSS/JS, derleme yok. Portal `web/`, oyunlar `oyunlar/<ad>/`, ortak paket `oyunlar/ortak/`. Ayrıntı `README.md`; işe başlamadan ilgili bölümünü oku.
- ChessNerd, CandyNerd, NoWorryNerd, BallNerd, TennisNerd `ortak/js/ekosistem.js` çağırır; RunNerd, FastNerd, BlockNerd, FightNerd ve portal `ortak/js/arkadaslik.js` çağırır. Hepsine gelecek bir şey iki girişten de verilmelidir.
- **WordNerd canlıda `ortak/js/wordnerd.js` dosyasını buradan yükler.** Ortak pakette `.ek-ev.wn`, `arkadaslik.js` ve `pencere.js` davranışını bozma. `wordnerd.js` yeni hesap modülünü yüklemez; WordNerd'in kendi oturumu vardır.
- Dosya değişince `?v=` artmalı: oyunda `sh test/surum.sh`, ortak pakette `sh oyunlar/ortak/test/surum.sh`. Windows'ta `& "C:\Program Files\Git\bin\sh.exe" test/surum.sh`. Yeni ortak dosyaları da bu betiklerin kapsadığını doğrula.
- Kısıtlı oturumda Chrome (`GPU process isn't usable`), localhost ve npm (`EACCES`) çalışmaz. Aynı komutu yükseltilmiş izinle yeniden çalıştır; bu bilgisayarda öyle çalıştığı denendi.
- Metinler iki dillidir: `T('Türkçe', 'English')`. Yazı kısa ve sade olur, uzun tire kullanılmaz.
- Kayıtlar `localStorage`'dadır (`chessnerd-1`, `candynerd-1`…). Var olan kayıtları bozma, sıfırlama ya da yeniden adlandırma; yeni alan eklersen eski kayıtla aç ve dene.
- Silmede, kaydedilmemiş formu kapatmada, üzerine yazmada ve süren maçtan çıkışta onay sorulur (`sor(...)`).

## 3. Hesap kararları

- WordNerd'ün Supabase projesi ve hesapları kullanılır. İki site aynı adreste (`emirhan-ozz.github.io`) olduğu için `localStorage` ortaktır. **Oturum anahtarı `wn_auth`**; birinde giren öbüründe de girmiş olur, çıkan ikisinden de çıkar.
- `supabase-js` WordNerd'dekinin aynısı olmalı (`web/assets/js/vendor/supabase.js`, MIT; `ortak/js/vendor/` içine kopyalanır, lisans notuyla). Kendi istemcimizi yazmıyoruz: yenileme anahtarı iki sitede aynı anda kullanılırsa oturum düşer, kitaplığın sekmeler arası kilidi bunu önler. Aynı ayarlar: `storageKey: 'wn_auth'`, `detectSessionInUrl: false`.
- 223 KB'lık kitaplık **yalnızca gerekince** iner: tarayıcıda `wn_auth` varsa ya da giriş penceresi açılınca. Misafir hiç indirmez.
- WordNerd'ün öteki kayıtlarına uyulur (`boot.js`, `auth.js`): `wn_me` profil özeti (`id,username,role,is_demo,avatar`), `wn_seen` son işlem zamanı, `wn_keep` "Beni hatırla". 30 dakika kuralı aynen uygulanır ve oyun oynarken `wn_seen` tazelenir; yoksa uzun maçtan sonra WordNerd oturumu kapatır.
- Giriş ve kayıt oyunun içinde, pencerede yapılır. Giriş: `signInWithPassword`, e-posta `<ad>@users.wordnerd.local`. Kayıt: var olan `register` Edge Function'ı; dönen kurtarma kodu bir kez gösterilir ve "Kaydettim" denmeden pencere kapanmaz. "Şifremi unuttum" ve hesap ayarları WordNerd sayfalarına bağlantıdır.
- Yönetici hesabı oyunlarda sıradan üye gibi davranır.
- **Misafir** bu bilgisayarda oynayan, hesabı olmayan kişidir; sunucuda misafir hesabı açılmaz. İlk açılışta kapı gibi duran bir giriş ekranı yoktur: oyun hemen açılır, üst menüde "Giriş yap" düğmesi durur, pencerede "Misafir olarak devam et" vardır. WordNerd'de misafir oturumu (`role = 'guest'`) açıksa burada da misafir sayılır.
- Misafirin sonuçları yalnızca bu tarayıcıda durur. Sonradan giriş yapınca **liderliğe gönderilmez** (sunucu görmediği sonuca güvenemez); profilinde "bu tarayıcıda" bölümünde görünür.
- Giriş yapınca oyuncunun görünen adı kullanıcı adıdır.
- **İlerleme hesaba bağlanır** (bölüm kilitleri, para, kıyafet): tablo `hn_kayit`, yalnızca sahibi okur ve yazar. Sıralamada asla kullanılmaz. Tarayıcıda ve hesapta iki farklı kayıt varsa sessizce üstüne yazılmaz: ikisinin özeti gösterilip sorulur. Aynı tarayıcıda başka hesaba geçilince önceki kayıt silinmez, sahibinin adıyla saklanır.

## 4. SQL ve güven kuralları

- Dosyalar `supabase/migrations/20261227HHMMSS_hn_<konu>.sql`. Veritabanı WordNerd'ünkidir: bütün tablo ve public fonksiyon adları `hn_` ile başlar. WordNerd'ün tablo, fonksiyon, tetikleyici ve policy'leri değiştirilmez; yalnızca `public.profiles`, `public.follows`, `public.take_attempt`, `auth.uid()` kullanılır.
- İç fonksiyonlar `hn` şemasında durur. `private` şemasına koyma: WordNerd'ün migration'ları oradaki yetkileri topluca geri alıyor.
- Dosyalar tek tek, sırayla ve yeniden çalıştırılınca zarar vermeyecek biçimde yazılır. Silen ya da WordNerd verisini değiştiren satır olmaz.
- Her tabloda RLS açık. `anon` ve `authenticated` hiçbir `hn_` tablosuna yazamaz; yazma yalnızca `security definer` RPC ya da Edge Function (`service_role`) ile. Her fonksiyonda `set search_path = ''`. Yeni fonksiyonlara `execute` kendiliğinden verilmez, açıkça ver.
- Misafir (`profiles.role = 'guest'`) sonuç yazamaz. Hesap silinince verisi de silinir (`on delete cascade`).
- **Tarayıcıdan gelen skor olduğu gibi kabul edilmez.** Üç düzey vardır ve her sonuç hangisiyle kabul edildiğini taşır:
  1. `tekrar`: tohum sunucudan gelir, istemci hamle/girdi kaydını yollar, Edge Function oyunun kendi `motor.js` dosyasıyla yeniden oynatıp skoru **kendisi** hesaplar. BlockNerd, CandyNerd, RunNerd, FastNerd.
  2. `iki_taraf`: 1v1 maçta iki oyuncu da aynı sonucu bildirirse sayılır; uyuşmazsa "anlaşmazlık" olur ve sıralamaya girmez. BallNerd ve TennisNerd canlı maçları. Satrançta bundan fazlası var: her hamleyi sunucu denetler (bölüm 6).
  3. `sinir`: tekrar oynatılamayan oyunda tek kullanımlık bilet (`hn_basla`), sunucunun ölçtüğü süre, o sürede ulaşılabilecek en yüksek puan ve hız sınırı. NoWorryNerd, FightNerd, bilgisayara karşı maçlar. Bu düzey hileyi zorlaştırır, bütünüyle önlemez; arayüzde ve README'de olduğundan güçlü gösterilmez.
- Tekrar oynatma fonksiyonu yayınlanmamışsa o oyunların sonuçları "doğrulama bekliyor" kalır, sıralamaya girmez.
- **SQL uygulanmadan da her şey çalışır.** RPC yoksa (404, `PGRST202`), ağ yoksa ya da oturum yoksa oyun hata göstermez; sonuç yerelde durur, sıralama ekranı "Sıralama henüz açılmadı" der ve bu tarayıcıdaki sonuçları gösterir.
- Testler: `supabase/test/calistir.mjs`, PGlite ile (`@electric-sql/pglite`, Apache-2.0, yalnızca geliştirme bağımlılığı). Zemin olarak `auth.users`, `auth.uid()`, roller ve WordNerd'den kullanılan üç nesnenin küçük bir taklidi kurulur. Her tablo ve RPC için `anon`, misafir, üye ve başka üye denenir.
- Edge Function'ların mantığı düz `.js` dosyasında durur ki Node'da denensin; `index.ts` yalnızca ince bir kabuktur. Oyun motorları `supabase/functions/_shared/motor/` içine betikle kopyalanır (`?v=` ekleri silinir); test, kopyanın kaynakla aynı olduğunu denetler.

## 5. Ortak sonuç, sıralama ve profil

- `ortak/js/hesap.js` oturum, `hesap-ekran.js` pencere ve düğme, `sonuc.js` yerel geçmiş ve gönderme kuyruğu, `siralama.js` sıralama, `profil.js` profil. Hepsi gerekince yüklenir.
- Yerel geçmiş IndexedDB'de (`nerd-sonuc`) durur, çünkü `localStorage` bütün siteler için toplam 5 MB'tır ve "bütün maçlar" oraya sığmaz. Açılamazsa bellekte tutulur, oyun durmaz.
- Bir sonuç: `{ id, oyun, mod, t, sahip, rakip, sonuc, puan, ayrinti, durum }`. `ayrinti` oyuna özeldir ve küçüktür.
- Oyundaki "her şeyi sil" düğmesi o oyunun yerel geçmişini de siler ve bunu onay metninde söyler.
- Sayfalar her oyunda aynı yoldadır: `#/siralama` ve `#/profil/<kullanıcı>` (boşsa kendi profilin). Görünüş oyunun renklerini alır.
- Sıralamada "Herkes / Takip ettiklerim" ve gerekiyorsa mod seçimi olur; kendi sıran ilk sayfada değilse altta ayrıca görünür. Takip WordNerd'ün `follows` tablosundan okunur.
- Arkadaş listesi hesapsız çalışmayı sürdürür. Arkadaş penceresinde her arkadaşın yanında "Maçlar" olur: onunla yerelde oynananlar ve hesabı biliniyorsa profili.

## 6. ChessNerd kararları

- Rating **Glicko-2** (yayımlanmış açık yöntem). Başlangıç 1500, sapma 350, oynaklık 0,06; sapma 110'un üstündeyse yanında "?" görünür. Türler ayrı: Bullet, Blitz, Hızlı, Klasik (`rakipler.js` `sureAdi`). Süresiz oyun puansızdır.
- Yalnızca iki üyenin canlı oyunu puanlıdır ve oyun başlamadan iki taraf da "Puanlı"yı görür. Nerdy'ye karşı, aynı ekranda ve misafirle oynanan oyun puansızdır.
- Rating'i tarayıcı hesaplamaz. Puanlı oyunda hamleler anlık kanala ek olarak `hn-satranc` Edge Function'ına gider; sunucu `satranc.js` ile hamlenin kurala uygunluğunu, sırayı ve saati denetler, sonucu (mat, pat, tekrar, süre, terk, anlaşma) kendisi bulur ve iki rating'i tek işlemde günceller. Fonksiyon yayında değilse "Puanlı" seçeneği kapalı görünür.
- Bulmaca puanı (`D.bulmaca.puan`) yereldir ve ayrı kalır.
- Analiz için **dışarıdan motor eklenmiyor**: Stockfish GPL-3'tür ve bütün siteyi etkiler. Kendi motorumuz (`motor.js`, işçi parçacığında) geliştirilir. Yine de motor eklenirse adı, sürümü ve lisansı buraya yazılır.
- "Harf" taş takımı seçenek olarak kalır, seçmiş olanın ayarı bozulmasın; arka planlardaki harfler kalkar.

## 7. NoWorryNerd ölçüleri

Her mini oyunun ölçüsü `oyunlar.js` içinde yeni `tablo` alanında durur: `{ olcu, yon, tavan, azSure }`. Puanlı oyunlarda en yüksek puan; `mutfak` bulunan tarif (en çok 54), eşitlikte önce bitiren; `cay` toplam çay, büyük sayılar kısaltılarak; `dugme` puan; `zar` en yüksek puan ve kazanma sayısı; `kule` kat sayısı da; `yagmur` ve `sise` kelime sayısı da; `koro` tur da gösterilir. `tavan` ve `azSure` motorun gerçek kurallarından hesaplanır, uydurulmaz; hesabı yorumda yazar.

## 8. Hata ve hız turu nasıl yapılır

1. Oyunu masaüstünde ve telefonda baştan sona gerçekten oyna (`test/surucu.js` ya da CDP ile). Yarıda çıkma, geri tuşu, sayfa yenileme, bozuk kayıt, dil ve tema değiştirme, sekmeyi arkaya alma, ekranı döndürme, ağ kesilmesi, uzun oyunda bellek de denensin.
2. En az üç gerçek hata ara. Bulunamazsa hata uydurma, neyin denendiğini yaz.
3. Önce ölç: açılıştaki istek sayısı, inen KB, ilk çizim süresi, oyun sırasında kare süresi (ortalama ve en kötü %1). En pahalı bir iki şeyi düzelt, aynı yöntemle yeniden ölç.
4. `docs/hatalar.md`'ye oyun başlığı altında yaz: **Hata** (nasıl tekrarlanır), **Kanıt** (konsol çıktısı, ölçüm ya da düzeltmeden önce kalan test), **Düzeltme** (dosya ve ne değişti), **Hız** (önce / sonra sayıları). Tekrarlanabilen hataya test ekle.
5. Hızlandırırken görünüşü ve oynanışı bozma.

## 9. Karar günlüğü

- 30.12.2026. Yönetim panelinin kodu ve stili yalnız yöneticide iner (`web/assets/js/arkadas.js`). Yetki yine sunucudadır; bu yalnız indirme kazancıdır.

- 30.12.2026. Ortak maskot (`ortak/js/nerdy.js`) bilgisayarda duran 30, hareket eden 60-80 kare çizilir, ekranın Hz'ine bağlı değildir. Telefon sınırları (15 ve 30) değişmedi.

- 30.12.2026. Geri tuşu için pencerelere geçmiş adımı eklenmedi: oyuna geçişte boş adım bırakırdı. Pencere, geri tuşu adresi değiştirdiyse kapanır.

- 29.12.2026. TennisNerd canlı maçta karşının sonucu 5 saniye gelmezse sayı kimseye yazılmadan yeniden oynanır. Kopan ya da sayfayı yenileyen kişi sayı kaybetmez; bunun karşılığında kaybedeceği sayıda yenileyen de o sayıyı yeniden oynatabilir. Sayıyı kalan kişiye yazmak, ağı zayıf oyuncuyu cezalandırırdı.

- 29.12.2026. TennisNerd'in uzun oyun turu `test/tur-tarayici.js`'tedir ve genel kontrole girmez (yaklaşık iki dakika). Hata testleri `test/hiz-turu.mjs`'te, genel kontrolde koşar.

- 29.12.2026 TennisNerd sıralaması. Tenis ve masa tenisi ayrı tutulur. Her sporda aynı iki hesabın İstanbul takvim gününde iki tarafça aynı sonuçla onaylanan ilk 3 maçı sayılır. Odayı kuran değişse veya araya başka rakip girse de sınır değişmez. Üç maç bir seri oynamaya izin verirken tekrarlı galibiyetleri sınırlar. Fazlası geçmişte kalır. Aynı ekranda iki hesap doğrulanamadığı için maç yereldir. Bilgisayara karşı üyenin biletli tur, serbest ve kupa maçları sayılır. Dönemdeki galibiyet sayısı belirleyicidir. Eşitlikte bu sayıya önce ulaşan üsttedir. Oran, sayılan maçlar içindeki galibiyet yüzdesidir.

- 29.12.2026. Huni sayacında "ilk tur bitti" tarayıcı ve oyun başına günün ilk biten turudur. Destekleyen tarayıcılarda Web Locks aynı oyunun sekmelerini sıraya alır. "Ertesi gün döndü", son açılışı dün olan tarayıcının bugünkü ilk açılışıdır. Yarıda bırakılan tur sayılmaz (FightNerd'de "bırak", CandyNerd'de baştan başlatma). Portal ve WordNerd sayılmaz. Depoda gizlilik metni yoktu. Tek cümle portalın alt bilgisine eklendi.

- 29.12.2026. CandyNerd Telaş eksik hamle testi gerçek biletin tohumunu karşılaştırdıktan sonra test tablosunda 42 tohumunu kullanır.

- 29.12.2026. Dört tekrar motorunda süre dolduğunda boş sonuç kalıcı ret sayılmaz. Doğrulama beklemede kalır, istemci 503 sonrası tekrar deneyebilir.

- 29.12.2026. WordNerd ortak tablolarını her migration turunda nesne kimliği, yetki ve örnek kayıtlarla karşılaştırıyoruz. Taşımadan sonra eski adları taşıyan görünümlerin çağıran rolün yetkilerini kullandığını ayrıca denetliyoruz.

- 29.12.2026. BlockNerd sonsuz tekrar testinde her biletin dönen tohumu veritabanıyla karşılaştırılır. Ardından test veritabanında aynı 23 oyun için sabit tohumlar kullanılır. Biletlerin rastgeleliği ayrı bilet testinde sınanır.
- 29.12.2026. Katalog testi RLS hedef rollerini ve okuma koşullarını iki turda karşılaştırır. Satranç hamlelerinin görünürlüğü bağlı oyunun RLS kuralına dayanır.
- 29.12.2026. Taşımadan önceki SQL dosyaları ve taşıma, tamamlanmış taşımanın kalıcı işareti olan `nerdhouse.tasima_islev` varsa geri döner. İki düzen ayrı boş zeminlerde, test görünümleri olmadan iki tur sınanır. Sayaç kilidi yalnız HouseNerd çağrılarına uygulanır.

- 28.12.2026 FastNerd: yarıda bırakılan sürüş (geri, menü, yenileme) kazandıklarıyla kayda geçer, arkadaş yarışı "bitti" sayılmaz. Sürüş sürerken ayarlardan dil değiştirilmez (sürüşü baştan kuruyordu).

- 28.12.2026 FastNerd sıralamasında beş sürüş biçimi ayrı. İlk bitişe kadarki puandan kalıcı görev ve araba çarpanları çıkarılır. Motor, direksiyon ve güç kademeleri sınırları içinde, arabanın sürüş özellikleri ve geçici çarpanlarla birlikte yeniden oynatılır. Günün Yolu biletin Türkiye gününden kurulur ve ilk üç bilet sayılır. Profil her modun en iyi beş doğrulanmış sürüşünü gösterir.

- 28.12.2026: RunNerd hata turu. Yarıştan ayrılırken koşunun son tam puanı sonuç ekranıyla aynı şekilde kaydedilir ve RunNerd tek onay açar. Tarayıcı parkuru gerideki rota işaretlerini bırakır. Fizik ve sunucu tekrar sürümü değişmez.

- 28.12.2026: Yönetimden gizlenen NerdHouse sonucu `gizli` durumunu alır. Sıralamalar onaylı sonuçları saymayı sürdürür. İlerleme sıfırlaması seçilen oyunun bulut kaydına boş ilerleme yazar ve önceki tam kaydı işlem günlüğünde tutar. Ortak kullanıcı adı WordNerd'ün mevcut `rename_user` işleviyle değiştirilir.

- 28.12.2026: Oyuncu yönetiminde ilerleme düzenlemesi ve geri alma kayıt sürümünü artırır. Oyun istemcisi yönetim sürümünü alırken çakışan yerel ilerlemeyi yedekler. Sonuç ve maç düzenlemesi okunan satırı beklenen değer olarak alır. Maçta ortak maç ayrıntısı ve puanlı satranç bitiş nedeni düzenlenebilir. Galip ve Glicko-2 geçmişi oyun akışından gelir.

- ChessNerd hız turu: ortak maskot döngüsü (`ortak/js/nerdy.js`) bu görevde değiştirilmedi; dokuz oyunu etkilediği için portal ve ortak paket turuna bırakıldı (30.12.2026'da yapıldı). Günün bulmacasında sayfadan çıkınca bulmaca baştan oynanır ama harcanan canlar ve ipucu kalır.

- 27.12.2026: İlk tekrar doğrulaması BlockNerd Sonsuz. Güçler sabit başlangıç envanteri ve tohuma bağlı çizgi ödülleriyle yürür. Ek şans seçimi de tohumla tekrarlanır. Biletin oyun süresi 24 saat, hamle kaydı en çok 2048 eylem. Kuyruk `hn_bitir` ile kaydı oluşturup `hn-dogrula` ile devam eder. Kurallara uygun alternatif bir hamle dizisi de aynı puanı üretebilir. Doğrulama, kaydın bu biletle kurulmuş oyunda kurallara uygun tamamlanıp puanı ürettiğini gösterir.

- 27.12.2026: Oyun kuralları herkese açık. Sonucun tam satırı ve bilet yalnızca sahibine, maç katılan üyelere, ham maç bildirimi yalnızca gönderen üyeye görünür. Genel sıralama ve profil alanları okuma RPC'lerinden dönecek. Sonuç tabloları migration'ı mod satırı eklemez. Ölçü ve eşikler ilgili oyun görevlerinde motorun kurallarından çıkarılır.

- 27.12.2026: İlerleme üst sınırı her üye ve oyun için 512 KiB (JSONB'nin metin biçimi). RPC'lerde `p_sahip` oturumla karşılaştırılır. Sürüm 0 ilk yazmadır. Aynı sürümün yerelde değişmesi çevrimdışı ilerleme sayılır. Farklı sürümde farklı ilerleme varsa seçim sorulur.
- 27.12.2026: Eski `<oyun>-1` misafire aittir. İlk üye bir kopyayla başlar. Her üyenin adı, ilerlemesi ve sürümü `:uye:<id>` ekli anahtarda durur. Hesaptaki seçilirse eski yerel ilerleme `:yedek:<zaman>` ekiyle korunur. Dil, takma ad ve cihaz ayarları ortak kalır. ChessNerd bulmacaları ve canlı oda kimlikleri hesaba gönderilmez. Üye ilerlemesini silme onayı, bağlantı geldiğinde hesaba da yansıyacak sıfırlamayı belirtir.

- 27.12.2026: Ortak menü `hesap-menu.js` ile gelir. Pencere ilk tıklamada, `hesap.js` ilk tıklamada ya da kayıtlı oturum görülünce yüklenir. Misafir olarak devam edilirse Supabase kitaplığı inmez. Hesap adı arkadaşlara gösterilirken yerel takma ad korunur.

- 27.12.2026: İşi önce Codex yapar; limite takılınca görevi Claude (Sonnet) devralır, bekçi yarım saatte bir Codex'i yeniden dener (`ekip.json` `isciler`). İlk karar "yalnızca Codex" idi, Deniz gece 02:50'de değiştirdi.
- 27.12.2026: Tur süresi 90 dakika. Kontrol komutu bekçide en çok 10 dakika sürebilir; hedef 2 dakikanın altı.
- 27.12.2026: Kontrol, istenenlere ek olarak oyunların birim testlerini de çalıştırır (hepsi birkaç saniye).
- 27.12.2026: `three.js` (MIT) CDN yerine repodan yüklenecek; CDN'e ulaşılamayınca FightNerd ve TennisNerd hiç açılmıyor.
- 27.12.2026: Klasik temaların deseni ortak CSS'teki `--klasik-desen` değişkeninden gelir. SVG yolu ortak CSS dosyasına göre yazılır. ChessNerd mevcut taş desenini aynı değişkene bağlar.
- 27.12.2026: Dokulu ChessNerd tahtaları betikle üretilen durağan SVG'dir (SVG süzgeci yok). Son hamle, şah ve hedef işaretlerine eklenen kenar bütün tahtalarda geçerlidir. Renk körü modu ChessNerd ayarından da açılır, WordNerd'ün kaydına yazmaz.
- 27.12.2026: Yeni taş takımları (Turnuva, Cam, Ahşap oyma, Piksel) kodla çizilen SVG'dir. Koyu taşlarda kenarın dışında açık bir hâle vardır; denetim her dokulu tahtada dolgu ya da kenar için en az 3:1 ister. Varsayılan takım Canlı kalır.
- 27.12.2026: Bölüm 3'teki "kitaplığın sekmeler arası kilidi" supabase-js 2.121'de artık varsayılan değil (istemci kilitsiz çalışır). WordNerd de kilit vermediği için biz de vermedik: iki sekme aynı anda yenilerse iki istek gider, oturumu sunucunun yenileme anahtarını yeniden kullanma süresi (Supabase'de varsayılan 10 sn) korur.
- 27.12.2026: `hesap.js` oturumu yalnızca sunucu reddederse kapatır (401 ya da `err_session`). Üyeyken gelen 42501, WordNerd'den farklı olarak `yetki` hatasıdır: bizim SQL'deki bir yetki eksiği oyuncuyu iki siteden birden atmasın.
- 27.12.2026: Codex ve Claude ikisi de limitteyken görevi Gemini 4 Neon yapar (high, `[zor]` görevde xhigh). Erişilebilen Gemini modelleri içinde kodlama ölçümünde en yükseği (AA Coding Agent Index: xhigh %58,8; Carbon high %55,5) ve denememizde Carbon'dan 2,5 kat hızlıydı. Yalnızca sandbox içinde ve bu klasörde çalışır; repo dışı dosya isteyen görevler Codex ve Claude'a kalır.
- 27.12.2026: Maçı kuranın hesabı silinince rakibin maçı ve sonucu silinmez: `hn_mac.kuran` boşalır. Tarafı ve kurucusu kalmayan maç silinir.

- 27.12.2026: `hn_basla(oyun, mod, sahip)` 24 saatlik bilet ve 32 bitlik tohum verir (üye başına dakikada 30, günde 1000). `hn_bitir(bilet, puan, ayrinti)` dakikada 30 istek alır. Retler `{ok:false, error}` döner (`err_rate_limit`, `err_bad_request`, `err_bilet`, `err_score`, `err_too_fast`, `err_detail`), yetki retleri 42501. Puan, süre ya da ayrıntı reddinde bilet harcanmış kalır; hız sınırında harcanmaz. Mod satırına `puan_hizi` (saniyede en çok puan) ve `ayrinti_sinir` (varsayılan 4096 bayt) eklendi. Ayrıntı en çok 32 alanlı bir nesnedir, alan adları küçük harf, rakam ve alt çizgidir.
- 27.12.2026: Maç kodu `hn_mac.id` (rastgele UUID). Katılım açılıştan sonra 1 saat, ilk bildirim katılımdan sonra 1 gün geçerli. Bildirim `p_kazanan` (1, 2, beraberlik 0) ve `p_ayrinti`; ikisi birebir aynıysa `onayli` ve iki `hn_sonuc` satırı (puan 1 / 0 / 0.5), değilse `anlasmazlik`. Bildirim değiştirilemez (`err_degisti`), aynısı yinelenebilir. İlk bildirimden 15 dakika sonra `tek_tarafli` olur; zamanlanmış görev olmadığı için üyenin maçları maç RPC'leri çağrıldıkça kapanır. Anlaşmazlık ve tek taraflı maçın `hn_sonuc` satırı yoktur. Sınırlar: dakikada 10 (günde 500) açma, 30 katılma, 30 bildirme.
- 27.12.2026: Okuma RPC'leri `hn_siralama(oyun, mod, dönem, kapsam, sayfa, boyut)`, `hn_profil(ad)` ve `hn_gecmis(ad, oyun, sayfa, boyut)`. Üçü de girişsiz okunur (`ad` boşsa kendi profilin); takip kapsamı üyelik ister. Dönemler `gun`, `hafta`, `ay`, `tum`, Europe/Istanbul takvimine göre. Sıralamada oyuncu başına bir satır vardır: en iyi sonuç; `iki_taraf` ya da `birlesim = 'galibiyet'` modlarında galibiyet (puan = 1) sayısı. Ayrıntıdan yalnızca mod satırının `goster` alanları döner. Başkasının geçmişinde yalnızca onaylı sonuç ve maçlar görünür.

- 27.12.2026: Yerel geçmiş `sonuc.js`. Bilet bitişten önce gelmediyse ya da oyun tohumu beklemeden kurulduysa (`tohumAl()` null) sonuç yalnızca yereldir. Kuyruk yalnızca sahibinin oturumunda, sekmeler arası kilitle gider. "Her şeyi sil" ilerlemeyle aynı kapsamdadır: o oyunda şimdiki oyuncunun (üye ya da misafir) yerel geçmişi silinir, ötekilerinki kalır; sunucudaki sonuçlar silinmez.

- 27.12.2026: Ortak sıralama sayfası `ortak/js/siralama.js`. BallNerd menüsü `#/gecmis` yolundaki yerel Maç geçmişi sayfasına bağlanır. Eski `#/siralama` adresi `#/gecmis` yoluna döner. Geçmiş 25 maçlık sayfalara ayrılır. Profildeki tarayıcı ve hesap kayıtları ile arkadaş penceresindeki eşleşen BallNerd kayıtları aynı açılır maç kartını kullanır. Mod kimlikleri: chessnerd `bullet, blitz, hizli, klasik`; candynerd `bolum, telas`; noworrynerd oyun kimlikleri; runnerd `kosu, gunluk`; fastnerd `sonsuz, ters, tur, sure, gunluk`; blocknerd `bolum, sonsuz`; fightnerd `kosu, gunluk`; tennisnerd `tenis-bot, tenis-mac, masa-bot, masa-mac`. Sıralamayı açan misafir de sunucuya sorduğu için supabase-js'i indirir (bölüm 3'teki "misafir hiç indirmez" bu sayfa için geçerli değil).
- 28.12.2026: TennisNerd maç geçmişi. "Serbest" maç, turda daha önce yenilmiş rakiple oynanan maçtır (ayrı bir serbest maç modu yok); antrenman ve günün antrenmanı maç sayılmaz. Aynı ekran maçında kimin kazandığı "senin" sayılmaz, soldaki oyuncu rakip adıdır (arkadaşın ekranında eşleşsin diye). Canlı maçta sayılar ve süre kuranınkidir.

- 27.12.2026: Ortak profil `hn_profil` ve `hn_gecmis` verilerini oyun başına gösterir. Üyenin başka bir oyuncuyu takip edip etmediği WordNerd'ün `get_profile.followed` alanından okunur. Avatar çizimi WordNerd'ün `web/assets/js/avatar.js` dosyasından alınır ve avatarı olan profil açılınca yüklenir. Misafir kendi profilini sunucuya sormadan açar. Kendi profilindeki yerel bölüm misafir kayıtlarını, açık hesabın kayıtlarını ve varsa eski satranç defterini gösterir. Arkadaş maçlarında paylaşılmış hesap adı ve kayıtlı rakip kimliği kullanılır. Yalnızca adla tutulmuş eski sonuçlar takma adla eşleştirilir.

- 27.12.2026: ChessNerd’in arşiv kimliği hesap ve oyun kimliğinden oluşur. Eski defter içe alınırken aynı kimlik yeniden yazılmaz, üyenin misafirden kopyalanan oyunu tek satırda görünür. Aynı ekran oyununda beraberlik ya da kazanan renk gösterilir. Yalnızca iki üyenin canlı maçı `canli` modunda iki taraflı bildirilir. Bu mod geçmiş ve profil içindir. Yerel süre oyun açılışından bitişine kadar geçen zamandır, eski kayıtlarda ve sunucu kartında varsa saat ayarı gösterilir.

- 27.12.2026: ChessNerd analizinde canlı motor 1–3 yol için 4 saniyeye kadar arar. Hızlı grafik seçili dalda eksik konum başına 12.000 düğüm, bilgisayar incelemesi ana yolda 220.000 düğüm kullanır. Tehdit, şah altında veya bitmiş oyunda sunulmaz. Rakibin varsayımsal hamlesi için geçerken alma hakkı kaldırılır. Bu puan grafiğe işlenmez. Konum bağlantısı yalnız seçili FEN ve yönü, PGN bütün ağacı ve kullanıcının notlarını taşır. Değiştirilmiş ana yolun incelemesi kayıtlı maçın isabetini değiştirmez.

- 27.12.2026: Oyun incelemesi. Sınıflar kazanma ihtimalindeki düşüşe göre (6 eksik, 11 hata, 19 büyük hata yüzde puanı); motorun ilk önerisi "en iyi". Sonuçlar `chessnerd-inceleme` IndexedDB deposunda hesap, başlangıç konumu ve hamle dizisiyle saklanır; 200 oyunluk kayda ve hesap eşitlemesine girmez.

- 27.12.2026: Rating SQL'i (`20261227040700_hn_satranc.sql`). Her puanlı oyun kendi başına bir Glicko-2 dönemidir (tau 0,5); iki taraf da oyun öncesi değerlerle hesaplanır. Oyunsuz geçen süre sapmayı ayrıca büyütür (dönem 403056 sn: 60'lık sapma bir yılda 110 olur, üst sınır 350). İki taraf da en az bir hamle yapmadıysa (`hamle_sayisi < 2`) ya da oyunculardan biri silinmiş veya misafirse oyun rating'e işlenmez. `hn_rating` ve `hn_rating_gecmis` herkese okunur; `service_role` de doğrudan yazamaz, tek yol `hn_satranc_rating(oyun)`. Oyun ve hamleleri yalnız katılan üyeler okur.

- 27.12.2026: `hn-satranc` istekleri `ac, katil, hamle, terk, teklif, sure` (biçimi `hn-satranc/oyun.js` başında). Saatler iki taraf da ilk hamlesini yapınca işler, artış ondan sonra eklenir (canlı ekranla aynı). İlk hamleler için taraf başına 60 sn, katılım için 1 saat; dolarsa oyun `iptal`. İkiden az yarım hamlede terk de `iptal`. Süre bitince karşıda yalnız şah varsa berabere. Hamle beraberlik teklifini düşürür; karşılıklı teklif anlaşmadır. Zamanlanmış görev yoktur: süresi dolan ya da rating'i yarım kalan oyun, o oyuna gelen istekte veya üyenin sonraki açma/katılma isteğinde kapanır. Oyun ve hamle `hn_satranc_yaz` ile tek işlemde, `surum` tutuyorsa yazılır. Ağ gecikmesi için saat telafisi yoktur.

- 27.12.2026: Puanlı oyunun istemcisi (`puanli.js`). Puanlı/Puansız oda kurarken ve bekleme ekranında seçilir; üye değilse, süre yoksa ya da fonksiyon/SQL yoksa kapalıdır ve oda puansız başlar. Arkadaş puanlı odaya gelince oyun kendiliğinden başlamaz: "Puanlı oyun" ekranında iki rating'i görüp katılır. Üye olmayan ya da istemeyen puansız isteyebilir, kuran onaylar. Puanlı oyunda hamle önce sunucuya gider, kabul edilince rakibe kanaldan duyurulur; sonuç, süre, terk ve beraberlik yalnızca sunucudan gelir. Oyun sayfa yenilenince, bağlantı gelince ve 9 saniyede bir sunucuyla eşitlenir. Rövanş yeni bir puanlı oyundur. Rating sıralaması `hn_rating_siralama`'dan gelir, dönem seçimi yoktur.

- 27.12.2026: CandyNerd bölüm kaydı `{ y, p, h, k }`. Saklanan hamle ve kombo en yüksek puanlı geçişindir (puan eşitse az hamleli), yıldız ayrıca en iyisidir. "Kombo" en uzun zincirdir (dalga sayısı). Yerel bölüm listesi profilde yalnız sahibine görünür.

- 27.12.2026: CandyNerd sıralaması. `hn_oyun` `candynerd/bolum` satırında **puan bölüm numarasıdır**, bölümün puanı `ayrinti.skor`. Bölüm sıralaması `hn_candy_siralama` (en ileri bölüm, bölüm başı en iyi yıldızların toplamı; dönem seçimi yok), liste `hn_candy_bolumler`, Telaş ortak `hn_siralama`. Şart SQL'dedir: n. bölüm ancak n-1 onaylıysa onaylanır, yoksa `reddedildi`. Daha önce yerelde geçilen bölümler ve misafir oyunları sayılmaz; üye 1. bölümden yeniden geçer. Kuyrukta `sirali` sonuçlar öncekinin doğrulaması bitmeden gönderilmez. İkram geçiş başına bir, alet en çok 30, hamle en çok 1000. Telaş'ta süre yeniden oynatılamaz: yalnız en az 90 sn geçmiş olması aranır. Arkadaş yarışı ve Günün Tepsisi tohumu koddan/tarihten gelir, sıralamaya girmez. `motor.js`'te `Math.hypot` yerine `Math.sqrt` (tarayıcılar arası aynı sıra).

- 27.12.2026: NoWorryNerd ölçüleri. Her mini oyunun `tablo` alanı `oyunlar.js`'tedir, `hn_oyun` satırlarını `supabase/noworry-uret.mjs` üretir (migration elle düzeltilmez). Kuralda sınırı olmayan oyunlarda (sinek, koro, şişe, kule, pıt pıt, yağmur, hesap, mağara, çay) tavan açıkça seçilmiş cömert bir sınırdır, hesabı yorumdadır; `puan_hizi` verilmedi. Birikimli oyunların (mutfak, demli, düğme) en az süresi 0'dır ve sonuç, bitmeden çıkılınca da o oturumda ilerleme varsa yazılır. Zarda kazanma sayısı tarayıcıdan sayılmaz: `hn_noworry_zar` onaylı sonuçlardan bütün zamanlar toplamını ekler.

- 27.12.2026: NoWorryNerd sıralama ekranları. Oyun girişi ve sonundaki ilk beş bütün zamanlar, herkes listesidir; misafir de sunucuya sorar (oyun sayfasında da supabase-js iner). Sunucu kapalı ya da ulaşılamazsa bu tarayıcıdaki ilk beş gösterilir. Süren oyunlar (Demli, Düğme, Mutfak) ara durumu 2 dakikada bir, duraklatınca ve sekme arkaya gidince (en az 30 sn arayla) ve çıkınca yazar; yalnız o oturumda ilerleme varsa ve sunucuya en son giden değer (`D.ara`) geçildiyse.

- 27.12.2026: NoWorryNerd hata turu. Günün Üçlüsü'nde hak oyun başladığı anda (geri sayım bitince) harcanır; yarıda kalan tur o anki puanla Üçlü'ye yazılır, genel rekora ve sıralamaya girmez. CandyNerd'deki gibi kaldığı yerden sürdürmek 18 ayrı oyun durumunu saklamayı gerektirirdi. Geri oku yalnız kaydı saklanmayan oyunlarda ve Günün Üçlüsü'nde sorar.

- 27.12.2026: NoWorryNerd yarışında oynanmaya başlanmış turdan çıkış o anki puanı, sıfır dahil, yarış sonucu olarak kaydeder. Tamamlanmış yarış adresi puan çubuğunu açar. Geçerli davet yoksa adres adaya döner.

- 27.12.2026: BallNerd maçları bitince aynı kimlikle ortak geçmişe yazılır. Kural motoru her oyuncunun cebe giren numaralı toplarını ve sayılan toplarını ayrı sırada saklar. Yerel süre, açılıştan sonucun işlenmesine kadar geçen zamandır ve ara verilirse de işler. Canlı süre, oda başlangıcından son vuruşa kadardır ve iki taraf da son vuruştaki süreyi bildirir. Canlı 8 Top ve 9 Top sıralamasız `canli-8` ve `canli-9` modlarıdır. Eksik son vuruş alınıp yargılanabiliyorsa iki taraf da bildirir. Yalnız bitmiş durum görüntüsünü alan oyuncu sonucu tarayıcı geçmişinde görür.
- 27.12.2026: Tam kontrol 4-5 dakika sürüyor; "hedef 2 dakikanın altı" artık tutmuyor. Genel sınır 145 sn yerine 480 sn (bekçinin 10 dakikasının altında). Süreye duyarlı `test/*.mjs` tarayıcı testleri sayfa taramasından sonra tek tek koşar. Test sınırı (25 sn) ve denetimlerin hiçbiri gevşetilmedi.

- 27.12.2026: RunNerd sıralaması. **Kalıcı çarpan sıralama puanından çıkarıldı** (`motor.js` `ham`). **Güç yükseltmeleri sunucuda 0-4 ile sınırlandı**: süreleri koşunun akışını değiştirdiği için kayıttan çıkarılamaz; sunucu satın alınıp alınmadığını bilmez. Sıralamaya ilk düşüşe (ya da koşunun bırakıldığı ana) kadarki puan gider, gecikme cezasıyla (tarayıcıdaki simit) sürdürülen kısım sayılmaz. Girdi kaydı "adım farkı + tuş" dizisidir, en çok 30 dakika. Koşu, biletten beri geçen süreden uzun olamaz. Günün Koşusu yükseltmesizdir, tohum biletin Türkiye gününden çıkar, günde ilk üç bilet sayılır, sonuç biletin gününe yazılır; tohum herkese açık olduğu için hesapsız alıştırma engellenemez. Yarış, meydan okuma ve ders koşusu sıralamaya girmez. `parkur.js`te `Math.exp` yerine dört işlemli `us` (tarayıcılar arası aynı sonuç).

- 28.12.2026: BlockNerd sıralaması. Bölümde "önceki bölüm doğrulanmış olmalı" şartı (CandyNerd'deki) yok: oyun iki bölüm atlatıyor ve eski ilerlemeler sunucuda kayıtlı değil, şart konsa mevcut oyuncuların hiçbir sonucu kabul edilmezdi. Genel sıra en ileri doğrulanmış bölüme, sonra toplam yıldıza göre. Bölüm sırası yıldız, hamle, harcanan güç, tarih. Güç envanteri istemcinin söylediğidir (0-200 ile sınırlı); sunucu satın alımı bilmez, bu yüzden harcanan güç listede yazılır ve eşitlikte az kullanan üsttedir. Kaybedilen bölüm sunucuya gönderilmez.

- 28.12.2026: FightNerd sıralaması. Puan ulaşılan sayfadır. Süre ve ödül sınırları gevşek tarafta tutuldu (31.12.2026'ya kadar yarıda bırakılan koşu bir eksik sayfa yazıyordu). Bilet yalnız yeni koşuda istenir; sürdürülen koşu kayıtlı biletle gider. Misafir konuklar yalnız tarayıcıda, arkadaş yarışı sıralama dışı. Build denetimi ayrı tetikleyicide (`hn_fightnerd_denetle`): uymayan sonuç `reddedildi` olur ve `hn_bitir` bunu döndürür.

- 31.12.2026: Temanın dosyası en çok 8 saniye beklenir, gelmezse açık temayla başlanır. TennisNerd'de topun sekmesi yine maçın seçilen kortuna göre hesaplanır; yalnız görüntü başka olur.
- 31.12.2026: Hesap değişince (giriş, çıkış, düşen oturum) sonuç ekranı yerinde kalır; ilerleme arkada değişir. Süren oyunda giriş penceresi kapalıdır, tek istisna oturumsuz devam edemeyen oyundur (`girisGerek`, puanlı satranç). Bekleyen sonuçları tek yerden `hesap-menu.js` gönderir: kayıtlı oturum varsa `sonuc.js` sayfa açılışında iner, oyunlar kendileri çağırmaz. Sıralama sayfasındaki "Bu tarayıcıda" kutusu sonuç geçmişinden önceki en iyiyi oyunun `eski()` işlevinden alır; ölçüsü değişen oyunlar (FastNerd, RunNerd) vermez.

- 01.01.2027: Skin, profilin görünüşüdür (arka plan, renk, unvan, çerçeve, kapak, giysi); oyun içi eşyalar oyunda kalır. Oyun başına 3 ücretsiz, 7 başarımlı. Emirhan onayladı. Seçim yalnız NerdHouse ana sayfasında, WordNerd'deki düzenleyici kalkar.
- 01.01.2027: Skin kilidini sunucu onaylı sonuçlardan hesaplar, tarayıcının başarım kaydı kabul edilmez. Bunun için 8BallNerd ve ChessNerd'de bilgisayara karşı maçlar da bilet alır; sıralamasızdır ve doğrulaması `sinir`'dir. WordNerd'in `save_avatar` işlevi yeniden yazılmaz, yerinde birer satır eklenir; satır bulunamazsa migration durur.
- 01.01.2027: Skin sayaçları oyundaki başarımdan daha katı olmaz: oyunda kazanılan başarım, sonucu sunucudaysa skini de açar. Daha gevşek olabilir (8BallNerd'de canlı galibiyet "İlk Galibiyet"e sayılır). Süresi dolmuş biletle sürdürülen maç yeni biletle biter; birkaç saniyede biterse sayılmaz.
- 01.01.2027: Başka oyuncunun ChessNerd profilinde "Kazandın" yerine kazanan rengin adı yazar.
- 01.01.2027: Bilgisayara karşı biletli 8BallNerd maçında oyuncunun adı hesap adıyla kaydedilir ("Sen" ya da cihazdaki ad değil), çünkü bu geçmiş profilde herkese görünür.
- 01.01.2027: FastNerd'de "Devam et"ten, RunNerd'de gecikme cezasından sonraki yol skine de sayılmaz (sıralamadaki kural). Oyun kendi çıkartmasını yine verir; farkı skinin şartı söyler. Toplam metreyi tarayıcıdan almak ya da devamı sunucuda oynatmak istenirse bu karar değişir.
- 01.01.2027: BlockNerd'deki çift ödül düzeltmesi ayrıca yayınlanmaz, skinlerle birlikte çıkar. Emirhan karar verdi.
- 01.01.2027: Apartmanda tanıtım panelleri sırayla solda ve sağda durur (en üstte solda). Dar ekranda sıra değişmez: oda üstte, panel altta. Emirhan istedi.
- 01.01.2027: Odaların penceresi ve ışığı, çatıdaki İstanbul ve sokak günün saatine uyar. Bütün çizimler SVG kalır, dışarıdan görsel alınmaz.
- 01.01.2027: Oyunun ekranı panelde kendi malzemesinden bir çerçevede oynar; ekranın ortasındaki kat "sahnede"dir (ışık, yaklaşan görüntü, zıplayan başlık). Az hareket isteyende hepsi durur.
- 01.01.2027: Skinler penceresindeki oyun şeridi oklarla, tekerle, sürükleyerek ve klavyeyle ilerler; art arda basışlar eklenir.
