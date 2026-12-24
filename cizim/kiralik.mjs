// Boş daire: bir sonraki oyunu bekliyor. Önek: kr-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, lin, rad, glow, shadow, dark, lite, slab } from './lib.mjs';
const r = rng(21);
const css = `
.kr-ampul{animation:kr-sallan 4.4s ease-in-out infinite alternate;transform-origin:800px 0}
.kr-isik{animation:kr-isik 6s infinite}
.kr-tabela{animation:kr-sallan2 5s ease-in-out infinite alternate;transform-origin:1240px 150px}
.kr-bas{animation:kr-bas 3.4s ease-in-out infinite;transform-origin:6px -96px}
.kr-damla{animation:kr-damla 4s ease-in infinite}
.zil .kr-govde{animation:kr-hop .36s ease-in-out infinite}
.zil .kr-kanat{animation:kr-cirp .18s ease-in-out infinite alternate;transform-origin:-30px -70px}
@keyframes kr-sallan{from{transform:rotate(-2.5deg)}to{transform:rotate(2.500deg)}}
@keyframes kr-sallan2{from{transform:rotate(-1.500deg)}to{transform:rotate(2deg)}}
@keyframes kr-isik{0%,88%,92%,96%,100%{opacity:1}90%,94%{opacity:.45}}
@keyframes kr-bas{0%,50%,100%{transform:rotate(0)}58%,80%{transform:rotate(-14deg)}}
@keyframes kr-damla{0%,60%{transform:translateY(0);opacity:1}85%{transform:translateY(46px);opacity:1}90%,100%{transform:translateY(46px);opacity:0}}
@keyframes kr-hop{50%{transform:translateY(-46px)}}
@keyframes kr-cirp{to{transform:rotate(-46deg)}}
@media(prefers-reduced-motion:reduce){[class^=kr-]{animation:none!important}}`;
const defs = lin('kr-duvar', [[0, '#c9c2b2'], [1, '#e6dfcf']]) + lin('kr-zemin', [[0, '#a98c6b'], [1, '#d3b48c']]) + rad('kr-hale', [[0, '#fff0b8', .95], [.4, '#ffe39a', .38], [1, '#ffe39a', 0]]) + lin('kr-gok', [[0, '#7fc4e8'], [1, '#e4f4f8']])
  + rad('kr-koyu', [[.5, '#2b2014', 0], [1, '#2b2014', .45]], .5, .5, .72) + '<clipPath id="kr-cam"><rect x="1090" y="150" width="300" height="330" rx="6"/></clipPath>';

let b = rect(0, 0, 1600, 1000, 0, 'url(#kr-duvar)');
// eski duvar kâğıdından kalan parça ve sökülen köşesi
b += path('M0 0H560Q540 120 470 180Q520 300 420 380Q440 520 330 560Q300 700 210 720L190 822H0Z', '#8fb9a8') + many(60, i => { const x = (i % 10) * 58 + (Math.floor(i / 10) % 2) * 29, y = Math.floor(i / 10) * 120 + 40; return x + y * .55 < 530 ? g(circ(0, -9, 8, '#e5734d') + circ(9, 0, 8, '#e5734d') + circ(0, 9, 8, '#e5734d') + circ(-9, 0, 8, '#e5734d') + circ(0, 0, 6, '#ffcf3d') + line('M0 18q4 16 -4 30', '#3f7f6c', 4), `transform="translate(${x} ${y})"`) : ''; })
  + path('M470 180Q520 200 560 260Q500 270 455 330Q470 250 470 180Z', '#f3ead6') + path('M330 560Q390 560 420 610Q360 620 318 660Q330 610 330 560Z', '#f3ead6') + path('M470 180Q490 230 455 330Q470 250 470 180Z', '#00000018');
// tablodan kalan iz, çivi ve çatlak
b += rect(600, 190, 190, 240, 4, '#efe9db') + rect(600, 190, 190, 240, 4, 'none', 'stroke="#b8b09e" stroke-width="3" opacity=".6"') + circ(695, 176, 6, '#6b6358') + line('M930 0l-18 60 26 44 -30 70 18 40', '#a39a87', 4);
// pencere ve KİRALIK tabelası
b += '<g transform="translate(-150 0)">';
b += slab(1066, 126, 348, 384, 12, '#fffaf0') + g(rect(1090, 150, 300, 330, 0, 'url(#kr-gok)') + path('M1090 420q60 -50 120 -20q50 -40 110 0q40 -20 80 10v80h-310Z', '#fff', 'opacity=".85"') + many(6, i => rect(1096 + i * 52, 410 + (i * 37 % 40), 44, 110, 3, ['#e8a598', '#c9b2dd', '#f1cf8a'][i % 3], 'opacity=".85"')), 'clip-path="url(#kr-cam)"') + line('M1240 150V480M1090 318H1390', '#fffaf0', 12) + slab(1044, 498, 392, 28, 6, '#fffaf0');
b += g(line('M1150 236L1240 150L1330 236', '#7a6a4c', 4) + slab(1112, 232, 256, 104, 10, '#e5484d') + text(1240, 300, 50, '#fff', 'KİRALIK') + line('M1140 316H1340', '#fff', 3, 'opacity=".5"'), 'class="kr-tabela"');
b += '</g>';
// ampul
b += g(line('M800 0V150', '#4a4236', 6) + glow(800, 206, 300, 'kr-hale', 'class="kr-isik"') + rect(784, 146, 32, 30, 5, '#4a4236') + path('M778 200a22 24 0 1 1 44 0q0 14 -10 22h-24q-10 -8 -10 -22Z', '#fff6d6', 'transform="translate(0 -4)"') + line('M790 200l6 -10 8 10 6 -10', '#f0a72a', 3), 'class="kr-ampul"');
// zemin
b += rect(0, 812, 1600, 14, 0, '#f5efe2') + rect(0, 780, 1600, 34, 0, '#fffaf0') + rect(0, 780, 1600, 4, 0, '#fff') + rect(0, 822, 1600, 178, 0, 'url(#kr-zemin)') + many(21, i => line(`M${i * 80} 824L${n(800 + (i * 80 - 800) * 1.32)} 1000`, '#8a7050', 3, 'opacity=".5"'));
// gazete serili alan, merdiven, boya
b += '<g transform="translate(170 0)">' + path('M880 880L1240 862L1330 960L920 984Z', '#f3efe6') + path('M880 880L1050 871L1080 976L920 984Z', '#e6e0d2') + many(9, i => line(`M${900 + i * 4} ${896 + i * 9}l120 -6M${1080 + i * 4} ${886 + i * 9}l130 -7`, '#b7ae9c', 3)) + path('M1120 930q40 -24 70 0t60 6q-20 24 -64 18t-66 -24Z', '#63c05f') + '</g>';
b += '<g transform="translate(190 0)">' + line('M1010 890L1110 350M1330 890L1190 350', '#a9673a', 20) + line('M1010 890L1110 350', '#c98a52', 7) + many(6, i => line(`M${n(1020 + i * 16)} ${840 - i * 86}H${n(1316 - i * 22)}`, '#a9673a', 15) + line(`M${n(1020 + i * 16)} ${836 - i * 86}H${n(1316 - i * 22)}`, '#c98a52', 4)) + slab(1084, 330, 132, 24, 6, '#c98a52');
b += at(1150, 330, path('M-34 -50H34L28 0H-28Z', '#9aa3ad') + rect(-38, -58, 76, 14, 5, '#c9d1da') + path('M-32 -52H32V-40Q22 -40 20 -22Q14 -14 8 -26Q0 -40 -8 -32Q-32 -34 -32 -52Z', '#63c05f') + circ(12, -14, 5, '#63c05f', 'class="kr-damla"'));
b += '</g>';
// koliler
b += at(330, 880, shadow(10, 6, 190, 14, .25) + slab(-150, -170, 300, 176, 6, '#d2a064') + path('M-150 -170H150L128 -204H-128Z', '#b8854b') + rect(-22, -170, 44, 176, 0, '#ead7b0', 'opacity=".9"') + text(-82, -70, 26, '#6b4522', 'OYUN') + text(86, -70, 23, '#6b4522', 'PARÇASI')) + at(300, 678, slab(-100, -124, 200, 124, 6, '#c9945a') + path('M-100 -124L-140 -158L-30 -150L0 -124ZM100 -124L146 -152L40 -156L0 -124Z', '#dfb27a') + text(0, -46, 24, '#6b4522', 'KIRILIR') + g(rect(-40, -186, 52, 52, 10, '#46a5dc') + text(-14, -148, 34, '#fff', '?'), 'transform="rotate(-12 -14 -160)"') + circ(46, -146, 26, '#e5484d') + path('M46 -172a26 26 0 0 1 0 52Z', '#fffaf0'));
// posta güvercini, ağzında anahtar
const kus = g(line('M-14 0V-30M16 0V-30', '#e5734d', 9) + line('M-30 2h26M2 2h28', '#e5734d', 8) + g(path('M-150 -60Q-90 -120 -10 -128Q60 -130 70 -80Q74 -20 0 -18Q-80 -18 -104 -44Z', '#8d99ad') + path('M-150 -60Q-110 -70 -90 -40L-128 -34Z', '#66728a') + path('M-96 -88Q-40 -110 6 -70Q-30 -34 -84 -48Z', '#6f7c94', 'class="kr-kanat"') + g(path('M-10 -100Q-30 -230 52 -236Q120 -232 112 -164Q104 -110 62 -84Q20 -74 -10 -100Z', '#9aa7bb') + path('M-6 -118Q30 -92 82 -104Q66 -78 40 -76Q4 -78 -6 -118Z', '#5fb8a5') + path('M104 -176L146 -160L104 -146Z', '#ffb524') + line('M136 -160q14 20 6 40', '#c98a12', 4) + g(circ(0, 0, 17, 'none', 'stroke="#ffcf3d" stroke-width="9"') + line('M0 17V66M0 52H16M0 64H12', '#ffcf3d', 9), 'transform="translate(142 -104) rotate(-8)"')
  + circ(34, -182, 24, '#fff') + circ(82, -182, 22, '#fff') + g(circ(36, -180, 11, '#1a1420') + circ(82, -180, 11, '#1a1420') + circ(32, -185, 4, '#fff') + circ(78, -185, 4, '#fff'), 'class="goz" data-r="7"') + ell(22, -146, 12, 7, '#ff9db4', 'opacity=".6"') + path('M10 -232Q50 -262 104 -232L108 -214Q56 -236 6 -212Z', '#2b56b8') + path('M96 -226L142 -212L104 -208Z', '#1d3f86') + circ(54, -236, 8, '#ffcf3d'), 'class="kr-bas"'), 'class="kr-govde"'));
b += shadow(690, 926, 120, 14, .3) + at(690, 922, kus, { s: 1.12, x2: 'class="kisi"' });
b += rect(0, 0, 1600, 1000, 0, 'url(#kr-koyu)');
const o = rect(0, 0, 1600, 1000, 0, '#0a0d22', 'opacity=".86"') + g(path('M560 250h420v150h-420Z', 'none') + [['SENİN', 300], ['OYUNUN', 390], ['BURAYA', 480]].map(([s, y]) => `<text x="740" y="${y}" font-size="92" text-anchor="middle" font-weight="900" font-family="Rubik, 'Segoe UI', sans-serif" fill="none" stroke="#ffe27a" stroke-width="5" stroke-linejoin="round">${s}</text>`).join('') + line('M560 516q90 26 180 0t180 4', '#ff86a8', 7) + line('M724 560v70m-22 -24l22 26 22 -26', '#7df0d0', 8))
  + at(690, 922, circ(34, -182, 24, '#fff') + circ(82, -182, 22, '#fff') + g(circ(36, -180, 11, '#1a1420') + circ(82, -180, 11, '#1a1420'), 'class="goz" data-r="7"'), { s: 1.12 });
save('kiralik', { defs, css, body: b, ortu: o });
