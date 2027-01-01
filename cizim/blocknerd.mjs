// BlockNerd: duvarı dev bir defter yaprağı olan blok odası. Tahtadaki bloklar bir kedi resmini örter; kedi son boşluktan bakar, vinç parçayla bekler,
// sonunda indirir: iki satır dolar, ışıkla silinir, resim açılır. Önek: bk-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, poly, star, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
import { isikDefs, isikCss, derin, gok, bulut, sehir, huzme, iz, los, lamba, kose, yansima, bokeh, damar, piril } from './isik.mjs';

const r = rng(100), MU = '#1b2a63', KIR = '#e8334a', KURSUN = '#6f8fd0', R = ['#f0455a', '#ff9226', '#ffc91f', '#35bf6a', '#3c8dff', '#9a5cf0'];
const boya = s => s.replaceAll('wn-', 'bk-').replaceAll('#a0d58b', '#ffa1cb').replaceAll('#396835', '#7d1a4c').replaceAll('#5fae58', '#d93a86').replaceAll('#93cf7b', '#ff93c4').replaceAll('#41713f', '#7d1a4c').replaceAll('#33502f', '#64123c').replaceAll('#f0533f', '#3c8dff').replaceAll('#c22f22', '#1f5fc4');
/** Nerdy'nin şapkasındaki küçük blok (binadaki maskot da bunu kullanır, o yüzden sembole bağlanmaz) */
const blok = (x, y, s, c, x2 = '') => g(rect(x, y, s, s, s * .16, dark(c, .34)) + rect(x, y, s, s * .9, s * .16, c) + rect(x + s * .1, y + s * .08, s * .8, s * .1, s * .05, lite(c, .6), 'opacity=".85"') + rect(x + s * .1, y + s * .24, s * .1, s * .3, s * .05, lite(c, .6), 'opacity=".7"'), x2);
const parca = (x, y, s, c, l) => l.map(([a, b]) => blok(x + a * s, y + b * s, s, c)).join('');

// ---------- Nerdy: kafasında T parçası, cebinde cetvel olan önlük ----------
const SAPKA = path('M34 38Q80 26 126 38L125 43Q80 32 35 43Z', '#7d1a4c', 'opacity=".45"') + g(parca(44, 13, 24, R[2], [[0, 0], [1, 0], [2, 0], [1, -1]]), 'transform="rotate(-5 80 30)"');
const ONLUK = path('M46 105Q80 114 114 105L117 121Q80 131 43 121Z', MU) + path('M46 105Q80 114 114 105L114.500 108Q80 117 45.500 108Z', '#5f7fd0') + rect(66, 111, 28, 12, 2.500, '#e9f0fb') + line('M70 111v12M75 111v12M80 111v12M85 111v12M90 111v12M66 115h28M66 119h28', '#a9c0e6', .8) + rect(70, 102, 5, 14, 1, '#ffd23f') + line('M70 105h2.500M70 108h2.500M70 111h2.500', '#8a5a00', .8) + path('M84 115V104L86 100L88 104V115Z', KIR) + path('M84.900 102.200L86 100L87.100 102.200Z', '#2b1a10');
export const KISI = boya(nerdy(SAPKA)).replace('<path d="M80 117C73 108', m => ONLUK + m);
if (KISI.length < boya(nerdy(SAPKA)).length + 700) throw new Error('önlük yerine oturmadı');
export const kisiDefs = boya(nerdyDefs).replaceAll('#bee2b0', '#ffc2dd').replaceAll('#4c8b46', '#b02a6a').replaceAll('#346030', '#7d1a4c');

// ---------- blok: dört eğik yüzü, ortası ve parlaması olan bir kare; her renk bir sembol ----------
const sembol = (ad, c, k = 1) => lin('bk-y' + ad, [[0, lite(c, .2 * k)], [1, dark(c, .1)]], 'd') + `<symbol id="bk-b${ad}" viewBox="0 0 100 100">` + rect(0, 0, 100, 100, 15, dark(c, .52)) + rect(1, 0, 98, 96, 15, c)
  + path('M15 0H85Q98 0 99 13L81 19H19L1 13Q2 0 15 0Z', lite(c, .5 * k)) + path('M1 13L19 19V75L1 84Z', lite(c, .2 * k)) + path('M99 13L81 19V75L99 84Z', dark(c, .2)) + path('M1 84L19 75H81L99 84Q98 96 85 96H15Q2 96 1 84Z', dark(c, .34))
  + rect(18, 18, 64, 58, 7, `url(#bk-y${ad})`) + path('M24 22H62L30 62Q22 62 22 54V24Q22 22 24 22Z', '#fff', 'opacity=".2"') + line('M14 8H40M49 8H53', '#fff', 5, 'opacity=".85"') + '</symbol>';
const kare = (x, y, s, c, x2 = '') => `<use href="#bk-b${c}" x="${n(x)}" y="${n(y)}" width="${n(s)}" height="${n(s)}" ${x2}/>`;
const ON = { a: '#1c4590', b: '#8a2440' }; // en öndeki iri blokların koyu renkleri
/** Yığın: l içindeki [sütun, satır, renk] kareleri, üstleri ve açıkta kalan yanlarıyla. yon: 1 yan yüz sağda, -1 solda */
const yigin = (x, y, s, l, yon = 1) => {
  const var_ = (a, b) => l.some(q => q[0] === a && q[1] === b), e = s * .26 * yon, d = s * .2, renk = c => R[c] || ON[c];
  return [...l].sort((p, q) => q[1] - p[1] || (p[0] - q[0]) * yon).map(([a, b, c]) => {
    const X = x + a * s, Y = y + b * s, kx = yon > 0 ? X + s : X;
    return (var_(a, b - 1) ? '' : path(poly([[X + s * (yon > 0 ? .05 : 0), Y + s * .07], [X + s * (yon > 0 ? .05 : 0) + e, Y - d], [X + s * (yon > 0 ? 1 : .95) + e, Y - d], [X + s * (yon > 0 ? 1 : .95), Y + s * .07]]), lite(renk(c), ON[c] ? .2 : yon > 0 ? .42 : .5)) + line(`M${n(X + s * .1 + e)} ${n(Y - d + 2)}H${n(X + s * .9 + e)}`, '#fff', 2.5, 'opacity=".5"'))
      + (var_(a + yon, b) ? '' : path(poly([[kx - s * .07 * yon, Y + s * .03], [kx + e, Y - d], [kx + e, Y + s * .96 - d], [kx - s * .07 * yon, Y + s * .96]]), yon > 0 ? dark(renk(c), .42) : lite(renk(c), .1))) + kare(X, Y, s, c);
  }).join('');
};

// odadaki Nerdy: göz kapağı ve sol üstü de pembe, şapkanın gölgesi başın dışına taşmaz
const ODA = KISI.replace('M34 38Q80 26 126 38L125 43Q80 32 35 43Z', 'M46 40Q80 32 114 40L112 46Q80 38 48 46Z');
const defs = kisiDefs.replaceAll('#b3dda3', '#ffc2dd') + isikDefs('bk') + R.map((c, i) => sembol(i, c)).join('') + Object.entries(ON).map(([k, c]) => sembol(k, c, .5)).join('') + lin('bk-duvar', [[0, '#eaf2ff'], [1, '#d5e3f8']]) + rad('bk-kenar', [[.56, '#0f1a4c', 0], [1, '#0f1a4c', .26]], .5, .5, .72)
  + `<pattern id="bk-def" width="200" height="200" patternUnits="userSpaceOnUse" x="20" y="10"><path d="M40 0V200M80 0V200M120 0V200M160 0V200M0 40H200M0 80H200M0 120H200M0 160H200" stroke="#bcd1f0" stroke-width="2"/><path d="M0 0V200M0 0H200" stroke="#9dbbe8" stroke-width="4"/></pattern>`
  + lin('bk-zemin', [[0, '#a8672f'], [1, '#d08f52']]) + lin('bk-cila', [[0, '#fff', .3], [1, '#fff', 0]]) + lin('bk-cetvel', [[0, '#ffe08a'], [.5, '#ffcb4a'], [1, '#d99326']]) + lin('bk-tel', [[0, '#eef3fb'], [.5, '#8fa1c4'], [1, '#566791']]) + lin('bk-cerceve', [[0, '#ffffff'], [1, '#c9d6ec']]) + lin('bk-sari', [[0, '#ffdf6b'], [1, '#e9a90c']])
  + lin('bk-resim', [[0, '#8ee6dd'], [.62, '#c9f4dd'], [1, '#f6f2c4']]) + lin('bk-kedi', [[0, '#ffffff'], [1, '#d5dcec']]) + lin('bk-camk', [[0, '#eaf5ff', .75], [1, '#9cc4ee', .45]]) + lin('bk-sup', [[0, '#fff', 0], [.5, '#fff', .95], [1, '#fff', 0]], 'h')
  + rad('bk-isik', [[0, '#fff8dc', .6], [1, '#fff8dc', 0]]) + R.map((c, i) => rad('bk-h' + i, [[0, c, .75], [1, c, 0]])).join('');

const SURE = 15; // imza sahnenin süresi: bekle, indir, sil, resmi göster, yeniden doldur
const css = `${isikCss('bk')}
.bk-nefes{animation:bk-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.bk-kol{animation:bk-selam 3.8s ease-in-out infinite}
.bk-kapak{animation:bk-kirp 5s infinite}
.bk-vinc{animation:bk-vinc ${SURE}s ease-in-out infinite}
.bk-sal{animation:bk-sal ${SURE}s ease-in-out infinite}
.bk-ip{animation:bk-ip ${SURE}s ease-in-out infinite}
.bk-par{animation:bk-par ${SURE}s ease-in-out infinite}
.bk-sil{animation:bk-sil ${SURE}s linear infinite;transform-box:fill-box;transform-origin:center}
.bk-sup{animation:bk-sup ${SURE}s linear infinite}
.bk-puan{animation:bk-puan ${SURE}s ease-out infinite;transform-box:fill-box;transform-origin:center}
.bk-pr{animation:bk-pr ${SURE}s linear infinite;transform-box:fill-box;transform-origin:center}
.bk-kgoz{animation:bk-kgoz ${SURE}s infinite;transform-box:fill-box;transform-origin:center}
.bk-bak{animation:bk-bak ${SURE}s ease-in-out infinite}
.bk-ucak{animation:bk-ucak 19s linear infinite}
.bk-kara{animation:bk-kara 1.5s steps(1) infinite}.bk-kara2{animation:bk-kara 1.5s steps(1) -.7s infinite}
.bk-tepe{animation:bk-tepe 3s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
.bk-bulut{animation:bk-bulut 44s ease-in-out infinite alternate}
.bk-toz{animation:bk-toz 10s linear infinite}
.bk-akrep{animation:bk-don 60s steps(60) infinite}
.bk-yan{animation:bk-yan 3.6s ease-in-out infinite}
.bk-gkirp{animation:bk-gkirp 4.6s infinite}
.zil .bk-kol{animation:bk-cal .42s ease-in-out infinite}
.zil .bk-nefes{animation:bk-zipla .5s ease-in-out infinite}
.zil .bk-kule{animation:bk-sars .16s linear infinite alternate}
.zil .bk-kedi{animation:bk-hop .5s ease-in-out infinite}
@keyframes bk-nefes{50%{transform:scale(1.015,.985)}}
@keyframes bk-selam{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(16deg)}80%{transform:rotate(-12deg)}}
@keyframes bk-cal{50%{transform:rotate(-28deg)}}
@keyframes bk-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes bk-hop{50%{transform:translateY(-9px)}}
@keyframes bk-sars{from{transform:translateX(-5px)}to{transform:translateX(5px)}}
@keyframes bk-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes bk-vinc{0%,38%{transform:translateX(0)}47%,50%{transform:translateX(-310px)}60%,100%{transform:translateX(0)}}
@keyframes bk-sal{0%,14%{transform:rotate(1.6deg)}4%,10%{transform:rotate(-1.6deg)}7%{transform:rotate(1.8deg)}19%,38%{transform:rotate(0)}44%{transform:rotate(5deg)}49%{transform:rotate(-3deg)}56%{transform:rotate(-5deg)}62%{transform:rotate(3.4deg)}68%{transform:rotate(-2.6deg)}75%,88%{transform:rotate(2deg)}81%,94%{transform:rotate(-2deg)}100%{transform:rotate(1.6deg)}}
@keyframes bk-ip{0%,16%{transform:translateY(0)}26%,29%{transform:translateY(var(--in))}34%,51%{transform:translateY(-270px)}62%,100%{transform:translateY(0)}}
@keyframes bk-par{0%,16%{transform:translateY(0);opacity:1}26%,31.5%{transform:translateY(var(--in));opacity:1}33%{transform:translateY(var(--in));opacity:0}33.1%,50%{transform:translateY(-270px);opacity:0}51%{transform:translateY(-270px);opacity:1}62%,100%{transform:translateY(0);opacity:1}}
@keyframes bk-sil{0%,29.4%{opacity:1;transform:none}30.6%{opacity:1;transform:scale(1.07)}32.2%{opacity:0;transform:scale(.3)}32.3%,66%{opacity:0;transform:scale(.3)}68%{opacity:1;transform:scale(1.1)}69.4%,100%{opacity:1;transform:none}}
@keyframes bk-sup{0%,28.5%{opacity:0;transform:translateX(0)}28.6%{opacity:1;transform:translateX(0)}33.4%{opacity:1;transform:translateX(660px)}33.5%,100%{opacity:0;transform:translateX(660px)}}
@keyframes bk-puan{0%,32%{opacity:0;transform:translateY(46px) scale(.3)}34.5%{opacity:1;transform:translateY(0) scale(1.16)}36%,44%{opacity:1;transform:none}49%,100%{opacity:0;transform:translateY(-54px)}}
@keyframes bk-pr{0%,30%{opacity:0;transform:none}31%{opacity:1}36%{opacity:1;transform:translate(var(--a),var(--b)) rotate(200deg)}41%,100%{opacity:0;transform:translate(var(--a),calc(var(--b) + 190px)) rotate(420deg)}}
@keyframes bk-kgoz{0%,8%,10%,40%,42.4%,44.8%,58%,60%,100%{transform:scaleY(1)}9%,41.2%,43.6%,59%{transform:scaleY(.06)}}
@keyframes bk-bak{0%,14%{transform:translateY(-9px)}26%,36%{transform:translateY(0)}64%{transform:none}78%,100%{transform:translateY(-9px)}}
@keyframes bk-ucak{0%{transform:translate(-1290px,-40px) rotate(8deg)}9%{transform:translate(-860px,34px) rotate(4deg)}17%{transform:translate(-480px,-8px) rotate(-12deg)}25%{transform:translate(-110px,-120px) rotate(-16deg)}33%{transform:translate(260px,-60px) rotate(14deg)}42%,100%{transform:translate(660px,20px) rotate(6deg)}}
@keyframes bk-kara{0%{transform:none}33%{transform:translate(1.6px,-1.2px) rotate(.25deg)}66%{transform:translate(-1.4px,1px) rotate(-.25deg)}}
@keyframes bk-tepe{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes bk-bulut{to{transform:translateX(60px)}}
@keyframes bk-toz{0%{transform:translate(0,0);opacity:0}20%,70%{opacity:.85}100%{transform:translate(70px,-130px);opacity:0}}
@keyframes bk-don{to{transform:rotate(360deg)}}
@keyframes bk-yan{0%,100%{opacity:1}50%{opacity:.62}}
@keyframes bk-gkirp{0%,92%,100%{opacity:1}96%{opacity:0}}
@media(prefers-reduced-motion:reduce){[class^=bk-]{animation:none!important}}`;

// ---------- duvar: dev bir defter yaprağı, solda tel sarmal ----------
let body = rect(0, 0, 1600, 840, 0, 'url(#bk-duvar)') + rect(0, 0, 1600, 840, 0, 'url(#bk-def)') + line('M86 0V830', '#ff8a94', 5) + line('M94 0V830', '#ffc3c8', 2);
body += many(11, i => { const y = 34 + i * 76; return ell(40, y + 3, 15, 13, '#fff') + ell(40, y, 15, 13, '#33406f') + line(`M42 ${y}C34 ${y - 32} -6 ${y - 30} -22 ${y + 4}M42 ${y + 7}C32 ${y - 20} -2 ${y - 16} -20 ${y + 12}`, '#5b6c96', 8) + line(`M42 ${y - 1}C34 ${y - 33} -6 ${y - 31} -22 ${y + 2}`, '#eef3fb', 3.4); });
body += glow(800, 330, 640, 'bk-isik') + `<path d="M0 0H1600V830H0Z" style="fill:var(--oda-isin,#ffbe85)" opacity=".14"/>` + g(kose('bk', 826), 'opacity=".55"');
// kurşun kalem karalamaları: çizgi film gibi hafif titrer
const kalem = (d, c = KURSUN, w = 5) => line(d, c, w);
body += g(kalem('M118 560L196 500L274 560M132 552V660H260V552M178 660V612H214V660M228 578h18v20h-18ZM150 578h18v20h-18Z') + kalem('M238 512V482H254V526M246 470q8 -14 -2 -24q-8 -12 6 -24') + kalem('M104 662H300', '#ff8a94', 4), 'class="bk-kara" opacity=".7"');
body += g(kalem('M508 660V780M548 660V780M470 700H588M470 740H588') + kalem('M478 668l22 22M500 668l-22 22M518 710l20 20M538 710l-20 20M558 750l22 22M580 750l-22 22', '#ff6a78', 5) + circ(530, 680, 12, 'none', `stroke="${KURSUN}" stroke-width="5"`) + circ(570, 720, 12, 'none', `stroke="${KURSUN}" stroke-width="5"`) + kalem('M466 656L594 784', '#ff6a78', 5), 'class="bk-kara2" opacity=".72"');
body += g(text(1046, 690, 42, KURSUN, '4+4=8') + kalem('M970 712q76 10 150 -4', '#ff6a78', 5) + kalem('M1000 752l16 18l34 -44', '#35bf6a', 8) + text(1092, 768, 30, '#ff6a78', '100', 'transform="rotate(-8 1092 768)"') + kalem('M1062 782q30 6 62 -8', '#ff6a78', 3.5), 'class="bk-kara" opacity=".78"');

// ---------- zemin: L parçalarından parke, uzaklaştıkça küçülür; süpürgelik dev bir cetvel ----------
const P = (u, z) => { const s = 1 / (1 - z * .36); return [800 + (u - 800) * s, 828 + 172 * (s - 1) / (1 / .64 - 1)]; };
const TON = ['#d99a58', '#c98646', '#e6ae70', '#bd7a3c', '#d49050'], tahtalar = TON.map(() => '');
for (let y = 0; y < 4; y++) for (let x = -1; x < 9; x++) { const X = x * 190 - (y % 2) * 95, h = .25, z = y * h, L = l => poly(l.map(([a, b]) => P(X + a * 47.5, z + b * h / 2))); tahtalar[(x * 2 + y * 3 + 5) % 5] += L([[0, 0], [3, 0], [3, 1], [1, 1], [1, 2], [0, 2]]); tahtalar[(x * 2 + y * 3 + 7) % 5] += L([[4, 2], [1, 2], [1, 1], [3, 1], [3, 0], [4, 0]]); }
body += rect(0, 826, 1600, 174, 0, '#8a5427') + tahtalar.map((d, i) => path(d, TON[i], 'stroke="#8a5427" stroke-width="3" stroke-linejoin="round"')).join('') + line(many(20, () => { const [x, y] = P(r() * 1600, r()); return `M${n(x)} ${n(y)}h${n(26 + r() * 50)}`; }), '#f6cf98', 2.5, 'opacity=".5"') + rect(0, 826, 1600, 90, 0, 'url(#bk-cila)');
body += iz([[560, 690, 640, 480], [704, 834, 820, 656]], 838, 900) + iz([[456, 622, 578, 380], [636, 806, 786, 594]], 912, 1000);
body += rect(0, 796, 1600, 34, 0, 'url(#bk-cetvel)') + rect(0, 796, 1600, 4, 0, '#fff3c0') + line(many(81, i => `M${i * 20 + 4} 800v${i % 5 ? 8 : 15}`), '#8a5a1a', 2.4) + many(16, i => text(i * 100 + 18, 824, 14, '#8a5a1a', String(i + 1))) + rect(0, 828, 1600, 12, 0, '#3c1d0c', 'opacity=".4"');

const PX = 118, PY = 84, PG = 158, PA = 14, gozler = [0, 1, 2, 3].map(i => [PX + 18 + (i % 2) * (PG + PA), PY + 18 + (i >> 1) * (PG + PA)]), PE = PG * 2 + PA + 36;
// loşluk ve pencereden gelen huzme yalnız duvarla zemine düşer: bloklar sonra basılır, renkleri canlı kalır
const HUZME = huzme('bk', [[PX + 30, PY + PE * .72], [PX + PE - 24, PY + 24], [900, 1000], [400, 1000]], true);
body += g(los(), 'opacity=".6"') + HUZME;

// ---------- sol: dört gözlü pencere, O parçasından ----------
const vincD = path('M312 420V214H302V204H400V214H322V420ZM332 204L322 184H312L306 204ZM392 214V262H396V214Z', 'var(--sehir2,#6d3f7c)') + rect(384, 262, 20, 16, 3, 'var(--sehir2,#6d3f7c)');
const disari = gok('bk', PX, PY, PE, PE, { gunes: [212, 166, 34], tohum: 8 }) + g(bulut(146, 274, 1.15, .85) + bulut(330, 178, .85, .7), 'class="bk-bulut"') + sehir(PX - 30, PY + PE + 2, PE + 60, { tohum: 21, yuk: 150 }) + vincD;
body += rect(PX + 12, PY + 14, PE, PE, 34, MU, 'opacity=".2"') + rect(PX, PY, PE, PE + 6, 32, '#1d4f9f') + rect(PX, PY, PE, PE, 32, '#3c8dff') + rect(PX + 10, PY + 4, PE - 20, 7, 3.5, '#b9d9ff') + rect(PX + 4, PY + 24, 6, PE - 60, 3, '#8fc1ff', 'opacity=".8"');
const PENCERE = ic => g(derin(1, ic), 'clip-path="url(#bk-cam)"');
body += PENCERE(disari) + gozler.map(([x, y]) => rect(x, y, PG, PG, 20, 'none', 'stroke="#1f5fc4" stroke-width="5"') + path(`M${x + 12} ${y + 104}L${x + 92} ${y + 8}H${x + 128}L${x + 12} ${y + 142}ZM${x + 60} ${y + 150}L${x + 150} ${y + 44}V${y + 60}L${x + 76} ${y + 150}Z`, '#fff', 'opacity=".2"')).join('');
// pervazda kavanozlar: içinde renk renk küp
const sil = PY + PE, kvn = (x, c, k, h = 92) => g(rect(x - 38, sil - h, 76, h, 15, 'url(#bk-camk)') + many(k, i => at(x - 22 + (i % 3) * 22 + (r() - .5) * 4, sil - 14 - (i / 3 | 0) * 21, kare(-11, -11, 22, c < 0 ? i % 6 : c), { r: (r() - .5) * 40 })) + rect(x - 38, sil - h, 76, h, 15, 'none', 'stroke="#fff" stroke-width="3" opacity=".75"') + rect(x - 30, sil - h + 12, 8, h - 30, 4, '#fff', 'opacity=".8"') + slab(x - 34, sil - h - 14, 68, 18, 6, MU));
body += kvn(190, 0, 11) + kvn(284, 3, 8, 78) + kvn(390, -1, 12) + slab(PX - 24, sil - 2, PE + 48, 30, 9, '#5fa4ff') + path(`M${PX - 10} ${sil + 28}H${PX + PE + 10}L${PX + PE - 6} ${sil + 44}H${PX + 6}Z`, MU, 'opacity=".2"');

// ---------- sağ: aynı hizada iki tablo ve kare saat, altında raf ----------
const piksel = (x, y, s, l) => { const o = {}; l.forEach((q, b) => [...q].forEach((v, a) => { if (v !== '.') (o[v] ??= []).push([x + a * s, y + b * s]); })); return Object.entries(o).map(([v, p]) => path(p.map(([a, b]) => `M${n(a)} ${n(b)}h${s - 1.5}v${s - 1.5}h${1.5 - s}Z`).join(''), R[v] || MU) + path(p.map(([a, b]) => `M${n(a + 2)} ${n(b + 2)}h${s - 6}v3h${6 - s}Z`).join(''), '#fff', 'opacity=".4"') + path(p.map(([a, b]) => `M${n(a)} ${n(b + s - 5)}h${s - 1.5}v3.500h${1.5 - s}Z`).join(''), '#10081f', 'opacity=".25"')).join(''); };
const tablo = (x, y, w, h, c, ic) => rect(x + 9, y + 12, w, h, 16, MU, 'opacity=".2"') + slab(x, y, w, h, 16, c) + rect(x + 13, y + 13, w - 26, h - 28, 7, '#fbfdff') + path(`M${x + 13} ${y + 20}q0 -7 7 -7H${x + w - 20}q7 0 7 7v6H${x + 13}Z`, MU, 'opacity=".16"') + ic + path(`M${x + 20} ${y + h - 40}L${x + 74} ${y + 18}H${x + 104}L${x + 20} ${y + h - 18}Z`, '#fff', 'opacity=".3"');
body += tablo(1116, 112, 206, 158, '#ffc91f', piksel(1131, 142, 22, ['.44..44.', '4..44..4', '4..44..4', '.44..44.']));
body += at(-56, 0, rect(1404 + 9, 124, 150, 158, 28, MU, 'opacity=".2"') + slab(1404, 112, 150, 158, 28, KIR) + rect(1418, 126, 122, 122, 18, '#fff') + path('M1418 146V144Q1418 126 1436 126H1522Q1540 126 1540 144V146Z', MU, 'opacity=".14"') + path('M1474 134h10v12h-10ZM1474 228h10v12h-10ZM1426 182h12v10h-12ZM1520 182h12v10h-12Z', MU) + line('M1479 187V154M1479 187H1504', MU, 8) + at(1479, 187, g(line('M0 12V-44', KIR, 3), 'class="bk-akrep"')) + circ(1479, 187, 7, KIR));
// raf: bloktan kalp, kaktüs, kupa
const RY = 438; body += line('M1186 454V484M1540 454V484', MU, 12) + rect(1150, RY + 14, 440, 18, 6, MU, 'opacity=".18"');
body += yigin(1134, RY - 130, 26, [[1, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [4, 1, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0], [2, 3, 0]].map(([a, b, c]) => [a, b + 1, c]), -1);
body += yigin(1304, RY - 60, 30, [[0, 1, 1], [1, 1, 1], [0, 0, 3], [0, -1, 3], [-1, -1, 3], [1, -2, 3], [0, -2, 3]].map(([a, b, c]) => [a, b, c]), -1) + circ(1314, RY - 129, 10, '#ff93c4') + circ(1314, RY - 129, 4.5, '#ffe58a');
body += at(-44, 0, yigin(1446, RY - 32, 32, [[0, 0, 4], [1, 0, 4], [2, 0, 4]], -1) + yigin(1462, RY - 92, 30, [[0, 0, 2], [1, 0, 2], [0, 1, 2], [1, 1, 2]], -1) + line(`M1460 ${RY - 80}h-16v26h16M1524 ${RY - 80}h16v26h-16`, '#e9a90c', 8) + text(1492, RY - 50, 32, '#8a5a00', '1'));
body += slab(1122, RY, 500, 20, 6, '#b9733c') + damar(1130, RY + 1, 470, 14, '#f0b87c', { tohum: 3, adet: 2, a: .6 });
// ters asılmış kanepe talimatı
body += at(1398, 606, rect(-64, -76, 136, 168, 4, MU, 'opacity=".2"') + path('M-70 -84H66V60L42 84H-70Z', '#fffdf3') + path('M66 60H42V84Z', '#d9cfae') + g(text(0, 62, 20, MU, 'PLAN') + line('M-36 -46V20H42V-6H-10V-46Z', R[5], 7) + line('M0 -62V-34M-10 -46L0 -34L10 -46', KIR, 5) + text(28, -42, 15, KIR, 'ÜST'), 'transform="rotate(180)"') + rect(-16, -96, 34, 20, 3, '#ffe58a', 'opacity=".9" transform="rotate(-6)"'), { r: -3 });

// ---------- eşyalar: kule, L kanepe, lamba ----------
const YER = 902, KX = 326, LX = 1206, KNP = 94, KNX = 1262; // eşyaların bastığı çizgi; kule, lamba, kanepe
body += yansima('bk', ['bk-esya'], YER, { a: .34, sonduren: '#c98a4c' });
body += shadow(KX + 92, YER + 4, 130, 13, .34) + shadow(1420, YER + 6, 230, 16, .36);
body += '<g id="bk-esya">' + yigin(KX, YER - 76 * 2, 76, [[0, 0, 2], [0, 1, 4], [1, 1, 4], [1, 0, 0]])
  + shadow(LX, YER, 60, 8, .4) + slab(LX - 46, YER - 16, 92, 18, 8, MU) + rect(LX - 5, 590, 10, YER - 604, 4, MU) + rect(LX - 3, 590, 3, YER - 604, 1.5, '#7d93dd')
  + yigin(KNX, YER - KNP, KNP, [[0, 0, 5], [1, 0, 5], [2, 0, 5], [3, 0, 5], [3, -1, 5], [3, -2, 5]], -1) + '</g>';
// kulenin tepesi sallanır
body += `<g class="bk-kule">${at(KX + 40, YER - 152 - 37, kare(-38, -38, 76, 3), { r: -4 })}<g class="bk-tepe">${at(KX + 54, YER - 262, kare(-35, -35, 70, 5) + [-14, 14].map(x => circ(x, -3, 12.5, '#fff', `stroke="${MU}" stroke-width="4"`) + g(circ(x, -2, 5, MU) + circ(x - 1.6, -4, 1.7, '#fff'), 'class="goz" data-r="4"')).join('') + line('M-2 -3h4M-8 17q8 7 16 0', MU, 4), { r: 8 })}</g></g>`;
// kanepede battaniye ve 2x2 yastık
body += path('M1266 806Q1300 796 1336 806L1344 872Q1306 886 1262 872Z', '#ff93c4') + path('M1262 872Q1306 886 1344 872L1343 862Q1306 876 1263 862Z', '#c94d88') + line('M1284 808l-3 62M1302 806l1 70M1320 808l4 62', '#fff', 5, 'opacity=".65"') + line('M1268 874v12M1284 878v12M1302 880v12M1320 878v12M1338 873v12', '#ff93c4', 4);
body += at(1422, 764, rect(-48, -44, 96, 92, 20, dark('#ffc91f', .32)) + rect(-48, -48, 96, 90, 20, 'url(#bk-sari)') + path('M-38 -34Q0 -46 38 -34L32 -24Q0 -34 -32 -24Z', '#fff', 'opacity=".4"') + text(0, 13, 40, '#8a5a00', '2x2'), { r: -11 });

// ---------- S parçasından lamba ----------
body += g(los(), 'opacity=".3"');
body += lamba(LX, 560, 290, 'bk-vamp') + yigin(LX - 69, 512, 46, [[1, 0, 2], [2, 0, 2], [0, 1, 2], [1, 1, 2]], -1) + lamba(LX, 560, 96, 'bk-vamp') + path(`M${LX - 64} 604H${LX + 20}L${LX + 96} 780H${LX - 150}Z`, '#fff3c0', 'opacity=".12"');

// ---------- tahta: blokların altında kedi resmi ----------
const S = 60, BX = 560, BY = 112, B8 = S * 8, C = (x, y) => [BX + x * S, BY + y * S];
body += rect(BX - 26 + 16, BY - 24 + 20, B8 + 52, B8 + 50, 26, MU, 'opacity=".26"') + rect(BX - 28, BY - 26, B8 + 56, B8 + 58, 26, '#8fa3cb') + rect(BX - 28, BY - 26, B8 + 56, B8 + 50, 26, 'url(#bk-cerceve)') + rect(BX - 12, BY - 21, B8 + 24, 6, 3, '#fff') + rect(BX - 9, BY - 9, B8 + 18, B8 + 18, 10, '#22306f') + rect(BX - 9, BY + B8 + 3, B8 + 18, 6, 3, '#fff', 'opacity=".55"');
// resim: gözlüklü kedi, güneşli bir tepe
const KG = '#8b95b2', gozK = x => g(circ(x, 240, 50, '#fff') + g(g(circ(x, 242, 25, '#2aa57c') + circ(x, 242, 15, '#0d1117') + circ(x - 9, 231, 8, '#fff') + circ(x + 8, 251, 4, '#fff'), 'class="goz" data-r="14"'), 'class="bk-bak"'), 'class="bk-kgoz"');
const KEDI = rect(0, 0, 480, 480, 0, 'url(#bk-resim)') + path(many(12, i => { const a = i * 30 * Math.PI / 180, u = a + .24; return `M240 250L${n(240 + Math.cos(a) * 420)} ${n(250 + Math.sin(a) * 420)}L${n(240 + Math.cos(u) * 420)} ${n(250 + Math.sin(u) * 420)}Z`; }), '#fff', 'opacity=".3"') + path('M0 420Q120 370 240 410T480 390V480H0Z', '#6fcf7b')
  + path('M96 480Q96 372 240 360Q384 372 384 480Z', 'url(#bk-kedi)') + path('M176 480Q176 420 240 412Q304 420 304 480Z', '#fff') + path('M240 392C214 372 192 372 188 384V412C192 426 214 424 240 404C266 424 288 426 292 412V384C288 372 266 372 240 392Z', KIR) + rect(229, 384, 22, 26, 8, '#a91d34')
  + path('M62 140L52 22Q52 8 66 16L172 76H308L414 16Q428 8 428 22L418 140Q446 190 434 264Q420 372 240 374Q60 372 46 264Q34 190 62 140Z', 'url(#bk-kedi)') + path('M62 140L52 22Q52 8 66 16L172 76Q150 130 62 140ZM418 140L428 22Q428 8 414 16L308 76Q330 130 418 140Z', KG) + path('M78 104L72 44L128 76Q112 98 78 104ZM402 104L408 44L352 76Q368 98 402 104Z', '#ff9dbf')
  + path('M200 76H280Q282 122 258 152L240 130L222 152Q198 122 200 76Z', KG) + path('M434 264Q420 372 240 374Q140 373 88 336Q200 360 300 330T434 264Z', '#8b95b2', 'opacity=".28"')
  + ell(88, 312, 26, 15, '#ff9dbf', 'opacity=".7"') + ell(392, 312, 26, 15, '#ff9dbf', 'opacity=".7"') + line('M20 304L84 312M24 338L88 328M460 304L396 312M456 338L392 328', '#aab4cd', 5) + gozK(120) + gozK(360) + [120, 360].map(x => circ(x, 240, 54, 'none', `stroke="${MU}" stroke-width="14"`) + line(`M${x - 40} 210A50 50 0 0 1 ${x - 6} 192`, '#fff', 6, 'opacity=".8"')).join('') + line('M176 232Q240 206 304 232', MU, 14)
  + path('M222 300H258Q262 300 259 305L243 322Q240 325 237 322L221 305Q218 300 222 300Z', '#ff7a9c') + line('M240 322Q226 346 204 336M240 322Q254 346 276 336', MU, 6);
body += g(at(BX, BY, g(KEDI, 'class="bk-kedi"')) + line(many(7, i => `M${BX + S * (i + 1)} ${BY}v${B8}M${BX} ${BY + S * (i + 1)}h${B8}`), MU, 2, 'opacity=".16"') + rect(BX, BY, B8, 20, 0, '#0a1640', 'opacity=".22"') + rect(BX, BY, 14, B8, 0, '#0a1640', 'opacity=".16"'), 'clip-path="url(#bk-tah)"');
const T = ['22....11', '2......1', '5......3', '........', '........', '00....44', '033..225', '4433.255'], DOLU = ['54402..3', '55400..3'];
body += T.map((s, y) => [...s].map((c, x) => c === '.' ? '' : kare(...C(x, y), S, +c)).join('')).join('');
// dolunca silinen iki satır: sütun sütun (durağan hâlde silinmiş durur, resim açıktır)
body += many(8, x => DOLU[0][x] === '.' ? '' : g(kare(...C(x, 3), S, +DOLU[0][x]) + kare(...C(x, 4), S, +DOLU[1][x]), `class="bk-sil" opacity="0" style="animation-delay:${n(x * .07)}s"`));

// ---------- vinç: rayda yürür, parçayı boşluğa indirir ----------
const VX = BX + S * 6, HY = 92, IN = BY + S * 3 - HY; // parçanın bekleme yeri ve ineceği mesafe
const parcaV = kare(VX - S, HY, S, 1) + kare(VX, HY, S, 1) + kare(VX - S, HY + S, S, 1) + kare(VX, HY + S, S, 1);
const VINC = g(rect(430, 14, 740, 44, 0, MU, 'opacity=".16" transform="translate(8 12)"') + line(many(19, i => `M${440 + i * 39} 48l19.500 -34l19.500 34`), '#e9a90c', 6) + rect(424, 8, 752, 12, 5, 'url(#bk-sari)') + rect(424, 42, 752, 14, 5, 'url(#bk-sari)') + path(many(18, i => `M${440 + i * 41} 56l12 -14h13l-12 14Z`), MU) + rect(424, 9, 752, 3, 1.5, '#fff', 'opacity=".6"') + [424, 1156].map(x => slab(x - 6, 0, 32, 64, 8, KIR) + circ(x + 10, 14, 4, '#7d1020') + circ(x + 10, 46, 4, '#7d1020')).join(''), 'transform="translate(0 14)"');
const pence = line(`M${VX} -320V${HY - 20}`, '#26315f', 7) + line(`M${VX - 1.500} -320V${HY - 20}`, '#9fb0e0', 2) + path(`M${VX - 46} ${HY + 30}V${HY + 2}Q${VX - 46} ${HY - 24} ${VX - 18} ${HY - 24}H${VX + 18}Q${VX + 46} ${HY - 24} ${VX + 46} ${HY + 2}V${HY + 30}L${VX + 36} ${HY + 38}V${HY + 6}Q${VX + 36} ${HY - 10} ${VX + 18} ${HY - 10}H${VX - 18}Q${VX - 36} ${HY - 10} ${VX - 36} ${HY + 6}V${HY + 38}Z`, 'url(#bk-tel)', `stroke="${MU}" stroke-width="3"`) + slab(VX - 20, HY - 36, 40, 22, 6, KIR);
body += `<g clip-path="url(#bk-oda)"><g class="bk-vinc"><g class="bk-sal" style="--in:${IN}px;transform-origin:${VX}px 66px"><g class="bk-par">${rect(VX - S + 12, HY + 16, S * 2, S * 2, 12, '#0a1640', 'opacity=".24"') + parcaV}</g><g class="bk-ip">${pence}</g></g></g></g>` + VINC
  + `<g class="bk-vinc"><g transform="translate(0 14)">${rect(VX - 54, 2, 108, 46, 12, dark(KIR, .35)) + rect(VX - 54, 2, 108, 40, 12, KIR) + rect(VX - 44, 6, 88, 6, 3, '#ffb0ba') + circ(VX - 30, 52, 11, MU) + circ(VX + 30, 52, 11, MU) + circ(VX - 30, 52, 4, '#9fb0e0') + circ(VX + 30, 52, 4, '#9fb0e0') + rect(VX - 18, 17, 36, 16, 5, '#7d1020') + circ(VX + 2, 25, 5, '#ffe58a') + glow(VX + 2, 25, 34, 'bk-vamp', 'class="bk-vg"')}</g></g>`;
// köşe küpleri
body += [[0, 0, 3], [1, 0, 2], [0, 1, 4], [1, 1, 0]].map(([a, b, c]) => kare(BX - 46 + a * (B8 + 44), BY - 42 + b * (B8 + 42), 48, c)).join('');
// satırı süpüren ışık, saçılan küpler, puan
const SY = BY + S * 3;
body += g(rect(BX - 150, SY - 6, 130, S * 2 + 12, 0, 'url(#bk-sup)', 'class="bk-sup" opacity="0"'), 'clip-path="url(#bk-tah)"');
body += many(10, i => { const x = BX + 26 + i * 45; return rect(x, SY + 48, 17, 17, 4, R[i % 6], `class="bk-pr" opacity="0" style="--a:${n((i - 4.5) * 28 + (r() - .5) * 50)}px;--b:${n(-90 - r() * 120)}px;animation-delay:${n(i * .04)}s"`); });
body += `<g class="bk-puan" opacity="0">${text(BX + B8 / 2, SY - 20, 84, '#fff', '+160', `stroke="${MU}" stroke-width="18" stroke-linejoin="round" paint-order="stroke"`) + text(BX + B8 / 2, SY - 20, 84, '#ffd23f', '+160') + piril(BX + 104, SY - 78, 24, '#fff') + piril(BX + 386, SY - 16, 18, '#fff')}</g>`;

// ---------- kâğıt uçak: arada bir odadan geçer ----------
body += at(1092, 640, g(path('M-44 -8L44 -26L-10 14Z', '#fff') + path('M44 -26L-10 14L-4 32Z', '#b9cbe8') + path('M44 -26L-4 32L10 12Z', '#dfe9f8') + line('M-44 -8L44 -26L-10 14Z', '#8fa6cf', 2.4), 'class="bk-ucak"'));

// ---------- Nerdy, defter yuvarlağında ----------
const NX = 800, NY = 918, NS = 2.34;
body += ell(NX, NY + 20, 262, 34, '#3c1d0c', 'opacity=".35"') + ell(NX, NY + 18, 250, 32, '#8fa3cb') + ell(NX, NY + 11, 250, 32, '#fdfeff') + line(many(9, i => `M${640 + i * 40} ${NY - 13 + Math.abs(i - 4) * 2.4}V${NY + 35 - Math.abs(i - 4) * 2.4}`) + `M${NX - 234} ${NY + 11}H${NX + 234}M${NX - 210} ${NY - 2}H${NX + 210}M${NX - 210} ${NY + 24}H${NX + 210}`, '#b9cfee', 3) + ell(NX, NY + 11, 228, 26, 'none', `stroke="${KIR}" stroke-width="7"`);
body += '<g class="dk4">' + glow(NX, 740, 300, 'bk-vhale', 'opacity=".5"') + ell(NX, NY + 10, 120, 13, '#1b2a63', 'opacity=".25"') + at(NX, NY, g(ODA, `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' }) + '</g>';
// yerde bir T parçası ve alet kutusu
body += ell(536, 972, 84, 10, '#3c1d0c', 'opacity=".4"') + yigin(462, 876, 46, [[0, 1, 3], [1, 1, 3], [2, 1, 3], [1, 0, 3]]);
body += at(-8, 8, ell(1106, 962, 96, 11, '#3c1d0c', 'opacity=".4"') + line('M1066 890V866Q1066 856 1076 856H1136Q1146 856 1146 866V890', MU, 11) + line('M1066 888V866Q1066 857 1076 857H1136', '#7d93dd', 3) + line('M1060 892L1040 838M1150 894L1164 852', '#8a5a1a', 11) + line('M1060 892L1040 838', '#ffcb4a', 7) + path('M1034 842L1034 822L1047 837Z', '#f4d3a6') + line('M1150 894L1164 852', '#c3cde2', 7) + slab(1024, 890, 164, 70, 10, KIR) + rect(1024, 914, 164, 9, 0, '#7d1020', 'opacity=".5"') + slab(1092, 906, 28, 24, 5, '#ffc91f') + damar(1034, 930, 140, 22, '#ffb0ba', { tohum: 5, adet: 2, a: .35 }));

// ---------- önde: ışıkta uçan toz, odağı kaçmış iki iri blok ----------
body += many(7, () => circ(430 + r() * 480, 420 + r() * 420, 1.8 + r() * 2.4, '#fff', `class="bk-toz" style="animation-delay:-${(r() * 10).toFixed(1)}s"`)) + rect(0, 0, 1600, 1000, 0, 'url(#bk-kenar)');
const ONDE = (x, y, s, c, aci, yon) => at(x, y, yigin(-s / 2, -s / 2, s, [[0, 0, c]], yon), { r: aci });
body += derin(5, ONDE(104, 1000, 236, 'a', -11, 1) + ONDE(1552, 1046, 236, 'b', 9, -1) + bokeh('bk', [[300, 700, 40, .5], [1270, 690, 54, .4], [1000, 930, 30, .5], [470, 420, 34, .4]]));

// ---------- ışık kapanınca: tahtada bloklardan bir Nerdy yüzü yanar, duvarda parçalardan takımyıldızlar ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#070c2a', 'opacity=".88"') + PENCERE(gok('bk', PX, PY, PE, PE, { gunes: [212, 166, 34], tohum: 8 }) + sehir(PX - 30, PY + PE + 2, PE + 60, { tohum: 21, yuk: 150 }) + vincD + rect(PX - 30, PY - 30, PE + 60, PE + 60, 0, '#070c2a', 'opacity=".35"'));
const YUZ = ['.222222.', '55555555', '5MMM5MMM', '5M0MMM0M', '5MMM5MMM', '55555555', '55MMMM55', '.55..55.'];
ortu += glow(BX + S * 4, BY + S * 4, 430, 'bk-h5', 'opacity=".5"') + rect(BX - 9, BY - 9, B8 + 18, B8 + 18, 10, '#0a1030', 'stroke="#ff93c4" stroke-width="5"') + [0, 2, 4, 6].map(k => g([k, k + 1].map(y => [...YUZ[y]].map((v, x) => { if (v === '.') return ''; const [a, b] = C(x, y), c = v === 'M' ? '#fdfeff' : v === '0' ? '#0a1030' : v === '5' ? '#ff7ab8' : R[+v]; return rect(a + 2, b + 2, S - 4, S - 4, 10, c) + (v === '0' ? '' : rect(a + 8, b + 7, S - 16, 6, 3, '#fff', 'opacity=".7"')); }).join('')).join(''), `class="bk-yan" style="animation-delay:-${n(k * .4)}s"`)).join('');
const takim = (x, y, s, l, c) => { const p = l.map(([a, b]) => [x + a * s, y + b * s]); return line('M' + p.map(q => q.map(n).join(' ')).join('L'), R[c], 3, 'opacity=".7"') + p.map(([a, b]) => glow(a, b, 26, 'bk-h' + c) + circ(a, b, 6, '#fff')).join(''); };
ortu += takim(1160, 140, 60, [[0, 1], [1, 1], [1, 0], [2, 0]], 1) + takim(1400, 130, 58, [[0, 0], [1, 0], [2, 0], [1, 0], [1, 1]], 2) + takim(1250, 330, 56, [[0, 0], [1, 0], [2, 0], [2, 1]], 4) + takim(130, 560, 52, [[0, 0], [1, 0], [1, 1], [2, 1]], 3) + takim(1500, 330, 44, [[0, 0], [0, 1], [0, 2]], 0);
const neon = (x, y, s, c) => glow(x + s / 2, y + s / 2, s * .8, 'bk-h' + c, 'opacity=".55"') + rect(x + 5, y + 5, s - 10, s - 10, s * .14, 'none', `stroke="${R[c]}" stroke-width="5"`);
ortu += neon(KX, YER - 76, 76, 4) + neon(KX + 76, YER - 76, 76, 4) + neon(KX, YER - 152, 76, 2) + neon(KX + 76, YER - 152, 76, 0) + many(4, i => neon(KNX + i * KNP, YER - KNP, KNP, 5)) + neon(KNX + 3 * KNP, YER - KNP * 2, KNP, 5) + neon(KNX + 3 * KNP, YER - KNP * 3, KNP, 5);
ortu += at(KX + 54, YER - 262, g([-14, 14].map(x => circ(x, -3, 13, '#ffe58a') + circ(x, -2, 5, MU)).join(''), 'class="bk-gkirp"'), { r: 8 });
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 38, '#0a1024') + `<circle r="40" fill="none" stroke="#ff93c4" stroke-width="8"/>` + ell(0, 0, 23, 26, '#fff') + g(circ(0, 0, 13, '#0d1117'), 'class="goz" data-r="9"')); ortu += derin(4, gz(61) + gz(99));
save('blocknerd', { defs: defs + clip('bk-cam', gozler.map(([x, y]) => `<rect x="${x}" y="${y}" width="${PG}" height="${PG}" rx="20"/>`).join('')) + clip('bk-tah', `<rect x="${BX}" y="${BY}" width="${B8}" height="${B8}" rx="4"/>`) + clip('bk-oda', '<path d="M0 30H1600V1000H0Z"/>'), css, body, ortu });
