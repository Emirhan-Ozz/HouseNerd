// FightNerd: duvarı açık duran bir çizgi roman sayfası olan oda. Ortada yumrukla açılmış dev bir delik var; kötüler içeride ellerinde numarayla sıra bekliyor.
// Kareler sırayla canlanır: şehirde pelerinli gölge geçer, yaylı eldiven silgi torbasına vurur, "PAT!" patlar, ikinci yumrukta "GÜM!" olur. Önek: fg-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, poly, star, lin, rad, clip, glow, shadow, mix, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
import { isikDefs, isikCss, derin, gok, sehir, huzme, iz, los, lamba, kose, yansima, bokeh, damar } from './isik.mjs';

const r = rng(438), MU = '#14121f', KG = '#fbf3e0', KIR = '#e8262e', SAR = '#ffc21f', MAV = '#23a7e0', MOR = '#7a4de0';
const YAZI = 'font-style="italic" stroke-linejoin="round" paint-order="stroke"', INK = (w = 6) => `stroke="${MU}" stroke-width="${w}" stroke-linejoin="round"`;
/** Kalın konturlu, arkasına doğru uzayan çizgi roman yazısı */
const ses = (x, y, b, renk, s, a = 0, k = .2, kat = 3) => at(x, y, many(kat, i => text((kat - i) * b * .035, (kat - i) * b * .045, b, MU, s, `${YAZI} stroke="${MU}" stroke-width="${n(b * k)}" style="font-weight:900"`)) + text(0, 0, b, renk, s, `${YAZI} stroke="${MU}" stroke-width="${n(b * k)}" style="font-weight:900"`), { r: a });
const patla = (x, y, R, k, p, renk, a = 0, w = 8) => path(star(x, y, R, k, p, a), renk, INK(w));

// ---------- Nerdy: kâğıt beyazı, maskeli, pelerinli, elinde kalem kılıç ----------
const tam = nerdy(), bos = nerdy('@S@'), i0 = bos.indexOf('@S@'), PERVANE = tam.slice(i0, tam.length - (bos.length - i0 - 3));
const boya = s => s.replaceAll('#5fae58', '#ecd9b4').replaceAll('#93cf7b', '#fff6e4').replaceAll('#41713f', KIR).replaceAll('#33502f', MU).replaceAll('#f0533f', SAR).replaceAll('#c22f22', '#c98a00').replaceAll(mix('#93cf7b', '#ffffff', .12), '#2b2740').replaceAll(mix('#5fae58', '#000000', .4), MU).replaceAll('fill="#fff" stroke="#cfdae6"', `fill="${SAR}" stroke="#c98a00"`).replaceAll('#cfdae6', '#c98a00');
const PELERIN = g(path('M46 96Q20 108 6 145Q24 138 38 146Q58 139 80 146Q102 139 122 146Q136 138 154 145Q140 108 114 96Z', '#8f0f1f') + path('M46 96Q24 108 12 140Q26 134 38 141Q58 134 80 141Q102 134 122 141Q134 134 148 140Q136 108 114 96Z', KIR) + line('M44 104Q32 118 28 134M116 104Q128 118 132 134M62 122V136M98 122V136', '#a30f1d', 2.4), 'class="wn-pelerin"');
const MASKE = path('M33 66Q80 50 127 66L126 86Q104 100 80 89Q56 100 34 86Z', MU) + g(path('M124 68L150 58L145 69L156 75L126 80Z', MU), 'class="wn-bag"');
const KALEM = at(27.7, -24.3, rect(-6, 14, 12, 11, 3, '#ff8fb0') + rect(-6, 9, 12, 7, 0, '#cfd6e2') + line('M-6 11.5H6M-6 14H6', '#8d97a8', 1) + rect(-6, -66, 12, 75, 0, '#ffc21f') + rect(-6, -66, 4, 75, 0, '#ffe08a') + rect(3, -66, 3, 75, 0, '#d99400') + path('M-6 -66L0 -86L6 -66Q3 -69 0 -66Q-3 -69 -6 -66Z', '#f6d9a8') + path('M-2.2 -78.7L0 -86L2.2 -78.7Z', MU) + `<path d="M-6 25V-66L0 -86L6 -66V25Z" fill="none" stroke="${MU}" stroke-width="2.2" stroke-linejoin="round"/>`, { r: 24 });
let K = boya(bos).replace('@S@', PERVANE); const agiz = '<path d="M66 100Q80 104 94 100Q93', kol = '<g class="wn-kol">'; if (!K.includes(agiz) || !K.includes(kol)) throw new Error('maske ya da kol yeri bulunamadı');
K = K.replace(agiz, MASKE + agiz).replace(kol, kol + KALEM); const bas = K.indexOf('<g class="wn-nefes">') < 0 ? K.indexOf('<g ') : K.indexOf('<g class="wn-nefes">'); K = K.slice(0, bas) + K.slice(bas).replace('>', '>' + PELERIN);
export const KISI = K.replaceAll('wn-', 'fg-');
export const kisiDefs = boya(nerdyDefs).replaceAll('#bee2b0', '#fffdf6').replaceAll('#4c8b46', '#cbb488').replaceAll('#346030', '#8d7750').replaceAll('wn-', 'fg-');
// odadaki Nerdy: gövdesi ve şapkası mürekkeple çevrili, pelerini geniş ve kıvrımlı (maskota giden çizim değişmez)
const KONTUR = rect(36, 36, 88, 92, 26, MU, INK(6)) + path('M50 42C50 22 62 13 80 13C98 13 110 22 110 42L113 43Q115 48 111 50Q80 41 49 50Q45 48 47 43Z', MU, INK(5));
const GENIS = g(path('M44 92Q10 104 -14 142Q4 136 16 145Q32 136 48 146Q64 138 80 147Q96 138 112 146Q128 136 144 145Q156 136 174 142Q150 104 116 92Z', '#8f0f1f', INK(3.4)) + path('M46 94Q16 106 -6 138Q8 134 17 141Q32 132 48 142Q64 134 80 143Q96 134 112 142Q128 132 143 141Q152 134 166 138Q144 106 114 94Z', KIR)
  + path('M40 100Q20 120 17 141Q32 132 48 142Q46 120 56 108ZM120 100Q140 120 143 141Q152 134 166 138Q148 112 126 98Z', '#a80f1f') + line('M34 104Q14 118 2 133M104 112Q110 126 112 138', '#ff8a8f', 2.4, 'opacity=".9"'), 'class="fg-pelerin"');
const ilkBacak = '<path d="M64 124Q60 131', pelerinBas = KISI.indexOf('<g class="fg-pelerin">'), bacakYeri = KISI.indexOf(ilkBacak);
if (pelerinBas < 0 || bacakYeri < pelerinBas) throw new Error('pelerin ya da bacak bulunamadı');
const ODA = KISI.slice(0, pelerinBas) + GENIS + KONTUR + KISI.slice(bacakYeri);

// ---------- baskı dokuları ----------
const nokta = (id, c, b, a = 1) => `<pattern id="${id}" width="${b}" height="${b}" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="${b / 2}" cy="${b / 2}" r="${n(b * .27)}" fill="${c}" fill-opacity="${a}"/></pattern>`;
/** Noktaları aşağı indikçe büyüyen gölge; ton() ile serilir */
const TH = 176, tonlama = (id, c) => `<pattern id="${id}" width="16" height="${TH}" patternUnits="userSpaceOnUse">${many(22, i => { const R = n(.6 + i * .36), y = i * 8 + 4; return i % 2 ? circ(0, y, R, c) + circ(16, y, R, c) : circ(8, y, R, c); })}</pattern>`;
const ton = (x, y, w, a = .3, { c = 'm', h = 1, ters = 0 } = {}) => at(x, y, rect(0, 0, w, TH, 0, `url(#fg-t${c})`, `opacity="${a}"`), { s: [1, ters ? -h : h] });
/** Mürekkep taraması: ucu incelen çizgiler */
const tara = (x, y, adet, boy, aci, ara = 11, a = 1) => at(x, y, path(many(adet, i => { const u = boy * (1 - i / adet * .72), q = i * ara; return `M0 ${n(q - 2.6)}L${n(u)} ${n(q)}L0 ${n(q + 2.6)}Z`; }), MU, a < 1 ? `opacity="${a}"` : ''), { r: aci });
/** Mürekkep lekesi: damlalarıyla */
const leke = (x, y, R, tohum, yassi = .34) => { const q = rng(tohum), p = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, u = R * (i % 2 ? .56 + q() * .14 : .8 + q() * .55); return [Math.cos(a) * u, Math.sin(a) * u]; }), o = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2].map(n).join(' ');
  return at(x, y, path('M' + o(p[21], p[0]) + p.map((k, i) => `Q${n(k[0])} ${n(k[1])} ${o(k, p[(i + 1) % 22])}`).join('') + 'Z' + many(9, () => { const a = q() * 6.28, u = R * (1.25 + q() * .6), b = R * (.05 + q() * .09); return `M${n(Math.cos(a) * u - b)} ${n(Math.sin(a) * u)}a${n(b)} ${n(b)} 0 1 0 ${n(2 * b)} 0a${n(b)} ${n(b)} 0 1 0 ${n(-2 * b)} 0Z`; }), '#171a3a') + path(`M${n(-R * .5)} ${n(-R * .2)}Q${n(-R * .3)} ${n(-R * .52)} ${n(R * .1)} ${n(-R * .5)}Q${n(-R * .2)} ${n(-R * .36)} ${n(-R * .32)} ${n(-R * .1)}Z`, '#8fa2ff', 'opacity=".75"'), { s: [1, yassi] }); };

const P1 = [[26, 28], [560, 28], [500, 392], [26, 392]], P2 = [[1056, 28], [1574, 28], [1574, 360], [1112, 360]], P3 = [[26, 416], [496, 416], [452, 806], [26, 806]], P4 = [[1116, 384], [1574, 384], [1574, 806], [1158, 806]], P5 = [[584, 28], [1032, 28], [1134, 806], [476, 806]];
const CX = 800, CY = 356, tepe = (R1, R2, k, s) => Array.from({ length: 44 }, (_, i) => { const a = i / 44 * Math.PI * 2 - Math.PI / 2, u = i % 2 ? k : 1 + .09 * Math.sin(i * 2.7 + s); return [CX + Math.cos(a) * R1 * u, CY + Math.sin(a) * R2 * u]; });
const DUDAK = tepe(446, 304, .83, 0).filter(([x, y]) => y > 520 && x > 480 && x < 1120).sort((a, b) => a[0] - b[0]); // deliğin alt dudağı
const DELIK = poly(tepe(400, 268, .8, 0)), YIRTIK = poly(tepe(446, 304, .83, 0));

const defs = kisiDefs.replaceAll('#b3dda3', '#fffdf6') + isikDefs('fg') + nokta('fg-n1', MU, 15, .16) + nokta('fg-n2', '#ffffff', 17, .22) + nokta('fg-n3', KIR, 15, .22) + tonlama('fg-tm', MU) + tonlama('fg-tb', '#ffffff') + rad('fg-delik', [[0, '#b04de8'], [.5, '#5a2aa8'], [1, '#1d1150']], .5, .5, .6) + lin('fg-zemin', [[0, '#a8432a'], [1, '#d0623a']]) + lin('fg-ahsap', [[0, '#d99a58'], [1, '#a5662f']])
  + rad('fg-kenar', [[.6, '#1a0b18', 0], [1, '#1a0b18', .36]], .5, .5, .72) + rad('fg-isik', [[0, '#fff3b0', .9], [1, '#fff3b0', 0]]) + rad('fg-goz', [[0, '#ffe45c', .8], [1, '#ffe45c', 0]]) + rad('fg-mavi', [[0, '#6ad8ff', .7], [1, '#6ad8ff', 0]]) + rad('fg-kirm', [[0, '#ff5a6a', .8], [1, '#ff5a6a', 0]])
  + lin('fg-isinyal', [[0, '#fff6b8', .75], [1, '#fff6b8', .2]]) + lin('fg-kitap', [[0, '#3b3270'], [1, '#1d1840']], 'd') + lin('fg-pembe', [[0, '#ff9fc4'], [1, '#f7709f']]) + lin('fg-firca', [[0, '#7a2f35'], [.5, '#4a1d2a'], [1, '#2a1420']])
  + clip('fg-kes', `<path d="${DELIK}"/>`) + clip('fg-kes2', `<path d="M340 0H1260V570H${n(DUDAK.at(-1)[0])}L${DUDAK.slice().reverse().map(p => `${n(p[0])} ${n(p[1] + 14)}`).join('L')}L${n(DUDAK[0][0])} 604H340Z"/>`) + [P1, P2, P3, P4].map((p, i) => clip('fg-p' + (i + 1), `<path d="${poly(p)}"/>`)).join('');

const SURE = 14; // imza sahnenin süresi: iki yumruk %22 ve %58'de
const css = `${isikCss('fg')}
.fg-nefes{animation:fg-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.fg-kol{animation:fg-selam 4.2s ease-in-out infinite}
.fg-kapak{animation:fg-kirp 5s infinite}
.fg-pervane{animation:fg-don 1.1s linear infinite;transform-box:fill-box;transform-origin:center}
.fg-pelerin{animation:fg-dalga 2.2s ease-in-out infinite alternate;transform-origin:80px 98px}
.fg-bag{animation:fg-bag 1.4s ease-in-out infinite alternate;transform-origin:124px 74px}
.fg-kahraman{animation:fg-kahraman ${SURE}s linear infinite}
.fg-sinyal{animation:fg-sinyal 5s ease-in-out infinite}
.fg-yumruk{animation:fg-yumruk ${SURE}s ease-in-out infinite}
.fg-yay{animation:fg-yay ${SURE}s ease-in-out infinite;transform-origin:78px 0}
.fg-torba{animation:fg-torba ${SURE}s ease-in-out infinite;transform-origin:300px 412px}
.fg-carp{animation:fg-carp ${SURE}s linear infinite;transform-box:fill-box;transform-origin:center}
.fg-pat{animation:fg-pat ${SURE}s linear infinite;transform-box:fill-box;transform-origin:center}
.fg-gum{animation:fg-gum ${SURE}s linear infinite;transform-box:fill-box;transform-origin:center}
.fg-irkil{animation:fg-irkil ${SURE}s ease-out infinite}
.fg-kotu{animation:fg-sabir 2.8s ease-in-out infinite}
.fg-suz{animation:fg-suz 7s ease-in-out infinite}
.fg-kas{animation:fg-kas 7s ease-in-out infinite}
.fg-cene{animation:fg-cene 7s ease-in-out infinite}
.fg-cizgi{animation:fg-isin 3s steps(6) infinite}
.fg-no1{animation:fg-no1 ${SURE / 2}s steps(1) infinite}
.fg-no2{animation:fg-no2 ${SURE / 2}s steps(1) infinite}
.fg-kalem{animation:fg-kalem 3.6s ease-in-out infinite alternate}
.fg-damla{animation:fg-damla 5s ease-in infinite}
.fg-dir{opacity:0;transform-box:fill-box;transform-origin:center}
.fg-gkirp{animation:fg-gkirp 4.4s infinite}
.fg-yan{animation:fg-yan 2.4s ease-in-out infinite}
.zil .fg-kol{animation:fg-kes .36s ease-in-out infinite}
.zil .fg-nefes{animation:fg-zipla .5s ease-in-out infinite}
.zil .fg-kotu{animation:fg-egil .5s ease-out forwards;animation-delay:0s!important}
.zil .fg-dir{animation:fg-dir .3s ease-in-out infinite alternate}
.fg-tsal{transform-origin:300px 412px}
.zil .fg-tsal{animation:fg-salla .4s ease-in-out infinite alternate}
@keyframes fg-nefes{50%{transform:scale(1.015,.985)}}
@keyframes fg-selam{0%,58%,100%{transform:rotate(0)}66%{transform:rotate(-26deg)}74%{transform:rotate(30deg)}84%{transform:rotate(-6deg)}}
@keyframes fg-kes{0%,100%{transform:rotate(-28deg)}50%{transform:rotate(34deg)}}
@keyframes fg-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes fg-don{50%{transform:scaleX(.15)}}
@keyframes fg-dalga{from{transform:skewX(-4deg) scale(.97,1)}to{transform:skewX(5deg) scale(1.05,.985)}}
@keyframes fg-bag{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}
@keyframes fg-kahraman{0%{transform:translate(-300px,10px) rotate(0)}2.5%{transform:translate(-240px,-58px) rotate(14deg)}5%,6%{transform:translate(-180px,20px) rotate(0)}8.5%{transform:translate(-136px,-96px) rotate(12deg)}11%,12%{transform:translate(-92px,-56px) rotate(0)}14.5%{transform:translate(-44px,-92px) rotate(12deg)}17%,68%{transform:translate(0,0) rotate(0)}70.5%{transform:translate(52px,-96px) rotate(12deg)}73%,74%{transform:translate(104px,-36px) rotate(0)}78%,100%{transform:translate(250px,-90px) rotate(16deg)}}
@keyframes fg-sinyal{0%,46%,54%,62%,100%{opacity:1}50%{opacity:.55}58%{opacity:.7}}
@keyframes fg-yumruk{0%,18%,27%,54%,63%,100%{transform:translateX(0)}20.5%,56.5%{transform:translateX(-10px)}22%,23%,58%,59%{transform:translateX(62px)}}
@keyframes fg-yay{0%,18%,27%,54%,63%,100%{transform:scaleX(1)}20.5%,56.5%{transform:scaleX(.6)}22%,23%,58%,59%{transform:scaleX(3.5)}}
@keyframes fg-torba{0%,22%,42%,58%,80%,100%{transform:rotate(0)}24.5%{transform:rotate(-9deg)}28%{transform:rotate(6deg)}31.5%{transform:rotate(-4deg)}35%{transform:rotate(2.5deg)}38.5%{transform:rotate(-1deg)}60.5%{transform:rotate(-12deg)}64%{transform:rotate(8deg)}67.5%{transform:rotate(-5deg)}71%{transform:rotate(3deg)}75%{transform:rotate(-1.5deg)}}
@keyframes fg-carp{0%,21.8%,25.5%,57.8%,61.5%,100%{opacity:0;transform:scale(.4)}22.2%,58.2%{opacity:1;transform:scale(1.1)}24%,60%{opacity:1;transform:scale(1)}}
@keyframes fg-pat{0%,21.9%{opacity:0;transform:scale(.2)}22%{opacity:1;transform:scale(.2)}23.4%{transform:scale(1.18) rotate(-4deg)}24.6%{transform:scale(.94) rotate(2deg)}25.6%,40%,43%{opacity:1;transform:none}41.5%{transform:scale(1.04) rotate(-1.5deg)}56.8%{opacity:1;transform:none}57.8%,100%{opacity:0;transform:scale(.8)}}
@keyframes fg-gum{0%,20.8%{opacity:1;transform:none}21.8%,57.9%{opacity:0;transform:scale(.8)}58%{opacity:1;transform:scale(.2)}59.4%{transform:scale(1.2) rotate(5deg)}60.6%{transform:scale(.93) rotate(-3deg)}61.8%,80%,83%{opacity:1;transform:none}81.5%{transform:scale(1.04) rotate(1.5deg)}100%{opacity:1;transform:none}}
@keyframes fg-irkil{0%,22%,26%,58%,62.5%,100%{transform:translateY(0)}23%{transform:translateY(15px)}59%{transform:translateY(22px)}}
@keyframes fg-sabir{0%,70%,100%{transform:translateY(0)}80%{transform:translateY(-9px)}90%{transform:translateY(0)}95%{transform:translateY(-4px)}}
@keyframes fg-suz{0%,8%{transform:translate(0,0)}14%,30%{transform:translate(-7px,9px)}38%,54%{transform:translate(8px,9px)}62%,80%{transform:translate(0,12px)}88%,100%{transform:translate(0,0)}}
@keyframes fg-kas{0%,58%,86%,100%{transform:translateY(0)}64%,80%{transform:translateY(7px)}}
@keyframes fg-cene{0%,58%,86%,100%{transform:translateY(0)}64%,72%,80%{transform:translateY(9px)}68%,76%{transform:translateY(3px)}}
@keyframes fg-egil{to{transform:translateY(var(--fg-in,120px))}}
@keyframes fg-salla{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes fg-isin{to{transform:rotate(24deg)}}
@keyframes fg-no1{50%{opacity:0}}
@keyframes fg-no2{0%{opacity:0}50%{opacity:1}}
@keyframes fg-kalem{0%{transform:translate(-150px,0)}25%{transform:translate(-112px,-16px)}50%{transform:translate(-76px,0)}75%{transform:translate(-38px,-14px)}100%{transform:translate(0,0)}}
@keyframes fg-damla{0%{transform:translateY(0);opacity:0}8%,40%{transform:translateY(0);opacity:1}62%{transform:translateY(96px);opacity:1}63%,100%{transform:translateY(96px);opacity:0}}
@keyframes fg-dir{from{opacity:1;transform:rotate(-5deg) scale(.94)}to{opacity:1;transform:rotate(5deg) scale(1.08)}}
@keyframes fg-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes fg-gkirp{0%,90%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
@keyframes fg-yan{50%{opacity:.6}}
@media(prefers-reduced-motion:reduce){[class^=fg-]{animation:none!important}}`;

// ---------- duvar: açık duran çizgi roman sayfası ----------
const kare = (k, p, renk, ic = '', doku = 'fg-n1') => path(poly(p), MU, 'transform="translate(7 9)" opacity=".22"') + `<g clip-path="url(#fg-p${k})">${path(poly(p), renk) + path(poly(p), `url(#${doku})`) + ic}</g>` + `<path d="${poly(p)}" fill="none" stroke="${MU}" stroke-width="9" stroke-linejoin="round"/>`;
let body = rect(0, 0, 1600, 840, 0, KG) + rect(0, 0, 1600, 840, 0, 'url(#fg-n1)', 'opacity=".3"');

// 1. kare: şehir. Gök sayfanın vaktine uyar, çatıdan göğe gözlük işareti vurur, pelerinli gölge çatıdan çatıya atlar
const EV = [[14, 100, 120], [110, 100, 196], [206, 96, 140], [298, 112, 176], [406, 140, 104]], S1 = '" style="fill:var(--sehir2,#6d3f7c)';
const evler = EV.map(([x, w, h], k) => rect(x, 396 - h, w, h, 0, S1, INK(5)) + rect(x, 396 - h, w, h, 0, MU, 'opacity=".3"') + rect(x + w * .7, 396 - h, w * .3, h, 0, MU, 'opacity=".4"') + rect(x - 4, 390 - h, w + 8, 12, 2, S1, INK(4)) + (k % 2 ? line(`M${x + 22} ${388 - h}v-26M${x + 14} ${372 - h}h16`, MU, 4) : rect(x + 16, 372 - h, 22, 18, 2, S1, INK(4)))).join('')
  + `<path d="${EV.map(([x, w, h]) => many(Math.floor(h / 32) - 1, y => many(Math.floor((w - 20) / 24), k => r() < .5 ? `M${n(x + 11 + k * 24)} ${n(414 - h + y * 32)}h12v16h-12Z` : ''))).join('')}" style="fill:var(--pencere,#ffd98a)"/>`;
const SEHIR = derin(1, gok('fg', 26, 28, 540, 370, { gunes: [150, 116, 40], tohum: 12, yildiz: 20 }) + rect(0, 20, 600, 380, 0, 'url(#fg-n2)') + sehir(0, 396, 560, { tohum: 31, yuk: 190, sira: 1 }));
const SINYAL = `<g class="fg-sinyal">${path('M262 250L196 84Q266 52 332 86L272 250Z', 'url(#fg-isinyal)') + ell(264, 98, 72, 44, '#fff6b8') + ell(264, 98, 72, 44, 'none', 'stroke="#ffe27a" stroke-width="4"') + circ(239, 99, 17, 'none', `stroke="${MU}" stroke-width="8"`) + circ(289, 99, 17, 'none', `stroke="${MU}" stroke-width="8"`) + line('M256 94q8 -6 16 0M222 94l-12 -5M306 94l12 -5', MU, 7)}</g>`;
const KAHRAMAN = at(232, 252, `<g class="fg-kahraman">${path('M4 -44Q-34 -42 -52 -10Q-38 -16 -28 -8Q-16 -18 -4 -10L8 -30Z', KIR, INK(4)) + path('M-4 0L-6 -18L0 -42Q2 -50 14 -50Q28 -50 28 -36L22 -16L24 0H14L12 -14L8 0Z', MU) + rect(-2, -74, 32, 28, 9, MU) + path('M4 -64h9v5h-9ZM18 -64h9v5h-9Z', '#fff')}</g>`);
const BULUT = 'style="fill:var(--bulut,#ffd2bd)" opacity=".92"', bulutlar = path('M360 226q-10 -24 16 -26q8 -26 38 -18q22 -14 38 8q28 -2 24 22q-2 14 -18 14Z', '#fff', `${BULUT} ${INK(4)}`) + path('M36 236q-6 -18 14 -20q8 -18 30 -10q20 -6 26 10q18 4 12 20Z', '#fff', `${BULUT} ${INK(4)}`);
body += kare(1, P1, '#3a2a66', SEHIR + bulutlar + `<g style="opacity:var(--oda-lamba,.9)">${SINYAL}</g>` + evler + path('M252 252h30l6 -16h-42Z', MU) + KAHRAMAN + ton(20, 250, 560, .45), 'fg-n2');

const SX = 1268, SY = 194;
// 3. kare: antrenman köşesi, 4. kare: çizim atölyesi, 5: deliğin açıldığı orta kare
body += kare(3, P3, '#ff7a6b', path('M26 416H300L26 700Z', '#ff9a85') + ton(20, 634, 480, .42) + tara(34, 424, 9, 120, 0, 11, .8), 'fg-n3');
body += kare(4, P4, '#6fcbb8', path('M1574 384V640L1300 384Z', '#93e0cd') + ton(1110, 634, 480, .42) + tara(1566, 524, 9, 110, 180, 11, .8));
body += path(poly(P5), '#f3a9c4') + path(poly(P5), 'url(#fg-n1)') + ton(470, 634, 670, .3) + `<path d="${poly(P5)}" fill="none" stroke="${MU}" stroke-width="9" stroke-linejoin="round"/>` + g(kose('fg', 806), 'opacity=".4"');
body += line('M1214 214L1262 176M1196 560L1262 620L1252 676M404 566L352 610', MU, 5);

// ---------- zemin: kızıl karo, uzaklaştıkça küçülür; süpürgelik üst üste dizilmiş sayfalar ----------
const P = (u, z) => { const s = 1 / (1 - z * .38); return [800 + (u - 800) * s, 826 + 174 * (s - 1) / (1 / .62 - 1)]; }, Z = [0, .2, .42, .66, 1];
let karo = '', isilti = '', derz = ''; for (let z = 0; z < 4; z++) for (let x = -1; x < 14; x++) { const X = x * 124 + (z % 2) * 62, d = poly([P(X, Z[z]), P(X + 124, Z[z]), P(X + 124, Z[z + 1]), P(X, Z[z + 1])]), k = r(); derz += d; if (k < .22) karo += d; else if (k > .8) { const [a, b] = P(X + 14, Z[z] + .03), [c, e] = P(X + 50, Z[z + 1] - .03); isilti += `M${n(a)} ${n(b)}H${n(a + 34)}L${n(c)} ${n(e)}H${n(c - 30)}Z`; } }
body += rect(0, 826, 1600, 174, 0, 'url(#fg-zemin)') + path(karo, '#7d241c', 'opacity=".5"') + path(isilti, '#ffb08a', 'opacity=".28"') + `<path d="${derz}" fill="none" stroke="#5c1813" stroke-width="3.5"/>` + iz([[430, 640, 720, 470]], 842, 1000);
body += rect(0, 798, 1600, 32, 0, '#fffaf0') + line('M0 806H1600M0 812H1600M0 818H1600', '#cdbf9d', 2.4) + line('M0 798H1600', MU, 9) + line('M0 829H1600', MU, 7) + rect(0, 832, 1600, 14, 0, MU, 'opacity=".35"');

// ---------- ışık: loşluk ve şehir karesinden gelen huzme; eşyalar sonra basılır, renkleri canlı kalır ----------
body += g(los(), 'opacity=".5"') + huzme('fg', [[40, 330], [505, 60], [820, 1000], [400, 1000]], true, .8);

// 2. kare: ses patlaması için sarı zemin
body += kare(2, P2, SAR, path(many(20, i => { const a = i / 20 * Math.PI * 2, u = a + .17; return `M${SX} ${SY}L${n(SX + Math.cos(a) * 620)} ${n(SY + Math.sin(a) * 620)}L${n(SX + Math.cos(u) * 620)} ${n(SY + Math.sin(u) * 620)}Z`; }), '#ff9c1f') + ton(1040, 190, 540, .3) + ton(1040, 130, 540, .55, { c: 'b', ters: 1, h: .7 }));

// ---------- sol: askıda iki pelerin, dolap ----------
const YER = 908, TX = 54, DX = 150; // eşyaların bastığı çizgi; torbanın kayması, dolabın ortası
body += yansima('fg', ['fg-esya'], YER, { a: .3, sonduren: '#a8432a' });
const PEL = x => `M${x - 20} 462h40q20 76 18 170q-14 -8 -26 2q-12 -10 -24 0q-12 -10 -26 -2q-2 -94 18 -170Z`, pelerin = (x, ad) => path(PEL(x), MU, 'transform="translate(9 9)" opacity=".28"') + line(`M${x} 448v14`, MU, 6) + path(PEL(x), KIR, INK(6)) + path(`M${x + 8} 464h11q18 74 17 164q-12 -6 -22 2q2 -90 -6 -166Z`, '#a30f1d') + line(`M${x - 22} 486q-8 60 -8 132`, '#ff8a8f', 4) + line(`M${x - 6} 482q-6 66 -6 136`, '#a30f1d', 4) + rect(x - 34, 518, 68, 30, 3, '#fffaf0', INK(4)) + text(x, 540, 18, MU, ad);
body += slab(46, 432, 250, 16, 6, '#8a5a34') + rect(46, 432, 250, 16, 6, 'none', INK(5)) + pelerin(229, 'DÜĞÜN') + pelerin(155, 'İŞ');
body += shadow(DX, YER + 8, 116, 13, .4) + '<g id="fg-esya">' + at(DX, 0, rect(-88, 772, 176, 138, 10, dark('#8a5a34', .4), INK(6)) + [772, 842].map(y => rect(-88, y, 176, 62, 8, 'url(#fg-ahsap)', INK(6)) + damar(-78, y + 6, 156, 50, '#7f4a20', { tohum: y, adet: 4, a: .5 }) + path(`M88 ${y + 8}V${y + 54}Q88 ${y + 62} 80 ${y + 62}H40Q72 ${y + 40} 74 ${y}H80Q88 ${y} 88 ${y + 8}Z`, MU, 'opacity=".3"') + rect(-78, y + 6, 90, 5, 2.5, '#fff', 'opacity=".55"') + circ(0, y + 32, 10, SAR, INK(4)) + circ(-3, y + 29, 3, '#fff')).join(''))
  + line('M1290 770L1256 912M1500 770L1540 912', MU, 22) + line('M1290 770L1256 912M1500 770L1540 912', '#b9793f', 11) + line('M1287 776L1254 908M1497 776L1536 908', '#f0bf85', 3) + '</g>';

// ---------- sağ: arananlar, çizim masası, lamba, gazete yığını ----------
const MX = 1256; // mürekkep şişesinin yeri
body += at(1336, 458, rect(-44, -56, 96, 124, 3, MU, 'opacity=".28"') + rect(-52, -64, 96, 124, 3, '#fff3d6', INK(5)) + text(-4, -42, 15, MU, 'ARANIYOR') + rect(-40, -34, 72, 62, 0, '#ffd3d0', INK(3)) + text(-4, 14, 50, MOR, 'Ş', `transform="rotate(180 -4 -3)" stroke="${MU}" stroke-width="5" paint-order="stroke"`) + text(-4, 50, 17, KIR, '5 KURUŞ') + circ(-4, -66, 5, KIR, INK(3)), { r: -4 });
body += shadow(1398, YER + 8, 210, 18, .42) + slab(1214, 738, 386, 34, 8, '#c98a4a') + damar(1226, 742, 350, 20, '#8a5527', { tohum: 6, adet: 3, a: .5 }) + rect(1214, 738, 386, 34, 8, 'none', INK(6));
body += at(1380, 642, rect(-126, -84, 276, 190, 6, MU, 'opacity=".26"') + rect(-138, -96, 276, 190, 6, '#8a5a34', INK(7)) + rect(-132, -90, 264, 5, 2, '#d9a468') + rect(-122, -82, 244, 162, 2, '#fffef8') + rect(-112, -72, 108, 66, 0, '#bfe6f7', INK(4)) + rect(6, -72, 106, 66, 0, '#ffe08a', INK(4)) + rect(-112, 4, 224, 66, 0, '#ffd3d0', INK(4)) + path('M-110 -8L-66 -70H-46L-96 -8ZM8 -8L40 -8L80 -70H64Z', '#fff', 'opacity=".4"') + circ(-60, -36, 17, '#fff6e4', INK(4)) + rect(-76, -43, 32, 10, 3, MU) + path(star(58, -40, 29, .6, 11), KIR, INK(3)) + line('M-90 40q22 -34 44 -2t44 -2t44 2t44 -2', MU, 5)
  + `<g class="fg-kalem">${line('M92 36L130 -8', MU, 15) + line('M95 32.500L130 -8', SAR, 8) + path('M86 42L90 28L100 37Z', '#f6d9a8', INK(3)) + line('M126 -3L132 -10', '#ff8fb0', 9)}</g>`, { r: -5 });
body += line('M1552 738V566L1482 496', MU, 15) + line('M1552 738V566L1482 496', MAV, 7) + line('M1550 734V568', '#a6e4ff', 2.5) + circ(1552, 566, 12, SAR, INK(5)) + lamba(1432, 596, 230, 'fg-vamp') + path('M1500 466L1432 512Q1416 544 1440 556L1532 502Z', MAV, INK(7)) + path('M1532 502L1440 556Q1432 552 1428 544L1520 486Z', '#14719c') + line('M1494 478L1440 514', '#a6e4ff', 5) + circ(1474, 534, 18, '#fff3b0', INK(4));
body += at(MX, 738, path('M-26 0V-46Q-26 -58 -14 -60V-74H14V-60Q26 -58 26 -46V0Z', '#dcebff', INK(6)) + path('M-22 -3V-32Q0 -40 22 -32V-3Z', '#2a3bb8') + rect(-18, -52, 6, 40, 3, '#fff', 'opacity=".85"') + rect(-17, -86, 34, 14, 4, MU)) + path(`M${MX - 12} 770q2 34 -4 46M${MX + 10} 770q0 22 4 30`, 'none', 'stroke="#2a3bb8" stroke-width="7" stroke-linecap="round"') + `<g class="fg-damla" opacity="0">${path(`M${MX - 16} 812q9 13 0 20q-9 -7 0 -20Z`, '#2a3bb8')}</g>`;
body += leke(1232, 926, 74, 4, .28);
body += shadow(1196, 944, 100, 12, .4) + many(4, i => at(1196 + (i % 2 ? 6 : -4), 926 - i * 16, rect(-82, -8, 164, 17, 3, i % 2 ? '#e6d6b2' : '#f3e8cc', INK(4)) + line('M-74 1H40', '#bfae86', 2))) + at(1194, 854, path('M-84 22L-70 -26H78L90 22Z', '#f8efd8', INK(5)) + text(4, -5, 15.5, MU, 'KURŞUN POSTASI') + line('M-68 1H80', MU, 3) + text(5, 16, 13, KIR, 'NERDY YİNE YENDİ'));
body += g(los(), 'opacity=".25"');

// ---------- delik: kalın yırtık kâğıt, içinde dönen hız çizgileri ----------
body += path(YIRTIK, MU, 'transform="translate(13 20)" opacity=".38"') + path(YIRTIK, '#fffaf0', INK(8)) + path(poly(tepe(424, 287, .82, 0)), '#dccfae') + path(poly(tepe(412, 278, .81, 0)), '#fff6e0') + path(DELIK, 'url(#fg-delik)', INK(8));
const isin = many(30, i => { const a = i / 30 * Math.PI * 2; return i % 2 ? '' : `M${CX} ${CY - 40}L${n(CX + Math.cos(a) * 520)} ${n(CY - 40 + Math.sin(a) * 520)}L${n(CX + Math.cos(a + .085) * 520)} ${n(CY - 40 + Math.sin(a + .085) * 520)}Z`; });

// ---------- kötüler: herkesin elinde sıra numarası ----------
const cerc = () => INK(7), goz = (x, y, R, kiz = 1, c = '#fff') => circ(x - R * 1.15, y, R, c, INK(4)) + circ(x + R * 1.15, y, R, c, INK(4)) + g(circ(x - R * 1.05, y + 1, R * .45, MU) + circ(x + R * 1.05, y + 1, R * .45, MU), 'class="goz" data-r="4"') + (kiz ? line(`M${n(x - R * 2.2)} ${n(y - R * 1.5)}L${n(x - R * .3)} ${n(y - R * .75)}M${n(x + R * 2.2)} ${n(y - R * 1.5)}L${n(x + R * .3)} ${n(y - R * .75)}`, MU, 7) : '');
const fis = (x, y, no, a) => at(x, y, rect(-27, -20, 54, 38, 4, '#fffef8', INK(4)) + rect(-27, -20, 54, 9, 3, KIR) + text(0, 13, 21, MU, no), { r: a }), ayak = (a, b) => line(`M${a} 0V22h-10M${b} 0V22h10`, MU, 8), kotu = ([x, y, s], ic, g0, k = '') => at(x, y, `<g class="fg-kotu" style="animation-delay:-${g0}s${k}">${ic}</g>`, { s });
// kalın kıvrım: mürekkep, gölge yüzü, ana renk, parlama
const kalin = (d, c, w) => line(d, MU, w + 14) + line(d, dark(c, .36), w) + line(d, c, w * .7, 'transform="translate(-3.500 -3.500)"') + line(d, lite(c, .62), w * .14, 'transform="translate(-8 -9)"');
const YAZIM = ayak(-20, 20) + kalin('M34 -24Q30 -4 0 -4T-32 -34Q-30 -58 2 -66T34 -98Q30 -126 0 -126T-34 -106', '#3c7dff', 30) + line('M6 -142q-4 -18 14 -22', MU, 22) + line('M6 -142q-4 -18 14 -22', KIR, 11) + goz(2, -92, 15) + line('M-12 -48q12 -12 26 0', MU, 6) + line('M34 -84L62 -116', MU, 8) + fis(72, -130, '438', 8);
const VIRGUL = ayak(-16, 16) + path('M0 -150C40 -150 62 -122 60 -92C58 -48 34 -12 4 4C14 -24 12 -34 2 -42C-36 -44 -58 -66 -58 -96C-58 -128 -34 -150 0 -150Z', '#ff8a1f', cerc()) + path('M26 -144Q60 -128 60 -92C58 -48 34 -12 4 4C14 -24 12 -34 2 -42Q46 -70 26 -144Z', '#c2500f') + path('M-36 -112Q-30 -134 -6 -138', 'none', 'stroke="#ffe0bd" stroke-width="9" stroke-linecap="round"') + goz(2, -98, 17) + line('M-14 -66h32', MU, 7) + line('M-46 -122L-64 -142', MU, 8) + fis(-70, -158, '439', -9);
const SORU = ayak(-14, 14) + circ(0, -20, 21, '#b06aff', cerc()) + path('M8 -39A21 21 0 0 1 -4 1Q14 -12 8 -39Z', '#6a2fb8') + kalin('M-36 -118Q-36 -158 2 -158T40 -120Q40 -94 14 -84Q0 -78 0 -60', '#b06aff', 32) + goz(4, -128, 14, 0) + line('M-22 -152L-4 -146M32 -154L12 -146', MU, 6) + line('M-40 -84L-66 -62', MU, 8) + fis(-74, -58, '441', -6);
const MANTAR = ayak(-20, 20) + path('M-32 -66H32Q40 -20 30 0H-30Q-40 -20 -32 -66Z', '#ffe9c4', cerc()) + path('M14 -50H33Q39 -20 30 0H12Q24 -24 14 -50Z', '#d9b07a') + path('M-76 -64Q-70 -142 0 -142T76 -64Q40 -50 0 -50T-76 -64Z', KIR, cerc()) + path('M24 -138Q72 -124 76 -64Q56 -56 34 -53Q60 -96 24 -138Z', '#a30f1d') + circ(-38, -92, 13, '#fff') + circ(6, -116, 16, '#fff') + circ(46, -88, 11, '#ffd9d9') + circ(-6, -76, 8, '#fff') + path('M-62 -84Q-52 -122 -24 -130', 'none', 'stroke="#ff8a8f" stroke-width="6" stroke-linecap="round"') + goz(0, -38, 11) + line('M-10 -13q10 -9 20 0', MU, 5) + line('M34 -28L62 -40', MU, 8) + fis(70, -48, '440', 7);
const dis = d => path(d, '#fffdf5', INK(4));
const SOZLUK = path('M-140 -300H134V6H-140Z', '#0d0b18', cerc()) + rect(112, -292, 20, 290, 2, '#f1e3bd') + line(many(7, i => `M${n(115 + i * 2.6)} -290V0`), '#b99f68', 1) + rect(-118, -300, 234, 300, 6, 'url(#fg-kitap)', INK(6)) + rect(-140, -300, 32, 306, 6, '#171331') + many(5, i => rect(-140, -276 + i * 62, 32, 9, 0, '#6a5ad0')) + line('M-100 -292H106M-102 -290V-10', '#8f7df0', 4, 'opacity=".8"') + path('M116 -300V-4H40Q96 -120 84 -300Z', '#0d0b18', 'opacity=".35"') + path('M-100 -240h20M-100 -240v20M104 -240h-20M104 -240v20M-100 -18h20M-100 -18v-20M104 -18h-20M104 -18v-20', 'none', `stroke="${SAR}" stroke-width="5" stroke-linecap="round"`)
  + rect(-88, -280, 184, 36, 4, SAR, INK(4)) + rect(-84, -277, 176, 6, 2, '#ffe89a') + text(4, -254, 25, MU, 'SÖZLÜK') + glow(5, -178, 120, 'fg-goz', 'opacity=".55"') + [-46, 56].map(x => circ(x, -178, 35, '#ffe45c', INK(6)) + path(`M${x + 12} -210A35 35 0 0 1 ${x - 20} -149A40 40 0 0 0 ${x + 12} -210Z`, '#e09b1f')).join('')
  + `<g class="fg-suz">${g(circ(-42, -176, 13, MU) + circ(52, -176, 13, MU) + circ(-46, -181, 4, '#fff') + circ(48, -181, 4, '#fff'), 'class="goz" data-r="8"')}</g><g class="fg-kas">${line('M-94 -230L-12 -192M104 -230L22 -192', MU, 19) + line('M-88 -231L-30 -204M98 -231L40 -204', '#5a4bb0', 4)}</g>`
  + path('M-76 -114H86L74 -34H-64Z', '#5c0712', INK(7)) + `<g class="fg-cene">${path('M-40 -36Q5 -84 50 -36Z', KIR, INK(4)) + line('M5 -56V-38', '#8f0f1f', 4) + dis('M-64 -34l15 -24l16 24l16 -24l16 24l16 -24l16 24l16 -24l16 24l13 -24L74 -34Z')}</g>` + dis('M-76 -114l18 28l18 -28l18 28l18 -28l18 28l18 -28l18 28l18 -28l14 28l6 -28Z');
const KY = [520, 556, 1], KM = [634, 588, .86], KV = [1094, 560, 1], KS = [976, 588, .84], KB = [800, 560, .98];
body += g(g(path(isin, '#b56cff'), `class="fg-cizgi" opacity=".62" style="transform-origin:${CX}px ${CY - 40}px"`) + `<path d="${DELIK}" fill="none" stroke="#0e0730" stroke-width="62" opacity=".42"/>` + ton(380, 430, 850, .5) + `<g class="fg-irkil">${kotu(KB, SOZLUK, .4)}</g>` + path(`M380 640Q600 548 800 562T1220 640V760H380Z`, '#3a1d80') + line('M400 624Q600 548 800 562T1200 624', '#b56cff', 5), 'clip-path="url(#fg-kes)"');
body += g(`<g class="fg-irkil">${kotu(KY, YAZIM, 1.1) + kotu(KM, MANTAR, 2) + kotu(KV, VIRGUL, .7, ';--fg-in:152px') + kotu(KS, SORU, 1.7)}</g>`, 'clip-path="url(#fg-kes2)"');
// deliğin alt dudağı kötülerin önünde
const dd = 'M' + DUDAK.map(p => `${n(p[0])} ${n(p[1] + 14)}`).join('L') + `L${n(DUDAK.at(-1)[0] - 24)} 604L1010 622L930 604L860 630L770 606L690 632L610 604L${n(DUDAK[0][0] + 24)} 600Z`;
body += path(dd, MU, 'transform="translate(6 16)" opacity=".34"') + path(dd, '#fffaf0', INK(7));
// sıra tabelası
body += line('M690 0V46M910 0V46', MU, 7) + line('M688 0V46M908 0V46', '#8d97a8', 2.500) + rect(618, 54, 376, 92, 12, MU, 'opacity=".34"') + rect(612, 44, 376, 92, 12, MU) + rect(620, 50, 360, 74, 8, '#2b2740') + rect(628, 54, 344, 4, 2, '#fff', 'opacity=".35"') + text(724, 97, 29, '#ffe9b0', 'SIRADAKİ') + rect(836, 58, 132, 58, 6, '#1a0508') + glow(902, 88, 92, 'fg-kirm', 'opacity=".5"') + text(902, 104, 46, '#ff5a5a', '437', 'class="fg-no1"') + text(902, 104, 46, '#ff5a5a', '438', 'class="fg-no2" opacity="0"') + path('M840 60H880L850 114H840Z', '#fff', 'opacity=".1"');
// anlatı kutusu
body += rect(344, 56, 192, 78, 0, MU, 'opacity=".3"') + rect(336, 46, 192, 78, 0, SAR, INK(6)) + rect(342, 52, 180, 6, 0, '#ffe89a') + text(432, 82, 25, MU, 'BU SIRADA,') + text(432, 111, 25, MU, 'ALT KATTA...');
// ses patlamaları: birinci yumruk PAT!, ikinci yumruk GÜM!
const patlama = (k, p, dis1, ic1, yaz, s, b, a) => path(star(SX + 10, SY + 14, 172, k, p, a), MU, 'opacity=".34"') + patla(SX, SY, 170, k, p, dis1, a) + patla(SX, SY, 134, k + .04, p, ic1, a + 8, 7) + path(star(SX - 4, SY - 6, 112, k + .1, p, a + 8), '#fff', 'opacity=".16"') + ses(SX - 4, SY + b * .34, b, yaz, s, -8, .22);
body += `<g class="fg-pat">${patlama(.66, 15, '#fffaf0', KIR, '#fff', 'PAT!', 90, 6)}</g><g class="fg-gum" opacity="0">${patlama(.74, 11, '#d8f6ff', '#1f7fd0', '#ffe14a', 'GÜM!', 82, -4)}</g>`;

// ---------- silgi kum torbası ve ona vuran yaylı eldiven ----------
body += shadow(TX + 300, 912, 128, 16, .42) + slab(TX + 262, 398, 76, 18, 5, '#8d97a8') + rect(TX + 262, 398, 76, 18, 5, 'none', INK(5)) + `<g transform="translate(${TX} 0)"><g class="fg-tsal"><g class="fg-torba">${rect(232, 496, 172, 340, 34, MU, 'opacity=".26"') + line('M300 412V446', '#c9d3e6', 9, 'stroke-dasharray="3 12"') + path('M232 486L300 440L368 486', 'none', INK(8)) + rect(214, 478, 172, 340, 34, MU) + rect(222, 484, 156, 326, 28, 'url(#fg-pembe)') + path('M222 660H378V782Q378 810 350 810H250Q222 810 222 782Z', '#3c8dff')
  + path('M338 484H350Q378 484 378 512V782Q378 810 350 810H316Q352 700 338 484Z', MU, 'opacity=".2"') + rect(222, 640, 156, 34, 0, '#f2f5fb') + rect(338, 640, 40, 34, 0, '#b9c4da') + line('M222 640H378M222 674H378', MU, 5) + line('M234 648H330M234 666H330', '#c3cde2', 2.400, 'stroke-dasharray="8 7"') + rect(236, 500, 16, 122, 8, '#ffe0ec') + circ(244, 632, 5, '#ffe0ec') + rect(236, 688, 16, 88, 8, '#a8cfff')
  + circ(276, 556, 21, '#fff', INK(4)) + circ(324, 556, 21, '#fff', INK(4)) + g(circ(278, 557, 9.5, MU) + circ(322, 557, 9.5, MU), 'class="goz" data-r="4"') + line('M254 525L294 540M346 525L306 540', MU, 7) + line('M276 610q24 -20 48 0', MU, 7) + at(348, 596, rect(-24, -8, 48, 16, 5, '#ffe0b8', INK(3)), { r: 34 }) + at(344, 596, rect(-24, -8, 48, 16, 5, '#ffe9cc', INK(3)) + circ(-5, 0, 1.800, '#c9a06a') + circ(5, 0, 1.800, '#c9a06a'), { r: -32 }) + text(300, 748, 36, '#fff', 'SİLGİ', `${YAZI} stroke="${MU}" stroke-width="9"`)}</g></g></g>`;
body += g(line('M78 0l4 -13l5 26l5 -26l5 26l3 -13', MU, 9, 'class="fg-yay" vector-effect="non-scaling-stroke"') + line('M78 0l4 -13l5 26l5 -26l5 26l3 -13', '#e9eef8', 4, 'class="fg-yay" vector-effect="non-scaling-stroke"') + `<g class="fg-yumruk">${path('M110 24Q100 24 100 14V-14Q100 -24 110 -24H122V24Z', '#fffaf0', INK(5)) + path('M118 -26C132 -40 164 -38 168 -10C171 16 158 32 136 32C126 32 118 28 118 22Z', KIR, INK(6)) + path('M168 -10C171 16 158 32 136 32C126 32 118 28 118 22V14C140 22 158 12 160 -24Q167 -18 168 -10Z', '#a30f1d') + path('M128 -24C130 -44 154 -42 152 -24C150 -12 136 -8 130 -14Z', '#ff4a50', INK(5)) + path('M124 2q12 -10 24 -4', 'none', 'stroke="#ffb0b0" stroke-width="5" stroke-linecap="round"')}</g>`, 'transform="translate(40 704)"')
  + at(40, 0, rect(36, 664, 48, 106, 8, '#3c8dff', INK(6)) + rect(70, 667, 11, 100, 4, '#1f5fc4') + rect(42, 670, 7, 60, 3.500, '#b9d9ff') + path(star(59, 720, 15), SAR, INK(3.500)) + circ(59, 688, 6, '#ff5a5f', INK(3)));
body += `<g class="fg-carp" opacity="0">${patla(TX + 222, 700, 62, .5, 9, '#fff', 10, 6) + patla(TX + 222, 700, 36, .5, 9, SAR, 30, 4)}</g>`;

// ---------- önündeki yer: parlama halkası, mürekkep lekeleri, duvar parçaları ----------
const NX = 800, NY = 904, NS = 2.44;
body += leke(566, 944, 92, 9, .3) + path(star(NX, 0, 304, .84, 26, 4), MU, 'transform="translate(0 930) scale(1 .145)"') + path(star(NX, 0, 288, .84, 26, 4), SAR, 'transform="translate(0 919) scale(1 .145)"') + path(star(NX - 8, -12, 250, .86, 26, 4), '#ffe27a', 'transform="translate(0 919) scale(1 .145)"') + ell(NX, 920, 196, 25, '#ff9c1f', INK(4)) + ell(NX - 10, 916, 150, 15, '#ffb84a');
body += [[456, 900, 1, 12], [668, 974, 1.1, -30], [1064, 884, .9, 40], [1000, 972, 1.2, 8]].map(([x, y, s, a]) => ell(x + 6, y + 15 * s, 32 * s, 7 * s, MU, 'opacity=".4"') + at(x, y, path('M-24 8L-14 -16L10 -12L26 6L8 16Z', '#fffaf0', INK(5)) + path('M26 6L8 16L2 4L10 -12Z', '#d6c7a2') + line('M-10 -6L2 2', '#c9b894', 3), { s, r: a })).join('');
body += '<g class="dk4">' + glow(NX, 730, 290, 'fg-isik', 'opacity=".4"') + ell(NX + 22, 920, 150, 14, MU, 'opacity=".5"') + at(NX, NY, g(ODA, `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' }) + '</g>';
body += `<g class="fg-dir">${patla(1076, 690, 104, .68, 13, SAR, 8) + ses(1076, 708, 52, KIR, 'DIRR!', -7)}</g>` + rect(0, 0, 1600, 1000, 0, 'url(#fg-kenar)');

// ---------- en önde: mürekkepli iri fırça ve yırtık sayfa köşesi ----------
const FIRCA = at(292, 890, path('M0 0Q-26 -30 -70 -34L-96 34Q-44 40 0 0Z', '#171a3a', INK(6)) + path('M-20 -12Q-44 -24 -66 -24L-72 -8Q-46 -10 -20 -12Z', '#6f80e0', 'opacity=".8"') + path('M-70 -38H-156V40H-96Q-84 2 -70 -38Z', '#c9a24a', INK(6)) + path('M-82 -32H-152V-14H-88Z', '#ffe9a8') + line('M-112 -36V38M-130 -36V38', '#7d5d1c', 4) + path('M-156 -36Q-300 -60 -480 -44V48Q-300 62 -156 38Z', 'url(#fg-firca)', INK(6)) + path('M-162 -26Q-300 -46 -470 -32V-20Q-300 -32 -162 -14Z', '#e88a80', 'opacity=".55"'), { r: -24 });
const KOSE = at(-74, -6, path('M1612 800L1566 822L1578 850L1524 868L1534 902L1470 918L1478 952L1410 966L1424 1010H1620V800Z', MU, 'transform="translate(-10 -8)" opacity=".35"') + path('M1700 790L1566 822L1578 850L1524 868L1534 902L1470 918L1478 952L1410 966L1424 1060H1700Z', '#e9dcb9', INK(7)) + path('M1700 850L1590 868L1598 894L1548 908L1556 940L1494 952L1500 982L1446 990L1452 1060H1700Z', '#1f7fc0', INK(6)) + ton(1440, 880, 260, .5) + line('M1572 832l8 18l-50 18M1528 876l8 26l-60 16', '#fffaf0', 4));
body += derin(5, leke(262, 948, 66, 21, .4) + FIRCA + KOSE + bokeh('fg', [[1290, 690, 46, .35], [470, 760, 36, .35], [1010, 900, 30, .4]]));

// ---------- ışık kapanınca: kötülerin hepsi karanlıktan korkar; gözlük işareti gökte yanar ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#07050f', 'opacity=".9"'); const kork = (x, y, R, c = '#fff') => `<g class="fg-gkirp" style="transform-box:fill-box;transform-origin:center;animation-delay:-${n(r() * 4)}s">${circ(x - R * 1.15, y, R, c) + circ(x + R * 1.15, y, R, c) + circ(x - R * 1.15, y + R * .1, R * .3, '#07050f') + circ(x + R * 1.15, y + R * .1, R * .3, '#07050f')}</g>`;
ortu += `<g clip-path="url(#fg-p1)">${SEHIR + rect(0, 0, 600, 400, 0, '#07050f', 'opacity=".45"') + glow(264, 98, 150, 'fg-goz', 'opacity=".5"') + SINYAL + evler + path(EV.map(([x, w, h]) => `M${x - 6} 400V${372 - h}h${w + 12}V400Z`).join(''), '#07050f', 'opacity=".5"')}</g>` + rect(336, 46, 192, 78, 0, '#2a2008', INK(6)) + text(432, 82, 25, '#8a6a1a', 'BU SIRADA,') + text(432, 111, 25, '#8a6a1a', 'ALT KATTA...') + `<path d="${YIRTIK}" fill="#0b0716" opacity=".7"/>`;
const gozu = ([x, y, s], a, b, R) => kork(x + a * s, y + b * s, R);
ortu += `<path d="${DELIK}" fill="#0f0826" fill-opacity=".6" stroke="#7a4de0" stroke-width="5"/>` + glow(805, 390, 190, 'fg-goz', 'opacity=".45"') + kork(KB[0] + 5, KB[1] - 176, 30, '#ffe45c') + gozu(KY, 2, -92, 17) + gozu(KM, 0, -38, 12) + gozu(KV, 2, -98, 18) + gozu(KS, 4, -128, 15) + line('M774 452q8 -10 16 0t16 0t16 0t16 0', '#ffe45c', 6);
ortu += `<g class="fg-yan">${glow(800, 92, 250, 'fg-kirm', 'opacity=".6"') + rect(576, 46, 448, 88, 12, '#1a0508', 'stroke="#ff4a4a" stroke-width="5"') + text(800, 101, 31, '#ff6a6a', 'IŞIĞI AÇAR MISINIZ?')}</g>`;
ortu += `<g class="fg-yan" style="animation-delay:-1.2s">${glow(SX, SY + 4, 200, 'fg-mavi', 'opacity=".55"') + `<path d="${star(SX, SY, 150, .68, 15, 6)}" fill="#07050f" stroke="#6ad8ff" stroke-width="6"/>` + text(SX, SY + 24, 62, '#d8f6ff', 'ŞŞŞT', 'font-style="italic"')}</g>`;
ortu += glow(MX, 708, 70, 'fg-mavi') + path(`M${MX - 22} 735V706Q${MX} 698 ${MX + 22} 706V735Z`, '#6a86ff') + `<g transform="translate(${TX} 0)"><g class="fg-torba">${kork(300, 556, 19, '#ff9ac0')}</g></g>`;
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 38, '#0a0814') + `<circle r="41" fill="none" stroke="#fff1d6" stroke-width="7"/>` + ell(0, 0, 23, 26, '#fff') + g(circ(0, 0, 13, KIR) + circ(0, 0, 7, '#0a0814'), 'class="goz" data-r="9"')); ortu += derin(4, gz(61) + gz(99));
save('fightnerd', { defs, css, body, ortu });
