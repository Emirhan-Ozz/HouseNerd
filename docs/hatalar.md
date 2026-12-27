# Hata günlüğü

## FightNerd ve TennisNerd

- **Hata** — Three.js CDN'i erişilemediğinde FightNerd sahnesi ve TennisNerd kortu yüklenemiyordu.
- **Kanıt** — Kısıtlı bağlantıda jsDelivr isteği bağlantı hatasıyla durdu. İki oyunun import haritaları, çizim modülünü ve FightNerd'in efekt eklentilerini bu adresten istiyordu.
- **Düzeltme** — Aynı Three.js 0.180.0 sürümünün kullanılan modülleri ve MIT lisansı `oyunlar/ortak/js/vendor/three/` altına eklendi. Oyun ve yerel deneme sayfaları bu dosyalara bağlandı. Three.js için dışarıdan yüklenen modül sayısı sıfıra indi.

## ChessNerd tahtaları

- **Hata:** WordNerd'de renk körü modu açıkken ChessNerd `data-renkkoru` niteliğini koyuyordu ama hiçbir stil bunu okumuyordu; tahta aynı görünüyordu. **Kanıt:** değişiklikten önce `renkkoru` sözcüğü CSS dosyalarında hiç geçmiyordu. **Düzeltme:** `chessnerd.css` içinde renk körü işaretleri, `uygulama.js` içinde ayar anahtarı.
- **Hata:** Ayarlarda başka bir tahta seçiliyken "Temaya uygun" örneği de o tahtanın renklerini gösteriyordu. **Kanıt:** telefon görüntüsünde neon seçiliyken örnek neon renklerindeydi. **Düzeltme:** `uygulama.js`, örnek temanın renklerini `data-theme` ile alır.
