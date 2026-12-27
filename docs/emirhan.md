# Emirhan'da kalan işler

Emirhan'ın hesabı gereken ya da bu repoda yapılamayan her şey buraya yazılır. Şifre ve gizli anahtar yazılmaz. Son görev bu dosyayı tek mesaja çevirir.

## WordNerd reposunda (WordNerdRevolution)

- Ana sayfaya (HouseNerd) dönüş düğmesi en sola yaslansın. Düğmeyi HouseNerd'deki `oyunlar/ortak/js/wordnerd.js` üst menüye (`.topbar`) koyuyor, ama WordNerd'in `web/assets/css/style.css` dosyasında menünün içeriği ortalandığı için geniş ekranda sol kenardan uzak kalıyor. Ölçü: 390, 768, 1440 ve 1920 piksel genişlikte düğmenin sol kenarı ekrandan en çok 24 piksel içeride olsun, menüdeki başka hiçbir şeyin üstüne binmesin. CSS değişince `?v=` sayısı artırılsın.

## Supabase

(SQL dosyaları ve sırası görevler bittikçe buraya eklenir.)

- Authentication ayarlarında yenileme anahtarını yeniden kullanma süresi ("refresh token reuse interval") 0 olmasın (varsayılan 10 saniye). Sıfırsa iki sekme aynı anda yenileyince oturum düşebilir. Yalnızca bakılacak.

## Canlıda denenecekler

(Görevler bittikçe eklenir.)

- Ortak oturum: WordNerd'de gir, aynı tarayıcıda bir oyun aç; iki sitede girili görünmeli, birinde çıkınca öbüründen de çıkmalı. Yayınlanmamış bir Edge Function çağrısının "fonksiyon yok" mu "sunucu yok" mu döndüğüne bak (CORS yüzünden ikincisi olabilir).
