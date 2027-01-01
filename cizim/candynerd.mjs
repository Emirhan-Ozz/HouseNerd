// CandyNerd: on katlı pastanın mutfağında Şekerci Nerdy. Şekerler oyunun kendi şekerleridir (oyunlar/candynerd/assets/js/sekerler.js). Önek: cy-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, star, lin, rad, clip, glow, shadow, dark, lite, slab, poly } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
import { isikDefs, isikCss, derin, gok, bulut, sehir, huzme, iz, lamba, bokeh, piril } from './isik.mjs';
import { CIZIM, TANIM, AKK } from '../oyunlar/candynerd/assets/js/sekerler.js';
import { KATLAR } from '../oyunlar/candynerd/assets/js/katlar.js';

const r = rng(200), ALTIN = '#ffcf3d', KREM = '#fff4e6', CILEK = '#ff5f98', MURDUM = '#4a1238', BAKIR = '#d9824a', TAHTA = '#b8703a', ZENCEFIL = '#c07a3c';
const cy = s => s.replaceAll('sk-', 'cy-');
const SEMBOL = ['lokum', 'akide', 'horoz', 'nane', 'macun', 'badem', 'kazan', 'ari', 'dahi', 'oklava-yat', 'karamel'];
/** (0,0) şekerin ortası, b: boyu */
const sk = (ad, x, y, b, r2 = 0, x2 = '') => `<g transform="translate(${n(x)} ${n(y)})${r2 ? ` rotate(${n(r2)})` : ''}" ${x2}><use href="#cy-${ad}" x="${n(-b / 2)}" y="${n(-b / 2)}" width="${b}" height="${b}"/></g>`;
/** Küçük sembol: (x,y) noktasına, rengi currentColor ile */
const koy = (ad, x, y, renk = '', x2 = '') => `<use href="#cy-${ad}" x="${n(x)}" y="${n(y)}" ${renk ? `color="${renk}"` : ''} ${x2}/>`;
/** İnci dizisi: tek çizgide yan yana krema topları */
const inci = (d, renk, boy, ara, x2 = '') => `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${boy}" stroke-linecap="round" stroke-dasharray="0 ${ara}" ${x2}/>`;

// ---------- Şekerci Nerdy ----------
const SAPKA = path('M52 45V28C38 28 34 8 50 3C54 -10 72 -14 80 -6C88 -14 106 -10 110 3C126 8 122 28 108 28V45Q80 36 52 45Z', '#fff') + path('M108 45V28C122 28 126 8 110 3C108 -4 102 -9 95 -10C106 0 104 20 96 26V41Q102 42 108 45Z', '#e3d5ea') + line('M66 30V16M80 28V12M94 30V16', '#e3d5ea', 2.6) + path('M50 46V33Q80 24 110 33V46Q80 37 50 46Z', CILEK) + path('M50 37V33Q80 24 110 33V37Q80 28 50 37Z', '#ffb3cd') + many(5, i => circ(58 + i * 11, 39.5 - [0, 2.4, 3.2, 2.4, 0][i], 2, '#fff')) + line('M46 14Q47 9 52 8', '#fff', 3);
const boya = s => s.replaceAll('wn-', 'cy-').replaceAll('#a0d58b', '#c595ff').replaceAll('#396835', '#4a2680').replaceAll('#5fae58', '#7b3fd6').replaceAll('#93cf7b', '#bd86ff').replaceAll('#41713f', '#2f7fd6').replaceAll('#33502f', '#3a1670');
const KISI = boya(nerdy(SAPKA)); export const kisiDefs = boya(nerdyDefs).replaceAll('#bee2b0', '#d3b0ff').replaceAll('#4c8b46', '#6232ab').replaceAll('#346030', '#442376');
// önlük ve elindeki nane lolipopu
const ONLUK = path('M46 108Q80 120 114 108L112 126Q80 137 48 126Z', '#fff7ee') + path('M48 126Q80 137 112 126L112.500 121Q80 132 47.500 121Z', '#ff97bd') + circ(56, 118, 2.2, CILEK) + circ(104, 118, 2.2, CILEK);
const LOLIPOP = line('M0 6V-24', '#fff', 4) + line('M1 6V-24', '#dcc6d2', 1.4) + sk('nane', 0, -38, 44);
export const SEKERCI = KISI.replace('<g class="cy-nefes">', m => m + at(22, 122, LOLIPOP, { r: -16 })).replace('<path d="M80 117C73 108', m => ONLUK + m);
if (SEKERCI.length < KISI.length + 600) throw new Error('önlük ya da lolipop yerine oturmadı');

// ---------- ölçüler ----------
const PX = 262, ALT = 822, KH = 64, kg = i => 196 - i * 14.5; // pasta: orta çizgi, taban, kat boyu, yarım genişlik
const K = 72, TX = 548, TY = 116, S = 7, R = 6, W2 = K * S, H2 = K * R; // tepsi
const kx = 1352; // kazan

// ---------- tanımlar ----------
const SEKER = SEMBOL.map(k => `<symbol id="cy-${k}" viewBox="0 0 100 100">${cy(CIZIM[k])}</symbol>`).join('');
// oyunun geçişlerinden yalnız bu odada kullanılanlar
const SEKERT = cy(TANIM + AKK).match(/<(linearGradient|radialGradient|clipPath)[\s\S]*?<\/\1>/g).filter(t => SEKER.includes(`#${/id="([^"]+)"/.exec(t)[1]})`)).join('');
const desen = (id, x, y, w, h, ic) => `<pattern id="cy-${id}" x="${x}" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${ic}</pattern>`;
// lolipop: merkezden kenara kıvrılan dilimler
const kivrim = (u, p, aci) => many(p, i => { const nk = (a, q) => { const z = a * Math.PI / 180; return `${n(Math.cos(z) * q)} ${n(Math.sin(z) * q)}`; }, a = i * 360 / p, b = a + 180 / p; return `M0 0Q${nk(a - aci * .1, u * .55)} ${nk(a + aci, u)}A${u} ${u} 0 0 1 ${nk(b + aci, u)}Q${nk(b - aci * .1, u * .55)} 0 0Z`; });

const defs = kisiDefs + isikDefs('cy') + SEKERT + SEKER
  + lin('cy-duvar', [[0, '#ff7fb0'], [.5, '#ffabc9'], [1, '#ffc9da']]) + lin('cy-lambri', [[0, '#9ee6c4'], [1, '#5fc096']]) + lin('cy-tava', [[0, '#ffd3ad'], [.3, BAKIR], [.62, '#b8612c'], [1, '#8a3d18']], 'd') + lin('cy-ic', [[0, '#64204f'], [1, '#380b2b']]) + lin('cy-kzg', [[0, '#8f4119'], [.12, '#e08a4c'], [.3, '#ffd9b4'], [.44, '#e08a4c'], [.78, '#a24d1f'], [1, '#6f2e10']], 'h')
  + lin('cy-gofret', [[0, '#c27a30'], [.4, '#e9ab58'], [1, '#fbcb80']]) + lin('cy-camK', [[0, '#fff', .8], [.16, '#fff', .12], [.8, '#dff3ff', .1], [1, '#fff', .55]], 'h') + rad('cy-isik', [[0, '#fff6d0', .8], [1, '#fff6d0', 0]]) + rad('cy-yak', [[0, '#ffe98a', .95], [.4, '#ffd75a', .45], [1, '#ffd23d', 0]]) + rad('cy-kenar', [[.55, '#5a0a3a', 0], [1, '#5a0a3a', .46]], .5, .5, .72) + lin('cy-surup', [[0, '#ff9ac0'], [1, '#c91a60']])
  + lin('cy-yan', [[0, '#3a0830', .22], [.16, '#fff', .05], [.28, '#fff', .42], [.42, '#fff', 0], [.7, '#3a0830', .06], [1, '#3a0830', .42]], 'h') + lin('cy-dik', [[0, '#8a0a4e', .42], [1, '#8a0a4e', 0]]) + lin('cy-kol1', [[0, '#a01058', .34], [1, '#a01058', 0]], 'h') + lin('cy-kol2', [[0, '#a01058', 0], [1, '#a01058', .34]], 'h') + rad('cy-bug', [[0, '#fff3f8', .92], [.55, '#ffd9ea', .5], [1, '#ffc4dd', 0]]) + rad('cy-ilik', [[0, '#ffc56b', .55], [.5, '#ff9a5a', .22], [1, '#ff8a5a', 0]]) + lin('cy-tul', [[0, '#fff', 0], [.5, '#fff', .55], [1, '#fff', 0]], 'h')
  + clip('cy-tepsi', rect(TX - 2, TY - 2, W2 + 4, H2 + 4, 14, '#000')) + clip('cy-cam', '<path d="M1146 560V232Q1146 102 1276 102H1424Q1554 102 1554 232V560Z"/>') + clip('cy-yer', rect(0, 824, 1600, 176, 0, '#000'))
  // duvar kâğıdı: kalın şerit, puan, minik lolipop
  + desen('kagit', 0, 18, 180, 156, rect(0, 0, 90, 156, 0, '#fff', 'opacity=".09"') + `<path d="M0 0V156M90 0V156" stroke="#fff" stroke-width="2.500" opacity=".22"/>` + `<g fill="#fff" opacity=".42"><path d="${[[45, 0], [45, 156], [90, 39], [90, 117], [135, 0], [135, 156], [0, 39], [180, 39], [0, 117], [180, 117]].map(([x, y]) => star(x, y, 6, .42, 4)).join('')}"/></g>` + [[45, 78], [135, 78]].map(([x, y]) => g(circ(x, y, 15, '#fff') + line(`M${x} ${y + 15}v20`, '#fff', 4) + line(`M${x - 7} ${y}a7 7 0 1 1 7 7a4 4 0 1 1 0 -7`, CILEK, 2.8), 'opacity=".55"')).join(''))
  // tepsinin gözleri, lambri, tente
  + desen('goze', TX, TY, 144, 144, [[0, 0, .22], [1, 0, .13], [0, 1, .13], [1, 1, .22]].map(([a, b, o]) => rect(a * K + 3, b * K + 3, 66, 66, 14, '#1d0216', 'opacity=".45"') + rect(a * K + 3, b * K + 6, 66, 63, 13, '#fff', `opacity="${o}"`) + rect(a * K + 14, b * K + 65, 44, 2.5, 1, '#fff', 'opacity=".22"')).join(''))
  + desen('lam', -4, 696, 90, 132, rect(8, 32, 74, 84, 12, '#57b48b') + rect(8, 34, 74, 82, 12, '#c6f5de') + rect(10, 38, 72, 78, 11, '#86dbb4') + path('M24 104V62q0 -16 21 -16t21 16V104Z', '#97e6c2') + line('M24 100V62q0 -16 21 -16', '#6cc49c', 2.5))
  + desen('tente', 0, 0, 160, 86, [[0, CILEK, '#d93675'], [80, '#fff', '#f0c3d6']].map(([x, c, d]) => path(`M${x} 0H${x + 80}V46a40 34 0 0 1 -80 0Z`, c) + path(`M${x} 40H${x + 80}V46a40 34 0 0 1 -80 0Z`, d, 'opacity=".8"') + rect(x + 58, 0, 22, 40, 0, d, 'opacity=".4"') + rect(x + 12, 0, 9, 40, 0, '#fff', 'opacity=".28"')).join('') + `<path d="M4 52a36 29 0 0 0 72 0M84 52a36 29 0 0 0 72 0" fill="none" stroke="${ALTIN}" stroke-width="2.600" opacity=".85"/>`)
  // tekrar eden küçük parçalar
  + `<g id="cy-amp">${rect(-4, -2, 8, 9, 2, '#5a1a3c') + `<ellipse cy="15" rx="8" ry="10" fill="currentColor"/>` + ell(-2.5, 11, 2.6, 3.6, '#fff', 'opacity=".9"')}</g><circle id="cy-hal" cy="14" r="40" fill="url(#cy-vamp)"/>`
  + `<g id="cy-mum">${rect(-4.5, -32, 9, 32, 2, '#fff') + '<path d="M-4.500 -6L4.500 -13V-7L-4.500 0ZM-4.500 -18L4.500 -25V-19L-4.500 -12ZM-4.500 -30L-2 -32H4.500V-31L-4.500 -24Z" fill="currentColor"/>' + line('M0 -32V-36', MURDUM, 1.8)}</g>`
  + `<g id="cy-alev">${path('M0 -56C7 -46 8 -42 7 -39A7 7 0 0 1 -7 -39C-8 -43 -3 -46 0 -56Z', '#ff9a2e') + path('M0 -48C4 -42 4 -40 3.500 -38.500A3.500 3.500 0 0 1 -3.500 -38.500C-4 -41 -1 -43 0 -48Z', '#fff6c2')}</g><circle id="cy-isi" cy="-44" r="36" fill="url(#cy-vamp)"/>`
  + `<g id="cy-lol"><circle r="50" fill="currentColor"/><path d="${kivrim(50, 7, 62)}" style="fill:var(--cyd,#fff)"/><circle r="48" fill="none" stroke="#000" stroke-width="4" opacity=".16"/><path d="M-38 -12Q-32 -32 -12 -39" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/></g>`
  + `<path id="cy-kirik" d="${many(9, i => { const a = i * 40 * Math.PI / 180; return star(Math.cos(a) * 46, Math.sin(a) * 46, 8 + i % 3 * 2, .5, 4, i * 20); })}"/>`;

// ---------- tepsideki sahne (14 saniye): değiştir, üçü patlar, üsttekiler düşer, zincir kurulur, tepsi tazelenir ----------
/** kareler: [yüzde, kaç göz aşağıda, boy, görünürlük] */
const kf = (ad, kareler) => `@keyframes cy-${ad}{${kareler.map(([p, y, s = 1, o = 1]) => `${[].concat(p).join('%,')}%{transform:translateY(${n(y * K)}px) scale(${s});opacity:${o}}`).join('')}}`;
const PAT1 = y => [[[10.6, 11.2], y], [13, y, 1.24], [14.6, y, .1, 0]], DUS1 = (a, b) => [[15, a], [18.4, b], [19.8, b - .1], [21, b]], PAT2 = y => [[27, y], [29, y, 1.24], [30.6, y, .1, 0]], DUS2 = (a, b) => [[31, a], [34.4, b], [35.8, b - .1], [37, b]];
const SON = (y, ilk = true) => [[91, y], [93.4, y, .1, 0], [93.5, 0, .1, 0], ...(ilk ? [[96.6, 0, 1.12], [[98, 100], 0]] : [[100, 0, .1, 0]])], GELIR = [93.5, 0, .1, 0];
const ILKGIZ = [[[0, 15], -1.1, 1, 0], [15.6, -1, 1, 1]];
const SAHNE = {
  p1: [[[0, 11.2], 0], [13, 0, 1.24], [[14.6, 93.5], 0, .1, 0], ...SON(0).slice(3)], yk: [[[0, 7], 0], ...PAT1(-1), GELIR, ...SON(0).slice(3)], as: [[[0, 7], 0], [10.6, 1], ...SON(1)],
  d1: [[0, 0], ...DUS1(0, 1), ...SON(1)], dp: [[0, 0], ...DUS1(0, 1), ...PAT2(1), GELIR, ...SON(0).slice(3)], dd: [[0, 0], ...DUS1(0, 1), ...DUS2(1, 2), ...SON(2)],
  p2: [[[0, 27], 0], [29, 0, 1.24], [[30.6, 93.5], 0, .1, 0], ...SON(0).slice(3)], d2: [[[0, 31], 0], ...DUS2(0, 1).slice(1), ...SON(1)],
  n1: [...ILKGIZ, ...DUS1(-1, 0).slice(1), ...SON(0, false)], nd: [...ILKGIZ, ...DUS1(-1, 0).slice(1), ...DUS2(0, 1), ...SON(1, false)], n2: [[[0, 31], -1.1, 1, 0], [31.6, -1], ...DUS2(-1, 0).slice(1), ...SON(0, false)],
};

const css = `${isikCss('cy')}
.cy-nefes{animation:cy-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.cy-kol{animation:cy-selam 3.8s ease-in-out infinite}
.cy-kapak{animation:cy-kirp 5s infinite}
${Object.keys(SAHNE).map(k => `.cy-${k}{animation:cy-${k} 14s ease-in infinite}`).join('')}
.cy-sec{animation:cy-sec 14s linear infinite}
.cy-yil{animation:cy-yil 14s ease-out infinite}
.cy-soz{animation:cy-soz 14s ease-out infinite}
.cy-kon{animation:cy-kon 14s ease-out infinite}
.cy-tul{animation:cy-tul 14s ease-in-out infinite}
.cy-sevin{animation:cy-sevin 14s ease-in-out infinite}
.cy-ucus{animation:cy-ucus 14s ease-in-out infinite}
.cy-kayna{animation:cy-kayna 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.cy-balon{animation:cy-balon 7s ease-in infinite}
.cy-buhar{animation:cy-buhar 6s linear infinite}
.cy-alev{animation:cy-alev .9s ease-in-out infinite alternate}.cy-alev2{animation:cy-alev 1.1s ease-in-out -.6s infinite alternate}
.cy-sars{animation:cy-sars 4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.cy-sarkac{animation:cy-sarkac 1.6s ease-in-out infinite alternate}
.cy-karis{animation:cy-karis 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.cy-goz{animation:cy-goz 4.4s ease-in-out infinite}
.cy-bulut{animation:cy-bulut 44s ease-in-out infinite alternate}
.zil .cy-kol{animation:cy-cal .42s ease-in-out infinite}
.zil .cy-nefes{animation:cy-zipla .5s ease-in-out infinite}
.zil .cy-sars{animation:cy-zipla .45s ease-in-out infinite}
@keyframes cy-nefes{50%{transform:scale(1.015,.985)}}
@keyframes cy-selam{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(16deg)}80%{transform:rotate(-12deg)}}
@keyframes cy-cal{50%{transform:rotate(-28deg)}}
@keyframes cy-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes cy-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
${Object.entries(SAHNE).map(([k, v]) => kf(k, v)).join('')}
@keyframes cy-sec{0%,2%{opacity:0}4%,10%{opacity:1}12%,100%{opacity:0}}
@keyframes cy-yil{0%,12.400%{transform:scale(.1);opacity:0}14%{transform:scale(1);opacity:1}16%{transform:scale(1.3);opacity:.8}18%,100%{transform:scale(1.6) rotate(24deg);opacity:0}}
@keyframes cy-soz{0%,13.600%{transform:scale(.1);opacity:0}16%{transform:scale(1.16);opacity:1}17.400%,26%{transform:scale(1);opacity:1}30%,100%{transform:translateY(-34px);opacity:0}}
@keyframes cy-kon{0%,29%{transform:scale(.1);opacity:0}30%{transform:scale(.3);opacity:1}35%{transform:translateY(-30px) scale(1)}42%{opacity:1}50%,100%{transform:translateY(300px) scale(1.16);opacity:0}}
@keyframes cy-tul{0%,89%{transform:translateX(0)}99%,100%{transform:translateX(960px)}}
@keyframes cy-sevin{0%,30%,43%,100%{transform:translateY(0)}33%{transform:translateY(-26px)}36%{transform:translateY(0)}39.500%{transform:translateY(-18px)}}
@keyframes cy-ucus{0%,46%{transform:translate(0,0)}53%{transform:translate(-46px,-60px) rotate(-10deg)}60%,64%{transform:translate(-74px,40px) rotate(6deg)}72%{transform:translate(40px,-40px) rotate(8deg)}80%,100%{transform:translate(0,0)}}
@keyframes cy-kayna{0%{transform:translateY(8px) scale(.4);opacity:0}30%{opacity:1}80%{transform:translateY(-16px) scale(1);opacity:1}90%,100%{transform:translateY(-20px) scale(1.4);opacity:0}}
@keyframes cy-balon{0%{transform:translate(0,0);opacity:0}6%{opacity:.95}30%{transform:translate(20px,-90px)}60%{transform:translate(-12px,-200px)}92%{transform:translate(14px,-320px);opacity:.9}94%,100%{transform:translate(14px,-322px);opacity:0}}
@keyframes cy-buhar{0%{transform:translateY(20px);opacity:0}25%{opacity:.9}100%{transform:translate(-30px,-170px);opacity:0}}
@keyframes cy-alev{from{transform:translateY(0);opacity:.86}to{transform:translateY(-2.500px);opacity:1}}
@keyframes cy-sars{0%,70%,100%{transform:rotate(0)}76%,88%{transform:rotate(-6deg)}82%,94%{transform:rotate(6deg)}}
@keyframes cy-sarkac{from{transform:rotate(-15deg)}to{transform:rotate(15deg)}}
@keyframes cy-karis{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(11deg)}}
@keyframes cy-goz{0%,90%,100%{opacity:1}94%{opacity:0}}
@keyframes cy-bulut{to{transform:translateX(60px)}}
@media(prefers-reduced-motion:reduce){[class^=cy-]{animation:none!important}}`;

// ---------- duvar kâğıdı ve köşelerin gölgesi ----------
let body = rect(0, 0, 1600, 720, 0, 'url(#cy-duvar)') + rect(0, 0, 1600, 720, 0, 'url(#cy-kagit)') + glow(800, 330, 640, 'cy-isik') + rect(0, 60, 1600, 170, 0, 'url(#cy-dik)') + rect(0, 0, 210, 720, 0, 'url(#cy-kol1)') + rect(1390, 0, 210, 720, 0, 'url(#cy-kol2)');

// ---------- bakır askı: kalp, yıldız ve çırpıcı (sol üst) ----------
body += rect(-10, 168, 206, 8, 4, '#8f4119') + rect(-10, 168, 206, 3, 1.5, '#ffd3ad') + [60, 114, 164].map(x => line(`M${x} 170v16`, '#8f4119', 4)).join('')
  + at(60, 210, path('M0 34C-34 8 -26 -20 -8 -20Q0 -20 0 -10Q0 -20 8 -20C26 -20 34 8 0 34Z', 'url(#cy-tava)') + path('M0 23C-20 6 -18 -10 -8 -11Q0 -10 0 -2Q0 -10 8 -11C18 -10 20 6 0 23Z', '#7c3514', 'opacity=".55"') + line('M-17 -6Q-14 -14 -8 -15', '#ffe9d4', 3))
  + at(114, 214, path(star(0, 0, 28, .52), 'url(#cy-tava)', 'stroke="#c06a34" stroke-width="5" stroke-linejoin="round"') + path(star(0, 1, 17, .52), '#7c3514', 'opacity=".55"') + line('M-3 -20L-7 -9', '#ffe9d4', 3))
  + at(164, 184, line('M0 0V34', '#8f4119', 8) + line('M0 32C-24 52 -18 88 0 90C18 88 24 52 0 32C-10 54 -8 84 0 90C8 84 10 54 0 32', '#e7eef5', 3));

// ---------- zencefilli kurabiye evinden guguklu saat ----------
body += at(424, 262, path('M-50 44V-26L0 -76L50 -26V44Z', '#5a0a3a', 'opacity=".22" transform="translate(7 9)"')
  + `<g class="cy-sarkac">${line('M0 30V98', '#fff', 4) + line('M0 30V98', CILEK, 4, 'stroke-dasharray="6 9"') + koy('lol', 0, 0, CILEK, 'transform="translate(0 108) scale(.4)"')}</g>`
  + path('M-50 44V-26L0 -76L50 -26V44Z', ZENCEFIL) + path('M34 44V-42L50 -26V44Z', dark(ZENCEFIL, .25)) + line('M-44 38V-22M-38 38H30', '#e7ad6c', 3, 'opacity=".7"')
  + path('M-64 -14Q-70 -24 -60 -32L0 -92L60 -32Q70 -24 64 -14Q56 -6 48 -14Q40 -2 32 -14Q26 -24 18 -36Q10 -30 4 -44Q0 -54 -4 -44Q-10 -30 -18 -36Q-26 -24 -32 -14Q-40 -2 -48 -14Q-56 -6 -64 -14Z', '#fff') + line('M-54 -30L0 -84L20 -64', '#ffd3e4', 4, 'opacity=".9"') + path('M30 -62V-88H44V-48Z', '#a9642a') + rect(27, -92, 20, 8, 4, '#fff')
  + circ(0, 10, 27, KREM) + circ(0, 10, 27, 'none', `stroke="${CILEK}" stroke-width="5"`) + inci('M0 -12A22 22 0 1 1 -.1 -12', MURDUM, 3, 11.5) + line('M0 10L-9 -1M0 10L12 1', MURDUM, 4) + circ(0, 10, 3.4, CILEK) + inci('M-50 47H50', '#fff', 11, 10) + sk('horoz', 0, -56, 34)
  + [-41, 41].map(x => circ(x, 28, 4.5, x < 0 ? '#36b37e' : ALTIN)).join(''), { s: 1.04 });

// ---------- vitrin: dışarısı sayfanın vaktine uyar ----------
const disari = gok('cy', 1146, 102, 410, 460, { gunes: [1486, 210, 34], yildiz: 14, tohum: 8 }) + g(bulut(1152, 236, 1.2, .9) + bulut(1330, 178, .8, .7) + bulut(1440, 318, .9, .6), 'class="cy-bulut"') + sehir(1120, 562, 470, { tohum: 23, yuk: 190 });
body += path('M1122 572V232Q1122 78 1276 78H1424Q1578 78 1578 232V572Z', '#5a0a3a', 'opacity=".2" transform="translate(-10 12)"') + path('M1122 572V232Q1122 78 1276 78H1424Q1578 78 1578 232V572Z', '#e6c4b4') + path('M1126 568V232Q1126 82 1276 82H1424Q1574 82 1574 232V568Z', KREM)
  + g(derin(1, disari), 'clip-path="url(#cy-cam)"') + path('M1150 560V232Q1150 106 1276 106H1424', 'none', 'stroke="#a8705c" stroke-width="6" opacity=".45"')
  + path('M1160 330L1262 108Q1180 120 1160 200ZM1300 560L1500 120L1540 160L1356 560Z', '#fff', 'opacity=".13"')
  + [1282, 1418].map(x => rect(x - 5, 104, 10, 460, 0, KREM) + rect(x + 2, 104, 3, 460, 0, '#d9b3a4')).join('');

// ---------- kavanozlar: gündüz arkadan güneş, gece içlerinden ışık alır ----------
const isi = (x, y, q) => circ(x, y, q, 'url(#cy-yak)', 'style="opacity:calc(var(--oda-lamba,.9)*1.1 - .42)"');
const kavanoz = (x, y, w, h, ad, kapak, i) => {
  const b = w * .46, rk = rng(i * 31 + 5); let ic = '';
  for (let k = 0; k * b * .66 < h - b * .8; k++) for (let j = 0; j < 3; j++) { const a = Math.round(rk() * 130 - 65), z = a * Math.PI / 180, c = Math.cos(z), t = Math.sin(z); ic += `<use href="#cy-${ad}" width="100" height="100" transform="translate(${Math.round((-.28 + j * .28 + (k % 2 ? .04 : -.04) + rk() * .05 - .025) * w * 100 / b - 50 * (c - t))} ${Math.round(-46 - k * 66 - rk() * 9 - 50 * (c + t))})rotate(${a})"/>`; }
  return ell(x, y + 2, w * .6, 6, '#5a0a3a', 'opacity=".3"') + rect(x - w / 2, y - h, w, h, 22, '#fff', 'opacity=".34"') + isi(x, y - h * .45, w * .95) + `<g transform="translate(${x} ${y}) scale(${n(b) / 100})">${ic}</g>` + isi(x, y - h * .5, w * .6) + rect(x - w / 2, y - h, w, h, 22, 'url(#cy-camK)', 'stroke="#fff" stroke-width="3.500"')
    + line(`M${n(x - w / 2 + 13)} ${n(y - h + 26)}V${n(y - h * .34)}M${n(x - w / 2 + 13)} ${n(y - h * .24)}v6`, '#fff', 7, 'opacity=".85"') + line(`M${n(x + w / 2 - 10)} ${n(y - h * .6)}V${n(y - 22)}`, '#fff', 3.5, 'opacity=".55"') + slab(x - w * .43, y - h - 18, w * .86, 25, 9, kapak) + rect(x - w * .43 + 6, y - h - 5, w * .86 - 12, 4, 2, dark(kapak, .2), 'opacity=".6"') + circ(x, y - h - 23, 9, lite(kapak, .25)) + circ(x - 3, y - h - 26, 3, '#fff', 'opacity=".8"');
};
const kavanozlar = rect(1140, 338, 420, 13, 3, '#e8fbff', 'opacity=".72"') + rect(1140, 338, 420, 3, 1, '#fff') + rect(1140, 349, 420, 3, 1, '#7fb7cc', 'opacity=".7"') + kavanoz(1214, 338, 98, 128, 'nane', CILEK, 1) + kavanoz(1350, 338, 102, 140, 'horoz', '#36b37e', 2) + slab(1104, 560, 492, 26, 9, '#fff8ee') + [1150, 1530].map(x => path(`M${x} 586h18v30q-18 0 -18 -30Z`, '#e6c4b4')).join('') + kavanoz(1214, 561, 104, 138, 'akide', '#7b3fd6', 4) + kavanoz(1350, 561, 110, 158, 'macun', ALTIN, 5) + kavanoz(1486, 561, 108, 130, 'lokum', '#2f9fe8', 6);

// ---------- nane yeşili lambri ve gofret zemin ----------
body += rect(0, 706, 1600, 122, 0, 'url(#cy-lambri)') + rect(0, 696, 1600, 132, 0, 'url(#cy-lam)') + rect(0, 694, 1600, 18, 0, '#e2fff1') + rect(0, 694, 1600, 5, 0, '#fff') + rect(0, 710, 1600, 7, 0, '#3f8f6b', 'opacity=".5"');
const yol = f => f(0) + f(1), boyuna = many(31, i => { const a = 800 + (i - 15) * 66, b = 800 + (i - 15) * 150; return `M${a} 822L${b} 1000`; }), enine = [842, 868, 902, 948].map(y => `M0 ${y}H1600`).join('');
body += rect(0, 822, 1600, 178, 0, 'url(#cy-gofret)') + line(boyuna + enine, '#8f5120', 6.5, 'opacity=".5"') + line(boyuna + enine, '#ffe6b6', 2.6, 'opacity=".6" transform="translate(4 5)"') + rect(0, 814, 1600, 14, 0, '#3f8f6b') + rect(0, 814, 1600, 3, 0, '#8fe0ba') + rect(0, 828, 1600, 46, 0, 'url(#cy-dik)', 'opacity=".8"');

// ---------- on katlı pasta (sol): katların renkleri haritadakiyle aynı ----------
let pasta = path('M150 868Q206 846 214 826H310Q318 846 374 868Z', '#e9d3c4') + path('M150 868Q206 846 214 826H236Q226 850 186 868Z', '#fff') + ell(PX, 828, 236, 19, '#c79f93') + ell(PX, 820, 236, 18, '#fff') + inci(`M${PX - 228} 824Q${PX} 856 ${PX + 228} 824`, '#ffd3e4', 9, 15.5) + ell(PX, 816, 214, 12, '#e6c9bd'), krema = '';
KATLAR.forEach((k, i) => {
  const w = kg(i), y = ALT - (i + 1) * KH, dm = Math.max(4, Math.round(w / 21)), d = w * 2 / dm, parca = d + 10 / dm; let kr = `M${n(PX - w - 5)} ${y + 6}Q${n(PX - w - 5)} ${y - 7} ${n(PX - w + 9)} ${y - 7}H${n(PX + w - 9)}Q${n(PX + w + 5)} ${y - 7} ${n(PX + w + 5)} ${y + 6}`, isil = '';
  for (let j = dm; j > 0; j--) { const x2 = PX - w - 5 + (j - 1) * parca, h = 13 + ((j * 7 + i * 5) % 4) * 6; kr += `V${y + h}a${n(parca / 4)} ${n(parca / 4)} 0 0 1 -${n(parca / 2)} 0V${y + 10}H${n(x2)}`; isil += `M${n(x2 + parca * .64)} ${y + 5}V${y + h - 2}`; }
  krema += `<path id="cy-k${i}" d="${kr}Z"/>`;
  pasta += rect(PX - w, y, w * 2, KH + 2, 7, k.r) + `<use href="#cy-k${i}" y="6" fill="${dark(k.r, .5)}" opacity=".45"/>`;
  if (i < 9) { const say = Math.max(1, Math.round(w / 62)); pasta += many(say, j => { const x = PX + (j - (say - 1) / 2) * 62; return rect(x - 13, y + 24, 26, 29, 13, k.krema) + rect(x - 10, y + 27, 20, 24, 10, dark(k.k, .25)) + path(`M${n(x - 7)} ${y + 45}V${y + 37}a7 7 0 0 1 9 -6Z`, '#fff', 'opacity=".35"'); }); }
  pasta += rect(PX - w, y, w * 2, KH + 1, 7, 'url(#cy-yan)') + `<use href="#cy-k${i}" fill="${k.krema}"/>` + line(isil, '#fff', 3.4, 'opacity=".75"') + line(`M${n(PX - w + 8)} ${y - 2}H${n(PX + w * .3)}M${n(PX + w * .42)} ${y - 2}h7`, '#fff', 4.5, 'opacity=".95"') + inci(`M${n(PX - w + 1)} ${y + KH - 4}H${n(PX + w)}`, dark(k.krema, .18), 10.5, 11.5) + inci(`M${n(PX - w + 1)} ${y + KH - 6}H${n(PX + w)}`, k.krema, 9, 11.5);
});
const TEPE = ALT - 10 * KH, MUM = [1, 3, 5, 7].flatMap(i => [-1, 1].map(s => [PX + s * (kg(i) - 6), ALT - (i + 1) * KH - 4, i]));
const tac = g(line(`M${PX} ${TEPE - 6}V${TEPE - 34}`, '#fff', 6) + sk('dahi', PX, TEPE - 52, 88)) + sk('horoz', PX - 48, TEPE - 20, 44, -14) + sk('badem', PX + 48, TEPE - 16, 38, 12);

// ---------- ocakta reçel kazanı (sağ) ----------
const ocak = slab(kx - 190, 836, 380, 48, 14, '#f7f0f4') + rect(kx - 180, 872, 360, 4, 2, '#c9aebc', 'opacity=".7"') + many(4, i => circ(kx - 126 + i * 84, 860, 13, '#d93675') + circ(kx - 126 + i * 84, 858, 12, CILEK) + line(`M${kx - 126 + i * 84} 858v-8`, '#fff', 4)) + [-1, 1].map(s => path(`M${kx + s * 120} 838l${s * 14} -14h${s * 22}v14Z`, '#4a3040')).join('');
const kazan = [-1, 1].map(s => line(`M${kx + s * 146} 702q${s * 44} 4 ${s * 38} 42`, '#6f2e10', 15) + line(`M${kx + s * 146} 699q${s * 44} 4 ${s * 38} 42`, '#e08a4c', 8) + line(`M${kx + s * 150} 697q${s * 32} 4 ${s * 34} 26`, '#ffd9b4', 2.6)).join('')
  + path(`M${kx - 158} 672H${kx + 158}Q${kx + 166} 806 ${kx + 96} 828H${kx - 96}Q${kx - 166} 806 ${kx - 158} 672Z`, 'url(#cy-kzg)') + path(`M${kx - 150} 770Q${kx} 800 ${kx + 150} 770Q${kx + 136} 812 ${kx + 96} 828H${kx - 96}Q${kx - 136} 812 ${kx - 150} 770Z`, '#4a1606', 'opacity=".3"')
  + inci(`M${kx - 142} 722Q${kx} 742 ${kx + 142} 722M${kx - 138} 748Q${kx} 768 ${kx + 138} 748M${kx - 130} 776Q${kx} 796 ${kx + 130} 776`, '#ffe4cc', 7, 21, 'opacity=".3"')
  + slab(kx - 172, 654, 344, 30, 15, '#e59358') + rect(kx - 158, 658, 120, 5, 2.5, '#fff0e0', 'opacity=".85"') + ell(kx, 656, 152, 18, '#8f1a48') + ell(kx, 657, 148, 15, 'url(#cy-surup)') + ell(kx - 20, 653, 112, 8, '#ffb3cf', 'opacity=".75"') + path(star(kx, 752, 38, .46), '#ffe4cc') + path(star(kx, 752, 26, .46), ALTIN)
  + path(`M${kx - 96} 664Q${kx - 98} 716 ${kx - 84} 716Q${kx - 70} 716 ${kx - 72} 664ZM${kx + 62} 664Q${kx + 62} 700 ${kx + 74} 700Q${kx + 86} 700 ${kx + 86} 664Z`, '#e83d7e') + line(`M${kx - 91} 672v32M${kx + 67} 672v18`, '#ffb3cf', 3.4);

// zemindeki yansımalar: pasta 868'de, ocak 884'te yere basar
body += g(`<use href="#cy-pasta" transform="matrix(1 0 0 -1 0 1736)" opacity=".3"/><use href="#cy-ocak" transform="matrix(1 0 0 -1 0 1768)" opacity=".28"/>` + g(sk('karamel', 478, 972, 118) + sk('horoz', 1096, 936, 104), 'opacity=".22" transform="matrix(1 0 0 -1 0 1820)"'), 'clip-path="url(#cy-yer)"');
body += iz([[1010, 1108, 872, 716], [1124, 1222, 1044, 890], [1238, 1330, 1206, 1060]], 834, 1000) + path('M0 874H1600V1000H0Z', 'url(#cy-tul)', 'opacity=".16"');
body += shadow(PX, 870, 244, 16, .36) + shadow(kx, 886, 216, 16, .4) + g(ocak + kazan, 'id="cy-ocak"');

// ---------- loşluk (pembe duvarı grileştirmesin diye mürdüm; vitrinin camı açıkta kalır), vitrinden giren huzme, sonra lambalar; kavanozlar gece fener gibi ----------
const losluk = `<path d="M0 0H1600V1000H0ZM1146 560V232Q1146 102 1276 102H1424Q1554 102 1554 232V560Z" fill-rule="evenodd" fill="#35084c" style="opacity:calc(var(--oda-los,.14)*1.45)"/>`;
body += losluk + huzme('cy', [[1140, 150], [1140, 560], [1540, 586], [1290, 1000], [700, 1000]]) + lamba(PX, 460, 370, 'cy-ilik') + lamba(800, 20, 640, 'cy-ilik')
  + kavanozlar + `<g id="cy-pasta">${pasta}</g>` + tac;
// kaynayan reçel: kaşık, kabarcıklar, pembe buhar, ocağın alevi
const kabar = (x, y, q) => circ(x, y, q, '#ff9cc2', 'opacity=".92"') + circ(x, y, q, 'none', 'stroke="#ffe0ec" stroke-width="2" opacity=".8"') + circ(x - q * .34, y - q * .36, q * .28, '#fff', 'opacity=".95"');
body += lamba(kx, 830, 190, 'cy-yak') + path(many(9, i => `M${kx - 129 + i * 30} 838c-3 -12 7 -13 8 -27c8 9 15 17 10 27Z`), '#3aa6f5') + path(many(9, i => `M${kx - 125 + i * 30} 838c-1 -7 4 -8 5 -15c5 5 8 10 5 15Z`), '#dff5ff') + g(line(`M${kx + 32} 664L${kx + 92} 520`, '#7c4216', 17) + line(`M${kx + 29} 660L${kx + 88} 520`, '#e6ab66', 7), 'class="cy-karis"')
  + [[-92, 13], [-30, 19, .9], [44, 15, 1.7], [104, 11]].map(([x, q, d]) => d ? g(kabar(kx + x, 646, q), `class="cy-kayna" style="animation-delay:-${d}s"`) : kabar(kx + x, 644, q)).join('')
  + [[-40, 58, 0], [26, 66, 3]].map(([x, q, d]) => circ(kx + x, 604, q, 'url(#cy-bug)', `class="cy-buhar" style="animation-delay:-${d}s"`)).join('') + [[-60, 12, 0], [24, 15, 3.6]].map(([x, q, d]) => g(kabar(kx + x, 632, q), `class="cy-balon" style="animation-delay:-${d}s"`)).join('');
// pastanın mumları
body += MUM.map(([x, y, i]) => koy('mum', x, y, [CILEK, '#2f9fe8'][(i >> 1) % 2])).join('') + [0, 1].map(k => g(MUM.filter((_, i) => (i + (i >> 1)) % 2 === k).map(([x, y]) => koy('isi', x, y) + koy('alev', x, y)).join(''), `class="cy-alev${k ? 2 : ''}"`)).join('');

// ---------- dev tepsi: oyunun kendisi ----------
const DIZ = ['akide', 'nane', 'badem', 'macun', 'akide', 'nane', 'horoz', 'macun', 'badem', 'nane', 'lokum', 'lokum', 'akide', 'badem', 'nane', 'akide', 'horoz', 'horoz', 'macun', 'lokum', 'horoz', 'lokum', 'macun', 'badem', 'nane', 'horoz', 'badem', 'macun', 'badem', 'akide', 'kazan', 'lokum', 'akide', 'nane', 'lokum', 'nane', 'horoz', 'akide', 'oklava-yat', 'macun', 'badem', 'akide'];
const mrk = (i, k) => [TX + (i + .5) * K, TY + (k + .5) * K], tas = (ad, i, k, sinif = '', x2 = '') => { const [x, y] = mrk(i, k), u = `<use href="#cy-${ad}" x="${sinif ? -33 : x - 33}" y="${sinif ? -33 : y - 33}" width="66" height="66"/>`; return sinif ? `<g transform="translate(${x} ${y})"><g class="cy-${sinif}" ${x2}>${u}</g></g>` : u; };
body += lamba(800, 340, 560, 'cy-isik') + rect(TX - 34, TY - 34, W2 + 68, H2 + 68, 34, MURDUM, 'opacity=".34" transform="translate(-8 20)"') + [TX - 34, TX + W2 + 34].map(x => rect(x - 26, 268, 52, 132, 24, '#7c3514') + rect(x - 24, 268, 48, 125, 23, 'url(#cy-tava)') + rect(x - 12, 298, 24, 66, 12, '#a8476c') + line(`M${x - 17} 290v60`, '#ffe9d4', 3, 'opacity=".7"')).join('')
  + rect(TX - 34, TY - 34, W2 + 68, H2 + 70, 34, '#6f2e10') + rect(TX - 34, TY - 34, W2 + 68, H2 + 62, 34, 'url(#cy-tava)') + rect(TX - 28, TY - 28, W2 + 56, H2 + 50, 28, 'none', 'stroke="#ffe9d4" stroke-width="3" opacity=".8"') + inci(`M${TX - 10} ${TY - 21}H${TX + W2 + 10}`, '#fff0e0', 5, 23.8, 'opacity=".7"') + inci(`M${TX - 21} ${TY + 10}V${TY + H2 - 10}M${TX + W2 + 21} ${TY + 10}V${TY + H2 - 10}`, '#5a220a', 5, 24, 'opacity=".4"') + rect(TX - 12, TY - 12, W2 + 24, H2 + 24, 18, '#5a220a') + rect(TX - 9, TY - 9, W2 + 18, H2 + 18, 16, 'url(#cy-ic)') + rect(TX, TY, W2, H2, 0, 'url(#cy-goze)') + rect(TX - 9, TY - 9, W2 + 18, 30, 14, 'url(#cy-dik)');
const canli = { '2,2': 'p1', '3,2': 'p1', '4,3': 'yk', '4,2': 'as', '2,1': 'd1', '2,0': 'd1', '3,1': 'dp', '4,1': 'dp', '3,0': 'dd', '4,0': 'dd', '5,2': 'p2', '5,1': 'd2', '5,0': 'd2' };
const yeni = (ad, i, s) => tas(ad, i, 0, s, 'opacity="0"');
body += g(rect(mrk(4, 2)[0] - 35, mrk(4, 2)[1] - 35, 70, 142, 16, '#fff', 'class="cy-sec" opacity="0" fill-opacity=".3" stroke="#fff6c2" stroke-width="5"') + DIZ.map((ad, i) => tas(ad, i % S, i / S | 0, canli[`${i % S},${i / S | 0}`])).join('')
  + yeni('lokum', 2, 'n1') + yeni('nane', 3, 'nd') + yeni('horoz', 4, 'nd') + yeni('akide', 3, 'n2') + yeni('macun', 4, 'n2') + yeni('badem', 5, 'n2')
  + path(`M${TX - 330} ${TY - 10}h120l-110 460h-120Z`, 'url(#cy-tul)', 'class="cy-tul"'), 'clip-path="url(#cy-tepsi)"');
// patlayan şekerlerin yıldızları, kutlama ve çarşıdan gelen övgü
body += [[2, 0, '#ff8c7c'], [3, 0, '#ff8c7c'], [4, 0, '#ff8c7c'], [3, 2.24, '#ffb3cf'], [4, 2.24, '#ffb3cf'], [5, 2.24, '#ffb3cf']].map(([i, d, c]) => at(...mrk(i, 2), g(`<circle r="62" fill="url(#cy-bug)"/><circle r="34" fill="none" stroke="#fff" stroke-width="6"/><use href="#cy-kirik" fill="${c}"/>`, `class="cy-yil" opacity="0" ${d ? `style="animation-delay:${d}s"` : ''}`))).join('');
const serpme = (c, t) => { const q = rng(t); return path(many(9, () => { const a = q() * 6.28, u = 110 + q() * 210, x = Math.cos(a) * u * 1.25, y = Math.sin(a) * u * .8, e = q() * 6.28; return `M${n(x)} ${n(y)}l${n(Math.cos(e) * 15)} ${n(Math.sin(e) * 15)}`; }), 'none', `stroke="${c}" stroke-width="8" stroke-linecap="round"`); };
body += at(mrk(4, 2)[0], mrk(4, 2)[1], ['#ffe14d', '#7ff0c0', '#fff'].map((c, i) => g(serpme(c, 40 + i), `class="cy-kon" opacity="0" style="animation-delay:${n(i * .12)}s"`)).join(''));
const ovgu = (s, boy, d) => at(TX + 3.5 * K, TY + 3.72 * K, g(`<g stroke="${MURDUM}" stroke-width="22" stroke-linejoin="round" paint-order="stroke">${text(0, 26, boy, '#ffe14d', s)}</g>` + piril(-boy * 1.7, -36, 22) + piril(boy * 1.75, 8, 16), `class="cy-soz" opacity="0" ${d ? `style="animation-delay:${d}s"` : ''}`), { r: -4 });
body += ovgu('Tatlı!', 82, 0) + ovgu('Enfes!', 102, 2.24);

// ---------- çizgili tente ve rengârenk ampuller ----------
body += path(`M0 40${many(20, () => 'v18a40 34 0 0 0 80 0v-18')}V0H0Z`, MURDUM, 'opacity=".2" transform="translate(0 10)"') + rect(0, 0, 1600, 86, 0, 'url(#cy-tente)') + rect(0, 0, 1600, 44, 0, 'url(#cy-dik)');
const AMP = [[-30, 30, 492, 42, 40, 8], [492, 42, 1108, 42, 26, 9], [1108, 42, 1630, 30, 40, 8]].flatMap(([a, b, c, d, s, k], q) => { const mx = (a + c) / 2, my = (b + d) / 2 + s * 2; body += line(`M${a} ${b}Q${mx} ${my} ${c} ${d}`, MURDUM, 3.5); return Array.from({ length: k }, (_, i) => { const t = (i + .5) / k; return [a + (c - a) * t, (1 - t) ** 2 * b + 2 * t * (1 - t) * my + t * t * d, ['#ffd23d', '#ff6fa6', '#4fe0a8', '#6cc4ff'][(i + q) % 4]]; }); });
body += [0, 1].map(k => g(AMP.filter((_, i) => i % 2 === k).map(([x, y]) => koy('hal', x, y)).join(''), `class="cy-vg${k ? 2 : ''}"`)).join('') + AMP.map(([x, y, c]) => koy('amp', x, y, c)).join('');

// ---------- arı: gözlüklü kurye ----------
body += `<g transform="translate(1128 628)"><g class="cy-ucus"><use href="#cy-ari" x="-48" y="-48" width="96" height="96"/></g></g>`;

// ---------- yerdeki şekerler ----------
const dur = (ad, x, y, b, d = -1, a = 0) => shadow(x, y + b * .4, b * .46, b * .07, .36) + (d < 0 ? sk(ad, x, y, b, a) : g(sk(ad, x, y, b, a), `class="cy-sars" style="animation-delay:-${d}s"`));
body += dur('karamel', 478, 852, 118, 1.2) + dur('horoz', 1096, 846, 104, 2.4) + dur('dahi', 1140, 934, 112, .7) + dur('akide', 556, 930, 88, -1, -8);

// ---------- Şekerci Nerdy, dev lokumun üstünde ----------
const NX = 800, NY = 880, NS = 2.3;
body += '<g class="dk4">' + glow(NX, 700, 320, 'cy-isik', 'opacity=".5"') + shadow(800, 974, 226, 18, .42) + path('M622 902Q600 936 620 962Q800 986 980 962Q1000 936 978 902Z', '#b02566') + path('M628 886Q800 868 972 886Q994 920 972 944Q800 964 628 944Q606 920 628 886Z', '#ff86b3') + path('M622 916Q612 932 626 944Q800 964 974 944Q988 932 978 916Q960 944 800 946Q640 944 622 916Z', '#d23a7c', 'opacity=".55"') + path('M628 886Q800 868 972 886Q984 902 966 912Q940 904 922 918Q900 930 880 912Q850 902 826 920Q800 932 776 914Q746 902 722 918Q698 930 676 912Q650 902 632 912Q616 902 628 886Z', '#fff6fa') + path('M650 890Q800 876 950 890Q800 884 650 890Z', '#fff') + line('M640 926Q700 940 760 943', '#fff', 4, 'opacity=".6"')
  + inci('M650 934Q740 950 950 930', '#b9e06a', 5, 47) + inci('M666 942Q800 954 966 936', '#ffd3e4', 5, 31) + inci('M600 966Q700 990 800 984T1002 964', '#fff', 5, 27, 'opacity=".85"') + ell(800, 889, 92, 8, MURDUM, 'opacity=".22"');
body += `<g class="cy-sevin">${at(NX, NY, g(SEKERCI, `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' })}</g></g>`;
body += rect(0, 0, 1600, 1000, 0, 'url(#cy-kenar)');

// ---------- en önde: iri lolipoplar ----------
const onLol = (x, y, s, c, a) => at(x, y, line('M0 30V190', dark('#ffe3ee', .25), 15) + koy('lol', 0, 0, c, `transform="scale(${s})" style="--cyd:${lite(c, .42)}"`) + path(`M${-38 * s} ${-12 * s}Q${-32 * s} ${-32 * s} ${-12 * s} ${-39 * s}`, 'none', `stroke="#fff" stroke-width="${6 * s}" stroke-linecap="round" opacity=".55"`), { r: a });
body += derin(5, onLol(88, 922, 2.5, '#8c1450', -14) + onLol(238, 996, 1.5, '#43208a', 12) + onLol(1544, 948, 2.3, '#0f6a50', 14) + bokeh('cy', [[330, 700, 44, .5], [1180, 760, 52, .4]]));

// ---------- ışık kapanınca: pastanın da kiracıları varmış ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#22051f', 'opacity=".86"') + g(gok('cy', 1146, 102, 410, 460, { gunes: [1486, 210, 34], yildiz: 10, tohum: 8 }) + rect(1146, 102, 410, 460, 0, '#22051f', 'opacity=".6"'), 'clip-path="url(#cy-cam)"') + glow(PX, 520, 400, 'cy-yak', 'opacity=".2"');
const gozler = ['', '']; KATLAR.forEach((k, i) => {
  if (i > 8) return; const w = kg(i), y = ALT - (i + 1) * KH, say = Math.max(1, Math.round(w / 62)); ortu += rect(PX - w, y, w * 2, KH, 9, k.r, 'opacity=".2"');
  for (let j = 0; j < say; j++) { const x = PX + (j - (say - 1) / 2) * 62, ev = (i * 3 + j * 5) % 7; if (ev === 5) { ortu += rect(x - 11, y + 26, 22, 25, 11, '#3a1033'); continue; } ortu += glow(x, y + 38, 34, 'cy-yak', 'opacity=".75"') + rect(x - 11, y + 26, 22, 25, 11, '#ffe58a'); if (ev % 2) gozler[i % 2] += circ(x - 4.6, y + 39, 3.6, '#2b1020') + circ(x + 4.6, y + 39, 3.6, '#2b1020') + circ(x - 5.4, y + 38, 1.2, '#fff') + circ(x + 3.8, y + 38, 1.2, '#fff'); else ortu += path(`M${x - 11} ${y + 37}a11 11 0 0 1 22 0q-11 7 -22 0Z`, k.r, 'opacity=".8"'); }
});
ortu += gozler.map((q, i) => g(q, `class="cy-goz" style="animation-delay:-${i * 1.3}s"`)).join('') + sk('dahi', PX, TEPE - 52, 88) + g(line('M432 470v22', '#c98a2b', 4) + rect(398, 492, 118, 56, 10, KREM) + text(457, 516, 20, MURDUM, '10 kat') + text(457, 537, 15, MURDUM, 'asansör yok'), 'transform="rotate(-3 457 510)"');
ortu += path('M1277 104h10V560h-10ZM1413 104h10V560h-10ZM1140 338h420v12h-420Z', '#3a1236');
ortu += [[1214, 284, 54], [1350, 276, 62], [1214, 498, 63], [1350, 486, 75], [1486, 504, 57]].map(([x, y, q], i) => rect(x - 52, y - q * 1.15, 104, q * 2.15, 22, '#6a2a5e', 'opacity=".75" stroke="#b06a9c" stroke-width="3"') + rect(x - 44, y - q * 1.15 - 16, 88, 20, 8, '#8a3f78') + glow(x, y, 66, 'cy-yak', 'opacity=".3"')).join('');
ortu += g([[1214, 284], [1350, 276], [1214, 498], [1350, 486], [1486, 504]].map(([x, y], i) => [-13, 13].map(q => ell(x + q, y, 10, 12, '#fff') + circ(x + q + (i % 2 ? 3 : -3), y + 2, 5.4, '#22051f')).join('')).join(''), 'class="cy-goz" style="animation-delay:-.7s"');
ortu += glow(kx, 656, 190, 'cy-yak', 'opacity=".35"') + ell(kx, 654, 140, 13, '#ff6fa6', 'opacity=".85"');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 37, '#1c0a2a') + '<circle r="38" fill="none" stroke="#ffb3cd" stroke-width="8"/>' + ell(0, 0, 22, 25, '#fff') + g(circ(0, 0, 13, '#0d1117'), 'class="goz" data-r="9"'));
ortu += gz(61) + gz(99) + [[478, 852, 16, 8], [1140, 931, 22, 11]].map(([x, y, e, q]) => [-e, e].map(k => circ(x + k, y, q, '#ffe58a') + circ(x + k, y, q * .45, '#22051f')).join('')).join('');

const butun = defs + krema + body + ortu;
save('candynerd', { defs: defs.replace(/<(linearGradient|radialGradient)[\s\S]*?<\/\1>/g, t => butun.includes(`#${/id="([^"]+)"/.exec(t)[1]})`) ? t : '') + krema, css, body, ortu });
