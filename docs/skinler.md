# Skinler

Skin, oyuncunun profilinin görünüşüdür: avatarın kıyafeti, şapkası, gözlüğü, çerçevesi, arka planı, profil kapağı, profil rengi ve unvan. Oyun içindeki eşyalar (top, araba, tema) kendi oyununda kalır.

- Bütün skinler yalnız NerdHouse ana sayfasında seçilir: üst çubuktaki **Skinler** düğmesi ya da `web/#skinler`. Oyunlardaki "Skinler" düğmeleri ve WordNerd'in profili oraya götürür.
- Her oyun on skin verir: üçü ücretsiz ve herkese açık, yedisi o oyunun kendi yedi başarımıyla açılır.
- Profil, sıralama, oyuncu arama, arkadaş listesi, hesap penceresi ve WordNerd görünüşü gösterir. Avatarı olmayan oyuncuda eski Nerdy ya da harf kalır.

## Dosyalar

| Dosya | İş |
|---|---|
| `oyunlar/ortak/js/skin-liste.js` | Tek kaynak. `SART` (başarım: hedef, ad, nasıl açılır), `SKIN` (yuva, kimlik, ad, başarım, renkler) |
| `oyunlar/ortak/js/skin/<oyun>.js` | Oyunun avatar çizimleri. Yalnız gerekince iner |
| `oyunlar/ortak/img/skin/<kimlik>.svg` | Profil kapağı |
| `oyunlar/ortak/js/skin-ciz.js` | Çizimleri yükler. WordNerd de bunu canlı yükler: `avatarHazir`, `kapakResmi`, `skinBul`, `skinRenk` adları değişmez |
| `oyunlar/ortak/js/skin-ekran.js`, `css/skin.css` | Skinler penceresi |
| `oyunlar/ortak/js/gorunum.js`, `css/gorunum.css` | Avatar, kapak, unvan ve rengin ekranlarda çizilmesi |
| `oyunlar/ortak/js/wordnerd-avatar.js` | WordNerd'in `avatar.js` dosyasıyla aynı kalır; `test/skin.mjs` karşılaştırır |
| `supabase/migrations/20270101000000_hn_skin.sql` | Kilit hesabı, `hn_skinler`, `save_avatar` ile `clean_avatar`'a ekleme, bilgisayara karşı maç modları |
| `supabase/migrations/20270101000100_hn_skin_liste.sql` | Listenin sunucudaki hâli. Elle yazılmaz: `node supabase/skin-uret.mjs` |

## Kilitler

- Kilidi sunucu, onaylı sonuçlardan (`hn_sonuc`, puanlı satranç) hesaplar. Tarayıcıdaki başarım kaydına bakılmaz. Oyunda alınmış ama sonucu sunucuda olmayan eski başarım bu yüzden kilitli görünür, yeniden yapılınca açılır.
- Sunucuya gitmeyen oyun da skin açmaz: aynı cihazda iki kişi, arkadaş yarışı, RunNerd'in alıştırma koşusu, FastNerd'de "Devam et"ten ve RunNerd'de gecikme cezasından sonraki yol. Son üçünün şartı pencerede yazar.
- Kaydetme WordNerd'in `save_avatar` işlevinden geçer. Kilitli parça gönderilirse varsayılana döner. WordNerd'in kendi parçalarının kuralı değişmedi.
- 8BallNerd ve ChessNerd'de bilgisayara karşı maç, üye oynarsa biletle sunucuya gider (`ballnerd` `8` ve `9`, `chessnerd` `bot`). Sıralamaları yoktur; bu sonuçlar tarayıcının beyanıdır (`sinir`), yalnız skin açar. TennisNerd ve NoWorryNerd sonuçları da öyledir: sunucu puanı ve en kısa süreyi denetler, maçı yeniden oynamaz.
- Hesap oyundaki başarımla aynı sonucu vermeli: 8BallNerd'in serisi yalnız bilgisayara karşı maçlardan sayılır, NoWorryNerd'in süren oyunlarının ara durumu (`ayrinti.ara`) bitmiş oyun sayılmaz, BlockNerd'in kombosu bölümlerden de gelir (`hn-dogrula` yazar).
- Gün serisi biletin alındığı güne (Türkiye saati) bakar.
- `hn_skinler()` yalnız üyeye cevap verir: `{ ok, skinler: [[yuva, kimlik, sart]], sartlar: { 'oyun:başarım': { hedef, durum, acik } } }`. İşlev sunucuda yokken pencere yalnız WordNerd'in parçalarıyla açılır; başka hatada "Yeniden dene" çıkar.

## Yeni skin eklemek

1. `skin-liste.js`'e satırı yaz. Kimlik `<oyun>-<ad>` biçimindedir, sonradan değiştirilmez (kayıtlı avatarlarda durur). Başarımın adı oyundakiyle aynı olmalı.
2. Çizimi ya da kapağı aşağıdaki kurallarla ekle. Yeni başarım gerekiyorsa hesabı `hn.skin_ilerleme`'ye yeni bir migration ile eklenir.
3. `node supabase/skin-uret.mjs` listeyi yeniden yazar. Bu dosya canlıya bir kez uygulandıysa yeniden uygulanmalı; içeriği silip baştan yazar.
4. `node --test test/skin.mjs` ve `node --test supabase/test/skin.mjs`.

## Çizim kuralları

```js
// <Oyun>'in NerdHouse skinleri: avatar parçaları. Tuval 120×120, sözleşme docs/skinler.md'dedir.
export default ({ P, S, C, E, R, twin, both, grad, starPath, heart, text, each, f1, dark, light, mix, dust, ring, around }) => ({
  bg: { '<kimlik>': u => `<defs>${grad(u + 'g', ['#…', '#…'])}</defs>` + R(0, 0, 120, 120, 0, `url(#${u}g)`) + … },
  outfit: { '<kimlik>': (u, base) => base('#renk', içDesen, üsttekiler) },
  hat: { '<kimlik>': Object.assign(u => …, { sac: 36 }) },   // sac: saçın bu yükseklikten yukarısı gizlenir (0 = gizleme yok, alan yazılmaz)
  glasses: { '<kimlik>': u => … },
  frame: { '<kimlik>': u => … },
});
```

- Yardımcıların tanımı `oyunlar/ortak/js/wordnerd-avatar.js` dosyasının başındadır (P yol, S çizgi, C daire, E elips, R dikdörtgen, twin aynalama, both iki göz (x=48 ve 72), grad düşey geçiş, ring/around çerçeve…). Aynı dosyadaki hazır parçaların (cap, gradcap, crown, wizard, suit, varsity, shades, vr, frame gold/flowers, scene city/library) düzeyini ve çizim dilini yakala: düz ve temiz biçimler, iki üç ton gölge, küçük parlama, ince koyu kontur.
- `u` her avatarda değişen önektir. Verdiğin her `id` onunla başlar (`u + 'ht'`, `u + 'gl'`, `u + 'fr'`, `u + 'g'`…). Kullanılmış olanlar (parçanda kullanma): `u` (tek başına), `u+'c' 'h' 'f' 'sh' 'o' 'q'`. Kendi idlerin için kimlikten iki harfli ek üret.
- Ölçüler: yüz merkezi (60, 56), yüz x 32–88, y 24–86; gözler (48, 57) ve (72, 57); saç tepesi y≈17; gövde y 92–126; tuval 120×120 ve daire biçiminde kesilir, köşelerdeki şey görünmez.
- Şapka: alnın üstünde oturur, y 0–46 arasında kalır, gözleri örtmez (y 48–66 arası boş). Kafa genişliğine oturmalı (x 28–92). Alt kenarı kavisli olsun ki kafaya oturmuş görünsün. Saç şapkanın üstünden taşmasın diye `sac` ver (kaplayan şapkada 33–36).
- Gözlük: gözler görünsün ya da cam bilinçli biçimde renkli olsun; saplar kulağa (x 32 ve 88, y≈53) gider; köprü (57–63, 55).
- Kıyafet: `base(renk, içDesen, üst)` gövdeyi, gölgeyi ve kol çizgisini kendisi verir; içDesen gövdeye kırpılır, üst kırpılmaz. Yaka boyuna (45–75, y 90–102) otursun.
- Arka plan: 0–120 kareyi tümüyle doldurur. Ortası kafayla kapanır; ilgi çeken şeyler kenarda (x<30, x>90, y<25) olsun. Kafanın arkasında karmaşa yapma, yüz okunur kalsın.
- Çerçeve: dıştaki halka, yarıçap 52.5–60. İçeri taşan süs en çok y 14'e kadar. Halka kesintisiz ve düzgün kapanmalı.
- 40 piksel boyunda da ne olduğu anlaşılmalı: ince ayrıntı değil, güçlü silüet ve karşıtlık.
- Parça başına en çok yaklaşık 3 KB çıktı üret. Rastgelelik yok (`Math.random` yasak; `dust(n, tohum, renk)` var). `<style>`, `<script>`, `<image>`, `<foreignObject>`, filtre, dış adres ve olay özniteliği yok.
- Yazı kullanacaksan yalnız rakam ya da tek harf; dile bağlı kelime yazma.
- Özgün çizim yap: bilinen marka, logo, film ya da oyun karakterine benzemesin.
- Kod biçimi: 2 boşluk girinti, tek tırnak, satır sonunda noktalı virgül; Türkçe kısa yorum yalnız gerekiyorsa. Uzun tire kullanma.

### Kapak

- `viewBox="0 0 1600 300" width="1600" height="300"`, tek dosya, en çok 14 KB. Profil kartının üstünde `background: center / cover` ile durur: geniş ekranda 1600×300'e yakın, telefonda yalnız ortadaki 680×300 görünür. Asıl konu ortada (x 460–1140), kenarlar da dolu.
- Alt kenarda solda avatar durur (x 480–700, y 200–300 telefonda; geniş ekranda x 20–170): oraya önemli şey koyma.
- Oyunun kendi dünyasından bir sahne: ön, orta, arka katman; ışık kaynağı; en az bir derinlik öğesi. Düz geçişten ibaret olmasın. Üstünde ayrıca yazı yoktur; kapağa kelime yazma.
- İstersen ağır başlı bir hareket: dosyanın içinde `<style>@media (prefers-reduced-motion: no-preference){…}</style>` ile yalnız transform ve opacity (en az 6 sn, sonsuz, `alternate`). Hareketsiz hâli de tam olmalı. Script, dış adres, yazı tipi yok. Filtre kullanma.

## Yayın sırası

1. İki SQL dosyası (`docs/emirhan.md` 23. madde). Önce SQL gelir: tersi olursa oyun skinleri pencerede görünmez, o arada bilgisayara karşı oynanan maçlar da skine sayılmaz.
2. HouseNerd dalı `main`'e.
3. Hemen ardından WordNerd (`WordNerdRevolution`, dal `skinler`): düzenleyicisi kalkar, oyun skinlerini göstermeye başlar. WordNerd eski kalırsa oyun şapkaları orada görünmez, unvan yerine kimlik yazar; eski düzenleyiciden kaydeden oyuncunun oyun skinleri de silinir. Bu yüzden ara uzatılmaz.
