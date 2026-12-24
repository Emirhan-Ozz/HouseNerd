// Islıkça: Fiyu'nun vadiye açılan evi. Önek: is-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, poly, star, lin, rad, clip, glow, shadow, dark, lite, mix, slab } from './lib.mjs';

const r = rng(61);
const ORMAN = '#0F3D3E', CAY = '#5FA777', SIS = '#DCE9E2', SARI = '#F7B32B', ISLIK = '#E4572E', AHSAP = '#8b5a3a', MAVI = '#3fa9e0', KREM = '#fff6e3', KIRMIZI = '#e23b3b';

// ---------- yardımcılar ----------
/** Noktalardan geçen yumuşak eğri (Catmull-Rom -> bezier) */
const egri = p => p.map((a, i) => { if (!i) return `M${n(a[0])} ${n(a[1])}`; const o = p[i - 2] || p[i - 1], b = p[i - 1], c = p[i + 1] || a; return `C${n(b[0] + (a[0] - o[0]) / 6)} ${n(b[1] + (a[1] - o[1]) / 6)} ${n(a[0] - (c[0] - b[0]) / 6)} ${n(a[1] - (c[1] - b[1]) / 6)} ${n(a[0])} ${n(a[1])}`; }).join('');
/** Aynı eğriden örnek noktalar */
const ornekle = (p, adim) => { const s = []; for (let i = 1; i < p.length; i++) { const o = p[i - 2] || p[i - 1], b = p[i - 1], a = p[i], c = p[i + 1] || a; const k1 = [b[0] + (a[0] - o[0]) / 6, b[1] + (a[1] - o[1]) / 6], k2 = [a[0] - (c[0] - b[0]) / 6, a[1] - (c[1] - b[1]) / 6]; for (let j = 0; j < adim; j++) { const t = j / adim, u = 1 - t; s.push([0, 1].map(q => u * u * u * b[q] + 3 * u * u * t * k1[q] + 3 * u * t * t * k2[q] + t * t * t * a[q])); } } s.push(p.at(-1)); return s; };
/** Bir kez tanımla, çok kez kullan (dosya küçük kalsın) */
const kalip = (id, icerik) => `<g id="is-${id}">${icerik}</g>`;
const kul = (id, x2 = '') => `<use href="#is-${id}" ${x2}/>`;
let egriNo = 0, egriler = '';
/** Sıra sıra çay: yuvarlak uçlu noktalı çizgiler çalı dizisi olur */
const caylik = (p, sira, adim, kalin, renk, x2 = '') => g(many(sira, k => { const id = 'e' + egriNo++, w = kalin * (1 + k * .07), ara = n(w * .72); egriler += `<path id="is-${id}" d="${egri(p.map(([x, y], i) => [x, y + adim * (k + .7) * (1 + k * .07) + (i % 2 ? 4 : -4) * (k % 2)]))}"/>`;
  return `<g stroke-dasharray="0 ${ara}">` + kul(id, `stroke="${dark(renk, .26)}" stroke-width="${n(w)}" y="${n(w * .28)}"`) + kul(id, `stroke="${k % 2 ? renk : lite(renk, .08)}" stroke-width="${n(w * .92)}"`) + kul(id, `stroke="${lite(renk, .32)}" stroke-width="${n(w * .3)}" x="${n(-w * .12)}" y="${n(-w * .22)}" opacity=".55"`) + '</g>'; }), 'fill="none" stroke-linecap="round" ' + x2);
const ladin = (x, y, h, c) => kul('ladin', `transform="translate(${n(x)} ${n(y)}) scale(${n(h / 10) / 10})" fill="${c}"`);
const LADIN = '<path id="is-ladin" d="M0 -100l13 32h-5l11 28h-5l12 40h-52l12 -40h-5l11 -28h-5Z"/>';
const buhar = (x, y, a, gec) => at(x, y, circ(0, 0, a, 'url(#is-sis)', `class="is-buhar" style="animation-delay:-${n(gec)}s"`));
const sis = (x, y, rx, ry, a) => ell(x, y, rx, ry, 'url(#is-sis)', `opacity="${a}"`);

const defs = lin('is-gok', [[0, '#eef5f0'], [.5, '#fdfdf6'], [1, '#d5e7dd']]) + rad('is-sis', [[0, '#ffffff', 1], [.45, '#fbfffc', .8], [1, '#f2faf5', 0]]) + rad('is-gun', [[0, '#fffdf0', 1], [.3, '#fff7d6', .75], [1, '#fff7d6', 0]])
  + lin('is-y1', [[0, '#b9d5c8'], [1, '#deebe4']]) + lin('is-y2', [[0, '#93c0a8'], [1, '#cfe3d8']]) + lin('is-y3', [[0, '#69a986'], [1, '#a5cdb5']]) + lin('is-y4', [[0, '#3f8a66'], [1, '#2c6b57']]) + lin('is-y5', [[0, '#1f5c50'], [1, ORMAN]])
  + lin('is-ahsap', [[0, lite(AHSAP, .14)], [1, dark(AHSAP, .24)]]) + lin('is-direk', [[0, dark(AHSAP, .42)], [.25, lite(AHSAP, .1)], [.6, AHSAP], [1, dark(AHSAP, .42)]], 'h')
  + lin('is-zemin', [[0, '#c79468'], [.4, '#a8724a'], [1, '#7a4a30']]) + rad('is-isik', [[0, '#fffbe9', .75], [1, '#fffbe9', 0]]) + rad('is-ates', [[0, '#fff0a0', 1], [.4, '#ff9b3d', .9], [1, '#e4572e', 0]]) + rad('is-golge', [[.55, '#0a201d', 0], [1, '#0a201d', .5]], .5, .5, .74)
  + lin('is-g', [[0, lite(MAVI, .38)], [.45, MAVI], [1, dark(MAVI, .34)]], 'd') + rad('is-gi', [[.62, '#0b3a66', 0], [1, '#0b3a66', .38]], .42, .38, .62) + lin('is-gaga', [[0, '#ffd873'], [.5, SARI], [1, '#dc8518']]) + lin('is-sapka', [[0, '#ffdf7d'], [.5, SARI], [1, '#dd8d17']]) + rad('is-goz', [[.6, '#b9cbe0', 0], [1, '#7f9cc0', .55]], .5, .62, .6)
  + rad('is-nohut', [[0, '#fbe3ae'], [.6, '#e8bd74'], [1, '#b98243']], .38, .32, .75) + lin('is-ic', [[0, '#0b2440'], [1, '#1d5a86']]) + lin('is-cizme', [[0, '#ff6b5e'], [.5, KIRMIZI], [1, '#a81f2b']], 'h')
  + rad('is-bocek', [[0, '#fbffc2', 1], [.25, '#e3ff7a', .8], [1, '#c8ff5a', 0]]) + rad('is-ev', [[0, '#ffd98a', .85], [1, '#ffb347', 0]]) + rad('is-parla', [[0, '#ffb08f', .9], [1, '#ff6a3a', 0]]) + rad('is-fener', [[0, '#ffe7a3', .9], [.4, '#ffc861', .35], [1, '#ffc861', 0]])
  + lin('is-bakir', [[0, '#f0ad74'], [.5, '#cf7d45'], [1, '#93502a']], 'h')
  + clip('is-c4', '<path d="M640 640C760 520 860 330 1000 262C1080 224 1140 200 1230 168C1320 140 1420 96 1600 60V800H600Z"/>') + clip('is-c3', '<path d="M0 300C120 330 250 400 380 470C500 536 640 570 760 640V820H0Z"/>') + clip('is-cg', circ(0, 0, 37, '#000')) + clip('is-cn', circ(-12, 61, 43, '#000')) + clip('is-gokk', path('M262 620V236Q288 126 352 112H1248Q1312 126 1338 236V620Z', '#000')) + lin('is-gece2', [[0, '#04142b', .62], [.6, '#04142b', .4], [1, '#04142b', 0]]) + clip('is-vadi', rect(214, 0, 1172, 806, 0, '#000'));

// ---------- ıslık kurdelesi: evden bu yana, dört perdelik fan içinde ----------
const EV = [1168, 226];
/** p: perde (0 tiz .. 3 pes), x -> y. Çizgiler eve doğru sıklaşır */
const perde = (p, x) => { const t = (x - 270) / (EV[0] - 270); return (148 + p * 92) * (1 - t) + (184 + p * 26) * t; };
// Oyunun kuralı: yukarı = tiz. En tiz i (0), sonra ı/ü (1), e/ö/u (2), en pes a/o (3)
const HECE = [[372, 3, 'ÇA'], [506, 1, 'YI'], [640, 3, 'KOY'], [768, 2, 'GE'], [882, 0, 'Lİ'], [980, 3, 'YO'], [1066, 2, 'RUZ']].map(([x, p, h]) => [x, perde(p, x), h]);
const yol = ornekle([[176, 340], [272, 398], ...HECE.map(h => [h[0], h[1]]), [1124, 246], [EV[0] - 6, EV[1] + 4]], 7);
const gen = x => 3.5 + 37 * Math.pow(Math.max(0, (EV[0] - x) / (EV[0] - 176)), 1.15);
const uc = [.3, .954];
const kenar = (yon, a, b) => yol.slice(a, b + 1).map(([x, y]) => [x + yon * uc[0] * gen(x), y + yon * uc[1] * gen(x)]);
const donus = [0]; for (let i = 1; i < yol.length - 1; i++) if ((yol[i][1] - yol[i - 1][1]) * (yol[i + 1][1] - yol[i][1]) < 0) donus.push(i); donus.push(yol.length - 1);
const serit = (a, b, c) => path(poly([...kenar(-1, a, b), ...kenar(1, a, b).reverse()]), c, `stroke="${c}" stroke-width="1.2" stroke-linejoin="round"`);
const ucgen = (() => { const a = kenar(-1, 0, 0)[0], b = kenar(1, 0, 0)[0], u = Math.hypot(yol[0][0] - yol[3][0], yol[0][1] - yol[3][1]), d = [(yol[0][0] - yol[3][0]) / u, (yol[0][1] - yol[3][1]) / u], git = (p, k) => [p[0] + d[0] * k, p[1] + d[1] * k]; return path(poly([git(a, -3), git(a, 66), git(yol[0], 26), git(b, 66), git(b, -3)]), dark(ISLIK, .2)); })();
const kurdele = g(path(poly([...kenar(-1, 0, yol.length - 1), ...kenar(1, 0, yol.length - 1).reverse()]), ORMAN, 'opacity=".2" transform="translate(12 20)"') + ucgen
  + donus.slice(1).map((b, i) => serit(donus[i], b, yol[b][1] > yol[donus[i]][1] ? ISLIK : dark(ISLIK, .2))).join('')
  + line(egri(kenar(-1, 0, yol.length - 1).filter((_, i) => i % 3 === 0)), '#ffb294', 3.4, 'opacity=".85"') + line(egri(kenar(1, 0, yol.length - 1).filter((_, i) => i % 3 === 0)), dark(ISLIK, .42), 3, 'opacity=".55"')
  + many(9, i => g(circ(0, 0, 15, 'url(#is-gun)') + circ(0, 0, 5, '#fff'), `class="is-nokta" style="animation-delay:-${n(i * .8)}s"`)));
const boncuk = (i, yazi, zemin, renk, x2 = '') => { const [x, y] = HECE[i], R = [37, 34, 34, 27, 25, 23, 23][i]; return g(circ(x, y + R * .1, R, dark(ISLIK, .45), 'opacity=".5"') + circ(x, y, R, zemin) + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(R - 2)}" fill="none" stroke="${ISLIK}" stroke-width="${n(R * .11)}"/>` + text(x, y + R * .29, R * (yazi.length > 2 ? .72 : yazi === '?' ? 1.1 : .86), renk, yazi), x2); };
const noktaKare = (() => { const m = 26; return Array.from({ length: m + 1 }, (_, i) => { const [x, y] = yol[Math.round((1 - i / m) * (yol.length - 1))]; return `${n(i / m * 100)}%{transform:translate(${n(x)}px,${n(y)}px) scale(${n(.3 + gen(x) / 30)})${i === 0 || i === m ? ';opacity:0' : i === 1 || i === m - 1 ? ';opacity:1' : ''}}`; }).join(''); })();

const teleKare = Array.from({ length: 11 }, (_, i) => { const e = i / 10, t = .13 + .83 * (e * e * (3 - 2 * e)), u = 1 - t; return `${i * 10}%{transform:translate(${n(1400 * u * u + 1960 * t * u + 575 * t * t)}px,${n(484 * u * u + 1004 * t * u + 444 * t * t)}px) scale(${(1.04 - .74 * t).toFixed(2)})}`; }).join('');

const css = `
.is-nokta{animation:is-ak 7.2s linear infinite}
.is-dalga{animation:is-dalga 5s ease-in-out infinite alternate;transform-origin:${EV[0]}px ${EV[1]}px}
.is-sis1{animation:is-kay 26s ease-in-out infinite alternate}
.is-sis2{animation:is-kay2 34s ease-in-out infinite alternate}
.is-tele{animation:is-tele 21s linear infinite alternate}
.is-sepet{animation:is-sallan 2.4s ease-in-out infinite alternate}
.is-asili{animation:is-sallan 4.6s ease-in-out infinite alternate}
.is-buhar{animation:is-buhar 4s ease-out infinite}
.is-alev{animation:is-alev .9s ease-in-out infinite alternate}
.is-nefes{animation:is-nefes 3s ease-in-out infinite;transform-origin:0 -70px}
.is-kanat{animation:is-kanat 2.6s ease-in-out infinite alternate}
.is-nohut{animation:is-yuvarlan 3.8s ease-in-out infinite alternate}
.is-kapak{animation:is-kirp 4.7s infinite}
.is-kus{animation:is-kus 38s linear infinite}
.is-cirp{animation:is-cirp .5s ease-in-out infinite alternate}
.is-nota{opacity:0}
.is-bocek{animation:is-gez 7s ease-in-out infinite alternate}
.is-yanson{animation:is-yanson 2.8s ease-in-out infinite}
.karanlik .is-pen{animation:is-yak .5s ease-out backwards}
.zil .is-nefes{animation:is-sisin 1s ease-in-out infinite}
.zil .is-kanat{animation:is-cirpin .16s linear infinite alternate}
.zil .is-nohut{animation:is-zipla .17s linear infinite alternate}
.zil .is-nota{animation:is-uc 1.5s ease-out infinite}
@keyframes is-ak{${noktaKare}}
@keyframes is-dalga{from{transform:rotate(-.45deg) scaleY(.985)}to{transform:rotate(.45deg) scaleY(1.02)}}
@keyframes is-kay{from{transform:translateX(-70px)}to{transform:translateX(90px)}}
@keyframes is-kay2{from{transform:translateX(90px)}to{transform:translateX(-80px)}}
@keyframes is-tele{${teleKare}}
@keyframes is-sallan{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes is-buhar{0%{transform:translate(0,10px) scale(.5);opacity:0}30%{opacity:.8}100%{transform:translate(16px,-74px) scale(1.5);opacity:0}}
@keyframes is-alev{from{transform:scaleY(.86);opacity:.8}to{transform:scaleY(1.08);opacity:1}}
@keyframes is-nefes{50%{transform:scale(1.018,.985)}}
@keyframes is-kanat{from{transform:rotate(-7deg)}to{transform:rotate(10deg)}}
@keyframes is-cirpin{from{transform:rotate(-24deg)}to{transform:rotate(26deg)}}
@keyframes is-yuvarlan{0%,12%{transform:translateX(-14px) rotate(-34deg)}88%,100%{transform:translateX(14px) rotate(34deg)}}
@keyframes is-zipla{from{transform:translate(-13px,6px) rotate(-70deg)}to{transform:translate(12px,-20px) rotate(90deg)}}
@keyframes is-sisin{0%,100%{transform:scale(1)}18%{transform:scale(.96,1.03)}38%,80%{transform:scale(1.13,1.09)}48%,62%{transform:scale(1.11,1.12)}55%,70%{transform:scale(1.14,1.08)}}
@keyframes is-uc{0%{transform:translate(0,0) scale(.5);opacity:0}12%{opacity:1}72%{opacity:1}100%{transform:translate(260px,-190px) scale(2.3);opacity:0}}
@keyframes is-kirp{0%,93%,100%{transform:translateY(0)}96.5%{transform:translateY(92px)}}
@keyframes is-kus{from{transform:translate(300px,190px)}to{transform:translate(1400px,90px)}}
@keyframes is-cirp{from{transform:scaleY(1)}to{transform:scaleY(-.3)}}
@keyframes is-gez{0%{transform:translate(0,0)}35%{transform:translate(26px,-30px)}70%{transform:translate(-18px,-46px)}100%{transform:translate(20px,-12px)}}
@keyframes is-yanson{0%,100%{opacity:1}50%{opacity:.15}}
@keyframes is-yak{from{opacity:0}}
@media(prefers-reduced-motion:reduce){[class^=is-]{animation:none!important}.is-nokta{opacity:0}.is-tele{transform:translate(1180px,489px) scale(.86)}}`;

// ---------- vadi ----------
const S4 = [[640, 640], [760, 528], [880, 356], [1000, 262], [1115, 214], [1230, 168], [1400, 108], [1600, 60]];
const S3 = [[0, 300], [130, 336], [260, 404], [380, 470], [500, 530], [640, 582], [760, 640]];
/** Uzaktaki ev: tek pencere, taş alt kat, kiremit çatı */
const evCiz = (s, duvar = '#fbf3df') => rect(-22, -8, 44, 9, 2, '#8d9a92') + rect(-20, -34, 40, 27, 2, duvar) + rect(-20, -34, 40, 5, 0, '#000', 'opacity=".14"') + path('M-28 -32L-15 -52H15L28 -32Z', '#b9483a') + path('M-28 -32L-15 -52H-6L-14 -32Z', '#d9674f') + rect(8, -60, 7, 12, 1, '#7d4a38') + (s ? rect(-15, -27, 15, 15, 2, '#5d3b28') + rect(-13, -25, 11, 11, 1, '#ffe3a0') + rect(6, -26, 10, 18, 1, '#5d3b28') : rect(-6, -26, 12, 11, 1, '#5b7a72'));
const EV0 = kalip('ev0', evCiz(0)), ev = () => kul('ev0');
// Öbür evler: gündüz siste silik, gece pencereleri yanar [x, y, ölçek]
const EVLER = [[392, 262, .5], [426, 240, .5], [546, 372, .55], [706, 244, .42], [848, 306, .5], [964, 180, .4], [300, 214, .44], [720, 408, .62], [905, 418, .8], [1034, 376, .7], [1290, 254, .8], [1062, 470, .95], [1236, 392, .92], [1330, 356, .86], [330, 520, 1.05], [452, 588, 1.1], [622, 556, .85], [1160, 560, 1.15], [1312, 520, 1.1], [735, 470, .7], [960, 560, 1]];

let v = rect(0, 0, 1600, 820, 0, 'url(#is-gok)') + glow(640, 164, 330, 'is-gun') + circ(640, 164, 44, '#fffef6', 'opacity=".95"')
  + path('M0 250C90 210 170 216 250 170C330 128 400 170 470 214C560 262 640 206 720 160C800 118 880 150 960 120C1060 84 1150 40 1240 70C1340 100 1480 30 1600 50V520H0Z', 'url(#is-y1)')
  + g(sis(400, 290, 420, 60, .9) + sis(1000, 250, 380, 50, .7), 'class="is-sis1"')
  + path('M0 330C100 290 200 236 300 246C400 256 460 320 560 336C660 350 720 282 800 280C900 278 980 330 1080 340C1200 350 1400 300 1600 260V640H0Z', 'url(#is-y2)') + caylik([[180, 262], [300, 250], [430, 300], [560, 340], [700, 300], [800, 284], [930, 306]], 4, 20, 8, '#8fbfa5', 'opacity=".6"')
  + EVLER.slice(0, 8).map(([x, y, s]) => at(x, y, ev(), { s, x2: 'opacity=".62"' })).join('')
  + g(sis(700, 420, 520, 74, .95) + sis(240, 390, 300, 56, .8), 'class="is-sis2"');
// karşı yamaç (sağ, büyük)
v += path('M640 640C760 520 860 330 1000 262C1080 224 1140 200 1230 168C1320 140 1420 96 1600 60V800H600Z', 'url(#is-y3)') + g(caylik(S4, 13, 30, 15, '#5FA777') + path('M1168 226C1150 300 1220 330 1190 400C1166 460 1090 480 1060 560', 'none', 'stroke="#d9cfae" stroke-width="9" stroke-linecap="round" opacity=".85"'), 'clip-path="url(#is-c4)"')
  + many(9, i => ladin(1240 + i * 24 + r() * 8, 170 - i * 9 + r() * 10, 46 + r() * 26, mix('#3f8a66', '#dcebe3', .25))) + EVLER.slice(8, 14).map(([x, y, s]) => at(x, y, ev(), { s, x2: 'opacity=".9"' })).join('')
  + ell(1190, 234, 62, 13, '#3c7f5c') + at(1188, 236, evCiz(1), { s: 1.5 }) + many(3, i => buhar(1206, 144, 13, i * 1.3));
v += g(sis(1000, 560, 480, 80, .85) + sis(1350, 470, 300, 50, .6), 'class="is-sis1"');
// bizim yamaç (sol)
v += path('M0 300C120 330 250 400 380 470C500 536 640 570 760 640V820H0Z', 'url(#is-y4)') + g(caylik(S3, 9, 36, 22, '#3f8f66'), 'clip-path="url(#is-c3)"') + EVLER.slice(14, 17).map(([x, y, s]) => at(x, y, ev(), { s })).join('')
  + g(sis(520, 640, 420, 62, .8) + sis(1220, 640, 420, 58, .75), 'class="is-sis2"');
// dört perde çizgisi
v += [0, 1, 2, 3].map(p => line(`M262 ${n(perde(p, 262))}L1130 ${n(perde(p, 1130))}`, ORMAN, 3, 'opacity=".5" stroke-dasharray="1 9"')).join('');
// en yakın orman
v += path('M200 800V690C330 650 460 690 600 706C760 724 900 690 1040 668C1180 646 1300 660 1400 640V810H200Z', 'url(#is-y5)') + many(30, i => { const x = 214 + i * 41 + r() * 16; return ladin(x, 752 + r() * 30, 92 + r() * 66, i % 2 ? '#1a5148' : '#154643'); });
// teleferik
const tele = g(line('M0 0V26', '#3b2a22', 5) + rect(-20, -8, 40, 12, 6, '#33413f') + circ(-11, -4, 7, '#8a9794') + circ(11, -4, 7, '#8a9794') + g(line('M0 22L-36 48M0 22L36 48', '#3b2a22', 4) + path('M-20 46q4 -20 20 -18q16 -4 22 18Z', '#5FA777') + circ(-8, 38, 9, '#7cc48f') + circ(10, 36, 10, '#6bb680') + slab(-42, 46, 84, 46, 7, '#d8573a') + rect(-36, 60, 72, 5, 2, '#fff6e3', 'opacity=".85"') + text(0, 82, 15, KREM, 'ÇAY'), 'class="is-sepet"'), 'class="is-tele"');
v += line('M560 566L574 446M590 566L576 446M565 520H586M562 546H589', '#5d3b28', 5) + circ(575, 446, 9, '#33413f') + circ(575, 446, 4, '#8a9794') + line('M1400 484Q980 502 575 444', '#2b3b39', 3.4) + tele;
v += g(g(path('M0 0Q-10 -13 -24 -7Q-10 -6 0 4Q10 -6 24 -7Q10 -13 0 0Z', '#4a6a66'), 'class="is-cirp"') + at(38, 18, g(path('M0 0Q-10 -13 -24 -7Q-10 -6 0 4Q10 -6 24 -7Q10 -13 0 0Z', '#4a6a66'), 'class="is-cirp"'), { s: .7 }), 'class="is-kus"');

let body = g(v, 'clip-path="url(#is-vadi)"');

// ---------- ev: yan duvarlar, döşeme, direkler, saçak ----------
const tahta = (x, w) => rect(x, 0, w, 820, 0, '#6f452c') + many(Math.ceil(w / 54), i => rect(x + i * 54, 0, 51, 820, 3, i % 2 ? '#7d5033' : '#855638') + rect(x + i * 54 + 3, 0, 3, 820, 0, '#b98258', 'opacity=".5"') + line(`M${x + i * 54 + 18} ${n(80 + r() * 600)}q8 40 0 90`, '#5b3722', 2.4, 'opacity=".6"'));
body += tahta(0, 216) + tahta(1384, 216);
// zemin
body += rect(0, 802, 1600, 198, 0, 'url(#is-zemin)') + rect(0, 798, 1600, 12, 0, '#3a2418') + line(many(23, i => { const x = i * 76 - 36; return `M${x} 810L${n(800 + (x - 800) * 1.4)} 1000`; }), '#6a3f27', 3, 'opacity=".6"') + line(many(22, () => { const x = r() * 1560, y = 826 + r() * 160; return `M${n(x)} ${n(y)}h${n(26 + r() * 60)}`; }), '#e2b58a', 2.4, 'opacity=".4"')
  + ell(800, 812, 640, 120, 'url(#is-isik)', 'clip-path="url(#is-yer)"');

body += many(17, i => { const x = 322 + i * 60, k = q => n(800 + (x - 800) * 1.3 + q); return path(`M${x - 19} 812h38L${k(34)} 896H${k(-34)}Z`, '#fffbe6', 'opacity=".2"'); });
// tırabzan
const KORK = (x => path(`M${x - 9} 652h18q-1 16 6 30q9 18 1 34q-8 14 -8 26q0 20 8 40h-32q8 -20 8 -40q0 -12 -8 -26q-8 -16 1 -34q7 -14 6 -30Z`, '#7f5135') + line(`M${x - 5} 656q0 14 -5 28q-7 16 1 30`, '#c69067', 3, 'opacity=".75"') + rect(x - 14, 706, 28, 7, 3, '#5f3a25'))(0), kork = x => kul('kork', `x="${x}"`);
body += many(18, i => kork(292 + i * 60)) + slab(236, 778, 1128, 24, 5, '#7a4d32') + slab(222, 624, 1156, 30, 10, '#a06a45') + rect(236, 627, 1128, 5, 2.5, '#fff3da', 'opacity=".55"');
// direkler
const direk = x => rect(x + 10, 60, 48, 760, 0, '#000', 'opacity=".12"') + rect(x, 60, 48, 750, 4, 'url(#is-direk)') + path(`M${x} 176h48v-14l12 -16v-30H${x - 12}v30l12 16Z`, '#6d432b') + rect(x < 800 ? x + 43 : x, 180, 5, 440, 2, '#ffe9c4', 'opacity=".55"') + rect(x - 8, 776, 64, 34, 5, '#5d3824') + line(`M${x + 16} 260q8 60 0 120M${x + 32} 460q-8 60 0 130`, '#4c2d1c', 3, 'opacity=".55"');
body += direk(214) + direk(1338);
// köşe payandaları
body += path('M262 104H362Q288 124 262 236Z', '#7b4d32') + path('M262 104H340Q280 124 262 204Z', '#a06a45', 'opacity=".6"') + path('M1338 104H1238Q1312 124 1338 236Z', '#6c422a');
// saçak: üst kiriş ve dantel ahşap
body += rect(0, 0, 1600, 84, 0, '#5a3622') + many(17, i => rect(i * 100 - 30, 0, 40, 60, 4, '#472a1a') + rect(i * 100 - 30, 52, 40, 8, 3, '#7c4e32')) + slab(0, 62, 1600, 34, 4, '#8b5a3a');
body += path('M0 92H1600V108' + many(40, () => 'q-5 20 -20 20q-15 0 -20 -20') + 'Z', '#a87049') + many(40, i => circ(20 + i * 40, 112, 5, '#5a3622')) + rect(0, 92, 1600, 6, 0, '#000', 'opacity=".22"');

// kurdele direğin önünden geçip odaya girer, eşyaların arkasında kalır
body += g(kurdele + HECE.map((h, i) => boncuk(i, i < 3 ? h[2] : '?', i < 3 ? '#fffaf0' : '#ffe1d2', i < 3 ? '#9c2f12' : '#d2552f')).join(''), 'class="is-dalga"');

// ---------- asılılar: mısır, biber, fener ----------
const MISIR = path('M-4 0Q-20 18 -14 44Q-10 26 0 14Q10 26 14 44Q20 18 4 0Z', '#dfe3b0') + path('M-11 16Q-14 60 0 72Q14 60 11 16Q0 6 -11 16Z', '#ffc93c') + many(4, i => line(`M-9 ${24 + i * 11}H9`, '#e09b1f', 2)) + line('M-4 14V66M4 14V66', '#e09b1f', 1.6) + path('M-14 6Q-20 30 -10 50Q-6 26 0 12Z', '#b9cf8a'), misir = a => kul('misir', a ? `transform="rotate(${a})"` : '');
const hevenk = (x, uz, k) => at(x, 100, g(line(`M0 0V${uz}`, '#d9c79a', 4) + many(k, i => at(0, uz - 44 + i * 26 - k * 8, misir(i % 2 ? 24 : -24))) + at(0, uz + k * 14 - 34, misir(0)), `class="is-asili" style="animation-delay:-${n(x / 170)}s"`));
body += hevenk(1262, 40, 3) + hevenk(1312, 62, 4) + at(476, 96, g(line('M0 0V70', '#d9c79a', 3) + many(7, i => path('M0 0q12 6 8 26q-3 12 -10 16q2 -12 -2 -22q-4 -14 4 -20Z', i % 2 ? '#d93a34' : '#f0574a', `transform="translate(0 ${8 + i * 9}) rotate(${i % 2 ? -46 : 46})"`)), 'class="is-asili"'), { s: .8 });
const fener = yanik => line('M0 0V34', '#2b2320', 4) + `<path d="M-22 62Q0 6 22 62" fill="none" stroke="#2b2320" stroke-width="4"/>` + path('M-17 50h34l-6 -14h-22Z', '#c9502f') + rect(-19, 50, 38, 8, 3, '#8f3320') + rect(-16, 58, 32, 44, 6, yanik ? '#ffe9a6' : '#d5e6df', yanik ? '' : 'opacity=".85"') + path('M0 68q9 12 0 24q-9 -12 0 -24Z', yanik ? '#ff8f2e' : '#8fa39b') + line('M-11 62V96', '#fff', 3, 'opacity=".8"') + path('M-19 102h38l5 14h-48Z', '#c9502f') + rect(-24, 114, 48, 7, 3, '#8f3320');
body += line('M1338 236H1366M1338 262L1362 238', '#2b2320', 6) + at(1364, 236, g(fener(0), 'class="is-asili" style="animation-delay:-2s"'), { s: .95 });

// ---------- sol duvar: raf, kemençe ----------
body += rect(16, 300, 176, 14, 4, 'url(#is-ahsap)') + rect(22, 314, 164, 8, 0, '#000', 'opacity=".25"') + slab(28, 232, 40, 68, 8, '#e9c98a') + rect(34, 252, 28, 24, 3, '#fff6e3') + text(48, 267, 7, '#7a4a30', 'FINDIK') + slab(76, 246, 36, 54, 7, '#6fb886') + rect(80, 262, 28, 20, 3, '#fff6e3') + text(94, 277, 11, '#2c6b57', 'ÇAY') + slab(120, 238, 38, 62, 8, '#f4f0e2') + text(139, 278, 12, '#7f9cc0', 'TUZ') + path('M166 300l3 -40h14l3 40Z', '#e4572e')
  + at(100, 470, path('M-15 -100h30v24l-6 8v60h-18v-60l-6 -8Z', '#5a2f1a') + circ(-21, -90, 5, '#f0d9a8') + circ(21, -90, 5, '#f0d9a8') + circ(0, -110, 9, '#5a2f1a') + path('M-20 -34Q-28 -20 -28 20V104Q-28 120 0 120Q28 120 28 104V20Q28 -20 20 -34Q0 -44 -20 -34Z', '#c9753a') + path('M-20 -34Q-28 -20 -28 20V104Q-28 120 -12 120V-39Z', '#e69a5b', 'opacity=".7"') + line('M-12 40q-8 12 0 26M12 40q8 12 0 26', '#5a2f1a', 4) + line('M-6 -96V104M0 -96V104M6 -96V104', '#fff1cf', 1.6) + rect(-14, 72, 28, 5, 2, '#5a2f1a') + line('M52 -60Q66 20 46 110', '#5a2f1a', 5) + line('M52 -60L46 110', '#fff1cf', 2.4), { r: -7 });
// ---------- sağ duvar: kapı, yağmurluk ----------
body += rect(1428, 270, 190, 548, 8, '#3f2618') + rect(1440, 282, 180, 536, 4, '#3d7a68') + many(4, i => rect(1440 + i * 45, 282, 3, 536, 0, '#285c4e')) + rect(1440, 330, 180, 18, 0, '#2f6758') + rect(1440, 700, 180, 18, 0, '#2f6758') + rect(1440, 282, 180, 8, 0, '#7cc0a0', 'opacity=".6"') + `<circle cx="1470" cy="560" r="15" fill="none" stroke="${SARI}" stroke-width="7"/>` + circ(1470, 544, 8, '#c98a2b') + path('M1486 418q22 -28 34 -6q12 -22 34 6q4 24 -34 44q-38 -20 -34 -44Z', KIRMIZI);
body += slab(1396, 200, 200, 14, 5, '#6d432b') + circ(1520, 236, 21, '#1f4fb0') + circ(1520, 236, 14, '#fff') + circ(1520, 236, 9, '#5cc3f0') + circ(1520, 236, 4.5, '#0b1420') + line('M1520 200V216', '#d9c79a', 3);

// ---------- soba ----------
const DEMIR = '#39454c';
body += shadow(408, 868, 176, 18, .34) + rect(276, 470, 30, 140, 3, '#4b5a62') + rect(280, 470, 7, 140, 3, '#9fb2ba', 'opacity=".6"') + path('M176 432h92q38 0 38 40h-30q0 -10 -12 -10h-88Z', '#4b5a62') + line('M180 439H266q26 2 31 26', '#9fb2ba', 5, 'opacity=".6"') + rect(198, 426, 12, 42, 3, '#2a343a') + rect(270, 520, 42, 10, 4, '#2a343a')
  + path('M282 820q-14 26 -4 46h22q-4 -22 14 -46ZM534 820q14 26 4 46h-22q4 -22 -14 -46Z', '#262f35') + slab(270, 620, 276, 206, 12, DEMIR) + slab(252, 602, 312, 24, 8, '#4b5a62') + rect(262, 604, 292, 5, 2.5, '#dfeaee', 'opacity=".7"')
  + slab(286, 640, 108, 96, 10, '#2a343a') + rect(296, 652, 88, 68, 8, '#3a1408') + g(glow(340, 700, 52, 'is-ates') + path('M308 718q-4 -22 12 -34q0 12 8 14q2 -26 20 -38q-2 18 10 26q4 -6 4 -12q14 18 8 44Z', '#ff9b3d') + path('M322 718q0 -16 12 -22q2 8 8 8q2 -10 8 -16q6 16 4 30Z', '#ffe28a'), 'class="is-alev" style="transform-origin:340px 720px"') + many(4, i => rect(307 + i * 20, 650, 6, 72, 3, '#2a343a')) + circ(388, 690, 7, SARI)
  + slab(286, 746, 108, 58, 8, '#2a343a') + rect(318, 768, 44, 8, 4, '#c98a2b') + slab(408, 640, 122, 164, 10, '#2a343a') + rect(420, 656, 98, 82, 8, '#46545b') + circ(469, 696, 27, '#e8efe9') + `<path d="M449 706A22 22 0 0 1 489 706" fill="none" stroke="${ISLIK}" stroke-width="5" stroke-linecap="round"/>` + line('M469 700L479 684', '#22303a', 4) + rect(424, 758, 90, 9, 4.5, '#c98a2b') + rect(424, 758, 90, 3, 1.5, '#ffe6ae')
  + rect(262, 832, 290, 5, 2, '#000', 'opacity=".2"');
// çaydanlık
const demlik = path('M-50 0Q-62 -44 -34 -58H34Q62 -44 50 0Z', 'url(#is-bakir)') + path('M46 -36Q78 -40 84 -66L96 -62Q92 -20 50 -10Z', '#b86a38') + path('M-46 -44Q-86 -48 -84 -20Q-82 0 -50 -6', 'none', 'stroke="#3a2418" stroke-width="9" stroke-linecap="round"') + path('M-36 -52Q-46 -30 -40 -8', 'none', 'stroke="#ffe0bf" stroke-width="6" stroke-linecap="round" opacity=".75"') + rect(-36, -64, 72, 9, 4, '#8a4a26')
  + path('M-34 -64Q-42 -96 -22 -106H22Q42 -96 34 -64Z', '#fffaf0') + path('M8 -64Q20 -90 10 -106H22Q42 -96 34 -64Z', '#cfdcd6') + path('M30 -86Q50 -88 54 -106L62 -102Q60 -72 34 -72Z', '#e4e9e0') + path('M-32 -98Q-58 -100 -56 -82Q-54 -70 -34 -74', 'none', 'stroke="#3a2418" stroke-width="7" stroke-linecap="round"') + path('M-16 -88q8 -8 16 0q8 -8 16 0q-4 12 -16 18q-12 -6 -16 -18Z', ISLIK) + ell(0, -107, 24, 6, '#e4e9e0') + circ(0, -115, 7, '#3a2418');
body += at(396, 604, demlik) + many(4, i => buhar([452, 456, 486, 490][i], [494, 494, 532, 532][i], 24, i));
// tavada hamsi
body += rect(496, 596, 64, 8, 4, '#1f272c') + path('M484 586H560Q556 604 540 604H504Q488 604 484 586Z', '#1f272c') + line('M560 590L604 580', '#1f272c', 9) + many(3, i => at(502 + i * 18, 584, path('M-13 0Q0 -9 11 0L18 -6V6L11 0Q0 8 -13 0Z', '#9fc3d6') + circ(-7, -1, 1.6, '#22303a'), { r: -14 }));

// ---------- çay sepeti ve fındık çuvalı ----------
const YAPRAK = '<path d="M0 0Q10 -16 34 -14Q28 8 0 0Z"/>' + line('M3 -1Q16 -8 28 -11', '#fff', 1.6, 'opacity=".45"');
const yaprak = (x, y, a, c, s = 1) => at(x, y, kul('yaprak'), { r: a, s: n(s), x2: `fill="${c}"` });
const yesil = ['#5FA777', '#7fcb90', '#3f8f66', '#97d99f'];
body += shadow(1160, 872, 112, 16, .34) + path('M1072 690Q1160 580 1248 690Z', '#3f8f66') + many(34, i => { const a = i / 34, x = 1078 + a * 160; return yaprak(x + r() * 10, 694 - Math.sin(a * 3.1) * (22 + r() * 46), -150 + a * 130 + r() * 30, yesil[i % 4], .9 + r() * .4); })
  + path('M1066 690H1254L1216 860Q1212 872 1200 872H1120Q1108 872 1104 860Z', '#b98149') + g(many(6, k => many(10, i => { const w = 188 - k * 13, x = 1160 - w / 2 + i * w / 10, y = 704 + k * 27; return rect(x + 1, y, w / 10 - 2, 21, 5, (i + k) % 2 ? '#d8a467' : '#a26c3b'); }))) + rect(1058, 682, 204, 20, 10, '#d8a467') + rect(1064, 684, 192, 5, 2.5, '#fff0cf', 'opacity=".7"') + path('M1218 700L1254 690L1216 860Q1212 872 1200 872H1180Z', '#3a1f10', 'opacity=".18"') + line('M1094 702Q1070 770 1108 838', '#7c4e32', 9);
const FINDIK = path('M-12 2Q-12 -14 0 -18Q12 -14 12 2Q8 13 0 13Q-8 13 -12 2Z', '#c07a3e') + path('M-12 2Q-12 13 0 13Q12 13 12 2Q0 8 -12 2Z', '#ecc48f') + line('M-6 -6Q-5 -11 0 -13', '#ffe0b0', 2.4);
const findik = (x, y, s = 1, a = 0) => at(x, y, kul('findik'), { s, r: a });
body += shadow(1322, 884, 92, 14, .34) + path('M1250 742Q1236 810 1244 868Q1250 886 1320 886Q1392 886 1398 868Q1406 810 1390 742Z', '#d9bd8b') + path('M1352 742Q1372 810 1352 886Q1392 884 1398 868Q1406 810 1390 742Z', '#a98a5a', 'opacity=".6"') + line('M1262 760Q1252 810 1258 858', '#fff3d6', 5, 'opacity=".6"') + ell(1320, 742, 68, 22, '#7d5a35') + many(11, i => findik([1300, 1330, 1284, 1316, 1350, 1268, 1296, 1324, 1352, 1372, 1312][i], [716, 714, 732, 728, 732, 750, 748, 746, 749, 752, 756][i], 1.45, r() * 60 - 30)) + path('M1246 742Q1250 770 1320 770Q1390 770 1394 742Q1404 756 1396 768Q1370 790 1320 790Q1268 790 1244 768Q1238 754 1246 742Z', '#ecd4a4') + at(1320, 832, rect(-46, -20, 92, 40, 6, '#fff6e3', 'opacity=".8"') + text(0, 8, 22, '#7a4a30', 'FINDIK'), { r: -3 });

// ---------- sıra sıra çizme ----------
const cizme = (c, h = 60, w = 34) => path(`M${-w / 2} ${-h}H${w / 2}V-24Q${w * .56} -20 ${w * .95} -16Q${w * 1.22} -10 ${w * 1.2} 0H${-w / 2}Z`, c) + rect(-w / 2 - 2, -h - 3, w + 4, 10, 4, lite(c, .22)) + rect(-w / 2 - 1, -5, w * 1.74, 8, 3, dark(c, .42)) + line(`M${-w * .28} ${-h + 16}V-18`, '#fff', 4.5, 'opacity=".5"') + path(`M${w * .1} ${-h + 7}H${w / 2}V-24L${w * .1} -14Z`, '#10081f', 'opacity=".13"');
body += [[1086, '#2f8f7c', 60, 34], [1172, '#e9efe9', 50, 30], [1246, '#3f6fb5', 68, 36], [1334, KIRMIZI, 34, 22]].map(([x, c, h, w]) => shadow(x + w * .8, 958, w * 1.9, 7, .28) + at(x + w * 1.3, 948, cizme(dark(c, .12), h, w)) + at(x, 958, cizme(c, h, w))).join('') + findik(1052, 968, 1, 60) + findik(1424, 930, 1, -20) + findik(1024, 948, .9, 100);

// ---------- yer sofrası, iki bardak çay ----------
const bardak = (x, y) => at(x, y, ell(0, 0, 22, 6, '#fff') + ell(0, -1, 14, 3.4, KIRMIZI) + path('M-12 -44Q-15 -30 -8 -22Q-14 -10 -9 -2H9Q14 -10 8 -22Q15 -30 12 -44Z', '#eaf6f4', 'opacity=".75"') + path('M-12 -38Q-13 -29 -7.500 -22Q-13 -10 -8 -3H8Q13 -10 7.500 -22Q13 -29 12 -38Z', '#c4401c') + path('M-12 -38Q-13 -29 -7.500 -22Q-13 -10 -8 -3H-3Q-6 -12 -2 -22Q-7 -30 -6 -38Z', '#ff8a4a', 'opacity=".8"') + line('M-9 -42Q-10 -32 -6 -26', '#fff', 2.4));
body += shadow(424, 972, 150, 16, .3) + path('M316 930l-14 40h20l14 -40ZM532 930l14 40h-20l-14 -40Z', '#6d432b') + ell(424, 934, 138, 25, '#6d432b') + ell(424, 926, 138, 25, '#b87d52') + ell(424, 924, 120, 19, '#d8a57a', 'opacity=".55"') + ell(424, 920, 84, 14, '#8fa3a4') + ell(424, 917, 84, 14, '#dfe9e8') + bardak(390, 917) + bardak(456, 919) + rect(414, 902, 12, 10, 2, '#fff') + rect(422, 908, 12, 10, 2, '#eef3f3') + many(4, i => buhar([390, 456][i % 2], 868, 15, i * 1.1));

// ---------- keşan kilim ve kütük ----------
const hali = (t, a) => 800 + (t - .5) * a;
body += path('M600 890H1000L1056 978H544Z', '#7d2433') + many(9, i => { const a = i / 9 + .02, b = a + .045, k = i % 2 ? '#fff0d2' : '#241a22'; return path(poly([[hali(a, 400), 890], [hali(b, 400), 890], [hali(b, 512), 978], [hali(a, 512), 978]]), k, 'opacity=".9"') + path(poly([[hali(b + .012, 400), 890], [hali(b + .028, 400), 890], [hali(b + .028, 512), 978], [hali(b + .012, 512), 978]]), ISLIK); }) + line(many(32, i => `M${n(546 + i * 16.4)} 978l-2 12`) + many(26, i => `M${n(602 + i * 15.9)} 890l1 -7`), '#fff0d2', 3.2);
body += shadow(800, 944, 170, 17, .4) + path('M664 890L658 934Q700 958 800 958Q900 958 942 934L936 890Z', '#7a4a30') + many(11, i => line(`M${672 + i * 25.500} ${n(906 + Math.sin(i / 10 * 3.14) * 12)}l${i < 5 ? -2 : 2} 34`, '#51301e', 4, 'opacity=".7"')) + ell(800, 890, 137, 27, '#f0cf9c') + ell(800, 890, 137, 27, 'none', 'stroke="#a5714a" stroke-width="5"') + ell(806, 890, 98, 18, 'none', 'stroke="#d2a26d" stroke-width="4"') + ell(810, 890, 58, 10, 'none', 'stroke="#d2a26d" stroke-width="4"');

body += glow(800, 640, 330, 'is-isik', 'opacity=".55"');

// ---------- Fiyu ----------
const GOZ = [[-64, -40], [22, -44]];
const goz = ([x, y]) => at(x, y, circ(0, 0, 41, dark(MAVI, .22)) + circ(0, 0, 37, '#fff') + circ(0, 0, 37, 'url(#is-goz)') + g(g(circ(4, 2, 22, '#23415f') + circ(4, 2, 13, '#0b1420') + circ(-4, -8, 7.500, '#fff') + circ(12, 10, 3.600, '#fff', 'opacity=".9"'), 'class="goz" data-r="10"') + g(path('M-44 -140H44V-54Q0 -38 -44 -54Z', lite(MAVI, .12), `stroke="${dark(MAVI, .4)}" stroke-width="4"`), 'class="is-kapak"'), 'clip-path="url(#is-cg)"'));
const kanatS = path('M4 -20C-26 -40 -76 -30 -96 4Q-92 20 -76 18Q-74 36 -56 34Q-48 50 -28 42Q4 40 12 10Z', '#1f78b4') + path('M4 -20C-26 -40 -76 -30 -96 4Q-60 -8 -34 4Q-8 14 12 10Z', '#6cc6f2') + line('M-62 16Q-42 12 -24 18M-44 32Q-30 26 -14 28', '#165a8a', 4, 'opacity=".7"');
const bacak = (x, y) => at(x, y, path('M-23 -46H21V-12Q34 -10 47 -2Q56 6 54 18H-24Q-28 -10 -23 -46Z', 'url(#is-cizme)') + rect(-27, -52, 52, 14, 7, '#ff8073') + rect(-27, 12, 83, 10, 4, '#7c1622') + line('M-12 -30V2', '#fff', 6.500, 'opacity=".6"') + path('M26 -2Q38 0 44 8', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"'));
const tup = 'M0 -125H50L88 -84V-60L117 -44A125 125 0 1 1 0 -125Z';
const GAGA = 'M84 -125L204 -114Q222 -112 222 -98V-72Q222 -57 205 -55L122 -30Q104 -26 97 -40Q82 -72 84 -125Z';
const NOHUT = circ(0, 0, 27, 'url(#is-nohut)') + path('M12 -25Q26 -34 30 -19Q24 -14 19 -17Z', '#e8bd74') + line('M2 -26Q12 -12 6 2', '#b98243', 3, 'opacity=".7"') + circ(-11, 1, 3.6, '#4a2c12') + circ(6, 5, 3.6, '#4a2c12') + line('M-8 10Q-4 16 2 12', '#4a2c12', 3) + ell(-18, 8, 4, 3, '#ff8f7a', 'opacity=".8"');
const fiyu = () => g(
  // bacaklar
  line('M-44 -84V-54M40 -84V-54', '#d9791a', 17) + at(-44, -22, bacak(0, 0), { s: [-1, 1] }) + bacak(42, -22)
  + at(0, -195, // gövde
    // arka halka, ip, kuyruk
    path('M-104 60Q-160 62 -178 96Q-148 100 -136 92Q-158 116 -148 134Q-110 128 -80 92Z', '#1f78b4') + path('M-104 60Q-160 62 -178 96Q-140 84 -92 84Z', '#6cc6f2')
    + `<circle cx="-134" cy="-44" r="21" fill="none" stroke="#8fa9b8" stroke-width="11"/><path d="M-149 -56A19 19 0 0 1 -128 -64" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`
    + path(tup, 'url(#is-g)') + path(tup, 'url(#is-gi)') + line('M51 -123L87 -85', '#0d4672', 6)
    // gaga: ağızlık
    + path(GAGA, 'url(#is-gaga)') + path('M88 -78Q160 -72 222 -86V-72Q222 -57 205 -55L122 -30Q104 -26 97 -40Q90 -56 88 -78Z', '#cf7415', 'opacity=".6"') + line('M104 -112L198 -104', '#fff', 7, 'opacity=".7"') + line('M218 -86Q160 -72 100 -76', '#7a3a10', 6.5) + rect(209, -102, 14, 34, 6, '#4a1f0a') + path('M84 -127Q82 -72 98 -37L110 -31Q94 -72 96 -126Z', '#eef7fa') + line('M91 -122Q90 -74 104 -38', '#9fbccb', 3)
    // yüz
    + ell(-100, 14, 17, 11, '#f58db4') + ell(72, 10, 17, 11, '#f58db4') + GOZ.map(goz).join('')
    // pencere ve nohut
    + circ(-12, 63, 55, dark(MAVI, .3)) + circ(-12, 60, 53, '#eaf5f9') + circ(-12, 62, 48, '#a9c3d0') + circ(-12, 61, 43, 'url(#is-ic)') + many(8, i => circ(-12 + Math.cos(i * .785 + .4) * 48, 61 + Math.sin(i * .785 + .4) * 48, 2.6, '#6e8b9b')) + g(at(-12, 72, g(NOHUT, 'class="is-nohut"')), 'clip-path="url(#is-cn)"') + path('M-44 46Q-34 28 -14 26', 'none', 'stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"') + circ(0, 27, 4, '#fff', 'opacity=".7"')
    // gövde parlaması
    + line('M-112 -28Q-108 -44 -104 -52', '#fff', 7, 'opacity=".55"') + path('M-108 62A125 125 0 0 0 108 62A140 140 0 0 1 -108 62Z', '#bfeaff', 'opacity=".4"')
    // yağmurluk şapkası
    + at(-46, -100, path('M-140 40Q-122 -6 -84 -16Q0 -40 84 -16Q104 -8 112 14Q58 2 0 4Q-78 10 -140 40Z', '#c97a10', 'transform="translate(0 9)"') + path('M-82 -4C-88 -78 -44 -104 -2 -104C44 -104 84 -76 80 -4Z', 'url(#is-sapka)') + path('M22 -101C62 -90 84 -58 80 -4H38C48 -50 40 -84 22 -101Z', '#c97a10', 'opacity=".5"') + line('M-2 -102Q-38 -70 -36 -8M-2 -102Q30 -70 32 -10', '#d08a18', 3.500) + line('M-62 -44Q-54 -72 -34 -84', '#fff', 8, 'opacity=".7"') + circ(-2, -105, 9, '#ffd873') + path('M-140 40Q-122 -6 -84 -16Q0 -40 84 -16Q104 -8 112 14Q58 2 0 4Q-78 10 -140 40Z', 'url(#is-sapka)') + line('M-114 14Q-92 -6 -60 -10Q0 -24 66 -9', '#fff1be', 5, 'opacity=".85"') + many(4, i => path('M0 -9q8 10 0 15q-8 -5 0 -15Z', '#e2f6ff', `transform="translate(${[-50, 46, 8, -96][i]} ${[-30, -52, -62, 12][i]})"`)), { r: -9, s: .92 })
    , { r: -7 })
  + at(-118, -168, g(kanatS, 'class="is-kanat"'), { r: -20 }) + at(104, -160, g(kanatS, 'class="is-kanat" style="animation-delay:-1.3s"'), { r: -34, s: [-1, 1] })
, 'class="is-nefes"');
const FX = 790, FY = 888;
// gagadan çıkan kurdele notalar (yalnızca zil çalınca)
const nota = [path('M0 0q16 -30 34 -6t34 -12v18q-18 28 -34 10t-34 8Z', ISLIK) + line('M2 0q16 -26 32 -6t32 -10', '#ffb294', 3), path('M-10 10a12 9 0 1 1 14 -10V-40L34 -48V-6a12 9 0 1 1 -10 -8V-32L14 -28V4a12 10 0 0 1 -24 6Z', ISLIK), path('M-10 8a12 9 0 1 1 14 -10V-44q18 6 18 24q-6 -10 -8 -10V0a12 10 0 0 1 -24 8Z', '#ff7b4f')];
body += g(at(FX, FY, fiyu()), 'class="kisi"') + at(1030, 556, many(5, i => g(at(0, 0, nota[i % 3], { r: i * 9 - 16 }), `class="is-nota" style="animation-delay:${n(i * .3)}s"`)));

body += rect(0, 0, 1600, 1000, 0, 'url(#is-golge)');

// ---------- ışık kapanınca: meğer bütün vadi dinliyormuş ----------
const pencere = ([x, y, s], i) => at(x, y, glow(0, -20, 44, 'is-ev') + rect(-11, -32, 22, 21, 2, '#ffdf8e') + path('M-7 -11q0 -8 7 -8q7 0 7 8Z', '#5a2f1a') + circ(0, -22, 4.4, '#5a2f1a'), { s: Math.max(s, .55), x2: `class="is-pen" style="animation-delay:${n(.3 + i * .13)}s"` });
let ortu = rect(0, 0, 1600, 1000, 0, '#061324', 'opacity=".84"') + g(rect(262, 104, 1076, 516, 0, 'url(#is-gece2)') + many(40, () => { const x = 270 + r() * 900, y = 116 + r() * 60; return circ(x, y, 1 + r() * 1.8, '#dff4ff', `opacity="${n(.4 + r() * .5)}"`); }) + glow(640, 172, 130, 'is-gun', 'opacity=".5"') + circ(640, 172, 36, '#fff8dc') + circ(628, 164, 7, '#e9dfb8') + circ(652, 184, 5, '#e9dfb8')
  + EVLER.map(pencere).join('') + at(EV[0] + 20, EV[1] + 10, glow(-7, -20, 60, 'is-ev') + rect(-15, -27, 15, 15, 2, '#ffe9a6'), { s: 1.5 }), 'clip-path="url(#is-gokk)"');
ortu += g(line(egri(yol.filter((_, i) => i % 3 === 0)), '#ff7a4a', 5, 'opacity=".55"') + HECE.map((h, i) => glow(h[0], h[1], [76, 72, 72, 60, 56, 52, 52][i], 'is-parla', 'opacity=".55"') + boncuk(i, h[2], i < 3 ? '#ffc3a8' : '#fff3dc', '#8c2409')).join(''), 'class="is-dalga"');
ortu += glow(340, 690, 120, 'is-ates', 'opacity=".5"') + path('M308 718q-4 -22 12 -34q0 12 8 14q2 -26 20 -38q-2 18 10 26q4 -6 4 -12q14 18 8 44Z', '#ff9b3d') + many(4, i => rect(307 + i * 20, 650, 6, 72, 3, '#1c1510')) + glow(1364, 312, 150, 'is-fener') + at(1364, 236, g(fener(1), 'class="is-asili" style="animation-delay:-2s"'), { s: .95 });
ortu += at(FX, FY, g(at(0, -195, GOZ.map(([x, y]) => at(x, y, circ(0, 0, 37, '#fff') + g(circ(4, 2, 21, '#0b1420') + circ(-4, -7, 7, '#fff'), 'class="goz" data-r="10"'))).join('') + at(-12, 72, circ(-11, 1, 4, '#ffe9b0') + circ(6, 5, 4, '#ffe9b0')), { r: -7 }), 'class="is-nefes"'));
ortu += many(30, i => { let x = 270 + r() * 1060; const y = i % 3 ? 430 + r() * 340 : 820 + r() * 150; if (x > 600 && x < 1000 && y < 900) x += x < 800 ? -330 : 300; return g(g(circ(0, 0, 13, 'url(#is-bocek)') + circ(0, 0, 2.6, '#fdffd8'), `class="is-yanson" style="animation-delay:-${n(r() * 3)}s"`), `class="is-bocek" style="animation-delay:-${n(r() * 7)}s"`).replace(/^/, `<g transform="translate(${n(x)} ${n(y)})">`) + '</g>'; });

const kaliplar = LADIN + EV0 + kalip('kork', KORK) + kalip('yaprak', YAPRAK) + kalip('findik', FINDIK) + kalip('misir', MISIR) + egriler;
save('islikca', { defs: defs + kaliplar + clip('is-yer', rect(0, 802, 1600, 198, 0, '#000')), css, body, ortu });
