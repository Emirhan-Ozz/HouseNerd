// Konuk oyuncular: NerdHouse'deki öbür Nerd'ler çizgi romana konuk olur ve güç verir.
// Her konuğun dört yuva gücü (vur, ozel, fikir, atil) ve pasifleri vardır. d: [common, rare, epic, legendary] değerleri; güç kendi nadirliğinin değerini kullanır.
/** Dört nadirlik. Adları iki dilde de aynıdır */
export const NADIR = ['Common', 'Rare', 'Epic', 'Legendary'];
export const YUVA = { vur: ['Vuruş', 'Attack'], ozel: ['Özel', 'Special'], fikir: ['Fikir', 'Idea'], atil: ['Atılış', 'Dash'], pasif: ['Pasif', 'Passive'] };
export const KONUK = {
  word: { ad: 'WordNerd', renk: '#3fae5a', koyu: '#1d6b38', simge: 'harf', soz: [['Beş harf yeter, gerisi patlar.', 'Five letters are enough, the rest explodes.'], ['Yanlış tahmin yok, yanlış düşman var.', 'No wrong guesses, only wrong enemies.']] },
  chess: { ad: 'ChessNerd', renk: '#d02c4a', koyu: '#7c1027', simge: 'at', soz: [['Üç hamle sonrasını gördüm. Kazanıyoruz.', 'I saw three moves ahead. We win.'], ['Piyonlardan başla, şaha sonra bakarız.', 'Start with the pawns. The king can wait.']] },
  candy: { ad: 'CandyNerd', renk: '#9a4fe0', koyu: '#54208c', simge: 'seker', soz: [['Hepsini şekere bularsak kaçamazlar.', 'If we coat them in sugar they cannot run.'], ['Zincirleme patlama, en sevdiğim tatlı.', 'Chain reactions are my favourite dessert.']] },
  noworry: { ad: 'NoWorryNerd', renk: '#12a59b', koyu: '#0a5c5e', simge: 'dalga', soz: [['Acele yok. Dalga nasılsa gelir.', 'No rush. The wave comes anyway.'], ['Birini denize itersen sorun çözülür.', 'Push it into the sea, problem solved.']] },
  ball: { ad: '8BallNerd', renk: '#2f7fd6', koyu: '#143f7d', simge: 'top', soz: [['Açı doğruysa hepsi düşer.', 'With the right angle they all drop.'], ['Bir vuruş, dört bant, beş düşman.', 'One shot, four cushions, five enemies.']] },
  fast: { ad: 'FastNerd', renk: '#f0a312', koyu: '#8a5200', simge: 'hiz', soz: [['Fren mi? Ne freni?', 'Brakes? What brakes?'], ['Vurmadan önce geçmiş ol.', 'Be past them before you hit them.']] },
  block: { ad: 'BlockNerd', renk: '#e2408f', koyu: '#8a1650', simge: 'blok', soz: [['Yukarı bakma, blok geliyor.', 'Do not look up. A block is coming.'], ['Boşluk bırakma, düşman sızar.', 'Leave no gaps, enemies leak in.']] },
};
export const KONUKLAR = Object.keys(KONUK);

const y = n => Math.round(n * 100);
/** [konuk, kimlik, yuva, ad, açıklama(değer), değerler, ek] */
const L = [
  ['word', 'w_vur', 'vur', ['Harf Harf', 'Letter by Letter'], d => [`Vuruşların harf bırakır. Beşinci harfte KELİME patlar: ${d} hasar.`, `Attacks leave letters. The fifth sets off a WORD blast for ${d} damage.`], [55, 75, 100, 135]],
  ['word', 'w_ozel', 'ozel', ['Büyük Harf', 'Capital Letter'], d => [`Özel vuruşun iki harf bırakır, patlaması ${d} hasar verir.`, `Special leaves two letters; the blast deals ${d} damage.`], [55, 75, 100, 135]],
  ['word', 'w_fikir', 'fikir', ['Kelime Dağarcığı', 'Vocabulary'], d => [`Fikrin üç harf bırakır ve ${d} fazla hasar verir.`, `Your idea leaves three letters and deals ${d} extra damage.`], [18, 26, 36, 50]],
  ['word', 'w_atil', 'atil', ['Altı Çizili', 'Underlined'], d => [`Atıldığın yolun altı çizilir, değen ${d} hasar alır.`, `Your dash underlines its path for ${d} damage.`], [26, 36, 48, 64]],
  ['word', 'w_ilk', 'pasif', ['İlk Tahmin', 'First Guess'], d => [`Her düşmana ilk vuruşun %${y(d)} daha çok acıtır.`, `Your first hit on each enemy deals ${y(d)}% more.`], [.6, .85, 1.15, 1.5]],
  ['word', 'w_zayif', 'pasif', ['Anlam Kayması', 'Lost in Translation'], d => [`Harf taşıyan düşmanlar %${y(d)} daha az hasar verir.`, `Enemies carrying letters deal ${y(d)}% less damage.`], [.2, .26, .33, .4]],
  ['word', 'w_altin', 'pasif', ['Altın Kelime', 'Golden Word'], d => [`Kelime patlaması ${d} jeton da saçar.`, `Word blasts also drop ${d} tokens.`], [1, 2, 3, 4], { gerek: ['w_vur', 'w_ozel', 'w_fikir'] }],
  ['word', 'w_efsane', 'pasif', ['Altıncı Deneme', 'The Sixth Try'], d => [`Kelime patlaması ${d} kat geniş ve iki kez patlar.`, `Word blasts are ${d} times wider and go off twice.`], [1.5, 1.5, 1.5, 1.5], { efsane: 1, gerek: ['w_vur', 'w_ozel', 'w_fikir'] }],

  ['chess', 'c_vur', 'vur', ['Gambit', 'Gambit'], d => [`Vuruşların %${y(d)} ihtimalle kritik olur (3 kat hasar).`, `Attacks have a ${y(d)}% chance to crit for triple damage.`], [.15, .21, .28, .36]],
  ['chess', 'c_ozel', 'ozel', ['Vezir Hamlesi', "Queen's Move"], d => [`Özel vuruşun %${y(d)} ihtimalle kritik olur.`, `Special has a ${y(d)}% chance to crit.`], [.22, .3, .4, .52]],
  ['chess', 'c_fikir', 'fikir', ['Parlak Hamle', 'Brilliancy'], d => [`Fikrin %${y(d)} ihtimalle kritik olur.`, `Your idea has a ${y(d)}% chance to crit.`], [.35, .45, .58, .75]],
  ['chess', 'c_atil', 'atil', ['At Sıçraması', "Knight's Leap"], d => [`Atılıştan sonraki ilk vuruşun kesin kritik, ${d} fazla hasarla.`, `The first hit after a dash always crits, with ${d} extra damage.`], [8, 14, 22, 32]],
  ['chess', 'c_acilis', 'pasif', ['Açılış Bilgisi', 'Opening Theory'], d => [`Canı dolu düşmanlara %${y(d)} fazla hasar.`, `Deal ${y(d)}% more to enemies at full health.`], [.7, .95, 1.25, 1.6]],
  ['chess', 'c_catal', 'pasif', ['Çatal', 'Fork'], d => [`Kritik vuruş yandaki düşmana ${d} hasar sıçratır.`, `Crits also hit a nearby enemy for ${d}.`], [22, 32, 44, 60], { gerek: ['c_vur', 'c_ozel', 'c_fikir', 'c_atil'] }],
  ['chess', 'c_rok', 'pasif', ['Rok', 'Castling'], d => [`Her dalgada canın %35'in altına inince ${d} canlık kalkan.`, `Once per wave, drop below 35% health to gain a ${d} point shield.`], [30, 42, 56, 75]],
  ['chess', 'c_efsane', 'pasif', ['Şah Mat', 'Checkmate'], d => [`Canı %${y(d)}'in altına inen düşman anında oyundan çıkar. Patronlar hariç.`, `Enemies below ${y(d)}% health are removed at once. Bosses excluded.`], [.2, .2, .2, .2], { efsane: 1, gerek: ['c_vur', 'c_ozel', 'c_fikir'] }],

  ['candy', 's_vur', 'vur', ['Yapış Yapış', 'Sticky Fingers'], d => [`Vuruşların düşmanı şekere bular: yavaşlar, ölünce ${d} hasarla patlar.`, `Attacks glaze enemies: slowed, and they burst for ${d} on death.`], [28, 40, 54, 72]],
  ['candy', 's_ozel', 'ozel', ['Karamel Sos', 'Caramel Sauce'], d => [`Özel vuruşun şekere bular ve %${y(d)} fazla hasar verir.`, `Special glazes enemies and deals ${y(d)}% more.`], [.35, .5, .68, .9]],
  ['candy', 's_fikir', 'fikir', ['Tatlı Fikir', 'Sweet Idea'], d => [`Fikrin yerde şeker gölü bırakır, içindekiler saniyede ${d} hasar alır.`, `Your idea leaves a syrup pool dealing ${d} per second.`], [18, 25, 34, 46]],
  ['candy', 's_atil', 'atil', ['Jöle İzi', 'Jelly Trail'], d => [`Atılışın jöle bırakır: yavaşlatır, saniyede ${d} hasar.`, `Your dash leaves jelly that slows and deals ${d} per second.`], [16, 23, 31, 42]],
  ['candy', 's_sekerleme', 'pasif', ['Şekerleme Molası', 'Snack Break'], d => [`Dalga bitince ${d} can kazanırsın.`, `Heal ${d} health when a wave ends.`], [4, 6, 8, 11]],
  ['candy', 's_zincir', 'pasif', ['Zincirleme Tatlı', 'Dessert Chain'], d => [`Şeker patlamaları %${y(d)} daha geniş ve yenilerini şekere bular.`, `Sugar bursts are ${y(d)}% wider and glaze whoever they hit.`], [.3, .4, .5, .65], { gerek: ['s_vur', 's_ozel'] }],
  ['candy', 's_agir', 'pasif', ['Diş Ağrısı', 'Toothache'], d => [`Şekere bulanmış düşmanlara %${y(d)} fazla hasar.`, `Deal ${y(d)}% more to glazed enemies.`], [.18, .25, .33, .43], { gerek: ['s_vur', 's_ozel', 's_fikir', 's_atil'] }],
  ['candy', 's_efsane', 'pasif', ['Renk Bombası', 'Colour Bomb'], d => [`Her on ikinci düşman ölünce arenadaki herkes ${d} hasar alır.`, `Every twelfth kill deals ${d} to everyone in the arena.`], [90, 90, 90, 90], { efsane: 1, gerek: ['s_vur', 's_ozel', 's_fikir'] }],

  ['noworry', 'n_vur', 'vur', ['Dalga Vuruşu', 'Wave Strike'], d => [`Vuruşların %${y(d)} fazla hasar verir ve savurur; duvara çarpan yine acır.`, `Attacks deal ${y(d)}% more and shove. Hitting a wall hurts again.`], [.25, .34, .45, .6]],
  ['noworry', 'n_ozel', 'ozel', ['Gelgit', 'Tide'], d => [`Özel vuruşun %${y(d)} fazla hasar verir ve uzağa savurur.`, `Special deals ${y(d)}% more and throws enemies far.`], [.45, .62, .82, 1.05]],
  ['noworry', 'n_fikir', 'fikir', ['Denizden Gelen Fikir', 'Idea from the Sea'], d => [`Fikrin %60 geniş patlar, savurur, ${d} fazla hasar verir.`, `Your idea bursts 60% wider, shoves, and deals ${d} extra.`], [14, 21, 30, 42]],
  ['noworry', 'n_atil', 'atil', ['Sörf', 'Surf'], d => [`Atılırken çarptığın düşman ${d} hasar alır ve savrulur.`, `Dashing into enemies deals ${d} and shoves them.`], [24, 34, 46, 62]],
  ['noworry', 'n_deniz', 'pasif', ['Deniz Havası', 'Sea Air'], d => [`En çok canın ${d} artar, bir o kadar da iyileşirsin.`, `Gain ${d} maximum health and heal as much.`], [20, 28, 38, 50]],
  ['noworry', 'n_sakin', 'pasif', ['Sakin Kafa', 'Easy Does It'], d => [`Beş saniye hasar almazsan saniyede ${d} can yenilenir.`, `Unhurt for five seconds, regain ${d} health per second.`], [.8, 1.1, 1.5, 2]],
  ['noworry', 'n_kum', 'pasif', ['Kumdan Kale', 'Sandcastle'], d => [`Aldığın hasar %${y(d)} azalır.`, `Take ${y(d)}% less damage.`], [.08, .11, .15, .2]],
  ['noworry', 'n_efsane', 'pasif', ['Tsunami', 'Tsunami'], d => [`Duvara çarpan düşman ${d} hasarlık bir dalga başlatır.`, `Enemies slammed into walls start a wave for ${d} damage.`], [55, 55, 55, 55], { efsane: 1, gerek: ['n_vur', 'n_ozel', 'n_atil'] }],

  ['ball', 'b_vur', 'vur', ['Zincir Vuruş', 'Combination Shot'], d => [`Vuruşların iki düşmana daha seker: ${d} hasar.`, `Attacks ricochet to two more enemies for ${d}.`], [9, 13, 18, 24]],
  ['ball', 'b_ozel', 'ozel', ['Üç Bant', 'Three Cushions'], d => [`Özel vuruşun üç düşmana seker: ${d} hasar.`, `Special ricochets to three enemies for ${d}.`], [18, 25, 34, 45]],
  ['ball', 'b_fikir', 'fikir', ['Açılış Kırışı', 'Break Shot'], d => [`Fikrin patlayınca altı top saçar, her biri ${d} hasar.`, `Your idea scatters six balls, ${d} damage each.`], [16, 22, 30, 40]],
  ['ball', 'b_atil', 'atil', ['Beyaz Top', 'Cue Ball'], d => [`Atılınca üç top fırlar, her biri ${d} hasar.`, `Dashing launches three balls, ${d} damage each.`], [17, 24, 32, 43]],
  ['ball', 'b_falso', 'pasif', ['Falso', 'Side Spin'], d => [`Sekmelerin ${d} düşmana daha gider.`, `Ricochets reach ${d} more enemies.`], [1, 2, 3, 4], { gerek: ['b_vur', 'b_ozel'] }],
  ['ball', 'b_bant', 'pasif', ['Bant Payı', 'Off the Rail'], d => [`Mermilerin duvardan seker ve %${y(d)} fazla hasar verir.`, `Your shots bounce off walls and deal ${y(d)}% more.`], [.2, .28, .37, .48]],
  ['ball', 'b_cep', 'pasif', ['Cebe İndi', 'In the Pocket'], d => [`Her ölen düşman %${y(d)} ihtimalle fazladan jeton düşürür.`, `Each kill has a ${y(d)}% chance to drop an extra token.`], [.25, .35, .48, .65]],
  ['ball', 'b_efsane', 'pasif', ['Sekiz Top', 'Eight Ball'], d => [`Her sekizinci vuruşun ${d} kat acıtır.`, `Every eighth hit deals ${d} times damage.`], [4, 4, 4, 4], { efsane: 1, gerek: ['b_vur', 'b_ozel', 'b_atil'] }],

  ['fast', 'f_vur', 'vur', ['Devir Saati', 'Rev Counter'], d => [`Her vuruş seni hızlandırır: beşe kadar, her biri %${y(d)} saldırı hızı.`, `Each hit speeds you up: ${y(d)}% attack speed, up to five times.`], [.05, .07, .09, .12]],
  ['fast', 'f_ozel', 'ozel', ['Turbo', 'Turbo'], d => [`Özel vuruşun %${y(d)} fazla hasar verir ve %30 çabuk dolar.`, `Special deals ${y(d)}% more and recharges 30% faster.`], [.3, .42, .56, .75]],
  ['fast', 'f_fikir', 'fikir', ['Çabuk Fikir', 'Quick Thinking'], d => [`Fikrin %${y(d)} çabuk dolar.`, `Your idea recharges ${y(d)}% faster.`], [.35, .45, .58, .75]],
  ['fast', 'f_atil', 'atil', ['Nitro', 'Nitro'], d => [`Bir atılış hakkın daha olur, atılışın %${y(d)} çabuk dolar.`, `Gain one more dash; dashes recharge ${y(d)}% faster.`], [.1, .2, .3, .45]],
  ['fast', 'f_gaz', 'pasif', ['Gaz Pedalı', 'Pedal Down'], d => [`%${y(d)} daha hızlı koşarsın.`, `Run ${y(d)}% faster.`], [.12, .17, .23, .3]],
  ['fast', 'f_makas', 'pasif', ['Yakın Geçiş', 'Near Miss'], d => [`Saldırının içinden atılırsan 3 saniye %${y(d)} fazla hasar verirsin.`, `Dash through an attack to deal ${y(d)}% more for 3 seconds.`], [.35, .48, .63, .85]],
  ['fast', 'f_ivme', 'pasif', ['İvme', 'Momentum'], d => [`Düşman yenince 4 saniye %${y(d)} hızlı vurursun.`, `After a kill, attack ${y(d)}% faster for 4 seconds.`], [.15, .21, .28, .37]],
  ['fast', 'f_efsane', 'pasif', ['Kırmızı Çizgi', 'Redline'], d => [`Saldırı hızı fazlan kadar hasarın da artar, ayrıca %${y(d)} hız.`, `Bonus attack speed also becomes damage, plus ${y(d)}% speed.`], [.2, .2, .2, .2], { efsane: 1, gerek: ['f_vur', 'f_ivme'] }],

  ['block', 'k_vur', 'vur', ['Gökten Kare', 'Square from the Sky'], d => [`Vurduğun düşmanın başına bir saniye sonra blok düşer: ${d} hasar.`, `A block lands on enemies you hit a second later for ${d}.`], [48, 66, 88, 118]],
  ['block', 'k_ozel', 'ozel', ['Uzun Çubuk', 'Long Bar'], d => [`Özel vuruşun da blok çağırır: ${d} hasar.`, `Special calls a block down too, for ${d}.`], [62, 85, 112, 150]],
  ['block', 'k_fikir', 'fikir', ['Dörtlü Kare', 'Square of Four'], d => [`Fikrin patladığı yere dört blok düşer, her biri ${d} hasar.`, `Four blocks rain where your idea lands, ${d} each.`], [30, 41, 54, 72]],
  ['block', 'k_atil', 'atil', ['Köşe Taşı', 'Corner Stone'], d => [`Atılış ${d} canlık kalkan verir (3 saniye).`, `Dashing grants a ${d} point shield for 3 seconds.`], [7, 10, 14, 19]],
  ['block', 'k_duvar', 'pasif', ['Örülmüş Duvar', 'Brick Wall'], d => [`Her dalgaya ${d} vuruşu tamamen kesen bir kalkanla başlarsın.`, `Start each wave with a guard that fully blocks ${d} hits.`], [1, 2, 3, 4]],
  ['block', 'k_satir', 'pasif', ['Satır Tamam', 'Line Clear'], d => [`Üç saniyede üç düşman yenersen çevren ${d} hasarla patlar.`, `Three kills in three seconds set off a ${d} damage blast.`], [60, 84, 112, 150]],
  ['block', 'k_agir', 'pasif', ['Ağır Parça', 'Heavy Piece'], d => [`Düşen bloklar %${y(d)} daha geniş ve düşmanı sersemletir.`, `Falling blocks are ${y(d)}% wider and stun.`], [.3, .42, .56, .75], { gerek: ['k_vur', 'k_ozel', 'k_fikir'] }],
  ['block', 'k_efsane', 'pasif', ['Temiz Tahta', 'Clean Board'], d => [`Bloğun düştüğü yere ${d} blok daha düşer.`, `Wherever a block falls, ${d} more follow.`], [2, 2, 2, 2], { efsane: 1, gerek: ['k_vur', 'k_ozel', 'k_fikir'] }],
];
/** İki konuğun ortak karesi: iki taraftan da bir güç ister */
const IKILI = [
  [['word', 'chess'], 'i_mat', ['Mat Kelime', 'Checkmate Word'], ['Kelime patlaması hep kritik olur.', 'Word blasts always crit.']], [['candy', 'ball'], 'i_jole', ['Jöle Top', 'Jelly Ball'], ['Seken vuruşlar da şekere bular ve %50 fazla hasar verir.', 'Ricochets glaze enemies and deal 50% more.']],
  [['noworry', 'fast'], 'i_jet', ['Jet Ski', 'Jet Ski'], ['Atılışın %35 uzar ve biter bitmez bir dalga saçar.', 'Dashes go 35% further and end in a wave.']], [['block', 'word'], 'i_harf', ['Harf Bloğu', 'Letter Block'], ['Düşen blok iki harf bırakır.', 'Falling blocks leave two letters.']],
  [['chess', 'fast'], 'i_yildirim', ['Yıldırım Satranç', 'Bullet Chess'], ['Kritik vuruş atılış hakkını doldurur ve seni hızlandırır.', 'Crits refill a dash and speed you up.']], [['candy', 'block'], 'i_kek', ['Katlı Pasta', 'Layer Cake'], ['Şeker patlaması bir de blok düşürür.', 'Sugar bursts drop a block as well.']],
  [['noworry', 'ball'], 'i_plaj', ['Plaj Topu', 'Beach Ball'], ['Savrulan düşman çarptığı herkese 40 hasar verir.', 'Shoved enemies deal 40 to whoever they bump into.']],
];
export const LUTUF = {}; for (const [k, id, yuva, ad, ac, d, ek] of L) LUTUF[id] = { id, k, yuva, ad, ac, d, ...ek };
for (const [cift, id, ad, ac] of IKILI) LUTUF[id] = { id, k: cift[0], cift, yuva: 'pasif', ad, ac: () => ac, d: [1, 1, 1, 1], ikili: 1 };
export const LUTUFLAR = Object.keys(LUTUF);
/** Her güç tek bir nadirliğe aittir (n). Konuk başına 3 common, 2 rare, 2 epic, 1 legendary; ikili güçler de legendary. Burada adı geçmeyen common'dır */
const RARE = ['w_ozel', 'w_zayif', 'c_ozel', 'c_rok', 's_ozel', 's_agir', 'n_ozel', 'n_deniz', 'b_ozel', 'b_bant', 'f_ozel', 'f_atil', 'k_ozel', 'k_duvar'];
const EPIC = ['w_fikir', 'w_ilk', 'c_fikir', 'c_acilis', 's_fikir', 's_zincir', 'n_fikir', 'n_sakin', 'b_fikir', 'b_falso', 'f_fikir', 'f_makas', 'k_fikir', 'k_agir'];
for (const id of LUTUFLAR) LUTUF[id].n = LUTUF[id].efsane || LUTUF[id].ikili ? 3 : EPIC.includes(id) ? 2 : RARE.includes(id) ? 1 : 0;
