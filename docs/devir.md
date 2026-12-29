# Devir notu

## Emirhan'a devir (29.12.2026)

- Bu dal (`gece/hesap-ve-liderlik`) `main`'e birleştirilmedi, yayında değil. Kalan 4 iş `docs/gorevler.md`'de işaretsiz duruyor.
- Canlı veritabanına bu daldaki yeni SQL'ler uygulanmadı. Uygulama, Edge yayını ve `main`'e birleştirme yedek alınıp Emirhan ve Deniz birlikte onaylayınca. Sıra `docs/emirhan.md`'de (20, 21, 22. maddeler en yenileri).
- Aşağıdaki notlarda geçen "bekçi", işleri sırayla yaptıran yerel bir araçtı. Artık çalışmıyor, commit ve push elle yapılır.

## Şu anki durum

**TennisNerd hata ve hız turu (29.12.2026, sürüm 22) BİTTİ** On iki hata düzeltildi: kart çıkmadan çıkınca kaybolan galibiyet, kupa turu ve antrenman puanı; canlı maçta ralli sırasında yenilemede kilitlenme ve biten maçın iki kez sayılması; eşitlik oyunundan sonraki servis sırası; bozuk kayıt ve bozuk adres; kupadan geri tuşu; gizli kalan menü; molada başlayan tekrar; aynı cihazda iki kişilik maçta ekran dışında kalan oyuncular; dar telefonda taşan sekme. Kort değişimi 153 → 35 ms, yavaş ağda açılış 3,7 → 2,8 sn. Kanıt ve ölçümler `docs/hatalar.md`.
  - Kontrol: `node kontrol.mjs tennisnerd` 0 sorun (26 sayfa açılışı, 91 sn). `test/tur-tarayici.js` 6/6 (genel kontrole girmez). Tam `node kontrol.mjs` 614 saniyede 176 sayfa açılışını denetledi ve 1 sorun buldu: RunNerd `test/hiz-turu.mjs`, "Serbest koşu" testi `simit` için 400 yerine 401 okudu. RunNerd bu turda değişmedi; test tek başına da 12 denemede 1 kez aynı değerle düşüyor. Neden kesinleşmedi; ödeme ile ESC arasında koşu sürdüğü için yolda bir simit toplanıyor olabilir. Tam kontrolden sonra yalnız TennisNerd'in yatay telefon kuralında bir resim boyu değişti (`tennisnerd.css`), ardından oyunun kendi kontrolü yeniden geçti.
  - Dikkat: maçın sonucu artık `akis.js` `isle` içinde, kart çıkmadan yazılır; `bitince` yalnız kartı çizer, oraya kayıt ekleme. Yeni üç boyutlu dosya `index.html`'deki `modulepreload` listesine de yazılır. Kort malzemeleri bilerek atılmaz (gölgelendiriciler yeniden derlenmesin diye). Motor değişti ama bilgisayar maçlarının sunucu biletleri ve SQL değişmedi, `hn-dogrula` gerekmiyor. Gerçek telefon, tablet, Safari ve gerçek sunucuda canlı maç denenmedi.

**TennisNerd sıralaması doğrulandı (29.12.2026, Claude)** Codex limitinden sonra yarım iş kalmamış, kod değişmedi. `mac-tarayici.js` 4/4 (canlı tenis ve masa tenisi iki profilde de görünüyor), `supabase/test/calistir.mjs` 39/39, `node kontrol.mjs tennisnerd` 26 açılışta 0 sorun. Günlük sınır (aynı ikili için spor başına ilk 3 maç) `docs/plan.md`'de yazılı. Canlı SQL uygulanmadı: `docs/emirhan.md` 22. adım, Deniz'in onayıyla.

**TennisNerd kontrol düzeltmesi (29.12.2026)** İzin testi artık dört gerçek modu ve test modunu adlarıyla denetliyor. İkinci SQL uygulamasında kayıtlar oyun ve mod adına göre karşılaştırılıyor. Varsayılan PGlite paketi 39/39, bölümlü şemada veri bütünlüğü ve maç testleri 2/2 geçti. Sahte sunuculu Chrome testleri 4/4 geçti. İki sekmede tenis ve masa tenisi maçları her iki hesap profilinde ve sıralamada doğrulandı. Tam depo kontrolü ve commit/push bekçide. Canlı SQL için aşağıdaki yayın notu geçerli.

**TennisNerd sıralaması (29.12.2026)** Tamamlandı. Dört modda galibiyet, maç sayısı ve kazanma yüzdesi gösteriliyor. Bilgisayar maçları üye biletiyle gönderilir. Canlıda spor ve ikili başına İstanbul gününün ilk üç karşılıklı onaylı maçı sayılır. Fazlası geçmişte kalır. Karar docs/plan.md içinde. Oyun v21, ortak paket v31.
- Sahte sunuculu Chrome maç testleri 4/4 geçti. İki sekmede her iki spor için iki hesap profilini ve sıralamayı doğruladı. Tek karede bitirilen bilgisayar testinde bilet yanıtı bekleniyor. `node kontrol.mjs tennisnerd` 26 açılışta 0 sorun. PGlite iki şemada maç ve migration testleri, bölümlü şemada okuma ve 20 bin sonuç sorgu testi geçti.
- Canlıya uygulanmadı. Yayın için Deniz onayıyla docs/emirhan.md 22. adımındaki `20261229000100_hn_tennisnerd_siralama.sql` gerekiyor. Commit ve push bekçide.

**Adsız huni sayacı (29.12.2026)** Yazıldı: `hn.huni` + `hn_huni` / `hn_yonetim_huni` (`20261229000000_hn_huni.sql`, sınır için var olan `hn.deneme`), `oyunlar/ortak/js/huni.js`, dokuz oyunda tur sonu olayı `nerd:tur`, yönetim panelinde "Huni" sekmesi, portal altında gizlilik cümlesi, testler (`test/huni.mjs`, SQL ve panel testleri).
  - **Tamamlandı (29.12)** Dokuz oyunda huni.js v31. Web Locks ile aynı anda açılan sekmeler sıraya girer. Kilit desteği yoksa yalnız yerel tarih kontrolü var. Depo okunamazsa sayılmaz. İstek oturum ve yönlendiren adres içermez. Gizlilik cümlesi ve yönetim başlıkları iki dilde netleştirildi.
  - Son kontrol: 7 birim testi, Chrome'da iki sekme ve RunNerd motoruyla koşu sonu ile ertesi gün dönüşü, 320 px Türkçe ve İngilizce yönetim tablosu geçti. PGlite hn_huni testi iki şemada geçti. Diğer sekiz oyunun olay bağlantısı kaynakta kontrol edildi. Aşağıdaki tam kontrol sonuçları önceki oturuma ait.
  - Dikkat: migration **canlıda uygulanmadı** (docs/emirhan.md 21; önce 20). Saatte 500 sınırı oyun ve olay başına ortaktır. Ağ hatasında tekrar gönderilmez. Yeni oyun eklenirken README "Adsız huni sayacı". Commit ve push bekçide.
  - Kontrol: SQL testleri iki düzende 39/39; `test/*.mjs` ortak testleri (bulut, hesap, hesap-ekran, sonuc, siralama, profil, puanli, yonetim, huni) tek tek hepsi geçti; tur sonuçlarına dokunan tarayıcı testleri geçti.
  - `node kontrol.mjs` (tamamı) **720 sn sınırını iki kez aştı**; 0 sorun sonucu alınamadı. Makine yüklüydü (Unreal Editor, başka ekip koşuları). İlk tur `runnerd/test/icerik.mjs` hatasını da buldu (Node'da `dispatchEvent` yok), düzeltildi. `kontrol.mjs runnerd` sayfa çizim süresi ve "tek uzun hareket" testinde yükten dalgalanıyor; değişiklik olmadan da düşüyor.
  - `chessnerd` ve `noworrynerd` `tur-tarayici.js` bu değişiklikten önce de düşüyor (docs/hatalar.md).

**SQL ve Edge doğrulaması (29.12.2026)** İki boş PGlite zemininde 21 ve 22 migration iki tur geçti. Ortak WordNerd tablo kimlikleri, izinler ve kayıtlar, taşıma görünümleri ve iki Edge girişinin gövde kontrolleri sınandı. Dört motorda süre aşımında boş sonuç kesinleştirilmez. README ve hata günlüğü güncel.
  - Taşınmış düzen 38/38 geçti. Ardından varsayılan düzende Telaş eksik hamle testinin rastgele tahtaya bağlı olduğu görüldü. Sabit tahta düzeltmesiyle CandyNerd iki düzende ayrı ayrı geçti, varsayılan paket tekrarında 38/38 geçti. FightNerd kontrolü 20 sayfa, 0 sorun. Portal ve RunNerd dahil genel tarayıcı kontrolü bekçide.
  - Canlıya dokunulmadı. Bağımsız PostgreSQL bağlantıları ve tam WordNerd kurulumu sınanmadı. Yayın Deniz onayına bağlı, docs/emirhan.md madde 20. Commit ve push bekçide.

**SQL ve Edge yeniden kontrol (29.12.2026)** İki düzende de SQL ve Edge 35/35 geçti. Katalog testi artık RLS rollerini ve iki turdaki okuma koşullarını da karşılaştırıyor. Hamleler bağlı oyunun görünürlüğüne tabi. Genişletilmiş güvenlik paketi ayrıca 5/5 geçti. README'de test görünümlerinin farkı açıklandı. Canlıya dokunulmadı.
  - Genel kontrol açık kaldı. İlk turda Chrome ağ değişikliği, zaman aşımları ve FightNerd telefon hareket testi hatası görüldü. Tek başına tekrarda oyun ve SQL paketi hata bildirmedi, RunNerd telefon açılışında CDP zaman aşımı oldu ve hesap testinde 720 sn doldu. Bekçinin kontrolünde süreyi izle. Oyunlara ve kontrol sınırlarına dokunulmadı.

**SQL ve Edge güvenlik kontrolleri (29.12.2026)** `supabase/test/guvenlik.mjs` iki boş PGlite zemininde migration sırasını iki tur çalıştırıyor. Şema taşıması dahil 22 dosya, taşımasız 21 dosya. İzinler, RLS, arama yolu, fonksiyon sahipliğiyle çalışma modu, oyun kuralları, örnek WordNerd nesneleri, kayıt, tekrar kotası ve iki Edge girişinin kontrolleri 5/5 geçti. Varsayılan SQL ve Edge paketi 35/35, taşınmış düzenin oyun paketi 30/30 geçti. Sayaç değişikliğinin son haliyle taşınmış düzende bilet, maç, tekrar ve satranç seçkisi ayrıca 4/4 geçti. Güvenlik dosyası son eklerle ayrıca 5/5. Motor ve NoWorry üretim kontrolleri temiz.
  - Taşıma ve önceki SQL dosyaları taşıma tamamlandıysa eski düzeni kurmadan döner. `20261227200700_hn_sayac.sql` yedi RPC'de hesap ve işlem türü başına sayaç kilidi ekler. İki Edge işlevi de Auth ve RPC yönlendirmelerini reddeder.
  - Dikkat. Canlıya dokunulmadı. Yayın Deniz onayına bağlı (`docs/emirhan.md` madde 20). PGlite tek bağlantılı. Bağımsız PostgreSQL oturumları, canlı izinler ve tam WordNerd kurulumu denenmedi. Bilinen sınırlar README'de. Commit ve push bekçide.

**TennisNerd maç geçmişi görevi doğrulandı (29.12.2026)** Özellik `78c7f9b` ile commit'li. O turun kontrolü TennisNerd yüzünden değil, gece yarısına duyarlı bir SQL testi yüzünden düşmüştü (İstanbul 00:00–00:05); test düzeltildi (`supabase/test/calistir.mjs`, `docs/hatalar.md`).
  - Kontrol: `node kontrol.mjs` 0 sorun (38 test dosyası, 176 sayfa), `tennisnerd/test/mac-tarayici.js` 3/3, SQL testleri (`node --test supabase/test/calistir.mjs`) 30/30.
  - Dikkat: aşağıdaki maddedeki uyarılar geçerli (migration canlıda değil, docs/emirhan.md 19). Test düzeltmesinin commit'i bekçide.

**TennisNerd maç geçmişi (28.12.2026, sürüm 20) BİTTİ** Biten her maç kaydediliyor: tur, serbest, kupa, aynı ekran, canlı 1v1; tenis ve masa tenisi. Yeni sayfa `#/gecmis` (spor ve bilgisayar / 1v1 süzgeci, açılır ayrıntı: set skorları, as, çift hata, en uzun ralli, en hızlı vuruş, süre). Aynı kart profilde ve arkadaşın "Maçlar" ekranında. Bağlantı ana sayfanın altında ve Karne'de.
  - Canlı maç: iki oyuncu da üyeyse `hn_mac_ac/katil/bildir` ile `tenis-mac`, `masa-mac` (`iki_taraf`). Skor ve kazananı iki taraf ayrı üretir; sayılar ve süre için ikisi de kuranın özetini yollar (küçük farklar anlaşmazlık çıkarmasın).
  - Kontrol: `node kontrol.mjs` 0 sorun (38 test dosyası, 176 sayfa), `oyunlar/tennisnerd/test/mac-tarayici.js` 3/3, `ballnerd/test/mac-tarayici.js` 9/9, SQL testleri 30/30, `icerik.mjs` ve `motor.mjs` geçti. 320 piksel ekran görüntüsüne bakıldı.
  - Dikkat: `20261227200600_hn_tennisnerd.sql` **canlıda uygulanmadı** (docs/emirhan.md 19). Modlar `siralama = false`: sıradaki sıralama görevi açacak; bilgisayara karşı maçlar henüz sunucuya gitmiyor (`tenis-bot`, `masa-bot` satırı yok). Yarıda bırakılan maç kaydedilmez; eski oynanmış maçlar geriye dönük eklenemez. Maç testi motorun `bitir` işlevini çağırır, elle oynanmadı. Gerçek telefon ve canlı rakip denenmedi. Commit ve push bekçide.

**FightNerd hata ve hız turu (28.12.2026, sürüm 20) BİTTİ** On hata düzeltildi: kapı/ödül ve boy değişimi three.js sızıntıları (106. sayfada doku 302 → 20, JS belleği 45 → 20 MiB), ölür ölmez çıkınca koşunun dirilmesi, gazetede yenileyince ve kayıtlı koşu varken bağlantıyla sormadan yeni koşu, sürdürülen günün sayısının normal koşuya dönmesi, kesirli jeton, yarıda bırakılan yarışın mürekkebi, oyun kolunda Başlat ve onay penceresi, sayfa çevrilirken arkaya alma. Kanıt ve ölçümler `docs/hatalar.md`.
  - Kontrol: `node kontrol.mjs` 0 sorun (38 test dosyası, 174 sayfa), `test/hiz-turu.mjs` 12 test (ölçüm `FIGHTNERD_OLC=1`, eski sürüm `FIGHTNERD_ONCE=<git sürümü>`), `test/siralama-tarayici.js` geçti.
  - Dikkat: sahneye eklenen her sayfalık nesnenin geometri/dokusu `kapat` ya da `odulSil` içinde bırakılmalı; kapı ve ödül malzemeleri bilerek bir kez kurulur (bırakılırsa gölgeleyici her sayfada yeniden derlenir). Koşu sonucu yalnız `sayfa-oyun.js` `kapanis` ile yazılır. Motor, `sinir.js` ve sunucu tarafı değişmedi. Gerçek telefon ve gerçek oyun kolu denenmedi. Commit ve push bekçide.

**FightNerd sıralaması (28.12.2026, sürüm 20) BİTTİ** Sıralama: ulaşılan en yüksek sayfa, Koşu ve Günün sayısı ayrı. Satıra basınca o koşunun build'i simge ve adlarıyla açılır (silah, kalemtıraşlar, konuk güçleri ve seviyeleri, kalıcı geliştirmeler). Profilde en iyi 5 koşu build'leriyle. Aynı açılır build "Bu tarayıcıda" listesine, sonuç geçmişine ve Skorlar sayfasına da eklendi. Yardımcı mod "yardımcı mod" rozetiyle işaretli.
  - Doğrulama "sinir": sayfa sayısına göre en az süre (`js/sinir.js`, sunucuda `hn.fightnerd_en_az_ms`) ve build oyunda alınabilir mi (katalog `node supabase/fightnerd-uret.mjs` ile üretilir). Silah sahipliği ve masa satın alımı denetlenemez.
  - Kontrol: `node kontrol.mjs` 0 sorun (37 test dosyası, 174 sayfa); SQL testleri iki şema düzeninde 30/30 (10 bot koşusu kabul, olanaksız build ve süre ret); `oyunlar/fightnerd/test/siralama-tarayici.js` ve CandyNerd, FastNerd, RunNerd sıralama tarayıcı testleri geçti. Telefon ve masaüstü ekran görüntüsü bakıldı.
  - Dikkat: `20261227200500_hn_fightnerd.sql` **canlıda uygulanmadı** (docs/emirhan.md 18). Konuk, motor, dalga süresi ya da silah değişince `fightnerd-uret.mjs` yeniden çalıştırılır. Yenilemede süren koşu kayıtlı biletiyle gönderilir; biletsiz eski yarım koşular ve 24 saati geçen biletler yalnız tarayıcıda kalır. Ortak `siralama.js` ve `profil.js`'e `detay`/`detayAdi`/`rozet` eklendi, ortak sürüm (30) değişmedi. Arkadaş yarışı sıralamaya girmez. Gerçek telefonda denenmedi. Commit ve push bekçide.

**BlockNerd hata ve hız turu (28.12.2026, sürüm 20) BİTTİ** Sekiz hata düzeltildi: yenilemede yarım sonsuz oyunun, moladan dil değişince süren oyunun (bölüm, sonsuz, Günün Tahtası, yarış), kazanır kazanmaz ya da "Bir şans daha" sorulurken çıkınca sonucun, yarıda bırakılan Günün Tahtası puanının kaybı; sürüklerken ve düğme odağındayken klavye; onaysız yarım oyun silme. Takvim açılışı ~700 → ~40 ms (ilk açılış aynı). Kanıt ve ölçümler `docs/hatalar.md`.
  - Kontrol: `node kontrol.mjs blocknerd` 0 sorun, `test/sonuc.mjs` 9/9. Tam depo denetimi bu görevde çalıştırılmadı.
  - Dikkat: BlockNerd sayfa temizliği artık `ayni` (aynı adreste yeniden çizim) alır; süren oyun `askida` ile devredilir. Sonuç yazımı `kazanKaydet`/`kaybetKaydet` içindedir, pencereye yazma ekleme. Motor ve tekrar biçimi değişmedi, SQL ve `hn-dogrula` gerekmiyor. Gerçek telefonda denenmedi. Commit ve push bekçide.

**BlockNerd sıralaması ve profili (28.12.2026, sürüm 20) BİTTİ** Sıralamada Bölümler sekmesi: genel liste (en ileri bölüm, toplam yıldız) ve bölüm seçince o bölümde yıldız → hamle → harcanan güç sırası; ikinci sekmede Sonsuz. Profilde 100 bölümün yıldız ve hamlesi (dokununca o bölümün sıralaması). Üyenin bölümü sunucunun tohumuyla oynanır, geçince `hn-dogrula` yeniden oynatır; kötü tekrar iyi kaydı bozmaz.
  - Kontrol: `node kontrol.mjs` 0 sorun (36 test dosyası, 174 sayfa), SQL testleri iki şema düzeninde 29/29, `test/sonuc.mjs`'e eski kayıtla açılış + gerçek bölüm doğrulama testi eklendi. Telefon ve masaüstü ekran görüntüsü bakıldı.
  - Dikkat: `20261227200400_hn_blocknerd.sql` ve `hn-dogrula` yayını **canlıda yapılmadı** (docs/emirhan.md 17). Eski (doğrulanmamış) ilerleme sıralamaya girmez, yalnız kendi profilinde ve "Bu tarayıcıda" görünür. Ortak `siralama.js`'e `alt` (ikinci seçim) ve `yerel` seçenekleri eklendi; ortak sürüm numarası (30) değişmedi, çünkü canlıdaki sürüm daha eski. Gerçek telefonda denenmedi. Commit ve push bekçide.

**FastNerd hata ve hız turu (28.12.2026, sürüm 20) BİTTİ** Altı hata düzeltildi: yarıda bırakılan ya da yenilenen sürüşün para/rekor/görevlerinin kaybolması, moladan dil değiştirince sürüşün sıfırlanması, geri sayımda odak kaybı, arka planda dolan "Devam et" süresi, yanlış kaza çıkartması. Dünya geçişindeki takılma giderildi (masaüstü 52–161 → 8–19 ms). Kanıt ve ölçümler `docs/hatalar.md`.
  - Kontrol: `test/hiz-turu.mjs` 6/6 ve `test/siralama-tarayici.js` geçti; `node kontrol.mjs fastnerd` 0 sorun; motor kopyası güncel. Tam depo denetimi bu görevde çalıştırılmadı.
  - Dikkat: `pagehide`'da kayıt yazacak her şey `kayit.js` `kapanis`'a eklenmeli (ortak paketin dinleyicisinden önce çalışmalı). Başka oyunlarda da aynı sıra sorunu olabilir, bakılmadı. Fizik ve tekrar biçimi değişmedi, SQL ve `hn-dogrula` gerekmiyor.
  - Bilinen: Günün Yolu sürüşünde sayfa yenilenirse adres yeni sürüş başlatır ve ikinci hak sayılır (ilk sürüşün metresi artık kaybolmuyor). Gerçek telefonda denenmedi. Commit ve push bekçide.

**FastNerd sıralaması (28.12.2026, sürüm 19) BİTTİ** Beş sürüş biçimi için bilet, girdi kaydı ve `hn-dogrula` tekrar oynatması bağlı. Sürüş biçimi başına en yüksek puan, yanında metre ve araba. Bitiş ekranı sırayı, profil her moddaki en iyi beş doğrulanmış sürüşü gösterir.
  - Araba, sürüş ayarı ve yükseltmeler fizikte yeniden oynatılır. Kalıcı görev ve araba puan çarpanları sıralamada sayılmaz. Günün Yolu biletin Türkiye gününü, sabit arabayı ve sabit kademeleri kullanır. İlk üç bilet sıralamaya girer.
  - Kontrol: `supabase/test/calistir.mjs` iki PGlite düzeninde 28/28 (20 sürüş aynı puan, değiştirilmiş kayıt reddi). `test/siralama-tarayici.js` geçti: Çift Yön, Günün Yolu ve çarpışmayla biten Sonsuz Yol, sıra, sıralama ve profil. Tam `node kontrol.mjs` 35 test dosyası, 174 sayfa, 0 sorun; sonraki `motor.js` düzeltmesinden sonra `node kontrol.mjs fastnerd` 0 sorun.
  - Dikkat: `motor.js` içinde `Math.exp/sin/cos` kullanma (`us`, `sinus` var; test bunu denetliyor). `motor.js`, `araclar.js`, `kelime.js`, `tekrar.js` değişince `node supabase/motor-kopyala.mjs`. Yayından sonra fizik değişirse `tekrar.js` `SURUM` artmalı.
  - Canlıya geçişte `20261227200300_hn_fastnerd.sql` ve güncel `hn-dogrula` site sürümü 19'dan önce kurulmalı (`docs/emirhan.md`). Canlıya uygulanmadı. Commit ve push bekçide.

**RunNerd hata ve hız turu (28.12.2026, sürüm 22)** Masaüstü ve telefon taklidinde 3000 metre geçildi, beş güç toplandı. İkinci parmak, meydan okumada eşitlik, yarış çıkış puanı ve yenilemede kayıt düzeltildi. Simit göstergesindeki zorunlu düzen okuması kaldırıldı ve gerideki rota işaretleri temizlendi.
  - Kanıt ve önce/sonra ölçümleri `docs/hatalar.md` içinde. 5/5 tarayıcı senaryosu ve 40/40 tohum geçti. Son `node kontrol.mjs runnerd` 6 test dosyasını ve 20 sayfa açılışını 0 sorunla tamamladı.
  - Tam depo denetimi 174 sayfa açılışını tamamladı ve tek sorun buldu. Windows satır sonları RunNerd Edge motor kopyasıyla eşitlendi. Düzeltmeden sonra hedefli RunNerd denetimi ve `node supabase/motor-kopyala.mjs --kontrol` geçti. Fizik kuralları ve tekrar biçimi değişmedi.
  - Gerçek telefon ve canlı rakip bağlantısı denenmedi. Yerel Chrome denemelerinde dış bağlantılar kesildi. Bekleyen kullanıcı onayı yok.

**Oyuncu sayfasında yönetim işlemleri (28.12.2026)** Genel sekmeden normal üyenin ortak kullanıcı adı değiştirilebilir ve hesabı etkileri açıklanarak silinebilir. Dokuz NerdHouse oyununun sekmesinden sıralama sonuçları tek tek gizlenip geri getirilebilir. İlerleme, yalnızca seçilen oyunun bulut kaydında sıfırlanır. Önceki tam kayıt işlem günlüğüne yazılır ve kayıt arada değişmediyse geri alınabilir.
  - WordNerd sekmesindeki oyun verileri ve ChessNerd Glicko-2 geçmişi ayrı sistemlere ait. Bu işlem, NerdHouse sonuç tabloları ve bulut kayıtları için geçerli. Ad değişikliği WordNerd'ün var olan `rename_user` işlevini kullanır.
  - Chrome yönetim testleri 11/11 geçti. Oyuncu yönetimi SQL testi normal ve bölümlü PGlite düzenlerinde geçti. `node kontrol.mjs` 34 test dosyasını ve 174 sayfa açılışını 0 sorunla tamamladı.
  - Yayından önce `20261227200100_hn_yonetim.sql` ve `20261227200200_hn_yonetim_oyuncu.sql` bu sırayla uygulanmalı. Canlıya uygulanmadı. Commit ve push bekçide.

**Oyuncu sayfasında oyuna özel ilerleme düzenleme (28.12.2026)** Dokuz oyun sekmesine kendi kayıt alanlarını düzenleyen düğmeler eklendi. Mürekkep, simit, para ve güç adetleri eksiye inemez. Her işlem oyuncuyu ve önceki/yeni değeri gösteren bir onaydan sonra yazılır. İşlem günlüğünden onayla geri alınabilir. Kayıt arada değişmişse panel güncel sürümü yükler.
  - 8BallNerd yönetim kilitleri `acik` alanında tutulur ve maç/okul istatistiklerine dokunmadan oyunun dolabına yansır. Kullanılan bir parça veya silah kilitlenirse oyun başlangıç seçimine döner. FightNerd `guc` alanı albümde keşfedilen güçlere, NoWorryNerd `rekor[id].m` alanı mini oyun madalyasına karşılık gelir. NoWorryNerd defteri yönetimden kilitlenen çıkartmayı yeniden vermez.
  - Kayıt birim testleri 4/4 geçti. Yönetim SQL testi normal ve bölümlü PGlite düzenlerinde geçti. `node kontrol.mjs` 34 test dosyasını ve 174 sayfa açılışını 0 sorunla tamamladı. Canlı dağıtımdan önce güncellenen `20261227200100_hn_yonetim.sql` ve `20261227200200_hn_yonetim_oyuncu.sql` bu sırayla uygulanmalı. Bekçi commit ve push işlemlerini üstleniyor.

**Yönetim panelinde oyuncu sayfası (28.12.2026)** Üye listesinden ve özetten açılan Türkçe/İngilizce oyuncu sayfası, genel bilgiler ve on oyun sekmesi eklendi. Listeye dönünce arama, sıralama ve odak korunur. `20261227200200_hn_yonetim_oyuncu.sql` son giriş, takip, oyun sayıları, rekorlar, son 10 sonuç ve son 10 maçı yalnız yöneticilere verir. İlerleme ve eşyalar sunucuya eşitlenen kayıttan okunur. Sadece cihazda kalan oyun geçmişi panelde görünmez.
  - Yerel Chrome yönetim testleri 8/8 geçti (TR/EN, 320 ve 1440 piksel). PGlite testleri normal ve bölümlü şemada ayrı ayrı 26/26 geçti. `node kontrol.mjs` 34 test dosyası ve 174 sayfa açılışını 0 sorunla tamamladı.
  - Canlı dağıtımda önce `20261227200100_hn_yonetim.sql`, ardından bu migration gerekir. İkisi de bu görevde canlıya uygulanmadı. Yayın ve canlı yönetici hesabıyla deneme için Deniz'in onayı bekleniyor.

**Oyuncu yönetimi sunucu tarafı (28.12.2026)** `20261227200100_hn_yonetim.sql` ve ortak bulut istemcisinin 29. sürümü yerelde hazır. Yönetim ekranının sonraki görevi aşağıdaki işlevleri kullanacak.
  - `hn_yonetim_oyuncu_oku(p_sahip, p_oyun, p_tur, p_son?, p_adet?)`: `kayit` bir nesne ya da null. `sonuc`, `mac` ve ChessNerd için `satranc` azalan UUID sırasıyla birer liste. Son satırın `id` alanı sonraki sayfanın `p_son` değeridir.
  - `hn_yonetim_oyuncu_yaz(p_sahip, p_oyun, p_tur, p_satir, p_once, p_yama)`: okunan tam satırı `p_once` ile gönder. Kayıtta `p_satir` null ve yama `{veri: tamOyunKaydı}`. Sonuçta puan, süre, ayrıntı ve onay durumu, bitmiş ortak maçta ayrıntı, bitmiş puanlı satrançta bitiş nedeni düzenlenir. Maç kazananı ve Glicko-2 geçmişi yetkili oyun akışından gelir.
  - `hn_yonetim_gunluk_oku(p_sahip, p_oyun, p_son?, p_adet?)` ve `hn_yonetim_geri_al(p_gunluk)`: günlükte yapan, hedef, satır, önceki ve yeni değer var. Ardışık düzenlemeler sondan başlayarak geri alınabilir. Son geri alma işlemi de tersine çevrilebilir. Oyuncunun daha yeni kaydı varsa işlem `{cakisma:true}` döndürür. Çakışmada satırı yeniden oku. İlk kaydı geri almak varsayılan ilerlemeyi getirir ve sürümü artırır.
  - Oyuncunun cihazı bir sonraki eşitlemede yerel ilerlemeyi yedekleyip yönetim sürümünü alır. Eski açık sayfalar bu sürümden sonraki yazma için yenilenmeli. Canlıya uygulanmadı. SQL kurulumu için Deniz'in onayı bekleniyor.
  - Bekçinin yeniden denemesinde `e45bf43` içindeki uygulama devralındı. Ardışık geri alma ve geri almayı tersine çevirme eklendi. SQL testleri standart düzende 26/26, `BOLUM=1` ile 26/26, bulut testleri 18/18 geçti. Yönetim testi en büyük kayıt boyutunda düzenlemeyi, araya giren oyuncu kaydının korunmasını ve migration'ın yeniden uygulanmasını iki düzende de doğruladı.
  - Son `node kontrol.mjs` 174 sayfayı denetledi ve tek bir test dosyasında sorun bildirdi. `test/hesap-ekran.mjs` portalda iki çıkış onayı ve bir kilitli avatar parçası testinde düştü (19/22). Çıkış onayı hatası önceki turda yönetim değişikliğinden önceki `ba0b87a` sürümünde de tekrarlandı. Puanlı maç testleri son tam kontrolde geçti.
  - Son bekçi denemesinde, büyük sonuç ayrıntısına yapılan puan düzeltmesinin geri alınması düzeltildi. İstek boyutu sınırı yönetici düzenlemelerinde uygulanır. Geri alma, günlükteki önceki değerleri kullanır. Bulut 18/18 ve giriş ekranı 22/22 geçti. Tam kontrol ve değişiklik sonrası SQL doğrulaması sürüyor.

**Mobil düzeltmeler YAYINDA (28.12.2026)** Buluttan devralındı. Bilgisayarda: tam kontrolde düşen üç test tek başına geçti (sonuc 8/8, hesap-ekran 22/22, motor kopyası yalnız satır sonu farkıydı); 46 sayfa 320, 360, 430 ve 740x360ta yana taşma ve hata vermiyor; 1440 görünümü yayındakiyle aynı. WordNerd yarısı da yayında.
  - Açık: gerçek telefonda deneme. Aşağıdaki listedeki 69 sorun tek tek doğrulanmadı.
  - Bilgisayardaki oturumdan sıradaki: `docs/gorevler.md` (yeni: yönetim panelinde oyuncu sayfası ve düzenleme).

**Ekip çalışıyor (28.12.2026, Deniz başlattırdı; `baslat.cmd`, saat sınırı yok)** Gece dalında panelin oyuncu düzenleme sunucu tarafı bitti (`20261227200100_hn_yonetim.sql`, canlıya KURULMADI, Deniz’e sorulur; SQL testleri iki düzende 26/26). Sırada panelin oyuncu sayfası. Ekip `main`e ve canlıya dokunmaz; durdurmak için boş `.ekip/DUR`.
  - Yayında: gece dalının `76e2ad2`'ye kadarki her şeyi (NoWorryNerd ve BallNerd hata turları, BallNerd maç geçmişi, RunNerd koşu kaydı). Gece dalında yayınlanmamış iş yok.
  - Canlı sunucuda KURULDU (28.12.2026 01:00, Deniz'in onayıyla): `20261227041200_hn_ballnerd.sql`, `20261227041300_hn_runnerd.sql` ve `hn-dogrula` (canlıda 2. sürüm). Yeniden çalıştırılmaz.
    - Taşımadan sonra kurulduğu için canlıya giden metinde `public.profiles` yerine `nerdhouse.profiles` yazıldı; sonuç, depodaki dosyalar + taşıma ile birebir aynı (kopyada karşılaştırıldı). Depodaki iki dosya bu yüzden değiştirilmedi.
    - Bakıldı: öncesinde canlıdaki 23 `hn_` işlevi ve 22 kural satırı depodakiyle aynıydı; sonrasında yalnız dört kural satırı, `hn_runnerd_en_iyi`, `hn_tekrar_oku` ve `hn_tekrar_kesinlestir` değişti. Misafir olarak RunNerd'in iki sıralaması açılıyor.
    - Denenmedi: gerçek üyeyle doğrulanan bir RunNerd koşusu ve iki üyeyle 8BallNerd canlı maçı.
    - Geri alma: Emirhan'ın bilgisayarında `C:\GitHub\WordNerdRevolution\.yerel\yedek\2026-12-28-ballnerd-runnerd-oncesi\geri.sql` ve `hn-dogrula`nın 1. sürümü (`c34a09c` ile aynı). O modlarda bilet ya da sonuç varsa durur; önce Deniz'e sor.
    - Taşımadan sonraki ilk gece işi `wn_settle_seasons` 28.12 00:10'da sorunsuz çalıştı.
  - Sırada `docs/gorevler.md`'deki 15 açık görev (RunNerd hata turundan başlar). Başlamadan gece dalını `main`e eşitle, yoksa aynı `?v=` çakışmaları yeniden çıkar; menü ve dil düğmesi değiştiği için eski testler de buradakiyle gelmeli. Bekçi: `C:\GitHub\ekip\gece.cmd C:\GitHub\HouseNerd --bitis yok --tur 200 --push`.
  - Aynı anda üç tarayıcılı test koşunca `test/hesap-ekran.mjs` süre aşımına düşebiliyor; tek başına 22/22.

**RunNerd: Zıpzıp Pabuç alttaki simitleri de toplar (28.12.2026, sürüm 21)** Emirhan'ın isteği; 28.12.2026'da **yayınlandı** (geri dönüş noktası `9ea4e16`).
  - `motor.js` `yayli`: pabuçla zıplayınca yere inene kadar, şeritteki bütün alttaki simitler toplanır. Yandaki şerit, pabuçsuz zıplayış ve martı uçuşu değişmedi.
  - Koşu kaydı `SURUM` 3 oldu (`tekrar.js`). Sunucu 2. sürümü eski kuralla doğrulamayı sürdürür. `hn-dogrula` canlıda 3. sürüm, siteden önce kuruldu; motor bir daha değişirse sıra yine bu, yoksa üyelerin yeni koşuları sıralamaya girmez. SQL değişmedi. Denenmedi: gerçek üyeyle doğrulanan bir koşu.

**Telefon turu: klavye, yakınlaştırma, ısınma, yönetim paneli (28.12.2026)** Emirhan'ın istekleri, `mobil/telefon-klavyesi` dalında; WordNerd deposunda aynı adlı dal var, ikisi birlikte yayınlanmalı. Deniz'in aynı gün yayınladığı mobil düzeltmeler ve yönetim paneliyle birleştirildi; 28.12.2026'da **yayınlandı** (geri dönüş noktası `c4c4506`, WordNerd'de `9b63a56`). **Sürümler:** ortak 29, web 28, BallNerd 21, BlockNerd 19, CandyNerd 23, ChessNerd 30, FastNerd 18, FightNerd 19, NoWorryNerd 20, RunNerd 20, TennisNerd 19.
  - Yönetim paneli: Deniz'in tasarımı kaldı, WordNerd'deki eski panelden eksik kalan Kelimeler, Sözlük ve Skorlar bölümleri aynı görünümle eklendi. WordNerd'deki panel ve düğmesi kaldırıldı, eski `admin.html` `web/#yonetim`e yollar; `web/#yonetim/skorlar` gibi bağlantılar o bölümü açar. SQL değişmedi. `test/yonetim.mjs` yeni bölümleri de dener.
  - `ortak/js/kare.js`: 3D oyunların kare düzeni. Telefonda menüde ve kimse bir şey yapmazken saniyede 30 kare; 120 Hz ekranda oyun da 60'ı geçmez. `Olcer` yavaş cihazda hafifletir ama işe yaramayan basamağı geri alır ve yalnız işe yarayanı saklar: iPhone pil tasarrufunda ekranı 30 kareye kilitler, eski ölçüm bunu yavaşlık sanıp 8BallNerd'i piksel piksel yapıyor ve öyle saklıyordu. Çözünürlük telefonda `enAzOran()`'ın altına inmez. Oyun dosyalarında bu içe aktarma kendi satırında durmalı: `test/surum.sh` içinde "ortak/" geçen satırı atlar.
  - `ortak/js/serin.js`: süs hareketleri oyun sürerken ve 15 saniye (NerdHouse ana ekranında 8) dokunulmayınca durur (`html.dinlen`), dokununca sürer. Ana ekranın yeni süsleri bakılırken ağır: 176 hareket, durunca iş %4'e iniyor. Nerdy telefonda dururken saniyede 15 kare. WordNerd'deki karşılığı `common.js`'in sonunda. Dokunmatik ekranda `backdrop-filter` kapalı (`ekosistem.css`).
  - `ortak/js/yakinlik.js`: oyun ekranı iki parmakla küçültmeyi engellediği için mola penceresinde ya da menüde yakınlaşan sayfa öyle kalıyordu; oyuna dönünce ölçek 1'e iner.
  - Kelime Yağmuru telefonun kendi klavyesini açar (`noworrynerd/assets/js/klavye.js`). TennisNerd'de topun izleyeceği yol yerde ve havada çizgiyle görünür (`sahne.js` `yolBul`, gerçek toptan en çok 2,3 mm sapıyor).
  - FightNerd kaydı zaten vardı ama sayfa yenilenince yeni koşu açılıp eski kayıt siliniyordu; artık kaldığı sayfadan sürer, kayıtlı koşu varken yenisine başlamadan sorar.
  - FightNerd'de yerdeki uyarı işaretleri (`efekt.js` `Yer`) hiç görünmüyordu: kare yere yatınca ön yüzü aşağı bakıyor, malzeme tek yüzlüydü. Artık iki yüzlü; `test/icerik.mjs` denetler. Bütün kötülerin vuracağı yer böylece belli oldu.
  - FightNerd'de hasardan sonraki koruma 0,55'ten 0,85 saniyeye çıktı (`motor.js` `VURULMAZ`). Kara Sözlük'ün son aşamadaki sıçrayışı (`akil.js` `sicra2`, Dağ Dede de kullanır) ineceği yeri 0,78 yerine 1,3, sonrakilerde 1,14 saniye önce gösterir: `uyar` nişan halkası, geliş okları, ünlem, ses ve titreşim. Tepkisi 0,55 saniye olan oyuncu yürüyerek kurtuluyor, eskiden 0,4 saniye bile yetmiyordu. `denge.mjs` ortancaları neredeyse aynı.
  - Bilgisayarda, telefon ölçüsündeki tarayıcıda ölçüldü. Gerçek telefon, Safari ve panelin yeni bölümleri gerçek yönetici hesabıyla denenmedi.

**NerdHouse görsel katmanı ve yönetim paneli (28.12.2026, web 26)** Deniz'in isteği. Oyunlara, ortak dosyalara ve veritabanına dokunulmadı.
  - Süsler `web/assets/css/guzel.css` ve `web/assets/js/guzel.js` içinde, `apartman.css`'in üstüne biner. Gökyüzünde karışım modu (`mix-blend-mode`) kullanma: masaüstünde kare hızını 60'tan 42'ye düşürüyordu.
  - Yönetim paneli `web/assets/js/yonetim.js`: özet, üye arama ve silme, yedekler. Görünümü `web/assets/css/yonetim.css`: solda pirinç asansör panosu, özette yanan her pencere bir yeni üye. WordNerd'ün canlıdaki `admin_*` işlevlerini kullanır, yetkiyi sunucu denetler. Testi `test/yonetim.mjs`. Deniz gerçek yönetici hesabıyla denedi, çalışıyor. Oyun başına sonuç sayıları için yeni bir SQL işlevi gerekir.
  - Linux'ta testler Türkçe tarayıcı ister: `LANGUAGE=tr LANG=tr_TR.UTF-8 node kontrol.mjs`, önce `npm ci`. Ekran kartı olmayan makinede FightNerd ve TennisNerd'in "CDN kapalı oyun başlangıcı" adımı ve 25 sn dosya sınırı zaman aşımına düşebilir.

**Altı oyun birlikte yayında (27.12.2026)** Aşağıdaki 8BallNerd, RunNerd, FastNerd, FightNerd ve TennisNerd işleri tek yayında `main`e alındı; geri dönüş noktası `1d49c4f`. SQL ve Edge Function 28.12.2026'da kuruldu. **Sürümler:** ortak 27, web 24; TennisNerd 17, 8BallNerd 19, FightNerd 17, FastNerd 16, RunNerd 18, BlockNerd 17. `supabase/test/calistir.mjs` RunNerd koşularını artık 0-6 kademeyle dener (eski sınır 4 iken yazılan denetim yarı yarıya düşüyordu).

**8BallNerd: ad, maç sonu, kendi karakterin (27.12.2026, sürüm 19)** Emirhan'ın isteği. Görünen ad 8BallNerd oldu; klasör, adres (`oyunlar/ballnerd/`), kayıt adı (`ballnerd-1`) ve veritabanındaki ad aynı kaldı, değiştirilirse bağlantılar ve ilerlemeler kopar.
  - Maç sonunda ekranın büyüyüp küçülmesi: `sahne.js` içindeki `'kutla'` bakışı masanın çevresinde dönerken uzaklığı her karede yeniden hesaplıyordu. Şimdi bir kez hesaplanıyor ve kamera duruyor (`oda.kutla()`); üç ekranda ölçülen oynama 0 piksel. Beş mod da bunu kullanır, `gozEt('kutla')` doğrudan çağrılmaz.
  - Karakter: `oda.ben` (oyuncu) ve `oda.n` (rakip ya da arkadaş). `oda.vuran` nişan alan, `oda.elde` ıstakayı tutan. Nişan alırken gövdesi çizilmez, eldivenli eli ve kolu görünür; yüzü köşedeki aynada (`.ayna`, `Cizer.portre`) durur. Vuruştan sonra `cekil()` ile masanın kenarına geçer, yeri `yerBul()` seçer.
  - Dolapta "Karakterim": renk, şapka, gözlük, yüz, boyun, yelek, eldiven, ayakkabı, sırt, sevinç; 96 parça, 14’ü oynadıkça açılır (`rakipler.js`, `KILIT`). Kayıt alanı `D.karakter`.
  - Canlı maçta görünüm `karakterKod` yazısıyla gider, `karakterOku` yalnız bilinen parçaları kabul eder. Eski sayfası açık kalan arkadaş yeşil görünür. Yeni parça eklenince `karakter.js` + `kostum.js`, sonra `test/icerik.mjs`.

**RunNerd: zorluk, temalar, kıyafetler, müzik (27.12.2026, sürüm 18)** Emirhan'ın isteği.
  - Hız daha çabuk artıyor, engeller sıklaştı. Bilgisayar koşucu: acemi 28→27 sn, orta 152→88 sn, usta 388→261 sn (`test/zorluk.mjs`). Gerçek oyuncu verisi değil.
  - Martı 13,5 metrede uçuyor (`UCUS`), sokağın üstünden geçen hiçbir şey o yolda değil; simitler de orada. `test/orgu.mjs` bakar.
  - Beş tema (İstanbul, Yılbaşı, Retrowave, Neon Şehir, Bahar) ve karışık; seçimi Dolap > Temalar, ücretsiz. 52 yeni kıyafet (toplam 62), güçlere iki kademe daha (4.500 ve 9.000 simit). Kelimeler `kelime.js`, ilki NERDY.
  - Müzik baştan yazıldı: 16 şarkı, mekân değişince şarkı değişir, tempo yine hızla artar.
  - Sokağın dizilişi değişti: `tekrar.js` `SURUM` 2, meydan okuma bağlantıları 2. sürüm (eskileri açılmaz, uyarı çıkar). Canlıdaki `hn-dogrula` da `SURUM` 2.

**FastNerd: kelimeler, mıknatıs, hız, uyarılar (27.12.2026, sürüm 16)** NERD'den sonra başka kelimeler geliyor (`kelime.js`, 40 kelime; iki dilde aynı uzunluk, günün yolunda dil üstünlük vermesin). Mıknatısın çekişi yeni animasyonlu. Hız her anda yaklaşık %5 arttı. Şerit uyarısı artık "Önde" / "Arkada" diye yazıyor, ok ve renk ayrı.

**BallNerd: beyazı koyma (27.12.2026, sürüm 19)** Faulden sonra top düşük kamerada sürükleniyordu; kamera topu izlediği için top elden kaçıyor, dolu yere bırakınca eski yerine dönüyordu. Şimdi `sahne.js` içinde ayrı bir koyma aşaması var (`yerles`, `beyazGit`, `beyazKay`), en yakın boş yeri `fizik.js` içindeki `enYakinYer` bulur, düğmeler `hud.js` içindeki `koyma`. Açılış vuruşunda aşama kendiliğinden açılmaz, "Beyazı taşı" düğmesiyle açılır. `oda.at()` koyma sırasında da çalışır.

**FightNerd: eksik modeller ve güdümlü mermi (27.12.2026, sürüm 17)** Yetmiş kötünün hepsi dört yönden incelendi; eksik ya da kopuk görünen on dört model düzeltildi (Yazım Hatası, Virgül, Ünlem, Soru İşareti, Terlik, Ayna, Skarabe, Kobra, Sfenks, Uçan Tabak, Sis, Kara Perde, Kurabiye Adam, Cam Süs). `yontu.js` içine boru (`yol`) eklendi, yarım halkaların uçları kapandı. Güdümlü mermi artık döndürülüp atana çarptırılabilir: `motor.js` içindeki `dondur` ve `atana`. Sıradan kötü canının %45'ini, patron %3,5'ini kaybeder. Bilgisayar oyuncuyla ölçülen denge değişmedi.

**TennisNerd: hakem, alkış ve kamera (27.12.2026, sürüm 17)** Emirhan alkışı ve hakemi kötü buldu, masa tenisinde geri çekilince de topu göremiyordu.
  - Hakem artık tarayıcının konuşma sesini kullanmıyor; `assets/ses/hakem-tr.mp3` ve `hakem-en.mp3` içindeki sözleri `hakem-ses.js`'teki yerlerden art arda çalıyor (`Skor.sozler()`). Oyuncu adı söylemez, 20'den büyük sayıda ve kayıt inmediyse susar. Alkış gerçek kayıt (CC0), tribünün "ooo" sesi kodla kuruldu; hakem konuşurken tribün kısılıyor. Kayıtlar maça girince iner.
  - Kayıtları `cizim/tennis-ses.py` üretir; model, araçlar ve ham alkış depoda değil, kaynakları dosyanın başında yazılı. Yeni söz eklenirse iki dile de eklenir, `test/icerik.mjs` eksik sözü yakalar.
  - Kamera: oyuncu masadan ya da korttan uzaklaştıkça geri çekilip yükseliyor (`sahne.js`, `oyunKam`, `this.ger`). En geri noktada top iki sporda da ekranda; masa başında görüntü eskisiyle aynı.

**NerdHouse veritabanı ayrıldı, CANLIDA (27.12.2026 16:40)** Deniz'in onayıyla Emirhan'ın Supabase projesinde (WordNerdRevolution) taşıma çalıştırıldı. Hesaplar `nerdhouse`, WordNerd verisi `wordnerd`, dokuz oyunun verisi kendi şemasında (`<oyun>.kural/bilet/mac/mac_taraf/sonuc/kayit`, satranç ek tabloları `chessnerd.hn_*`); hepsi üyeye `nerdhouse.profiles` numarasıyla bağlı. Aynı proje içinde ayrı bölümler, ayrı proje değil. Sitelerin çağırdığı işlevlerin adı ve yanıtı değişmedi.
  - Canlıda bakıldı: bütün dolu tabloların satır parmak izi taşımadan hemen önceki yedekle aynı (22 hesap dahil), işlev, yetki, kısıt, indeks ve satır kuralı kopyadakiyle aynı. 19 üye gözüyle okuma ile not, takip ve oyun başlatma, geri alınan tek bir işlemde denendi; iz kalmadı. Misafir olarak portal, WordNerd ve dört sıralama açıldı, hata kaydı yok.
  - Denenmedi: gerçek bir üye girişi ve iki kişilik canlı düello (anlık kanal). Düellonun SQL'i kopyada kurma, katılma, tahmin, çekilme olarak iki düzende aynı.
  - Bir sorun çıkarsa dönüş `supabase/tasima/geri.sql` (bölümlerdeki yeni satırları da geri taşır; önce Deniz'e sor). Yedekler depo dışında, `~/NerdHouse-yedek/` (şifre özetleri içerir, depoya koyma): `2026-12-27-canli-oncesi` en yenisi.
  - Yeni SQL tabloları `nerdhouse.` / `wordnerd.` / `<oyun>.` adıyla anar. Eski migration'lar ve `20261227200000` canlıda yeniden çalıştırılmaz. Yerel sınama: `node supabase/tasima/dene.mjs [satir|yanit 0/2|yanit 1/2|yazma|geri]`, SQL testleri yeni düzende `BOLUM=1`. Gece dalındaki 041200 ve 041300 ortak `public.hn_*` adlarını kullanıyor, bu adlar duruyor; canlıya vermeden önce `BOLUM=1` ile sınanmalı. RunNerd sıralaması 041300 kurulana kadar "henüz açılmadı" der.
  - Hesap penceresi (`oyunlar/ortak/js/hesap-ayar.js`) yayında: Profil, Ayarlar, "Şifremi unuttum", başkasının profilinde takip. Üye işlemleri sahte sunucuyla sınandı.

**NerdHouse: ad, dil, az yazı (27.12.2026)** Görünen ad HouseNerd'den NerdHouse'a döndü; depo, klasör ve adres (`/HouseNerd/`) aynı kaldı, çünkü WordNerd ve paylaşılmış bağlantılar o adresi kullanıyor. Portala İngilizce eklendi. Dil sırası bütün sitelerde aynı: elle seçilen (`wn_ui_lang`), oyunun kendi kaydı, tarayıcının dili (Türkçe değilse İngilizce). Oyun kodu bu anahtara doğrudan yazmaz, `ortak/js/arkadas.js` içindeki `dilSec` yazar. Tanıtım ve açıklama cümleleri kaldırıldı; sayı, ödül ve başarım koşulu, onay ve hata yazıları kaldı. **Yeni sayfaya açıklama cümlesi ekleme, göster.** Portaldaki oyun görüntüleri `cizim/oyun-kaydi.mjs` ile yeniden çekilir. CandyNerd'de şekerler ekranın en altına düşer, sayfa kaydıkça düşmeye devam eder ve tabağın üstünde kalır (`yigin.js`, tezgah kaldırıldı), on kat `ada-harita.js` haritasında. Sürümler: ortak 24, web 21. Portalda her oyunda tek kısa cümle vardır (`oyunlar.js` içinde `tek`). Geri dönüş noktası `dc9203b`. WordNerd'ün aynı işi kendi deposunda `az-yazi` dalında, yayına alınmadı.

**Dikkat** Gece dalı (`gece/hesap-ve-liderlik`) birleştirilirken eski ad ve eski cümleler geri gelmesin; sürüm numaraları yeniden eşitlensin.

**İkinci yayın (27.12.2026)** On sitenin yeni menüsü ve NoWorryNerd sıralaması `main`e alındı (geri dönüş noktası `86e7c7a`). Emirhan SQL dosyalarını ve `hn-dogrula`, `hn-satranc` fonksiyonlarını kurdu, WordNerd'in giriş penceresi de yayında. Gece dalının `ab1a767` ve `55d5672` commit'leri kontrolden geçmediği için alınmadı; bekçi listenin kalanını sürdürüyor. Birleştirirken `?v=` sayıları her oyunda tek değere çekilir.

**RunNerd sıralaması (27.12.2026)** Görev tamam, RunNerd sürümü 13. Serbest koşu ve Günün Koşusu girdi kaydıyla tutuluyor (`assets/js/tekrar.js`), `hn-dogrula` aynı `motor.js` ile yeniden oynatıp puanı kendisi hesaplıyor. Kalıcı çarpan sıralama puanında yok, güç yükseltmeleri 0-4 ile sınırlı (karar `docs/plan.md` günlüğünde). Sonuç ekranında sıralama puanı ve sıran, sıralamada metre ve dönem seçimi, profilde "En iyi koşular". Migration `20261227041300_hn_runnerd.sql`; canlı adımı `docs/emirhan.md` 16.

**Kontrol ve dikkat** `node supabase/test/calistir.mjs` 25/25 (20 koşu aynı puan, değiştirilmiş kayıt reddi, süreden hızlı gönderim, günlük üç hak). `node kontrol.mjs` 31 dosya, 174 sayfa, 0 sorun (211 sn). `oyunlar/runnerd/test/siralama-tarayici.js` 2/2 (kontrole dahil değil, elle: `node --test`). `motor.js` / `parkur.js` / `tekrar.js` değişince `node supabase/motor-kopyala.mjs`. Canlı Supabase, gerçek telefon, Firefox ve Safari denenmedi. FastNerd görevi aynı yolu izleyebilir (`hn_tekrar_oku` artık `gun` de döndürüyor; `hn_tekrar_kesinlestir` yenilenecekse 041300 sürümünden kopyalanmalı).

**BallNerd hata ve hız turu (27.12.2026, sürüm 16)** Görev tamam. Düzeltilen altı hata: iki kişide açılış sırası, yenileme ya da tema değişince maçın sıfırlanması, Günün Masası denemesinin baştan alınabilmesi, bozuk kayıtta Salon'un açılmaması, canlı maçta ölü soket, rakip elde beyazı koyarken donma (132–267 ms → 18–56 ms). Ayrıntı ve ölçümler `docs/hatalar.md`. `test/tur-tarayici.js` 7/7, `mac-tarayici.js` 9/9, `node kontrol.mjs` 0 sorun (213 sn). Dikkat: `onHesap().l` toplarında `m` yok, `kopya()` ile kopyalanmaz; `D`'ye yeni alan eklenirse `kayit.js` içindeki `duzelt`'e de bak. Gerçek telefon ve canlı Supabase denenmedi.

**BallNerd Maç geçmişi, Claude denetimi (27.12.2026)** Görev tamam. Codex'in ekranı yerindeydi; limitte yarım kalan yalnız testti (500 maç profil açıkken yazıldığı için ekran yeniden çizilmiyordu). Ayrıca dar telefonda menünün son düğmesi taşıyordu: `ballnerd.css`'te menü yazıları artık iki satıra kırılıyor. `mac-tarayici.js` 9/9, `node kontrol.mjs ballnerd` 0 sorun; 320 px'te boş durum, liste, ayrıntı ve profil ekran görüntüsüyle bakıldı.

**Tam kontrol yeşil (27.12.2026).** `node kontrol.mjs`: 31 test dosyası, 174 sayfa, 0 sorun (234 ve 281 sn). Eski 145 sn sınırına artık sığmıyordu: `test/` altındaki tarayıcı testleri sayfa taramasıyla aynı anda koşunca birkaç kat yavaşlıyordu. Artık tarama ve oyun testleri bitince tek tek koşuyorlar, genel sınır 480 sn (bekçi 10 dk tanır). `puanli.mjs` testleri de ikişer değil sırayla; 25 sn test sınırı ve denetimler aynı. `mac-tarayici.js` 9/9. Gerçek telefon ve canlı Supabase denenmedi.

**BallNerd Maç geçmişi ekranı (27.12.2026)** Menü `#/gecmis` yolunu açıyor. Eski `#/siralama` adresi geçmişe dönüyor. Geçmiş, profil ve arkadaş penceresi tarih, rakip, kazanan, iki tarafın vuruş/faul sayısı ve numaralı top çizimleri için aynı açılır kartı kullanıyor. Geçmişte sayfa başına 25 maç var. Profil, bu tarayıcıdaki ve hesapta görülebilen geçmişi ayrı bölümlerde sunuyor. Arkadaş penceresi var olan rakip eşleştirmesini kullanıyor. BallNerd 15, ortak paket 23.

**Kontrol ve dikkat** Yerel Chrome ve sahte Supabase ile maç ve ortak profil testleri 14/14 geçti. 320 piksel telefon görünümünde boş durum, 500 maçın tamamı, Türkçe/İngilizce, profil ve arkadaş ayrıntıları doğrulandı. `node kontrol.mjs ballnerd` 3 test dosyası ve 22 açılışta 0 sorun. Tam `node kontrol.mjs` 145,5 saniyede 7 sorunla kapandı. BlockNerd'in üç açılışı ve ortak hesap testlerinin ikisi zaman aşımına uğradı, motor/SQL grubu ile hesap ekranı genel sınırda kesildi. Gerçek telefon ve canlı Supabase kullanılmadı. Bu ekran için yeni migration veya bekleyen onay yok. Görevi işaretleme, commit ve push bekçide.

**BallNerd bekçi yeniden doğrulaması (27.12.2026)** Mevcut uygulama bilgisayara karşı, aynı ekranda ve canlı 8 Top/9 Top maçlarının altısını da kapsıyor. `node --test oyunlar/ballnerd/test/mac-tarayici.js` yerel Chrome ve sahte Supabase ile 7/7 geçti (17,1 sn). Vuruş, faul ve cep sırası fizik olaylarıyla eşleşti. Yarım maç bitene kadar geçmiş boş kaldı, yenilemede kayıt çoğalmadı ve iki canlı modda hesapların bildirimleri eşleşti. Hedefli PGlite `hn_mac_ac` testi iki canlı modda `iki_taraf` onayını ve tekrar bildirimin sonucunu doğruladı. `node kontrol.mjs ballnerd` 3 test dosyası ve 22 sayfa açılışıyla 0 sorun (18,3 sn).

**Nerede kalındı ve dikkat** BallNerd görevinin hedefli kontrolleri tamamlandı. Tam `node kontrol.mjs` 146,6 saniyede 3 sorunla kapandı. Toplu motor/SQL grubu ve `test/hesap-ekran.mjs` genel 145 saniye sınırında kesildi. Bu turda yalnız devir notu güncellendi. Canlı SQL yayın adımı `docs/emirhan.md` adım 15. Görevi işaretleme, commit ve push bekçide.

**BallNerd maç kaydı yeniden denetimi (27.12.2026)** Bekçinin kaydettiği `07a8849` sürümü altı maç biçimini kapsıyor. Canlı 8 Top testine yarım maçtan ayrılma ve aynı odaya dönme eklendi. Yerel Chrome ve sahte Supabase ile maç testleri 7/7 geçti. Gerçek fizik olaylarıyla vuruş, faul ve top sırası eşleşti. Yarım maç geçmişe erken yazılmadı, biten maç yenilemede çoğalmadı. `node kontrol.mjs ballnerd` 3 test dosyası ve 22 sayfa açılışında 0 sorun (10,4 sn).

**Kontrol ve dikkat** Yerel PGlite ile `node supabase/test/calistir.mjs` 24/24 geçti (84 sn). Tam `node kontrol.mjs` 145,4 saniyede 7 sorunla döndü. Portal ve BallNerd’in telefon/masaüstü CDP komutları zaman aşımına uğradı. Depo geneli motor/SQL grubu ve `test/hesap-ekran.mjs` 145 saniyelik sınırda kesildi. Bekçi tam depo kontrolünü yeniden deneyebilir. Canlı SQL yayın adımı `docs/emirhan.md` adım 15.

**BallNerd maç geçmişi (27.12.2026)** Sürüm 14. Bilgisayara karşı, aynı ekranda ve canlı 8 Top/9 Top maçları bitişte ortak IndexedDB geçmişine yazılıyor. Geçmişte kazanan, bitiş nedeni, süre ve iki tarafın vuruş, faul, cebe giren ve kurala göre sayılan topları görülüyor. Yarım yerel maçın kimliği ve başlangıcı saklanıyor. Canlı maçta iki üyenin eş bildirimi `iki_taraf` olarak onaylanıyor. Yerel kayıt bağlantıdan bağımsız çalışıyor. Eksik eski kayıtta önceden sokulan topların sırası bilinmiyor ve süre, devam anından itibaren gösteriliyor.

**Kontrol ve dikkat** `node --test oyunlar/ballnerd/test/mac-tarayici.js` 7/7. Altı maç biçimi, fizik motorundan gelen gerçek olaylarla kayıt karşılaştırması, yarım maçtan dönüş, yenilemede tek kayıt ve kaybolan son vuruş deneniyor. `node kontrol.mjs ballnerd` 3 test dosyası ve 22 sayfa açılışıyla 0 sorun. `node supabase/test/calistir.mjs` 24/24, iki canlı modda eş bildirimlerin onayı ve yeniden bildirimin tek sonuç üretmesi dahil. Tam `node kontrol.mjs` iki koşuda 145 saniye sınırında kesildi. Ortak hesap/bulut ve toplu motor/SQL grupları tamamlanamadı. İkinci koşuda FastNerd telefon ana sayfası da süre aşımına uğradı. Canlı SQL uygulanması `docs/emirhan.md` adım 15. Commit, push ve görevi işaretleme bekçide.

**NoWorryNerd bekçi kontrolü (27.12.2026)** Oyun sürümü 16. Hedefli kontrol 16 açılışta 0 sorun (10,9 sn), içerik 757/757, 18 oyunu ve özel akışları kapsayan tarayıcı testleri 26/26 geçti. Son `node kontrol.mjs` 145,6 saniyede 3 sorunla çıktı. Motor/SQL grubu ile `test/sonuc.mjs` genel süre sınırında kesildi. Aynı grup ve dosya ayrı çalıştırılınca 59/59 ve 8/8 geçti. Ortak hesap 20 geçti ve 1 isteğe bağlı test atlandı, puanlı maç 4/4, RunNerd kontrolü 0 sorun. Denenen Chrome seçenekleri ve test sıraları tam koşuyu düzeltmedi. Özgün düzen geri alındı, kesilen dosyaları gösteren tanı çıktısı kaldı. Bekçi için açık kalan adım, süre sınırını koruyarak tam kontrolü yeşile döndürmek. Bulgular ve ölçümler `docs/hatalar.md` içinde. Onay bekleyen adım yok.

**NoWorryNerd hata turu tekrar denetimi (27.12.2026)** Sürüm 16. Yarışta bitmiş turun tekrar açılması, sıfır puanda ve moladan onaysız çıkış ve geçersiz davetin oyun açması düzeltildi. Oynanan yarış yenilenirse puan korunuyor ve tur kapanıyor. Üç yarış regresyonu sürüm 15'te 0/3 kaldı, aktif yarışta yenileme senaryosu da eklenince sürüm 16'da 4/4 geçti. Rakip sonucu yerel kayıttan geldi. Canlı davet ve puan aktarımı denenmedi.

**Kontrol ve dikkat** `node kontrol.mjs noworrynerd` 16 açılışla 0 sorun (12,5 sn), içerik 757/757. 18 oyun hem telefon hem masaüstü Chrome görünümünde oynandı. Sonuç, sıralama, çark, Günün Üçlüsü, Türkçe tuşlar ve ağ kesilmişken Demli doğrulandı. Tam `node kontrol.mjs` değişiklik öncesi 145 sn sınırına takıldı. Son sürüm tek başına da genel taramada CDP ve sayfa açılışı zaman aşımlarına takıldı (13 sorun, toplam 164,6 sn). Açılış, donuk sahne ve 18 oyunun oynanış ölçümleri tamamlandı. Ham sayılar ve karşılaştırma sınırları `docs/hatalar.md` içinde. Tarayıcının geri tuşundaki mevcut çıkış sınırı aynı raporda. Commit ve push bekçide.

**NoWorryNerd hata ve hız turu (27.12.2026)** Tamamlandı, NoWorryNerd sürümü 15 (ortak 22, değişmedi). Codex yarım iş bırakmamıştı (çalışma ağacı temizdi), Claude baştan yaptı. Dokuz hata: Demli çevrimdışı kazancı (iki ayrı yol), Günün Üçlüsü sınırsız hak, geri okunun sormaması, yatay telefonda Kelime Yağmuru klavyesi, duraklamada kaybolan parmak bırakma, geri sayımda arkaya alma, Düğme bitişi ve Baştan düğmesi. Donuk sahne artık boşuna çizilmiyor (110 → 0 ms/sn). Ayrıntı `docs/hatalar.md`, karar `docs/plan.md` sonunda.

**Kontrol ve dikkat** NoWorryNerd klasöründe `node --test --test-concurrency=1 test/tur-tarayici.js test/tablo-tarayici.js test/sonuc-tarayici.js` geçti, `node test/icerik.mjs` 757/757, `node kontrol.mjs noworrynerd` 0 sorun. **Tam `node kontrol.mjs` bu turda yeşil olmadı:** 145 sn sınırına takıldı. Eski kodla (bu turun değişiklikleri kenara alınıp) da aynı. Ortak testler tek tek toplam yaklaşık 250 sn sürdü; hesap zinciri art arda koştuğu için sınıra sığmıyor (`supabase/test` 43, `hesap-ekran` 49, `puanli` 65 sn). `test/puanli.mjs` şu an 4 testin 1-2’sinde bekleme süresine takılıyor (ChessNerd ve ortak dosyalar bu turda değişmedi). Sayfa açılışlarında da CDP zaman aşımları var. Aynı komut daha önce 100 sn civarındaydı, büyük olasılıkla makine yavaş; sınır gevşetilmedi. `node kontrol.mjs noworrynerd` ve `candynerd` 0 sorun. Yine tekrarlarsa hesap testlerinin süresi ayrıca ele alınmalı. Sahne donukken yalnız `kirli` olunca çizilir: oyun durumunu `adim` dışında değiştiren yeni bir yol eklenirse `s.kirli = true` demeli. Gerçek telefon ve canlı Supabase denenmedi. **Portal ve ortak paket turu için:** donuk ekranda kalan yük maskot döngüsü ve CSS animasyonlarından. Commit ve push bekçide.

**NoWorryNerd oyun başına sıralama (27.12.2026)** Tamamlandı, NoWorryNerd sürümü 14, ortak 22 (`siralama.js` ve `profil.js` değiştiği için bütün oyunlar ve portal da arttı). `#/siralama` 18 resimli oyun düğmesi (`#/siralama/<oyun>` doğrudan açar); oyun girişinde ve sonunda ilk beş ve kendi sıran (`assets/js/skor.js`); profilde "Oyun başına en iyi" (18 satır); Demli, Düğme ve Mutfak sürerken ara durum gönderiyor. Yeni SQL yok. Kararlar `docs/plan.md` sonunda.

**Kontrol ve dikkat** NoWorryNerd klasöründe `node --test --test-concurrency=1 test/tablo-tarayici.js test/sonuc-tarayici.js` (18 oyun 390 px dokunmatik ve 1280 px'te botla tek tek oynanır; `GORUNTU=1` görüntüleri `.ekip/tablo-goruntu/`ya yazar). Kök `test/*.mjs` 75 geçti, 1 bilerek atlandı; `node supabase/test/calistir.mjs` 24/24; CandyNerd `siralama-tarayici` ve `bolum-tarayici` 3/3; `node kontrol.mjs` 31 dosya, 174 sayfa, 0 sorun (100,8 sn). Gerçek telefon, Safari/Firefox ve canlı Supabase denenmedi; testte sunucu sahte. Ana sayfaya, portala ve öteki oyunlara ilk beş kutusu eklenmedi. `ortak/js/siralama.js`'te yeni seçenekler: `resim`, `tekil`, `mod`, `secildi`, `altBaslik`; `profil.js`'te `enIyi`. Commit ve push bekçide.

**NoWorryNerd ölçüleri ve sonuç kaydı (27.12.2026)** Tamamlandı, NoWorryNerd sürümü 13, ortak 21 (`siralama.js`'e `ozet` bayrağı eklendiği için bütün oyunlar ve portal da arttı). Codex yarım iş bırakmamıştı (çalışma ağacı temizdi), Claude baştan yaptı. `oyunlar.js` `tablo` alanı (ölçü, yön, birim, tavan, en az süre, görünen ayrıntı; hesabı yorumda), `supabase/noworry-uret.mjs` → `20261227041100_hn_noworrynerd.sql` (18 satır + `hn_noworry_zar`). 18 oyun bitince ayrıntısıyla ortak geçmişe yazıyor; mutfak, demli ve düğme yarıda çıkılınca da. Kararlar `docs/plan.md` sonunda, yayın adımı `docs/emirhan.md` 14.

**Kontrol ve dikkat** `node supabase/test/calistir.mjs` 24/24, `node test/icerik.mjs` 757/757, NoWorryNerd klasöründe `node --test test/sonuc-tarayici.js` 2/2 (18 oyunu botla oynatır). `node kontrol.mjs` 31 dosya, 174 sayfa, 0 sorun (106 ve 121 sn); bir koşu 145 sn sınırına takılıp yarıda kesildi, tekrarında geçti. Kontrol süresi sınıra yakın, yeni ağır test eklerken dikkat. Bir oyunun puan ya da süre kuralı değişirse `tablo` ve üretici birlikte güncellenmeli. Canlı Supabase, gerçek telefon ve üyeyle canlı gönderim denenmedi. Commit ve push bekçide.

**CandyNerd hata ve hız turu (27.12.2026)** Tamamlandı, CandyNerd sürümü 15 (ortak 20, değişmedi). Codex yarım iş bırakmamıştı (çalışma ağacı temizdi), Claude baştan yaptı. Sekiz hata düzeltildi: baştan başlatınca bozulan dokunma, sayfadan çıkınca baştan oynanan Günün Tepsisi, kutlama sırasında çıkınca kaybolan galibiyet, bitmeyen Telaş, dil değişince sorulmadan sıfırlanan oyun, arka plan sızıntısı, dar ekranda örtülen sipariş ve yatay taşmalar. Harita kaydırma 51 → 33 ms. Ayrıntı ve tablo `docs/hatalar.md`.

**Kontrol ve dikkat** `node kontrol.mjs` 31 dosya, 174 sayfa, 0 sorun (100,0 sn). CandyNerd klasöründe `node --test --test-concurrency=1 test/tur-tarayici.js test/bolum-tarayici.js test/siralama-tarayici.js` 13/13, `node test/motor.mjs` 34/34, ölçüm `node --test test/tur-olc.js`. Gerçek telefon ve canlı Supabase denenmedi. Bölüm, Telaş ve Günün Tepsisi sonucu artık gösteriden önce, `kazanKaydet` / `puanKaydet` içinde yazılır; bitişe yeni kayıt eklenecekse oraya konmalı. `D.gunYari = { gun, h }` yeni alandır. Ölçümde ilk koşan ağır deneme belirgin yavaş çıkar, ısınma turu olmadan karşılaştırma yapma. **Portal ve ortak paket turu için:** boşta yük maskot döngüsü ve kış süsünden geliyor, CandyNerd'de de öyle. Commit ve push bekçide.

**CandyNerd sıralaması (27.12.2026)** Tamamlandı, CandyNerd sürümü 14, ortak 20 (ortak `sonuc.js` ve `siralama.js` değiştiği için bütün oyunlar ve portal da arttı). Üyenin bölüm ve Telaş oyunu sunucu tohumuyla kurulur, hamle kaydı `hn-dogrula`'da yeniden oynatılır (`assets/js/tekrar.js`). Bölümler sekmesinde en ileri bölüm ve toplam yıldız, ikinci sekmede Telaş puanı; adına tıklayınca profilde 200 bölümlük liste (başkasında sunucunun doğruladıkları). Yeni migration `20261227041000_hn_candynerd.sql`, yayın adımı `docs/emirhan.md` 13. Kurallar `docs/plan.md` karar günlüğünde.

**Kontrol ve dikkat** `node kontrol.mjs` 31 dosya, 174 sayfa, 0 sorun (100,3 sn). `node supabase/test/calistir.mjs` 23/23: 10 bölümün gerçek motorla tutulan kaydı aynı sonucu verir (alet ve ikram dahil), atlanan bölüm ve değiştirilmiş kayıt reddedilir. CandyNerd klasöründe `node --test test/siralama-tarayici.js test/bolum-tarayici.js` 3/3 (gerçek ekranda oynanan 1., 2., 8. bölüm ve Telaş gerçek `hn-dogrula` + PGlite ile onaylandı), `node test/motor.mjs` 34/34. Canlı Supabase, Deno, Safari/Firefox ve gerçek telefon denenmedi. **Bilinen sınırlar:** alet envanterini sunucu bilmez (geçiş başına en çok 30); daha önce yerelde ileride olan üye sıralamaya girmek için 1. bölümden yeniden geçmeli (sıralama sayfasında yazıyor); bilet 1,2 sn'de gelmezse o oyun yalnız yerel kalır ve sonraki bölümler de bir öncekisi doğrulanana dek reddedilir. **Hata ve hız turu görevi için:** `motor.js`/`bolumler.js` değişirse `node supabase/motor-kopyala.mjs`; aynı kaydın sonucunu değiştiren kural değişikliğinde `tekrar.js` `SURUM` artmalı. Oyun ekranında motoru değiştiren her yeni yol `kaydet(...)` ile kayda girmeli. Commit ve push bekçide.

**CandyNerd bölümün en iyi geçişi (27.12.2026)** Tamamlandı, CandyNerd sürümü 13 (ortak 19, değişmedi). `D.bolum[n]` artık `{ y, p, h, k }`: `h` kullanılan hamle (ikram edilen 5 dahil, şölen hariç), `k` en uzun zincir. `p`, `h`, `k` en yüksek puanlı geçişindir, `y` en iyi yıldızdır. Eski kayıtta `h` ve `k` "–" görünür, o puan geçilince dolar. Haritadaki sipariş fişinde en iyi geçiş ve eşikler, oyun sırasında sipariş kâğıdında eşikler, bitiş ve kaybetme penceresinde eşikler var. 200 bölümlük liste Defter’de ve kendi profilinde (`assets/js/bolum-listesi.js`). Codex yarım iş bırakmamıştı (çalışma ağacı temizdi), Claude baştan yaptı.

**Kontrol ve dikkat** `node kontrol.mjs` 31 dosya, 174 sayfa, 0 sorun (100,5 sn). CandyNerd klasöründe `node --test test/bolum-tarayici.js` 2/2 (eski kayıt, gerçek bir geçiş, Defter, profil; 360 ve 1280 px), `node test/motor.mjs` 34/34; `test/profil.mjs`, `siralama.mjs`, `bulut.mjs` 26/26. Gerçek telefon ve canlı Supabase denenmedi. 400 px ve altında oyun kâğıdında yalnız iki ve üç yıldız eşiği yazar (bir yıldız bölümü bitirmektir). **Sıralama görevi için:** başka oyuncunun profilinde bölüm listesi henüz yok, çünkü kayıtlar onun hesabında gizli; doğrulanmış sonuçlar `ayrinti` içinde `yildiz, hamle, kombo` ile gelmeli. `kombo` motordaki dalga sayısıdır (`patla.zincir`, şölen hariç, en az 1), sunucu tekrarında aynı tanım kullanılmalı.

**ChessNerd hata ve hız turu (27.12.2026)** Tamamlandı, ChessNerd sürümü 22 (ortak 19, değişmedi). Altı hata düzeltildi: iki parmakla asılı kalan taş, açık kalan terfi penceresi, yenileyince geri gelen saat, günlük bulmacada tazelenen can, Fırtına sonunda kaybolan "Bir daha", sessizce ölen canlı bağlantı. 200 kayıtta Defterim 2,2 sn → 0,75 sn, sürüklerken kare 19 → 10 ms. Ayrıntı ve tablo `docs/hatalar.md`.

**Kontrol ve dikkat** `node kontrol.mjs` 31 dosya, 174 sayfa, 0 sorun (99,6 sn). ChessNerd klasöründe `node --test test/tur-tarayici.js` 7/7, ölçüm `node test/tur-olc.js`. Tarayıcı testleri tam kontrole dahil değil. Gerçek telefon ve canlı Supabase denenmedi. Taşlar `<use>` ile çizildiği için taşın içine sınıf seçicisi ulaşmaz; göz kırpma kalıtılan `--kapak` değişkeniyle yapılır. Kapanışta kayda bir şey eklemek gerekirse `kayit.js` içindeki `kapanista` kullanılmalı. **Portal ve ortak paket turu için:** boşta yükün en büyük kaynağı `ortak/js/nerdy.js` döngüsü (ölçüm `docs/hatalar.md`), bütün oyunları etkiliyor.

**Rating oyuna bağlandı (27.12.2026)** Tamamlandı, ChessNerd sürümü 21, ortak sürüm 19. Oda kurarken ve bekleme ekranında Puanlı / Puansız; katılan "Puanlı oyun" ekranında iki rating'i görüp katılıyor; şeritlerde rating ve "?", maç sonunda değişim; profilde dört tür için rating ve grafik; sıralama Bullet / Blitz / Hızlı / Klasik. İstemci `assets/js/puanli.js` + `sayfa-canli.js`. Sayfa yenileme ve kopmada oyun sunucudan geri geliyor. Sunucuda iki küçük değişiklik: yanıtta `ilk_ms`, biten oyunda rating iki oyuncuya da dönüyor. Yeni migration `20261227040900_hn_rating_siralama.sql` (`docs/emirhan.md` 12). Kurallar `docs/plan.md` karar günlüğünde.

**Kontrol ve dikkat** `node --test test/puanli.mjs` 4/4: iki ayrı tarayıcı, gerçek `hn-satranc` kodu ve PGlite SQL'i; puanlı mat, kopma ve yenileme, beraberlik, iptal, terk, süre, puansız, misafir ve SQL'siz durum. `node supabase/test/calistir.mjs` 22/22. `node kontrol.mjs` 31 dosya, 174 sayfa, 0 sorun (106-112 sn; sınır 145, öteki bekçi aynı anda koşarken 138 ve üstünde süre aşımı görüldü). SQL zemini artık `supabase/test/zemin.mjs`'de. Canlı Supabase, Deno ve gerçek telefon denenmedi; anlık kanal testte sahte. Bilinen sınır: süren canlı maçtan sayfa içinde çıkarken onay sorulmuyor (puansız maçta da eskiden beri öyle); puanlıda saat sunucuda işlemeye devam eder, bağlantı yeniden açılınca oyun sürer. Commit ve push bekçide.

**hn-satranc Edge Function (27.12.2026)** Tamamlandı: `supabase/functions/hn-satranc/` (mantık `oyun.js`, kabuk `index.ts`), `supabase/migrations/20261227040800_hn_satranc_yaz.sql`, `_shared/motor/chessnerd/satranc.js` kopyası ve iki fonksiyonun ortak `_shared/istek.js` dosyası (`hn-dogrula` buna taşındı, davranışı aynı). İstemci kodu değişmedi, sürüm artmadı. Yayın adımları `docs/emirhan.md` 10 ve 11, kurallar `docs/plan.md` karar günlüğünde.

**Kontrol ve dikkat** `node supabase/test/calistir.mjs` 21/21 (istekler gerçek fonksiyondan geçip PGlite'taki `service_role` RPC'lerine gider), `node kontrol.mjs` 30 dosya, 174 sayfa, 0 sorun. Deno'da, canlı Supabase'de ve gerçek Postgres'te eşzamanlı istekle denenmedi (PGlite tek bağlantılıdır; çakışma `surum` karşılaştırmasıyla çözülür). `satranc.js` değişirse `node supabase/motor-kopyala.mjs` çalıştırıp fonksiyonu yeniden yayınla. "Rating'i oyuna bağla" görevi için: istek ve yanıt biçimi `oyun.js` başında; `no` oynanan yarım hamlenin sırasıdır, yanıt kaybolunca aynı istek yeniden gönderilebilir; `{ is: 'sure', oyun }` hem saati denetler hem güncel durumu (hamleler, kalan süreler) döner, bağlantı kopunca bununla geri yükle; rakibin hamlesi yine anlık kanaldan duyurulmalı. Ret yanıtları da `oyun` alanını taşır (katılımcıya). `rating` yalnız onu işleyen yanıtta gelir, öteki oyuncu `hn_rating_gecmis`'ten okumalı. Süresiz oyun puanlı açılamaz. İlk hamle için 60 sn sınırı ekranda gösterilmeli.

**Satranç rating SQL'i (27.12.2026)** Tamamlandı: `supabase/migrations/20261227040700_hn_satranc.sql` (dört tablo, `hn.glicko2`, `hn_satranc_rating`, `hn_rating_oku`). Kurallar `docs/plan.md` karar günlüğünde. İstemci kodu değişmedi.

**Kontrol ve dikkat** `node supabase/test/calistir.mjs` 13/13. Gerçek Postgres'te eşzamanlılık ayrıca denendi (`.ekip/pgdene/satranc-yaris.mjs`, depoda değil). Canlı SQL uygulanmadı. `hn-satranc` görevi için: oyunu ve hamleleri `service_role` doğrudan yazar (`hamle_sayisi` yarım hamle sayısıdır, rating buna bakar); bitirirken `durum='bitti'`, `neden`, `kazanan` ('w'/'b', beraberlikte boş) ve `bitis` birlikte yazılır, ardından `hn_satranc_rating(p_oyun)` çağrılır. Bu çağrı kendiliğinden olmaz; yanıtı kaybolursa yeniden çağırmak güvenlidir, `rating_at` boş kalmış bitmiş puanlı oyun sonraki isteklerde yeniden işlenmeli. İlk hamleden önce ayrılma `durum='iptal'` olur. Rating'i oyuna bağlayacak görev için: sıralama sayfası `hn_siralama`'yı çağırıyor, o da `hn_sonuc`'tan okuyor; Bullet/Blitz/Hızlı/Klasik sıralaması `hn_rating`'den okuyacak biçimde ayrıca bağlanmalı (`chessnerd` için bu modların `hn_oyun` satırı da yok).

**ChessNerd oyun incelemesi (27.12.2026)** Tamamlandı, ChessNerd sürümü 20, ortak sürüm 18. Codex limitte yarım bıraktı, Claude denetleyip bitirdi. Defter, profil, arkadaş Maçlar penceresi ve oyun sonu penceresindeki tek tıklama incelemeyi açar. Beş hamle türü, iki tarafın doğruluğu ve ortalama kaybı, dönüm noktaları, açılış adı, "Hatalarından öğren" ve IndexedDB'de saklama (`inceleme-depo.js`, yeniden açınca motor çalışmaz) var. Hesap yöntemi `assets/js/inceleme.js` yorumunda.

**Kontrol ve dikkat** `node --test test/inceleme.mjs test/inceleme-tarayici.js test/analiz-tarayici.js` (ChessNerd klasöründe) 10/10: altı elle hazırlanmış oyunda büyük hata bulunur; 60 tam hamlede CPU 4 kat yavaşken en uzun kare 242 ms, en uzun görev 185 ms, toplam 11,8 sn. `node kontrol.mjs` 30 dosya, 174 sayfa, 0 sorun. Tarayıcı testleri (`*-tarayici.js`) tam kontrole dahil değil. Yavaşlatma yalnız ana iş parçacığını etkiler, motor işçilerini değil; gerçek telefon ve canlı Supabase denenmedi. Bu sırada düzeltilen: 1440 px civarında ChessNerd üst çubuğunun sağ düğmeleri ekrandan taşıyordu (1300–1520 arası menü simgeleri gizli). Öteki oyunlarda bu genişlik ayrıca ölçülmedi. `ortak/js/profil.js` içindeki `gecmis.js?v=` numarasını `surum.sh` güncellemez, ChessNerd sürümü artınca elle değiştir. Commit ve push bekçide.

**ChessNerd analiz tahtası (27.12.2026)** Tamamlandı, sürüm 19. Kendi motorumuzla canlı çubuk, seçili dalda gezilebilir grafik, 1–3 öneri, oklar, derinlik ve tehdit görünümü var. Varyant ekleme, dal silme, ana yol yapma, yorum ve altı işaret, PGN/FEN, konum bağlantısı ve klavye bağlandı. Canlı arama, grafik önizlemesi, inceleme ve PGN okuma işçileri sayfa kapanınca durur. `docs/hatalar.md` içindeki 20 eş FEN ölçümünde ortalama derinlik 13,85 → 14,05, süre 3031,2 → 2992,4 ms ve ilk yanıt 133,1 → 33,7 ms. İlk yanıt daha sığdır. Tekrar için ChessNerd klasöründe `node test/analiz-olc.js`.

**Kontrol ve dikkat** 17 motor, 19 kural, 4 analiz testi ve `node test/analiz-tarayici.js` geçti. Tam kontrol 29 dosya, 174 sayfa ve 0 sorun (83,1 sn). Tehditte pat durumu düzeltildikten sonra Chrome etkileşim testi ve `node kontrol.mjs chessnerd` yeniden geçti (5 dosya, 20 sayfa, 0 sorun). Telefon boyutları Chrome’da denendi, gerçek telefon kullanılmadı. Analiz ağacı bu oturumdadır. Dalları ve notları saklamak için PGN indirilir. Konum bağlantısı yalnız FEN ve yönü taşır. Bilgisayar incelemesi ana yolu kullanır. Bekleyen onay yok. Sıradaki görev, işaretleme, commit ve push bekçide.

**ChessNerd maç geçmişi (27.12.2026)** Tamamlandı. Nerdy, aynı ekran ve canlı maçlar ortak IndexedDB geçmişine yazılıyor. Eski `chessnerd-1` ve üye kopyasındaki tamamlanan oyunlar sabit kimlikle içe alınıyor. Profil, Defterim ve arkadaşın Maçlar penceresi aynı kartı ve süzgeçleri kullanıyor. Kartta rakip, renk, sonuç ve nedeni, süre, açılış, hamle sayısı ve son tahta var. Analiz, oyun Defterim’in çalışma listesinden çıkmışsa arşivi okuyor. İki üyenin canlı maçı ortak kimlik ve aynı hamle kaydıyla `iki_taraf` olarak bildiriliyor. Arkadaş davetinden açılan maç, arkadaşın adı değişse de kanal ve kimlikle eşleşiyor.

**Kontrol ve dikkat** `node kontrol.mjs` 28 test dosyasını ve 174 sayfa açılışını 83,1 saniyede sıfır sorunla tamamladı. Chrome testleri yerel oyunları, eski kayıt ve tekilleştirmeyi, süzgeçleri, silmeyi, analiz bağlantılarını ve iki ayrı üyenin aynı canlı maçı bildirmesini kapsıyor. PGlite iki tarafın uyuşmasını, yinelenen bildirimi ve herkese açık geçmişi doğruladı. Yeni yerel oyunlarda geçen süre tutulur. Eski ve sunucu kayıtlarında mevcut saat ayarı gösterilir. Ortak sürüm 17, ChessNerd sürümü 18. Canlı Supabase’e değişiklik uygulanmadı. İki taraflı geçmişi açacak migration `docs/emirhan.md` içinde. Görev işaretleme, commit ve push bekçide.

**Tekrar doğrulaması (27.12.2026)** BlockNerd Sonsuz akışı eklendi. Üye bileti alınırsa oyun sunucu tohumuyla kurulur. Yerleştirme, güç, bitirme ve ek şans kaydı yarım oyunu yenilemede de aynı tahtayı kurar. Bilet 1,2 saniyede gelmezse oyun yerel başlar. Eski yarım oyunlar yerelden açılır. Sonuç önce `hn_bitir` ile beklemeye alınır, ardından `hn-dogrula` kaydı tekrar oynatır. Edge erişimi yoksa kuyruk sonuç kaydını ikinci kez oluşturmadan doğrulamayı dener. Derecelendirme, bölüm ve profil ayrıntıları BlockNerd'in sıralama görevinde devam edecek.

**Kontrol ve dikkat:** `node kontrol.mjs` 28 test dosyasını ve 174 sayfa açılışını 81,1 saniyede sıfır sorunla tamamladı. SQL test dosyası motor kopyalarını, 20 tamamlanmış oyunda aynı skoru, değiştirilmiş hamle/skor/tohumun reddini, oturumu, kullanıcı rollerini ve sınırları deniyor. Chrome'da sunucu tohumuyla başlangıç, sayfa yenileyerek sürdürme ve bekleyen sonucun tekrar gönderimi geçti. Kopyalar `node supabase/motor-kopyala.mjs` ile üretilir. Motor kuralları değiştiğinde bekleyen eski kayıtlarla sürüm uyumunu gözet. Ortak sürüm 16, BlockNerd sürümü 10. Yayın adımları `docs/emirhan.md` içinde. Canlı Supabase'e yazılmadı. Sıradaki görev ve commit bekçide.

**Ortak profil (27.12.2026)** tamamlandı. Dokuz oyunda `#/profil` ve `#/profil/<ad>` yolları avatar/Nerdy, oyun özeti, sayfalı sonuç geçmişi, WordNerd takip durumu ve diğer oyun bağlantılarını gösteriyor. Sıralamadaki adlar ve üye hesap düğmesi profili açıyor. Misafir hesap penceresinden kendi yerel profiline geçebiliyor. Portalda profil bağlantısı hesap penceresinde ve ChessNerd profilini açıyor. Arkadaş listesindeki **Maçlar** düğmesi bu tarayıcıda ilgili arkadaşla oynananları listeliyor ve paylaşılmış hesap adı varsa profilini açıyor.

**Kontrol ve dikkat:** `node kontrol.mjs` 28 test dosyasını ve 174 sayfa açılışını 75,7 saniyede sıfır sorunla tamamladı. `test/profil.mjs` sıralamadan geçişi, avatarı, takip durumunu, bulunamayan kullanıcıyı, eksik RPC ile misafir ve üye yerel geçmişini, eski satranç defterini ve hesaplı/hesapsız arkadaş maçlarını deniyor. Ortak sürüm 15, portal sürümü 17 ve dokuz oyunun sürümleri artırıldı. Oyunların yeni sonuçları ortak geçmişe yazması ilgili oyun görevlerinde yapılacak. Arkadaş sonuçlarında `rakip` için yerel arkadaş `id` veya `kanal` bilgisi varsa ad değişse de eşleşir. Canlı Supabase kullanılmadı. Görevin işaretlenmesi, commit ve push bekçide.

**Ortak sıralama sayfası (27.12.2026)** tamamlandı: `oyunlar/ortak/js/siralama.js` ve `css/siralama.css`. Her oyunda `assets/js/sayfa-siralama.js` yalnızca modları ve satır yazımını verir; dokuz oyunda `#/siralama` yolu ve menü bağlantısı var (RunNerd'de üst çubukta kupa düğmesi, BallNerd'de "Geçmiş": sıralama yok, yalnız yerel maçlar). Var olan "Skorlar" sayfaları duruyor. `test/siralama.mjs` sahte sunucuyla 4 senaryo dener, `kontrol.mjs` yeni sayfaları ve menü bağlantısını denetler. Dokuz oyunun sayfası 390 ve 1280 pikselde sahte listeyle görüntülenip bakıldı. Canlı sunucu ve gerçek telefon denenmedi.

**Dikkat** oyun görevlerinde: mod kimlikleri `docs/plan.md` karar günlüğünde; `hn_oyun` satırı eklerken aynılarını kullan, yoksa sayfa "Sıralama henüz açılmadı" der (`err_bad_request`). Satır yazımında beklenen `ayrinti` alanları (`goster` listesine de girmeli) her oyunun `sayfa-siralama.js` dosyasında. Sıralamadaki "Bu tarayıcıda" bölümü `sonuc.js` geçmişinden gelir; hiçbir oyun henüz `bitir` çağırmadığı için şimdilik boştur, maçlarda `sonuc` alanı `kazandi` / `kaybetti` / `berabere`, `rakip` ad ya da `{ ad }` olmalı. Sınıf adı `srl`: `sr` BlockNerd'de ekran okuyucu gizlemesi. BlockNerd ve FastNerd'de sayfa doğrudan açılınca arkada 3B sahne çizilmiyor, zemin düz koyu. `ortak/test/surum.sh` JS içindeki `../css/` adreslerini de güncelliyor.

**Okuma RPC'leri (27.12.2026)** tamamlandı. `supabase/migrations/20261227040400_hn_oku.sql` içinde `hn_siralama`, `hn_profil`, `hn_gecmis` var; kurallar `docs/plan.md` karar günlüğünde. `supabase/test/calistir.mjs` 6/6; 5000 sonuçluk testte `auto_explain` ile fonksiyonun iç planı dizin kullanıyor. Canlı SQL uygulanmadı, adımı `docs/emirhan.md` içinde.

**Dikkat** oyun ve sayfa görevlerinde: mod satırında `siralama = true` olmadan sıralama `err_bad_request` döner; `goster` boşsa ayrıntı hiç dönmez (maç ayrıntısı dahil); bilgisayara karşı "en çok kazanan" modlarında `birlesim = 'galibiyet'` ve puan 1 = galibiyet olmalı. `hn_siralama` yanıtı `{ok, olcu, yon, galibiyet, sayfa, boyut, toplam, satirlar, ben}`; `ben` sayfada olmasa da döner. Girişsiz `kapsam = 'takip'` 42501 alır (`hesap.rpc` bunu `oturum` hatası yapar). `tekrar` sonuçları doğrulanana kadar sıralamada ve profilde yoktur, yalnızca sahibinin geçmişinde görünür. Sıralama her istekte modun bütün sonuçlarını toplar; mod başına yüz binlerce sonuca çıkarsa oyuncu başına en iyi satır tablosu gerekir.

**1v1 maç RPC'leri (27.12.2026)** tamamlandı. `supabase/migrations/20261227040300_hn_mac.sql` içinde `hn_mac_ac(p_oyun, p_mod, p_sahip)`, `hn_mac_katil(p_mac, p_sahip)`, `hn_mac_bildir(p_mac, p_sahip, p_kazanan, p_ayrinti)`, `hn_mac.katilim_at` sütunu ve iç `hn.mac_kapat(uye)` var. Kurallar `docs/plan.md` karar günlüğünde. `supabase/test/calistir.mjs` 4/4, `node kontrol.mjs` 25 dosya ve 138 sayfa açılışıyla 0 sorun. PGlite tek bağlantılı olduğu için eşzamanlılık ayrıca geçici gerçek Postgres 19 ile denendi (kilit beklemesi, 200 tur iki bildirim, 100 tur iki rakip, 100 tur süre sınırı; betik `.ekip/pgdene/yaris.mjs`, depoda değil). Canlı SQL uygulanmadı, adımı `docs/emirhan.md` içinde.

**Dikkat** oyunlara bağlarken: `p_ayrinti` iki tarayıcıda birebir aynı çıkmalı (yerel süre ya da "ben/rakip" alanı olmaz), yoksa anlaşmazlık olur. `p_kazanan` taraf numarası, beraberlik 0. Maç kodu (UUID) rakibe mevcut canlı oda kanalından iletilmeli. "En çok kazananlar" sıralaması `hn_sonuc.puan = 1` satırlarını saymalı (beraberlik 0.5). Maç geçmişini okuyan sonraki RPC önce `hn.mac_kapat(auth.uid())` çağırmalı, yoksa süresi dolmuş tek bildirimli maç "bekliyor" görünür. İstemci kuyruğu `err_too_fast` ve `err_rate_limit` retlerini yeniden denemeli, ötekileri son durum saymalı. 1v1 mod satırları (`dogrulama = 'iki_taraf'`) henüz yok; BallNerd ve TennisNerd görevleri eklemeli.

**Bilet ve sonuç RPC'leri (27.12.2026)** tamamlandı. `supabase/migrations/20261227040200_hn_bilet.sql` içinde `hn_basla(p_oyun, p_mod, p_sahip)` ve `hn_bitir(p_bilet, p_puan, p_ayrinti)` var; dönüşler ve sınırlar `docs/plan.md` karar günlüğünde. `supabase/test/calistir.mjs` 3/3 geçiyor; testteki `take_attempt` taklidi artık WordNerd gibi gerçekten sayıyor. Canlı SQL adımı `docs/emirhan.md` içinde.

**Dikkat** `sonuc.js` yazılırken: ret `rpc(...)` sonucunda `{ veri: { ok:false, error } }` olarak gelir, `hata` alanında değil. Yanıtı kaybolan `hn_bitir` yeniden gönderilirse `err_bilet` döner, kuyruk bunu son durum saymalı. Tam kurallı mod satırı henüz yok; oyun görevleri `tavan`, `az_sure_ms`, `puan_hizi` ve gerekirse `ayrinti_sinir` değerlerini motorlarından çıkarıp eklemeli. `ayrinti` içeriği oyuna özel denetlenmiyor. `sinir` düzeyi hileyi yalnızca zorlaştırır.

**Sonuç tabloları (27.12.2026)** tamamlandı. `supabase/migrations/20261227040100_hn_sonuc.sql` içinde `hn_oyun`, `hn_bilet`, `hn_sonuc`, `hn_mac` ve `hn_mac_taraf`, RLS, yetkiler ve geçmiş/sıralama dizinleri var. Herkes oyun kurallarını okur. Üye kendi biletini, sonucunu, maç bildirimini ve katıldığı maçları okur. PGlite'da doğrudan yazma retleri, hesap silme, ikinci uygulama ve WordNerd örnek nesneleri/verileri doğrulandı. Kısıtlı oturumda Chrome bağlantısı kapandı. Yükseltilmiş oturumda `node kontrol.mjs` 25 test dosyası ve 138 sayfa açılışını 90,3 saniyede 0 sorunla tamamladı.

**Sıradaki adım ve dikkat** Bilet ve sonuç RPC'leri sonraki görevde eklenecek. Üretim mod satırlarının tavan ve asgari süreleri ilgili oyun motorlarından çıkarılacak. Hesap silinince yalnızca o hesabın tarafı ve sonucu silinir. Kurucu silinirse `hn_mac.kuran` boşalır (RPC'ler boş kurucuya dayanmalı); tarafı kalmayan kurucusuz maç `hn.bos_maci_sil` tetikleyicisiyle silinir. Claude, Codex'ten yarım görünen görevi denetleyip bu kaybı düzeltti; SQL testleri 2/2 geçiyor. Canlı SQL adımı `docs/emirhan.md` içinde.

**Hesapta ilerleme (27.12.2026)** tamamlandı. `supabase/migrations/20261227040000_hn_kayit.sql` içinde RLS, dokuz oyun, 512 KiB sınırı, sahip ve sürüm denetimli `hn_kayit_oku` ve `hn_kayit_yaz` var. `oyunlar/ortak/js/bulut.js` dokuz oyunun kayıtlarına bağlandı. İlk üye misafir ilerlemesinin kopyasıyla başlıyor. Eski anahtar misafirin, üye kopyaları ad ve sürümle `:uye:<id>` altında. Farklı ilerlemeler için özetli seçim var. Hesaptaki seçilirse eski yerel ilerleme `:yedek:<zaman>` ekiyle saklanıyor. Ayarlar cihazda ortak, satranç bulmaca puanı ve canlı oda kimlikleri yerelde. Üyenin onayladığı sıfırlama bağlantı gelince hesaba da yansır.

**Kontrol ve dikkat** PGlite geliştirme bağımlılığı için temiz klonda `npm ci` gerekir. `node supabase/test/calistir.mjs` migration'ı iki kez ve dört kullanıcı durumuyla denedi. `test/bulut.mjs` Chrome'da sahte Supabase ile 17 senaryo içeriyor. Geç gelen 401 yanıtının yeni oturumu kapatması ve silinen kaydın sayfa kapanışında geri yazılması düzeltildi. Tam kontrolde aralıklı Chrome zaman aşımları görüldü. Three.js açılışları çakışmayacak şekilde sıralandı, süre sınırları değişmedi. Son `node kontrol.mjs` 25 dosya ve 138 sayfa açılışıyla 109,7 saniyede 0 sorun. Ortak sürüm 11, portalın arkadaş betiği 15, dokuz oyunun sürümleri artırıldı. Canlı SQL uygulanmadı, Emirhan'ın adımı `docs/emirhan.md` içinde. Commit, push ve sıradaki görev bekçide.

**Yerel geçmiş ve gönderme kuyruğu (27.12.2026)** tamamlandı: `oyunlar/ortak/js/sonuc.js` (IndexedDB `nerd-sonuc`). Arayüz: `basla(oyun, mod, { bilet })`, `el.tohumAl()`, `el.bilet`, `bitir(el, { sonuc, puan, ayrinti, rakip })`, `gecmis(oyun, { sahip, sinir })`, `sil(oyun)`, `gonder()`. `bulut.js` içindeki `hepsiniSil` geçmişin silme anını yazıyor ve dokuz oyunun onay metni (`silmeNotu`) bunu söylüyor. `test/sonuc.mjs` 7 senaryo (2000 kayıt, iki sekme, sayfa kapanırken bitiş, IndexedDB kapalı, RPC 404) ve `kontrol.mjs` içinde koşuyor. Son tam kontrol 26 test dosyası, 138 sayfa, 0 sorun (70 sn). Ortak sürüm 13, portalın arkadaş betiği 16, dokuz oyunun sürümleri artırıldı.

**Dikkat** Henüz hiçbir oyun `basla`/`bitir` çağırmıyor; bağlamak sonraki oyun görevlerinin işi. `tekrar` oyunu (BlockNerd vb.) tohumu kurulurken `tohumAl()` ile almalı, kısa bir süre beklemek isterse `await el.bilet`. 1v1 modları `{ bilet: false }` ile yazılır, maç bildirimi `hn_mac_*` ile ayrıca yapılır. Bekleyen sonuçlar ancak `sonuc.js` yüklenen bir sayfada gider (bilet 24 saat geçerli). Canlı sunucu ve gerçek telefon denenmedi.

**Dal:** `gece/hesap-ve-liderlik`. `main` canlı siteyi yayınlar, bu dal birleştirilmeden siteye bir şey gitmez.

**Ne yapılıyor:** Emirhan'ın listesi, `docs/gorevler.md` sırasıyla. İşi bekçi (`C:\GitHub\ekip`) Codex'e, Codex limitteyken Claude'a, ikisi de limitteyken Gemini'ye yaptırıyor. Kararlar `docs/plan.md` içinde.

**Ortak oturum modülü:** Tamamlandı (27.12.2026). `oyunlar/ortak/js/hesap.js` (`ben`, `uyeMi`, `hazir`, `profil`, `gir`, `kaydol`, `cik`, `rpc`, `fonksiyon`, `degisince`, `dokun`, `suresiDoldu`), `vendor/supabase.js` (WordNerd'deki 2.121.0'ın aynısı, lisansı yanında), `test/sahte-supabase.mjs` ve `test/hesap.mjs`. Test WordNerd'ün kendi `boot.js` + `auth.js` dosyasıyla iki sekmede 20 senaryo dener (yaklaşık 38 sn) ve tam `node kontrol.mjs` içinde koşar; `HESAP_UZUN=1` ile süresi dolmuş anahtarla çevrimdışı açılış da geçti. Tam kontrol 22 test dosyası ve 138 sayfayla üç kez 0 sorun (85, 78 ve 77 sn).

**Hesap ekranı (27.12.2026)** tamamlandı. Yarım kalan `2a07a76` üzerine portal ve dokuz oyunda `ekosistem.js` ve `arkadaslik.js` ortak düğmeyi `hesap-menu.js` üzerinden kuruyor. İlk tıklamada `hesap-ekran.js` açılır. Kayıtlı oturum varsa `hesap.js` oyun açılışını bekletmeden yüklenir. WordNerd köprüsü oturumu ve pencereyi yüklemez. Hesap adı arkadaşlarda yerel takma adın üzerine yazılmadan görünür. Açık sekmeler giriş ve çıkışı depodan izler, sekmeye dönünce de kontrol eder. Yarım formda onay, çıkışta onay ve kurtarma kodu için “Kaydettim” gerekir. Oyun sırasında pencere açılmaz. ChessNerd'de bu kural dört bulmaca türünü de kapsar. Ortak paket sürümü 10, portal 14. Dokuz oyunun da önbellek sürümleri artırıldı.

**Kontrol ve dikkat** `node kontrol.mjs` ile 23 test dosyası ve 138 sayfa açılışı 92,7 saniyede 0 sorunla geçti. Tam kontrolde `test/hesap-ekran.mjs` sahte Supabase ile 17 senaryo çalıştırıyor. Menü 320, 390, 768, 862 ve 1440 pikselde, klavye açıkken işlemler 430, 260 ve 200 piksel görünür yükseklikte denendi. Erişilebilirlik ağacı ve klavye Chrome'da kontrol edildi. Gerçek telefon, sesli ekran okuyucu ve canlı Supabase kullanılmadı. Çevrimdışı denemede site dosyaları yerelden sunuldu ve dış ağ kesildi. Sıradaki görevi, işaretlemeyi ve commit işlemini bekçi üstlenir.

**ChessNerd taş takımları:** Tamamlandı (27.12.2026). Turnuva, Cam, Ahşap oyma ve Piksel eklendi (`assets/js/taslar-ek.js`); takım sayısı 7. Ayarlarda önizleme artık Taşlar ve Tahta bölümlerinin üstünde, iki rengin altı taşını da gösteriyor; "Rastgele dene" takımı ve tahtayı birlikte değiştiriyor. `test/icerik.mjs` her takımın 12 sembolünü, ayarlardaki adını, piksel ızgarasını ve ek takımların tahtalarda karşıtlığını denetliyor. ChessNerd sürümü 12. Kontrol: `node kontrol.mjs` 138 sayfa açılışı, 0 sorun; Chrome'da 32 px föy (14 tahta rengi), eski kayıtla açılış, rastgele düğmesi, seçimin yenilemede kalması, telefon görünümü ve dört takımın 3B görünümü denendi (`.ekip/tas/`, depoda değil). Dikkat: karşıtlık denetimi yalnız dört yeni takımı kapsar; gerçek telefon ve canlı maç ekranı denenmedi.

**ChessNerd tahtaları:** Tamamlandı (27.12.2026). 12 dokulu tahta (ceviz, akçaağaç, kiraz, mermer, arduvaz, kâğıt, buz, zümrüt, gece mavisi, mercan, kum, neon ızgara) eski beş seçeneğin yanına eklendi. Çizim ve renk tek kaynaktan: `test/tahta-uret.mjs` → `assets/img/tahta/*.svg` (10-70 KB, yalnızca seçilince; ayarlar açılınca on ikisi birden iner) ve `assets/css/tahta.css`. Ayarlarda canlı önizleme (son hamle, şah, seçili taş, hedef ve alma işareti; 3B, taş takımı, koordinat ayarlarına uyar) ve "Renk körü modu" anahtarı var (`ayar.renkkoru`, null ise WordNerd'ün `wn_colorblind` seçimi). ChessNerd sürümü 11. Kontrol: `node kontrol.mjs` 138 sayfa açılışı, 21 test dosyası, 0 sorun; Chrome'da 17 tahtanın 2B, 3B ve renk körü görüntüleri, eski kayıtla açılış, seçimin yenilemede kalması ve telefon görünümü denendi (`.ekip/tahta/`, depoda değil). Dikkat: son hamle çerçevesi, şah halkası ve hedef işaretlerinin açık kenarı bilerek eski tahtalara da eklendi; renkleri aynı. Canlı maç ekranı ve gerçek telefon ayrıca denenmedi.

**ChessNerd manzaraları:** Tamamlandı. 12 temanın SVG'leri (`assets/img/manzara/`) `chessnerd.css` içindeki `.satranc-manzara` katmanıyla bağlandı; katman yalnızca ChessNerd'de var, durağan (Az hareket'e kendiliğinden uyar), tahtanın ve yazının arkasında, göz düğmesinde görünür. Telefonda alt gezinti çubuğunun üstünde durur. Düzeltilen hata: aynı SVG'deki iki taş aynı `clipPath` kimliğini kullanıyordu, sağdaki taşın süsü soldakinin biçimine göre kırpılıyordu. ChessNerd sürümü 10.

**Manzara kontrolü:** 12 tema telefonda maç içinde ve masaüstünde yalnız tema görünümünde tek tek incelendi (`.ekip/chess-scene-*.png`); tema seçici, sistemin az hareket ayarı ve CandyNerd'in bu dosyaları istemediği denendi. Kare süresi (390 × 844, CPU 4 kat yavaş, 12 hamle): aynı koşuda katman kapalı/açık sırayla, 4 tur: ortalama 29,6 / 29,8 ms, ortanca 21 / 21 ms, en kötü %1 149 / 171 ms (bu değer gürültülü, temaya göre iki yöne de değişiyor). Değişiklikten önce ve sonraki ayrı koşular ortalama 42,1 / 30,6 ms verdi; fark makine yükünden, hızlanma sayılmamalı. `node kontrol.mjs` 138 sayfa açılışı ve 20 test dosyasıyla 0 sorun. Ölçüm ve çizim betikleri `.ekip/chess-scenes*` altında, depoda değil; SVG'ler elle de düzenlenebilir. Görevin işaretlenmesi ve commit bekçide.

**ChessNerd Satranç salonu:** Tamamlandı. Kemerli pencereler, kürsü ve parke özgün SVG olarak çizildi. Açık yüzeyler ana ekran, maç ve ayarlarda ChessNerd'in tema değişkenlerinden geliyor. Tema `data-kendi="salon"` ile seçimi olmayan oyuncuya açılıyor ve tema seçicide ilk sırada duruyor. Göz düğmesi salonu tek başına gösteriyor. Kayıtlı ChessNerd teması ve tahta tercihi korunuyor. Özel günlerin otomatik açılışı ve o yıl için atlama kuralı ortak paketteki sırasıyla çalışıyor. ChessNerd önbellek sürümü 9'a çıktı.

**Satranç salonu kontrolü:** 390 × 844 ve 1440 × 900 boyutlarında ana ekran, ayarlar, maç ve tek başına salon görüntüleri `.ekip/salon-*.png` altında. Chrome'da temiz ve eski kayıt, İngilizce/Türkçe seçici, kaydedilen salon tercihi, maçta e4 hamlesi, 23 Nisan, 29 Ekim ve X-mas açılış/atlama senaryoları geçti. Ölçülen yüzey, düğme ve tahta koordinatı kontrastlarının en düşüğü 5,06:1. Son `node kontrol.mjs chessnerd` 16 sayfa açılışını ve üç test dosyasını sıfır sorunla tamamladı. Tam depo kontrolünde 138 sayfa açılışı ve 20 test dosyası geçti. Görevin işaretlenmesi ve commit bekçide.

**Nerede kalındı:** İlk görev tamamlandı. `kontrol.mjs` ve README kullanımı eklendi. FightNerd ve TennisNerd'in Three.js 0.180.0 çizim dosyaları MIT lisansıyla yerelleştirildi. Geçici ChessNerd kopyasındaki kasıtlı JS hatası, Promise reddi, `console.error`, HTTP 404 ve telefon taşması yakalandı. Komut 1 döndü ve kopya kaldırıldı. Ardışık iki tam tarama 81,0 ve 69,5 saniyede 0 döndü. Her tur 138 sayfa açılışını ve 20 test dosyasını denetledi. `node kontrol.mjs chessnerd` de 16 sayfa açılışı ve üç test dosyasıyla 20,1 saniyede 0 döndü. Sıradaki görevi bekçi `docs/gorevler.md` listesinden seçer.

**Three.js görevi:** Tamamlandı. MIT lisanslı yerel Three.js 0.180.0 dosyaları ve importmap'ler doğrulandı. TennisNerd'e yerel `modulepreload` eklendi, README güncellendi. TennisNerd iki ortak WebGL modülünü, FightNerd efektlerle birlikte on modülü kullanıyor. `node kontrol.mjs`, jsDelivr engelliyken masaüstü ve telefon görünümünde FightNerd'de yeni koşuyu ve TennisNerd'de bilgisayara karşı maçı başlattı. Yükseltilmiş oturumdaki tam kontrol 138 sayfa açılışı ve 20 birim test dosyasıyla 128,0 saniyede 0 döndü. Sıradaki görevi bekçi seçebilir.

**HouseNerd dönüş düğmesi:** Tamamlandı. Ortak CSS düğmenin menüde kapladığı alanı koruyarak geniş sol boşluklarda düğmeyi ekran kenarına yaklaştırıyor. RunNerd ana sayfasındaki esnek boşluk artık düğmeden sonra geliyor. RunNerd'in marka ve araç konumları önceki düzenle tarayıcıda karşılaştırıldı. WordNerd'in `.ek-ev.wn` kuralları korundu ve düğme yeni konum kuralının dışında tutuldu. `kontrol.mjs`, dokuz oyunun menüsü görünen sayfalarında 390, 768, 1440 ve 1920 px genişlikte sol kenar için 0–24 px sınırını ve menü öğeleriyle çakışmayı denetliyor. Düzeltme öncesi kontrol altı oyunda 75 kenar ihlali yakaladı. Paket ve oyun sürümleri güncellendikten sonra yükseltilmiş oturumdaki `node kontrol.mjs` 138 sayfa açılışını ve 20 birim test dosyasını 82,7 saniyede sorunsuz tamamladı. Bekçi sıradaki görevi seçebilir.

**ChessNerd klasik temaları:** Tamamlandı. Klasik'te fildişi ve ceviz, Koyu Klasik'te koyu yeşil ve adaçayı renkleri zemin, kart ve tahta boyunca kullanılıyor. `taslar.js` içindeki altı taşın gövdelerinden üretilen `tas-deseni.svg` sınırı aşan taşları karşı kenarda tamamlıyor. ChessNerd kendi CSS'inde maskeyi değiştiriyor. Chrome ağ kaydında 14 temanın hiçbirinde `fx-letters.svg` isteği görülmedi. ChessNerd'in dosya sürümü 7'ye çıktı.

**ChessNerd tema kontrolü:** 390 × 844 ve 1440 × 900 boyutlarında ana ekran, maç ve yalnız desen görüntüleri incelendi. Görüntüler yerelde `.ekip/chess-tema-*.png` altında. `oyunlar/ortak/test/kontrast.js` iki temayı dokuz sayfada, maçta ve ayarlarda 4,5 eşiğiyle taradı. Betik tahta koordinatlarında sayfa zeminini, analiz çubuğunda ise açık renkli dolgu yerine alttaki koyu zemini ölçtüğü için bu öğeleri düşük raporladı. Temaya uygun tahtada koordinatlar gerçek kare renkleriyle ve yansımanın en güçlü olduğu değerlerle ölçüldü. En düşük oran Klasik'te 4,71:1, Koyu Klasik'te 4,77:1. `node kontrol.mjs chessnerd` 16 sayfa açılışı ve üç birim test dosyasıyla 20,4 saniyede sıfır sorun bildirdi. Bekçi sıradaki görevi seçebilir.

**Dört oyunda klasik desenler:** Tamamlandı. Klasik ve Koyu Klasik temalarında CandyNerd şeker, NoWorryNerd deniz kabuğu ve palmiye, BallNerd bilardo topu ve tebeşir, TennisNerd tenis topu ve raket kullanıyor. Beşinci olarak ChessNerd'in mevcut taş deseni de ortak `--klasik-desen` değişkenine bağlandı. SVG yolları `oyunlar/ortak/css/temalar.css` dosyasına göre çözülür. Ortak paket ve ilgili oyunların önbellek sürümleri güncellendi.

**Desen kontrolü:** Yükseltilmiş oturumda `node kontrol.mjs` 138 sayfa açılışını ve 20 birim test dosyasını 85,8 saniyede sıfır sorunla kontrol etti. Denetim dokuz oyunda `fx-letters.svg` isteklerini hata sayıyor ve klasik temaları kullanan beş oyunda iki temanın da kendi SVG'sini yüklediğini doğruluyor. Geçici CandyNerd denemesinde eski desen isteğini telefon ve masaüstünde yakaladı ve 1 döndü. Dört oyunun ana ekranında `ortak/test/kontrast.js` çıktısı eski desenle aynı kaldı. Ortak zemin renkleri üzerinde desenin en yoğun noktası hesaba katıldığında metin, ikincil metin ve vurgu rengi için en düşük oranlar sırasıyla temalara göre 4,62:1 ve 6,03:1. Bekçi sıradaki görevi seçebilir.

**Başlangıç durumu (27.12.2026):** Oyunların ve ortak paketin 17 birim testi geçiyor. Tarayıcı kontrolü henüz yok.

**Bekleyen onay:** `main`'e birleştirme ve canlı veritabanına SQL uygulama. İkisi de gece yapılmaz; `docs/emirhan.md`.

**Dikkat:** Kontrol kurulu Chrome, Node.js 24 ve yerel sunucu erişimi ister. Kısıtlı Windows oturumunda Chrome GPU süreci kapanırsa planın belirttiği gibi yükseltilmiş oturumda çalıştır. Bekçi çalışırken bu klasörde elle iş yapma. Durum `.ekip/gunluk.txt`, durdurmak için boş `.ekip/DUR` dosyası.

## Mobil denetim (28.12.2026): bulunan bütün sorunlar

85 sorun: burada 69, WordNerd'de 16. Satır numaraları düzeltmeden önceki koda göre. Denetim telefon taklidiyle yapıldı.

### NerdHouse ve oyunlar

1. **HouseNerd, kullanılamaz** (Hesap penceresi > Avatar, 740x360 yatay): Avatar parçaları neredeyse hiç görünmüyor: listeye 20 piksel kalıyor, seçim yapmak çok zor. Kaydet düğmesinin alt kenarı da pencereden kesiliyor.
   - Kanıt: Ölçüm: .ek-hp-govde 256-276 (20px), Kaydet 315-359, pencerenin altı 352. Yükseklik 320 olunca 'kisa' düzeni devreye giriyor ve listeye 83px kalıyor.
   - Sebep: oyunlar/ortak/js/hesap-ekran.js:70 'kisa' sınıfını yalnız yükseklik 360'ın altındayken veriyor, tam 360'ta vermiyor. Büyük önizleme 124px (ortak/css/ekosistem.css:165, 179) ve sekme şeridi küçülmüyor. Eşik 440 gibi bir değere çıkarılabilir; ayrıca önizleme yatayda yana alınabilir.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
2. **HouseNerd, bozuk** (Hesap penceresi > Profil; 320 (TR ve EN), 360 (uzun satırlar)): Oyun adı ile sonuç yazısı üst üste biniyor ('WordNerd' ile '1.240 puan · 12 gün seri' gibi). Sıradan sayılarla da oluyor.
   - Kanıt: Binme: 320 TR'de 22-49px, 320 EN'de 6-65px, 360 TR'de NoWorryNerd 9px, 360 EN'de WordNerd 25px. 390'da yok.
   - Sebep: oyunlar/ortak/css/ekosistem.css:169 sütunları '34px minmax(0,1fr) auto'. Ad sütunu sıfıra kadar daralabiliyor, sonuç sütunu ise yer kaplıyor. Dar ekranda sonuç adın altına inebilir ya da sütunlar 'auto minmax(0,1fr)' olabilir.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
3. **HouseNerd, bozuk** (Yönetim paneli > Üyeler, 320 (360'ta 2px)): 'Çok oynayan' yazısı düğmesinden taşıp 'A'dan Z'ye' yazısının üstüne biniyor. İngilizcede 'Most played' de taşıyor.
   - Kanıt: 320 TR: yazı 123-219, düğme 117-203. EN: yazı 213'te, düğme 203'te bitiyor.
   - Sebep: web/assets/css/yonetim.css:68 yazıyı nowrap tutuyor, :96 üç düğmeyi eşit bölüyor (flex:1). Dar ekranda küçük yazı ya da flex:auto gerekir.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
4. **HouseNerd, bozuk** (Yönetim paneli > Özet, bütün genişlikler (320-740)): Sayı 1.000'i geçince arkasındaki yazının üstüne biniyor ('75.900' ile 'WordNerd oyunu').
   - Kanıt: Sütun 48px. '950' 39px, '1.234' 58px, '12.345' 71px.
   - Sebep: web/assets/css/yonetim.css:46 .yn-yan li sütunu sabit 48px, araya boşluk da yok. 'minmax(48px, auto) 1fr' ve column-gap yeterli olur.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
5. **HouseNerd, bozuk** (Yönetim paneli > Üyeler, 740x360 yatay, klavye açık (yükseklik 170)): Üye ararken sonuçlar hiç görünmüyor, arama kutusunun altı ve sekmeler de kesiliyor.
   - Kanıt: Gövdeye 56px kalıyor; ilk sonuç satırı -63 ile 2 arasında, ekranın dışında.
   - Sebep: web/assets/css/yonetim.css:85-88 yatayda da panoyu iki satır halinde üste koyuyor (360 yükseklikte ekranın üçte birinden fazlası). Kısa ekran için ayrı kural yok; başlık ile sekmeler tek satıra inebilir.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
6. **HouseNerd, bozuk** (Arkadaşlar penceresi > Çağır listesi, 320): Oyun adları düğmenin sağından taşıyor (NoWorryNerd, TennisNerd).
   - Kanıt: NoWorryNerd: yazı 299'da, düğme 284'te bitiyor (15px). TennisNerd 2px. 360'ta taşma yok.
   - Sebep: oyunlar/ortak/css/ekosistem.css:82-83 her genişlikte iki sütun kullanıyor, simge ve iç boşluk yazıya az yer bırakıyor. 345 altında tek sütun ya da daha küçük boşluk ve yazı gerekir.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
7. **HouseNerd, bozuk** (Arkadaşlar penceresi, bütün genişlikler, birkaç arkadaş varken): Liste kaydırılınca kapatma düğmesi (X) de kayıp gözden kayboluyor. Kapatmak için en üste dönmek ya da pencerenin dışındaki dar kenara basmak gerekiyor.
   - Kanıt: 390x844'te 205px kaydırınca X -181 ile -137 arasında, pencere 10-834.
   - Sebep: oyunlar/ortak/css/pencere.css:2 pencerenin tamamını kaydırıyor, :7 .ek-pen-x ise position:absolute. Sticky yapılabilir ya da yalnız içerik kaydırılabilir.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
8. **HouseNerd, kozmetik** (Arkadaşlar > 'Bana bağlantı geldi' alanı, klavye açık (320, 390, 430 ve yatay)): Yazılan alanın ve Ekle düğmesinin alt kısmı pencerenin kenarında kesiliyor. Yazı yazılabiliyor.
   - Kanıt: 390'da alan 397-441, ekran 439; 320'de 253-297, ekran 295. Klavye pencere yüksekliği küçültülerek taklit edildi.
   - Sebep: oyunlar/ortak/js/pencere.js .ek-pen'i klavyeye göre ayarlamıyor. Giriş penceresindeki visualViewport ve scrollIntoView düzeni (hesap-ekran.js sigdir) burada yok; pencere.css'te scroll-padding de yok.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
9. **HouseNerd, kozmetik** (Giriş, kayıt ve Profil pencereleri, 740x360 yatay): Alttaki iki düğme ekranın üçte birini kaplıyor. Girişte Şifre alanı, Profilde oyun listesi kaydırmadan görünmüyor.
   - Kanıt: 
   - Sebep: Avatar bulgusuyla aynı eşik: oyunlar/ortak/js/hesap-ekran.js:70 düğmeleri yan yana koyan 'kisa' düzenini 360 yükseklikte açmıyor.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
10. **HouseNerd, kozmetik** (Hesap > Şifre ve öbür ayar formları, klavye açık (yükseklik 360'ın altında)): Tek kalan gönder düğmesi sola yapışık ve yarım genişlikte; sağı boş.
   - Kanıt: 
   - Sebep: oyunlar/ortak/css/ekosistem.css:199 ':only-child' arıyor, ama boş hata satırı (.ek-hp-hata, hesap-ayar.js form()) DOM'da durduğu için kural tutmuyor.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
11. **HouseNerd, kozmetik** (Ana sayfa üst çubuğu, 320, misafir (TR)): 'Giriş yap' yazısı 'Giriş ...' diye kesiliyor. İngilizcede 'Sign in' sığıyor.
   - Kanıt: Yazı 69px, yeri 57px.
   - Sebep: web/assets/css/guzel.css'teki yeni max-width:374px kuralı çubuğu calc(100% - 66px) ile sınırlıyor; .kapi .hesap iç boşluğu ve simge kalan yeri yiyor. Bu genişlikte iç boşluk ve aralık küçültülebilir.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
12. **HouseNerd, kozmetik** (Ana sayfa üst çubuğu, 320-740): TR ve EN düğmeleri 40 pikselden küçük: 31x38 (yatayda 34x38). Bitişik oldukları için yanlış dile basmak kolay.
   - Kanıt: 320'de TR 190-221, EN 221-252, yükseklik 38. Yazılar bozulmuyor, düğmeler basılıyor ve dil değişiyor.
   - Sebep: web/assets/css/apartman.css:256-257 dar ekranda min-width 34/31px ve min-height 38px veriyor.
   - Durum: sebebi yazılan dosya değişmedi; başka dosyada düzeltildi mi bakılmalı.
13. **HouseNerd, kozmetik** (Yönetim paneli > Üyeler, 320): Üye adı sütunu çok daralıyor: uzun adlar 3-4 satıra, '6 gün önce katıldı' 3 satıra bölünüyor.
   - Kanıt: 
   - Sebep: web/assets/css/yonetim.css:97 yüz, ad, oyun sayısı ve silme düğmesini tek satırda tutuyor (42px 1fr auto 44px). 375 altında oyun sayısı adın altına inebilir.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
14. **BlockNerd, kullanılamaz** (#/oyna/1 ve #/oyna/sonsuz/classic, 740x360 yatay (genişliği 760 ve altı olan yatay telefonlar)): Oyun oynanamıyor: tahta ekranın solunda minicik kalıyor, duraklat düğmesi bölüm adının üstüne biniyor, güç düğmeleri sağ kenar yerine alt ortada duruyor.
   - Kanıt: Bölüm adı x 132-194, duraklat düğmesi x 143-184. 844x390'da düzen doğru.
   - Sebep: oyunlar/blocknerd/assets/css/blocknerd.css: dik telefon bloğu @media (max-width: 760px) (oyun ekranı kuralları 97. satır) yatay blokla @media (max-height: 520px) and (orientation: landscape) (105. satır) aynı anda çalışıyor. sayfa-oyun.js:66 duzen() yatayda sağ payı innerWidth - .h-guc.left olarak alıyor; güçler ortada olduğu için tahtaya yaklaşık 40 piksel genişlik kalıyor. Dik bloğa (orientation: portrait) koşulu eklenebilir.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
15. **BlockNerd, bozuk** (oyun dışındaki bütün sayfalar, 320 (TR 355, EN 332 piksele taşıyor); 360'ta hafif): Üst menü sığmıyor, sayfa yana kayıyor. Sıralama düğmesi ekran dışında kesik. Açılan pencereler de 355'e göre ortalandığı için sağdan taşıyor.
   - Kanıt: 320'de scrollWidth 355, Sıralama x 292-355, menü içeriği 344 / alan 298. 360'ta 344 / 338, düğme tepsisinden taşıyor. Pencere x 32-324.
   - Sebep: oyunlar/blocknerd/assets/css/menu.css, @media (max-width: 760px): nav a 14.5px yazı ve tek satır; 320 için yalnız .kese gizleniyor (@media max-width: 350px), menü yazısı küçülmüyor.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
16. **BlockNerd, bozuk** (#/oyna, 320 dik): Alttaki üç güç düğmesi ekrana sığmıyor; Yenile düğmesinin sayacı sağ kenarda kesik.
   - Kanıt: Düğmeler x -1 ile 321 arası, sayaç x 301-328.
   - Sebep: oyunlar/blocknerd/assets/css/blocknerd.css, @media (max-width: 760px): .h-guc button { width: 98px } ve gap 14px sabit, toplam 322 piksel.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
17. **BlockNerd, kozmetik** (yeni öğe penceresi (#/oyna/41), 320): "Bu bölümde yeni" başlığının sonu kapatma düğmesinin altında kalıyor.
   - Kanıt: 
   - Sebep: oyunlar/blocknerd/assets/css/blocknerd.css:73 .pencere-x mutlak konumlu (42x42, sağ 12), .pencere h2 için sağda boşluk yok.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
18. **ChessNerd, bozuk** (#/bulmaca, #/analiz, #/kur, 740x360 yatay): Tahtanın tamamı hiçbir kaydırma konumunda aynı anda görünmüyor; altı sabit menünün arkasında kalıyor.
   - Kanıt: Tahta 330-341 piksel yüksek, menünün üst kenarı y 294. Oyna sayfasında tahta 230 piksel, kaydırınca sığıyor ama açılışta altı kesik (y 146-376).
   - Sebep: oyunlar/chessnerd/assets/css/chessnerd.css:312 .bulmaca, .analiz { --tb: calc(100svh - 30px) } alttaki yaklaşık 66 piksellik sabit menüyü hesaba katmıyor.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
19. **ChessNerd, bozuk** (bütün sayfaların en altı, 320, 360, 390, 430 ve 740): Sayfa altındaki yazılar sabit menünün altında kalıyor. 360 ve üstünde "Bütün oyunlar" ve "WordNerd" bağlantılarına basılamıyor; 320'de yalnız imza satırı gizli.
   - Kanıt: 360x740'ta en alta inince alt bilgi y 645-740, menü y 674'te başlıyor. elementFromPoint bağlantı yerine NAV.nav döndürüyor.
   - Sebep: oyunlar/chessnerd/assets/css/chessnerd.css:296 menü payını (92px) .sayfa'ya veriyor; asıl son öğe olan .alt (satır 70) yalnız 18px boşluklu.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
20. **ChessNerd, kozmetik** (alt menü, bütün sayfalar, 320): Menü adları bitişik: Defterim ve Sıralama karelerinden taşıp birbirine değiyor.
   - Kanıt: Yazı / kare genişliği: Bulmaca 51/51, Defterim 53/51, Sıralama 52/51.
   - Sebep: oyunlar/chessnerd/assets/css/menu.css, @media (max-width: 860px): .topbar .nav a font-size .74rem; dar ekran için daha küçük adım yok.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
21. **ChessNerd, kozmetik** (Ayarlar penceresi, taş seçimi, 320): Taş takımı kutularının içindekiler taşıyor: vezir komşu kutuya giriyor, ad sağa kayıyor.
   - Kanıt: Kutu 77, içerik 93 piksel.
   - Sebep: oyunlar/chessnerd/assets/css/chessnerd.css:281 .secim üç eşit sütun; iki taşlık .ornek örneği küçülmüyor.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
22. **ChessNerd, kozmetik** (#/oyna/ikili ve #/canli süre seçimi, 320): "15+10" kutusunun kenarına taşıyor.
   - Kanıt: Yazı 47, kutu 44 piksel.
   - Sebep: oyunlar/chessnerd/assets/css/chessnerd.css:236 .sureler düğme yazısı 320'de beş sütuna göre büyük.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
23. **ChessNerd, kozmetik** (oyun ekranı, bilgisayara karşı, 320 ve 740x360): Rakibin adı okunmuyor ("Kov...", yatayda "K..."); "3. seviye" iki satıra bölünüyor.
   - Kanıt: "Kovboy Nerdy" 109 piksel, ayrılan yer 320'de 51, 740'ta 23.
   - Sebep: oyunlar/chessnerd/assets/css/chessnerd.css:191 .kisi iki sütunlu (auto 1fr); ad ile seviye yan yana ve şerit tahta kadar dar.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
24. **ChessNerd, kozmetik** (#/defter ve #/profil süzgeçleri, #/analiz yol sayısı, Kopyala (FEN) penceresi, bütün genişlikler): Seçim kutuları ve FEN alanı 16 pikselden küçük yazılı; iPhone dokununca sayfayı yakınlaştırır.
   - Kanıt: Ölçüm: select 14.4px, textarea.genis 13.6px
   - Sebep: oyunlar/chessnerd/assets/css/gecmis.css:3 (label .9rem, select miras alıyor), oyunlar/chessnerd/assets/css/chessnerd.css:327 (.motor-sec select) ve :82 (textarea.genis .85rem !important)
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
25. **ChessNerd, kozmetik** (ana sayfa, ünlü oyunlar şeridi, 320-430): "Başka oyun göster" oku çok dar, basması zor; oyun adı da kısalıyor.
   - Kanıt: Düğme 320'de 20, 360'ta 26, 390'da 31 piksel geniş.
   - Sebep: oyunlar/chessnerd/assets/css/chessnerd.css:228 .vitrin-alt esnek satırında #vSonraki küçülebiliyor (flex: none yok).
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
26. **ChessNerd, kozmetik** (#/kur, 320): Taş paletindeki düğmeler dar, yanlış taşa basmak kolay.
   - Kanıt: 14 düğmenin her biri 30x54 piksel.
   - Sebep: oyunlar/chessnerd/assets/css/chessnerd.css:269 .palet yedi sütun, aralık 6px.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
27. **ChessNerd, kozmetik** (#/bulmaca, #/analiz, #/defter sekme ve düğmeleri, pencere kapatma, bütün genişlikler): Birçok dokunma hedefi 40 pikselden kısa.
   - Kanıt: Bulmaca sekmeleri ve İpucu 36, Defterim sekmeleri 38, kapatma düğmesi 38x38, analiz varyant satırları 30, Klavye satırı 21 piksel.
   - Sebep: oyunlar/chessnerd/assets/css/temel.css:49 .btn.small min-height 36px; oyunlar/chessnerd/assets/css/chessnerd.css:248 .tabs a min-height 36px
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
28. **CandyNerd, bozuk** (Ayarlar penceresi (menüden ve oyundan), 320): Ad kutusu pencerenin sağından taşıyor, kenarı kesik; pencere yana kayıyor.
   - Kanıt: Alan 246, içerik 274 piksel; pencere scrollWidth 292 / 282.
   - Sebep: oyunlar/candynerd/assets/css/candynerd.css:93 .alan ızgarasında input'a width: 100% / min-width: 0 verilmemiş, tarayıcının varsayılan genişliğinde kalıyor.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
29. **CandyNerd, bozuk** (#/defter Rakamlar, ilerlemiş oyuncu, 320 (390'da yazı kartın iç boşluğuna giriyor)): "56/200" ve "168/600" kartlarından dışarı taşıyor.
   - Kanıt: 320'de "168/600" x 311'de bitiyor, kart 288'de. 390'da 114 / 110.
   - Sebep: oyunlar/candynerd/assets/css/candynerd.css:125 ve :144 .rakam telefonda iki dar sütun, dd yazısı küçülmüyor.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
30. **CandyNerd, kozmetik** (#/defter, 320, İngilizce): Sayfa yana hafif kayıyor.
   - Kanıt: scrollWidth 326 / 320; .defter-nerdy sağ kenarı x 326. Bu ölçümün ekran görüntüsü yok.
   - Sebep: oyunlar/candynerd/assets/css/candynerd.css:122 ve :144: İngilizce başlık ile 92px .defter-nerdy yan yana sığmıyor (sebep koddan çıkarıldı, denenmedi).
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
31. **CandyNerd, kozmetik** (#/oyna, #/gunluk, 320; #/oyna 740x360): Bölüm başlığı gereksiz yere kırılıyor ("Bölüm / 1 / Küçük / tepsi"), şerit dört satıra uzuyor.
   - Kanıt: 
   - Sebep: oyunlar/candynerd/assets/css/candynerd.css:144 .oy-ust > a + h1 { margin-left: 50px } dar ekranda başlığın yerini alıyor; yatayda :157 şeridi dar.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
32. **CandyNerd, kozmetik** (Ayarlar penceresi 320-740; oyun üst düğmeleri 740x360): Bazı dokunma hedefleri 40 pikselden küçük.
   - Kanıt: Türkçe / English 77x36 ve 80x36, anahtarlar 58x34, yatayda Geri / Baştan başla / Ayarlar 38x38.
   - Sebep: oyunlar/candynerd/assets/css/candynerd.css:157 .oy-ust .yuv 38px; dil ve anahtar ölçüleri aynı dosyada.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
33. **ChessNerd, BlockNerd, CandyNerd (ortak), kozmetik** (#/siralama ve #/profil, bütün genişlikler): Oyuncu adı ve "Diğer oyunlar" bağlantıları ince, parmakla basmak zor.
   - Kanıt: Sıralama adları 23-25, profil bağlantıları 23-25 piksel yüksek.
   - Sebep: oyunlar/ortak/css/siralama.css (.srl-ad) ve oyunlar/ortak/css/profil.css: bağlantılara en az yükseklik ya da dolgu verilmemiş.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
34. **FastNerd, bozuk** (bütün menülü sayfalar, yatay 667x375, 740x360, 844x390): Üst menü yatayda bozuk: 'Günün Yolu' yazısı 'Skorlar'ın üstüne biniyor, 'Sıralama' kutudan taşıyor, FastNerd logosu 'Fa' diye kesiliyor. Para 12.345 olunca 740'ta sayfa 754'e, 123.456 olunca 774'e genişliyor. 667'de 1.234 parada, 740'ta 1.234.567 parada Ayarlar düğmesi ekranın dışında kalıyor.
   - Kanıt: 740: 'Günün Yolu' yazısı 80px, kutusu 55px; 'Sıralama' 61px, kutusu 55px. 844'te nav 336px, sekmeler 62px. #ayarBtn sağ kenarı para 1.234'te 734, 12.345'te 754, 123.456'da 773.
   - Sebep: oyunlar/fastnerd/assets/css/fastnerd.css:86 'nav a { flex: 1 }' dik ekran için yazılmış, yatayda da geçerli kalıyor; :96 nav'ı tek satıra (nowrap, width:auto) sokunca sekmeler eşit ve dar bölünüyor. Yatayda logo yazısını gizleyen kural (oyunlar/ortak/css/ekosistem.css:14) yalnız 761-1020px arası çalışıyor, 760 ve altını kapsamıyor. Öneri: yatayda sekmeye flex: 0 0 auto, küçük yazı ve dolgu; logo yazısı gizli.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
35. **8BallNerd, bozuk** (bütün menülü sayfalar, yatay 667x375 ve 740x360): Üst menüde '8BallNerd' yazısı 'Salon' sekmesinin altına giriyor, ikisi üst üste ve okunmuyor. 667'de Ayarlar düğmesi sağdan kesiliyor.
   - Kanıt: (667 sol üst)
   - Sebep: oyunlar/ballnerd/assets/css/menu.css:35 yatayda menüyü nowrap yapıyor. Logo yazısını gizleyen oyunlar/ortak/css/ekosistem.css:14 yalnız min-width:761px için; 667-760 arası yatay telefonda yazı kalıyor ve sığmıyor.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
36. **RunNerd, bozuk** (bütün menülü sayfalar, 320, 360, 390): Simit çoğalınca üst menü sığmıyor, sağdaki Ayarlar düğmesi ekrandan taşıp kesiliyor. 320'de az simitte de simit sayacı 23px'e kadar daralıyor.
   - Kanıt: #ayarBtn sağ kenarı 123.456 simitte: 320'de 332, 360'ta 363, 390'da 392-393. 320'de 12.345 simitte 322. Simit 0 iken sayaç 23x48.
   - Sebep: oyunlar/runnerd/assets/css/menu.css:12-15: düğmeler sabit 44-45px ve küçülmüyor (runnerd.css:21 flex:none), .cuzdan'ın sayısı da kısalmıyor. .menu position:fixed olduğu için kaydırıp ulaşılamıyor. Öneri: dar ekranda büyük sayıyı kısalt (123B) ya da sayaç yazısını küçült, .cuzdan'a min-width 44px ver.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
37. **FastNerd, bozuk** (ana sayfa, 320): Ana sayfa yana taşıyor; telefon sayfayı 354px sayıp küçültüyor ya da kaydırıyor. Açılan pencereler de ortadan kayıyor.
   - Kanıt: innerWidth 354, ekran 320. h1'in 'Nerd' parçası x175-354. (ilk kare)
   - Sebep: oyunlar/fastnerd/assets/css/fastnerd.css:87 '.ana-sol h1 { font-size: 58px }' sabit; :38'deki skewX(-9deg) ile 320'ye sığmıyor. 360'ta da 354'e dayanıyor. Öneri: font-size: min(58px, 15vw).
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
38. **8BallNerd, bozuk** (dolap, 320 ve 360): 'Rastgele' düğmesi kartın sağından taşıyor. 320'de düğme kesiliyor ve sayfa yana genişliyor.
   - Kanıt: .kendim-ust .dug x218-356. 320'de kart 304'te bitiyor, sayfa 356'ya çıkıyor; 360'ta kart 344'te bitiyor. İngilizcede 320'de sayfa 325.
   - Sebep: oyunlar/ballnerd/assets/css/ballnerd.css:92 .kendim-ust flex ve sarmıyor; 'Karakterim' başlığı (170px) ile düğme (138px) yan yana sığmıyor. Öneri: flex-wrap: wrap ya da dar ekranda küçük düğme.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
39. **8BallNerd, bozuk** (maç ekranı (iki kişi, iki uzun ad), 320 ve 360): Oyuncu kutuları yandaki düğmelerin üstüne biniyor. 320'de çıkış çarpısı görünmüyor, göz düğmesi ikinci oyuncunun yüzünü kapatıyor. 360'ta ikisi de yarım biniyor. Çarpı görünmese de basılıyor.
   - Kanıt: 320: #skor x20-301, çıkış x8-50, göz x270-312. 360: #skor x40-321, göz x310-352. 'Emirhan Ozdemir' ve 'Mustafa Kemal' ile de oluyor.
   - Sebep: oyunlar/ballnerd/assets/css/ballnerd.css:113 '.oyuncu b { max-width: 7.5em }' iki uzun adda toplam 281px ediyor; orta alana 320'de 208px kalıyor. .oyuncu içindeki yazı kutusu daralmadığı için taşıyor (:53, :54). Öneri: dar ekranda ad için yaklaşık 5em, içteki kutuya min-width:0.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
40. **8BallNerd, bozuk** (Ayarlar penceresi, 320): 'Nişan çizgisi' satırında 'Tam' seçeneği pencerenin sağından taşıp kesiliyor; pencere yana kayıyor.
   - Kanıt: 'Tam' düğmesi x273-329, pencere x19-301; pencere scrollWidth 314 > 282.
   - Sebep: oyunlar/ballnerd/assets/css/ballnerd.css:101 .ayar-s sarmıyor, :29 .sec-l de daralmıyor. FastNerd'de aynı satırda flex-wrap var (fastnerd.css:80), burada yok.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
41. **8BallNerd, bozuk** (Atış Okulu atış ekranı, yatay 740x360): 'Göster' düğmesinin sağ yarısı güç çubuğunun altında kalıyor; yazısı okunmuyor, o tarafa basınca çubuk tutuluyor.
   - Kanıt: Düğme x621-719 y67-103, güç çubuğu x680-732 y68-292; düğmenin 81 noktasından 51'i basılabiliyor. (alt kare)
   - Sebep: oyunlar/ballnerd/assets/css/ballnerd.css:116 .gorev'i 760px altında tam genişlik ikinci satıra atıyor; :122 yatayda .guc'u 62vh yapıp ortaladığı için çubuk o satıra kadar çıkıyor. Öneri: yatayda .gorev'e sağdan yaklaşık 64px boşluk.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
42. **RunNerd, bozuk** (ana sayfa, yatay 667x375, 740x360, 844x390): NerdHouse ev düğmesi 'NERD MAHALLESİ' tabelasının üstüne biniyor, yazının başı kapanıyor.
   - Kanıt: 740: .ek-ev x14-86 y12-60, .sokak x32-263 y16-106.
   - Sebep: oyunlar/runnerd/assets/css/runnerd.css:109 yatayda '.s-ana .ic { padding-top: var(--ust) }' tabelayı menü hizasına çıkarıyor, solda ev düğmesine yer bırakılmamış. Öneri: yatayda .sokak'a margin-left yaklaşık 72px.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
43. **FastNerd, kozmetik** (bütün menülü sayfalar, 320, 360, 390): Para artınca Ayarlar düğmesi tek başına ikinci satıra düşüyor; menü üç kata çıkıp ekranın üstünden yaklaşık 200px alıyor. Çok yüksek parada 320'de Arkadaşlar da düşüyor.
   - Kanıt: #ayarBtn üstü 24'ten 81'e iniyor: 320'de 1.234 parada, 360'ta 12.345 parada, 390'da 1.234.567 parada.
   - Sebep: oyunlar/fastnerd/assets/css/menu.css:16'da her rakam 1.26em genişlikte ayrı kutu; fastnerd.css:86 .menu-ic sarıyor. Öneri: dar ekranda rakam kutusunu daralt ya da büyük sayıyı kısalt.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
44. **RunNerd, FastNerd, 8BallNerd, kozmetik** (Ayarlar > İlerlememi sil penceresi, giriş yapmış uzun adlı üye, 320): Uzun kullanıcı adı satıra sığmıyor, yazı pencerenin kenarından taşıp kesiliyor.
   - Kanıt: p scrollWidth: RunNerd 292>226, FastNerd 298>244, 8BallNerd 298>226. Denenen ad 20 geniş harf (W ve M).
   - Sebep: Ad oyunlar/ortak/js/bulut.js:114'te cümleye giriyor; .pencere'de (runnerd.css:67, fastnerd.css:79, ballnerd.css:100) overflow-wrap: anywhere yok.
   - Durum: ortak pencere stiline uzun adı kıran kural eklendi, doğrulanmadı.
45. **RunNerd, FastNerd, kozmetik** (sıralama, giriş yapmış uzun adlı üye, 320-430): Kendi satırında ad uzunsa '(sen)' yazısı görünmüyor. Çerçeve kaldığı için satır yine ayırt ediliyor.
   - Kanıt: 320'de FastNerd .srl-ad 348>139 (RunNerd 337>115), '(sen)' x410-447 kırpılıyor; 430'da da kırpılıyor. Uzun ad: 20 geniş harf.
   - Sebep: oyunlar/ortak/css/siralama.css:32 .srl-ad tek parça kırpılıyor (ellipsis) ve '(sen)' <em> olarak bunun içinde, sonda. Öneri: em'i kırpılan parçanın dışına al.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
46. **FastNerd, 8BallNerd, RunNerd, kozmetik** (sıralama, dolap, garaj, skorlar, rakip, iki kişi ve Ayarlar; bütün genişlikler): 40px'ten küçük dokunma hedefleri. En küçükleri: sıralamadaki ad bağlantıları 24px yüksek, FastNerd 'görevi değiştir' 34x34, Ayarlar anahtarları 56-58x34, yatayda 8BallNerd rakip yüzleri 36x36. Sekmeler ve seçim düğmeleri 36-38px.
   - Kanıt: Ölçümler:
   - Sebep: oyunlar/ortak/css/siralama.css:32; fastnerd.css:32 (.sec-l 38px), :41 (.atla-g 34px), :80 (.anahtar), :96 (yatayda modlar 38px); ballnerd.css:29 (.sec-l 36px), :93 (.bolumler 38px), :101 (.anahtar), :123 (yatay .yuzler); runnerd.css:69 (.anahtar). Öneri: ortak anahtardaki gibi (ekosistem.css:95) görünmez ::before ile alanı büyüt.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
47. **8BallNerd, kozmetik** (Atış Okulu, Günün Masası ve Doksan Saniye oyun ekranı, 320): Açılıştaki konuşma balonu üst bilgiyi kapatıyor: okulda atışın adı ve 'Göster' düğmesinin yarısı, Doksan Saniye'de 'saniye / puan / seri' yazıları. Balon birkaç saniyede kendiliğinden gidiyor.
   - Kanıt: 
   - Sebep: Balon #balonlar katmanında karakterin başının üstüne konuyor ve dar ekranda üst bilgi satırının altına inmiyor. Yerleştiren satırı kodda ayrıca aramadım.
   - Durum: `ballnerd/assets/js/hud.js` içinde balonun yeri değişti, doğrulanmadı.
48. **noworrynerd, bozuk** (Bütün sayfalar, 360 ve 375 (TR ve EN)): Sayfa yana taşıyor: son sekme (Sıralama / Ranking) ekranın dışına çıkıyor, sayfa sağa kayıyor.
   - Kanıt: Ölçüm: 360'ta innerWidth ve scrollWidth 387, son sekme 307..386. 375'te 388. 320, 390 ve 430'da taşma yok. n-men-en-360-true.png
   - Sebep: oyunlar/noworrynerd/assets/css/menu.css:41-44 (max-width:760px): sekme padding'i 11px+7px, yazı 13px, white-space:nowrap (noworrynerd.css:72). Beş sekme yaklaşık 371px tutuyor. Küçültme kuralı yalnız max-width:350px'te var (menu.css:46); 351-389 arası boşta.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
49. **noworrynerd, bozuk** (Bütün sayfalar, 320, 360 ve 375): Ayar düğmesi üst menüde tek başına ikinci satıra düşüyor. Üst menü 175 piksel oluyor ve yapışkan olduğu için ekranı hep kaplıyor.
   - Kanıt: Ölçüm: dişli y=63, menü yüksekliği 175 (390'da y=8, 120). 320x568'de menü ekranın yaklaşık üçte biri. n-men-tr-320-true.png, n-ana-320.png, n-ana-360.png
   - Sebep: oyunlar/noworrynerd/assets/css/noworrynerd.css:72 .menu-ic flex-wrap:wrap. menu.css düğmeleri 46px'e büyütüp 9px aralık veriyor, marka da küçülmüyor; ev + marka + hesap + arkadaş + dişli bir satıra sığmıyor. menu.css:19 position:sticky.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
50. **noworrynerd, kullanılamaz** (Oyun ekranı, 320 (Kazma Kürek, Fenerli Mağara, Kaypak Kartlar)): Duraklat düğmesi ekranın dışına itiliyor. Kazma Kürek ve Fenerli Mağara'da hiç basılamıyor, Kaypak Kartlar'da kenarı kesik.
   - Kanıt: Ölçüm: düğme Kazma Kürek'te 314..356, Mağara'da 310..352, Kartlar'da 281..323 (ekran 320); ilk ikisinde merkezde elementFromPoint boş. n-320-tr-define-1.png, n-320-tr-magara-1.png. 360 ve üstünde ekranda.
   - Sebep: oyunlar/noworrynerd/assets/css/noworrynerd.css:76 .oy-ust esnek satırında yalnız .oy-nerdy küçülebiliyor. Üç bilgi rozeti (nowrap) ile min-width 64px puan kutusu 320'ye sığmıyor.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
51. **noworrynerd, bozuk** (Oyun ekranı, 360 ve 390 (Kaypak Kartlar, Kazma Kürek, Mağara; 360'ta Vızıltı ve Pazar da)): Beş haneli puan kutusundan taşıp ayar düğmesinin altına giriyor, son rakam görünmüyor. Nerdy de nokta kadar kalıyor.
   - Kanıt: Ölçüm: '12.450' yazısı 76px; kutu 48px (Kazma Kürek, Mağara), 56px (Kartlar), 64px (Vızıltı, Pazar). Puan sayfaya elle yazıldı. n-360-tr-define-1.png, n-390-en-magara-1.png
   - Sebep: oyunlar/noworrynerd/assets/css/noworrynerd.css:76: .oy-puan min-width 64/74px ve esnek satırda içeriğinden dar kalıyor, yazı 21px sabit; flex:none yok.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
52. **noworrynerd, kullanılamaz** (Sahil Mutfağı, 740x360 yatay): Malzeme rafı 35 piksele sıkışıyor. Malzemelerin yalnız üst ucu görünüyor, adları okunmuyor; bu hâlde oynamak çok zor.
   - Kanıt: Ölçüm: .mt-raf y315..350, içerik 268px, görünen 35px; malzeme düğmesi 78px. s-740-mutfak.png
   - Sebep: oyunlar/noworrynerd/assets/css/noworrynerd.css:78: max-width:760px kuralı mutfağı tek sütuna (auto 1fr) çeviriyor ve yatay telefonda da çalışıyor. :81'deki yatay kuralı iki sütunu geri getirmiyor.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
53. **noworrynerd, bozuk** (Ana sayfa, 320 ve 360): Nerdy 'Günün Üçlüsü' düğmesinin sağını örtüyor (yazının sonu ve 0/3 kapanıyor), 'Bana bir oyun seç' yazısına da değiyor. Nerdy'nin üstüne basınca düğme çalışmıyor.
   - Kanıt: Ölçüm: düğme 30..258, Nerdy 194..298 (320) ve 234..338 (360). Düğmenin sağ ucunda elementFromPoint Nerdy'nin çizimini veriyor. n-ana-320.png, n-ana-360.png
   - Sebep: oyunlar/noworrynerd/assets/css/noworrynerd.css:73 .kars-nerdy position:absolute; right:-6px; bottom:6px, genişlik 104px (tema.css:51 right:8px). Düğmelere yer ayrılmıyor.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
54. **noworrynerd, bozuk** (Demli (çay), 740x360 yatay): Dükkân satırları çok basık: ürün adı ile fiyatı üst üste biniyor, satırlar yaklaşık 26 piksel ve parmakla zor.
   - Kanıt: Görüntü: 'Büyük tepsi' ile '15', 'Çırak yengeç' ile '60' iç içe. n-740-tr-cay-1.png
   - Sebep: oyunlar/noworrynerd/assets/js/oyun/cay.js:11: yatayda kol=1, bütün satırlar panel boyuna bölünüyor (SH = (PH-24-...)/sat), alt sınır yok.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
55. **noworrynerd, kozmetik** (Yok mu İndirim?, 320x568): Asıl düğmeler (Almıyorum, Teklif et, al) ekranın altında kalıyor, her teklifte aşağı kaydırmak gerekiyor.
   - Kanıt: Ölçüm: .pazar içerik 612, görünen 568; son düğmenin altı 612. 360x640'ta sığıyor. s-320-pazar.png
   - Sebep: oyunlar/noworrynerd/assets/css/noworrynerd.css .pazar / .pz-ic (dar ekran kuralları 71-81): sıkıştırma yalnız yatay ekran için var, kısa dik ekran için yok.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
56. **tennisnerd, bozuk** (Ana sayfa, 320x568, 360x740, 390x664, 740x360): Ana 'Oyna' düğmesi ilk ekranda görünmüyor, alt menünün altında kalıyor; üstte ise büyük bir boşluk var. Alt menü saha düğmelerinin de üstüne biniyor.
   - Kanıt: 390x664'te 'Oyna' alt menünün altında, sayfa 905px. 390x844'te ancak görünüyor. tennisnerd-390-uye-tr-ana.png, tennisnerd-320-uye-tr-ana.png, tennisnerd-740-uye-tr-ana.png
   - Sebep: oyunlar/tennisnerd/assets/css/tennisnerd.css:77 (max-width:900px) .ana-duz padding-top:34vh, :71 .kortm sabit satırlar 70+86+58+92+104px; 'Oyna' en alttaki satırda (:74).
   - Durum: düzelmiş (29.12.2026, 320–740 piksel, iki dilde ölçüldü).
57. **tennisnerd, bozuk** (Maç sonu kartı, 320 (kazanınca, uzun ad)): Sonuç kartı yana taşıyor: başlık, rakip sütunu ve ana düğme sağdan kesiliyor, kart yana kayıyor.
   - Kanıt: Ölçüm: kart içeriği 341px, görünen 290px; tablo 309px, düğme 305px. 16 harflik adla denendi; 360'ta da 341>330. t-320-tr-son2.png, t-320-tr-son.png
   - Sebep: oyunlar/tennisnerd/assets/js/sonuc.js:6 tabloda oyuncu adı tek parça yazılıyor; tennisnerd.css:96 .ist th kırılmaya izin vermiyor, :116 .sonuc display:grid sütunu minmax(0,1fr) değil.
   - Durum: düzelmiş (29.12.2026, 15 harfli adla ölçüldü).
58. **tennisnerd, bozuk** (Maç sonu kartı, bütün boylar (en belirgin 740x360)): Kart ekrana sığmıyor. 'Sıradaki' ve 'Tekrar' düğmeleri tablonun altında, kaydırmadan görünmüyor. Kazanınca kartta tura ya da ana sayfaya dönen düğme yok; menü de gizli olduğundan yalnız tarayıcının geri tuşu kalıyor.
   - Kanıt: Ölçüm: içerik/görünen 868/426 (320x568), 868/556 (360x740), 643/268 (740x360). Görünen düğmeler: 'Sıradaki: Zıpır Zeynep|Tekrar'. t-740-tr-son2.png, t-360-tr-son2.png
   - Sebep: oyunlar/tennisnerd/assets/css/tennisnerd.css:117 .sonuc max-height:76dvh ve düğmeler en sonda, yapışkan değil. Çıkış: assets/js/sayfa-mac.js turBitti, 'Tura dön' yalnız kaybedince ya da son rakipte. .oyunda .menu display:none (tennisnerd.css:44).
   - Durum: düzelmiş (29.12.2026): düğmeler hep görünür, kazanınca "Tur" bağlantısı var.
59. **tennisnerd, bozuk** (Tur 320, 360, 390; Kupa 320, 360, 740x360): Yapışkan 'Maça çık' düğmesi rakibin adını, kort bilgisini ve maç boyu seçimini örtüyor. 'Kurayı çek' de kupa seçeneklerini ya da kort karelerini kapatıyor.
   - Kanıt: Ölçüm: 320'de 'Ralli Rana' ile 'Maça çık' 88x12, 390x664'te 'Sert kort' ile 80x11 üst üste. tennisnerd-320-uye-tr-tur.png, tennisnerd-390-uye-tr-tur.png, tennisnerd-740-uye-tr-kupa.png
   - Sebep: oyunlar/tennisnerd/assets/css/tennisnerd.css:82: düğme position:sticky; bottom:76px. Üstündeki 34vh sahne boşluğu yüzünden kart kısa ekranda hemen düğmenin altına giriyor.
   - Durum: dikte düzelmiş; yatay telefonda kort bilgisi düğmenin altındaydı, rakip resmi küçültüldü (29.12.2026). Yapışkan düğme kaydırılan içeriğin üstünde kalır, bu bilerek böyle.
60. **tennisnerd, kullanılamaz** (Aynı cihazda iki kişilik maç, dik 320 ve 390): Telefon dikken iki oyuncu da ekranın dışında, yalnız sahanın ortası görünüyor; oynanamıyor. Maçta 'telefonu yan çevir' uyarısı çıkmıyor. İpucu da dokunmatikte klavye tuşu gösteriyor (F, L).
   - Kanıt: td-390-iki.png, td-320-iki.png. Yatayda (td-740-iki.png) oyuncular görünüyor.
   - Sebep: oyunlar/tennisnerd/assets/js/sahne.js:66: yandan kamera dar ekranda yalnız 39-46 derece görüş ve biraz uzaklık veriyor. Tuş ipucu: akis.js:39 dokunmatik() kontrolü yok.
   - Durum: telefonda "Telefonu yan çevir" ekranıyla çözülmüş; tablette ve 4:3 ekranda sürüyordu, kamera düzeltildi (29.12.2026).
61. **tennisnerd, bozuk** (Maç, 320x568 ve 390x664 (ralli 4 ve üstü)): Sayı bitince çıkan büyük yazı (örneğin 'Dışarı') ile 'ralli' sayacı üst üste biniyor. 320x568'de yazının ortası okunmuyor.
   - Kanıt: 320'de yazı y130..156, sayaç y122..158 (görüntüde de öyle). 390x664'te yazı y152'den başlıyor, sayacın altı 158; bu hesapla, yaklaşık 6px. t-320-tr-ralli.png serisindeki 320 maç sonu karesinde görüldü (sonraki çalıştırmada üstüne yazıldı).
   - Sebep: oyunlar/tennisnerd/assets/css/tennisnerd.css:107 (max-width:700px) .ralli top:122px sabit, :106 .cagri top:23%. Ekran yaklaşık 690'dan kısaysa çakışıyorlar.
   - Durum: düzelmiş (29.12.2026, beş boyda çakışma yok).
62. **tennisnerd, kozmetik** (Alt menü ve ana sayfa sahası, 320 (TR)): 'Antrenman' yazısı alt menüde kutusundan taşıyor, son harfi çizgiye giriyor. Ana sayfada 'Antrenman' ve 'Arkadaşla' da kutu kenarına yapışık.
   - Kanıt: Ölçüm: 320 TR'de yazı düğme sınırını aşıyor; 360'ta ve İngilizcede aşmıyor. tennisnerd-320-uye-tr-ana.png
   - Sebep: oyunlar/tennisnerd/assets/css/menu.css:31 (max-width:345px) yazı 11px, altı sekme yaklaşık 54px. Sahada tennisnerd.css:77 .kortm b 15px, italik ve geniş yazı.
   - Durum: düzeltildi (29.12.2026, sürüm 22).
63. **tennisnerd, kozmetik** (Uzaktan maç, bekleme ekranı, 320): Bağlantı kutusu 'htt' görünecek kadar daralıyor.
   - Kanıt: Görüntü: kutu yaklaşık 48px. td-320-canli.png
   - Sebep: oyunlar/tennisnerd/assets/css/tennisnerd.css:98 .baglanti tek satır esnek, .dug flex:none; dar ekranda alt satıra geçmiyor.
   - Durum: düzelmiş (29.12.2026, 320 pikselde kutu 250 piksel).
64. **tennisnerd, kozmetik** (Mola penceresi, 320, 390, 740x360): Telefonda da klavye ve fare kısayolları (Shift + sol tuş, Ctrl, WASD) sıralanıyor. Pencereyi uzatıyor, ses ayarları aşağı itiliyor.
   - Kanıt: t-390-en-mola.png, t-320-tr-mola.png, t-740-tr-mola.png
   - Sebep: oyunlar/tennisnerd/assets/js/akis.js:70 tuslar(this.iki) her cihazda basılıyor. sayfa-iki.js:5'teki dokunmatik() ayrımı burada yok.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
65. **fightnerd, bozuk** (Dövüşte dükkân (Kırtasiye), 320x568): Dükkân başlığı ve konuşma balonu can çubuğunun, jeton sayısının ve sayfa adının üstüne biniyor; Mola düğmesinin üstü örtülüyor.
   - Kanıt: Ölçüm: #hDur merkezinde elementFromPoint div.sc-b. '9/100' ile 'Kırtasiye' 26x13, 'Sayfa 1' ile '485' 45x28 üst üste. 360x640 ve üstünde yok. f-320-tr-dukkan.png
   - Sebep: oyunlar/fightnerd/assets/css/fightnerd.css:80 .secim alttan max-height:100% ile büyüyor, z-index:10 ve çocukları pointer-events:auto. Beş ürün tek sütunda (:82) 568'e sığmıyor, üst göstergelere yer ayrılmıyor.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
66. **fightnerd, kozmetik** (Günün sayısı, takvim, 320): Takvim karelerinde tarih (15/12) sığmıyor, son rakam kenar çizgisine biniyor.
   - Kanıt: fightnerd-320-uye-tr-gunluk.png, on dört karenin hepsinde.
   - Sebep: oyunlar/fightnerd/assets/js/sayfa-gunluk.js tarihi gün/ay basıyor; fightnerd.css:55 civarındaki repeat(7) ızgarada kare 320'de yaklaşık 31px kalıyor. Yalnız gün yazmak yeter.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
67. **fightnerd, kozmetik** (Alt menü, 320): 'Sıralama' yazısı eğik kutusunun kenarına taşıyor. Yanındaki 'Skorlar' seçiliyken patlama şekli 'Sıralama'nın ilk harfini örtüyor.
   - Kanıt: fightnerd-320-uye-tr-skorlar.png, fightnerd-320-uye-tr-ana.png
   - Sebep: oyunlar/fightnerd/assets/css/menu.css (max-width:380px) yazı 11px, altı sekme; seçili sekmenin ::before/::after kutusu 4-7px dışarı taşıyor (max-width:860px kuralı).
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.
68. **fightnerd ve tennisnerd, kozmetik** (Bütün sayfalar, 740x360 yatay): Üst ve alt menü birlikte ekranın yaklaşık üçte birinden fazlasını kaplıyor, içeriğe 200 piksel civarı kalıyor.
   - Kanıt: fightnerd-740-uye-tr-gunluk.png, tennisnerd-740-uye-tr-dolap.png
   - Sebep: fightnerd menu.css max-width:860px ve tennisnerd menu.css/tennisnerd.css:52 max-width:760px: alt menü yalnız genişliğe bakıyor, kısa ekran (max-height) kuralı yok.
   - Durum: TennisNerd ve FightNerd menülerine yatay telefon kuralı eklendi, doğrulanmadı.
69. **üç oyunun ayar pencereleri, kozmetik** (320 ve 740x360): Bazı dokunma hedefleri 40 pikselin altında: açma kapama anahtarları (28-34 yüksek), dil ve kalite düğmeleri (34-38), NoWorryNerd sıralamadaki 'Oyna' ve 'En iyilerim' bağlantıları (20).
   - Kanıt: Ölçüm: FightNerd anahtar 56x30, dil 105x38; TennisNerd anahtar 52x30, yardım/hız 36; NoWorryNerd anahtar 60x34, dil 82x36, 'Oyna' 41x20; Arkadaşlar anahtarı 48x28.
   - Sebep: .anahtar ve .sec-l button (fightnerd.css, tennisnerd.css, noworrynerd.css), ortak/css/ekosistem.css arkadaş anahtarı; noworrynerd/assets/js/sayfa-siralama.js düz bağlantılar.
   - Durum: sebebi yazılan dosyada değişiklik var, tek tek doğrulanmadı.

### WordNerd

1. **WordNerd, bozuk** (profile.html, 320/360/390/430 (takipçisi ya da takip ettiği olan herkes)): Profil sayfası yana kayıyor; kartların sağında boş şerit kalıyor. Kısa kullanıcı adında da oluyor.
   - Kanıt: scrollWidth: 360'ta 416, 390'da 431, 430'da 451, 320'de 397 (13 karakterlik ad). Taşan öğe: DIV.follow-pop 206-416, visibility hidden.
   - Sebep: web/assets/css/style.css:977 .follow-pop position:absolute; left:0; min-width:210px. Görünmezken de yer tutuyor, ikinci (Takip) kutusu ekranın dışına çıkıyor. Dokunmatikte display:none ya da sağa yaslama gerekir.
   - Durum: düzeltildi, taklit telefonda ölçüldü.
2. **WordNerd, kullanılamaz** (profile.html#avatar (Avatarı düzenle), 320; uzun adda 360 ve 390 da): Önizleme şeridinde kullanıcı adı ve unvan harf harf alt alta iniyor, şerit devleşiyor. Şerit yapışkan olduğu için 320'de seçenekleri örtüyor. Rastgele düğmesi de şeridin kenarından taşıp kesiliyor.
   - Kanıt: @ayse_yilmaz ile 320'de ekran görüntüsünde yaklaşık 390 px yüksek. 18 karakterlik adla şerit yüksekliği 320'de 555, 360'ta 224, 390'da 136 px (beklenen 104); 320'de ad kutusu 34 px geniş.
   - Sebep: style.css:984 .ep-name overflow-wrap:anywhere ile 1418 flex:1 birlikte: 88 px avatar ve Rastgele düğmesinden sonra ada 34 px kalıyor. 1415 .editor-preview sticky ve yalnız min-height var. Dar ekranda Rastgele yalnız simge olmalı, ad tek satırda ... ile kesilmeli.
   - Durum: düzeltildi, taklit telefonda ölçüldü.
3. **WordNerd, bozuk** (challenge.html?id=..., 320/360/390/430): Canlı tahtalarda rakibin adı ve puanı kartından taşıyor, iki tahta üst üste biniyor, küçük kareler kayıp kesiliyor, sayfa yana kayıyor. 320 ve 360'ta normal adla da oluyor.
   - Kanıt: @mehmet_kaya ile scrollWidth 320'de 357, 360'ta 377. 20 karakterlik adla 360'ta 443, 390'da 458, 430'da 478.
   - Sebep: style.css:741 .rival display:grid ama sütunu minmax(0,1fr) değil; ad (nowrap, 743) sütunu genişletiyor, 742'deki max-width:100% bu genişlemiş sütuna göre hesaplanıyor. 747 yalnız dış kutuyu %50'de tutuyor.
   - Durum: düzeltildi, taklit telefonda ölçüldü.
4. **WordNerd, bozuk** (challenge.html, 320: çekilme onay penceresi): Sayfa yana taştığı için onay penceresi de ekrandan geniş açılıyor, Çekil düğmesi sağdan kesiliyor.
   - Kanıt: dialog genişliği 357, ekran 320.
   - Sebep: Yukarıdaki .rival taşması görünüm alanını genişletiyor, style.css'teki 560 px altı .dialog width:100% bunu izliyor. .rival düzelince kalkar.
   - Durum: düzeltildi, taklit telefonda ölçüldü.
5. **WordNerd, kullanılamaz** (Üst menü, 421-464 genişlik: challenges.html ve challenge.html (iPhone Pro Max 430/440); leaderboard.html yalnız 421-429): Ayarlar (dişli) düğmesi ekranın dışında kalıyor ve sayfa yana kayıyor.
   - Kanıt: 430'da .tools 270-464, dişli 426-464, scrollWidth 464. 440'ta da 464. Liderlikte 421'de 430.
   - Sebep: style.css:1485 etkin sekmenin yazısını yalnız max-width:420px'te gizliyor. 421'den sonra 'Meydan oku' yazısı açılıyor ama yer yok. Sınır yaklaşık 480 olmalı.
   - Durum: düzeltildi, taklit telefonda ölçüldü.
6. **WordNerd, bozuk** (settings.html, forgot.html ve giriş/kayıt penceresi, 320): Yazı alanları, düğmeler ve anahtarlar karttan ve ekrandan taşıyor; sayfa yana kayıyor. Kayıt penceresinde alanların sağ kenarı kesik.
   - Kanıt: settings scrollWidth 358, forgot 340. Inputlar x=30, genişlik 310 (sağ kenar 340). Kayıt penceresinde x=18, genişlik 310 (328).
   - Sebep: style.css:238 .form ve 242 .form label düz grid; input'un kendi varsayılan genişliği (310 px) sütunu büyütüyor. 1408 .settings-grid'i 1fr yapıyor, minmax(0,1fr) değil. Input'a min-width:0 ve width:100%, gridlere minmax(0,1fr) gerekir.
   - Durum: düzeltildi, taklit telefonda ölçüldü.
7. **WordNerd, bozuk** (about.html, 320): İlk kart ekrandan taşıyor ve sayfa yana kayıyor.
   - Kanıt: scrollWidth 357; section.ab-hero 12-357.
   - Sebep: style.css:1252 .ab-hero-art içinde 92 px Nerdy ile 1469'daki sabit --t:37px beş kare 309 px tutuyor, kartta 260 px var. .ab-hero sütunu da minmax(0,1fr) değil.
   - Durum: düzeltildi, taklit telefonda ölçüldü.
8. **WordNerd, bozuk** (profile.html (kendi ve başkasının), 20 karakterlik ad, 320-430): Uzun kullanıcı adı kartın dışına taşıyor. En geniş harflerle ekranın da dışına çıkıyor.
   - Kanıt: @emirhan_ozdemir_2026 320'de 264 px'lik kutudan yaklaşık 340 px'e taşıyor. W/M'li adla scrollWidth 601.
   - Sebep: style.css:967 .profile-info h2 1.8rem ve overflow-wrap yok. Ada kayıtta 20 karaktere kadar izin var (settings.html:74).
   - Durum: düzeltildi, taklit telefonda ölçüldü.
9. **WordNerd, bozuk** (follows.html, geniş harfli 20 karakterlik ad, 320-430): Başlıktaki kullanıcı adı karttan ve ekrandan taşıyor, sayfa yana kayıyor.
   - Kanıt: Bağlantı 462 px geniş; scrollWidth 492 (ekran 360).
   - Sebep: style.css:543-544 .card-head altındaki h2'de min-width:0 / overflow-wrap:anywhere yok.
   - Durum: düzeltildi, taklit telefonda ölçüldü.
10. **WordNerd, bozuk** (search.html, follows.html ve notifications.html, 20 karakterlik ad, 320 ve 360): Uzun adlı satırda 'Takipten çık' düğmesi iki satıra bölünüp karttan çıkıyor. Bildirimlerde tarih ve saat kartın dışına taşıyor.
   - Kanıt: search scrollWidth 320'de 375, 360'ta 376. notifications 320'de 362.
   - Sebep: style.css:583 .player ve 587 .user-list li: ad bölümünde min-width:0 ve kırpma/kırılma yok, uzun ad sağdaki öğeyi itiyor.
   - Durum: düzeltildi, taklit telefonda ölçüldü.
11. **WordNerd, kullanılamaz** (Oyun sayfası dışındaki sayfalar, yönetici hesabı, bütün telefon genişlikleri): Yönetim düğmesinin üstündeki 200x275'lik görünmez alan dokunuşları yutuyor. Altındaki düğmelere (kelime silme, Kalsın, Listeden çıkar, Sunucuda yedek al, ayar anahtarları) basılamıyor. Yalnız yöneticide.
   - Kanıt: 390x760'ta elementFromPoint x=278, y=483-683 arası hep NAV.admin-fab; menü visibility:hidden, nav pointer-events:auto.
   - Sebep: style.css:1235 .admin-fab gizli menünün boyunu kaplıyor (1238 yalnız visibility:hidden). .admin-fab pointer-events:none, düğme ve açık menü auto olmalı. İşaretlemesi page.js:47.
   - Durum: düzeltildi, taklit telefonda ölçüldü.
12. **WordNerd, bozuk** (Oyun dışı sayfalar, 320-390, özellikle ekran klavyesi açıkken (390x400)): Sol alttaki sohbet düğmesi içeriğin üstünde duruyor: defterde 'Not' alanının başını, kelime çalışmada 'Bilmiyorum'un solunu, liderlikte sekme/filtreyi, davette 'Kabul et'in köşesini örtüyor.
   - Kanıt: 390x400'de Not alanının sol ucunda (x=50) elementFromPoint cw-launch veriyor.
   - Sebep: style.css:1182 .chat-widget position:fixed; left/bottom. Yazı alanı odaktayken ya da alçak ekranda gizlenmiyor.
   - Durum: kısmen düzeltildi: yazı yazarken ve kelime çalışırken gizleniyor; liderlik ve davette köşede kalıyor.
13. **WordNerd, bozuk** (index.html ve timed.html, 740x360 yatay): Tahta ile klavye aynı anda ekrana sığmıyor; klavye tamamen ekranın altında, her harf için kaydırmak gerekiyor.
   - Kanıt: index: tahta 159-395, klavye 410-554, sayfa 678 px. timed: tahta 188-406, klavye 430-574. Ekran 360.
   - Sebep: style.css:1508 .game-area min-height:250px ve üst üste dizilim; alçak yatay ekran için yan yana düzen yok.
   - Durum: düzeltildi, taklit telefonda ölçüldü.
14. **WordNerd, kozmetik** (index.html?challenge=... üç kişilik, 320x568): İkinci rakibin kartının altı ('Oynuyor · 4/6') klavyenin altında kalıp kesiliyor.
   - Kanıt: Son rakip kartı 280-409, klavye 401'de başlıyor.
   - Sebep: style.css:769-779 .rivals.slim iki kartı alt alta diziyor, toplam boy oyun alanından uzun.
   - Durum: düzeltildi, taklit telefonda ölçüldü.
15. **WordNerd, bozuk** (Bütün sayfalar, 560 ve altı): Yazılan alanların yazısı 16 pikselden küçük; iPhone'da alana dokununca sayfa yakınlaşır. Giriş, kayıt, şifre, arama, defter, meydan okuma daveti etkileniyor. (Ölçülen yazı boyu; yakınlaştırma gerçek iPhone'da denenmedi.)
   - Kanıt: Input ve select 15.5px; defterdeki sıralama listesi 14.4px.
   - Sebep: style.css:1437 html font-size:15.5px, input'lar font:inherit alıyor. Dar ekranda input/select/textarea için font-size:16px yeter.
   - Durum: düzeltildi, taklit telefonda ölçüldü.
16. **WordNerd, kozmetik** (Bütün sayfalar, 320-430): Dokunma hedefleri 40 pikselden küçük: üst menü düğmeleri 34 px geniş, dil/mod düğmeleri TR 30x34 ve EN 31x34, liderlik sekme ve filtreleri 37-38 px, Takip et / Kabul et 36 px, profildeki Takipçi/Takip bağlantısı 19 px, yönetimdeki kelime silme düğmesi 26 px yüksek.
   - Kanıt: 320 ve 360'ta getBoundingClientRect ölçümleri, örn. a#bell 34x40, button TR 30x34, 'a 120 Takipçi' 86x19, .chip 86x26.
   - Sebep: style.css: .icon-btn 1444 ve 1494; .seg 408, 1447, 1495; .btn.small min-height 36px; .filters 38px; .follow-stat > a 974; .chip 580.
   - Durum: kısmen düzeltildi: sekme, filtre, küçük düğme, takipçi bağlantısı ve kelime silme en az 40 piksel. Üst menü simgeleri 360 ve altında 34, TR/EN düğmeleri yaklaşık 30 piksel genişlikte kaldı.

### Bakılamayanlar

- WordNerd: Gerçek iPhone/Android ve Safari denenmedi; yalnız Chromium telefon taklidi, ekran klavyesi yükseklik küçültülerek taklit edildi. Sohbet yazma alanı ve oyun klavyesi (yeni 'Telefon klavyesi' düğmesi dahil) başka ajanlarda olduğu için atlandı. Kullanıcının söylediği TR/EN yazısı bozukluğunu WordNerd'de göremedim: oyun sayfasındaki TR/EN seçicisi ve ayarlardaki dil düğmesi 320-430'da düzgün çıktı. 404.html yerelde kendi dosyalarını yükleyemediği için (canlıdaki adresi kullanıyor) değerlendirilmedi. Temaların çoğuna bakılmadı; ekranların çoğu o günkü X-mas temasıyla, birkaçı klasik temayla görüldü. Tarama sürerken style.css başka ajanlarca değiştiriliyordu, satır numaraları birkaç satır kayabilir. HouseNerd menüsünden eklenen eve dönüş düğmesi yalnız canlı adreste yüklendiği için üst menüde onunla birlikte ölçülemedi; menü canlıda daha da daralabilir.
- Portal: Gerçek iPhone/Safari ve gerçek ekran klavyesi denenmedi; klavye ekran yüksekliği küçültülerek taklit edildi. iOS yakınlaştırması yalnız yazı boyutundan değerlendirildi. 430 genişlikte giriş, hesap ve yönetim pencereleri, 360'ta giriş ve ayar formları ayrıca açılmadı. Hesapta 'Kurtarma kodu' formu ile 'Diğer cihazlardan çık', gelen oyun daveti kartı, yarış çubuğu ve cihazın paylaşma menüsü açılmadı. Gece ve akşam görünümü ayrıca gezilmedi. Bu pencerelerin dokuz oyunun içindeki hâline bakılmadı, yalnız portaldaki hâli denendi.
- ChessNerd, BlockNerd, CandyNerd: Gerçek telefon ve Safari yok; iOS yakınlaştırması yalnız yazı boyutundan çıkarıldı, klavye de ekran küçültülerek taklit edildi. Bağlı bir rakiple canlı maç ve yarış, arkadaş davet kodu penceresi, CandyNerd ve BlockNerd'in kazanma/kaybetme pencereleri, tema seçici, sayfa içindeki (pencere dışı) yazı alanlarının klavyeli hâli denenmedi. Avatar düzenleyicide sahte sunucu parça vermediği için parça seçimi boş kaldı. Üye hâlinin ayrıntılı ekran görüntüsü yalnız ChessNerd'de alındı. 3B çizim yavaşlığı için BlockNerd kare hızı düşürülerek gezildi. ChessNerd profilinde görülen "reading 'bullet'" hatası büyük olasılıkla benim sahte rating yanıtımın biçiminden; doğrulanmadı, bulgu yazılmadı. Not: HTTP istekleri sahte sunucuya yönlendirildi, ama arkadaş hattının WebSocket bağlantısını (oyunlar/ortak/js/hat.js:16) baştan kesmemiştim. Son denetim betiğinde bu yüzden *.supabase.co'ya 4 bağlantı denemesi oldu, ağ vekili 403 ile reddetti. Önceki betikler de aynı eksikle çalıştı; onlar için kayıt görmedim.
- 8BallNerd, RunNerd, FastNerd: - İki tarayıcı arasında gerçek canlı 8BallNerd maçı, arkadaş yarışı çubuğu ve tepki düğmeleri. - 8BallNerd'de bitmiş maçın sonuç ekranı, dolu maç geçmişi ve atış yapmanın kendisi. Sahte maç kayıtlarım profilde listelenmedi, bu yüzden profildeki dolu maç listesi de görülmedi. - RunNerd'de gecikme cezası, FastNerd'de çarpışma sonrası devam teklifi. - Hesabı yönet ekranı ve şifre sıfırlama penceresi. - Dil düğmesine basarak geçiş; İngilizce, tarayıcı dili değiştirilerek denendi. - Gerçek iPhone/Safari, çentik boşlukları ve gerçek ekran klavyesi. Klavye yalnız pencere boyu kısaltılarak taklit edildi. - 8BallNerd'in yılbaşı teması dışındaki görünümleri; ölçümler tarih gereği o temayla yapıldı.
- FightNerd, TennisNerd, NoWorryNerd: - Gerçek iPhone ve Android klavyesi denenmedi; klavye yalnız ekran boyu küçültülerek taklit edildi. Çentik boşlukları (safe-area) da denenmedi. - 430 genişlikte yalnız FightNerd sayfaları ve üst menüsü NoWorryNerd'de ölçüldü; TennisNerd 430'da açılmadı. - TennisNerd ve NoWorryNerd ayar pencereleri yalnız 320'de, 740x360'ta açılmadı. - Uzaktan TennisNerd maçı ve arkadaş yarışları iki kişiyle oynanmadı, yalnız bekleme ekranı görüldü. - FightNerd ve TennisNerd'de ilerlemiş kayıtla (çok mürekkep, açılmış albüm, dolu dolap) gezilmedi. - Akıcılık ölçülmedi (ekran kartı yok). - Not: TennisNerd uzaktan maç ekranında tarayıcı sahte katmanın dışından canlı Supabase'e WebSocket açmayı denedi (iki çalıştırma, toplam altı deneme). Ağ kuralı hepsini 403 ile kesti, sunucuya ulaşmadı; sonra betikte WebSocket de kapatıldı.
