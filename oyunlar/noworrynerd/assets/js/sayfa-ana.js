// Ada: karşılama ve harita.
import { ada, yeniRenk } from './ada.js?v=24';
import { OYUNLAR, GRUP, OYUN } from './oyunlar.js?v=24';
import { D, sakla, toplamMadalya, madalya, bugun } from './kayit.js?v=24';
import { T } from './dil.js?v=24';
import { $, $$, esc, simge, nerdy, bildir, azHareket, konfeti } from './parca.js?v=24';
import { cark } from './cark.js?v=24';
import { ses } from './ses.js?v=24';
export default function (kok, { git }) {
  const dar = matchMedia('(max-width: 760px)'); let sec = ''; const renkli = () => OYUNLAR.filter(o => madalya(o.id)).length, r = renkli(), gb = Object.keys(D.gun[bugun()] || {}).length, soz = !r ? T('Sıkıntı bütün adayı griye boyadı. Bir yere gir, madalya al, rengi geri gelsin.', 'Boredom painted the whole island grey. Pick a place, win a medal and bring its colour back.') : r < 18 ? T(`${r} yer renklendi, ${18 - r} yer hâlâ gri.`, `${r} places are back in colour, ${18 - r} are still grey.`) : T('Ada rengârenk. Şimdi sıra altınlarda.', 'The island is in full colour. Now for the golds.');
  kok.innerHTML = `<section class="kars"><div class="kars-yazi"><h1>NoWorry<i>Nerd</i></h1><p class="ada-say">${r} / 18</p><div class="kars-dug"><button type="button" class="dug ana buyuk" data-cark>${simge('refresh', 22)}${T('Bana bir oyun seç', 'Pick a game for me')}</button><a class="dug buyuk" href="#/gunluk">${simge('calendar', 22)}${T('Günün Üçlüsü', 'Daily Trio')}<small>${gb}/3</small></a></div></div><div class="kars-nerdy">${nerdy(r ? 'wave' : 'idle')}</div></section>
    <div class="suz" role="group" aria-label="${T('Nasıl bir oyun?', 'What kind of game?')}">${[['', [T('Hepsi', 'All')]], ...Object.entries(GRUP).map(([k, v]) => [k, [T(...v)]])].map(([k, v]) => `<button type="button" data-s="${k}" aria-pressed="${k === ''}">${v[0]}</button>`).join('')}<span class="suz-say">${toplamMadalya()}/54 ${T('madalya', 'medals')}</span></div>
    <div class="ada-yer"></div>
    <footer class="dip"><p>${'<a href="https://github.com/DeenizAcar/Mbp281Proje" rel="noopener" target="_blank">Sıkıntı Yok · DeenizAcar</a>'}</p></footer>`;
  const yer = $('.ada-yer', kok); let s = 0;
  const ciz = () => { yer.innerHTML = ada(dar.matches); suz(); clearTimeout(s); const y = yeniRenk(); if (y.length) s = setTimeout(() => { y.forEach((id, i) => setTimeout(() => { if (!yer.isConnected) return; const e = $(`[data-y="${id}"]`, yer), t = $(`[data-t="${id}"]`, yer); D.gordu['r-' + id] = 1; sakla(); if (!e) return; if (i === 0) e.scrollIntoView({ block: 'center', behavior: azHareket() ? 'auto' : 'smooth' }); setTimeout(() => { e.classList.remove('gri', 'boyanacak'); e.classList.add('boyandi'); t.classList.add('renkli'); ses('renk'); if (i === y.length - 1) { bildir(y.length > 1 ? T(`${y.length} yerin rengi geri geldi!`, `${y.length} places got their colour back!`) : T(`<b>${esc(T(...OYUN[id].ad))}</b> rengine kavuştu!`, `<b>${esc(T(...OYUN[id].ad))}</b> is back in colour!`)); WN.nerdyReact($('.kars-nerdy .nerdy', kok), 'dance', 3000); if (renkli() === 18) konfeti(4); } }, i ? 0 : 500); }, i * 420)); }, 350); };
  const suz = () => { $$('.suz [data-s]', kok).forEach(b => b.setAttribute('aria-pressed', b.dataset.s === sec)); $$('.yer', yer).forEach(e => e.classList.toggle('sonuk', !!sec && e.dataset.g !== sec)); };
  // Temalarda ufuk çizgisi karşılamanın dibinden geçer: başlık uzayıp kısaldıkça onunla kayar.
  const suzE = $('.suz', kok), ufuk = new ResizeObserver(() => document.documentElement.style.setProperty('--ufuk', Math.round(suzE.getBoundingClientRect().top + scrollY) + 'px')); ufuk.observe($('.kars', kok)); ufuk.observe(suzE);
  ciz(); dar.addEventListener('change', ciz); kok.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('cark' in b.dataset) cark(git); else if ('s' in b.dataset) { sec = b.dataset.s; ses('tik'); suz(); } });
  return () => { clearTimeout(s); ufuk.disconnect(); dar.removeEventListener('change', ciz); };
}
