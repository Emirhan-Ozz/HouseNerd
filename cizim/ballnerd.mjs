// BallNerd: bilardo masasını duvara asmış bir kıraathane. Toplar kendi kendine oynar. Renkler oyunun kendi takımı ve ıstakalarıdır (oyunlar/ballnerd/assets/js/mekan.js). Önek: bn-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, star, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
import { TAKIM, ISTAKA } from '../oyunlar/ballnerd/assets/js/mekan.js';

const r = rng(88), MUR = '#11141c', FIL = '#fbf4e2', TEB = '#2f7fd6', SARI = '#f6b40e', KIR = '#e23b2e', AHSAP = '#8a3b16', CUHA = '#128a4c', PIRINC = '#e0a63c', RENK = TAKIM.klasik.renk;
const boya = s => s.replaceAll('wn-', 'bn-').replaceAll('#5fae58', '#2f7fd6').replaceAll('#93cf7b', '#7fbdf5').replaceAll('#41713f', '#8a4b1c').replaceAll('#33502f', '#16335c');

/** Bilardo topu; no 0 beyazdır. Numara daireciği hafif yana bakar */
const top = (no, x, y, R, x2 = '') => { const c = no ? RENK[no < 9 ? no - 1 : no - 9] : FIL; return `<g transform="translate(${n(x)} ${n(y)})" ${x2}>${circ(0, 0, R, no > 8 ? FIL : c)}${no > 8 ? path(`M${n(-R * .84)} ${n(-R * .54)}A${R} ${R} 0 0 1 ${n(R * .84)} ${n(-R * .54)}Q${n(R * 1.02)} 0 ${n(R * .84)} ${n(R * .54)}A${R} ${R} 0 0 1 ${n(-R * .84)} ${n(R * .54)}Q${n(-R * 1.02)} 0 ${n(-R * .84)} ${n(-R * .54)}Z`, c) : ''}${no ? circ(R * .06, 0, R * .5, FIL) + text(R * .06, R * .24, R * .66, MUR, no) : circ(R * .1, R * .2, R * .1, KIR)}${path(`M${n(-R * .98)} ${n(R * .2)}A${R} ${R} 0 0 0 ${n(R * .98)} ${n(R * .2)}Q${n(R * .6)} ${n(R * .74)} 0 ${n(R * .74)}Q${n(-R * .6)} ${n(R * .74)} ${n(-R * .98)} ${n(R * .2)}Z`, '#000', 'opacity=".22"')}${ell(-R * .36, -R * .5, R * .27, R * .16, '#fff', 'opacity=".85" transform="rotate(-32 ' + n(-R * .36) + ' ' + n(-R * .5) + ')"')}</g>`; };
/** Istaka: ucu (0,0)'da, sapı aşağı doğru, u boyunda */
const ista = (ad, u, k = 1) => { const c = ISTAKA[ad], w = 5.5 * k; return path(`M${n(-w * .55)} 0H${n(w * .55)}L${n(w)} ${n(u * .6)}H${n(-w)}Z`, c.sap) + (c.cizgili ? many(6, i => rect(-w * .9, u * .06 + i * u * .09, w * 1.8, u * .04, 0, c.sus)) : '') + rect(-w * .6, 0, w * 1.2, 9 * k, 2, '#fff') + rect(-w * .6, -5 * k, w * 1.2, 7 * k, 2.5, TEB) + path(`M${n(-w)} ${n(u * .6)}H${n(w)}L${n(w * 1.45)} ${n(u)}H${n(-w * 1.45)}Z`, c.orta) + path(`M${n(-w * 1.2)} ${n(u * .78)}H${n(w * 1.2)}L${n(w * 1.3)} ${n(u * .86)}H${n(-w * 1.3)}Z`, c.sus) + rect(-w * 1.5, u - 12 * k, w * 3, 14 * k, 4, c.son) + path(`M${n(-w * .3)} 12H0L${n(-w * .1)} ${n(u - 14)}H${n(-w * .8)}Z`, '#fff', 'opacity=".28"'); };

// ---------- Nerdy: melon şapka, yelek, ıstaka ----------
const MELON = path('M24 40Q80 26 136 40Q138 48 130 48Q80 36 30 48Q22 48 24 40Z', '#0d0e13') + path('M46 40C44 12 58 3 80 3C102 3 116 12 114 40Q80 32 46 40Z', '#1b1d25') + path('M98 7C110 13 115 24 114 40L104 37.5C105 24 104 14 98 7Z', '#0d0e13') + path('M46 40Q45.5 34 46 30Q80 22 114 30Q114.5 34 114 40Q80 32 46 40Z', KIR) + line('M56 24C57 15 62 10 70 9', '#fff', 3.4, 'opacity=".35"') + path('M24 40Q80 26 136 40Q137 43 135 45Q80 30 25 45Q23 43 24 40Z', '#2a2d38');
const YELEK = path('M37 107Q80 116 123 107Q124 122 112 122Q80 128 48 122Q36 122 37 107Z', '#1d2333') + path('M65 111Q80 114 95 111L80 128Z', '#fffaf0') + line('M65 111L80 128L95 111', '#3a4560', 1.6);
export const KISI = boya(nerdy(MELON)).replace('<g class="bn-nefes">', m => m + at(20, 146, at(0, -152, ista('akca', 152, .62)), { r: -5 })).replace('<path d="M80 117C73 108', m => YELEK + m);
if (KISI.length < boya(nerdy(MELON)).length + 700) throw new Error('yelek ya da ıstaka yerine oturmadı');

export const kisiDefs = boya(nerdyDefs);
const defs = kisiDefs + lin('bn-duvar', [[0, '#d99f3c'], [.6, '#f4cd72'], [1, '#e9b854']]) + lin('bn-lam', [[0, '#2c6b4d'], [1, '#17402f']]) + rad('bn-cuha', [[0, '#27b868'], [.7, CUHA], [1, '#0a5c33']], .5, .42, .72) + lin('bn-ahsap', [[0, '#b75b25'], [.5, AHSAP], [1, '#5a230c']]) + rad('bn-isik', [[0, '#fff3c4', .85], [1, '#fff3c4', 0]]) + rad('bn-kenar', [[.55, '#2a1204', 0], [1, '#2a1204', .5]], .5, .5, .72) + lin('bn-abajur', [[0, '#1f7a4e'], [1, '#0e4a2d']]) + lin('bn-huzme', [[0, '#fff3c4', .5], [1, '#fff3c4', 0]]) + rad('bn-neon', [[0, '#6fe3ff', .9], [1, '#2f7fd6', 0]]) + lin('bn-tahta', [[0, '#24443a'], [1, '#16302a']]);

// ---------- masa üstündeki vuruş: beyaz sola alttan gelir, 8'i sağ üst cebe sokar ----------
const TX = 420, TY = 142, TW = 760, TH = 380, B = 21, C8 = [806, 330], CEP = [TX + TW, TY], u8 = Math.hypot(CEP[0] - C8[0], CEP[1] - C8[1]), dx = (CEP[0] - C8[0]) / u8, dy = (CEP[1] - C8[1]) / u8, DEG = [C8[0] - 2 * B * dx, C8[1] - 2 * B * dy], BAS = [DEG[0] - 236 * dx, DEG[1] - 236 * dy], ACI = Math.atan2(dx, -dy) * 180 / Math.PI;
const css = `
.bn-nefes{animation:bn-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.bn-kol{animation:bn-selam 3.8s ease-in-out infinite}
.bn-kapak{animation:bn-kirp 5s infinite}
.bn-e{transform-box:fill-box;transform-origin:center}
.bn-beyaz{animation:bn-beyaz 9s infinite}
.bn-sekiz{animation:bn-sekiz 9s infinite}
.bn-sekizb{animation:bn-sekizb 9s infinite;transform-box:fill-box;transform-origin:center}
.bn-ista{animation:bn-ista 9s infinite}
.bn-iz{animation:bn-iz 9s infinite}
.bn-tak{animation:bn-tak 9s infinite;transform-box:fill-box;transform-origin:center}
.bn-alk{animation:bn-alk 9s infinite;transform-box:fill-box;transform-origin:50% 100%}
.bn-sal{animation:bn-sal 5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.bn-goz{animation:bn-goz 4.4s ease-in-out infinite}
.bn-buhar{animation:bn-buhar 4s ease-in-out infinite}
.zil .bn-kol{animation:bn-cal .42s ease-in-out infinite}
.zil .bn-nefes,.zil .bn-alk{animation:bn-zipla .5s ease-in-out infinite}
@keyframes bn-nefes{50%{transform:scale(1.015,.985)}}
@keyframes bn-selam{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(16deg)}80%{transform:rotate(-12deg)}}
@keyframes bn-cal{50%{transform:rotate(-28deg)}}
@keyframes bn-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes bn-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes bn-beyaz{0%,24%{transform:translate(0,0);animation-timing-function:linear}29%,74%{transform:translate(${n(236 * dx)}px,${n(236 * dy)}px);animation-timing-function:ease-in-out}86%,100%{transform:translate(0,0)}}
@keyframes bn-sekiz{0%,29%{transform:translate(0,0);animation-timing-function:cubic-bezier(.1,.5,.5,1)}38%,72%{transform:translate(${n(u8 * dx)}px,${n(u8 * dy)}px)}72.1%,100%{transform:translate(0,0)}}
@keyframes bn-sekizb{0%,37%{transform:scale(1);opacity:1}40%{transform:scale(.5);opacity:0}72%{transform:scale(.2);opacity:0}77%{transform:scale(1.2);opacity:1}80%,100%{transform:scale(1);opacity:1}}
@keyframes bn-ista{0%,6%{transform:translate(0,0);opacity:1}18%{transform:translate(${n(-46 * dx)}px,${n(-46 * dy)}px);animation-timing-function:ease-in}24%{transform:translate(${n(12 * dx)}px,${n(12 * dy)}px);opacity:1}34%,84%{transform:translate(${n(-30 * dx)}px,${n(-30 * dy)}px);opacity:0}94%,100%{transform:translate(0,0);opacity:1}}
@keyframes bn-iz{0%,4%{opacity:0}10%,23%{opacity:.75}27%,100%{opacity:0}}
@keyframes bn-tak{0%,38%{transform:scale(0);opacity:0}42%{transform:scale(1.15);opacity:1}45%,58%{transform:scale(1);opacity:1}64%,100%{transform:translateY(-26px);opacity:0}}
@keyframes bn-alk{0%,39%,60%,100%{transform:translateY(0)}43%,51%{transform:translateY(-20px)}47%,55%{transform:translateY(0) scale(1.05,.95)}}
@keyframes bn-sal{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}
@keyframes bn-goz{0%,90%,100%{opacity:1}94%{opacity:0}}
@keyframes bn-buhar{0%{transform:translateY(8px);opacity:0}40%{opacity:.7}100%{transform:translateY(-30px);opacity:0}}
@media(prefers-reduced-motion:reduce){[class^=bn-]{animation:none!important}.bn-tak,.bn-iz{opacity:0}}`;

// ---------- duvar ----------
let body = rect(0, 0, 1600, 1000, 0, 'url(#bn-duvar)') + g(many(8, y => many(17, x => { const cx = x * 100 + (y % 2) * 50, c = y * 84 + 60; return path(`M${cx} ${c - 20}L${cx + 15} ${c}L${cx} ${c + 20}L${cx - 15} ${c}Z`, 'none', 'stroke="#fff1c8" stroke-width="3.5"') + circ(cx, c, 4, '#fff1c8'); })), 'opacity=".5"');
body += glow(800, 300, 700, 'bn-isik', 'opacity=".8"');
// lambri ve damalı zemin
body += rect(0, 652, 1600, 190, 0, 'url(#bn-lam)') + many(40, i => rect(i * 40 + 4, 676, 16, 150, 0, '#3f8a66', 'opacity=".55"')) + slab(-10, 640, 1620, 26, 6, AHSAP) + slab(-10, 818, 1620, 26, 4, '#5a230c');
let zemin = rect(0, 840, 1600, 160, 0, '#ead9ac'); const YS = [840, 866, 902, 950, 1012]; for (let j = 0; j < 4; j++) for (let i = -16; i < 16; i++) if ((i + j) & 1) { const f = (q, y) => 800 + q * (58 + (y - 840) * .52); zemin += path(`M${n(f(i, YS[j]))} ${YS[j]}H${n(f(i + 1, YS[j]))}L${n(f(i + 1, YS[j + 1]))} ${YS[j + 1]}H${n(f(i, YS[j + 1]))}Z`, '#1b4634'); } body += zemin + rect(0, 840, 1600, 20, 0, '#000', 'opacity=".2"');

// ---------- duvara asılı masa ----------
const mx = TX - 46, my = TY - 46, mw = TW + 92, mh = TH + 92, cepler = [[TX, TY], [TX + TW / 2, TY - 8], [TX + TW, TY], [TX, TY + TH], [TX + TW / 2, TY + TH + 8], [TX + TW, TY + TH]];
body += rect(mx + 12, my + 24, mw, mh, 40, '#4a2406', 'opacity=".35"') + rect(mx, my + 8, mw, mh, 40, '#4a1c08') + rect(mx, my, mw, mh, 40, 'url(#bn-ahsap)') + rect(mx + 8, my + 7, mw - 16, mh - 14, 34, 'none', 'stroke="#e08a4c" stroke-width="3" opacity=".6"') + many(8, i => line(`M${mx + 60 + i * 90} ${my + 12 + (i % 3) * 5}q60 ${i % 2 ? 8 : -5} 120 2`, '#5a230c', 2.4, 'opacity=".5"') + line(`M${mx + 40 + i * 92} ${my + mh - 14 - (i % 3) * 5}q60 ${i % 2 ? -7 : 5} 110 1`, '#3a1608', 2.4, 'opacity=".5"'))
  + rect(TX - 18, TY - 18, TW + 36, TH + 36, 14, '#0b6b3a') + rect(TX, TY, TW, TH, 8, 'url(#bn-cuha)') + path(`M${TX} ${TY}H${TX + TW}V${TY + 12}H${TX + 12}V${TY + TH}H${TX}Z`, '#04351d', 'opacity=".45"') + [1, 2, 3, 5, 6, 7].map(i => [my + 23, my + mh - 23].map(y => path(`M${TX + TW * i / 8} ${y - 8}l6 8l-6 8l-6 -8Z`, FIL)).join('')).join('') + [1, 2, 3].map(i => [mx + 23, mx + mw - 23].map(x => path(`M${x} ${TY + TH * i / 4 - 8}l6 8l-6 8l-6 -8Z`, FIL)).join('')).join('')
  + line(`M${TX + TW / 4} ${TY + 12}V${TY + TH - 4}`, '#bff0d2', 2.4, 'opacity=".45"') + g(circ(752, 336, 46, 'none', 'stroke="#c9ffe0" stroke-width="7"') + circ(862, 336, 46, 'none', 'stroke="#c9ffe0" stroke-width="7"') + line('M798 330q9 -9 18 0M706 326q-26 -20 -46 -4M908 326q26 -20 46 -4', '#c9ffe0', 7), 'opacity=".2"')
  + cepler.map(([x, y]) => circ(x, y, 36, '#8c5a17') + circ(x, y - 2, 34, PIRINC) + circ(x, y, 27, '#0a0b10') + path(`M${x - 24} ${y - 14}a27 27 0 0 1 34 -10`, 'none', 'stroke="#fff0b8" stroke-width="4" stroke-linecap="round" opacity=".7" transform="translate(-4 -7)"')).join('');
const kalan = [[9, 600, 210], [3, 690, 456], [14, 1030, 440], [5, 1100, 300], [1, 940, 200], [12, 500, 250], [6, 900, 236], [11, 590, 390]];
const golge = (x, y) => ell(x + 5, y + 9, B, B * .92, '#022a16', 'opacity=".4"');
body += kalan.map(([no, x, y]) => golge(x, y) + top(no, x, y, B)).join('');
body += g(line(`M${n(BAS[0] + 34 * dx)} ${n(BAS[1] + 34 * dy)}L${n(DEG[0] - 26 * dx)} ${n(DEG[1] - 26 * dy)}`, '#fff', 4, 'stroke-dasharray="3 15"') + circ(...DEG, B, 'none', 'stroke="#fff" stroke-width="3"') + line(`M${n(C8[0] + 30 * dx)} ${n(C8[1] + 30 * dy)}l${n(70 * dx)} ${n(70 * dy)}`, SARI, 4), 'class="bn-iz"');
body += `<g class="bn-sekiz"><g class="bn-sekizb">${golge(...C8) + top(8, ...C8, B)}</g></g><g class="bn-beyaz">${golge(...BAS) + top(0, ...BAS, B)}</g>`;
body += `<g class="bn-ista">${at(BAS[0] - 30 * dx + 8, BAS[1] - 30 * dy + 16, g(rect(-7, 0, 14, 420, 6, '#022a16', 'opacity=".3"')), { r: ACI })}${at(BAS[0] - 30 * dx, BAS[1] - 30 * dy, ista('mercan', 430, 1.35), { r: ACI })}</g>`;
body += at(1072, 158, g(`<g stroke="${MUR}" stroke-width="20" stroke-linejoin="round" paint-order="stroke">${text(0, 20, 72, SARI, 'Tak!')}</g>`, 'class="bn-tak"'), { r: 7 });

// ---------- masanın lambası ----------
body += path('M470 78L250 640H1350L1130 78Z', 'url(#bn-huzme)', 'opacity=".32"') + g(line('M640 0V34M960 0V34', '#5a3406', 7) + slab(520, 24, 560, 16, 8, PIRINC) + [610, 800, 990].map(x => ell(x, 88, 62, 13, '#ffeaa0') + path(`M${x - 78} 88Q${x - 66} 40 ${x - 18} 36H${x + 18}Q${x + 66} 40 ${x + 78} 88Q${x} 74 ${x - 78} 88Z`, 'url(#bn-abajur)') + path(`M${x - 78} 88Q${x} 74 ${x + 78} 88L${x + 76} 93Q${x} 80 ${x - 76} 93Z`, PIRINC) + line(`M${x - 58} 74Q${x - 46} 50 ${x - 22} 45`, '#7fd6a4', 5, 'opacity=".7"')).join(''), 'class="bn-sal"');

// ---------- sol: skor tahtası ve taburede beyaz top ----------
const cent = (x, y, k) => many(k, i => line(`M${x + i * 15} ${y}l${n(-3 + (i % 3) * 2)} 40`, '#fdf6e2', 5)) + (k === 4 ? line(`M${x - 9} ${y + 32}L${x + 56} ${y + 8}`, '#fdf6e2', 5) : '');
body += g(rect(76, 112, 264, 224, 12, '#3a1608', 'opacity=".35" transform="translate(8 12)"') + rect(76, 112, 264, 224, 12, AHSAP) + rect(90, 126, 236, 196, 6, 'url(#bn-tahta)') + line('M102 178H314M208 140V308', '#fdf6e2', 3, 'opacity=".6"') + text(149, 166, 26, SARI, 'Nerdy') + text(263, 166, 26, '#fdf6e2', 'Sen') + cent(112, 196, 4) + cent(112, 250, 4) + cent(236, 196, 1) + text(268, 292, 58, '#fdf6e2', '?') + rect(120, 322, 90, 10, 4, '#c98a4b') + rect(132, 313, 28, 10, 3, '#fff') + rect(170, 313, 22, 10, 3, TEB), 'transform="rotate(-2 208 224)"');
const glv = (x, y, a = 0) => g(ell(0, 0, 17, 14, '#fff', 'stroke="#d8c9a4" stroke-width="3"') + line('M-5 6v7M3 7v7', '#d8c9a4', 3), `transform="translate(${n(x)} ${n(y)}) rotate(${a})"`);
const cam = (x, y, R, s = 1) => circ(x, y, R, '#fff') + g(circ(x, y, R * .56, MUR) + circ(x - R * .18, y - R * .2, R * .18, '#fff'), `class="goz" data-r="${n(R * .24)}"`) + circ(x, y, R, 'none', `stroke="${MUR}" stroke-width="${5 * s}"`);
const tabure = (x, y, w) => shadow(x, 902, w * .9, 12, .35) + line(`M${x - w * .6} ${y + 14}L${x - w * .82} 898M${x + w * .6} ${y + 14}L${x + w * .82} 898`, '#5a230c', 13) + line(`M${x - w * .72} ${y + 90}H${x + w * .72}`, PIRINC, 8) + slab(x - w, y - 6, w * 2, 28, 13, KIR);
body += tabure(150, 742, 74) + `<g class="bn-alk" style="animation-delay:-.12s">${circ(150, 672, 66, FIL) + path('M86 684A66 66 0 0 0 214 684Q190 722 150 722Q110 722 86 684Z', '#c9b98c', 'opacity=".5"') + ell(120, 630, 20, 11, '#fff', 'transform="rotate(-32 120 630)"') + cam(126, 664, 21) + cam(176, 664, 21) + line('M147 661q4 -5 8 0', MUR, 5) + path('M134 698Q152 712 170 698Q168 716 152 716Q136 716 134 698Z', '#7a1f35') + circ(108, 696, 9, '#ff7d92', 'opacity=".5"') + circ(194, 696, 9, '#ff7d92', 'opacity=".5"') + circ(168, 624, 5, KIR)}</g>` + glv(222, 700, -30) + glv(84, 706, 30);

// ---------- sağ: ıstakalık ve top piramidi ----------
const adlar = ['tebesir', 'zebra', 'altin', 'neon', 'akca'];
body += rect(1310, 128, 250, 30, 8, '#3a1608', 'opacity=".3" transform="translate(7 12)"') + rect(1326, 560, 218, 40, 8, '#3a1608', 'opacity=".3" transform="translate(7 12)"') + slab(1320, 556, 230, 40, 9, AHSAP) + adlar.map((a, i) => ell(1350 + i * 43, 572, 15, 7, '#3a1608') + at(1350 + i * 43, 96, ista(a, 474, 1.25))).join('') + slab(1310, 140, 250, 28, 8, AHSAP) + adlar.map((a, i) => circ(1350 + i * 43, 154, 11, PIRINC) + circ(1347 + i * 43, 151, 4, '#fff0b8')).join('');
const PB = 53, py = [868, 777, 686], pir = [[2, 1204, 0], [10, 1310, 0], [7, 1416, 0], [13, 1257, 1], [4, 1363, 1]];
body += shadow(1310, 916, 190, 15, .4) + pir.map(([no, x, k]) => top(no, x, py[k], PB)).join('');
body += `<g class="bn-alk">${circ(1310, py[2], PB, MUR) + ell(1290, py[2] - 30, 16, 8, '#fff', 'opacity=".8" transform="rotate(-30 1290 656)"') + cam(1290, py[2] - 2, 19) + cam(1330, py[2] - 2, 19) + [1290, 1330].map(x => circ(x, py[2] - 2, 20.5, 'none', `stroke="${PIRINC}" stroke-width="5"`)).join('') + line(`M1296 ${py[2] + 28}q14 9 28 0`, FIL, 5) + bowT(1310, py[2] + 46)}</g>`;
function bowT(x, y) { return path(`M${x} ${y}l-20 -11v22ZM${x} ${y}l20 -11v22Z`, KIR) + circ(x, y, 6, dark(KIR, .25)); }
// sehpa: çay ve tebeşir
body += shadow(1500, 912, 74, 10, .35) + line('M1500 800V904', '#5a230c', 15) + path('M1454 908Q1500 884 1546 908Z', '#5a230c') + ell(1500, 802, 84, 17, '#5a230c') + ell(1500, 795, 84, 17, AHSAP) + ell(1500, 793, 70, 12, '#b75b25') + ell(1474, 790, 27, 8, '#fff') + path('M1457 740Q1462 758 1459 768Q1458 786 1474 787Q1490 786 1489 768Q1486 758 1491 740Z', '#c9401a', 'opacity=".92"') + path('M1455 728H1493Q1490 745 1490 745H1458Z', '#fff', 'opacity=".45"') + line('M1463 734Q1467 758 1464 768', '#fff', 3.4, 'opacity=".8"') + line('M1466 720q-9 -13 0 -25t0 -22M1484 716q9 -13 0 -25t0 -18', '#fff', 6, 'opacity=".6" class="bn-buhar"') + slab(1516, 762, 34, 32, 5, TEB) + ell(1533, 764, 11, 4, '#1c4f8c');

// ---------- Nerdy, yuvarlak halının üstünde ----------
const NX = 760, NY = 900, NS = 2.42;
body += ell(NX, 926, 300, 40, '#7e1420') + ell(NX, 922, 300, 40, KIR) + ell(NX, 922, 268, 33, 'none', `stroke="${SARI}" stroke-width="6"`) + ell(NX, 922, 236, 27, '#c22a1f');
body += at(NX, NY, g(KISI, `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' });
body += many(26, () => circ(r() * 1600, 120 + r() * 500, 1.4 + r() * 2, '#fff', `opacity="${n(.15 + r() * .3)}"`)) + rect(0, 0, 1600, 1000, 0, 'url(#bn-kenar)');

// ---------- ışık kapanınca: ceplerde birileri yaşıyormuş ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#070b1c', 'opacity=".88"') + rect(TX - 18, TY - 18, TW + 36, TH + 36, 14, '#0b3a5c', 'opacity=".5"') + rect(TX - 18, TY - 18, TW + 36, TH + 36, 14, 'none', 'stroke="#6fe3ff" stroke-width="5"');
ortu += g(circ(752, 336, 46, 'none', 'stroke="#6fe3ff" stroke-width="7"') + circ(862, 336, 46, 'none', 'stroke="#6fe3ff" stroke-width="7"') + line('M798 330q9 -9 18 0M706 326q-26 -20 -46 -4M908 326q26 -20 46 -4', '#6fe3ff', 7), 'opacity=".9"') + [[9, 600, 210], [14, 1030, 440], [5, 1100, 300], [1, 940, 200], [12, 500, 250], [6, 900, 236], [3, 690, 456], [11, 590, 390]].map(([no, x, y]) => glow(x, y, 48, 'bn-neon', 'opacity=".35"') + circ(x, y, B, 'none', `stroke="${lite(RENK[(no - 1) % 8 === 7 ? 0 : (no < 9 ? no : no - 8) - 1], .45)}" stroke-width="5"`) + text(x, y + 8, 21, '#fff', no)).join('');
ortu += cepler.map(([x, y], i) => glow(x, y, 74, 'bn-isik', 'opacity=".55"') + circ(x, y, 29, '#05060c') + g(circ(x - 10, y, 8.5, '#ffe58a') + circ(x + 10, y, 8.5, '#ffe58a') + circ(x - 10 + (i % 3 - 1) * -3, y + 1, 3.8, '#05060c') + circ(x + 10 + (i % 3 - 1) * -3, y + 1, 3.8, '#05060c'), `class="bn-goz" style="animation-delay:-${n(i * .73)}s"`)).join('');
ortu += at(1012, 246, g(rect(-104, -30, 208, 58, 12, FIL) + path('M58 -28L118 -74L94 -26Z', FIL) + text(0, 10, 27, MUR, 'Top atmayın!')), { r: 3 });
const neon = ISTAKA.neon; ortu += at(1350 + 3 * 43, 96, g(rect(-7, 0, 14, 470, 6, neon.orta, 'opacity=".9"') + rect(-3, 6, 6, 460, 3, '#fff') + rect(-9, 300, 18, 14, 3, neon.sus) + rect(-10, 400, 20, 14, 3, neon.sus))) + glow(1479, 330, 210, 'bn-neon', 'opacity=".3"');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 38, '#0a1024') + `<circle r="40" fill="none" stroke="${SARI}" stroke-width="8"/>` + ell(0, 0, 23, 26, '#fff') + g(circ(0, 0, 13, '#0d1117'), 'class="goz" data-r="9"'));
ortu += gz(61) + gz(99) + [[126, 664], [176, 664], [1290, py[2] - 2], [1330, py[2] - 2]].map(([x, y]) => circ(x, y, 17, '#fff') + circ(x, y, 8, '#070b1c')).join('') + g(text(208, 262, 40, '#6fe3ff', 'Sıra sende') + line('M110 282q98 16 196 0', '#ff2fa0', 6), 'transform="rotate(-2 208 224)"');

save('ballnerd', { defs, css, body, ortu });
