// Rakip, süre ve renk seçimi: ana sayfada ve Oyna sayfasında aynı parça.
import { D, sakla } from './kayit.js?v=20';
import { T } from './dil.js?v=20';
import { $, $$, simge, nerdy, bildir, sec } from './parca.js?v=20';
import { RAKIPLER, SURELER, sureAdi, rakipAdi } from './rakipler.js?v=20';
export const sureHtml = () => `<div class="sureler" role="radiogroup" aria-label="${T('Süre', 'Time')}">${SURELER.map(s => `<button type="button" role="radio" aria-checked="${D.son.sure === s}" data-sure="${s}"><b>${s || '∞'}</b><small>${sureAdi(s)}</small></button>`).join('')}</div>`;
export const renkHtml = () => `<div class="renkler" role="radiogroup" aria-label="${T('Rengin', 'Your colour')}">${[['w', T('Beyaz', 'White')], ['r', T('Rastgele', 'Random')], ['b', T('Siyah', 'Black')]].map(([r, a]) => `<button type="button" role="radio" aria-checked="${D.son.renk === r}" data-renk="${r}" title="${a}" aria-label="${a}"><i class="renk-${r}"></i></button>`).join('')}</div>`;
export const seciciHtml = () => `<div class="rakipler">${RAKIPLER.map((r, i) => `<button type="button" class="rakip${D.yenilen[i + 1] ? ' yenildi' : ''}" data-seviye="${i + 1}" data-kiyafet="${r.tema}" aria-pressed="${D.son.seviye === i + 1}"><span class="rakip-no">${i + 1}</span>${nerdy('idle', '', r.tema)}<b>${T(...r.ad)}</b><small>${T(...r.anlat)}</small>${D.yenilen[i + 1] ? `<span class="rozet" title="${T('Yendin', 'Beaten')}">${simge('trophy', 15)}</span>` : ''}</button>`).join('')}</div>
  <div class="sure-satir">${sureHtml()}${renkHtml()}<button type="button" class="btn primary big basla-btn" data-basla>${simge('play', 20)}<span></span></button></div>`;
/** Süre ve renk düğmeleri */
export function sureBagla(kok, degisti = () => { }) {
  kok.addEventListener('click', e => {
    const s = e.target.closest('[data-sure]'), r = e.target.closest('[data-renk]'); if (!s && !r) return;
    if (s) D.son.sure = s.dataset.sure; else D.son.renk = r.dataset.renk;
    $$('[data-sure]', kok).forEach(x => x.setAttribute('aria-checked', x.dataset.sure === D.son.sure)); $$('[data-renk]', kok).forEach(x => x.setAttribute('aria-checked', x.dataset.renk === D.son.renk)); sakla(); degisti();
  });
}
export function seciciBagla(kok) {
  let basliyor = false;
  async function basla() {
    if (basliyor) return;
    basliyor = true;
    try {
      const { oyunBaslat } = await import('./baslat.js?v=20');
      if (kok.isConnected) oyunBaslat();
    } catch {
      if (kok.isConnected) bildir(T('Oyun açılamadı.', 'Could not start the game.'));
    } finally { basliyor = false; }
  }
  const yaz = () => { $$('.basla-btn span', kok).forEach(b => { b.textContent = T(`${rakipAdi(D.son.seviye)} ile oyna`, `Play ${rakipAdi(D.son.seviye)}`); }); $$('.rakip', kok).forEach(r => r.setAttribute('aria-pressed', +r.dataset.seviye === D.son.seviye)); };
  yaz(); sureBagla(kok);
  kok.addEventListener('click', e => {
    const r = e.target.closest('.rakip');
    if (r) { const s = +r.dataset.seviye; if (D.son.seviye === s && e.detail > 1) { void basla(); return; } D.son.seviye = s; sakla(); const n = $('.nerdy', r); WN.nerdyReact(n, sec(['cheer', 'wave', 'hop']), 1400); WN.nerdySay(n, T(...RAKIPLER[s - 1].selam), 2600); yaz(); }
    else if (e.target.closest('[data-basla]')) void basla();
  });
}
