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
    id: 'ebruli', ad: 'Ebruli', sakin: 'Kitre', durum: 'acik',
    link: '../oyunlar/ebruli/',
    slogan: 'Her damla, öncekileri kenara iter.',
    anlat: 'Son damla düştüğünde her yıldız kendi renginin gözünde durmalı. Kaybetsen bile elinde sana ait bir ebru kalır.',
    adimlar: ['İlk rengi yıldızına değil, biraz yanına damlat.', 'Sonraki damlalar onu yerine itsin.', 'Kâğıdı yatır, kaldır, ebrunu defterine as.'],
    sure: '2 dakika', kisi: 'Tek kişi, günde 3 kâğıt ve sınırsız tur',
    renk: { duvar: '#f6eddc', lambri: '#f3c869', yazi: '#1f2a5a', vurgu: '#c8432b', vurguYazi: '#ffffff' },
    zil: [440, 554, 659], ayakkabi: 'terlik',
    laflar: ['Tekne hazır, fırçanı al gel!', 'Yavaş gel, su dalgalanmasın!', 'Kabuğumun deseni her sabah değişir.', 'Acelem yok, ben salyangozum.'],
    balon: { x: 545, y: 570, yan: 'sol' },
  },
  {
    id: 'tikirti', ad: 'Tıkırtı', sakin: 'Müzeyyen', durum: 'acik',
    link: '../oyunlar/tikirti/',
    slogan: 'Kulağını duvara daya, kim nerede oturuyor bul.',
    anlat: 'Üç kural var: koku yukarı çıkar, su aşağı damlar, ses yan komşuya geçer. Az dinle, sabah olmadan yedi komşuyu da dairesinde bul.',
    adimlar: ['Bir daireye dokun, oraya dışarıdan ne geldiğini duy.', 'Mantı kokuyorsa mantı aşağıda, tavan damlıyorsa küvet yukarıda.', 'Kimin oturduğunu anlayınca kapısını çal, perdesi açılsın.'],
    sure: '3-5 dakika', kisi: 'Tek kişi, her gün yeni apartman ve sınırsız tur',
    renk: { duvar: '#2f3e7a', lambri: '#1c2550', yazi: '#fff3d6', vurgu: '#ffc857', vurguYazi: '#2b1c00' },
    zil: [392, 392], ayakkabi: 'terlik',
    laflar: ['Şşşt! Üst kat küveti taşırıyor.', 'Dedikodu yapmam, sadece dinlerim.', 'Dördüncü kattaki blender yine başladı.'],
  },
  {
    id: 'noktasiz', ad: 'Noktasız', sakin: 'Ilgın', durum: 'fikir',
    slogan: 'Bir noktayı taşı, dünya değişsin.',
    anlat: 'Noktasını kaybetmiş küçük bir ı yola çıkar. Nesnelerin noktasını, çengelini söküp başkasına takar; nesneler gerçekten dönüşür.',
    adimlar: ['Göl yolu mu kapatıyor? Noktalarını sök, gol olsun.', 'Cam duvara bir çengel tak: çam oldu, altından geç.', 'Son nesneden kendine bir nokta bul ve i ol.'],
    sure: '3 dakika', kisi: 'Tek kişi, her gün yeni yol',
    renk: { duvar: '#c9b3e6', lambri: '#b196d6', yazi: '#1b1f4b', vurgu: '#ff5a4e', vurguYazi: '#2a0508' },
    zil: [523, 784], ayakkabi: 'terlik',
    laflar: ['Pardon, yerde bir nokta gördün mü?', 'Nerdy kuzenim olur. Onun noktaları tam.', 'Kafamda aynı anda tek işaret taşıyabiliyorum.'],
    balon: { x: 800, y: 385 },
  },
  {
    id: 'pufur', ad: 'Püfür', sakin: 'Patiska', durum: 'fikir',
    slogan: 'Yedi çarşaftan biri sensin.',
    anlat: 'Çamaşır ipine saklanmış bir hayaletsin. Rüzgârda sallanan çarşafları parmağınla taklit et, arkadaşın hangisi olduğunu bulsun.',
    adimlar: ['Günün rüzgârını izle: lodos ağır, poyraz sert eser.', '12 saniye boyunca çarşaf gibi salın.', 'Arkadaşın bir mandal çeker, bakalım altından kim çıkacak.'],
    sure: '1 dakika', kisi: '2 kişi, aynı anda olmak gerekmez',
    renk: { duvar: '#8fd6c8', lambri: '#69bdb0', yazi: '#15193f', vurgu: '#ff7a66', vurguYazi: '#33070a' },
    zil: [784, 988, 784], ayakkabi: 'corap',
    laflar: ['Böö! Pardon, alışkanlık.', 'Beni ütüleme, huylanırım.', 'İpteki diğer çarşaflar mı? Onlar sıradan çarşaf. Galiba.'],
  },
  {
    id: 'gidiyorum', ad: 'Gidiyorum Bak', sakin: 'Tıngır', durum: 'fikir',
    slogan: 'Pazarlıkta tek silahın yürüyüp gitmek.',
    anlat: 'Fiyatı duydun, beğenmedin, sırtını döndün. Sen uzaklaştıkça satıcı arkandan fiyat kırar. O vazgeçmeden dönmen lazım.',
    adimlar: ['Basılı tut ve yürü, satıcıyı artık yalnızca duyarsın.', 'Sesine kulak ver: “Son 140!” derken blöf mü yapıyor?', 'Parmağını çek, dön, o fiyata al. Geç kalırsan ilk fiyatı ödersin.'],
    sure: '2 dakika', kisi: 'Tek kişi, her gün 5 tezgâh',
    renk: { duvar: '#ffcb3d', lambri: '#f7ad1e', yazi: '#4a1016', vurgu: '#d92638', vurguYazi: '#ffffff' },
    zil: [587, 494, 440], ayakkabi: 'spor',
    laflar: ['Ben zaten almayacaktım ki.', 'Karpuzcu üç kere “son” derse bil ki daha iner.', 'Pırasalar mı? Saçım o benim.'],
  },
  {
    id: 'egribugru', ad: 'Eğri Büğrü', sakin: 'Cıva', durum: 'fikir',
    slogan: 'Yamuk çiz, aynada düzgün çıksın.',
    anlat: 'Masanın ortasında silindir bir ayna var. Kâğıda bile bile çarpık çizersin, aynada düzgün bir balık belirir.',
    adimlar: ['Aynadaki silik resme bak, gözünü ondan ayırma.', 'Parmağını masada gezdir: düz çizgi aynada kıvrılır.', 'Mürekkep kurur, resim canlanır. Yüzde kaç balık oldu?'],
    sure: '1 dakika', kisi: 'Tek kişi, her gün başka ayna',
    renk: { duvar: '#f5f1e6', lambri: '#dfd8c5', yazi: '#101418', vurgu: '#e8301f', vurguYazi: '#ffffff' },
    zil: [440, 622, 440], ayakkabi: 'spor',
    laflar: ['Bugün biraz genişim, aynadandır.', 'Bana bakınca kendini mi gördün? Normal.', 'Halıdaki karalama mı? Karnıma bak, kedi o.'],
    balon: { x: 655, y: 520, yan: 'sol' },
  },
  {
    id: 'islikca', ad: 'Islıkça', sakin: 'Fiyu', durum: 'fikir',
    slogan: 'Karşı yamaç ıslıkla konuşuyor. Ne dedi?',
    anlat: 'Giresun Kuşköy’ün ıslık dilinden esinli. Sesin inip çıkışından kelimeyi tanır, sen de ıslıkla cevap verirsin.',
    adimlar: ['Islığı dinle, kurdelenin inişine çıkışına bak.', 'İ tiz, a pes: “misafir geldi” mi, “misafir gitti” mi?', 'Cevabını çal. Karşı evin ışığı yanarsa anladı.'],
    sure: '3 dakika', kisi: 'Tek kişi, her gün 5 mesaj',
    renk: { duvar: '#dce9e2', lambri: '#a9d2b6', yazi: '#0f3d3e', vurgu: '#f7b32b', vurguYazi: '#3a2300' },
    zil: [880, 1175, 988], ayakkabi: 'cizme',
    laflar: ['Fiiyuuu fiyu! Yani: hoş geldin.', 'Telefon çekmez burada, ıslık çeker.', 'Göbeğimdeki nohut mu? Sesim ondan güzel.'],
  },
  {
    id: 'civisicikti', ad: 'Çivisi Çıktı', sakin: 'Kıskaç', durum: 'fikir',
    slogan: 'Öyle as ki tam zamanında düşsün.',
    anlat: 'İpi çivilere öyle dola ki tablo sağlam dursun, ama söylenen çivi çekildiği an insin. Matematikçilerin sevdiği bir bilmece.',
    adimlar: ['Kartı oku: “Kırmızı çekilirse düşsün, mavi çekilirse de düşsün.”', 'İpi çivilerin çevresinde sağa sola dola.', 'Çiviyi çek. Tablo mindere düştüyse oldu.'],
    sure: '2-4 dakika', kisi: 'Tek kişi, her gün yeni kart',
    renk: { duvar: '#7a2432', lambri: '#561520', yazi: '#f8eedd', vurgu: '#f2c14e', vurguYazi: '#33200a' },
    zil: [330, 392, 330], ayakkabi: 'topuklu',
    laflar: ['Tablolar yamuk değil, siz düz yürüyorsunuz.', 'Dokunma! ...Peki, birazcık dokun.', 'O minder boşuna orada durmuyor.'],
    balon: { x: 935, y: 545, yan: 'sag' },
  },
  {
    id: 'kiralik', ad: 'Kiralık daire', sakin: 'Posta güvercini', durum: 'bos',
    slogan: 'Sıradaki oyun buraya taşınacak.',
    anlat: 'Boya yarım, koliler kapalı, anahtar güvercinde. Yeni bir oyun bulununca bu dairenin de ışığı yanacak.',
    adimlar: [], sure: '', kisi: '',
    renk: { duvar: '#ded7c8', lambri: '#c4bcab', yazi: '#33291c', vurgu: '#46a5dc', vurguYazi: '#04202f' },
    zil: [523], ayakkabi: 'yok',
    laflar: ['Guguk! Yani: anahtar bende, oyun sende.', 'Deposu geniş, komşuları gürültülü.', 'Işığı kapat, duvarda bir şey yazıyor.'],
  },
];
