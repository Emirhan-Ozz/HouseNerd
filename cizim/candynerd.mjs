// CandyNerd: on katlı pastanın mutfağında Şekerci Nerdy. Şekerler oyunun kendi şekerleridir (oyunlar/candynerd/assets/js/sekerler.js). Önek: cy-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, star, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
import { CIZIM, TANIM, AKK } from '../oyunlar/candynerd/assets/js/sekerler.js';
import { KATLAR } from '../oyunlar/candynerd/assets/js/katlar.js';

const r = rng(200), ALTIN = '#ffcf3d', KREM = '#fff4e6', CILEK = '#ff5f98', MURDUM = '#4a1238', BAKIR = '#d9824a', TAHTA = '#b8703a';
const cy = s => s.replaceAll('sk-', 'cy-');
const SEMBOL = ['lokum', 'akide', 'horoz', 'nane', 'macun', 'badem', 'kazan', 'ari', 'dahi', 'oklava-yat', 'biskuvi2', 'karamel'];
/** (0,0) şekerin ortası, b: boyu */
const sk = (ad, x, y, b, r2 = 0, x2 = '') => `<g transform="translate(${n(x)} ${n(y)})${r2 ? ` rotate(${n(r2)})` : ''}" ${x2}><use href="#cy-${ad}" x="${n(-b / 2)}" y="${n(-b / 2)}" width="${b}" height="${b}"/></g>`;

// ---------- Şekerci Nerdy ----------
const SAPKA = path('M52 45V28C38 28 34 8 50 3C54 -10 72 -14 80 -6C88 -14 106 -10 110 3C126 8 122 28 108 28V45Q80 36 52 45Z', '#fff') + path('M108 45V28C122 28 126 8 110 3C108 -4 102 -9 95 -10C106 0 104 20 96 26V41Q102 42 108 45Z', '#e3d5ea') + line('M66 30V16M80 28V12M94 30V16', '#e3d5ea', 2.6) + path('M50 46V33Q80 24 110 33V46Q80 37 50 46Z', CILEK) + path('M50 37V33Q80 24 110 33V37Q80 28 50 37Z', '#ffb3cd') + many(5, i => circ(58 + i * 11, 39.5 - [0, 2.4, 3.2, 2.4, 0][i], 2, '#fff')) + line('M46 14Q47 9 52 8', '#fff', 3);
const boya = s => s.replaceAll('wn-', 'cy-').replaceAll('#5fae58', '#7b3fd6').replaceAll('#93cf7b', '#bd86ff').replaceAll('#41713f', '#2f7fd6').replaceAll('#33502f', '#3a1670');
const KISI = boya(nerdy(SAPKA)); export const kisiDefs = boya(nerdyDefs).replaceAll('#bee2b0', '#d3b0ff').replaceAll('#4c8b46', '#6232ab').replaceAll('#346030', '#442376');
// önlük ve elindeki nane lolipopu
const ONLUK = path('M46 108Q80 120 114 108L112 126Q80 137 48 126Z', '#fff7ee') + path('M48 126Q80 137 112 126L112.500 121Q80 132 47.500 121Z', '#ff97bd') + circ(56, 118, 2.2, CILEK) + circ(104, 118, 2.2, CILEK);
const LOLIPOP = line('M0 6V-24', '#fff', 4) + line('M1 6V-24', '#dcc6d2', 1.4) + sk('nane', 0, -38, 44);
export const SEKERCI = KISI.replace('<g class="cy-nefes">', m => m + at(22, 122, LOLIPOP, { r: -16 })).replace('<path d="M80 117C73 108', m => ONLUK + m);
if (SEKERCI.length < KISI.length + 600) throw new Error('önlük ya da lolipop yerine oturmadı');

const defs = kisiDefs + cy(TANIM + AKK) + SEMBOL.map(k => `<symbol id="cy-${k}" viewBox="0 0 100 100">${cy(CIZIM[k])}</symbol>`).join('')
  + lin('cy-duvar', [[0, '#ff9dbf'], [1, '#ffc4d8']]) + lin('cy-lambri', [[0, '#9ee6c4'], [1, '#6fcfa4']]) + lin('cy-tava', [[0, '#ffc79b'], [.35, BAKIR], [1, '#93451d']], 'd') + lin('cy-ic', [[0, '#5b1c48'], [1, '#3a0d2e']]) + lin('cy-kzg', [[0, '#ffcda3'], [.35, '#e08a4c'], [1, '#8f4119']], 'h')
  + lin('cy-gofret', [[0, '#c98236'], [.5, '#eab061'], [1, '#f6c67c']]) + lin('cy-camK', [[0, '#fff', .75], [.3, '#eafaff', .28], [1, '#bfe2f5', .5]], 'h') + rad('cy-isik', [[0, '#fff6d0', .75], [1, '#fff6d0', 0]]) + rad('cy-yak', [[0, '#ffe98a', .95], [1, '#ffd23d', 0]]) + rad('cy-kenar', [[.55, '#5a0a3a', 0], [1, '#5a0a3a', .42]], .5, .5, .72) + lin('cy-surup', [[0, '#ff8fb8'], [1, '#d8246c']]);

const css = `
.cy-nefes{animation:cy-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.cy-kol{animation:cy-selam 3.8s ease-in-out infinite}
.cy-kapak{animation:cy-kirp 5s infinite}
.cy-e{transform-box:fill-box;transform-origin:center}
.cy-yukari{animation:cy-yukari 8s ease-in-out infinite}
.cy-asagi{animation:cy-asagi 8s ease-in-out infinite}
.cy-pat{animation:cy-pat 8s ease-in infinite}
.cy-yeni{animation:cy-yeni 8s ease-in infinite}
.cy-isil{animation:cy-isil 8s ease-out infinite;transform-box:fill-box;transform-origin:center}
.cy-isil2{animation:cy-isil2 8s ease-out infinite;transform-box:fill-box;transform-origin:center}
.cy-soz{animation:cy-soz 8s ease-out infinite;transform-box:fill-box;transform-origin:center}
.cy-ucus{animation:cy-ucus 8s ease-in-out infinite}
.cy-kanat{animation:cy-kanat .9s ease-in-out infinite alternate}
.cy-kayna{animation:cy-kayna 2.4s ease-in-out infinite}
.cy-buhar{animation:cy-buhar 4s ease-in-out infinite}
.cy-sars{animation:cy-sars 4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.cy-sallan{animation:cy-sallan 4.6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.cy-karis{animation:cy-karis 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.cy-goz{animation:cy-goz 4.4s ease-in-out infinite}
.zil .cy-kol{animation:cy-cal .42s ease-in-out infinite}
.zil .cy-nefes{animation:cy-zipla .5s ease-in-out infinite}
.zil .cy-sars{animation:cy-zipla .45s ease-in-out infinite}
@keyframes cy-nefes{50%{transform:scale(1.015,.985)}}
@keyframes cy-selam{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(16deg)}80%{transform:rotate(-12deg)}}
@keyframes cy-cal{50%{transform:rotate(-28deg)}}
@keyframes cy-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes cy-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes cy-yukari{0%,14%{transform:translateY(0);opacity:1}20%,28%{transform:translateY(-72px) scale(1);opacity:1}31%{transform:translateY(-72px) scale(1.25);opacity:1}34%{transform:translateY(-72px) scale(.1);opacity:0}35%,84%{transform:translateY(0) scale(.1);opacity:0}89%{transform:scale(1.15);opacity:1}92%,100%{transform:scale(1);opacity:1}}
@keyframes cy-asagi{0%,14%{transform:translateY(0);opacity:1}20%,78%{transform:translateY(72px);opacity:1}81%{transform:translateY(72px) scale(1.25);opacity:1}84%,99.8%{transform:translateY(72px) scale(.1);opacity:0}99.9%{transform:translateY(0);opacity:0}100%{transform:translateY(0);opacity:1}}
@keyframes cy-pat{0%,28%{transform:scale(1);opacity:1}31%{transform:scale(1.25);opacity:1}34%{transform:scale(.1);opacity:0}35%{transform:translateY(-80px);opacity:0}37%{transform:translateY(-74px);opacity:1}43%{transform:translateY(0)}45%{transform:translateY(-7px)}47%,100%{transform:translateY(0);opacity:1}}
@keyframes cy-yeni{0%,36%{transform:translateY(-80px);opacity:0}38%{transform:translateY(-74px);opacity:1}44%{transform:translateY(0)}46%{transform:translateY(-7px)}48%,99.8%{transform:translateY(0);opacity:1}99.9%,100%{transform:translateY(0);opacity:0}}
@keyframes cy-isil{0%,29%{transform:scale(0);opacity:0}33%{transform:scale(1);opacity:1}40%,100%{transform:scale(1.7);opacity:0}}
@keyframes cy-isil2{0%,79%{transform:scale(0);opacity:0}83%{transform:scale(1);opacity:1}90%,100%{transform:scale(1.7);opacity:0}}
@keyframes cy-soz{0%,31%{transform:scale(0);opacity:0}36%{transform:scale(1.15);opacity:1}39%,54%{transform:scale(1);opacity:1}60%,100%{transform:translateY(-34px);opacity:0}}
@keyframes cy-ucus{0%,58%{transform:translate(0,0)}68%{transform:translate(-110px,-96px) rotate(-10deg)}79%,83%{transform:translate(-300px,8px) rotate(4deg)}92%{transform:translate(-130px,-80px) rotate(10deg)}100%{transform:translate(0,0)}}
@keyframes cy-kanat{to{transform:translateY(-9px)}}
@keyframes cy-kayna{0%{transform:translateY(8px) scale(.4);opacity:0}30%{opacity:1}80%{transform:translateY(-16px) scale(1);opacity:1}90%,100%{transform:translateY(-20px) scale(1.4);opacity:0}}
@keyframes cy-buhar{0%{transform:translateY(8px);opacity:0}40%{opacity:.75}100%{transform:translateY(-34px);opacity:0}}
@keyframes cy-sars{0%,70%,100%{transform:rotate(0)}76%,88%{transform:rotate(-6deg)}82%,94%{transform:rotate(6deg)}}
@keyframes cy-sallan{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes cy-karis{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(11deg)}}
@keyframes cy-goz{0%,90%,100%{opacity:1}94%{opacity:0}}
@media(prefers-reduced-motion:reduce){[class^=cy-]{animation:none!important}.cy-yeni,.cy-isil,.cy-isil2{opacity:0}}`;

// ---------- duvar kâğıdı: puan ve küçük lolipoplar ----------
let body = rect(0, 0, 1600, 1000, 0, 'url(#cy-duvar)') + g(many(8, y => many(18, x => { const cx = x * 90 + (y % 2) * 45, c = y * 78 + 96; return (x * 7 + y * 3) % 5 ? circ(cx, c, 7, '#fff', 'opacity=".34"') : g(circ(cx, c, 15, '#fff') + line(`M${cx} ${c + 15}v18`, '#fff', 4) + line(`M${cx - 7} ${c}a7 7 0 1 1 7 7a4 4 0 1 1 0 -7`, CILEK, 2.6), 'opacity=".5"'); })));
body += glow(800, 330, 640, 'cy-isik');

// ---------- on katlı pasta (sol): katların renkleri haritadakiyle aynı ----------
const PX = 262, ALT = 822, KH = 64, kg = i => 196 - i * 14.5; // yarım genişlik
let pasta = shadow(PX, 868, 236, 16, .34) + path('M150 868Q206 846 214 826H310Q318 846 374 868Z', '#e9d3c4') + path('M150 868Q206 846 214 826H236Q226 850 186 868Z', '#fff') + ell(PX, 826, 232, 18, '#dcc0b0') + ell(PX, 820, 232, 17, '#fff') + ell(PX, 817, 214, 12, '#f6e6da');
KATLAR.forEach((k, i) => {
  const w = kg(i), y = ALT - (i + 1) * KH, dm = Math.max(4, Math.round(w / 21)), d = w * 2 / dm; let kr = `M${n(PX - w - 5)} ${y + 6}Q${n(PX - w - 5)} ${y - 7} ${n(PX - w + 9)} ${y - 7}H${n(PX + w - 9)}Q${n(PX + w + 5)} ${y - 7} ${n(PX + w + 5)} ${y + 6}`;
  for (let j = dm; j > 0; j--) { const x2 = PX - w - 5 + (j - 1) * (d + 10 / dm), h = 13 + ((j * 7 + i * 5) % 4) * 6; kr += `V${y + h}a${n((d + 10 / dm) / 4)} ${n((d + 10 / dm) / 4)} 0 0 1 -${n((d + 10 / dm) / 2)} 0V${y + 10}H${n(x2)}`; }
  pasta += rect(PX - w, y, w * 2, KH + 2, 9, dark(k.r, .24)) + rect(PX - w, y, w * 2 - 14, KH + 1, 9, k.r) + rect(PX - w + 5, y + 16, 9, KH - 24, 4, '#fff', 'opacity=".3"') + rect(PX - w, y + KH - 12, w * 2, 5, 0, k.krema, 'opacity=".75"') + path(kr + 'Z', k.krema) + line(`M${n(PX - w + 8)} ${y - 1}H${n(PX + w * .3)}`, '#fff', 4, 'opacity=".85"');
  if (i < 9) pasta += many(Math.max(1, Math.round(w / 62)), j => { const say = Math.max(1, Math.round(w / 62)), x = PX + (j - (say - 1) / 2) * 62; return rect(x - 11, y + 26, 22, 25, 11, dark(k.k, .1)) + rect(x - 11, y + 26, 22, 25, 11, 'none', `stroke="${k.krema}" stroke-width="3"`); });
});
const TEPE = ALT - 10 * KH; pasta += g(line(`M${PX} ${TEPE - 6}V${TEPE - 34}`, '#fff', 6) + sk('dahi', PX, TEPE - 58, 84), 'class="cy-sars"') + sk('horoz', PX - 48, TEPE - 22, 44, -14) + sk('badem', PX + 48, TEPE - 18, 38, 12);
body += pasta;

// ---------- raflar ve kavanozlar (sağ) ----------
const kavanoz = (x, y, w, h, ad, kapak, i) => { const b = w * .42; let ic = ''; const ry = rng(i * 31 + 5); for (let k = 0; k * b * .68 < h - b * .75; k++) for (let j = 0; j < 3; j++) ic += sk(ad, x - w * .29 + j * w * .29 + (k % 2 ? 5 : -5), y - b * .48 - k * b * .68, b, ry() * 120 - 60); return shadow(x, y + 1, w * .56, 6, .24) + rect(x - w / 2, y - h, w, h, 20, '#fff', 'opacity=".5"') + ic + rect(x - w / 2, y - h, w, h, 20, 'url(#cy-camK)', 'stroke="#fff" stroke-width="4"') + rect(x - w / 2 + 9, y - h + 16, 8, h - 44, 4, '#fff', 'opacity=".8"') + slab(x - w * .43, y - h - 20, w * .86, 26, 9, kapak) + circ(x, y - h - 25, 9, lite(kapak, .3)); };
const raf = (y, x0, x1) => rect(x0 + 14, y + 20, x1 - x0 - 28, 12, 4, '#7d1c4c', 'opacity=".16"') + slab(x0, y, x1 - x0, 24, 9, KREM) + [x0 + 50, x1 - 64].map(x => path(`M${x} ${y + 24}h15v26q-15 0 -15 -26Z`, '#eacdb8')).join('');
body += raf(318, 1148, 1570) + kavanoz(1216, 318, 104, 150, 'nane', CILEK, 1) + kavanoz(1342, 318, 116, 176, 'horoz', '#36b37e', 2) + kavanoz(1476, 318, 108, 142, 'badem', ALTIN, 3);
body += raf(536, 1148, 1570) + kavanoz(1210, 536, 100, 134, 'akide', '#7b3fd6', 4) + kavanoz(1330, 536, 112, 158, 'macun', ALTIN, 5) + kavanoz(1464, 536, 118, 128, 'lokum', '#2f9fe8', 6);

// ---------- dev tepsi: oyunun kendisi ----------
const K = 72, TX = 548, TY = 116, S = 7, R = 6, W2 = K * S, H2 = K * R, DIZ = ['akide', 'nane', 'horoz', 'horoz', 'nane', 'badem', 'lokum', 'lokum', 'badem', 'akide', 'macun', 'horoz', 'lokum', 'akide', 'macun', 'akide', 'lokum', 'nane', 'badem', 'macun', 'macun', 'horoz', 'oklava-yat', 'nane', 'akide', 'lokum', 'horoz', 'nane', 'nane', 'macun', 'akide', 'badem', 'horoz', 'kazan', 'badem', 'badem', 'horoz', 'macun', 'lokum', 'nane', 'akide', 'lokum'];
const mrk = (i, k) => [TX + (i + .5) * K, TY + (k + .5) * K], tas = (ad, i, k, sinif = '') => { const [x, y] = mrk(i, k); return `<g transform="translate(${x} ${y})"><g ${sinif ? `class="cy-e ${sinif}"` : ''}><use href="#cy-${ad}" x="-33" y="-33" width="66" height="66"/></g></g>`; };
body += rect(TX - 34, TY - 34, W2 + 68, H2 + 68, 34, '#7d1c4c', 'opacity=".3" transform="translate(10 18)"') + [TX - 34, TX + W2 + 34].map(x => rect(x - 26, 268, 52, 128, 24, '#93451d') + rect(x - 24, 268, 46, 122, 22, 'url(#cy-tava)') + rect(x - 11, 300, 22, 60, 11, '#ff9dbf')).join('') + rect(TX - 34, TY - 34, W2 + 68, H2 + 68, 34, '#7c3514') + rect(TX - 34, TY - 34, W2 + 68, H2 + 62, 34, 'url(#cy-tava)') + rect(TX - 26, TY - 26, W2 + 52, H2 + 52, 26, 'none', 'stroke="#ffe4cc" stroke-width="3" opacity=".7"') + rect(TX - 12, TY - 12, W2 + 24, H2 + 24, 18, '#7c3514') + rect(TX - 9, TY - 9, W2 + 18, H2 + 18, 16, 'url(#cy-ic)')
  + many(S * R, i => rect(TX + (i % S) * K + 3, TY + (i / S | 0) * K + 3, K - 6, K - 6, 14, '#fff', `opacity="${(i + (i / S | 0)) % 2 ? .13 : .2}"`));
const canli = { 2: 'cy-pat', 3: 'cy-pat', 4: 'cy-asagi', 11: 'cy-yukari' };
body += g(DIZ.map((ad, i) => tas(ad, i % S, i / S | 0, canli[i])).join('') + tas('nane', 4, 0, 'cy-yeni'), 'clip-path="url(#cy-tepsi)"');
const isil = (i, k, c) => { const [x, y] = mrk(i, k); return g(path(star(x, y, 46, .42, 8), '#fff6c2') + path(star(x, y, 26, .45, 5), ALTIN), `class="${c}"`); };
body += isil(2, 0, 'cy-isil') + isil(3, 0, 'cy-isil') + isil(4, 0, 'cy-isil') + isil(4, 1, 'cy-isil2');
body += at(TX + 3.5 * K, TY + 2.62 * K, g(`<g stroke="${MURDUM}" stroke-width="22" stroke-linejoin="round" paint-order="stroke">${text(0, 22, 84, '#ffe14d', 'Enfes!')}</g>`, 'class="cy-soz"'), { r: -4 });

// ---------- çizgili tente ----------
body += rect(0, 0, 1600, 30, 0, '#d62c69') + many(20, i => path(`M${i * 80} 0H${i * 80 + 80}V46a40 34 0 0 1 -80 0Z`, i % 2 ? '#fff' : CILEK) + path(`M${i * 80} 38H${i * 80 + 80}V46a40 34 0 0 1 -80 0Z`, i % 2 ? '#f3cbdb' : '#dd3a78', 'opacity=".7"')) + rect(0, 0, 1600, 12, 0, '#a3174f', 'opacity=".45"');

// ---------- nane yeşili lambri ve gofret zemin ----------
const lam = rect(0, 706, 1600, 122, 0, 'url(#cy-lambri)') + many(18, i => rect(8 + i * 90, 730, 74, 80, 12, '#c6f5de') + rect(8 + i * 90, 734, 74, 76, 12, '#86dbb4')) + rect(0, 696, 1600, 16, 0, '#e2fff1') + rect(0, 710, 1600, 5, 0, '#4fae85', 'opacity=".6"');
const zemin = rect(0, 822, 1600, 178, 0, 'url(#cy-gofret)') + many(31, i => { const a = 800 + (i - 15) * 66, b = 800 + (i - 15) * 150; return line(`M${a} 822L${b} 1000`, '#a9642a', 5.5, 'opacity=".55"') + line(`M${a + 4} 822L${b + 7} 1000`, '#ffe3ae', 2.6, 'opacity=".6"'); }) + [842, 868, 902, 948].map((y, i) => line(`M0 ${y}H1600`, '#a9642a', 4 + i, 'opacity=".55"') + line(`M0 ${y + 4 + i}H1600`, '#ffe3ae', 2 + i * .5, 'opacity=".6"')).join('') + rect(0, 816, 1600, 12, 0, '#3f8f6b');
body = body.replace(pasta, '') + lam + zemin + pasta;

// ---------- ocakta reçel kazanı (sağ) ----------
const kx = 1352;
body += shadow(kx, 884, 214, 16, .36) + slab(kx - 190, 836, 380, 46, 14, '#f7f0f4') + many(4, i => circ(kx - 126 + i * 84, 860, 12, CILEK) + line(`M${kx - 126 + i * 84} 860v-8`, '#fff', 4)) + many(7, i => path(`M${kx - 108 + i * 32} 838q4 -14 10 -24q8 10 12 24Z`, i % 2 ? '#4db8ff' : '#8fd8ff'));
body += g(line(`M${kx + 32} 676L${kx + 92} 520`, '#a9642a', 17) + line(`M${kx + 29} 672L${kx + 88} 520`, '#e6ab66', 6), 'class="cy-karis"') + [-1, 1].map(s => line(`M${kx + s * 146} 700q${s * 42} 4 ${s * 38} 40q-4 30 -${0} 0`, '#8f4119', 14) + line(`M${kx + s * 146} 698q${s * 42} 4 ${s * 38} 40`, '#e08a4c', 7)).join('')
  + path(`M${kx - 158} 672H${kx + 158}Q${kx + 166} 806 ${kx + 96} 828H${kx - 96}Q${kx - 166} 806 ${kx - 158} 672Z`, 'url(#cy-kzg)') + path(`M${kx - 138} 700Q${kx - 140} 790 ${kx - 92} 812`, 'none', 'stroke="#ffe4cc" stroke-width="9" stroke-linecap="round" opacity=".75"') + slab(kx - 172, 654, 344, 30, 15, '#e59358') + ell(kx, 656, 150, 17, 'url(#cy-surup)') + ell(kx, 653, 132, 11, '#ff86b3') + path(star(kx, 752, 38, .46), '#ffe4cc') + path(star(kx, 752, 26, .46), ALTIN)
  + path(`M${kx - 96} 664Q${kx - 98} 716 ${kx - 84} 716Q${kx - 70} 716 ${kx - 72} 664ZM${kx + 62} 664Q${kx + 62} 700 ${kx + 74} 700Q${kx + 86} 700 ${kx + 86} 664Z`, '#e83d7e')
  + [[-92, 13, 0], [-30, 19, .9], [44, 15, 1.7], [96, 11, .4], [8, 11, 2.1]].map(([x, q, d]) => g(circ(kx + x, 646, q, '#ff9cc2') + circ(kx + x - q * .3, 646 - q * .35, q * .28, '#fff', 'opacity=".9"'), `class="cy-e cy-kayna" style="animation-delay:-${d}s"`)).join('')
  + line(`M${kx - 60} 616q-16 -22 0 -42t0 -40M${kx + 10} 606q16 -22 0 -42t0 -34`, '#fff', 9, 'opacity=".6" class="cy-buhar"');

// ---------- arı: gözlüklü kurye, kazandan tepsiye uçar ----------
body += `<g transform="translate(1144 604)"><g class="cy-ucus"><g class="cy-kanat"><use href="#cy-ari" x="-50" y="-50" width="100" height="100"/></g></g></g>`;

// ---------- yerdeki kalabalık ----------
const dur = (ad, x, y, b, d, a = 0) => shadow(x, y + b * .4, b * .4, b * .06, .3) + g(sk(ad, x, y, b, a), `class="cy-sars" style="animation-delay:-${d}s"`);
body += dur('karamel', 478, 852, 118, 1.2) + dur('biskuvi2', 560, 936, 84, 0, 0) + dur('horoz', 1096, 846, 104, 2.4) + dur('dahi', 1140, 936, 118, .7) + dur('lokum', 1270, 944, 76, 3) + dur('badem', 92, 930, 74, 2, 12) + dur('akide', 392, 944, 84, 1.7, -8) + dur('macun', 1480, 938, 88, 2.8);

// ---------- Şekerci Nerdy, dev lokumun üstünde ----------
const NX = 800, NY = 880, NS = 2.3;
body += shadow(800, 972, 214, 17, .36) + path('M622 902Q600 936 620 962Q800 986 980 962Q1000 936 978 902Z', '#d23a7c') + path('M628 886Q800 868 972 886Q994 920 972 944Q800 964 628 944Q606 920 628 886Z', '#ff86b3') + path('M628 886Q800 868 972 886Q984 902 966 912Q940 904 922 918Q900 930 880 912Q850 902 826 920Q800 932 776 914Q746 902 722 918Q698 930 676 912Q650 902 632 912Q616 902 628 886Z', '#fff6fa') + path('M650 890Q800 876 950 890Q800 884 650 890Z', '#fff') + many(12, () => circ(640 + r() * 320, 926 + r() * 22, 2 + r() * 2.4, r() < .5 ? '#b9e06a' : '#ffd3e4')) + many(16, () => circ(604 + r() * 392, 962 + r() * 22, 2 + r() * 3, '#fff', 'opacity=".85"'));
body += at(NX, NY, g(SEKERCI, `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' });
body += many(3, i => g(line(`M${[486, 1112, 1590][i]} 44v${[40, 54, 60][i]}`, '#fff', 3) + sk(['macun', 'nane', 'akide'][i], [486, 1112, 1590][i], [110, 124, 130][i], 62), `class="cy-sallan" style="animation-delay:-${i * 1.4}s"`)) + rect(0, 0, 1600, 1000, 0, 'url(#cy-kenar)');

// ---------- ışık kapanınca: pastanın da kiracıları varmış ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#22051f', 'opacity=".86"') + glow(PX, 520, 400, 'cy-yak', 'opacity=".2"');
KATLAR.forEach((k, i) => {
  if (i > 8) return; const w = kg(i), y = ALT - (i + 1) * KH, say = Math.max(1, Math.round(w / 62)); ortu += rect(PX - w, y, w * 2, KH, 9, k.r, 'opacity=".2"');
  for (let j = 0; j < say; j++) { const x = PX + (j - (say - 1) / 2) * 62, ev = (i * 3 + j * 5) % 7; if (ev === 5) { ortu += rect(x - 11, y + 26, 22, 25, 11, '#3a1033'); continue; } ortu += glow(x, y + 38, 34, 'cy-yak', 'opacity=".75"') + rect(x - 11, y + 26, 22, 25, 11, '#ffe58a') + (ev % 2 ? g(circ(x - 4.6, y + 39, 3.6, '#2b1020') + circ(x + 4.6, y + 39, 3.6, '#2b1020') + circ(x - 5.4, y + 38, 1.2, '#fff') + circ(x + 3.8, y + 38, 1.2, '#fff'), `class="cy-goz" style="animation-delay:-${n(r() * 4)}s"`) : path(`M${x - 11} ${y + 37}a11 11 0 0 1 22 0q-11 7 -22 0Z`, k.r, 'opacity=".8"')); }
});
ortu += sk('dahi', PX, TEPE - 58, 84) + g(line('M432 470v22', '#c98a2b', 4) + rect(398, 492, 118, 56, 10, KREM) + text(457, 516, 20, MURDUM, '10 kat') + text(457, 537, 15, MURDUM, 'asansör yok'), 'transform="rotate(-3 457 510)"');
ortu += [[1216, 252], [1342, 236], [1476, 258], [1210, 474], [1330, 458], [1464, 480]].map(([x, y], i) => g([-13, 13].map(q => ell(x + q, y, 10, 12, '#fff') + circ(x + q + (i % 2 ? 3 : -3), y + 2, 5.4, '#22051f')).join(''), `class="cy-goz" style="animation-delay:-${n(i * .7)}s"`)).join('');
ortu += glow(kx, 656, 190, 'cy-yak', 'opacity=".35"') + ell(kx, 654, 140, 13, '#ff6fa6', 'opacity=".85"');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 37, '#1c0a2a') + '<circle r="38" fill="none" stroke="#ffb3cd" stroke-width="8"/>' + ell(0, 0, 22, 25, '#fff') + g(circ(0, 0, 13, '#0d1117'), 'class="goz" data-r="9"'));
ortu += gz(61) + gz(99) + [478, 1140].map((x, i) => [-12, 12].map(q => circ(x + q, [846, 938][i], 7, '#ffe58a') + circ(x + q, [846, 938][i], 3, '#22051f')).join('')).join('');

save('candynerd', { defs: defs + clip('cy-tepsi', rect(TX - 2, TY - 2, W2 + 4, H2 + 4, 14, '#000')), css, body, ortu });
