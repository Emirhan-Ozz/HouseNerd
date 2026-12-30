import { T } from './dil.js?v=22';
import { macGorunumu } from './gecmis-gorunumu.js?v=22';
import { sahipKim } from './mac-gecmisi.js?v=22';
import { gecmis } from '../../../ortak/js/sonuc.js?v=31';

const BOYUT = 25;

export default async (ic, k) => {
  if (k.sayfa === 'profil') {
    const { default: ac } = await import('../../../ortak/js/profil.js?v=31');
    if (ic.isConnected) return ac(ic, { ...k, oyun: 'ballnerd', T, macGorunumu });
    return;
  }

  const { baslik, bos, macMi, satir, stilYukle } = macGorunumu;
  const ad = T(...baslik), sahip = sahipKim();
  k.baslik(ad);
  stilYukle();
  ic.innerHTML = `<section class="levha dar mac-gecmis"><h1>${ad}</h1><div aria-busy="true" data-mac-liste>
    <p role="status">${T('Maçlar yükleniyor…', 'Loading matches…')}</p></div></section>`;
  const listeler = await Promise.all((sahip ? [sahip, null] : [null]).map(id => gecmis('ballnerd', { sahip: id })));
  if (!ic.isConnected) return;
  const liste = listeler.flat().filter(macMi).sort((a, b) => b.t - a.t);
  const alan = ic.querySelector('[data-mac-liste]');
  alan.removeAttribute('aria-busy');
  const toplam = Math.ceil(liste.length / BOYUT);
  let sayfa = 1;
  function ciz() {
    const bas = (sayfa - 1) * BOYUT;
    alan.innerHTML = liste.length ? liste.slice(bas, bas + BOYUT).map(m => satir(m, T)).join('') : `<p>${T(...bos)}</p>`;
    if (toplam > 1) alan.insertAdjacentHTML('beforeend', `<div class="mac-gecmis-sayfa">
      <button class="dug" type="button" data-mac-sayfa="-1" ${sayfa === 1 ? 'disabled' : ''}>${T('Önceki', 'Previous')}</button>
      <span role="status">${sayfa} / ${toplam}</span>
      <button class="dug" type="button" data-mac-sayfa="1" ${sayfa === toplam ? 'disabled' : ''}>${T('Sonraki', 'Next')}</button></div>`);
  }
  alan.addEventListener('click', e => {
    const b = e.target.closest('[data-mac-sayfa]');
    if (!b) return;
    sayfa += Number(b.dataset.macSayfa);
    ciz();
    const ilk = alan.querySelector('summary');
    ilk?.focus();
  });
  ciz();
};
