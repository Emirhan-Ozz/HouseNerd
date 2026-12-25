// Binanın dışı: cephe mozaiği, arkadaki şehir, çatı ve giriş katı. Renkler sayfadaki --değişkenlerden gelir (vakit değişince değişir).
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, star, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';

const dir = 'bina';
const V = (ad, yedek) => `var(--${ad}, ${yedek})`;
const CEPHE = V('cephe', '#f0a39b'), KOYU = V('cephe-koyu', '#c9736f');

// ---------- BTB mozaiği: 60'ların cam karo cephesi ----------
{
  const r = rng(3), k = 12;
  save('mozaik', { w: 192, h: 192, dir, body: many(256, i => { const x = i % 16 * k, y = Math.floor(i / 16) * k, q = r(); return rect(x + .7, y + .7, k - 1.4, k - 1.4, 1.5, q > .5 ? '#fff' : '#5a1030', `opacity="${n(Math.abs(q - .5) * .42 + .02)}"`.replace('0.0"', '0.03"')); }) });
}

// ---------- arkadaki şehir (iki derinlik) ----------
{
  const r = rng(11);
  const sira = (taban, renk, pen, hmin, hmax, wmin, wmax, sik) => { let x = -20, s = ''; while (x < 1620) { const w = wmin + r() * (wmax - wmin), h = hmin + r() * (hmax - hmin), t = taban - h; s += rect(x, t, w + 1, h + 20, 0, renk);
    if (r() > .5) s += path(`M${n(x)} ${n(t)}l${n(w / 2)} ${n(-14 - r() * 10)}l${n(w / 2)} ${n(20)}Z`, renk); else s += rect(x + w * .3, t - 12, 12, 14, 0, renk) + (r() > .5 ? line(`M${n(x + w * .7)} ${n(t)}v-26m-8 6h16m-13 7h10`, renk, 2.5) : '');
    for (let yy = t + 16; yy < taban - 16; yy += 24) for (let xx = x + 10; xx < x + w - 14; xx += 20) if (r() < sik) s += rect(xx, yy, 9, 12, 1.5, pen); x += w; } return s; };
  const S1 = V('sehir1', '#9c5a8f'), S2 = V('sehir2', '#6b3f7d'), P = V('pencere', '#ffd98a');
  // uzakta: tepe, kule, köprü ve kubbe
  const uzak = path('M0 330Q160 240 330 290T700 270T1080 290T1400 250T1600 300V460H0Z', S1, 'opacity=".55"')
    + path('M196 270V196h-8l22 -44l22 44h-8V270Z', S1, 'opacity=".8"') + rect(190, 206, 40, 7, 0, S1, 'opacity=".8"')
    + path('M1130 300v-30q4 -46 60 -58q56 12 60 58v30Z', S1, 'opacity=".8"') + rect(1188, 196, 4, 20, 0, S1, 'opacity=".8"') + [1100, 1124, 1256, 1280].map(x => path(`M${x - 5} 300V190l5 -26l5 26V300Z`, S1, 'opacity=".8"')).join('')
    + line('M560 290V196M820 290V196M430 262Q520 252 560 200Q690 300 820 200Q860 252 960 262', S1, 4, 'opacity=".8"') + line('M430 268H960', S1, 6, 'opacity=".8"') + many(17, i => { const x = 576 + i * 15; const t = (x - 690) / 130; return line(`M${x} ${n(251 - 50 * (1 - t * t) * -1 - 50 + 0)}V268`, S1, 1.4, 'opacity=".5"'); });
  save('sehir', { w: 1600, h: 460, dir, body: uzak + sira(460, S1, P, 60, 170, 50, 100, .16) + g(sira(470, S2, P, 30, 110, 60, 130, .24)) });
}

// ---------- çatı ----------
{
  const css = `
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
  const canak = (x, y, s, yon = 1) => at(x, y, line('M0 0V-40', '#59606e', 7) + g(ell(0, 0, 44, 50, '#c9d1da') + ell(4, 0, 38, 45, '#eef2f6') + line('M0 0L38 -16', '#59606e', 4) + circ(40, -17, 6, '#e5484d') + ell(-8, -14, 12, 16, '#fff', 'opacity=".7"'), `transform="translate(0 -66) rotate(${-24 * yon}) scale(${yon} 1)"`), { s });
  const guvercin = (x, y, d, c = '#8d99ad') => at(x, y, g(path('M-34 -8Q-20 -30 4 -26Q14 -44 26 -34Q32 -30 28 -20Q26 0 0 2Q-18 2 -34 -8Z', c) + path('M-34 -8Q-20 -22 2 -18Q-6 0 -24 -2Z', dark(c, .25)) + path('M28 -32l11 5l-11 4Z', '#ffb524') + circ(22, -31, 2.6, '#1a1420') + path('M12 -34q8 14 14 14', 'none', 'stroke="#5fb8a5" stroke-width="5"'), `class="ct-kus" style="animation-delay:-${d}s"`) + line('M-4 2v10M6 2v10', '#e5734d', 3));
  const corap = (c) => path('M-11 0H11V34Q30 36 28 50Q26 58 10 56Q-11 54 -11 34Z', c) + rect(-11, 6, 22, 7, 0, '#fff', 'opacity=".75"') + rect(-11, 20, 22, 5, 0, '#fff', 'opacity=".5"');
  const mandal = (x, y) => rect(x - 3, y - 9, 6, 17, 2, '#ffcf3d');
  const ipte = (x, y, ic, d) => at(x, y, g(ic, `class="ct-ruzgar" style="animation-delay:-${d}s"`) + mandal(0, 0));
  const kare = (ch, c, y) => rect(-27, 2, 54, 54, 11, dark(c, .3)) + rect(-27, 2, 54, 50, 11, c) + text(0, 42, 34, y, ch);

  let b = '';
  // su deposu
  b += at(214, 300, line('M-62 0V-46M62 0V-46M-62 -40L62 -4M62 -40L-62 -4', '#59606e', 8) + rect(-80, -150, 160, 106, 14, '#2f86ba') + rect(-80, -150, 160, 92, 14, '#46a5dc') + many(5, i => rect(-66 + i * 29, -146, 6, 92, 3, '#fff', 'opacity=".22"')) + path('M-88 -146L0 -190L88 -146Z', '#e5484d') + path('M0 -190L88 -146H30Z', '#b8323a') + circ(0, -192, 7, '#ffcf3d') + text(0, -86, 38, '#fff', 'SU'));
  b += anten(360, 190, .9) + canak(438, 300, 1);
  // çamaşır ipi: harfler, çoraplar, terlik
  b += line('M508 300V150M1012 300V150', '#7a4a2c', 10) + line('M494 160H522M998 160H1026', '#7a4a2c', 8) + line('M508 162Q760 200 1012 162', '#fff', 3, 'opacity=".9"');
  [[560, 171, kare('O', '#63c05f', '#0b2a0d')], [632, 178, corap('#3f8df0')], [690, 181, kare('Y', '#f2c14b', '#372700')], [760, 182, corap('#e5484d')], [828, 180, kare('U', '#fffaf0', '#2a2f2b')], [900, 175, path('M-34 0L-20 -2Q0 10 20 -2L34 0L48 22L32 32L28 24V72H-28V24L-32 32L-48 22Z', '#ff86a8') + path(star(0, 40, 14), '#fff')], [968, 168, kare('N', '#63c05f', '#0b2a0d')]].forEach(([x, y, ic], i) => { b += ipte(x, y, ic, i * .7); });
  // baca
  b += [0, 2, 4].map(d => circ(1112, 150, 17, '#fff', `class="ct-duman" style="animation-delay:-${d}s" opacity=".6"`)).join('') + rect(1078, 176, 68, 130, 4, '#a14b45') + rect(1078, 176, 22, 130, 4, '#c0635b') + many(5, y => line(`M1078 ${196 + y * 22}H1146`, '#8a3b38', 3)) + slab(1068, 160, 88, 22, 5, '#d9d2c4');
  // şezlong, çay ve kedi
  b += at(1290, 300, line('M-78 0L-52 -46M70 0L52 -36M-20 0L-40 -40M20 0L48 -38', '#a9673a', 8) + path('M-118 -112L-104 -120L-46 -46H70V-34H-54Z', '#fffaf0') + path('M-111 -116L-104 -120L-90 -102L-98 -99ZM-82 -80L-74 -84L-60 -66L-67 -62ZM-30 -46H-12V-34H-30ZM6 -46H24V-34H6ZM42 -46H60V-34H42Z', '#e5484d')
    + g(line('M44 -52C78 -52 86 -84 70 -100', '#f28a3c', 13), '') + path('M-50 -44C-60 -84 -14 -92 14 -84C44 -76 58 -58 50 -44Z', '#f7a04b') + path('M-10 -88q4 14 0 22M10 -86q5 12 2 22M28 -80q4 10 2 18', 'none', 'stroke="#d9762a" stroke-width="6" stroke-linecap="round"')
    + path('M-86 -72L-88 -104L-70 -94Q-60 -98 -50 -94L-32 -104L-34 -72Q-38 -52 -60 -52Q-82 -52 -86 -72Z', '#f7a04b') + line('M-76 -76q6 6 12 0M-56 -76q6 6 12 0', '#4a2413', 3.5) + path('M-64 -68h8l-4 5Z', '#e5484d') + line('M-92 -66h-16M-91 -60l-15 4M-28 -66h16M-29 -60l15 4', '#fff', 2));
  b += at(1420, 300, rect(-34, -48, 68, 8, 3, '#a9673a') + line('M-26 -42L-32 0M26 -42L32 0', '#7a4a2c', 7) + ell(0, -50, 20, 4, '#fff') + path('M-11 -86H11Q6 -74 8 -64Q12 -54 0 -52Q-12 -54 -8 -64Q-6 -74 -11 -86Z', '#b3261e') + path('M-11 -86H11L10 -80H-10Z', '#fff', 'opacity=".55"') + line('M-4 -94q4 -8 0 -16M5 -94q4 -8 0 -16', '#fff', 3, 'class="ct-buhar"'));
  b += canak(1500, 300, .85, -1) + anten(1560, 150, .7);
  b += guvercin(70, 292, 0) + guvercin(1210, 292, 1.2, '#b7a6c9') + guvercin(470, 292, 1.9, '#a4b0c0').replace('scale', 'scale');
  // korkuluk
  b += rect(0, 296, 1600, 40, 0, KOYU) + rect(0, 296, 1600, 14, 0, V('beton', '#fff1dc')) + rect(0, 296, 1600, 4, 0, '#fff', 'opacity=".6"');
  save('cati', { w: 1600, h: 336, dir, css, body: b });
}

// ---------- giriş katı ve sokak ----------
{
  const css = `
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
  const defs = lin('gr-cam', [[0, '#fff0bf'], [1, '#f3b562']]) + rad('gr-hale', [[0, '#ffe9a8', .85], [1, '#ffe9a8', 0]]) + lin('gr-kapi', [[0, '#1f6a5c'], [1, '#124238']]);
  let b = '';
  // kaldırım ve yol
  b += rect(-800, 560, 3200, 60, 0, V('kaldirim', '#e9d9c3')) + rect(-800, 560, 3200, 5, 0, '#fff', 'opacity=".5"') + many(28, i => line(`M${i * 62 - 60} 566l-14 50`, '#00000022', 3)) + rect(-800, 616, 3200, 16, 0, '#8d8580') + rect(-800, 630, 3200, 150, 0, V('yol', '#4a4656')) + many(12, i => rect(i * 150 - 40, 706, 84, 9, 3, '#fff', 'opacity=".55"'));
  // tente ve kapı
  b += rect(560, 118, 480, 450, 10, KOYU) + rect(580, 138, 440, 430, 6, V('beton', '#fff1dc'));
  b += rect(604, 162, 392, 398, 4, '#0d2f28') + rect(612, 170, 376, 70, 4, 'url(#gr-cam)') + text(800, 222, 40, '#124238', 'No: 1');
  [612, 804].forEach((x, i) => { b += rect(x, 250, 184, 310, 4, 'url(#gr-kapi)') + rect(x + 22, 272, 140, 200, 70, 'url(#gr-cam)') + line(`M${x + 92} 272V472M${x + 22} 372H${x + 162}`, '#124238', 8) + circ(x + 92, 372, 26, 'none', 'stroke="#124238" stroke-width="8"') + rect(x + 22, 490, 140, 50, 6, '#1f6a5c') + rect(x + 22, 490, 140, 5, 2, '#5fb8a5', 'opacity=".7"') + rect(i ? x + 6 : x + 170, 350, 9, 90, 4, '#ffcf3d'); });
  b += path('M664 560v-70q-2 -20 16 -20t16 20v70Z', '#2c2438', 'opacity=".35"'); // camdan biri geçiyor
  b += path('M520 118Q800 40 1080 118V150H520Z', '#ffcf3d') + many(7, i => path(`M${520 + i * 80} ${150}h40v14a20 20 0 0 1 -40 0Z`, '#e5484d') + path(`M${560 + i * 80} ${150}h40v14a20 20 0 0 1 -40 0Z`, '#fffaf0')) + path('M520 118Q800 40 1080 118V126Q800 50 520 126Z', '#fff', 'opacity=".5"');
  b += slab(540, 552, 520, 22, 4, '#d9d2c4') + slab(500, 572, 600, 24, 4, '#cfc7b8');
  // apliklar
  [530, 1070].forEach((x, i) => { b += glow(x, 262, 110, 'gr-hale', `class="gr-lamba" style="animation-delay:-${i * 2.7}s"`) + rect(x - 5, 222, 10, 26, 3, '#0d2f28') + circ(x, 264, 20, '#fff3c4') + path(`M${x - 24} 250h48l-8 -14h-32Z`, '#0d2f28'); });
  // posta kutuları
  b += at(1130, 330, rect(0, 0, 210, 146, 8, '#0d2f28') + many(9, i => { const x = 10 + i % 3 * 65, y = 10 + Math.floor(i / 3) * 44; const c = ['#e5734d', '#f2c14b', '#5fb8a5', '#8b7bd8', '#63c05f', '#ff86a8', '#46a5dc', '#fffaf0', '#e5484d'][i]; return rect(x, y, 58, 37, 4, c) + rect(x + 10, y + 9, 38, 5, 2.5, '#00000055') + (i === 4 ? path(`M${x + 14} ${y + 11}l4 -20h28l-3 20Z`, '#fff') + line(`M${x + 20} ${y - 3}h18`, '#c9bfa9', 2) : ''); }));
  // saksılar
  [476, 1124].forEach((x, i) => { b += shadow(x, 598, 54, 8, .25) + g(path(`M${x} 520q-60 -30 -52 -110q50 20 52 90q-10 -90 20 -140q36 60 -6 140q20 -66 64 -76q0 70 -64 100Z`, '#3c8f4a') + path(`M${x} 520q-30 -40 -28 -86q26 30 28 86ZM${x + 6} 510q10 -60 14 -110q14 50 -10 110Z`, '#63c05f'), 'class="gr-yaprak"') + path(`M${x - 40} 518h80l-12 78h-56Z`, '#e5734d') + path(`M${x - 40} 518h80l-2 14h-76Z`, '#f39a78') + path(`M${x + 14} 532h24l-10 64h-18Z`, '#b84f2f', 'opacity=".6"'); });
  // sokak lambası
  b += line('M150 600V250Q150 196 204 196', '#2a2f3a', 11) + path('M190 196H262L248 176H204Z', '#2a2f3a') + ell(226, 200, 28, 9, '#fff3c4') + path('M198 202H254L330 600H112Z', '#ffe9a8', 'opacity=".16"') + rect(134, 580, 32, 22, 4, '#2a2f3a');
  // simitçi arabası
  b += at(330, 600, shadow(0, 2, 120, 10, .25) + circ(-56, -26, 25, '#2a2f3a') + circ(-56, -26, 16, '#d9d2c4') + circ(56, -26, 25, '#2a2f3a') + circ(56, -26, 16, '#d9d2c4') + slab(-94, -108, 188, 74, 8, '#e5484d') + text(0, -58, 32, '#fff', 'SİMİT') + rect(-88, -182, 176, 74, 6, '#e8f6fb', 'opacity=".55"') + many(12, i => circ(-66 + i % 6 * 26, -126 - Math.floor(i / 6) * 22, 11, 'none', 'stroke="#b8702c" stroke-width="8"') + circ(-66 + i % 6 * 26, -126 - Math.floor(i / 6) * 22, 11, 'none', 'stroke="#f1c680" stroke-width="2" stroke-dasharray="2 6"')) + line('M-90 -182V-226M90 -182V-226', '#7a4a2c', 6) + path('M-108 -222H108L92 -254H-92Z', '#fffaf0') + many(4, i => path(`M${-81 + i * 50} -222l4 -32h22l3 32Z`, '#e5484d')));
  // köpek
  b += at(1290, 600, shadow(6, 0, 66, 8, .25) + g(line('M0 0Q24 -14 26 -34', '#c98a4b', 11), 'transform="translate(50 -40)"').replace('<path', '<path class="gr-kuyruk"') + path('M-34 0V-34Q-40 -72 0 -72Q54 -72 54 -34V0H38V-20H-16V0Z', '#dba15f') + path('M-62 -112Q-62 -76 -26 -70Q0 -74 0 -106Q-4 -124 -28 -124Q-56 -126 -62 -112Z', '#dba15f') + path('M-10 -122Q14 -120 10 -84Q-2 -84 -10 -100Z', '#8a5230') + path('M-54 -84Q-70 -88 -72 -96Q-70 -104 -56 -104Z', '#f3dcc0') + circ(-72, -100, 6, '#1a1420') + circ(-38, -104, 5, '#1a1420') + circ(-39.500, -105.500, 1.7, '#fff') + line('M-34 -72Q-14 -62 2 -74', '#e5484d', 8) + circ(-16, -62, 6, '#ffcf3d'));
  // dolmuş
  b += g(at(0, 716, shadow(0, 2, 170, 12, .35) + path('M-160 -20V-104Q-160 -128 -134 -128H84Q104 -128 116 -112L142 -76Q164 -72 164 -48V-20Z', '#ffcf3d') + path('M-160 -20V-52H164V-20Z', '#f0a72a') + rect(-160, -58, 324, 9, 0, '#e5484d') + rect(-144, -114, 58, 44, 6, '#cfeaf5') + rect(-78, -114, 58, 44, 6, '#cfeaf5') + rect(-12, -114, 52, 44, 6, '#cfeaf5') + path('M50 -114H82Q92 -114 98 -106L122 -70H50Z', '#cfeaf5') + circ(-112, -88, 11, '#8a5230') + circ(-48, -88, 11, '#dba15f') + path('M-125 -70q0 -14 13 -14t13 14ZM-61 -70q0 -14 13 -14t13 14Z', '#5a3372') + circ(78, -88, 11, '#f3c9a2') + line('M66 -94h24', '#2a2f3a', 5) + rect(-110, -146, 150, 20, 5, '#fffaf0') + text(-35, -130.5, 13.5, '#b3261e', 'HOUSENERD · OYUN') + circ(154, -44, 9, '#fff3c4') + [-94, 94].map(x => circ(x, -18, 25, '#1d1b26') + g(circ(x, -18, 13, '#d9d2c4') + line(`M${x - 11} -18h22M${x} -29v22`, '#8d8580', 4), 'class="gr-teker"')).join('')), 'class="gr-araba"');
  save('giris', { w: 1600, h: 780, dir, css, defs, body: b });
}

// ---------- sekme simgesi ----------
save('simge', { w: 64, h: 64, dir, body: rect(44, 3, 8, 16, 1.5, '#a14b45') + rect(42.5, 2, 11, 4, 1.5, '#ffe9c9') + rect(9, 20, 46, 42, 13, '#4c8b46') + rect(9, 18, 46, 41, 13, '#7cc46c') + path('M2 27L32 3L62 27Q62 31 58 31H6Q2 31 2 27Z', '#d8343c') + path('M2 27Q32 23 62 27Q62 31 58 31H6Q2 31 2 27Z', '#fff1dc') + [22, 42].map(x => circ(x, 41, 9.5, '#fff', 'stroke="#22262e" stroke-width="3.6"') + circ(x, 41, 4.4, '#22262e') + circ(x - 1.4, 39.4, 1.5, '#fff')).join('') + line('M31 40h2', '#22262e', 3.4) + path('M26 52.500Q32 54.500 38 52.500Q37 58.500 32 58.500Q27 58.500 26 52.500Z', '#7a1f35') });
