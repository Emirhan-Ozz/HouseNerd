// Binanın dışı: cephe mozaiği, arkadaki şehir, çatı ve giriş katı. Renkler sayfadaki --değişkenlerden gelir (vakit değişince değişir).
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, star, lin, rad, clip, glow, shadow, dark, lite, slab, mix } from './lib.mjs';
import { isikDefs, isikCss, ampuller, lamba, yapraklar, damar, piril } from './isik.mjs';

const dir = 'bina';
const V = (ad, yedek) => `var(--${ad}, ${yedek})`;
const CEPHE = V('cephe', '#f0a39b'), KOYU = V('cephe-koyu', '#c9736f');

// ---------- BTB mozaiği: 60'ların cam karo cephesi ----------
{
  const r = rng(3), k = 12;
  save('mozaik', { w: 192, h: 192, dir, body: many(256, i => { const x = i % 16 * k, y = Math.floor(i / 16) * k, q = r(); return rect(x + .7, y + .7, k - 1.4, k - 1.4, 1.5, q > .5 ? '#fff' : '#5a1030', `opacity="${n(Math.abs(q - .5) * .42 + .02)}"`.replace('0.0"', '0.03"')); }) });
}

// ---------- arkadaki İstanbul: tepeler, köprü, kuleler, deniz ve vapur, önde damlar ----------
{
  const r = rng(11), S1 = V('sehir1', '#9c5a8f'), S2 = V('sehir2', '#6b3f7d'), P = V('pencere', '#ffd98a'), DENIZ = 372;
  const css = `
.sh-vapur{animation:sh-vapur 90s linear infinite}
.sh-salla{animation:sh-salla 4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
.sh-duman{animation:sh-duman 5s ease-out infinite;transform-box:fill-box;transform-origin:center}
.sh-isil{animation:sh-isil 3.6s ease-in-out infinite alternate}
.sh-yan{animation:sh-yan 9s steps(1) infinite}
.sh-marti{animation:sh-marti 30s linear infinite}
.sh-kanat{animation:sh-kanat .9s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
@keyframes sh-vapur{from{transform:translateX(-220px)}to{transform:translateX(1820px)}}
@keyframes sh-salla{from{transform:rotate(-1deg) translateY(1px)}to{transform:rotate(1deg) translateY(-2px)}}
@keyframes sh-duman{0%{transform:scale(.4);opacity:0}20%{opacity:.6}100%{transform:translate(-44px,-34px) scale(1.700);opacity:0}}
@keyframes sh-isil{from{opacity:.25}to{opacity:.9}}
@keyframes sh-yan{0%,46%{opacity:1}47%,78%{opacity:.12}79%{opacity:1}}
@keyframes sh-marti{from{transform:translate(1700px,0)}to{transform:translate(-200px,-60px)}}
@keyframes sh-kanat{from{transform:scaleY(1)}to{transform:scaleY(.4)}}
@media(prefers-reduced-motion:reduce){[class^=sh-]{animation:none!important}.sh-duman{opacity:0}}`;
  const defs = `<linearGradient id="sh-deniz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${V('g4', '#ffcf8a')}"/><stop offset=".3" style="stop-color:${V('g2', '#8d4585')}"/><stop offset="1" style="stop-color:${V('sehir2', '#6b3f7d')}"/></linearGradient>`
    + `<linearGradient id="sh-pus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${V('g4', '#ffcf8a')}" stop-opacity="0"/><stop offset="1" style="stop-color:${V('g4', '#ffcf8a')}" stop-opacity=".6"/></linearGradient>` + rad('sh-amp', [[0, '#fff3c4', 1], [.35, '#ffd873', .55], [1, '#ffb83d', 0]]);
  // en uzakta tepeler ve televizyon kulesi
  let b = path(`M0 300Q120 214 300 262T640 236T960 262T1290 206T1600 262V${DENIZ}H0Z`, S1, 'opacity=".34"') + path('M1418 236L1424 120H1426V70H1429V120H1431L1438 236ZM1414 150Q1428 138 1442 150L1438 162H1418Z', S1, 'opacity=".5"');
  // köprü: iki ayak, asma halatlar, gece dizili ışıklar
  const HAL = 'M330 286Q430 276 520 150Q700 330 880 150Q970 276 1070 286', ASKI = many(28, i => { const x = 533 + i * 12.4, t = (x - 700) / 180; return `M${n(x)} ${n(240 - 90 * (1 - t * t) * -1 - 90 + 0)}V290`; });
  b += path(`M0 318Q180 270 360 300T760 292T1120 300T1600 280V${DENIZ}H0Z`, S1, 'opacity=".55"') + line(ASKI, S1, 1.500, 'opacity=".6"') + line(HAL, S1, 4.500) + path('M511 292V146H529V292ZM871 292V146H889V292ZM505 180H535V187H505ZM865 180H895V187H865ZM505 228H535V235H505ZM865 228H895V235H865Z', S1) + rect(300, 286, 800, 8, 0, S1)
    + `<g style="opacity:${V('oda-lamba', '.9')}">${many(15, i => circ(330 + i * 53, 284, 7, 'url(#sh-amp)'))}${[[520, 146], [880, 146]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="url(#sh-amp)" class="sh-isil"/>`).join('')}</g>`;
  // Galata Kulesi ve cami
  b += path('M170 372V232H164V222H172V206L198 158L200 142L202 158L228 206V222H236V232H230V372Z', S1) + path('M170 232H184V372H170Z', '#fff', 'opacity=".12"') + [188, 200, 212].map(x => rect(x - 3, 212, 6, 9, 2, P)).join('') + [256, 286, 316].map(y => rect(196, y, 8, 13, 4, P)).join('')
    + path('M1120 372V300Q1124 274 1152 268Q1158 224 1216 212Q1274 224 1280 268Q1308 274 1312 300V372Z', S1) + path('M1214 214V196h4v18ZM1160 268Q1170 236 1206 226Q1180 244 1176 268Z', S1) + path('M1160 268Q1170 234 1210 222Q1180 244 1176 268Z', '#fff', 'opacity=".16"') + [1098, 1134, 1298, 1334].map((x, i) => path(`M${x - 5} 372V${i % 3 ? 186 : 204}l5 -30l5 30V372ZM${x - 9} ${i % 3 ? 226 : 240}h18v5h-18Z`, S1)).join('') + many(7, i => path(`M${1146 + i * 21} 330v-12q7 -10 14 0v12Z`, P));
  // kıyıdaki evler
  { let x = -10, e = '', p = ''; while (x < 1620) { const w = 20 + r() * 26, h = 22 + r() * 40; if (!(x > 150 && x < 236) && !(x > 1090 && x < 1340)) { e += `M${n(x)} ${DENIZ}V${n(DENIZ - h)}l${n(w / 2)} -8l${n(w / 2)} 8V${DENIZ}Z`; for (let k = 0; k < 3; k++) if (r() > .5) p += `M${n(x + 5 + k * 8)} ${n(DENIZ - h + 7 + r() * 12)}h4v6h-4Z`; } x += w; } b += path(e, S1, 'opacity=".85"') + path(p, P, 'opacity=".9"'); }
  b += rect(0, 250, 1600, DENIZ - 250, 0, 'url(#sh-pus)');
  // deniz, parıltı ve vapur
  b += rect(0, DENIZ, 1600, 180, 0, 'url(#sh-deniz)') + [0, 1, 2].map(k => line(many(13, () => `M${n(r() * 1560)} ${n(DENIZ + 6 + k * 16 + r() * 14)}h${n(14 + r() * 40)}`), '#fff', 2.500, `class="sh-isil" opacity=".5" style="animation-delay:-${k * 1.7}s"`)).join('');
  const vapur = [0, 1.6, 3.2].map(d => circ(-8, -66, 11, '#fff', `class="sh-duman" opacity="0" style="animation-delay:-${d}s"`)).join('') + path('M-104 -12H96L82 12H-92Z', '#2a2d46') + path('M-104 -12H96L94 -7H-103Z', '#e5484d') + rect(-82, -30, 152, 19, 3, '#fffaf0') + rect(-60, -46, 104, 17, 3, '#fff3dc') + path(many(12, i => `M${-74 + i * 12} -25h7v8h-7Z`) + many(8, i => `M${-52 + i * 12} -41h7v7h-7Z`), P) + path('M-20 -46V-66H2V-46Z', '#ffcf3d') + rect(-20, -66, 22, 6, 0, '#22263c') + line('M58 -46V-64M58 -62h14', '#22263c', 2.500) + line('M-112 13q10 -5 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0', '#fff', 3, 'opacity=".6"');
  b += g(at(0, DENIZ + 30, g(vapur, 'class="sh-salla"'), { s: 1.05 }), 'class="sh-vapur"') + at(980, DENIZ + 22, g(path('M-26 0H26L18 9H-18Z', '#fffaf0') + path('M0 -4V-58L26 -4Z', '#ff8a6b') + path('M-4 -4V-48L-22 -4Z', '#fff3dc'), 'class="sh-salla"')) + at(640, DENIZ + 14, g(path('M-14 0H14L9 5H-9Z', '#fffaf0') + path('M0 -2V-32L14 -2Z', '#fffaf0'), 'class="sh-salla"'));
  b += g(at(0, 210, line('M0 0q8 -12 15 0q7 -12 15 0M44 22q6 -10 12 0q6 -10 12 0M-38 26q6 -9 11 0q5 -9 11 0', '#fff', 3, 'class="sh-kanat" opacity=".9"')), 'class="sh-marti"');
  // öndeki damlar: kiremit, güneş paneli, çanak, yanıp sönen pencereler
  const dam = (taban, hmin, hmax, wmin, wmax, sik, ton) => { let x = -20, s = ''; while (x < 1620) { const w = wmin + r() * (wmax - wmin), h = hmin + r() * (hmax - hmin), t = taban - h, cat = r() > .45;
    s += rect(x, t, w + 1, h + 20, 0, S2) + rect(x, t, w * .2, h + 20, 0, '#fff', `opacity="${ton}"`) + rect(x + w * .82, t, w * .18 + 1, h + 20, 0, '#1a0a2e', 'opacity=".16"');
    s += cat ? path(`M${n(x - 5)} ${n(t)}L${n(x + w * .5)} ${n(t - 24)}L${n(x + w + 5)} ${n(t)}Z`, S2) + path(`M${n(x - 5)} ${n(t)}L${n(x + w * .5)} ${n(t - 24)}L${n(x + w + 5)} ${n(t)}Z`, '#e0604f', 'opacity=".55"') + rect(x + w * .7, t - 28, 10, 20, 0, S2) : rect(x - 3, t - 5, w + 6, 7, 1, S2) + (r() > .5 ? line(`M${n(x + w * .7)} ${n(t)}v-30m-9 7h18m-14 8h10`, S2, 2.500) : path(`M${n(x + w * .25)} ${n(t - 4)}l8 -18h26l-8 18Z`, '#3a5f9a', 'opacity=".8"'));
    let p = '', q = ''; for (let yy = t + 16; yy < taban - 8; yy += 24) for (let xx = x + 11; xx < x + w - 14; xx += 20) { const z = r(); if (z < sik) p += `M${n(xx)} ${n(yy)}h9v12h-9Z`; else if (z < sik + .05) q += `M${n(xx)} ${n(yy)}h9v12h-9Z`; }
    s += path(p, P) + (q ? path(q, P, `class="sh-yan" style="animation-delay:-${n(r() * 9)}s"`) : ''); x += w; } return s; };
  b += dam(530, 50, 118, 64, 128, .3, .09);
  save('sehir', { w: 1600, h: 520, dir, css, defs, body: b });
}

// ---------- bulut: guzel.css bu biçimi maske olarak kullanır, rengi vakitten gelir ----------
save('bulut', { w: 240, h: 116, dir, body: path('M30 108C8 108 0 94 4 82C8 70 20 66 30 68C26 48 40 34 58 38C64 14 92 2 114 12C128 18 136 28 138 40C156 30 178 38 182 58C186 56 190 56 194 57C214 58 226 72 224 86C236 88 242 108 222 108Z', '#000') });

// ---------- çatı ----------
{
  const css = `${isikCss('ct')}
.ct-don{animation:ct-don 7s linear infinite;transform-origin:0 0}
@keyframes ct-don{to{transform:rotate(360deg)}}
.ct-ruzgar{animation:ct-ruzgar 3.4s ease-in-out infinite alternate;transform-origin:0 0}
.ct-duman{animation:ct-duman 6s ease-out infinite;transform-box:fill-box;transform-origin:center}
.ct-kus{animation:ct-gagala 2.6s ease-in-out infinite;transform-origin:0 0}
.ct-kuyruk{animation:ct-kuyruk 2.8s ease-in-out infinite alternate;transform-origin:0 0}
.ct-buhar{animation:ct-buhar 3s ease-in-out infinite}
@keyframes ct-ruzgar{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}
@keyframes ct-duman{0%{transform:translate(0,0) scale(.5);opacity:0}25%{opacity:.7}100%{transform:translate(46px,-120px) scale(1.7);opacity:0}}
@keyframes ct-gagala{0%,60%,100%{transform:rotate(0)}70%,86%{transform:rotate(34deg)}78%{transform:rotate(18deg)}}
@keyframes ct-kuyruk{from{transform:rotate(-14deg)}to{transform:rotate(16deg)}}
@keyframes ct-buhar{0%{transform:translateY(4px);opacity:0}50%{opacity:.7}100%{transform:translateY(-12px);opacity:0}}
@media(prefers-reduced-motion:reduce){[class^=ct-]{animation:none!important}.ct-duman{opacity:0}}`;
  const anten = (x, h, s = 1) => at(x, 300, line(`M0 0V${-h}`, '#59606e', 6) + line(`M-34 ${-h + 6}H40M-26 ${-h + 24}H30M-18 ${-h + 42}H22`, '#59606e', 4) + line(`M-30 ${-h}v12M-12 ${-h}v12M12 ${-h}v12M30 ${-h}v12`, '#59606e', 3), { s });
  const canak = (x, y, s, yon = 1) => at(x, y, line('M0 0V-40', '#59606e', 7) + g(ell(0, 0, 45, 51, '#8c9aaa') + ell(4, 0, 39, 46, 'url(#ct-canak)') + ell(8, 2, 27, 34, '#c3ccd7', 'opacity=".5"') + line('M0 0L38 -16', '#59606e', 4) + circ(40, -17, 6, '#e5484d') + ell(-8, -14, 12, 16, '#fff', 'opacity=".7"'), `transform="translate(0 -66) rotate(${-24 * yon}) scale(${yon} 1)"`), { s });
  const guvercin = (x, y, d, c = '#8d99ad') => at(x, y, g(path('M-34 -8Q-20 -30 4 -26Q14 -44 26 -34Q32 -30 28 -20Q26 0 0 2Q-18 2 -34 -8Z', c) + path('M-34 -8Q-20 -22 2 -18Q-6 0 -24 -2Z', dark(c, .25)) + path('M28 -32l11 5l-11 4Z', '#ffb524') + circ(22, -31, 2.6, '#1a1420') + path('M12 -34q8 14 14 14', 'none', 'stroke="#5fb8a5" stroke-width="5"'), `class="ct-kus" style="animation-delay:-${d}s"`) + line('M-4 2v10M6 2v10', '#e5734d', 3));
  const corap = (c) => path('M-11 0H11V34Q30 36 28 50Q26 58 10 56Q-11 54 -11 34Z', c) + rect(-11, 6, 22, 7, 0, '#fff', 'opacity=".75"') + rect(-11, 20, 22, 5, 0, '#fff', 'opacity=".5"');
  const mandal = (x, y) => rect(x - 3, y - 9, 6, 17, 2, '#ffcf3d');
  const ipte = (x, y, ic, d) => at(x, y, g(ic, `class="ct-ruzgar" style="animation-delay:-${d}s"`) + mandal(0, 0));
  const kare = (ch, c, y) => rect(-27, 2, 54, 54, 11, dark(c, .3)) + rect(-27, 2, 54, 50, 11, c) + text(0, 42, 34, y, ch);

  const defs = isikDefs('ct') + lin('ct-depo', [[0, '#1f6fa3'], [.22, '#7cc8f2'], [.5, '#46a5dc'], [1, '#1d6796']], 'h') + lin('ct-tugla', [[0, '#d27a6e'], [.35, '#b85a50'], [1, '#7f3430']], 'h') + lin('ct-canak', [[0, '#ffffff'], [1, '#aebbc9']], 'd') + lin('ct-yap', [[0, '#8bd873'], [1, '#2f8a4a']]) + lin('ct-sera', [[0, '#e8fbff', .75], [1, '#a9dcea', .4]], 'd');
  let b = '';
  // sera: camın ardında domates ve fesleğen, gece içi ışıklı
  b += at(78, 300, rect(-66, -96, 132, 96, 4, 'url(#ct-sera)') + yapraklar([[-40, -6, -20, .9], [-34, -8, 16, 1.1], [-8, -6, -14, 1.25], [0, -6, 18, 1.1], [28, -6, -18, 1], [36, -6, 14, 1.3]], 'url(#ct-yap)', '#2a7a42') + [[-38, -40], [-20, -52], [4, -44], [30, -52], [40, -34]].map(([x, y]) => circ(x, y, 7, '#e5484d') + circ(x - 2, y - 2, 2, '#fff', 'opacity=".8"')).join('') + rect(-60, -14, 120, 14, 3, '#a9673a') + path('M-74 -96L0 -142L74 -96Z', 'url(#ct-sera)') + line('M-66 0V-96L0 -138L66 -96V0M0 -138V0M-66 -50H66M-74 -96H74', '#f4f8fa', 5) + path('M-58 -60L-24 -92H-8L-58 -40Z', '#fff', 'opacity=".4"') + lamba(0, -50, 110, 'ct-vamp', 'fill-opacity=".55"'));
  // su deposu
  b += at(214, 300, line('M-62 0V-46M62 0V-46M-62 -40L62 -4M62 -40L-62 -4', '#59606e', 8) + rect(-80, -150, 160, 106, 14, '#1b5b86') + rect(-80, -150, 160, 100, 14, 'url(#ct-depo)') + line(many(4, i => `M-79 ${-128 + i * 22}H79`), '#155078', 3, 'opacity=".45"') + line(many(4, i => `M-79 ${-125 + i * 22}H79`), '#fff', 1.500, 'opacity=".4"') + path('M-90 -146L0 -194L90 -146Z', '#e5484d') + path('M0 -194L90 -146H30Z', '#a92a33') + path('M-90 -146L0 -194L-6 -146Z', '#ff7a78', 'opacity=".5"') + rect(-92, -148, 184, 7, 3, '#8f2029') + circ(0, -196, 7, '#ffcf3d') + circ(-2, -198, 2.400, '#fff8dc') + text(2, -84, 40, '#123f5e', 'SU', 'opacity=".5"') + text(0, -87, 40, '#fff', 'SU') + line('M80 -60H96V0', '#7f8896', 6));
  b += anten(360, 190, .9) + canak(438, 300, 1);
  // çamaşır ipi: harfler, çoraplar, terlik
  b += line('M508 300V96M1012 300V96', '#7a4a2c', 10) + line('M505 298V98M1009 298V98', '#b97a44', 3) + line('M494 160H522M998 160H1026', '#7a4a2c', 8) + line('M508 162Q760 200 1012 162', '#fff', 3, 'opacity=".9"');
  [[560, 171, kare('O', '#63c05f', '#0b2a0d')], [632, 178, corap('#3f8df0')], [690, 181, kare('Y', '#f2c14b', '#372700')], [760, 182, corap('#e5484d')], [828, 180, kare('U', '#fffaf0', '#2a2f2b')], [900, 175, path('M-34 0L-20 -2Q0 10 20 -2L34 0L48 22L32 32L28 24V72H-28V24L-32 32L-48 22Z', '#ff86a8') + path(star(0, 40, 14), '#fff')], [968, 168, kare('N', '#63c05f', '#0b2a0d')]].forEach(([x, y, ic], i) => { b += ipte(x, y, ic, i * .7); });
  // baca
  b += [0, 2, 4].map(d => circ(1112, 150, 17, '#fff', `class="ct-duman" style="animation-delay:-${d}s" opacity=".6"`)).join('') + rect(1078, 176, 68, 130, 4, 'url(#ct-tugla)') + line(many(8, y => `M1078 ${191 + y * 14}H1146` + many(3, k => `M${1090 + k * 23 + (y % 2) * 11} ${191 + y * 14}v14`)), '#f0b9a8', 1.800, 'opacity=".5"') + slab(1068, 160, 88, 22, 5, '#d9d2c4');
  // şezlong, çay ve kedi
  b += at(1290, 300, line('M-78 0L-52 -46M70 0L52 -36M-20 0L-40 -40M20 0L48 -38', '#a9673a', 8) + path('M-118 -112L-104 -120L-46 -46H70V-34H-54Z', '#fffaf0') + path('M-111 -116L-104 -120L-90 -102L-98 -99ZM-82 -80L-74 -84L-60 -66L-67 -62ZM-30 -46H-12V-34H-30ZM6 -46H24V-34H6ZM42 -46H60V-34H42Z', '#e5484d')
    + g(line('M44 -52C78 -52 86 -84 70 -100', '#f28a3c', 13), '') + path('M-50 -44C-60 -84 -14 -92 14 -84C44 -76 58 -58 50 -44Z', '#f7a04b') + path('M-10 -88q4 14 0 22M10 -86q5 12 2 22M28 -80q4 10 2 18', 'none', 'stroke="#d9762a" stroke-width="6" stroke-linecap="round"')
    + path('M-86 -72L-88 -104L-70 -94Q-60 -98 -50 -94L-32 -104L-34 -72Q-38 -52 -60 -52Q-82 -52 -86 -72Z', '#f7a04b') + line('M-76 -76q6 6 12 0M-56 -76q6 6 12 0', '#4a2413', 3.5) + path('M-64 -68h8l-4 5Z', '#e5484d') + line('M-92 -66h-16M-91 -60l-15 4M-28 -66h16M-29 -60l15 4', '#fff', 2));
  b += at(1420, 300, rect(-34, -48, 68, 8, 3, '#a9673a') + line('M-26 -42L-32 0M26 -42L32 0', '#7a4a2c', 7) + ell(0, -50, 20, 4, '#fff') + path('M-11 -86H11Q6 -74 8 -64Q12 -54 0 -52Q-12 -54 -8 -64Q-6 -74 -11 -86Z', '#b3261e') + path('M-11 -86H11L10 -80H-10Z', '#fff', 'opacity=".55"') + line('M-4 -94q4 -8 0 -16M5 -94q4 -8 0 -16', '#fff', 3, 'class="ct-buhar"'));
  b += canak(1500, 300, .85, -1) + anten(1560, 150, .7);
  b += guvercin(70, 292, 0) + guvercin(1210, 292, 1.2, '#b7a6c9') + guvercin(470, 292, 1.9, '#a4b0c0').replace('scale', 'scale');
  // rüzgârgülü ve ampuller
  b += at(1470, 300, line('M0 0V-176', '#7f8896', 6) + `<g transform="translate(0 -178)">${g([0, 72, 144, 216, 288].map((a, i) => path('M0 0Q20 -14 16 -40Q-4 -36 0 0Z', ['#e5484d', '#ffcf3d', '#3f8df0', '#63c05f', '#f48fb1'][i], `transform="rotate(${a})"`)).join('') + circ(0, 0, 6, '#fffaf0'), 'class="ct-don"')}</g>`);
  b += ampuller('ct', 288, 128, 508, 100, 30, 7) + ampuller('ct', 508, 100, 1012, 100, 26, 15, ['#ffd873', '#ff9d8a', '#9fe0a0', '#9cc7ff']) + ampuller('ct', 1012, 100, 1470, 132, 42, 13);
  // korkuluk: taş pervaz, diş sırası, çiçek saksıları
  const cicek = (x, c) => at(x, 297, yapraklar([[-34, 0, -64, .5], [-22, 0, -30, .62], [-6, 0, -8, .66], [10, 0, 14, .64], [24, 0, 40, .58], [36, 0, 70, .46]], 'url(#ct-yap)', '#2a7a42') + [[-30, -20], [-14, -30], [4, -26], [20, -30], [34, -18]].map(([a, y], i) => circ(a, y, 7, i % 2 ? c : lite(c, .35)) + circ(a, y, 2.400, '#ffcf3d')).join('') + rect(-46, -6, 92, 16, 4, '#c8623f') + rect(-46, -6, 92, 5, 2, '#f39a78'));
  b += rect(0, 296, 1600, 40, 0, KOYU) + path(many(50, i => `M${i * 32 + 5} 312h22v11h-22Z`), V('beton', '#fff1dc'), 'opacity=".55"') + rect(0, 294, 1600, 17, 0, V('beton', '#fff1dc')) + rect(0, 294, 1600, 4, 0, '#fff', 'opacity=".7"') + rect(0, 308, 1600, 5, 0, '#3a1020', 'opacity=".28"') + cicek(330, '#ff86a8') + cicek(760, '#ffd34d') + cicek(1108, '#ff6b5e');
  save('cati', { w: 1600, h: 336, dir, css, defs, body: b });
}

// ---------- giriş katı ve sokak ----------
{
  const css = `${isikCss('gr')}
.gr-kurye{animation:gr-kurye 34s linear -12s infinite}
.gr-perde{animation:gr-perde 6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.gr-kedi{animation:gr-kuyruk 2.6s ease-in-out infinite alternate;transform-origin:0 0}
.gr-dal{animation:gr-yaprak 5s ease-in-out infinite alternate;transform-origin:0 0}
@keyframes gr-kurye{0%{transform:translateX(1800px)}42%,100%{transform:translateX(-300px)}}
@keyframes gr-perde{from{transform:skewX(-1.500deg)}to{transform:skewX(2deg)}}
.gr-araba{animation:gr-araba 26s linear infinite}
.gr-teker{animation:gr-teker .7s linear infinite;transform-box:fill-box;transform-origin:center}
.gr-kuyruk{animation:gr-kuyruk .5s ease-in-out infinite alternate;transform-origin:0 0}
.gr-lamba{animation:gr-lamba 5s infinite}
.gr-yaprak{animation:gr-yaprak 4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
@keyframes gr-araba{0%{transform:translateX(-420px)}55%,100%{transform:translateX(1760px)}}
@keyframes gr-teker{to{transform:rotate(360deg)}}
@keyframes gr-kuyruk{from{transform:rotate(-16deg)}to{transform:rotate(20deg)}}
@keyframes gr-lamba{0%,91%,95%,100%{opacity:1}93%{opacity:.55}}
@keyframes gr-yaprak{from{transform:rotate(-1.500deg)}to{transform:rotate(2deg)}}
@media(prefers-reduced-motion:reduce){[class^=gr-]{animation:none!important}}`;
  const defs = isikDefs('gr') + lin('gr-yesil', [[0, '#7fd069'], [1, '#2c8046']]) + lin('gr-pirinc', [[0, '#fff0b0'], [.5, '#ffcf3d'], [1, '#b3760f']]) + lin('gr-sac', [[0, '#ffe27a'], [.5, '#ffc62e'], [1, '#e8981d']]) + lin('gr-oto', [[0, '#e9fbff'], [1, '#8fc6dd']], 'd') + lin('gr-far', [[0, '#fff3c4', .9], [1, '#fff3c4', 0]], 'h')
    + `<pattern id="gr-parke" width="64" height="40" patternUnits="userSpaceOnUse"><path d="M1 1H31V19H1ZM33 1H63V19H33ZM-15 21H15V39H-15ZM17 21H47V39H17ZM49 21H79V39H49Z" fill="#fff" opacity=".13"/><path d="M0 20H64M0 40H64M32 0V20M16 20V40M48 20V40" stroke="#2a1420" stroke-opacity=".16" stroke-width="2"/></pattern>` + lin('gr-cam', [[0, '#fff0bf'], [1, '#f3b562']]) + rad('gr-hale', [[0, '#ffe9a8', .85], [1, '#ffe9a8', 0]]) + lin('gr-kapi', [[0, '#1f6a5c'], [1, '#124238']]);
  let b = '';
  // kapının iki yanında birer pencere: perde, saksı, içeride yanan ışık
  const pencere = (x, y, ic) => rect(x - 12, y - 14, 154, 212, 8, KOYU) + rect(x - 6, y - 8, 142, 200, 5, V('beton', '#fff1dc')) + rect(x, y, 130, 176, 3, 'url(#gr-cam)') + lamba(x + 65, y + 70, 150, 'gr-vamp', 'fill-opacity=".6"') + ic + g(path(`M${x} ${y}H${x + 52}Q${x + 46} ${y + 92} ${x} ${y + 150}Z`, '#fff8ea', 'opacity=".92"') + line(`M${x + 16} ${y}Q${x + 14} ${y + 78} ${x + 2} ${y + 130}M${x + 33} ${y}Q${x + 30} ${y + 76} ${x + 8} ${y + 128}`, '#e2cfae', 2.500), 'class="gr-perde"') + g(path(`M${x + 130} ${y}H${x + 78}Q${x + 84} ${y + 92} ${x + 130} ${y + 150}Z`, '#fff8ea', 'opacity=".92"') + line(`M${x + 114} ${y}Q${x + 116} ${y + 78} ${x + 128} ${y + 130}M${x + 97} ${y}Q${x + 100} ${y + 76} ${x + 122} ${y + 128}`, '#e2cfae', 2.500), 'class="gr-perde"')
    + line(`M${x + 65} ${y}V${y + 176}M${x} ${y + 62}H${x + 130}`, V('beton', '#fff1dc'), 7) + path(`M${x + 8} ${y + 150}L${x + 76} ${y + 6}H${x + 104}L${x + 30} ${y + 168}Z`, '#fff', 'opacity=".2"') + rect(x - 16, y + 176, 162, 16, 4, '#fffaf0') + rect(x - 16, y + 188, 162, 6, 3, '#1a0a2e', 'opacity=".25"');
  const saksi = (x, y, c) => yapraklar([[x - 48, y, -58, .72], [x - 32, y, -26, .86], [x - 12, y, -8, .92], [x + 10, y, 12, .9], [x + 30, y, 32, .84], [x + 48, y, 62, .7]], 'url(#gr-yesil)', '#2a7a42') + [[-44, -24], [-24, -38], [-2, -34], [22, -40], [44, -24], [-10, -20], [34, -18]].map(([a, q], i) => circ(x + a, y + q, 8.500, i % 2 ? c : lite(c, .4)) + circ(x + a, y + q, 3, '#ffcf3d')).join('') + rect(x - 62, y - 6, 124, 26, 5, '#a9673a') + rect(x - 62, y - 6, 124, 6, 3, '#d99a5c') + line(`M${x - 54} ${y + 9}H${x + 54}`, '#7a4a2c', 2, 'opacity=".6"');
  b += pencere(276, 148, path('M300 324V286Q300 268 318 268T336 286V324Z', '#5a3372', 'opacity=".55"') + circ(318, 256, 14, '#5a3372', 'opacity=".55"')) + saksi(341, 326, '#ff86a8');
  b += pencere(1388, 148, '') + saksi(1453, 326, '#ffb13d') + at(1428, 318, g(line('M16 -6C44 -4 44 34 30 46', '#2c2438', 9), 'class="gr-kedi"') + path('M-32 0C-36 -34 -18 -46 0 -44C22 -42 30 -22 28 0Z', '#2c2438') + path('M-38 -46L-37 -72L-20 -63Q-12 -66 -4 -63L11 -74L14 -46Q11 -28 -12 -28Q-36 -28 -38 -46Z', '#2c2438') + ell(-22, -48, 4.500, 5.500, '#ffd84d') + ell(-1, -48, 4.500, 5.500, '#ffd84d') + ell(-22, -48, 1.600, 4.600, '#1a1420') + ell(-1, -48, 1.600, 4.600, '#1a1420'));
  // kaldırım ve yol
  b += rect(-800, 560, 3200, 60, 0, V('kaldirim', '#e9d9c3')) + rect(-800, 560, 3200, 60, 0, 'url(#gr-parke)') + rect(-800, 560, 3200, 5, 0, '#fff', 'opacity=".5"') + rect(-800, 566, 3200, 14, 0, '#1a0a2e', 'opacity=".16"') + rect(-800, 614, 3200, 18, 0, '#8d8580') + rect(-800, 614, 3200, 5, 0, '#fff', 'opacity=".4"') + line(many(26, i => `M${i * 126 - 800} 614V632`), '#4a4440', 3, 'opacity=".5"') + rect(-800, 630, 3200, 150, 0, V('yol', '#4a4656')) + rect(-800, 630, 3200, 16, 0, '#0d0818', 'opacity=".35"') + path(many(12, i => `M${i * 150 - 40} 706h84v9h-84Z`), '#fff', 'opacity=".6"') + ell(1240, 744, 62, 9, '#25222f') + ell(1240, 742, 54, 7, '#3a3648') + line('M1200 742h80M1212 738h56M1212 746h56', '#25222f', 2);
  b += `<ellipse cx="800" cy="604" rx="330" ry="34" fill="url(#gr-vamp)" style="opacity:calc(${V('oda-lamba', '.9')} * .6)"/>`;
  // tente ve kapı
  b += rect(560, 118, 480, 450, 10, KOYU) + rect(580, 138, 440, 430, 6, V('beton', '#fff1dc'));
  b += rect(604, 162, 392, 398, 4, '#0d2f28') + rect(612, 170, 376, 70, 4, 'url(#gr-cam)') + text(800, 222, 40, '#124238', 'No: 1');
  [612, 804].forEach((x, i) => { b += rect(x, 250, 184, 310, 4, 'url(#gr-kapi)') + rect(x + 22, 272, 140, 200, 70, 'url(#gr-cam)') + line(`M${x + 92} 272V472M${x + 22} 372H${x + 162}`, '#124238', 8) + circ(x + 92, 372, 26, 'none', 'stroke="#124238" stroke-width="8"') + rect(x + 22, 490, 140, 50, 6, '#1f6a5c') + rect(x + 22, 490, 140, 5, 2, '#5fb8a5', 'opacity=".7"') + rect(i ? x + 5 : x + 169, 346, 11, 98, 5, 'url(#gr-pirinc)') + path(`M${x + 34} 440L${x + 98} 284H${x + 124}L${x + 52} 460Z`, '#fff', 'opacity=".26"') + rect(x + 22, 524, 140, 16, 4, 'url(#gr-pirinc)', 'opacity=".9"'); });
  b += lamba(800, 380, 300, 'gr-hale', 'fill-opacity=".35"');
  b += path('M664 560v-70q-2 -20 16 -20t16 20v70Z', '#2c2438', 'opacity=".35"'); // camdan biri geçiyor
  b += path('M520 118Q800 40 1080 118V150H520Z', '#ffcf3d') + many(7, i => path(`M${520 + i * 80} ${150}h40v14a20 20 0 0 1 -40 0Z`, '#e5484d') + path(`M${560 + i * 80} ${150}h40v14a20 20 0 0 1 -40 0Z`, '#fffaf0')) + path('M520 118Q800 40 1080 118V126Q800 50 520 126Z', '#fff', 'opacity=".5"');
  b += slab(540, 552, 520, 22, 4, '#d9d2c4') + slab(500, 572, 600, 24, 4, '#cfc7b8');
  // apliklar
  [530, 1070].forEach((x, i) => { b += glow(x, 262, 110, 'gr-hale', `class="gr-lamba" style="animation-delay:-${i * 2.7}s"`) + rect(x - 5, 222, 10, 26, 3, '#0d2f28') + lamba(x, 264, 170, 'gr-hale') + circ(x, 264, 20, '#fff3c4') + path(`M${x - 24} 250h48l-8 -14h-32Z`, '#0d2f28'); });
  // posta kutuları
  b += at(1130, 330, rect(0, 0, 210, 146, 8, '#0d2f28') + many(9, i => { const x = 10 + i % 3 * 65, y = 10 + Math.floor(i / 3) * 44; const c = ['#e5734d', '#f2c14b', '#5fb8a5', '#8b7bd8', '#63c05f', '#ff86a8', '#46a5dc', '#fffaf0', '#e5484d'][i]; return rect(x, y, 58, 37, 4, c) + rect(x + 10, y + 9, 38, 5, 2.5, '#00000055') + (i === 4 ? path(`M${x + 14} ${y + 11}l4 -20h28l-3 20Z`, '#fff') + line(`M${x + 20} ${y - 3}h18`, '#c9bfa9', 2) : ''); }));
  // saksılar
  [476, 1124].forEach((x, i) => { b += shadow(x, 598, 54, 8, .25) + g(path(`M${x} 520q-60 -30 -52 -110q50 20 52 90q-10 -90 20 -140q36 60 -6 140q20 -66 64 -76q0 70 -64 100Z`, '#3c8f4a') + path(`M${x} 520q-30 -40 -28 -86q26 30 28 86ZM${x + 6} 510q10 -60 14 -110q14 50 -10 110Z`, '#63c05f'), 'class="gr-yaprak"') + path(`M${x - 40} 518h80l-12 78h-56Z`, '#e5734d') + path(`M${x - 40} 518h80l-2 14h-76Z`, '#f39a78') + path(`M${x + 14} 532h24l-10 64h-18Z`, '#b84f2f', 'opacity=".6"'); });
  // sokak lambası
  b += line('M150 600V250Q150 196 204 196', '#2a2f3a', 11) + path('M190 196H262L248 176H204Z', '#2a2f3a') + ell(226, 200, 28, 9, '#fff3c4') + path('M198 202H254L340 606H96Z', '#ffe9a8', `style="opacity:calc(${V('oda-lamba', '.9')} * .26)"`) + lamba(226, 204, 120, 'gr-vamp') + `<ellipse cx="218" cy="604" rx="124" ry="13" fill="#ffe9a8" style="opacity:calc(${V('oda-lamba', '.9')} * .4)"/>` + rect(132, 578, 36, 24, 4, '#2a2f3a') + line('M146 576V254', '#6a7285', 2.500, 'opacity=".7"')
    + at(150, 300, line('M0 0H-46', '#2a2f3a', 5) + saksi(-52, 40, '#b58cff') + line('M-46 0L-84 34M-46 0L-20 34', '#2a2f3a', 2.500), { s: .82 });
  // simitçi arabası
  b += at(330, 600, shadow(0, 2, 120, 10, .25) + circ(-56, -26, 25, '#2a2f3a') + circ(-56, -26, 16, '#d9d2c4') + circ(56, -26, 25, '#2a2f3a') + circ(56, -26, 16, '#d9d2c4') + slab(-94, -108, 188, 74, 8, '#e5484d') + text(0, -58, 32, '#fff', 'SİMİT') + rect(-88, -182, 176, 74, 6, '#e8f6fb', 'opacity=".55"') + many(12, i => circ(-66 + i % 6 * 26, -126 - Math.floor(i / 6) * 22, 11, 'none', 'stroke="#b8702c" stroke-width="8"') + circ(-66 + i % 6 * 26, -126 - Math.floor(i / 6) * 22, 11, 'none', 'stroke="#f1c680" stroke-width="2" stroke-dasharray="2 6"')) + line('M-90 -182V-226M90 -182V-226', '#7a4a2c', 6) + path('M-108 -222H108L92 -254H-92Z', '#fffaf0') + many(4, i => path(`M${-81 + i * 50} -222l4 -32h22l3 32Z`, '#e5484d')));
  // köpek
  b += at(1290, 600, shadow(6, 0, 66, 8, .25) + g(line('M0 0Q24 -14 26 -34', '#c98a4b', 11), 'transform="translate(50 -40)"').replace('<path', '<path class="gr-kuyruk"') + path('M-34 0V-34Q-40 -72 0 -72Q54 -72 54 -34V0H38V-20H-16V0Z', '#dba15f') + path('M-62 -112Q-62 -76 -26 -70Q0 -74 0 -106Q-4 -124 -28 -124Q-56 -126 -62 -112Z', '#dba15f') + path('M-10 -122Q14 -120 10 -84Q-2 -84 -10 -100Z', '#8a5230') + path('M-54 -84Q-70 -88 -72 -96Q-70 -104 -56 -104Z', '#f3dcc0') + circ(-72, -100, 6, '#1a1420') + circ(-38, -104, 5, '#1a1420') + circ(-39.500, -105.500, 1.7, '#fff') + line('M-34 -72Q-14 -62 2 -74', '#e5484d', 8) + circ(-16, -62, 6, '#ffcf3d'));
  // bisiklet
  b += at(1470, 604, shadow(0, 0, 92, 8, .25) + [-52, 52].map(x => circ(x, -36, 34, 'none', 'stroke="#22263c" stroke-width="6"') + circ(x, -36, 34, 'none', 'stroke="#fff" stroke-width="1.400" stroke-dasharray="2 12" opacity=".6"') + line(`M${x - 24} -60L${x + 24} -12M${x + 24} -60L${x - 24} -12`, '#aab3c4', 1.600)).join('') + line('M-52 -36L-22 -86H34L52 -36M-22 -86L2 -36H-52M34 -86L2 -36', '#e5484d', 6) + line('M34 -86L30 -108H50M-22 -86L-26 -98', '#22263c', 5) + rect(-42, -104, 32, 8, 4, '#7a4a2c') + circ(2, -36, 7, '#ffcf3d') + rect(36, -92, 42, 30, 4, '#c98a4b') + line('M38 -82H76M38 -72H76', '#8a5a2c', 2.500) + yapraklar([[48, -90, -18, .5], [60, -90, 12, .56]], 'url(#gr-yesil)', '#2a7a42'));
  // karşı şeritten geçen kurye
  b += g(at(0, 664, g(shadow(0, 2, 70, 7, .35) + [-40, 42].map(x => circ(x, -16, 17, '#1d1b26') + g(circ(x, -16, 8, '#d9d2c4') + line(`M${x - 7} -16h14`, '#8d8580', 3), 'class="gr-teker"')).join('') + path('M-52 -26Q-48 -52 -20 -50H4L18 -26H34L44 -84H32', 'none', 'stroke="#3f8df0" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"') + rect(-62, -96, 46, 42, 6, '#e5484d') + text(-39, -68, 20, '#fff', 'N') + path('M-12 -52Q-16 -92 6 -96Q22 -92 20 -62L26 -40H10L2 -52Z', '#2b56b8') + line('M12 -84L34 -78', '#2b56b8', 9) + circ(8, -112, 17, '#ffcf3d') + path('M8 -118H26V-106H10Z', '#cfeaf5') + circ(50, -74, 6, '#fff3c4'), 'transform="scale(-1 1)"')), 'class="gr-kurye"');
  // dolmuş
  b += g(at(0, 716, shadow(0, 2, 170, 12, .35) + path('M164 -50L430 -84V8L164 -36Z', 'url(#gr-far)', `style="opacity:${V('oda-yildiz', '.35')}"`) + path('M-160 -20V-104Q-160 -128 -134 -128H84Q104 -128 116 -112L142 -76Q164 -72 164 -48V-20Z', 'url(#gr-sac)') + path('M-150 -120Q-146 -125 -134 -125H84Q98 -125 108 -114L106 -118H-150Z', '#fff', 'opacity=".6"') + path('M-160 -20V-52H164V-20Z', '#f0a72a') + rect(-160, -58, 324, 9, 0, '#e5484d') + rect(-144, -114, 58, 44, 6, 'url(#gr-oto)') + rect(-78, -114, 58, 44, 6, 'url(#gr-oto)') + rect(-12, -114, 52, 44, 6, 'url(#gr-oto)') + path('M50 -114H82Q92 -114 98 -106L122 -70H50Z', '#cfeaf5') + circ(-112, -88, 11, '#8a5230') + circ(-48, -88, 11, '#dba15f') + path('M-125 -70q0 -14 13 -14t13 14ZM-61 -70q0 -14 13 -14t13 14Z', '#5a3372') + circ(78, -88, 11, '#f3c9a2') + line('M66 -94h24', '#2a2f3a', 5) + rect(-110, -146, 150, 20, 5, '#fffaf0') + text(-35, -130.5, 13.5, '#b3261e', 'NERDHOUSE') + circ(154, -44, 9, '#fff3c4') + [-94, 94].map(x => circ(x, -18, 25, '#1d1b26') + g(circ(x, -18, 13, '#d9d2c4') + line(`M${x - 11} -18h22M${x} -29v22`, '#8d8580', 4), 'class="gr-teker"')).join('')), 'class="gr-araba"');
  save('giris', { w: 1600, h: 780, dir, css, defs, body: b });
}

// ---------- sekme simgesi ----------
save('simge', { w: 64, h: 64, dir, body: rect(44, 3, 8, 16, 1.5, '#a14b45') + rect(42.5, 2, 11, 4, 1.5, '#ffe9c9') + rect(9, 20, 46, 42, 13, '#4c8b46') + rect(9, 18, 46, 41, 13, '#7cc46c') + path('M2 27L32 3L62 27Q62 31 58 31H6Q2 31 2 27Z', '#d8343c') + path('M2 27Q32 23 62 27Q62 31 58 31H6Q2 31 2 27Z', '#fff1dc') + [22, 42].map(x => circ(x, 41, 9.5, '#fff', 'stroke="#22262e" stroke-width="3.6"') + circ(x, 41, 4.4, '#22262e') + circ(x - 1.4, 39.4, 1.5, '#fff')).join('') + line('M31 40h2', '#22262e', 3.4) + path('M26 52.500Q32 54.500 38 52.500Q37 58.500 32 58.500Q27 58.500 26 52.500Z', '#7a1f35') });
