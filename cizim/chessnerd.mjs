// ChessNerd: tahtını satranç odasına kurmuş Şah Nerdy. Taşlar oyunun kendi taşlarıdır (oyunlar/chessnerd/assets/js/taslar.js). Önek: cn-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, poly, star, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
import { sembolSvg } from '../oyunlar/chessnerd/assets/js/taslar.js';

const r = rng(64), ALTIN = '#ffcf3d', KREM = '#fbf1da', MOR = '#8a63c9', AHSAP = '#7b4327', KOYU = '#2a1b4a';

// ---------- taşlar ----------
const hepsi = sembolSvg('tr').replace(/tg-([wb])"|#tg-([wb])\)/g, (m, a, b) => (a ? `cn-g${a}"` : `#cn-g${b})`)).replace(/<g class="tg-kapak".*?<\/g>/g, '').replace(/<ellipse class="tg-kork"[^>]*\/>/g, '').replace(/ class="tg-gul"/g, '');
const ic = k => new RegExp(`<symbol id="${k}" viewBox="0 0 100 100">(.*?)</symbol>`).exec(hepsi)[1];
const gecis = /<defs>(.*?)<\/defs>/.exec(hepsi)[1].replace(/#fffdf6/, '#fffdf6');
/** Ayakta duran, gözleri imleci izleyen taş: (0,0) tabanının ortası */
const tas = (k, s, r2 = 1.7) => g(ic('canli-' + k).replace(/class="tg-bak"/g, `class="goz" data-r="${r2}"`), `transform="scale(${s}) translate(-50 -90)"`);

// ---------- Şah Nerdy ----------
const TAC = path('M49 40L44 12L61 25L80 0L99 25L116 12L111 40Z', '#b81f3d') + path('M47 46L40 12L61 30L80 3L99 30L120 12L113 46Q80 35 47 46Z', ALTIN) + path('M80 3L99 30L120 12L113 46Q97 40 80 40Z', '#e09b1f', 'opacity=".55"') + path('M47 46Q80 34 113 46L111.500 53Q80 41 48.500 53Z', '#fff3c4')
  + circ(40, 11, 4.6, '#ff5a6e') + circ(80, 1, 5.4, '#53c7ff') + circ(120, 11, 4.6, '#ff5a6e') + circ(80, 32, 4.4, '#5fd68a') + circ(61, 37, 3, '#ff5a6e') + circ(99, 37, 3, '#ff5a6e') + line('M46 20L53 41', '#fff', 2.4, 'opacity=".7"');
const boya = s => s.replaceAll('wn-', 'cn-').replaceAll('#5fae58', '#b3223f').replaceAll('#93cf7b', '#ff7485').replaceAll('#f0533f', ALTIN).replaceAll('#c22f22', '#c98a1c').replaceAll('#41713f', '#5b3fa0').replaceAll('#33502f', '#5c1226');
export const KISI = boya(nerdy(TAC)), kisiDefs = boya(nerdyDefs).replaceAll('#bee2b0', '#ffacb6').replaceAll('#4c8b46', '#8f1b32').replaceAll('#346030', '#621323');

const defs = kisiDefs + gecis + ['wK', 'wP', 'wN', 'wR', 'bK', 'bQ', 'bR', 'bP', 'bB'].map(k => `<symbol id="cn-${k}" viewBox="0 0 100 100">${ic('canli-' + k).replace(/ class="tg-bak"/g, '')}</symbol>`).join('')
  + lin('cn-duvar', [[0, '#35245f'], [.6, '#4d3685'], [1, '#5c4397']]) + lin('cn-gok', [[0, '#141a4d'], [.55, '#3f3f96'], [1, '#c47bb0']]) + lin('cn-ahsap', [[0, lite(AHSAP, .2)], [1, dark(AHSAP, .25)]]) + lin('cn-altin', [[0, '#fff0b0'], [.4, ALTIN], [1, '#c98316']])
  + lin('cn-mermer', [[0, '#8f86ad'], [.4, '#5a4f78'], [1, '#2b2340']], 'd') + lin('cn-kaide', [[0, '#e8dcc4'], [.5, '#fff8e8'], [1, '#b7a587']], 'h') + rad('cn-isik', [[0, '#ffe7ae', .6], [1, '#ffe7ae', 0]]) + rad('cn-ay', [[0, '#fff6d8', .8], [1, '#fff6d8', 0]]) + rad('cn-parla', [[0, '#ffe98a', .9], [1, '#ffd23d', 0]])
  + rad('cn-golge', [[.55, '#0d0620', 0], [1, '#0d0620', .6]], .5, .5, .72) + lin('cn-huzme', [[0, '#ffe9b0', .42], [1, '#ffe9b0', 0]]) + lin('cn-yer', [[0, '#1a0f33', .55], [.35, '#1a0f33', 0]]) + clip('cn-cam', '<path d="M1176 560V270Q1176 118 1316 118Q1456 118 1456 270V560Z"/>');

const css = `
.cn-nefes{animation:cn-nefes 3.2s ease-in-out infinite;transform-origin:80px 146px}
.cn-kol{animation:cn-selam 3.8s ease-in-out infinite}
.cn-kapak{animation:cn-kirp 5.2s infinite}
.cn-hop{animation:cn-hop 7s cubic-bezier(.4,0,.3,1) infinite}
.cn-kork{animation:cn-kork 7s linear infinite;transform-box:fill-box;transform-origin:50% 90%}
.cn-mat{animation:cn-mat 7s linear infinite}
.cn-pop{animation:cn-pop 7s ease-out infinite;transform-box:fill-box;transform-origin:center}
.cn-sars{animation:cn-sars 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.cn-ibre{animation:cn-don 12s steps(12) infinite;transform-origin:0 0}
.cn-buhar{animation:cn-buhar 4s ease-in-out infinite}
.cn-sallan{animation:cn-sallan 5s ease-in-out infinite alternate;transform-origin:0 0}
.cn-toz{animation:cn-toz 9s linear infinite}
.cn-yan{animation:cn-yan 4s ease-in-out infinite alternate}
.cn-bulut{animation:cn-bulut 44s ease-in-out infinite alternate}
.cn-bayrak{animation:cn-bayrak 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:0 50%}
.zil .cn-kol{animation:cn-cal .42s ease-in-out infinite}
.zil .cn-nefes{animation:cn-zipla .5s ease-in-out infinite}
.zil .cn-sars{animation:cn-zipla .45s ease-in-out infinite}
@keyframes cn-nefes{50%{transform:scale(1.015,.985)}}
@keyframes cn-selam{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(16deg)}80%{transform:rotate(-12deg)}}
@keyframes cn-cal{50%{transform:rotate(-28deg)}}
@keyframes cn-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes cn-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes cn-hop{0%,24%{transform:translate(0,0)}31%{transform:translate(-64px,-88px)}37%,88%{transform:translate(-128px,-64px)}94%,100%{transform:translate(0,0)}}
@keyframes cn-kork{0%,38%,86%,100%{transform:rotate(0)}41%,49%,57%,65%{transform:rotate(-7deg)}45%,53%,61%,69%{transform:rotate(7deg)}73%{transform:rotate(0)}}
@keyframes cn-mat{0%,37%,88%,100%{opacity:0}41%,84%{opacity:1}}
@keyframes cn-pop{0%,38%,88%,100%{transform:scale(0)}43%{transform:scale(1.2)}46%,84%{transform:scale(1)}}
@keyframes cn-sars{0%,70%,100%{transform:rotate(0)}76%,88%{transform:rotate(-5deg)}82%,94%{transform:rotate(5deg)}}
@keyframes cn-don{to{transform:rotate(360deg)}}
@keyframes cn-buhar{0%{transform:translateY(6px);opacity:0}40%{opacity:.7}100%{transform:translateY(-26px);opacity:0}}
@keyframes cn-sallan{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
@keyframes cn-toz{0%{transform:translate(0,0);opacity:0}20%,70%{opacity:.8}100%{transform:translate(-60px,-150px);opacity:0}}
@keyframes cn-yan{from{opacity:.75}to{opacity:1}}
@keyframes cn-bulut{to{transform:translateX(80px)}}
@keyframes cn-bayrak{50%{transform:scaleX(.82) skewY(6deg)}}
@media(prefers-reduced-motion:reduce){[class^=cn-]{animation:none!important}.cn-hop{transform:translate(-128px,-64px)}}`;

// ---------- duvar kâğıdı: baklava ve küçük taçlar ----------
let body = rect(0, 0, 1600, 1000, 0, 'url(#cn-duvar)');
const tac = (x, y, s, c, x2 = '') => path(`M${n(x - 13 * s)} ${n(y + 8 * s)}L${n(x - 16 * s)} ${n(y - 8 * s)}L${n(x - 7 * s)} ${n(y)}L${n(x)} ${n(y - 13 * s)}L${n(x + 7 * s)} ${n(y)}L${n(x + 16 * s)} ${n(y - 8 * s)}L${n(x + 13 * s)} ${n(y + 8 * s)}Z`, c, x2);
body += g(many(8, y => many(18, x => { const cx = x * 94 + (y % 2) * 47, cy = y * 92 + 30; return path(`M${cx} ${cy - 46}L${cx + 47} ${cy}L${cx} ${cy + 46}L${cx - 47} ${cy}Z`, (x + y) % 3 ? 'none' : '#fff', `stroke="#fff" stroke-width="1.6" stroke-opacity=".09" fill-opacity=".035"`) + ((x * 5 + y * 3) % 4 === 0 ? tac(cx, cy + 2, .9, '#fff', 'opacity=".1"') : ''); })));
body += glow(800, 330, 640, 'cn-isik');

// ---------- pencere: gece, ay ve kaleden bir şato ----------
const KULE = (x, y, s, c) => at(x, y, path('M-22 0V-96H-32V-134H-19V-122H-8V-134H8V-122H19V-134H32V-96H22V0Z', c) + rect(-5, -78, 10, 18, 5, '#ffd27a') + rect(-5, -40, 10, 18, 5, '#ffd27a', 'opacity=".7"'), { s });
const sato = KULE(1236, 566, .92, '#2a2160') + KULE(1400, 566, .92, '#2a2160') + KULE(1316, 566, 1.32, '#201a4e') + rect(1190, 520, 252, 46, 0, '#1b1643') + many(9, i => rect(1190 + i * 29, 508, 17, 16, 0, '#1b1643')) + path('M1300 566V544Q1316 524 1332 544V566Z', '#ffd27a');
body += slab(1152, 96, 328, 494, 158, '#f0dcae') + g(rect(1176, 110, 282, 450, 0, 'url(#cn-gok)') + many(24, () => circ(1182 + r() * 270, 120 + r() * 240, .9 + r() * 1.8, '#fff', `opacity="${n(.4 + r() * .6)}"`)) + glow(1404, 212, 92, 'cn-ay') + circ(1404, 212, 34, '#fff3cf') + circ(1394, 204, 7, '#ecd9a4', 'opacity=".7"') + circ(1414, 222, 5, '#ecd9a4', 'opacity=".7"')
  + g(path('M1140 330q34 -26 66 -6q26 -28 62 -4q32 -6 42 18h-170Z', '#8f7cc9', 'opacity=".55"') + path('M1300 400q24 -18 50 -5q22 -20 46 0q22 -4 30 14h-126Z', '#8f7cc9', 'opacity=".45"'), 'class="cn-bulut"') + sato
  + g(line('M1316 392V358', '#d9c9ff', 3) + path('M1317 358H1350L1340 367L1350 376H1317Z', '#ff5a6e', 'class="cn-bayrak"')), 'clip-path="url(#cn-cam)"')
  + line('M1316 120V560M1178 352H1454', '#f0dcae', 11) + line('M1180 347H1452', '#fff8e6', 3, 'opacity=".7"') + slab(1130, 560, 372, 30, 8, '#f7e8c4') + path('M1192 330L1262 140Q1208 164 1192 230Z', '#fff', 'opacity=".13"');
// perdeler
for (const y of [1, -1]) body += at(y > 0 ? 1138 : 1494, 84, path('M0 0H70Q66 150 34 232Q20 300 26 500H-30Q-36 250 0 0Z', '#b81f3d') + path('M18 0H40Q38 150 16 236Q4 330 8 500H-10Q-12 250 18 0Z', '#8d1530', 'opacity=".8"') + path('M56 0H70Q66 150 34 232L26 226Q54 150 56 0Z', '#e2536a', 'opacity=".7"') + rect(-26, 246, 60, 15, 7, ALTIN), { s: [y, 1] });
body += slab(1080, 66, 472, 24, 12, '#c98a2b') + circ(1080, 78, 19, ALTIN) + circ(1552, 78, 19, ALTIN) + circ(1075, 72, 6, '#fff6cf') + circ(1547, 72, 6, '#fff6cf');

// ---------- dev at heykeli (sol) ----------
body += slab(52, 74, 388, 28, 8, '#c98a2b') + path('M66 102H426V640H66Z', '#2f1f57') + path('M66 102H426V122H66Z', '#1b1137', 'opacity=".6"') + path('M92 640V300Q92 146 246 146Q400 146 400 300V640Z', '#3c2a70') + path('M92 640V300Q92 146 246 146Q400 146 400 300V640Z', 'none', 'stroke="#c98a2b" stroke-width="7"') + glow(246, 330, 230, 'cn-isik', 'opacity=".85"');
const at_ = ic('klasik-bN').replace(/url\(#cn-gb\)/g, 'url(#cn-mermer)');
body += shadow(246, 632, 168, 18, .4) + at(246, 636, g(at_, 'transform="scale(4.75) translate(-50 -90)"'), { x2: 'class="cn-heykel"' });
body += slab(62, 630, 368, 36, 8, '#f0dcae') + rect(84, 664, 324, 176, 0, 'url(#cn-kaide)') + many(7, i => rect(100 + i * 44, 678, 18, 150, 9, '#a8946f', 'opacity=".38"')) + slab(62, 824, 368, 32, 8, '#e8d2a0') + slab(142, 714, 208, 64, 10, ALTIN) + text(246, 742, 20, '#5a3300', 'TEK BAŞINA') + text(246, 766, 20, '#5a3300', 'L ÇİZER');

// ---------- dev tahta: boğmaca matı ----------
const K = 64, TX = 544, TY = 128;
body += rect(TX - 38, TY - 38, 588, 588, 26, '#000', 'opacity=".28" transform="translate(12 18)"') + rect(TX - 38, TY - 38, 588, 588, 26, '#4a2413') + rect(TX - 33, TY - 34, 578, 574, 22, 'url(#cn-ahsap)') + rect(TX - 9, TY - 9, 530, 530, 6, 'url(#cn-altin)') + rect(TX, TY, 512, 512, 0, KREM)
  + path(many(64, i => ((i % 8) + (i >> 3)) % 2 ? `M${TX + (i % 8) * K} ${TY + (i >> 3) * K}h${K}v${K}h-${K}z` : ''), MOR);
const kr = a => [TX + (a.charCodeAt(0) - 97) * K, TY + (8 - a[1]) * K], koy = (k, a, x2 = '') => { const [x, y] = kr(a); return g(`<use href="#cn-${k}" x="${x}" y="${y}" width="${K}" height="${K}"/>`, x2); };
const dolu = (a, c, x2) => { const [x, y] = kr(a); return rect(x, y, K, K, 0, c, x2); };
body += dolu('h6', ALTIN, 'opacity=".75"') + g(dolu('f7', ALTIN, 'opacity=".75"') + glow(kr('h8')[0] + 32, kr('h8')[1] + 32, 42, 'cn-kir') , 'class="cn-mat"') + line('M548 131H1052', '#fff', 3, 'opacity=".5"');
body += [['bR', 'a8'], ['bB', 'c8'], ['bR', 'g8'], ['bP', 'a7'], ['bP', 'b7'], ['bP', 'g7'], ['bP', 'h7'], ['bP', 'd6'], ['bQ', 'd4'], ['wP', 'e4'], ['wP', 'b3'], ['wP', 'a2'], ['wP', 'f2'], ['wP', 'g2'], ['wP', 'h2'], ['wR', 'e1'], ['wK', 'g1']].map(([k, a]) => koy(k, a)).join('') + koy('bK', 'h8', 'class="cn-kork"') + koy('wN', 'h6', 'class="cn-hop"');
body += at(kr('h8')[0] + 62, kr('h8')[1] - 4, g(circ(0, 0, 25, '#fff') + circ(0, 0, 21, '#e5304a') + text(0, 11, 32, '#fff', '#'), 'class="cn-pop"'));
// resim lambası
body += line('M800 90V52', '#c98a2b', 8) + path('M694 44H906L888 74H712Z', ALTIN) + path('M694 44H906L902 52H698Z', '#fff0b8') + path('M712 74H888L1066 400H534Z', 'url(#cn-huzme)', 'class="cn-yan"');

// ---------- lambri ve dama taşlı zemin ----------
body += rect(430, 706, 1170, 122, 0, '#2c1c55') + many(12, i => rect(440 + i * 98, 726, 84, 82, 8, '#3a2770') + rect(440 + i * 98, 726, 84, 4, 2, '#7d63bd', 'opacity=".7"')) + rect(430, 698, 1170, 14, 0, '#6f55b0') + rect(430, 698, 1170, 4, 0, '#b6a1ea', 'opacity=".6"') + rect(0, 690, 66, 138, 0, '#2c1c55');
const UY = 540, UF = 822 - UY, yz = [1, 1.1, 1.225, 1.385, 1.64], GN = 132;
body += rect(0, 822, 1600, 178, 0, '#efe0be') + path(many(4, k => many(26, i => { const x = i - 13; if ((i + k) % 2) return ''; const y1 = UY + UF * yz[k], y2 = UY + UF * yz[k + 1]; return `M${n(800 + x * GN * yz[k])} ${n(y1)}L${n(800 + (x + 1) * GN * yz[k])} ${n(y1)}L${n(800 + (x + 1) * GN * yz[k + 1])} ${n(y2)}L${n(800 + x * GN * yz[k + 1])} ${n(y2)}Z`; })), '#5b3f94') + rect(0, 822, 1600, 178, 0, 'url(#cn-yer)') + rect(0, 816, 1600, 13, 0, '#1b1036');
body += slab(62, 836, 368, 30, 8, '#d9c08a');

// ---------- masa: satranç saati, çay, defter (sağ) ----------
body += shadow(1310, 868, 250, 15, .4) + slab(1096, 664, 436, 32, 10, '#a9673a') + slab(1122, 696, 36, 168, 6, '#7f4a28') + slab(1470, 696, 36, 168, 6, '#7f4a28') + slab(1158, 706, 312, 46, 6, '#8f5530') + circ(1314, 729, 8, ALTIN);
const kadran = (x, h) => at(x, 0, circ(0, 0, 38, '#fff8e6') + circ(0, 0, 38, 'none', 'stroke="#c98a2b" stroke-width="6"') + many(12, i => { const a = i * Math.PI / 6; return line(`M${n(Math.sin(a) * 27)} ${n(-Math.cos(a) * 27)}L${n(Math.sin(a) * 31)} ${n(-Math.cos(a) * 31)}`, '#5a4a30', i % 3 ? 2 : 4); }) + line('M0 0L10 14', '#2a1b4a', 5) + (h ? g(line('M0 5V-24', '#e5304a', 3.4), 'class="cn-ibre"') : line('M0 5L-18 -14', '#e5304a', 3.4)) + circ(0, 0, 4.5, '#2a1b4a'));
body += at(1306, 604, rect(-70, -62, 34, 16, 6, ALTIN) + rect(36, -50, 34, 10, 5, '#c98a1c') + slab(-104, -48, 208, 108, 18, '#8d2f3f') + kadran(-50, 1) + kadran(50, 0));
body += at(1450, 664, ell(0, -2, 34, 7, '#fff') + ell(0, -4, 26, 5, '#e7d9c4') + path('M-17 -56H17Q11 -36 15 -24Q19 -8 9 -4H-9Q-19 -8 -15 -24Q-11 -36 -17 -56Z', '#fff', 'opacity=".5"') + path('M-15 -47H15Q10 -34 14 -23Q17 -9 8 -6H-8Q-17 -9 -14 -23Q-10 -34 -15 -47Z', '#c4401b') + line('M-10 -44Q-7 -34 -10 -24', '#ff9a5c', 3, 'opacity=".8"') + line('M-6 -62q-8 -12 0 -22t0 -22M8 -62q-8 -12 0 -22t0 -20', '#fff', 4, 'opacity=".5" class="cn-buhar"'));
body += slab(1112, 640, 76, 24, 4, '#3f8df0') + rect(1118, 645, 66, 11, 2, '#fff6df') + slab(1118, 616, 66, 24, 4, '#63c05f') + rect(1124, 621, 56, 11, 2, '#fff6df') + at(1150, 616, tas('wP', .62, 2));

// ---------- yerdeki meraklı taşlar ----------
const dur = (k, x, y, s, d) => shadow(x, y - 1, 34 * s, 5.5 * s, .35) + at(x, y, g(tas(k, s), `class="cn-sars" style="animation-delay:-${d}s"`));
body += dur('bP', 520, 892, 1.55, 1.2) + dur('wR', 446, 934, 1.95, 2.6) + dur('wP', 1106, 900, 1.6, .4) + dur('bB', 1200, 944, 2, 2);

// ---------- Şah Nerdy, minderinin üstünde ----------
const NX = 800, NY = 902, NS = 2.32;
body += shadow(800, 966, 204, 17, .4) + path('M626 912Q604 936 628 960Q800 978 972 960Q996 936 974 912Q800 886 626 912Z', '#8d1530') + path('M632 906Q800 880 968 906Q984 926 966 946Q800 962 634 946Q616 926 632 906Z', '#c92a49') + path('M650 906Q800 886 950 906Q800 898 650 906Z', '#ff8b9d', 'opacity=".7"') + [[620, 916], [980, 916], [628, 962], [972, 962]].map(([x, y]) => circ(x, y, 9, ALTIN) + line(`M${x} ${y + 6}v18M${x - 5} ${y + 6}l-3 16M${x + 5} ${y + 6}l3 16`, ALTIN, 3)).join('');
body += at(NX, NY, g(KISI, `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' });

// tavandan sarkan küçük taşlar ve ışıkta uçan tozlar
[['wN', 470, 34], ['bQ', 1066, 0]].slice(0, 1).forEach(([k, x, y], i) => { body += at(x, -8, g(line(`M0 0V${y}`, '#1b1036', 3) + g(ic('canli-' + k).replace(/class="tg-bak"/g, ''), `transform="translate(-34 ${y - 6}) scale(.68)"`), `class="cn-sallan" style="animation-delay:-${i * 1.6}s"`)); });
body += many(15, () => circ(560 + r() * 480, 240 + r() * 480, 1.6 + r() * 2.4, '#fff3c4', `class="cn-toz" style="animation-delay:-${n(r() * 9)}s"`)) + rect(0, 0, 1600, 1000, 0, 'url(#cn-golge)');

// ---------- ışık kapanınca: tahtada at takımyıldızı, heykelin gözü açılır ----------
const Y = [[3.1, 7.2], [5.9, 7.2], [6.3, 4.4], [5.6, 2], [4.3, .95], [3.6, 1.5], [2.7, 2.6], [1.3, 3.9], [1.6, 4.7], [2.6, 4.4], [3.9, 3.9], [3.2, 5.6]].map(([x, y]) => [TX + x * K, TY + y * K]);
let ortu = rect(0, 0, 1600, 1000, 0, '#070318', 'opacity=".87"') + g(rect(1176, 110, 282, 450, 0, 'url(#cn-gok)', 'opacity=".6"') + glow(1404, 212, 92, 'cn-ay') + circ(1404, 212, 34, '#fff3cf') + sato, 'clip-path="url(#cn-cam)"') + line('M1316 120V560M1178 352H1454', '#1c1434', 11);
ortu += path(poly(Y), '#8fb8ff', 'fill-opacity=".1" stroke="#a9c8ff" stroke-width="2.600" stroke-dasharray="2 9" stroke-linecap="round"') + Y.map(([x, y], i) => glow(x, y, 24 + (i % 3) * 7, 'cn-parla') + path(star(x, y, 10 + (i % 3) * 3, .32, 4), '#fff6cf')).join('') + glow(TX + 4.15 * K, TY + 2.35 * K, 36, 'cn-parla') + path(star(TX + 4.15 * K, TY + 2.35 * K, 17, .32, 4), '#fff') + text(800, TY + 8 * K - 12, 23, '#bcd2ff', 'At takımyıldızı');
ortu += many(26, () => circ(TX + 8 + r() * 496, TY + 8 + r() * 470, 1 + r() * 1.7, '#dbe6ff', `opacity="${n(.4 + r() * .5)}"`)) + at(246, 636, g(circ(43, 31, 7, '#ffe98a') + g(circ(43, 31, 3.4, '#1b0f2c'), 'class="goz" data-r="2.5"'), 'transform="scale(4.75) translate(-50 -90)"') + glow(-33, -280, 60, 'cn-parla', 'opacity=".5"'));
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 37, '#150a2a') + '<circle r="38" fill="none" stroke="#ffd98a" stroke-width="8"/>' + ell(0, 0, 22, 25, '#fff') + g(circ(0, 0, 13, '#0d1117'), 'class="goz" data-r="9"'));
ortu += gz(61) + gz(99) + [[520, 892, 1.55, 'P'], [1106, 900, 1.6, 'P'], [446, 934, 1.95, 'R'], [1200, 944, 2, 'B']].map(([x, y, s, k]) => { const [a, b, v] = { P: [-6.5, 7, -59], R: [-8.5, 8.5, -56], B: [-8, 8, -47] }[k]; return [a, b].map(q => circ(x + q * s, y + v * s, 6 * s, '#ffe98a') + circ(x + q * s, y + v * s, 2.7 * s, '#1b0f2c')).join(''); }).join('');

save('chessnerd', { defs: defs + rad('cn-kir', [[0, '#ff2d3d', .95], [.55, '#ff2d3d', .55], [1, '#ff2d3d', 0]]), css, body, ortu });
