// Tarayıcı denemesi: gerçek sayfada, gerçek sahneyle oynar. Konsolda:  s = await import('./test/surucu.js')
export const w = ms => new Promise(r => setTimeout(r, ms));
export const hatalar = []; addEventListener('error', e => hatalar.push(e.message)); addEventListener('unhandledrejection', e => hatalar.push(String(e.reason?.stack || e.reason))); const ce = console.error; console.error = (...a) => { hatalar.push(a.join(' ')); ce(...a); };
const { enIyiHamle } = await import('../assets/js/motor.js?v=16');
export const git = async y => { location.hash = '#/' + y; await w(500); };
export const kapat = v => { const d = document.querySelector('dialog[open]'); const b = d && (v ? d.querySelector(`[data-kapat="${v}"]`) : d.querySelector('[data-kapat]')); b?.click(); return !!b; };
export async function hazir(sn = 20) { for (let i = 0; i < sn * 10; i++) { if (document.querySelector('dialog.tanit')) kapat(); if (WN.oyun && !WN.oyun.bitti && !WN.oyun.s.mesgul) return true; await w(100); } return false; }
/** Fareyle kaydırma gibi: tepsiye pointer olayları gönderir */
export function kaydir(a, b) { const { s, m } = WN.oyun, r = s.kutu.getBoundingClientRect(), k = c => [r.left + s.k + (c % m.w + .5) * s.s, r.top + s.k + ((c / m.w | 0) + .5) * s.s], [x, y] = k(a), [x2, y2] = k(b), o = (t, X, Y) => s.kutu.dispatchEvent(new PointerEvent(t, { pointerId: 7, clientX: X, clientY: Y, bubbles: true, pointerType: 'mouse', button: 0 })); o('pointerdown', x, y); if (a !== b) { o('pointermove', (x * 2 + x2) / 3, (y * 2 + y2) / 3); o('pointermove', x2, y2); } o('pointerup', x2, y2); }
/** Bölümü bilgisayar oyuncuyla sonuna kadar oyna; hız: sahnenin saat çarpanı */
export async function oyna({ hiz = 4, en = 60 } = {}) {
  if (!await hazir()) return 'başlamadı'; let i = 0; for (; i < en && !WN.oyun.bitti; i++) { const { m, s } = WN.oyun, h = enIyiHamle(m, Math.random, 0); if (!h) return 'hamle yok'; kaydir(h[0], h[1]); s.hiz = hiz; for (let k = 0; k < 600 && (WN.oyun.s.mesgul || k < 2); k++) { await w(20); s.hiz = hiz; } }
  for (let k = 0; k < 900 && !document.querySelector('dialog.son, .gun-kart'); k++) { await w(30); if (WN.oyun.s) WN.oyun.s.hiz = Math.max(WN.oyun.s.hiz, hiz); } return { hamle: i, durum: WN.oyun.m.durum, puan: WN.oyun.m.puan, sapma: WN.oyun.s.sapma || 0, baslik: document.querySelector('dialog.son h2, .gun-kart h1')?.textContent };
}
/** Yatay taşma var mı */
export const tasma = () => { const g = document.documentElement.clientWidth, l = []; if (document.documentElement.scrollWidth > g + 1) for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (r.width && r.right > g + 1 && !e.closest('.kat-serit, .tuval, svg')) l.push((e.className?.baseVal ?? e.className) + ' ' + Math.round(r.right)); } return l.slice(0, 5); };
