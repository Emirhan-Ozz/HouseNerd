// Çatı katı: Nerdy'nin çalışma odası. Önek: wn-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, poly, star, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';

const r = rng(7);
const GREEN = '#63c05f', YELLOW = '#f2c14b', GREY = '#6b7278', WOOD = '#8a5230', WALL = '#1f5a45';
const on = { [GREEN]: '#0b2a0d', [YELLOW]: '#372700', [GREY]: '#ffffff', '#fffaf0': '#2a2f2b' };

/** Harf karesi: x,y sol üst köşe */
const tile = (x, y, s, c, ch = '', x2 = '') => g(rect(x, y, s, s, s * .2, dark(c, .3)) + rect(x, y, s, s * .92, s * .2, c) + rect(x + s * .14, y + s * .05, s * .72, s * .05, s * .025, '#fff', 'opacity=".5"')
  + (ch ? text(x + s / 2, y + s * .68, s * .62, on[c] || '#fff', ch) : ''), x2);

const defs = nerdyDefs
  + lin('wn-duvar', [[0, '#163f36'], [.55, '#23654e'], [1, '#2c7557']]) + lin('wn-gok', [[0, '#2b2a63'], [.45, '#8a4a86'], [.75, '#f08a6b'], [1, '#ffcf8a']])
  + lin('wn-zemin', [[0, '#7a4526'], [1, '#b9703c']]) + lin('wn-ahsap', [[0, lite(WOOD, .16)], [1, dark(WOOD, .22)]]) + lin('wn-ahsapH', [[0, dark(WOOD, .3)], [.3, lite(WOOD, .1)], [1, dark(WOOD, .2)]], 'h')
  + rad('wn-lamba', [[0, '#ffe9a8', .95], [.35, '#ffd77a', .4], [1, '#ffd77a', 0]]) + rad('wn-isik', [[0, '#fff1c4', .55], [1, '#fff1c4', 0]])
  + lin('wn-huzme', [[0, '#ffe9b0', .5], [1, '#ffe9b0', 0]]) + rad('wn-parla', [[0, '#c9ffb8', .9], [1, '#6df05f', 0]]) + rad('wn-golge', [[.55, '#04120d', 0], [1, '#04120d', .55]], .5, .5, .72)
  + clip('wn-cam', '<path d="M1180 520V250Q1180 120 1310 120Q1440 120 1440 250V520Z"/>');

const css = `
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
body += glow(790, 330, 620, 'wn-isik');

// ---------- pencere: akşam İstanbul'u ----------
const evler = many(13, i => { const w = 26 + r() * 30, h = 50 + r() * 110, x = 1170 + i * 21; const c = i % 2 ? '#3b2559' : '#4a2c66'; return rect(x, 520 - h, w, h, 2, c) + many(5, k => r() > .45 ? rect(x + 6 + (k % 2) * 12, 520 - h + 10 + k * 13, 6, 7, 1, '#ffd27a', 'opacity=".9"') : ''); });
body += slab(1158, 100, 304, 448, 146, '#e9dcc0') + g(rect(1180, 110, 262, 420, 0, 'url(#wn-gok)') + circ(1370, 330, 34, '#fff0c9') + circ(1370, 330, 62, '#fff0c9', 'opacity=".22"')
  + g(path('M1150 250q30 -26 62 -8q24 -28 58 -4q30 -8 40 16h-160Z', '#ffd9c7', 'opacity=".55"') + path('M1330 205q22 -18 46 -5q20 -20 42 0q20 -4 28 12h-116Z', '#ffd9c7', 'opacity=".4"'), 'class="wn-bulut"')
  + path('M1262 520V452q0 -46 44 -56q44 10 44 56V520Z', '#5a3372') + path('M1303 398V378h6V398Z', '#5a3372') + path('M1238 520V392l5 -22l5 22V520ZM1364 520V392l5 -22l5 22V520Z', '#5a3372') + evler, 'clip-path="url(#wn-cam)"')
  + line('M1310 122V520M1182 330H1438', '#e9dcc0', 12) + line('M1182 324H1438', '#fff8e6', 3, 'opacity=".7"') + slab(1136, 520, 348, 30, 8, '#f3e8cf')
  + path('M1196 300L1262 130Q1212 150 1196 210Z', '#fff', 'opacity=".14"');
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
// kitaplığın üstünde kupa
body += at(150, 53, path('M-26 -70H26C26 -34 14 -24 5 -21V-10H20V0H-20V-10H-5V-21C-14 -24 -26 -34 -26 -70Z', '#ffcf3d') + path('M8 -70H26C26 -34 14 -24 5 -21V-10H20V0H4C10 -30 12 -40 8 -70Z', '#e09b1f') + line('M-26 -62C-46 -62 -42 -36 -20 -36M26 -62C46 -62 42 -36 20 -36', '#ffcf3d', 6) + path(star(-2, -50, 11), '#fff6cf'), { s: .62 });

// ---------- dev tahta ----------
body += rect(470, 118, 640, 560, 34, '#000', 'opacity=".22" transform="translate(12 16)"') + rect(470, 118, 640, 560, 34, '#5b3219') + rect(476, 122, 628, 544, 30, 'url(#wn-ahsap)') + rect(496, 142, 588, 506, 18, '#17302a') + rect(496, 142, 588, 14, 7, '#000', 'opacity=".3"');
const TAHTA = [['K', 'İ', 'T', 'A', 'P'], ['Y', 'O', 'R', 'U', 'M'], ['K', 'O', 'N', 'U', 'M'], ['K', 'O', 'M', 'Ş', 'U']];
const REN = ['gxxxx', 'xgxyy', 'ggxyy', 'ggggg'];
const kar = 82, ara = 14, tx = 790 - (kar * 5 + ara * 4) / 2, ty = 160;
for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
  const px = tx + x * (kar + ara), py = ty + y * (kar + ara);
  body += y < 4 ? tile(px, py, kar, { g: GREEN, y: YELLOW, x: GREY }[REN[y][x]], TAHTA[y][x], y === 3 ? `class="wn-don" style="animation-delay:${(x * .18).toFixed(2)}s"` : '')
    : `<rect x="${n(px)}" y="${n(py)}" width="${kar}" height="${kar}" rx="16" fill="#1f3d35" stroke="#48685d" stroke-width="4"/>`;
}
// resim lambası
body += line('M790 118V92', '#c98a2b', 8) + path('M690 84H890L874 112H706Z', '#ffcf3d') + path('M690 84H890L886 92H694Z', '#fff0b8') + path('M706 112H874L1040 420H540Z', 'url(#wn-huzme)', 'class="wn-yan"');

// ---------- lambri ve zemin ----------
body += rect(0, 700, 1600, 126, 0, '#173f34') + many(17, i => rect(i * 98 + 8, 722, 82, 84, 8, '#1f5143') + rect(i * 98 + 8, 722, 82, 4, 2, '#3c8067', 'opacity=".7"')) + rect(0, 692, 1600, 14, 0, '#3c8067') + rect(0, 692, 1600, 4, 0, '#7cc0a0', 'opacity=".6"');
body += rect(0, 822, 1600, 178, 0, 'url(#wn-zemin)') + rect(0, 818, 1600, 12, 0, '#2a1610') + many(21, i => { const x = i * 80; return line(`M${x} 830L${n(800 + (x - 800) * 1.32)} 1000`, '#5d3219', 3, 'opacity=".55"'); }) + many(14, i => { const x = r() * 1500; const y = 850 + r() * 130; return line(`M${n(x)} ${n(y)}h${n(30 + r() * 60)}`, '#d99a62', 2.5, 'opacity=".35"'); });
// kitaplığı ve pencere altını zemine oturt
body += rect(44, 690, 372, 136, 4, '#3a1f14') + rect(60, 700, 340, 100, 4, '#53301d');
{ let x = 70; while (x < 372) { const w = 24 + r() * 22, h = 62 + r() * 26, c = RENK[Math.floor(r() * RENK.length)]; body += rect(x, 800 - h, w, h, 3, c) + rect(x, 800 - h, w * .28, h, 3, lite(c, .3), 'opacity=".5"') + rect(x, 800 - h + 10, w, 5, 0, dark(c, .25)); x += w + 2; } }
body += rect(36, 798, 388, 34, 6, 'url(#wn-ahsap)');

// ---------- halı: tek bir dev harf karesi ----------
body += ell(800, 922, 420, 62, '#000', 'opacity=".18"') + path('M470 872H1130Q1150 872 1160 886L1218 956Q1228 976 1200 976H400Q372 976 382 956L440 886Q450 872 470 872Z', '#3c8f4a') + path('M482 882H1118Q1134 882 1140 892L1186 948Q1194 962 1174 962H426Q406 962 414 948L460 892Q466 882 482 882Z', GREEN) + path('M500 890H1100L1112 902H488Z', '#fff', 'opacity=".25"')
  + many(26, i => line(`M${392 + i * 32.6} 976l-3 14`, '#fffaf0', 5));

// ---------- çalışma masası (sağ) ----------
body += shadow(1300, 846, 270, 16, .35) + slab(1072, 646, 470, 34, 10, '#a9673a') + slab(1096, 680, 40, 164, 6, '#7f4a28') + slab(1352, 680, 168, 160, 8, '#8f5530') + slab(1368, 694, 136, 60, 6, '#a9673a') + slab(1368, 764, 136, 60, 6, '#a9673a') + circ(1436, 724, 7, '#ffcf3d') + circ(1436, 794, 7, '#ffcf3d');
// lamba
body += ell(1490, 646, 40, 8, '#2b56b8') + line('M1490 642L1512 560L1450 492', '#3f8df0', 10) + circ(1512, 560, 8, '#ffcf3d') + glow(1420, 566, 170, 'wn-lamba', 'class="wn-yan"') + path('M1462 470L1486 500L1418 548Q1396 522 1406 498Z', '#3f8df0') + path('M1462 470L1486 500L1450 525L1436 482Z', '#2b56b8') + ell(1412, 524, 13, 27, '#fff3c4', 'transform="rotate(-36 1412 524)"');
// sözlük, defter, kalemlik
body += slab(1118, 612, 150, 34, 4, '#e5484d') + rect(1124, 618, 138, 20, 2, '#fff6df') + line('M1126 624H1260M1126 631H1260', '#d9c9a4', 1.6) + slab(1130, 580, 130, 32, 4, '#3f8df0') + rect(1136, 586, 118, 18, 2, '#fff6df') + text(1194, 602, 15, '#2b56b8', 'SÖZLÜK');
body += slab(1290, 590, 48, 56, 8, '#fffaf0') + line('M1302 590L1296 540', '#ffcf3d', 8) + line('M1316 590L1320 532', '#e5484d', 8) + line('M1328 590L1342 546', '#63c05f', 8) + path('M1292 538l4 -12l5 11ZM1316 530l5 -12l4 12ZM1338 544l9 -9l1 13Z', '#f4d3a6');

// ---------- Nerdy, kitap yığınının üstünde ----------
const NX = 800, NY = 896, NS = 2.45;
body += shadow(800, 950, 180, 16, .35) + slab(666, 894, 268, 48, 8, '#e5484d') + rect(682, 901, 246, 30, 4, '#fff6df') + line('M688 909H924M688 917H924M688 925H924', '#d9c9a4', 2) + rect(666, 894, 26, 41, 8, '#e5484d');
body += at(NX, NY, g(nerdy(), `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' });

// ---------- tavandan sarkan harfler ----------
[['H', 512, 40, GREEN], ['A', 600, 62, YELLOW], ['R', 1000, 60, '#fffaf0'], ['F', 1086, 36, GREEN]].forEach(([c, x, y, k], i) => { body += at(x, -6, g(line(`M0 0V${y}`, '#0d2a22', 3) + tile(-28, y, 56, k, c), `class="wn-sallan" style="animation-delay:-${i * 1.3}s"`)); });
// ışıkta uçan tozlar
body += many(16, i => circ(560 + r() * 480, 260 + r() * 480, 1.6 + r() * 2.4, '#fff3c4', `class="wn-toz" style="animation-delay:-${(r() * 9).toFixed(1)}s"`));
// yerde dağınık kareler
body += at(330, 900, tile(-36, -60, 66, YELLOW, 'Ç'), { r: -9 }) + at(414, 946, tile(-30, -52, 58, '#fffaf0', 'Ğ'), { r: 13 }) + at(1300, 938, tile(-34, -60, 66, GREEN, 'Ö'), { r: 8 });
body += rect(0, 0, 1600, 1000, 0, 'url(#wn-golge)');

// ---------- ışık kapanınca: boş satırda iyi geceler, Nerdy'nin gözlükleri ----------
const parlak = (x, y, s, ch) => glow(x + s / 2, y + s / 2, s * .95, 'wn-parla', 'opacity=".55"') + rect(x, y, s, s, s * .2, '#b9ff9f') + text(x + s / 2, y + s * .7, s * .62, '#123c1c', ch);
let ortu = rect(0, 0, 1600, 1000, 0, '#040b1c', 'opacity=".86"') + g(rect(1180, 110, 262, 420, 0, 'url(#wn-gok)', 'opacity=".55"') + evler, 'clip-path="url(#wn-cam)"') + line('M1310 122V520M1182 330H1438', '#12232a', 12);
ortu += [...'RÜYA♥'].map((c, x) => parlak(tx + x * (kar + ara), ty + 4 * (kar + ara), kar, c)).join('') + [...'TATLI'].map((c, x) => parlak(tx + x * (kar + ara), ty + 3 * (kar + ara), kar, c)).join('');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 38, '#0a1626') + '<circle r="39" fill="none" stroke="#c9ffb8" stroke-width="8"/>' + ell(0, 0, 23, 26, '#fff') + g(circ(0, 0, 14, '#0d1117'), 'class="goz" data-r="9"'));
ortu += gz(61) + gz(99) + g(ell(1362, 456, 6, 7, '#ffd84d') + ell(1390, 456, 6, 7, '#ffd84d')) + many(26, i => path(star(60 + r() * 1480, 20 + r() * 620, 3 + r() * 6), '#d9ffb0', `opacity="${n(.4 + r() * .6)}"`));

save('wordnerd', { defs, css, body, ortu });
