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

**27.12.2026 09:50:** Gece dalının ilk 25 görevi bu dala birleşti (457aa2e dahil). Bu turda düzeltilenler:
- FastNerd ve BlockNerd'ün sıralama ve profil sayfalarının arkası siyahtı; artık Skorlar'daki 3B sahne var.
- Üst menü TennisNerd, ChessNerd ve CandyNerd'de bazı genişliklerde sağdaki düğmeleri ekran dışına itiyordu (yeni "Sıralama" başlığı ve hesap düğmesi yüzünden).
- CandyNerd profili tentenin altında kalıyordu. ChessNerd profilinde maç satırları baştan sona altı çiziliydi, mod adı ham "canli" yazıyordu; Defterim'de PGN düğmesi listeye yapışıktı.

1. Bekçi bitince bu dalı `gece/hesap-ve-liderlik` üstüne birleştir.
2. `?v=` numaraları burada bilerek artırılmadı (çakışmasın diye). Birleştirdikten sonra `oyunlar/` içinde `sh ortak/test/surum.sh` ve değişen oyunlarda (chess, candy, fast, block, fight, tennis) `test/surum.sh` çalıştır; `web/index.html` içindeki `?v=` numarasını da artır. Yoksa eski ziyaretçi eski dosyayı görür.
3. `node kontrol.mjs`.

**27.12.2026 12:10:** Gece dalı `421f4b5`'e kadar (31 görev) birleştirildi. CandyNerd'in kısa telefondaki açılışında Nerdy rozetin
üstüne biniyordu, ChessNerd'in puanlı davet kartı sahnesizdi; ikisi düzeltildi. SQL 040900-041100, `puanli.js` ve `sonuc.js`
güvenlik için okundu, açık bulunmadı. SQL testi 24/24, `kontrol.mjs` 174 sayfa, 0 sorun.
