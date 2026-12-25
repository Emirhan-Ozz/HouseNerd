// Düşman kütüğü: 14 dünya, her birinde dört düşman ve bir patron. İlk 70 dalganın her biri buradan sırayla yeni birini sahneye çıkarır.
// tip: akil.js'teki davranış · can, h (hasar), hiz (m/sn), r (yarıçap), bed (dalga bütçesinden yediği pay), P: davranışın ayarları, uc: uçar
export const TEMALAR = ['classic', 'classic-dark', 'aqua', 'neon', 'granite', 'chill', 'ruby', 'forest', 'retro', 'gold', 'stardust', 'ekim29', 'nisan23', 'xmas'];
const L = {
  classic: [
    ['yazim', ['Yazım Hatası', 'Typo'], ['Ters duran bir Ş. Düzeltilmeye hiç niyeti yok.', 'An upside-down letter with no wish to be corrected.'], 'kos', 46, 9, 4, .55, 1, { r: 1.9, a: .8, on: .5, din: .7 }],
    ['virgul', ['Virgül', 'Comma'], ['Olmadık yere konar, tam da ayağına.', 'Lands in the wrong place, usually your foot.'], 'zip', 52, 11, 3.4, .5, 1.2, { mes: 6, r: 1.5, sure: .62, din: 1 }],
    ['unlem', ['Ünlem', 'Exclamation Mark'], ['Her şeyi bağırarak söyler, noktasını da fırlatır.', 'Shouts everything and throws its dot.'], 'at', 44, 9, 3.2, .5, 1.3, { mes: 8, n: 1, hiz: 8, on: .55, din: 1.5 }],
    ['soru', ['Soru İşareti', 'Question Mark'], ['Soruları peşini bırakmaz. Kelimenin tam anlamıyla.', 'Its questions follow you. Literally.'], 'at', 58, 10, 3, .5, 1.6, { mes: 9, n: 1, hiz: 5.4, on: .7, din: 2.1, gudum: 1.5, omur: 4 }],
    ['sozluk', ['Kara Sözlük', 'The Black Dictionary'], ['İçinde her kelime var, bir tek "özür" yok.', 'It holds every word except "sorry".'], 'patron', 950, 13, 3, 1.5, 0, { d: [['sicra', 'yelpaze', 'cagir'], ['sicra', 'halka', 'yelpaze', 'cagir'], ['sicra2', 'halka', 'dama', 'yelpaze']], yavru: 'yazim' }],
  ],
  'classic-dark': [
    ['kyarasa', ['Kitap Yarasası', 'Book Bat'], ['Sayfaları kanat olmuş. Hâlâ iadesi gecikmiş.', 'Its pages became wings. Still overdue.'], 'dalis', 50, 11, 6.6, .5, 1.2, { yar: 5.5, on: .5, hiz: 15, din: 1.2 }, 1],
    ['toz', ['Toz Topağı', 'Dust Bunny'], ['Süpürünce iki tane oluyor.', 'Sweep it and you get two.'], 'kos', 70, 8, 4.4, .6, 1.5, { r: 1.6, a: 1.2, on: .45, din: .6, bol: 2 }],
    ['lamba', ['Okuma Lambası', 'Reading Lamp'], ['Gece okuyanı affetmez, ışığı yakar.', 'Has no mercy for late readers.'], 'isin', 78, 15, 2.6, .5, 1.8, { mes: 9, on: .95, sure: .5, din: 1.7 }],
    ['sss', ['Şşş Hayaleti', 'Shush Ghost'], ['Sessizlik ister, arkandan gelir.', 'Wants silence. Arrives behind you.'], 'isinlan', 64, 13, 3, .55, 1.7, { on: .5, r: 2.2, a: 1, din: 1.5 }, 1],
    ['baykus', ['Baş Kütüphaneci', 'The Head Librarian'], ['Yüz yıldır aynı kitabı bekliyor. Sende sanıyor.', 'Waiting for the same book for a century. Thinks you have it.'], 'patron', 1050, 14, 5, 1.4, 0, { d: [['hucum', 'yelpaze', 'cagir'], ['hucum', 'yelpaze2', 'yagmur', 'cagir'], ['hucum', 'sarmal', 'yagmur', 'yelpaze2']], yavru: 'kyarasa' }, 1],
  ],
  aqua: [
    ['balon', ['Balon Balığı', 'Pufferfish'], ['Kızınca şişer. Hep kızgındır.', 'Puffs up when angry. Always angry.'], 'halka', 66, 9, 2.8, .6, 1.5, { mes: 5, n: 10, hiz: 6.5, on: .8, din: 1.9 }, 1],
    ['yengec', ['Nöbetçi Yengeç', 'Hall Monitor Crab'], ['Önden geçilmez, arkasından geçilir.', 'No passing in front. Behind is fine.'], 'kalkan', 90, 14, 3.4, .65, 1.8, { r: 2.1, a: .9, on: .6, din: .9 }],
    ['deniza', ['Denizanası', 'Jellyfish'], ['Süzülürken yerde elektrik unutur.', 'Drifts about, leaving electricity behind.'], 'iz', 72, 9, 3.6, .55, 1.6, { ara: .55, r: .95, omur: 3.4 }, 1],
    ['kilic', ['Kılıç Balığı', 'Swordfish'], ['Dümdüz gider. Dönmeyi hiç öğrenmedi.', 'Goes in a straight line. Never learned to turn.'], 'boga', 84, 17, 3.6, .6, 1.9, { on: .7, hiz: 16, uz: 13, din: 1.2 }, 1],
    ['ahtapot', ['Ahtapot Müdür', 'Principal Octopus'], ['Sekiz kolu var, sekizinde de disiplin defteri.', 'Eight arms, eight detention slips.'], 'patron', 1200, 14, 2.6, 1.6, 0, { d: [['serit', 'halka', 'cagir'], ['serit', 'yagmur', 'yelpaze', 'cagir'], ['serit', 'sarmal', 'yagmur', 'cek']], yavru: 'balon' }],
  ],
  neon: [
    ['drone', ['Paket Dronu', 'Parcel Drone'], ['Siparişini getirdi. Hızla.', 'Brings your order. At speed.'], 'at', 62, 9, 4.6, .5, 1.5, { mes: 7, n: 3, yay: .3, hiz: 10, on: .5, din: 1.6, don: 1 }, 1],
    ['bug', ['Bug', 'Bug'], ['Bir tanesini düzeltirsin, üçü çıkar.', 'Fix one and three appear.'], 'kos', 32, 7, 6.2, .4, .7, { r: 1.3, a: 1, on: .32, din: .5 }],
    ['hoparlor', ['Hoparlör', 'Loudspeaker'], ['Komşular şikâyetçi, o memnun.', 'The neighbours complain. It does not.'], 'dalgaci', 120, 12, 2.2, .7, 2, { mes: 6, r: 7, on: .7, din: 1.8 }],
    ['gduvar', ['Güvenlik Duvarı', 'Firewall'], ['Arkadaşlarını korur, seni engeller.', 'Protects its friends and blocks you.'], 'iyi', 130, 8, 2.8, .7, 2, { mes: 8, ara: 3.2, r: 5, kal: 26 }],
    ['maviekran', ['Mavi Ekran', 'The Blue Screen'], ['Beklenmeyen bir hata oluştu. O hata sensin.', 'An unexpected error occurred. It is you.'], 'patron', 1300, 15, 3, 1.5, 0, { d: [['lazer', 'dama', 'cagir'], ['lazer', 'dama', 'yelpaze2', 'cagir'], ['lazer2', 'dama', 'duvar', 'sarmal']], yavru: 'bug' }, 1],
  ],
  granite: [
    ['cakil', ['Çakıl', 'Pebble'], ['Yuvarlanmak onun için bir hayat görüşü.', 'Rolling is a way of life.'], 'yuvarlan', 88, 12, 7.5, .6, 1.6, { sek: 4, on: .55, din: 1 }],
    ['golem', ['Golem', 'Golem'], ['Yavaş düşünür, hızlı vurur.', 'Thinks slowly, hits hard.'], 'ez', 210, 22, 2.4, .95, 3, { r: 2.7, on: .85, din: 1.1 }],
    ['totem', ['Rün Totemi', 'Rune Totem'], ['Bin yıldır orada. Kimse yerini sormadı.', 'There for a thousand years. Nobody asked.'], 'tot', 130, 9, 0, .65, 2, { kol: 2, hiz: 5.5, ara: .17, sure: 2.6, din: 1.8 }],
    ['gargoyle', ['Çatı Gargoyle’u', 'Gargoyle'], ['Sen bakınca taş, bakmayınca dert.', 'Stone when you look, trouble when you do not.'], 'zip', 110, 15, 3.6, .65, 2.1, { mes: 8, r: 2, sure: .7, din: 1.2, tas: 1 }, 1],
    ['dagdede', ['Dağ Dede', 'Grandpa Mountain'], ['Uykusundan uyandırdın. Çayını da döktün.', 'You woke him up. You spilled his tea too.'], 'patron', 1600, 18, 2, 1.8, 0, { d: [['sicra', 'yagmur', 'cagir'], ['sicra', 'yagmur', 'serit', 'cagir'], ['sicra2', 'yagmur', 'dama', 'halka']], yavru: 'cakil' }],
  ],
  chill: [
    ['fincan', ['Huysuz Fincan', 'Grumpy Cup'], ['Dolaşırken sıcak çay döker, özür dilemez.', 'Spills hot tea and never apologises.'], 'iz', 90, 10, 4, .55, 1.6, { ara: .7, r: 1.05, omur: 4 }],
    ['kesme', ['Kesme Şeker', 'Sugar Cube'], ['Tek başına bir şey değil, on tanesi kâbus.', 'One is nothing. Ten is a nightmare.'], 'kos', 50, 9, 6, .42, .8, { r: 1.4, a: 1, on: .34, din: .5 }],
    ['caydan', ['Çaydanlık', 'Teapot'], ['Uzaktan ikram eder. Kaynar.', 'Serves from a distance. Boiling.'], 'havan', 120, 15, 2.4, .65, 2, { mes: 9, n: 2, r: 1.7, on: 1.1, din: 1.9, gol: 2.2 }],
    ['terlik', ['Uçan Terlik', 'Flying Slipper'], ['Hedefini hiç ıskalamadı. Annenden öğrenmiş.', 'Has never missed. Learned from your mother.'], 'boga', 96, 19, 4.4, .5, 1.9, { on: .55, hiz: 18, uz: 14, din: .8, kere: 2 }, 1],
    ['semaver', ['Semaver Paşa', 'Samovar Pasha'], ['Üç gündür kaynıyor. Artık sabrı da.', 'Boiling for three days. So is his patience.'], 'patron', 1700, 17, 2.4, 1.6, 0, { d: [['lazer', 'yagmur', 'cagir'], ['lazer', 'yagmur', 'halka', 'cagir'], ['lazer2', 'yagmur', 'sarmal', 'sicra']], yavru: 'kesme' }],
  ],
  ruby: [
    ['kbocek', ['Kristal Böcek', 'Crystal Beetle'], ['Kabuğu altı ay vadeli.', 'Its shell is on a payment plan.'], 'kalkan', 130, 17, 3.8, .65, 1.9, { r: 2.2, a: .9, on: .55, din: .8 }],
    ['prizma', ['Prizma', 'Prism'], ['Işığı üçe böler, seni de bölmek ister.', 'Splits light in three. Would like to split you.'], 'isin', 110, 17, 2.8, .55, 2.1, { mes: 9, on: .95, sure: .5, din: 1.6, kol: 3, yay: .42 }, 1],
    ['kyarasasi', ['Yakut Yarasa', 'Ruby Bat'], ['Vurdukça iyileşir. Faturası sana.', 'Heals when it hits. You pay.'], 'dalis', 92, 15, 7.6, .5, 1.7, { yar: 6, on: .42, hiz: 18, din: 1, em: .5 }, 1],
    ['ayna', ['Ayna', 'Mirror'], ['Her atılanı geri yollar. Bir de saçını eleştirir.', 'Sends everything back, plus a comment on your hair.'], 'cag', 140, 10, 2.6, .65, 2.4, { yavru: 'kbocek0', en: 3, ara: 3.4, on: .8, yansit: 1 }],
    ['kontes', ['Kızıl Kontes', 'The Crimson Countess'], ['Misafir sever. Özellikle akşam yemeğinde.', 'She loves guests. Especially for dinner.'], 'patron', 1800, 19, 5, 1.2, 0, { d: [['kes', 'yelpaze2', 'serit'], ['kes', 'yelpaze2', 'cagir', 'serit'], ['kes', 'sarmal', 'dama', 'gudum']], yavru: 'kyarasasi' }, 1],
  ],
  forest: [
    ['mantar', ['Huysuz Mantar', 'Moody Mushroom'], ['Yanına gelir, içini döker. Zehirlidir.', 'Comes close and vents. It is toxic.'], 'patla', 90, 22, 5.2, .55, 1.4, { r: 2.8, on: .75, gol: 3 }],
    ['kovan', ['Arı Kovanı', 'Beehive'], ['Kapısını çalma. Hiç çalma.', 'Do not knock. Ever.'], 'cag', 170, 0, 0, .75, 2.6, { yavru: 'ari', en: 5, ara: 2.6, on: .5 }],
    ['kirpi', ['Kirpi', 'Hedgehog'], ['Sarılmayı sever, kimse sarılmaz.', 'Loves hugs. Nobody hugs it.'], 'yuvarlan', 120, 15, 9, .55, 1.9, { sek: 3, on: .5, din: 1.2, diken: 8 }],
    ['kutuk', ['Kütük', 'Log'], ['Ağaçken daha neşeliydi.', 'Was happier as a tree.'], 'ez', 230, 23, 2.8, .85, 2.8, { r: 2.5, on: .75, din: .9, serit: 7 }],
    ['salyangoz', ['Kral Salyangoz', 'King Snail'], ['Acelesi yok. Senin de olmasın.', 'He is in no hurry. Neither should you be.'], 'patron', 2100, 19, 2.6, 1.8, 0, { d: [['hucum', 'yagmur', 'cagir'], ['hucum', 'yagmur', 'yelpaze', 'cagir'], ['hucum', 'sarmal', 'yagmur', 'dalga2']], yavru: 'mantar', iz: 1 }],
  ],
  retro: [
    ['istilaci', ['İstilacı 8', 'Invader 8'], ['1978’den beri aşağı iniyor.', 'Has been descending since 1978.'], 'at', 100, 13, 4.2, .55, 1.6, { mes: 8, n: 1, hiz: 12, on: .4, din: .8, yan: 1 }, 1],
    ['phayalet', ['Piksel Hayalet', 'Pixel Ghost'], ['Nokta yemezsen sorun yok. Ama yedin.', 'No problem unless you ate the dots. You did.'], 'isinlan', 110, 18, 5, .55, 1.7, { on: .42, r: 2.3, a: 1.1, din: 1.1 }, 1],
    ['yilan', ['Yılan', 'Snake'], ['Büyüdükçe köşeye sıkışıyor. Tanıdık gelmiştir.', 'Gets longer, gets stuck. Sounds familiar.'], 'boga', 150, 20, 5, .6, 2, { on: .4, hiz: 15, uz: 9, din: .35, kere: 4, dik: 1 }],
    ['pong', ['Seken Top', 'Pong Ball'], ['İki kişilik oyundu. Öbürü eve gitti.', 'It was a two-player game. The other one went home.'], 'yuvarlan', 90, 16, 12, .5, 1.5, { sek: 9, on: .35, din: .5 }],
    ['sonpatron', ['Son Patron', 'The Final Boss'], ['Adı öyle ama son değil. Hiç değil.', 'That is just the name. It is not final at all.'], 'patron', 2300, 20, 3.6, 1.6, 0, { d: [['duvar', 'lazer', 'cagir'], ['duvar', 'dama', 'yelpaze2', 'cagir'], ['duvar', 'lazer2', 'dama', 'halka']], yavru: 'istilaci' }],
  ],
  gold: [
    ['skarabe', ['Skarabe', 'Scarab'], ['Topunu iter, topu seni iter.', 'It pushes the ball, the ball pushes you.'], 'yuvarlan', 150, 19, 8, .6, 1.8, { sek: 3, on: .5, din: .9 }],
    ['mumya', ['Mumya', 'Mummy'], ['Bir kez yenmek yetmez, sargısı bol.', 'Beating it once is not enough. Plenty of bandage.'], 'ez', 190, 22, 3.2, .65, 2.3, { r: 2.2, on: .65, din: .8, diril: 1 }],
    ['sandik', ['Aç Sandık', 'Hungry Chest'], ['Hazine var sandın. Hazine sensin.', 'You thought there was treasure. It is you.'], 'zip', 210, 26, 4.6, .75, 2.4, { mes: 9, r: 2.2, sure: .6, din: .8, bol_: 3 }],
    ['kobra', ['Kobra', 'Cobra'], ['Flüt çalmayı bil ya da kaç.', 'Learn the flute or run.'], 'at', 130, 14, 2.6, .55, 2, { mes: 8, n: 5, yay: .75, hiz: 9, on: .6, din: 1.7, gol: 1 }],
    ['sfenks', ['Sfenks', 'The Sphinx'], ['Bilmece soruyor. Cevabı hep "ah".', 'Asks riddles. The answer is always "ouch".'], 'patron', 2600, 21, 3, 1.9, 0, { d: [['lazer', 'serit', 'cagir'], ['lazer', 'serit', 'yagmur', 'cagir'], ['lazer2', 'dama', 'gudum', 'sicra']], yavru: 'skarabe' }],
  ],
  stardust: [
    ['gri', ['Minik Gri', 'Little Grey'], ['Barış için geldi. Sonra seni gördü.', 'Came in peace. Then it saw you.'], 'isinlan', 120, 17, 4, .5, 1.8, { on: .4, din: .9, ates: 5 }],
    ['ucan', ['Uçan Tabak', 'Flying Saucer'], ['Kaçırma işini yarı zamanlı yapıyor.', 'Does abductions part-time.'], 'cek', 170, 12, 4, .8, 2.3, { mes: 6, sure: 1.7, r: 6, guc: 6.4, din: 1.6 }, 1],
    ['meteor', ['Meteor', 'Meteor'], ['Dileğini tut, sonra kenara çekil.', 'Make a wish, then step aside.'], 'zip', 180, 27, 4, .8, 2.2, { mes: 12, r: 2.8, sure: .95, din: 1.1, uzay: 1 }],
    ['uydu', ['Kayıp Uydu', 'Lost Satellite'], ['Sinyal arıyor, lazerle.', 'Looking for a signal. With lasers.'], 'tot', 190, 15, 0, .7, 2.4, { lazer: 2, sure: 3.4, din: 1.5, don: .9 }, 1],
    ['karadelik', ['Kara Delik', 'The Black Hole'], ['Çoraplarının nereye gittiğini biliyor.', 'It knows where your socks went.'], 'patron', 2800, 22, 2.4, 1.6, 0, { d: [['cek', 'halka', 'cagir'], ['cek', 'sarmal', 'gudum', 'cagir'], ['cek', 'sarmal', 'dalga2', 'yagmur']], yavru: 'gri' }, 1],
  ],
  ekim29: [
    ['sis', ['Sis', 'Fog'], ['Yolu gizlemeye çalışır, fener görünce kaçar.', 'Tries to hide the road and hates lanterns.'], 'kos', 110, 15, 6.4, .55, 1.3, { r: 1.7, a: 1.3, on: .38, din: .5, bol: 2 }, 1],
    ['mum', ['Mum Söndüren', 'Candle Snuffer'], ['Bir mumu söndürür, bin fener yakarsın.', 'It snuffs one candle. You light a thousand lanterns.'], 'at', 150, 17, 3.4, .55, 2, { mes: 9, n: 3, yay: .2, hiz: 11, on: .5, din: 1.3 }],
    ['fisilti', ['Fısıltı', 'Whisper'], ['Dedikodu gibi: küçük başlar, peşini bırakmaz.', 'Like gossip: starts small, follows you around.'], 'at', 140, 15, 3.6, .5, 2, { mes: 10, n: 2, yay: 1.4, hiz: 7, on: .55, din: 1.8, gudum: 2.2, omur: 4.5 }, 1],
    ['perde', ['Kara Perde', 'Black Curtain'], ['Işığı kapatmak ister. Kornişi zayıf.', 'Wants to shut out the light. Weak rail.'], 'kalkan', 230, 22, 3.2, .85, 2.6, { r: 2.5, a: 1.1, on: .6, din: .8 }],
    ['karanlik', ['Karanlık', 'The Dark'], ['Bir fenerden korkar. Bu gece binlercesi var.', 'Afraid of a single lantern. Tonight there are thousands.'], 'patron', 3000, 23, 4, 1.7, 0, { d: [['kes', 'sarmal', 'cagir'], ['kes', 'gudum', 'yagmur', 'cagir'], ['kes', 'sarmal', 'dama', 'gudum']], yavru: 'sis' }, 1],
  ],
  nisan23: [
    ['kurmali', ['Kurmalı Robot', 'Wind-up Robot'], ['Kurarsan gider. Kim kurdu bunu?', 'It goes when wound. Who wound it?'], 'boga', 170, 22, 3.4, .6, 1.8, { on: .5, hiz: 13, uz: 10, din: .5, kere: 3, dik: 1 }],
    ['bkopek', ['Balon Köpek', 'Balloon Dog'], ['Patlamasın diye konuşma, zıplıyor.', 'Bounces. Please do not mention pins.'], 'zip', 130, 20, 5, .6, 1.8, { mes: 8, r: 1.9, sure: .55, din: .35, kere: 3, diken: 8 }],
    ['ucak', ['Kâğıt Uçak', 'Paper Plane'], ['Arka sıradan geldi. Hep arka sıradan gelir.', 'It came from the back row. It always does.'], 'dalis', 95, 18, 8.4, .45, 1.4, { yar: 7, on: .35, hiz: 20, din: .7 }, 1],
    ['kutu', ['Sürpriz Kutusu', 'Jack-in-the-Box'], ['Müziği bitince kapağa dikkat.', 'Mind the lid when the music stops.'], 'tot', 220, 17, 0, .7, 2.4, { patlak: 14, hiz: 8.5, sure: 1.2, din: 1.1, gez: 1 }],
    ['topac', ['Topaç Şahı', 'The Spinning Top Shah'], ['Döndükçe dönüyor. Kendisi de durmak istiyor.', 'Round and round he goes. He would like to stop too.'], 'patron', 3100, 23, 6, 1.5, 0, { d: [['donus', 'halka', 'cagir'], ['donus', 'sarmal', 'cagir', 'yelpaze2'], ['donus', 'sarmal', 'dalga2', 'dama']], yavru: 'ucak' }],
  ],
  xmas: [
    ['kardan', ['Kardan Adam', 'Snowman'], ['Havucunu geri istiyor.', 'Wants its carrot back.'], 'havan', 190, 21, 2.8, .75, 2, { mes: 9, n: 3, r: 1.8, on: .95, din: 1.5 }],
    ['kurabiye', ['Kurabiye Adam', 'Gingerbread Man'], ['Kaç kaç, yakalayamazsın. Aslında o seni kovalıyor.', 'Run, run as fast as you can. It is chasing you.'], 'kos', 90, 15, 7.6, .45, 1, { r: 1.5, a: 1, on: .28, din: .4 }],
    ['findik', ['Fındıkkıran', 'Nutcracker'], ['Sırayı bozmaz, fındığı da bozar.', 'Keeps the line. Breaks the nuts.'], 'ez', 240, 26, 3.6, .65, 2.5, { r: 2.2, on: .55, din: .7, serit: 6 }],
    ['camtop', ['Cam Süs', 'Glass Bauble'], ['Düşerse kırılır, kırılırsa saçılır.', 'If it falls it breaks, if it breaks it scatters.'], 'yuvarlan', 120, 20, 10, .6, 1.8, { sek: 4, on: .4, din: .7, diken: 10 }],
    ['cam', ['Huysuz Çam', 'The Grumpy Pine'], ['Bir ay süs taktılar. İçine atmış.', 'They hung things on it for a month. It bottled that up.'], 'patron', 3400, 25, 2.6, 1.8, 0, { d: [['yagmur', 'halka', 'cagir'], ['yagmur', 'lazer', 'sarmal', 'cagir'], ['yagmur', 'lazer2', 'dama', 'sicra2']], yavru: 'kurabiye' }],
  ],
};
export const DUSMAN = {}; export const KUTUK = [];
for (const d of TEMALAR) for (const [i, [id, ad, soz, tip, can, h, hiz, r, bed, P, uc]] of L[d].entries()) { DUSMAN[id] = { id, no: KUTUK.length + 1, d, ad, soz, tip, can, h, hiz, r, bed, P, uc: !!uc, patron: i === 4 }; KUTUK.push(id); }
// Yalnız çağrılınca gelen küçükler (kütükte sayılmaz)
Object.assign(DUSMAN, { ari: { id: 'ari', d: 'forest', ad: ['Arı', 'Bee'], tip: 'dalis', can: 20, h: 8, hiz: 7.500, r: .32, bed: .4, P: { yar: 4, on: .35, hiz: 14, din: .8 }, uc: true, kucuk: 1 }, kbocek0: { id: 'kbocek0', d: 'ruby', ad: ['Cam Kopya', 'Glass Copy'], tip: 'kos', can: 26, h: 10, hiz: 5.6, r: .42, bed: .4, P: { r: 1.5, a: 1, on: .4, din: .5 }, kucuk: 1 } });
/** Seçkin düşmanların huyu */
export const HUY = { zirhli: ['Zırhlı', 'Armoured'], hizli: ['Hızlı', 'Swift'], dikenli: ['Dikenli', 'Thorny'], ikiz: ['İkiz', 'Twin'], dev: ['Dev', 'Giant'], vampir: ['Vampir', 'Vampiric'] };
export const HUYLAR = Object.keys(HUY);
