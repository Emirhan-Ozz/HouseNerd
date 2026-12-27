// Sayfaların ortak küçük parçaları: bildirim, pencere, paylaşma, sayaç, konfeti.
import { T } from './dil.js?v=15'; import { D } from './kayit.js?v=15'; import { simge } from './simge.js?v=15'; import { resimle } from './resim.js?v=15';
export { simge }; export const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), bekle = ms => new Promise(r => setTimeout(r, ms)), sec = l => l[Math.floor(Math.random() * l.length)];
const ortam = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }; export const azHareket = () => ortam.matches || D.ayar.sakin;
export const sayi = n => Math.round(n).toLocaleString(document.documentElement.lang === 'en' ? 'en-GB' : 'tr-TR'), sure = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const canlandir = k => resimle(k);
let bEl = null, bS = 0;
export function bildir(yazi, ms = 2400) { if (!bEl) { bEl = document.createElement('div'); bEl.className = 'bildirim'; bEl.setAttribute('role', 'status'); if (bEl.showPopover) bEl.popover = 'manual'; document.body.append(bEl); } if (bEl.showPopover) { if (bEl.matches(':popover-open')) bEl.hidePopover(); bEl.showPopover(); } bEl.innerHTML = yazi; void bEl.offsetWidth; bEl.classList.add('var'); clearTimeout(bS); bS = setTimeout(() => { bEl.classList.remove('var'); bS = setTimeout(() => { if (bEl.showPopover && bEl.matches(':popover-open')) bEl.hidePopover(); }, 260); }, ms); }
/** İçeriği verilen pencereyi açar. data-kapat taşıyan düğme kapatır, değeri söz olarak döner */
export function pencere(html, { sinif = '', ad = '', kilit = false } = {}) {
  const d = document.createElement('dialog'); d.className = 'pencere ' + sinif; if (ad) d.setAttribute('aria-label', ad); d.innerHTML = `${kilit ? '' : `<button type="button" class="pencere-x" data-kapat="" aria-label="${T('Kapat', 'Close')}">${simge('kapat')}</button>`}${html}`; document.body.append(d); d.showModal(); canlandir(d);
  const soz = new Promise(ok => { if (kilit) d.addEventListener('cancel', e => e.preventDefault()); d.addEventListener('click', e => { const b = e.target.closest('[data-kapat]'); if (b) { d.returnValue = b.dataset.kapat; d.close(); } else if (e.target === d && !kilit) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } }); d.addEventListener('close', () => { ok(d.returnValue || ''); d.remove(); }); });
  return { d, soz, kapat: v => { d.returnValue = v || ''; d.close(); } };
}
export const sor = async (baslik, yazi, evet, { hayir = T('Vazgeç', 'Cancel') } = {}) => await pencere(`<h2>${esc(baslik)}</h2>${yazi ? `<p>${esc(yazi)}</p>` : ''}<div class="pencere-alt"><button type="button" class="dug" data-kapat="">${esc(hayir)}</button><button type="button" class="dug ana" data-kapat="evet">${esc(evet)}</button></div>`, { ad: baslik }).soz === 'evet';
export async function kopyala(yazi, oldu = T('Kopyalandı', 'Copied')) { try { await navigator.clipboard.writeText(yazi); bildir(oldu); } catch { pencere(`<h2>${T('Kopyala', 'Copy')}</h2><textarea readonly rows="6">${esc(yazi)}</textarea>`); } }
export async function paylas(yazi) { D.ist.paylas++; if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text: yazi }); return; } catch (e) { if (e.name === 'AbortError') return; } } kopyala(yazi, T('Sonucun kopyalandı', 'Result copied')); }
export const adresi = yol => location.href.replace(/[#?].*$/, '') + '#/' + yol;
/** Sayıyı sıfırdan yukarı saydırır */
export function say(el, n, ms = 900, bas = 0) { if (azHareket()) { el.textContent = sayi(n); return Promise.resolve(); } return new Promise(ok => { const t0 = performance.now(), f = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); el.textContent = sayi(bas + (n - bas) * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); }); }
