// Tıkırtı: Müzeyyen kulağını bebek evine dayamış. Önek: tk-
import { save, rng, many, n, rect, circ, ell, path, line as hat, text, g, at, star, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';

/** lib'deki line, ama ek öznitelik linecap/linejoin'i ezebilir (aynı öznitelik iki kez yazılmaz) */
const line = (d, c, w, x2 = '') => ['stroke-linecap', 'stroke-linejoin'].reduce((s, a) => x2.includes(a) ? s.replace(` ${a}="round"`, '') : s, hat(d, c, w, x2));

const r = rng(33);
const GECE = '#141B3C', DUVAR = '#2F3E7A', SARI = '#FFC857', TURUNCU = '#E8743B', SU = '#7FD1C7', KREM = '#f6e3bd', TAHTA = '#7a4a4a', PEMBE = '#f08aa6';
const dizi = (k, f) => Array.from({ length: k }, (_, i) => f(i));
/** Çok sayıda noktayı tek yolda çiz */
const nokta = (list, q, c, x2 = '') => line(list.map(p => `M${n(p[0])} ${n(p[1])}h0`).join(''), c, q * 2, x2);
const gec = (s, sinif) => `class="${sinif}" style="animation-delay:-${n(s)}s"`;

// ---------- bebek evi ölçüleri ----------
const EX = 252, EY = 196, KW = 180, KH = 152, D = 12, EW = KW * 3 + D * 4, EH = KH * 3 + D * 4;
const kx = i => EX + D + i * (KW + D), ky = j => EY + D + j * (KH + D), taban = j => ky(j) + KH;

const defs = lin('tk-duvar', [[0, '#222d66'], [.6, DUVAR], [1, '#3b4c92']]) + lin('tk-zemin', [[0, '#3a2c55'], [1, '#6d4a62']]) + lin('tk-cati', [[0, '#e0664c'], [1, '#a83a3f']])
  + `<pattern id="tk-kagit" width="104" height="132" patternUnits="userSpaceOnUse"><path d="M0 0H12V132H0Z" fill="#fff" opacity=".035"/><path d="M58 34V60M58 46Q48 44 44 52Q54 56 58 48Q62 38 72 42Q68 50 58 50" fill="none" stroke="#7f93dd" stroke-width="3" stroke-linecap="round" opacity=".38"/><path d="M58 22h0M50 30h0M66 30h0M53 38h0M63 38h0" stroke="#a9b6f2" stroke-width="13" stroke-linecap="round" opacity=".36"/><path d="M58 31h0" stroke="#FFC857" stroke-width="9" stroke-linecap="round" opacity=".5"/><path d="M6 96h0M110 96h0M58 104h0M6 30h0" stroke="#a9b6f2" stroke-width="6" stroke-linecap="round" opacity=".28"/></pattern>`
  + rad('tk-sicak', [[0, '#ffe2a0', .85], [.35, '#FFC857', .34], [1, '#ff9d4a', 0]]) + rad('tk-hale', [[0, '#FFC857', .5], [.55, '#FFB04a', .2], [1, '#ff9d4a', 0]]) + rad('tk-oda', [[0, '#fff4cf', .75], [1, '#fff4cf', 0]])
  + rad('tk-kose', [[.55, '#060a1e', 0], [1, '#060a1e', .6]], .5, .48, .72) + lin('tk-buhar', [[0, '#fff', .1], [.5, '#fff', .75], [1, '#fff', .35]])
  + lin('tk-cam', [[0, '#f2fbff', .92], [.1, '#c4e6fb', .62], [.45, '#9ccdf2', .42], [.86, '#8fbdec', .55], [1, '#eaf8ff', .9]], 'h') + lin('tk-dip', [[0, '#ffffff', .95], [.4, '#d5effd', .8], [1, '#8fc3ec', .75]]) + lin('tk-camsicak', [[0, '#FFC857', .75], [.3, '#FFC857', 0]], 'h')
  + lin('tk-parilti', [[0, '#fff', .95], [1, '#fff', .15]]) + lin('tk-petek', [[0, '#cfcbe6'], [.35, '#f4f0fb'], [1, '#8c86b4']], 'h') + lin('tk-abajur', [[0, '#ffdf94'], [1, '#f2a04e']]) + lin('tk-isin', [[0, '#ffe2a0', .5], [1, '#ffe2a0', 0]])
  + lin('tk-kapi', [[0, '#7b4550'], [1, '#54303f']]) + clip('tk-gk', ell(0, 0, 39, 45, '#fff')) + clip('tk-sal', path('M-122 -196Q0 -158 122 -196L132 -150Q74 -112 0 -58Q-74 -112 -132 -150Z', '#fff'));

const css = `
.tk-son{opacity:0;animation:tk-son 18s linear infinite}
.tk-buh{animation:tk-buh 3.6s ease-in-out infinite}
.tk-dam{animation:tk-dam 1.6s ease-in infinite}
.tk-ses{animation:tk-ses 1.8s ease-out infinite;transform-box:fill-box;transform-origin:0 50%}
.tk-vur{animation:tk-vur .45s ease-in-out infinite alternate;transform-origin:0 0}
.tk-vur2{animation:tk-vur .45s ease-in-out -.45s infinite alternate;transform-origin:0 0}
.tk-tit{animation:tk-tit .12s linear infinite alternate}
.tk-merak{animation:tk-merak 4s ease-in-out infinite alternate}
.tk-gir{animation:tk-gir 5s infinite;transform-box:fill-box;transform-origin:center}
.tk-nota{animation:tk-nota 3s ease-out infinite}
.tk-dus{animation:tk-dus 3.2s cubic-bezier(.6,0,1,.8) infinite}
.tk-halka{animation:tk-halka 3.2s ease-out infinite;transform-box:fill-box;transform-origin:center}
.tk-egil{animation:tk-egil 4.4s ease-in-out infinite;transform-origin:0 0}
.tk-kapak{animation:tk-kapak 5.8s infinite}
.tk-el{animation:tk-el 4.4s ease-in-out infinite;transform-origin:0 0}
.tk-kay{animation:tk-kay 6s ease-in-out infinite alternate}
.tk-lamba{animation:tk-lamba 5s ease-in-out infinite alternate}
.tk-sak{opacity:0}
.karanlik .tk-son{animation:none}
.zil .tk-hop{animation:tk-hop .75s cubic-bezier(.3,.6,.5,1) 4}
.zil .tk-egil{animation:tk-titre .1s linear infinite alternate}
.zil .tk-iri{animation:tk-iri 3s ease-out 1;transform-origin:0 -284px}
.zil .tk-sak{opacity:1}
.zil .tk-usul{opacity:0}
.zil .tk-ter1{animation:tk-ter1 3s ease-out 1}
@keyframes tk-son{0%,3%{opacity:0}5%,13%{opacity:.6}15%,100%{opacity:0}}
@keyframes tk-buh{0%{transform:translateY(16px);opacity:0}30%{opacity:.95}100%{transform:translateY(-34px);opacity:0}}
@keyframes tk-dam{0%{transform:translateY(-6px);opacity:0}15%{opacity:1}90%{opacity:1}100%{transform:translateY(62px);opacity:0}}
@keyframes tk-ses{0%,100%{transform:translateX(-5px) scale(.94);opacity:.4}45%{transform:translateX(5px) scale(1.06);opacity:1}}
@keyframes tk-vur{from{transform:rotate(-20deg)}to{transform:rotate(16deg)}}
@keyframes tk-tit{from{transform:translateX(-1.500px)}to{transform:translateX(1.500px)}}
@keyframes tk-merak{from{opacity:.35}to{opacity:.95}}
@keyframes tk-gir{0%,90%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
@keyframes tk-nota{0%{transform:translate(0,8px);opacity:0}30%{opacity:1}100%{transform:translate(12px,-30px);opacity:0}}
@keyframes tk-dus{0%{transform:translateY(0) scale(.5);opacity:0}18%{transform:translateY(0) scale(1);opacity:1}72%{transform:translateY(806px);opacity:1}74%,100%{transform:translateY(806px);opacity:0}}
@keyframes tk-halka{0%,70%{transform:scale(.2);opacity:0}76%{opacity:1}100%{transform:scale(1.2);opacity:0}}
@keyframes tk-egil{0%,100%{transform:rotate(0)}45%,65%{transform:rotate(-2.200deg)}}
@keyframes tk-kapak{0%,92%,100%{transform:translateY(0)}96%{transform:translateY(94px)}}
@keyframes tk-el{0%,30%,100%{transform:rotate(0)}40%,60%{transform:rotate(-5deg)}50%{transform:rotate(3deg)}}
@keyframes tk-kay{from{transform:translateX(-6px)}to{transform:translateX(6px)}}
@keyframes tk-lamba{from{opacity:.8}to{opacity:1}}
@keyframes tk-hop{0%,100%{transform:translateY(0)}40%{transform:translateY(-92px)}}
@keyframes tk-titre{from{transform:rotate(-1.500deg)}to{transform:rotate(2.500deg)}}
@keyframes tk-iri{0%{transform:scale(1)}8%,85%{transform:scale(1.24)}100%{transform:scale(1)}}
@keyframes tk-ter1{0%{transform:translate(0,0) rotate(0)}15%{transform:translate(170px,-150px) rotate(220deg)}32%,90%{transform:translate(118px,24px) rotate(360deg)}100%{transform:translate(0,0) rotate(360deg)}}
@media(prefers-reduced-motion:reduce){[class^=tk-]{animation:none!important}}`;

// ---------- duvar, tavan pervazı ----------
let body = rect(0, 0, 1600, 830, 0, 'url(#tk-duvar)') + rect(0, 0, 1600, 830, 0, 'url(#tk-kagit)');
body += rect(0, 0, 1600, 30, 0, '#1b2350') + rect(0, 28, 1600, 16, 0, '#4a5ba6') + rect(0, 28, 1600, 4, 0, '#8d9ce0', 'opacity=".7"') + rect(0, 44, 1600, 10, 0, '#0d1330', 'opacity=".3"') + nokta(dizi(34, i => [i * 48 + 8, 37]), 3, '#8d9ce0', 'opacity=".5"');
// süpürgelik ve zemin
body += rect(0, 822, 1600, 178, 0, 'url(#tk-zemin)') + rect(0, 772, 1600, 54, 0, '#222b60') + rect(0, 768, 1600, 9, 0, '#5a6bb8') + rect(0, 768, 1600, 3, 0, '#9dabea', 'opacity=".7"') + rect(0, 820, 1600, 8, 0, '#0d1330');
body += line(dizi(4, i => `M0 ${[848, 880, 920, 966][i]}H1600`).join('') + dizi(40, i => { const k = i % 5, x = i * 40 + (k * 17) + r() * 30; return `M${n(x)} ${[828, 848, 880, 920, 966][k]}L${n(x + (x - 800) * .05)} ${[848, 880, 920, 966, 1000][k]}`; }).join(''), '#241a3d', 3, 'opacity=".65"') + line(dizi(30, i => `M${n(r() * 1560)} ${[838, 864, 900, 942, 984][i % 5]}h${n(26 + r() * 56)}`).join(''), '#b98aa0', 2.4, 'opacity=".25"');

// ---------- sol: daire kapısı ----------
body += rect(8, 196, 206, 632, 6, '#1a2250') + rect(16, 204, 190, 622, 5, '#5667b4') + rect(22, 206, 178, 5, 2, '#aab6ee', 'opacity=".6"') + rect(30, 220, 162, 604, 3, 'url(#tk-kapi)') + slab(50, 250, 122, 190, 8, '#8a4f5a') + slab(50, 580, 122, 206, 8, '#8a4f5a') + rect(62, 264, 98, 158, 5, '#6d3d4b') + rect(62, 594, 98, 174, 5, '#6d3d4b');
body += circ(111, 494, 27, '#5b3240') + circ(111, 492, 23, '#e3b25a') + circ(111, 492, 14, '#2a1a2c') + circ(111, 492, 9, '#ffe7a6') + circ(107, 488, 3, '#fff') + rect(92, 536, 38, 27, 5, '#e3b25a') + text(111, 557, 22, '#5b3240', '7');
body += circ(174, 536, 13, '#a8742f') + circ(172, 533, 11, '#ffd77a') + circ(168, 529, 3.5, '#fff', 'opacity=".8"') + line('M150 466q14 26 42 12', '#e3b25a', 5, 'stroke-dasharray="5 7"') + rect(184, 462, 16, 26, 4, '#c98a3c') + path('M30 824H192L214 846H20Z', SARI, 'opacity=".25"') + rect(30, 818, 162, 6, 2, '#ffe2a0', 'opacity=".9"');
body += path('M20 850H206L226 892H0Z', '#8a3f4d') + path('M30 856H198L212 884H12Z', '#b5564f') + line('M36 862H192M24 878H204', '#ffd9a0', 3, 'stroke-dasharray="10 8" opacity=".7"');

body += at(111, 122, line('M0 -46V-28', '#e3b25a', 4) + circ(3, 5, 33, '#070c24', 'opacity=".35"') + circ(0, 0, 32, '#2448b8') + circ(0, 0, 21, '#fff') + circ(0, 1, 14, '#6fc3ee') + circ(0, 1, 7, GECE) + path('M-22 -12Q-16 -24 -4 -26', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"'));

// ---------- bebek evinin ışığı duvara vuruyor ----------
body += glow(EX + EW / 2, EY + EH / 2, 640, 'tk-hale', 'class="tk-lamba"');

// ---------- sehpa ----------
const SY = EY + EH;
body += shadow(546, 884, 400, 18, .42) + path('M246 730H280L268 880H252ZM812 730H846L840 880H824Z', dark(TAHTA, .2)) + path('M246 730H258L260 880H252ZM812 730H824L832 880H824Z', lite(TAHTA, .15)) + rect(262, 832, 566, 14, 5, dark(TAHTA, .3)) + rect(262, 832, 566, 4, 2, lite(TAHTA, .2), 'opacity=".6"');
// süpürgelikteki fare deliği: farenin de kulağında bir yüksük var
body += path('M470 826V796Q470 758 510 758Q550 758 550 796V826Z', '#0d1330') + path('M476 826V798Q476 765 510 765Q544 765 544 798V826Z', '#e59a3e') + path('M476 826V798Q476 765 510 765Q526 765 534 775Q500 782 498 826Z', '#ffc766')
  + at(532, 828, path('M24 -6Q52 -2 58 -22', 'none', 'stroke="#f0a3b4" stroke-width="4" stroke-linecap="round"') + path('M-26 0Q-30 -34 2 -36Q30 -34 28 0Z', '#8f94bd') + circ(-16, -50, 12, '#8f94bd') + circ(-16, -50, 7, '#f0a3b4') + ell(-6, -34, 20, 17, '#a5aad2') + circ(6, -52, 13, '#a5aad2') + circ(6, -52, 8, '#f0a3b4') + ell(-10, -36, 6, 7, '#fff') + g(circ(-11, -35, 3.6, GECE), 'class="goz" data-r="2"') + circ(-26, -31, 3.6, '#f0688a') + line('M-16 -26q4 4 8 1', GECE, 2.4) + path('M14 -62L34 -70L36 -46L18 -44Z', '#e3e8f7') + path('M34 -70L36 -46L40 -47L38 -71Z', '#9fb0d8') + line('M18 -58L33 -63M19 -52L34 -55', '#9fb0d8', 2, 'stroke-dasharray="1 4"') + line('M16 -18Q30 -28 27 -42', '#a5aad2', 7));
// tabla ve dantel örtü
body += slab(206, SY + 8, 680, 24, 8, TAHTA);
{ const dy = SY + 6; body += path(`M226 ${dy}H866V${dy + 34}` + dizi(16, i => `Q${n(866 - i * 40 - 20)} ${dy + 74} ${866 - (i + 1) * 40} ${dy + 34}`).join('') + 'Z', '#fdf3dd') + rect(226, dy, 640, 7, 3, '#fff')
  + nokta(dizi(16, i => [246 + i * 40, dy + 38]), 6.5, '#8a5a5c') + nokta(dizi(32, i => [236 + i * 20, dy + 20]), 3, '#c79a8a') + nokta(dizi(48, i => [232 + (i % 3) * 14 + Math.floor(i / 3) * 40, dy + 28 + (i % 3 === 1 ? 24 : 0)]), 2, '#c79a8a') + line(`M228 ${dy + 34}H864`, '#d9b99a', 2, 'stroke-dasharray="6 6"'); }

// ---------- bebek evi: çatı ----------
const OX = EX + EW / 2;
let ev = rect(EX + 10, EY + 16, EW + 6, EH - 6, 6, '#070c24', 'opacity=".35"');
ev += rect(702, 74, 50, 90, 3, '#a65a52') + rect(702, 74, 16, 90, 3, '#c9776a') + rect(694, 66, 66, 16, 4, '#d9897a');
ev += path(`M${EX - 36} ${EY + 8}L${OX - 96} 56Q${OX} 44 ${OX + 96} 56L${EX + EW + 36} ${EY + 8}Z`, '#7c2a38') + path(`M${EX - 34} ${EY}L${OX - 96} 50Q${OX} 38 ${OX + 96} 50L${EX + EW + 34} ${EY}Z`, 'url(#tk-cati)');
ev += line(dizi(6, y => { const Y = 72 + y * 22, yari = 112 + (Y - 50) * 1.52; const k = Math.floor(yari * 2 / 30); return `M${n(OX - k * 15)} ${Y}` + dizi(k, () => 'q7.5 13 15 13t15 -13').join(''); }).join(''), '#7c2a38', 3.4, 'opacity=".6"') + line(`M${OX - 92} 52Q${OX} 41 ${OX + 92} 52`, '#ffb39a', 5, 'opacity=".8"');
// çatı penceresi: kepenkleri kapalı, arkasında kim var?
ev += path(`M${OX - 92} ${EY}V122L${OX} 60L${OX + 92} 122V${EY}Z`, '#8a3242') + path(`M${OX - 80} ${EY}V126L${OX} 72L${OX + 80} 126V${EY}Z`, KREM) + line(`M${OX - 100} 124L${OX} 58L${OX + 100} 124`, '#f7a48c', 9) + rect(OX - 48, 122, 96, 66, 5, '#4d6fa8') + rect(OX - 46, 122, 45, 64, 4, '#6f97cf') + rect(OX + 1, 122, 45, 64, 4, '#6f97cf') + line(dizi(5, i => `M${OX - 40} ${132 + i * 11}h33M${OX + 7} ${132 + i * 11}h33`).join(''), '#4d6fa8', 4) + circ(OX - 6, 156, 3, SARI) + circ(OX + 6, 156, 3, SARI) + path(`M${OX} 107q-14 -11 -7 -17q5 -3 7 3q2 -6 7 -3q7 6 -7 17Z`, '#d9604e');
// gövde
ev += rect(EX - 4, EY, EW + 8, EH + 8, 6, '#a98563') + rect(EX, EY, EW, EH + 4, 5, KREM) + rect(EX, EY, 5, EH, 2, '#fff', 'opacity=".7"') + rect(EX + EW - 6, EY, 6, EH, 2, '#c99e6e', 'opacity=".8"') + rect(EX - 14, EY - 4, EW + 28, 14, 5, '#fdf0d0') + rect(EX - 14, EY + 7, EW + 28, 4, 2, '#a98563', 'opacity=".6"');

// ---------- odacıklar ----------
/** Küçük komşu: (0,0) ayak ucu, 84 birim boyunda */
const komsu = ({ ten = '#f6c39c', sac = '#5a3428', giysi = '#4d8fd6', yuz = '', ust = '', alt = '' }) => alt + path('M-22 0Q-26 -38 0 -42Q26 -38 22 0Z', dark(giysi, .22)) + path('M-22 0Q-26 -38 0 -42Q18 -39 17 0Z', giysi) + ell(0, -60, 19, 20, dark(ten, .14)) + ell(-1.5, -61, 17.5, 19, ten) + yuz + ust;
const gozN = (a = -8, b = 6, y = -62) => circ(a, y, 2.9, GECE) + circ(b, y, 2.9, GECE), al = (a = -12, b = 10, y = -54) => ell(a, y, 4, 2.8, '#ff7f7f', 'opacity=".55"') + ell(b, y, 4, 2.8, '#ff7f7f', 'opacity=".55"');
const oda = (i, j, c, ic, desen = '') => { const x = kx(i), y = ky(j); return rect(x, y, KW, KH, 3, c) + desen + circ(x + KW / 2, y + 56, 84, 'url(#tk-oda)', 'opacity=".8"').replace('<circle', `<circle clip-path="url(#tk-o${i}${j})"`) + rect(x, y + KH - 14, KW, 14, 0, dark(c, .42)) + rect(x, y, KW, 8, 0, '#3a1f2a', 'opacity=".28"') + rect(x, y, 6, KH, 0, '#3a1f2a', 'opacity=".16"') + at(x, y + KH - 5, ic); };
let odaKlip = ''; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) odaKlip += clip(`tk-o${i}${j}`, rect(kx(i), ky(j), KW, KH, 0, '#fff'));
const avize = (x, h = 22) => line(`M${x} ${-KH + 5}V${-KH + 5 + h}`, '#5a3a3a', 2.5) + path(`M${x - 15} ${-KH + 18 + h}Q${x} ${-KH - 8 + h} ${x + 15} ${-KH + 18 + h}Z`, '#fff2c4');

// A1: davulcu
const davul = at(64, 0, komsu({ giysi: '#c8483c', sac: '#3a2430', ust: path('M-20 -62Q-22 -88 0 -86Q22 -88 19 -62Q12 -74 0 -74Q-12 -74 -20 -62Z', '#3a2430') + line('M-13 -49q6 -5 12 0q6 -5 12 0', '#3a2430', 5), yuz: line('M-12 -63q4 -5 8 0M3 -63q4 -5 8 0', GECE, 2.6) + al() + ell(0, -45, 5, 4, '#7a1f35') }))
  + g(circ(74, -26, 32, '#8a4f2c') + circ(74, -28, 31, '#e3b25a') + circ(74, -28, 26, '#fff3da') + line('M46 -40L52 -14M102 -40L96 -14', '#c8483c', 3) + path(star(74, -28, 10), SARI), 'class="tk-tit"')
  + at(50, -40, g(line('M0 0L26 -22', '#f6c39c', 8) + line('M22 -18L46 -34', '#8a5a3a', 5) + circ(48, -35, 6, '#fff3da'), 'class="tk-vur"')) + at(42, -34, g(line('M0 0L18 8', '#f6c39c', 8) + line('M16 8L36 2', '#8a5a3a', 5) + circ(38, 1, 6, '#fff3da'), 'class="tk-vur2"')) + rect(8, -112, 34, 40, 3, '#7c2a38') + rect(12, -108, 26, 32, 2, '#ffd9a0') + path('M16 -80l9 -14l7 8l4 -5v11Z', '#c8483c');
// A2: uyuyamayan komşu, yastık kulaklarda
const uykusuz = rect(18, -52, 12, 52, 4, '#7a4a5a') + rect(18, -30, 150, 24, 6, '#a5647a') + rect(158, -36, 11, 36, 4, '#7a4a5a') + at(66, -14, ell(0, -54, 34, 19, '#fff') + ell(0, -50, 34, 15, '#d8dcf5') + komsu({ giysi: '#8b7fd6', sac: '#c98a3c', ust: path('M-19 -66Q-20 -86 -2 -83L6 -92L8 -82Q20 -80 18 -64Q8 -74 -19 -66Z', '#c98a3c'), yuz: circ(-8, -61, 6.5, '#fff') + circ(7, -61, 6.5, '#fff') + circ(-6, -61, 2.8, GECE) + circ(9, -61, 2.8, GECE) + line('M-9 -48q3 -4 6 0t6 0', GECE, 2.6) + line('M-15 -71L-5 -68M14 -71L4 -68', '#8a5a2a', 3) }) + ell(-25, -58, 12, 15, '#fff') + ell(25, -58, 12, 15, '#fff') + line('M-22 -34L-26 -50M22 -34L26 -50', '#f6c39c', 8))
  + path('M28 -30Q30 -46 66 -44Q150 -46 166 -30V-6H28Z', '#5f86d6') + path('M28 -30Q30 -46 66 -44Q150 -46 166 -30V-24Q100 -34 28 -22Z', '#9bb8f2') + nokta(dizi(8, i => [46 + i * 16, -12 - (i % 2) * 6]), 3, '#fff', 'opacity=".7"') + rect(112, -112, 40, 40, 20, '#4a5aa8') + rect(116, -108, 32, 32, 16, '#232c66') + circ(136, -96, 8, '#fff3cf') + circ(140, -99, 7, '#232c66');
// A3: taşan küvet
const kuvet = path('M34 -6l-8 6M146 -6l8 6', 'none', `stroke="${SARI}" stroke-width="8" stroke-linecap="round"`) + at(74, -26, komsu({ giysi: '#f6c39c', yuz: line('M-12 -62q4 -5 8 0M3 -62q4 -5 8 0', GECE, 2.6) + al() + ell(0, -48, 6, 5, '#7a1f35'), ust: path('M-21 -66Q-22 -90 0 -90Q22 -90 20 -66Q0 -74 -21 -66Z', PEMBE) + nokta([[-10, -78], [2, -82], [11, -75]], 2.6, '#fff') }))
  + path('M18 -62H162Q162 -8 128 -6H52Q18 -8 18 -62Z', '#c9d6ea') + path('M18 -62H162Q160 -24 128 -20H52Q20 -24 18 -62Z', '#fff') + rect(12, -68, 156, 11, 5, '#fff') + rect(12, -60, 156, 4, 2, '#a9bbd6') + line('M160 -68V-92Q160 -102 148 -102H140', '#e3b25a', 7) + rect(136, -103, 10, 14, 3, '#e3b25a') + line('M141 -88V-70', SU, 7)
  + [[30, -70, 9], [46, -74, 12], [100, -73, 12], [118, -70, 9], [132, -72, 10]].map(a => circ(...a, '#fff')).join('') + path('M10 -66Q22 -72 34 -66Q30 -40 36 -24Q30 -14 24 -26Q18 -44 10 -66ZM146 -66Q160 -72 172 -66Q172 -30 162 -18Q152 -20 154 -40Z', SU) + path('M0 -2Q20 -14 60 -8T130 -9T180 -4V5H0Z', SU) + line('M20 -4h30M90 -5h40', '#fff', 3, 'opacity=".7"') + rect(18, -122, 40, 26, 4, '#fff', 'opacity=".55"') + line('M24 -104l12 -12', '#fff', 4);
// B1: kokuyu alan dede
const dede = at(100, 0, komsu({ giysi: '#5a9a6e', ust: path('M-20 -62Q-24 -76 -14 -78Q-16 -66 -18 -54ZM18 -62Q24 -74 15 -78Q15 -66 17 -54Z', '#f3f0f7') + path('M0 -52Q-10 -58 -17 -49Q-8 -44 0 -48Q8 -44 16 -49Q9 -58 0 -52Z', '#f3f0f7'), yuz: line('M-12 -66q4 -5 8 0M4 -66q4 -5 8 0', GECE, 2.6) + al(-13, 12, -56) + ell(0, -57, 5, 4, '#e59a80') + path('M-5 -40q5 5 10 0Z', '#7a1f35') }), { r: -7 }) + line('M84 -26Q66 -22 58 -36M118 -26Q136 -24 144 -38', '#5a9a6e', 9) + circ(57, -39, 6, '#f6c39c') + circ(145, -41, 6, '#f6c39c')
  + rect(10, -118, 40, 34, 3, '#8a5a3a') + rect(14, -114, 32, 26, 2, '#bfe0d2') + path('M14 -88l10 -13l8 8l6 -6l8 11Z', '#4c9a78') + rect(8, -34, 30, 34, 4, '#8a4f3c') + rect(4, -40, 38, 8, 3, '#b56b4c') + path('M16 -40v-14h14v14Z', '#e3b25a') + path('M8 -52L16 -74H30L38 -52Z', '#fff2c4') + avize(140, 10);
// B3: salonda şemsiye
const semsiye = path('M44 -6V-60Q44 -76 62 -76H112Q130 -76 130 -60V-6Z', '#7a4aa0') + path('M44 -10V-60Q44 -72 62 -72H112Q124 -72 126 -60V-10Z', '#9a66c4') + at(86, -10, komsu({ giysi: '#e8a13c', sac: '#6a3a2a', ust: path('M-20 -52Q-28 -84 0 -84Q28 -84 20 -52Q16 -72 0 -72Q-16 -72 -20 -52Z', '#6a3a2a') + circ(0, -86, 9, '#6a3a2a'), yuz: gozN(-8, 7, -61) + line('M-13 -68h9M4 -68h9', '#6a3a2a', 3) + line('M-6 -47q6 -5 12 0', GECE, 2.8) + al() })) + rect(36, -38, 20, 34, 8, '#8a55b4') + rect(118, -38, 20, 34, 8, '#8a55b4') + line('M112 -32V-104', '#5a3a3a', 4) + circ(112, -34, 6, '#f6c39c') + path('M52 -98Q58 -134 104 -134Q152 -134 164 -98Q150 -106 136 -98Q122 -106 108 -98Q94 -106 80 -98Q66 -106 52 -98Z', '#c8483c') + path('M80 -98Q86 -128 104 -134Q92 -134 80 -130Q58 -120 52 -98Q66 -106 80 -98Z', '#f0705c') + path('M136 -98Q130 -128 104 -134Q152 -134 164 -98Q150 -106 136 -98Z', '#a83a3f') + path('M8 -26H36L32 0H12Z', '#4d8fd6') + ell(22, -26, 14, 4, SU) + ell(150, -1, 24, 5, SU);
// C1: mantı kazanı
const manti = rect(10, -112, 60, 8, 2, '#7a4a3a') + rect(16, -128, 11, 16, 3, '#5a9a6e') + rect(31, -126, 11, 14, 3, '#c8483c') + rect(46, -130, 13, 18, 3, '#fff') + slab(8, -46, 86, 46, 4, '#e9e4f2') + rect(18, -36, 66, 28, 4, '#3a3558') + rect(24, -30, 54, 16, 3, '#ffab4a') + circ(24, -41, 2.6, '#c8483c') + circ(36, -41, 2.6, '#c8483c')
  + path('M16 -86H86V-58Q86 -48 74 -48H28Q16 -48 16 -58Z', '#a8323c') + path('M16 -86H70V-48H28Q16 -48 16 -58Z', '#e05a4e') + rect(8, -80, 12, 8, 4, '#7c2a38') + rect(82, -80, 12, 8, 4, '#7c2a38') + ell(51, -87, 36, 8, '#fff7e6') + [[30, -90], [44, -93], [58, -92], [70, -89]].map(p => path(`M${p[0] - 8} ${p[1] + 3}q2 -12 8 -11q6 -1 8 11Z`, '#f3d9a4')).join('') + line('M24 -78V-60', '#fff', 5, 'opacity=".5"')
  + at(134, 0, komsu({ giysi: '#e8a13c', yuz: line('M-12 -61q4 -5 8 0M3 -61q4 -5 8 0', GECE, 2.6) + al() + path('M-6 -50q6 8 12 0Z', '#7a1f35'), ust: path('M-22 -54Q-24 -84 0 -84Q24 -84 21 -54Q16 -72 0 -72Q-14 -72 -22 -54Z', '#4c9a9a') + nokta([[-13, -73], [0, -78], [12, -74]], 2.4, '#fff') + path('M-12 -34H12V0H-14Z', '#fff', 'opacity=".9"') })) + line('M116 -30Q102 -34 96 -58', '#e8a13c', 9) + circ(96, -62, 6, '#f6c39c') + line('M97 -64L72 -106', '#8a5a3a', 5) + ell(71, -109, 7, 9, '#8a5a3a');
// C3: blender
const blender = rect(0, -46, 118, 46, 3, '#8a5a4a') + rect(0, -50, 122, 8, 3, '#fff3da') + rect(10, -36, 44, 32, 3, '#a56e58') + rect(62, -36, 44, 32, 3, '#a56e58') + circ(48, -20, 3, SARI) + circ(68, -20, 3, SARI)
  + g(path('M28 -50L34 -72H78L84 -50Z', dark(TURUNCU, .25)) + path('M28 -50L34 -72H70L74 -50Z', TURUNCU) + circ(56, -60, 6, '#fff3da') + line('M56 -60V-65', '#7a3a2a', 2.6) + path('M32 -122H80L74 -72H38Z', '#e6f4ff', 'opacity=".75"') + path('M35 -98Q46 -110 56 -100T77 -100L74 -72H38Z', '#f0698c') + path('M44 -90q12 -10 24 0M46 -80q10 -8 20 0', 'none', 'stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"') + rect(28, -130, 56, 10, 4, TURUNCU) + rect(48, -136, 16, 8, 3, dark(TURUNCU, .25)) + line('M80 -114Q96 -112 90 -84H78', TURUNCU, 6) + line('M41 -114L44 -80', '#fff', 4, 'opacity=".8"'), 'class="tk-tit"')
  + at(142, 0, komsu({ giysi: '#4fae9a', sac: '#e0662e', ust: path('M-21 -56Q-26 -84 0 -84Q26 -84 20 -56Q18 -74 4 -73Q-14 -72 -21 -56Z', '#e0662e') + circ(-20, -78, 9, '#e0662e') + circ(19, -78, 9, '#e0662e'), yuz: gozN(-9, 6, -61) + al() + path('M-8 -52q7 9 13 0Z', '#7a1f35') })) + line('M124 -32Q108 -44 94 -58', '#4fae9a', 9) + circ(90, -60, 6, '#f6c39c');

const cini = (i, j, c) => line(dizi(8, k => `M${kx(i) + k * 24} ${ky(j)}V${taban(j) - 14}`).join('') + dizi(6, k => `M${kx(i)} ${ky(j) + k * 24}H${kx(i) + KW}`).join(''), c, 2, 'opacity=".45"').replace(/M(\d+) (\d+)V/g, 'M$1 $2V');
const serit = (i, j, c) => line(dizi(7, k => `M${kx(i) + 16 + k * 25} ${ky(j) + 4}V${taban(j) - 14}`).join(''), c, 7, 'opacity=".35" stroke-linecap="butt"');
const puan = (i, j, c) => nokta(dizi(28, k => [kx(i) + 14 + (k % 7) * 25, ky(j) + 18 + Math.floor(k / 7) * 32]), 3.4, c, 'opacity=".5"');
ev += oda(0, 0, '#ffb58a', davul, serit(0, 0, '#ff8f6b')) + oda(1, 0, '#a9a4ea', uykusuz, puan(1, 0, '#8078d0')) + oda(2, 0, '#bfeee2', kuvet, cini(2, 0, '#7cc9ba'))
  + oda(0, 1, '#ffe08f', dede, puan(0, 1, '#f0b84a')) + oda(2, 1, '#ffc3b0', semsiye, serit(2, 1, '#f59a86'))
  + oda(0, 2, '#ffd06a', manti, cini(0, 2, '#eda33c')) + oda(2, 2, '#ffd9c0', at(KW, 0, blender, { s: [-1, 1] }), puan(2, 2, '#f0a07c'));
// karanlık odalar: soru işareti ve meraklı gözler
const kor = (i, j, ic) => rect(kx(i), ky(j), KW, KH, 3, '#1c2656') + rect(kx(i), ky(j) + KH - 14, KW, 14, 0, '#10183c') + rect(kx(i), ky(j), KW, 8, 0, '#0a1030', 'opacity=".5"') + at(kx(i), ky(j), ic);
ev += kor(1, 1, path('M96 20h56v58h-56z', '#2b3a80') + line('M124 20V78M96 49H152', '#141b46', 5) + text(56, 92, 86, SARI, '?', 'class="tk-merak"') + g(ell(112, 108, 8, 10, '#dff3ff') + ell(134, 108, 8, 10, '#dff3ff') + circ(110, 109, 3.6, GECE) + circ(132, 109, 3.6, GECE), 'class="tk-gir"'));
ev += kor(1, 2, path('M20 138V84Q20 72 32 72H66Q78 72 78 84V138Z', '#2b3a80') + text(134, 92, 86, SARI, '?', gec(2, 'tk-merak')) + g('<circle cx="40" cy="104" r="12" fill="#dff3ff" stroke="#8fd3a0" stroke-width="4"/><circle cx="68" cy="104" r="12" fill="#dff3ff" stroke="#8fd3a0" stroke-width="4"/>' + circ(43, 105, 4, GECE) + circ(71, 105, 4, GECE), gec(2.4, 'tk-gir')));
// sırayla sönen odalar
[[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]].forEach(([i, j], k) => { ev += rect(kx(i), ky(j), KW, KH, 3, '#141c4a', gec(18 - k * 3 - 2, 'tk-son')); });

// ---------- üç kural: koku yukarı, su aşağı, ses yana ----------
const damla = (x, y, k = 1, x2 = '') => g(path(`M${x} ${y - 15 * k}Q${x + 11 * k} ${y - 1} ${x + 9 * k} ${y + 5 * k}A9.5 ${9.5 * k} 0 0 1 ${x - 9 * k} ${y + 5 * k}Q${x - 11 * k} ${y - 1} ${x} ${y - 15 * k}Z`, '#5fc4d6') + ell(x - 3 * k, y + 4 * k, 2.4 * k, 3.6 * k, '#fff', 'opacity=".85"'), x2);
const dalga = (x, y, q, s, c = '#fff', w = 6) => line(`M${x} ${y - q}Q${n(x + q * .85)} ${y} ${x} ${y + q}`, c, w, gec(s, 'tk-ses'));
const etki = () => {
  let e = '';
  // C1 -> B1: buhar döşemeyi geçip dedenin burnuna çıkar
  const puf = [[50, 2, 88, 13], [42, 2, 112, 15], [54, 2, 134, 17], [44, 1, 6, 17], [36, 1, 32, 16], [48, 1, 54, 14], [58, 1, 72, 11], [64, 1, 86, 7]];
  e += g(puf.map(([a, j, b, q]) => circ(kx(0) + a, taban(j) - b, q, '#fff')).join(''), 'opacity=".72"') + g(puf.map(([a, j, b, q]) => circ(kx(0) + a - q * .3, taban(j) - b + q * .35, q * .55, '#e4d6e6')).join(''), 'opacity=".45"') + [[56, 2, 96, 9, 0], [38, 2, 118, 11, 1.2], [58, 2, 128, 10, 2.3], [30, 1, 14, 10, .6], [56, 1, 36, 9, 1.8], [44, 1, 60, 8, 3]].map(([a, j, b, q, s]) => circ(kx(0) + a, taban(j) - b, q, '#fff', gec(s, 'tk-buh'))).join('') + line(`M${kx(0) + 66} ${taban(1) - 88}q8 -10 15 -1t9 0`, '#fff', 4, 'opacity=".9"');
  // A3 -> B3: su tavandan sızar
  e += path(`M${kx(2) + 26} ${taban(0) - 4}H${kx(2) + 168}V${ky(1)}Q${kx(2) + 160} ${ky(1) + 14} ${kx(2) + 148} ${ky(1) + 3}Q${kx(2) + 130} ${ky(1) + 20} ${kx(2) + 112} ${ky(1) + 3}Q${kx(2) + 88} ${ky(1) + 12} ${kx(2) + 74} ${ky(1) + 3}Q${kx(2) + 54} ${ky(1) + 24} ${kx(2) + 40} ${ky(1) + 2}L${kx(2) + 26} ${ky(1)}Z`, SU, 'opacity=".92"') + [[22, 0, 60], [40, .7, 30], [158, 1.1, 48], [172, .3, 80]].map(([a, s, b]) => damla(kx(2) + a, ky(1) + b, .8, gec(s, 'tk-dam'))).join('');
  // A1 -> A2: davul sesi duvarı geçer
  e += [[-66, 17], [-43, 25], [-20, 33], [4, 41], [27, 48]].map(([a, q], k) => dalga(kx(1) + a, taban(0) - 72, q, 1.8 - k * .3, '#fffaf0', 7)).join('');
  // C3 -> Müzeyyen: blender sesi
  return e + [[-24, 18], [-4, 27], [17, 36]].map(([a, q], k) => dalga(EX + EW + a - 6, taban(2) - 84, q, 1.8 - k * .4, k ? '#d9552c' : '#fffaf0', 7)).join('');
};
ev += etki() + text(kx(0) + 102, ky(0) + 36, 26, '#c8483c', '♪', gec(.4, 'tk-nota')) + text(kx(0) + 164, ky(0) + 34, 22, '#c8483c', '♫', gec(1.7, 'tk-nota'));
body += ev;

// ---------- mantar pano: üç kural ----------
body += rect(912, 96, 268, 214, 10, '#070c24', 'opacity=".35"') + slab(904, 84, 268, 216, 10, '#8a5a4a') + rect(916, 96, 244, 190, 5, '#d6a066') + nokta(dizi(36, () => [924 + r() * 228, 104 + r() * 174]), 2, '#b57f48');
const kart = (x, y, rot, c, ic) => at(x, y, rect(-33, -46, 66, 100, 5, '#5a3428', 'opacity=".35" transform="translate(3 4)"') + rect(-33, -46, 66, 100, 5, '#fffaf0') + rect(-33, -46, 66, 9, 4, c) + ic, { r: rot });
const ok = (x, y, rot, c) => at(x, y, path('M0 -15L15 3H6V15H-6V3H-15Z', c), { r: rot });
body += kart(958, 190, -5, TURUNCU, ok(0, -14, 0, TURUNCU) + line('M-13 42q-7 -8 0 -16t0 -16M0 42q-7 -8 0 -16t0 -16M13 42q-7 -8 0 -16t0 -16', '#8a93c4', 5)) + kart(1038, 202, 3, SU, damla(0, -8, 1.25) + ok(0, 32, 180, '#3f9fb0')) + kart(1117, 188, -2, SARI, text(0, 12, 46, '#5a4bb0', '♪') + ok(-14, 34, -90, '#e09b1f') + ok(14, 34, 90, '#e09b1f'));
body += line('M960 142Q1000 172 1038 152Q1080 172 1117 140', '#c8483c', 3) + [[960, 142], [1038, 153], [1117, 140]].map(p => circ(p[0] + 1, p[1] + 3, 7, '#5a1f28', 'opacity=".5"') + circ(p[0], p[1], 7, '#f0533f') + circ(p[0] - 2, p[1] - 2, 2.4, '#fff')).join('');
// duvarda bardak izleri: geceler boyu dinlemiş
body += [[934, 392, 34], [1010, 360, 30], [1168, 372, 33], [1126, 446, 30], [1204, 470, 26], [906, 470, 27]].map(([x, y, q], i) => `<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#c5d2ff" stroke-width="6" opacity="${[.34, .2, .3, .22, .16, .24][i]}" ${i % 2 ? 'stroke-dasharray="70 16"' : ''}/><circle cx="${x}" cy="${y}" r="${q - 7}" fill="none" stroke="#c5d2ff" stroke-width="2" opacity=".14"/>`).join('');

// ---------- aile portreleri: çay bardağı anneanne, bıyıklı fincan dede ----------
const cerceve = (x, y, ic) => at(x, y, ell(5, 8, 58, 70, '#070c24', 'opacity=".35"') + ell(0, 0, 58, 70, '#a8742f') + ell(0, -2, 56, 67, '#e3b25a') + ell(0, 0, 44, 55, '#3a2a4c') + ell(0, 0, 41, 52, '#e9cfa6') + ic + path('M-30 -30Q-22 -48 -4 -50', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"') + circ(0, -70, 7, '#e3b25a'));
body += cerceve(1420, 146, path('M-19 -32H19Q19 -8 11 2Q19 14 17 34H-17Q-19 14 -11 2Q-19 -8 -19 -32Z', '#fff', 'opacity=".75"') + path('M-16 -20H16Q15 -6 9 2Q16 14 14 31H-14Q-16 14 -9 2Q-15 -6 -16 -20Z', '#b5361f') + ell(0, 38, 27, 6, '#fff') + ell(0, 36, 27, 5, '#f0a3a0') + circ(-6, -10, 2.8, GECE) + circ(6, -10, 2.8, GECE) + line('M-4 -3q4 3 8 0', GECE, 2.4) + path('M-15 -38Q0 -50 15 -38L12 -32H-12Z', '#e8e2f2') + circ(0, -46, 7, '#e8e2f2'));
body += cerceve(1544, 172, path('M-26 -16H22Q22 24 6 26H-10Q-26 24 -26 -16Z', '#fff') + line('M22 -8Q38 -6 32 8Q26 16 18 12', '#fff', 6) + line('M-24 2Q-2 10 20 2', '#4d8fd6', 4) + ell(-2, 31, 28, 6, '#dfe6f7') + ell(-2, -16, 24, 6, '#6a3a24') + circ(-9, -6, 2.8, GECE) + circ(5, -6, 2.8, GECE) + path('M-2 6Q-10 0 -18 7Q-10 13 -2 9Q6 13 14 7Q6 0 -2 6Z', '#4a2a1f') + path('M-14 -20V-40H10V-20Z', '#34386b') + rect(-22, -23, 40, 5, 2, '#34386b'));

// ---------- tavanda su lekesi ----------
body += path('M1206 30Q1196 74 1236 78Q1252 104 1284 88Q1306 118 1336 88Q1376 92 1372 58Q1392 40 1380 30Z', '#7a6a58', 'opacity=".55"') + path('M1222 30Q1216 62 1248 64Q1264 84 1290 72Q1308 94 1330 70Q1358 72 1354 48Q1366 38 1362 30Z', '#a08a66', 'opacity=".45"') + path('M1262 30Q1262 50 1286 50Q1308 64 1326 46Q1340 42 1336 30Z', SU, 'opacity=".6"') + ell(1310, 52, 9, 6, SU);

// ---------- kalorifer borusu ve petek ----------
const boru = (d, w = 20) => line(d, '#4b456f', w + 6, 'stroke-linecap="butt"') + line(d, '#b9b2d4', w, 'stroke-linecap="butt"') + line(d, '#fff', w * .22, 'stroke-linecap="butt" opacity=".65" transform="translate(-4 -4)"');
body += boru('M1240 44V826') + boru('M1240 690H1330') + [130, 470, 690, 806].map(y => rect(1224, y - 13, 32, 26, 5, '#4b456f') + rect(1226, y - 12, 28, 22, 4, '#d8d2ec')).join('') + rect(1286, 672, 16, 36, 4, '#d8d2ec') + circ(1294, 662, 15, '#7c2a38') + circ(1294, 660, 13, '#d9604e') + nokta(dizi(6, i => [1294 + Math.cos(i * 1.047) * 9, 660 + Math.sin(i * 1.047) * 9]), 2, '#7c2a38');
// abajur
body += line('M1540 846V420', '#e3b25a', 9) + line('M1537 846V420', '#fff1c8', 2.6) + ell(1540, 852, 54, 11, '#a8742f') + ell(1540, 848, 52, 9, '#e3b25a') + glow(1540, 400, 330, 'tk-sicak', 'class="tk-lamba"') + path('M1500 318H1580L1622 436H1458Z', 'url(#tk-abajur)') + path('M1500 318H1516L1486 436H1458Z', '#fff', 'opacity=".25"') + rect(1452, 430, 176, 12, 5, '#c8483c') + rect(1496, 312, 88, 10, 5, '#c8483c') + line(dizi(14, i => `M${1460 + i * 13} 442v14`).join(''), SARI, 5) + path('M1458 456H1622L1700 840H1390Z', 'url(#tk-isin)', 'opacity=".4"');
body += shadow(1430, 850, 150, 13, .4) + many(6, i => rect(1326 + i * 34, 640, 31, 198, 14, '#3f3963') + rect(1326 + i * 34, 638, 30, 194, 14, 'url(#tk-petek)') + rect(1337 + i * 34, 660, 7, 146, 3, '#3f3963', 'opacity=".35"')) + rect(1320, 670, 212, 11, 5, '#a59fc6') + rect(1320, 790, 212, 11, 5, '#a59fc6') + rect(1338, 830, 14, 22, 3, '#4b456f') + rect(1498, 830, 14, 22, 3, '#4b456f');
// petekte kuruyan eldiven ve atkı, üstünde çay
body += path('M1376 636H1450V742H1376Z', dark(TURUNCU, .22)) + path('M1376 634H1440V738H1376Z', TURUNCU) + rect(1376, 654, 74, 13, 0, '#ffe2a0') + rect(1376, 696, 74, 13, 0, '#ffe2a0') + line(dizi(8, i => `M${1380 + i * 9.4} 740v15`).join(''), TURUNCU, 5) + rect(1372, 628, 82, 13, 6, lite(TURUNCU, .15))
  + at(1494, 638, ell(0, 0, 26, 6, '#fff') + path('M-13 -40H13Q13 -22 8 -16Q14 -8 12 -3H-12Q-14 -8 -8 -16Q-13 -22 -13 -40Z', '#fff', 'opacity=".7"') + path('M-11 -32H11Q11 -20 7 -15Q12 -8 10 -4H-10Q-12 -8 -7 -15Q-11 -20 -11 -32Z', '#c8432a') + line('M-4 -48q-7 -9 0 -17t0 -15M6 -48q-7 -9 0 -17', '#fff', 4, gec(1, 'tk-buh')));

// ---------- kilim ----------
body += path('M836 880H1206L1262 964H776Z', '#0a0f28', 'opacity=".35" transform="translate(4 8)"') + path('M836 876H1206L1262 960H776Z', '#8a2f45') + path('M850 884H1192L1236 950H802Z', '#c8483c') + path('M868 892H1174L1210 942H828Z', '#2f6f80') + line('M856 888H1186L1228 946H812Z', SARI, 3, 'stroke-dasharray="12 9"') + many(5, i => { const x = 890 + i * 65; return path(`M${x - 20} 917L${x} 899L${x + 20} 917L${x} 935Z`, SARI) + path(`M${x - 9} 917L${x} 909L${x + 9} 917L${x} 925Z`, '#c8483c'); }) + line(dizi(16, i => `M${n(836 + i * 24.6)} 876l2 -8M${n(778 + i * 32.2)} 960l-3 11`).join(''), '#ffe2a0', 4);

// ---------- Müzeyyen ----------
const MX = 1050, MY = 916, EGIM = -11;
const cam = 'M-99 -414Q-98 -434 -78 -436Q0 -444 78 -436Q98 -434 99 -414L131 -56Q130 -34 0 -32Q-130 -34 -131 -56Z';
const uzuv = d => line(d, '#5c86bd', 19) + line(d, '#d9eefc', 13);
const terlik = (x2 = '') => g(path('M-44 -2Q-46 -16 -24 -20H22Q36 -18 36 -2Q34 8 26 8H-34Q-42 8 -44 -2Z', '#8a2f45') + path('M-46 -4Q-48 -34 -14 -36Q14 -34 14 -6Q-16 2 -46 -4Z', PEMBE) + path('M-40 -10Q-38 -28 -16 -30', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"') + rect(-46, 0, 82, 9, 4.5, '#fff3da') + nokta(dizi(8, i => [-34 + Math.cos(i * .785) * 9, -32 + Math.sin(i * .785) * 9]), 6, '#fff3da') + circ(-34, -32, 11, '#fff') + circ(-37, -35, 4, '#fff'), x2);
const gozM = x => at(x, -284, ell(0, 0, 44, 50, GECE) + ell(0, 0, 39, 45, '#fff') + g(g(ell(-6, 2, 25, 29, '#8a5230') + ell(-6, 2, 23, 27, '#b8703c') + ell(-6, 2, 16, 19, '#1a1024') + circ(-15, -9, 9, '#fff') + circ(3, 13, 4.5, '#fff', 'opacity=".9"') + path('M-23 14Q-6 32 11 14Q2 27 -6 27T-23 14Z', '#ffd08a', 'opacity=".8"'), 'class="goz" data-r="10"') + g(path('M-60 -160H60V-44Q0 -28 -60 -44Z', '#a9d3ee') + line('M-60 -44Q0 -28 60 -44', '#4d76ac', 5), 'class="tk-kapak"'), 'clip-path="url(#tk-gk)"') + line(x < 0 ? 'M-34 -34L-48 -46M-20 -45L-28 -60M-2 -50L-4 -66' : 'M34 -34L48 -46M20 -45L28 -60M2 -50L4 -66', GECE, 5.5));
const zikzak = (y, c, w) => line(`M-140 ${y - 34}` + dizi(20, i => `L${-140 + i * 14 + 7} ${n(y - 34 + 38 * (1 - Math.abs(i * 14 - 133) / 140) + (i % 2 ? 9 : -9))}`).join(''), c, w);
const ayaklar = uzuv('M-56 -40V-16') + at(-62, -8, terlik()) + uzuv('M36 -52V-16') + at(32, -8, terlik('class="tk-ter1" style="transform-box:fill-box;transform-origin:center"'));
let muz = '';
muz += path(cam, '#6fa6dd', 'opacity=".28"') + `<ellipse cx="0" cy="-54" rx="127" ry="18" fill="#dff4ff" fill-opacity=".22" stroke="#fff" stroke-width="4" opacity=".6"/>` + path(cam, 'url(#tk-cam)') + path(cam, 'url(#tk-camsicak)');
// kalın dip (ters durduğu için tepede), içindeki kırılmalar
muz += path('M-99 -414Q-98 -434 -78 -436Q0 -444 78 -436Q98 -434 99 -414L103 -374Q0 -346 -103 -374Z', 'url(#tk-dip)') + path('M-90 -388Q0 -362 90 -388Q62 -372 0 -370T-90 -388Z', '#4f86c6', 'opacity=".8"') + line('M-102 -375Q0 -347 102 -375', '#fff', 6) + path('M-91 -418Q-88 -428 -72 -428H-62L-68 -390L-93 -397Z', '#fff', 'opacity=".95"') + path('M76 -426Q88 -426 90 -414L94 -398L82 -394Z', '#fff', 'opacity=".85"') + path('M-52 -392L-46 -406H48L52 -392Q0 -380 -52 -392Z', '#5f9ad6', 'opacity=".45"') + `<path d="${cam}" fill="none" stroke="#fff" stroke-width="5" opacity=".9"/>`;
muz += line('M-114 -110L-117 -68M-78 -92L-80 -48M78 -92L80 -48M114 -110L117 -68M-40 -70L-41 -42M40 -70L41 -42', '#fff', 3, 'opacity=".45"') + path('M-92 -330L-78 -330L-94 -204L-108 -204Z', 'url(#tk-parilti)') + path('M-70 -328H-64L-76 -238H-83Z', '#fff', 'opacity=".55"') + line('M96 -326L107 -210', '#fff', 6, 'opacity=".6"') + line('M-122 -60Q-60 -44 40 -43', '#fff', 7, 'opacity=".85"');
// kulak ve inci küpe
const kulak = path('M-104 -306Q-116 -346 -142 -334Q-164 -316 -150 -282Q-140 -256 -118 -254Q-104 -256 -104 -274Z', '#e59a8c') + path('M-104 -304Q-116 -340 -140 -330Q-158 -314 -146 -284Q-136 -262 -118 -260Q-106 -262 -106 -276Z', '#ffc9b4') + line('M-112 -302Q-120 -324 -134 -316Q-144 -304 -134 -288Q-126 -276 -118 -282', '#d9776c', 5) + circ(-116, -246, 8, '#fff') + circ(-118, -248, 3, '#ffe2a0');
muz += kulak;
// şal
const pus = dizi(15, i => { const t = i / 14, x = -128 + 256 * t, y = -146 + (1 - Math.abs(t - .5) * 2) * 86; return `M${n(x)} ${n(y - 4)}l${n((t - .5) * 8)} 24`; }).join('');
muz += line(pus, dark(SARI, .3), 8) + line(pus, SARI, 5) + path('M-122 -196Q0 -158 122 -196L132 -150Q74 -112 0 -58Q-74 -112 -132 -150Z', dark(SARI, .3), 'transform="translate(0 6)"') + path('M-122 -196Q0 -158 122 -196L132 -150Q74 -112 0 -58Q-74 -112 -132 -150Z', SARI)
  + g(zikzak(-150, TURUNCU, 9) + zikzak(-126, '#c23f5e', 9) + zikzak(-102, '#3f9f97', 9) + zikzak(-78, TURUNCU, 9) + line(dizi(24, i => `M${-132 + i * 11.5} -200V-50`).join(''), '#7a3a20', 1.6, 'opacity=".28"') + path('M-132 -200Q0 -160 132 -200V-184Q0 -146 -132 -184Z', '#fff', 'opacity=".28"'), 'clip-path="url(#tk-sal)"') + circ(0, -168, 15, '#8a2f45') + circ(-1, -170, 13, '#e0517a') + circ(-5, -174, 4, '#fff', 'opacity=".8"');
// yüz
muz += ell(-84, -222, 15, 10, '#ff7f8f', 'opacity=".6"') + ell(84, -222, 15, 10, '#ff7f8f', 'opacity=".6"') + g(gozM(-45) + gozM(45), 'class="tk-iri"') + g(line('M-88 -340Q-70 -360 -38 -358M38 -358Q70 -360 88 -340', '#3a2430', 8), 'class="tk-usul"') + g(line('M-90 -366Q-66 -388 -36 -380M36 -380Q66 -388 90 -366', '#3a2430', 8), 'class="tk-sak"');
muz += g(path('M-22 -212Q-10 -223 0 -216Q10 -223 22 -212Q10 -197 0 -197T-22 -212Z', '#d63a5a') + line('M-20 -212Q0 -206 20 -212', '#7a1f35', 3) + line('M-13 -216q4 -3 7 -2', '#fff', 2.4, 'opacity=".8"'), 'class="tk-usul"') + g(ell(0, -206, 17, 21, '#d63a5a') + ell(0, -205, 11, 15, '#5a1428'), 'class="tk-sak"');
// kollar: biri kulağa siper, öteki "şşt"
const siper = uzuv('M-120 -172Q-158 -186 -146 -236') + g(ell(-146, -246, 17, 19, '#5c86bd') + ell(-147, -248, 15, 17, '#eaf7ff') + line('M-157 -252L-172 -280M-150 -260L-160 -296M-140 -260L-146 -292M-134 -244L-122 -262', '#5c86bd', 14) + line('M-157 -252L-172 -280M-150 -260L-160 -296M-140 -260L-146 -292M-134 -244L-122 -262', '#eaf7ff', 10));
muz += siper;
muz += at(122, -170, g(uzuv('M0 0Q58 28 22 38Q-34 46 -84 14') + ell(-96, 2, 22, 18, '#5c86bd') + ell(-97, 0, 20, 16, '#eaf7ff') + line('M-112 -4L-119 -50', '#5c86bd', 17) + line('M-112 -4L-119 -50', '#eaf7ff', 12.5) + line('M-92 9q-9 0 -13 -5M-88 -1q-9 0 -13 -5', '#8fb6de', 3), 'class="tk-el tk-usul"') + g(uzuv('M0 0Q50 -10 58 -62') + ell(58, -74, 18, 18, '#5c86bd') + ell(57, -76, 16, 16, '#eaf7ff') + line('M48 -86L40 -104M58 -90V-112M69 -86L78 -103', '#5c86bd', 14) + line('M48 -86L40 -104M58 -90V-112M69 -86L78 -103', '#eaf7ff', 10), 'class="tk-sak"'));
// başında boncuklu dantel örtü
muz += path('M-62 -434Q0 -450 62 -434Q70 -430 66 -420' + dizi(7, i => `q-9.400 19 -18.900 ${[2, 1.4, .7, 0, -.7, -1.4, -2][i]}`).join('') + 'Q-70 -430 -62 -434Z', '#fff8ea') + ell(0, -438, 50, 6, '#fff') + nokta(dizi(7, i => [56 - i * 18.8, -424 + (3 - Math.abs(i - 3)) * 1.4]), 3, '#c79ab0') + dizi(7, i => { const x = 56.6 - i * 18.9, y = -406 + (3 - Math.abs(i - 3)) * 1.8; return circ(x, y, 6, [TURUNCU, '#3f9f97', '#e0517a'][i % 3]) + circ(x - 2, y - 2, 1.9, '#fff'); }).join('');
muz += g(line('M-136 -446l-24 -24M-64 -470l-8 -34M64 -470l8 -34M136 -446l24 -24', '#fff6d0', 10), 'class="tk-sak"');
body += shadow(MX, MY + 8, 150, 15, .5) + at(MX, MY, g(ayaklar + g(g(muz, `transform="translate(0 -14) rotate(${EGIM})"`), 'class="tk-egil"'), 'class="tk-hop"'), { x2: 'class="kisi"' });
// yumak: şalın ucu hâlâ örülüyor
body += line('M1122 790Q1196 806 1176 880T1232 938Q1250 950 1230 958', dark(SARI, .15), 4) + shadow(1206, 966, 42, 7, .4) + circ(1204, 936, 31, dark(SARI, .3)) + circ(1202, 933, 29, SARI) + line('M1178 920Q1200 908 1226 922M1176 934Q1200 920 1230 936M1182 950Q1204 936 1226 950M1192 908Q1188 934 1200 960M1210 906Q1206 934 1216 958', '#d98a2b', 3.4) + line('M1216 912L1262 876M1190 912L1172 868', '#fff3da', 6) + circ(1264, 874, 7, '#c8483c') + circ(1171, 865, 7, '#c8483c');

// ---------- damla ve leğen ----------
let legen = ell(1322, 948, 88, 12, '#000', 'opacity=".4"') + path('M1236 884H1408L1390 940Q1386 950 1372 950H1272Q1258 950 1254 940Z', '#2f7f9a') + path('M1236 884H1360L1350 950H1272Q1258 950 1254 940Z', '#4fb0c4') + ell(1322, 884, 90, 17, '#7fd6e2') + ell(1322, 885, 79, 12, '#1f5f7a') + ell(1322, 888, 75, 9, SU) + line('M1252 900Q1256 924 1264 938', '#fff', 6, 'opacity=".5"');
legen += `<ellipse cx="1310" cy="887" rx="30" ry="5" fill="none" stroke="#fff" stroke-width="3" class="tk-halka"/>` + g(path('M1336 884L1392 880L1380 896H1350Z', '#fffaf0') + path('M1348 882L1364 858L1378 881Z', '#fff') + path('M1364 858L1378 881L1366 882Z', '#cfd6ea') + path('M1350 896L1364 882L1380 896Z', '#cfd6ea'), 'class="tk-kay"') + damla(1310, 74, 1, 'class="tk-dus" style="transform-box:fill-box;transform-origin:center"') + damla(1310, 74, .55);
body += g(legen, 'transform="translate(28 6)"');
body += rect(0, 0, 1600, 1000, 0, 'url(#tk-kose)');

// ---------- ışık kapanınca: bebek evi parlar, çatı katında bir bebek evi daha ----------
const delik = (x, y, w, h) => `M${x} ${y}V${y + h}H${x + w}V${y}Z`;
const catiDelik = `M${OX - 80} ${EY - 4}V126L${OX} 72L${OX + 80} 126V${EY - 4}Z`;
let ortu = `<path fill-rule="evenodd" d="M0 0H1600V1000H0Z${dizi(9, k => delik(kx(k % 3), ky(Math.floor(k / 3)), KW, KH)).join('')}" fill="#050a22" opacity=".83"/>` + glow(OX, EY + EH / 2, 560, 'tk-hale', 'opacity=".75"');
ortu += `<path d="${dizi(9, k => delik(kx(k % 3), ky(Math.floor(k / 3)), KW, KH)).join('')}" fill="none" stroke="#ffdf94" stroke-width="5" opacity=".9"/>`;
// eskiden karanlık olan iki oda: çarşaf hayalet ve kitap kurdu
ortu += oda(1, 1, '#8f8be0', avize(150, 12) + line('M10 -96H170', '#fff3da', 3) + at(84, 0, path('M-40 -8Q-38 -50 -34 -74Q-28 -108 0 -108Q28 -108 34 -74Q38 -50 40 -8Q32 4 22 -6Q12 6 0 -6Q-12 6 -22 -6Q-34 4 -40 -8Z', '#fff') + ell(-13, -68, 11, 13, GECE) + ell(13, -68, 11, 13, GECE) + circ(-16, -72, 3.6, '#fff') + circ(10, -72, 3.6, '#fff') + ell(-26, -48, 6, 4, '#ff9d8e') + ell(26, -48, 6, 4, '#ff9d8e') + line('M-6 -48q6 6 12 0', GECE, 4) + line('M-18 -100L-24 -124M18 -100L24 -124', '#FF7A66', 9)), puan(1, 1, '#c5c2ff'))
  + oda(1, 2, '#7fc98f', rect(8, -118, 60, 8, 2, '#7a4a3a') + rect(12, -146, 10, 28, 1, '#c8483c') + rect(24, -142, 12, 24, 1, SARI) + rect(38, -146, 9, 28, 1, '#4d8fd6') + rect(49, -140, 12, 22, 1, '#fff') + avize(142, 12) + at(92, 0, rect(-36, -84, 72, 74, 22, '#4c9a4c') + rect(-36, -86, 72, 70, 22, '#93cf7b') + path('M-28 -82Q-24 -108 0 -108Q24 -108 28 -82Z', '#ffcf3d') + path('M-28 -82Q-24 -108 0 -108Q-10 -100 -10 -82Z', '#f0533f') + path('M28 -82Q24 -108 0 -108Q10 -100 10 -82Z', '#3f8df0') + line('M-14 -112L14 -112', '#f0533f', 6) + `<path d="M-15 -60h0M15 -60h0" stroke="#22262e" stroke-width="32" stroke-linecap="round"/>` + nokta([[-15, -60], [15, -60]], 12, '#fff') + nokta([[-13, -56], [13, -56]], 5, GECE) + path('M-40 -34Q-20 -44 0 -34Q20 -44 40 -34V-6Q20 -14 0 -6Q-20 -14 -40 -6Z', '#e5484d') + path('M-35 -34Q-18 -42 0 -33Q18 -42 35 -34V-10Q18 -16 0 -9Q-18 -16 -35 -10Z', '#fffaf0') + line('M0 -33V-9', '#c9b79a', 3)), serit(1, 2, '#5fae58'));
ortu += etki();
// çatı katı: minik ev, minik Müzeyyen
let mini = glow(OX, 140, 150, 'tk-sicak') + path(catiDelik, '#ffd77a') + path(`M${OX - 80} ${EY - 4}V180H${OX + 80}V${EY - 4}Z`, '#b56b4c') + `<path d="${catiDelik}" fill="none" stroke="#fff1c4" stroke-width="6" stroke-linejoin="round"/>`;
mini += at(OX - 26, 184, path('M-40 -62L0 -92L40 -62Z', '#c6503f') + rect(-34, -64, 68, 64, 2, '#fff8e4') + dizi(9, k => rect(-29 + (k % 3) * 20.5, -59 + Math.floor(k / 3) * 20, 17, 16, 1, ['#ff9d5c', '#5f86d6', '#7FD1C7', '#ffb02e', '#6a5ac0', '#f08aa6', '#e8743b', '#4c9a78', '#c8483c'][k])).join('') + nokta(dizi(5, k => [[-20, -49], [20, -49], [0, -29], [-20, -9], [20, -9]][k]), 3.6, '#fff8e4'));
mini += at(OX + 46, 184, g(line('M-8 -8V-2M8 -8V-2', '#4d76ac', 5) + nokta([[-10, -1], [8, -1]], 4.5, PEMBE) + path('M-19 -66H19L25 -8H-25Z', '#8fc3ec') + path('M-19 -66H19L20 -58H-20Z', '#fff') + `<path d="M-19 -66H19L25 -8H-25Z" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>` + path('M-23 -30Q0 -24 23 -30L24 -22L0 -8L-24 -22Z', TURUNCU) + nokta([[-8, -45], [8, -45]], 7.5, '#fff') + nokta([[-10, -45], [6, -45]], 3.6, GECE) + line('M-3 -34h5', '#c23f5e', 4) + circ(-24, -46, 5, '#ffc9b4'), 'transform="rotate(-10)"'));
ortu += mini;
// Müzeyyen: camın kenarı ışığı yakalar, gözleri parlar
const gozK = x => at(x, -284, ell(0, 0, 40, 46, '#fff') + g(ell(-6, 2, 19, 23, '#120c1e') + circ(-13, -8, 7.5, '#fff') + circ(1, 11, 3.6, '#fff'), 'class="goz" data-r="12"'));
ortu += at(MX, MY, g(g(`<path d="${cam}" fill="#7fb4e4" fill-opacity=".12" stroke="#bfe6ff" stroke-width="5" opacity=".75"/>` + line('M-102 -375Q0 -347 102 -375', '#bfe6ff', 4, 'opacity=".7"') + line('M-128 -60L-99 -414', SARI, 7, 'opacity=".9"') + g(kulak, 'opacity=".75"') + g(siper, 'opacity=".8"') + path('M-122 -196Q0 -158 122 -196L132 -150Q74 -112 0 -58Q-74 -112 -132 -150Z', SARI, 'opacity=".2"') + gozK(-45) + gozK(45) + path('M-13 -212Q0 -222 13 -212Q0 -200 -13 -212Z', '#f0688a'), `transform="translate(0 -14) rotate(${EGIM})"`), 'class="tk-egil"'));
ortu += ell(521, 792, 7, 8, '#fff') + circ(520, 793, 3.6, GECE);

save('tikirti', { defs: defs + odaKlip, css, body, ortu });

// oyunun çizimleri (tikirti-oyun.mjs) aynı komşuları ve Müzeyyen'i kullanır
export { line, nokta, dizi, gec, komsu, gozN, al, davul, kuvet, manti, muz, ayaklar, defs, css, EGIM, GECE, SARI, SU, KREM, TAHTA, PEMBE };
