// Sayfaların ortak küçük parçaları: simge, Nerdy, piksel tablo, bildirim, pencere, paylaşma, konfeti.
import { T } from './dil.js?v=22';
import { D } from './kayit.js?v=22';

export const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const bekle = ms => new Promise(r => setTimeout(r, ms)), sec = l => l[Math.floor(Math.random() * l.length)];
const ortam = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }; export const azHareket = () => ortam.matches || D.ayar.sakin;
const surum = new URL(import.meta.url).search;
/** Temanın küçük resmi: ortak adın yanında durur */
/** Rengi, üstündeki beyaz yazı okunana dek (4,6) koyultur */
export const koyu = r => { let k = [1, 3, 5].map(i => parseInt(r.slice(i, i + 2), 16)); const isik = () => k.reduce((t, v, i) => t + [.2126, .7152, .0722][i] * ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), 0); while (1.05 / (isik() + .05) < 4.6) k = k.map(v => v * .97); return `rgb(${k.map(Math.round).join(' ')})`; };
export const temaIm = (t, b = 24) => `<img class="tema-i" src="assets/img/tema/${t}.svg${surum}" alt="" width="${b}" height="${b}">`;
export const simge = (ad, b = 20) => `<svg class="ico" width="${b}" height="${b}" aria-hidden="true"><use href="assets/img/icons.svg${surum}#${ad}"/></svg>`;
export const nerdy = (hal = 'idle', sinif = '') => `<span class="nerdy ${sinif}" data-anim="${hal}" aria-hidden="true"></span>`;
export const canlandir = k => $$('.nerdy', k).forEach(el => { if (!WN.nerdyKnown(el)) WN.nerdy(el, el.dataset.anim); });
export const sayi = n => Math.round(n).toLocaleString(document.documentElement.lang === 'en' ? 'en-GB' : 'tr-TR');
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
  if (azHareket()) return; const c = document.createElement('canvas'), x = c.getContext('2d'), o = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, renk = ['#f0455a', '#ff9226', '#ffc91f', '#35bf6a', '#3c8dff', '#9a5cf0']; c.className = 'konfeti'; c.width = W * o; c.height = H * o; if (c.showPopover) c.popover = 'manual'; document.body.append(c); if (c.showPopover) c.showPopover(); x.scale(o, o);
  const l = Array.from({ length: Math.min(150, W / 7) }, (_, i) => { const sol = i % 2; return { x: sol ? -10 : W + 10, y: H * (.5 + Math.random() * .3), vx: (sol ? 1 : -1) * (4 + Math.random() * 13) * Math.min(1, W / 900 + .35), vy: -9 - Math.random() * 13, b: 5 + Math.random() * 7, a: Math.random() * 7, va: Math.random() * .3 - .15, r: sec(renk), s: i % 3 }; }), bas = performance.now(); let once = bas;
  (function kare(t) { const gec = (t - bas) / 1000, k = Math.min(3, (t - once) / 16.7); once = t; x.clearRect(0, 0, W, H); for (const p of l) { p.vy += .36 * k; p.vx *= .985; p.x += p.vx * k; p.y += p.vy * k; p.a += p.va * k; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, Math.min(1, (sn - gec) * 2)); x.fillStyle = p.r; x.beginPath(); for (const [a, b] of [[[0, 0]], [[0, 0], [1, 0]], [[0, 0], [1, 0], [0, 1]]][p.s]) x.roundRect((a - .5) * p.b * 1.1, (b - .5) * p.b * 1.1, p.b, p.b, p.b * .22); x.fill(); x.restore(); } if (gec < sn && c.isConnected) requestAnimationFrame(kare); else c.remove(); })(bas);
}

/* ---------- piksel tablo ---------- */
const HARF = 'roygbpw', EMOJI = { r: '🟥', o: '🟧', y: '🟨', g: '🟩', b: '🟦', p: '🟪', w: '⬜', '.': '▫️' };
/** Bölüm resmini kareli deftere boyanmış gibi çizer. hal: 'tam' boyalı, 'iz' kurşun kalem izi */
export function tablo(resim, renk, { hal = 'tam', sinif = '', ad = '' } = {}) {
  const l = resim.split('/'), y = {}, kare = (i, j, g = .045) => `M${i + g} ${j + g}h${1 - 2 * g}v${1 - 2 * g}h-${1 - 2 * g}z`; let alt = '', ust = ''; l.forEach((s, j) => [...s].forEach((c, i) => { if (c === '.') return; y[c] = (y[c] || '') + kare(i, j); alt += `M${i + .045} ${j + .78}h.91v.175h-.91z`; ust += `M${i + .16} ${j + .15}h.4v.13h-.4z`; }));
  return `<svg class="tablo ${hal} ${sinif}" viewBox="0 0 8 8" ${ad ? `role="img" aria-label="${esc(ad)}"` : 'aria-hidden="true"'}>${hal === 'iz' ? `<path class="iz-k" d="${Object.values(y).join('')}"/>` : Object.entries(y).map(([c, d]) => `<path fill="${renk[HARF.indexOf(c)]}"${c === 'w' ? ' stroke="#a9b7d3" stroke-width=".06"' : ''} d="${d}"/>`).join('') + `<path fill="#000" opacity=".17" d="${alt}"/><path fill="#fff" opacity=".5" d="${ust}"/>`}</svg>`;
}
/** Paylaşırken resmi renkli karelerle yazar */
export const emojiTablo = resim => resim.split('/').map(s => [...s].map(c => EMOJI[c]).join('')).filter(s => /[^▫️]/u.test(s.replaceAll('▫️', ''))).join('\n');
/* 5 satırlık blok harfler: logo ve büyük yazılar */
const BLOKHARF = { B: ['110', '101', '110', '101', '110'], L: ['100', '100', '100', '100', '111'], O: ['111', '101', '101', '101', '111'], C: ['111', '100', '100', '100', '111'], K: ['101', '101', '110', '101', '101'], N: ['1001', '1101', '1111', '1011', '1001'], E: ['111', '100', '110', '100', '111'], R: ['110', '101', '110', '101', '101'], D: ['110', '101', '101', '101', '110'] };
/** BLOCK / NERD: kareli kâğıda dizilmiş bloklar, tek tek düşer */
export function logo(renk) {
  const o = []; let n = 0; ['BLOCK', 'NERD'].forEach((s, sat) => { let x = sat ? 2 : 0; [...s].forEach((h, i) => { const b = BLOKHARF[h]; b.forEach((q, y) => [...q].forEach((v, k) => { if (v === '1') o.push([x + k, y + sat * 6, renk[(i * 2 + sat * 3 + (i > 2 ? 1 : 0)) % 6], n]); })); x += b[0].length + 1; n++; }); });
  return `<svg class="logo" viewBox="0 0 20 11.250" role="img" aria-label="BlockNerd">${o.map(([x, y, r, k]) => `<g style="--d:${(k * .07 + (10 - y) * .022).toFixed(3)}s"><rect x="${x + .02}" y="${y + .02}" width=".96" height="1.160" rx=".2" fill="color-mix(in oklab, ${r}, #0b0f33 42%)"/><rect x="${x + .02}" y="${y + .02}" width=".96" height=".96" rx=".2" fill="${r}"/><rect x="${x + .16}" y="${y + .13}" width=".42" height=".15" rx=".07" fill="#fff" opacity=".6"/></g>`).join('')}</svg>`;
}
