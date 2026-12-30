// Nerdy sahnenin içinde: arada bir kartın arkasından bakar, piyon iterek ya da ata binip geçer, kalenin içinden çıkar, balonla süzülür.
// Sayfanın arkasında çizilir, kartlar hep önünde kalır; o an sahnenin görünen boş yerine göre ne yapacağını seçer.
// Oyun sürerken, pencere açıkken, az harekette ve "Nerdy sayfada gezinsin" kapalıyken çıkmaz.
import { nerdy, canlandir, bekle, sec } from './parca.js?v=33';
import { tasSvg } from './taslar.js?v=33';

const kok = document.documentElement, rnd = (a, b) => a + Math.random() * (b - a), HUCRE = 44;
const TAHTALI = '#main :is(.bulmaca, .analiz, .kur)', KART = '#main :is(.card, .panel, .tahta, .ders, .sayi, .basarim, .oyun-satir)';
let C = null, kat = null, simdiki = null;

/* ---------- sahnenin neresi boş ---------- */

const zeminli = e => { const s = getComputedStyle(e); return s.backgroundImage !== 'none' || !/^(transparent|rgba\(.*, 0\))$/.test(s.backgroundColor); };
/** O noktada kart, tahta (zemini ::before ile çizilir), yazı ya da düğme yoksa sahne görünüyordur */
function bosMu(x, y) {
  let e = document.elementFromPoint(x, y); if (!e) return false;
  if (e.closest('svg, img, canvas, button, input, .nerdy, .tahta, .card') || [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) return false;
  for (; e && e !== document.body && e !== kok; e = e.parentElement) if (zeminli(e)) return false;
  return true;
}
function harita() {
  const a = kat.getBoundingClientRect(), n = Math.floor(a.width / HUCRE), m = Math.floor(a.height / HUCRE);
  const h = Array.from({ length: m }, (_, j) => Array.from({ length: n }, (_, i) => bosMu(a.left + (i + .5) * HUCRE, a.top + (j + .5) * HUCRE)));
  /** Kutunun (kata göre px) ne kadarı boş, 0-1 */
  const bos = (x, y, w, b) => { let t = 0, k = 0; for (let j = Math.max(0, Math.floor(y / HUCRE)); j < Math.min(m, Math.ceil((y + b) / HUCRE)); j++) for (let i = Math.max(0, Math.floor(x / HUCRE)); i < Math.min(n, Math.ceil((x + w) / HUCRE)); i++) { t++; k += h[j][i]; } return t ? k / t : 0; };
  return { a, bos, en: a.width, boy: a.height };
}

/* ---------- yaptıkları ---------- */

const oynat = (e, k, o) => { const a = e.animate(k, { fill: 'forwards', easing: 'linear', ...o }); return a.finished.catch(() => { }); };
function kur(sinif, ic) { const d = document.createElement('div'); d.className = 'an ' + sinif; d.innerHTML = ic; kat.append(d); canlandir(d); simdiki = d; return { d, n: d.querySelector('.nerdy') }; }
const boyut = () => (kat.clientWidth < 700 ? 84 : 128);

/** Sahnenin önünden geçer: yürüyerek, piyon iterek ya da at sırtında */
async function gec(h, bicim) {
  const b = boyut() * (bicim === 'at' ? .8 : 1), yon = Math.random() < .5 ? 1 : -1, en = b * (bicim === 'yuru' ? 1 : 1.7), hiz = (bicim === 'at' ? 150 : 74) * (b / 128);
  const { d, n } = kur('an-gec an-' + bicim, bicim === 'yuru' ? nerdy('walk') : bicim === 'at' ? `<span class="an-sicra">${nerdy('cheer')}<i class="an-tas">${tasSvg('wN')}</i></span>` : `${nerdy('walk')}<i class="an-tas">${tasSvg('wP')}</i>`);
  d.style.setProperty('--b', b + 'px'); d.classList.toggle('sola', yon < 0); WN.nerdyFace(n, yon);
  const bas = yon > 0 ? -en : h.en, son = yon > 0 ? h.en : -en, tr = x => `translateX(${Math.round(x)}px)`; let x = bas;
  const git = async y => { const sn = Math.abs(y - x) / hiz; await oynat(d, [{ transform: tr(x) }, { transform: tr(y) }], { duration: sn * 1000 }); x = y; };
  // Yolun boş bir yerinde durup bir şey yapar
  const durak = bicim === 'yuru' ? Array.from({ length: 8 }, () => rnd(.15, .8) * h.en).find(q => h.bos(q, h.boy - b * 1.1, b, b) > .9) : undefined;
  if (durak !== undefined) {
    await git(durak); if (!d.isConnected) return; WN.nerdyFace(n, 1); WN.nerdy(n, sec(['wave', 'juggle', 'dance', 'read', 'think'])); if (Math.random() < .4) WN.nerdySay(n, C.laf(), 4200);
    await bekle(rnd(4200, 6500)); if (!d.isConnected) return; WN.nerdyFace(n, yon); WN.nerdy(n, 'walk');
  }
  await git(son);
}
/** Aşağıdan bir kale yükselir, içinden Nerdy çıkar */
async function kale(h, x) {
  const b = boyut(), { d, n } = kur('an-kale', `<span class="an-cik">${nerdy('peek')}</span><i class="an-tas">${tasSvg('wR')}</i>`), c = d.querySelector('.an-cik'); d.style.setProperty('--b', b + 'px'); d.style.left = Math.round(x) + 'px';
  await oynat(d, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.2, .9, .3, 1.15)' });
  for (let i = 0; i < 2 && d.isConnected; i++) {
    await oynat(c, [{ transform: 'translateY(75%)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2, .9, .3, 1.3)' });
    WN.nerdy(n, i ? 'wave' : 'peek'); if (i && Math.random() < .5) WN.nerdySay(n, C.laf(), 3600); await bekle(i ? 4200 : 1900); if (!d.isConnected) return;
    await oynat(c, [{ transform: 'none' }, { transform: 'translateY(75%)' }], { duration: 260, easing: 'ease-in' }); await bekle(700);
  }
  await oynat(d, [{ transform: 'none' }, { transform: 'translateY(105%)' }], { duration: 700, easing: 'ease-in' });
}
/** Balonla aşağıdan yukarı süzülür */
async function balon(h, x) {
  const b = boyut(), { d } = kur('an-balon', `<span class="an-salla"><svg viewBox="0 0 80 150" aria-hidden="true"><path d="M40 84Q46 110 40 150" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M40 2C62 2 74 18 74 37C74 58 55 76 40 82C25 76 6 58 6 37C6 18 18 2 40 2Z" fill="var(--accent)"/><path d="M34 88 40 80 46 88Z" fill="var(--accent)"/><path d="M20 30C21 19 28 13 36 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/></svg>${nerdy('wave')}</span>`); d.style.setProperty('--b', b + 'px'); d.style.left = Math.round(x) + 'px';
  await oynat(d, [{ transform: `translateY(${h.boy}px)` }, { transform: `translate(${Math.round(rnd(-40, 40))}px, ${-b * 2.4}px)` }], { duration: (h.boy + b * 2.4) / 62 * 1000 });
}
/** Kartın üstünden ya da yanından başını uzatır */
async function bak(h, y) {
  const b = boyut(), { d, n } = kur('an-bak', nerdy('peek')); d.style.setProperty('--b', b + 'px'); d.style.left = y.x + 'px'; d.style.top = y.y + 'px';
  await oynat(d, [{ transform: y.gizli }, { transform: y.acik }], { duration: 620, easing: 'cubic-bezier(.2, .9, .3, 1.2)' });
  await bekle(rnd(1500, 2600)); if (!d.isConnected) return; if (y.dik && Math.random() < .35) WN.nerdySay(n, C.laf(), 3800); else WN.nerdy(n, sec(['wave', 'peek', 'laugh'])); await bekle(rnd(3000, 5200));
  await oynat(d, [{ transform: y.acik }, { transform: y.gizli }], { duration: 420, easing: 'ease-in' });
}
/** Yanında ya da üstünde boş yer olan kartlar */
function bakacakYer(h) {
  const b = boyut(), l = [];
  for (const k of document.querySelectorAll(KART)) {
    const r = k.getBoundingClientRect(), sol = r.left - h.a.left, sag = r.right - h.a.left, ust = r.top - h.a.top; if (r.width < b * 1.3 || r.height < b * .9 || r.bottom < 40 || r.top > h.boy) continue;
    for (let i = 0; i < 3; i++) {
      const x = sol + rnd(.1, .9) * (r.width - b), y = ust + rnd(.15, .85) * (r.height - b);
      if (ust > b * .6 && h.bos(x, ust - b * .62, b, b * .5) === 1) l.push({ x, y: ust - b * .62, gizli: 'translateY(70%)', acik: 'none', dik: true });
      if (y > 0 && y + b < h.boy && h.en - sag > b * .55 && h.bos(sag + 4, y, b * .5, b) === 1) l.push({ x: sag - b * .42, y, gizli: 'translateX(-70%) rotate(0deg)', acik: 'rotate(16deg)' });
      if (y > 0 && y + b < h.boy && sol > b * .55 && h.bos(sol - b * .52, y, b * .5, b) === 1) l.push({ x: sol - b * .58, y, gizli: 'translateX(70%) rotate(0deg)', acik: 'rotate(-16deg)' });
    }
  }
  return l;
}

/* ---------- ne zaman, hangisi ---------- */

const uygun = () => C.acik() && !document.hidden && !C.sakin() && !C.mesgul() && !kok.classList.contains('dinlen') && !document.querySelector('dialog[open]');
export function secenekler() {
  const h = harita(), b = boyut(), l = [], yer = (gen, boy) => Array.from({ length: 14 }, () => rnd(8, h.en - gen - 8)).find(x => h.bos(x, h.boy - boy, gen, boy) > .92);
  const bant = h.bos(0, h.boy - b, h.en, b), tahtali = !!document.querySelector(TAHTALI), gorunen = s => [...document.querySelectorAll(s)].some(e => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
  if (!tahtali && !gorunen('.ek-gezer') && bant > .45) for (const x of ['yuru', 'piyon', 'at']) l.push([x, () => gec(h, x)]);
  const kx = yer(b * 1.05, b * 1.7); if (kx !== undefined) l.push(['kale', () => kale(h, kx)]);
  const bx = tahtali ? undefined : Array.from({ length: 10 }, () => rnd(20, h.en - b - 20)).find(x => h.bos(x, 0, b, h.boy) > .55); if (bx !== undefined) l.push(['balon', () => balon(h, bx)]);
  const bl = gorunen('.ek-raf') ? [] : bakacakYer(h); if (bl.length) l.push(['bak', () => bak(h, sec(bl))]);
  return l;
}
export function topla() { const d = simdiki; simdiki = null; if (!d) return; const a = d.animate([{ opacity: getComputedStyle(d).opacity }, { opacity: 0 }], { duration: 220 }); a.finished.catch(() => { }).then(() => d.remove()); }
/** Bir kez çıkar; ad verilirse o biçimde. Boş yer yoksa false */
export async function cik(ad) {
  if (simdiki) return false; const l = secenekler().filter(x => !ad || x[0] === ad), y = l.length && sec(l.filter(x => x[0] !== C.onceki).length ? l.filter(x => x[0] !== C.onceki) : l); if (!y) return false;
  C.onceki = y[0]; const is = y[1](), d = simdiki; await is; if (simdiki === d) simdiki = null; d?.remove(); return y[0];
}

/** c: { acik(), sakin(), mesgul(), laf(), durt(nerdy) } */
export async function arkaNerdyKur(c) {
  C = c; kat = document.createElement('div'); kat.className = 'arka-n ek-kalir'; kat.setAttribute('aria-hidden', 'true'); document.querySelector('.zerre').after(kat);
  // Sayfanın arkasında olduğu için tıklama ona ulaşmaz: boş yere tıklanınca üstünde miyiz diye bakılır
  document.addEventListener('click', e => { const n = simdiki?.querySelector('.nerdy'), r = n?.getBoundingClientRect(); if (r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom && bosMu(e.clientX, e.clientY)) C.durt(n); });
  addEventListener('hashchange', topla); setInterval(() => { if (simdiki && !uygun()) topla(); }, 400);
  await bekle(rnd(4000, 8000));
  for (;;) { if (uygun()) await cik(); await bekle(kok.classList.contains('yalniz-tema') ? rnd(2500, 5000) : rnd(13000, 28000)); }
}
