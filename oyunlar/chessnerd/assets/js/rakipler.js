// elo: bilgisayara karşı rating'in ölçeği. 1-6 arası farklar `node test/motor.mjs turnuva` maçlarından (30-60 oyun), 7 ve 8 tahmindir.
// Sekiz rakip: hepsi Nerdy, her biri başka bir temanın kıyafetinde. Güçleri motor.js'teki SEVIYELER ile aynı sıradadır.
import { T } from './dil.js?v=35';
export const RAKIPLER = [
  { ad: ['Çaylak', 'Rookie'], tema: 'classic', elo: 500, selam: ['Bu at neden zıplıyor?', 'Why does the horse jump?'] },
  { ad: ['Yüzücü', 'Swimmer'], tema: 'aqua', elo: 630, selam: ['Derin sularda oynayalım!', "Let's play in deep water!"] },
  { ad: ['Kovboy', 'Cowboy'], tema: 'chill', elo: 930, selam: ['Bu tahta ikimize dar, ortak.', "This board ain't big enough for us both."] },
  { ad: ['Okçu', 'Archer'], tema: 'forest', elo: 1140, selam: ['Oklarım hazır. Sen?', 'My arrows are ready. Are you?'] },
  { ad: ['Madenci', 'Miner'], tema: 'granite', elo: 1330, selam: ['Kaskını tak, derine iniyoruz.', 'Helmet on, we are going deep.'] },
  { ad: ['Korsan', 'Pirate'], tema: 'gold', elo: 1850, selam: ['Vezirin gözüme altın gibi geldi.', 'Your queen looks like gold to me.'] },
  { ad: ['Büyücü', 'Wizard'], tema: 'stardust', elo: 2050, selam: ['Küremde bir mat görüyorum…', 'I see a mate in my crystal ball…'] },
  { ad: ['Kral', 'King'], tema: 'ruby', elo: 2200, selam: ['Tahtım için mi geldin?', 'Have you come for my throne?'] },
];
export const rakipAdi = s => T(...RAKIPLER[s - 1].ad) + ' Nerdy';
export const LAF = {
  iyi: [['Güzel hamle!', 'Nice move!'], ['Bunu beklemiyordum.', 'I did not expect that.'], ['Vay, sağlam.', 'Oh, solid.']],
  aldim: [['Bunu alayım.', "I'll take that."], ['Teşekkürler!', 'Thank you!'], ['Hop, gitti.', 'Whoop, gone.']],
  verdim: [['Of, taşım!', 'Ouch, my piece!'], ['Onu seviyordum…', 'I liked that one…'], ['Hey, geri ver!', 'Hey, give it back!']],
  sah: [['Şah!', 'Check!'], ['Şahına dikkat!', 'Mind your king!']],
  sahta: [['Eyvah, şahım!', 'Oh no, my king!'], ['Dur, kaçıyorum!', 'Wait, I am running!']],
  kazandim: [['İyi oyundu! Bir daha?', 'Good game! Again?'], ['Bugün formdayım.', 'I am on form today.']],
  kaybettim: [['Tebrikler! Rövanş isterim.', 'Well done! I want a rematch.'], ['Helal olsun, güzel oynadın.', 'Hats off, well played.']],
  berabere: [['Berabere! İkimiz de iyiydik.', 'A draw! We were both good.']],
  dusun: [['Hmm…', 'Hmm…'], ['Bir saniye…', 'One second…'], ['Şunu bir hesaplayayım.', 'Let me calculate.']],
};
export const laf = tur => { const l = LAF[tur]; return T(...l[Math.floor(Math.random() * l.length)]); };
/** Süreler: dakika+eklenen saniye. '' süresiz */
export const SURELER = ['1+0', '2+1', '3+2', '5+0', '5+3', '10+0', '10+5', '15+10', '30+0', ''];
export const sureAdi = s => { if (!s) return T('Süresiz', 'Unlimited'); const [d, e] = s.split('+').map(Number), t = d * 60 + e * 40; return t < 180 ? 'Bullet' : t < 480 ? 'Blitz' : t < 1500 ? T('Hızlı', 'Rapid') : T('Klasik', 'Classical'); };
