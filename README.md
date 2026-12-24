# Oyun Apartmanı

Her dairede başka bir oyunun oturduğu oyun portalı. Portal oyunları barındırmaz; yalnızca bağlantılarını, görsellerini ve açıklamalarını gösterir. Burada yapılan oyunlar kendi klasöründe, kendi başına çalışan ayrı sitelerdir.

Düz HTML/CSS/JS, derleme adımı yok. Portal `web/`, oyunlar `oyunlar/` klasöründedir.

## Yerelde açmak

```
python -m http.server 5180
```

Komutu deponun kökünde çalıştır, sonra:

- Portal: `http://localhost:5180/web/`
- Ebruli: `http://localhost:5180/oyunlar/ebruli/`
- Tıkırtı: `http://localhost:5180/oyunlar/tikirti/`

(Portal dosyaya çift tıklayınca da açılır ama gözler, zil ve ışık çalışmaz. Oyunlar sunucu olmadan açılmaz.)

## Yayınlamak

Portaldaki oyun bağlantıları `../oyunlar/ebruli/` biçimindedir; `web/` ve `oyunlar/` yan yana yayınlanmalı, yani GitHub Pages'te kaynak olarak `main` dalının kökü (`/`) seçilmeli. Kökteki `index.html` ziyaretçiyi `web/` klasörüne götürür. Yalnızca `web/` yayınlanacaksa bağlantıları oyunların tam adresiyle değiştir.

## Yeni oyun eklemek

1. `web/assets/js/oyunlar.js` listesine bir kayıt ekle. Alanların anlamı dosyanın başında yazıyor.
2. Çizimini `web/assets/img/daireler/<id>.svg` olarak koy.

Kat numaraları, zil paneli ve asansör kendiliğinden güncellenir. Listedeki sıra, binadaki sıradır.

**Bir fikir oyun olunca:** kaydında `durum: 'acik'` yap ve `link` ekle (bu depodaki oyun için `'../oyunlar/<id>/'`, başka yerdeki için `'https://...'`).

CSS ya da betik değişince `web/index.html` içindeki `?v=` sayısını artır; yoksa tarayıcı eski dosyayı kullanabilir.

## Klasörler

- `web/` : portal
- `oyunlar/ebruli/`, `oyunlar/tikirti/` : tek başına çalışan oyunlar
- `cizim/` : dairelerin, binanın ve oyunların çizim betikleri (`node cizim/<ad>.mjs`, oyunlarınki `<ad>-oyun.mjs`). Kurallar `cizim/REHBER.md` içinde.
- `docs/fikirler.md` : bütün oyun fikirleri, yapım notları ve riskleri

## Ebruli

| Dosya (`oyunlar/ebruli/assets/js/`) | İşi |
| --- | --- |
| `bulmaca.js` | İtme formülü, puanlama, günün bulmacasını üreten kod |
| `motor.js` | Su: lekeler, damla, biz, tarak, son dokunuşlar, renkler |
| `oyun.js` | Oyun akışı, fırça, defter, paylaşma |
| `cizim.js`, `ses.js`, `kayit.js` | Yıldız ve kavanoz çizimleri, sesler, tarayıcıdaki kayıt |

- 1 numaralı Ebruli 24 Aralık 2026'dır; her gün üç yeni kâğıt kendiliğinden üretilir, sunucu gerekmez.
- Sonuçlar ve defter yalnızca oyuncunun tarayıcısında durur. Defter en yeni 150 ebruyu tutar.
- CSS ya da betik değişince `sh test/surum.sh 17` gibi bir komutla bütün `?v=` sayılarını birlikte artır.
- `node test/olc.mjs` zorluğu ölçer. Yıldız sayısını, damla boyunu ya da göz büyüklüğünü değiştirince çalıştır.
- `test/motor.html` desenleri, `test/hiz.html` çizim süresini gösterir; `test/dene.js` günün bulmacasını kendi kendine oynar.

## Tıkırtı

| Dosya (`oyunlar/tikirti/assets/js/`) | İşi |
| --- | --- |
| `bulmaca.js` | Koku, su, ses kuralları, günün apartmanını üreten ve çözen kod |
| `oyun.js` | Oyun akışı, ekran, alıştırma, karne, paylaşma |
| `ses.js`, `kayit.js` | Sesler, tarayıcıdaki kayıt |
| `cizimler.js` | Odalar, perdeler, Müzeyyen, saat. Elle değiştirme; `node cizim/tikirti-oyun.mjs` yazar (`assets/css/hareket.css` ile birlikte) |

- 1 numaralı Tıkırtı da 24 Aralık 2026'dır; her gün yeni apartman kendiliğinden üretilir, sunucu gerekmez.
- Dinleme 1, yanlış kapı 2 saat. Gece uzunlukları `bulmaca.js` içindeki `GECE` dizisindedir (küçük, orta, büyük).
- `node test/olc.mjs` zorluğu farklı oyuncu tipleriyle ölçer. Kuralı, gece uzunluğunu ya da ev boylarını değiştirince çalıştır.
- CSS ya da betik değişince `sh test/surum.sh 10` gibi bir komutla bütün `?v=` sayılarını birlikte artır.
- `test/resim.html` bütün çizimleri yan yana gösterir; `test/dene.js` günün apartmanını kendi kendine oynar.
