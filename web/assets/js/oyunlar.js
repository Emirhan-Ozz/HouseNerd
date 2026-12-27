// Apartmandaki bütün daireler. Yukarıdan aşağıya bu sırayla dizilir, kat numaraları kendiliğinden verilir.
//
// YENİ OYUN EKLEMEK: listeye bir kayıt ekle, çizimini assets/img/daireler/<id>.svg olarak koy. Başka dosyaya dokunmak gerekmez.
// BİR FİKİR OYUN OLUNCA: durum: 'acik' yap ve link yaz; "Oyna" düğmesi çıkar. Bu depodaki oyunlar için '../oyunlar/<id>/', başka yerdekiler için 'https://...'.
//
//   kisi    kaç kişi, simge olarak: 1 tek başına, 2 aynı ekranda iki kişi, c çevrimiçi
//   tek     oyunun ne olduğunu söyleyen tek kısa cümle, iki dilde
//   sakin, laflar: iki dilde, [türkçe, ingilizce]. Kapıda başka yazı yok: oyunu assets/oyun/<id>.webm (ve .webp) kendisi gösterir.
//   durum   'acik'  oynanıyor (link ister)   'fikir'  henüz oynanmıyor   'bos'  kiralık daire
//   renk    duvar, lambri: sahanlığın üst ve alt boyası   yazi: metin   vurgu, vurguYazi: düğme
//   zil     zile basınca çalan notalar (Hz)
//   laflar  zile basınca karakterin söyledikleri, sırayla
//   balon   isteğe bağlı: konuşma balonunun ucu çizimde (1600x1000) nereye değsin, yan: 'sag' ya da 'sol' açılsın.
//           Yazılmazsa balon karakterin başının üstünde çıkar.
window.OYUNLAR = [
  {
    id: 'wordnerd', ad: 'WordNerd', sakin: ['Nerdy', 'Nerdy'], durum: 'acik',
    tek: ['Gizli kelimeyi altı denemede bul.', 'Find the hidden word in six tries.'],
    link: 'https://emirhan-ozz.github.io/WordNerdRevolution/',
    kisi: '1 2 c',
    renk: { duvar: '#23654e', lambri: '#174638', yazi: '#fffaf0', vurgu: '#f2c14b', vurguYazi: '#372700' },
    zil: [659, 523], ayakkabi: 'spor',
    laflar: [['Kapı açık, gel! Bugünün kelimesi seni bekliyor.', 'Door’s open! Today’s word is waiting.'], ['Gözlüğüm mü? Harfleri iki kere okuyorum.', 'My glasses? I read every letter twice.'], ['Işığı kapatırsan sana iyi geceler derim.', 'Turn off the light and I’ll say good night.']],
  },
  {
    id: 'chessnerd', ad: 'ChessNerd', sakin: ['Şah Nerdy', 'King Nerdy'], durum: 'acik',
    tek: ['Sekiz Nerdy’yi ya da arkadaşını mat et.', 'Checkmate eight Nerdys or a friend.'],
    link: '../oyunlar/chessnerd/',
    kisi: '1 2 c',
    renk: { duvar: '#4d3685', lambri: '#35245f', yazi: '#fff6df', vurgu: '#ffcf3d', vurguYazi: '#2f2000' },
    zil: [523, 659, 784], ayakkabi: 'spor',
    laflar: [['Şah! Pardon, hoş geldin demek istemiştim.', 'Check! Sorry, I meant welcome.'], ['Atım L çizer, ben taç takarım.', 'My knight draws an L, I wear the crown.'], ['Heykel mi? Hâlâ sıradaki hamlesini düşünüyor.', 'The statue? Still thinking about its next move.'], ['Işığı kapat, gökyüzünde bir at var.', 'Turn off the light, there’s a horse in the sky.']],
  },
  {
    id: 'candynerd', ad: 'CandyNerd', sakin: ['Şekerci Nerdy', 'Confectioner Nerdy'], durum: 'acik',
    tek: ['Şekerleri eşleştir, pastanın tepesine çık.', 'Match candies, climb to the top of the cake.'],
    link: '../oyunlar/candynerd/',
    kisi: '1',
    renk: { duvar: '#ff9dbf', lambri: '#ff7aa8', yazi: '#4a1238', vurgu: '#7b3fd6', vurguYazi: '#ffffff' },
    zil: [784, 988, 1175], ayakkabi: 'spor',
    laflar: [['Hoş geldin! Tezgâha dokunma, yapışırsın.', 'Welcome! Don’t touch the counter, it’s sticky.'], ['Bu pastayı bitirmek 200 bölüm sürüyor.', 'This cake takes 200 levels to finish.'], ['Arı kurye olarak çalışıyor, gözlüğü benden.', 'The bee is my courier. The glasses are on me.'], ['Işığı kapat, pastanın kiracılarını gör.', 'Turn off the light and meet the cake’s tenants.']],
  },
  {
    id: 'noworrynerd', ad: 'NoWorryNerd', sakin: ['Tatilci Nerdy', 'Holiday Nerdy'], durum: 'acik',
    tek: ['Canın sıkılınca on sekiz mini oyunluk ada.', 'An island of eighteen mini games for bored days.'],
    link: '../oyunlar/noworrynerd/',
    kisi: '1',
    renk: { duvar: '#ffdc94', lambri: '#f8c56c', yazi: '#14304a', vurgu: '#0b6f78', vurguYazi: '#ffffff' },
    zil: [523, 659, 880], ayakkabi: 'terlik',
    laflar: [['Hoş geldin! Ayakkabını çıkar, her yer kum.', 'Welcome! Shoes off, it’s all sand.'], ['Yönetici sordu, “tadilat” dedim. Deniz getirdim.', 'I told the landlord “renovation” and brought the sea.'], ['Kararsızsan çark karar versin, o hiç yorulmuyor.', 'Can’t decide? Let the wheel do it, it never gets tired.'], ['Işığı kapat, ay da gözlük takıyor.', 'Turn off the light, the moon wears glasses too.']],
  },
  {
    id: 'ballnerd', ad: '8BallNerd', sakin: ['Istakacı Nerdy', 'Cue Nerdy'], durum: 'acik',
    tek: ['Gözlüklü rakiplerle üç boyutlu bilardo.', '3D pool against bespectacled rivals.'],
    link: '../oyunlar/ballnerd/',
    kisi: '1 2 c',
    renk: { duvar: '#7c2f1a', lambri: '#581d0f', yazi: '#fff4dc', vurgu: '#f6b40e', vurguYazi: '#2b1a00' },
    zil: [392, 523, 392], ayakkabi: 'topuklu',
    laflar: [['Masayı duvara astım, evde yer açıldı.', 'I hung the table on the wall. More room now.'], ['Taburedeki beyaz top mu? Kendi vuruşunu kendi yapar.', 'The cue ball on the stool? It takes its own shots.'], ['Istakanı tebeşirle, gözlüğünü sil, gel.', 'Chalk your cue, wipe your glasses, come on in.'], ['Işığı kapat, ceplerin hepsi sana bakıyor.', 'Turn off the light, every pocket is watching you.']],
  },
  {
    id: 'runnerd', ad: 'RunNerd', sakin: ['Koşucu Nerdy', 'Runner Nerdy'], durum: 'acik',
    tek: ['Peşindeki kitaptan koşarak kaç.', 'Outrun the library book on your heels.'],
    link: '../oyunlar/runnerd/',
    kisi: '1',
    renk: { duvar: '#1b49b8', lambri: '#12337f', yazi: '#fff8e6', vurgu: '#ff7a1c', vurguYazi: '#2b1200' },
    zil: [587, 784, 988], ayakkabi: 'spor', balon: { x: 860, y: 590, yan: 'sag' },
    laflar: [['Dur, duramam! Kapı açık, koşarak gir.', 'Wait, I can’t stop! Door’s open, run in.'], ['Tabloyu astım, sokak odaya taştı.', 'I hung a painting and the street spilled out.'], ['Kitabı 1998’de ödünç aldım. Hâlâ ikinci sayfadayım.', 'I borrowed the book in 1998. Still on page two.'], ['Işığı kapat, kitabın asıl derdini gör.', 'Turn off the light and see what the book really wants.']],
  },
  {
    id: 'fastnerd', ad: 'FastNerd', sakin: ['Pilot Nerdy', 'Driver Nerdy'], durum: 'acik',
    tek: ['Fren yok, trafiğin arasından sıyrıl.', 'No brakes, just weave through traffic.'],
    link: '../oyunlar/fastnerd/',
    kisi: '1',
    renk: { duvar: '#2b3040', lambri: '#1a1d28', yazi: '#f7f6f1', vurgu: '#ffc91f', vurguYazi: '#201800' },
    zil: [330, 330, 494], ayakkabi: 'spor',
    laflar: [['Hoş geldin! Ayakkabıyla gir, zaten garaj.', 'Welcome! Keep your shoes on, it’s a garage.'], ['Fren mi? Sipariş ettim, yolda kaldı.', 'Brakes? I ordered some. They got stuck in traffic.'], ['Karton arabam yağmurda biraz yumuşuyor.', 'My cardboard car goes a bit soft in the rain.'], ['Işığı kapat, arabaların farları göz kırpsın.', 'Turn off the light and the cars will wink.']],
  },
  {
    id: 'blocknerd', ad: 'BlockNerd', sakin: ['Usta Nerdy', 'Builder Nerdy'], durum: 'acik',
    tek: ['Blokları diz, altındaki resmi ortaya çıkar.', 'Place blocks, reveal the picture underneath.'],
    link: '../oyunlar/blocknerd/',
    kisi: '1',
    renk: { duvar: '#dfeafb', lambri: '#bcd0ee', yazi: '#1b2a63', vurgu: '#d0284a', vurguYazi: '#ffffff' },
    zil: [392, 494, 587, 784], ayakkabi: 'spor',
    laflar: [['Hoş geldin! Duvara yazabilirsin, zaten defter.', 'Welcome! Draw on the walls, it’s a notebook anyway.'], ['Son boşluğa kedi oturdu. Vinç hâlâ bekliyor.', 'A cat sat in the last gap. The crane is still waiting.'], ['Kanepe L oldu, talimatı ters okumuşum.', 'The sofa became an L. I read the manual upside down.'], ['Işığı kapat, tahtada kimin yüzü çıkacak?', 'Turn off the light, whose face is on the board?']],
  },
  {
    id: 'fightnerd', ad: 'FightNerd', sakin: ['Süper Nerdy', 'Super Nerdy'], durum: 'acik',
    tek: ['Çizgi romanın içinde kötülerle dövüş.', 'Fight villains inside a comic book.'],
    link: '../oyunlar/fightnerd/',
    kisi: '1',
    renk: { duvar: '#ecdcbc', lambri: '#d3bd8e', yazi: '#14121f', vurgu: '#d81f28', vurguYazi: '#ffffff' },
    zil: [262, 262, 392, 523], ayakkabi: 'spor',
    laflar: [['Hoş geldin! Duvardaki deliğe bakma, sıradalar.', 'Welcome! Ignore the hole in the wall, they’re queuing.'], ['Pelerinlerim ütülü: biri iş, biri düğün için.', 'My capes are ironed: one for work, one for weddings.'], ['Kum torbası silgiden. Vurdukça hatam azalıyor.', 'The punchbag is an eraser. Fewer mistakes every hit.'], ['Işığı kapatma, kötüler karanlıktan korkuyor.', 'Leave the light on, the villains fear the dark.']],
  },
  {
    id: 'tennisnerd', ad: 'TennisNerd', sakin: ['Raketçi Nerdy', 'Racket Nerdy'], durum: 'acik',
    tek: ['Tenis ya da masa tenisinde kupayı kap.', 'Win the cup in tennis or table tennis.'],
    link: '../oyunlar/tennisnerd/',
    kisi: '1 2 c',
    renk: { duvar: '#0b7378', lambri: '#074b50', yazi: '#f4fff0', vurgu: '#dfff3f', vurguYazi: '#1c2b00' },
    zil: [880, 587, 880], ayakkabi: 'spor',
    laflar: [['Hoş geldin! Duvarla maçtayım, şimdilik o önde.', 'Welcome! I’m playing the wall. The wall is winning.'], ['Hakem bir saksı. İtirazları hiç dinlemiyor.', 'The umpire is a flowerpot. Never listens to appeals.'], ['Lambadaki top mu? Bence o içerideydi.', 'The ball in the lamp? I say it was in.'], ['Işığı kapat, rakibimin yüzünü gör.', 'Turn off the light and see my rival’s face.']],
  },
];
