// Vitrin: şeker yığını, oyna düğmesi, sonra aşağı doğru pastanın kesiti (her bölüm bir kat).
import { D, toplamYildiz, bugun, gunSeri } from './kayit.js?v=15';
import { T } from './dil.js?v=15';
import { $, nerdy, sayi, damla } from './parca.js?v=15';
import { seker } from './sekerler.js?v=15';
import { KATLAR, katNo, katAd } from './katlar.js?v=15';
import { yigin } from './yigin.js?v=15';

const TARIF = [
  ['oklava-yat', ['Oklava', 'Rolling pin'], ['Dördü yan yana', 'Four in a line'], ['Bütün sırayı ezer geçer.', 'Flattens the whole line.'], 'horoz', ['1111']],
  ['ari', ['Arı', 'Bee'], ['İkiye iki kare', 'A 2×2 square'], ['İşine en çok yarayan kareye uçar.', 'Flies to the spot you need most.'], 'akide', ['11', '11']],
  ['kazan', ['Kazan', 'Cauldron'], ['L ya da T', 'An L or a T'], ['Kaynayıp taşar, çevresini temizler.', 'Boils over and clears around it.'], 'macun', ['1..', '1..', '111']],
  ['dahi', ['Dahi', 'Genius'], ['Beşi tek sırada', 'Five in a line'], ['Değiştirdiğin şekerin hepsini toplar.', 'Collects every candy of the kind you pick.'], 'nane', ['11111']],
];
export default function (kok) {
  const n = Math.min(D.acik, 200), kat = katNo(n), ilk = !Object.keys(D.bolum).length, seri = gunSeri(), gun = D.gun[bugun()];
  kok.innerHTML = `
  <section class="vitrin">
    <div class="vitrin-on">
      <h1 class="logo" aria-label="CandyNerd">${[...'CandyNerd'].map((h, i) => `<span style="--i:${i}" class="${i > 4 ? 'n' : ''}">${h}</span>`).join('')}</h1>
      <p class="vitrin-soz">${T('On katlı dev bir pasta, 200 sipariş. Şekerleri eşleştir, tepeye çık.', 'A giant ten-tier cake and 200 orders. Match the candies and climb to the top.')}</p>
      <a class="ambalaj" href="#/${ilk ? 'oyna/1' : 'oyna/' + n}"><span>${ilk ? T('Oyna', 'Play') : T(`Bölüm ${n}`, `Level ${n}`)}</span></a>
      <p class="vitrin-alt">${ilk ? T('Ücretsiz. Hesap gerekmez.', 'Free. No account needed.') : `<a href="#/harita">${seker('yildiz')}${toplamYildiz()} / 600 · ${katAd(kat)}</a>`}</p>
    </div>
    ${nerdy('wave', 'vitrin-nerdy')}
  </section>
  <section class="kesit cilek">${damla('#ff5f98', 3)}
    <div class="kesit-ic uc">
      <a class="kutu k-gun" href="#/gunluk"><span class="kutu-res">${seker('yumurta')}${seker('lokum')}${seker('nane')}</span><h2>${T('Günün Tepsisi', 'Daily Tray')}</h2><p>${gun ? T(`Bugün ${sayi(gun.p)} puan yaptın.`, `You scored ${sayi(gun.p)} today.`) : T('Herkese aynı tepsi, 20 hamle. Nerdy’den çok puan yapabilir misin?', 'Same tray for everyone, 20 moves. Can you outscore Nerdy?')}</p><b>${seri ? T(`${seri} günlük seri`, `${seri}-day streak`) : T('Bugünküne bak', 'See today’s')}</b></a>
      <a class="kutu k-telas" href="#/telas"><span class="kutu-res">${seker('kazan')}${seker('dahi')}${seker('ari')}</span><h2>${T('Telaş', 'Rush')}</h2><p>${T('90 saniye, sınırsız hamle. Özel aletler süre kazandırır.', '90 seconds, unlimited moves. Special pieces buy you time.')}</p><b>${D.telas.en ? T(`Rekorun ${sayi(D.telas.en)}`, `Your best ${sayi(D.telas.en)}`) : T('Süreyi başlat', 'Start the clock')}</b></a>
      <a class="kutu k-defter" href="#/defter"><span class="kutu-res">${seker('biskuvi2')}${seker('macun')}${seker('badem')}</span><h2>${T('Şeker Defteri', 'Candy Notebook')}</h2><p>${T('Şekerlerin hikâyesi, rekorların ve kazandığın çıkartmalar.', 'Where the candies come from, your records and your stickers.')}</p><b>${T(`${Object.keys(D.basarim).length} çıkartma`, `${Object.keys(D.basarim).length} stickers`)}</b></a>
    </div>
  </section>
  <section class="kesit fistik">${damla('#ffd9e6', 7)}
    <div class="kesit-ic"><h2 class="buyuk">${T('Mutfağın dört aleti', 'Four tools of the kitchen')}</h2>
      <div class="tarifler">${TARIF.map(([ad, b, k, a, s, h]) => `<article class="tarif"><div class="tarif-d" style="--n:${h[0].length}">${h.map(r => [...r].map(c => (c === '1' ? seker(s) : '<i></i>')).join('')).join('')}</div><div class="tarif-s">${seker(ad)}</div><h3>${T(...b)}</h3><p><b>${T(...k)}.</b> ${T(...a)}</p></article>`).join('')}</div>
      <p class="not">${T('İkisini yan yana getirip değiştirirsen birlikte patlarlar. En güçlüsü iki Dahi.', 'Swap two of them with each other and they go off together. Two Geniuses are the strongest.')}</p></div>
  </section>
  <section class="kesit kakao">${damla('#c5ecb0', 11)}
    <div class="kesit-ic"><h2 class="buyuk">${T('Pastanın katları', 'The tiers of the cake')}</h2>
      <div class="kat-serit">${KATLAR.map((k, i) => `<a href="#/harita/${i + 1}" class="kat-kart" style="--r:${k.r}"><img src="assets/img/kat/${i + 1}.svg?v=15" alt="" loading="lazy" width="300" height="250"><span><b>${katAd(i + 1)}</b><small>${T(...k.soz)}</small></span></a>`).join('')}</div></div>
  </section>
  <footer class="tabak"><div class="tabak-ic"><a href="../../web/#candynerd">${T('Bütün oyunlar', 'All games')}</a><a href="https://emirhan-ozz.github.io/WordNerdRevolution/">WordNerd</a><a href="../chessnerd/">ChessNerd</a><span>CandyNerd · Made by Emirhan Öz &amp; Deniz Acar</span></div></footer>`;
   return yigin($('.vitrin', kok));
}
