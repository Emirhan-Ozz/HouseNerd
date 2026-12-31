// Ana sayfa: menü bir kortun kuş bakışı çizimidir. File sporu değiştirir, kendi yarın oynatır.
import { odaAc, vitrin, tema } from './oda.js?v=21'; import { D, sakla, bugun, turSira, turYildiz } from './kayit.js?v=21'; import { T } from './dil.js?v=21'; import { $, simge, yuzSvg, esc } from './parca.js?v=21'; import { DUNYA } from './dunya-ad.js?v=21'; import { RAKIP } from './rakipler.js?v=21'; import { rakipGiyim } from './esya.js?v=21'; import { ses, muzik, sesHazirla } from './ses.js?v=21'; import { gunSpor } from './dril.js?v=21';
export default async function (ana, { git, baslik }) {
  baslik(''); const ciz = () => {
    const o = D.spor, tn = o === 'tenis', i = turSira(o, RAKIP), r = RAKIP[Math.min(i, 13)], g = D.gun[bugun()], K = DUNYA[tema()]; ana.innerHTML = `<div class="ana-duz"><h1 class="dev"><span>Tennis</span><i>Nerd</i></h1>
    <nav class="kortm ${tn ? '' : 'masa'}" aria-label="${T('Oyun seç', 'Choose a game')}">
      <a class="k-yan k-sol" href="#/dolap">${simge(tn ? 'raket' : 'pala', 18)}<span>${T('Dolap', 'Locker')}</span></a><a class="k-yan k-sag" href="#/karne">${simge('trophy', 18)}<span>${T('Karne', 'Stats')}</span></a>
      <a class="k-arka" href="#/gun">${simge('calendar', 22)}<span><b>${T('Günün Antrenmanı', 'Daily Drill')}</b><small>${g ? T(`Bugün ${g.v} puan`, `${g.v} points today`) : gunSpor(bugun()) === 'tenis' ? T('Bugün kortta', 'On court today') : T('Bugün masada', 'At the table today')}</small></span></a>
      <a class="k-k1" href="#/antrenman">${simge('hedef', 22)}<b>${T('Antrenman', 'Practice')}</b></a><a class="k-k2" href="#/iki">${simge('users', 22)}<b>${T('Arkadaşla', 'With a friend')}</b></a>
      <div class="k-file" role="group" aria-label="${T('Spor', 'Sport')}">${[['tenis', T('Tenis', 'Tennis')], ['masa', T('Masa Tenisi', 'Table Tennis')]].map(([k, y]) => `<button type="button" data-spor="${k}" aria-pressed="${k === o}">${y}</button>`).join('')}</div>
      <a class="k-k3" href="#/tur">${simge('flag', 22)}<b>${T('Nerd Turu', 'Nerd Tour')}</b><small>${T(`${turYildiz(o)} / 42 yıldız`, `${turYildiz(o)} / 42 stars`)}</small></a><a class="k-k4" href="#/kupa">${simge('trophy', 22)}<b>${T('Kupa', 'Cup')}</b><small>${D.kupa ? T('Sıradaki maçın bekliyor', 'Your next match awaits') : T('8 kişi, 3 tur', '8 players, 3 rounds')}</small></a>
      <button type="button" class="k-oyna" id="oyna">${yuzSvg(rakipGiyim(r).kilik)}<span><small>${i > 13 ? T('Tur bitti! Yine oyna', 'Tour done! Play again') : T(`${i + 1}. maç, rakibin`, `Match ${i + 1}, you face`)}</small><b>${esc(r.ad)}</b></span><em class="dug ana">${T('Oyna', 'Play')}</em></button>
    </nav></div><p class="kunye"><b>${T(...K.ad)}</b></p>`; ana.dataset.spor = o;
  }; ciz();
  ana.addEventListener('click', e => { const b = e.target.closest('[data-spor]'); if (b?.tagName === 'BUTTON' && b.dataset.spor !== D.spor) { D.spor = b.dataset.spor; sakla(); ses('oyunk'); ciz(); vitrin('ana'); $(`[data-spor=${D.spor}]`, ana.querySelector('.k-file')).focus({ preventScroll: true }); return; } if (e.target.closest('#oyna')) { const i = turSira(D.spor, RAKIP); git(`mac/tur/${RAKIP[Math.min(i, 13)].id}`); } });
  await odaAc(); if (!ana.isConnected) return null; vitrin('ana'); const cal = () => { sesHazirla(); muzik(tema(), .8); }; if (navigator.userActivation?.hasBeenActive) cal(); else addEventListener('pointerdown', cal, { once: true });
}
