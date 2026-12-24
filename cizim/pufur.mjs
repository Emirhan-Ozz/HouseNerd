// Püfür: Patiska'nın gece çamaşırlığı. Önek: pf-
import { save, rng, many, n, rect, circ, ell, path, line as hat, text, g, at, poly, star, lin, rad, clip, glow, shadow, dark, lite, mix, slab } from './lib.mjs';

/** lib'deki line, ama ek öznitelik linecap/linejoin'i ezebilir (aynı öznitelik iki kez yazılmaz) */
const line = (d, c, w, x2 = '') => ['stroke-linecap', 'stroke-linejoin'].reduce((s, a) => x2.includes(a) ? s.replace(` ${a}="round"`, '') : s, hat(d, c, w, x2));

const r = rng(21);
const GECE = '#1B1F4B', BEZ = '#F6F1E4', MERCAN = '#FF7A66', NANE = '#8FD6C8', AMPUL = '#FFD98A', AHSAP = '#6a4568';

let defs = lin('pf-duvar', [[0, '#2a2460'], [1, '#40357f']]) + lin('pf-gok', [[0, '#11143a'], [.4, '#232c74'], [.75, '#4a55ab'], [1, '#8a83cf']])
  + lin('pf-zemin', [[0, '#4b2f55'], [1, '#8a5a70']]) + lin('pf-kiris', [[0, lite(AHSAP, .14)], [1, dark(AHSAP, .35)]]) + lin('pf-kirisH', [[0, dark(AHSAP, .35)], [.35, lite(AHSAP, .12)], [1, dark(AHSAP, .3)]], 'h')
  + rad('pf-ay', [[0, '#fffdf2'], [.7, '#fff3cf'], [1, '#f7e3ae']], .4, .36, .75) + rad('pf-ayh', [[0, '#dfe6ff', .75], [.35, '#b9c6ff', .32], [1, '#9fb0ff', 0]]) + rad('pf-ayic', [[0, '#fffdf0', .95], [.62, '#fff8dc', .7], [1, '#fff3cf', 0]])
  + rad('pf-sicak', [[0, '#ffe9b4', .85], [.3, '#FFD98A', .36], [1, '#FFB45e', 0]]) + rad('pf-ampul', [[0, '#fffbe8'], [.6, '#ffe7a6'], [1, '#ffc65c']])
  + lin('pf-golge', [[0, '#3b3fb0', 0], [.5, '#3b3fb0', .04], [1, '#3b3fb0', .3]]) + rad('pf-kose', [[.55, '#070720', 0], [1, '#070720', .62]], .5, .48, .72)
  + lin('pf-kivrim', [[0, '#4348b8', 0], [.08, '#4348b8', .22], [.16, '#fff', .5], [.24, '#4348b8', 0], [.36, '#4348b8', .18], [.44, '#fff', .42], [.52, '#4348b8', 0], [.62, '#4348b8', .22], [.7, '#fff', .5], [.78, '#4348b8', 0], [.88, '#4348b8', .16], [.95, '#fff', .35], [1, '#fff', 0]], 'h')
  + lin('pf-beden', [[0, '#ffffff'], [.55, BEZ], [1, '#c4c3e2']]) + lin('pf-bsol', [[0, '#8f93d6', .55], [.22, '#8f93d6', 0], [.8, '#FFD98A', 0], [1, '#ffbf70', .5]], 'h')
  + lin('pf-emaye', [[0, dark(NANE, .38)], [.22, lite(NANE, .25)], [.5, NANE], [1, dark(NANE, .45)]], 'h') + lin('pf-merdane', [[0, '#fffaf0'], [.5, '#f0e4cc'], [1, '#a7909a']])
  + lin('pf-hasir', [[0, '#8d5f3f'], [.3, '#d9a766'], [.65, '#c48d4f'], [1, '#744a35']], 'h') + rad('pf-kabar', [[0, '#fff', .05], [.7, '#dff6ff', .16], [.92, '#fff', .55], [1, '#fff', .15]])
  + lin('pf-isin', [[0, '#cfd8ff', .34], [1, '#cfd8ff', 0]]) + rad('pf-hayalet', [[0, '#d8fff4', .8], [1, '#8FD6C8', 0]])
  + clip('pf-acik', path('M196 652V330L420 106H1180L1404 330V652Z', '#fff')) + clip('pf-acik2', path('M213 645V338L428 123H1172L1387 338V645Z', '#fff')) + clip('pf-gk', ell(0, 0, 41, 47, '#fff'));

const css = `
.pf-car{animation:pf-dalga 5.2s ease-in-out infinite;transform-origin:0 0}
.pf-kat{animation:pf-kat 5.2s ease-in-out infinite}
.pf-gizli{animation:pf-gizli 8s infinite -1s}
.pf-kirp{animation:pf-kirp 8s infinite -1s;transform-box:fill-box;transform-origin:center}
.pf-ayak{animation:pf-ayak 1.7s ease-in-out infinite alternate;transform-origin:0 0}
.pf-suz{animation:pf-suz 4.2s ease-in-out infinite}
.pf-dg{animation:pf-dg 4.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.pf-etek{animation:pf-etek 2.6s ease-in-out infinite alternate;transform-origin:0 -200px}
.pf-kol{animation:pf-selam 4.6s ease-in-out infinite;transform-origin:0 0}
.pf-corap{animation:pf-sallan 2.3s ease-in-out infinite alternate;transform-origin:0 0}
.pf-kapak{animation:pf-kapak 5.4s infinite}
.pf-saskin{opacity:0}
.pf-kopuk{animation:pf-kopuk 7s linear infinite}
.pf-ampul{animation:pf-ampulsal 6s ease-in-out infinite alternate;transform-origin:0 0}
.pf-yil{animation:pf-yil 3.6s ease-in-out infinite alternate}
.pf-buhar{animation:pf-buhar 4s ease-in-out infinite}
.pf-uyku{animation:pf-uyku 4.5s ease-in-out infinite}
.pf-krank{animation:pf-krank 7s ease-in-out infinite;transform-origin:0 0}
.pf-yarasa{animation:pf-sallan 4s ease-in-out infinite alternate;transform-origin:0 0}
.zil .pf-suz{animation:pf-firla 3s ease-out 1,pf-suz 4.2s ease-in-out 3s infinite}
.zil .pf-titre{animation:pf-titre .09s linear infinite alternate}
.zil .pf-kol{animation:pf-cirp .16s ease-in-out infinite alternate}
.zil .pf-car{animation-duration:1.3s}
.zil .pf-saskin{opacity:1}
.zil .pf-sakin{opacity:0}
@keyframes pf-dalga{0%,100%{transform:skewX(1deg)}30%{transform:skewX(8deg) scaleY(.965)}55%{transform:skewX(-2.500deg)}78%{transform:skewX(3deg) scaleY(.99)}}
@keyframes pf-kat{0%,100%{transform:translateX(-46px)}40%{transform:translateX(0)}70%{transform:translateX(-30px)}}
@keyframes pf-gizli{0%,44%{opacity:1}48%,94%{opacity:0}98%,100%{opacity:1}}
@keyframes pf-kirp{0%,20%,26%,100%{transform:scaleY(1)}23%{transform:scaleY(.06)}}
@keyframes pf-ayak{from{transform:rotate(-10deg)}to{transform:rotate(13deg)}}
@keyframes pf-suz{0%,100%{transform:translateY(0)}50%{transform:translateY(-16px)}}
@keyframes pf-dg{0%,100%{transform:scale(1)}50%{transform:scale(.88)}}
@keyframes pf-etek{from{transform:skewX(-2deg)}to{transform:skewX(2.500deg)}}
@keyframes pf-selam{0%,55%,100%{transform:rotate(0)}65%,85%{transform:rotate(-20deg)}75%,92%{transform:rotate(10deg)}}
@keyframes pf-cirp{from{transform:rotate(-34deg)}to{transform:rotate(16deg)}}
@keyframes pf-sallan{from{transform:rotate(-6deg)}to{transform:rotate(7deg)}}
@keyframes pf-kapak{0%,93%,100%{transform:translateY(0)}96.500%{transform:translateY(98px)}}
@keyframes pf-kopuk{0%{transform:translate(0,30px) scale(.4);opacity:0}15%{opacity:1}80%{opacity:.9}100%{transform:translate(70px,-420px) scale(1.15);opacity:0}}
@keyframes pf-ampulsal{from{transform:rotate(-2.500deg)}to{transform:rotate(2.500deg)}}
@keyframes pf-yil{from{opacity:.35}to{opacity:1}}
@keyframes pf-buhar{0%{transform:translateY(12px);opacity:0}40%{opacity:.6}100%{transform:translateY(-46px);opacity:0}}
@keyframes pf-uyku{0%{transform:translate(0,8px);opacity:0}40%{opacity:1}100%{transform:translate(16px,-44px);opacity:0}}
@keyframes pf-krank{0%,20%{transform:rotate(0)}70%,100%{transform:rotate(360deg)}}
@keyframes pf-firla{0%{transform:translateY(0)}12%{transform:translateY(-118px)}70%{transform:translateY(-104px)}84%{transform:translateY(8px)}100%{transform:translateY(0)}}
@keyframes pf-titre{from{transform:translateX(-5px) rotate(-.8deg)}to{transform:translateX(5px) rotate(.8deg)}}
@media(prefers-reduced-motion:reduce){[class^=pf-]{animation:none!important}.pf-kopuk,.pf-buhar{opacity:.7}}`;

/** Tahta mandal, yandan: kıskaç ucu (0,18), sap yukarı doğru çatallanır */
const mandal = (x, y, s = 1, rot = 0, c = MERCAN, x2 = '') => at(x, y, path('M1 21H-7Q-12 20 -12 14V-7L-20 -43Q-20 -50 -14 -51L-9 -52Q-3 -52 -2 -46L4 -14Z', dark(c, .24)) + path('M-1 21H7Q12 20 12 14V-7L20 -43Q20 -50 14 -51L9 -52Q3 -52 2 -46L-4 -14Z', c)
  + line('M14 -45L7 -19M6 0V13', lite(c, .6), 3, 'opacity=".8"') + circ(0, -9, 8, '#8b90ba') + circ(0, -10, 6.5, '#e3e6f6') + circ(0, -10, 2.6, '#8b90ba'), { s, r: rot, x2 });

/** Çizgili çorap: (0,0) lastiğin ortası */
const corap = (s = 1, rot = 0) => at(0, 0, path('M-15 0H15V44Q15 52 24 58L40 68Q48 76 40 86Q32 92 20 86L-6 72Q-15 66 -15 54Z', '#fff3df') + path('M-15 12H15V22H-15ZM-15 32H15V42H-15ZM-15 52Q-2 54 16 50Q18 54 24 58L20 64Q0 66 -13 62Q-15 58 -15 52Z', MERCAN) + path('M29 61L40 68Q48 76 40 86Q34 90 27 88Q22 74 29 61Z', NANE) + rect(-17, -4, 34, 10, 4, NANE) + path('M-15 6H-7V60L-6 72Q-15 66 -15 54Z', '#2b2f78', 'opacity=".18"'), { s, r: rot });

/** Çok sayıda noktayı tek yolda çiz (dosya küçülür) */
const nokta = (list, q, c, x2 = '') => line(list.map(p => `M${n(p[0])} ${n(p[1])}h0`).join(''), c, q * 2, x2);
const dizi = (k, f) => Array.from({ length: k }, (_, i) => f(i));

// ---------- duvar: dikey lambri ----------
let body = rect(0, 0, 1600, 1000, 0, 'url(#pf-duvar)');
body += many(26, i => { const x = i * 64 - 20, q = r(); return rect(x, 0, 62, 830, 0, q > .5 ? '#fff' : '#000', `opacity="${n(.02 + q * .04)}"`) + (q > .55 ? ell(x + 20 + q * 20, 300 + q * 420, 5, 9, '#15123f', 'opacity=".35"') : ''); });

body += line(dizi(26, i => `M${i * 64 + 43} 0V826`).join(''), '#15123f', 4, 'opacity=".55"');

// ---------- açıklık: gökyüzü, dolunay, çatılar ----------
const AX = 640, AY = 236, AR = 142;
let gok = rect(180, 90, 1240, 580, 0, 'url(#pf-gok)');
gok += many(46, i => circ(210 + r() * 1180, 112 + r() * 330, 1.2 + r() * 1.8, '#fff', r() > .6 ? `class="pf-yil" style="animation-delay:-${n(r() * 3)}s"` : `opacity="${n(.35 + r() * .5)}"`)) + many(5, i => path(star([330, 940, 1010, 1236, 455][i], [260, 150, 190, 176, 140][i], [9, 11, 7, 10, 8][i], .28, 4), '#fff6d8', `class="pf-yil" style="animation-delay:-${i * .7}s"`));
gok += glow(AX, AY, 430, 'pf-ayh') + circ(AX, AY, AR, 'url(#pf-ay)') + g(circ(AX - 50, AY - 44, 24, '#ecd49b') + circ(AX + 38, AY - 74, 15, '#ecd49b') + circ(AX + 66, AY + 2, 30, '#ecd49b') + circ(AX - 74, AY + 34, 13, '#ecd49b') + circ(AX - 6, AY - 14, 9, '#ecd49b'), 'opacity=".55"');
// uzak tepe ve iki sıra çatı
gok += path('M180 560Q360 470 560 520T960 505T1420 480V670H180Z', '#5560b8', 'opacity=".75"');
const ev = (x, w, h, c, dam) => { const y = 664 - h; return rect(x, y, w, h + 6, 2, c) + (dam ? path(`M${x - 8} ${y + 2}L${x + w / 2} ${y - w * .42}L${x + w + 8} ${y + 2}Z`, dark(c, .25)) + line(`M${x - 6} ${y}L${n(x + w / 2)} ${n(y - w * .42)}`, '#aab4ff', 2.4, 'opacity=".55"') : rect(x - 5, y - 6, w + 10, 9, 3, dark(c, .25)) + line(`M${x - 3} ${y - 5}H${x + w + 3}`, '#aab4ff', 2, 'opacity=".5"'))
  + [1, 0].map(yanik => path(dizi(Math.floor(w / 26) * 2, k => { const t = Math.floor(w / 26); return (k * 7 + x * 3) % 5 < 3 === !!yanik ? `M${x + 9 + (k % t) * 25} ${y + 14 + Math.floor(k / t) * 30}h12v17h-12z` : ''; }).join('') || 'M0 0', yanik ? AMPUL : dark(c, .4))).join(''); };
gok += g([[190, 90, 120, 1], [296, 70, 96, 0], [470, 84, 128, 1], [690, 110, 118, 0], [880, 78, 140, 1], [1120, 96, 116, 0], [1300, 110, 130, 1]].map(e => ev(e[0], e[1], e[2], '#3a4497', e[3])).join(''));
// kubbe ve minare, Galata'ya benzeyen kule
gok += path('M560 664V584Q560 540 612 526Q664 540 664 584V664Z', '#30388a') + path('M609 528V508h6v20Z', '#30388a') + rect(676, 470, 13, 194, 2, '#30388a') + path('M674 472L682.500 438L691 472Z', '#30388a') + rect(671, 506, 23, 7, 2, '#30388a')
  + rect(1010, 512, 62, 152, 3, '#30388a') + rect(1002, 506, 78, 12, 4, '#3f4aa3') + path('M1006 508L1041 440L1076 508Z', '#262d72') + line('M1008 506L1041 441', '#aab4ff', 2.4, 'opacity=".5"') + many(3, i => rect(1020 + i * 17, 528, 9, 15, 4, AMPUL, 'opacity=".9"'));
gok += g([[176, 130, 70, 0], [330, 116, 78, 1], [452, 96, 60, 0], [730, 140, 58, 1], [900, 90, 72, 0], [1066, 128, 74, 1], [1216, 96, 56, 0], [1330, 110, 84, 0]].map(e => ev(e[0], e[1], e[2], '#232a6b', e[3])).join(''));
gok += line('M230 588V546M212 552H248M218 562H242M1262 602V556M1244 562H1280M1250 572H1274', '#1a2056', 4) + rect(1368, 552, 40, 26, 10, '#1a2056') + rect(500, 582, 16, 20, 2, '#1a2056') + rect(948, 570, 15, 24, 2, '#1a2056');
body += g(gok, 'clip-path="url(#pf-acik)"');
// kasa: kalın ahşap çerçeve
body += line('M196 652V330L420 106H1180L1404 330V652', '#1c1540', 40, 'stroke-linejoin="miter"') + line('M196 652V330L420 106H1180L1404 330V652', '#7d5478', 28, 'stroke-linejoin="miter"') + line('M187 652V326L416 97H1184L1413 326V652', '#b583a0', 4, 'opacity=".75"') + line('M207 652V335L425 117H1175L1393 335V652', '#241a4a', 5, 'opacity=".6"');

// ---------- eğik tavan ve kirişler ----------
const egim = many(7, i => line(`M${-20 + i * 62} -10L-10 ${-20 + i * 62}`, '#171243', 4, 'opacity=".7"'));
body += path('M0 0H372L0 372Z', '#241c52') + egim + g(path('M0 0H372L0 372Z', '#241c52') + egim, 'transform="translate(1600 0) scale(-1 1)"');
body += rect(300, -10, 1000, 74, 0, '#241c52') + many(12, i => rect(330 + i * 84, -10, 4, 74, 0, '#171243', 'opacity=".7"'));
const capraz = line('M392 -20L-20 392', '#1a1340', 52, 'stroke-linecap="butt"') + line('M392 -20L-20 392', '#74496e', 40, 'stroke-linecap="butt"') + line('M380 -26L-26 380', '#a87796', 4, 'opacity=".7"') + line('M330 60L300 90M210 178L176 212M96 300L70 326', '#4a2d52', 4, 'opacity=".6"');
body += rect(290, 44, 1020, 34, 0, '#1a1340') + rect(290, 40, 1020, 32, 0, 'url(#pf-kiris)') + rect(290, 41, 1020, 4, 0, '#c79ab2', 'opacity=".6"') + line('M420 58h80M610 52h120M880 60h70M1050 54h110', '#4a2d52', 3, 'opacity=".5"');
body += capraz + g(capraz, 'transform="translate(1600 0) scale(-1 1)"');
// örümcek ağı, sol köşede; kiriş altında mandalla asılmış uyuyan yarasa
body += g(line('M268 74L300 156M268 74L346 130M268 74L360 86M288 124Q312 118 326 116Q336 98 340 84M280 102Q296 98 306 100Q312 90 314 80', '#dfe3ff', 2), 'opacity=".5"');
body += at(948, 70, g(mandal(0, 4, .66, 180, MERCAN) + path('M-12 16Q-34 34 -30 66Q-24 88 0 92Q24 88 30 66Q34 34 12 16Q0 24 -12 16Z', '#7a68c4') + path('M-12 16Q-34 34 -30 66Q-26 84 -6 91Q-22 60 -2 20Q-8 20 -12 16Z', '#5d4ca6') + path('M12 16Q34 34 30 66Q26 84 6 91Q14 60 2 20Q8 20 12 16Z', '#8f7fd6') + line('M-18 34Q-20 56 -12 78M18 34Q20 56 12 78', '#4a3b8c', 2.4, 'opacity=".7"')
  + path('M-17 92L-21 116L-5 107ZM17 92L21 116L5 107Z', '#5d4ca6') + ell(0, 93, 19, 16, '#8f7fd6') + line('M-11 91q4 -5 8 0M3 91q4 -5 8 0', '#1B1F4B', 3) + path('M-3 82l2 -5l2 5Z', '#fff') + ell(-13, 87, 4, 3, MERCAN, 'opacity=".7"') + ell(13, 87, 4, 3, MERCAN, 'opacity=".7"'), 'class="pf-yarasa"'));

// ---------- eşik ve alt duvar ----------
body += rect(0, 690, 1600, 140, 0, '#241c52', 'opacity=".55"');
body += rect(150, 676, 1300, 16, 0, '#0e0b2c', 'opacity=".45"') + slab(156, 646, 1288, 34, 8, '#8d6287') + rect(170, 649, 1260, 4, 2, '#e8c4d6', 'opacity=".6"');
// eşikte saksılar
const saksi = (x, y, c, bitki) => at(x, y, bitki + path('M-26 -40H26L20 0H-20Z', dark(c, .25)) + path('M-26 -40H10L6 0H-20Z', c) + rect(-30, -48, 60, 14, 5, lite(c, .12)) + rect(-26, -46, 40, 3, 1.5, '#fff', 'opacity=".5"'));
body += saksi(508, 648, '#c8604f', many(13, i => circ(-26 + (i % 5) * 13 + (i > 9 ? 6 : 0), -58 - Math.floor(i / 5) * 15 - (i % 2) * 5, 12, i % 3 ? '#3f9a7e' : '#57b795')) + circ(-12, -88, 5, '#9fe5c4') + circ(12, -76, 5, '#9fe5c4'))
  + saksi(1066, 648, '#5a78c9', line('M0 -44C-4 -70 -22 -76 -30 -92M0 -44C4 -76 18 -84 22 -104M0 -44C0 -70 2 -80 -4 -112', '#3f9a7e', 5) + many(3, i => circ([-31, 23, -4][i], [-94, -107, -116][i], 12, MERCAN) + circ([-31, 23, -4][i], [-94, -107, -116][i], 5, AMPUL)));

// ---------- ip ve yedi çarşaf ----------
const ipY = x => 196 + 34 * (1 - ((x - 800) / 610) ** 2);
body += line(`M190 ${n(ipY(190))}Q800 ${n(ipY(190) + 68)} 1410 ${n(ipY(1410))}`, '#14113a', 8, 'opacity=".5" transform="translate(0 5)"') + line(`M190 ${n(ipY(190))}Q800 ${n(ipY(190) + 68)} 1410 ${n(ipY(1410))}`, '#f3e3c2', 5);
const makara = x => circ(x, 196, 21, '#2a1f4c') + circ(x, 194, 19, '#e3b25a') + circ(x, 194, 10, '#a8742f') + circ(x, 194, 4, '#fff1c8') + line(`M${x - 12} 184A15 15 0 0 1 ${x + 2} 179`, '#fff', 3, 'opacity=".7"');
body += makara(190) + makara(1410);

const cicekler = (list, c) => nokta(list.flatMap(([x, y]) => dizi(5, i => [x + Math.cos(i * 1.2566) * 8, y + Math.sin(i * 1.2566) * 8])), 6, c) + nokta(list, 5, AMPUL);
const CARSAF = [
  { w: 132, h: 268, c: '#fffaf0', b: 14, d: (w, h) => rect(-30, h - 44, w + 90, 8, 0, '#8ea2e8', 'opacity=".8"') + rect(-30, h - 30, w + 90, 4, 0, '#8ea2e8', 'opacity=".8"') },
  { w: 136, h: 250, c: '#eafaf3', b: 18, d: (w, h) => many(7, i => rect(-14 + i * 25, -4, 12, h + 30, 0, NANE)) },
  { w: 130, h: 276, c: '#fff6ea', b: 12, d: (w, h) => nokta(dizi(45, i => [8 + (i % 5) * 31 + (Math.floor(i / 5) % 2) * 15, 18 + Math.floor(i / 5) * 32]), 8, MERCAN) },
  { w: 140, h: 236, c: '#cbbdf0', b: 16, d: (w, h) => [0, 1].map(k => cicekler(dizi(20, i => i).filter(i => (i % 3 === 0) === !!k).map(i => [16 + (i % 4) * 40 + (Math.floor(i / 4) % 2) * 20, 26 + Math.floor(i / 4) * 48]), k ? '#ff8f7f' : '#fff')).join('') },
  { w: 134, h: 262, c: '#ffdf8c', b: 10, d: (w, h) => rect(-30, 26, w + 80, 6, 0, '#f0a85a', 'opacity=".75"') + rect(-30, h - 40, w + 80, 12, 0, '#f0a85a', 'opacity=".75"') + rect(-30, h - 22, w + 80, 5, 0, '#f0a85a', 'opacity=".75"') },
  { w: 134, h: 246, c: '#dbe7ff', b: 18, d: (w, h) => many(7, i => rect(-20, 14 + i * 38, w + 80, 17, 0, '#7f9cec')) },
  { w: 134, h: 272, c: '#ffd9d2', b: 14, d: (w, h) => many(5, i => rect(6 + i * 32, -4, 13, h + 30, 0, '#ff9d8e', 'opacity=".6"')) + many(9, i => rect(-20, 14 + i * 32, w + 80, 13, 0, '#ff9d8e', 'opacity=".5"')) },
];
const ARA = 153, IX = 263;
const bicim = ({ w, h, b }) => `M0 0Q${n(w * .25)} 13 ${n(w * .5)} 6Q${n(w * .75)} 14 ${w} 0C${w + 5} ${n(h * .34)} ${n(w + b * .2)} ${n(h * .68)} ${w + b} ${h - 8}Q${n(w * .88 + b)} ${h + 13} ${n(w * .72 + b)} ${h}T${n(w * .42 + b)} ${h + 2}T${n(w * .16 + b)} ${h + 3}Q${n(w * .07 + b)} ${h + 13} ${b} ${h + 2}C${n(b * .1)} ${n(h * .68)} -5 ${n(h * .34)} 0 0Z`;
CARSAF.forEach((s, i) => { s.x = IX + i * ARA - (s.w - 134) / 2; s.y = ipY(s.x + s.w / 2) + 3; s.p = bicim(s); s.gec = `style="animation-delay:-${n(5.2 - i * .42)}s"`; defs += clip(`pf-c${i}`, path(s.p, '#fff')); });

const cocukAyak = (x, y, icerik, gec) => at(x, y, g(rect(-9, -40, 18, 58, 8, '#f2b48c') + rect(-9, -40, 7, 58, 3, '#c97f6c', 'opacity=".5"') + icerik, `class="pf-ayak" style="animation-delay:-${gec}s"`));
CARSAF.forEach((s, i) => {
  // beşinci çarşafın altından sarkan ayaklar: birinde kayıp çorabın teki
  if (i === 4) body += cocukAyak(s.x + 66, s.y + s.h + 18, path('M-11 8Q-12 26 -2 28H20Q30 28 28 20Q26 13 10 10Z', '#f2b48c') + many(4, k => circ(10 + k * 5, 20 + k * .5, 3.6, '#ffd0ad')), .4) + cocukAyak(s.x + 112, s.y + s.h + 10, at(0, -22, corap(.72)), 1.3);
  let ic = s.d(s.w, s.h);
  // ayın kumaştan süzülen ışığı
  ic += circ(AX - s.x, AY - s.y, AR * 1.12, 'url(#pf-ayic)', `opacity="${i === 3 ? .7 : .82}"`) + circ(AX - s.x, AY - s.y, 330, 'url(#pf-ayh)', 'opacity=".55"');
  if (i >= 5) ic += circ(1190 - s.x, 150 - s.y, 260, 'url(#pf-sicak)', 'opacity=".6"');
  if (i === 4) ic += g(path(`M15 -4H29L42 82Q50 96 61 97V76H79V97Q90 96 98 82L107 -4H121L114 102Q106 134 110 ${s.h + 20}H40Q46 134 27 102Z`, '#b9582a') + circ(70, 56, 22, '#b9582a') + path('M49 52q0 -28 26 -24l12 -9l-1 15q8 8 5 18Z', '#b9582a'), 'opacity=".44"');
  ic += rect(-10, 0, s.w + 40, s.h + 24, 0, 'url(#pf-golge)') + rect(-20, -4, (s.w + 40) * 1.4, s.h + 30, 0, 'url(#pf-kivrim)', `class="pf-kat" opacity=".62" ${s.gec}`);
  let ust = '';
  if (i === 1) ust = g(g(ell(50, 104, 15, 18, '#fff', 'stroke="#1B1F4B" stroke-width="4"') + ell(92, 104, 15, 18, '#fff', 'stroke="#1B1F4B" stroke-width="4"') + g(circ(53, 106, 8, GECE) + circ(95, 106, 8, GECE) + circ(50, 102, 2.8, '#fff') + circ(92, 102, 2.8, '#fff'), 'class="goz" data-r="5"'), 'class="pf-kirp"') + line('M60 136q11 9 22 0', GECE, 4.5), 'class="pf-gizli"');
  body += at(s.x, s.y, g(path(s.p, dark(s.c, .3), 'transform="translate(5 5)" opacity=".5"') + path(s.p, s.c) + g(ic, `clip-path="url(#pf-c${i})"`) + `<path d="${s.p}" fill="none" stroke="#fff" stroke-width="2.4" opacity=".55"/>` + ust, `class="pf-car" ${s.gec}`));
  if (i === 4) body += many(2, k => many(4, j => ell(s.x + (k ? 82 : 22) + j * 9, s.y + 3, 5.4, 9, '#f2b48c') + ell(s.x + (k ? 82 : 22) + j * 9 - 1.4, s.y - 1, 2, 3, '#ffe0c8')));
  body += mandal(s.x + 12, s.y + 1, .62, -3, i % 3 === 1 ? NANE : MERCAN) + mandal(s.x + s.w - 12, s.y + 1, .62, 3, i % 3 === 2 ? AMPUL : MERCAN);
});

// ---------- tek ampul ----------
body += at(1190, 70, g(line('M0 0V46', '#15103a', 5) + glow(0, 86, 250, 'pf-sicak') + rect(-13, 40, 26, 22, 5, '#4a4f7a') + rect(-13, 46, 26, 4, 0, '#8c92c4') + path('M-13 62H13Q15 72 22 80A28 28 0 1 1 -22 80Q-15 72 -13 62Z', 'url(#pf-ampul)') + line('M-5 66V86Q-14 98 -4 100Q4 100 0 90Q-4 100 4 100Q14 98 5 86V66', '#ff9d3c', 3) + path('M-17 88A19 19 0 0 1 -9 76', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round"'), 'class="pf-ampul"'));

// ---------- zemin ----------
body += rect(0, 822, 1600, 178, 0, 'url(#pf-zemin)') + rect(0, 812, 1600, 14, 0, '#1a1340') + rect(0, 806, 1600, 9, 0, '#7d5478') + rect(0, 806, 1600, 3, 0, '#c79ab2', 'opacity=".6"');
body += line('M0 850H1600M0 884H1600M0 922H1600M0 962H1600' + dizi(28, i => { const k = i % 5, y = [826, 850, 884, 922, 962][k], x = r() * 1600; return `M${n(x)} ${y}L${n(x + (x - 800) * .05)} ${[850, 884, 922, 962, 1000][k]}`; }).join(''), '#3a2348', 3, 'opacity=".6"') + line(dizi(28, i => `M${n(r() * 1560)} ${[838, 866, 902, 940, 980][i % 5]}h${n(30 + r() * 60)}`).join(''), '#c08aa0', 2, 'opacity=".28"');
// ay ışığı yerde
body += path('M420 826H1010L1120 1000H300Z', '#cfd8ff', 'opacity=".12"') + path('M520 826H700L668 1000H440Z', '#e8ecff', 'opacity=".14"') + ell(1330, 900, 330, 70, AMPUL, 'opacity=".1"');

// ---------- sol: baca, kova ve paspas ----------
body += rect(18, 372, 124, 452, 0, '#6d3a58') + many(15, y => many(4, x => { const x0 = Math.max(18, 20 + x * 42 - (y % 2) * 21), x1 = Math.min(140, 58 + x * 42 - (y % 2) * 21); return x1 - x0 > 6 ? rect(x0, 376 + y * 30, x1 - x0, 26, 3, r() > .5 ? '#8a4a63' : '#7c4260') : ''; })) + rect(0, 372, 18, 460, 0, 'url(#pf-duvar)') + rect(118, 372, 24, 452, 0, '#1a1340', 'opacity=".35"') + rect(8, 356, 146, 22, 4, '#a05c74') + rect(8, 356, 146, 4, 2, '#d796a6', 'opacity=".7"') + rect(10, 800, 142, 26, 4, '#553050');
body += line('M176 470L112 812', '#c99355', 10) + line('M173 470L109 812', '#f0c98d', 3, 'opacity=".7"') + shadow(110, 880, 80, 12, .3) + path('M54 772H166L152 880Q110 892 68 880Z', '#4c78c9') + path('M54 772H92L98 886Q80 884 68 880Z', '#86a9ea', 'opacity=".6"') + ell(110, 772, 56, 12, '#2d4b8f') + ell(110, 774, 46, 8, '#bfe8f5') + line('M56 772C60 716 160 716 164 772', '#dfe6f7', 4) + path('M88 768C84 748 138 746 134 768Q138 784 124 780Q112 790 102 780Q88 784 88 768Z', '#f1e7d8');

// ---------- merdaneli çamaşır makinesi ----------
const MX = 336;
const kpk = (x, y, q, k = 1) => circ(x, y, q, '#fff', `opacity="${k}"`) + circ(x + q * .2, y + q * .25, q * .72, '#cfe3f7', 'opacity=".7"') + circ(x - q * .3, y - q * .3, q * .28, '#fff');
let mak = shadow(MX, 866, 170, 18, .4);
mak += line(`M${MX - 86} 800L${MX - 102} 856M${MX + 86} 800L${MX + 102} 856M${MX - 30} 800V850M${MX + 30} 800V850`, '#4a4f7a', 13) + many(4, i => circ(MX + [-104, -30, 30, 104][i], [858, 852, 852, 858][i], 10, '#1d1b3f') + circ(MX + [-104, -30, 30, 104][i], [858, 852, 852, 858][i], 4, '#cfd3ea'));
mak += rect(MX - 44, 776, 88, 44, 10, '#34386b') + many(4, i => rect(MX - 30, 786 + i * 7, 60, 3, 1.5, '#1d1b3f'));
mak += path(`M${MX - 118} 584Q${MX - 128} 700 ${MX - 106} 790Q${MX} 822 ${MX + 106} 790Q${MX + 128} 700 ${MX + 118} 584Z`, 'url(#pf-emaye)') + path(`M${MX - 121} 640Q${MX} 668 ${MX + 121} 640L${MX + 122} 656Q${MX} 684 ${MX - 122} 656Z`, '#fffaf0', 'opacity=".9"') + path(`M${MX - 112} 762Q${MX} 794 ${MX + 112} 762L${MX + 109} 776Q${MX} 808 ${MX - 109} 776Z`, dark(NANE, .45), 'opacity=".6"') + line(`M${MX - 84} 604Q${MX - 92} 700 ${MX - 78} 760`, '#fff', 9, 'opacity=".5"');
mak += ell(MX, 584, 122, 22, dark(NANE, .5)) + ell(MX, 581, 122, 21, '#dff5ef') + ell(MX, 583, 108, 16, '#3f8f96');
// köpük taşması
mak += many(11, i => kpk(MX - 100 + i * 20, 576 - Math.sin(i / 10 * Math.PI) * 9 + (i % 2) * 6, 13 + (i * 7 % 9))) + many(6, i => kpk(MX - 108 + [0, 8, -4, 12, 2, 8][i], 596 + i * 17, 15 - i * 1.5)) + kpk(MX + 100, 598, 14) + kpk(MX + 106, 616, 10);
// merdane: iki silindirin arasından yamyassı çıkan ekose
mak += slab(MX - 92, 470, 20, 104, 6, '#565c94') + slab(MX + 72, 470, 20, 104, 6, '#565c94') + slab(MX - 100, 458, 200, 20, 8, '#e3b25a');
mak += path(`M${MX - 46} 480Q${MX - 58} 500 ${MX - 48} 512H${MX + 48}Q${MX + 60} 498 ${MX + 44} 480Q${MX} 468 ${MX - 46} 480Z`, '#ff9d8e');
mak += rect(MX - 74, 484, 148, 28, 12, 'url(#pf-merdane)') + rect(MX - 74, 516, 148, 28, 12, 'url(#pf-merdane)') + line(`M${MX - 62} 490H${MX + 60}M${MX - 62} 522H${MX + 60}`, '#fff', 3, 'opacity=".9"');
mak += path(`M${MX - 48} 512H${MX + 48}L${MX + 52} 606Q${MX + 30} 616 ${MX + 6} 607T${MX - 44} 608Z`, '#ff9d8e') + many(4, i => rect(MX - 42 + i * 24, 513, 10, 94, 0, '#fff3df', 'opacity=".6"')) + many(3, i => rect(MX - 47, 526 + i * 26, 98, 10, 0, '#fff3df', 'opacity=".6"')) + path(`M${MX - 48} 512H${MX + 48}L${MX + 48} 522H${MX - 48}Z`, '#7a2f45', 'opacity=".35"');
mak += at(MX + 98, 530, g(line('M0 0L4 -52', '#cfd3ea', 9) + rect(-8, -72, 40, 17, 8, MERCAN) + rect(-4, -70, 30, 4, 2, '#fff', 'opacity=".5"'), 'class="pf-krank"') + circ(0, 0, 12, '#e3b25a') + circ(-2, -2, 5, '#fff1c8'));
mak += rect(MX - 50, 700, 100, 34, 17, '#fffaf0') + rect(MX - 50, 700, 100, 34, 17, '#1B1F4B', 'opacity=".08"') + text(MX, 724, 21, '#c8483c', 'PÜFÜR');
body += mak;
// makineden yere inen köpük
body += ell(214, 896, 96, 15, '#bfe8f5', 'opacity=".4"') + [[150, 888, 20], [182, 880, 27], [220, 886, 24], [252, 890, 17], [204, 898, 18], [276, 896, 10], [134, 898, 11]].map(a => kpk(...a)).join('');

// ---------- sağ: raf, ütü masası ----------
body += slab(1432, 508, 176, 20, 5, '#8d6287') + path('M1460 528h14l-14 30ZM1570 528h14l-14 30Z', '#5a3a5e');
body += slab(1450, 408, 64, 100, 5, '#4c78c9') + rect(1450, 432, 64, 42, 0, '#fffaf0') + text(1482, 459, 17, '#c8483c', 'KÖPÜK') + circ(1466, 420, 5, '#fff') + circ(1478, 416, 3.5, '#fff') + circ(1494, 490, 7, '#fff', 'opacity=".6"') + circ(1476, 494, 4, '#fff', 'opacity=".6"');
body += path('M1530 508V462Q1530 448 1540 444V432H1558V444Q1568 448 1568 462V508Z', MERCAN) + rect(1537, 420, 24, 16, 4, '#fffaf0') + circ(1549, 480, 11, '#fffaf0', 'opacity=".85"') + line('M1536 462V500', '#fff', 4, 'opacity=".5"');
let utu = shadow(1280, 874, 210, 16, .38) + line('M1160 676L1390 866M1390 676L1170 866', '#1d1b3f', 15) + line('M1160 673L1390 863M1390 673L1170 863', '#aab0d8', 9) + circ(1277, 769, 8, '#e3b25a') + line('M1366 864H1412M1148 864H1194', '#1d1b3f', 11);
utu += path('M1090 652Q1060 652 1050 668Q1062 690 1100 690H1492Q1506 690 1506 671Q1506 652 1492 652Z', dark(NANE, .45)) + path('M1090 646Q1056 646 1048 664Q1060 680 1100 680H1492Q1506 680 1506 663Q1506 646 1492 646Z', NANE) + nokta(dizi(14, i => [1098 + i * 30, 659 + (i % 2) * 10]), 4, '#fff', 'opacity=".8"') + line('M1092 650H1490', '#fff', 3, 'opacity=".6"');
// sırtüstü duran ütü
utu += at(1420, 648, path('M-50 0Q-48 -62 30 -66L46 -66Q54 -66 54 -56V0Z', dark(MERCAN, .3)) + path('M-50 -8Q-46 -62 30 -66L46 -66Q54 -66 54 -56V-8Z', MERCAN) + path('M-58 0Q-56 -14 -44 -14H56V0Z', '#dfe3f5') + path('M-58 0Q-57 -5 -54 -7H56V0Z', '#9ba1c8') + path('M-14 -60Q-20 -104 20 -104H44Q58 -104 56 -88L50 -64H36L40 -84Q40 -88 34 -88H16Q2 -88 4 -62Z', '#34386b') + line('M-6 -78Q-4 -98 18 -98H42', '#8c92c4', 4) + circ(20, -36, 11, '#fffaf0') + line('M20 -36L25 -43', '#c8483c', 3) + line('M-36 -18Q-30 -46 4 -54', '#fff', 4, 'opacity=".5"'));
utu += line('M1474 602C1530 600 1520 700 1560 720S1590 800 1600 800', '#1d1b3f', 6);
utu += many(3, i => line(`M${1352 - i * 16} ${632 - i * 6}q-12 -14 0 -28t0 -28`, '#fff', 6, `class="pf-buhar" style="animation-delay:-${n(i * 1.3)}s"`));
// katlanmış çarşaflar; en üstteki uyuyan bir hayalet
utu += slab(1126, 618, 166, 30, 12, '#7f9cec') + rect(1126, 628, 166, 5, 0, '#fff', 'opacity=".5"') + slab(1130, 590, 158, 30, 12, '#cbbdf0') + nokta(dizi(7, i => [1146 + i * 21, 604]), 4, '#fff') + path('M1138 606V538Q1138 514 1164 514H1254Q1280 514 1280 538V606Q1266 616 1252 605T1224 606T1196 606T1168 606T1138 606Z', '#b9b6dc') + path('M1138 600V538Q1138 512 1164 512H1254Q1280 512 1280 538V600Q1266 610 1252 599T1224 600T1196 600T1168 600T1138 600Z', BEZ) + rect(1152, 516, 112, 5, 2.5, '#fff') + line('M1158 596V566M1260 596V570', '#b9b6dc', 5, 'opacity=".7"');
utu += line('M1172 556q10 9 20 0M1224 556q10 9 20 0', GECE, 5) + ell(1208, 570, 5, 4, GECE) + ell(1160, 568, 9, 6, MERCAN, 'opacity=".5"') + ell(1256, 568, 9, 6, MERCAN, 'opacity=".5"') + mandal(1180, 512, .62, -16) + mandal(1238, 512, .62, 16);
utu += [[1270, 520, 24], [1288, 494, 30]].map((z, i) => text(z[0], z[1], z[2], '#cdd6ff', 'z', `class="pf-uyku" style="animation-delay:-${n(i * 1.6 + .8)}s"`)).join('');
body += utu;

// ---------- halı ----------
body += ell(800, 936, 372, 58, '#120c30', 'opacity=".4"') + ell(800, 928, 366, 56, dark(NANE, .4)) + ell(800, 924, 366, 55, NANE) + ell(800, 924, 312, 45, '#fff6ea') + ell(800, 924, 292, 41, MERCAN) + ell(800, 924, 240, 33, '#fff6ea') + ell(800, 924, 222, 30, dark(NANE, .12))
  + `<ellipse cx="800" cy="924" rx="340" ry="50" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="14 12" opacity=".5"/>`;

// ---------- Patiska ----------
const PX = 800, PY = 900;
const govde = 'M-160 -40C-152 -120 -146 -176 -136 -236C-126 -340 -76 -392 0 -392C76 -392 126 -340 136 -236C146 -176 154 -120 164 -46Q152 2 120 -14Q96 -40 70 -12Q44 14 14 -8Q-8 -34 -36 -8Q-62 14 -90 -10Q-112 -32 -130 -12Q-154 4 -160 -40Z';
defs += clip('pf-bk', path(govde, '#fff'));
const goz = x => at(x, -246, ell(0, 0, 46, 52, GECE) + ell(0, 0, 41, 47, '#fff') + g(g(ell(0, 3, 27, 31, '#3f9f97') + ell(0, 3, 19, 22, '#12143a') + circ(-9, -8, 9.5, '#fff') + circ(8, 14, 4.5, '#fff', 'opacity=".9"') + path('M-17 18Q0 36 17 18Q8 30 0 30T-17 18Z', '#a8f0e2', 'opacity=".8"'), 'class="goz" data-r="10"') + g(path('M-60 -160H60V-48Q0 -34 -60 -48Z', '#fbf7ec') + line('M-60 -48Q0 -34 60 -48', '#8f8bb8', 4), 'class="pf-kapak"'), 'clip-path="url(#pf-gk)"'));
const yama = (x, y, rot, c, ic) => at(x, y, rect(-25, -21, 50, 42, 9, dark(c, .16)) + rect(-25, -22, 50, 41, 9, c) + ic + `<rect x="-20" y="-17" width="40" height="31" rx="5" fill="none" stroke="#fff" stroke-width="2.6" stroke-dasharray="6 5"/>`, { r: rot });
const kolcuk = d => path(d, '#a9a7d0', 'transform="translate(3 5)"') + path(d, '#fbf7ec') ;
const patiska = shadow(0, 34, 150, 17, .5).replace('<ellipse', '<ellipse class="pf-dg"') + g(g(
  // sol kol: çorabı tutuyor
  g(path(govde, 'url(#pf-beden)') + g(path('M-180 0V-300L-96 -40L-116 0Z', '#8f8fc9', 'opacity=".28"') + line('M-84 -28C-92 -70 -84 -110 -92 -150M-30 -26C-26 -60 -34 -88 -28 -118M42 -18C48 -60 38 -92 44 -124M104 -30C104 -76 112 -112 104 -156', '#8f8fc9', 9, 'opacity=".5"') + line('M-74 -24C-80 -66 -72 -104 -80 -140M-18 -20C-14 -56 -22 -84 -17 -110M54 -14C60 -56 50 -86 55 -114M116 -30C118 -76 122 -112 115 -146', '#fff', 6, 'opacity=".9"')
    + rect(-180, -400, 360, 410, 0, 'url(#pf-bsol)') + path('M-104 -320Q-84 -372 -22 -380Q-70 -356 -84 -306Q-94 -296 -104 -320Z', '#fff', 'opacity=".95"') + line('M-74 -388Q-60 -366 -64 -346M-46 -394Q-50 -372 -42 -354M46 -394Q50 -372 42 -354M74 -388Q60 -366 64 -346', '#a5a3cc', 5, 'opacity=".75"'), 'clip-path="url(#pf-bk)"')
    + `<path d="${govde}" fill="none" stroke="#fff" stroke-width="3.500" opacity=".85"/>` + line('M-154 -36Q-148 -6 -130 -20Q-112 -40 -88 -18Q-62 4 -38 -16Q-8 -42 16 -16Q44 4 68 -20Q96 -48 122 -22Q148 -8 156 -42', '#9e9cc9', 2.6, 'stroke-dasharray="7 6" opacity=".9"'), 'class="pf-etek"')
  + mandal(-60, -388, 1.6, -17, MERCAN) + mandal(60, -388, 1.6, 17, MERCAN)
  + yama(-100, -174, -9, NANE, line('M-25 -8H25M-25 6H25M-9 -22V19M8 -22V19', '#fff', 3.4, 'opacity=".55"')) + yama(100, -174, 10, '#ff9d8e', many(6, i => circ(-14 + (i % 3) * 14, -9 + Math.floor(i / 3) * 14, 3.6, '#fff', 'opacity=".75"')))
  + goz(-54) + goz(54) + line('M-92 -312Q-66 -330 -38 -318M38 -322Q66 -336 90 -314', '#6f6ba6', 7)
  + g(path('M-30 -182Q0 -170 30 -182Q28 -142 0 -142Q-28 -142 -30 -182Z', '#3a1f55') + path('M-19 -152Q0 -168 19 -152Q12 -142 0 -142Q-12 -142 -19 -152Z', MERCAN) + path('M-12 -178Q0 -174 12 -178V-170Q0 -166 -12 -170Z', '#fff'), 'class="pf-sakin"') + g(ell(0, -160, 19, 25, '#3a1f55') + ell(0, -148, 12, 10, MERCAN), 'class="pf-saskin"')
  // kollar
  + at(-138, -150, g(at(-62, 12, corap(1.12, -4)), 'class="pf-corap" style="transform-origin:-62px 12px"') + kolcuk('M20 -22C-10 -34 -48 -26 -66 -6C-82 12 -66 34 -46 26C-26 18 -4 24 14 32Z') + line('M-62 18q-8 -6 -4 -14M-50 22q-8 -6 -4 -14', '#a9a7d0', 4))
  + at(136, -146, g(kolcuk('M-20 22C12 30 48 8 64 -34C74 -60 54 -78 38 -64C18 -46 2 -34 -14 -30Z') + line('M50 -56q-4 8 2 14M62 -50q-6 6 -2 13', '#a9a7d0', 4), 'class="pf-kol"'))
  + g(line(dizi(6, i => { const a = [-168, -148, -96, -84, -32, -12][i] * Math.PI / 180, x = q => `${n(Math.cos(a) * q)} ${n(-262 + Math.sin(a) * q)}`; return `M${x(184)}L${x(226)}`; }).join(''), '#fff6d0', 10), 'class="pf-saskin"')
, 'class="pf-titre"'), 'class="pf-suz"');
body += glow(PX, PY - 200, 330, 'pf-ayh', 'opacity=".5"') + at(PX, PY, patiska, { x2: 'class="kisi"' });

// ---------- ön plan: hasır sepet, mandal kutusu ----------
let sepet = shadow(520, 944, 116, 14, .42) + path('M434 836Q426 790 470 796Q488 768 520 790Q560 764 578 798Q618 796 606 838Z', '#8ea2e8') + path('M452 838Q462 792 500 802Q520 812 516 838Z', '#fff6ea') + many(5, i => circ(466 + (i % 3) * 18, 818 + Math.floor(i / 3) * 13, 4.5, MERCAN)) + path('M540 838Q536 800 566 802Q596 806 592 838Z', '#ffe2a0');
sepet += path('M424 842H616L598 936Q520 950 442 936Z', 'url(#pf-hasir)') + many(4, y => many(9, x => { const w = 20.4 - y * .7, px = 430 + y * 4.4 + x * w; return rect(px + ((y % 2) ? 0 : w / 2) - 2, 852 + y * 21, w - 5, 14, 6, (x + y) % 2 ? '#f0c98d' : '#a8733f', 'opacity=".62"'); })) + slab(416, 834, 208, 18, 9, '#d9a766') + many(12, i => line(`M${428 + i * 16.5} 838l8 9`, '#8d5f3f', 3)) + path('M486 868Q486 858 496 858H544Q554 858 554 868Q554 880 544 880H496Q486 880 486 868Z', '#5a3a35');
body += g(sepet, 'transform="translate(-72 14)"');
body += shadow(1100, 946, 108, 13, .42) + mandal(1050, 868, 1, -20, MERCAN) + mandal(1078, 862, 1, 6, NANE) + mandal(1104, 866, 1, -8, MERCAN) + mandal(1130, 862, 1, 14, AMPUL) + mandal(1156, 870, 1, 26, MERCAN) + slab(1016, 866, 168, 76, 10, '#a8683f') + rect(1026, 876, 148, 50, 6, '#c98a54') + text(1100, 910, 27, '#fff6df', 'MANDAL', 'letter-spacing="1"') + rect(1016, 894, 14, 16, 3, '#e3b25a') + rect(1170, 894, 14, 16, 3, '#e3b25a');
body += mandal(1222, 940, .95, 98, NANE) + mandal(966, 972, .95, -76, MERCAN) + mandal(676, 978, .9, 84, AMPUL);
// yükselen baloncuklar
body += many(13, i => { const x = 230 + r() * 260, y = 500 + r() * 90, q = 8 + r() * 17; return g(circ(x, y, q, 'url(#pf-kabar)') + ell(x - q * .4, y - q * .45, q * .26, q * .16, '#fff', `transform="rotate(-38 ${n(x - q * .4)} ${n(y - q * .45)})"`) + line(`M${n(x + q * .3)} ${n(y + q * .66)}A${n(q * .72)} ${n(q * .72)} 0 0 0 ${n(x + q * .7)} ${n(y + q * .16)}`, '#ffd0e6', 2, 'opacity=".8"'), `class="pf-kopuk" style="animation-delay:-${n(i * .54)}s"`); });
body += rect(0, 0, 1600, 1000, 0, 'url(#pf-kose)');

// ---------- ışık kapanınca: yedi çarşafın yedisi de hayaletmiş ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#06082a', 'opacity=".84"') + g(glow(AX, AY, 420, 'pf-ayh', 'opacity=".8"') + circ(AX, AY, AR, 'url(#pf-ay)', 'opacity=".92"') + g(circ(AX - 50, AY - 44, 24, '#dfc27f') + circ(AX + 38, AY - 74, 15, '#dfc27f'), 'opacity=".6"') + nokta(dizi(22, () => [230 + r() * 1140, 130 + r() * 80]), 1.8, '#fff', 'opacity=".8"'), 'clip-path="url(#pf-acik2)"');
// yarasa da uyanık, ütü masasındaki tek gözünü açmış
ortu += ell(938, 160, 7, 8, '#ffe08a') + ell(958, 160, 7, 8, '#ffe08a') + circ(938, 161, 3, '#1a1420') + circ(958, 161, 3, '#1a1420') + ell(1182, 558, 13, 15, '#fff') + circ(1180, 560, 7, '#0b0d30') + line('M1224 556q10 9 20 0', '#c9fff0', 5);
const YUZ = [
  { a: [19, 23], b: [19, 23], ag: 'M55 146q12 12 24 0' }, { a: [22, 22], b: [14, 15], ag: 'M58 142q10 -8 20 0' }, { a: [17, 26], b: [17, 26], o: 1 },
  { a: [20, 20], b: [20, 20], ag: 'M50 142q20 20 40 0', dis: 1 }, { a: [20, 12], b: [20, 12], ag: 'M58 134h20' }, { a: [21, 25], b: [21, 25], ag: 'M52 146q8 9 15 0q8 9 15 0' }, { a: [15, 18], b: [22, 26], o: 1 },
];
CARSAF.forEach((s, i) => {
  const f = YUZ[i], cx = s.w / 2 + 4, e = (x, q) => ell(x, 104, q[0], q[1], '#fff'), p = (x, q) => ell(x, 106, Math.min(9, q[0] * .5), Math.min(11, q[1] * .55), '#0b0d30');
  ortu += at(s.x, s.y, g(path(s.p, i === 4 ? '#b0975a' : mix(s.c, '#3f55b8', .62), 'opacity=".86"') + `<path d="${s.p}" fill="none" stroke="#c9fff0" stroke-width="4" opacity=".75"/>` + circ(cx, 108, 96, 'url(#pf-hayalet)', 'opacity=".42"') + e(cx - 25, f.a) + e(cx + 25, f.b) + g(p(cx - 24, f.a) + p(cx + 24, f.b), 'class="goz" data-r="6"')
    + (f.o ? ell(cx, 150, 9, 12, '#0b0d30') : line(f.ag, '#0b0d30', 6)) + (f.dis ? rect(cx - 5, 150, 10, 9, 2, '#fff') : '') + ell(cx - 44, 134, 9, 6, MERCAN, 'opacity=".7"') + ell(cx + 44, 134, 9, 6, MERCAN, 'opacity=".7"'), `class="pf-car" ${s.gec}`));
});
ortu += at(PX, PY, g(`<path d="${govde}" fill="#8fa6e6" fill-opacity=".34" stroke="#c9fff0" stroke-width="4" opacity=".8"/>` + mandal(-60, -388, 1.6, -17, '#c25a5c') + mandal(60, -388, 1.6, 17, '#c25a5c') + ell(-100, -174, 26, 20, NANE, 'opacity=".5"') + ell(100, -174, 26, 20, MERCAN, 'opacity=".5"') + many(2, i => at(i ? 54 : -54, -246, ell(0, 0, 41, 47, '#fff') + g(ell(0, 2, 20, 24, '#0b0d30') + circ(-7, -8, 7, '#fff'), 'class="goz" data-r="12"'))) + line('M-26 -168Q0 -146 26 -168', '#0b0d30', 8), 'class="pf-suz"'));
ortu += many(16, i => path(star(60 + r() * 1480, 480 + r() * 420, 3 + r() * 5, .3, 4), '#c9fff0', `opacity="${n(.3 + r() * .5)}"`));

save('pufur', { defs, css, body, ortu });
