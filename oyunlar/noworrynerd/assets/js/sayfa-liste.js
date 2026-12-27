// Oyunlar: arama, süzme, sıralama ve sık oynananlar.
import { OYUNLAR, GRUP } from './oyunlar.js?v=10';
import { YER, yerSvg } from './yerler.js?v=10';
import { D, sakla, madalya } from './kayit.js?v=10';
import { T } from './dil.js?v=10';
import { $, $$, esc, simge, uclu, kisa } from './parca.js?v=10';
import { esyaSvg } from './esya.js?v=10';
import { ses } from './ses.js?v=10';
export default function (kok, { baslik }) {
  baslik(T('Oyunlar', 'Games')); D.sevilen ||= {}; let ara = '', g = '', s = 'ada'; const kucuk = v => v.toLocaleLowerCase(T('tr', 'en')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  kok.innerHTML = `<header class="bas"><h1>${T('Oyunlar', 'Games')}</h1><div class="arama"><label>${simge('search', 20)}<input type="search" placeholder="${T('Oyun ara', 'Search games')}" aria-label="${T('Oyun ara', 'Search games')}"></label><select aria-label="${T('Sırala', 'Sort')}"><option value="ada">${T('Ada sırası', 'Island order')}</option><option value="kisa">${T('Kısa olan önce', 'Shortest first')}</option><option value="az">${T('Az oynadığım önce', 'Least played first')}</option><option value="ad">${T('A’dan Z’ye', 'A to Z')}</option></select></div></header><div class="suz" role="group">${[['', T('Hepsi', 'All')], ...Object.entries(GRUP).map(([k, v]) => [k, T(...v)]), ['sev', T('Sevdiklerim', 'Favourites')]].map(([k, v]) => `<button type="button" data-s="${k}">${v}</button>`).join('')}</div><ul class="liste"></ul>`;
  const ul = $('.liste', kok), ciz = () => {
    const q = kucuk(ara); let l = OYUNLAR.filter(o => (!g || (g === 'sev' ? D.sevilen[o.id] : o.grup === g)) && (!q || kucuk(o.ad.join(' ') + ' ' + o.alt.join(' ')).includes(q))); if (s === 'kisa') l = l.slice().sort((a, b) => (a.dk || 9) - (b.dk || 9)); if (s === 'az') l = l.slice().sort((a, b) => (D.rekor[a.id]?.n || 0) - (D.rekor[b.id]?.n || 0)); if (s === 'ad') l = l.slice().sort((a, b) => T(...a.ad).localeCompare(T(...b.ad), T('tr', 'en')));
    $$('.suz button', kok).forEach(b => b.setAttribute('aria-pressed', b.dataset.s === g)); ul.innerHTML = l.map(o => { const r = D.rekor[o.id], m = madalya(o.id); return `<li class="kart${m ? '' : ' gri'}" style="--c:${YER[o.id][0]}"><a href="#/oyna/${o.id}"><span class="kart-resim">${yerSvg(o.id)}</span><span class="kart-yazi"><b>${esc(T(...o.ad))}</b><span>${esc(T(...o.alt))}</span><small>${T(...GRUP[o.grup])} · ${o.dk ? T(`${o.dk} dk`, `${o.dk} min`) : T('istediğin kadar', 'as long as you like')}${r?.p ? ` · ${T('en iyi', 'best')} ${kisa(r.p)}` : ''}</small>${uclu(m)}</span></a><button type="button" class="sev" data-sev="${o.id}" aria-pressed="${!!D.sevilen[o.id]}" aria-label="${T('Sevdiklerime ekle', 'Add to favourites')}">${esyaSvg('kalp')}</button></li>`; }).join('') || `<li class="bos">${g === 'sev' && !q ? T('Kalbe dokunduğun oyunlar burada toplanır.', 'Games you heart will gather here.') : T('Böyle bir oyun yok. Belki de sen icat edersin.', 'No such game. Maybe you should invent it.')}</li>`;
  };
  ciz(); $('input', kok).addEventListener('input', e => { ara = e.target.value.trim(); ciz(); }); $('select', kok).addEventListener('change', e => { s = e.target.value; ciz(); });
  kok.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('s' in b.dataset) { g = b.dataset.s; ses('tik'); ciz(); } else if (b.dataset.sev) { const i = b.dataset.sev; if (D.sevilen[i]) delete D.sevilen[i]; else D.sevilen[i] = 1; sakla(); ses(D.sevilen[i] ? 'dogru' : 'tik'); b.setAttribute('aria-pressed', !!D.sevilen[i]); if (g === 'sev') ciz(); } });
}
