# Devir notu

## Şu anki durum

**Dal:** `gece/hesap-ve-liderlik`. `main` canlı siteyi yayınlar, bu dal birleştirilmeden siteye bir şey gitmez.

**Ne yapılıyor:** Emirhan'ın listesi, `docs/gorevler.md` sırasıyla. İşi bekçi (`C:\GitHub\ekip`) Codex'e, Codex limitteyken Claude'a yaptırıyor. Kararlar `docs/plan.md` içinde.

**ChessNerd manzaraları:** 12 temanın özgün SVG çizimleri hazır. Değişiklik öncesi mobil kare süresi ölçülüyor. Sırada çizimleri ChessNerd'e bağlamak, aynı maç senaryosunu yeniden ölçmek ve her temayı maçta ve yalnızca tema görünümünde incelemek var.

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
