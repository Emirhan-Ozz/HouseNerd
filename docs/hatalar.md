# Hata günlüğü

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
