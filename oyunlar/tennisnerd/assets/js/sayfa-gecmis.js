// Maç geçmişi: bu tarayıcıda oynanan bütün maçlar, spora ve rakibe göre süzülür.
import { odaAc, vitrin } from './oda.js?v=25'; import { T } from './dil.js?v=25'; import { macGorunumu, bicimGrubu } from './gecmis-gorunumu.js?v=25'; import { sahipKim } from './mac-gecmisi.js?v=25';
import { gecmis } from '../../../ortak/js/sonuc.js?v=35';

const BOYUT = 25;
const SUZGEC = [
  ['spor', ['Spor', 'Sport'], [['', 'Hepsi', 'All'], ['tenis', 'Tenis', 'Tennis'], ['masa', 'Masa Tenisi', 'Table Tennis']], a => a.spor],
  ['rakip', ['Rakip', 'Opponent'], [['', 'Hepsi', 'All'], ['bot', 'Bilgisayar', 'Computer'], ['1v1', '1v1', '1v1']], bicimGrubu],
];

export default async function (ana, { baslik }) {
  const { bos, macMi, satir, stilYukle } = macGorunumu, ad = T(...macGorunumu.baslik), secim = { spor: '', rakip: '' };
  baslik(ad); stilYukle();
  ana.innerHTML = `<section class="levha dar tn-gecmis"><h1>${ad}</h1>${SUZGEC.map(([id, et, l]) => `<div class="sec-l" role="group" aria-label="${T(...et)}">${l.map(([v, tr, en]) => `<button type="button" data-suz="${id}" data-v="${v}" aria-pressed="${!v}">${T(tr, en)}</button>`).join('')}</div>`).join('')}<div aria-busy="true" data-mac-liste><p role="status">${T('Maçlar yükleniyor…', 'Loading matches…')}</p></div></section>`;
  const alan = ana.querySelector('[data-mac-liste]'); let maclar = [], sayfa = 1, hazir = false;
  function ciz() {
    if (!hazir) return;
    const l = maclar.filter(k => SUZGEC.every(([id, , , al]) => !secim[id] || al(k.ayrinti) === secim[id])), toplam = Math.max(1, Math.ceil(l.length / BOYUT));
    const kazanan = l.filter(k => k.sonuc === 'kazandi').length, kaybeden = l.filter(k => k.sonuc === 'kaybetti').length;
    sayfa = Math.min(sayfa, toplam);
    alan.innerHTML = (l.length ? `<p role="status">${T(`${l.length} maç · ${kazanan} galibiyet · ${kaybeden} mağlubiyet`, `${l.length} matches · ${kazanan} wins · ${kaybeden} losses`)}</p>${l.slice((sayfa - 1) * BOYUT, sayfa * BOYUT).map(k => satir(k, T)).join('')}`
      : `<p role="status">${maclar.length ? T('Bu süzgece uyan maç yok.', 'No matches for this filter.') : T(...bos)}</p>`)
      + (toplam > 1 ? `<div class="tn-gecmis-sayfa"><button class="dug" type="button" data-mac-sayfa="-1" ${sayfa === 1 ? 'disabled' : ''}>${T('Önceki', 'Previous')}</button><span>${sayfa} / ${toplam}</span><button class="dug" type="button" data-mac-sayfa="1" ${sayfa === toplam ? 'disabled' : ''}>${T('Sonraki', 'Next')}</button></div>` : '');
  }
  ana.addEventListener('click', e => {
    const s = e.target.closest('[data-suz]'), p = e.target.closest('[data-mac-sayfa]');
    if (s) { secim[s.dataset.suz] = s.dataset.v; sayfa = 1; for (const b of s.parentElement.children) b.setAttribute('aria-pressed', b === s); ciz(); }
    else if (p) { sayfa += Number(p.dataset.macSayfa); ciz(); alan.querySelector('summary')?.focus(); }
  });
  const sahip = sahipKim();
  Promise.all((sahip ? [sahip, null] : [null]).map(id => gecmis('tennisnerd', { sahip: id }))).then(l => {
    if (!ana.isConnected) return;
    maclar = l.flat().filter(macMi).sort((a, b) => b.t - a.t); hazir = true; alan.removeAttribute('aria-busy'); ciz();
  });
  await odaAc(); if (!ana.isConnected) return null; vitrin('ana');
}
