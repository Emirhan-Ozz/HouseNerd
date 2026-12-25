// NoWorryNerd: içine kum dökülüp deniz çizilmiş bir daire. Arkada adanın 18 yerini gösteren dev sıkıntı çarkı döner. Yerlerin çizimi oyunun kendisindendir (oyunlar/noworrynerd/assets/js/yerler.js). Önek: nw-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, star, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
globalThis.localStorage ??= { getItem: () => null, setItem() { } };
const { YER, yerSvg } = await import('../oyunlar/noworrynerd/assets/js/yerler.js'), { esyaSvg } = await import('../oyunlar/noworrynerd/assets/js/esya.js');

const r = rng(18), LACI = '#14304a', KUM = '#f7d795', DENIZ = '#12a59b', MERCAN = '#ff6b4a', SARI = '#ffc933', KREM = '#fffaf0', PEMBE = '#ff9fb2', MAVI = '#3f9be8';
const boya = s => s.replaceAll('wn-', 'nw-').replaceAll('#5fae58', '#12a59b').replaceAll('#93cf7b', '#6fe0cd').replaceAll('#41713f', '#0f7f86').replaceAll('#33502f', '#0c4d55').replaceAll('#e5484d', '#ff9d3b');
const ic = s => s.replace(/<\/?svg[^>]*>/g, '').replaceAll(/ class="[^"]*"/g, '');
const es = (ad, x, y, s = 1, d = 0) => at(x, y, ic(esyaSvg(ad)), { s, r: d });

// ---------- Nerdy: hasır şapka, çiçek kolye, hindistan cevizi ----------
const HASIR = path('M18 40Q80 20 142 40Q140 50 124 47Q80 34 36 47Q20 50 18 40Z', '#f3d58c') + path('M18 40Q80 20 142 40Q141 45 136 47Q80 27 24 47Q19 45 18 40Z', '#ffe9b0') + path('M50 34C50 10 58 2 80 2C102 2 110 10 110 34Q80 25 50 34Z', '#ffe2a0') + path('M96 5C106 10 110 18 110 34L100 31C101 20 100 12 96 5Z', '#e6bd68') + path('M50 34V26Q80 17 110 26V34Q80 25 50 34Z', MERCAN) + line('M60 12Q80 6 100 12M56 20Q80 13 104 20', '#e0b866', 1.6) + [0, 72, 144, 216, 288].map(a => ell(103, 17, 4.6, 7, '#fff', `transform="rotate(${a} 103 25)"`)).join('') + circ(103, 25, 4.4, SARI);
const KOLYE = [[46, 109], [55, 116], [67, 121], [80, 123], [93, 121], [105, 116], [114, 109]].map(([x, y], i) => circ(x, y, 6.4, [MERCAN, '#fff', PEMBE][i % 3]) + circ(x, y, 2.4, SARI)).join('');
const KOKO = path('M-15 -30Q-16 -4 0 -3Q16 -4 15 -30Z', '#8a5a34') + path('M-15 -30Q-15 -21 -13 -16Q0 -10 13 -16Q15 -21 15 -30Z', '#a8713f') + ell(0, -30, 15, 5, '#fff') + ell(0, -30, 11.5, 3.4, '#e6f7f2') + line('M3 -29L10 -52L17 -55', MERCAN, 3) + path('M-20 -46Q-7 -60 6 -46Z', DENIZ) + line('M-7 -47L-4 -30', '#fff', 1.8);
export let KISI = boya(nerdy(HASIR)); const papyon = /<path d="M80 117C73 108[\s\S]*?rx="3\.5"[^>]*>/; if (!papyon.test(KISI)) throw new Error('papyon bulunamadı'); KISI = KISI.replace(papyon, KOLYE).replace('<g class="nw-nefes">', m => m + at(21, 134, KOKO, { r: -8 }));

export const kisiDefs = boya(nerdyDefs);
const defs = kisiDefs + lin('nw-gok', [[0, '#ffd0a0'], [.55, '#ffe7bd'], [1, '#fff4d8']]) + lin('nw-deniz', [[0, '#35c2b4'], [1, '#0f8a8c']]) + lin('nw-kum', [[0, '#ffe9bd'], [1, '#efc67c']]) + rad('nw-isik', [[0, '#fff6d0', .95], [1, '#fff6d0', 0]]) + rad('nw-kenar', [[.6, '#7a2a1a', 0], [1, '#7a2a1a', .34]], .5, .5, .72) + lin('nw-govde', [[0, '#a8713f'], [1, '#7a4a2c']], 'h') + rad('nw-pir', [[0, '#7ff5e4', .95], [1, '#12a59b', 0]]) + rad('nw-ay', [[0, '#fff7cf', .8], [1, '#fff7cf', 0]]) + clip('nw-pen', rect(0, 0, 1600, 1000, 0, '#000'));
const css = `
.nw-nefes{animation:nw-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.nw-kol{animation:nw-selam 3.8s ease-in-out infinite}
.nw-kapak{animation:nw-kirp 5s infinite}
.nw-cark{animation:nw-cark 12s infinite}
.nw-ok{animation:nw-ok 12s infinite}
.nw-dalga{animation:nw-dalga 6s ease-in-out infinite alternate}
.nw-dalga2{animation:nw-dalga 4.6s ease-in-out infinite alternate-reverse}
.nw-yaprak{animation:nw-yaprak 5s ease-in-out infinite alternate}
.nw-gemi{animation:nw-gemi 26s linear infinite}
.nw-sal{animation:nw-sal 3.4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
.nw-yengec{animation:nw-yengec 11s ease-in-out infinite}
.nw-yurur{animation:nw-yurur .4s ease-in-out infinite alternate}
.nw-goz{animation:nw-goz 4.4s ease-in-out infinite}
.nw-parla{animation:nw-parla 3s ease-in-out infinite alternate}
.zil .nw-kol{animation:nw-cal .42s ease-in-out infinite}
.zil .nw-nefes,.zil .nw-sal{animation:nw-zipla .5s ease-in-out infinite}
@keyframes nw-nefes{50%{transform:scale(1.015,.985)}}
@keyframes nw-selam{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(16deg)}80%{transform:rotate(-12deg)}}
@keyframes nw-cal{50%{transform:rotate(-28deg)}}
@keyframes nw-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes nw-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes nw-cark{0%,12%{transform:rotate(0);animation-timing-function:cubic-bezier(.3,.05,.1,1)}52%,62%{transform:rotate(760deg);animation-timing-function:cubic-bezier(.3,.05,.1,1)}96%,100%{transform:rotate(1440deg)}}
@keyframes nw-ok{0%,12%,52%,62%,96%,100%{transform:rotate(0)}16%,24%,32%,66%,74%,82%{transform:rotate(-16deg)}20%,28%,38%,70%,78%,88%{transform:rotate(-5deg)}}
@keyframes nw-dalga{from{transform:translateX(-40px)}to{transform:translateX(40px)}}
@keyframes nw-yaprak{from{transform:rotate(-2.4deg)}to{transform:rotate(2.6deg)}}
@keyframes nw-gemi{from{transform:translateX(-260px)}to{transform:translateX(1760px)}}
@keyframes nw-sal{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes nw-yengec{0%,12%{transform:translateX(0)}42%,58%{transform:translateX(-250px)}90%,100%{transform:translateX(0)}}
@keyframes nw-yurur{to{transform:translateY(-6px) rotate(3deg)}}
@keyframes nw-goz{0%,90%,100%{opacity:1}94%{opacity:0}}
@keyframes nw-parla{from{opacity:.45}to{opacity:1}}
@media(prefers-reduced-motion:reduce){[class^=nw-]{animation:none!important}}`;

// ---------- gök, güneş ışınları, bulutlar, deniz ----------
const CX = 800, CY = 330, CR = 262;
let body = rect(0, 0, 1600, 1000, 0, 'url(#nw-gok)') + g(many(18, i => { const a = i * 20 * Math.PI / 180, b = a + .17; return path(`M${CX} ${CY}L${n(CX + Math.cos(a) * 1200)} ${n(CY + Math.sin(a) * 1200)}L${n(CX + Math.cos(b) * 1200)} ${n(CY + Math.sin(b) * 1200)}Z`, '#ffb25a'); }), 'opacity=".34" clip-path="url(#nw-pen)"') + glow(CX, CY, 560, 'nw-isik');
const bulut = (x, y, s, o = .9) => at(x, y, g(circ(-34, 0, 24, '#fff') + circ(-6, -16, 32, '#fff') + circ(30, -4, 26, '#fff') + rect(-56, -2, 110, 25, 12, '#fff'), `opacity="${o}"`), { s });
body += bulut(190, 150, 1.5) + bulut(1420, 120, 1.8) + bulut(430, 70, .9, .7) + bulut(1200, 230, .8, .7);
const dalga = (y, c, g2, b, kay, s = '') => { let d = `M-80 1000V${y}`; for (let x = -80 - kay; x < 1760; x += b) d += `Q${n(x + b / 2)} ${y - g2} ${x + b} ${y}T${n(x + b * 2)} ${y}`.replace(/T.*$/, ''); return path(d + 'V1000Z', c, s); };
body += rect(0, 520, 1600, 300, 0, 'url(#nw-deniz)') + `<g class="nw-gemi"><g transform="translate(0 512)">${path('M-70 0H70L48 32H-48Z', MERCAN) + path('M-70 0H70L64 10H-64Z', '#fff') + line('M0 0V-108', '#7a4a2c', 6) + path('M6 -104Q66 -60 60 -12H6Z', '#fff') + path('M-6 -86Q-50 -46 -48 -12H-6Z', SARI)}</g></g>`;
body += g(dalga(548, '#22b3a7', 9, 74, 0), 'class="nw-dalga"') + g(dalga(588, '#169f9b', 11, 92, 30), 'class="nw-dalga2"') + g(dalga(634, '#0f8f90', 12, 110, 12), 'class="nw-dalga"') + many(14, i => line(`M${60 + i * 112} ${612 + (i * 37) % 60}q14 -8 28 0`, '#b9f2e6', 4, 'opacity=".6"'));
// kum
body += path('M0 716C230 668 420 700 640 706C930 716 1160 660 1600 700V1000H0Z', '#fff', 'opacity=".75"') + path('M0 734C230 686 420 716 640 722C930 732 1160 676 1600 718V1000H0Z', 'url(#nw-kum)') + many(60, () => circ(r() * 1600, 770 + r() * 220, 1.6 + r() * 2.8, r() < .5 ? '#d9a95c' : '#fff6dc', 'opacity=".7"')) + many(7, i => line(`M${80 + i * 230} ${800 + (i * 53) % 150}q40 -14 86 0`, '#dfb065', 5, 'opacity=".45"'));

// ---------- palmiyeler ----------
const palm = (x, y, s, yon, gec) => at(x, y, path('M-22 0C-30 -140 -8 -280 60 -400L88 -392C36 -270 18 -140 26 0Z', 'url(#nw-govde)') + many(9, i => line(`M${n(-23 + i * i * .85)} ${-22 - i * 42}q24 12 46 -2`, '#5e3820', 5, 'opacity=".55"')) + at(74, -398, `<g class="nw-yaprak" style="animation-delay:-${gec}s">` + [[-168, 210], [-128, 180], [-62, 190], [-18, 214], [20, 180], [158, 176]].map(([a, u], i) => g(path(`M0 0Q${n(u * .5)} -52 ${u} 26Q${n(u * .5)} 6 0 12Z`, ['#2f8f4e', '#3fae5e'][i % 2]) + line(`M4 2Q${n(u * .5)} -26 ${n(u * .9)} 16`, '#8fdc8f', 3.4, 'opacity=".6"'), `transform="rotate(${a})${Math.abs(a) > 90 ? ' scale(1 -1)' : ''}"`)).join('') + '</g>' + circ(-14, 16, 19, '#7a4a2c') + circ(18, 22, 19, '#8a5a34') + circ(-19, 10, 5, '#c98a4b') + circ(12, 15, 5, '#c98a4b')), { s: [s * yon, s] });
body += shadow(150, 846, 130, 16, .22) + palm(150, 846, 1.28, 1, 0) + shadow(1470, 836, 120, 16, .22) + palm(1470, 836, 1.18, -1, 2);

// ---------- dev çark ----------
const ids = Object.keys(YER), a = 360 / ids.length, nk = (d, q) => { const z = (d - 90) * Math.PI / 180; return `${n(Math.cos(z) * q)} ${n(Math.sin(z) * q)}`; }, DR = [MERCAN, SARI, DENIZ, KREM, MAVI, PEMBE];
const dilim = ids.map((id, i) => path(`M0 0L${nk(i * a - a / 2, 226)}A226 226 0 0 1 ${nk(i * a + a / 2, 226)}Z`, DR[i % 6]) + `<g transform="rotate(${n(i * a)}) translate(0 -180) scale(.4) translate(0 11)">${ic(yerSvg(id))}</g>`).join('');
body += line(`M${CX - 60} ${CY + 60}L${CX - 210} 772M${CX + 60} ${CY + 60}L${CX + 210} 772`, '#5e3820', 38) + line(`M${CX - 64} ${CY + 60}L${CX - 214} 768M${CX + 56} ${CY + 60}L${CX + 206} 768`, '#a8713f', 24) + ell(CX - 214, 776, 46, 13, '#e3b767') + ell(CX + 214, 776, 46, 13, '#e3b767');
body += circ(CX + 8, CY + 14, CR, '#7a2a1a', 'opacity=".22"') + circ(CX, CY, CR, LACI) + circ(CX, CY, CR - 9, 'none', `stroke="${SARI}" stroke-width="5"`) + many(18, i => { const z = (i * 20 + 10) * Math.PI / 180; return circ(CX + Math.cos(z) * (CR - 20), CY + Math.sin(z) * (CR - 20), 7.5, i % 2 ? '#fff' : SARI, i % 2 ? 'class="nw-parla"' : ''); }) + at(CX, CY, `<g class="nw-cark">${dilim}${circ(0, 0, 226, 'none', `stroke="${LACI}" stroke-width="6"`)}</g>` + circ(0, 0, 56, LACI) + circ(0, 0, 46, SARI) + ell(-14, -18, 15, 9, '#fff', 'opacity=".6" transform="rotate(-30 -14 -18)"') + [-1, 1].map(s => circ(s * 17, 0, 13, '#fff', `stroke="${LACI}" stroke-width="4.5"`) + g(circ(s * 17, 0, 6.4, LACI), 'class="goz" data-r="4"')).join('') + line('M-4 -1q4 -4 8 0M-11 24q11 8 22 0', LACI, 4.5)) + `<g transform="translate(${CX} ${CY - CR - 6})"><g class="nw-ok">${path('M-26 -26H26L0 44Z', LACI) + path('M-18 -21H18L0 30Z', MERCAN) + circ(0, -14, 9, '#fff')}</g></g>`;

// ---------- sol: şezlongda kedi değil karpuz, sağ: çay ocağı ve tabela ----------
body += shadow(322, 926, 180, 15, .24) + line('M196 860L170 922M300 868L286 924M430 868L446 924', '#7a4a2c', 15) + path('M150 716L196 868H470', 'none', `stroke="${KREM}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"`) + many(7, i => line(i < 3 ? `M${n(161 + i * 13)} ${730 + i * 42}l5 18` : `M${n(236 + (i - 3) * 62)} 868h26`, MERCAN, 26, 'style="stroke-linecap:butt"')) + `<g class="nw-sal">${es('limon', 330, 820, 1.05, -8)}</g>` + g(circ(306, 816, 21, LACI) + circ(354, 816, 21, LACI) + line('M322 812h16M286 812l-10 -6M374 812l10 -6', LACI, 6) + line('M296 808l10 -8M344 808l10 -8', '#fff', 4, 'opacity=".7"'), 'class="nw-sal"');
body += `<g transform="translate(1262 868)">${line('M0 44V-196', '#7a4a2c', 20) + line('M-5 40V-190', '#c98a4b', 6, 'opacity=".7"') + [['Ada', 1, MERCAN, -168], ['Çay', -1, DENIZ, -106], ['Şezlong', 1, SARI, -44]].map(([t, y, c, yy], i) => g(path(`M${-88 * y} -26H${70 * y}L${100 * y} 0L${70 * y} 26H${-88 * y}Z`, dark(c, .25), 'transform="translate(0 6)"') + path(`M${-88 * y} -26H${70 * y}L${100 * y} 0L${70 * y} 26H${-88 * y}Z`, c) + text(-4 * y, 10, 30, i === 2 ? LACI : '#fff', t), `transform="translate(0 ${yy}) rotate(${[-4, 3, -2][i]})"`)).join('')}</g>` + ell(1262, 914, 60, 13, '#e3b767');
// yengeç bir o yana bir bu yana
body += `<g transform="translate(1150 956)"><g class="nw-yengec">${shadow(0, 26, 48, 7, .22)}<g class="nw-yurur">${es('yengec', 0, 0, .9)}</g></g></g>`;
// kum kalesi, deniz yıldızı, top, şişedeki mektup
body += shadow(1476, 944, 116, 13, .22) + path('M1376 940V856H1400V840H1424V856H1448V820H1466V806H1486V820H1504V856H1528V840H1552V856H1576V940Z', '#e3b25f') + path('M1376 940V856H1390V940ZM1448 940V820H1460V940Z', '#fff0c4', 'opacity=".7"') + path('M1458 940V906a18 18 0 0 1 36 0V940Z', '#a9742f') + line('M1476 806V758', '#7a4a2c', 5) + path('M1478 758L1522 772L1478 788Z', MERCAN) + path(star(560, 944, 27, .5), MERCAN) + circ(560, 944, 7, '#ffd0a0') + es('sise', 98, 934, .95, -24);
body += `<g class="nw-sal">${circ(1058, 846, 42, KREM) + path('M1058 804A42 42 0 0 1 1096 828Q1074 838 1058 846Q1050 822 1058 804ZM1020 864A42 42 0 0 1 1022 824Q1042 832 1058 846Q1040 860 1020 864ZM1058 846Q1078 858 1088 875A42 42 0 0 1 1050 887Q1050 866 1058 846Z', MERCAN) + ell(1042, 822, 11, 7, '#fff', 'opacity=".9" transform="rotate(-30 1042 822)"')}</g>`;

// ---------- Nerdy, hasırın üstünde ----------
const NX = 800, NY = 902, NS = 2.42;
body += path('M560 916L620 876H980L1040 916L1002 958H598Z', '#d24a2e') + path('M560 910L620 870H980L1040 910L1002 952H598Z', KREM) + many(6, i => path(`M${n(612 + i * 66)} 870h30L${n(596 + i * 72 + (i - 2.5) * 6)} 952h-34Z`, [MERCAN, SARI, DENIZ][i % 3])) + many(20, i => line(`M${n(602 + i * 21)} 953v13`, '#fff', 4));
body += at(NX, NY, g(KISI, `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' });
// apartman dairesi olduğunu hatırlatan duvar: üstte tavan süpürgeliği, sağda boya rulosu
body += rect(0, 0, 1600, 22, 0, KREM) + rect(0, 20, 1600, 7, 0, '#e9cfa0') + rect(0, 0, 1600, 1000, 0, 'url(#nw-kenar)');

// ---------- ışık kapanınca: deniz parlar, çark ay olur, şişedeki not okunur ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#061a33', 'opacity=".87"') + many(46, () => circ(r() * 1600, 40 + r() * 440, 1.4 + r() * 2.8, '#fff', `opacity="${n(.35 + r() * .65)}"`));
ortu += glow(CX, CY, 420, 'nw-ay', 'opacity=".55"') + circ(CX, CY, CR - 4, '#fff3bf') + [[-90, -70, 42], [70, -110, 26], [110, 40, 50], [-40, 90, 34], [-130, 60, 20], [20, -30, 18]].map(([x, y, q]) => circ(CX + x, CY + y, q, '#ecd78c', 'opacity=".75"')).join('') + [-1, 1].map(s => circ(CX + s * 62, CY - 6, 48, 'none', `stroke="${LACI}" stroke-width="11"`) + line(`M${CX + s * 62 - 24} ${CY - 2}q24 16 48 0`, LACI, 9)).join('') + line(`M${CX - 14} ${CY - 10}q14 -11 28 0M${CX - 26} ${CY + 82}q26 18 52 0`, LACI, 9) + g(text(CX + 226, CY - 176, 44, '#fff3bf', 'z') + text(CX + 262, CY - 222, 60, '#fff3bf', 'Z') + text(CX + 312, CY - 258, 76, '#fff3bf', 'Z'), 'class="nw-parla"');
ortu += [[548, 9, 74, .3], [588, 11, 92, .45], [634, 12, 110, .6]].map(([y, h, b, o], i) => { let d = `M${-80 - i * 20} ${y}`; for (let x = -80 - i * 20; x < 1700; x += b) d += `q${b / 2} ${-h} ${b} 0`; return line(d, '#7ff5e4', 5, `opacity="${o}" class="${i % 2 ? 'nw-dalga2' : 'nw-dalga'}"`); }).join('') + many(34, i => { const x = r() * 1600, y = 730 + r() * 240; return glow(x, y, 15 + r() * 15, 'nw-pir', i % 2 ? 'class="nw-parla"' : '') + circ(x, y, 3, '#d8fff6'); });
ortu += glow(98, 934, 90, 'nw-pir') + g(rect(150, 852, 252, 74, 12, KREM) + path('M156 900L112 922L160 918Z', KREM) + text(276, 884, 25, LACI, 'Mesajın var:') + text(276, 912, 25, '#c94a2e', 'boş ver.'), 'transform="rotate(-3 276 890)"');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 38, '#08203a') + `<circle r="40" fill="none" stroke="${SARI}" stroke-width="8"/>` + ell(0, 0, 23, 26, '#fff') + g(circ(0, 0, 13, '#0d1117'), 'class="goz" data-r="9"'));
ortu += gz(61) + gz(99) + [1466, 1486].map(x => circ(x, 918, 6.5, SARI, 'class="nw-goz"')).join('');

save('noworrynerd', { defs, css, body, ortu });
