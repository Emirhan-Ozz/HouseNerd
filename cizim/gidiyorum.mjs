// Gidiyorum Bak: Tıngır'ın pazar salonu. Önek: gb-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, poly, star, lin, rad, clip, glow, dark, lite, mix, slab } from './lib.mjs';

const r = rng(34);
const KARPUZ = '#E63946', BRANDA = '#2A9D8F', LIMON = '#FFBE0B', GOLGE = '#3A5BA0', ISIK = '#FFF3DC', MAVI = '#3f86d8', LACI = '#27335c', AHSAP = '#b9763f', YESIL = '#4aa654';

/** Bir kez tanımla, çok kez kullan */
const kalip = (id, icerik) => `<g id="gb-${id}">${icerik}</g>`;
const kul = (id, x2 = '') => `<use href="#gb-${id}" ${x2}/>`;
/** Güneşli odanın gölgesi siyah değil mavidir */
const golge = (x, y, rx, ry = rx * .13, a = .3) => ell(x, y, rx, ry, '#2b3f86', `opacity="${a}"`);
const yazi = (x, y, s, c, t, x2 = '') => text(x, y, s, c, t, x2);

const defs = lin('gb-gok', [[0, '#8fdcff'], [1, '#f3fcff']]) + rad('gb-gunes', [[0, '#ffffff', 1], [.25, '#fff6c9', .95], [1, '#ffe48a', 0]]) + lin('gb-duvar', [[0, '#fff6dc'], [.6, '#ffe9b9'], [1, '#ffd998']]) + lin('gb-zemin', [[0, '#ffe7bd'], [1, '#f2bd7c']])
  + lin('gb-tk', [[0, '#ff8a80'], [.55, KARPUZ], [1, '#b7202f']]) + lin('gb-tb', [[0, '#7fe0d0'], [.55, BRANDA], [1, '#1b7468']]) + lin('gb-ts', [[0, '#fff0a0'], [.55, LIMON], [1, '#ea930c']]) + lin('gb-tm', [[0, '#9cd0ff'], [.55, MAVI], [1, '#2a5fae']])
  + lin('gb-huz', [[0, '#fff8d8', .62], [1, '#fff8d8', 0]]) + rad('gb-lk', [[0, '#ff4d5e', .62], [.8, '#ff5a68', .5], [1, '#ff5a68', 0]]) + rad('gb-lm', [[0, '#3f8dff', .6], [.8, '#4d9bff', .46], [1, '#4d9bff', 0]]) + rad('gb-ls', [[0, '#ffc400', .75], [.8, '#ffd02e', .6], [1, '#ffd02e', 0]]) + rad('gb-lt', [[0, '#1fc2aa', .6], [.8, '#38cdb7', .46], [1, '#38cdb7', 0]])
  + rad('gb-kr', [[0, '#8fd86a'], [.6, '#4fae4a'], [1, '#256b35']], .36, .3, .75) + rad('gb-dm', [[0, '#ff8a70'], [.55, '#ea3a34'], [1, '#a81c28']], .36, .3, .75) + rad('gb-li', [[0, '#fff3a0'], [.55, '#ffcf26'], [1, '#e2930a']], .36, .3, .75)
  + lin('gb-kas', [[0, '#ffe08a'], [.5, '#ffc545'], [1, '#d98a1e']]) + lin('gb-met', [[0, '#eef4f8'], [.5, '#aebccb'], [1, '#74859a']], 'h') + lin('gb-prs', [[0, '#4fa84e'], [.4, '#b9e28a'], [.7, '#fbfdee'], [1, '#e8efcf']]) + rad('gb-goz', [[.6, '#b9cbe0', 0], [1, '#7f9cc0', .5]], .5, .62, .6)
  + lin('gb-yan', [[0, '#fff', .24], [.3, '#fff', 0], [.62, '#3a0d2a', 0], [1, '#3a0d2a', .42]], 'h') + rad('gb-kenar', [[.62, '#7a3b10', 0], [1, '#7a3b10', .26]], .5, .5, .74) + rad('gb-puf', [[0, '#fff', 1], [.5, '#fff', .8], [1, '#fff', 0]]) + rad('gb-neon', [[0, '#fff27a', .9], [1, '#ffb800', 0]]) + rad('gb-amp', [[0, '#fff3b8', .95], [.3, '#ffcf5a', .45], [1, '#ffcf5a', 0]])
  + clip('gb-ct', '<path d="M-98 -286H98Q104 -286 103 -276L90 -66Q88 -46 68 -46H-68Q-88 -46 -90 -66L-103 -276Q-104 -286 -98 -286Z"/>') + clip('gb-ck', '<path d="M-120 -256C-126 -318 -98 -330 0 -332C98 -330 126 -318 120 -256Q60 -274 0 -276Q-60 -274 -120 -256Z"/>') + clip('gb-cg', circ(0, 0, 37, '#000')) + clip('gb-cs', circ(0, 0, 96, '#000'));

// ---------- fiyat balonlarının sahnesi: 14 saniyelik döngü ----------
const SURE = 14, gir = [3, 17, 31, 45];
const balonKare = gir.map((t, i) => `@keyframes gb-b${i}{0%,${t}%{transform:translate(${i ? -90 : -40}px,${i ? -26 : 60}px) scale(.1);opacity:0}${t + 3}%{transform:scale(1.14);opacity:1}${t + 5}%,93%{transform:scale(1);opacity:1}97%,100%{transform:scale(.9);opacity:0}}` + (i < 3 ? `@keyframes gb-c${i}{0%,${gir[i + 1]}%{transform:scaleX(0)}${gir[i + 1] + 3}%,100%{transform:scaleX(1)}}` : '')).join('\n');

const css = `
.gb-b0,.gb-b1,.gb-b2,.gb-b3,.gb-c0,.gb-c1,.gb-c2{animation:gb-b0 ${SURE}s ease-out -8s infinite}
${[1, 2, 3].map(i => `.gb-b${i}{animation-name:gb-b${i}}`).join('')}${[0, 1, 2].map(i => `.gb-c${i}{animation-name:gb-c${i}}`).join('')}
.gb-dalga{animation:gb-dalga 5s ease-in-out infinite alternate;transform-origin:0 0}
.gb-leke{animation:gb-leke 9s ease-in-out infinite alternate}
.gb-huzme{animation:gb-huzme 5s ease-in-out infinite alternate}
.gb-tart{animation:gb-sallan 2.6s ease-in-out infinite alternate}
.gb-kefe{animation:gb-sallan 2.6s ease-in-out -.7s infinite alternate}
.gb-ibre{animation:gb-ibre 2.6s ease-in-out infinite alternate}
.gb-asili{animation:gb-sallan 3.8s ease-in-out infinite alternate}
.gb-limon{animation:gb-limon 8s ease-in-out infinite}
.gb-limond{animation:gb-limond 8s ease-in-out infinite}
.gb-nefes{animation:gb-nefes 2.8s ease-in-out infinite}
.gb-sac{animation:gb-sac 2.2s ease-in-out infinite alternate;transform-origin:0 -300px}
.gb-gaga{animation:gb-gaga 2.4s ease-in-out infinite;transform-origin:16px -26px}
.gb-kol{animation:gb-kol 3.4s ease-in-out infinite}
.gb-kapak{animation:gb-kirp 5s infinite}
.gb-teker{animation:gb-geri 5.600s ease-in-out infinite}
.gb-satici{animation:gb-bagir 1.75s ease-in-out infinite}
.gb-gel{animation:gb-gel .8s ease-in-out infinite alternate}
.gb-ter{animation:gb-ter 2.2s ease-in infinite}
.gb-toz{animation:gb-toz 9s linear infinite}
.gb-duman{animation:gb-duman 1.8s ease-out infinite}
.gb-kirpar{animation:gb-kirpar 3.2s infinite}
.gb-goren{animation:gb-goren 3.2s infinite}
.gb-zz{animation:gb-zz 3.6s ease-out infinite}
.gb-yan{animation:gb-yanson 2.4s ease-in-out infinite alternate}
.zil .gb-yuru{animation:gb-yuru 2.7s ease-in-out}
.zil .gb-nefes{animation:gb-don 2.7s ease-in-out}
.zil .gb-bak{animation:gb-bak 2.7s ease-in-out}
.zil .gb-teker{animation:gb-cevir .5s linear infinite}
.zil .gb-kol{animation:gb-kolz .45s ease-in-out infinite alternate}
.zil .gb-sac{animation:gb-sac .3s ease-in-out infinite alternate}
${balonKare}
@keyframes gb-dalga{from{transform:scaleY(.96) skewX(-.8deg)}to{transform:scaleY(1.07) skewX(.8deg)}}
@keyframes gb-leke{from{transform:translate(-26px,0) skewX(-6deg)}to{transform:translate(30px,5px) skewX(6deg)}}
@keyframes gb-huzme{from{opacity:.55}to{opacity:1}}
@keyframes gb-sallan{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes gb-ibre{from{transform:rotate(-34deg)}to{transform:rotate(26deg)}}
@keyframes gb-limon{0%,6%{transform:translateX(0)}44%,56%{transform:translateX(292px)}94%,100%{transform:translateX(0)}}
@keyframes gb-limond{0%,6%{transform:rotate(0)}44%,56%{transform:rotate(620deg)}94%,100%{transform:rotate(0)}}
@keyframes gb-nefes{50%{transform:rotate(1.6deg) scale(1.012,.99)}}
@keyframes gb-sac{from{transform:rotate(-2.500deg)}to{transform:rotate(3deg)}}
@keyframes gb-gaga{0%,40%,70%,100%{transform:rotate(0)}48%,62%{transform:rotate(38deg)}55%{transform:rotate(24deg)}}
@keyframes gb-kol{0%,55%,100%{transform:rotate(0)}65%,85%{transform:rotate(16deg)}75%{transform:rotate(-14deg)}}
@keyframes gb-kolz{from{transform:rotate(-20deg)}to{transform:rotate(22deg)}}
@keyframes gb-kirp{0%,93%,100%{transform:translateY(0)}96.500%{transform:translateY(80px)}}
@keyframes gb-geri{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(18deg)}}
@keyframes gb-cevir{to{transform:rotate(360deg)}}
@keyframes gb-yuru{0%,100%{transform:translateX(0)}25%{transform:translateX(70px)}70%{transform:translateX(84px)}}
@keyframes gb-don{0%,100%{transform:rotate(0)}20%{transform:rotate(9deg)}38%,74%{transform:rotate(-9deg) skewX(4deg)}}
@keyframes gb-bak{0%,20%,100%{transform:translateX(0)}36%,80%{transform:translateX(-25px)}}
@keyframes gb-bagir{0%,40%,100%{transform:scale(1)}50%{transform:scale(1.05,.96)}60%{transform:scale(.98,1.04)}}
@keyframes gb-gel{from{transform:rotate(-12deg)}to{transform:rotate(20deg)}}
@keyframes gb-ter{0%{transform:translateY(-6px);opacity:0}25%{opacity:1}100%{transform:translateY(38px);opacity:0}}
@keyframes gb-toz{0%{transform:translate(0,0);opacity:0}20%,70%{opacity:.9}100%{transform:translate(50px,130px);opacity:0}}
@keyframes gb-duman{0%{transform:translate(24px,0) scale(.3);opacity:0}25%{opacity:.9}100%{transform:translate(-56px,-16px) scale(1.25);opacity:0}}
@keyframes gb-kirpar{0%,55%,85%,100%{transform:scaleY(1)}62%,78%{transform:scaleY(.08)}}
@keyframes gb-goren{0%,100%{transform:translateY(0)}70%{transform:translateY(-3px)}}
@keyframes gb-zz{0%{transform:translate(0,0) scale(.5);opacity:0}25%{opacity:1}100%{transform:translate(50px,-90px) scale(1.4);opacity:0}}
@keyframes gb-yanson{from{opacity:.6}to{opacity:1}}
@media(prefers-reduced-motion:reduce){[class^=gb-]{animation:none!important}}`;

// ---------- ortak kalıplar ----------
const serit = 'M0 -39Q-7 -20 2 0Q-7 20 0 39M-15 -36Q-31 -18 -22 0Q-31 20 -15 36M15 -36Q31 -18 22 0Q31 20 15 36M-28 -26Q-37 -10 -33 4Q-36 14 -28 25M28 -26Q37 -10 33 4Q36 14 28 25';
const KARPUZK = circ(0, 0, 40, 'url(#gb-kr)') + line(serit, '#1f6a34', 5.5, 'opacity=".85"') + path('M-26 -20Q-18 -32 -4 -33', 'none', 'stroke="#e9ffd0" stroke-width="6" stroke-linecap="round" opacity=".75"') + path('M-36 16A40 40 0 0 0 36 16A46 46 0 0 1 -36 16Z', '#17402a', 'opacity=".35"');
const DOMATES = circ(0, 0, 21, 'url(#gb-dm)') + path('M0 -20l-10 -3l7 7l-3 8l6 -5l7 5l-2 -8l8 -6l-10 0Z', '#3d9a45') + ell(-8, -9, 5, 3.4, '#fff', 'opacity=".6" transform="rotate(-30 -8 -9)"');
const LIMONK = path('M-24 0C-20 -17 -8 -20 4 -19C16 -18 22 -9 25 -3Q31 0 25 4C21 14 12 19 0 18C-10 18 -19 12 -24 0Z', 'url(#gb-li)') + ell(-7, -9, 8, 3.4, '#fffbd8', 'opacity=".8" transform="rotate(-16 -7 -9)"');
const kasa = (x, y, w, h, c = AHSAP) => { const k = h / 3; return rect(x + 4, y + 4, w - 8, h - 6, 3, dark(c, .52)) + many(3, i => rect(x, y + i * k + 1, w, k - 5, 3, dark(c, .16)) + rect(x, y + i * k + 1, w, k - 9, 3, i % 2 ? c : lite(c, .13)) + rect(x + 6, y + i * k + 2.5, w - 12, 2.4, 1.2, '#fff', 'opacity=".45"')) + rect(x + 6, y - 2, 15, h + 1, 2, lite(c, .22)) + rect(x + w - 21, y - 2, 15, h + 1, 2, dark(c, .1)) + many(3, i => circ(x + 13.5, y + i * k + k / 2, 2, dark(c, .5)) + circ(x + w - 13.500, y + i * k + k / 2, 2, dark(c, .5))); };

// ---------- gök, duvar ----------
let body = rect(0, 0, 1600, 300, 0, 'url(#gb-gok)') + glow(735, 70, 300, 'gb-gunes') + rect(0, 196, 1600, 620, 0, 'url(#gb-duvar)')
  + many(27, i => rect(i * 60, 210, 30, 600, 0, '#fff', 'opacity=".34"')) + line(many(5, y => many(27, x => { const q = x * 60 + 15 + (y % 2) * 30, p = 268 + y * 74; return `M${q} ${p}q6 -9 12 0q-6 9 -12 0M${q + 6} ${p - 6}l3 -6`; })), '#f0b75e', 2.6, 'opacity=".5"')
  + rect(0, 190, 1600, 22, 0, '#fffaf0') + rect(0, 208, 1600, 7, 0, '#eab873') + rect(0, 215, 1600, 46, 0, GOLGE, 'opacity=".12"');

// ---------- zemin: karo ve renkli ışık lekeleri ----------
body += rect(0, 806, 1600, 194, 0, 'url(#gb-zemin)') + line(many(25, i => { const x = i * 80 - 160; return `M${x} 806L${n(800 + (x - 800) * 1.75)} 1000`; }) + 'M0 840H1600M0 884H1600M0 940H1600', '#d99c58', 2.6, 'opacity=".55"')
  + many(16, () => { const k = Math.floor(r() * 3), i = Math.floor(r() * 20) - 10, y0 = [840, 884, 940][k], y1 = [884, 940, 1000][k], f = y => 1 + (y - 806) / 194 * .75, X = (j, y) => n(800 + j * 80 * f(y)); return path(`M${X(i, y0)} ${y0}L${X(i + 1, y0)} ${y0}L${X(i + 1, y1)} ${y1}L${X(i, y1)} ${y1}Z`, k % 2 ? '#fff6e0' : '#f7a868', 'opacity=".38"'); })
  + rect(0, 798, 1600, 12, 0, '#c98a4a') + rect(0, 798, 1600, 4, 0, '#fff0cc');
const leke = (x, y, rx, ry, id, gec, a = 1) => g(ell(x, y, rx, ry, `url(#gb-${id})`), `class="gb-leke" style="animation-delay:-${gec}s;transform-origin:${x}px ${y}px"${a < 1 ? ` opacity="${a}"` : ''}`);
const lekeler = leke(250, 906, 200, 40, 'lm', 1) + leke(560, 956, 190, 38, 'lk', 4) + leke(880, 928, 240, 44, 'ls', 7) + leke(1130, 968, 170, 32, 'lt', 2) + leke(1420, 920, 200, 40, 'lm', 5) + leke(1010, 870, 130, 22, 'lk', 3) + leke(90, 968, 130, 26, 'ls', 6) + leke(620, 872, 130, 22, 'lm', 8);
body += lekeler;

// ---------- tezgâhlar ----------
const etek = (x, w, c, no) => { const k = Math.round(w / 48), a = w / k; return rect(x + 14, 640, w - 28, 176, 0, dark(c, .45)) + many(k, i => path(`M${n(x + i * a)} 654H${n(x + i * a + a)}V772q${n(-a / 2)} 30 ${n(-a)} 0Z`, i % 2 ? '#fffaf0' : c)) + many(k, i => rect(x + i * a, 654, a * .22, 120, 0, i % 2 ? '#e8b98a' : dark(c, .3), 'opacity=".32"')) + rect(x, 654, w, 14, 0, GOLGE, 'opacity=".28"') + slab(x - 12, 628, w + 24, 30, 6, lite(AHSAP, .1)); };
const direk = x => rect(x - 9, 150, 18, 660, 3, dark(AHSAP, .1)) + rect(x - 9, 150, 6, 660, 3, lite(AHSAP, .35)) + rect(x - 14, 796, 28, 16, 4, dark(AHSAP, .35)) + line(`M${x - 10} 236h20M${x - 10} 243h20M${x - 10} 250h20`, '#fff0cc', 3.4);
body += [38, 548, 1064, 1562].map(direk).join('') + golge(290, 822, 280, 14) + golge(806, 822, 260, 14) + golge(1314, 822, 270, 14) + etek(52, 484, KARPUZ) + etek(562, 490, BRANDA) + etek(1078, 474, LIMON);

// el yazısı karton etiket [x, y, dönüş, ölçek, ad, fiyat]
const ETIKET = [[262, 398, -6, 1.02, 'KESMECE', '40 ₺'], [644, 516, 5, .8, 'KAŞAR', '320 ₺'], [1010, 500, -5, .92, 'EZİNE', '280 ₺'], [1140, 534, 4, .86, 'DOMATES', '30 ₺'], [1408, 512, -4, .98, 'LİMON', '25 ₺']];
const etiket = ([x, y, d, s, ad, f], gece) => at(x, y, (gece ? glow(0, 0, 118, 'gb-neon', 'opacity=".75"') : rect(-4, 20, 8, 84, 2, '#c98f55')) + path('M-66 -36L62 -40L66 34L-62 38Z', gece ? '#ffe75e' : '#e2b377') + (gece ? '' : path('M-66 -36L62 -40L63 -30L-65 -26Z', '#fff', 'opacity=".4"') + line('M-52 38l6 -8l6 8M30 35l6 -8l6 8', '#c08a4e', 2.4)) + (gece ? yazi(0, 11, 31, '#c81e3a', 'BEDAVA') : yazi(0, -10, ad.length > 6 ? 21 : 23, '#5a3416', ad) + yazi(0, 26, 34, KARPUZ, f) + line('M-34 32q34 6 70 -2', KARPUZ, 2.6, 'opacity=".6"')), { r: d, s });

// ---------- 1. tezgâh: karpuz piramidi ----------
const PIR = [[182, 386], [142, 455], [222, 455], [102, 524], [182, 524], [262, 524], [62, 592], [142, 592], [222, 592], [302, 592]], GOZLU = 5;
const piramit = PIR.slice().reverse().map(([x, y], i) => at(x, y, kul('karpuz'), { r: [0, 24, -18, 40, -32, 12, 66, -50, 30, -12][i] })).join('');

// satıcı: kasketli, bıyıklı, ağzı megafon bir karpuz
const SX = 412, SY = 532;
const satici = g(
  g(line('M-84 26Q-132 14 -134 -34', '#2f7a3b', 15) + at(-134, -44, circ(0, 0, 17, '#fff') + line('M-9 -10L-13 -26M0 -13V-31M9 -10L14 -25M-15 2L-25 -5', '#fff', 9) + path('M-15 7A17 17 0 0 0 15 7Z', '#cfdcea'), { r: -8 }), 'class="gb-gel" style="transform-origin:-84px 26px"')
  + circ(0, 0, 96, 'url(#gb-kr)') + g(at(0, 0, line(serit, '#1f6a34', 5, 'opacity=".85"'), { s: 2.45 }) + path('M-100 44Q0 74 100 44V110H-100Z', '#fffaf0') + many(5, i => rect(-74 + i * 34, 40, 13, 70, 0, MAVI, 'opacity=".85"')) + path('M-100 44Q0 74 100 44V54Q0 84 -100 54Z', MAVI) + path('M20 -96A96 96 0 0 1 20 96A130 130 0 0 0 20 -96Z', '#123c2a', 'opacity=".28"'), 'clip-path="url(#gb-cs)"')
  + line('M-74 -30Q-64 -58 -44 -70', '#efffd8', 8, 'opacity=".6"')
  // kasket, kulak arkasında kalem
  + path('M-82 -50C-96 -104 -44 -132 8 -130C64 -128 100 -98 90 -58Q6 -92 -82 -50Z', LACI) + path('M-82 -50C-96 -104 -44 -132 8 -130C-30 -116 -54 -92 -56 -62Z', lite(LACI, .2)) + line('M-26 -122Q-36 -98 -34 -74M36 -126Q48 -104 46 -78', '#1b2445', 3) + path('M4 -78Q70 -92 124 -52Q104 -38 74 -50Q40 -62 0 -62Z', dark(LACI, .3)) + line('M14 -74Q66 -82 108 -56', '#8b9ccf', 3.5, 'opacity=".8"') + circ(8, -130, 6, '#1b2445') + line('M-92 -44L-62 -66', LIMON, 9) + path('M-94 -48l-12 11l15 -4Z', '#f4d3a6')
  // telaşlı gözler
  + [[-24, -26], [36, -30]].map(([x, y]) => circ(x, y, 24, '#fff') + circ(x, y, 24, 'url(#gb-goz)') + g(circ(x + 7, y - 1, 11, '#1a1420') + circ(x + 3, y - 6, 4, '#fff'), 'class="goz" data-r="6"')).join('') + line('M-46 -52Q-32 -64 -12 -58M22 -62Q44 -68 56 -56', '#1d3a22', 7)
  // megafon ağız, bıyık
  + at(20, 34, path('M0 -13L112 -44V44L0 13Z', '#fffaf0') + path('M0 2L112 6V44L0 13Z', '#e6c9a8') + path('M40 -24L62 -30V31L40 25Z', KARPUZ) + ell(112, 0, 15, 46, KARPUZ) + ell(115, 0, 11, 37, '#5c0f1f') + ell(118, 6, 6, 20, '#a3263a'), { r: -30, s: 1.12 })
  + path('M16 24C2 6 -30 6 -48 26C-58 36 -70 32 -72 24C-76 44 -52 54 -34 48C-14 48 6 44 16 32C26 40 40 42 54 34C68 32 80 22 78 8C72 16 66 14 58 8C42 0 24 8 16 24Z', '#3a2418') + line('M-44 30Q-24 14 0 22', '#7a5138', 4, 'opacity=".8"')
  + line('M80 54Q104 58 106 34', '#2f7a3b', 15) + circ(106, 28, 16, '#fff') + line('M97 18H116M98 27H119', '#cfdcea', 3)
  + path('M-66 -40q9 13 0 20q-10 -7 0 -20Z', '#8fdcff', 'class="gb-ter"')
, 'class="gb-satici"');
// kesik karpuzlar tezgâhın önünde
const yarim = (x, y, s) => at(x, y, circ(0, 0, 50, '#2f7d3c') + circ(0, 0, 45, '#d9f2b8') + circ(0, 0, 40, KARPUZ) + circ(-6, -8, 26, '#ff6b72', 'opacity=".6"') + many(8, i => at(Math.cos(i * .785) * 25, Math.sin(i * .785) * 25, path('M0 -6q5 7 0 9q-5 -2 0 -9Z', '#33141a'), { r: i * 45 + 90 })) + line('M-30 -22Q-22 -32 -10 -35', '#fff', 5, 'opacity=".7"'), { s });
const dilim = (x, y, d, s = 1) => at(x, y, path('M-46 0A46 46 0 0 0 46 0Z', '#2f7d3c') + path('M-41 0A41 41 0 0 0 41 0Z', '#d9f2b8') + path('M-36 0A36 36 0 0 0 36 0Z', KARPUZ) + path('M-36 0A36 36 0 0 0 0 36L0 0Z', '#ff6b72', 'opacity=".5"') + many(5, i => path('M0 -5q4 6 0 8q-4 -2 0 -8Z', '#33141a', `transform="translate(${-22 + i * 11} ${i % 2 ? 18 : 9})"`)), { r: d, s });
const onKarpuz = golge(400, 632, 66, 5, .3) + yarim(372, 592, .9) + dilim(470, 594, 0, 1);

// ---------- 2. tezgâh: peynirler ----------
const teker = (x, y, w, h, c) => path(`M${x - w} ${y - h}V${y - 6}Q${x - w} ${y + 8} ${x} ${y + 8}Q${x + w} ${y + 8} ${x + w} ${y - 6}V${y - h}Z`, c) + path(`M${x + w * .4} ${y - h}V${y + 5}Q${x + w} ${y + 2} ${x + w} ${y - 6}V${y - h}Z`, '#8a4a0e', 'opacity=".22"') + ell(x, y - h, w, w * .17, '#ffe9a6') + ell(x, y - h, w * .8, w * .12, '#fff5cf', 'opacity=".7"');
body += teker(630, 622, 58, 40, 'url(#gb-kas)') + teker(634, 574, 50, 36, 'url(#gb-kas)') + rect(584, 592, 44, 19, 3, KARPUZ) + yazi(606, 606, 12.5, '#fff', 'KARS')
  + etiket(ETIKET[1]) + slab(936, 570, 108, 58, 6, '#dfe8ee') + rect(936, 588, 108, 20, 0, MAVI) + yazi(990, 604, 15, '#fff', 'EZİNE') + many(3, i => slab(942 + i * 33, 542 - (i % 2) * 6, 31, 34 + (i % 2) * 6, 4, '#fffdf4')) + etiket(ETIKET[2])
  + path('M700 628L770 578V628Z', '#ffcf56') + path('M700 628L770 578L784 590V628Z', '#ffdf85') + circ(752, 608, 7, '#e59a22') + circ(734, 618, 4.5, '#e59a22') + circ(770, 616, 5, '#e59a22');

body += piramit + etiket(ETIKET[0]) + at(SX, SY, satici) + onKarpuz;

// ---------- 3. tezgâh: domates ve limon kasaları ----------
const yigin = (x, w, id, adim) => many(3, k => many(Math.floor(w / adim) - k, i => at(x + adim * .55 + i * adim + k * adim / 2, 566 - k * 21, kul(id), { r: Math.floor(r() * 50 - 25) })));
body += yigin(1092, 214, 'domates', 40) + yigin(1330, 210, 'limon', 46) + etiket(ETIKET[3]) + etiket(ETIKET[4]) + kasa(1088, 570, 222, 62) + kasa(1326, 570, 220, 62, '#cf8d4e') + yazi(1199, 609, 24, '#7a3d16', 'AMASYA', 'opacity=".85"') + yazi(1436, 609, 24, '#7a3d16', 'MERSİN', 'opacity=".85"');

// ---------- asılı terazi ----------
body += line('M1292 150V268', '#8a6a44', 5) + at(1292, 262, g(path('M-8 0Q-8 -14 0 -14Q10 -14 8 -2', 'none', 'stroke="#74859a" stroke-width="6" stroke-linecap="round"') + slab(-20, 0, 40, 22, 6, '#aebccb') + circ(0, 66, 52, dark(BRANDA, .2)) + circ(0, 64, 50, BRANDA) + circ(0, 64, 41, '#fffaf0') + line(many(11, i => { const a = (150 + i * 24) * Math.PI / 180; return `M${n(Math.cos(a) * 36)} ${n(64 + Math.sin(a) * 36)}L${n(Math.cos(a) * 30)} ${n(64 + Math.sin(a) * 30)}`; }), LACI, 3) + yazi(0, 92, 13, LACI, 'KG') + g(line('M0 64V38', KARPUZ, 5), 'class="gb-ibre" style="transform-origin:0 64px"') + circ(0, 64, 6, LACI) + line('M-34 40Q-24 28 -8 25', '#fff', 5, 'opacity=".9"')
  + at(0, 116, g(line('M0 0V12M0 12L-56 74M0 12L56 74M0 12V74', '#74859a', 3.4) + at(-24, 66, kul('limon'), { r: 14 }) + at(20, 64, kul('limon'), { r: -30 }) + at(-2, 56, kul('limon'), { r: 50 }) + path('M-66 72H66Q58 98 0 98Q-58 98 -66 72Z', 'url(#gb-met)') + rect(-70, 68, 140, 8, 4, '#eef4f8'), 'class="gb-kefe"')), 'class="gb-tart"'));

// ---------- poşet tomarı, çoraplar ----------
const poset = (c, d) => at(0, 26, path('M-7 0Q-34 40 -30 116Q0 130 30 116Q34 40 7 0Z', c) + line('M-12 26Q-20 70 -16 108M10 30Q16 70 12 112', '#fff', 3, 'opacity=".55"'), { r: d });
body += line('M1476 150V232', '#8a6a44', 5) + at(1476, 226, g(poset('#8cc8ff', 17) + poset('#ff9aa2', -17) + poset('#d7f0ff', 8) + poset('#ffffff', -5) + path('M-22 26Q0 44 22 26Q10 10 0 10Q-10 10 -22 26Z', '#fff') + circ(0, 12, 11, 'none', 'stroke="#e08a2a" stroke-width="6"') + yazi(-2, 108, 15, KARPUZ, 'HAYIRLI') + yazi(-2, 124, 15, KARPUZ, 'İŞLER'), 'class="gb-asili"'));
const corap = (c, c2) => path('M-14 0H14V46Q14 54 22 58L34 64Q44 72 36 82Q28 90 14 84L-6 74Q-14 68 -14 56Z', c) + rect(-15, -3, 30, 13, 4, c2) + rect(-14, 24, 28, 7, 0, c2) + path('M24 58L34 64Q44 72 36 82Q30 88 22 87Q18 72 24 58Z', c2) + rect(-9, 6, 4, 46, 2, '#fff', 'opacity=".35"');
const ipY = x => 226 + 36 * (1 - Math.pow((x - 200) / 230, 2));
body += line('M38 232Q210 300 548 226', '#8a6a44', 3.4) + [[84, KARPUZ, '#fff0cc'], [140, MAVI, LIMON], [198, LIMON, KARPUZ], [256, '#fff', BRANDA], [314, BRANDA, '#fff0cc']].map(([x, c, d], i) => at(x, [249, 259, 264, 266, 264][i], g(corap(c, d) + rect(-4, -14, 8, 22, 2, '#d99c58'), `class="gb-asili" style="animation-delay:-${i * .8}s"`), { s: .84 })).join('');

// ---------- tavan: brandalar ----------
const branda = (x1, x2, y1, y2, sark, id, kat, gec) => { const w = x2 - x1, k = 7, alt = t => (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * ((y1 + y2) / 2 + sark * 2) + t * t * y2; const c = { tk: '#b7202f', tb: '#1b7468', ts: '#d9860c', tm: '#234f96', tw: '#e2b98a' }[id];
  return g(g(path(`M${x1} -30H${x2}V${y2}Q${n((x1 + x2) / 2)} ${n((y1 + y2) / 2 + sark * 2)} ${x1} ${y1}Z`, `url(#gb-${id})`) + (kat ? many(k, i => { const a = i / k, b = a + .5 / k, t = q => n(x1 + w * q); return path(`M${n(x1 + w * (a * .86 + .07))} -30H${n(x1 + w * (b * .86 + .07))}L${t(b)} ${n(alt(b))}L${t(a)} ${n(alt(a))}Z`, '#fffaf0', 'opacity=".9"'); }) : many(4, i => { const a = (i + 1) / 5; return line(`M${n(x1 + w * (a * .8 + .1))} -30Q${n(x1 + w * a + 14)} 40 ${n(x1 + w * a)} ${n(alt(a) - 4)}`, i % 2 ? '#fff' : c, 9, 'opacity=".25"'); }))
    + line(`M${x1} ${y1}Q${n((x1 + x2) / 2)} ${n((y1 + y2) / 2 + sark * 2)} ${x2} ${y2}`, c, 7) + line(`M${x1 + 6} ${y1 - 7}Q${n((x1 + x2) / 2)} ${n((y1 + y2) / 2 + sark * 2 - 9)} ${x2 - 6} ${y2 - 7}`, '#fff', 2.6, 'opacity=".55" stroke-dasharray="10 8"')
    + [[x1 + 14, y1 - 14], [x2 - 14, y2 - 14]].map(([x, y]) => circ(x, y, 7, '#fff3dc') + circ(x, y, 3.4, c)).join(''), `class="gb-dalga" style="animation-delay:-${gec}s"`)); };
body += branda(-40, 330, 150, 176, 22, 'ts', 0, 1) + branda(300, 640, 180, 138, 20, 'tb', 1, 3) + branda(830, 1180, 130, 184, 22, 'tk', 1, 2) + branda(1150, 1640, 180, 140, 24, 'tb', 0, 4)
  + branda(-60, 200, 70, 118, 14, 'tk', 1, 2.4) + branda(170, 470, 112, 74, 18, 'tm', 0, .6) + branda(440, 690, 76, 40, 16, 'tk', 0, 3.6) + branda(800, 1060, 44, 92, 16, 'ts', 1, 1.6) + branda(1030, 1330, 88, 112, 18, 'tm', 0, 4.4) + branda(1300, 1660, 116, 60, 20, 'ts', 1, .9)
  + line('M0 24Q400 74 735 34T1600 30', '#8a6a44', 3);
// brandaların arasından inen ışık
body += g(path('M660 -10H815L1080 940H520Z', 'url(#gb-huz)') + path('M318 196H352L330 900H130Z', 'url(#gb-huz)', 'opacity=".6"') + path('M1150 200H1188L1540 900H1320Z', 'url(#gb-huz)', 'opacity=".6"'), 'class="gb-huzme"');

// ---------- fiyat balonları ----------
const BAL = [[640, 296, 1], [846, 324, .8], [1018, 364, .67], [1146, 412, .62]], FIY = ['200 ₺', '170 ₺', '150 ₺', '140 ₺'];
const balonS = (gece) => path('M-86 -62H86Q112 -62 112 -36V32Q112 58 86 58H-28Q-52 62 -84 108Q-80 76 -78 58H-86Q-112 58 -112 32V-36Q-112 -62 -86 -62Z', gece || '#ffffff');
const balon = i => { const [x, y, s] = BAL[i]; return at(x, y, g(i < 3 ? at(8, 12, balonS(GOLGE), { x2: 'opacity=".2"' }) + balonS() + path('M-112 26V32Q-112 58 -86 58H86Q112 58 112 32V26Q112 46 86 46H-86Q-112 46 -112 26Z', '#cfe0f2') + yazi(0, 21, 66, i ? '#6d7da8' : '#5a6a98', FIY[i]) + g(line('M-88 14L88 -14', KARPUZ, 11), `class="gb-c${i}"`)
  : path(star(8, 14, 122, .8, 14), GOLGE, 'opacity=".25"') + path(star(0, 0, 122, .8, 14), KARPUZ) + path(star(0, 0, 108, .82, 14), LIMON) + path('M-70 -46Q-40 -78 6 -80', 'none', 'stroke="#fff6cf" stroke-width="9" stroke-linecap="round"') + yazi(0, 23, 66, '#b3172c', FIY[3]), `class="gb-b${i}"`), { s }); };
body += many(4, balon);

// ---------- kasadan koltuk (sağ) ----------
const cicek = (x, y, s, c) => at(x, y, many(5, i => circ(Math.cos(i * 1.257) * 9, Math.sin(i * 1.257) * 9, 7, c)) + circ(0, 0, 5.5, LIMON), { s });
body += golge(1298, 916, 190, 20, .34) + kasa(1186, 668, 224, 132, '#c98448') + path('M1200 690Q1198 676 1214 676H1382Q1398 676 1396 690L1392 800H1204Z', MAVI) + path('M1200 690Q1198 676 1214 676H1382Q1398 676 1396 690L1395 700Q1298 688 1201 700Z', '#8dc3ff') + [[1236, 722], [1298, 712], [1360, 726], [1266, 762], [1330, 766]].map(([x, y], i) => cicek(x, y, 1, i % 2 ? '#fff' : '#ff9aa2')).join('')
  + kasa(1170, 822, 256, 88, '#b9763f') + path('M1182 822Q1176 790 1206 790H1390Q1420 790 1414 822Q1410 838 1390 836H1206Q1186 838 1182 822Z', KARPUZ) + path('M1190 806Q1192 794 1206 794H1390Q1404 794 1406 806Q1298 798 1190 806Z', '#ff8f94') + line('M1240 792V835M1298 790V836M1356 792V835', '#a81c28', 3, 'opacity=".6"')
  + kasa(1138, 752, 62, 158, '#cf8d4e') + kasa(1396, 752, 62, 158, '#b9763f') + slab(1130, 738, 78, 18, 6, '#e2a868') + slab(1388, 738, 78, 18, 6, '#d2955a') + at(1428, 738, path('M-14 0L-17 -34H17L14 0Z', '#fff', 'opacity=".55"') + path('M-13 -2L-15 -24H15L13 -2Z', '#fff7e6') + ell(0, -34, 17, 4, '#fff', 'opacity=".9"')) + yazi(1298, 875, 26, '#7a3d16', 'KOLTUK', 'opacity=".85"');

// ---------- sol önde kasa sehpa: karpuz, peynir, çay ----------
body += golge(352, 966, 150, 15, .34) + kasa(236, 882, 232, 82, '#cf8d4e') + slab(224, 866, 256, 20, 5, '#e2a868') + ell(312, 866, 62, 9, '#cfe0f2') + ell(312, 863, 62, 9, '#fff') + dilim(296, 822, 8, .84) + slab(330, 840, 32, 22, 3, '#fffdf4') + slab(340, 822, 28, 20, 3, '#fffdf4')
  + at(420, 864, ell(0, 0, 22, 5, '#fff') + ell(0, -2, 14, 3, KARPUZ) + path('M-12 -44Q-15 -30 -8 -22Q-14 -10 -9 -3H9Q14 -10 8 -22Q15 -30 12 -44Z', '#eaf6f4', 'opacity=".8"') + path('M-12 -38Q-13 -29 -7.500 -22Q-13 -10 -8 -4H8Q13 -10 7.500 -22Q13 -29 12 -38Z', '#d2501c') + line('M-9 -40Q-10 -32 -6 -26', '#fff', 2.6));

const guvercin = (x, y, s, gec) => at(x, y, golge(2, 2, 34, 5, .35) + line('M-4 -8V0M8 -8V0M-4 0h8M8 0h8', '#e2604c', 3.4) + path('M-30 -26Q-66 -30 -76 -16Q-50 -8 -20 -8Z', '#5d6f94') + path('M-40 -28C-30 -46 0 -50 20 -44C36 -38 34 -10 10 -6C-14 -2 -34 -10 -40 -28Z', '#93a6c9') + path('M-44 -26C-30 -40 -4 -40 8 -30C0 -14 -24 -12 -44 -26Z', '#6d80a8') + line('M-22 -30L-14 -18M-10 -34L-2 -22', '#2b3f66', 4) + g(path('M8 -36C12 -60 20 -70 32 -70C46 -70 48 -54 42 -44C36 -34 30 -26 20 -20Z', '#7f93ba') + path('M12 -42Q26 -36 40 -42Q34 -28 22 -20Q8 -26 12 -42Z', '#4fb59a') + circ(36, -58, 6, '#fff') + circ(37.5, -58, 3.2, '#1a1420') + path('M45 -58L58 -52L44 -50Z', LIMON), `class="gb-gaga" style="animation-delay:-${gec}s"`), { s });
body += golge(108, 952, 130, 14, .32) + at(66, 912, kul('karpuz'), { s: 1.2, r: 30 }) + at(150, 918, kul('karpuz'), { s: 1.05, r: -40 }) + at(108, 846, kul('karpuz'), { s: 1.05, r: 80 }) + guvercin(1052, 976, .92, 0) + guvercin(1540, 966, 1, 1.3) + line('M1112 978h.1M1128 972h.1M1140 980h.1M1098 984h.1', '#33141a', 6);

// ---------- tekerlek izi, yuvarlanan limon ----------
body += line('M486 838C560 850 600 900 712 906M470 862C540 876 580 928 700 930', '#b9763f', 6, 'opacity=".5" stroke-dasharray="3 14"');
body += at(520, 962, g(golge(0, 17, 25, 5, .35) + g(kul('limon'), 'class="gb-limond"'), 'class="gb-limon"'));

// ---------- Tıngır ----------
const TX = 800, TY = 912;
const ekose = (x, y, w, h) => rect(x, y, w, h, 0, '#df3344') + many(Math.ceil(w / 56), i => rect(x + 10 + i * 56, y, 24, h, 0, LACI, 'opacity=".42"') + rect(x + 44 + i * 56, y, 3.6, h, 0, '#ffe9b0', 'opacity=".9"') + rect(x + 20.500 + i * 56, y, 3, h, 0, '#7fe0a0', 'opacity=".55"')) + many(Math.ceil(h / 56), i => rect(x, y + 12 + i * 56, w, 24, 0, LACI, 'opacity=".42"') + rect(x, y + 46 + i * 56, w, 3.6, 0, '#ffe9b0', 'opacity=".9"') + rect(x, y + 22.500 + i * 56, w, 3, 0, '#7fe0a0', 'opacity=".55"'));
const tekerlek = x => at(x, -44, circ(0, 0, 46, '#232a45') + g(circ(0, 0, 33, '#eef4f8') + circ(0, 0, 27, '#7f90a8') + line(many(6, i => { const a = i * Math.PI / 6; return `M${n(Math.cos(a) * 30)} ${n(Math.sin(a) * 30)}L${n(-Math.cos(a) * 30)} ${n(-Math.sin(a) * 30)}`; }), '#eef4f8', 5) + circ(0, 0, 10, LIMON) + circ(0, -20, 4, KARPUZ), 'class="gb-teker"') + `<path d="M-36 -18A40 40 0 0 1 -8 -39" fill="none" stroke="#8b9ccf" stroke-width="5" stroke-linecap="round"/>`, { s: [.84, 1] });
const pirasa = (d, x) => at(x, -334, path('M-15 40L-13 -48H13L15 40Z', 'url(#gb-prs)') + path('M-5 38V-46M5 38V-46', 'none', 'stroke="#6fb85a" stroke-width="2" opacity=".6"') + path('M-12 -44Q-26 -86 -76 -92Q-52 -62 -4 -36Z', '#2f8a48') + path('M12 -44Q30 -92 82 -84Q54 -58 4 -36Z', '#3f9a4a') + path('M-10 -42Q-30 -104 -48 -126Q-6 -104 4 -40Z', '#58b25a') + path('M10 -42Q22 -106 44 -122Q34 -70 2 -38Z', '#7cc968') + path('M-6 -40Q-8 -112 6 -136Q20 -100 8 -40Z', '#4aa654') + line('M1 -48Q0 -96 5 -118M-14 -52Q-30 -76 -50 -84', '#d8f3b0', 2.6, 'opacity=".7"'), { r: d });
const maydanoz = at(64, -314, line('M-8 34Q-6 0 -18 -30M0 34V-40M8 34Q8 4 24 -26', '#5fae4a', 6) + [[-24, -34, 17], [0, -52, 20], [27, -32, 18], [10, -28, 17], [-10, -22, 14]].map(([x, y, q], i) => path(star(x, y, q, .68, 8, i * 20), i % 2 ? '#3f9a4a' : '#2f8a48') + path(star(x - 3, y - 4, q * .55, .6, 7, i * 30), '#7cc968')).join(''));
const eldiven = circ(0, 0, 15, LIMON) + line('M-8 -9L-13 -23M0 -12V-28M8 -9L13 -22', LIMON, 9) + line('M14 0L24 -6', LIMON, 9) + path('M-14 5A15 15 0 0 0 14 5Z', '#e2930a', 'opacity=".7"') + rect(-11, 11, 22, 9, 4, '#fff');
const TG = [[-46, -224], [42, -224]];
const tgoz = ([x, y]) => at(x, y, circ(0, 0, 42, '#5a0f22') + circ(0, 0, 37, '#fff') + circ(0, 0, 37, 'url(#gb-goz)') + g(g(g(circ(8, 2, 22, '#7a4a1e') + circ(8, 2, 13.5, '#160c14') + circ(0, -8, 7.500, '#fff') + circ(16, 11, 3.6, '#fff', 'opacity=".9"'), 'class="goz" data-r="9"'), 'class="gb-bak"') + g(path('M-44 -120H44V-50Q0 -38 -44 -50Z', '#c22a3c', 'stroke="#5a0f22" stroke-width="4"'), 'class="gb-kapak"'), 'clip-path="url(#gb-cg)"'));
const tingir = () => g(g(at(0, 0,
  // metal sap
  line('M-68 -60L-76 -396Q-76 -416 -56 -416H56Q76 -416 76 -396L68 -60', '#6d7f96', 13) + line('M-71 -80L-79 -394Q-78 -410 -60 -419', '#eef4f8', 4, 'opacity=".9"') + rect(-46, -428, 92, 24, 12, LACI) + rect(-38, -425, 76, 6, 3, '#8b9ccf', 'opacity=".8"')
  // saçlar
  + g(pirasa(-20, -44) + pirasa(6, 2) + maydanoz, 'class="gb-sac"')
  // sol kol belde
  + line('M-92 -178Q-146 -172 -142 -130Q-138 -108 -104 -112', LACI, 12) + circ(-101, -112, 15, LIMON) + line('M-98 -122L-86 -116M-98 -112H-84', '#e2930a', 4)
  // gövde
  + g(ekose(-104, -290, 210, 246) + rect(-110, -290, 220, 250, 0, 'url(#gb-yan)') + rect(-110, -290, 220, 62, 0, '#3a0d1e', 'opacity=".5"') + rect(-110, -62, 220, 20, 0, '#3a0d2a', 'opacity=".3"'), 'clip-path="url(#gb-ct)"')
  // cep ve pazar listesi
  + at(34, -122, path('M-30 0L-26 -30H26L28 0Z', '#fffaf0') + line('M-18 -21H16M-18 -12H10', '#8fa3c4', 3), { r: 5 }) + path('M-70 -124H70L66 -70Q65 -60 54 -60H-54Q-65 -60 -66 -70Z', '#b9283a') + path('M-70 -124H70L69 -112H-69Z', '#ffe9b0') + line('M-60 -72Q-58 -67 -52 -67H52Q58 -67 60 -72L63 -106', '#ffb9b0', 2.6, 'stroke-dasharray="7 6" opacity=".9"') + path('M0 -78C-22 -90 -20 -106 -9 -106C-3 -106 0 -102 0 -98C0 -102 3 -106 9 -106C20 -106 22 -90 0 -78Z', LIMON)
  // fermuar ağız: çarpık gülüş
  + line('M-48 -152Q6 -128 56 -166', '#5a0f22', 15) + line('M-48 -152Q6 -128 56 -166', '#f4f8fb', 8, 'stroke-dasharray="3.500 4.500" stroke-linecap="butt"').replace('stroke-linecap="round"', '') + at(57, -166, circ(0, 0, 7, '#aebccb') + rect(-4, 3, 9, 21, 4, LIMON), { r: -18 }) + ell(-74, -168, 14, 9, '#ff9fb0', 'opacity=".9"') + ell(80, -176, 14, 9, '#ff9fb0', 'opacity=".9"')
  + TG.map(tgoz).join('')
  // kapak
  + at(0, 6, path('M-120 -256C-126 -318 -98 -330 0 -332C98 -330 126 -318 120 -256Q60 -274 0 -276Q-60 -274 -120 -256Z', '#3a0d1e', 'opacity=".45" transform="translate(0 10)"') + g(ekose(-126, -336, 252, 84) + path('M-126 -336H126V-318Q0 -336 -126 -318Z', '#fff', 'opacity=".3"') + rect(-126, -336, 252, 90, 0, 'url(#gb-yan)'), 'clip-path="url(#gb-ck)"') + line('M-119 -257Q-60 -274 0 -276Q60 -274 119 -257', '#ffe9b0', 9) + line('M-119 -254Q-60 -271 0 -273Q60 -271 119 -254', '#c98a2b', 2.6, 'opacity=".7"') + rect(-13, -300, 26, 40, 5, LACI) + rect(-17, -278, 34, 22, 6, LIMON) + rect(-9, -272, 18, 10, 3, '#8a5a10'), { r: -3 })
  // alt şasi ve tekerlekler
  + rect(-84, -56, 168, 13, 6, '#6d7f96') + rect(-80, -55, 160, 4, 2, '#eef4f8', 'opacity=".8"') + tekerlek(-80) + tekerlek(80)
  // sallanan kol
  + at(94, -182, g(line('M0 0Q36 6 48 -30', LACI, 12) + at(51, -44, eldiven, { r: 10 }), 'class="gb-kol"'))
, { r: 7 }), 'class="gb-nefes"'), 'class="gb-yuru"');
body += g(golge(806, 914, 150, 15, .42), 'class="gb-yuru"') + many(3, i => at(676, 896, circ(0, 0, 30, 'url(#gb-puf)', `class="gb-duman" style="animation-delay:-${n(i * .6)}s"`))) + at(TX, TY, tingir(), { x2: 'class="kisi"' });

// ışıkta uçan tozlar
body += many(16, () => circ(620 + r() * 360, 140 + r() * 560, 1.3 + r() * 1.7, '#fff', `class="gb-toz" style="animation-delay:-${n(r() * 9)}s"`)) + rect(0, 0, 1600, 1000, 0, 'url(#gb-kenar)');

// ---------- ışık kapanınca: satıcı uyudu, her şey bedava ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#0c1234', 'opacity=".85"');
ortu += [[60, 150], [160, 172], [260, 182], [372, 190], [480, 180], [590, 152], [860, 148], [960, 178], [1070, 190], [1200, 188], [1330, 196], [1450, 184], [1560, 156]].map(([x, y], i) => g(circ(x, y + 8, 46, 'url(#gb-amp)') + circ(x, y + 8, 8, ['#ffe9a6', '#ff9aa2', '#9cd0ff', '#a8f0dc'][i % 4]), `class="gb-yan" style="animation-delay:-${n(i * .7)}s"`)).join('');
ortu += ETIKET.map(e => etiket(e, 1)).join('') + at(BAL[3][0], BAL[3][1], glow(0, 0, 190, 'gb-neon', 'opacity=".7"') + path(star(0, 0, 122, .8, 14), '#ffe75e') + yazi(0, 23, 66, '#c81e3a', '0 ₺'), { s: BAL[3][2] });
// uyuyan satıcı
ortu += at(SX, SY, circ(-24, -26, 25, '#16393a') + circ(36, -30, 25, '#16393a') + line('M-42 -24Q-24 -10 -6 -24M18 -28Q36 -14 54 -28', '#d9ffc0', 6)) + many(3, i => at(590 + i * 10, 440 - i * 8, g(yazi(0, 0, 34 + i * 8, '#9cd0ff', 'Z'), `class="gb-zz" style="animation-delay:-${n(i * 1.2)}s"`)));
// göz kırpan karpuz
ortu += at(...PIR[GOZLU], glow(0, 0, 74, 'gb-amp', 'opacity=".8"') + kul('karpuz') + g(circ(-14, -5, 11, '#fff') + g(circ(-12, -4, 6, '#160c14') + circ(-14, -7, 2.4, '#fff'), 'class="goz" data-r="3"'), 'class="gb-goren"') + at(14, -5, g(circ(0, 0, 11, '#fff') + circ(2, 1, 6, '#160c14'), 'class="gb-kirpar"')) + path('M-12 12Q2 24 15 10Q10 26 -2 24Q-10 22 -12 12Z', '#7a1428') + ell(-24, 10, 5, 3.4, '#ff9fb0') + ell(25, 9, 5, 3.4, '#ff9fb0'));
// Tıngır'ın gözleri
ortu += at(TX, TY, g(g(g(TG.map(([x, y]) => at(x, y, circ(0, 0, 37, '#fff') + g(g(circ(6, 2, 21, '#160c14') + circ(-2, -8, 7, '#fff'), 'class="goz" data-r="9"'), 'class="gb-bak"') + path('M-38 -38H38V-25Q0 -33 -38 -25Z', '#2a1428'))).join(''), 'transform="rotate(7)"'), 'class="gb-nefes"'), 'class="gb-yuru"'));

save('gidiyorum', { defs: defs + kalip('karpuz', KARPUZK) + kalip('domates', DOMATES) + kalip('limon', LIMONK), css, body, ortu });
