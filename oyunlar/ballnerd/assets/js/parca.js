// Sayfaların ortak küçük parçaları: simge, Nerdy, bildirim, pencere, paylaşma, konfeti.
import { T } from './dil.js?v=23';
import { D } from './kayit.js?v=23';
import { TAKIM } from './mekan.js?v=23';
export const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const bekle = ms => new Promise(r => setTimeout(r, ms)), sec = l => l[Math.floor(Math.random() * l.length)];
const ortam = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }; export const azHareket = () => ortam.matches || D.ayar.sakin;
const surum = new URL(import.meta.url).search;
export const simge = (ad, b = 20) => `<svg class="ico" width="${b}" height="${b}" aria-hidden="true"><use href="assets/img/icons.svg${surum}#${ad}"/></svg>`;
export const nerdy = (hal = 'idle', sinif = '') => `<span class="nerdy ${sinif}" data-anim="${hal}" aria-hidden="true"></span>`;
export const canlandir = k => $$('.nerdy', k).forEach(el => { if (!WN.nerdyKnown(el)) WN.nerdy(el, el.dataset.anim); });
export const sayi = n => Math.round(n).toLocaleString(document.documentElement.lang === 'en' ? 'en-GB' : 'tr-TR');
/** Bilardo topu: arayüzdeki bütün küçük toplar bununla çizilir */
export function topSvg(no, sinif = '') {
  const r = no ? TAKIM[D.secim.takim].renk[no < 9 ? no - 1 : no - 9] : '#fbf5e6', c = no > 8; return `<svg class="tp ${sinif}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="${c || !no ? '#fbf5e6' : r}"/>${c ? `<path d="M4.5 14A22 22 0 0 0 4.5 34H43.5A22 22 0 0 0 43.5 14Z" fill="${r}"/>` : ''}<path d="M3 29A22 22 0 0 0 45 29A24 20 0 0 1 3 29Z" fill="#000" opacity=".22"/>${no ? `<circle cx="24" cy="24" r="10.5" fill="#fbf5e6"/><text x="24" y="28.6" text-anchor="middle" font-size="${no > 9 ? 11.5 : 13.5}" font-weight="800" fill="#14151a" style="font-family:var(--bf)">${no}</text>` : '<circle cx="28" cy="28" r="2.2" fill="#dd1f1f"/>'}<ellipse cx="16" cy="12" rx="6.5" ry="3.6" transform="rotate(-32 16 12)" fill="#fff" opacity=".85"/></svg>`; }
export { yuzSvg } from './yuz.js?v=23';
export const yildizlar = (y, n = 3) => `<span class="yildizlar" role="img" aria-label="${T(`${n} yıldızdan ${y}`, `${y} of ${n} stars`)}">${Array.from({ length: n }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < y ? 'dolu' : ''}" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.900-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/></svg>`).join('')}</span>`;

let bEl = null, bS = 0;
export function bildir(yazi, ms = 2400) { if (!bEl) { bEl = document.createElement('div'); bEl.className = 'bildirim'; bEl.setAttribute('role', 'status'); if (bEl.showPopover) bEl.popover = 'manual'; document.body.append(bEl); } if (bEl.showPopover) { if (bEl.matches(':popover-open')) bEl.hidePopover(); bEl.showPopover(); } bEl.innerHTML = yazi; void bEl.offsetWidth; bEl.classList.add('var'); clearTimeout(bS); bS = setTimeout(() => { bEl.classList.remove('var'); bS = setTimeout(() => { if (bEl.showPopover && bEl.matches(':popover-open')) bEl.hidePopover(); }, 280); }, ms); }
/** İçeriği verilen pencereyi açar. data-kapat taşıyan düğme kapatır, değeri söz olarak döner */
export function pencere(html, { sinif = '', ad = '', kilit = false } = {}) {
  const d = document.createElement('dialog'); d.className = 'pencere ' + sinif; if (ad) d.setAttribute('aria-label', ad); d.innerHTML = `${kilit ? '' : `<button type="button" class="pencere-x" data-kapat="" aria-label="${T('Kapat', 'Close')}">${simge('close', 18)}</button>`}${html}`; document.body.append(d); d.showModal(); canlandir(d);
  const soz = new Promise(ok => { if (kilit) d.addEventListener('cancel', e => e.preventDefault()); d.addEventListener('click', e => { const b = e.target.closest('[data-kapat]'); if (b) { d.returnValue = b.dataset.kapat; d.close(); } else if (e.target === d && !kilit) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } }); d.addEventListener('close', () => { ok(d.returnValue || ''); d.remove(); }); });
  return { d, soz, kapat: v => { d.returnValue = v || ''; d.close(); } };
}
export const sor = async (baslik, yazi, evet, { hayir = T('Vazgeç', 'Cancel') } = {}) => await pencere(`<h2>${esc(baslik)}</h2>${yazi ? `<p>${esc(yazi)}</p>` : ''}<div class="pencere-alt"><button type="button" class="dug" data-kapat="">${esc(hayir)}</button><button type="button" class="dug ana" data-kapat="evet">${esc(evet)}</button></div>`, { ad: baslik }).soz === 'evet';
export async function kopyala(yazi, oldu = T('Kopyalandı', 'Copied')) { try { await navigator.clipboard.writeText(yazi); bildir(oldu); } catch { pencere(`<h2>${T('Kopyala', 'Copy')}</h2><textarea readonly rows="6">${esc(yazi)}</textarea>`); } }
export async function paylas(yazi) { D.ist.paylas++; if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text: yazi }); return; } catch (e) { if (e.name === 'AbortError') return; } } kopyala(yazi, T('Sonucun kopyalandı', 'Result copied')); }
export const adresi = yol => location.href.replace(/[#?].*$/, '') + '#/' + yol;
export function konfeti(sn = 2.6) {
  if (azHareket()) return; const c = document.createElement('canvas'), x = c.getContext('2d'), o = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, renk = ['#f6b40e', '#1450c8', '#dd1f1f', '#0a7f45', '#f2660f', '#fbf4e2']; c.className = 'konfeti'; c.width = W * o; c.height = H * o; if (c.showPopover) c.popover = 'manual'; document.body.append(c); if (c.showPopover) c.showPopover(); x.scale(o, o);
  const l = Array.from({ length: Math.min(150, W / 7) }, (_, i) => { const sol = i % 2; return { x: sol ? -10 : W + 10, y: H * (.5 + Math.random() * .3), vx: (sol ? 1 : -1) * (4 + Math.random() * 13) * Math.min(1, W / 900 + .35), vy: -9 - Math.random() * 13, b: 5 + Math.random() * 7, a: Math.random() * 7, va: Math.random() * .3 - .15, r: sec(renk), s: i % 3 }; }), bas = performance.now(); let once = bas;
  (function kare(t) { const gec = (t - bas) / 1000, k = Math.min(3, (t - once) / 16.7); once = t; x.clearRect(0, 0, W, H); for (const p of l) { p.vy += .36 * k; p.vx *= .985; p.x += p.vx * k; p.y += p.vy * k; p.a += p.va * k; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, Math.min(1, (sn - gec) * 2)); x.fillStyle = p.r; x.beginPath(); if (p.s === 0) x.arc(0, 0, p.b * .7, 0, 7); else if (p.s === 1) x.roundRect(-p.b, -p.b * .3, p.b * 2, p.b * .6, p.b * .3); else x.roundRect(-p.b * .6, -p.b * .6, p.b * 1.2, p.b * 1.2, p.b * .3); x.fill(); x.restore(); } if (gec < sn && c.isConnected) requestAnimationFrame(kare); else c.remove(); })(bas);
}
