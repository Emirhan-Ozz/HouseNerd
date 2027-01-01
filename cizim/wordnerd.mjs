// Çatı katı: Nerdy'nin çalışma odası. Önek: wn-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, poly, star, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
import { isikDefs, isikCss, derin, gok, bulut, sehir, huzme, iz, los, lamba, kose, yansima, ampuller, bokeh, damar, yapraklar, piril } from './isik.mjs';

const r = rng(7);
const GREEN = '#63c05f', YELLOW = '#f2c14b', GREY = '#6b7278', WOOD = '#8a5230', WALL = '#1f5a45';
const on = { [GREEN]: '#0b2a0d', [YELLOW]: '#372700', [GREY]: '#ffffff', '#fffaf0': '#2a2f2b' };

/** Harf karesi: x,y sol üst köşe */
const tile = (x, y, s, c, ch = '', x2 = '') => g(rect(x, y, s, s, s * .2, dark(c, .3)) + rect(x, y, s, s * .92, s * .2, c) + rect(x + s * .14, y + s * .05, s * .72, s * .05, s * .025, '#fff', 'opacity=".5"')
  + (ch ? text(x + s / 2, y + s * .68, s * .62, on[c] || '#fff', ch) : ''), x2);

const defs = nerdyDefs + isikDefs('wn')
  + lin('wn-duvar', [[0, '#12382f'], [.5, '#22684f'], [1, '#2f8060']]) + lin('wn-yaprak', [[0, '#7fd069'], [1, '#2f8a4a']]) + lin('wn-onkare', [[0, '#2f7d4b'], [1, '#14432f']], 'd') + lin('wn-onyap', [[0, '#2c8a55'], [1, '#0c3327']])
  + lin('wn-zemin', [[0, '#7a4526'], [1, '#b9703c']]) + lin('wn-ahsap', [[0, lite(WOOD, .16)], [1, dark(WOOD, .22)]]) + lin('wn-ahsapH', [[0, dark(WOOD, .3)], [.3, lite(WOOD, .1)], [1, dark(WOOD, .2)]], 'h')
  + rad('wn-lamba', [[0, '#ffe9a8', .95], [.35, '#ffd77a', .4], [1, '#ffd77a', 0]]) + rad('wn-isik', [[0, '#fff1c4', .55], [1, '#fff1c4', 0]])
  + lin('wn-huzme', [[0, '#ffe9b0', .5], [1, '#ffe9b0', 0]]) + rad('wn-parla', [[0, '#c9ffb8', .9], [1, '#6df05f', 0]]) + rad('wn-golge', [[.55, '#04120d', 0], [1, '#04120d', .55]], .5, .5, .72)
  + clip('wn-cam', '<path d="M1180 520V250Q1180 120 1310 120Q1440 120 1440 250V520Z"/>');

const css = `${isikCss('wn')}
.wn-yaz{animation:wn-yaz 15s linear infinite;transform-box:fill-box;transform-origin:center}
.wn-ac{animation:wn-ac 15s linear infinite;transform-box:fill-box;transform-origin:center}
.wn-kon{transform-box:fill-box;transform-origin:center;animation:wn-kon 15s linear infinite}
.wn-zafer{animation:wn-zafer 15s linear infinite}
.wn-harf{animation:wn-harf 9s linear infinite}
.wn-sayfa{animation:wn-sayfa 4.5s ease-in-out infinite;transform-origin:0 0}
.wn-goz{animation:wn-goz 6s infinite;transform-box:fill-box;transform-origin:center}
@keyframes wn-yaz{0%{opacity:0;transform:scale(.5)}1.5%{opacity:1;transform:scale(1.14)}3%,24%{opacity:1;transform:scale(1)}26%{opacity:1;transform:scaleY(0)}26.1%,100%{opacity:0;transform:scaleY(0)}}
@keyframes wn-ac{0%,26%{opacity:1;transform:scaleY(0)}28.5%,40%{transform:scaleY(1)}42%{transform:translateY(-24px) scaleY(1.04)}44.5%,95%{opacity:1;transform:translateY(0)}98%,100%{opacity:0;transform:none}}
@keyframes wn-kon{0%,42%{opacity:0;transform:translate(0,0) rotate(0)}43%{opacity:1}56%{opacity:1;transform:translate(var(--a),var(--b)) rotate(200deg)}64%,100%{opacity:0;transform:translate(var(--a),calc(var(--b) + 120px)) rotate(420deg)}}
@keyframes wn-zafer{0%,40%,96%,100%{opacity:0}45%,90%{opacity:1}}
@keyframes wn-harf{0%{transform:translate(0,0) rotate(0) scale(.25);opacity:0}8%{opacity:1}45%{transform:translate(-46px,-210px) rotate(-16deg) scale(.9)}78%{opacity:.9}100%{transform:translate(54px,-470px) rotate(18deg) scale(1.1);opacity:0}}
@keyframes wn-sayfa{0%,70%,100%{transform:scaleX(1)}85%{transform:scaleX(-1)}}
@keyframes wn-goz{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}
.wn-pervane{animation:wn-cevir 1.1s linear infinite;transform-origin:80px 6px}
.wn-nefes{animation:wn-nefes 3.2s ease-in-out infinite;transform-origin:80px 146px}
.wn-kol{animation:wn-selam 3.8s ease-in-out infinite}
.wn-kapak{animation:wn-kirp 5.2s infinite}
.wn-don{animation:wn-don 9s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.wn-sallan{animation:wn-sallan 5s ease-in-out infinite alternate;transform-origin:0 0}
.wn-toz{animation:wn-toz 9s linear infinite}
.wn-kuyruk{animation:wn-kuyruk 3s ease-in-out infinite alternate;transform-origin:0 0}
.wn-yan{animation:wn-yan 4s ease-in-out infinite alternate}
.wn-bulut{animation:wn-bulut 40s ease-in-out infinite alternate}
.zil .wn-kol{animation:wn-cal .42s ease-in-out infinite}
.zil .wn-nefes{animation:wn-zipla .5s ease-in-out infinite}
@keyframes wn-cevir{0%,100%{transform:scaleX(1)}50%{transform:scaleX(-1)}}
@keyframes wn-nefes{50%{transform:scale(1.015,.985)}}
@keyframes wn-selam{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(16deg)}80%{transform:rotate(-12deg)}}
@keyframes wn-cal{50%{transform:rotate(-28deg)}}
@keyframes wn-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes wn-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes wn-don{0%,86%,100%{transform:scaleY(1)}93%{transform:scaleY(.04)}}
@keyframes wn-sallan{from{transform:rotate(-2.2deg)}to{transform:rotate(2.2deg)}}
@keyframes wn-toz{0%{transform:translate(0,0);opacity:0}20%,70%{opacity:.8}100%{transform:translate(-60px,-150px);opacity:0}}
@keyframes wn-kuyruk{from{transform:rotate(-8deg)}to{transform:rotate(14deg)}}
@keyframes wn-yan{from{opacity:.75}to{opacity:1}}
@keyframes wn-bulut{to{transform:translateX(70px)}}
@media(prefers-reduced-motion:reduce){[class^=wn-]{animation:none!important}}`;

// ---------- duvar: harf karesi desenli kâğıt, lambri ----------
let body = rect(0, 0, 1600, 1000, 0, 'url(#wn-duvar)');
const harf = 'AÇELİMÖNPRŞTUYZKBĞ';
body += g(many(7, y => many(17, x => { const q = r(); return rect(x * 98 - 20 + (y % 2) * 49, y * 98 - 8, 74, 74, 16, '#ffffff', `opacity="${q > .8 ? .075 : .035}"`) + (q > .72 ? text(x * 98 + 17 + (y % 2) * 49, y * 98 + 45, 44, '#ffffff', harf[Math.floor(r() * harf.length)], 'opacity=".09"') : ''); })));
body += glow(790, 330, 620, 'wn-isik') + kose('wn');

// ---------- pencere: dışarısı sayfanın vaktine uyar ----------
const cami = path('M1262 520V452q0 -46 44 -56q44 10 44 56V520ZM1303 398V374h6V398ZM1238 520V392l5 -22l5 22V520ZM1364 520V392l5 -22l5 22V520Z', 'var(--sehir2,#6d3f7c)');
const disari = gok('wn', 1180, 110, 262, 420, { gunes: [1374, 236, 34] }) + g(bulut(1176, 262, 1.1, .85) + bulut(1322, 330, .8, .6), 'class="wn-bulut"') + sehir(1150, 524, 330, { tohum: 11, yuk: 150 }) + cami;
body += slab(1158, 100, 304, 448, 146, '#e9dcc0') + g(derin(1, disari), 'clip-path="url(#wn-cam)"')
  + line('M1310 122V520M1182 330H1438', '#e9dcc0', 12) + line('M1182 324H1438M1304 126V518', '#fff8e6', 3, 'opacity=".7"') + line('M1186 520V250Q1186 126 1310 126', '#8d7a55', 5, 'opacity=".4"') + slab(1136, 520, 348, 30, 8, '#f3e8cf')
  + path('M1196 300L1262 130Q1212 150 1196 210ZM1334 500L1420 230V330L1362 500Z', '#fff', 'opacity=".14"');
// pervazda kaktüs ve kedi
body += slab(1166, 484, 44, 40, 6, '#e5734d') + path('M1174 486q-4 -56 14 -56t14 56Z', '#5fae58') + line('M1188 434V482M1180 444V482M1196 444V482', '#3c7f45', 2.4) + circ(1188, 428, 7, '#ff86a8');
body += at(1392, 520, g(line('M22 -8C60 2 58 44 40 62', '#2c2438', 13), 'class="wn-kuyruk"') + path('M-44 0C-50 -46 -24 -62 0 -60C32 -58 42 -30 38 0Z', '#2c2438') + path('M-52 -62L-50 -96L-28 -84Q-16 -88 -4 -84L16 -98L20 -62Q16 -38 -16 -38Q-48 -38 -52 -62Z', '#2c2438')
  + ell(-30, -64, 6, 7, '#ffd84d') + ell(-2, -64, 6, 7, '#ffd84d') + g(ell(-30, -64, 2, 6, '#1a1420') + ell(-2, -64, 2, 6, '#1a1420'), 'class="goz" data-r="3"') + path('M-19 -54h7l-3.500 4Z', '#ff9db4') + path('M-20 0q-2 -26 10 -34q12 8 10 34Z', '#40364f'));

// ---------- kitaplık (sol) ----------
const RENK = ['#e5484d', '#f2c14b', '#3f8df0', '#63c05f', '#f48fb1', '#fffaf0', '#8b5cf6', '#ef7f45', '#2fb5a8'];
body += rect(44, 70, 372, 742, 14, '#3a1f14') + rect(60, 88, 340, 712, 6, '#53301d');
[250, 416, 582, 748].forEach((y, raf) => {
  let x = 70; const son = raf === 1 ? 250 : raf === 2 ? 300 : 392;
  while (x < son - 18) { const w = 18 + r() * 20, h = 96 + r() * 44, c = RENK[Math.floor(r() * RENK.length)], egik = r() > .9;
    body += g(rect(x, y - h, w, h, 3, c) + rect(x, y - h, w * .28, h, 3, lite(c, .3), 'opacity=".5"') + rect(x + w * .8, y - h, w * .2, h, 2, dark(c, .3), 'opacity=".6"') + rect(x, y - h + 14, w, 5, 0, dark(c, .25)) + rect(x, y - 24, w, 5, 0, dark(c, .25)), egik ? `transform="rotate(7 ${n(x)} ${y})"` : ''); x += w + (egik ? 14 : 2); }
  body += rect(56, y, 348, 18, 3, 'url(#wn-ahsap)') + rect(56, y + 18, 348, 12, 0, '#000', 'opacity=".25"');
});
body += tile(262, 352, 64, GREEN, 'N') + tile(330, 352, 64, YELLOW, 'E') + tile(296, 286, 64, '#fffaf0', 'R');
body += at(350, 582, rect(-34, -12, 68, 12, 4, '#4a2a18') + circ(0, -52, 40, '#3f8df0') + path('M-26 -78q20 10 12 26t10 22q-16 14 -28 -2t6 -46ZM10 -88q24 4 28 26q-14 10 -24 0t-4 -26ZM12 -40q16 -6 22 4q-6 14 -18 16Z', GREEN) + path('M-40 -52A40 40 0 0 0 0 -12A52 52 0 0 1 -26 -82Q-40 -70 -40 -52Z', '#1d3f86', 'opacity=".4"') + line('M-14 -96A46 46 0 0 1 14 -8', '#ffcf3d', 5) + ell(-14, -70, 10, 6, '#fff', 'opacity=".5" transform="rotate(-30 -14 -70)"'));
body += rect(30, 52, 400, 30, 8, 'url(#wn-ahsap)') + rect(44, 55, 372, 4, 2, lite(WOOD, .5), 'opacity=".6"') + rect(36, 796, 388, 30, 6, 'url(#wn-ahsap)');
// raf altı ışıkları
body += [88, 268, 434, 600].map(y => path(`M70 ${y}H390L372 ${y + 74}H88Z`, 'url(#wn-huzme)', 'opacity=".34"') + rect(74, y - 1, 312, 4, 2, '#ffe9a8', 'opacity=".8"')).join('');
// kitaplığın üstünde kupa
body += at(150, 53, path('M-26 -70H26C26 -34 14 -24 5 -21V-10H20V0H-20V-10H-5V-21C-14 -24 -26 -34 -26 -70Z', '#ffcf3d') + path('M8 -70H26C26 -34 14 -24 5 -21V-10H20V0H4C10 -30 12 -40 8 -70Z', '#e09b1f') + line('M-26 -62C-46 -62 -42 -36 -20 -36M26 -62C46 -62 42 -36 20 -36', '#ffcf3d', 6) + path(star(-2, -50, 11), '#fff6cf'), { s: .62 });
// iki yandan sarkan sarmaşık
body += line('M36 66C20 120 52 150 34 214S54 300 36 372', '#2c6e3d', 4) + yapraklar([[34, 96, -130, .62], [42, 132, 70, .7], [38, 176, -110, .74], [34, 214, 80, .66], [42, 262, -120, .6], [42, 306, 70, .56], [37, 346, -140, .5], [36, 372, 175, .5]], 'url(#wn-yaprak)', '#2a7a42')
  + line('M424 66C440 96 416 128 430 168S418 214 424 236', '#2c6e3d', 4) + yapraklar([[428, 92, 120, .56], [424, 126, -80, .62], [428, 164, 100, .6], [424, 204, -100, .5], [424, 236, 170, .48]], 'url(#wn-yaprak)', '#2a7a42');

// ---------- dev tahta (loşluktan sonra basılır: hep okunur kalsın) ----------
const onceki = body;
body = rect(470, 118, 640, 560, 34, '#000', 'opacity=".22" transform="translate(12 16)"') + rect(470, 118, 640, 560, 34, '#5b3219') + rect(476, 122, 628, 544, 30, 'url(#wn-ahsap)') + rect(496, 142, 588, 506, 18, '#17302a') + rect(496, 142, 588, 14, 7, '#000', 'opacity=".3"');
const TAHTA = [['K', 'İ', 'T', 'A', 'P'], ['Y', 'O', 'R', 'U', 'M'], ['K', 'O', 'N', 'U', 'M'], ['K', 'O', 'M', 'Ş', 'U']];
const REN = ['gxxxx', 'xgxyy', 'ggxyy', 'ggggg'];
const kar = 82, ara = 14, tx = 790 - (kar * 5 + ara * 4) / 2, ty = 160;
for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
  const px = tx + x * (kar + ara), py = ty + y * (kar + ara);
  const bos = `<rect x="${n(px)}" y="${n(py)}" width="${kar}" height="${kar}" rx="16" fill="#1f3d35" stroke="#48685d" stroke-width="4"/>`, gec = `style="animation-delay:${n(x * .38)}s"`;
  // dördüncü satır harf harf yazılır, kareler döner, doğru kelime kutlanır
  body += y < 3 ? tile(px, py, kar, { g: GREEN, y: YELLOW, x: GREY }[REN[y][x]], TAHTA[y][x]) : bos + (y === 3 ? tile(px, py, kar, '#fffaf0', TAHTA[y][x], `class="wn-yaz" opacity="0" ${gec}`) + tile(px, py, kar, GREEN, TAHTA[y][x], `class="wn-ac" ${gec}`) : '');
}
const ky = ty + 3 * (kar + ara) + kar / 2;
body += g(rect(tx - 12, ky - kar / 2 - 12, kar * 5 + ara * 4 + 24, kar + 24, 26, 'none', 'stroke="#d8ffc4" stroke-width="5" opacity=".8"') + [[tx - 14, ky - 46, 20], [tx + 486, ky - 50, 26], [tx + 250, ky - 62, 15]].map(q => piril(...q, '#f4ffe2')).join(''), 'class="wn-zafer" opacity="0"');
const konfeti = many(22, i => { const a = -2.9 + i * .125, u = 130 + r() * 190; return rect(790 + (i - 11) * 20, ky - 6, 13, 13, 3, [GREEN, YELLOW, '#fffaf0', '#f48fb1', '#3f8df0'][i % 5], `class="wn-kon" opacity="0" style="--a:${n(Math.cos(a) * u)}px;--b:${n(Math.sin(a) * u)}px;animation-delay:${n(1.5 + r() * .3)}s"`); });
body += damar(500, 120, 580, 20, '#d99a62', { tohum: 4, adet: 2, a: .5 }) + damar(500, 650, 580, 18, '#d99a62', { tohum: 9, adet: 2, a: .4 }) + line('M500 146H1080', '#fff', 2, 'opacity=".12"') + slab(700, 640, 180, 14, 5, '#a9673a') + rect(724, 630, 44, 11, 3, '#fffaf0') + rect(780, 630, 34, 11, 3, YELLOW) + rect(824, 630, 30, 11, 3, '#f48fb1');
// resim lambası
body += line('M790 118V92', '#c98a2b', 8) + path('M690 84H890L874 112H706Z', '#ffcf3d') + path('M690 84H890L886 92H694Z', '#fff0b8') + path('M706 112H874L1040 420H540Z', 'url(#wn-huzme)', 'class="wn-yan"');

const tahta = body;

// ---------- lambri ve zemin ----------
body = onceki + rect(0, 700, 1600, 126, 0, '#173f34') + many(17, i => rect(i * 98 + 8, 722, 82, 84, 8, '#1f5143') + rect(i * 98 + 8, 722, 82, 4, 2, '#3c8067', 'opacity=".7"')) + rect(0, 692, 1600, 14, 0, '#3c8067') + rect(0, 692, 1600, 4, 0, '#7cc0a0', 'opacity=".6"');
body += rect(0, 822, 1600, 178, 0, 'url(#wn-zemin)') + rect(0, 818, 1600, 12, 0, '#2a1610') + many(21, i => { const x = i * 80; return line(`M${x} 830L${n(800 + (x - 800) * 1.32)} 1000`, '#5d3219', 3, 'opacity=".55"'); }) + many(14, i => { const x = r() * 1500; const y = 850 + r() * 130; return line(`M${n(x)} ${n(y)}h${n(30 + r() * 60)}`, '#d99a62', 2.5, 'opacity=".35"'); });
// kitaplığı ve pencere altını zemine oturt
body += '<g id="wn-esya">' + rect(44, 690, 372, 136, 4, '#3a1f14') + rect(60, 700, 340, 100, 4, '#53301d');
{ let x = 70; while (x < 372) { const w = 24 + r() * 22, h = 62 + r() * 26, c = RENK[Math.floor(r() * RENK.length)]; body += rect(x, 800 - h, w, h, 3, c) + rect(x, 800 - h, w * .28, h, 3, lite(c, .3), 'opacity=".5"') + rect(x, 800 - h + 10, w, 5, 0, dark(c, .25)); x += w + 2; } }
body += rect(36, 798, 388, 34, 6, 'url(#wn-ahsap)');
// raflara dayanan merdiven
const MER = at(470, 842, line('M-58 0L-112 -640M-4 0L-58 -640', '#3a1f14', 16) + line('M-60 0L-114 -640M-6 0L-60 -640', '#c98a52', 10) + many(8, i => line(`M${n(-66 - i * 6.4)} ${-76 - i * 76}H${n(-14 - i * 6.4)}`, i % 2 ? '#b97a44' : '#d49a60', 11)) + circ(-61, 2, 9, '#2b2230') + circ(-7, 2, 9, '#2b2230'));
body += MER + '</g>';
// merdivenin tepesinde gözlüklü baykuş
body += at(392, 212, path('M-34 0C-44 -34 -36 -66 -30 -76L-16 -66Q0 -72 16 -66L30 -76C36 -66 44 -34 34 0Z', '#8a5a3c') + path('M-22 0C-28 -24 -18 -38 0 -38S28 -24 22 0Z', '#e2c49a') + line('M-10 -22q4 4 8 0M2 -22q4 4 8 0M-4 -12q4 4 8 0', '#8a5a3c', 2.4) + [-13, 13].map(x => circ(x, -50, 12, '#fff6df') + g(circ(x, -50, 5.5, '#1b1420') + circ(x - 2, -52, 1.8, '#fff'), 'class="wn-goz"') + circ(x, -50, 12, 'none', 'stroke="#ffcf3d" stroke-width="3.400"')).join('') + path('M-4 -44H4L0 -36Z', '#f2912f'));

// ---------- cila ve halı: tek bir dev harf karesi ----------
body += yansima('wn', ['wn-esya', 'wn-masa'], 832, { a: .3, sonduren: '#9a5a30' });
body += iz([[1000, 1106, 846, 690], [1122, 1228, 1024, 868]], 834, 1000);
body += ell(800, 922, 420, 62, '#000', 'opacity=".18"') + path('M470 872H1130Q1150 872 1160 886L1218 956Q1228 976 1200 976H400Q372 976 382 956L440 886Q450 872 470 872Z', '#3c8f4a') + path('M482 882H1118Q1134 882 1140 892L1186 948Q1194 962 1174 962H426Q406 962 414 948L460 892Q466 882 482 882Z', GREEN) + path('M500 890H1100L1112 902H488Z', '#fff', 'opacity=".25"')
  + many(26, i => line(`M${392 + i * 32.6} 976l-3 14`, '#fffaf0', 5));

// ---------- çalışma masası (sağ) ----------
body += shadow(1300, 846, 270, 16, .35) + '<g id="wn-masa">' + slab(1072, 646, 470, 34, 10, '#a9673a') + slab(1096, 680, 40, 164, 6, '#7f4a28') + slab(1352, 680, 168, 160, 8, '#8f5530') + slab(1368, 694, 136, 60, 6, '#a9673a') + slab(1368, 764, 136, 60, 6, '#a9673a') + circ(1436, 724, 7, '#ffcf3d') + circ(1436, 794, 7, '#ffcf3d') + damar(1090, 650, 430, 22, '#e2aa74', { tohum: 6, adet: 3, a: .5 }) + '</g>';
// lamba
body += ell(1490, 646, 40, 8, '#2b56b8') + line('M1490 642L1512 560L1450 492', '#3f8df0', 10) + circ(1512, 560, 8, '#ffcf3d') + lamba(1410, 566, 230, 'wn-lamba', 'class="wn-yan"') + path('M1462 470L1486 500L1418 548Q1396 522 1406 498Z', '#3f8df0') + path('M1462 470L1486 500L1450 525L1436 482Z', '#2b56b8') + ell(1412, 524, 13, 27, '#fff3c4', 'transform="rotate(-36 1412 524)"');
// sözlük, defter, kalemlik
body += slab(1118, 612, 150, 34, 4, '#e5484d') + rect(1124, 618, 138, 20, 2, '#fff6df') + line('M1126 624H1260M1126 631H1260', '#d9c9a4', 1.6) + slab(1130, 580, 130, 32, 4, '#3f8df0') + rect(1136, 586, 118, 18, 2, '#fff6df') + text(1194, 602, 15, '#2b56b8', 'SÖZLÜK');
body += slab(1290, 590, 48, 56, 8, '#fffaf0') + line('M1302 590L1296 540', '#ffcf3d', 8) + line('M1316 590L1320 532', '#e5484d', 8) + line('M1328 590L1342 546', '#63c05f', 8) + path('M1292 538l4 -12l5 11ZM1316 530l5 -12l4 12ZM1338 544l9 -9l1 13Z', '#f4d3a6');

// ---------- Nerdy, kitap yığınının üstünde ----------
const NX = 800, NY = 896, NS = 2.45;
body += los() + huzme('wn', [[1184, 140], [1440, 140], [1180, 1000], [640, 1000]]) + lamba(790, 380, 560, 'wn-isik') + tahta;
// solda büyülü sözlük: harfler içinden yükselip tahtaya uçar
const KIT = shadow(560, 938, 104, 12, .4) + at(560, 926, path('M-98 4Q-50 -12 0 4Q50 -12 98 4V14Q50 0 0 14Q-50 0 -98 14Z', '#b3262f') + path('M-92 -4Q-48 -26 0 -6V6Q-48 -10 -92 6Z', '#fff6df') + path('M92 -4Q48 -26 0 -6V6Q48 -10 92 6Z', '#ffe9c4') + line('M-78 -8Q-46 -20 -14 -8M-78 -2Q-46 -14 -14 -2M78 -8Q46 -20 14 -8M78 -2Q46 -14 14 -2', '#c9a878', 2.4) + g(path('M0 -6Q26 -30 74 -18V-6Q30 -18 0 4Z', '#fffdf4'), 'class="wn-sayfa"'));
body += KIT + glow(560, 900, 150, 'wn-parla', 'opacity=".5" class="wn-vs"') + [...'ABCÇDEFGĞ'].map((c, i) => at(560 + (i % 3 - 1) * 26, 902, g(tile(-22, -22, 44, [GREEN, YELLOW, '#fffaf0'][i % 3], c), `class="wn-harf" opacity="0" style="animation-delay:-${i}s"`))).join('');
body += '<g class="dk4">' + glow(NX, 700, 330, 'wn-vhale', 'opacity=".55"');
body += shadow(800, 950, 180, 16, .35) + slab(666, 894, 268, 48, 8, '#e5484d') + rect(682, 901, 246, 30, 4, '#fff6df') + line('M688 909H924M688 917H924M688 925H924', '#d9c9a4', 2) + rect(666, 894, 26, 41, 8, '#e5484d');
body += at(NX, NY, g(nerdy(), `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' }) + '</g>';

// ---------- tavandan sarkan harfler ----------
[['H', 512, 40, GREEN], ['A', 600, 62, YELLOW], ['R', 1000, 60, '#fffaf0'], ['F', 1086, 36, GREEN]].forEach(([c, x, y, k], i) => { body += at(x, -6, g(line(`M0 0V${y}`, '#0d2a22', 3) + tile(-28, y, 56, k, c), `class="wn-sallan" style="animation-delay:-${i * 1.3}s"`)); });
body += konfeti + ampuller('wn', -20, 18, 452, 30, 34, 9) + ampuller('wn', 452, 30, 1136, 24, 26, 13) + ampuller('wn', 1136, 24, 1620, 14, 36, 9);
// ışıkta uçan tozlar
body += many(16, i => circ(560 + r() * 480, 260 + r() * 480, 1.6 + r() * 2.4, '#fff3c4', `class="wn-toz" style="animation-delay:-${(r() * 9).toFixed(1)}s"`));
// yerde dağınık kareler
body += at(330, 900, tile(-36, -60, 66, YELLOW, 'Ç'), { r: -9 }) + at(414, 946, tile(-30, -52, 58, '#fffaf0', 'Ğ'), { r: 13 }) + at(1300, 938, tile(-34, -60, 66, GREEN, 'Ö'), { r: 8 });
body += rect(0, 0, 1600, 1000, 0, 'url(#wn-golge)');
// en önde: iri bir harf karesi ve saksı yaprakları
body += derin(5, at(150, 1030, rect(-120, -214, 240, 240, 46, '#0b2b20') + rect(-120, -214, 240, 226, 46, 'url(#wn-onkare)') + rect(-86, -204, 172, 10, 5, '#bfffb0', 'opacity=".4"') + text(0, -56, 150, '#0b2b20', 'W', 'opacity=".75"') + text(0, -61, 150, '#8fe38a', 'W', 'opacity=".55"'), { r: -12 })
  + at(1560, 1020, yapraklar([[0, 0, -62, 4.6], [6, 0, -34, 5.6], [10, 0, -8, 5.2], [20, 6, 18, 5], [-20, 10, -84, 3.6]], 'url(#wn-onyap)', '#0a2c22') + line('M0 0L-168 -92M6 0L-136 -212M10 0L-24 -232', '#5fc07f', 4, 'opacity=".4"')) + bokeh('wn', [[250, 760, 46, .5], [1290, 700, 60, .4], [1010, 905, 34, .5], [1480, 420, 40, .35], [420, 470, 30, .4]]));

// ---------- ışık kapanınca: boş satırda iyi geceler, Nerdy'nin gözlükleri ----------
const parlak = (x, y, s, ch) => glow(x + s / 2, y + s / 2, s * .95, 'wn-parla', 'opacity=".55"') + rect(x, y, s, s, s * .2, '#b9ff9f') + text(x + s / 2, y + s * .7, s * .62, '#123c1c', ch);
let ortu = rect(0, 0, 1600, 1000, 0, '#040b1c', 'opacity=".86"') + g(gok('wn', 1180, 110, 262, 420, { gunes: [1374, 236, 34] }) + sehir(1150, 524, 330, { tohum: 11, yuk: 150 }) + rect(1180, 110, 262, 420, 0, '#040b1c', 'opacity=".4"'), 'clip-path="url(#wn-cam)"') + line('M1310 122V520M1182 330H1438', '#12232a', 12);
ortu += [...'RÜYA♥'].map((c, x) => parlak(tx + x * (kar + ara), ty + 4 * (kar + ara), kar, c)).join('') + [...'TATLI'].map((c, x) => parlak(tx + x * (kar + ara), ty + 3 * (kar + ara), kar, c)).join('');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 38, '#0a1626') + '<circle r="39" fill="none" stroke="#c9ffb8" stroke-width="8"/>' + ell(0, 0, 23, 26, '#fff') + g(circ(0, 0, 14, '#0d1117'), 'class="goz" data-r="9"'));
ortu += gz(61) + gz(99) + g(ell(1362, 456, 6, 7, '#ffd84d') + ell(1390, 456, 6, 7, '#ffd84d')) + many(26, i => path(star(60 + r() * 1480, 20 + r() * 620, 3 + r() * 6), '#d9ffb0', `opacity="${n(.4 + r() * .6)}"`));

save('wordnerd', { defs, css, body, ortu });
