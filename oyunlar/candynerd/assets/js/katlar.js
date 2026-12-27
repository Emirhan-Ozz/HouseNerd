// On katın adı, rengi ve yeni gelen kuralı. Bölüm numarasından kat: ceil(n / 20)
import { T } from './dil.js?v=10';
export const KATLAR = [
  { ad: ['Lokum Limanı', 'Lokum Harbour'], r: '#ff7aa8', k: '#c2316c', krema: '#fff1f6', yeni: 'pudra', soz: ['Şerbet denizinin kıyısında ilk siparişler.', 'First orders by the sherbet sea.'] },
  { ad: ['Nane Ormanı', 'Mint Forest'], r: '#3cc98a', k: '#0e7a4c', krema: '#e6fff1', yeni: 'biskuvi', soz: ['Ağaçları lolipop, taşları bisküvi.', 'Lollipop trees and biscuit stones.'] },
  { ad: ['Horoz Çiftliği', 'Rooster Farm'], r: '#f2b321', k: '#b06a00', krema: '#fff8d6', yeni: 'yumurta', soz: ['Patlamış mısır tarlasında yumurta zamanı.', 'Egg season in the popcorn field.'] },
  { ad: ['Karamel Kanyonu', 'Caramel Canyon'], r: '#e78a2e', k: '#8f4511', krema: '#ffe3b5', yeni: 'karamel', soz: ['Şelalesi hiç durmayan yapış yapış vadi.', 'A sticky valley with a caramel waterfall.'] },
  { ad: ['Çikolata Fabrikası', 'Chocolate Factory'], r: '#a3603a', k: '#5a2c19', krema: '#6b3520', yeni: 'bant', soz: ['Bantlar döner, şekerler yürür.', 'The belts roll and the candies ride.'] },
  { ad: ['Macun Lunaparkı', 'Macun Funfair'], r: '#a35be0', k: '#55249a', krema: '#ffd7f0', yeni: 'kavanoz', soz: ['Dönme dolap ışıklarının altında gece vardiyası.', 'Night shift under the big wheel.'] },
  { ad: ['Dondurma Dağı', 'Ice Cream Mountain'], r: '#4a9ff0', k: '#1f5fb8', krema: '#ffffff', yeni: 'kase', soz: ['Zirvesinde kiraz olan üç tepe.', 'Three peaks with a cherry on top.'] },
  { ad: ['Pamuk Bulutları', 'Cotton Candy Clouds'], r: '#f58ac6', k: '#a93f86', krema: '#ffe6f4', yeni: 'pamuk', soz: ['Gökkuşağının iki ucunda yüzen adalar.', 'Floating islands at both ends of the rainbow.'] },
  { ad: ['Reçel Balonları', 'Jam Balloons'], r: '#f0456f', k: '#9c1642', krema: '#d9235c', yeni: 'recel', soz: ['Gün batımında kavanozla uçuş.', 'Flying in a jar at sunset.'] },
  { ad: ['Şeker Uzayı', 'Candy Space'], r: '#7d4be0', k: '#371a8c', krema: '#cdb8ff', yeni: 'yercekimi', soz: ['Burada aşağısı neresi, belli olmaz.', 'Nobody knows which way is down up here.'] },
];
export const katNo = n => Math.ceil(n / 20);
export const katAd = k => T(...KATLAR[k - 1].ad);
/** İlk karşılaşılan şeyler: bölüm -> [çizim, başlık, açıklama] */
export const TANITIM = {
  2: ['oklava-yat', ['Oklava', 'Rolling pin'], ['Aynı şekerden dördünü yan yana getir: oklava olur. Dokununca bütün sırayı ezer.', 'Line up four of the same candy to make a rolling pin. Tap it and it flattens the whole line.']],
  3: ['ari', ['Arı', 'Bee'], ['Dört şekeri kare yap: arı çıkar. En işine yarayacak kareye uçar.', 'Make a 2×2 square to get a bee. It flies to the most useful spot.']],
  4: ['kazan', ['Kazan', 'Cauldron'], ['L ya da T biçiminde beş şeker: kazan. Kaynar ve çevresini temizler.', 'Five candies in an L or T make a cauldron. It boils over and clears the area.']],
  5: ['dahi', ['Dahi', 'Genius'], ['Beşi tek sırada: Dahi! Bir şekerle değiştir, o şekerin hepsini toplar.', 'Five in a row: the Genius! Swap it with a candy to collect every one of that kind.']],
  6: ['pudra', ['Pudra şekeri', 'Powdered sugar'], ['Pudralı karelerin üstünde eşleştir, pudra silinir. Kalın pudra iki kez ister.', 'Match on top of the sugary squares to wipe them. Thick sugar needs two goes.']],
  8: ['kasik', ['Yardımcı aletler', 'Helper tools'], ['Kaşık bir kareyi alır, maşa iki şekeri hamle harcamadan değiştirir, çırpıcı tepsiyi karıştırır.', 'The spoon removes one square, the tongs swap two candies for free, the whisk shuffles the tray.']],
  10: ['kazan', ['Aletleri birleştir', 'Combine them'], ['İki özel aleti yan yana getirip değiştir. İki oklava, oklava ile kazan, arı ile Dahi… Hepsi ayrı patlar.', 'Swap two special pieces with each other. Every pair goes off in its own way.']],
  21: ['biskuvi2', ['Bisküvi', 'Biscuit'], ['Yanında eşleştirdikçe çatlar. Kalın olanlar üç vuruş ister.', 'Match next to it to crack it. Thick ones take three hits.']],
  41: ['yumurta', ['Yumurta', 'Egg'], ['Yumurtayı aşağıdaki sepete indir. Altındaki şekerleri temizle, kendisi düşer.', 'Bring the egg down to the basket. Clear the candies below and it drops.']],
  61: ['karamel', ['Karamel', 'Caramel'], ['Vurmadığın her hamlede bir kare yayılır. Yanında eşleştirip durdur.', 'It spreads one square on every move you leave it alone. Match beside it to stop it.']],
  81: ['oklava-yat', ['Yürüyen bant', 'Conveyor belt'], ['Her hamleden sonra banttaki şekerler bir kare ilerler. Bir sonraki adımı düşün.', 'After each move the candies on the belt travel one square. Think a step ahead.']],
  101: ['kavanoz3-1', ['Renkli kavanoz', 'Colour jar'], ['Üstünde hangi şeker varsa yanında onu eşleştir, kapağı açılır.', 'Match the candy shown on the label next to the jar to open it.']],
  121: ['kase6', ['Dondurma kâsesi', 'Ice cream bowl'], ['Dört karelik kâse altı top taşır. Her vuruş bir topu yer.', 'The bowl covers four squares and holds six scoops. Every hit eats one.']],
  141: ['pamuk2', ['Pamuk şeker', 'Cotton candy'], ['İçindeki şeker kıpırdayamaz ama eşleşebilir. Eşleştir, pamuk erisin.', 'The candy inside cannot move but it can match. Match it to melt the fluff.']],
  161: ['recel', ['Reçel', 'Jam'], ['Reçelli karede başlayan eşleşme reçeli yayar. Bütün tepsiyi kapla.', 'A match that touches jam spreads it. Cover the whole tray.']],
  181: ['dahi', ['Dönen yerçekimi', 'Turning gravity'], ['Her hamleden sonra aşağısı değişir. Mavi oklar şekerlerin düşeceği yönü gösterir.', '“Down” changes after every move. The blue arrows show where candies will fall.']],
};
