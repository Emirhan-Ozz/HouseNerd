# Görsel dal: gorsel/guzellestirme

Bekçi `gece/hesap-ve-liderlik` dalında çalışırken Claude'un ayrı klasörde (`C:\GitHub\HouseNerd-gorsel`) yaptığı görsel iş. Oyun kuralına, kayda ve hesaba dokunmaz.

## Yapılanlar
- **Bütün siteler:** `oyunlar/ortak/css/gecis.css` ile apartmandan oyuna ve geri yumuşak geçiş; Oyna'ya basınca o daire büyür.
- **Portal:** konuşma balonu artık karakterin yüzünü kapatmıyor (masaüstü, tablet, telefon).
- **ChessNerd:** `arena.js` + `arena.css`. Sekiz rakibe sekiz dünya; rakip sahnesi, oyun sırasındaki rakip köşesi, maç sonu penceresi, sıradaki rakip kartı, Öğren taşları, canlı / aynı ekran / boş defter başlıkları, taşlı mod kartları, mat anında ışık.
- **TennisNerd:** Mercan Kortu'nda balıklar kameranın içinden geçmiyor.
- **FightNerd:** ana sayfa başlığı menünün altında kesilmiyor; iç sayfaların zemini çizgi roman baskısı.
- **CandyNerd:** telefonda hamle saati sipariş fişinin üstüne binmiyor.
- **FastNerd, BlockNerd:** skor yokken boş panel küçülür.

## Birleştirirken

**27.12.2026 07:10:** Gece dalının ilk 13 görevi bu dala birleşti (1df77e3 dahil), 138 sayfa 0 sorun. Dosyalar artık gece dalının numaralarını kullanıyor, 2. maddedeki numara artırma yalnızca canlıdaki numara aynıysa gerekir. Gece dalı ilerledikçe yeniden birleştirilir.
1. Bekçi bitince bu dalı `gece/hesap-ve-liderlik` üstüne birleştir.
2. `?v=` numaraları burada bilerek artırılmadı (çakışmasın diye). Birleştirdikten sonra `oyunlar/` içinde `sh ortak/test/surum.sh` ve değişen oyunlarda (chess, candy, fast, block, fight, tennis) `test/surum.sh` çalıştır; `web/index.html` içindeki `?v=` numarasını da artır. Yoksa eski ziyaretçi eski dosyayı görür.
3. `node kontrol.mjs`.
