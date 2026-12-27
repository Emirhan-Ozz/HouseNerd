// Sayfaların ortak küçük parçaları: simge, Nerdy, bildirim, pencere, paylaşma, konfeti.
import { T } from './dil.js?v=19';
import { D } from './kayit.js?v=19';
import { seker } from './sekerler.js?v=19';
export const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const bekle = ms => new Promise(r => setTimeout(r, ms));
export const sec = l => l[Math.floor(Math.random() * l.length)];
const sakinOrtam = matchMedia('(prefers-reduced-motion: reduce)');
export const azHareket = () => sakinOrtam.matches || D.ayar.sakin;
const surum = new URL(import.meta.url).search;
export const simge = (ad, b = 20) => `<svg class="ico" width="${b}" height="${b}" aria-hidden="true"><use href="assets/img/icons.svg${surum}#${ad}"/></svg>`;
export const nerdy = (hal = 'idle', sinif = '') => `<span class="nerdy ${sinif}" data-anim="${hal}" aria-hidden="true"></span>`;
export const canlandir = k => $$('.nerdy', k).forEach(el => { if (!WN.nerdyKnown(el)) WN.nerdy(el, el.dataset.anim); });
export const sayi = n => Math.round(n).toLocaleString(document.documentElement.lang === 'en' ? 'en-GB' : 'tr-TR');
export const yildizlar = (n, sinif = '') => `<span class="yildizlar ${sinif}" role="img" aria-label="${T(`3 yıldızdan ${n}`, `${n} of 3 stars`)}">${[1, 2, 3].map(i => seker(i <= n ? 'yildiz' : 'yildizBos', i <= n ? 'dolu' : '')).join('')}</span>`;

let bEl = null, bS = 0;
export function bildir(yazi, ms = 2400) {
  if (!bEl) { bEl = document.createElement('div'); bEl.className = 'bildirim'; bEl.setAttribute('role', 'status'); if (bEl.showPopover) bEl.popover = 'manual'; document.body.append(bEl); }
  if (bEl.showPopover) { if (bEl.matches(':popover-open')) bEl.hidePopover(); bEl.showPopover(); } bEl.innerHTML = yazi; void bEl.offsetWidth; bEl.classList.add('var');
  clearTimeout(bS); bS = setTimeout(() => { bEl.classList.remove('var'); bS = setTimeout(() => { if (bEl.showPopover && bEl.matches(':popover-open')) bEl.hidePopover(); }, 280); }, ms);
}
/** İçeriği verilen pencereyi açar. data-kapat taşıyan düğme kapatır, değeri söz olarak döner */
export function pencere(html, { sinif = '', ad = '', kilit = false } = {}) {
  const d = document.createElement('dialog'); d.className = 'pencere ' + sinif; if (ad) d.setAttribute('aria-label', ad);
  d.innerHTML = `${kilit ? '' : `<button type="button" class="pencere-x" data-kapat="" aria-label="${T('Kapat', 'Close')}">${simge('close', 18)}</button>`}${html}`; document.body.append(d); d.showModal(); canlandir(d);
  const soz = new Promise(ok => {
    if (kilit) d.addEventListener('cancel', e => e.preventDefault());
    d.addEventListener('click', e => { const b = e.target.closest('[data-kapat]'); if (b) { d.returnValue = b.dataset.kapat; d.close(); } else if (e.target === d && !kilit) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } });
    d.addEventListener('close', () => { ok(d.returnValue || ''); d.remove(); });
  });
  return { d, soz, kapat: v => { d.returnValue = v || ''; d.close(); } };
}
export const sor = async (baslik, yazi, evet, { hayir = T('Vazgeç', 'Cancel') } = {}) => await pencere(`<h2>${esc(baslik)}</h2>${yazi ? `<p>${esc(yazi)}</p>` : ''}<div class="pencere-alt"><button type="button" class="dug" data-kapat="">${esc(hayir)}</button><button type="button" class="dug ana" data-kapat="evet">${esc(evet)}</button></div>`, { ad: baslik }).soz === 'evet';
export async function kopyala(yazi, oldu = T('Kopyalandı', 'Copied')) { try { await navigator.clipboard.writeText(yazi); bildir(oldu); } catch { pencere(`<h2>${T('Kopyala', 'Copy')}</h2><textarea readonly rows="6">${esc(yazi)}</textarea>`); } }
export async function paylas(yazi) { if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text: yazi }); return; } catch (e) { if (e.name === 'AbortError') return; } } kopyala(yazi, T('Sonucun kopyalandı', 'Result copied')); }
export const adresi = yol => location.href.replace(/[#?].*$/, '') + '#/' + yol;

/** Şeker konfetisi */
export function konfeti(sn = 2.6) {
  if (azHareket()) return; const c = document.createElement('canvas'), x = c.getContext('2d'), o = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, renk = ['#ff86b3', '#ffcf3d', '#3ddc84', '#31a8f5', '#b27bf2', '#ec2438', '#ffffff'];
  c.className = 'konfeti'; c.width = W * o; c.height = H * o; if (c.showPopover) c.popover = 'manual'; document.body.append(c); if (c.showPopover) c.showPopover(); x.scale(o, o);
  const l = Array.from({ length: Math.min(160, W / 7) }, (_, i) => { const sol = i % 2; return { x: sol ? -10 : W + 10, y: H * (.5 + Math.random() * .3), vx: (sol ? 1 : -1) * (4 + Math.random() * 13) * Math.min(1, W / 900 + .35), vy: -9 - Math.random() * 13, b: 5 + Math.random() * 7, a: Math.random() * 7, va: Math.random() * .3 - .15, r: sec(renk), s: i % 3 }; });
  const bas = performance.now(); let once = bas;
  (function kare(t) { const gec = (t - bas) / 1000, k = Math.min(3, (t - once) / 16.7); once = t; x.clearRect(0, 0, W, H); for (const p of l) { p.vy += .36 * k; p.vx *= .985; p.x += p.vx * k; p.y += p.vy * k; p.a += p.va * k; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, Math.min(1, (sn - gec) * 2)); x.fillStyle = p.r; x.beginPath(); if (p.s === 0) x.arc(0, 0, p.b * .7, 0, 7); else if (p.s === 1) x.roundRect(-p.b * 1.1, -p.b * .3, p.b * 2.2, p.b * .6, p.b * .3); else x.roundRect(-p.b * .7, -p.b * .7, p.b * 1.4, p.b * 1.4, p.b * .35); x.fill(); x.restore(); } if (gec < sn && c.isConnected) requestAnimationFrame(kare); else c.remove(); })(bas);
}

/** Üst kattan sarkan krema: yan yana dizilen, dikişsiz bir desen */
export function damla(renk, tohum = 1, sinif = '') {
  let r = tohum * 7919 % 233280; const rast = () => (r = (r * 9301 + 49297) % 233280) / 233280; let d = 'M0 0H600V14', x = 600; while (x > 0) { const w = Math.min(x, x < 70 ? x : 34 + rast() * 40), b = 12 + rast() * 62; d += `q0 ${b.toFixed(0)} ${(-w / 2).toFixed(1)} ${b.toFixed(0)}t${(-w / 2).toFixed(1)} ${(-b).toFixed(0)}`; x -= w; if (x < .6) break; }
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 84" preserveAspectRatio="none"><path d="${d}V0Z" fill="${renk}"/></svg>`; return `<div class="damla ${sinif}" aria-hidden="true" style="background-image:url(&quot;data:image/svg+xml,${encodeURIComponent(s).replace(/'/g, '%27')}&quot;)"></div>`;
}

/** Oyunun arkasındaki kat resmi: bir kez çizilir, hafif bulanık ve hareketsiz (şekerler öne çıksın, telefon yorulmasın) */
export function arkaCiz(el, kat) {
  // ResizeObserver öğeyle birlikte toplanır. Bayram temasında arka plan gizlidir: boyu 0 olur, resim hiç yüklenmez.
  let i; const ciz = () => { if (!i?.complete || !el.clientWidth) return; const o = Math.min(1.5, devicePixelRatio || 1), W = Math.round(innerWidth * o), H = Math.round(innerHeight * o), c = document.createElement('canvas'), k = Math.max(W / 1200, H / 1000) * 1.03; c.width = W; c.height = H; const x = c.getContext('2d'); x.filter = `blur(${(2.2 * o).toFixed(1)}px)`; x.drawImage(i, (W - 1200 * k) / 2, (H - 1000 * k) / 2, 1200 * k, 1000 * k); el.replaceChildren(c); };
  new ResizeObserver(() => { if (!el.clientWidth) return; if (i) return ciz(); i = new Image(); i.onload = ciz; i.src = `assets/img/kat/${kat}.svg?v=19`; }).observe(el);
}
