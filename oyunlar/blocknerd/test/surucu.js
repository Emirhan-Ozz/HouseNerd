// Tarayıcı içi deneme sürücüsü. Oyunda konsoldan: await import('/oyunlar/blocknerd/test/surucu.js'); sonra await surucu.oyna(20), await surucu.bolum(12) ya da await surucu.hepsi()
import { Bot } from '../assets/js/motor.js?v=13'; import { TEMALAR } from '../assets/js/dunya-ad.js?v=13'; import { D, sakla } from '../assets/js/kayit.js?v=13';
const bek = ms => new Promise(r => setTimeout(r, ms));
const hazir = async () => { for (let i = 0; i < 60 && !window.__bn; i++) await bek(100); return window.__bn; };
/** Açık oyunda bilgisayar oyuncuya n hamle yaptırır */
async function oyna(n = 10, ara = 60, bot = {}) { const o = await hazir(), b = new Bot(o.g, { en: 6, ...bot }); for (let i = 0; i < n && !o.g.bitti && window.__bn === o; i++) { const h = b.hamle(); if (!h) break; o.oynat(h); await bek(ara); } return { hamle: o.g.hamle, puan: o.g.puan, bitti: o.g.bitti, hedef: o.g.durum().map(q => `${q.tur} ${q.var}/${q.tam}`).join(', ') }; }
/** Bir bölümü açar, kazanana kadar dener ve sonucu bekler */
async function bolum(no, ara = 20) { for (let k = 0; k < 6; k++) { location.hash = '#/'; await bek(200); location.hash = '#/oyna/' + no; await bek(700); (await hazir()); document.querySelector('dialog.yeni [data-kapat]')?.click(); await bek(1100); document.querySelector('dialog.yeni [data-kapat]')?.click(); const s = await oyna(220, ara); if (s.bitti === 'kazandi') { await bek(2600); return { no, deneme: k + 1, ...s, pencere: document.querySelector('dialog.sonuc h2')?.textContent }; } await bek(1400); document.querySelector('dialog [data-kapat="son"]')?.click(); await bek(300); } return { no, olmadi: true }; }
/** sn saniye boyunca kare aralıklarını ölçer */
async function hiz(sn = 3) { const a = []; let o = performance.now(); const son = o + sn * 1000; await new Promise(r => { const f = t => { a.push(t - o); o = t; t < son ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); a.shift(); a.sort((x, y) => x - y); return `${a[a.length >> 1].toFixed(1)} / ${a[Math.floor(a.length * .98)].toFixed(1)} ms`; }
let sm; const simgeler = async () => sm ||= new Set([...(await (await fetch('assets/img/icons.svg')).text()).matchAll(/id="([^"]+)"/g), ...(await (await fetch('assets/img/simge.svg')).text()).matchAll(/id="([^"]+)"/g)].map(q => q[1]));
async function bak(h, hata) {
  const TR = /[çğışÇĞİŞ]/, en = document.documentElement.lang === 'en'; if (document.documentElement.scrollWidth > innerWidth + 1) hata.push(h + ': yana taşma ' + document.documentElement.scrollWidth); for (const i of document.images) if (i.complete && !i.naturalWidth) hata.push(h + ': resim yok ' + i.src); for (const u of document.querySelectorAll('main use, header use, dialog use')) { const k = u.getAttribute('href').split('#')[1]; if (!(await simgeler()).has(k)) hata.push(h + ': simge yok ' + k); }
  if (en) { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (TR.test(n.data) && n.data.trim() !== 'Türkçe' && !n.parentElement.closest('script,style,noscript')) hata.push(h + ': çevrilmemiş ' + n.data.trim().slice(0, 50)); } for (const b of document.querySelectorAll('button, a')) if (b.offsetParent && !(b.textContent.trim() || b.getAttribute('aria-label') || b.getAttribute('aria-labelledby') || b.title)) hata.push(h + ': adsız düğme ' + b.className);
  for (const e of document.querySelectorAll('main b, main small, main h1, main h2, main .dug, dialog .dug')) if (e.offsetParent && e.scrollWidth > e.clientWidth + 3 && getComputedStyle(e).display !== 'inline' && getComputedStyle(e).overflow !== 'hidden') hata.push(h + ': sığmayan yazı ' + e.textContent.trim().slice(0, 40));
}
/** Her sayfayı açar: taşma, eksik resim, çevrilmemiş metin ve yakalanmamış hata arar */
async function hepsi() {
  const hata = [], y = e => hata.push('hata: ' + (e.message || e.reason)); addEventListener('error', y); addEventListener('unhandledrejection', y); const ce = console.error; console.error = (...a) => { hata.push('konsol: ' + a.map(q => q?.message || q).join(' ')); ce(...a); };
  for (const h of ['', ...TEMALAR.map(t => 'album/' + t), 'sonsuz', 'gunluk', 'skorlar', 'skorlar/sayi', 'skorlar/rozet', 'oyna/1', 'oyna/sonsuz/aqua']) { location.hash = '#/' + h; await bek(650); await bak(h, hata); } document.querySelector('[data-mola]')?.click(); await bek(300); await bak('mola', hata); document.querySelector('dialog [data-kapat="ayar"]')?.click(); await bek(300); await bak('ayarlar', hata); document.querySelector('dialog .pencere-x')?.click(); await bek(200);
  removeEventListener('error', y); removeEventListener('unhandledrejection', y); console.error = ce; location.hash = '#/'; return [...new Set(hata)];
}
/** Her dünyada kısa bir sonsuz oyun: hata ve en yavaş kare */
async function dunyalar(sn = 1.2) { const o = {}; for (const d of TEMALAR) { D.yarim = null; location.hash = '#/oyna/sonsuz/' + d; await bek(900); oyna(14, 90); o[d] = await hiz(sn); await bek(300); } D.yarim = null; sakla(); location.hash = '#/'; return o; }
/** Deneme için bölümleri bitmiş sayar */
const ac = (n, y = 3) => { for (let i = 1; i <= n; i++) D.bolum[i] ||= { y: 1 + i % 3, p: 500, h: 20 }; sakla(); return n; };
window.surucu = { oyna, bolum, hiz, hepsi, dunyalar, ac, D, sakla };
