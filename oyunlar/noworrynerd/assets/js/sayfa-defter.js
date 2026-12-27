// Defter: çıkartmalar, rekorlar, sayılar.
import { OYUNLAR } from './oyunlar.js?v=11';
import { YER, yerSvg } from './yerler.js?v=11';
import { CIKARTMA, cikartmaBak } from './cikartma.js?v=11';
import { esyaSvg } from './esya.js?v=11';
import { D, toplamMadalya, madalya, gunSeri } from './kayit.js?v=11';
import { T } from './dil.js?v=11';
import { esc, uclu, kisa, sayi, nerdy } from './parca.js?v=11';
export default function (kok, { baslik }) {
  baslik(T('Defter', 'Notebook')); cikartmaBak(); const al = CIKARTMA.filter(c => D.cikartma[c[0]]).length, dk = Math.round(D.ist.sure / 60);
  kok.innerHTML = `<header class="bas gun-bas"><div><h1>${D.ad ? esc(T(`${D.ad} buradaydı`, `${D.ad} was here`)) : T('Tatil defteri', 'Holiday notebook')}</h1><p>${T(`${toplamMadalya()} madalya, ${sayi(D.ist.oyun)} oyun, ${sayi(dk)} dakika. Günlük seri ${gunSeri()}.`, `${toplamMadalya()} medals, ${sayi(D.ist.oyun)} games, ${sayi(dk)} minutes. Daily streak ${gunSeri()}.`)}</p></div>${nerdy('read', 'gun-nerdy')}</header>
    <section class="sayfa-k"><h2>${T('Çıkartmalar', 'Stickers')} <small>${al}/${CIKARTMA.length}</small></h2><ul class="cik">${CIKARTMA.map(([id, e, ad, nasil], i) => `<li class="${D.cikartma[id] ? 'var' : ''}" style="--d:${(i * 37) % 11 - 5}deg"><span>${esyaSvg(e)}</span><b>${esc(T(...ad))}</b><small>${esc(T(...nasil))}</small></li>`).join('')}</ul></section>
    <section class="sayfa-k"><h2>${T('Rekorlar', 'Records')}</h2><ul class="rek">${OYUNLAR.map(o => { const r = D.rekor[o.id], b = o.birim ? ' ' + T(...o.birim) : ''; return `<li><a href="#/oyna/${o.id}" class="${madalya(o.id) ? '' : 'gri'}">${yerSvg(o.id)}<span><b>${esc(T(...o.ad))}</b><small>${r?.n ? T(`${sayi(r.n)} kez oynadın`, `played ${sayi(r.n)} times`) : T('daha uğramadın', 'not visited yet')}</small></span><strong>${r?.p ? kisa(r.p) + b : '–'}</strong>${uclu(madalya(o.id))}</a></li>`; }).join('')}</ul></section>`;
}
