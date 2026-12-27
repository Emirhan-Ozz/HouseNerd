# WordNerd'in giriş ekranı kalksın

27.12.2026'da WordNerd'in kodu okunarak yazıldı (`aa71d3a`). WordNerd'de hiçbir şey değiştirilmedi, canlıda denenmedi.

**Durum:** Deniz'in isteğiyle WordNerdRevolution reposunda `giris-penceresi` dalında yapıldı, yayında değil. Ayrıntı ve denenenler o daldaki `docs/devir.md` dosyasında. İki fark var: liderlik, arama ve profil hâlâ giriş ya da misafir oturumu ister (sunucu oturumsuz veri vermiyor, SQL'e dokunulmadı); zamanlı modda misafir hesabı "Başla"ya basınca açılır.

## Değişiklikten önce

- NerdHouse'de ya da bir oyunda giren üye WordNerd'i açınca giriş ekranını görmez: oturum (`wn_auth`) ortaktır.
- Girmemiş kişi WordNerd'in 13 sayfasından (`data-need`) hangisini açsa `login.html`e gönderilir. Öteki dokuz oyun hemen açılır, giriş üst menüdeki düğmededir.

## Emirhan'a gidecek istek (WordNerdRevolution reposu)

1. **Kapı kalksın.** `index.html`, `timed.html`, `leaderboard.html`, `search.html` ve başkasının profili girmeden açılsın. Bunların okuduğu RPC'ler oturum istiyorsa (`42501`, `err_session`) hangisinin oturumsuz okunabileceğine tek tek karar verilsin; yetkiler topluca açılmasın.
2. **Üst menüye "Giriş yap" düğmesi.** Giriş ve kayıt sekmeli bir pencere açsın, NerdHouse oyunlarındaki pencereye benzesin. Pencere WordNerd'in kendi `WN.signIn` ve `WN.call('register')` kodunu kullansın. NerdHouse'in `hesap.js` dosyası buraya yüklenmesin: aynı sayfada aynı `wn_auth` anahtarıyla iki Supabase istemcisi olur.
3. **Misafir hesabı sayfa açılınca değil, ilk tahminde açılsın.** Kelimeyi sunucu denetlediği için misafire de oturum gerekir. Her ziyarette hesap açılırsa botlar da hesap açar, saatte 60 misafir sınırı (aynı ağ) dolar ve `Guest0000` biçimindeki dört haneli adlar tükenir.
4. **"Admin girişi" sekmesi kalksın.** Tek form yeter: rol girişten sonra zaten sunucudan okunuyor, yetkiyi sunucu denetliyor. Yöneticide 30 dakika kuralı `boot.js` içinde olduğu gibi kalsın.
5. **Üyelik isteyen sayfalar** (defter, bildirimler, ayarlar, kendi profili) yönlendirmek yerine aynı pencereyi açsın; giriş olunca kişi istediği sayfada kalsın.
6. **Çıkış** `login.html` yerine ana sayfaya dönsün.
7. **`login.html` ve `register.html` silinmesin**, eski bağlantılar ve `?next=` için ana sayfayı pencere açık getiren kısa bir yönlendirme olsun.

## Kalması gerekenler

- `forgot.html` (kurtarma koduyla yeni şifre) ve `settings.html` (şifre, kullanıcı adı, kurtarma kodu, öteki cihazlardan çıkış, hesap silme). NerdHouse'in giriş penceresi bu ikisine bağlantı verir; adları değişmemeli.
- Kayıttan sonra bir kez gösterilen kurtarma kodu. Pencere "Kaydettim" denmeden kapanmamalı.

## Denenecekler

Girmeden ana sayfa; ilk tahminde misafir; misafirken kayıt; davet bağlantısıyla (`challenge.html?id=`) girmeden gelme; 30 dakika sonra düşen oturum; yönetici girişi; NerdHouse'de girip WordNerd'e geçme ve birinden çıkınca öbüründen de çıkma.

## Başka iki kez yapılmış olanlar

- **Arkadaşlar ve takip:** NerdHouse'in arkadaş listesi tarayıcıda, WordNerd'in takibi hesapta tutulur. Birleştirmek ayrı ve büyük bir iştir.
- **Profil:** WordNerd'de `profile.html`, oyunlarda `#/profil` var; ikisi farklı sonuçları gösterir.
- **Tema ve dil:** Oyunlar başlangıçta WordNerd'deki seçimi okur; burada iş yok.
