// Sayfaların ortak küçük parçaları: simge, Nerdy, bildirim, pencere, paylaşma.
import { T } from './dil.js?v=11';
export const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const bekle = ms => new Promise(r => setTimeout(r, ms));
export const sec = l => l[Math.floor(Math.random() * l.length)];
export const sakin = matchMedia('(prefers-reduced-motion: reduce)');
const surum = new URL(import.meta.url).search;
export const simge = (ad, b = 20) => `<svg class="ico" width="${b}" height="${b}" aria-hidden="true"><use href="assets/img/icons.svg${surum}#${ad}"/></svg>`;
/** kiyafet: temanın adı. Verilmezse Nerdy sayfanın temasına göre giyinir */
export const nerdy = (hal = 'idle', sinif = '', kiyafet = '') => `<span class="nerdy ${sinif}" data-anim="${hal}"${kiyafet ? ` data-theme="${kiyafet}"` : ''} aria-hidden="true"></span>`;
export const canlandir = k => $$('.nerdy', k).forEach(el => { if (!WN.nerdyKnown(el)) WN.nerdy(el, el.dataset.anim); });
export const saatYaz = ms => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); if (ms < 10000) return '0:0' + (Math.floor(ms / 100) / 10).toFixed(1); return s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const tarih = t => new Date(t).toLocaleDateString(document.documentElement.lang === 'en' ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', year: new Date(t).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });

let bildirimEl = null, bildirimS = 0;
export function bildir(yazi, ms = 2200) {
  if (!bildirimEl) { bildirimEl = document.createElement('div'); bildirimEl.className = 'toast'; bildirimEl.setAttribute('role', 'status'); if (bildirimEl.showPopover) bildirimEl.popover = 'manual'; document.body.append(bildirimEl); }
  if (bildirimEl.showPopover) { if (bildirimEl.matches(':popover-open')) bildirimEl.hidePopover(); bildirimEl.showPopover(); }
  bildirimEl.textContent = yazi; void bildirimEl.offsetWidth; bildirimEl.classList.add('show');
  clearTimeout(bildirimS); bildirimS = setTimeout(() => { bildirimEl.classList.remove('show'); bildirimS = setTimeout(() => { if (bildirimEl.showPopover && bildirimEl.matches(':popover-open')) bildirimEl.hidePopover(); }, 260); }, ms);
}
/** İçeriği verilen pencereyi açar. data-kapat taşıyan düğme kapatır, değeri söz olarak döner */
export function pencere(html, { sinif = '', ad = '' } = {}) {
  const d = document.createElement('dialog'); d.className = 'dialog ' + sinif; if (ad) d.setAttribute('aria-label', ad);
  d.innerHTML = `<button type="button" class="dialog-x" data-kapat="" aria-label="${T('Kapat', 'Close')}">${simge('close', 18)}</button>${html}`;
  document.body.append(d); d.showModal(); canlandir(d);
  const soz = new Promise(ok => {
    d.addEventListener('click', e => { const b = e.target.closest('[data-kapat]'); if (b) { d.returnValue = b.dataset.kapat; d.close(); } else if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } });
    d.addEventListener('close', () => { ok(d.returnValue || ''); d.remove(); });
  });
  return { d, soz, kapat: v => { d.returnValue = v || ''; d.close(); } };
}
export async function sor(baslik, yazi, evet, { tehlike = false, hayir = T('Vazgeç', 'Cancel') } = {}) {
  return await pencere(`<h2>${esc(baslik)}</h2>${yazi ? `<p>${esc(yazi)}</p>` : ''}<div class="dialog-actions"><button type="button" class="btn" data-kapat="">${esc(hayir)}</button><button type="button" class="btn ${tehlike ? 'danger-fill' : 'primary'}" data-kapat="evet">${esc(evet)}</button></div>`, { ad: baslik }).soz === 'evet';
}
export async function kopyala(yazi, oldu = T('Kopyalandı', 'Copied')) { try { await navigator.clipboard.writeText(yazi); bildir(oldu); } catch { pencere(`<h2>${T('Kopyala', 'Copy')}</h2><textarea readonly rows="6" class="genis">${esc(yazi)}</textarea>`); } }
export async function paylas(yazi) { if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text: yazi }); return; } catch (e) { if (e.name === 'AbortError') return; } } kopyala(yazi, T('Sonucun kopyalandı', 'Result copied')); }
export const adresi = yol => location.href.replace(/[#?].*$/, '') + '#/' + yol;

/** Ekranı kaplayan konfeti: kazanınca */
export function konfeti(sn = 2.6) {
  if (sakin.matches) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'), o = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, renk = ['#ff5a5f', '#ffcf3d', '#63c05f', '#3f8df0', '#ff86e8', '#ffffff'], glif = ['♟', '♞', '♝', '♜', '♛', '♚'];
  c.className = 'konfeti'; c.width = W * o; c.height = H * o; if (c.showPopover) c.popover = 'manual'; document.body.append(c); if (c.showPopover) c.showPopover(); x.scale(o, o);
  const l = Array.from({ length: Math.min(150, W / 7) }, (_, i) => { const sol = i % 2; return { x: sol ? -10 : W + 10, y: H * (.55 + Math.random() * .3), vx: (sol ? 1 : -1) * (4 + Math.random() * 13) * Math.min(1, W / 900 + .35), vy: -9 - Math.random() * 13, b: 7 + Math.random() * 9, a: Math.random() * 7, va: Math.random() * .3 - .15, r: sec(renk), g: Math.random() < .28 ? sec(glif) : 0 }; });
  const bas = performance.now(); let once = bas;
  (function kare(t) {
    const gec = (t - bas) / 1000, k = Math.min(3, (t - once) / 16.7); once = t; x.clearRect(0, 0, W, H);
    for (const p of l) { p.vy += .36 * k; p.vx *= .985; p.x += p.vx * k; p.y += p.vy * k; p.a += p.va * k; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, Math.min(1, (sn - gec) * 2)); x.fillStyle = p.r; if (p.g) { x.font = p.b * 2.4 + 'px serif'; x.fillText(p.g, -p.b, p.b); } else x.fillRect(-p.b / 2, -p.b / 3, p.b, p.b * .6 * Math.abs(Math.cos(p.a * 2)) + 1); x.restore(); }
    if (gec < sn && c.isConnected) requestAnimationFrame(kare); else c.remove();
  })(bas);
}
