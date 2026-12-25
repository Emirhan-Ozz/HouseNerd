// TennisNerd: Nerdy'nin duvarla maç yaptığı oda. Tabelada duvar önde, hakem koltuğunda bir saksı var. Işık kapanınca duvardaki top izleri rakibin yüzünü gösterir. Önek: tn-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, star, lin, rad, glow, shadow, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';

const r = rng(1540), TOP = '#dfff3f', TOPG = '#9fc41c', KOYU = '#06353b', KIL = '#d2602f', BANT = '#ff4f5e', KREM = '#fff6e4';
/** Tenis topu; dikişi a derece dönük */
const top = (x, y, R, a = 0) => at(x, y, circ(0, 0, R, TOPG) + circ(-R * .07, -R * .09, R * .91, TOP) + line(`M${n(-R * .82)} ${n(-R * .5)}Q${n(-R * .05)} 0 ${n(-R * .82)} ${n(R * .5)}M${n(R * .82)} ${n(-R * .5)}Q${n(R * .05)} 0 ${n(R * .82)} ${n(R * .5)}`, '#fff', R * .14) + ell(-R * .3, -R * .52, R * .26, R * .14, '#fff', 'opacity=".6" transform="rotate(-28)"'), { r: a });
const raket = (c = BANT) => path('M-3 -17Q-4 -30 -13 -37M3 -17Q4 -30 13 -37', 'none', `stroke="${dark(c, .15)}" stroke-width="3.4"`) + g(many(7, i => line(`M${-15 + i * 5} -83V-31`, '#fff', .9)) + many(9, i => line(`M-18 ${-79 + i * 5.6}H18`, '#fff', .9)), 'clip-path="url(#tn-tel)" opacity=".9"') + ell(0, -57, 18.5, 24.5, 'none', `stroke="${dark(c, .3)}" stroke-width="5.4"`) + ell(0, -57, 18.5, 24.5, 'none', `stroke="${c}" stroke-width="3.8"`) + line('M-14.500 -71A18 24 0 0 1 -4 -80', '#fff', 1.6, 'opacity=".8"') + rect(-3.4, -19, 6.8, 30, 2.4, '#2b2f3a') + line('M-3 -12L3 -9M-3 -6L3 -3M-3 0L3 3', '#5b6272', 1.2) + rect(-4.2, 8, 8.4, 4.6, 2, c);

// ---------- Nerdy: havlu saç bandı, kırmızı bileklik, elinde raket, kafasında top ----------
const SAPKA = `<g class="tn-kafatop">${top(80, 23, 13, 24)}</g>` + path('M34 57Q33 47 36 43Q80 31 124 43Q127 47 126 57Q80 44 34 57Z', '#fff') + path('M34.300 53Q80 40.500 125.700 53L125.900 49Q80 36.500 34.100 49Z', BANT) + line('M42 45.500v3M52 43v3M64 41.200v3M96 41.200v3M108 43v3M118 45.500v3', '#dfe6ef', 1.6);
let K = nerdy(SAPKA).replaceAll('height="6.5" rx="3.2" fill="#cfdae6"', `height="6.5" rx="3.2" fill="${BANT}"`).replaceAll('#e5484d', TOP); const kol = '<g class="wn-kol">'; if (!K.includes(kol)) throw new Error('kol yeri bulunamadı');
K = K.replace(kol, kol + at(27.7, -24.3, raket(), { r: 22 }));
export const KISI = K.replaceAll('wn-', 'tn-');
export const kisiDefs = nerdyDefs.replaceAll('wn-', 'tn-') + '<clipPath id="tn-tel"><ellipse cx="0" cy="-57" rx="17.5" ry="23.5"/></clipPath>';

const defs = kisiDefs + lin('tn-duvar', [[0, '#12a09c'], [1, '#0b7378']]) + lin('tn-kil', [[0, '#e2743f'], [1, '#c2521f']]) + lin('tn-zemin', [[0, '#1d63c4'], [1, '#123f8f']]) + lin('tn-cam', [[0, '#bff0ff'], [1, '#7fd0f0']]) + lin('tn-yesil', [[0, '#1f8f7d'], [1, '#14655f']]) + rad('tn-isik', [[0, '#fff6c0', .85], [1, '#fff6c0', 0]]) + rad('tn-sari', [[0, '#eaff6a', .75], [1, '#eaff6a', 0]]) + rad('tn-mavi', [[0, '#7ae8ff', .6], [1, '#7ae8ff', 0]]) + rad('tn-kenar', [[.6, '#021a1f', 0], [1, '#021a1f', .4]], .5, .5, .72)
  + `<pattern id="tn-ag" width="17" height="17" patternUnits="userSpaceOnUse"><path d="M0 0H17M0 0V17" stroke="#0a1418" stroke-width="3.4" fill="none"/></pattern><pattern id="tn-dz" width="96" height="96" patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><circle cx="24" cy="24" r="9" fill="none" stroke="#fff" stroke-width="3" opacity=".09"/><path d="M66 60q10 8 0 18M78 60q-10 8 0 18" stroke="#fff" stroke-width="3" fill="none" opacity=".09"/></pattern>`;
const css = `
.tn-nefes{animation:tn-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.tn-kol{animation:tn-vur 2.6s ease-in-out infinite}
.tn-kapak{animation:tn-kirp 5s infinite}
.tn-kafatop{animation:tn-denge 2.6s ease-in-out infinite;transform-origin:80px 42px}
.tn-ucan{animation:tn-ucan 2.6s infinite}
.tn-iz{animation:tn-iz 2.6s infinite;transform-box:fill-box;transform-origin:center}
.tn-golge{animation:tn-golge 2.6s infinite;transform-box:fill-box;transform-origin:center}
.tn-saksi{animation:tn-salin 4.4s ease-in-out infinite alternate;transform-origin:0 0}
.tn-pin{animation:tn-pin 1.5s infinite}
.tn-lamba{animation:tn-lamba 5s ease-in-out infinite alternate;transform-origin:1204px 0}
.tn-camasir{animation:tn-salin 3s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.tn-yan{animation:tn-yan 2.6s ease-in-out infinite}
.tn-gkirp{animation:tn-gkirp 4.8s infinite;transform-box:fill-box;transform-origin:center}
.tn-out{opacity:0;transform-box:fill-box;transform-origin:center}
.zil .tn-kol{animation:tn-cal .42s ease-in-out infinite}
.zil .tn-nefes{animation:tn-zipla .5s ease-in-out infinite}
.zil .tn-out{animation:tn-out .4s ease-in-out infinite alternate}
.zil .tn-saksi{animation:tn-salin .3s ease-in-out infinite alternate}
@keyframes tn-nefes{50%{transform:scale(1.015,.985)}}
@keyframes tn-vur{0%,100%{transform:rotate(12deg)}10%{transform:rotate(30deg)}34%{transform:rotate(0)}72%{transform:rotate(-34deg)}88%{transform:rotate(-40deg)}}
@keyframes tn-cal{0%,100%{transform:rotate(-24deg)}50%{transform:rotate(26deg)}}
@keyframes tn-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes tn-denge{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(5deg)}}
@keyframes tn-ucan{0%{transform:translate(0,0) scale(1);animation-timing-function:cubic-bezier(.2,.6,.5,1)}20%{transform:translate(-62px,-190px) scale(.72);animation-timing-function:cubic-bezier(.5,0,.8,.5)}42%{transform:translate(-118px,-148px) scale(.5);animation-timing-function:cubic-bezier(.2,.6,.5,1)}66%{transform:translate(-50px,-214px) scale(.76);animation-timing-function:cubic-bezier(.5,0,.8,.5)}100%{transform:translate(0,0) scale(1)}}
@keyframes tn-iz{0%,41%{transform:scale(.4);opacity:0}43%{transform:scale(.7);opacity:.95}62%,100%{transform:scale(1.7);opacity:0}}
@keyframes tn-golge{0%,30%{opacity:0}42%{opacity:.4}54%,100%{opacity:0}}
@keyframes tn-salin{from{transform:rotate(-3deg)}to{transform:rotate(3.4deg)}}
@keyframes tn-pin{0%,100%{transform:translate(0,0);animation-timing-function:cubic-bezier(.2,.7,.5,1)}25%{transform:translate(34px,-44px);animation-timing-function:cubic-bezier(.5,0,.8,.4)}48%{transform:translate(74px,-14px);animation-timing-function:cubic-bezier(.2,.7,.5,1)}72%{transform:translate(36px,-50px);animation-timing-function:cubic-bezier(.5,0,.8,.4)}}
@keyframes tn-lamba{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
@keyframes tn-yan{50%{opacity:.6}}
@keyframes tn-gkirp{0%,91%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
@keyframes tn-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes tn-out{from{opacity:1;transform:rotate(-4deg) scale(.95)}to{opacity:1;transform:rotate(4deg) scale(1.07)}}
@media(prefers-reduced-motion:reduce){[class^=tn-]{animation:none!important}.tn-iz,.tn-golge{opacity:0}}`;

// ---------- duvar kâğıdı, süpürgelik ----------
let body = rect(0, 0, 1600, 830, 0, 'url(#tn-duvar)') + rect(0, 0, 1600, 830, 0, 'url(#tn-dz)') + rect(0, 0, 1600, 16, 0, '#0a5d62');

// ---------- rakip: kil renkli idman duvarı, üstünde kuşbakışı kort ----------
const DX = 300, DY = 84, DW = 1000, DH = 700;
body += rect(DX - 20, DY - 16, DW + 40, DH + 30, 14, '#084a50') + rect(DX - 20, DY - 16, DW + 40, DH + 22, 14, KREM) + rect(DX, DY, DW, DH, 4, 'url(#tn-kil)') + many(26, () => line(`M${n(DX + 20 + r() * 900)} ${n(DY + 20 + r() * 650)}q${n(20 + r() * 30)} ${n(-6 + r() * 12)} ${n(44 + r() * 30)} 0`, r() < .5 ? '#f09058' : '#a94518', 3, 'opacity=".45"'));
const cz = (x, y, w, h) => rect(x, y, w, h, 0, '#fff', 'opacity=".95"');
body += cz(352, 118, 896, 9) + cz(352, 118, 9, 640) + cz(1239, 118, 9, 640) + cz(462, 118, 9, 640) + cz(1129, 118, 9, 640) + cz(462, 236, 676, 9) + cz(796, 236, 9, 420) + cz(462, 648, 676, 9);
// topun bıraktığı izler: iki halka (gözlük) ve bir gülüş saklıyor
const IZ = [...Array.from({ length: 11 }, (_, i) => [i, 640, 318, 68]), ...Array.from({ length: 11 }, (_, i) => [i, 960, 318, 68])].map(([i, x, y, R]) => { const a = i / 11 * Math.PI * 2 + .2; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; }), GUL = Array.from({ length: 9 }, (_, i) => { const t = (i - 4) / 4; return [800 + t * 150, 548 - t * t * 58]; }), BURUN = [[752, 300], [800, 290], [848, 300]];
const iz = ([x, y]) => at(x, y, ell(0, 0, 15 + r() * 4, 12 + r() * 4, '#eaf77a', 'opacity=".5"') + ell(-2, -2, 9, 7, '#f4ffa8', 'opacity=".6"'), { r: n(r() * 180) });
body += [...IZ, ...GUL, ...BURUN].map(iz).join('') + [[402, 200], [420, 560], [566, 706], [1186, 236], [1196, 610], [1062, 700], [520, 180]].map(iz).join('');
body += path('M1100 470l26 -20l-8 30l34 -6l-30 22l26 22l-34 -4l4 28l-20 -22l-22 20l6 -30l-30 -4l30 -12Z', '#8a3510', 'opacity=".55"') + line('M1108 494L1064 560L1078 604M1130 500L1180 540', '#8a3510', 4, 'opacity=".6"');

// ---------- tabela: duvar önde ----------
body += line('M604 0V30M996 0V30', KOYU, 7) + rect(540, 24, 520, 150, 14, dark(KOYU, .4)) + rect(546, 26, 508, 140, 12, KOYU) + rect(556, 36, 366, 56, 6, '#0c4d55') + rect(556, 100, 366, 56, 6, '#0c4d55') + rect(930, 36, 114, 56, 6, TOP) + rect(930, 100, 114, 56, 6, TOP) + rect(556, 36, 12, 56, 0, KIL) + rect(556, 100, 12, 56, 0, '#6fbf62');
body += text(700, 77, 36, '#fff', 'DUVAR', 'font-style="italic"') + text(706, 141, 36, '#fff', 'NERDY', 'font-style="italic"') + text(987, 79, 42, KOYU, '40', 'font-style="italic"') + text(987, 143, 42, KOYU, '15', 'font-style="italic"') + circ(890, 64, 11, TOP);

// ---------- sol: camı kırık pencere, hakem koltuğunda saksı ----------
body += rect(28, 118, 206, 270, 14, dark(KREM, .35)) + rect(28, 114, 206, 268, 14, KREM) + rect(44, 130, 174, 236, 6, 'url(#tn-cam)') + ell(84, 344, 60, 30, '#8fdca0') + ell(176, 352, 62, 34, '#6fc78c') + path(star(154, 214, 40, .55, 9, 10), '#1b5f86') + top(154, 214, 0.1) + line('M154 214L104 160M154 214L206 170M154 214L196 280M154 214L98 262M154 214L160 134', '#fff', 3.5, 'opacity=".85"') + path(star(154, 214, 27, .6, 9, 24), '#0e4a6d') + rect(126, 130, 9, 236, 0, KREM) + rect(44, 244, 174, 9, 0, KREM) + slab(14, 380, 234, 22, 6, KREM);
body += shadow(204, 906, 150, 18, .4) + line('M136 520L104 900M272 520L306 900', '#b9c8d6', 22) + line('M136 520L104 900M272 520L306 900', '#f4f8fb', 14) + many(5, i => line(`M${n(131 - i * 6)} ${590 + i * 62}H${n(278 + i * 6)}`, '#b9c8d6', 14) + line(`M${n(131 - i * 6)} ${587 + i * 62}H${n(278 + i * 6)}`, '#f4f8fb', 9)) + slab(112, 504, 184, 26, 8, '#1a4fb0') + rect(112, 366, 22, 146, 8, '#f4f8fb') + rect(126, 376, 14, 96, 6, '#1a4fb0');
const yaprak = (a, b, c) => `<g transform="rotate(${a})">${path(`M0 0Q${b * .32} ${-b * .55} 0 ${-b}Q${-b * .32} ${-b * .55} 0 0Z`, c) + line(`M0 -6V${-b * .86}`, lite(c, .25), 3)}</g>`;
body += at(206, 440, `<g class="tn-saksi">${yaprak(-68, 96, '#1e7a46') + yaprak(66, 98, '#1e7a46') + yaprak(-38, 118, '#2b9a56') + yaprak(40, 116, '#2b9a56') + yaprak(-12, 132, '#3fb869') + yaprak(16, 128, '#46c274')}</g>`) + at(206, 504, path('M-46 -70H46L36 0H-36Z', '#c65a2c') + path('M10 -70H46L36 0H6Z', '#000', 'opacity=".12"') + rect(-52, -80, 104, 22, 8, '#e0713d') + circ(-16, -36, 11, '#fff') + circ(16, -36, 11, '#fff') + g(circ(-15, -35, 5.5, '#14202b') + circ(17, -35, 5.5, '#14202b'), 'class="goz" data-r="3"') + circ(-16, -36, 12, 'none', 'stroke="#14202b" stroke-width="3.6"') + circ(16, -36, 12, 'none', 'stroke="#14202b" stroke-width="3.6"') + line('M-4 -37h8', '#14202b', 3.4) + line('M-9 -14h18', '#6f2710', 4) + line('M-30 -58Q0 4 32 -56', '#ffd23f', 3.4) + rect(-4, -30, 0.1, 0.1, 0, 'none') + at(4, -22, rect(-9, -5, 18, 11, 5, '#ffd23f') + circ(6, 0, 3, '#a87600')));
body += at(206, 344, path('M-50 6Q-50 -34 0 -36Q50 -34 50 6Z', '#14306e') + path('M-54 4Q0 -14 54 4Q84 8 92 20Q40 8 -54 18Z', '#0d2352') + text(0, -8, 17, TOP, 'HAKEM'), { r: -7 });

// ---------- sağ: tavana sıkışan top, katlanmış masa tenisi masası ----------
body += `<g class="tn-lamba">${line('M1204 0V60', '#0a3d43', 6) + glow(1204, 150, 210, 'tn-isik', 'opacity=".55"') + path('M1204 50Q1290 60 1306 142H1102Q1118 60 1204 50Z', '#ffcf3d') + path('M1204 50Q1290 60 1306 142H1250Q1246 70 1204 50Z', '#e09b13') + ell(1204, 142, 102, 13, '#fff3c0') + path('M1140 96L1170 62L1186 92L1164 118Z', '#0a5d62')}${top(1160, 90, 25, 30)}</g>`;
body += shadow(1446, 902, 170, 18, .4) + line('M1344 716L1330 896M1536 716L1552 896', '#3b4456', 13) + line('M1330 838H1552', '#3b4456', 9) + circ(1330, 898, 12, '#1c222e') + circ(1552, 898, 12, '#1c222e');
body += path('M1512 418L1588 402V716L1512 700Z', dark('#1f6fd8', .3)) + path('M1512 418L1582 404V710L1512 700Z', '#2f7de6') + line('M1512 418V700', '#fff', 7) + line('M1514 420L1582 406M1514 700L1582 708', '#fff', 5) + path('M1512 540L1582 536V548L1512 552Z', '#fff', 'opacity=".9"');
body += path('M1322 700H1512L1582 716V734L1512 726H1322Z', dark('#1f6fd8', .45)) + path('M1322 700H1512L1582 712L1560 722H1300Z', '#2f7de6') + line('M1302 722H1562', '#fff', 6) + rect(1504, 660, 8, 44, 3, '#1c222e') + rect(1488, 656, 0.1, .1, 0, 'none');
body += g(circ(1398, 688, 11, '#ff9a2e') + circ(1395, 684, 5, '#ffd0a0'), 'class="tn-pin"') + at(1352, 676, g(circ(0, -12, 24, '#7a1522') + circ(-2, -14, 23, '#e23b4a') + rect(-5, 8, 10, 24, 4, '#c98a4a') + path('M-20 -2Q0 12 18 -2L10 12H-10Z', '#c98a4a')), { r: -58 });
// kupa rafı: 3. kat kupası, içinde diş fırçaları
body += slab(1346, 356, 150, 18, 5, '#b9793f') + at(1420, 356, line('M-12 -84L-24 -126M10 -84L20 -132', '#7ae0ff', 6) + line('M10 -84L20 -132', '#ff8fb0', 6) + rect(-31, -140, 13, 20, 3, '#fff', 'transform="rotate(-14 -24 -130)"') + rect(14, -146, 13, 20, 3, '#fff', 'transform="rotate(12 20 -136)"') + path('M-36 -84H36Q36 -34 8 -26V-14H24V0H-24V-14H-8V-26Q-36 -34 -36 -84Z', '#f0b81f') + path('M8 -84H36Q36 -34 8 -26V-14H24V0H8Z', '#c98a00') + line('M-36 -72q-22 0 -18 20q4 14 24 14M36 -72q22 0 18 20q-4 14 -24 14', '#f0b81f', 7) + rect(-30, -90, 60, 9, 4, '#ffd95c')) + text(1420, 398, 19, KREM, '3. KAT KUPASI');

// ---------- zemin: oturma odasına boyanmış kort ----------
body += rect(0, 822, 1600, 178, 0, 'url(#tn-zemin)') + rect(0, 806, 1600, 18, 0, KREM) + rect(0, 820, 1600, 5, 0, '#062b52', 'opacity=".5"') + path('M250 826H1350L1500 1000H100Z', '#2474dc', 'opacity=".55"') + line('M250 828L100 1000M1350 828L1500 1000', '#fff', 9) + line('M800 828V880', '#fff', 7) + line('M196 884H1404', '#fff', 8);
// file: odayı ikiye böler, üstünde çamaşır kurur
const FY = 690, fil = x => FY + 20 - Math.pow((x - 800) / 480, 2) * 18; const ust = Array.from({ length: 21 }, (_, i) => 330 + i * 47), kesik = `M${ust.map(x => `${x} ${n(fil(x))}`).join('L')}L1270 822H330Z`;
body += path(kesik, 'url(#tn-ag)', 'opacity=".8"') + line('M330 822H1270', '#0a1418', 5) + line('M' + ust.map(x => `${x} ${n(fil(x) + 3)}`).join('L'), '#c9d3df', 17) + line('M' + ust.map(x => `${x} ${n(fil(x))}`).join('L'), '#fff', 14) + rect(792, fil(800), 16, 116, 0, '#fff') + [322, 1278].map(x => rect(x - 11, 672, 22, 160, 8, '#0b5f45') + rect(x - 11, 672, 8, 160, 4, '#2ba878') + circ(x, 672, 14, TOP) + ell(x, 832, 28, 7, '#062b52', 'opacity=".5"')).join('');
const corap = (x, c, a) => at(x, fil(x) + 4, `<g class="tn-camasir" style="animation-delay:-${a}s">${path('M-15 -8H15V52Q16 60 24 66L38 74Q44 86 32 92Q14 96 -4 82Q-15 74 -15 60Z', '#fff') + rect(-15, 4, 30, 8, 0, c) + rect(-15, 17, 30, 8, 0, c) + path('M24 66L38 74Q44 86 32 92Q24 94 15 92Z', c) + rect(-5, -16, 10, 20, 3, '#e0a05a')}</g>`);
body += corap(430, BANT, 0) + corap(500, BANT, 1.1) + at(1160, fil(1160) + 4, `<g class="tn-camasir" style="animation-delay:-.7s">${path('M-44 -8H44L66 24L46 40L38 30V96H-38V30L-46 40L-66 24Z', '#fff') + path('M-14 -8Q0 12 14 -8Z', '#0b7378') + line('M-38 78H38', '#6fbf62', 9) + text(0, 62, 34, '#0b7378', '1')}${rect(-34, -16, 9, 20, 3, '#e0a05a') + rect(25, -16, 9, 20, 3, '#e0a05a')}</g>`);

// ---------- önde: top sepeti ----------
body += shadow(476, 950, 104, 14, .4) + [[430, 846, 27, 10], [482, 834, 28, 70], [530, 850, 26, 130], [456, 862, 27, 40], [508, 866, 27, 200]].map(a => top(...a)).join('') + path('M396 864H560L542 948Q540 954 532 954H424Q416 954 414 948Z', '#c98a4a') + path('M500 864H560L542 948Q540 954 532 954H494Z', '#000', 'opacity=".12"') + many(6, i => line(`M${416 + i * 25} 876L${424 + i * 21} 946`, '#8a5a2b', 4)) + line('M404 896H554M410 922H548', '#8a5a2b', 4) + rect(388, 854, 180, 18, 8, '#e0a05a');
body += shadow(1186, 944, 46, 8, .4) + top(1186, 908, 36, 14) + circ(1174, 900, 10, '#fff', 'stroke="#14202b" stroke-width="3.6"') + circ(1198, 900, 10, '#fff', 'stroke="#14202b" stroke-width="3.6"') + g(circ(1175, 901, 4.6, '#14202b') + circ(1199, 901, 4.6, '#14202b'), 'class="goz" data-r="3"') + line('M1184 899h4', '#14202b', 3.4) + line('M1179 920q8 7 16 0', '#14202b', 3.4) + shadow(1090, 966, 26, 5, .35) + top(1090, 946, 22, 80);

// ---------- Nerdy ve duvara gidip gelen top ----------
const NX = 800, NY = 912, NS = 2.44, IX = 902, IY = 424;
body += `<g class="tn-iz">${circ(IX, IY, 34, 'none', 'stroke="#fff" stroke-width="7"') + path(star(IX, IY, 24, .5, 8), '#fff')}</g>` + ell(IX + 16, IY + 18, 20, 13, '#5a1f08', 'class="tn-golge"');
body += ell(NX, 920, 176, 22, '#0c3a86', 'opacity=".6"') + at(NX, NY, g(KISI, `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' }) + `<g class="tn-ucan" style="transform-origin:1020px 572px">${top(1020, 572, 25, 20)}</g>`;
body += `<g class="tn-out">${path(star(1110, 640, 112, .7, 14, 6), '#fff') + path(star(1110, 640, 98, .7, 14, 6), BANT) + text(1110, 658, 50, '#fff', 'DIRR!', 'font-style="italic" transform="rotate(-7 1110 640)"')}</g>` + rect(0, 0, 1600, 1000, 0, 'url(#tn-kenar)');

// ---------- ışık kapanınca: izler parlar, duvarın yüzü çıkar ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#021318', 'opacity=".9"'); const par = ([x, y]) => glow(x, y, 32, 'tn-sari') + ell(x, y, 14, 12, '#efff8a');
ortu += `<g class="tn-yan">${[...IZ, ...GUL, ...BURUN].map(par).join('')}</g>` + [640, 960].map(x => `<g class="tn-gkirp">${ell(x, 318, 34, 38, '#fff')}</g>` + g(circ(x, 318, 19, '#d2602f') + circ(x, 318, 10, '#021318') + circ(x - 7, 310, 5, '#fff'), 'class="goz" data-r="12"')).join('');
ortu += glow(800, 98, 300, 'tn-mavi', 'opacity=".5"') + rect(546, 30, 508, 132, 12, '#042a30', 'stroke="#7ae8ff" stroke-width="5"') + text(800, 84, 34, '#d8fbff', 'DUVAR: İYİ GECELER', 'font-style="italic"') + text(800, 136, 30, TOP, 'RÖVANŞ SABAHA', 'font-style="italic"');
ortu += glow(1160, 90, 110, 'tn-sari') + circ(1160, 90, 22, '#efff8a') + [[190, 468], [222, 468]].map(([x, y]) => `<g class="tn-gkirp" style="animation-delay:-2s">${circ(x, y, 11, '#fff') + circ(x + 1, y + 1, 5, '#021318')}</g>`).join('') + glow(1186, 906, 70, 'tn-sari', 'opacity=".7"') + [1174, 1198].map(x => circ(x, 900, 10, '#fff') + circ(x + 1, 901, 4.6, '#021318')).join('');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 38, '#04161a') + `<circle r="41" fill="none" stroke="#e8fbff" stroke-width="7"/>` + ell(0, 0, 23, 26, '#fff') + g(circ(0, 0, 13, '#41713f') + circ(0, 0, 7, '#04161a'), 'class="goz" data-r="9"')); ortu += gz(61) + gz(99);
save('tennisnerd', { defs, css, body, ortu });
