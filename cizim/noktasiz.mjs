// Noktasız: Ilgın'ın kâğıt tiyatrosu. Noktasını kaybetmiş küçük bir "ı" ve ona nokta olmaya heveslenen bir ay. Önek: nk-
import { save, rng, many, n, rect, circ, ell, path, line, g, at, poly, star, lin, rad, clip, glow, shadow, mix, dark, lite, slab } from './lib.mjs';

const r = rng(23);
const GECE = '#1B1F4B', KAGIT = '#FFF1C9', MERCAN = '#FF5A4E', CAM = '#1F7A6B', LILA = '#B79AD9', SARI = '#FFC93C', NANE = '#7FE3D0', AHSAP = '#7d5247', ERIK = '#3d2c58';

const defs = lin('nk-duvar', [[0, '#1a1d49'], [.55, '#2c2f70'], [1, '#3a367c']]) + lin('nk-zemin', [[0, '#4a3463'], [1, '#6f4b78']])
  + lin('nk-gok', [[0, '#20245c'], [.4, '#453f8e'], [.75, '#8a6fbd'], [1, '#c79ad0']]) + lin('nk-gokgece', [[0, '#0d1038'], [.6, '#272a6e'], [1, '#4d448f']])
  + lin('nk-ahsap', [[0, lite(AHSAP, .2)], [1, dark(AHSAP, .28)]]) + lin('nk-kiris', [[0, '#5a4070'], [1, '#33244a']])
  + lin('nk-rulo', [[0, '#c9a77a'], [.35, '#fff7dd'], [.7, '#f1d9a6'], [1, '#a88566']], 'h')
  + lin('nk-govde', [[0, '#ff9b85'], [.3, '#ff6a5b'], [1, '#f2443f']]) + lin('nk-yan', [[0, '#fff', .22], [.25, '#fff', 0], [.7, '#7a1038', 0], [1, '#7a1038', .34]], 'h')
  + rad('nk-ay', [[0, '#fffdf0'], [.7, '#fff3cf'], [1, '#f6dca0']], .4, .36, .7) + rad('nk-hale', [[0, '#fff1c9', .7], [.45, '#ffe2b8', .24], [1, '#ffe2b8', 0]])
  + rad('nk-sicak', [[0, '#ffdf9a', .75], [.4, '#ffc97a', .26], [1, '#ffc97a', 0]]) + rad('nk-isik', [[0, '#a99af0', .5], [1, '#a99af0', 0]])
  + rad('nk-psari', [[0, '#ffdc6b', .85], [1, '#ffc93c', 0]]) + rad('nk-pmercan', [[0, '#ff8f80', .8], [1, '#ff5a4e', 0]]) + rad('nk-pnane', [[0, '#a9fff0', .75], [1, '#7fe3d0', 0]])
  + rad('nk-goz', [[.6, '#b9a6d8', 0], [1, '#8f74bd', .6]], .5, .62, .6) + rad('nk-golge', [[.5, '#0a0a26', 0], [1, '#0a0a26', .62]], .5, .48, .74) + rad('nk-ayisik', [[0, '#060820', 0], [.24, '#060820', .06], [.6, '#060820', .72], [1, '#060820', .86]], .5, .46, .62)
  + lin('nk-bakir', [[0, '#f0a56b'], [.5, '#c8743f'], [1, '#7d3f2c']]) + lin('nk-aksam', [[0, '#3a3a8c'], [.5, '#c06fb0'], [.8, '#ff9d86'], [1, '#ffd39a']]) + lin('nk-abajur', [[0, '#fff3cf'], [1, '#ffc46b']])
  + clip('nk-sahne', '<rect x="400" y="156" width="800" height="456" rx="16"/>') + clip('nk-pen', '<circle cx="1456" cy="262" r="84"/>') + clip('nk-gk', '<circle r="37"/>');

const css = `
.nk-yazi{font-weight:800;font-family:Rubik,'Segoe UI',system-ui,sans-serif;text-anchor:middle}
.nk-ay{transform:rotate(-31deg);transform-origin:800px 100px;animation:nk-ay 22s ease-in-out infinite alternate}
.nk-sal{animation:nk-sal 4.6s ease-in-out infinite alternate;transform-origin:0 0}
.nk-az{animation:nk-az 3.8s ease-in-out infinite alternate;transform-origin:0 0}
.nk-on,.nk-arka,.nk-im,.nk-im2{animation-duration:15s;animation-iteration-count:infinite;animation-timing-function:ease-in-out}
.nk-on{animation-name:nk-on}
.nk-arka{transform:scaleX(0);animation-name:nk-arka}
.nk-im{animation-name:nk-im}
.nk-im2{animation-name:nk-im2}
.nk-par{animation:nk-par 2.8s ease-in-out infinite alternate}
.nk-yan{animation:nk-par 1.6s ease-in-out infinite alternate}
.nk-kol{animation:nk-selam 5s ease-in-out infinite;transform-origin:0 0}
.nk-cark{animation:nk-cark 9s linear infinite;transform-origin:0 0}
.nk-nefes{animation:nk-nefes 3.4s ease-in-out infinite;transform-origin:0 0}
.nk-halka{animation:nk-halka 2.6s ease-in-out infinite;transform-origin:0 0}
.nk-kapak{animation:nk-kirp 5.6s infinite}
.nk-bulut{animation:nk-bulut 30s ease-in-out infinite alternate}
.nk-ux,.nk-uy{opacity:0}
.zil .nk-ux{animation:nk-ux 3s linear}
.zil .nk-uy{animation:nk-uy 3s linear}
.zil .nk-nefes{animation:nk-sevinc 3s ease-in-out}
.zil .nk-kol{animation:nk-cal .4s ease-in-out infinite}
.zil .nk-halka{animation:nk-kayip 3s linear}
.zil .nk-kpk{animation:nk-kpk 3s ease-out}
@keyframes nk-ay{0%{transform:rotate(-31deg)}38%{transform:rotate(-5deg)}46%,58%{transform:rotate(0)}70%{transform:rotate(6deg)}100%{transform:rotate(27deg)}}
@keyframes nk-sal{from{transform:rotate(-3.4deg)}to{transform:rotate(3.4deg)}}
@keyframes nk-az{from{transform:rotate(-.8deg)}to{transform:rotate(.8deg)}}
@keyframes nk-on{0%,40%,96%,100%{transform:scaleX(1)}44%,92%{transform:scaleX(0)}}
@keyframes nk-arka{0%,44%,92%,100%{transform:scaleX(0)}48%,88%{transform:scaleX(1)}}
@keyframes nk-im{0%,36%,98%,100%{transform:translateY(0)}46%,88%{transform:translateY(-96px)}}
@keyframes nk-im2{0%,36%,98%,100%{transform:translateY(0)}46%,88%{transform:translateY(-216px)}}
@keyframes nk-par{from{opacity:.55}to{opacity:1}}
@keyframes nk-selam{0%,58%,100%{transform:rotate(0)}68%,88%{transform:rotate(13deg)}78%{transform:rotate(-13deg)}}
@keyframes nk-cal{50%{transform:rotate(-24deg)}}
@keyframes nk-cark{to{transform:rotate(360deg)}}
@keyframes nk-nefes{50%{transform:scale(1.014,.986)}}
@keyframes nk-halka{0%,100%{transform:scale(1);opacity:.95}50%{transform:scale(1.06);opacity:.75}}
@keyframes nk-kirp{0%,93%,100%{transform:translateY(0)}96.5%{transform:translateY(88px)}}
@keyframes nk-bulut{from{transform:translateX(-24px)}to{transform:translateX(40px)}}
@keyframes nk-ux{0%{transform:translateX(-566px);opacity:1}6%{transform:translateX(-566px)}36%,70%{transform:translateX(0)}100%{transform:translateX(330px);opacity:1}}
@keyframes nk-uy{0%{transform:translateY(20px) scale(.3);opacity:1}6%{transform:translateY(0) scale(.32);animation-timing-function:cubic-bezier(.2,.7,.5,1)}19%{transform:translateY(-230px) scale(.75);animation-timing-function:cubic-bezier(.5,0,.8,.4)}36%{transform:translateY(16px)}40%,68%{transform:translateY(0);animation-timing-function:cubic-bezier(.5,0,.9,.5)}84%{transform:translateY(448px);animation-timing-function:ease-out}91%{transform:translateY(370px);animation-timing-function:ease-in}97%{transform:translateY(448px);opacity:1}100%{transform:translateY(440px);opacity:0}}
@keyframes nk-kayip{0%,30%{opacity:.9}35%,72%{opacity:0}80%,100%{opacity:.9}}
@keyframes nk-sevinc{0%,28%{transform:none}34%{transform:scale(1.03,.96)}40%{transform:scale(1.05,.95)}46%,66%{transform:none}74%{transform:scale(.97,1.03)}84%{transform:scale(1.02,.98)}100%{transform:none}}
@keyframes nk-kpk{0%{transform:none}6%{transform:translate(10px,-46px) rotate(24deg)}26%{transform:translate(0,-30px) rotate(-12deg)}36%,100%{transform:none}}
@media(prefers-reduced-motion:reduce){[class^=nk-]{animation:none!important}}`;

// ---------- küçük parçalar ----------
/** Kâğıt katman: arkasına gölge düşüren, üst kenarı ışıklı kesik */
const kat = (d, c, ust = 1) => path(d, '#0b0d33', 'opacity=".26" transform="translate(5 -9)"') + path(d, c) + (ust ? line(d, lite(c, .4), 2.4, 'opacity=".55"') : '');
const CD = 'M2 -20L-4 -7C8 -12 18 -4 16 5C13 16 -2 19 -15 13';
const cengel = (c, w = 8, sade = 0) => (sade ? '' : line(CD, dark(c, .35), w, 'transform="translate(1 2.5)"')) + line(CD, c, w) + (sade ? '' : line('M3 -18L0 -11', '#fff', w * .3, 'opacity=".6"'));
const nokta = (x, y, q, c) => circ(x, y + q * .12, q, dark(c, .28)) + circ(x, y, q * .97, c) + ell(x - q * .32, y - q * .38, q * .34, q * .22, '#fff', `opacity=".75" transform="rotate(-32 ${n(x - q * .32)} ${n(y - q * .38)})"`);
const ikili = (c, q = 8) => nokta(-q * 1.6, 0, q, c) + nokta(q * 1.6, 0, q, c);
const breve = c => line('M-14 -6Q0 14 14 -6', dark(c, .3), 9, 'transform="translate(0 2)"') + line('M-14 -6Q0 14 14 -6', c, 9);
/** Ortası katlı kâğıt çam; ayağı (0,0) */
const agac = (w, h, c) => rect(-w * .06, -h * .16, w * .12, h * .16, 2, '#6b4456') + [2, 1, 0].map(i => { const t = -h + i * h * .24, b = -h * .12 - (2 - i) * h * .25, q = w * (.3 + i * .1);
  const sol = `M0 ${n(t)}L${n(-q)} ${n(b)}Q${n(-q * .5)} ${n(b + h * .05)} 0 ${n(b)}Z`, sag = `M0 ${n(t)}L${n(q)} ${n(b)}Q${n(q * .5)} ${n(b + h * .05)} 0 ${n(b)}Z`; const k = lite(c, (2 - i) * .07);
  return path(sol, k) + path(sag, dark(k, .24)) + line(`M0 ${n(t)}L${n(-q)} ${n(b)}`, lite(k, .5), 2, 'opacity=".6"'); }).join('');
/** Kesilmiş kâğıt harfler; her harf kendi yerinde dursun ki işaretler her yazı tipinde otursun */
const EN = { c: .57, a: .59, m: .89, g: .61, o: .61, l: .3, k: .6, y: .57 };
const kelime = (s, b) => { const top = [...s].reduce((t, c) => t + EN[c] * b, 0); let x = -top / 2; return [...s].map(c => { const o = x + EN[c] * b / 2; x += EN[c] * b;
  return `<text x="${n(o)}" y="0" font-size="${b}" class="nk-yazi" fill="${KAGIT}" stroke="${GECE}" stroke-width="9" stroke-linejoin="round" paint-order="stroke">${c}</text>`; }).join(''); };
/** İpe asılı işaret: ipin tepesi sahnenin üstünde, işaret (0,uz) noktasında */
const asili = (x, y, body, i = 0, k = 'sal', uz = y - 130) => at(x, y - uz, g(line(`M0 0V${n(uz - 8)}`, '#fff1c9', 1.8, 'opacity=".7"') + at(0, uz, body), `class="nk-${k}" style="animation-delay:-${n(i * 1.37)}s"`));

// ---------- çatı katı: duvar, kirişler ----------
let body = rect(0, 0, 1600, 1000, 0, 'url(#nk-duvar)');
body += many(17, i => rect(i * 100 - 3, 0, 3, 830, 0, '#12143a', 'opacity=".45"') + rect(i * 100, 0, 2, 830, 0, '#7d78c4', 'opacity=".14"'));
body += g(many(46, i => { const x = r() * 1600, y = 60 + r() * 640, k = Math.floor(r() * 4), s = `opacity="${n(.08 + r() * .08)}"`; return k === 0 ? `<circle cx="${n(x)}" cy="${n(y)}" r="9" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 5" ${s}/>` : k === 1 ? line(`M${n(x)} ${n(y)}l-4 11q16 -1 14 12q-4 12 -26 7`, '#fff', 5, s) : k === 2 ? circ(x, y, 6, '#fff', s) + circ(x + 20, y, 6, '#fff', s) : path(`M${n(x)} ${n(y)}h16v38h10v8h-36v-8h10v-28h-8Z`, '#fff', s); }));
body += glow(800, 380, 760, 'nk-isik');

// yuvarlak çatı penceresi: alacakaranlık
body += circ(1462, 270, 104, '#000', 'opacity=".25"') + circ(1456, 262, 104, dark(AHSAP, .3)) + circ(1456, 260, 101, lite(AHSAP, .08)) + circ(1456, 262, 86, '#2a1d3f') + g(rect(1360, 170, 190, 190, 0, 'url(#nk-aksam)') + many(9, i => circ(1385 + r() * 140, 182 + r() * 60, 1.4 + r() * 1.6, '#fff', 'opacity=".8"'))
  + path('M1360 300l30 -22l34 24v-14h12v20l30 -26l40 32l20 -14l30 20v60h-196Z', '#4a2f6e') + path('M1360 326l44 -26l40 28l36 -30l34 26l40 -18v60h-194Z', '#2d2050') + many(6, i => rect(1384 + i * 24, 330 - (i % 3) * 6, 7, 8, 1, '#ffd27a')) + path('M1392 180l-30 70l60 -80Z', '#fff', 'opacity=".12"'), 'clip-path="url(#nk-pen)"')
  + line('M1456 178V346M1372 262H1540', lite(AHSAP, .08), 10) + line('M1372 258H1540', lite(AHSAP, .5), 2.5, 'opacity=".6"') + line('M1370 208A100 100 0 0 1 1470 162', lite(AHSAP, .6), 4, 'opacity=".6"');

// eğimli çatı ve kirişler
body += path('M0 0H262L0 232Z', '#15173c') + path('M1600 0H1338L1600 232Z', '#15173c') + many(4, i => line(`M${40 + i * 62} 0L0 ${36 + i * 55}`, '#2b2c66', 3) + line(`M${1560 - i * 62} 0L1600 ${36 + i * 55}`, '#2b2c66', 3))
  + path('M240 0H300L0 268V214Z', 'url(#nk-kiris)') + path('M1360 0H1300L1600 268V214Z', 'url(#nk-kiris)') + line('M238 2L0 215', '#8a6aa6', 3, 'opacity=".7"') + line('M1302 2L1600 268', '#8a6aa6', 3, 'opacity=".5"');
body += rect(0, 0, 1600, 40, 0, 'url(#nk-kiris)') + rect(0, 40, 1600, 10, 0, '#0c0d2c', 'opacity=".5"') + rect(0, 2, 1600, 3, 0, '#8a6aa6', 'opacity=".5"') + many(9, i => line(`M${60 + i * 180} ${14 + (i % 3) * 7}h${80 + (i % 4) * 14}`, '#2a1d40', 2.4, 'opacity=".7"'));

// ---------- zemin ----------
body += rect(0, 790, 1600, 40, 0, '#2a2050') + rect(0, 788, 1600, 5, 0, '#8577c0', 'opacity=".6"') + rect(0, 822, 1600, 178, 0, 'url(#nk-zemin)') + rect(0, 818, 1600, 10, 0, '#17112e') + line(many(21, i => `M${i * 80} 828L${n(800 + (i * 80 - 800) * 1.32)} 1000`), '#2f2047', 3, 'opacity=".6"') + line(many(14, i => `M${n(r() * 1500)} ${n(850 + r() * 130)}h${n(30 + r() * 60)}`), '#a87fae', 2.5, 'opacity=".3"');

// ---------- hurufat dolabı: işaret çekmeceleri ----------
body += shadow(800, 846, 480, 18, .4) + rect(364, 668, 872, 172, 8, dark(ERIK, .35)) + rect(364, 668, 872, 160, 8, ERIK);
const IM = [c => cengel(c, 7, 1), c => circ(-9, 0, 6, c) + circ(9, 0, 6, c), c => circ(0, 0, 8, c), c => line('M-14 -6Q0 14 14 -6', c, 8), c => line('M-11 5L0 -7L11 5', c, 7)];
body += many(16, i => { const s = i % 8, y = 696 + (i >> 3) * 62, x = 380 + s * 105.5, c = [MERCAN, SARI, NANE, LILA, KAGIT][(i * 3 + 1) % 5], k = (i * 2 + (i >> 3)) % 5; if (s === 3 || s === 4) return rect(x, y, 100, 54, 6, dark(ERIK, .3));
  return rect(x, y, 100, 54, 6, dark(ERIK, .5)) + rect(x + 2, y + 1, 96, 48, 6, '#574078') + rect(x + 6, y + 3, 88, 3, 1.5, '#a48bc8', 'opacity=".6"') + rect(x + 10, y + 10, 50, 32, 5, '#c9973f') + rect(x + 13, y + 13, 44, 26, 3, KAGIT) + at(x + 35, y + 26, IM[k](k === 2 || c === KAGIT || c === NANE ? '#2a2f6e' : dark(c, .12)), { s: .62 }) + circ(x + 78, y + 28, 8, '#8a5a22') + circ(x + 78, y + 26, 7.5, '#f0c66a'); });

// ---------- panorama sahnesi ----------
const CX = 800, NY = 464; // noktanın yeri
/** Sahnenin içi. gece = ışık kapalı hâli */
function sahne(gece) {
  const c = gece ? x => mix(x, '#0d1038', .62) : x => x;
  let s = rect(400, 156, 800, 456, 0, gece ? 'url(#nk-gokgece)' : 'url(#nk-gok)') + many(34, i => circ(410 + r() * 780, 170 + r() * 260, 1.2 + r() * 2, '#fff', `opacity="${n(.35 + r() * .6)}" ${i % 4 ? '' : 'class="nk-par"'}`));
  const ay = line('M800 100V384', '#fff1c9', 2, 'opacity=".7"') + circ(CX, NY, 190, LILA, `opacity="${gece ? .16 : .2}"`) + circ(CX, NY, 136, '#e3c6ea', `opacity="${gece ? .2 : .28}"`) + glow(CX, NY, 230, 'nk-hale') + circ(CX + 4, NY + 7, 80, '#5b4a94', 'opacity=".5"') + circ(CX, NY, 80, 'url(#nk-ay)')
    + circ(CX - 26, NY - 20, 15, '#efd397', 'opacity=".6"') + circ(CX + 24, NY + 18, 21, '#efd397', 'opacity=".5"') + circ(CX - 18, NY + 36, 9, '#efd397', 'opacity=".55"') + circ(CX + 34, NY - 32, 8, '#efd397', 'opacity=".5"') + line(`M${CX - 66} ${NY - 28}A72 72 0 0 1 ${CX - 12} ${NY - 71}`, '#fff', 5, 'opacity=".9"');
  s += g(ay, gece ? '' : 'class="nk-ay"');
  s += g(path('M452 236q8 -22 34 -18q14 -24 44 -12q26 -8 34 14q22 0 24 16Z', c('#a88fd6'), 'opacity=".85"') + path('M856 226q6 -16 26 -14q14 -18 38 -8q20 -6 28 10q18 0 20 12Z', c('#9a86d0'), 'opacity=".8"'), 'class="nk-bulut"');
  s += kat('M390 440Q470 384 560 468Q640 546 730 556Q800 562 870 554Q950 530 1030 438Q1110 372 1210 452V630H390Z', c('#7a68b8')) + kat('M390 498Q480 446 580 520Q690 572 800 574Q910 572 1010 512Q1110 452 1210 496V630H390Z', c('#3f5b9a')) + kat('M390 556Q490 516 570 522Q660 528 720 574Q800 592 890 576Q960 548 1040 536Q1120 520 1210 540V630H390Z', c(CAM));
  // uzak küçük çamlar
  s += [[588, 508, 44], [918, 548, 44], [950, 530, 60], [1160, 474, 62]].map(([x, y, h]) => at(x, y + 8, agac(h * .62, h, c('#2c6a86')))).join('');
  return s;
}
body += rect(336, 96, 928, 584, 30, '#070822', 'opacity=".4" transform="translate(12 16)"') + rect(336, 92, 928, 584, 30, dark(AHSAP, .45)) + rect(340, 94, 920, 572, 28, 'url(#nk-ahsap)') + rect(352, 98, 896, 4, 2, lite(AHSAP, .6), 'opacity=".7"') + rect(388, 144, 824, 480, 22, dark(AHSAP, .5));

// yolun üstünde dönüşen nesneler: önü işaretli hâli, arkası işaretsiz hâli
const don = (x, y, on, arka, i) => at(x, y, g(arka, `class="nk-arka" style="animation-delay:-${i}s"`) + g(on, `class="nk-on" style="animation-delay:-${i}s"`));
const pencere = rect(-74, -196, 148, 190, 8, dark(KAGIT, .3)) + rect(-74, -198, 148, 188, 8, KAGIT) + rect(-60, -184, 54, 74, 3, '#8fd0ea') + rect(6, -184, 54, 74, 3, '#8fd0ea') + rect(-60, -98, 54, 74, 3, '#8fd0ea') + rect(6, -98, 54, 74, 3, '#8fd0ea') + path('M-60 -130L-24 -184H-6L-60 -112ZM6 -40L48 -98H60V-88L20 -24H6Z', '#fff', 'opacity=".5"') + slab(-86, -14, 172, 14, 5, '#e3c896');
const golcuk = ell(0, 5, 86, 29, '#0b0d33', 'opacity=".3"') + ell(0, 0, 86, 28, KAGIT) + ell(0, 0, 79, 23, '#3f9fd0') + ell(-6, -4, 60, 14, '#74c8ea') + line('M-48 6h22M20 9h30M4 -12h20', '#fff', 3, 'opacity=".75"') + path('M52 -14q-6 -28 0 -44q6 16 4 44ZM62 -12q0 -20 9 -34q2 18 -4 34Z', '#2f9a80');
const kale = line('M-72 14V-74H72V14', dark(KAGIT, .35), 10, 'transform="translate(3 3)"') + g(many(9, i => line(`M${-64 + i * 16} -70V8`, '#fff', 1.6)) + many(5, i => line(`M-68 ${-56 + i * 16}H68`, '#fff', 1.6)), 'opacity=".55"') + line('M-72 14V-74H72V14', '#fffaf0', 9) + at(60, 12, circ(0, 0, 16, '#fffaf0') + path(star(0, 0, 8, .82, 5), GECE) + line('M0 -16V-9M-15 -5L-9 -3M15 -5L9 -3M-9 13L-5 7M9 13L5 7', GECE, 2.4));
const ev = (x, w, h, d, ca, yuk = 26) => rect(x, -h, w, h, 3, d) + rect(x + w * .72, -h, w * .28, h, 2, dark(d, .16)) + path(`M${x - 8} ${-h + 2}L${x + w / 2} ${-h - yuk}L${x + w + 8} ${-h + 2}Z`, ca) + path(`M${x + w / 2} ${-h - yuk}L${x + w + 8} ${-h + 2}H${x + w * .6}Z`, dark(ca, .25));
const pen = (x, y) => rect(x, y, 12, 14, 2, '#ffcf5e') + line(`M${x + 6} ${y}v14`, '#a86a3a', 1.6);
const koyEv = ev(-92, 48, 66, '#cbb2e6', '#5a4aa0') + pen(-76, -50) + ev(40, 50, 78, '#f3dfb4', '#8f5aa8', 30) + pen(58, -62) + ev(-52, 98, 92, '#fff1c9', '#e8705e', 44) + rect(20, -140, 14, 30, 2, '#b9583f') + rect(17, -143, 20, 7, 2, '#e08a6a') + pen(-34, -84) + pen(16, -84) + circ(-3, -108, 7, '#ffcf5e');
const koyDeniz = path('M-100 0Q-104 -66 -52 -84Q-84 -34 -10 -24Q74 -20 68 -84Q108 -60 100 0Z', '#f1d59a') + path('M-52 -84Q-84 -34 -10 -24Q74 -20 68 -84Q10 -104 -52 -84Z', '#3f9fd0') + path('M-38 -84Q-44 -54 -2 -46Q50 -44 54 -84Q8 -98 -38 -84Z', '#74c8ea') + path('M-24 -84H34L24 -70H-14Z', '#7a3f56') + path('M6 -88V-146L38 -92ZM1 -90V-134L-24 -92Z', '#fffaf0') + path('M6 -88V-146L16 -90Z', '#e3c896') + line('M-30 -60h14M22 -56h16', '#fff', 2.6, 'opacity=".8"');

let ic = sahne(false);
const yol = 'M390 600Q500 562 610 576Q710 604 800 604Q900 600 1000 588Q1110 580 1210 560';
ic += line(yol, '#0b0d33', 38, 'opacity=".28" transform="translate(0 -7)"') + line(yol, dark(KAGIT, .2), 34, 'transform="translate(0 4)"') + line(yol, KAGIT, 32) + line(yol, '#c79a6a', 4, 'stroke-dasharray="1 15"');
ic += don(516, 560, agac(172, 292, '#2b9a80'), pencere, 0) + don(652, 526, golcuk, kale, 0.9) + don(1068, 562, koyEv, koyDeniz, 7.4 + 0);
// kelimeler ve onlardan kopup iple çekilen işaretler
const im = (x, y, b, i, d, k = '') => g(asili(x, y, b, i, 'az'), `class="nk-im${k}" style="animation-delay:-${d}s"`);
ic += at(524, 518, kelime('cam', 60)) + im(524 - 44, 544, cengel(MERCAN, 9), 1, 0, 2) + at(654, 526, kelime('gol', 56)) + im(654 + 6, 479, ikili(SARI, 9.5), 2, .9) + at(1064, 536, kelime('koy', 60)) + im(1064, 484, ikili(SARI, 10), 3, 7.4);
// boşta sallananlar
ic += asili(706, 316, glow(0, 0, 46, 'nk-pnane') + nokta(0, 0, 15, NANE), 1) + asili(616, 268, cengel(SARI, 9), 3) + asili(880, 292, breve(NANE), 2) + asili(1128, 300, glow(0, 0, 44, 'nk-pmercan') + cengel(MERCAN, 9), 4) + asili(1010, 232, ikili(LILA, 9), 0);
// rulolar ve dantel saçak
ic += [400, 1168].map(x => rect(x - (x < 800 ? 0 : 10), 156, 42, 456, 0, '#0b0d33', 'opacity=".28"') + rect(x, 150, 32, 470, 4, 'url(#nk-rulo)') + line(`M${x + 22} 160V610`, '#c79a6a', 1.6, 'opacity=".6"')).join('');
ic += g(many(20, i => circ(420 + i * 40, 172, 21, '#0b0d33', 'opacity=".25" transform="translate(0 6)"')) + many(20, i => circ(420 + i * 40, 170, 21, i % 2 ? LILA : lite(LILA, .22)) + circ(420 + i * 40, 178, 5, '#4c3f86')) + rect(400, 150, 800, 18, 0, dark(LILA, .12)));
body += g(ic, 'clip-path="url(#nk-sahne)"');

// çerçevenin ampulleri: bir tanesinin noktası eksik
const ampul = (x, y, i) => i === 9 ? circ(x, y, 6, '#38222e') + `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${KAGIT}" stroke-width="2.5" stroke-dasharray="4.5 3.350"/>` : g(glow(x, y, 27, 'nk-psari', 'opacity=".55"') + circ(x, y, 9.5, '#8a5a30') + circ(x, y, 8, '#ffe9a8') + circ(x - 2.5, y - 2.5, 2.6, '#fff'), `class="nk-yan" style="animation-delay:-${(i % 2) * 1.6}s"`);
{ let i = 0; for (let x = 400; x <= 1200; x += 57.14) if (x < 640 || x > 960) body += ampul(n(x), 120, i++); for (let y = 176; y < 620; y += 58) { body += ampul(364, y, i++); if (y < 340 || y > 470) body += ampul(1236, y, i++); } }
// tabela
body += slab(660, 74, 280, 66, 18, '#574078') + rect(670, 82, 260, 46, 12, KAGIT) + `<text x="800" y="117" font-size="38" letter-spacing="1.5" class="nk-yazi" fill="${GECE}">noktasız</text>`;
// kol: ruloyu çeviren dişli
body += rect(1226, 392, 44, 30, 6, '#5c3b3a') + at(1262, 407, g(path(star(0, 0, 40, .84, 14), '#9c6a24') + circ(0, 0, 31, '#e2b04a') + circ(0, 0, 24, '#c08a30') + many(5, i => circ(Math.cos(i * 1.257) * 17, Math.sin(i * 1.257) * 17, 5, '#6b4420')) + line('M0 0L0 -62', '#8a5a22', 15) + line('M0 0L0 -62', '#f0c66a', 9) + circ(0, 0, 9, '#fff0c0') + circ(0, -64, 17, dark(MERCAN, .3)) + circ(0, -66, 16, '#e8705e') + ell(-5, -72, 5, 3.5, '#fff', 'opacity=".6"'), 'class="nk-cark"'));
// sahne önü ışıkları
body += [450, 540, 630, 970, 1060, 1150].map(x => glow(x, 612, 66, 'nk-sicak', 'class="nk-par"') + path(`M${x - 22} 634Q${x - 22} 608 ${x} 608Q${x + 22} 608 ${x + 22} 634Z`, '#e2b04a') + path(`M${x} 608Q${x + 22} 608 ${x + 22} 634H${x + 6}Z`, '#a87428') + rect(x - 25, 632, 50, 7, 3, '#8a5a22')).join('');

// ---------- sol: kavanoz rafları ----------
const camK = (x, y, w, h, ic2, hale, kapak = LILA, k = '') => at(x, y, glow(0, -h / 2, w * 1.25, hale, 'class="nk-par"') + rect(-w / 2, -h, w, h, w * .2, '#dfe6ff', 'opacity=".17"') + ic2 + rect(-w / 2, -h, w, h, w * .2, 'none', 'stroke="#e9ecff" stroke-width="3" opacity=".6"') + line(`M${n(-w / 2 + 10)} ${n(-h + 22)}V-26`, '#fff', 5, 'opacity=".55"') + line(`M${n(w / 2 - 9)} ${n(-h + 30)}V-50`, '#fff', 3, 'opacity=".3"')
  + g(rect(-w * .4, -h - 15, w * .8, 19, 6, dark(kapak, .3)) + rect(-w * .4, -h - 17, w * .8, 16, 6, kapak) + rect(-w * .34, -h - 15, w * .6, 3, 1.5, '#fff', 'opacity=".6"'), k));
const doldur = (w, h, ad, f, sik = .86) => { let s = ''; const sut = Math.floor((w - 12) / ad), sat = Math.floor(h * .72 / ad / sik); for (let j = 0; j < sat; j++) for (let i = 0; i < sut - (j % 2); i++) s += at(-w / 2 + ad / 2 + (w - sut * ad) / 2 + i * ad + (j % 2) * ad / 2, -6 - ad / 2 - j * ad * sik, g(f(i + j * 3), (i + j) % 2 ? 'class="nk-par" style="animation-delay:-' + n(r() * 2.8) + 's"' : ''), { r: r() * 40 - 20 }); return s; };
const top = (q, c) => circ(0, 0, q, c) + circ(-q * .35, -q * .35, q * .26, '#fff');
const raf = y => rect(28, y + 10, 300, 18, 0, '#070822', 'opacity=".35"') + slab(24, y, 304, 20, 5, AHSAP) + path(`M60 ${y + 20}h16v34q-14 -4 -16 -34ZM276 ${y + 20}h16v34q-14 -4 -16 -34Z`, dark(AHSAP, .35));
body += raf(366) + raf(540) + raf(706);
body += camK(92, 366, 84, 92, doldur(84, 92, 34, () => cengel(MERCAN, 7, 1)), 'nk-pmercan', KAGIT) + camK(196, 366, 92, 118, doldur(92, 118, 27, i => top(12, [NANE, '#b9fff2', '#5fc9b5'][i % 3])), 'nk-pnane', MERCAN) + camK(286, 366, 60, 78, doldur(60, 78, 24, () => circ(-5, 0, 5, LILA) + circ(6, 0, 5, LILA), .58), 'nk-isik', SARI);
body += camK(106, 540, 100, 116, doldur(100, 116, 29, i => circ(-7, 0, 6.5, [SARI, '#ffe08a'][i % 2]) + circ(7, 0, 6.5, [SARI, '#ffe08a'][i % 2]), .56), 'nk-psari', NANE) + camK(234, 540, 112, 136, doldur(112, 136, 33, i => top(15, [KAGIT, SARI, '#ffe08a'][i % 3])), 'nk-psari', MERCAN, 'class="nk-kpk"');
// kavanoz etiketleri
body += [[106, 552, () => ikili('#2a2f6e', 5)], [234, 552, () => circ(0, 0, 6, '#2a2f6e')], [92, 378, () => at(0, 0, cengel('#2a2f6e', 8, 1), { s: .56 })], [196, 378, () => circ(0, 0, 6, '#2a2f6e')]].map(([x, y, f]) => at(x, y, rect(-22, -13, 44, 26, 4, KAGIT) + rect(-19, -10, 38, 20, 3, 'none', 'stroke="#c79a6a" stroke-width="1.5"') + f(), { r: -3 })).join('');
// alt raf: kâğıt tomarları
body += [['#f48f86', 52, 40], [NANE, 100, 44], [KAGIT, 150, 46]].map(([c, x, q]) => circ(x + 4, 706 - q / 2, q / 2, dark(c, .25)) + circ(x + 4, 704 - q / 2, q / 2 - 1, c) + circ(x + 4, 704 - q / 2, q / 4, dark(c, .35)) + circ(x + 4, 704 - q / 2, q / 9, '#2a1d3f')).join('') + rect(186, 688, 120, 18, 3, '#e9d3a0') + rect(192, 672, 108, 16, 3, LILA) + rect(184, 658, 112, 14, 3, '#f48f86') + rect(196, 646, 96, 12, 3, NANE) + at(246, 646, agac(44, 62, '#2b9a80'));
// yerde sepet, içinde rulolar
body += shadow(170, 878, 130, 14, .4) + [[108, 700, -14, KAGIT], [150, 676, -4, '#f48f86'], [196, 690, 7, LILA], [232, 716, 16, '#8fd0ea']].map(([x, y, a, c]) => at(x, 860, rect(-19, y - 860, 38, 860 - y, 6, c) + rect(6, y - 860, 13, 860 - y, 5, dark(c, .22)) + ell(0, y - 860, 19, 7, lite(c, .4)) + ell(0, y - 860, 8, 3, dark(c, .45)), { r: a })).join('')
  + path('M72 772H268L248 876H92Z', '#a56a48') + path('M200 772H268L248 876H204Z', '#7d4b38') + many(4, i => line(`M${76 + i * 5} ${794 + i * 22}H${264 - i * 5}`, '#5f3630', 4, 'opacity=".6"')) + many(9, i => line(`M${90 + i * 20} 778L${98 + i * 18} 872`, '#d79a70', 4, 'opacity=".55"')) + slab(64, 762, 212, 20, 8, '#c08058');

// ---------- sağ: kesim masası ----------
body += shadow(1444, 852, 200, 16, .4) + slab(1300, 640, 330, 30, 8, '#96604c') + slab(1318, 670, 30, 178, 5, '#6d4346') + slab(1420, 670, 190, 172, 8, '#7d4f48') + slab(1436, 684, 160, 62, 6, '#96604c') + slab(1436, 758, 160, 62, 6, '#96604c') + circ(1516, 714, 8, '#e2b04a') + circ(1516, 788, 8, '#e2b04a');
body += glow(1500, 520, 220, 'nk-sicak', 'class="nk-par"') + ell(1510, 638, 42, 8, '#51356a') + line('M1510 634V540', '#c79a6a', 9) + path('M1474 470H1546L1572 556H1448Z', 'url(#nk-abajur)') + line('M1490 470L1474 556M1510 470V556M1530 470L1546 556', '#e8a85a', 2.5, 'opacity=".7"') + rect(1446, 552, 128, 7, 3, '#e8705e') + rect(1472, 466, 76, 7, 3, '#e8705e') + path('M1510 494l10 30h-6v10h-8v-10h-6Z', '#c8743f', 'opacity=".6"');
// masadaki kesik kâğıt, makas ve kırpıntılar
const makas = c => line('M-6 4L-74 -30', '#7f86b5', 13) + line('M-6 -4L-74 30', '#aeb5de', 13) + line('M-10 3L-70 -27M-10 -5L-68 25', '#eef0ff', 3.5, 'opacity=".8"') + circ(0, 0, 7, '#e2b04a') + `<ellipse cx="38" cy="24" rx="27" ry="17" fill="none" stroke="${dark(c, .25)}" stroke-width="13" transform="rotate(24 38 24)"/><ellipse cx="38" cy="-24" rx="27" ry="17" fill="none" stroke="${c}" stroke-width="13" transform="rotate(-24 38 -24)"/>` + line('M20 -34Q32 -44 48 -40', '#fff', 3, 'opacity=".5"');
body += path('M1312 632L1330 600L1424 604L1436 634Z', KAGIT) + path('M1330 600L1424 604L1425 608L1329 604Z', '#fff') + line('M1346 626L1362 610L1376 628Z', '#c79a6a', 2, 'stroke-dasharray="5 4"') + at(1346, 640, agac(56, 96, '#2b9a80'), { r: -4 }) + at(1400, 640, agac(46, 74, LILA), { r: 5 });

// duvarda kayıp ilanı
body += at(1394, 462, rect(-43, -56, 90, 118, 3, '#0a0a26', 'opacity=".35"') + rect(-45, -60, 90, 118, 3, KAGIT) + path('M45 58L45 40L27 58Z', '#d9b98a') + `<text y="-38" font-size="19" class="nk-yazi" fill="${dark(MERCAN, .1)}">KAYIP</text>` + rect(-32, -30, 64, 58, 3, '#cbb6e6') + path('M-16 22V12H-6V-6H-14V-14H7V12H16V22Z', GECE) + `<circle cy="-22" r="5.5" fill="none" stroke="${GECE}" stroke-width="2" stroke-dasharray="3.5 2.4"/>` + `<text y="46" font-size="15" class="nk-yazi" fill="${GECE}">1 nokta</text>` + circ(0, -56, 5, MERCAN), { r: 4 });
// tavandan sarkan kâğıt çamlar
body += [[1326, [118, 212, 300], ['#2b9a80', KAGIT, LILA]], [302, [104, 188], [KAGIT, '#2b9a80']], [560, [66], ['#2b9a80']], [1040, [70], [LILA]]].map(([x, ys, cs], i) => at(x, 36, g(line(`M0 0V${ys.at(-1) - 60}`, '#fff1c9', 1.8, 'opacity=".55"') + ys.map((y, j) => at(0, y - 36, agac(ys.length > 1 ? 58 : 38, ys.length > 1 ? 74 : 44, cs[j]))).join(''), `class="nk-sal" style="animation-delay:-${i * 1.1}s"`))).join('');

// ---------- halı: puanlı, bir puanı eksik ----------
body += ell(800, 926, 350, 62, '#0a0a26', 'opacity=".35"') + ell(800, 920, 344, 59, '#6b4f9c') + ell(800, 916, 336, 56, LILA) + ell(800, 916, 312, 48, '#8f74c4') + ell(800, 914, 306, 45, '#a98cd6')
  + [-250, -200, -150, -100, -50, 0, 50, 100, 150, 200, 250].map((d, i) => { const q = Math.sqrt(1 - (d / 285) ** 2) * 36; return (i === 9 ? `<ellipse cx="${800 + d}" cy="${n(915 + q)}" rx="14" ry="6" fill="#8f74c4" stroke="${KAGIT}" stroke-width="2.5" stroke-dasharray="5 4"/>` : ell(800 + d, 915 + q, 14, 6, KAGIT)) + ell(800 + d, 915 - q, 11, 4.5, KAGIT); }).join('') + ell(520, 915, 11, 5, KAGIT) + ell(1080, 915, 11, 5, KAGIT)
  + line(many(40, i => { const a = i / 40 * Math.PI, x = 800 + Math.cos(a) * 344, y = 920 + Math.sin(a) * 59; return `M${n(x)} ${n(y)}l${n(Math.cos(a) * 10)} ${n(5 + Math.sin(a) * 6)}`; }), KAGIT, 3.5, 'opacity=".8"');

// yerdekiler: makas, kırpıntılar, bakır tas
const kirp = (x, y, a, c, d) => at(x, y, path(d, '#0a0a26', 'opacity=".3" transform="translate(3 5)"') + path(d, c) , { r: a });
body += kirp(370, 930, -8, KAGIT, 'M-58 -20L52 -26L60 22L-50 26Z') + at(370, 930, path('M-6 -16L-24 4H-15L-28 18H18L5 4H13Z', '#5a3f68'), { r: -8 }) + at(1372, 944, makas('#3aa88f'), { r: 14, s: .86 })
  + kirp(300, 884, 20, MERCAN, 'M-14 -8L12 -10L8 9Z') + kirp(476, 884, -30, NANE, 'M-16 -6Q0 -14 14 -4L8 8Q-4 0 -12 6Z') + kirp(1010, 976, 12, SARI, 'M-14 -7L14 -5L4 9Z') + kirp(1286, 880, 40, LILA, 'M-18 -8L16 -10L12 9L-10 10Z') + kirp(440, 978, -14, KAGIT, 'M-16 -7L16 -9L8 10Z') + kirp(660, 980, 8, KAGIT, 'M-13 -6L12 -8L9 8Z');
const TX = 1204, TY = 930;
body += shadow(TX, TY + 34, 104, 15, .4) + path(`M${TX - 88} ${TY - 26}Q${TX - 80} ${TY + 36} ${TX - 34} ${TY + 40}H${TX + 34}Q${TX + 80} ${TY + 36} ${TX + 88} ${TY - 26}Z`, 'url(#nk-bakir)') + path(`M${TX + 20} ${TY + 40}H${TX + 34}Q${TX + 80} ${TY + 36} ${TX + 88} ${TY - 26}H${TX + 60}Q${TX + 58} ${TY + 20} ${TX + 20} ${TY + 40}Z`, '#5f2c2a', 'opacity=".45"') + many(14, i => circ(TX - 66 + (i % 7) * 21 + (i > 6 ? 8 : 0), TY - 1 + (i > 6 ? 16 : 0), 3.4, '#ffd0a0', 'opacity=".45"'))
  + ell(TX, TY - 26, 92, 20, '#f6b27c') + ell(TX, TY - 26, 83, 15, '#6b3426') + ell(TX, TY - 22, 74, 11, '#2f3a86') + ell(TX - 4, TY - 22, 26, 7, '#fff3cf') + line(`M${TX - 54} ${TY - 22}h16M${TX + 32} ${TY - 20}h22M${TX - 40} ${TY - 16}h20`, '#a9b4f5', 2.4, 'opacity=".8"') + line(`M${TX - 76} ${TY - 12}Q${TX - 70} ${TY + 18} ${TX - 48} ${TY + 28}`, '#ffe0bd', 5, 'opacity=".7"');

// ---------- Ilgın ----------
const GOVDE = 'M-118 0Q-146 0 -146 -28V-40Q-146 -66 -118 -66H-108Q-88 -66 -88 -86V-230Q-88 -250 -108 -250H-116Q-140 -250 -140 -274V-296Q-140 -320 -114 -320H58Q88 -320 88 -290V-86Q88 -66 108 -66H118Q146 -66 146 -40V-28Q146 0 118 0Z';
const kolR = '#ee4a44';
const goz = x => at(x, -206, circ(0, 3, 41, '#a81f35', 'opacity=".45"') + circ(0, 0, 39, '#fff') + circ(0, 0, 39, 'url(#nk-goz)') + g(g(circ(0, -5, 22, CAM) + circ(0, -5, 22, 'none', `stroke="${dark(CAM, .4)}" stroke-width="3"`) + circ(0, -5, 13, '#0d1117') + circ(-8, -14, 7.5, '#fff') + circ(8, 5, 3.6, '#fff', 'opacity=".9"'), 'class="goz" data-r="10"')
  + g(path('M-42 -134H42V-52Q0 -40 -42 -52Z', '#ff8673', 'stroke="#c22f3a" stroke-width="3"'), 'class="nk-kapak"'), 'clip-path="url(#nk-gk)"'));
const el = circ(0, 0, 17, dark(kolR, .2)) + circ(0, -2, 16, '#ff7a69') + ell(-5, -8, 6, 3.5, '#fff', 'opacity=".45"');
const cizme = path('M-17 -26H17V-8Q17 6 4 6H-30Q-42 6 -38 -6Q-34 -14 -17 -16Z', dark('#2fa58f', .32)) + path('M-17 -28H17V-10Q17 0 4 0H-30Q-41 0 -37 -9Q-33 -16 -17 -18Z', '#38b89f') + rect(-19, -33, 38, 11, 5, KAGIT) + line('M-31 -9Q-26 -13 -18 -14', '#fff', 3, 'opacity=".6"');
/** Ayakları (0,0)'da; gece: kollar aşağıda, hayran hayran aya bakıyor */
const ilgin = gece => ell(0, 6, 128, 13, '#0a0a26', 'opacity=".38"') + g(
  line('M-46 -44V-20', dark(kolR, .25), 22) + line('M46 -44V-20', dark(kolR, .25), 22) + at(-46, -2, cizme) + at(46, -2, cizme, { s: [-1, 1] })
  + at(0, -36,
    // sağ kol (el sallayan) gövdenin arkasında başlar
    (at(82, -112, g(line('M0 0Q42 4 66 -44', dark(kolR, .22), 21, 'transform="translate(0 4)"') + line('M0 0Q42 4 66 -44', kolR, 21) + at(68, -50, el + line('M12 -10L20 -20', '#ff7a69', 10)), 'class="nk-kol"')))
    + path(GOVDE, dark('#d8323a', .28)) + path(GOVDE, 'url(#nk-govde)', 'transform="translate(0 -7)"') + path(GOVDE, 'url(#nk-yan)', 'transform="translate(0 -7)"')
    + line('M-126 -296Q-124 -309 -110 -309H52Q74 -309 76 -292', '#fff', 6, 'opacity=".55"') + line('M-132 -48Q-130 -60 -116 -61', '#fff', 5, 'opacity=".4"')
    + line('M-72 -262Q-50 -280 -26 -270', '#a81f35', 8) + line('M26 -272Q50 -284 70 -264', '#a81f35', 8)
    + goz(-41) + goz(41) + ell(-62, -152, 17, 10, '#ffb199', 'opacity=".75"') + ell(62, -152, 17, 10, '#ffb199', 'opacity=".75"')
    + (gece ? line('M-16 -148Q0 -134 16 -148', '#7a1230', 7) : path('M-24 -154Q0 -148 24 -154Q24 -124 0 -124Q-24 -124 -24 -154Z', '#7a1230') + path('M-14 -132Q0 -142 14 -132Q8 -124 0 -124Q-8 -124 -14 -132Z', '#ff9d9d') + path('M-15 -153Q0 -149 15 -153L13 -145Q0 -142 -13 -145Z', '#fff'))
    // sol kol, çengel baston
    + (line('M-84 -108Q-126 -100 -146 -124', dark(kolR, .22), 21, 'transform="translate(0 4)"') + line('M-84 -108Q-126 -100 -146 -124', kolR, 21)
      + at(-166, -58, line('M-6 80L-6 -62Q-6 -92 20 -92Q44 -90 42 -66', dark(SARI, .35), 15, 'transform="translate(2 3)"') + line('M-6 80L-6 -62Q-6 -92 20 -92Q44 -90 42 -66', SARI, 14) + line('M-9 60V-60Q-8 -86 14 -88', '#fff', 3.5, 'opacity=".6"')) + at(-160, -122, el))
    // atkı
    + path('M-88 -114Q0 -94 88 -114Q101 -112 100 -97Q99 -84 88 -82Q0 -62 -88 -82Q-99 -84 -100 -97Q-101 -112 -88 -114Z', dark(LILA, .3)) + path('M-88 -116Q0 -96 88 -116Q101 -114 100 -101Q99 -90 88 -88Q0 -68 -88 -88Q-99 -90 -100 -101Q-101 -114 -88 -116Z', '#c9aeea') + [-76, -40, 0, 38, 82].map(x => line(`M${x} ${n(-108 + (1 - (x / 94) ** 2) * 9)}L${x * .98} ${n(-84 + (1 - (x / 94) ** 2) * 7)}`, KAGIT, 9)).join('')
    + g(path('M40 -90L74 -92L84 -26L44 -22Z', dark(LILA, .28)) + path('M40 -92L74 -94L82 -32L46 -28Z', '#c9aeea') + line('M46 -62L77 -65M48 -44L79 -47', KAGIT, 8) + line('M49 -28v9M59 -29v9M69 -30v9M79 -32v9', '#c9aeea', 4)) + rect(36, -100, 42, 26, 10, '#dcc6f4'))
, 'class="nk-nefes"');

const YER = 912;
// uçuşan ışık tozu
body += many(8, i => circ(430 + r() * 740, 640 + r() * 200, 1.6 + r() * 2.2, '#fff1c9', 'class="nk-par" opacity=".6"'));
body += glow(CX, 700, 300, 'nk-isik', 'opacity=".5"');
body += at(CX, YER, ilgin(false), { x2: 'class="kisi"' });
// noktanın boş yeri
body += at(CX, NY, g(glow(0, 0, 92, 'nk-hale', 'opacity=".55"') + `<circle r="50" fill="none" stroke="#1b1f4b" stroke-width="13" stroke-dasharray="21 18.300" stroke-linecap="round" opacity=".35"/><circle r="50" fill="none" stroke="#fff6dc" stroke-width="7.5" stroke-dasharray="21 18.300" stroke-linecap="round"/>`, 'class="nk-halka"'));
// zil: kavanozdan fırlayan nokta
body += at(CX, NY, g(g(glow(0, 0, 110, 'nk-hale') + nokta(0, 0, 50, '#ffe08a'), 'class="nk-uy"'), 'class="nk-ux"'));
body += rect(0, 0, 1600, 1000, 0, 'url(#nk-golge)');

// ---------- ışık kapanınca: ay noktanın yerine oturur, "iyi geceler" ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#060820', 'opacity=".74"');
let gic = sahne(true) + line(yol, '#6f6aa8', 30, 'opacity=".8"') + at(516, 560, agac(172, 292, '#1d4a66')) + at(1068, 562, ev(-92, 48, 66, '#3b3b78', '#26275c') + ev(40, 50, 78, '#3b3b78', '#26275c', 30) + ev(-52, 98, 92, '#454586', '#2c2d66', 44) + pen(-76, -50) + pen(58, -62) + pen(-34, -70) + pen(16, -70));
gic += [400, 1168].map(x => rect(x, 150, 32, 470, 4, '#3a3566')).join('') + rect(400, 150, 800, 20, 0, '#3a3566') + many(20, i => circ(420 + i * 40, 170, 21, i % 2 ? '#3a3566' : '#453f78'));
ortu += g(gic, 'clip-path="url(#nk-sahne)"') + at(CX, YER, ilgin(true)) + rect(0, 0, 1600, 1000, 0, 'url(#nk-ayisik)') + glow(CX, NY, 300, 'nk-hale', 'opacity=".5" class="nk-par"');
ortu += at(CX, YER, g(at(0, -36, goz(-41) + goz(41)), 'class="nk-nefes"'));
const ince = (x, y, b, s, x2 = '') => `<text x="${x}" y="${y}" font-size="${b}" font-weight="400" font-family="Rubik, 'Segoe UI Light', 'Segoe UI', system-ui, sans-serif" fill="#fff3cf" ${x2}>${s}</text>`;
ortu += ince(968, 869, 80, 'yi geceler');
ortu += ell(TX - 4, TY - 22, 26, 7, '#fff3cf', 'class="nk-par"');
ortu += [[234, 540, 'nk-psari', SARI], [106, 540, 'nk-psari', SARI], [196, 366, 'nk-pnane', NANE], [92, 366, 'nk-pmercan', MERCAN]].map(([x, y, h, c]) => glow(x, y - 48, 92, h, 'opacity=".7" class="nk-par"') + many(9, i => circ(x - 26 + (i % 3) * 26 + r() * 14 - 7, y - 18 - Math.floor(i / 3) * 25 - r() * 8, 6 + r() * 4, i % 2 ? c : lite(c, .5)))).join('');
ortu += many(22, i => path(star(60 + r() * 1480, 60 + r() * 700, 3 + r() * 5, .3, 4), '#fff1c9', `opacity="${n(.3 + r() * .5)}"`));

// çizgi uçları her yolda tekrarlanmasın: ortak öznitelikler tek grupta
const UC = ' stroke-linecap="round" stroke-linejoin="round"';
const topla = s => `<g${UC}>` + s.replace(/<(circle|ellipse)(?![^>]*linecap)([^>]*dasharray)/g, '<$1 stroke-linecap="butt"$2').replaceAll(UC, '') + '</g>';
save('noktasiz', { defs, css, body: topla(body), ortu: topla(ortu) });
