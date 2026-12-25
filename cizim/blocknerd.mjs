// BlockNerd: duvarı kareli defter olan oda. Tahtada tek bir 2x2 boşluk kalmış, ona da kare kedi oturmuş; vinç elinde parçayla bekliyor. Önek: bk-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';

const r = rng(100), MU = '#1b2a63', KG = '#f7faff', KIR = '#e8334a', R = ['#f0455a', '#ff9226', '#ffc91f', '#35bf6a', '#3c8dff', '#9a5cf0'];
const boya = s => s.replaceAll('wn-', 'bk-').replaceAll('#5fae58', '#d93a86').replaceAll('#93cf7b', '#ff93c4').replaceAll('#41713f', '#7d1a4c').replaceAll('#33502f', '#64123c').replaceAll('#f0533f', '#3c8dff').replaceAll('#c22f22', '#1f5fc4');
/** Oyunun bloğu: koyu dudak, gövde, üst ve sol ışık */
const blok = (x, y, s, c, x2 = '') => g(rect(x, y, s, s, s * .16, dark(c, .34)) + rect(x, y, s, s * .9, s * .16, c) + rect(x + s * .1, y + s * .08, s * .8, s * .1, s * .05, lite(c, .6), 'opacity=".85"') + rect(x + s * .1, y + s * .24, s * .1, s * .3, s * .05, lite(c, .6), 'opacity=".7"'), x2);
const parca = (x, y, s, c, l) => l.map(([a, b]) => blok(x + a * s, y + b * s, s, c)).join('');

// ---------- Nerdy: kafasında T parçası, cebinde cetvel olan önlük ----------
const SAPKA = path('M34 38Q80 26 126 38L125 43Q80 32 35 43Z', '#7d1a4c', 'opacity=".45"') + g(parca(44, 13, 24, R[2], [[0, 0], [1, 0], [2, 0], [1, -1]]), 'transform="rotate(-5 80 30)"');
const ONLUK = path('M46 105Q80 114 114 105L117 121Q80 131 43 121Z', MU) + path('M46 105Q80 114 114 105L114.500 108Q80 117 45.500 108Z', '#5f7fd0') + rect(66, 111, 28, 12, 2.500, '#e9f0fb') + line('M70 111v12M75 111v12M80 111v12M85 111v12M90 111v12M66 115h28M66 119h28', '#a9c0e6', .8) + rect(70, 102, 5, 14, 1, '#ffd23f') + line('M70 105h2.500M70 108h2.500M70 111h2.500', '#8a5a00', .8) + path('M84 115V104L86 100L88 104V115Z', KIR) + path('M84.900 102.200L86 100L87.100 102.200Z', '#2b1a10');
export const KISI = boya(nerdy(SAPKA)).replace('<path d="M80 117C73 108', m => ONLUK + m);
if (KISI.length < boya(nerdy(SAPKA)).length + 700) throw new Error('önlük yerine oturmadı');
export const kisiDefs = boya(nerdyDefs).replaceAll('#bee2b0', '#ffc2dd').replaceAll('#4c8b46', '#b02a6a').replaceAll('#346030', '#7d1a4c');

const defs = kisiDefs + lin('bk-duvar', [[0, '#eef5ff'], [1, '#dfeafb']]) + lin('bk-zemin', [[0, '#e6b27a'], [1, '#c98a52']]) + rad('bk-kenar', [[.55, '#0f1a4c', 0], [1, '#0f1a4c', .36]], .5, .5, .72) + rad('bk-isik', [[0, '#fffbe0', .85], [1, '#fffbe0', 0]]) + rad('bk-hale', [[0, '#ffffff', .9], [1, '#ffffff', 0]]) + R.map((c, i) => rad('bk-h' + i, [[0, c, .75], [1, c, 0]])).join('');
const css = `
.bk-nefes{animation:bk-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.bk-kol{animation:bk-selam 3.8s ease-in-out infinite}
.bk-kapak{animation:bk-kirp 5s infinite}
.bk-vinc{animation:bk-vinc 9s ease-in-out infinite}
.bk-ip{animation:bk-ip 9s ease-in-out infinite}
.bk-sal{animation:bk-sal 2.2s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.bk-kedi{animation:bk-kedi 9s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.bk-kuyruk{animation:bk-kuyruk 2.4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:0 100%}
.bk-dus{animation:bk-dus 6s infinite}
.bk-pat{animation:bk-pat 6s infinite}
.bk-sal2{animation:bk-sal 3s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
.bk-yan{animation:bk-yan 3.6s ease-in-out infinite}
.bk-gkirp{animation:bk-gkirp 4.6s infinite}
.zil .bk-kol{animation:bk-cal .42s ease-in-out infinite}
.zil .bk-nefes{animation:bk-zipla .5s ease-in-out infinite}
.zil .bk-kule{animation:bk-sars .16s linear infinite alternate}
.zil .bk-kedi{animation:bk-zipla .4s ease-in-out infinite}
@keyframes bk-nefes{50%{transform:scale(1.015,.985)}}
@keyframes bk-selam{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(16deg)}80%{transform:rotate(-12deg)}}
@keyframes bk-cal{50%{transform:rotate(-28deg)}}
@keyframes bk-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes bk-sars{from{transform:translateX(-5px)}to{transform:translateX(5px)}}
@keyframes bk-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes bk-vinc{0%,8%{transform:translateX(-150px)}28%,78%{transform:translateX(0)}98%,100%{transform:translateX(-150px)}}
@keyframes bk-ip{0%,30%{transform:translateY(-34px)}42%,46%{transform:translateY(6px)}52%{transform:translateY(-16px)}60%,64%{transform:translateY(8px)}76%,100%{transform:translateY(-34px)}}
@keyframes bk-sal{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes bk-kedi{0%,40%,68%,100%{transform:scale(1)}44%,48%,62%,65%{transform:scale(1.05,.9)}}
@keyframes bk-kuyruk{from{transform:rotate(-8deg)}to{transform:rotate(12deg)}}
@keyframes bk-dus{0%{transform:translateY(-120px);opacity:0}8%{opacity:1}16%,46%{transform:none;opacity:1}52%,100%{transform:none;opacity:0}}
@keyframes bk-pat{0%,16%{opacity:0;transform:scale(1)}22%,44%{opacity:0}48%{opacity:1;transform:scale(1)}58%,100%{opacity:0;transform:scale(1.6)}}
@keyframes bk-yan{0%,100%{opacity:1}50%{opacity:.62}}
@keyframes bk-gkirp{0%,92%,100%{opacity:1}96%{opacity:0}}
@media(prefers-reduced-motion:reduce){[class^=bk-]{animation:none!important}.bk-pat{opacity:0}}`;

// ---------- duvar: dev bir defter yaprağı ----------
const K = 40; let body = rect(0, 0, 1600, 840, 0, 'url(#bk-duvar)') + line(many(40, i => `M${i * K + 20} 0V830`) + many(21, i => `M0 ${i * K + 10}H1600`), '#b9cfee', 2) + line('M268 0V830', '#ff8a94', 5);
// tel sarmal gibi askılar, sol kenarda
body += many(10, i => circ(30, 50 + i * 80, 15, '#8fa6cf') + circ(30, 50 + i * 80, 10, MU) + line(`M30 ${50 + i * 80}Q-14 ${30 + i * 80} -20 ${54 + i * 80}`, '#8794b8', 7));
// karalamalar
body += g(line('M330 118q30 -44 52 0t50 -4', '#6f8fd0', 5) + text(372, 214, 40, '#6f8fd0', '4 + 4 = 8') + line('M318 232h112', '#ff8a94', 5) + line('M352 520l34 34M386 520l-34 34', '#ff8a94', 7) + rect(332, 590, 74, 74, 0, 'none', 'stroke="#6f8fd0" stroke-width="5"') + text(369, 641, 40, '#6f8fd0', '?'), 'opacity=".75"');
// zemin: L parçalarından parke
const AH = ['#e2a869', '#d5995a', '#eab77c', '#cf8f50', '#dea264']; body += rect(0, 826, 1600, 174, 0, '#8a5427') + many(9, x => many(2, y => { const X = x * 192 - (y ? 96 : 0), Y = 832 + y * 88, a = AH[(x * 2 + y * 3) % 5], b = AH[(x * 2 + y * 3 + 2) % 5]; return path(`M${X + 2} ${Y + 2}H${X + 142}V${Y + 42}H${X + 46}V${Y + 86}H${X + 2}Z`, a) + path(`M${X + 190} ${Y + 86}H${X + 50}V${Y + 46}H${X + 146}V${Y + 2}H${X + 190}Z`, b) + line(`M${X + 5} ${Y + 5}H${X + 139}M${X + 149} ${Y + 5}H${X + 187}`, '#fff', 2.500, 'opacity=".35"'); })) + rect(0, 812, 1600, 18, 0, MU) + rect(0, 812, 1600, 5, 0, '#5f7fd0');

// ---------- tahta ----------
const S = 62, BX = 552, BY = 104, C = (x, y) => [BX + x * S, BY + y * S];
const T = ['22.4..11', '2..44.1.', '.55..33.', '5...KK30', '..11KK00', '414.2255', '44..3355', '........'];
body += rect(BX - 26, BY - 18, S * 8 + 52, S * 8 + 52, 22, MU, 'opacity=".22"') + rect(BX - 26, BY - 26, S * 8 + 52, S * 8 + 52, 22, dark('#dfe7f4', .35)) + rect(BX - 26, BY - 26, S * 8 + 52, S * 8 + 44, 22, '#fdfeff') + rect(BX - 6, BY - 6, S * 8 + 12, S * 8 + 12, 8, '#2a3a80') + many(64, i => { const [x, y] = C(i % 8, i >> 3); return rect(x + 2, y + 2, S - 4, S - 4, 8, (i + (i >> 3)) % 2 ? '#354794' : '#3a4d9d'); });
body += [[0, 0, 3], [1, 0, 2], [0, 1, 4], [1, 1, 0]].map(([a, b, c]) => blok(BX - 40 + a * (S * 8 + 38), BY - 40 + b * (S * 8 + 38), 42, R[c])).join('');
body += T.map((s, y) => [...s].map((c, x) => c >= '0' && c <= '5' ? blok(...C(x, y), S, R[+c]) : '').join('')).join('');
// alt sıra: parça düşer, sıra tamamlanır, kırılır
body += [0, 1, 2, 5, 6, 7].map((x, i) => blok(...C(x, 7), S, R[[4, 4, 0, 3, 3, 2][i]])).join('') + `<g class="bk-dus">${blok(...C(3, 7), S, R[5]) + blok(...C(4, 7), S, R[5])}</g>` + `<g class="bk-pat" style="transform-origin:${BX + S * 4}px ${BY + S * 7.5}px">${rect(BX, BY + S * 7 - 4, S * 8, S + 8, 14, '#fff') + many(14, i => rect(BX + 20 + i * 34, BY + S * 7 + (i % 3 - 1) * 46 + 20, 14, 14, 3, R[i % 6]))}</g>`;
// boşluğa oturan kare kedi
const [KX, KY] = C(4, 3), KD = '#eef1f8', KG2 = '#8a93ad';
const kedi = path('M8 34L4 -6L40 14H84L120 -6L116 34Z', KG2) + path('M14 24L12 6L32 18ZM110 24L112 6L92 18Z', '#ff9dbf') + rect(3, 12, 118, 112, 24, dark(KD, .2)) + rect(3, 12, 118, 106, 24, KD) + path('M40 12H84V34Q62 46 40 34Z', KG2) + path('M3 78Q24 82 24 104T10 118Q3 112 3 100Z', KG2)
  + [36, 88].map(x => circ(x, 62, 21, '#fff', `stroke="${MU}" stroke-width="7"`)).join('') + line('M57 60q5 -4 10 0', MU, 6) + g(circ(36, 63, 9, MU) + circ(88, 63, 9, MU) + circ(39, 59, 3, '#fff') + circ(91, 59, 3, '#fff'), 'class="goz" data-r="6"') + path('M56 84h12l-6 7Z', '#ff7a9c') + line('M62 91q-6 9 -14 4M62 91q6 9 14 4', MU, 3.600) + line('M20 88l-16 -3M20 95l-15 4M104 88l16 -3M104 95l15 4', '#aeb8d0', 3) + ell(40, 117, 14, 7, '#fff') + ell(84, 117, 14, 7, '#fff');
body += at(KX, KY, `<g class="bk-kedi">${path('M112 106Q150 110 146 74Q142 62 134 70Q138 94 108 92Z', KG2, 'class="bk-kuyruk"') + kedi}</g>`);
// vinç: kedinin üstünde 2x2 parçayla bekler
const VX = KX + S; body += rect(420, 26, 760, 20, 8, dark('#ffc91f', .3)) + rect(420, 24, 760, 16, 8, '#ffc91f') + many(19, i => path(`M${432 + i * 40} 40l14 -16h14l-14 16Z`, MU)) + rect(436, 0, 18, 28, 0, '#8794b8') + rect(1146, 0, 18, 28, 0, '#8794b8')
  + `<g class="bk-vinc">${rect(VX - 46, 18, 92, 36, 10, KIR) + rect(VX - 40, 21, 80, 5, 2, '#ff9aa8') + circ(VX - 26, 54, 9, MU) + circ(VX + 26, 54, 9, MU) + `<g class="bk-ip">${line(`M${VX} 0V126`, MU, 6) + `<g class="bk-sal">${path(`M${VX - 34} 146Q${VX - 34} 118 ${VX} 118Q${VX + 34} 118 ${VX + 34} 146`, 'none', `stroke="${MU}" stroke-width="10" stroke-linecap="round"`) + parca(VX - S, 144, S, R[1], [[0, 0], [1, 0], [0, 1], [1, 1]]) + rect(VX - 50, 170, 100, 62, 8, '#fff') + text(VX, 196, 21, MU, 'BURASI') + text(VX, 220, 21, KIR, 'DOLU!')}</g>`}</g>`}</g>`;

// ---------- sol: renk renk kavanozlar, blok kule ----------
const kvn = (x, y, c, k) => rect(x - 40, y - 92, 80, 92, 14, '#cfe3fb', 'opacity=".85"') + g(many(k, i => { const a = i % 3, b = i / 3 | 0; return at(x - 22 + a * 22 + (r() - .5) * 4, y - 14 - b * 21, blok(-10, -10, 20, R[c]), { r: (r() - .5) * 40 }); })) + rect(x - 34, y - 86, 9, 74, 4, '#fff', 'opacity=".7"') + rect(x - 34, y - 104, 68, 16, 5, MU) + rect(x - 28, y - 101, 56, 4, 2, '#5f7fd0');
body += [[330, 0, 9, 392, 1, 6]].map(() => '').join('') + slab(286, 372, 206, 18, 5, '#3c8dff') + kvn(340, 372, 0, 11) + kvn(438, 372, 3, 8) + rect(304, 390, 10, 26, 3, '#1f5fc4') + rect(464, 390, 10, 26, 3, '#1f5fc4');
body += shadow(364, 906, 124, 16, .35) + `<g class="bk-kule" style="transform-origin:364px 900px"><g class="bk-sal2">${parca(286, 824, 78, R[4], [[0, 0], [1, 0]]) + parca(286, 746, 78, R[2], [[0, 0]]) + parca(364, 746, 78, R[0], [[0, 0], [0, -1]]) + at(326, 706, blok(-39, -39, 78, R[3]), { r: 7 }) + at(404, 632, blok(-36, -36, 72, R[5]), { r: -9 }) + at(404, 634, [-13, 13].map(x => circ(x, 2, 11, '#fff', `stroke="${MU}" stroke-width="4"`) + circ(x, 3, 4, MU)).join('') + line('M-3 0h6M-8 20q8 7 16 0', MU, 4), { r: -9 })}</g></g>`;
body += shadow(150, 918, 120, 14, .35) + parca(48, 742, 88, R[1], [[0, 0], [0, 1], [1, 1]]) + at(182, 786, blok(-40, -40, 80, R[0]), { r: 4 });
body += slab(80, 420, 150, 150, 14, '#ffffff') + many(25, i => ['01010', '11111', '11111', '01110', '00100'][i / 5 | 0][i % 5] === '1' ? blok(100 + i % 5 * 22, 436 + (i / 5 | 0) * 22, 22, R[0]) : '');

// ---------- sağ: L kanepe, piksel tablolar, kare saat ----------
const KN = 96; body += shadow(1410, 912, 210, 18, .38) + parca(1222, 804, KN, '#9a5cf0', [[0, 0], [1, 0], [2, 0]]) + parca(1510, 612, KN, '#9a5cf0', [[0, 0], [0, 1], [0, 2]]) + at(1450, 760, rect(-46, -46, 92, 92, 18, dark('#ffc91f', .25)) + rect(-46, -46, 92, 84, 18, '#ffc91f') + text(0, 14, 40, '#8a5a00', '2x2'), { r: -11 }) + path('M1236 806q30 -14 62 0l6 50q-36 16 -74 0Z', '#ff93c4') + line('M1246 814l4 34M1266 810l1 42M1286 812l-3 38', '#fff', 5, 'opacity=".7"');
const tablo = (x, y, s, k, l, c) => rect(x - 14, y - 4, s * k + 28, s * l.length + 28, 12, MU, 'opacity=".18"') + rect(x - 14, y - 14, s * k + 28, s * l.length + 28, 12, c) + rect(x - 6, y - 6, s * k + 12, s * l.length + 12, 6, '#fff') + l.map((q, b) => [...q].map((v, a) => v === '.' ? '' : blok(x + a * s, y + b * s, s, R[+v] || MU)).join('')).join('');
body += tablo(1200, 128, 22, 8, ['........', '.44..44.', '4..44..4', '4..44..4', '.44..44.', '........'], '#ffc91f') + tablo(1240, 360, 22, 6, ['..33..', '.3333.', '333333', '.3333.', '..11..', '..11..'], '#3c8dff') + tablo(1444, 380, 20, 6, ['5....5', '55..55', '555555', '525525', '555555', '.5..5.'], '#f0455a');
body += rect(1432, 104, 134, 134, 20, dark(KIR, .3)) + rect(1432, 100, 134, 130, 20, KIR) + rect(1446, 114, 106, 102, 10, '#fff') + many(4, i => rect(1494 + [0, 44, 0, -44][i], 160 + [-42, 0, 42, 0][i], 10, 10, 2, MU)) + line('M1499 165V134M1499 165H1522', MU, 7) + circ(1499, 165, 7, KIR);
// tavandan sarkan S lamba
body += line('M1330 0V48', MU, 5) + glow(1330, 90, 170, 'bk-isik') + parca(1267, 46, 42, '#ffe58a', [[1, 0], [2, 0], [0, 1], [1, 1]]);

// ---------- Nerdy ----------
const NX = 800, NY = 902, NS = 2.42; body += ell(NX, 924, 250, 32, MU, 'opacity=".9"') + ell(NX, 918, 250, 32, '#fdfeff') + ell(NX, 918, 226, 26, 'none', `stroke="${KIR}" stroke-width="7"`) + line(many(9, i => `M${640 + i * 40} ${896 + Math.abs(i - 4) * 2}V${940 - Math.abs(i - 4) * 2}`), '#b9cfee', 3) + line('M568 918H1032', '#b9cfee', 3);
body += at(NX, NY, g(KISI, `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' }) + rect(0, 0, 1600, 1000, 0, 'url(#bk-kenar)');

// ---------- ışık kapanınca: tahtada bloklardan bir Nerdy yüzü yanar, gökte parçalardan takımyıldızlar ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#070c2a', 'opacity=".88"') + line(many(40, i => `M${i * K + 20} 0V830`) + many(21, i => `M0 ${i * K + 10}H1600`), '#2a3a80', 1.500, 'opacity=".8"');
const YUZ = ['.222222.', '55555555', '5MMM5MMM', '5M0MMM0M', '5MMM5MMM', '55555555', '55MMMM55', '.55..55.'];
ortu += glow(BX + S * 4, BY + S * 4, 430, 'bk-h5', 'opacity=".5"') + YUZ.map((q, y) => [...q].map((v, x) => { if (v === '.') return ''; const [a, b] = C(x, y), c = v === 'M' ? '#fdfeff' : v === '0' ? '#0a1030' : v === '5' ? '#ff7ab8' : R[+v]; return v === '0' ? rect(a + 2, b + 2, S - 4, S - 4, 8, c) : rect(a + 2, b + 2, S - 4, S - 4, 10, c, `class="bk-yan" style="animation-delay:-${n((x + y) * .24)}s"`) + rect(a + 8, b + 7, S - 16, 6, 3, '#fff', 'opacity=".7"'); }).join('')).join('') + rect(BX - 6, BY - 6, S * 8 + 12, S * 8 + 12, 8, 'none', 'stroke="#ff93c4" stroke-width="5"');
const takim = (x, y, s, l, c) => { const p = l.map(([a, b]) => [x + a * s, y + b * s]); return line('M' + p.map(q => q.map(n).join(' ')).join('L'), R[c], 3, 'opacity=".7"') + p.map(([a, b]) => glow(a, b, 26, 'bk-h' + c) + circ(a, b, 6, '#fff')).join(''); };
ortu += takim(330, 90, 60, [[0, 0], [1, 0], [2, 0], [2, 1]], 4) + takim(110, 300, 56, [[0, 0], [1, 0], [1, 1], [2, 1]], 3) + takim(1230, 120, 60, [[0, 1], [1, 1], [1, 0], [2, 0]], 1) + takim(1340, 420, 58, [[0, 0], [1, 0], [2, 0], [1, 0], [1, 1]], 2) + takim(1480, 210, 44, [[0, 0], [0, 1], [0, 2]], 0);
ortu += g([-13, 13].map(x => circ(x, 2, 12, '#ffe58a') + circ(x, 3, 5, MU)).join(''), 'transform="translate(404 634) rotate(-9)" class="bk-gkirp"') + [[325, 863, 4], [403, 863, 4], [92, 786, 1], [182, 786, 0], [1270, 852, 5], [1366, 852, 5], [1462, 852, 5], [1558, 660, 5]].map(([x, y, c]) => glow(x, y, 70, 'bk-h' + c, 'opacity=".6"') + rect(x - 34, y - 34, 68, 68, 12, 'none', `stroke="${R[c]}" stroke-width="5"`)).join('');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 38, '#0a1024') + `<circle r="40" fill="none" stroke="#ff93c4" stroke-width="8"/>` + ell(0, 0, 23, 26, '#fff') + g(circ(0, 0, 13, '#0d1117'), 'class="goz" data-r="9"')); ortu += gz(61) + gz(99);
save('blocknerd', { defs, css, body, ortu });
