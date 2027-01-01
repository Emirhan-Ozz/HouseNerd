// NoWorryNerd: kumsalda bir daire. Arkada adanın 18 yerini gösteren dev sıkıntı çarkı döner, durduğu oyunu gösterir. Yerlerin çizimi oyunun kendisindendir (oyunlar/noworrynerd/assets/js/yerler.js). Önek: nw-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, star, poly, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
import { isikDefs, isikCss, derin, gok, lamba, ampuller, bokeh, piril } from './isik.mjs';
globalThis.localStorage ??= { getItem: () => null, setItem() { } };
const { YER, yerSvg } = await import('../oyunlar/noworrynerd/assets/js/yerler.js'), { esyaSvg } = await import('../oyunlar/noworrynerd/assets/js/esya.js');

const r = rng(18), LACI = '#14304a', DENIZ = '#12a59b', MERCAN = '#ff6b4a', SARI = '#ffc933', KREM = '#fffaf0', PEMBE = '#ff9fb2', MAVI = '#3f9be8';
const boya = s => s.replaceAll('wn-', 'nw-').replaceAll('#a0d58b', '#80e4d3').replaceAll('#396835', '#0b635d').replaceAll('#5fae58', '#12a59b').replaceAll('#93cf7b', '#6fe0cd').replaceAll('#41713f', '#0f7f86').replaceAll('#33502f', '#0c4d55').replaceAll('#e5484d', '#ff9d3b');
const ic = s => s.replace(/<\/?svg[^>]*>/g, '').replaceAll(/ class="[^"]*"/g, '').replace(/-?\d+\.\d{2,}/g, n);
const es = (ad, x, y, s = 1, d = 0) => at(x, y, ic(esyaSvg(ad)), { s, r: d });
/** Vakte göre koyulaşan renk: gün ortasında c, akşam ve gece odanın loşluğuna karışır */
const gec = (c, k = 190) => `style="color:color-mix(in srgb,${c},var(--oda-los-renk,#1d0d3a) calc(var(--oda-los,.14)*${k}%))"`;
const ISIN = 'var(--oda-isin,#ffbe85)', GUNES = 'var(--gunes,#ffe2a0)';
const golgele = (d, k) => `<path d="${d}" style="fill:color-mix(in srgb,var(--oda-los-renk,#1d0d3a) 74%,${ISIN});opacity:calc(var(--oda-los,.14)*${k})"/>`;
/** Yalnız karanlık basınca görünen şeyler (meşale alevi, kumdaki ışık) */
const aksamlik = (body, x2 = '') => `<g style="opacity:calc((var(--oda-lamba,.9) - .45)*2)" ${x2}>${body}</g>`;
const bulut = (x, y, s, a = .9) => `<use href="#nw-bul" transform="translate(${x} ${y}) scale(${s})" opacity="${a}"/>`;
const inci = (d, renk, boy, ara, x2 = '') => `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${boy}" stroke-linecap="round" stroke-dasharray="0 ${ara}" ${x2}/>`;

// ---------- Nerdy: hasır şapka, çiçek kolye, hindistan cevizi ----------
const HASIR = path('M18 40Q80 20 142 40Q140 50 124 47Q80 34 36 47Q20 50 18 40Z', '#f3d58c') + path('M18 40Q80 20 142 40Q141 45 136 47Q80 27 24 47Q19 45 18 40Z', '#ffe9b0') + path('M50 34C50 10 58 2 80 2C102 2 110 10 110 34Q80 25 50 34Z', '#ffe2a0') + path('M96 5C106 10 110 18 110 34L100 31C101 20 100 12 96 5Z', '#e6bd68') + path('M50 34V26Q80 17 110 26V34Q80 25 50 34Z', MERCAN) + line('M60 12Q80 6 100 12M56 20Q80 13 104 20', '#e0b866', 1.6) + [0, 72, 144, 216, 288].map(a => ell(103, 17, 4.6, 7, '#fff', `transform="rotate(${a} 103 25)"`)).join('') + circ(103, 25, 4.4, SARI);
const KOLYE = [[46, 109], [55, 116], [67, 121], [80, 123], [93, 121], [105, 116], [114, 109]].map(([x, y], i) => circ(x, y, 6.4, [MERCAN, '#fff', PEMBE][i % 3]) + circ(x, y, 2.4, SARI)).join('');
const KOKO = path('M-15 -30Q-16 -4 0 -3Q16 -4 15 -30Z', '#8a5a34') + path('M-15 -30Q-15 -21 -13 -16Q0 -10 13 -16Q15 -21 15 -30Z', '#a8713f') + ell(0, -30, 15, 5, '#fff') + ell(0, -30, 11.5, 3.4, '#e6f7f2') + line('M3 -29L10 -52L17 -55', MERCAN, 3) + path('M-20 -46Q-7 -60 6 -46Z', DENIZ) + line('M-7 -47L-4 -30', '#fff', 1.8);
export let KISI = boya(nerdy(HASIR)); const papyon = /<path d="M80 117C73 108[\s\S]*?rx="3\.5"[^>]*>/; if (!papyon.test(KISI)) throw new Error('papyon bulunamadı'); KISI = KISI.replace(papyon, KOLYE).replace('<g class="nw-nefes">', m => m + at(21, 134, KOKO, { r: -8 }));
export const kisiDefs = boya(nerdyDefs);

// ---------- ölçüler ----------
const CX = 800, CY = 330, CR = 262, GX = 1180, GY = 232; // çark, güneş
const UFUK = 520, KIYI = 'M-60 738C230 690 420 718 640 724C930 734 1160 680 1660 724';
const ids = Object.keys(YER), a = 360 / ids.length, nk = (d, q) => { const z = (d - 90) * Math.PI / 180; return `${n(Math.cos(z) * q)} ${n(Math.sin(z) * q)}`; }, DR = [MERCAN, SARI, DENIZ, KREM, MAVI, PEMBE];
const KAZAN = [['koro', 'Kurbağa Korosu', 920], ['yengec', 'Yengeç Kavşağı', 1800]]; // durduğu oyunlar ve çarkın açısı
KAZAN.forEach(([id, , aci]) => { if ((ids.indexOf(id) * a + aci) % 360) throw new Error(id + ' ibrenin altına gelmiyor'); });

// palmiye dalı: damardan iki yana inen ince yapraklar
const DAL = (() => {
  const U = 205, p = t => [2 * t * (1 - t) * U * .5 + t * t * U, 2 * t * (1 - t) * -58 + t * t * 30], N = 15; let alt = 'M0 4', ust = 'M0 -2';
  for (let i = 1; i <= N; i++) { const t = i / N, [x, y] = p(t), [q, w] = p((i - .5) / N), u = 16 + 50 * Math.sin(Math.PI * (.12 + .8 * t)); alt += `L${n(q + 20 + t * 14)} ${n(w + u)}L${n(x)} ${n(y)}`; ust += `L${n(q + 26 + t * 8)} ${n(w - u * .42)}L${n(x)} ${n(y)}`; }
  const kok = `Q102.500 -58 0 0Z`; return `<g id="nw-dal"><path d="${alt}${kok}" fill="currentColor"/><path d="${ust}${kok}" fill="currentColor"/><path d="${ust}${kok}" fill="#eaff9a" opacity=".26"/><path d="M0 2Q102 -56 ${U} 30" fill="none" stroke="#d9f7a0" stroke-width="3" stroke-linecap="round" opacity=".55"/></g>`;
})();
// kaplumbağa değil, çıplak Nerdy ayağı izi
const AYAK = `<g id="nw-bul"><path d="M-70 22a21 21 0 0 1 2 -42a31 31 0 0 1 46 -24a41 41 0 0 1 73 12a27 27 0 0 1 22 54Z" style="fill:var(--bulut,#ffd2bd)"/><path d="M-70 22a21 21 0 0 1 -19 -15q24 8 46 -3q20 11 46 -2q28 13 58 0q16 5 32 -6a27 27 0 0 1 -20 26Z" style="fill:var(--g2,#8d4585)" opacity=".34"/><path d="M-58 -12a24 24 0 0 1 36 -22M-8 -44a32 32 0 0 1 34 -14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/></g>`
  + `<path id="nw-iz" d="M-7 6a8 11 0 0 1 16 -4q1 12 -6 14q-8 1 -10 -10ZM-10 -9a3 3.600 0 1 0 6 0a3 3.600 0 1 0 -6 0ZM-3 -13a3 3.600 0 1 0 6 0a3 3.600 0 1 0 -6 0ZM4 -13a2.600 3.200 0 1 0 5 0a2.600 3.200 0 1 0 -5 0Z"/>`;

const defs = kisiDefs + isikDefs('nw') + DAL + AYAK + lin('nw-deniz', [[0, '#5fd6c6'], [.3, '#1fb0aa'], [1, '#0a7c88']]) + lin('nw-kum', [[0, '#ffeec6'], [.5, '#f8d795'], [1, '#e4b262']]) + lin('nw-govde', [[0, '#5e3820'], [.3, '#b57b48'], [1, '#6b3f24']], 'h')
  + rad('nw-kenar', [[.6, '#5a1a2a', 0], [1, '#5a1a2a', .42]], .5, .5, .72) + rad('nw-pir', [[0, '#7ff5e4', .95], [1, '#12a59b', 0]]) + rad('nw-ay', [[0, '#fff7cf', .8], [1, '#fff7cf', 0]]) + rad('nw-ates', [[0, '#ffe9a0', .95], [.3, '#ffb347', .55], [1, '#ff7a2e', 0]])
  + rad('nw-kub', [[0, '#fff', .22], [.55, '#fff', 0], [.72, '#10203a', 0], [1, '#10203a', .38]]) + lin('nw-cer', [[0, '#ffe9a8'], [.3, '#f0ab3a'], [.6, '#c87a1e'], [1, '#ffd36b']], 'd') + lin('nw-ahsap', [[0, '#8a5630'], [.4, '#c98a4f'], [1, '#7a4826']], 'h') + lin('nw-dil', [[0, '#fff', .95], [1, '#fff', .15]]) + lin('nw-islak', [[0, '#b98a4e', .75], [1, '#b98a4e', 0]])
  + clip('nw-su', rect(200, 440, 420, 176, 0, '#000')) + clip('nw-iki', path('M-60 530H1668V800H908V674H956V624H868V580H727V624H644V674H691V800H-60Z', '#000')) + clip('nw-gk', rect(0, 0, 1600, UFUK + 4, 0, '#000'));

// ---------- çarkın sahnesi (16 saniye): döner, ibre tıklar, durduğu dilim parlar, oyunun rozeti çıkar ----------
const TIK = (() => { let s = '', t = 4; for (const b of [4, 54]) { t = b; let k = 0; while (t < b + 25) { s += `${n(t)}%{transform:rotate(${n(-5 - 15 * (k % 2))}deg)}`; t += .9 + k * .13; k++; } s += `${n(b + 26.5)}%{transform:rotate(0)}`; } return s; })();
const css = `${isikCss('nw').replace(/\n\.nw-vs\{.*|@keyframes nw-vs.*/g, '')}
.nw-nefes{animation:nw-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.nw-kol{animation:nw-selam 3.8s ease-in-out infinite}
.nw-kapak{animation:nw-kirp 5s infinite}
.nw-cark{animation:nw-cark 16s infinite}
.nw-ok{animation:nw-ok 16s infinite}
.nw-kazan{animation:nw-kazan 8s linear 1.28s infinite}
.nw-rozet{animation:nw-rozet 16s ease-out infinite}
.nw-kon{animation:nw-kon 8s ease-out 1.44s infinite}
.nw-sevin{animation:nw-sevin 8s ease-in-out 1.44s infinite}
.nw-kayar{animation:nw-kayar 6s ease-in-out infinite alternate}.nw-kayar2{animation:nw-kayar 4.6s ease-in-out infinite alternate-reverse}
.nw-yala{animation:nw-yala 5.5s ease-in-out infinite alternate}
.nw-yaprak{animation:nw-yaprak 5s ease-in-out infinite alternate}
.nw-gemi{animation:nw-gemi 80s linear -55s infinite}
.nw-yunus{animation:nw-yunus 16s linear infinite}
.nw-sicra{animation:nw-sicra 16s ease-out infinite}
.nw-sal{animation:nw-sal 3.4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
.nw-yengec{animation:nw-yengec 13s ease-in-out infinite}
.nw-yurur{animation:nw-yurur .4s ease-in-out infinite alternate}
.nw-marti{animation:nw-marti 34s ease-in-out infinite alternate}
.nw-kanat{animation:nw-kanat .8s ease-in-out infinite alternate}
.nw-alev{animation:nw-alev .5s ease-in-out infinite alternate}
.nw-bulut{animation:nw-bulut 60s ease-in-out infinite alternate}
.nw-goz{animation:nw-goz 4.4s ease-in-out infinite}
.nw-parla{animation:nw-parla 2.4s ease-in-out infinite alternate}.nw-parla2{animation:nw-parla 2.4s ease-in-out -2.4s infinite alternate}
.zil .nw-kol{animation:nw-cal .42s ease-in-out infinite}
.zil .nw-nefes,.zil .nw-sal{animation:nw-zipla .5s ease-in-out infinite}
@keyframes nw-nefes{50%{transform:scale(1.015,.985)}}
@keyframes nw-selam{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(16deg)}80%{transform:rotate(-12deg)}}
@keyframes nw-cal{50%{transform:rotate(-28deg)}}
@keyframes nw-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes nw-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes nw-cark{0%,4%{transform:rotate(0);animation-timing-function:cubic-bezier(.25,.1,.15,1)}29%{transform:rotate(${KAZAN[0][2] + 5}deg);animation-timing-function:ease-in-out}31%,54%{transform:rotate(${KAZAN[0][2]}deg);animation-timing-function:cubic-bezier(.25,.1,.15,1)}79%{transform:rotate(${KAZAN[1][2] + 5}deg);animation-timing-function:ease-in-out}81%,100%{transform:rotate(${KAZAN[1][2]}deg)}}
@keyframes nw-ok{0%{transform:rotate(0)}${TIK}100%{transform:rotate(0)}}
@keyframes nw-kazan{0%,46%{opacity:0}48%{opacity:1}51%{opacity:.25}54%{opacity:1}57%{opacity:.25}60%,84%{opacity:1}90%,100%{opacity:0}}
@keyframes nw-rozet{0%,33%{transform:scale(.1);opacity:0}35%{opacity:1}36.500%{transform:scale(1.12)}38%,48%{transform:scale(1);opacity:1}51%,100%{transform:scale(.1);opacity:0}}
@keyframes nw-kon{0%,48%{transform:scale(.2);opacity:0}50%{transform:scale(.4);opacity:1}60%{transform:translateY(-16px) scale(1)}72%{opacity:1}86%,100%{transform:translateY(240px) scale(1.12);opacity:0}}
@keyframes nw-sevin{0%,50%,74%,100%{transform:translateY(0)}55%{transform:translateY(-24px)}60%{transform:translateY(0)}66%{transform:translateY(-16px)}}
@keyframes nw-kayar{from{transform:translateX(-36px)}to{transform:translateX(36px)}}
@keyframes nw-yala{from{transform:translateY(-9px);opacity:.95}to{transform:translateY(9px);opacity:.55}}
@keyframes nw-yaprak{from{transform:rotate(-2.400deg)}to{transform:rotate(2.600deg)}}
@keyframes nw-gemi{from{transform:translateX(-1300px)}to{transform:translateX(590px)}}
@keyframes nw-yunus{0%,58%{transform:rotate(-104deg);opacity:0}58.500%{opacity:1}72%{transform:rotate(104deg);opacity:1}72.500%,100%{transform:rotate(104deg);opacity:0}}
@keyframes nw-sicra{0%{transform:scale(.3);opacity:0}2%{opacity:1}7%,100%{transform:translateY(-6px) scale(1.15);opacity:0}}
@keyframes nw-sal{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes nw-yengec{0%,12%{transform:translateX(0)}42%,58%{transform:translateX(-170px)}90%,100%{transform:translateX(0)}}
@keyframes nw-yurur{to{transform:translateY(-6px) rotate(3deg)}}
@keyframes nw-marti{from{transform:translate(-60px,10px)}to{transform:translate(110px,-20px)}}
@keyframes nw-kanat{from{transform:scaleY(1)}to{transform:scaleY(.25)}}
@keyframes nw-alev{from{transform:scale(1,.9)}to{transform:scale(.92,1.14)}}
@keyframes nw-bulut{to{transform:translateX(90px)}}
@keyframes nw-goz{0%,90%,100%{opacity:1}94%{opacity:0}}
@keyframes nw-parla{from{opacity:.25}to{opacity:1}}
@media(prefers-reduced-motion:reduce){[class^=nw-]{animation:none!important}}`;

// ---------- gök: sayfanın vaktine uyar; güneş gece ay olur ----------
const isinlar = `<path d="${many(14, i => { const z = i * 360 / 14 * Math.PI / 180, w = z + .2; return `M${GX} ${GY}L${n(GX + Math.cos(z) * 1500)} ${n(GY + Math.sin(z) * 1500)}L${n(GX + Math.cos(w) * 1500)} ${n(GY + Math.sin(w) * 1500)}Z`; })}" style="fill:${ISIN}" opacity=".13"/>`;
const yildiz = (t, adet, w) => { const q = rng(t); return `<path d="${many(adet, () => `M${Math.round(q() * 1600)} ${Math.round(q() * 430)}h0`)}" stroke="#fff" stroke-width="${w}" stroke-linecap="round"/>`; };
const gok2 = gok('nw', 0, 0, 1600, 560, { yildiz: 0 }) + `<g style="opacity:var(--oda-yildiz,.35)">${yildiz(4, 70, 2.4)}${yildiz(5, 26, 4.4)}<path d="M120 -20Q520 190 1010 90T1640 210V330Q1300 190 1020 220T60 90Z" fill="#cfd8ff" opacity=".07"/><g class="nw-parla">${piril(420, 78, 13) + piril(1092, 122, 10) + piril(1420, 66, 12)}</g></g>` + g(isinlar, 'clip-path="url(#nw-gk)"')
  + glow(GX, GY, 330, 'nw-vhale') + glow(GX, GY, 120, 'nw-vhale') + `<circle cx="${GX}" cy="${GY}" r="50" style="fill:${GUNES}"/>` + `<g style="opacity:var(--oda-yildiz,.35)">${[[-16, -14, 11], [14, 8, 15], [-10, 20, 7]].map(([x, y, q]) => circ(GX + x, GY + y, q, '#8f8a78', 'opacity=".28"')).join('')}</g>` + circ(GX - 14, GY - 15, 24, '#fff', 'opacity=".22"')
  + g(bulut(300, 150, 1.25) + bulut(1350, 112, 1.4) + bulut(1452, 158, .8, .75), 'class="nw-bulut"') + bulut(470, 74, .62, .75) + bulut(1106, 424, .8, .6) + bulut(420, 420, .66, .5);
let body = derin(1, gok2);

// ---------- deniz: gök suya vurur, güneşin yolu parlar, dalga sırtları kat kat ----------
const sirt = (y, b, h, kay) => `M${-90 - kay} ${y}` + many(Math.ceil(1800 / b), () => `q${b / 2} ${-h} ${b} 0`);
body += rect(0, UFUK, 1600, 260, 0, 'url(#nw-deniz)') + `<g transform="matrix(1 0 0 -1 0 ${UFUK * 2 + 190})" opacity=".46">${rect(0, UFUK, 1600, 190, 0, 'url(#nw-vgok)')}</g>` + rect(0, UFUK - 1, 1600, 4, 0, '#fff', 'opacity=".45"');
// uzaktaki ada ve feneri
body += `<path d="M330 524Q372 486 404 488Q424 458 458 462Q492 466 506 494Q548 496 590 524Z" style="fill:var(--sehir1,#a65f8d)"/><path d="M380 524Q430 496 470 504Q520 500 560 524Z" style="fill:var(--sehir2,#6d3f7c)"/><path d="M414 490q4 -26 -2 -42M412 448q-16 -8 -26 4M412 448q-10 -16 -24 -12M412 448q4 -16 18 -14M412 448q14 -6 24 8" fill="none" style="stroke:var(--sehir2,#6d3f7c)" stroke-width="5" stroke-linecap="round"/>`
  + path('M484 482L488 438H502L506 482Z', KREM) + path('M487 452L486.500 462H503.500L503 452ZM485.500 472L485 482H506L505 472Z', MERCAN) + rect(487, 426, 16, 12, 2, '#3a2a4a') + rect(490, 428, 10, 9, 1, '#ffe9a0') + path('M485 427L495 417L505 427Z', MERCAN) + aksamlik(glow(495, 432, 60, 'nw-ates'));
body += [[560, 74, 9, 0, '#14909a', .32], [606, 96, 12, 30, '#0c7c8a', .38], [656, 118, 15, 12, '#086a7c', .4]].map(([y, b, h, k, c, o]) => path(sirt(y, b, h, k) + 'V790H-90Z', c, `opacity="${o}"`)).join('');
body += `<g class="nw-kayar">${line(sirt(560, 74, 9, 0), '#d8fff6', 3, 'opacity=".6"') + line(sirt(656, 118, 15, 12), '#eafffa', 5, 'opacity=".8"')}</g><g class="nw-kayar2">${line(sirt(606, 96, 12, 30), '#d8fff6', 4, 'opacity=".7"') + inci(sirt(614, 96, 12, 30), '#fff', 5, 24, 'opacity=".55"')}</g>`;
// yelkenli
body += `<g class="nw-gemi"><g transform="translate(1096 516)">${path('M-66 0H74Q66 30 46 30H-44Q-60 26 -66 0Z', '#d8452c') + path('M-66 0H74L71 9H-64Z', KREM) + line('M0 2V-112', '#6b3f24', 6) + path('M7 -108Q74 -62 66 -12H7Z', KREM) + path('M7 -60Q50 -50 64 -34L66 -12H7Z', MERCAN) + path('M30 -88Q74 -52 66 -12H46Q56 -54 30 -88Z', '#c9a98a', 'opacity=".35"') + path('M-7 -92Q-54 -48 -52 -12H-7Z', SARI) + path('M0 -112L-22 -104L0 -98Z', MERCAN) + path('M-50 36Q10 30 60 36Q20 44 -50 36Z', KREM, 'opacity=".5"')}</g></g>`;
// yunus: sudan çıkar, kavis çizip dalar
const YUNUS = path('M-54 10Q-34 -26 8 -24Q34 -22 44 -6L62 2Q54 10 40 8Q20 20 -16 16Q-36 14 -50 24Q-58 34 -72 34Q-66 24 -62 18Q-72 12 -78 2Q-62 0 -54 10Z', '#4f7f9f') + path('M-6 -24Q-8 -42 -24 -48Q-10 -48 12 -23Z', '#3f6a88') + path('M40 8Q20 20 -16 16Q-36 14 -50 24Q-30 8 0 8Q24 8 40 8Z', '#dfeef4') + path('M4 10Q-2 26 -16 30Q-14 18 -10 10Z', '#3f6a88') + circ(30, -7, 3.4, '#10203a') + circ(31, -8, 1.1, '#fff') + line('M-30 -14Q-8 -24 14 -19', '#a9cfe2', 4, 'opacity=".8"');
const SICRAK = path('M-34 4Q-20 -26 -30 -40Q-14 -28 -8 -8Q-6 -38 0 -54Q6 -38 8 -8Q14 -28 30 -40Q20 -26 34 4Z', '#eafffa', 'opacity=".9"') + inci('M-44 -30Q0 -78 44 -30', '#fff', 7, 21);
body += g(`<g transform="translate(408 634)"><g class="nw-yunus"><g transform="translate(0 -92) scale(.86)">${YUNUS}</g></g></g>`, 'clip-path="url(#nw-su)"') + [[318, 9.28], [498, 11.2]].map(([x, d]) => at(x, 616, g(SICRAK, `class="nw-sicra" opacity="0" style="animation-delay:${d}s"`))).join('');

// ---------- kıyı ve kum ----------
body += path(KIYI + 'V1000H-60Z', '#e8fff8', 'transform="translate(0 -22)" opacity=".55"') + `<g class="nw-yala">${line(KIYI, '#fff', 15, 'transform="translate(0 -12)"') + inci(KIYI, '#fff', 20, 33, 'transform="translate(0 -4)"') + inci(KIYI, '#fff', 11, 23, 'transform="translate(8 8)" opacity=".8"')}</g>`;
body += path(KIYI + 'V1000H-60Z', 'url(#nw-kum)', 'transform="translate(0 6)"') + path(KIYI + 'V800H-60Z', 'url(#nw-islak)', 'transform="translate(0 6)"') + path('M-20 800Q300 742 640 800T1240 806T1640 776V1000H-20Z', '#fff3d2', 'opacity=".38"') + path('M-20 888Q260 838 560 886T1180 900T1640 862V1000H-20Z', '#d9a252', 'opacity=".3"');
body += line(many(13, i => `M${60 + i * 122} ${786 + (i * 53) % 176}q34 -13 74 0t62 -4`), '#c99343', 4, 'opacity=".34"') + line(many(13, i => `M${62 + i * 122} ${791 + (i * 53) % 176}q34 -13 74 0t62 -4`), '#fff6dc', 2.5, 'opacity=".6"');
const kumTane = (t, c, w) => { const q = rng(t); return line(many(60, () => `M${Math.round(q() * 1600)} ${Math.round(762 + q() * 232)}h0`), c, w, 'opacity=".75"'); };
body += kumTane(7, '#b98238', 3.4) + kumTane(8, '#fffaf0', 3.6) + kumTane(9, '#e0745a', 4);
// kıyıdan hasıra gelen ayak izleri
const IZLER = [[1222, 752, 246], [1186, 784, 240], [1158, 812, 236], [1120, 834, 244], [1090, 866, 232], [1056, 884, 242]];
body += g(IZLER.map(([x, y, d], i) => `<use href="#nw-iz" transform="translate(${x} ${y + (i % 2) * 12})rotate(${d})scale(${n(.92 + i * .05)})"/>`).join(''), 'fill="#b57d36" opacity=".55"') + g(IZLER.map(([x, y, d], i) => `<use href="#nw-iz" transform="translate(${x + 2} ${y + 3 + (i % 2) * 12})rotate(${d})scale(${n(.92 + i * .05)})"/>`).join(''), 'fill="#fff3d2" opacity=".35"');
body += path(star(1330, 772, 17, .5), '#ff8a5c') + path(star(1330, 772, 9, .5), '#ffc08f') + es('kabuk', 520, 800, .36, -16) + es('kabuk', 672, 776, .26, 24) + circ(946, 770, 7, '#fff') + circ(962, 774, 5, PEMBE);
// gündüz palmiyelerin kuma düşen gölgesi
body += path('M120 850Q40 880 -40 884V930Q70 916 170 862ZM1480 846Q1400 868 1290 860Q1400 890 1510 858Z', '#8a5a2a', 'opacity=".25"');

// ---------- şezlongda limon, tabela, kumdan kale, şişe ----------
body += '<g transform="translate(62 -6)">' + ell(310, 926, 188, 16, '#7a4a1c', 'opacity=".34"') + line('M196 866L166 924M300 872L286 926M430 872L450 926', '#5e3820', 15) + line('M193 866L163 920M297 872L283 922M427 872L446 922', '#a8713f', 6) + line('M152 722L200 874H474', '#c9a77a', 30) + line('M150 716L196 868H470', KREM, 26)
  + line(many(3, i => `M${n(161 + i * 13)} ${730 + i * 42}l5 18`) + many(4, i => `M${236 + i * 62} 868h26`), MERCAN, 26, 'style="stroke-linecap:butt"') + line('M142 720L190 866M196 857H470', '#fff', 4, 'opacity=".7"') + `<g class="nw-sal">${es('limon', 330, 820, 1.05, -8) + circ(306, 816, 21, LACI) + circ(354, 816, 21, LACI) + line('M322 812h16M286 812l-10 -6M374 812l10 -6', LACI, 6) + line('M296 808l10 -8M344 808l10 -8', '#fff', 4, 'opacity=".7"')}</g></g>`;
body += '<g transform="translate(226 150) scale(.82)">' + ell(1470, 944, 132, 15, '#7a4a1c', 'opacity=".34"') + path('M1376 944V856H1400V840H1424V856H1448V820H1466V806H1486V820H1504V856H1528V840H1552V856H1576V944Z', '#dfac58') + path('M1376 944V856H1392V944ZM1448 944V820H1462V944ZM1528 944V840H1540V944Z', '#fff0c4', 'opacity=".75"') + path('M1424 944V856H1434V944ZM1504 856V944H1490V820H1504ZM1564 944V856H1576V944Z', '#a9742f', 'opacity=".4"') + inci('M1380 874H1446M1508 874H1574M1452 840H1502', '#a9742f', 5, 12, 'opacity=".55"') + path('M1458 944V906a18 18 0 0 1 36 0V944Z', '#8a5a24') + path('M1408 894h12v18h-12ZM1534 894h12v18h-12Z', '#8a5a24') + line('M1476 806V754', '#5e3820', 5) + path('M1478 754L1524 769L1478 786Z', MERCAN) + path('M1356 944Q1380 926 1410 936Q1470 926 1540 936Q1580 930 1600 944Z', '#eabb68') + es('kabuk', 1430, 932, .36, 10) + '</g>' + es('sise', 462, 966, .9, -24);

// ---------- akşam ve gece kumsala çöken karanlık ----------
body += ell(136, 850, 92, 14, '#c99343', 'opacity=".7"') + ell(1486, 842, 84, 13, '#c99343', 'opacity=".7"') + golgele(`M0 ${UFUK}H1600V1000H0Z`, 1.9);
body += `<ellipse cx="${GX - 60}" cy="800" rx="900" ry="200" fill="url(#nw-vhale)" opacity=".5"/>`;
// güneşin sudaki yolu
body += [0, 1].map(k => `<path d="${many(11, i => { const t = i / 10, y = UFUK + 8 + t * 158, w = 16 + t * 86 + (i * 37 % 5) * 7, kay = ((i * 53) % 7 - 3) * (3 + t * 6); return i % 2 === k ? `M${n(GX + kay - w)} ${n(y)}q${n(w)} ${n(-3 - t * 5)} ${n(w * 2)} 0q${n(-w)} ${n(3 + t * 5)} ${n(-w * 2)} 0Z` : ''; })}" style="fill:color-mix(in srgb,${GUNES} 62%,#fff)" opacity=".85" class="nw-vg${k ? 2 : ''}"/>`).join('') + `<path d="M${GX - 30} ${UFUK}H${GX + 30}L${GX + 190} 712H${GX - 190}Z" style="fill:color-mix(in srgb,${GUNES} 62%,#fff)" opacity=".1"/>`;
// tabela ve tepesindeki martı
body += ell(1262, 914, 66, 14, '#c99343', 'opacity=".8"') + `<g transform="translate(1262 868)">${line('M0 44V-196', '#5e3820', 21) + line('M-5 40V-190', '#c98a4b', 7, 'opacity=".8"') + golgele('M-11 50V-200H11V50Z', 1.9) + [['Ada', 1, MERCAN, -168], ['Çay', -1, DENIZ, -106], ['Şezlong', 1, SARI, -44]].map(([t, y, c, yy], i) => g(path(`M${-88 * y} -26H${70 * y}L${100 * y} 0L${70 * y} 26H${-88 * y}Z`, dark(c, .32), 'transform="translate(0 7)"') + path(`M${-88 * y} -26H${70 * y}L${100 * y} 0L${70 * y} 26H${-88 * y}Z`, c) + line(`M${-82 * y} -22H${68 * y}`, '#fff', 3, 'opacity=".55"') + line(`M${-60 * y} 17h${50 * y}M${20 * y} -14h${36 * y}`, dark(c, .2), 2.4, 'opacity=".5"') + circ(0, -18, 2.6, dark(c, .4)) + circ(0, 19, 2.6, dark(c, .4)) + text(-4 * y, 10, 30, i === 2 ? LACI : '#fff', t) + golgele(`M${-88 * y} -26H${70 * y}L${100 * y} 0L${70 * y} 32H${-88 * y}Z`, 1.3), `transform="translate(0 ${yy}) rotate(${[-4, 3, -2][i]})"`)).join('')}`
  + g(path('M-30 0Q-34 -22 -10 -28Q-6 -48 12 -46Q28 -44 26 -26Q24 0 0 2Q-16 4 -48 -2Z', '#fff') + path('M-22 -4Q-20 -20 4 -20Q-4 -2 -46 -1Z', '#9fb2c4') + path('M26 -36L42 -31L26 -26Z', '#ff9d3b') + circ(17, -35, 3, LACI) + line('M-6 2V12M6 2V12', '#ff9d3b', 3.4) + golgele('M-30 0Q-34 -22 -10 -28Q-6 -48 12 -46Q28 -44 26 -26Q24 0 0 2Q-16 4 -48 -2Z', 1.3), 'transform="translate(0 -208)"') + '</g>';

// ---------- palmiyeler: yapraklar vakte göre siluete döner ----------
const palm = (x, y, s, yon, gecik) => at(x, y, `<path d="M-26 4C-30 -140 -8 -280 58 -400L90 -392C38 -270 20 -140 30 4Q2 12 -26 4Z" fill="url(#nw-govde)"/>` + line(many(13, i => `M${n(-25 + i * i * .42)} ${-14 - i * 30}q24 13 48 -3`), '#4a2a16', 5, 'opacity=".6"') + line(many(13, i => `M${n(-20 + i * i * .42)} ${-20 - i * 30}q12 7 24 5`), '#e0a870', 3, 'opacity=".5"') + golgele('M-26 4C-30 -140 -8 -280 58 -400L90 -392C38 -270 20 -140 30 4Q2 12 -26 4Z', 1.9)
  + at(74, -398, `<g class="nw-yaprak" style="animation-delay:-${gecik}s">` + [['#1f7344', [-74, 52, -30, 20], .98], ['#2f9a52', [-52, -12, 36], 1.04], ['#4dbb5c', [4, -32], .9]].map(([c, l, b]) => `<g ${gec(c)}>${l.flatMap((d, i) => [1, -1].map(k => `<use href="#nw-dal" transform="scale(${n(k * b * 100) / 100} ${b}) rotate(${d + (k > 0 ? 3 : -5) * (i % 2 ? 1 : -1)})"/>`)).join('')}</g>`).join('') + '</g>' + `<g ${gec('#7a4a2c')}>${[[-16, 18, 20], [18, 24, 20], [2, 34, 17]].map(([p, q, w]) => circ(p, q, w, 'currentColor') + circ(p - 6, q - 7, w * .3, '#e0a870', 'opacity=".7"')).join('')}</g>`), { s: [s * yon, s] });
body += palm(136, 850, 1.28, 1, 0) + palm(1486, 840, 1.18, -1, 2);
// kumun kıyıda kalan parıltısı, suyun kırpışması, martılar
body += [['', [[330, 772, 9], [694, 790, 8], [1132, 794, 9], [964, 818, 7], [380, 966, 9]]], ['2', [[470, 770, 8], [1060, 836, 9], [1330, 968, 8], [236, 796, 7], [1420, 800, 8]]]].map(([k, l]) => g(l.map(q => piril(...q, '#fffdf0')).join(''), `class="nw-parla${k}"`)).join('');
body += g([[520, 206, 1, 0], [586, 168, .7, .3], [462, 260, .6, .5]].map(([x, y, s, d]) => at(x, y, g(path('M-34 2Q-20 -18 0 0Q20 -18 34 2Q18 -8 0 7Q-18 -8 -34 2Z', '#fff'), `class="nw-kanat" style="animation-delay:-${d}s"`) + ell(0, 2, 6, 4.5, '#dfe6ee'), { s })).join(''), 'class="nw-marti"');

// ---------- ampuller ve meşaleler ----------
body += ampuller('nw', 236, 356, 1398, 384, 74, 18, ['#ffd873', '#ff9a7a', '#8ff0dc']);
const mesale = (x, y) => at(x, y, ell(0, 2, 30, 7, '#a9742f', 'opacity=".55"') + line('M0 0V-196', '#6b3f24', 13) + line('M-3 -4V-192', '#d9a05c', 4) + line('M-7 -40h14M-7 -92h14M-7 -144h14', '#4a2a16', 4) + path('M-17 -232H17L8 -190H-8Z', '#a8713f') + line('M-14 -222H14M-11 -208H11', '#5e3820', 4) + ell(0, -232, 17, 5, '#3a2216') + aksamlik(glow(0, -262, 170, 'nw-ates') + ell(0, 6, 150, 26, 'url(#nw-ates)', 'opacity=".8"') + at(0, -230, g(path('M0 4C-24 0 -22 -24 -12 -36C-10 -26 -6 -26 -4 -34C-4 -50 2 -60 8 -70C8 -54 24 -40 20 -16C18 -2 10 4 0 4Z', '#ff8a2e') + path('M1 2C-12 0 -12 -14 -5 -22C-2 -16 2 -20 3 -32C12 -24 15 -14 11 -6C9 0 6 2 1 2Z', '#ffe27a'), 'class="nw-alev"'))));
body += mesale(540, 794) + mesale(1062, 796);

// ---------- dev çark ----------
const dilim = ids.map((id, i) => path(`M0 0L${nk(i * a - a / 2, 226)}A226 226 0 0 1 ${nk(i * a + a / 2, 226)}Z`, DR[i % 6]) + `<g transform="rotate(${n(i * a)}) translate(0 -180) scale(.42) translate(0 11)">${ic(yerSvg(id))}</g>`).join('');
const cember = (q, d = 0) => many(18, i => `M${nk(i * 20 + d, q)}h0`), PARLAK = k => many(9, i => { const [x, y] = nk(i * 40 + 10 + k * 20, CR - 16).split(' '); return `<circle cx="${x}" cy="${y}" r="27" fill="url(#nw-vamp)"/>`; });
const ayakD = `M${CX - 60} ${CY + 60}L${CX - 212} 776M${CX + 60} ${CY + 60}L${CX + 212} 776`;
body += lamba(CX, CY, 480, 'nw-ay') + ell(CX - 212, 784, 62, 13, '#8a5a24', 'opacity=".5"') + ell(CX + 212, 784, 62, 13, '#8a5a24', 'opacity=".5"') + line(ayakD, '#4a2a16', 42) + line(ayakD, '#a8713f', 30, 'transform="translate(-4 -2)"') + line(ayakD, '#d9a066', 5, 'transform="translate(-13 -3)" opacity=".8"') + line(`M${CX - 168} 664H${CX + 168}`, '#4a2a16', 26) + line(`M${CX - 168} 661H${CX + 168}`, '#b57b48', 17) + [-212, 212].map(x => path(`M${CX + x - 44} 786Q${CX + x - 28} 764 ${CX + x} 766Q${CX + x + 30} 764 ${CX + x + 44} 786Z`, '#eabb68')).join('');
body += circ(CX - 10, CY + 18, CR + 2, LACI, 'opacity=".28"') + circ(CX, CY, CR + 4, '#8a4a14') + circ(CX, CY, CR, 'url(#nw-cer)') + circ(CX, CY, CR - 6, LACI) + circ(CX, CY, CR - 27, 'none', 'stroke="url(#nw-cer)" stroke-width="6"')
  + at(CX, CY, `<g class="nw-cark">${dilim}${line(many(18, i => `M${nk(i * 20 + 10, 62)}L${nk(i * 20 + 10, 226)}`), '#fff', 2.5, 'opacity=".65"') + circ(0, 0, 226, 'none', `stroke="${LACI}" stroke-width="5"`) + line(cember(222, 10), '#8a4a14', 13) + line(cember(221, 10), '#ffe9a8', 8)}</g>`
    // camın parlaması dönmez: çark arkasında döner
    + circ(0, 0, 226, 'url(#nw-kub)') + path(`M0 0L${nk(-62, 226)}A226 226 0 0 1 ${nk(-26, 226)}ZM0 0L${nk(118, 226)}A226 226 0 0 1 ${nk(150, 226)}Z`, '#fff', 'opacity=".13"')
    + line(cember(CR - 16, 10), '#ffb83d', 17) + line(cember(CR - 16, 10), '#fff3c4', 11) + [0, 1].map(k => g(PARLAK(k), `class="nw-vg${k ? 2 : ''}"`)).join('')
    // kazanan dilim: öbürleri koyulaşır, ibrenin altındaki parlar
    + g(path(`M0 -226A226 226 0 1 0 .1 -226ZM0 0L${nk(-10, 226)}A226 226 0 0 1 ${nk(10, 226)}Z`, LACI, 'fill-rule="evenodd" opacity=".5"') + path(`M0 0L${nk(-10, 226)}A226 226 0 0 1 ${nk(10, 226)}Z`, 'url(#nw-dil)', 'fill-opacity=".45" stroke="#fff6c2" stroke-width="7" stroke-linejoin="round"') + glow(0, -190, 90, 'nw-vamp', 'opacity=".55"'), 'class="nw-kazan" opacity="0"')
    + circ(0, 4, 57, '#0a1a2c', 'opacity=".5"') + circ(0, 0, 56, 'url(#nw-cer)') + circ(0, 0, 50, LACI) + circ(0, 0, 45, SARI) + path('M-45 0A45 45 0 0 0 45 0A52 52 0 0 1 -45 0Z', '#e08a1e', 'opacity=".5"') + ell(-15, -22, 16, 9, '#fff', 'opacity=".65" transform="rotate(-30 -15 -22)"') + [-1, 1].map(s => circ(s * 17, 0, 13, '#fff', `stroke="${LACI}" stroke-width="4.500"`) + g(circ(s * 17, 0, 6.4, LACI), 'class="goz" data-r="4"')).join('') + line('M-4 -1q4 -4 8 0M-11 24q11 8 22 0', LACI, 4.5))
  + `<g transform="translate(${CX} ${CY - CR - 8})"><g class="nw-ok">${path('M-28 -24Q0 -40 28 -24L0 50Z', LACI) + path('M-20 -19Q0 -31 20 -19L0 34Z', MERCAN) + path('M-20 -19Q0 -31 4 -26L-3 24Z', '#fff', 'opacity=".28"') + circ(0, -12, 10, 'url(#nw-cer)') + circ(-3, -15, 3, '#fff', 'opacity=".85"')}</g></g>`;
// duran oyunun rozeti ve konfeti
const rozet = ([id, ad], i) => at(CX, CY + 6, g(path(many(16, k => `M${nk(k * 22.5 - 5, 150)}L${nk(k * 22.5 + 5, 150)}L0 0Z`), '#ffe27a', 'opacity=".85"') + circ(0, 6, 124, LACI, 'opacity=".35"') + circ(0, 0, 122, 'url(#nw-cer)') + circ(0, 0, 110, KREM) + circ(0, 0, 110, YER[id][0], 'opacity=".55"') + `<g transform="translate(0 -4) scale(1.02)">${ic(yerSvg(id))}</g>` + path('M-170 78L-148 102L-170 126H-110V78ZM170 78L148 102L170 126H110V78Z', '#c23a22') + rect(-138, 68, 276, 50, 10, '#a82e18') + rect(-138, 66, 276, 46, 10, MERCAN) + line('M-128 71H128', '#fff', 3, 'opacity=".5"') + text(0, 99, 29, '#fff', ad), `class="nw-rozet" opacity="0" style="animation-delay:${i * 8}s"`));
const serpme = (c, t) => { const q = rng(t); return line(many(11, () => { const z = q() * 6.28, u = 190 + q() * 190, e = q() * 6.28, x = Math.cos(z) * u * 1.2, y = Math.sin(z) * u * .8; return `M${n(x)} ${n(y)}l${n(Math.cos(e) * 15)} ${n(Math.sin(e) * 15)}`; }), c, 9); };
const kutlama = at(CX, CY, [SARI, '#7ff0dc', '#fff', '#ff8fa6'].map((c, i) => g(serpme(c, 60 + i), `class="nw-kon" opacity="0" style="animation-delay:${n(1.44 + i * .1)}s"`)).join('')) + KAZAN.map(rozet).join('');

// ---------- top, yengeç ----------
body += `<g transform="translate(-26 30)">${ell(1150, 890, 46, 9, '#7a4a1c', 'opacity=".4"')}<g class="nw-sal">${circ(1146, 850, 42, KREM) + path('M1146 808A42 42 0 0 1 1184 832Q1162 842 1146 850Q1138 826 1146 808ZM1108 868A42 42 0 0 1 1110 828Q1130 836 1146 850Q1128 864 1108 868ZM1146 850Q1166 862 1176 879A42 42 0 0 1 1138 891Q1138 870 1146 850Z', MERCAN) + path('M1106 862A42 42 0 0 0 1187 860Q1180 882 1146 884Q1116 882 1106 862Z', '#7a2a3a', 'opacity=".22"') + ell(1130, 826, 11, 7, '#fff', 'opacity=".9" transform="rotate(-30 1130 826)"')}</g></g>`;
body += `<g transform="translate(1190 958)"><g class="nw-yengec">${shadow(0, 26, 48, 7, .3)}<g class="nw-yurur">${es('yengec', 0, 0, .9)}</g></g></g>`;

// ---------- Nerdy, hasırın üstünde ----------
const NX = 800, NY = 902, NS = 2.42;
body += '<g class="dk4">' + glow(NX, 720, 330, 'nw-vhale', 'opacity=".6"') + ell(800, 962, 262, 20, '#7a4a1c', 'opacity=".36"') + path('M560 916L620 876H980L1040 916L1002 960H598Z', '#b5381f') + path('M560 910L620 870H980L1040 910L1002 952H598Z', KREM) + many(6, i => path(`M${n(612 + i * 66)} 870h30L${n(596 + i * 72 + (i - 2.5) * 6)} 952h-34Z`, [MERCAN, SARI, DENIZ][i % 3])) + line('M622 873H978', '#fff', 4, 'opacity=".7"') + path('M590 940Q700 918 800 936T1010 940L1002 952H598Z', '#5a1a2a', 'opacity=".16"') + line(many(20, i => `M${n(602 + i * 21)} 954v12`), '#fff', 4) + ell(800, 905, 96, 10, '#3a1420', 'opacity=".26"');
body += path(star(566, 950, 27, .5), '#c94a2e', 'transform="translate(2 5)"') + path(star(566, 950, 27, .5), MERCAN) + inci('M566 934V950M550 944L566 950L582 944M556 965L566 950L576 965', '#ffd0a0', 4.5, 8);
body += `<g class="nw-sevin">${at(NX, NY, g(KISI, `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' })}</g></g>`;
body += kutlama + rect(0, 0, 1600, 1000, 0, 'url(#nw-kenar)');

// ---------- en önde: palmiye yaprakları ve koca bir deniz kabuğu ----------
const onDal = (x, y, l) => at(x, y, l.map(([d, s, c, k]) => `<use href="#nw-dal" transform="rotate(${d}) scale(${s} ${s * k})" ${gec(c, 210)}/>`).join(''));
const KABUK = at(0, 0, path('M-92 40Q-128 -20 -80 -70Q-40 -112 22 -98Q86 -84 104 -26Q124 30 168 46Q120 76 54 72Q-50 80 -92 40Z', '#c9566e') + path('M-92 34Q-124 -22 -78 -70Q-40 -106 20 -94Q82 -80 98 -26Q112 20 150 40Q100 58 48 56Q-50 66 -92 34Z', '#f48fa4') + path('M-70 14Q-88 -30 -48 -56Q-8 -78 30 -52Q58 -28 44 4Q26 32 -14 30Q-52 32 -70 14Z', '#ffc0cb') + path('M-38 2Q-46 -24 -18 -36Q12 -42 20 -18Q22 4 -4 10Q-28 14 -38 2Z', '#c9566e') + line('M-86 -44Q-58 -88 -6 -92M44 -76Q84 -58 90 -24M60 30Q92 40 120 38', '#fff', 7, 'opacity=".55"') + inci('M-80 32Q0 64 110 48', '#c9566e', 7, 24, 'opacity=".7"') + golgele('M-92 40Q-128 -20 -80 -70Q-40 -112 22 -98Q86 -84 104 -26Q124 30 168 46Q120 76 54 72Q-50 80 -92 40Z', 1.5), { s: 1.05 });
body += derin(5, onDal(1690, 1064, [[196, 1.5, '#0d4a3a', -1], [219, 1.55, '#12614a', -1], [244, 1.3, '#0b3f33', 1]]) + onDal(-76, 1040, [[-66, 1.4, '#0b3f33', 1], [-38, 1.3, '#12614a', 1]]) + at(158, 962, KABUK, { r: -8, s: .78 }) + `<g style="opacity:var(--oda-yildiz,.35)">${bokeh('nw', [[330, 690, 44, .4], [1300, 620, 54, .4], [1010, 930, 32, .5]])}</g>`);

// ---------- ışık kapanınca: deniz parlar, çark ay olur, şişedeki not okunur ----------
let ortu = rect(-20, -20, 1640, 1040, 0, '#061a33', 'opacity=".87"') + yildiz(21, 40, 4) + yildiz(22, 24, 6);
ortu += g(`<g class="nw-kayar">${line(sirt(560, 74, 9, 0), '#7ff5e4', 4, 'opacity=".35"') + line(sirt(656, 118, 15, 12), '#7ff5e4', 6, 'opacity=".7"')}</g><g class="nw-kayar2">${line(sirt(606, 96, 12, 30), '#7ff5e4', 5, 'opacity=".5"')}</g>` + line(KIYI, '#7ff5e4', 7, 'opacity=".8" transform="translate(0 -8)"') + inci(KIYI, '#d8fff6', 9, 30, 'opacity=".8"'), 'clip-path="url(#nw-iki)"');
ortu += glow(CX, CY, 420, 'nw-ay', 'opacity=".55"') + circ(CX, CY, CR - 4, '#fff3bf') + [[-90, -70, 42], [70, -110, 26], [110, 40, 50], [-40, 90, 34], [-130, 60, 20], [20, -30, 18]].map(([x, y, q]) => circ(CX + x, CY + y, q, '#ecd78c', 'opacity=".75"')).join('') + path(`M${CX - 250} ${CY - 60}A258 258 0 0 0 ${CX + 200} ${CY + 160}A300 300 0 0 1 ${CX - 250} ${CY - 60}Z`, '#d9bd6a', 'opacity=".5"') + [-1, 1].map(s => circ(CX + s * 62, CY - 6, 48, 'none', `stroke="${LACI}" stroke-width="11"`) + line(`M${CX + s * 62 - 24} ${CY - 2}q24 16 48 0`, LACI, 9)).join('') + line(`M${CX - 14} ${CY - 10}q14 -11 28 0M${CX - 26} ${CY + 82}q26 18 52 0`, LACI, 9) + g(text(CX + 226, CY - 176, 44, '#fff3bf', 'z') + text(CX + 262, CY - 222, 60, '#fff3bf', 'Z') + text(CX + 312, CY - 258, 76, '#fff3bf', 'Z'), 'class="nw-parla"');
ortu += [0, 1].map(k => g(many(13, () => { const x = Math.round(r() * 1600), y = Math.round(742 + r() * 230); return `<circle cx="${x}" cy="${y}" r="${Math.round(16 + r() * 16)}" fill="url(#nw-pir)"/><circle cx="${x}" cy="${y}" r="3" fill="#d8fff6"/>`; }), k ? 'class="nw-parla"' : '')).join('') + g(IZLER.map(([x, y, d], i) => `<use href="#nw-iz" transform="translate(${x} ${y + (i % 2) * 12})rotate(${d})"/>`).join(''), 'fill="#7ff5e4" opacity=".75"');
ortu += glow(462, 966, 92, 'nw-pir') + g(rect(284, 838, 252, 74, 12, KREM) + path('M430 908L458 944L474 908Z', KREM) + text(410, 870, 25, LACI, 'Mesajın var:') + text(410, 898, 25, '#c94a2e', 'boş ver.'), 'transform="rotate(-3 410 874)"');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 38, '#08203a') + `<circle r="40" fill="none" stroke="${SARI}" stroke-width="8"/>` + ell(0, 0, 23, 26, '#fff') + g(circ(0, 0, 13, '#0d1117'), 'class="goz" data-r="9"'));
ortu += gz(61) + gz(99) + g([1466, 1486].map(x => circ(x * .82 + 226, 906, 6, SARI)).join(''), 'class="nw-goz"');

const butun = defs + body + ortu;
save('noworrynerd', { defs: defs.replace(/<(linearGradient|radialGradient)[\s\S]*?<\/\1>/g, t => butun.includes(`#${/id="([^"]+)"/.exec(t)[1]})`) ? t : ''), css, body, ortu });
