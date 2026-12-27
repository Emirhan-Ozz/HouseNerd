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

**27.12.2026 11:55:** Gece dalı `421f4b5`'e kadar (31 görev) birleştirildi. CandyNerd'in kısa telefondaki açılışında Nerdy rozetin
üstüne biniyordu, ChessNerd'in puanlı davet kartı sahnesizdi; ikisi düzeltildi. SQL 040900-041100, `puanli.js` ve `sonuc.js`
güvenlik için okundu, açık bulunmadı. SQL testi 24/24, `kontrol.mjs` 174 sayfa, 0 sorun.

## Menüler (Deniz'in isteği, 27.12.2026: "çok yapay duruyor")

Bu iş görsel dalda yapılır, bekçinin listesinde değildir. İkisi aynı CSS'e dokunmasın.

**Sorun:** Sekiz oyunda aynı "HouseNerd" hapı, aynı ince çizgi simgeler, sağda eşit ağırlıkta 5-6 düğme. BallNerd, FastNerd ve BlockNerd'de menü sahnenin üstünde yüzen koyu ya da beyaz haplar. Hiçbiri oyunun dünyasından bir nesne gibi durmuyor.

**Ortak kurallar**
- [x] Sağ taraf sadeleşir: hesap, arkadaşlar ve ayarlar kalır. Tema, göz ve dil Ayarlar'a taşınır; Ayarlar'da yoksa önce oraya eklenir, hiçbir özellik kaybolmaz.
- [x] HouseNerd düğmesi her oyunda aynı kapı fikridir ama o oyunun malzemesinden yapılır. Yeri değişmez: sol kenardan en çok 24 piksel.
- [x] Seçili sayfa beyaz hapla değil, oyunun kendi işaretiyle belli olur.
- [x] Bütün düğmelerin üzerine gelme, basma ve klavye odağı hâli vardır; "az hareket" ayarında kıpırdamaz.

**Oyun oyun**
- [x] BallNerd: bilardo masasının ahşap bandı, pirinç köşeler; seçili sayfanın yanında numaralı top.
- [x] BlockNerd: menü başlıkları tahtadaki parçalar gibi dizilen renkli bloklar; seçili blok yerine oturmuş durur.
- [x] CandyNerd: tente kalır; başlıklar tenteden sarkan şeker etiketleri olur.
- [x] ChessNerd: tahtanın ahşap kenarı; seçili sayfanın altında tahta karesi, yanında küçük taş.
- [x] FastNerd: yol tabelası; seçili sayfa yanan şerit oku, para göstergesi kilometre sayacı gibi.
- [x] FightNerd: çizgi roman başlık şeridi, eğik kareler; seçili sayfa patlama balonu.
- [x] NoWorryNerd: ada iskelesinin tahta tabelası; ana sayfada da görünür (şimdi orada menü yok).
- [x] RunNerd: mahalle sokak tabelaları; simge düğmelerin adı da görünür.
- [x] TennisNerd: kort çizgileri ve file; seçili sayfada top.
- [x] Portal: düğmeler apartmanın zil paneli ve posta kutusu gibi.

**Bitti sayılması için:** 320, 390, 768, 1024, 1280, 1440 ve 1920 pikselde taşma ve üst üste binme yok, 20 harfli kullanıcı adıyla da. Dokunma alanı en az 44 piksel, yazı karşıtlığı en az 4,5. Bütün temalarda ve bayram kıyafetlerinde bakılır, önce/sonra görüntüsü alınır, `kontrol.mjs` 0 sorun.

**Durum (27.12.2026):** On menü görsel dalda bitti, **yayınlanmadı**; Deniz görüntüleri onaylayınca `main`e gider.
- Her oyunun menüsü kendi `assets/css/menu.css` dosyasındadır; portalınki `web/assets/css/apartman.css` sonundadır. Düğmelerin ortak ölçüsü (en az 44 piksel) `ortak/css/ekosistem.css` içindedir.
- Tema, göz ve dil Ayarlar'a taşındı: `eko.gorunum(sinif, dil)`. Göz düğmesi pencereyi kapatır, geri dönüş düğmeleri sayfanın köşesinde kalır (`.ek-yalniz`).
- Ölçüldü: 14 genişlik (320–1920), kısa ve 20 harfli ad, 14 tema; taşma, çakışma ya da küçük düğme yok. Küçük yazıların karşıtlığı en az 4,5; büyük logolarda 3 ya da koyu çerçeve.
- Dar telefonda yer açmak için: FastNerd'de 400 pikselin altında logo, BlockNerd'de 350'nin altında yıldız sayısı, RunNerd'de iç sayfalarda sıralama düğmesi gizlenir.
