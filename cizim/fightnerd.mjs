// FightNerd: duvarı çizgi roman sayfası olan oda. Ortada yumrukla açılmış dev bir delik var; kötüler içeride ellerinde numarayla sıra bekliyor. Önek: fg-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, poly, star, lin, rad, glow, shadow, mix, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';

const r = rng(438), MU = '#14121f', KG = '#fbf3e0', KIR = '#e8262e', SAR = '#ffc21f', MAV = '#23a7e0', MOR = '#7a4de0', YES = '#2fae62';
const YAZI = 'font-style="italic" stroke-linejoin="round" paint-order="stroke"';
/** Kalın konturlu çizgi roman yazısı */
const ses = (x, y, b, renk, s, a = 0, k = .2) => at(x, y, text(0, 0, b, renk, s, `${YAZI} stroke="${MU}" stroke-width="${n(b * k)}" style="font-weight:900"`), { r: a });
const patla = (x, y, R, k, p, renk, a = 0) => path(star(x, y, R, k, p, a), renk, `stroke="${MU}" stroke-width="8" stroke-linejoin="round"`);

// ---------- Nerdy: kâğıt beyazı, maskeli, pelerinli, elinde kalem kılıç ----------
const tam = nerdy(), bos = nerdy('@S@'), i0 = bos.indexOf('@S@'), PERVANE = tam.slice(i0, tam.length - (bos.length - i0 - 3));
const boya = s => s.replaceAll('#5fae58', '#ecd9b4').replaceAll('#93cf7b', '#fff6e4').replaceAll('#41713f', KIR).replaceAll('#33502f', MU).replaceAll('#f0533f', SAR).replaceAll('#c22f22', '#c98a00').replaceAll(mix('#93cf7b', '#ffffff', .12), '#2b2740').replaceAll(mix('#5fae58', '#000000', .4), MU).replaceAll('fill="#fff" stroke="#cfdae6"', `fill="${SAR}" stroke="#c98a00"`).replaceAll('#cfdae6', '#c98a00');
const PELERIN = g(path('M46 96Q20 108 6 145Q24 138 38 146Q58 139 80 146Q102 139 122 146Q136 138 154 145Q140 108 114 96Z', '#8f0f1f') + path('M46 96Q24 108 12 140Q26 134 38 141Q58 134 80 141Q102 134 122 141Q134 134 148 140Q136 108 114 96Z', KIR) + line('M44 104Q32 118 28 134M116 104Q128 118 132 134M62 122V136M98 122V136', '#a30f1d', 2.4), 'class="wn-pelerin"');
const MASKE = path('M33 66Q80 50 127 66L126 86Q104 100 80 89Q56 100 34 86Z', MU) + g(path('M124 68L150 58L145 69L156 75L126 80Z', MU), 'class="wn-bag"');
const KALEM = at(27.7, -24.3, rect(-6, 14, 12, 11, 3, '#ff8fb0') + rect(-6, 9, 12, 7, 0, '#cfd6e2') + line('M-6 11.5H6M-6 14H6', '#8d97a8', 1) + rect(-6, -66, 12, 75, 0, '#ffc21f') + rect(-6, -66, 4, 75, 0, '#ffe08a') + rect(3, -66, 3, 75, 0, '#d99400') + path('M-6 -66L0 -86L6 -66Q3 -69 0 -66Q-3 -69 -6 -66Z', '#f6d9a8') + path('M-2.2 -78.7L0 -86L2.2 -78.7Z', MU) + `<path d="M-6 25V-66L0 -86L6 -66V25Z" fill="none" stroke="${MU}" stroke-width="2.2" stroke-linejoin="round"/>`, { r: 24 });
let K = boya(bos).replace('@S@', PERVANE); const agiz = '<path d="M66 100Q80 104 94 100Q93', kol = '<g class="wn-kol">'; if (!K.includes(agiz) || !K.includes(kol)) throw new Error('maske ya da kol yeri bulunamadı');
K = K.replace(agiz, MASKE + agiz).replace(kol, kol + KALEM); const bas = K.indexOf('<g class="wn-nefes">') < 0 ? K.indexOf('<g ') : K.indexOf('<g class="wn-nefes">'); K = K.slice(0, bas) + K.slice(bas).replace('>', '>' + PELERIN);
export const KISI = K.replaceAll('wn-', 'fg-');
export const kisiDefs = boya(nerdyDefs).replaceAll('#bee2b0', '#fffdf6').replaceAll('#4c8b46', '#cbb488').replaceAll('#346030', '#8d7750').replaceAll('wn-', 'fg-');

const nokta = (id, c, b, a = 1) => `<pattern id="${id}" width="${b}" height="${b}" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="${b / 2}" cy="${b / 2}" r="${n(b * .27)}" fill="${c}" fill-opacity="${a}"/></pattern>`;
const defs = kisiDefs + nokta('fg-n1', MU, 15, .16) + nokta('fg-n2', '#ffffff', 17, .3) + nokta('fg-n3', KIR, 15, .2) + lin('fg-delik', [[0, '#2a1a66'], [1, '#6b2fb8']]) + lin('fg-zemin', [[0, '#c2542f'], [1, '#8a2f22']]) + rad('fg-kenar', [[.58, '#1a0b18', 0], [1, '#1a0b18', .42]], .5, .5, .72) + rad('fg-isik', [[0, '#fff3b0', .9], [1, '#fff3b0', 0]]) + rad('fg-goz', [[0, '#ffe45c', .8], [1, '#ffe45c', 0]]) + rad('fg-mavi', [[0, '#6ad8ff', .7], [1, '#6ad8ff', 0]]) + rad('fg-kirm', [[0, '#ff5a6a', .8], [1, '#ff5a6a', 0]]) + `<clipPath id="fg-kes"><path d="@DELIK@"/></clipPath>`;
const css = `
.fg-nefes{animation:fg-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.fg-kol{animation:fg-selam 4.2s ease-in-out infinite}
.fg-kapak{animation:fg-kirp 5s infinite}
.fg-pervane{animation:fg-don 1.1s linear infinite;transform-box:fill-box;transform-origin:center}
.fg-pelerin{animation:fg-dalga 2.6s ease-in-out infinite alternate;transform-origin:80px 98px}
.fg-bag{animation:fg-bag 1.4s ease-in-out infinite alternate;transform-origin:124px 74px}
.fg-kotu{animation:fg-sabir 2.8s ease-in-out infinite}
.fg-torba{animation:fg-torba 3.4s ease-in-out infinite alternate;transform-origin:300px 0}
.fg-cizgi{animation:fg-isin 1.2s steps(2) infinite}
.fg-no1{animation:fg-no1 7s steps(1) infinite}
.fg-no2{animation:fg-no2 7s steps(1) infinite}
.fg-dir{opacity:0;transform-box:fill-box;transform-origin:center}
.fg-pr{animation:fg-pr 5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.fg-gkirp{animation:fg-gkirp 4.4s infinite}
.fg-yan{animation:fg-yan 2.4s ease-in-out infinite}
.zil .fg-kol{animation:fg-kes .36s ease-in-out infinite}
.zil .fg-nefes{animation:fg-zipla .5s ease-in-out infinite}
.zil .fg-kotu{animation:fg-egil .5s ease-out forwards}
.zil .fg-dir{animation:fg-dir .3s ease-in-out infinite alternate}
.zil .fg-torba{animation:fg-torba .4s ease-in-out infinite alternate}
@keyframes fg-nefes{50%{transform:scale(1.015,.985)}}
@keyframes fg-selam{0%,58%,100%{transform:rotate(0)}66%{transform:rotate(-26deg)}74%{transform:rotate(30deg)}84%{transform:rotate(-6deg)}}
@keyframes fg-kes{0%,100%{transform:rotate(-28deg)}50%{transform:rotate(34deg)}}
@keyframes fg-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes fg-don{50%{transform:scaleX(.15)}}
@keyframes fg-dalga{from{transform:skewX(-3deg) scaleX(.98)}to{transform:skewX(4deg) scaleX(1.05)}}
@keyframes fg-bag{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}
@keyframes fg-sabir{0%,70%,100%{transform:translateY(0)}80%{transform:translateY(-9px)}90%{transform:translateY(0)}95%{transform:translateY(-4px)}}
@keyframes fg-egil{to{transform:translateY(120px)}}
@keyframes fg-torba{from{transform:rotate(-2.6deg)}to{transform:rotate(3deg)}}
@keyframes fg-isin{to{transform:rotate(5deg)}}
@keyframes fg-no1{50%{opacity:0}}
@keyframes fg-no2{0%{opacity:0}50%{opacity:1}}
@keyframes fg-dir{from{opacity:1;transform:rotate(-5deg) scale(.94)}to{opacity:1;transform:rotate(5deg) scale(1.08)}}
@keyframes fg-pr{0%,82%,100%{transform:scale(1)}88%{transform:scale(1.09) rotate(-3deg)}94%{transform:scale(.97)}}
@keyframes fg-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes fg-gkirp{0%,90%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
@keyframes fg-yan{50%{opacity:.6}}
@media(prefers-reduced-motion:reduce){[class^=fg-]{animation:none!important}.fg-no2{opacity:0}}`;

// ---------- duvar: açık duran bir çizgi roman sayfası ----------
const kare = (p, renk, ic = '', doku = 'fg-n1') => path(poly(p), renk) + path(poly(p), `url(#${doku})`) + ic + `<path d="${poly(p)}" fill="none" stroke="${MU}" stroke-width="9" stroke-linejoin="round"/>`;
let body = rect(0, 0, 1600, 840, 0, KG) + rect(0, 0, 1600, 840, 0, 'url(#fg-n1)', 'opacity=".35"');
// sol üst: gece şehri, çatıda pelerinli gölge
const bina = (x, w, h, c) => rect(x, 392 - h, w, h, 0, c) + many(Math.floor(h / 34), y => many(Math.floor(w / 26), k => r() < .45 ? rect(x + 9 + k * 26, 402 - h + y * 34, 11, 15, 1, '#ffe07a') : ''));
body += kare([[26, 28], [560, 28], [500, 392], [26, 392]], '#1f7fc0', circ(150, 128, 58, '#fff3c4') + circ(170, 114, 48, '#1f7fc0', 'opacity=".28"') + bina(30, 86, 118, '#12325c') + bina(108, 104, 186, '#17416f') + bina(206, 72, 96, '#12325c') + bina(272, 108, 152, '#1b4a7c') + bina(374, 128, 84, '#12325c') + path('M300 240q-34 -6 -52 22q24 -8 40 4l8 -10h20l6 -46h-18Z', KIR, `stroke="${MU}" stroke-width="4"`) + rect(292, 192, 40, 48, 12, MU), 'fg-n2');
// sağ üst: sarı kare, patlama sesi
body += kare([[1056, 28], [1574, 28], [1574, 360], [1112, 360]], SAR, g(many(22, i => { const a = i / 22 * Math.PI * 2; return path(`M1352 196L${n(1352 + Math.cos(a) * 620)} ${n(196 + Math.sin(a) * 620)}L${n(1352 + Math.cos(a + .13) * 620)} ${n(196 + Math.sin(a + .13) * 620)}Z`, '#ff9c1f'); }), 'clip-path="url(#fg-sag)"'));
// alt kareler
body += kare([[26, 416], [496, 416], [452, 806], [26, 806]], '#ff7a6b', '', 'fg-n3') + kare([[1116, 384], [1574, 384], [1574, 806], [1158, 806]], '#7fd3c0');
// orta kare: delik bunun üstünde açılmış
body += kare([[584, 28], [1032, 28], [1134, 806], [476, 806]], '#f3a9c4');

// ---------- delik ----------
const CX = 800, CY = 356, tepe = (R1, R2, k, s) => Array.from({ length: 44 }, (_, i) => { const a = i / 44 * Math.PI * 2 - Math.PI / 2, u = i % 2 ? k : 1 + .09 * Math.sin(i * 2.7 + s); return [CX + Math.cos(a) * R1 * u, CY + Math.sin(a) * R2 * u]; });
const DELIK = poly(tepe(400, 268, .8, 0)), YIRTIK = poly(tepe(446, 304, .83, 0));
body += line('M392 180L330 120L300 128M1214 214L1284 150L1300 104M1196 560L1262 620L1252 676M404 566L340 640L352 694', MU, 5) + path(YIRTIK, MU, 'transform="translate(8 12)" opacity=".3"') + path(YIRTIK, '#fffaf0', `stroke="${MU}" stroke-width="8" stroke-linejoin="round"`) + path(DELIK, 'url(#fg-delik)', `stroke="${MU}" stroke-width="7" stroke-linejoin="round"`);
const isin = many(30, i => { const a = i / 30 * Math.PI * 2; return path(`M${CX} ${CY - 40}L${n(CX + Math.cos(a) * 520)} ${n(CY - 40 + Math.sin(a) * 520)}L${n(CX + Math.cos(a + .085) * 520)} ${n(CY - 40 + Math.sin(a + .085) * 520)}Z`, i % 2 ? '#9a5cf0' : '#4b2aa0', 'opacity=".75"'); });

// ---------- kötüler: herkesin elinde sıra numarası ----------
const cerc = c => `stroke="${MU}" stroke-width="7" stroke-linejoin="round"`, goz = (x, y, R, kiz = 1, c = '#fff') => circ(x - R * 1.15, y, R, c, `stroke="${MU}" stroke-width="4"`) + circ(x + R * 1.15, y, R, c, `stroke="${MU}" stroke-width="4"`) + g(circ(x - R * 1.05, y + 1, R * .45, MU) + circ(x + R * 1.05, y + 1, R * .45, MU), 'class="goz" data-r="4"') + (kiz ? line(`M${n(x - R * 2.2)} ${n(y - R * 1.5)}L${n(x - R * .3)} ${n(y - R * .75)}M${n(x + R * 2.2)} ${n(y - R * 1.5)}L${n(x + R * .3)} ${n(y - R * .75)}`, MU, 7) : '');
const fis = (x, y, no, a) => at(x, y, rect(-27, -20, 54, 38, 4, '#fffef8', `stroke="${MU}" stroke-width="4"`) + rect(-27, -20, 54, 9, 3, KIR) + text(0, 13, 21, MU, no), { r: a }), ayak = (a, b) => line(`M${a} 0V22h-10M${b} 0V22h10`, MU, 8), kotu = (x, y, s, ic, g0, ek = '') => at(x, y, `<g class="fg-kotu" style="animation-delay:-${g0}s">${ic}</g>`, { s, x2: ek });
// ters Ş (yazım hatası): kalın mavi kıvrım
const kalin = (d, c, w) => line(d, MU, w + 14) + line(d, c, w) + line(d, lite(c, .5), w * .16, 'transform="translate(-6 -7)" opacity=".8"');
const YAZIM = ayak(-20, 20) + kalin('M34 -24Q30 -4 0 -4T-32 -34Q-30 -58 2 -66T34 -98Q30 -126 0 -126T-34 -106', '#3c7dff', 30) + line('M6 -142q-4 -18 14 -22', MU, 22) + line('M6 -142q-4 -18 14 -22', KIR, 11) + goz(2, -92, 15) + line('M-12 -48q12 -12 26 0', MU, 6) + line('M36 -50L64 -70', MU, 8) + fis(74, -80, '438', 8);
const VIRGUL = ayak(-16, 16) + path('M0 -150C40 -150 62 -122 60 -92C58 -48 34 -12 4 4C14 -24 12 -34 2 -42C-36 -44 -58 -66 -58 -96C-58 -128 -34 -150 0 -150Z', '#ff8a1f', cerc()) + path('M-36 -112Q-30 -134 -6 -138', 'none', 'stroke="#ffd0a0" stroke-width="9" stroke-linecap="round"') + goz(2, -98, 17) + line('M-14 -66h32', MU, 7) + line('M-52 -70L-80 -56', MU, 8) + fis(-88, -58, '439', -9);
const SORU = ayak(-14, 14) + circ(0, -20, 21, '#b06aff', cerc()) + kalin('M-36 -118Q-36 -158 2 -158T40 -120Q40 -94 14 -84Q0 -78 0 -60', '#b06aff', 32) + goz(4, -128, 14, 0) + line('M-22 -152L-4 -146M32 -154L12 -146', MU, 6) + line('M-40 -84L-66 -62', MU, 8) + fis(-74, -58, '441', -6);
const MANTAR = ayak(-20, 20) + path('M-32 -66H32Q40 -20 30 0H-30Q-40 -20 -32 -66Z', '#ffe9c4', cerc()) + path('M-76 -64Q-70 -142 0 -142T76 -64Q40 -50 0 -50T-76 -64Z', KIR, cerc()) + circ(-38, -92, 13, '#fff') + circ(6, -116, 16, '#fff') + circ(46, -88, 11, '#fff') + circ(-6, -76, 8, '#fff') + goz(0, -38, 11) + line('M-10 -13q10 -9 20 0', MU, 5) + line('M34 -28L62 -40', MU, 8) + fis(70, -48, '440', 7);
const SOZLUK = path('M-140 -300H128V6H-140Z', '#0d0b18', cerc()) + rect(-118, -300, 240, 296, 6, '#2a2450', `stroke="${MU}" stroke-width="6"`) + rect(-140, -300, 32, 306, 6, '#171331') + many(5, i => rect(-140, -276 + i * 62, 32, 9, 0, '#4b3fa8')) + rect(-88, -276, 184, 34, 4, SAR) + text(4, -251, 25, MU, 'SÖZLÜK') + circ(-46, -178, 34, '#ffe45c', `stroke="${MU}" stroke-width="6"`) + circ(56, -178, 34, '#ffe45c', `stroke="${MU}" stroke-width="6"`) + g(circ(-42, -174, 13, MU) + circ(52, -174, 13, MU), 'class="goz" data-r="8"') + line('M-92 -228L-14 -192M102 -228L24 -192', MU, 16) + path('M-74 -112H84L70 -44H-60Z', '#a30f1d', `stroke="${MU}" stroke-width="7" stroke-linejoin="round"`) + path('M-74 -112l18 26l18 -26l18 26l18 -26l18 26l18 -26l18 26l18 -26l14 26l12 -26ZM-60 -44l15 -22l16 22l16 -22l16 22l16 -22l16 22l16 -22l19 22Z', '#fff');
body += g(g(isin, `class="fg-cizgi" style="transform-origin:${CX}px ${CY - 40}px"`) + kotu(800, 560, .98, SOZLUK, .4) + path(`M380 640Q600 548 800 562T1220 640V760H380Z`, '#3a1d80') + line('M400 624Q600 548 800 562T1200 624', '#9a5cf0', 5), 'clip-path="url(#fg-kes)"');
body += g(kotu(520, 556, 1, YAZIM, 1.1) + kotu(634, 588, .86, MANTAR, 2) + kotu(1094, 560, 1, VIRGUL, .7) + kotu(976, 588, .84, SORU, 1.7), 'clip-path="url(#fg-kes2)"');
// deliğin alt dudağı kötülerin önünde
const dudak = tepe(446, 304, .83, 0).filter(([x, y]) => y > 520 && x > 480 && x < 1120).sort((a, b) => a[0] - b[0]); body += path('M' + dudak.map(p => `${n(p[0])} ${n(p[1] + 14)}`).join('L') + `L${n(dudak.at(-1)[0] - 24)} 604L1010 622L930 604L860 630L770 606L690 632L610 604L${n(dudak[0][0] + 24)} 600Z`, '#fffaf0', `stroke="${MU}" stroke-width="7" stroke-linejoin="round"`);
// sıra tabelası
body += line('M690 0V46M910 0V46', MU, 6) + rect(612, 44, 376, 92, 12, MU) + rect(620, 50, 360, 74, 8, '#2b2740') + text(724, 97, 29, '#ffe9b0', 'SIRADAKİ') + rect(836, 58, 132, 58, 6, '#1a0508') + text(902, 104, 46, '#ff4a4a', '437', 'class="fg-no1"') + text(902, 104, 46, '#ff4a4a', '438', 'class="fg-no2"');
// ses yazıları ve anlatı kutusu
body += rect(336, 46, 192, 78, 0, SAR, `stroke="${MU}" stroke-width="6"`) + text(432, 79, 25, MU, 'BU SIRADA,') + text(432, 109, 25, MU, 'ALT KATTA...');
body += `<g class="fg-pr">${patla(1352, 196, 176, .66, 15, '#fffaf0', 6) + patla(1352, 196, 134, .7, 15, KIR, 14) + ses(1352, 222, 88, '#fff', 'PAT!', -8)}</g>`;

// ---------- zemin ----------
body += rect(0, 806, 1600, 194, 0, 'url(#fg-zemin)') + many(9, i => line(`M${-200 + i * 250} 1000L${200 + i * 150} 812`, '#6b1f1a', 4)) + many(4, i => line(`M0 ${832 + i * i * 14 + i * 16}H1600`, '#6b1f1a', 3)) + rect(0, 796, 1600, 22, 0, MU) + rect(0, 798, 1600, 6, 0, '#fffaf0', 'opacity=".8"');

// ---------- sol: silgi kum torbası, üç pelerin ----------
body += shadow(300, 900, 118, 16, .4) + `<g class="fg-torba">${line('M300 0V452', '#8d97a8', 9, 'stroke-dasharray="4 14"') + line('M300 0V452', MU, 3, 'opacity=".5"') + path('M232 486L300 440L368 486', 'none', `stroke="${MU}" stroke-width="8"`) + rect(214, 478, 172, 340, 34, MU) + rect(222, 484, 156, 326, 28, '#ff8fb8') + path('M222 660H378V782Q378 810 350 810H250Q222 810 222 782Z', '#3c8dff') + rect(222, 640, 156, 34, 0, '#f2f5fb') + line('M222 640H378M222 674H378', MU, 5) + rect(238, 498, 16, 128, 8, '#ffd0e2') + rect(238, 688, 16, 92, 8, '#8fc0ff') + goz(300, 556, 21) + line('M276 610q24 -20 48 0', MU, 7) + at(348, 596, rect(-24, -8, 48, 16, 5, '#ffe0b8', `stroke="${MU}" stroke-width="3"`) + rect(-24, -8, 48, 16, 5, '#ffe0b8'), { r: 34 }) + at(344, 596, rect(-24, -8, 48, 16, 5, '#ffe9cc', `stroke="${MU}" stroke-width="3"`), { r: -32 }) + text(300, 744, 34, '#fff', 'SİLGİ', `${YAZI} stroke="${MU}" stroke-width="8"`)}</g>`;
const pelerin = (x, ad, g0) => line(`M${x} 494v14`, MU, 6) + path(`M${x - 20} 508h40q20 80 18 178q-14 -8 -26 2q-12 -10 -24 0q-12 -10 -26 -2q-2 -98 18 -178Z`, KIR, `stroke="${MU}" stroke-width="6" stroke-linejoin="round"`) + line(`M${x - 8} 528q-10 70 -10 140M${x + 9} 528q8 70 8 140`, '#a30f1d', 4) + rect(x - 34, 566, 68, 30, 3, '#fffaf0', `stroke="${MU}" stroke-width="4"`) + text(x, 588, 18, MU, ad);
body += rect(18, 480, 186, 16, 6, MU) + rect(18, 480, 186, 6, 3, '#8a5a34') + pelerin(62, 'İŞ', 0) + pelerin(158, 'DÜĞÜN', 1);
body += shadow(118, 918, 104, 13, .35) + at(118, 0, rect(-88, 770, 176, 140, 10, dark('#8a5a34', .4), `stroke="${MU}" stroke-width="6"`) + rect(-88, 770, 176, 62, 8, '#b9793f', `stroke="${MU}" stroke-width="6"`) + rect(-88, 838, 176, 66, 8, '#b9793f', `stroke="${MU}" stroke-width="6"`) + circ(0, 802, 9, SAR) + circ(0, 872, 9, SAR)) + path('M66 772q-10 -56 28 -60q36 -4 34 24q22 2 18 36Z', KIR, `stroke="${MU}" stroke-width="6" stroke-linejoin="round"`) + rect(66, 752, 78, 20, 6, '#fffaf0', `stroke="${MU}" stroke-width="5"`);

// ---------- sağ: çizim masası, lamba, gazete yığını ----------
body += shadow(1398, 914, 210, 18, .4) + line('M1290 760L1256 908M1500 760L1540 908', MU, 20) + line('M1290 760L1256 908M1500 760L1540 908', '#b9793f', 10) + slab(1214, 736, 376, 32, 8, '#c98a4a') + rect(1214, 736, 376, 32, 8, 'none', `stroke="${MU}" stroke-width="6"`);
body += at(1372, 640, rect(-138, -96, 276, 190, 6, '#8a5a34', `stroke="${MU}" stroke-width="7"`) + rect(-122, -82, 244, 162, 2, '#fffef8') + rect(-112, -72, 108, 66, 0, '#bfe6f7', `stroke="${MU}" stroke-width="4"`) + rect(6, -72, 106, 66, 0, '#ffe08a', `stroke="${MU}" stroke-width="4"`) + rect(-112, 4, 224, 66, 0, '#ffd3d0', `stroke="${MU}" stroke-width="4"`) + circ(-60, -36, 16, '#fff6e4', `stroke="${MU}" stroke-width="4"`) + rect(-75, -42, 30, 9, 3, MU) + path(star(58, -40, 27, .6, 11), KIR) + line('M-88 38q22 -30 46 0t46 0t46 0t36 -2', MU, 5) + line('M60 52l40 -12', '#8d97a8', 4), { r: -5 });
body += line('M1542 736V560L1470 494', MU, 13) + line('M1542 736V560L1470 494', MAV, 6) + circ(1542, 560, 11, SAR, `stroke="${MU}" stroke-width="5"`) + path('M1488 462L1420 508Q1404 540 1428 552L1520 498Z', MAV, `stroke="${MU}" stroke-width="7" stroke-linejoin="round"`) + circ(1462, 530, 17, '#fff3b0') + glow(1420, 590, 150, 'fg-isik', 'opacity=".7"');
body += at(1244, 736, path('M-26 0V-46Q-26 -58 -14 -60V-74H14V-60Q26 -58 26 -46V0Z', '#dcebff', `stroke="${MU}" stroke-width="6" stroke-linejoin="round"`) + path('M-22 -3V-32Q0 -40 22 -32V-3Z', '#2a3bb8') + rect(-17, -86, 34, 14, 4, MU)) + path('M1232 768q2 34 -4 46M1254 768q0 22 4 30', 'none', 'stroke="#2a3bb8" stroke-width="7" stroke-linecap="round"');
body += shadow(1210, 922, 96, 12, .35) + many(4, i => at(1210 + (i % 2 ? 6 : -4), 902 - i * 15, rect(-82, -8, 164, 16, 3, i % 2 ? '#e6d6b2' : '#f3e8cc', `stroke="${MU}" stroke-width="4"`))) + at(1208, 832, path('M-84 22L-70 -26H78L90 22Z', '#f8efd8', `stroke="${MU}" stroke-width="5" stroke-linejoin="round"`) + text(4, -5, 17, MU, 'KURŞUN POSTASI') + line('M-68 1H80', MU, 3) + text(5, 16, 13, KIR, 'NERDY YİNE YENDİ'));
// yerde duvar parçaları
body += [[470, 884, 1, 12], [560, 948, 1.3, -30], [1070, 880, .9, 40], [1060, 956, 1.2, 8], [420, 960, .8, 60]].map(([x, y, s, a]) => ell(x, y + 14 * s, 30 * s, 7 * s, '#000', 'opacity=".3"') + at(x, y, path('M-24 8L-14 -16L10 -12L26 6L8 16Z', '#fffaf0', `stroke="${MU}" stroke-width="5" stroke-linejoin="round"`) + line('M-10 -6L6 0L14 -4', '#c9b894', 3), { s, r: a })).join('');

// ---------- Nerdy ----------
const NX = 800, NY = 904, NS = 2.44; body += path(star(NX, 0, 300, .84, 26, 4), MU, 'transform="translate(0 926) scale(1 .145)"') + path(star(NX, 0, 288, .84, 26, 4), SAR, 'transform="translate(0 919) scale(1 .145)"') + ell(NX, 919, 196, 25, '#ff9c1f') + ell(NX, 919, 196, 25, 'none', `stroke="${MU}" stroke-width="4"`);
body += at(NX, NY, g(KISI, `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' }) + `<g class="fg-dir">${patla(1076, 690, 104, .68, 13, SAR, 8) + ses(1076, 708, 52, KIR, 'DIRR!', -7)}</g>` + rect(0, 0, 1600, 1000, 0, 'url(#fg-kenar)');

// ---------- ışık kapanınca: kötülerin hepsi karanlıktan korkar, gece lambası onlardan ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#07050f', 'opacity=".9"'); const kork = (x, y, R, c = '#fff') => `<g class="fg-gkirp" style="transform-box:fill-box;transform-origin:center;animation-delay:-${n(r() * 4)}s">${circ(x - R * 1.15, y, R, c) + circ(x + R * 1.15, y, R, c) + circ(x - R * 1.15, y + R * .1, R * .3, '#07050f') + circ(x + R * 1.15, y + R * .1, R * .3, '#07050f')}</g>`;
ortu += `<path d="${DELIK}" fill="none" stroke="#7a4de0" stroke-width="5" opacity=".7"/>` + glow(805, 390, 190, 'fg-goz', 'opacity=".45"') + kork(805, 384, 30, '#ffe45c') + kork(522, 464, 17) + kork(634, 555, 12) + kork(1096, 462, 18) + kork(979, 480, 15) + line('M774 452q8 -10 16 0t16 0t16 0t16 0', '#ffe45c', 6);
ortu += `<g class="fg-yan">${glow(800, 92, 250, 'fg-kirm', 'opacity=".6"') + rect(576, 46, 448, 88, 12, '#1a0508', 'stroke="#ff4a4a" stroke-width="5"') + text(800, 101, 31, '#ff6a6a', 'IŞIĞI AÇAR MISINIZ?')}</g>`;
ortu += `<g class="fg-yan" style="animation-delay:-1.2s">${glow(1352, 200, 200, 'fg-mavi', 'opacity=".55"') + `<path d="${star(1352, 196, 150, .68, 15, 6)}" fill="none" stroke="#6ad8ff" stroke-width="6"/>` + text(1352, 220, 62, '#d8f6ff', 'ŞŞŞT', 'font-style="italic"')}</g>` + [[60, 128], [250, 74], [420, 150], [330, 210], [120, 230]].map(([x, y]) => glow(x, y, 26, 'fg-mavi') + path(star(x, y, 9, .4), '#d8f6ff')).join('');
ortu += glow(1244, 706, 70, 'fg-mavi') + path('M1222 733V704Q1244 696 1266 704V733Z', '#6a86ff') + kork(300, 556, 19, '#ff9ac0');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 38, '#0a0814') + `<circle r="41" fill="none" stroke="#fff1d6" stroke-width="7"/>` + ell(0, 0, 23, 26, '#fff') + g(circ(0, 0, 13, KIR) + circ(0, 0, 7, '#0a0814'), 'class="goz" data-r="9"')); ortu += gz(61) + gz(99);
save('fightnerd', { defs: defs.replace('@DELIK@', DELIK) + `<clipPath id="fg-kes2"><path d="M340 0H1260V690H340Z"/></clipPath><clipPath id="fg-sag"><path d="${poly([[1056, 28], [1574, 28], [1574, 360], [1112, 360]])}"/></clipPath>`, css, body, ortu });
