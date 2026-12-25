# HouseNerd

**Hemen oyna: https://emirhan-ozz.github.io/HouseNerd/**

Her dairede başka bir oyunun oturduğu oyun portalı. Portal oyunları barındırmaz; yalnızca bağlantılarını, görsellerini ve açıklamalarını gösterir. Burada yapılan oyunlar kendi klasöründe, kendi başına çalışan ayrı sitelerdir.

Düz HTML/CSS/JS, derleme adımı yok. Portal `web/`, oyunlar `oyunlar/` klasöründedir.

## Yerelde açmak

```
python -m http.server 5180
```

Komutu deponun kökünde çalıştır, sonra:

- Portal: `http://localhost:5180/web/`
- ChessNerd: `http://localhost:5180/oyunlar/chessnerd/`
- CandyNerd: `http://localhost:5180/oyunlar/candynerd/`
- NoWorryNerd: `http://localhost:5180/oyunlar/noworrynerd/`
- BallNerd: `http://localhost:5180/oyunlar/ballnerd/`

WordNerd ayrı bir depodadır (`WordNerdRevolution`); portal ona yalnızca bağlantı verir.

(Portal dosyaya çift tıklayınca da açılır ama gözler, zil ve ışık çalışmaz. Oyunlar sunucu olmadan açılmaz.)

## Yayınlamak

Portaldaki oyun bağlantıları `../oyunlar/chessnerd/` biçimindedir; `web/` ve `oyunlar/` yan yana yayınlanmalı, yani GitHub Pages'te kaynak olarak `main` dalının kökü (`/`) seçilmeli. Kökteki `index.html` ziyaretçiyi `web/` klasörüne götürür. Yalnızca `web/` yayınlanacaksa bağlantıları oyunların tam adresiyle değiştir.

## Yeni oyun eklemek

1. `web/assets/js/oyunlar.js` listesine bir kayıt ekle. Alanların anlamı dosyanın başında yazıyor.
2. Çizimini `web/assets/img/daireler/<id>.svg` olarak koy.

Kat numaraları, zil paneli ve asansör kendiliğinden güncellenir. Listedeki sıra, binadaki sıradır.

**Bir fikir oyun olunca:** kaydında `durum: 'acik'` yap ve `link` ekle (bu depodaki oyun için `'../oyunlar/<id>/'`, başka yerdeki için `'https://...'`).

CSS ya da betik değişince `web/index.html` içindeki `?v=` sayısını artır; yoksa tarayıcı eski dosyayı kullanabilir.

## Klasörler

- `web/` : portal
- `oyunlar/chessnerd/`, `oyunlar/candynerd/`, `oyunlar/noworrynerd/`, `oyunlar/ballnerd/` : tek başına çalışan oyunlar
- `cizim/` : dairelerin, binanın ve oyunların çizim betikleri (`node cizim/<ad>.mjs`, oyunlarınki `<ad>-oyun.mjs`, sayfanın en üstündeki maskot `maskot.mjs`). Kurallar `cizim/REHBER.md` içinde.
- `docs/fikirler.md` : binadan çıkarılan eski oyun fikirlerinin notları

## ChessNerd

WordNerd'in satranç kardeşi: temalar, manzaralar ve Nerdy WordNerd'den, sayfa düzeni fikri Lichess'ten (kodu ve çizimleri değil, onlar AGPL). Kurallar, motor, taşlar ve bulmacalar bu depoya özgüdür.

| Dosya (`oyunlar/chessnerd/assets/js/`) | İşi |
| --- | --- |
| `satranc.js`, `motor.js` | Kurallar ve bilgisayar rakip; motor `isci.js` içinde ayrı iş parçacığında çalışır, `beyin.js` onu çağırır |
| `tahta.js`, `taslar.js` | Tahta (sürükleme, dokunma, klavye, ok, ön hamle, 3B) ve üç taş takımı |
| `ekran.js`, `sayfa-oyun.js` | Ortak oyun ekranı, Nerdy'ye karşı ve aynı ekranda oyun |
| `canli.js`, `sayfa-canli.js` | Arkadaşla canlı oyun. WordNerd'in Supabase projesinin anlık yayın kanalını kullanır, veritabanına yazmaz |
| `bulmacalar.js`, `cozucu.js`, `sayfa-bulmaca.js` | 670 bulmaca; günün bulmacası, Fırtına, Seri, konular |
| `sayfa-analiz.js`, `sayfa-kur.js`, `sayfa-ogren.js`, `sayfa-defter.js` | Oyun incelemesi, konum kurma, dersler, kayıtlı oyunlar |
| `uygulama.js`, `dil.js`, `kayit.js` | Menü, temalar, ayarlar; Türkçe/İngilizce; tarayıcıdaki kayıt (`chessnerd-1`) |

- `node test/kural.mjs`, `node test/motor.mjs`, `node test/icerik.mjs`: kurallar, motor ve bütün içerik (bulmaca, ders, açılış). Bu dosyalardan biri değişince çalıştır.
- `node test/bulmaca-uret.mjs` yeni bulmaca üretir; `test/surucu.js` tarayıcıda oyunu kendi kendine oynar.
- CSS ya da betik değişince `sh test/surum.sh 3` gibi bir komutla bütün `?v=` sayılarını birlikte artır.

## CandyNerd

Üçlü eşleştirme oyunu: on katlı bir pasta, 200 bölüm. Şekerler, engeller, manzaralar ve bölümler bu depoya özgüdür; başka bir oyundan çizim, ses ya da bölüm alınmadı.

| Dosya (`oyunlar/candynerd/assets/js/`) | İşi |
| --- | --- |
| `motor.js` | Kurallar. Ekranı bilmez, olan biteni olay listesi olarak döndürür |
| `sahne.js`, `sekerler.js`, `yigin.js` | Olayları tuvalde canlandıran sahne, bütün şeker çizimleri, vitrindeki şeker yığını |
| `bolumler.js`, `katlar.js` | 200 bölüm (elle değiştirme, `test/bolum-uret.mjs` yazar) ve on katın adı, rengi, yeni kuralı |
| `sayfa-oyun.js` | Bölüm, Günün Tepsisi (herkese aynı, 20 hamle) ve Telaş (90 saniye) |
| `sayfa-ana.js`, `sayfa-harita.js`, `sayfa-defter.js` | Vitrin, pasta haritası, şeker defteri |
| `uygulama.js`, `basarim.js`, `dil.js`, `kayit.js` | Menü ve ayarlar, çıkartmalar, Türkçe/İngilizce, tarayıcıdaki kayıt (`candynerd-1`) |

- `node test/motor.mjs` kuralları, `node test/bolum-dene.mjs` 200 bölümün hepsinin kazanılabildiğini dener. Kural ya da bölüm değişince ikisini de çalıştır.
- `node test/bolum-uret.mjs` bölümleri ve hamle sayılarını yeniden üretir. Zorluk bilgisayar oyuncuyla ölçülür (`bolumler.js` içindeki `OLCUM`); gerçek oyuncu verisi değildir.
- `node test/gunluk.mjs` ve `node test/telas.mjs` günlük tepsinin ve Telaş'ın puan aralığını gösterir; `test/surucu.js` tarayıcıda oyunu kendi kendine oynar.
- Kat manzaraları `node cizim/candynerd-oyun.mjs`, portaldaki daire `node cizim/candynerd.mjs` ile çizilir.
- CSS ya da betik değişince `sh test/surum.sh` bütün `?v=` sayılarını birlikte artırır.

## NoWorryNerd

Bir adada on sekiz küçük oyun. Oyun fikirlerinin çoğu `DeenizAcar/Mbp281Proje` deposundan esinlendi; o deponun lisansı olmadığı için kod, çizim ve metin alınmadı, hepsi baştan yazıldı.

| Dosya (`oyunlar/noworrynerd/assets/js/`) | İşi |
| --- | --- |
| `oyun/*.js` | On sekiz oyunun her biri kendi dosyasında; `oyunlar.js` adlarını, kurallarını ve madalya eşiklerini tutar |
| `cekirdek.js`, `cizgi.js`, `esya.js`, `sahneler.js` | Ortak oyun döngüsü, tuval çizimi, eşya ve manzara çizimleri |
| `ada.js`, `yerler.js`, `cark.js` | Ana sayfadaki ada haritası, on sekiz yerin çizimi, sıkıntı çarkı |
| `sayfa-*.js`, `uygulama.js` | Ana sayfa, liste, oyun, Günün Üçlüsü, defter; menü ve ayarlar |
| `kayit.js`, `dil.js`, `cikartma.js` | Tarayıcıdaki kayıt (`noworrynerd-1`), Türkçe/İngilizce, çıkartmalar |

- `node test/icerik.mjs` bütün içeriği denetler; `test/surucu.js` tarayıcıda oyunları kendi kendine oynar.
- Madalya eşikleri bilgisayar denemesine göre seçildi, gerçek oyuncu verisi değildir.
- CSS ya da betik değişince `sh test/surum.sh` bütün `?v=` sayılarını birlikte artırır.

## BallNerd

Üç boyutlu bilardo. Fizik ve kurallar CueStrike (React Native) projesinden taşındı; çizim motoru, oda, karakterler ve kipler burada yazıldı. Dış kitaplık yok, WebGL2 doğrudan kullanılır.

| Dosya (`oyunlar/ballnerd/assets/js/`) | İşi |
| --- | --- |
| `fizik.js`, `kural.js`, `rakip.js` | Top fiziği (falso, kayma, bant), 8 Top ve 9 Top kuralları, bilgisayar rakip. Ekranı bilmezler |
| `masa3b.js`, `golge.js`, `gl.js` | WebGL2 çizici ve gölgelendiriciler; WebGL2 yoksa `masa2b.js` düz masa çizer (`index.html?duz` ile denenir) |
| `sahne.js`, `nerdy3b.js`, `oda.js` | Tek 3B oda: kamera, ıstaka, vuruşun oynatılması, masanın çevresinde yürüyen rakip |
| `mekan.js`, `rakipler.js` | Altı salon, altı ıstaka, dört top takımı; on rakip ve kilitler |
| `akis.js`, `hud.js` | Bir maçın akışı; güç, falso, ince ayar ve klavye |
| `sayfa-*.js` | Maç, Atış Okulu (48 atış), Günün Masası, Doksan Saniye, iki kişi, canlı maç, Dolap |
| `canli.js` | WordNerd'in Supabase projesinin anlık yayın kanalı; veritabanına yazmaz. Vuran hesaplar, karşı taraf aynı vuruşu oynatır |
| `kayit.js`, `dil.js`, `cikartma.js` | Tarayıcıdaki kayıt (`ballnerd-1`), Türkçe/İngilizce, 32 çıkartma |

- `node test/fizik.mjs`, `node test/icerik.mjs`, `node test/ana.mjs`: fizik ve kurallar, bütün içerik (48 atışın çözümü, 400 günün masası, çıkartmalar), ana sayfadaki menü topları.
- `node test/rakip.mjs 40 8 3-5` iki seviyeyi 40 maç kapıştırır. `node test/atis-uret.mjs <kurs>` yeni atış üretir.
- `test/surucu.js` tarayıcıda maçı kendi kendine oynar; `test/masa.html` salonları, ıstakaları ve karakterleri tek tek gösterir.
- CSS ya da betik değişince `sh test/surum.sh` bütün `?v=` sayılarını birlikte artırır.
