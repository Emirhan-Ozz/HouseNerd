// Sonsuz oyun: 14 dünyadan biri seçilir, seçilen dünya arkada canlı görünür.
import { D, sakla, enPuan } from './kayit.js?v=17'; import { T } from './dil.js?v=17'; import { $, $$, simge, sayi } from './parca.js?v=17'; import { ses } from './ses.js?v=17'; import { DUNYA, RENK, TEMALAR } from './dunya-ad.js?v=17'; import { gosteri } from './gosteri.js?v=17';
export default async function (ic, { baslik, git }) {
  baslik(T('Sonsuz', 'Endless')); if (!TEMALAR.includes(D.dunya)) D.dunya = 'classic'; let gec = 0; const y = D.yarim;
  ic.innerHTML = `<section class="yaprak defter so"><h1>${T('Sonsuz', 'Endless')}</h1>
    <div class="so-l" role="radiogroup" aria-label="${T('Dünya seç', 'Pick a world')}">${TEMALAR.map(t => `<button type="button" role="radio" data-d="${t}" style="--c:${DUNYA[t].vurgu}"><img src="assets/img/dunya/${t}.webp" alt="" width="240" height="150" loading="lazy" decoding="async"><b>${T(...DUNYA[t].ad)}</b>${D.enDunya[t] ? `<small>${sayi(D.enDunya[t])}</small>` : ''}</button>`).join('')}</div>
    <div class="so-alt"><div><b class="so-ad"></b><span class="so-d"></span></div><div class="so-dg">${y ? `<a class="dug" href="#/oyna/sonsuz/devam">${simge('play', 18)}<span>${T('Yarım oyun', 'Paused game')}<small>${sayi(y.o.puan)} ${T('puan', 'points')}</small></span></a>` : ''}<button type="button" class="dug ana buyuk" data-basla>${simge('infinity', 22)}${y ? T('Yeni oyun', 'New game') : T('Başla', 'Start')}</button></div></div></section>`;
  const yaz = () => { $$('[data-d]', ic).forEach(q => { const on = q.dataset.d === D.dunya; q.setAttribute('aria-checked', on); q.tabIndex = on ? 0 : -1; }); $('.so-ad', ic).textContent = T(...DUNYA[D.dunya].ad); $('.so-d', ic).textContent = T(...DUNYA[D.dunya].soz); }; yaz();
  const v = await gosteri(D.dunya, { kay: yat => yat ? [.44, -.02] : [0, .5] }); if (!ic.isConnected) return v.kapat; $(`[data-d="${D.dunya}"]`, ic).scrollIntoView({ block: 'nearest', inline: 'center' });
  const sec = t => { if (t === D.dunya) return; D.dunya = t; sakla(); ses('sec'); yaz(); clearTimeout(gec); gec = setTimeout(() => ic.isConnected && v.dunya(t), 120); };
  ic.addEventListener('click', e => { const q = e.target.closest('[data-d]'); if (q) sec(q.dataset.d); else if (e.target.closest('[data-basla]')) { D.yarim = null; sakla(); git('oyna/sonsuz/' + D.dunya); } });
  ic.addEventListener('keydown', e => { const y = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!y || !e.target.closest('[role=radiogroup]')) return; e.preventDefault(); sec(TEMALAR[(TEMALAR.indexOf(D.dunya) + y + 14) % 14]); $(`[data-d="${D.dunya}"]`, ic).focus(); });
  return () => { v.kapat(); clearTimeout(gec); };
}
