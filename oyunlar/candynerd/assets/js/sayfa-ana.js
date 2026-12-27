// Vitrin: şeker yığını, oyna düğmesi, sonra aşağı doğru pastanın kesiti (her bölüm bir kat).
import { D, toplamYildiz, katYildiz, bugun, gunSeri } from './kayit.js?v=18';
import { T } from './dil.js?v=18';
import { $, nerdy, sayi, damla } from './parca.js?v=18';
import { seker } from './sekerler.js?v=18';
import { katNo, katAd } from './katlar.js?v=18';
import { yigin } from './yigin.js?v=18';
import { adaHarita } from './ada-harita.js?v=18';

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
      <a class="ambalaj" href="#/${ilk ? 'oyna/1' : 'oyna/' + n}"><span>${ilk ? T('Oyna', 'Play') : T(`Bölüm ${n}`, `Level ${n}`)}</span></a>
      ${ilk ? '' : `<p class="vitrin-alt"><a href="#/harita">${seker('yildiz')}${toplamYildiz()} / 600 · ${katAd(kat)}</a></p>`}
    </div>
    ${nerdy('wave', 'vitrin-nerdy')}<div class="tezgah" aria-hidden="true"></div>
  </section>
  <section class="kesit cilek">${damla('#ff5f98', 3)}
    <div class="kesit-ic uc">
      <a class="kutu k-gun" href="#/gunluk"><span class="kutu-res">${seker('yumurta')}${seker('lokum')}${seker('nane')}</span><h2>${T('Günün Tepsisi', 'Daily Tray')}</h2><b>${gun ? T(`${sayi(gun.p)} puan`, `${sayi(gun.p)} points`) : seri ? T(`${seri} gün üst üste`, `${seri}-day streak`) : T('20 hamle', '20 moves')}</b></a>
      <a class="kutu k-telas" href="#/telas"><span class="kutu-res">${seker('kazan')}${seker('dahi')}${seker('ari')}</span><h2>${T('Telaş', 'Rush')}</h2><b>${D.telas.en ? T(`Rekor ${sayi(D.telas.en)}`, `Best ${sayi(D.telas.en)}`) : T('90 saniye', '90 seconds')}</b></a>
      <a class="kutu k-defter" href="#/defter"><span class="kutu-res">${seker('biskuvi2')}${seker('macun')}${seker('badem')}</span><h2>${T('Şeker Defteri', 'Candy Notebook')}</h2><b>${T(`${Object.keys(D.basarim).length} çıkartma`, `${Object.keys(D.basarim).length} stickers`)}</b></a>
    </div>
  </section>
  <section class="kesit fistik">${damla('#ffd9e6', 7)}
    <div class="kesit-ic"><h2 class="gizli">${T('Mutfağın aletleri', 'Kitchen tools')}</h2>
      <div class="tarifler">${TARIF.map(([ad, b, k, a, s, h]) => `<article class="tarif" title="${T(...a)}"><div class="tarif-d" style="--n:${h[0].length}">${h.map(r => [...r].map(c => (c === '1' ? seker(s) : '<i></i>')).join('')).join('')}</div><svg class="tarif-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v14M6 13l6 6 6-6"/></svg><div class="tarif-s">${seker(ad)}</div><h3>${T(...b)}</h3><span class="gizli">${T(...k)}. ${T(...a)}</span></article>`).join('')}</div></div>
  </section>
  <section class="kesit kakao">${damla('#c5ecb0', 11)}
    <div class="kesit-ic"><h2 class="gizli">${T('Pastanın katları', 'The tiers of the cake')}</h2><div class="harita-k">${[false, true].map(dik => adaHarita({ dik, acik: Math.min(10, Math.ceil(D.acik / 20)), simdi: kat, yildiz: katYildiz })).join('')}</div></div>
  </section>
  <footer class="tabak"><div class="tabak-ic"><a href="../../web/#candynerd">${T('Bütün oyunlar', 'All games')}</a><a href="https://emirhan-ozz.github.io/WordNerdRevolution/">WordNerd</a><a href="../chessnerd/">ChessNerd</a><span>Emirhan Öz &amp; Deniz Acar</span></div></footer>`;
   return yigin($('.vitrin', kok));
}
