// Sayfaların ortak küçük parçaları: simge, eşya çizimleri, bildirim, pencere, paylaşma, konfeti.
import { T } from './dil.js?v=23'; import { D } from './kayit.js?v=23';
export const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const bekle = ms => new Promise(r => setTimeout(r, ms)), sec = l => l[Math.floor(Math.random() * l.length)];
const ortam = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }; export const azHareket = () => ortam.matches || D.ayar.sakin;
export const dokunmatik = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const surum = new URL(import.meta.url).search;
export const simge = (ad, b = 20) => `<svg class="ico" width="${b}" height="${b}" aria-hidden="true"><use href="assets/img/icons.svg${surum}#${ad}"/></svg>`;
export const sayi = n => Math.floor(n).toLocaleString(document.documentElement.lang === 'en' ? 'en-GB' : 'tr-TR');
/** Dar menüde büyük sayı kısalır: 123.456 -> 123 B, 1.234.567 -> 1,2 Mn */
export const kisaSayi = n => { const en = document.documentElement.lang === 'en', m = n >= 1e6; return n < 1e5 ? sayi(n) : (m ? Math.floor(n / 1e5) / 10 : Math.floor(n / 1e3)).toLocaleString(en ? 'en-GB' : 'tr-TR') + (en ? (m ? 'M' : 'K') : m ? ' Mn' : ' B'); };
export const sure = s => (Math.round(s * 10) / 10).toLocaleString(document.documentElement.lang === 'en' ? 'en-GB' : 'tr-TR');

/* Oyundaki eşyaların düz çizimleri (48 x 48) */
const SUSAM = [[13, 16, 30], [22, 10, 80], [33, 13, 120], [38, 23, 10], [36, 33, 60], [26, 38, 100], [15, 34, 20], [10, 25, 70]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="1.1" transform="rotate(${a} ${x} ${y})" fill="#ffe9bd"/>`).join('');
const CIZIM = {
  simit: `<circle cx="24" cy="25" r="15" fill="none" stroke="#8f4d0e" stroke-width="12"/><circle cx="24" cy="23.500" r="15" fill="none" stroke="#d98a2b" stroke-width="11"/><path d="M12 15A15 15 0 0 1 30 10" fill="none" stroke="#f6bd63" stroke-width="3" stroke-linecap="round"/>${SUSAM}`,
  miknatis: '<path d="M8 6V24A16 16 0 0 0 40 24V6H29V24A5 5 0 0 1 19 24V6Z" fill="#e03a26"/><path d="M8 6H19V15H8ZM29 6H40V15H29Z" fill="#eef3fa"/><path d="M12 19V25A12 12 0 0 0 17 34" fill="none" stroke="#ff9a8a" stroke-width="3" stroke-linecap="round"/><path d="M13 45l-3-5M24 47v-5M35 45l3-5" stroke="#7fe0ff" stroke-width="3" stroke-linecap="round"/>',
  zipzip: '<path d="M7 8H20L23 15L38 19Q43 21 43 28H7Z" fill="#2f9ed8"/><path d="M7 8H20L22 13H7Z" fill="#ffcf3d"/><path d="M5 26H44V31H5Z" fill="#fff"/><path d="M14 33l20 3.500-20 3.500 20 3.500" fill="none" stroke="#c3cede" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>',
  cift: '<g fill="#fff" stroke="#e0a014" stroke-width="4"><circle cx="13" cy="19" r="9.500"/><circle cx="35" cy="19" r="9.500"/></g><path d="M22 18q2-2 4 0" stroke="#e0a014" stroke-width="4" fill="none"/><text x="24" y="45" text-anchor="middle" font-size="17" fill="#ffcf3d" stroke="#17203a" stroke-width="4" paint-order="stroke" style="font-family:var(--bf)">×2</text>',
  baret: '<path d="M7 31A17 17 0 0 1 41 31Z" fill="#ffc93c"/><path d="M20 15Q24 11 28 15V31H20Z" fill="#ffe08a"/><path d="M3 30H45Q46 37 42 37H6Q2 37 3 30Z" fill="#e0a014"/><path d="M11 27A14 14 0 0 1 17 18" fill="none" stroke="#fff3c4" stroke-width="3" stroke-linecap="round"/>',
  marti: '<path d="M24 24Q13 8 2 15Q11 17 17 29ZM24 24Q35 8 46 15Q37 17 31 29Z" fill="#c9d4e2"/><ellipse cx="24" cy="29" rx="9" ry="10" fill="#fff"/><circle cx="24" cy="19" r="7.500" fill="#fff"/><g fill="#fff" stroke="#15161a" stroke-width="1.800"><circle cx="20.500" cy="18.500" r="3.600"/><circle cx="27.500" cy="18.500" r="3.600"/></g><circle cx="21" cy="19" r="1.500" fill="#15161a"/><circle cx="27" cy="19" r="1.500" fill="#15161a"/><path d="M21 23.500H27L24 28Z" fill="#ff9a1f"/>',
  kitap: '<path d="M4 9Q14 6 24 12Q34 6 44 9V38Q34 35 24 41Q14 35 4 38Z" fill="#7a1f3d"/><path d="M7 11Q15 9 23 14V37Q15 33 7 35ZM41 11Q33 9 25 14V37Q33 33 41 35Z" fill="#fff3dc"/><g fill="#fff" stroke="#e0a014" stroke-width="2"><circle cx="16" cy="20" r="5"/><circle cx="32" cy="20" r="5"/></g><circle cx="17" cy="21" r="2" fill="#15161a"/><circle cx="31" cy="21" r="2" fill="#15161a"/><path d="M10 12l9 4M38 12l-9 4" stroke="#7a1f3d" stroke-width="2.600" stroke-linecap="round"/><path d="M16 29H32L30 33L28 29.500L26 33L24 29.500L22 33L20 29.500L18 33Z" fill="#7a1f3d"/>',
};
export const cizim = (ad, sinif = '') => `<svg class="esya ${sinif}" viewBox="0 0 48 48" aria-hidden="true">${CIZIM[ad]}</svg>`;
export const simit = (n, yaz = sayi) => `<span class="simitli">${cizim('simit')}${yaz(n)}</span>`;

let bEl = null, bS = 0;
export function bildir(yazi, ms = 2400) { if (!bEl) { bEl = document.createElement('div'); bEl.className = 'bildirim'; bEl.setAttribute('role', 'status'); if (bEl.showPopover) bEl.popover = 'manual'; document.body.append(bEl); } if (bEl.showPopover) { if (bEl.matches(':popover-open')) bEl.hidePopover(); bEl.showPopover(); } bEl.innerHTML = yazi; void bEl.offsetWidth; bEl.classList.add('var'); clearTimeout(bS); bS = setTimeout(() => { bEl.classList.remove('var'); bS = setTimeout(() => { if (bEl.showPopover && bEl.matches(':popover-open')) bEl.hidePopover(); }, 280); }, ms); }
/** İçeriği verilen pencereyi açar. data-kapat taşıyan düğme kapatır, değeri söz olarak döner */
export function pencere(html, { sinif = '', ad = '', kilit = false } = {}) {
  const d = document.createElement('dialog'); d.className = 'pencere ' + sinif; if (ad) d.setAttribute('aria-label', ad); d.innerHTML = `${kilit ? '' : `<button type="button" class="pencere-x" data-kapat="" aria-label="${T('Kapat', 'Close')}">${simge('close', 18)}</button>`}${html}`; document.body.append(d); d.showModal();
  const soz = new Promise(ok => { if (kilit) d.addEventListener('cancel', e => e.preventDefault()); d.addEventListener('click', e => { const b = e.target.closest('[data-kapat]'); if (b) { d.returnValue = b.dataset.kapat; d.close(); } else if (e.target === d && !kilit) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } }); d.addEventListener('close', () => { ok(d.returnValue || ''); d.remove(); }); });
  return { d, soz, kapat: v => { d.returnValue = v || ''; d.close(); } };
}
export const sor = async (baslik, yazi, evet, { hayir = T('Vazgeç', 'Cancel') } = {}) => await pencere(`<h2>${esc(baslik)}</h2>${yazi ? `<p>${esc(yazi)}</p>` : ''}<div class="pencere-alt"><button type="button" class="dug" data-kapat="">${esc(hayir)}</button><button type="button" class="dug ana" data-kapat="evet">${esc(evet)}</button></div>`, { ad: baslik }).soz === 'evet';
export async function kopyala(yazi, oldu = T('Kopyalandı', 'Copied')) { try { await navigator.clipboard.writeText(yazi); bildir(oldu); } catch { pencere(`<h2>${T('Kopyala', 'Copy')}</h2><textarea readonly rows="5">${esc(yazi)}</textarea>`); } }
/** Paylaşırsa ya da kopyalarsa true döner */
export async function paylas(yazi, oldu) { if (navigator.share && dokunmatik()) { try { await navigator.share({ text: yazi }); return true; } catch (e) { if (e.name === 'AbortError') return false; } } await kopyala(yazi, oldu); return true; }
export const adresi = yol => location.href.replace(/[#?].*$/, '') + '#/' + yol;
export function konfeti(sn = 2.4) {
  if (azHareket()) return; const c = document.createElement('canvas'), x = c.getContext('2d'), o = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, renk = ['#ff7a1c', '#1746c7', '#e03a26', '#ffc93c', '#2fa36b', '#fff8e6']; c.className = 'konfeti'; c.width = W * o; c.height = H * o; document.body.append(c); x.scale(o, o);
  const l = Array.from({ length: Math.min(130, W / 7) }, (_, i) => ({ x: Math.random() * W, y: -20 - Math.random() * H * .5, vx: Math.random() * 2 - 1, vy: 2 + Math.random() * 3, b: 5 + Math.random() * 7, a: Math.random() * 7, va: Math.random() * .3 - .15, r: sec(renk), s: i % 3 })), bas = performance.now(); let once = bas;
  (function kare(t) { const gec = (t - bas) / 1000, k = Math.min(3, (t - once) / 16.7); once = t; x.clearRect(0, 0, W, H); for (const p of l) { p.vy += .06 * k; p.x += (p.vx + Math.sin(gec * 4 + p.b) * .8) * k; p.y += p.vy * k; p.a += p.va * k; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, Math.min(1, (sn - gec) * 2)); x.fillStyle = p.r; x.beginPath(); if (p.s === 0) { x.arc(0, 0, p.b * .6, 0, 7); x.arc(0, 0, p.b * .28, 0, 7, true); } else if (p.s === 1) x.rect(-p.b, -p.b * .3, p.b * 2, p.b * .6); else { x.moveTo(-p.b * .6, -p.b * .6); x.lineTo(p.b * .7, 0); x.lineTo(-p.b * .6, p.b * .6); } x.fill(); x.restore(); } if (gec < sn && c.isConnected) requestAnimationFrame(kare); else c.remove(); })(bas);
}
