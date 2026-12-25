// Apartmandaki bütün daireler. Yukarıdan aşağıya bu sırayla dizilir, kat numaraları kendiliğinden verilir.
//
// YENİ OYUN EKLEMEK: listeye bir kayıt ekle, çizimini assets/img/daireler/<id>.svg olarak koy. Başka dosyaya dokunmak gerekmez.
// BİR FİKİR OYUN OLUNCA: durum: 'acik' yap ve link yaz; "Oyna" düğmesi çıkar. Bu depodaki oyunlar için '../oyunlar/<id>/', başka yerdekiler için 'https://...'.
//
//   durum   'acik'  oynanıyor (link ister)   'fikir'  henüz oynanmıyor   'bos'  kiralık daire
//   renk    duvar, lambri: sahanlığın üst ve alt boyası   yazi: metin   vurgu, vurguYazi: düğme
//   zil     zile basınca çalan notalar (Hz)
//   laflar  zile basınca karakterin söyledikleri, sırayla
//   balon   isteğe bağlı: konuşma balonunun ucu çizimde (1600x1000) nereye değsin, yan: 'sag' ya da 'sol' açılsın.
//           Yazılmazsa balon karakterin başının üstünde çıkar.
window.OYUNLAR = [
  {
    id: 'wordnerd', ad: 'WordNerd', sakin: 'Nerdy', durum: 'acik',
    link: 'https://emirhan-ozz.github.io/WordNerdRevolution/',
    slogan: 'Beş harfli gizli kelimeyi altı denemede bul.',
    anlat: 'Günlük kelime, sınırsız tur, zamana karşı yarış ve arkadaşlarla canlı düello. Türkçe ve İngilizce, 14 hareketli temayla.',
    adimlar: ['Beş harfli bir kelime yaz.', 'Yeşil harf yerinde, sarı başka yerde, gri kelimede yok.', 'Altı satır bitmeden kelimeyi bul.'],
    sure: '2-5 dakika', kisi: 'Tek ya da 2-3 kişi', yapan: 'Emirhan Öz',
    renk: { duvar: '#23654e', lambri: '#174638', yazi: '#fffaf0', vurgu: '#f2c14b', vurguYazi: '#372700' },
    zil: [659, 523], ayakkabi: 'spor',
    laflar: ['Kapı açık, gel! Bugünün kelimesi seni bekliyor.', 'Gözlüğüm mü? Harfleri iki kere okuyorum.', 'Işığı kapatırsan sana iyi geceler derim.'],
  },
  {
    id: 'chessnerd', ad: 'ChessNerd', sakin: 'Şah Nerdy', durum: 'acik',
    link: '../oyunlar/chessnerd/',
    slogan: '64 kare, 32 taş, bir mat.',
    anlat: 'Sekiz ayrı Nerdy’ye karşı oyna, arkadaşına bağlantı yolla, bulmaca çöz, oyununu bilgisayara incelet. Türkçe ve İngilizce, hesap gerekmez.',
    adimlar: ['Taşı sürükle ya da dokun, sonra gideceği kareye dokun.', 'Kuralları bilmiyorsan Öğren sayfası taş taş anlatır.', 'Rakip şahı kaçamayacağı yere sıkıştır: mat!'],
    sure: '1-30 dakika', kisi: 'Tek kişi, aynı ekranda ya da canlı 2 kişi',
    renk: { duvar: '#4d3685', lambri: '#35245f', yazi: '#fff6df', vurgu: '#ffcf3d', vurguYazi: '#2f2000' },
    zil: [523, 659, 784], ayakkabi: 'spor',
    laflar: ['Şah! Pardon, hoş geldin demek istemiştim.', 'Atım L çizer, ben taç takarım.', 'Heykel mi? Hâlâ sıradaki hamlesini düşünüyor.', 'Işığı kapat, gökyüzünde bir at var.'],
  },
  {
    id: 'candynerd', ad: 'CandyNerd', sakin: 'Şekerci Nerdy', durum: 'acik',
    link: '../oyunlar/candynerd/',
    slogan: 'On katlı pasta, 200 sipariş.',
    anlat: 'Lokumu, horoz şekerini, macunu üçer üçer eşleştir, pastanın tepesine çık. Her katın ayrı bir kuralı var. Türkçe ve İngilizce, hesap gerekmez.',
    adimlar: ['Bir şekeri yanındakinin üstüne kaydır, üç aynı şekeri yan yana getir.', 'Dördü oklava, karesi arı, L’si kazan, beşi Dahi olur.', 'Hamlen bitmeden siparişi tamamla.'],
    sure: '2-4 dakika', kisi: 'Tek kişi, 200 bölüm ve her gün yeni tepsi',
    renk: { duvar: '#ff9dbf', lambri: '#ff7aa8', yazi: '#4a1238', vurgu: '#7b3fd6', vurguYazi: '#ffffff' },
    zil: [784, 988, 1175], ayakkabi: 'spor',
    laflar: ['Hoş geldin! Tezgâha dokunma, yapışırsın.', 'Bu pastayı bitirmek 200 bölüm sürüyor.', 'Arı kurye olarak çalışıyor, gözlüğü benden.', 'Işığı kapat, pastanın kiracılarını gör.'],
  },
  {
    id: 'noworrynerd', ad: 'NoWorryNerd', sakin: 'Tatilci Nerdy', durum: 'acik',
    link: '../oyunlar/noworrynerd/',
    slogan: 'Canın mı sıkıldı? Boş ver, adaya gel.',
    anlat: 'Bir ada, on sekiz küçük oyun: yengeç geçidi, çay ocağı, define, kelime yağmuru. Seçemezsen dev çark seçsin. Türkçe ve İngilizce, hesap gerekmez.',
    adimlar: ['Haritadan bir yere dokun ya da çarkı çevir.', 'Oynadıkça adanın o köşesi renklenir.', 'Her gün üç oyunluk yeni bir liste seni bekler.'],
    sure: '1-3 dakika', kisi: 'Tek kişi, 18 küçük oyun',
    renk: { duvar: '#ffdc94', lambri: '#f8c56c', yazi: '#14304a', vurgu: '#0b6f78', vurguYazi: '#ffffff' },
    zil: [523, 659, 880], ayakkabi: 'terlik',
    laflar: ['Hoş geldin! Ayakkabını çıkar, her yer kum.', 'Yönetici sordu, “tadilat” dedim. Deniz getirdim.', 'Kararsızsan çark karar versin, o hiç yorulmuyor.', 'Işığı kapat, ay da gözlük takıyor.'],
  },
  {
    id: 'ballnerd', ad: 'BallNerd', sakin: 'Istakacı Nerdy', durum: 'acik',
    link: '../oyunlar/ballnerd/',
    slogan: 'Üç boyutlu bilardo, on gözlüklü rakip.',
    anlat: '8 Top, 9 Top, 48 atışlık okul, her gün yeni masa ve arkadaşınla canlı maç. Falso gerçek, bant gerçek. Türkçe ve İngilizce, hesap gerekmez.',
    adimlar: ['Masada sürükleyip nişan al.', 'Beyaz topa dokunup falso ver.', 'Istakayı aşağı çek ve bırak.'],
    sure: '3-10 dakika', kisi: 'Tek kişi, aynı ekranda ya da canlı 2 kişi',
    renk: { duvar: '#7c2f1a', lambri: '#581d0f', yazi: '#fff4dc', vurgu: '#f6b40e', vurguYazi: '#2b1a00' },
    zil: [392, 523, 392], ayakkabi: 'topuklu',
    laflar: ['Masayı duvara astım, evde yer açıldı.', 'Taburedeki beyaz top mu? Kendi vuruşunu kendi yapar.', 'Istakanı tebeşirle, gözlüğünü sil, gel.', 'Işığı kapat, ceplerin hepsi sana bakıyor.'],
  },
  {
    id: 'runnerd', ad: 'RunNerd', sakin: 'Koşucu Nerdy', durum: 'acik',
    link: '../oyunlar/runnerd/',
    slogan: 'Kitabın iade tarihi geçti, şimdi de peşinde.',
    anlat: 'Üç şerit, dört semt, gözlüklü tramvaylar. Simit topla, martıya bin, görevleri bitir, her gün herkesle aynı sokakta koş. Türkçe ve İngilizce, hesap gerekmez.',
    adimlar: ['Parmağını yana kaydırıp şerit değiştir.', 'Yukarı kaydır zıpla, aşağı kaydır altından kay; klavyede ok tuşları.', 'Bir kere sendelersen kitap yaklaşır, ikincide yakalar.'],
    sure: '1-5 dakika', kisi: 'Tek kişi, her gün yeni sokak, arkadaşına meydan okuma',
    renk: { duvar: '#1b49b8', lambri: '#12337f', yazi: '#fff8e6', vurgu: '#ff7a1c', vurguYazi: '#2b1200' },
    zil: [587, 784, 988], ayakkabi: 'spor', balon: { x: 860, y: 590, yan: 'sag' },
    laflar: ['Dur, duramam! Kapı açık, koşarak gir.', 'Tabloyu astım, sokak odaya taştı.', 'Kitabı 1998’de ödünç aldım. Hâlâ ikinci sayfadayım.', 'Işığı kapat, kitabın asıl derdini gör.'],
  },
  {
    id: 'fastnerd', ad: 'FastNerd', sakin: 'Pilot Nerdy', durum: 'acik',
    link: '../oyunlar/fastnerd/',
    slogan: 'Fren yok, on dört dünya, bir karton kutu.',
    anlat: 'Trafiğin arasından şerit değiştire değiştire git, hız hiç düşmesin. Para topla, on dört arabayı aç, NERD harflerini tamamla. Türkçe ve İngilizce, hesap gerekmez.',
    adimlar: ['Sağ ve sol okla ya da ekranın yanlarına dokunarak şerit değiştir.', 'Arabaların dibinden geç: yakın geçiş nitroyu doldurur.', 'Parayla garajdan daha hızlı araba al.'],
    sure: '1-3 dakika', kisi: 'Tek kişi, her gün yeni yol',
    renk: { duvar: '#2b3040', lambri: '#1a1d28', yazi: '#f7f6f1', vurgu: '#ffc91f', vurguYazi: '#201800' },
    zil: [330, 330, 494], ayakkabi: 'spor',
    laflar: ['Hoş geldin! Ayakkabıyla gir, zaten garaj.', 'Fren mi? Sipariş ettim, yolda kaldı.', 'Karton arabam yağmurda biraz yumuşuyor.', 'Işığı kapat, arabaların farları göz kırpsın.'],
  },
  {
    id: 'blocknerd', ad: 'BlockNerd', sakin: 'Usta Nerdy', durum: 'acik',
    link: '../oyunlar/blocknerd/',
    slogan: 'Yüz piksel resim, on dört dünya, hep bir parça eksik.',
    anlat: 'Parçaları 8x8 tahtaya yerleştir, dolan sıralar kırılsın, altındaki resim defterine geçsin. Yüz bölüm giderek zorlaşır; sonsuz oyun ve her gün yeni bir tahta da var. Türkçe ve İngilizce, hesap gerekmez.',
    adimlar: ['Üç parçadan birini tut, tahtaya sürükle.', 'Dolan her satır ve sütun kırılır.', 'Resmin bütün karelerini kır, bölüm bitsin.'],
    sure: '2-6 dakika', kisi: 'Tek kişi, her gün yeni tahta',
    renk: { duvar: '#dfeafb', lambri: '#bcd0ee', yazi: '#1b2a63', vurgu: '#d0284a', vurguYazi: '#ffffff' },
    zil: [392, 494, 587, 784], ayakkabi: 'spor',
    laflar: ['Hoş geldin! Duvara yazabilirsin, zaten defter.', 'Son boşluğa kedi oturdu. Vinç hâlâ bekliyor.', 'Kanepe L oldu, talimatı ters okumuşum.', 'Işığı kapat, tahtada kimin yüzü çıkacak?'],
  },
  {
    id: 'fightnerd', ad: 'FightNerd', sakin: 'Süper Nerdy', durum: 'acik',
    link: '../oyunlar/fightnerd/',
    slogan: 'Her sayfada yeni bir kötü. Son sayfa yok.',
    anlat: 'Üç boyutlu bir çizgi romanın içinde dalga dalga gelen kötülerle dövüş. On dört dünyada yetmiş farklı kötü var, komşuların sana güç verir. Yıkılınca kalan mürekkeple masanda güçlenir, bir daha dalarsın. Türkçe ve İngilizce, hesap gerekmez.',
    adimlar: ['Kötüleri kalem kılıcınla sil, vuruşlardan atılarak kaç.', 'Sayfa bitince bir konuktan güç, bir kapıdan yol seç.', 'Koşu bitince mürekkeple kalıcı geliştirme al.'],
    sure: '3-20 dakika', kisi: 'Tek kişi, her gün yeni sayı',
    renk: { duvar: '#ecdcbc', lambri: '#d3bd8e', yazi: '#14121f', vurgu: '#d81f28', vurguYazi: '#ffffff' },
    zil: [262, 262, 392, 523], ayakkabi: 'spor',
    laflar: ['Hoş geldin! Duvardaki deliğe bakma, sıradalar.', 'Pelerinlerim ütülü: biri iş, biri düğün için.', 'Kum torbası silgiden. Vurdukça hatam azalıyor.', 'Işığı kapatma, kötüler karanlıktan korkuyor.'],
  },
];
