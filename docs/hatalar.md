# Hata günlüğü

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
