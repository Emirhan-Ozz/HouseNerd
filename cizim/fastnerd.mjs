// FastNerd: kepengi hep açık bir garaj. Dışarıda yol akar, içeride ilk araba (karton kutu) bekler. Renkler oyunun kendi arabaları (oyunlar/fastnerd/assets/js/araclar.js). Önek: fn-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, star, lin, rad, clip, glow, shadow, dark, lite, slab, poly } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
import { ARABA } from '../oyunlar/fastnerd/assets/js/araclar.js';

const r = rng(69), MUR = '#12141c', FIL = '#fff8ea', SARI = '#ffc91f', KIR = '#e8334a', MAVI = '#2f7fe8', ASF = '#3a4050', KOLI = ARABA.karton.renk;
const boya = s => s.replaceAll('wn-', 'fn-').replaceAll('#5fae58', '#e2930c').replaceAll('#93cf7b', '#ffd34d').replaceAll('#41713f', '#7a3a10').replaceAll('#33502f', '#6b3405').replaceAll('#f0533f', '#f7f3ea').replaceAll('#c22f22', '#c9bfa6');

// ---------- Nerdy: yarış kaskı, tulum ----------
const KASK = path('M28 60C24 10 54 -8 80 -8C106 -8 136 10 132 60V76Q131 86 124 84L119 66Q118 55 108 53Q80 46 52 53Q42 55 41 66L36 84Q29 86 28 76Z', dark(KIR, .32)) + path('M28 56C25 9 54 -8 80 -8C106 -8 135 9 132 56V70Q130 76 125 74L120 60Q118 51 108 49Q80 42 52 49Q42 51 40 60L35 74Q30 76 28 70Z', KIR)
  + path('M70 -7.500Q80 -9 90 -7.500L93 45Q80 43.500 67 45Z', '#fff') + path('M76 -8H84L85.500 44Q80 43.500 74.500 44Z', MUR)
  + path('M37 32Q80 12 123 32L121 42Q80 24 39 42Z', '#20283a') + path('M42 32.500Q64 23 78 22.500L74 28Q58 29 43 36Z', '#8fd0ff', 'opacity=".75"') + circ(36, 40, 5.4, SARI) + circ(124, 40, 5.4, SARI) + circ(36, 40, 2.2, '#a87400') + circ(124, 40, 2.2, '#a87400')
  + line('M40 22C44 10 54 2 64 -1', '#fff', 4, 'opacity=".55"');
const TULUM = path('M36.500 105Q80 116 123.500 105Q124.500 122 112 122Q80 128 48 122Q35.500 122 36.500 105Z', KIR) + path('M36.500 105Q80 116 123.500 105V110Q80 121 36.500 110Z', '#fff') + many(8, i => rect(40 + i * 11, 107 + Math.sin((i + .5) / 8 * 3.14) * 4.6, 5.5, 4.6, 0, MUR));
export const KISI = boya(nerdy(KASK)).replace('<path d="M80 117C73 108', m => TULUM + m);
if (KISI.length < boya(nerdy(KASK)).length + 700) throw new Error('tulum yerine oturmadı');
export const kisiDefs = boya(nerdyDefs).replaceAll('#bee2b0', '#ffe9a0').replaceAll('#4c8b46', '#c07706').replaceAll('#346030', '#8a4f04');

// ---------- kapıdan görünen yol: her şey ufuk noktasından ölçeklenir ----------
const KX = 384, KY = 118, KW = 832, KH = 590, UX = 800, UY = 330, ADIM = 9, yaklas = (z0, z1) => many(ADIM + 1, i => { const t = i / ADIM; return `${n(t * 100)}%{transform:scale(${(1 / (z0 + (z1 - z0) * t)).toFixed(3)})}`; });
const defs = kisiDefs + clip('fn-kapi', rect(KX, KY, KW, KH, 0, '#000')) + lin('fn-duvar', [[0, '#7fa9c9'], [.7, '#a9cbe2'], [1, '#8fb6d2']]) + lin('fn-gok', [[0, '#3f7fd0'], [.55, '#ffb36b'], [1, '#ffe2a0']]) + rad('fn-gunes', [[0, '#fffbe0'], [.4, '#ffe58a', .8], [1, '#ffd060', 0]]) + lin('fn-yol', [[0, '#7b7280'], [.25, '#535766'], [1, '#383d4b']]) + lin('fn-zemin', [[0, '#5c6474'], [1, '#424959']]) + rad('fn-kenar', [[.55, '#0a0f1c', 0], [1, '#0a0f1c', .5]], .5, .5, .72) + rad('fn-far', [[0, '#fff6c8', .95], [1, '#ffe58a', 0]]) + rad('fn-yesil', [[0, '#8ef0d0', .8], [1, '#36c5b0', 0]]) + lin('fn-huzme', [[0, '#fff3c4', .75], [1, '#fff3c4', 0]]) + rad('fn-lamba', [[0, '#fff3c4', .7], [1, '#fff3c4', 0]]);
const css = `
.fn-nefes{animation:fn-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.fn-kol{animation:fn-selam 3.8s ease-in-out infinite}
.fn-kapak{animation:fn-kirp 5s infinite}
.fn-gel{animation:fn-gel 9s linear infinite}
.fn-git{animation:fn-git 15s linear infinite}
.fn-serit{animation:fn-serit 4.2s linear infinite}
.fn-ibre{animation:fn-ibre 6s ease-in-out infinite;transform-origin:0 0}
.fn-lam{animation:fn-lam 6s steps(1) infinite}
.fn-tekir{animation:fn-tekir 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:100% 100%}
.fn-bayrak{animation:fn-bayrak 1.6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:0 50%}
.fn-ufo{animation:fn-ufo 7s ease-in-out infinite alternate}
.fn-kirpik{animation:fn-goz 4.4s ease-in-out infinite}
.fn-zz{animation:fn-zz 3.4s linear infinite}
.zil .fn-kol{animation:fn-cal .42s ease-in-out infinite}
.zil .fn-nefes{animation:fn-zipla .5s ease-in-out infinite}
.zil .fn-kutu{animation:fn-zipla .34s ease-in-out infinite}
@keyframes fn-nefes{50%{transform:scale(1.015,.985)}}
@keyframes fn-selam{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(16deg)}80%{transform:rotate(-12deg)}}
@keyframes fn-cal{50%{transform:rotate(-28deg)}}
@keyframes fn-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes fn-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes fn-gel{${yaklas(16, .55)}}
@keyframes fn-git{${yaklas(.6, 16)}}
@keyframes fn-serit{${yaklas(12, .6)}}
@keyframes fn-ibre{0%{transform:rotate(-118deg)}55%{transform:rotate(66deg)}62%{transform:rotate(54deg)}78%{transform:rotate(116deg)}82%{transform:rotate(108deg)}86%{transform:rotate(118deg)}100%{transform:rotate(-118deg)}}
@keyframes fn-lam{0%{opacity:1}33.3%{opacity:0}100%{opacity:0}}
@keyframes fn-tekir{0%,70%,100%{transform:rotate(0)}80%{transform:rotate(14deg)}90%{transform:rotate(-8deg)}}
@keyframes fn-bayrak{from{transform:skewY(-7deg)}to{transform:skewY(9deg)}}
@keyframes fn-ufo{from{transform:translate(-120px,8px) rotate(-5deg)}to{transform:translate(150px,-10px) rotate(6deg)}}
@keyframes fn-goz{0%,90%,100%{opacity:1}94%{opacity:0}}
@keyframes fn-zz{0%{transform:translate(0,0);opacity:0}25%{opacity:1}100%{transform:translate(34px,-70px);opacity:0}}
@media(prefers-reduced-motion:reduce){[class^=fn-]{animation:none!important}.fn-gel,.fn-serit{transform:scale(.42)}.fn-git{transform:scale(.6)}.fn-lam+.fn-lam{opacity:0}.fn-ibre{transform:rotate(66deg)}}`;

// ---------- duvar: mavi garaj, damalı şerit ----------
let body = rect(0, 0, 1600, 1000, 0, 'url(#fn-duvar)') + g(many(9, y => many(13, x => rect(x * 134 - (y % 2) * 67 - 20, y * 72 + 6, 128, 66, 3, '#fff', `opacity="${n(.05 + r() * .1)}"`))));
body += rect(0, 610, 1600, 100, 0, '#f4f1e6') + many(66, i => rect(i * 25, 610 + (i % 2) * 25, 25, 25, 0, MUR)) + rect(0, 660, 1600, 180, 0, '#2c5f8a') + rect(0, 660, 1600, 8, 0, '#1c4469') + rect(0, 700, 1600, 10, 0, SARI) + rect(0, 800, 1600, 20, 0, '#1c4469');
body += rect(0, 816, 1600, 184, 0, 'url(#fn-zemin)') + many(7, i => line(`M${n(800 + (i - 3) * 190)} 816L${n(800 + (i - 3) * 330)} 1000`, '#363c4a', 3, 'opacity=".7"')) + line('M0 884H1600', '#363c4a', 3, 'opacity=".6"');

// ---------- dışarısı ----------
let dis = rect(KX, KY, KW, KH, 0, 'url(#fn-gok)') + glow(UX + 40, 296, 190, 'fn-gunes') + circ(UX + 40, 300, 46, '#fff3b8') + many(5, i => at([460, 640, 1010, 1130, 560][i], [196, 158, 206, 168, 250][i], path('M-46 0Q-46 -14 -30 -14Q-24 -30 -4 -26Q12 -38 26 -22Q48 -24 46 0Z', '#fff'), { s: [.9, .6, .8, .55, .45][i], x2: 'opacity=".8"' }));
dis += path('M384 330Q480 262 590 322Q650 286 720 330Q900 262 1000 322Q1100 268 1216 330V360H384Z', '#7a5b86') + path('M384 336Q520 292 640 334Q960 334 1040 308Q1140 290 1216 336V370H384Z', '#4f7a5b');
// şehir: evler, ışıklar
dis += many(15, i => { const x = 392 + i * 56 + (i > 6 ? 0 : 0), h = 26 + r() * 52; if (Math.abs(x + 20 - UX) < 62) return ''; return rect(x, 340 - h, 44, h + 6, 2, ['#5d4a78', '#3f4d78', '#6d4560', '#44607a'][i % 4]) + (i % 3 ? path(`M${x - 4} ${n(340 - h)}L${x + 22} ${n(320 - h)}L${x + 48} ${n(340 - h)}Z`, '#a83c4c') : '') + many(4, k => rect(x + 8 + (k % 2) * 17, 348 - h + (k >> 1) * 17, 9, 10, 1, r() > .35 ? '#ffe58a' : '#2a3050')); });
dis += rect(KX, 336, KW, 380, 0, '#5f9a55') + path(`M${UX - 14} 336H${UX + 14}L${UX + 640} 720H${UX - 640}Z`, '#e8e2d2') + path(`M${UX - 12} 336H${UX + 12}L${UX + 560} 720H${UX - 560}Z`, 'url(#fn-yol)');
// yol kenarı karoları ve şerit çizgileri (birim: ufuktan 1 uzaklıkta y = 230)
const dilim = (x, y, w, h, c) => poly([[x * (y / 230), y], [(x + w) * (y / 230), y], [(x + w) * ((y + h) / 230), y + h], [x * ((y + h) / 230), y + h]].map(p => p)), GY = 230;
const ufuk = s => at(UX, UY, s);
dis += ufuk(many(8, i => `<g class="fn-serit" style="animation-delay:-${n(i * 4.2 / 8)}s">${[-172, 0, 172].map(x => path(dilim(x - 6, GY, 12, 54), '#fff')).join('')}${[-364, 338].map((x, k) => path(dilim(x, GY, 26, 44), ['#57a55c', '#e0b83e', '#fff', '#57a55c'][(i + k) % 4])).join('')}</g>`));
// ağaçlar
dis += ufuk(many(6, i => `<g class="fn-gel" style="animation-delay:-${n(i * 1.5)}s">${at((i % 2 ? 1 : -1) * 500, GY, rect(-11, -70, 22, 72, 6, '#7a4a2c') + circ(0, -118, 64, '#3f8f4c') + circ(-34, -84, 46, '#3f8f4c') + circ(36, -86, 44, '#357f43') + circ(-16, -136, 34, '#5fb068'))}</g>`));
/** Aracın önü ya da arkası; taban y=0, orta x=0 */
const cift = (x, y, R, c = '#fff') => circ(-x, y, R, c) + circ(x, y, R, c);
const surucu = (y, c) => rect(-20, y - 34, 40, 40, 13, c) + [-9, 9].map(x => circ(x, y - 16, 8, '#fff', `stroke="${MUR}" stroke-width="3"`) + circ(x, y - 15, 3.4, MUR)).join('');
const on = (c, { w = 64, ust = '', sofor = '#93cf7b', h = 60 } = {}) => shadow(0, 2, w + 16, 9, .4) + rect(-w - 2, -24, 22, 26, 6, MUR) + rect(w - 20, -24, 22, 26, 6, MUR) + path(`M${-w * .72} ${-h}L${-w * .56} ${-h - 46}Q${-w * .5} ${-h - 54} ${-w * .4} ${-h - 54}H${w * .4}Q${w * .5} ${-h - 54} ${w * .56} ${-h - 46}L${w * .72} ${-h}Z`, dark(c, .2)) + path(`M${-w * .6} ${-h + 2}L${-w * .48} ${-h - 42}H${w * .48}L${w * .6} ${-h + 2}Z`, '#2b3a55') + surucu(-h - 2, sofor) + rect(-w, -h, w * 2, h - 12, 16, c) + rect(-w + 8, -h + 4, w * 2 - 16, 6, 3, lite(c, .5), 'opacity=".8"') + cift(w - 20, -h + 22, 13, '#fff6c8') + cift(w - 20, -h + 22, 7, '#fff') + rect(-w * .42, -h + 18, w * .84, 12, 5, dark(c, .45)) + rect(-w - 4, -22, w * 2 + 8, 12, 6, '#dfe4ea') + rect(-20, -25, 40, 15, 3, '#fff') + text(0, -13, 12, MUR, 'NERD') + ust;
const arka = (c, { w = 64, h = 60, ust = '' } = {}) => shadow(0, 2, w + 16, 9, .4) + rect(-w - 2, -24, 22, 26, 6, MUR) + rect(w - 20, -24, 22, 26, 6, MUR) + path(`M${-w * .72} ${-h}L${-w * .54} ${-h - 46}Q${-w * .5} ${-h - 52} ${-w * .4} ${-h - 52}H${w * .4}Q${w * .5} ${-h - 52} ${w * .54} ${-h - 46}L${w * .72} ${-h}Z`, dark(c, .2)) + path(`M${-w * .58} ${-h + 2}L${-w * .46} ${-h - 40}H${w * .46}L${w * .58} ${-h + 2}Z`, '#33425e') + rect(-w, -h, w * 2, h - 12, 14, c) + rect(-w + 8, -h + 4, w * 2 - 16, 6, 3, lite(c, .5), 'opacity=".7"') + rect(-w + 6, -h + 16, 24, 13, 5, '#ff4a3c') + rect(w - 30, -h + 16, 24, 13, 5, '#ff4a3c') + rect(-22, -h + 16, 44, 16, 3, '#fff') + text(0, -h + 29, 13, MUR, 'NERD') + rect(-w - 4, -22, w * 2 + 8, 12, 6, '#cfd6de') + ust;
const otobus = shadow(0, 2, 92, 10, .4) + rect(-72, -26, 26, 28, 6, MUR) + rect(46, -26, 26, 28, 6, MUR) + rect(-80, -190, 160, 176, 18, '#d8343c') + rect(-80, -74, 160, 12, 0, '#fff1dc') + rect(-68, -152, 136, 74, 10, '#2b3a55') + surucu(-84, '#7fbdf5') + rect(-60, -182, 120, 24, 6, MUR) + text(0, -164, 19, SARI, 'HouseNerd') + cift(58, -42, 13, '#fff6c8') + rect(-22, -46, 44, 16, 3, '#fff') + text(0, -33, 13, MUR, 'NERD') + rect(-84, -22, 168, 12, 6, '#dfe4ea') + line('M-80 -130h-14v26M80 -130h14v26', MUR, 6);
const kamyon = shadow(0, 2, 90, 10, .4) + rect(-70, -28, 26, 30, 6, MUR) + rect(44, -28, 26, 30, 6, MUR) + many(9, i => { const x = -52 + (i % 5) * 26 + (i > 4 ? 13 : 0), y = i > 4 ? -128 : -104; return circ(x, y, 19, '#3f8f4c') + line(`M${x} ${y - 18}q-9 18 0 36M${x + 8} ${y - 16}q7 16 0 30`, '#1f5a30', 4); }) + rect(-78, -98, 156, 76, 6, '#36c5b0') + many(3, i => rect(-78, -90 + i * 22, 156, 4, 0, '#1f8f80')) + rect(-26, -78, 52, 18, 3, '#fff') + text(0, -64, 14, MUR, 'NERD') + rect(-74, -46, 24, 14, 4, '#ff4a3c') + rect(50, -46, 24, 14, 4, '#ff4a3c') + rect(-82, -22, 164, 10, 4, '#cfd6de');
const taksi = on(SARI, { ust: rect(-26, -132, 52, 20, 5, MUR) + text(0, -117, 15, SARI, 'TAKSİ'), sofor: '#ff9dbf' }), polis = on('#f4f6fa', { ust: rect(-30, -126, 28, 13, 5, '#ff3b4a') + rect(2, -126, 28, 13, 5, '#2f7fff'), sofor: '#5b8def' });
const gel = [[otobus, -258, 0], [taksi, -88, 2.1], [on('#7a2be0'), -258, 4.4], [polis, -88, 6.6]], git = [[kamyon, 88, 0], [arka(KIR), 258, 3.6], [arka(MAVI, { ust: rect(-42, -122, 84, 10, 4, MUR) + rect(-34, -146, 34, 24, 4, '#ff7a2e') + rect(4, -140, 30, 18, 4, '#57a55c') }), 88, 7.6], [arka('#f7f3ea'), 258, 11.2]];
dis += ufuk(git.map(([a, x, t]) => `<g class="fn-git" style="animation-delay:-${t}s">${at(x, GY, a)}</g>`).join('') + gel.map(([a, x, t]) => `<g class="fn-gel" style="animation-delay:-${t}s">${at(x, GY, a)}</g>`).join(''));
body += rect(KX - 34, KY - 30, KW + 68, KH + 134, 8, '#1c4469') + rect(KX - 26, KY - 22, KW + 52, KH + 122, 6, '#d9dfe6') + g(dis, 'clip-path="url(#fn-kapi)"') + path(`M${KX} ${KY}H${KX + KW}V${KY + 22}H${KX}Z`, '#0a1020', 'opacity=".35"') + rect(KX, KY, 12, KH, 0, '#0a1020', 'opacity=".25"');
// kepenk ve kasası
body += many(3, i => rect(KX - 6, KY - 8 + i * 17, KW + 12, 15, 4, i % 2 ? '#c3ccd6' : '#dfe5ec') + rect(KX - 6, KY + 4 + i * 17, KW + 12, 3, 0, '#8593a4')) + slab(KX - 44, 40, KW + 88, 70, 14, MUR) + g(many(21, i => path(`M${KX - 30 + i * 44} 102l22 -14h20l-22 14Z`, SARI)), 'opacity=".95"') + text(UX, 82, 40, SARI, 'NERDY OTO · FREN BULUNMAZ', 'letter-spacing="2"') + line(`M${KX + KW - 44} 150v58`, '#5b6675', 4) + circ(KX + KW - 44, 214, 9, KIR);
// eşikte damalı bitiş çizgisi
body += path(`M${KX - 4} 708H${KX + KW + 4}L${KX + KW + 74} 832H${KX - 74}Z`, '#565d6c') + many(2, j => many(24, i => { const y0 = 712 + j * 20, y1 = y0 + 20, f = (q, y) => UX + (q - 12) * (35 + (y - 708) * .12); return (i + j) & 1 ? '' : path(`M${n(f(i, y0))} ${y0}H${n(f(i + 1, y0))}L${n(f(i + 1, y1))} ${y1}H${n(f(i, y1))}Z`, '#fff'); })) + rect(KX - 26, KY + 30, 26, KH + 70, 3, '#eef2f6') + rect(KX + KW, KY + 30, 26, KH + 70, 3, '#b9c3cf') + many(9, i => path(`M${KX - 26} ${450 + i * 40}l26 -20v20l-26 20ZM${KX + KW} ${450 + i * 40}l26 -20v20l-26 20Z`, i % 2 ? MUR : SARI));

// ---------- sol: takım panosu, lastikler ve kedi, trafik ışığı ----------
const anahtar = (c = '#dfe5ec') => rect(-6, 0, 12, 92, 5, c) + path('M-17 -20Q-20 6 0 8Q20 6 17 -20L8 -12V-2H-8V-12Z', c) + circ(0, 96, 13, c) + circ(0, 96, 6, '#e7b873');
body += rect(44, 130, 250, 236, 10, '#7a4a1c', 'opacity=".35" transform="translate(8 12)"') + rect(44, 130, 250, 236, 10, '#e7b873') + many(48, i => circ(64 + (i % 8) * 30, 152 + (i >> 3) * 38, 2.6, '#b9803a')) + at(90, 190, anahtar(), { r: 8 }) + at(146, 196, anahtar('#f0a53a'), { r: -5, s: .82 }) + at(200, 176, rect(-7, 20, 14, 90, 6, KIR) + rect(-30, 0, 60, 28, 7, '#8793a5') + rect(-30, 0, 22, 28, 7, '#5b6675')) + at(256, 176, rect(-5, 0, 10, 60, 3, '#dfe5ec') + rect(-10, 56, 20, 52, 7, MAVI)) + g(circ(118, 330, 15, 'none', `stroke="${MUR}" stroke-width="5"`) + circ(156, 330, 15, 'none', `stroke="${MUR}" stroke-width="5"`) + line('M133 327q4 -4 8 0M103 328l-9 -5M171 328l9 -5', MUR, 5)) + text(232, 338, 20, '#7a4a1c', 'yedek');
const lastik = (x, y, w = 92, c = '#1b1e28') => rect(x - w, y - 44, w * 2, 46, 20, dark(c, .3)) + rect(x - w, y - 46, w * 2, 40, 18, c) + many(9, i => rect(x - w + 14 + i * (w * 2 - 28) / 8.6, y - 42, 7, 30, 3, '#2f3442')) + rect(x - w + 18, y - 43, w * 2 - 36, 4, 2, '#7a8294', 'opacity=".6"');
body += shadow(112, 918, 122, 16, .4) + lastik(112, 912, 98) + lastik(104, 868, 94) + lastik(118, 824, 96) + ell(118, 780, 90, 13, '#2f3442') + ell(118, 779, 48, 7, '#0d0f16');
// lastiklerin üstünde uyuyan tekir
body += g(path('M60 780Q50 728 104 724Q160 716 178 752Q186 780 168 782Z', '#e8903a') + path('M104 726l4 22M124 722l3 22M144 724l0 20', '#e8903a', 'stroke="#b9621a" stroke-width="7" stroke-linecap="round"') + path('M48 744Q44 710 52 700L66 712H86L100 700Q108 712 104 744Q96 772 76 772Q54 772 48 744Z', '#f2a04c') + path('M54 706l6 8M98 706l-6 8', 'none', 'stroke="#ff9dbf" stroke-width="5"') + circ(65, 740, 11, '#fff', `stroke="${MUR}" stroke-width="4"`) + circ(89, 740, 11, '#fff', `stroke="${MUR}" stroke-width="4"`) + line('M59 742q6 5 12 0M83 742q6 5 12 0', MUR, 3.4) + path('M73 751h8l-4 5Z', '#d9536f') + line('M77 756v5M46 752l-16 -3M46 758l-15 3M108 752l15 -3', '#fff', 2.4)) + path('M168 776Q214 780 204 736Q200 722 190 730Q196 758 164 758Z', '#e8903a', 'class="fn-tekir"');
// trafik ışığı: üç gözlüklü yüz
const YZ = [[KIR, 'M-9 15q9 -9 18 0'], [SARI, 'M-9 12h18'], ['#3fc46a', 'M-11 9q11 13 22 0']], yuzu = (c, a) => circ(0, 0, 31, c) + circ(-10, -9, 6, '#fff', 'opacity=".55"') + [-11, 11].map(x => circ(x, -3, 9, '#fff', `stroke="${MUR}" stroke-width="3.6"`) + circ(x, -3, 3.8, MUR)).join('') + line('M-2 -4h4', MUR, 3.6) + line(a, MUR, 3.8);
body += shadow(322, 914, 58, 10, .4) + rect(314, 560, 17, 350, 6, '#2b303d') + rect(317, 560, 5, 350, 2, '#6d7789') + slab(284, 894, 78, 22, 9, '#2b303d') + rect(274, 340, 96, 252, 26, '#0c0e15', 'opacity=".35" transform="translate(7 10)"') + rect(274, 340, 96, 252, 26, '#20242f') + rect(280, 346, 84, 240, 22, '#2f3542') + YZ.map(([c], i) => circ(322, 390 + i * 76, 33, '#14171f') + circ(322, 390 + i * 76, 31, dark(c, .68))).join('') + YZ.map(([c, a], i) => `<g class="fn-lam" style="animation-delay:-${[4, 2, 6][i]}s">${glow(322, 390 + i * 76, 62, 'fn-far', 'opacity=".5"') + at(322, 390 + i * 76, yuzu(c, a))}</g>`).join('') + YZ.map((_, i) => path(`M286 ${372 + i * 76}Q322 ${334 + i * 76} 358 ${372 + i * 76}L354 ${378 + i * 76}Q322 ${348 + i * 76} 290 ${378 + i * 76}Z`, '#0c0e15')).join('');

// ---------- sağ: hız göstergesi, kupalar, karton araba ----------
const GX = 1408, GY2 = 246, GR = 118, uc = (a, R) => [GX + Math.sin(a) * R, GY2 - Math.cos(a) * R], yay = (a, b, R) => { const [x, y] = uc(a, R), [u, v] = uc(b, R); return `M${n(x)} ${n(y)}A${R} ${R} 0 ${b - a > Math.PI ? 1 : 0} 1 ${n(u)} ${n(v)}`; };
body += circ(GX + 8, GY2 + 14, GR + 10, '#1c3c58', 'opacity=".4"') + circ(GX, GY2, GR + 10, '#dfe5ec') + circ(GX, GY2, GR, MUR) + line(yay(-2.1, .7, 88), '#3fc46a', 13) + line(yay(.75, 1.4, 88), SARI, 13) + line(yay(1.45, 2.1, 88), KIR, 13) + many(9, i => { const a = -2.1 + i * 4.2 / 8, [x, y] = uc(a, 74), [u, v] = uc(a, 64); return line(`M${n(x)} ${n(y)}L${n(u)} ${n(v)}`, '#fff', 4); }) + text(GX, GY2 + 56, 40, '#fff', '88') + text(GX, GY2 + 78, 17, '#aeb6c4', 'km/sa') + at(GX, GY2, g(path('M-6 12L0 -80L6 12Z', KIR), 'class="fn-ibre"') + circ(0, 0, 13, '#fff') + circ(0, 0, 6, KIR)) + path(yay(-1.2, -.3, 108) + 'L' + uc(-.4, 100).map(n).join(' ') + 'Z', '#fff', 'opacity=".25"');
const kupa = (x, c, no) => at(x, 452, path('M-26 -62H26Q26 -20 0 -14Q-26 -20 -26 -62Z', c) + line('M-26 -54q-18 0 -13 18q4 12 18 12M26 -54q18 0 13 18q-4 12 -18 12', c, 6) + rect(-5, -16, 10, 16, 0, dark(c, .2)) + rect(-19, -4, 38, 12, 3, dark(c, .35)) + path('M-18 -56H-9Q-9 -32 -4 -22Q-18 -30 -18 -56Z', '#fff', 'opacity=".5"') + text(3, -32, 24, dark(c, .55), no));
body += slab(1282, 458, 270, 18, 6, '#8a5a2b') + rect(1302, 476, 12, 24, 3, '#5f3c1a') + rect(1520, 476, 12, 24, 3, '#5f3c1a') + kupa(1330, '#e39a5a', 3) + kupa(1414, SARI, 1) + kupa(1498, '#c8d2de', 2);
// karton kutu araba (ilk araba)
const KRT = 1330, kr = KOLI, tek = (x, y) => circ(x, y, 41, MUR) + circ(x, y, 27, '#ff5a86') + circ(x, y, 8, FIL) + circ(x - 9, y - 11, 6, '#fff', 'opacity=".6"');
body += shadow(KRT, 922, 232, 18, .42) + `<g class="fn-kutu">${path('M1130 760L1160 724H1506L1536 760Z', dark(kr, .42)) + path('M1262 744h30v-74q0 -14 -15 -14t-15 14Z', KIR) + path('M1160 724L1120 690H1180L1214 724Z', lite(kr, .15)) + path('M1506 724L1550 684H1490L1452 724Z', lite(kr, .22)) + rect(1122, 756, 424, 130, 8, dark(kr, .22)) + rect(1122, 750, 424, 126, 8, kr) + rect(1122, 750, 424, 9, 4, lite(kr, .4)) + rect(1318, 750, 30, 126, 0, '#b57a3a', 'opacity=".55"') + line('M1122 818H1546', dark(kr, .16), 3)
  + at(1206, 812, rect(-25, -25, 50, 50, 10, '#57a55c') + text(0, 14, 38, '#fff', 'N'), { r: -7 }) + at(1266, 816, rect(-22, -22, 44, 44, 9, '#e0b83e') + text(0, 12, 33, '#fff', 'E'), { r: 6 }) + at(1394, 812, rect(-23, -23, 46, 46, 9, '#8a9099') + text(0, 12, 34, '#fff', 'R'), { r: -4 }) + at(1452, 810, rect(-25, -25, 50, 50, 10, '#57a55c') + text(0, 14, 38, '#fff', 'D'), { r: 7 })
  + circ(1138, 796, 22, MUR) + circ(1138, 796, 16, '#fff6c8') + rect(1530, 784, 18, 34, 5, KIR) + line('M1500 750V606', '#dfe5ec', 6) + path('M1503 606L1572 624L1503 646Z', KIR, 'class="fn-bayrak"') + circ(1396, 734, 32, 'none', `stroke="${MUR}" stroke-width="9"`) + line('M1396 734v-30M1396 734l-26 14M1396 734l26 14', MUR, 6) + rect(1186, 852, 0, 0, 0, kr)}</g>` + tek(1206, 880) + tek(1466, 880);

// ---------- Nerdy, garajın döner sahnesinde ----------
const NX = 760, NY = 896, NS = 2.4;
body += ell(NX, 924, 292, 42, '#20242f') + ell(NX, 916, 292, 42, '#4a5162') + ell(NX, 916, 276, 38, 'none', `stroke="${SARI}" stroke-width="8"`) + ell(NX, 916, 232, 29, '#565e70') + many(3, i => ell([560, 960, 1010][i], [962, 968, 880][i], [46, 30, 22][i], [9, 6, 4][i], '#20242f', 'opacity=".45"'));
body += at(NX, NY, g(KISI, `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' });
body += glow(800, 120, 620, 'fn-lamba', 'opacity=".35"') + rect(0, 0, 1600, 1000, 0, 'url(#fn-kenar)');

// ---------- ışık kapanınca: arabaların farı gözmüş, gökte de Nerdonot var ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#060a18', 'opacity=".87"') + g(rect(KX, KY, KW, KH, 0, '#0a1030') + many(46, () => circ(KX + r() * KW, KY + 20 + r() * 200, .8 + r() * 1.8, '#fff', `opacity="${n(.3 + r() * .7)}"`)) + path('M384 336Q520 292 640 334Q960 334 1040 308Q1140 290 1216 336V720H384Z', '#0c1a26') + path(`M${UX - 12} 336H${UX + 12}L${UX + 560} 720H${UX - 560}Z`, '#141a2c') + line(`M${UX - 12} 336L${UX - 560} 720M${UX + 12} 336L${UX + 560} 720`, SARI, 5)
  + `<g class="fn-ufo">${path('M766 232L700 420H900L834 232Z', 'url(#fn-huzme)', 'opacity=".45"') + glow(800, 214, 130, 'fn-yesil') + path('M762 208Q762 168 800 168Q838 168 838 208Z', '#8fd0ff', 'opacity=".75"') + rect(784, 178, 32, 32, 9, '#93cf7b') + circ(792, 192, 6.500, '#fff', `stroke="${MUR}" stroke-width="2.600"`) + circ(808, 192, 6.500, '#fff', `stroke="${MUR}" stroke-width="2.600"`) + circ(792, 193, 2.600, MUR) + circ(808, 193, 2.600, MUR) + ell(800, 218, 86, 20, ARABA.nerdonot.renk) + ell(800, 213, 70, 10, '#fff', 'opacity=".55"') + many(5, i => circ(740 + i * 30, 226, 5, i % 2 ? SARI : KIR))}</g>`, 'clip-path="url(#fn-kapi)"');
const gozcift = (x, y, s, k) => `<g class="fn-kirpik" style="animation-delay:-${k}s">${[-1, 1].map(q => glow(x + q * 34 * s, y, 58 * s, 'fn-far', 'opacity=".6"') + circ(x + q * 34 * s, y, 22 * s, '#ffe58a') + circ(x + q * 34 * s, y + 3 * s, 9 * s, MUR)).join('') + line(`M${n(x - 11 * s)} ${n(y - 2 * s)}h${n(22 * s)}`, MUR, 6 * s)}</g>`;
ortu += gozcift(560, 560, 1.15, 0) + gozcift(712, 424, .62, 1.2) + gozcift(884, 440, .66, 2.3) + gozcift(1070, 590, 1.2, 3.1) + gozcift(770, 372, .34, .6) + gozcift(836, 366, .3, 1.9);
ortu += slab(KX - 44, 40, KW + 88, 70, 14, '#0c0f1a') + rect(KX - 44, 40, KW + 88, 70, 14, 'none', `stroke="${SARI}" stroke-width="5"`) + text(UX, 88, 40, SARI, 'NERDY OTO · FREN BULUNMAZ', 'letter-spacing="2"');
// karton araba uyuyor
ortu += rect(1122, 750, 424, 126, 8, 'none', `stroke="${kr}" stroke-width="5"`) + line('M1190 806q18 16 36 0M1256 806q18 16 36 0M1226 804q15 -7 30 0', SARI, 7) + ell(1241, 838, 10, 7, SARI) + [0, 1.1, 2.2].map((t, i) => `<g class="fn-zz" style="animation-delay:-${t}s">${text(1310 + i * 8, 772, 40, '#8fd0ff', 'z')}</g>`).join('') + glow(1138, 796, 60, 'fn-far', 'opacity=".35"');
ortu += g(rect(274, 340, 96, 252, 26, 'none', 'stroke="#5b6675" stroke-width="4"') + YZ.map(([c, a], i) => glow(322, 390 + i * 76, 56, 'fn-far', 'opacity=".25"') + circ(322, 390 + i * 76, 31, 'none', `stroke="${c}" stroke-width="5"`) + g([-11, 11].map(x => circ(x, -3, 9, 'none', `stroke="${c}" stroke-width="4"`)).join('') + line(a, c, 4.500), `transform="translate(322 ${390 + i * 76})"`)).join('')) + [65, 89].map(x => circ(x, 740, 11, '#d8ff7a') + rect(x - 2, 731, 4, 18, 2, MUR)).join('');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 38, '#0a1024') + `<circle r="40" fill="none" stroke="${SARI}" stroke-width="8"/>` + ell(0, 0, 23, 26, '#fff') + g(circ(0, 0, 13, '#0d1117'), 'class="goz" data-r="9"'));
ortu += gz(61) + gz(99);

save('fastnerd', { defs, css, body, ortu });
