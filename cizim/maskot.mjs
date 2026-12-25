// Portalın maskotu: çatı şapkalı, elinde her oyun için bir anahtarla Nerdy; yanında öbür oyunların Nerdy'leri, FightNerd'inki sağ tepede uçar, TennisNerd'inki sol tepede smaç vurur. Sayfanın en üstünde, tabelanın üstünde durur.
// Ayaklar çizimin alt kenarındadır. Işık çizginin dışına taşar (svg overflow: visible). Önek: mk- (karakterlerin önekleri m1..m9)
// Yeni oyun: KISI ve kisiDefs'ini içe al, M listesine (önek, kat, yer, boy) ve DEMET'e bir renk ekle; .m*-nefes, .m*-kol, .m*-kapak satırlarına önekini yaz.
import { save, many, n, rect, circ, ell, path, line, g, at, lin, rad, dark, lite } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
import { KISI as SAH, kisiDefs as d1 } from './chessnerd.mjs';
import { SEKERCI, kisiDefs as d2 } from './candynerd.mjs';
import { KISI as TATIL, kisiDefs as d3 } from './noworrynerd.mjs';
import { KISI as TOP, kisiDefs as d4 } from './ballnerd.mjs';
import { KISI as PILOT, kisiDefs as d5 } from './fastnerd.mjs';
import { KISI as USTA, kisiDefs as d6 } from './blocknerd.mjs';
import { KISI as KAHRAMAN, kisiDefs as d7 } from './fightnerd.mjs';
import { KISI as KOSU, kisiDefs as d8 } from './runnerd.mjs';
import { KISI as TENIS, kisiDefs as d9 } from './tennisnerd.mjs';

const W = 1290, H = 460, KIR = '#d8343c', KREM = '#fff1dc', ALTIN = '#ffcf3d';

// ---------- çatı şapka: kiremit, tüten baca, ışığı yanan tavan arası ----------
const sirt = y => { const t = (y + 12) / 56; return [54 - 32 * t, 106 + 32 * t]; };
const kiremit = many(5, i => { const y = -2 + i * 10.4, [a, b] = sirt(y), k = 7 + i, w = (b - a) / k; return path(`M${n(a)} ${n(y - 5)}` + `V${n(y)}` + many(k, j => `Q${n(a + w * (j + .5))} ${n(y + 7.4)} ${n(a + w * (j + 1))} ${n(y)}`) + `V${n(y - 5)}Z`, i % 2 ? '#e4474b' : '#d8343c') + line(`M${n(a)} ${n(y)}` + many(k, j => `Q${n(a + w * (j + .5))} ${n(y + 7.4)} ${n(a + w * (j + 1))} ${n(y)}`), '#9e1f2c', 1.3, 'opacity=".75"'); });
const pencere = path('M66 41V17L80 5L94 17V41Z', '#b8283260') + path('M67 41V18H93V41Z', KREM) + path('M62.500 20L80 4L97.500 20L94 23L80 10.500L66 23Z', '#8f1d2a') + circ(80, 28, 9.4, '#7a4a2c') + circ(80, 28, 7.6, 'url(#mk-cam)') + line('M80 20.500V35.500M72.500 28H87.500', '#7a4a2c', 1.7);
const CATI = many(3, i => circ(112, -34, 6.5, '#fff', `class="mk-duman" style="animation-delay:-${i * 1.5}s"`))
  + rect(104, -28, 16, 34, 1.5, '#a14b45') + rect(104, -28, 5, 34, 1.5, '#c0635b') + line('M104 -18H120M104 -9H120M104 0H120M112 -28V-18M108 -18V-9M115 -9V0', '#7d3431', 1.1) + rect(101.5, -32, 21, 6, 2, KREM)
  + path('M22 44L54 -12H106L138 44Q80 34 22 44Z', '#c22b35') + g(kiremit, 'clip-path="url(#mk-cati)"') + path('M54 -12H106L138 44Q124 41 110 39.500L92 -12Z', '#5a0f1e', 'opacity=".2"')
  + line('M54 -12H106', '#9e1f2c', 6) + line('M54 -13H106', '#ff7a72', 2.4) + circ(54, -12, 4.2, ALTIN) + circ(106, -12, 4.2, ALTIN)
  + pencere + path('M19 45Q18 40 22 39Q80 29 138 39Q142 40 141 45Q141 49 137 48.500Q80 38 23 48.500Q19 49 19 45Z', KREM) + path('M19 45Q19 49 23 48.500Q80 38 137 48.500Q141 49 141 45Q80 34 19 45Z', '#e0c49a');

// ---------- anahtarlar: on oyun, on renk ----------
const anahtar = (c, a, i) => `<g transform="rotate(${a})"><g class="mk-anahtar" style="animation-delay:-${i * .37}s">${line('M0 7V31', dark(c, .3), 4.6) + line('M0 7V31', c, 3) + path('M1 23H8V26.500H5.500V28.500H8V32H1Z', c) + circ(0, 9, 6.4, c, `stroke="${dark(c, .3)}" stroke-width="1.2"`) + circ(0, 9, 2.6, dark(c, .45)) + line('M-3.6 6.5q1.500 -2 3.500 -2.200', lite(c, .6), 1.3)}</g></g>`;
const DEMET = circ(0, 0, 7.6, 'none', 'stroke="#b8801a" stroke-width="3.6"') + circ(0, 0, 7.6, 'none', `stroke="${ALTIN}" stroke-width="2.2"`) + g([['#3f8df0', 67], ['#b06bff', -67], ['#12a59b', 52], ['#ff7ab8', -52], ['#ff9226', 37], ['#ff5f7a', -37], ['#ffd23f', 22], ['#1b49b8', -22], ['#63c05f', 7], ['#c8ee2c', -7]].map(([c, a], i) => anahtar(c, a, i)).join(''), 'transform="translate(0 5)"');

// sol kol havada, anahtar demeti elinde
let B = nerdy(CATI); const kol = 'transform="translate(39 94) rotate(48)"', dirsek = 'transform="translate(0 18) rotate(-50)"';
if (!B.includes(kol) || !B.includes(dirsek)) throw new Error('sol kol bulunamadı');
B = B.replace(dirsek, 'transform="translate(0 18) rotate(26)"').replace(kol, 'transform="translate(38 95) rotate(98)"').replace(/<\/g>\s*$/, '') + at(1, 81, `<g class="mk-demet">${DEMET}</g>`) + '</g>';
B = B.replaceAll('wn-', 'mk-');

const kucuk = (s, eski, yeni) => s.replaceAll(eski, yeni), M = [[SAH, d1, 'cn-', 'm1-', 'chessnerd', 78, 1.2], [SEKERCI, d2, 'cy-', 'm2-', 'candynerd', 199, 1.12], [PILOT, d5, 'fn-', 'm5-', 'fastnerd', 316, 1.12], [TATIL, d3, 'nw-', 'm3-', 'noworrynerd', 908, 1.06], [KOSU, d8, 'rn-', 'm8-', 'runnerd', 1015, 1.06], [TOP, d4, 'bn-', 'm4-', 'ballnerd', 1123, 1.12], [USTA, d6, 'bk-', 'm6-', 'blocknerd', 1230, 1.06], [KAHRAMAN, d7, 'fg-', 'm7-', 'fightnerd', 1070, 1.24], [TENIS, d9, 'tn-', 'm9-', 'tennisnerd', 222, 1.2]];
const defs = nerdyDefs.replaceAll('wn-', 'mk-') + M.map(m => kucuk(m[1], m[2], m[3])).join('') + `<clipPath id="mk-cati"><path d="M22 44L54 -12H106L138 44Q80 34 22 44Z"/></clipPath>` + rad('mk-cam', [[0, '#fff6c8'], [1, '#ffb938']]) + rad('mk-hale', [[0, '#fff3c4', .85], [.45, '#ffe08a', .35], [1, '#ffe08a', 0]]) + rad('mk-isin', [[.2, '#fff3c4', .5], [1, '#fff3c4', 0]]);
const css = `
.maskot svg{overflow:visible}
.mk-nefes,.m1-nefes,.m2-nefes,.m3-nefes,.m4-nefes,.m5-nefes,.m6-nefes,.m8-nefes{animation:mk-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.m1-nefes{animation-delay:-.6s}.m2-nefes{animation-delay:-1.9s}.m3-nefes{animation-delay:-1.2s}.m4-nefes{animation-delay:-2.5s}.m5-nefes{animation-delay:-.2s}.m6-nefes{animation-delay:-1.6s}
.mk-kol{animation:mk-selam 3.4s ease-in-out infinite}
.m1-kol,.m2-kol,.m3-kol,.m4-kol,.m5-kol,.m6-kol,.m8-kol{animation:mk-selam 5s ease-in-out infinite}
.m2-kol{animation-delay:-3.1s}.m3-kol{animation-delay:-1.4s}.m4-kol{animation-delay:-4.2s}.m5-kol{animation-delay:-2.3s}.m6-kol{animation-delay:-.6s}
.mk-kapak,.m1-kapak,.m2-kapak,.m3-kapak,.m4-kapak,.m5-kapak,.m6-kapak,.m7-kapak,.m8-kapak,.m9-kapak{animation:mk-kirp 5s infinite}
.m1-kapak{animation-delay:-1.3s}.m2-kapak{animation-delay:-2.2s}.m3-kapak{animation-delay:-3.4s}.m4-kapak{animation-delay:-.7s}.m5-kapak{animation-delay:-2.9s}.m6-kapak{animation-delay:-4.1s}.m7-kapak{animation-delay:-1.8s}.m8-kapak{animation-delay:-3.8s}.m9-kapak{animation-delay:-2.6s}
.m8-hop,.m8-kol2{animation:mk-kos .34s ease-in-out infinite alternate}.m8-ayak1,.m8-ayak2{animation:mk-adim .68s ease-in-out infinite}.m8-ayak2{animation-delay:-.34s}
.mk-uc{animation:mk-uc 4.6s ease-in-out infinite}
.mk-uc2{animation:mk-uc2 2.8s ease-in-out infinite}.m9-kol{animation:mk-smac 2.8s ease-in-out infinite}.mk-top{animation:mk-top 2.8s linear infinite}
.m7-pelerin{animation:mk-pel 1.1s ease-in-out infinite alternate;transform-origin:80px 98px}
.m7-bag{animation:mk-pel 1.3s ease-in-out infinite alternate;transform-origin:124px 74px}
.m7-pervane{animation:mk-perv .5s linear infinite;transform-box:fill-box;transform-origin:center}
.mk-duman{animation:mk-duman 4.5s ease-out infinite;transform-box:fill-box;transform-origin:center}
.mk-demet{animation:mk-salla 2.6s ease-in-out infinite alternate}
.mk-anahtar{animation:mk-sallan 1.7s ease-in-out infinite alternate}
.mk-isin{animation:mk-don 90s linear infinite}
.mk-ziyaret,.mk-ev{cursor:pointer;pointer-events:auto}
.mk-zipla{transition:transform .35s cubic-bezier(.34,1.56,.64,1);transform-box:fill-box;transform-origin:50% 100%}
.mk-ziyaret:hover .mk-zipla{transform:translateY(-16px) scale(1.06)}
.mk-ev:hover .mk-zipla{transform:scale(1.03)}
.selam .mk-hop{animation:mk-hop .55s ease-in-out 2}
.selam .mk-kol{animation:mk-cal .4s ease-in-out infinite}
@keyframes mk-nefes{50%{transform:scale(1.015,.985)}}
@keyframes mk-selam{0%,55%,100%{transform:rotate(0)}65%,85%{transform:rotate(16deg)}75%{transform:rotate(-12deg)}}
@keyframes mk-cal{50%{transform:rotate(-26deg)}}
@keyframes mk-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes mk-duman{0%{transform:translate(0,6px) scale(.4);opacity:0}20%{opacity:.85}100%{transform:translate(20px,-42px) scale(1.9);opacity:0}}
@keyframes mk-salla{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@keyframes mk-sallan{from{transform:rotate(-4deg)}to{transform:rotate(5deg)}}
@keyframes mk-don{to{transform:rotate(360deg)}}
@keyframes mk-uc{0%,100%{transform:translate(0,0) rotate(0)}30%{transform:translate(12px,-14px) rotate(3deg)}65%{transform:translate(-10px,8px) rotate(-3deg)}}
@keyframes mk-uc2{0%,100%{transform:translateY(20px) rotate(0)}45%{transform:translateY(-16px) rotate(5deg)}60%{transform:translateY(-10px) rotate(-4deg)}}
@keyframes mk-smac{0%,100%{transform:rotate(-8deg)}44%{transform:rotate(-46deg)}56%{transform:rotate(34deg)}74%{transform:rotate(16deg)}}
@keyframes mk-top{0%{transform:translate(-40px,-210px);opacity:0}8%{opacity:1}50%{transform:translate(0,0);opacity:1}64%{transform:translate(170px,118px);opacity:1}67%,100%{transform:translate(200px,140px);opacity:0}}
@keyframes mk-pel{from{transform:skewX(-5deg) scaleY(.96)}to{transform:skewX(6deg) scaleY(1.06)}}
@keyframes mk-perv{50%{transform:scaleX(.15)}}
@keyframes mk-kos{from{transform:translateY(1px)}to{transform:translateY(-5px)}}
@keyframes mk-adim{0%,100%{transform:translateY(0)}45%,55%{transform:translateY(-17px)}}
@keyframes mk-hop{40%{transform:translateY(-34px)}}
@media(prefers-reduced-motion:reduce){[class^=mk-],[class^=m1-],[class^=m2-],[class^=m3-],[class^=m4-],[class^=m5-],[class^=m6-],[class^=m7-],[class^=m8-],[class^=m9-]{animation:none!important;transition:none}.mk-duman{opacity:0}}`;

const HAVA = { fightnerd: 1, tennisnerd: 1 }, S = 2.34, X = W / 2, Y = H - 3;
const kisi = (ic, x, s) => at(x, Y, g(ic, `transform="scale(${s}) translate(-80 -150)"`));
let body = at(X, 230, circ(0, 0, 400, 'url(#mk-hale)', 'class="mk-parlak"') + g(many(12, i => { const a = i * 30 * Math.PI / 180, b = a + .2; return path(`M0 0L${n(Math.cos(a) * 560)} ${n(Math.sin(a) * 560)}L${n(Math.cos(b) * 560)} ${n(Math.sin(b) * 560)}Z`, 'url(#mk-isin2)'); }), 'class="mk-isin"'));
const isin2 = `<radialGradient id="mk-isin2" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="560"><stop offset=".25" stop-color="#fff3c4" stop-opacity=".42"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>`;
body += M.map(([ic, , e, y, id, x, s]) => { const k = kucuk(ic, e, y).replace(HAVA[id] ? /^<ellipse[^>]*>/ : /$^/, ''), c = id === 'tennisnerd' ? at(x, 222, `<g class="mk-uc2">${g(k, `transform="rotate(-10) scale(${s}) translate(-80 -150)"`)}</g><g class="mk-top">${at(98, -178, circ(0, 0, 11, '#9fc41c') + circ(-1, -1, 10, '#dfff3f') + line('M-9 -5Q-1 0 -9 5M9 -5Q1 0 9 5', '#fff', 1.7))}</g>`) : id === 'fightnerd' ? at(x, 232, `<g class="mk-uc">${g(k, `transform="rotate(13) scale(${s}) translate(-80 -150)"`)}</g>`) : kisi(k, x, s); return `<a href="#${id}" tabindex="-1" class="mk-ziyaret"><g class="mk-zipla">${c}</g></a>`; }).join('');
body += `<g class="mk-ev"><g class="mk-zipla"><g class="mk-hop">${kisi(B, X, S)}</g></g></g>`;
save('maskot', { w: W, h: H, dir: 'bina', defs: defs + isin2, css, body });
