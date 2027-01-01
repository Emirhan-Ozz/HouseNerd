// TennisNerd: Nerdy'nin duvarla maç yaptığı oda. Ralli betikte hesaplanır: top, gölgesi, raket, Nerdy'nin koşusu ve hakemin bakışı aynı saate bağlıdır. Tabelada duvar hep önde, hakem koltuğunda bir saksı var. Işık kapanınca duvardaki top izleri rakibin yüzünü gösterir. Önek: tn-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, star, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
import { isikDefs, isikCss, derin, gok, bulut, sehir, huzme, iz as yerIzi, los, lamba, kose, damar, piril } from './isik.mjs';

const r = rng(1540), TOP = '#dfff3f', TOPG = '#9fc41c', KOYU = '#06353b', KIL = '#d2602f', BANT = '#ff4f5e', KREM = '#fff6e4';
/** Tenis topu; dikişi a derece dönük */
const top = (x, y, R, a = 0) => at(x, y, circ(0, 0, R, TOPG) + circ(-R * .07, -R * .09, R * .91, TOP) + line(`M${n(-R * .82)} ${n(-R * .5)}Q${n(-R * .05)} 0 ${n(-R * .82)} ${n(R * .5)}M${n(R * .82)} ${n(-R * .5)}Q${n(R * .05)} 0 ${n(R * .82)} ${n(R * .5)}`, '#fff', R * .14) + ell(-R * .3, -R * .52, R * .26, R * .14, '#fff', 'opacity=".6" transform="rotate(-28)"'), { r: a });
const raket = (c = BANT) => path('M-3 -17Q-4 -30 -13 -37M3 -17Q4 -30 13 -37', 'none', `stroke="${dark(c, .15)}" stroke-width="3.4"`) + g(many(7, i => line(`M${-15 + i * 5} -83V-31`, '#fff', .9)) + many(9, i => line(`M-18 ${-79 + i * 5.6}H18`, '#fff', .9)), 'clip-path="url(#tn-tel)" opacity=".9"') + ell(0, -57, 18.5, 24.5, 'none', `stroke="${dark(c, .3)}" stroke-width="5.4"`) + ell(0, -57, 18.5, 24.5, 'none', `stroke="${c}" stroke-width="3.8"`) + line('M-14.500 -71A18 24 0 0 1 -4 -80', '#fff', 1.6, 'opacity=".8"') + rect(-3.4, -19, 6.8, 30, 2.4, '#2b2f3a') + line('M-3 -12L3 -9M-3 -6L3 -3M-3 0L3 3', '#5b6272', 1.2) + rect(-4.2, 8, 8.4, 4.6, 2, c);

// ---------- Nerdy: havlu saç bandı, kırmızı bileklik, elinde raket, kafasında top ----------
const SAPKA = `<g class="tn-kafatop">${top(80, 23, 13, 24)}</g>` + path('M34 57Q33 47 36 43Q80 31 124 43Q127 47 126 57Q80 44 34 57Z', '#fff') + path('M34.300 53Q80 40.500 125.700 53L125.900 49Q80 36.500 34.100 49Z', BANT) + line('M42 45.500v3M52 43v3M64 41.200v3M96 41.200v3M108 43v3M118 45.500v3', '#dfe6ef', 1.6);
let K = nerdy(SAPKA).replaceAll('height="6.5" rx="3.2" fill="#cfdae6"', `height="6.5" rx="3.2" fill="${BANT}"`).replaceAll('#e5484d', TOP); const kol = '<g class="wn-kol">'; if (!K.includes(kol)) throw new Error('kol yeri bulunamadı');
K = K.replace(kol, kol + at(27.7, -24.3, raket(), { r: 22 }));
export const KISI = K.replaceAll('wn-', 'tn-');
export const kisiDefs = nerdyDefs.replaceAll('wn-', 'tn-') + '<clipPath id="tn-tel"><ellipse cx="0" cy="-57" rx="17.5" ry="23.5"/></clipPath>';

/** Işıklı tenis topu: tüylü, dikişli, altı gölgeli */
const topg = (x, y, R, a = 0) => `<use href="#tn-top" transform="translate(${n(x)} ${n(y)}) scale(${n(R) / 50})${a ? ` rotate(${a})` : ''}"/><use href="#tn-kure" transform="translate(${n(x)} ${n(y)}) scale(${n(R) / 50})"/>`;

// ---------- ralli: herkesin uyduğu tek saat (sn) ----------
const SURE = 14, NX = 800, NY = 912, NS = 2.44, OMUZ = [NX + 41 * NS, NY - 54 * NS];
/** Kol a derece dönükken, Nerdy (kx, ky) kaymışken raketin ortası */
const raketYeri = (a, kx = 0, ky = 0) => { const q = a * Math.PI / 180, x = 49.1 * NS, y = -77.1 * NS; return [OMUZ[0] + kx + x * Math.cos(q) - y * Math.sin(q), OMUZ[1] + ky + x * Math.sin(q) + y * Math.cos(q)]; };
const HX = 62, YER = [1113, 905], SEK = [raketYeri(40)[0], 713], V = [raketYeri(6), raketYeri(-6, -70), raketYeri(10, 40), raketYeri(-8, 0, -55)], D = [[1000, 263], [572, 323], [1186, 236], [800, 398]], DT = [3.8, 5.1, 6.35, 7.5];
// topun durakları: [an, x, y, uzaklık (0 önde, 1 duvarda), sonraki parçanın kavsi: sayı = yay yüksekliği, 'c' çıkış, 'i' iniş]
const ucus = [[0, ...YER, 0, 'c'], [.45, ...SEK, 0, 'i'], [.9, ...YER, 0, 'c'], [1.35, ...SEK, 0, 'i'], [1.8, ...YER, 0, 'c'], [2.25, ...SEK, 0, 'i'], [2.7, ...YER, 0, 'c'],
  [3.25, ...V[0], 0, 70], [DT[0], ...D[0], 1, 60], [4.55, ...V[1], 0, 84], [DT[1], ...D[1], 1, 70], [5.85, ...V[2], 0, 60], [DT[2], ...D[2], 1, 200], [7.3, ...V[3], 0, 0], [DT[3], ...D[3], 1, 320],
  [8.8, ...YER, 0, 'c'], [9.2, 1113, 712, 0, 'i'], [9.6, ...YER, 0, 'c'], [9.85, 1113, 812, 0, 'i'], [10.1, ...YER, 0, 'c'], [10.28, 1113, 866, 0, 'i'], [10.46, ...YER, 0, 0], [12.2, ...YER, 0, 'c'], [12.65, ...SEK, 0, 'i'], [13.1, ...YER, 0, 'c'], [13.55, ...SEK, 0, 'i'], [SURE, ...YER, 0, 0]];
if (ucus.some((a, i) => i && a[0] <= ucus[i - 1][0])) throw new Error('ralli saati geri gidiyor');
const yz = t => +(t / SURE * 100).toFixed(2) + '%', kare = (ad, l) => `@keyframes tn-${ad}{${l.map(([t, s]) => `${yz(t)}{${s}}`).join('')}}`, hiz = e => `;animation-timing-function:cubic-bezier(${e})`, n2 = v => +v.toFixed(2);
/** Yay: y = düz çizgi - 4h u(1-u); kübik eğri bunu tam tutar */
const kavis = (a, b) => { const d = b[2] - a[2], k = a[4] === 'c' ? 2 : a[4] === 'i' ? 0 : Math.abs(d) < 1 ? 1 : 1 - 4 * a[4] / d; return k === 1 ? '' : hiz(`.33,${n2(k / 3)},.67,${n2((k + 1) / 3)}`); };
const olcek = z => n2(1 - .42 * z);
const KOL = [[0, 30], [.45, 40], [.56, 50], [.9, 30], [1.35, 40], [1.46, 50], [1.8, 30], [2.25, 40], [2.36, 50], [2.7, 46], [3.08, 54], [3.25, 6], [3.38, -36], [3.75, 8], [4.3, 46], [4.55, -6], [4.68, -46], [5.05, 6], [5.6, 52], [5.85, 10], [5.98, -32], [6.35, 0], [6.8, -18], [7.14, -60], [7.3, -8], [7.42, 50], [7.75, 10], [8, -30], [8.25, -8], [8.5, -30], [8.8, -6], [9.3, 0], [11.5, 0], [12.08, 78], [12.2, 76], [12.65, 40], [12.76, 50], [13.1, 30], [13.55, 40], [13.66, 50], [SURE, 30]];
const KOS = [[0, 0, 0], [3.35, 0, 0], [3.9, -40, -12], [4.45, -70, 0], [4.65, -70, 0], [5.2, -16, -13], [5.75, 40, 0], [5.95, 40, 0], [6.45, 18, -9], [6.95, 0, 4], [7.26, 0, -55], [7.34, 0, -55], [7.6, 0, 0], [7.95, 0, -24], [8.2, 0, 0], [8.45, 0, -18], [8.7, 0, 0], [SURE, 0, 0]];
/** Hakem topa bakar: gözleri kayar, saksısı eğilir */
const bakis = ucus.filter((_, i) => i < 1 || i > 5).map(([t, x, y]) => { const a = Math.atan2(y - 468, x - 206 - HX); return [t, n2(Math.cos(a) * 4.4 + (x - 1000) / 260), n2(Math.sin(a) * 8), n2((x - 860) / 70 + (y - 600) / 75)]; });

const defs = kisiDefs + isikDefs('tn')
  + lin('tn-duvar', [[0, '#064e54'], [.4, '#0f8f8e'], [1, '#0a6a70']]) + lin('tn-kil', [[0, '#d9693a'], [.5, '#cf5b2b'], [1, '#9c3b17']]) + rad('tn-kilis', [[0, '#ffc48c', .32], [.6, '#ffb070', .1], [1, '#ffb070', 0]]) + lin('tn-zemin', [[0, '#1a58b8'], [.35, '#1c62c6'], [1, '#0d2f74']]) + lin('tn-kort', [[0, '#3d92f2'], [1, '#1f66cc']]) + lin('tn-ayna', [[0, '#1b5cbe', .1], [.75, '#123f8f', 1]])
  + lin('tn-yankil', [[0, '#ff9a5e', .5], [1, '#ff9a5e', 0]]) + lin('tn-cerceve', [[0, '#fffaf0'], [1, '#d9c9a6']]) + lin('tn-demirH', [[0, '#8ea3b4'], [.35, '#ffffff'], [1, '#8398a9']], 'h') + lin('tn-sari2', [[0, '#ffe27a'], [.5, '#ffc62e'], [1, '#c98a0c']]) + lin('tn-altin', [[0, '#b97a05'], [.3, '#fff0a8'], [.55, '#f0b81f'], [1, '#a86c00']], 'h')
  + lin('tn-pano', [[0, '#0d4f58'], [.5, '#06353b'], [1, '#03222a']]) + rad('tn-isik', [[0, '#fff6c0', .85], [.4, '#fff0b0', .3], [1, '#fff6c0', 0]]) + lin('tn-koni', [[0, '#fffbe0', .5], [.45, '#fff3c0', .12], [1, '#fff3c0', 0]]) + lin('tn-perde', [[0, '#03161b', 0], [.18, '#03161b', .78], [.7, '#03161b', .78], [1, '#03161b', 0]]) + rad('tn-sari', [[0, '#eaff6a', .75], [1, '#eaff6a', 0]]) + rad('tn-mavi', [[0, '#7ae8ff', .6], [1, '#7ae8ff', 0]]) + rad('tn-kenar', [[.55, '#021a1f', 0], [1, '#021a1f', .58]], .5, .48, .74)
  + rad('tn-tg', [[0, '#f4ff8a'], [.5, TOP], [1, '#a3c81e']], .38, .32, .75) + rad('tn-kg', [[.45, '#2c3a00', 0], [1, '#2c3a00', .5]], .4, .34, .7) + rad('tn-ontop', [[0, '#94b02a'], [.42, '#4c6616'], [1, '#101d0a']], .5, .1, .85) + rad('tn-yes', [[0, '#9df08f', .34], [.6, '#9df08f', .12], [1, '#9df08f', 0]]) + rad('tn-toz', [[0, '#fff0dc', .95], [.55, '#ffd3ab', .7], [1, '#f2a671', 0]])
  + `<g id="tn-top"><circle r="50" fill="url(#tn-tg)"/><path d="M-41 -25Q-2 0 -41 25M41 -25Q2 0 41 25" fill="none" stroke="#fbfff0" stroke-width="6.500" stroke-linecap="round"/><path d="M-39 -31Q6 0 -39 31M39 -31Q-6 0 39 31" fill="none" stroke="#8fae15" stroke-width="1.6" opacity=".7"/></g><g id="tn-kure"><circle r="50" fill="url(#tn-kg)"/><ellipse cx="-17" cy="-27" rx="14" ry="7" fill="#fff" opacity=".65" transform="rotate(-30 -17 -27)"/></g>`
  + `<g id="tn-izi"><ellipse rx="23" ry="17" fill="#ffd9a0" opacity=".14"/><path d="M-15 -4C-14 -13 4 -15 12 -9C19 -4 17 8 7 11C-5 15 -17 8 -15 -4Z" fill="#ecdc7c" opacity=".42"/><path d="M-9 -5C-5 -11 7 -10 9 -4C10 3 0 7 -6 4Q-11 1 -9 -5Z" fill="#f6f2a8" opacity=".38"/><path d="M-12 6Q0 14 12 5" stroke="#8a3510" stroke-width="2" fill="none" opacity=".35"/></g>`
  + `<g id="tn-puf"><circle r="42" fill="url(#tn-toz)"/><circle cx="-34" cy="-12" r="17" fill="url(#tn-toz)"/><circle cx="31" cy="-20" r="20" fill="url(#tn-toz)"/><circle cx="22" cy="28" r="18" fill="url(#tn-toz)"/><circle cx="-24" cy="27" r="15" fill="url(#tn-toz)"/><circle r="36" fill="none" stroke="#fff3da" stroke-width="5" opacity=".8"/><path d="M-58 -26l9 5M52 -40l-8 8M58 20l-10 -3M-44 46l7 -9M4 -62v10" stroke="#ffe3c0" stroke-width="6" stroke-linecap="round"/></g>`
  + `<pattern id="tn-ag" width="17" height="17" patternUnits="userSpaceOnUse"><path d="M0 0H17M0 0V17" stroke="#0a1418" stroke-width="3.2" fill="none"/><path d="M0 2H17" stroke="#8fb0c0" stroke-width=".8" opacity=".5"/></pattern><pattern id="tn-dz" width="96" height="96" patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><circle cx="24" cy="24" r="9" fill="none" stroke="#fff" stroke-width="3" opacity=".09"/><path d="M66 60q10 8 0 18M78 60q-10 8 0 18" stroke="#fff" stroke-width="3" fill="none" opacity=".09"/></pattern>`
  + `<pattern id="tn-kum" width="58" height="46" patternUnits="userSpaceOnUse"><path d="M4 7h3M22 15h2M41 5h4M50 24h3M12 29h4M33 34h2M5 42h2M26 44h3M47 40h2" stroke="#ffc79a" stroke-width="2" opacity=".4"/><path d="M13 4h3M31 9h3M2 19h3M44 15h3M25 25h4M40 29h3M17 38h3M54 35h2" stroke="#5f1e08" stroke-width="2" opacity=".3"/></pattern>`
  + `<pattern id="tn-tel2" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M0 0H26M0 0V26" stroke="#e8f4d8" stroke-width="3.4" fill="none" opacity=".55"/></pattern>`
  + clip('tn-pen', rect(78, 130, 164, 236, 4, '#000')) + clip('tn-yer', rect(0, 824, 1600, 176, 0, '#000')) + clip('tn-kilk', rect(300, 84, 1000, 722, 4, '#000'));

const css = `${isikCss('tn')}
.tn-e{animation:${SURE}s linear infinite}
.tn-o{animation:${SURE}s infinite;transform-box:fill-box;transform-origin:center}
.tn-nefes{animation:tn-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.tn-kol{animation:tn-vur ${SURE}s ease-in-out infinite}
.tn-kapak{animation:tn-kirp 5s infinite}
.tn-kafatop{animation:tn-denge 2.6s ease-in-out infinite;transform-origin:80px 42px}
.tn-yaprak{animation:tn-salin 4.4s ease-in-out infinite alternate;transform-origin:0 0}
.tn-pin{animation:tn-pin 1.5s infinite}
.tn-camasir{animation:tn-salin 3s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.tn-toz{animation:tn-toz 9s linear infinite}
.tn-bulut{animation:tn-bulut 40s ease-in-out infinite alternate}
.tn-yan{animation:tn-yan 2.6s ease-in-out infinite}
.tn-gkirp{animation:tn-gkirp 4.8s infinite;transform-box:fill-box;transform-origin:center}
.tn-out{opacity:0;transform-box:fill-box;transform-origin:center}
.zil :is(.tn-e,.tn-o){animation:none!important}
.zil .tn-kol{animation:tn-cal .42s ease-in-out infinite}
.zil .tn-nefes{animation:tn-zipla .5s ease-in-out infinite}
.zil .tn-out{animation:tn-out .4s ease-in-out infinite alternate}
@keyframes tn-nefes{50%{transform:scale(1.015,.985)}}
@keyframes tn-cal{0%,100%{transform:rotate(-24deg)}50%{transform:rotate(26deg)}}
@keyframes tn-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes tn-denge{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(5deg)}}
@keyframes tn-salin{from{transform:rotate(-3deg)}to{transform:rotate(3.4deg)}}
@keyframes tn-pin{0%,100%{transform:translate(0,0);animation-timing-function:cubic-bezier(.2,.7,.5,1)}25%{transform:translate(34px,-44px);animation-timing-function:cubic-bezier(.5,0,.8,.4)}48%{transform:translate(74px,-14px);animation-timing-function:cubic-bezier(.2,.7,.5,1)}72%{transform:translate(36px,-50px);animation-timing-function:cubic-bezier(.5,0,.8,.4)}}
@keyframes tn-toz{0%{transform:translate(0,0);opacity:0}20%,70%{opacity:.8}100%{transform:translate(70px,-120px);opacity:0}}
@keyframes tn-bulut{to{transform:translateX(46px)}}
@keyframes tn-yan{50%{opacity:.6}}
@keyframes tn-gkirp{0%,91%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
@keyframes tn-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes tn-out{from{opacity:1;transform:rotate(-4deg) scale(.95)}to{opacity:1;transform:rotate(4deg) scale(1.07)}}
${kare('tx', ucus.map(a => [a[0], `transform:translateX(${n(a[1])}px)`]))}
${kare('ty', ucus.map((a, i) => [a[0], `transform:translateY(${n(a[2])}px)${ucus[i + 1] ? kavis(a, ucus[i + 1]) : ''}`]))}
${kare('ts', ucus.map((a, i) => [a[0], `transform:scale(${olcek(a[3])}) rotate(${i < 7 ? 0 : i < 15 ? (i - 6) * 200 : 1620 + (i < 22 ? (i - 15) * 30 : 180)}deg)`]))}
${kare('golge', ucus.filter((a, i) => i < 1 || i > 5).map(a => [a[0], `transform:translate(${n(a[1])}px,${n(934 - 100 * a[3])}px) scale(${olcek(a[3])});opacity:${a[3] ? .5 : 1}`]))}
${kare('dgolge', [[0, 'transform:translate(1060px,360px);opacity:0'], ...DT.flatMap((t, i) => { const q = i === 3 ? .16 : .3; return [[t - q, `transform:translate(${D[i][0] + 70}px,${D[i][1] + 96}px) scale(1.5);opacity:0`], [t, `transform:translate(${D[i][0] + 9}px,${D[i][1] + 12}px) scale(.9);opacity:.5`], [t + .28, `transform:translate(${D[i][0] + 66}px,${D[i][1] + 90}px) scale(1.5);opacity:0`]]; }), [SURE, 'transform:translate(1060px,360px);opacity:0']])}
${kare('vur', KOL.map(([t, a]) => [t, `transform:rotate(${a}deg)`]))}
${kare('kos', KOS.map(([t, x, y]) => [t, `transform:translate(${x}px,${y}px)`]))}
${kare('kosg', KOS.map(([t, x, y]) => [t, `transform:translateX(${x}px) scale(${n2(1 + y / 130)})`]))}
${kare('bak', bakis.map(([t, x, y]) => [t, `transform:translate(${x}px,${y}px)`]))}
${kare('egil', bakis.map(([t, , , a]) => [t, `transform:rotate(${a}deg)`]))}
${kare('puf', [[0, 'transform:scale(.25);opacity:0'], [.02, 'transform:scale(.3);opacity:1' + hiz('.1,.7,.4,1')], [.5, 'transform:scale(1.25);opacity:.75'], [1.1, 'transform:scale(1.6) translateY(-8px);opacity:0'], [SURE, 'transform:scale(.25);opacity:0']])}
${kare('damga', [[0, 'opacity:0'], [.03, 'opacity:1'], [4.6, 'opacity:1'], [5.6, 'opacity:0'], [SURE, 'opacity:0']])}
${kare('smac', [[0, 'transform:scale(0) rotate(-20deg);opacity:0'], [DT[3], 'transform:scale(.2) rotate(-20deg);opacity:0'], [DT[3] + .2, 'transform:scale(1.2) rotate(4deg);opacity:1'], [DT[3] + .36, 'transform:scale(1) rotate(0);opacity:1'], [DT[3] + 1.5, 'transform:scale(1.04) rotate(0);opacity:1'], [DT[3] + 1.8, 'transform:scale(1.3) rotate(0);opacity:0'], [SURE, 'transform:scale(0) rotate(-20deg);opacity:0']])}
${kare('sac', [[0, 'transform:translate(0,0) scale(.4);opacity:0'], [DT[3] + .04, 'transform:translate(0,0) scale(.4);opacity:0' + hiz('.1,.7,.4,1')], [DT[3] + .1, 'opacity:1'], [DT[3] + .9, 'transform:translate(var(--a),var(--b)) scale(1) rotate(50deg);opacity:1'], [DT[3] + 1.7, 'transform:translate(var(--a),calc(var(--b) + 60px)) scale(.5) rotate(90deg);opacity:0'], [SURE, 'transform:translate(0,0) scale(.4);opacity:0']])}
${kare('flas', [[0, 'opacity:0'], [DT[3], 'opacity:0'], [DT[3] + .1, 'opacity:1'], [DT[3] + .25, 'opacity:.3'], [DT[3] + .4, 'opacity:1'], [DT[3] + 1.2, 'opacity:0'], [SURE, 'opacity:0']])}
${kare('cevir', [[0, 'transform:scaleY(1)'], [8.1, 'transform:scaleY(1)'], [8.28, 'transform:scaleY(0)'], [8.5, 'transform:scaleY(1.12)'], [8.62, 'transform:scaleY(1)'], [13.3, 'transform:scaleY(1)'], [13.42, 'transform:scaleY(.04)'], [13.56, 'transform:scaleY(1)'], [SURE, 'transform:scaleY(1)']])}
${[['s0', 0, 8.28], ['s15', 8.28, 22.28], ['s30', 22.28, 27.42]].map(([ad, a, b]) => { const y = t => +(t / SURE / 2 * 100).toFixed(2) + '%', e = .02; return `@keyframes tn-${ad}{${a ? `0%,${y(a - e)}{opacity:0}` : ''}${y(a)},${y(b - e)}{opacity:1}${ad === 's0' ? `${y(b)},${y(27.4)}{opacity:0}${y(27.42)},100%{opacity:1}` : `${y(b)},100%{opacity:0}`}}`; }).join('')}
@media(prefers-reduced-motion:reduce){[class^=tn-]{animation:none!important}}`;
const an = (ad, ek = '') => `class="tn-e" style="animation-name:tn-${ad}${ek}"`, ano = (ad, ek = '') => `class="tn-o" style="animation-name:tn-${ad}${ek}"`;

// ---------- duvar kâğıdı, tavan kirişi ----------
let body = rect(0, 0, 1600, 830, 0, 'url(#tn-duvar)') + rect(0, 0, 1600, 830, 0, 'url(#tn-dz)') + glow(800, 400, 720, 'tn-mavi', 'opacity=".35"') + kose('tn', 824);
// pencere: dışarısı sayfanın vaktine uyar, cam kırık
const disari = gok('tn', 78, 130, 164, 236, { gunes: [196, 176, 20], yildiz: 14, tohum: 6 }) + g(bulut(70, 212, .8, .85) + bulut(150, 262, .6, .7), 'class="tn-bulut"') + sehir(50, 352, 220, { tohum: 31, yuk: 84 }) + '<path d="M50 392V338h20q16 -18 34 -6q10 -22 34 -10q20 -18 38 2q22 -12 34 8q14 -8 36 4h20v54Z" style="fill:var(--sehir2,#5b3a78)"/>';
const KX = 176, KY = 214, catlak = many(9, i => { const a = i * 40 + 14, u = 62 + (i % 3) * 30, c = Math.cos(a * Math.PI / 180), d = Math.sin(a * Math.PI / 180), k = Math.cos((a + 11) * Math.PI / 180), e = Math.sin((a + 11) * Math.PI / 180); return `M${n(KX + c * 24)} ${n(KY + d * 24)}L${n(KX + k * u * .6)} ${n(KY + e * u * .6)}L${n(KX + c * u)} ${n(KY + d * u)}`; });
body += rect(58, 122, 208, 274, 14, '#04282c', 'opacity=".4" transform="translate(6 10)"') + rect(58, 110, 204, 276, 14, 'url(#tn-cerceve)') + g(derin(1, disari) + path('M78 300L190 130H236L96 366H78Z', '#fff', 'opacity=".14"') + line(catlak, '#fff', 2.6, 'opacity=".8"') + line(many(9, i => { const q = t => [KX + Math.cos(t * Math.PI / 180) * 42, KY + Math.sin(t * Math.PI / 180) * 42].map(n).join(' '); return `M${q(i * 40 + 20)}L${q(i * 40 + 48)}`; }), '#fff', 1.6, 'opacity=".5"') + path(star(KX, KY, 30, .58, 9, 24), '#fff', 'opacity=".9"') + path(star(KX + 1, KY + 1, 26, .6, 9, 24), '#0e4a6d'), 'clip-path="url(#tn-pen)"') + rect(155, 130, 10, 236, 0, KREM) + rect(162, 130, 3, 236, 0, '#c9b78f') + rect(78, 288, 164, 9, 0, KREM) + rect(78, 295, 164, 2.5, 0, '#c9b78f') + line('M78 366V130H242', '#8d7a55', 4, 'opacity=".45"') + slab(44, 384, 232, 22, 6, '#fff3da') + [[96, 378, 30], [120, 381, -20], [210, 380, 70]].map(([x, y, a]) => path('M0 0L10 -9L14 3Z', '#dff6ff', `opacity=".85" transform="translate(${x} ${y}) rotate(${a})"`)).join('');
// kupa rafı: içinde diş fırçaları
body += glow(1420, 290, 150, 'tn-isik', 'opacity=".4"') + rect(1346, 372, 150, 12, 4, '#021a1f', 'opacity=".35"') + slab(1340, 356, 162, 18, 5, '#b9793f') + damar(1346, 357, 150, 12, '#f0c08a', { tohum: 5, adet: 2, a: .5 }) + at(1420, 356, line('M-12 -84L-24 -126', '#7ae0ff', 6) + line('M10 -84L20 -132', '#ff8fb0', 6) + rect(-31, -140, 13, 20, 3, '#fff', 'transform="rotate(-14 -24 -130)"') + rect(14, -146, 13, 20, 3, '#fff', 'transform="rotate(12 20 -136)"') + line('M-36 -72q-22 0 -18 20q4 14 24 14M36 -72q22 0 18 20q-4 14 -24 14', '#d99a12', 8) + line('M-36 -74q-20 0 -16 18', '#fff0a8', 2.4) + path('M-36 -84H36Q36 -34 8 -26V-14H24V0H-24V-14H-8V-26Q-36 -34 -36 -84Z', 'url(#tn-altin)') + rect(-30, -90, 60, 9, 4, '#ffe483') + path(star(0, -58, 12), '#fffbe0') + rect(-24, -5, 48, 5, 1, '#7a4a05', 'opacity=".5"')) + piril(1394, 282, 13, '#fffbe0') + text(1421, 398, 18, KREM, '3. KAT KUPASI');

// ---------- zemin: oturma odasına boyanmış parlak kort ----------
const SAND = `<g transform="translate(${HX} 0)">` + line('M136 520L104 900M272 520L306 900', '#8ea3b4', 22) + line('M134 520L102 900M270 520L304 900', 'url(#tn-demirH)', 14) + many(5, i => line(`M${n(131 - i * 6)} ${592 + i * 62}H${n(278 + i * 6)}`, '#7f94a6', 14) + line(`M${n(131 - i * 6)} ${588 + i * 62}H${n(278 + i * 6)}`, '#eef5fa', 8)) + line('M136 530L296 760', '#b4c4d0', 4, 'opacity=".5"') + '</g>';
const MASA = line('M1344 716L1330 896M1536 716L1552 896', '#262d3b', 14) + line('M1341 716L1327 896M1533 716L1549 896', '#6a768c', 4) + line('M1330 838H1552', '#3b4456', 9) + circ(1330, 898, 12, '#1c222e') + circ(1552, 898, 12, '#1c222e') + circ(1327, 895, 4, '#77839a') + circ(1549, 895, 4, '#77839a');
const FY = 690, fil = x => FY + 20 - Math.pow((x - 800) / 480, 2) * 18, ust = Array.from({ length: 11 }, (_, i) => 330 + i * 94);
const DIREK = [322, 1278].map(x => rect(x - 11, 672, 22, 160, 8, '#0b5f45') + rect(x - 11, 672, 8, 160, 4, '#37c98f') + rect(x + 5, 680, 6, 150, 3, '#063a2a', 'opacity=".7"')).join('');
const FILE = path(`M${ust.map(x => `${x} ${n(fil(x))}`).join('L')}L1270 822H330Z`, 'url(#tn-ag)', 'opacity=".82"') + line('M330 822H1270', '#0a1418', 5);
body += rect(0, 822, 1600, 178, 0, 'url(#tn-zemin)') + path('M250 826H1350L1500 1000H100Z', 'url(#tn-kort)', 'opacity=".8"');
// parlak yüzeyde yansıma: her eşya kendi ayağından ters döner
body += g('<g id="tn-ysan">' + SAND + '</g><g id="tn-ymas">' + MASA + '</g><g id="tn-yfil">' + FILE + DIREK + '</g>', 'opacity="0"') + g(g([['ysan', 902], ['ymas', 904], ['yfil', 832]].map(([i, y]) => `<use href="#tn-${i}" transform="matrix(1 0 0 -1 0 ${2 * y})"/>`).join(''), 'opacity=".42"') + rect(270, 824, 1060, 90, 0, 'url(#tn-yankil)') + [[400, 60], [1200, 60], [800, 130]].map(([x, w]) => ell(x, 900, w, 110, 'url(#tn-isik)', 'opacity=".3"')).join('') + rect(0, 824, 1600, 176, 0, 'url(#tn-ayna)', 'opacity=".62"'), 'clip-path="url(#tn-yer)"');
body += line('M250 828L100 1000M1350 828L1500 1000', '#fff', 9) + line('M800 828V884', '#fff', 7) + line('M196 884H1404', '#fff', 8) + line('M196 880H1404', '#bfe0ff', 2, 'opacity=".7"') + rect(0, 802, 1600, 22, 0, 'url(#tn-cerceve)') + rect(0, 802, 1600, 3, 0, '#fff') + rect(0, 822, 1600, 16, 0, '#04204a', 'opacity=".45"');
body += g(yerIzi([[340, 424, 556, 440], [438, 522, 700, 584]], 842, 1000), 'opacity=".55"') + los();

// ---------- rakip: kil renkli idman duvarı, üstünde kuşbakışı kort ----------
const DX = 300, DY = 84, DW = 1000, DH = 720;
body += rect(DX - 20, DY - 16, DW + 40, DH + 14, 14, '#021f24', 'opacity=".45" transform="translate(12 14)"') + rect(DX - 20, DY - 16, DW + 40, DH + 36, 14, 'url(#tn-cerceve)') + rect(DX - 16, DY - 13, DW + 32, 4, 2, '#fff') + rect(DX - 5, DY - 5, DW + 10, DH + 6, 6, '#8a6f48', 'opacity=".55"') + rect(DX, DY, DW, DH, 4, 'url(#tn-kil)') + rect(DX, DY, DW, DH, 4, 'url(#tn-kum)');
const surt = (c, a) => line(many(13, () => `M${n(DX + 20 + r() * 880)} ${n(DY + 20 + r() * 600)}q${n(20 + r() * 40)} ${n(-7 + r() * 14)} ${n(50 + r() * 60)} ${n(r() * 6 - 3)}`), c, 3, `opacity="${a}"`);
body += g(surt('#ffae78', .42) + surt('#7d2a0c', .4) + line('M550 84V804M800 84V804M1050 84V804', '#7d2a0c', 2.4, 'opacity=".28"') + line('M552 84V804M802 84V804M1052 84V804', '#ffb78a', 1.4, 'opacity=".25"') + glow(800, 360, 520, 'tn-kilis') + path('M300 84H1300V100H316V804H300Z', '#4a1404', 'opacity=".38"') + path('M300 84H1300V126H300Z', 'url(#tn-vtav)', 'opacity=".7"'), 'clip-path="url(#tn-kilk)"');
body += path('M352 118H1248V127H361V758H352ZM1239 127H1248V758H1239ZM462 127H471V758H462ZM1129 127H1138V758H1129ZM471 236H1129V245H805V648H1129V657H471V648H796V245H471Z', '#fffaf0', 'opacity=".94"') + line(many(18, () => { const y = r() < .5; return y ? `M${n(352 + Math.floor(r() * 2) * 110 + r() * 9)} ${n(140 + r() * 560)}v${n(6 + r() * 16)}` : `M${n(480 + r() * 620)} ${n((r() < .5 ? 236 : 648) + 2 + r() * 6)}h${n(8 + r() * 22)}`; }), '#d9703f', 3.4, 'opacity=".75"');
// topun bıraktığı izler: iki halka (gözlük) ve bir gülüş saklıyor
const halka = x => Array.from({ length: 11 }, (_, i) => { const a = i / 11 * Math.PI * 2 + .2; return [x + Math.cos(a) * 68, 318 + Math.sin(a) * 68]; }), IZ = [...halka(640), ...halka(960)], GUL = Array.from({ length: 9 }, (_, i) => { const t = (i - 4) / 4; return [800 + t * 150, 548 - t * t * 58]; }), BURUN = [[752, 300], [800, 290], [848, 300]];
const izi = ([x, y], ek = '') => `<use href="#tn-izi" transform="translate(${n(x)} ${n(y)}) rotate(${n(r() * 180)}) scale(${n2(1 + r() * .25)})"${ek}/>`;
body += [...IZ, ...GUL, ...BURUN, [402, 200], [420, 560], [566, 706], [1186, 236], [1196, 610], [1062, 700], [520, 180]].map(a => izi(a)).join('');
// sıva döküğü: altından tuğla görünür
body += path('M1086 452L1118 440L1152 452L1168 478L1150 506L1160 530L1126 526L1104 538L1096 508L1072 496Z', '#6d240a') + path('M1090 456h28v12h-36ZM1122 454h26l10 14h-36ZM1080 472h22v13h-20ZM1106 472h36v13h-36ZM1146 472h16l-6 13h-10ZM1098 489h24v13h-22ZM1126 489h24l-3 13h-21ZM1104 506h16v12h-14ZM1124 506h26l4 12h-30Z', '#a8482a') + line('M1086 452L1118 440L1152 452L1168 478', '#3d1002', 4, 'opacity=".7"') + line('M1108 534L1070 580L1082 626M1160 528L1186 552L1180 590M1150 450L1176 420', '#6d240a', 4, 'opacity=".7"') + line('M1110 536L1072 581L1084 626', '#ffb78a', 1.6, 'opacity=".5"');
// rallinin yeni izleri ve duvara düşen gölge
body += D.map((q, i) => `<g class="tn-o" opacity="0" style="animation-name:tn-damga;animation-delay:${DT[i]}s">${glow(...q, 44, 'tn-sari', 'opacity=".5"') + izi(q)}</g>`).join('') + `<g ${an('dgolge')} transform="translate(930 342)" opacity=".35">${ell(0, 0, 22, 17, '#4a1404')}</g>`;

// ---------- ışık: projektör konileri, pencereden huzme ----------
body += path('M336 110H470L1010 804H500Z', 'url(#tn-koni)', 'style="opacity:var(--oda-lamba,.9)"') + path('M1130 110H1264L1100 804H590Z', 'url(#tn-koni)', 'style="opacity:var(--oda-lamba,.9)"') + lamba(800, 300, 480, 'tn-isik', 'opacity=".13"') + huzme('tn', [[80, 130], [242, 130], [760, 1000], [290, 1000]], true);

// ---------- tavan kirişi, iki projektör; sağdakinin içine bir top sıkışmış ----------
body += rect(0, 0, 1600, 12, 0, '#03262b') + rect(0, 54, 1600, 12, 0, '#021a1f', 'opacity=".3"') + line(many(29, i => `${i ? 'L' : 'M'}${n(i * 58)} ${i % 2 ? 46 : 16}`), '#5b7686', 5) + line('M0 14H1600M0 48H1600', '#7f97a6', 8) + line('M0 12H1600M0 46H1600', '#e6f0f6', 2.4, 'opacity=".8"');
const proj = (x, a, ek) => at(x, 50, line('M-40 -6V16M40 -6V16', '#33454f', 9) + rect(-78, 10, 156, 88, 16, '#8a5f06') + rect(-78, 8, 156, 84, 16, 'url(#tn-sari2)') + rect(-70, 11, 140, 4, 2, '#fffbe0', 'opacity=".8"') + rect(-68, 19, 136, 64, 10, '#3a2a08') + many(8, i => { const u = -51 + (i % 4) * 34, w = 35 + (i >> 2) * 32; return circ(u, w, 14.5, '#b98a1c') + circ(u, w, 13, '#fff6cf') + circ(u - 3, w - 3, 6, '#fff'); }) + ek, { r: a }) + lamba(x + a * 2, 100, 190, 'tn-isik') + `<g ${an('flas')} opacity="0">${glow(x + a * 2, 104, 250, 'tn-isik')}</g>`;
const SIKI = [1229, 92];
body += proj(400, -9, '') + proj(1200, 9, path(star(34, 42, 25, .55, 8, 10), '#2b1f06')) + topg(...SIKI, 23, 30);

// ---------- tabela: duvar önde ----------
const YAZI = (x, y, s, c, t, ek = '') => text(x, y, s, c, t, 'font-style="italic" ' + ek);
body += line('M604 0V30M996 0V30', '#1d2f36', 7) + line('M602 0V30M994 0V30', '#8fa6b2', 2) + rect(540, 30, 520, 152, 14, '#021a1f', 'opacity=".4" transform="translate(6 10)"') + rect(540, 24, 520, 150, 14, '#021d22') + rect(544, 25, 512, 142, 12, 'url(#tn-pano)') + rect(552, 28, 496, 3, 1.5, '#9ff0f5', 'opacity=".5"') + rect(556, 36, 366, 56, 6, '#0f5a64') + rect(556, 100, 366, 56, 6, '#0f5a64') + rect(556, 36, 366, 26, 6, '#fff', 'opacity=".07"') + rect(556, 100, 366, 26, 6, '#fff', 'opacity=".07"') + rect(930, 36, 114, 56, 6, TOP) + rect(930, 36, 114, 27, 6, '#fff', 'opacity=".3"') + rect(556, 36, 12, 56, 0, KIL) + rect(556, 100, 12, 56, 0, '#6fbf62') + [[550, 31], [1050, 31], [550, 161], [1050, 161]].map(([x, y]) => circ(x, y, 3, '#7fa6b0')).join('');
body += YAZI(700, 77, 36, '#fff', 'DUVAR') + YAZI(706, 141, 36, '#fff', 'NERDY') + YAZI(987, 79, 42, KOYU, '40') + topg(890, 64, 12) + `<g ${ano('cevir')}>${rect(930, 100, 114, 56, 6, TOP) + rect(930, 100, 114, 27, 6, '#fff', 'opacity=".3"')}${[['s0', '0', 1], ['s15', '15', 0], ['s30', '30', 1]].map(([k, t, gizli]) => `<g class="tn-o" ${gizli ? 'opacity="0" ' : ''}style="animation-name:tn-${k};animation-duration:${SURE * 2}s;animation-timing-function:linear">${YAZI(987, 143, 42, KOYU, t)}</g>`).join('')}</g>`;

// ---------- file: odayı ikiye böler, üstünde çamaşır kurur ----------
const bant = d => 'M' + ust.map(x => `${x} ${n(fil(x) + d)}`).join('L');
body += rect(330, 804, 940, 20, 0, '#04204a', 'opacity=".25"') + FILE + line(bant(4), '#8ea0b0', 17) + line(bant(0), '#f2f6fa', 14) + line(bant(-4), '#fff', 4) + rect(790, fil(800), 20, 116, 0, '#dfe7ef') + rect(790, fil(800), 7, 116, 0, '#fff') + [322, 1278].map(x => ell(x, 834, 32, 8, '#04204a', 'opacity=".55"')).join('') + DIREK + [322, 1278].map(x => topg(x, 668, 16, 20)).join('');
const corap = (x, c, a) => at(x, fil(x) + 4, `<g class="tn-camasir" style="animation-delay:-${a}s">${path('M-15 -8H15V52Q16 60 24 66L38 74Q44 86 32 92Q14 96 -4 82Q-15 74 -15 60Z', '#fff') + path('M-15 -8H-7V60Q-7 74 6 86Q-15 78 -15 60Z', '#a9bccb', 'opacity=".6"') + rect(-15, 4, 30, 8, 0, c) + rect(-15, 17, 30, 8, 0, c) + path('M24 66L38 74Q44 86 32 92Q24 94 15 92Z', c) + rect(-5, -16, 10, 20, 3, '#e0a05a')}</g>`);
body += corap(430, BANT, 0) + corap(500, BANT, 1.1) + at(1186, fil(1186) + 4, `<g class="tn-camasir" style="animation-delay:-.7s">${path('M-44 -8H44L66 24L46 40L38 30V96H-38V30L-46 40L-66 24Z', '#fff') + path('M-38 30V96H-20Q-32 60 -24 10ZM22 96Q30 50 38 30V96Z', '#a9bccb', 'opacity=".45"') + path('M-14 -8Q0 12 14 -8Z', '#0b7378') + line('M-38 78H38', '#6fbf62', 9) + text(0, 62, 34, '#0b7378', '1')}${rect(-34, -16, 9, 20, 3, '#e0a05a') + rect(25, -16, 9, 20, 3, '#e0a05a')}</g>`);

// ---------- hakem koltuğunda gözlüklü saksı: başı topu izler ----------
const yaprak = (a, b, c) => `<g transform="rotate(${a})">${path(`M0 0Q${b * .32} ${-b * .55} 0 ${-b}Q${-b * .32} ${-b * .55} 0 0Z`, c) + path(`M0 0Q${b * .32} ${-b * .55} 0 ${-b}Z`, lite(c, .16)) + line(`M0 -6V${-b * .86}`, lite(c, .4), 2.4)}</g>`;
body += shadow(204 + HX, 906, 150, 16, .45) + SAND + g(rect(112, 364, 22, 148, 8, '#8ea3b4') + rect(112, 364, 16, 148, 8, '#f4f8fb') + rect(126, 376, 14, 96, 6, '#1a4fb0') + slab(112, 504, 184, 28, 9, '#1f5fd0') + rect(122, 507, 150, 5, 2, '#a9ccff', 'opacity=".7"'), `transform="translate(${HX} 0)"`);
body += at(206 + HX, 504, `<g ${an('egil')}>${at(0, -64, `<g class="tn-yaprak">${yaprak(-68, 96, '#1a6e3f') + yaprak(66, 98, '#1a6e3f') + yaprak(-38, 118, '#27904f') + yaprak(40, 116, '#27904f') + yaprak(-12, 132, '#39ad61') + yaprak(16, 128, '#3fb96c')}</g>`) + path('M-46 -70H46L36 0H-36Z', '#c65a2c') + path('M10 -70H46L36 0H6Z', '#5a1c06', 'opacity=".3"') + path('M-42 -66H-30L-26 -4H-34Z', '#ffb78a', 'opacity=".45"') + rect(-52, -80, 104, 22, 8, '#e0713d') + rect(-48, -78, 96, 5, 2, '#ffc59c', 'opacity=".7"') + circ(-16, -36, 12, '#fff') + circ(16, -36, 12, '#fff') + `<g ${an('bak')}>${g(circ(-16, -36, 6, '#14202b') + circ(16, -36, 6, '#14202b') + circ(-18, -38, 2, '#fff') + circ(14, -38, 2, '#fff'), 'class="goz" data-r="2"')}</g>` + circ(-16, -36, 13, 'none', 'stroke="#14202b" stroke-width="3.8"') + circ(16, -36, 13, 'none', 'stroke="#14202b" stroke-width="3.8"') + line('M-3 -37h6', '#14202b', 3.4) + line('M-9 -14h18', '#6f2710', 4) + line('M-30 -58Q0 4 32 -56', '#ffd23f', 3.4) + at(4, -22, rect(-9, -5, 18, 11, 5, '#ffd23f') + circ(6, 0, 3, '#a87600')) + at(0, -160, path('M-50 6Q-50 -34 0 -36Q50 -34 50 6Z', '#1a3f8a') + path('M12 -35Q50 -32 50 6L30 1Q32 -24 12 -35Z', '#0d2352', 'opacity=".7"') + line('M-38 -14Q-32 -26 -18 -30', '#8fb4ff', 4, 'opacity=".7"') + path('M-54 4Q0 -14 54 4Q84 8 92 20Q40 8 -54 18Z', '#0d2352') + text(0, -8, 17, TOP, 'HAKEM'), { r: -7 })}</g>`);

// ---------- sağ: katlanmış masa tenisi masası ----------
body += shadow(1446, 902, 170, 16, .45) + MASA;
body += path('M1512 418L1588 402V716L1512 700Z', dark('#1f6fd8', .35)) + path('M1512 418L1582 404V710L1512 700Z', '#2f7de6') + path('M1520 426L1560 418L1530 640L1520 642Z', '#fff', 'opacity=".14"') + line('M1512 418V700', '#fff', 7) + line('M1514 420L1582 406M1514 700L1582 708', '#fff', 5) + path('M1512 540L1582 536V548L1512 552Z', '#fff', 'opacity=".9"');
body += path('M1322 700H1512L1582 716V734L1512 728H1318Z', dark('#1f6fd8', .5)) + path('M1322 700H1512L1582 712L1560 722H1300Z', '#2f7de6') + path('M1326 702H1460L1420 720H1308Z', '#fff', 'opacity=".22"') + line('M1302 722H1562', '#fff', 6) + rect(1504, 660, 8, 44, 3, '#1c222e');
body += g(circ(1398, 688, 11, '#ff9a2e') + circ(1395, 684, 5, '#ffd0a0'), 'class="tn-pin"') + at(1352, 676, g(circ(0, -12, 24, '#7a1522') + circ(-2, -14, 23, '#e23b4a') + ell(-9, -24, 9, 5, '#fff', 'opacity=".4" transform="rotate(-30 -9 -24)"') + rect(-5, 8, 10, 24, 4, '#c98a4a') + path('M-20 -2Q0 12 18 -2L10 12H-10Z', '#c98a4a')), { r: -58 });

// ---------- önde: top sepeti, gözlüklü top ----------
body += shadow(476, 952, 110, 15, .45) + [[430, 846, 27, 10], [482, 834, 28, 70], [530, 850, 26, 130], [456, 862, 27, 40], [508, 866, 27, 200]].map(a => topg(...a)).join('') + path('M396 864H560L542 948Q540 954 532 954H424Q416 954 414 948Z', '#c98a4a') + line(many(4, k => `M${404 + k * 4} ${886 + k * 19}` + many(9, i => `q${n(8.4 - k * .4)} ${i % 2 ? -9 : 9} ${n(16.8 - k * .9)} 0`)), '#7a4a1e', 5) + line(many(4, k => `M${404 + k * 4} ${882 + k * 19}` + many(9, i => `q${n(8.4 - k * .4)} ${i % 2 ? -9 : 9} ${n(16.8 - k * .9)} 0`)), '#f0bd7a', 2.4) + path('M506 864H560L542 948Q540 954 532 954H498Z', '#3a1c04', 'opacity=".28"') + rect(386, 853, 184, 20, 9, '#8a5a2b') + rect(386, 850, 184, 18, 9, '#e8ad66') + rect(396, 852, 150, 4, 2, '#fff0d0', 'opacity=".8"');
body += shadow(1246, 946, 46, 8, .45) + topg(1246, 908, 36, 14) + circ(1234, 900, 10, '#fff', 'stroke="#14202b" stroke-width="3.6"') + circ(1258, 900, 10, '#fff', 'stroke="#14202b" stroke-width="3.6"') + g(circ(1235, 901, 4.6, '#14202b') + circ(1259, 901, 4.6, '#14202b'), 'class="goz" data-r="3"') + line('M1244 899h4', '#14202b', 3.4) + line('M1239 920q8 7 16 0', '#14202b', 3.4);

// ---------- Nerdy ve duvarla rallisi ----------
body += `<g ${an('golge')} transform="translate(1000 870)" opacity=".8">${ell(0, 0, 28, 7, '#04183c', 'opacity=".55"')}</g>`;
const ucan = (ic, gec, ek) => `<g ${an('tx', gec)} transform="translate(930 0)" ${ek}><g ${an('ty', gec)} transform="translate(0 330)"><g ${an('ts', gec)} transform="scale(.6)">${ic}</g></g></g>`;
body += derin(4, `<g class="tn-o" style="animation-name:tn-kosg">${ell(NX, 922, 176, 21, '#04183c', 'opacity=".55"')}</g>` + ell(NX, 966, 150, 40, 'url(#tn-yes)') + glow(NX, 720, 300, 'tn-vhale', 'opacity=".35"')
  + D.map((q, i) => at(...q, `<use href="#tn-puf" class="tn-e" opacity="0" style="animation-name:tn-puf;animation-delay:${DT[i]}s"/>`, { s: i === 3 ? 1.5 : 1 })).join('')
  + at(NX, NY, `<g ${an('kos')}>${g(KISI.replace(/^<ellipse[^>]*>/, ''), `transform="scale(${NS}) translate(-80 -146)"`)}</g>`, { x2: 'class="kisi"' })
  + [[.07, .16], [.035, .3]].map(([s, a]) => ucan(circ(0, 0, 24, TOP), `;animation-delay:${s}s`, `opacity="${a}"`)).join('') + ucan('<use href="#tn-top" transform="scale(.58)"/>' + circ(0, 0, 29, 'none', 'stroke="#56701a" stroke-width="2.4"'), '', '')
  + many(6, i => { const a = -2.8 + i * .5; return piril(800, 398, 20 + (i % 3) * 6, ['#fff', TOP, '#ffd23f'][i % 3], `class="tn-o" opacity="0" style="animation-name:tn-sac;--a:${n(Math.cos(a) * (190 + i % 2 * 50))}px;--b:${n(Math.sin(a) * 130)}px"`); })
  + at(800, 398, `<g ${ano('smac')} opacity="0">${path(star(0, 0, 176, .7, 16, 6), '#fff') + path(star(0, 0, 158, .7, 16, 6), BANT) + path(star(0, 0, 122, .76, 16, 6), '#ff7480') + `<g stroke="#4a0d16" stroke-width="14" stroke-linejoin="round" paint-order="stroke">${YAZI(0, 22, 66, '#fff', 'SMAÇ!', 'transform="rotate(-7)"')}</g>`}</g>`)
  + `<g class="tn-out">${path(star(1110, 640, 112, .7, 14, 6), '#fff') + path(star(1110, 640, 98, .7, 14, 6), BANT) + text(1110, 658, 50, '#fff', 'DIRR!', 'font-style="italic" transform="rotate(-7 1110 640)"')}</g>`);
body += many(6, i => circ(420 + i * 130, 420 + (i * 97) % 300, 2 + i % 3, '#fff3d0', `class="tn-toz" opacity=".6" style="animation-delay:-${n(i * 1.5)}s"`)) + rect(0, 0, 1600, 1000, 0, 'url(#tn-kenar)');

// ---------- en önde: iri bir top ve raket ----------
body += derin(5, at(114, 1046, circ(0, 0, 178, 'url(#tn-ontop)') + line('M-150 -92Q-40 -40 -60 120M96 -150Q36 -60 150 20', '#dfe8b0', 15, 'opacity=".5"') + line('M-150 -106Q-22 -46 -42 120M84 -160Q20 -60 150 36', '#1f2f0a', 4, 'opacity=".5"') + line(many(22, i => { const a = (-172 + i * 7.6) * Math.PI / 180; return `M${n(Math.cos(a) * 174)} ${n(Math.sin(a) * 174)}l${n(Math.cos(a + .3) * 9)} ${n(Math.sin(a + .3) * 9)}`; }), '#c7e04a', 2.6, 'opacity=".55"') + ell(-20, -128, 62, 24, '#f4ffb0', 'opacity=".28" transform="rotate(-8 -20 -128)"'), { r: 10 })
  + at(1452, 1010, g(ell(0, 0, 112, 150, 'url(#tn-tel2)') + path('M-90 -60L60 -140L100 -60L-60 90Z', '#fff', 'opacity=".05"')) + ell(0, 0, 118, 156, 'none', 'stroke="#2a0710" stroke-width="28"') + ell(0, 0, 118, 156, 'none', 'stroke="#8f1f30" stroke-width="18"') + line('M-112 -48A118 156 0 0 1 20 -154', '#ffb0b8', 5, 'opacity=".75"') + line('M-62 -124l10 14M-100 -66l15 8M4 -148v16M60 -126l-9 14', '#2a0710', 4, 'opacity=".6"'), { r: 38 }) + [[330, 620, 34, .4], [1250, 560, 40, .35], [560, 760, 26, .4]].map(([x, y, R, a]) => circ(x, y, R, 'url(#tn-vbok)', `opacity="${a}"`)).join(''));

// ---------- ışık kapanınca: izler parlar, duvarın yüzü çıkar ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#021318', 'opacity=".9"') + rect(DX - 20, 110, DW + 40, 590, 0, 'url(#tn-perde)') + g(disari + rect(78, 130, 164, 236, 0, '#021318', 'opacity=".4"'), 'clip-path="url(#tn-pen)"') + line('M160 130V366M78 292H242', '#0a2a30', 10);
const par = ([x, y]) => glow(x, y, 32, 'tn-sari') + ell(x, y, 14, 12, '#efff8a');
ortu += `<g class="tn-yan">${[...IZ, ...GUL, ...BURUN].map(par).join('')}</g>` + [640, 960].map(x => `<g class="tn-gkirp">${ell(x, 318, 34, 38, '#fff')}</g>` + g(circ(x, 318, 19, '#d2602f') + circ(x, 318, 10, '#021318') + circ(x - 7, 310, 5, '#fff'), 'class="goz" data-r="12"')).join('');
ortu += glow(800, 98, 300, 'tn-mavi', 'opacity=".5"') + rect(546, 30, 508, 132, 12, '#042a30', 'stroke="#7ae8ff" stroke-width="5"') + YAZI(800, 84, 34, '#d8fbff', 'DUVAR: İYİ GECELER') + YAZI(800, 136, 30, TOP, 'RÖVANŞ SABAHA');
ortu += glow(...SIKI, 110, 'tn-sari') + circ(...SIKI, 22, '#efff8a') + [[190 + HX, 468], [222 + HX, 468]].map(([x, y]) => `<g class="tn-gkirp" style="animation-delay:-2s">${circ(x, y, 11, '#fff') + circ(x + 1, y + 1, 5, '#021318')}</g>`).join('') + glow(1246, 906, 70, 'tn-sari', 'opacity=".7"') + [1234, 1258].map(x => circ(x, 900, 10, '#fff') + circ(x + 1, 901, 4.6, '#021318')).join('');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 38, '#04161a') + `<circle r="41" fill="none" stroke="#e8fbff" stroke-width="7"/>` + ell(0, 0, 23, 26, '#fff') + g(circ(0, 0, 13, '#41713f') + circ(0, 0, 7, '#04161a'), 'class="goz" data-r="9"')); ortu += gz(61) + gz(99);
save('tennisnerd', { defs, css, body, ortu });
