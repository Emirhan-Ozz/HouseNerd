// Tarayıcı içi deneme sürücüsü. Oyunda konsoldan: await import('/oyunlar/fastnerd/test/surucu.js'); sonra surucu.bagla() ya da await surucu.hepsi()
import { Bot, Motor, DUNYALAR } from '../assets/js/motor.js?v=10';
const bek = ms => new Promise(r => setTimeout(r, ms));
/** Bilgisayar sürücüyü açık oyuna bağlar; saniye kadar da ileri sarar. olmez: hep kalkanlı gider */
function bagla(saniye = 0, olmez = true, bot = {}) {
  const m = window.__fn.m, b = new Bot(m, { nitro: true, ...bot }); m.adim = dt => { b.adim(dt); Motor.prototype.adim.call(m, dt); if (olmez) m.kalkan = Math.max(m.kalkan, 1); };
  for (let i = 0; i < saniye * 120 && !m.bitti; i++) { m.adim(1 / 120); m.olay.length = 0; } window.__fn.s.k.ilk = undefined; return m;
}
const birak = () => { delete window.__fn.m.adim; window.__fn.m.kalkan = 0; };
/** sn saniye boyunca kare aralıklarını ölçer */
async function hiz(sn = 4) { const a = []; let o = performance.now(); const son = o + sn * 1000; await new Promise(r => { const f = t => { a.push(t - o); o = t; t < son ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); a.shift(); a.sort((x, y) => x - y); return { kare: a.length, orta: +a[a.length >> 1].toFixed(1), yavas: +a[Math.floor(a.length * .98)].toFixed(1), kalite: window.__fn.s.kalite, en: window.__fn.s.c.w }; }
/** Her sayfayı açar: taşma, eksik resim, çevrilmemiş metin ve yakalanmamış hata arar */
async function hepsi() {
  const hata = [], TR = /[çğışÇĞİŞ]/, en = document.documentElement.lang === 'en'; const y = e => hata.push('hata: ' + (e.message || e.reason)); addEventListener('error', y); addEventListener('unhandledrejection', y);
  for (const h of ['', 'garaj', 'garaj/nerdonot', 'gunluk', 'skorlar', 'skorlar/sayi', 'skorlar/defter', 'sur/sonsuz', 'sur/ters', 'sur/tur', 'sur/sure']) {
    location.hash = '#/' + h; await bek(900); if (document.documentElement.scrollWidth > innerWidth + 1) hata.push(h + ': yana taşma ' + document.documentElement.scrollWidth);
    for (const i of document.images) if (i.complete && !i.naturalWidth) hata.push(h + ': resim yok ' + i.src); for (const u of document.querySelectorAll('main use, header use')) { const k = u.getAttribute('href').split('#')[1]; if (!(await simgeler()).has(k)) hata.push(h + ': simge yok ' + k); }
    if (en) { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (TR.test(n.data) && !n.parentElement.closest('script,style,noscript')) hata.push(h + ': çevrilmemiş ' + n.data.trim().slice(0, 50)); }
    for (const b of document.querySelectorAll('button, a')) if (b.offsetParent && !(b.textContent.trim() || b.getAttribute('aria-label') || b.title)) hata.push(h + ': adsız düğme ' + b.className);
  }
  removeEventListener('error', y); removeEventListener('unhandledrejection', y); location.hash = '#/'; return [...new Set(hata)];
}
let sm; const simgeler = async () => sm ||= new Set([...(await (await fetch('assets/img/icons.svg')).text()).matchAll(/id="([^"]+)"/g), ...(await (await fetch('assets/img/simge.svg')).text()).matchAll(/id="([^"]+)"/g)].map(q => q[1]));
/** Her dünyada kısa bir sürüş: hata ve en yavaş kare */
async function dunyalar(sn = 1.2) { const { D } = await import('../assets/js/kayit.js?v=10'), o = {}, eski = D.secim.dunya; for (const d of DUNYALAR) { D.secim.dunya = d; location.hash = '#/'; await bek(120); location.hash = '#/sur/sonsuz'; await bek(1100); bagla(12); o[d] = Object.values(await hiz(sn)).join(' '); } D.secim.dunya = eski; location.hash = '#/'; return o; }
window.surucu = { bagla, birak, hiz, hepsi, dunyalar, bek };
