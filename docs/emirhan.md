# Emirhan'da kalan işler

Emirhan'ın hesabı gereken ya da bu repoda yapılamayan her şey buraya yazılır. Şifre ve gizli anahtar yazılmaz. Son görev bu dosyayı tek mesaja çevirir.

## WordNerd reposunda (WordNerdRevolution)

- Ana sayfaya (NerdHouse) dönüş düğmesi en sola yaslansın. Düğmeyi NerdHouse'deki `oyunlar/ortak/js/wordnerd.js` üst menüye (`.topbar`) koyuyor, ama WordNerd'in `web/assets/css/style.css` dosyasında menünün içeriği ortalandığı için geniş ekranda sol kenardan uzak kalıyor. Ölçü: 390, 768, 1440 ve 1920 piksel genişlikte düğmenin sol kenarı ekrandan en çok 24 piksel içeride olsun, menüdeki başka hiçbir şeyin üstüne binmesin. CSS değişince `?v=` sayısı artırılsın.

## Supabase

> **29.12.2026:** Emirhan, Deniz'i Supabase projesine ekledi. Veritabanı ve Edge Function işleri için artık Emirhan beklenmez; Deniz tarafında yapılır. Canlıya uygulamadan önce yine Deniz'in onayı ve yedek gerekir.

### Yayın (01.01.2027, bitti)

Emirhan ve Deniz onayladı, hepsi aynı gün canlıya alındı.

- Yedek: veritabanında `yedek_20270101` şeması (84 tablonun kopyası ve 147 işlevin eski tanımı, üyelere kapalı). `private.clean_avatar` ile `public.save_avatar` tanımlarının eski hali de içinde. `auth.users` içinde değil. Yayın bir süre sorunsuz giderse silinebilir, silmeden önce Deniz'e sor.
- On bir SQL dosyası şu sırayla kuruldu: `20261227200100_hn_yonetim`, `20261227200200_hn_yonetim_oyuncu`, `20261227200300_hn_fastnerd`, `20261227200400_hn_blocknerd`, `20261227200500_hn_fightnerd`, `20261227200600_hn_tennisnerd`, `20261227200700_hn_sayac`, `20261229000000_hn_huni`, `20261229000100_hn_tennisnerd_siralama`, `20270101000000_hn_skin`, `20270101000100_hn_skin_liste`. Her dosyadan sonra veritabanının yapısı yerel provayla karşılaştırıldı, aynı çıktı. Eski satırların hiçbiri değişmedi. Bu dosyalar Supabase'in migration listesinde görünmez, yalnız WordNerd'inkiler görünür.
- `hn-satranc` (sürüm 2) ve `hn-dogrula` (sürüm 4) yayınlandı. Canlıdaki `index.ts` tek satırdır: bu deponun `28104a1` kaydındaki dosyayı GitHub adresinden alır. İşlevlerin kodu değişince yeni kaydın tam numarasıyla yeniden yayınlanmalı, `main`'e göndermek yetmez.
- HouseNerd ve hemen ardından WordNerd `main`'e alındı.
- Canlıda misafir olarak denendi: ana sayfa, dokuz oyun, sıralamalar ve WordNerd'in üç sayfası hatasız açıldı, yayındaki 554 dosya depodakiyle aynı. İki işlev geçersiz oturumu geri çeviriyor. `hn_sayac`, sınıra 10 hak kalmışken gelen 30 eşzamanlı isteğin yalnız 10'unu saydı.
- **Kalan, üye hesabı ister:** Skinler penceresinden skin seçmek, "Canlıda denenecekler" listesi, yönetim panelinde "Huni" ve oyuncu sayfası, Deniz ile 8BallNerd ve TennisNerd maçı.

### Ayrıntılar

- **(Kuruldu, 01.01.2027; yönetici hesabıyla denenmedi.)** Oyuncu yönetimi RPC'leri için `supabase/migrations/20261227200100_hn_yonetim.sql`. Deniz'in onayıyla, oynayan cihazların ortak paket 29'a erişebildiği doğrulandıktan sonra uygulanacak.
- **(Kuruldu, 01.01.2027; yönetici hesabıyla denenmedi.)** Oyuncu sayfasında skor gizleme, ilerleme sıfırlama ve ad değişikliği için güncel `20261227200100_hn_yonetim.sql` ve `20261227200200_hn_yonetim_oyuncu.sql` dosyalarını bu sırayla uygula. Ad değişikliği WordNerd'ün mevcut `public.rename_user(uuid, text)` işlevini kullanır.

1. WordNerd projesinde `supabase/migrations/20261227040000_hn_kayit.sql` dosyasını çalıştır. Üyelerin kişisel ilerlemesini saklar. Uygulanana kadar oyunlar yerelde kaydeder.
2. Ardından `supabase/migrations/20261227040100_hn_sonuc.sql` dosyasını çalıştır. Oyun kuralları, biletler, sonuçlar ve maç tablolarını oluşturur. Çevrimiçi sonuç akışı için sonraki migration'lar ve ilgili oyun kuralları da gerekir.
3. Sonra `supabase/migrations/20261227040200_hn_bilet.sql` dosyasını çalıştır. `hn_basla` ve `hn_bitir` işlevlerini ve `hn_oyun` tablosuna `puan_hizi` ile `ayrinti_sinir` sütunlarını ekler. WordNerd'in `take_attempt` işlevini kullanır.
4. Ardından `supabase/migrations/20261227040300_hn_mac.sql` dosyasını çalıştır. 1v1 maç işlevlerini (`hn_mac_ac`, `hn_mac_katil`, `hn_mac_bildir`) ve `hn_mac.katilim_at` sütununu ekler.
5. Sonra `supabase/migrations/20261227040400_hn_oku.sql` dosyasını çalıştır. Sıralama, profil ve geçmiş işlevlerini (`hn_siralama`, `hn_profil`, `hn_gecmis`) ve `hn_oyun` tablosuna `goster` ile `birlesim` sütunlarını ekler.
6. Ardından `supabase/migrations/20261227040500_hn_tekrar.sql` dosyasını çalıştır. BlockNerd Sonsuz biletlerini açar. `hn_tekrar_oku` ve `hn_tekrar_kesinlestir` çağrılarını yalnız `service_role` çalıştırabilir. Sıralamayı BlockNerd’in sıralama görevi açacak.
7. NerdHouse kökünde `node supabase/motor-kopyala.mjs --kontrol` ve `node supabase/test/calistir.mjs` çalıştır. Ardından `supabase functions deploy hn-dogrula --project-ref <WordNerd-proje-ref> --no-verify-jwt` komutuyla fonksiyonu aynı projeye yayınla. Fonksiyon oturum anahtarını Supabase Auth'a doğrulatır ve Supabase'in Edge ortamında sağladığı `SUPABASE_URL` ile `SUPABASE_SERVICE_ROLE_KEY` değerlerini kullanır. [Supabase yayın kılavuzu](https://supabase.com/kb/troubleshooting/edge-function-401-error-response)
8. `supabase/migrations/20261227040600_hn_satranc_gecmis.sql` dosyasını uygula. İki üyenin canlı ChessNerd maçını `iki_taraf` olarak kaydeden geçmiş modunu açar.
9. `supabase/migrations/20261227040700_hn_satranc.sql` dosyasını uygula. Puanlı satranç tablolarını (`hn_satranc_oyun`, `hn_satranc_hamle`, `hn_rating`, `hn_rating_gecmis`), Glicko-2 hesabını, yalnız `service_role` çağırabilen `hn_satranc_rating` ile herkese açık `hn_rating_oku` işlevlerini ekler. `hn-satranc` fonksiyonu yayınlanana kadar puanlı oyun oynanamaz.
10. `supabase/migrations/20261227040800_hn_satranc_yaz.sql` dosyasını uygula (9. adımdan sonra). `hn_satranc_oyun` tablosuna `surum` sütununu ve yalnız `service_role` çağırabilen `hn_satranc_oku`, `hn_satranc_ac`, `hn_satranc_yaz`, `hn_satranc_bekleyen` işlevlerini ekler.
11. NerdHouse kökünde `node supabase/motor-kopyala.mjs --kontrol` ve `node supabase/test/calistir.mjs` çalıştır. Ardından `supabase functions deploy hn-satranc --project-ref <WordNerd-proje-ref> --no-verify-jwt` ile puanlı satranç fonksiyonunu yayınla. Fonksiyon oturumu Supabase Auth'a kendisi doğrulatır ve Edge ortamındaki `SUPABASE_URL` ile `SUPABASE_SERVICE_ROLE_KEY` değerlerini kullanır; elle anahtar eklenmez. `_shared/istek.js` artık `hn-dogrula` ile ortaktır: `hn-dogrula` daha önce yayınlandıysa onu da yeniden yayınlamak gerekmez, davranışı aynıdır.
12. `supabase/migrations/20261227040900_hn_rating_siralama.sql` dosyasını uygula. Rating sıralaması (`hn_rating_siralama`) ve profildeki rating grafiği (`hn_rating_seyri`) işlevlerini ekler. Uygulanmadan sıralama "henüz açılmadı" der. `hn-satranc` daha önce yayınlandıysa 11. adımdaki komutla yeniden yayınla (yanıta `ilk_ms` eklendi ve biten oyunda rating iki oyuncuya da dönüyor).
13. `supabase/migrations/20261227041000_hn_candynerd.sql` dosyasını uygula. CandyNerd'in `bolum` ve `telas` mod satırlarını, bölümlerin sırayla sayılması şartını (`hn_tekrar_kesinlestir` yenilenir) ve `hn_candy_siralama`, `hn_candy_bolumler` işlevlerini ekler. Ardından `hn-dogrula` fonksiyonunu **yeniden yayınla** (7. adımdaki komut); yayınlanmazsa CandyNerd sonuçları "doğrulama bekliyor" kalır. 6. adımın dosyası sonradan yeniden çalıştırılırsa bu dosyayı da yeniden çalıştır.
14. `supabase/migrations/20261227041100_hn_noworrynerd.sql` dosyasını uygula (6. adımın dosyalarından sonra). NoWorryNerd'in 18 `hn_oyun` satırını ve zar sıralamasının `hn_noworry_zar` işlevini ekler. Uygulanmadan sıralama "henüz açılmadı" der, sonuçlar tarayıcıda durur. Edge Function gerekmez.
15. **(Kuruldu, 28.12.2026; iki üyeyle maç denenmedi.)** `supabase/migrations/20261227041200_hn_ballnerd.sql` dosyasını uygula. Canlı 8 Top ve 9 Top için `iki_taraf` modlarını ekler. Maç geçmişi uygulamadan önce de tarayıcıda çalışır. Canlıda iki farklı üyeyle 8 Top ve 9 Top bitir. Aynı maçın iki tarafında da kazanan, top sırası ve sayılar eşleşmeli, `hn_mac.durum` `onayli` olmalı.
16. **(Kuruldu, 28.12.2026; `hn-dogrula` da yayınlandı.)** `supabase/migrations/20261227041300_hn_runnerd.sql` dosyasını uygula (13. adımdan sonra). RunNerd'in `kosu` ve `gunluk` mod satırlarını ve `hn_runnerd_en_iyi` işlevini ekler; `hn_tekrar_oku` ile `hn_tekrar_kesinlestir` yenilenir (13. adımın dosyası sonradan yeniden çalıştırılırsa bunu da yeniden çalıştır). Ardından `node supabase/motor-kopyala.mjs --kontrol` geçince `hn-dogrula` fonksiyonunu **yeniden yayınla** (7. adımdaki komut); yayınlanmazsa RunNerd koşuları "doğrulama bekliyor" kalır.
17. **(Kuruldu, 01.01.2027; `hn-dogrula` da yayınlandı, üyeyle denenmedi.)** `supabase/migrations/20261227200400_hn_blocknerd.sql` dosyasını uygula (16. adımdan ve yayınlanmış şema taşımasından sonra da çalışır). BlockNerd'in `bolum` modunu ekler, Sonsuz sıralamasını açar, `hn_blocknerd_siralama` ve `hn_blocknerd_bolumler` işlevlerini kurar. Ardından `hn-dogrula` fonksiyonunu site sürümü 20 yayınlanmadan **önce yeniden yayınla** (7. adım); yayınlanmazsa bölümler "doğrulama bekliyor" kalır. Sonra canlıda bir üyeyle 1. bölümü geç ve bir Sonsuz oyun bitir: sıralamada ve profilde görünmeli.
18. **(Kuruldu, 01.01.2027; üyeyle denenmedi.)** `supabase/migrations/20261227200500_hn_fightnerd.sql` dosyasını uygula (6. adımın dosyalarından sonra; şema taşıması da uygulanacaksa ondan **sonra**, yoksa denetim tetikleyicisi kaybolur). FightNerd'in `kosu` ve `gunluk` sıralamasını, build denetimini ve `hn_fightnerd_en_iyi` işlevini ekler. `20261227040200` sonradan yeniden çalıştırılırsa bunu da yeniden çalıştır. Edge Function gerekmez. Site sürümü 20'den önce uygula; sonra canlıda bir üyeyle bir koşu bitir: sıralamada sayfa ve açılan build, profilde "En iyi koşular" görünmeli.
19. **(Kuruldu, 01.01.2027; iki üyeyle maç denenmedi.)** `supabase/migrations/20261227200600_hn_tennisnerd.sql` dosyasını uygula (4. ve 5. adımdan sonra). TennisNerd canlı 1v1 için `tenis-mac` ve `masa-mac` `iki_taraf` modlarını ekler. Edge Function gerekmez. Uygulanmadan maç geçmişi tarayıcıda çalışır, canlı maç sunucuya bildirilmez. Sonra canlıda iki üyeyle birer tenis ve masa tenisi maçı bitir: `hn_mac.durum` `onayli` olmalı.

- Authentication ayarlarında yenileme anahtarını yeniden kullanma süresi ("refresh token reuse interval") 0 olmasın (varsayılan 10 saniye). Sıfırsa iki sekme aynı anda yenileyince oturum düşebilir. Yalnızca bakılacak.

20. **(Kuruldu, 01.01.2027; iki Edge işlevi yayınlandı, eşzamanlı istek denendi.)** Deniz onayladıktan sonra diğer SQL dosyalarının ardından `supabase/migrations/20261227200700_hn_sayac.sql` uygula. Eski RPC tanımlarını yeniden kurarsan sayacı da en son tekrar uygula. Ortak HTTP kodunun güncellenmesi için `hn-dogrula` ve `hn-satranc` işlevlerini yeniden yayınla. Ayrı PostgreSQL oturumlarında aynı hesap için sayaç işlemlerinin sıraya girdiğini doğrula.

21. **(Kuruldu, 01.01.2027; oyun açılışı sayılıyor, tur sonu ve "Huni" sekmesi denenmedi.)** Deniz onayladıktan sonra, 20. maddedeki `hn_sayac` uygulandıktan sonra `supabase/migrations/20261229000000_hn_huni.sql` dosyasını uygula (adsız huni sayacı; yeni Edge yayını gerekmez). Sonra canlıda bir oyun aç, bir tur bitir ve yönetim panelinde "Huni" sekmesine bak.

22. **(Kuruldu, 01.01.2027; iki üyeyle maç denenmedi.)** Deniz onayladığında 19. adımdan sonra `supabase/migrations/20261229000100_hn_tennisnerd_siralama.sql` uygulanmalı. Dört modda galibiyet, maç ve oranı kontrol et. Aynı iki hesapla dördüncü maçın yalnız geçmişte göründüğünü doğrula. Edge yayını gerekmez.

23. **(Kuruldu, 01.01.2027; kilitler gerçek bir üyenin kaydıyla, geri alınan bir işlemde denendi, pencere üye hesabıyla denenmedi.)** Skinler (`docs/skinler.md`). Emirhan ve Deniz birlikte onayladıktan sonra, yedek alınıp 20. ve 22. maddeden sonra sırayla uygulanır: `supabase/migrations/20270101000000_hn_skin.sql`, `supabase/migrations/20270101000100_hn_skin_liste.sql`. İlki WordNerd'in `private.clean_avatar` ve `public.save_avatar` işlevlerine birer satır ekler; işlevler beklenen gibi değilse hiçbir şey değiştirmeden durur, o zaman zorlama. Uygulamadan önce bu iki işlevin `pg_get_functiondef` çıktısını sakla. Geri dönüş: bu iki tanımı geri yükle ve `drop function public.hn_skinler();` çalıştır; işlev kalırsa Skinler penceresi kaydedemediği oyun skinlerini sunmaya devam eder. Takılmış oyun skinleri geri dönünce varsayılana döner. Ardından `hn-dogrula` fonksiyonunu yeniden yayınla (7. adım; 20. maddedekiyle birlikte tek sefer yeter). Yayınlanmazsa BlockNerd'in bölümlerindeki kombo skine sayılmaz, gerisi çalışır.
    - Sonra HouseNerd dalı, hemen ardından WordNerd'in `skinler` dalı yayınlanır (ikisi arasında bekleme).
    - Canlıda dene: bir üyeyle ana sayfada Skinler'i aç, ücretsiz bir şapka, renk ve unvan kaydet; oyun profilinde ve WordNerd profilinde görünmeli. 8BallNerd'de bilgisayarı yen, "İlk galibiyet" skini açılmalı. Kilitli bir skin seçilememeli.

## Canlıda denenecekler

- **(Kuruldu, 01.01.2027; `hn-dogrula` da yayınlandı, üyeyle denenmedi.)** FastNerd için `20261227200300_hn_fastnerd.sql` dosyasını uygula ve site sürümü 19'dan önce `hn-dogrula`yı yeniden yayınla (7. adım). Sonra bir üyeyle normal sürüş ve Günün Yolu'nda bitiş sırasını, sıralamadaki metre ve arabayı, profildeki en iyi sürüşleri doğrula.

- RunNerd: üye olarak bir serbest koşu ve bir Günün Koşusu bitir. Sonuç ekranında sıran, sıralamada puan ve metre, profilde "En iyi koşular" görünmeli. Telefonla ve bilgisayarla ayrı ayrı dene: farklı tarayıcı motorunda da "kabul edilmedi" çıkmamalı. Fonksiyon günlüğünde hata olmamalı.

- CandyNerd: üye olarak 1. ve 2. bölümü geç, bir Telaş turu oyna. Sıralamada "Bölüm 2" ve toplam yıldız, Telaş sekmesinde puan görünmeli. Fonksiyon günlüğünde hata olmamalı. Başka tarayıcıdan adına tıklayınca bölüm listesi açılmalı.

- Üye olarak BlockNerd Sonsuz oyunu başlat, birkaç hamle yapıp menüye dön, yarım oyunu sürdür ve bitir. Üye geçmişindeki puan ekrandakiyle aynı, sonuç `onayli`, doğrulama türü `tekrar` olmalı. Başka bir hesap aynı bileti doğrulayamamalı. Misafirin sonucu tarayıcı geçmişinde görünmeli.

- İlerleme için iki tarayıcıda aynı hesapla gir. Birinde bağlantı yokken oyna, diğerinde ilerle. İlkini bağlayınca iki özetle seçim sorulmalı. Çıkışta eski misafir kaydı geri gelmeli.

- Ortak oturum: WordNerd'de gir, aynı tarayıcıda bir oyun aç; iki sitede girili görünmeli, birinde çıkınca öbüründen de çıkmalı. Yayınlanmamış bir Edge Function çağrısının "fonksiyon yok" mu "sunucu yok" mu döndüğüne bak (CORS yüzünden ikincisi olabilir).

- Puanlı satranç ("Arkadaşınla oyna" sayfasında "Puanlı" seçilir): iki üye hesapla iki tarayıcıda 1+0 oyna. Mat, süre bitmesi ve terk sonrası iki rating de değişmeli. İlk hamleden önce ayrılınca rating değişmemeli. Fonksiyon günlüğünde hata olmamalı.
