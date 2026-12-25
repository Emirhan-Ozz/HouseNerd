// RunNerd: duvardaki sokak tablosu çerçevesinden taşmış, yol odanın içine akıyor; Nerdy tablodan dışarı koşuyor, geciken kitap peşinde. Önek: rn-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, poly, star, lin, rad, clip, glow, shadow, dark, lite, mix, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';

const r = rng(34), LACI = '#17203a', EM = '#1746c7', KIR = '#e03a26', TUR = '#ff7a1c', SARI = '#ffc93c', KAG = '#fff8e6', SIM = '#d98a2b', BORDO = '#7a1f45', AHSAP = '#8a4a26';
const A = '#5fae58', B = '#93cf7b', A2 = '#ee6410', B2 = '#ffae52';
const boya = s => [[mix(B, '#ffffff', .3), mix(B2, '#ffffff', .3)], [mix(B, '#ffffff', .12), mix(B2, '#ffffff', .12)], [mix(A, '#000000', .2), '#22305c'], [mix(A, '#000000', .45), LACI], [mix(A, '#000000', .4), '#9c3f06'], [A, A2], [B, B2], ['#41713f', '#6a3a1c'], ['#33502f', '#7a3006'], ['stroke="#22262e" stroke-width="5.5"', 'stroke="#97420f" stroke-width="6"'], ['wn-', 'rn-']].reduce((t, [a, b]) => t.replaceAll(a, b), s);

// ---------- Nerdy: alın bandı, sırt çantası, şort, göğüs numarası; bacaklar koşuyor ----------
const BANT = path('M37 51Q80 38 123 51L124.5 38Q80 23 35.5 38Z', '#fff') + path('M36.7 47Q80 33.5 123.3 47L123.8 42.500Q80 28.5 36.2 42.500Z', KIR) + path('M37 51Q80 38 123 51L122.5 53Q80 41 37.5 53Z', '#7a3006', 'opacity=".25"') + line('M44 40.500Q56 35.5 70 33.8', '#fff', 2, 'opacity=".55"');
const CANTA = rect(27, 56, 106, 62, 22, '#12389f') + rect(27, 54, 106, 60, 22, '#2f6fe4') + g(rect(47, 4, 15, 40, 3, '#2e9e63') + rect(50, 9, 9, 4, 1, KAG) + rect(64, -4, 13, 44, 3, KIR) + rect(67, 1, 7, 4, 1, KAG) + rect(79, 3, 17, 40, 3, SARI) + rect(82, 8, 11, 4, 1, KIR) + rect(98, 9, 12, 34, 3, '#8c62d8'), 'transform="translate(1 8)"');
const SORT = path('M36.5 105Q80 113 123.5 105Q126 127 99 128H61Q34 127 36.5 105Z', '#22305c') + path('M36.5 105Q80 113 123.5 105V108.500Q80 116.5 36.3 108.500Z', '#fff', 'opacity=".9"') + path('M40 110L46 126H52L46 111.500Z', KIR) + path('M120 110L114 126H108L114 111.500Z', KIR);
const NO = g(rect(-13, -7.5, 26, 16, 2.5, '#c9b88e') + rect(-13, -8.5, 26, 16, 2.5, '#fff') + text(0, 4.2, 12.5, EM, '34') + circ(-10.5, -6, 1, KIR) + circ(10.5, -6, 1, KIR), 'transform="translate(80 124) rotate(-3)"');
function kosucu() {
  let k = nerdy(BANT); const bas = '<g class="wn-nefes">', i = k.indexOf(bas) + bas.length, j = k.indexOf('<g ><rect x="36"', i), ayak = /<g transform="translate\(58 139\)">(.*?)<\/g>/.exec(k)?.[1]; if (i < bas.length || j < 0 || !ayak) throw new Error('bacaklar bulunamadı');
  const bacak = (x, y, s) => g(line(`M${x} 104Q${n(x - 5 * s)} 122 ${n(x - 3 * s)} 134`, '#97420f', 6.5) + g(ayak, `transform="translate(${n(x - 4 * s)} 139) scale(${s * 1.12} 1.12)"`), `class="wn-ayak${s > 0 ? 1 : 2}"`);
  k = k.slice(0, i) + bacak(63, 0, 1) + bacak(97, 0, -1) + '<g class="wn-hop"><g transform="translate(0 -13)">' + CANTA + k.slice(j).replace(/<\/g>\s*$/, '</g></g></g>');
  const papyon = k.indexOf('<path d="M80 117C73 108'), agiz = k.indexOf('<path d="M66 100Q80 104'), yanak = k.indexOf('<ellipse cx="49" cy="98"'); if (papyon < 0 || agiz < 0 || yanak < papyon) throw new Error('papyon bulunamadı'); k = k.slice(0, papyon) + SORT + NO + k.slice(yanak);
  const kol = '<g transform="translate(39 94) rotate(48)">', sag = '</g></g><g transform="translate(121 92)">'; if (!k.includes(kol) || !k.includes(sag)) throw new Error('kollar bulunamadı');
  return boya(k.replace(kol, '<g transform="translate(39 92)"><g class="wn-kol2"><g transform="rotate(62)">').replace('rotate(-50)', 'rotate(-122)').replace(sag, '</g></g></g></g><g transform="translate(121 92)">'));
}
export const KISI = kosucu();
export const kisiDefs = boya(nerdyDefs);

// ---------- perspektif: X sağa, Y yukarı, Z derine (metre); kaçış noktası tablonun ortası ----------
const VX = 800, VY = 330, F = 800, GOZ = 4, P = (X, Y, Z) => [VX + F * X / Z, VY + F * (GOZ - Y) / Z].map(v => Z < 26 ? Math.round(v) : v), q = (p, c, x2) => path(poly(p.map(k => P(...k))), c, x2), YOL = 3.2, D = 3.2;
const CX = 330, CY = 62, CW = 940, CH = 588, ALT = CY + CH;
const iz = (x, y) => at(x, y, ell(0, -9, 9, 14, '#fff') + ell(0, 15, 6.5, 7.5, '#fff'), { r: 14 }), halka = (x, y) => circ(x, y, 15, 'none', 'stroke="#fff" stroke-width="9"');
const defs = kisiDefs + `<pattern id="rn-kagit" width="236" height="156" patternUnits="userSpaceOnUse">${iz(48, 44) + iz(70, 28) + halka(177, 36) + halka(59, 114) + iz(166, 122) + iz(188, 106)}</pattern>` + lin('rn-duvar', [[0, '#2453b8'], [.65, '#3f7fe0'], [1, '#2f69cc']]) + lin('rn-gok', [[0, '#4fb4ee'], [.55, '#bfe8fb'], [1, '#fff0cf']]) + lin('rn-yol', [[0, '#8f8aa6'], [.35, '#79748f'], [1, '#676280']]) + lin('rn-cerceve', [[0, '#ffdf7a'], [.5, '#e9a62c'], [1, '#b8741a']], 'd') + rad('rn-isik', [[0, '#fff6d8', .8], [1, '#fff6d8', 0]]) + rad('rn-kenar', [[.55, '#081338', 0], [1, '#081338', .5]], .5, .5, .72) + rad('rn-hale', [[0, '#ffe58a', .8], [1, '#ffb52e', 0]]) + rad('rn-mavi', [[0, '#6fe9ff', .8], [1, '#2f8fe6', 0]]) + rad('rn-pembe', [[0, '#ff8ad6', .8], [1, '#ff2fa0', 0]]) + lin('rn-cam', [[0, '#dff4ff'], [1, '#9fd0ee']], 'd') + lin('rn-sayfa', [[0, '#fffdf2'], [1, '#efe0b8']]) + clip('rn-tablo', rect(CX, CY, CW, CH, 10, '#000')) + clip('rn-agiz', path('M-46 26Q0 18 46 26Q50 62 0 62Q-50 62 -46 26Z', '#000'));

const css = `
.rn-nefes{transform-origin:80px 146px}
.rn-hop{animation:rn-hop .34s ease-in-out infinite alternate}
.rn-ayak1{animation:rn-adim .68s ease-in-out infinite}
.rn-ayak2{animation:rn-adim .68s ease-in-out -.34s infinite}
.rn-kol2{animation:rn-kol2 .34s ease-in-out infinite alternate}
.rn-kol{animation:rn-selam 3.6s ease-in-out infinite}
.rn-kapak{animation:rn-kirp 5s infinite}
.rn-git{animation:rn-git 1.15s linear infinite;transform-origin:${VX}px ${VY}px}
.rn-gir{animation:rn-gir 1.15s linear infinite;transform-origin:${VX}px ${VY}px}
.rn-son{animation:rn-son 1.15s linear infinite;transform-origin:${VX}px ${VY}px}
.rn-ilk{animation:rn-ilk 1.15s linear infinite;transform-origin:${VX}px ${VY}px}
.rn-toz{animation:rn-toz 1.02s ease-out infinite;transform-box:fill-box;transform-origin:center}
.rn-ter{animation:rn-ter 1.4s ease-in infinite;transform-box:fill-box}
.rn-kitap{animation:rn-kitap 2.3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 60%}
.rn-cene{animation:rn-cene .5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.rn-dil{animation:rn-dil .8s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.rn-arac{animation:rn-arac .5s ease-in-out infinite alternate}
.rn-marti{animation:rn-marti 4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.rn-sal{animation:rn-sal 3.4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.rn-yan{animation:rn-yan 2.6s ease-in-out infinite}
.zil .rn-kol{animation:rn-cal .4s ease-in-out infinite}
.zil .rn-hop{animation:rn-zipla .5s ease-in-out infinite}
.zil .rn-kitap{animation:rn-sas .5s ease-in-out infinite}
@keyframes rn-hop{from{transform:translateY(1px)}to{transform:translateY(-6px)}}
@keyframes rn-adim{0%,100%{transform:translateY(0)}45%,55%{transform:translateY(-17px)}}
@keyframes rn-kol2{from{transform:rotate(-14deg)}to{transform:rotate(16deg)}}
@keyframes rn-selam{0%,55%,100%{transform:rotate(0)}65%,85%{transform:rotate(16deg)}75%{transform:rotate(-12deg)}}
@keyframes rn-cal{50%{transform:rotate(-28deg)}}
@keyframes rn-zipla{50%{transform:translateY(-26px)}}
@keyframes rn-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes rn-git{to{transform:scale(var(--k))}}
@keyframes rn-gir{0%,47%{transform:scale(1)}100%{transform:scale(.6304)}}
@keyframes rn-son{to{transform:scale(var(--k));opacity:0}}
@keyframes rn-ilk{0%{opacity:0}35%{opacity:1}to{transform:scale(var(--k))}}
@keyframes rn-toz{0%{transform:translateY(4px) scale(.3);opacity:0}25%{opacity:.8}100%{transform:translateY(-22px) scale(1.5);opacity:0}}
@keyframes rn-ter{0%{transform:translate(0,0) scale(.4);opacity:0}30%{opacity:1}100%{transform:translate(var(--x),26px) scale(1);opacity:0}}
@keyframes rn-kitap{0%,100%{transform:translate(0,0) rotate(-7deg)}35%{transform:translate(-14px,-12px) rotate(-13deg)}60%{transform:translate(26px,10px) rotate(2deg)}}
@keyframes rn-sas{50%{transform:translate(-20px,-14px) rotate(-16deg) scale(1.06)}}
@keyframes rn-cene{from{transform:scaleY(.72)}to{transform:scaleY(1.06)}}
@keyframes rn-dil{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
@keyframes rn-arac{from{transform:translateY(0)}to{transform:translateY(-3px)}}
@keyframes rn-marti{0%,60%,100%{transform:rotate(0)}70%,86%{transform:rotate(-9deg)}78%{transform:rotate(3deg)}}
@keyframes rn-sal{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes rn-yan{0%,100%{opacity:1}50%{opacity:.45}}
@media(prefers-reduced-motion:reduce){[class^=rn-]{animation:none!important}.rn-toz,.rn-ter{opacity:0}}`;

/** Simit: k tane susam */
const simit = (x, y, R, k = 9, x2 = '') => g(circ(0, R * .07, R * .7, 'none', `stroke="#8f4a0c" stroke-width="${n(R * .56)}"`) + circ(0, 0, R * .7, 'none', `stroke="${SIM}" stroke-width="${n(R * .5)}"`) + path(`M${n(-R * .74)} ${n(-R * .3)}A${n(R * .8)} ${n(R * .8)} 0 0 1 ${n(R * .3)} ${n(-R * .74)}`, 'none', `stroke="#f6bd62" stroke-width="${n(R * .15)}" stroke-linecap="round"`) + path(many(k, i => { const a = i / k * 6.283 + (i % 3) * .1, u = R * (.62 + (i % 3) * .08), e = a + .7; return `M${n(Math.cos(a) * u)} ${n(Math.sin(a) * u)}l${n(Math.cos(e) * R * .07)} ${n(Math.sin(e) * R * .07)}`; }), 'none', `stroke="#fff3cf" stroke-width="${n(R * .075)}" stroke-linecap="round"`), `transform="translate(${n(x)} ${n(y)})" ${x2}`);
/** Yuvarlak gözlüklü göz */
const goz = (x, y, R, cam, dx = .24) => circ(x, y, R, '#fff') + g(circ(x, y, R * .5, LACI) + circ(x - R * .16, y - R * .18, R * .17, '#fff'), `class="goz" data-r="${n(R * dx)}"`) + circ(x, y, R, 'none', `stroke="${cam}" stroke-width="${n(R * .24)}"`);

// ---------- oda: duvar kâğıdında ayak izleri ve simitler ----------
let body = rect(0, 0, 1600, 1000, 0, 'url(#rn-duvar)') + rect(0, 0, 1600, 668, 0, 'url(#rn-kagit)', 'opacity=".085"') + glow(800, 330, 760, 'rn-isik', 'opacity=".55"');
// lambri
body += rect(0, 668, 1600, 160, 0, '#f3e6c6') + many(17, i => rect(i * 98 - 22, 690, 78, 112, 7, '#e2d0a6') + rect(i * 98 - 22, 690, 78, 108, 7, '#fbf1d8') + rect(i * 98 - 12, 700, 58, 88, 5, 'none', 'stroke="#dcc794" stroke-width="3"')) + slab(-10, 654, 1620, 24, 6, KIR) + slab(-10, 806, 1620, 24, 4, '#b8291a');
// karo zemin, yolla aynı perspektifte
const zs = [6.45, 5.75, 5.15, 4.62]; body += rect(0, 828, 1600, 172, 0, '#efe3c4');
for (let j = 0; j < 3; j++) for (let i = -8; i < 8; i++) { const [a, b, c, d] = [P(i, 0, zs[j]), P(i + 1, 0, zs[j]), P(i + 1, 0, zs[j + 1]), P(i, 0, zs[j + 1])]; if (b[0] < -40 || a[0] > 1640 || (i > -4 && i < 3)) continue; const mx = (a[0] + b[0] + c[0] + d[0]) / 4, my = (a[1] + c[1]) / 2, w = (b[0] - a[0]) * .5, h = (c[1] - a[1]) * .5; body += path(poly([a, b, c, d]), (i + j) & 1 ? '#7fa9ea' : '#fbf3da') + path(`M${n(mx)} ${n(my - h * .62)}L${n(mx + w * .62)} ${n(my)}L${n(mx)} ${n(my + h * .62)}L${n(mx - w * .62)} ${n(my)}Z`, (i + j) & 1 ? '#fbf3da' : KIR) + ell(mx, my, w * .22, h * .22, (i + j) & 1 ? EM : SARI); }
body += rect(0, 828, 1600, 16, 0, '#0b1a4a', 'opacity=".22"');

// ---------- tablo: sokak ----------
let t = rect(CX, CY, CW, CH, 0, 'url(#rn-gok)') + circ(1010, 128, 34, '#fff3c0') + glow(1010, 128, 120, 'rn-hale', 'opacity=".7"');
const bulut = (x, y, s) => at(x, y, ell(0, 0, 60, 18, '#fff') + circ(-22, -12, 22, '#fff') + circ(12, -18, 28, '#fff') + circ(40, -6, 17, '#fff'), { s }); t += g(bulut(700, 130, .9) + bulut(905, 196, .62), 'opacity=".92"');
// ufuk: deniz ve Galata Kulesi
t += rect(700, 352, 200, 40, 0, '#7cc5e6') + path('M700 356Q740 336 776 350Q800 330 840 346Q872 336 900 354V366H700Z', '#9ab7d6') + g(rect(786, 262, 28, 104, 0, '#d9c6a4') + rect(800, 262, 14, 104, 0, '#bfa983') + rect(781, 256, 38, 12, 2, '#c9b38b') + path('M779 256L800 206L821 256Z', '#5f7f9c') + path('M800 206L821 256H804Z', '#4a6680') + line('M800 206V194', SARI, 3) + [[792, 276], [800, 276], [808, 276], [800, 306]].map(([x, y]) => rect(x - 2, y, 4, 9, 2, '#6a5638')).join(''));
const evler = { [-1]: [[6.4, 12, 11.5, '#f8b47c'], [12, 18, 13, '#7fbfe6'], [18, 25, 11, '#f7d67e'], [25, 34, 13.5, '#f29a94'], [34, 46, 12, '#9bd6b2'], [46, 66, 13, '#c9b0e8']], 1: [[6.4, 11.6, 13, '#b7a0e2'], [11.6, 17.4, 11, '#f7c294'], [17.4, 24, 13.5, '#86ccaa'], [24, 33, 11.5, '#f4b3c6'], [33, 45, 13, '#f2d88c'], [45, 66, 12, '#98c2ea']] };
const DUK = [[KIR, 'FIRIN'], ['#1f8f5a', 'ÇAY'], [EM, 'KİTAP'], [TUR, ''], ['#8c62d8', ''], ['#1f8f5a', '']];
for (const s of [-1, 1]) evler[s].slice().reverse().forEach(([a, b, h, c0], ters) => {
  const no = 5 - ters, X = 5 * s, c = s > 0 ? dark(c0, .1) : c0, u = b - a, ko = DUK[(no + (s > 0 ? 2 : 0)) % 6][0];
  t += q([[X, 0, a], [X, h, a], [X, h, b], [X, 0, b]], c) + q([[X, h, a], [X, h + .5, a], [X, h + .5, b], [X, h, b]], lite(c, .5)) + q([[X, 3.35, a], [X, 3.65, a], [X, 3.65, b], [X, 3.35, b]], lite(c, .5)) + q([[X, 0, b - u * .04], [X, h, b - u * .04], [X, h, b], [X, 0, b]], dark(c, .25));
  // dükkân ve tente
  t += q([[X, 0, a + u * .06], [X, 3.1, a + u * .06], [X, 3.1, b - u * .06], [X, 0, b - u * .06]], dark(ko, .3)); const v = no < 3 ? 3 : 2; t += many(v, i => { const z1 = a + u * (.1 + i * .8 / v), z2 = z1 + u * .8 / v * .84; return q([[X, .7, z1], [X, 2.7, z1], [X, 2.7, z2], [X, .7, z2]], i === 1 ? '#6d3a1c' : '#cfeaf8') + (i === 1 ? q([[X, .1, z1], [X, .7, z1], [X, .7, z2], [X, .1, z2]], '#6d3a1c') : ''); });
  const ser = no < 3 ? 7 : 4; const ten = i => { const z1 = a + u * (.05 + .9 * i / ser), z2 = a + u * (.05 + .9 * (i + 1) / ser), k = i % 2 ? '#fff6e2' : ko; return [q([[X, 3.2, z1], [X, 3.2, z2], [X - s * 1.05, 2.45, z2], [X - s * 1.05, 2.45, z1]], k), q([[X - s * 1.05, 2.45, z1], [X - s * 1.05, 2.45, z2], [X - s * 1.05, 2.15, z2], [X - s * 1.05, 2.15, z1]], dark(k, .16))]; }, sira = Array.from({ length: ser }, (_, i) => i).sort((x, y) => x % 2 - y % 2).map(ten); t += sira.map(x => x[0]).join('') + sira.map(x => x[1]).join('');
  // pencereler
  let cerc = '', cam1 = '', cam2 = '', kayit = '', cicek = '';
  for (let y = 4.4; y + 1.9 < h; y += 2.75) { const k = no < 2 ? 3 : 2; for (let i = 0; i < k; i++) { const z1 = a + u * (.12 + i * .8 / k), z2 = z1 + u * .8 / k * .56; if (no < 3) cerc += q([[X, y - .18, z1 - u * .03], [X, y + 1.85, z1 - u * .03], [X, y + 1.85, z2 + u * .03], [X, y - .18, z2 + u * .03]], '#fff8e6'); const ck = (i + no + y * 4 | 0) % 4, cm = q([[X, y, z1], [X, y + 1.66, z1], [X, y + 1.66, z2], [X, y, z2]], ck ? '#5f8fbe' : '#8fc4e6'); if (ck) cam1 += cm; else cam2 += cm; if (no < 2) kayit += q([[X, y + .78, z1], [X, y + .9, z1], [X, y + .9, z2], [X, y + .78, z2]], '#fff8e6'); if (no < 3) cicek += ((i + no) % 2 ? q([[X - s * .3, y - .5, z1], [X - s * .3, y - .12, z1], [X - s * .3, y - .12, z2], [X - s * .3, y - .5, z2]], '#c2542a') + many(4, w => { const [cx, cy] = P(X - s * .3, y + .02, z1 + (z2 - z1) * (w + .5) / 4); return circ(cx, cy, 120 / a * .5, ['#ff5f7a', '#ffd54a', '#ff8ad6', '#fff'][w]) + ''; }) + line(`M${P(X - s * .3, y - .02, z1).join(' ')}L${P(X - s * .3, y - .02, z2).join(' ')}`, '#2e9e63', 60 / a) : ''); } }
  t += cerc + cam1 + cam2 + kayit + cicek;
});
// kaldırım, ağaç ve lambalar, bayraklar
for (const s of [-1, 1]) t += q([[YOL * s, 0, 4.6], [5 * s, 0, 4.6], [5 * s, 0, 66], [YOL * s, 0, 66]], s > 0 ? '#d9cbb2' : '#ecdfc6') + line(many(9, i => { const z = 7 + i * 1.9; return `M${P(YOL * s, 0, z).map(n).join(' ')}L${P(5 * s, 0, z).map(n).join(' ')}`; }), '#c3b293', 1.3);
const agac = (X, Z) => { const [x, y] = P(X, 0, Z), m = F / Z; return at(x, y, line(`M0 0V${n(-2.3 * m)}`, '#7a4a28', m * .24) + circ(-.55 * m, -3 * m, .85 * m, '#2f8a48') + circ(.6 * m, -3 * m, .8 * m, '#2f8a48') + circ(0, -3.6 * m, 1 * m, '#49a955') + circ(-.35 * m, -3.8 * m, .5 * m, '#7ccf6e')); };
const lamba = (X, Z, s) => { const [x, y] = P(X, 0, Z), m = F / Z; return at(x, y, line(`M0 0V${n(-4 * m)}Q0 ${n(-4.8 * m)} ${n(-s * .8 * m)} ${n(-4.7 * m)}`, '#2c4a5a', m * .13) + rect(-m * .16, -m * .5, m * .32, m * .5, 2, '#2c4a5a') + path(`M${n(-s * .8 * m - .28 * m)} ${n(-4.3 * m)}h${n(.56 * m)}l${n(-.12 * m)} ${n(-.42 * m)}h${n(-.32 * m)}Z`, '#ffe9a0')); };
t += agac(4.1, 30) + agac(-4.1, 27) + lamba(3.7, 22, 1) + lamba(-3.7, 20, -1) + agac(4.15, 16.5) + agac(-4.15, 15.5);
const RENKB = [SARI, '#2f8fe6', '#49a955', KIR, TUR, '#c86bd8'], ip = (Z, Y, k, sar) => { const [x1, y1] = P(-5, Y, Z), [x2] = P(5, Y, Z), e = u => [x1 + (x2 - x1) * u, y1 + Math.sin(u * Math.PI) * sar]; return line(`M${n(x1)} ${n(y1)}Q${n((x1 + x2) / 2)} ${n(y1 + sar * 2)} ${n(x2)} ${n(y1)}`, LACI, 2.4) + many(k, i => { const [x, y] = e((i + .5) / k), w = (x2 - x1) / k * .34; return path(`M${n(x - w)} ${n(y - 1)}H${n(x + w)}L${n(x)} ${n(y + w * 2.1)}Z`, RENKB[i % 6]); }); };
t += ip(30, 8.2, 11, 12) + ip(15, 7.3, 13, 26);
body += rect(CX - 12, CY + 4, CW + 40, CH + 26, 22, '#081a52', 'opacity=".4"') + rect(CX - 28, CY - 28, CW + 56, CH + 56, 22, '#8a5210') + rect(CX - 28, CY - 28, CW + 56, CH + 50, 22, 'url(#rn-cerceve)') + rect(CX - 21, CY - 21, CW + 42, CH + 36, 17, 'none', 'stroke="#fff3c4" stroke-width="3" opacity=".75"') + rect(CX - 7, CY - 7, CW + 14, CH + 14, 13, '#9a5f14') + [[CX - 14, CY - 14], [CX + CW + 14, CY - 14], [CX - 14, ALT + 12], [CX + CW + 14, ALT + 12]].map(([x, y]) => circ(x, y, 21, '#b8741a') + circ(x, y - 2, 19, '#f3bb42') + circ(x - 7, y - 2, 5.5, 'none', 'stroke="#9a5f14" stroke-width="2.6"') + circ(x + 7, y - 2, 5.5, 'none', 'stroke="#9a5f14" stroke-width="2.6"')).join('');
body += g(t, 'clip-path="url(#rn-tablo)"');

// ---------- yol: tablodan çıkıp odaya iner ----------
const kos = (X1, X2, Z1, Z2) => poly([P(X1, 0, Z1), P(X2, 0, Z1), P(X2, 0, Z2), P(X1, 0, Z2)]);
body += path(poly([[VX - 250, ALT - 8], [VX + 262, ALT - 8], [VX + 640, 1010], [VX - 620, 1010]]), '#081a52', 'opacity=".25"');
for (const s of [-1, 1]) { const z = 10.35; body += path(poly([P(YOL * s, 0, z), P((YOL + .42) * s, 0, z), P((YOL + .42) * s, 0, 4.5), P(YOL * s, 0, 4.5)]), s > 0 ? '#d3c2a4' : '#efe2c8') + path(poly([P((YOL + .42) * s, 0, z), P((YOL + .5) * s, -.12, z), P((YOL + .5) * s, -.25, 4.5), P((YOL + .42) * s, 0, 4.5)]), '#a89470') + many(7, i => { const k = 4.9 + i * .85; return line(`M${P(YOL * s, 0, k).map(n).join(' ')}L${P((YOL + .42) * s, 0, k).map(n).join(' ')}`, '#a89470', 16 / k); }); }
body += path(kos(-YOL, YOL, 66, 4.5), 'url(#rn-yol)') + q([[-YOL, 0, 66], [-YOL + .14, 0, 66], [-YOL + .14, 0, 4.5], [-YOL, 0, 4.5]], '#5a5570', 'opacity=".6"') + q([[YOL, 0, 66], [YOL - .14, 0, 66], [YOL - .14, 0, 4.5], [YOL, 0, 4.5]], '#5a5570', 'opacity=".6"');
/** Nerdy bize doğru koştuğu için yol geriye akar: her parça bir aralık öteye küçülür */
const YAKIN = Z => Z < 9 ? ';animation-timing-function:cubic-bezier(.28,.42,.62,.88)' : '', akar = (Z, ic, sinif = 'git') => `<g class="rn-${sinif}" style="--k:${(Z / (Z + D)).toFixed(4)}${YAKIN(Z)}">${ic}</g>`, W3 = YOL / 3;
let ak = `<g class="rn-gir">${[-W3, W3].map(x => path(kos(x - .09, x + .09, 2.9, 4.6), '#fffaf0')).join('')}</g>`; for (let i = 0; i < 11; i++) { const Z = 4.6 + i * D; ak += akar(Z, line(`M${P(-YOL + .15, 0, Z + .4).map(n).join(' ')}L${P(YOL - .15, 0, Z + .4).map(n).join(' ')}M${P(-YOL + .15, 0, Z + 2).map(n).join(' ')}L${P(YOL - .15, 0, Z + 2).map(n).join(' ')}`, '#5a5570', 26 / Z, 'opacity=".4"') + [-W3, W3].map(x => path(kos(x - .09, x + .09, Z, Z + 1.7), '#fffaf0')).join('')); }
body += ak + path(kos(-YOL, YOL, 12.2, 9.2), '#3a3550', 'opacity=".12"');

// ---------- trafik: gözlüklü tramvay ve dolmuş ----------
const tram = shadow(0, 2, 62, 9, .4) + rect(-46, -14, 92, 12, 4, LACI) + rect(-54, -152, 108, 142, 15, '#9e1f1a') + rect(-54, -154, 108, 138, 15, KIR) + path('M-54 -96V-139Q-54 -154 -39 -154H39Q54 -154 54 -139V-96Z', KAG) + rect(-58, -162, 116, 14, 7, '#7d1712') + rect(-30, -178, 60, 18, 5, LACI) + text(0, -164, 13, SARI, 'NERDY') + rect(-45, -141, 26, 40, 5, '#3f6f96') + rect(-15, -141, 30, 40, 5, '#3f6f96') + rect(19, -141, 26, 40, 5, '#3f6f96') + path('M-41 -105L-26 -139H-21L-36 -105ZM-9 -105L6 -139H11L-4 -105Z', '#fff', 'opacity=".35"') + rect(-54, -98, 108, 5, 0, SARI) + goz(-20, -64, 17, LACI) + goz(20, -64, 17, LACI) + line('M-4 -67Q0 -71 4 -67', LACI, 4) + path('M-20 -40Q0 -26 20 -40Q18 -22 0 -22Q-18 -22 -20 -40Z', '#5c0f12') + circ(-44, -44, 6, '#ff8f7a', 'opacity=".7"') + circ(44, -44, 6, '#ff8f7a', 'opacity=".7"');
const dolmus = shadow(0, 2, 62, 9, .4) + rect(-46, -12, 22, 14, 4, LACI) + rect(24, -12, 22, 14, 4, LACI) + rect(-54, -112, 108, 104, 16, '#c98a10') + rect(-54, -114, 108, 100, 16, SARI) + rect(-45, -106, 90, 38, 9, '#3f6f96') + path('M-34 -70L-14 -104H-4L-24 -70Z', '#fff', 'opacity=".4"') + rect(-32, -130, 64, 18, 5, '#fff') + text(0, -116, 13, LACI, 'DOLMUŞ') + goz(-24, -45, 15, LACI) + goz(24, -45, 15, LACI) + line('M-9 -46Q0 -51 9 -46', LACI, 4) + line('M-10 -28Q0 -21 10 -28', LACI, 4) + rect(-54, -20, 108, 9, 4, '#e9e4d6') + rect(-17, -19, 34, 9, 2, '#fff') + text(0, -11.5, 8, LACI, '34 NERD');
const arac = (ic, X, Z, w, gec) => { const [x, y] = P(X, 0, Z); return at(x, y, g(ic, `class="rn-arac" style="animation-delay:-${gec}s"`), { s: n(w * F / Z) / 108 }); };
body += arac(dolmus, 2 * W3, 15.6, 1.95, .2) + arac(tram, -2 * W3, 13.4, 2, 0);
// sağ şeritte simitler, sol şeritte koni
body += many(5, i => { const Z = 5.35 + i * D * .62, [x, y] = P(2 * W3, 1.25, Z), m = F / Z; return `<g class="rn-${i === 0 ? 'ilk' : i === 4 ? 'son' : 'git'}" style="--k:${(Z / (Z + D * .62)).toFixed(4)}${YAKIN(Z)}">${ell(x, P(0, 0, Z)[1], m * .34, m * .07, '#1a1433', 'opacity=".3"') + simit(x, y, m * .44, i < 3 ? 11 : 6)}</g>`; });
{ const [x, y] = P(-2 * W3, 0, 5.9); body += at(x, y, shadow(0, 2, 62, 11, .35) + slab(-52, -16, 104, 20, 7, dark(TUR, .1)) + path('M-34 -14L-10 -122Q0 -130 10 -122L34 -14Z', TUR) + path('M-28 -42L-21 -72H21L28 -42Z', '#fff') + path('M-15 -96L-11 -116H11L15 -96Z', '#fff') + path('M10 -122L34 -14H14L2 -124Z', '#7a2c00', 'opacity=".22"') + goz(-11, -82, 9, LACI) + goz(11, -82, 9, LACI)); }

// ---------- sol: kitaplık; bir kitabın yeri boş ----------
const SX = 34, SW = 262, raf = [190, 316, 442, 568, 700]; let kt = rect(SX + 10, 120, SW, 730, 10, '#081a52', 'opacity=".35"') + rect(SX, 108, SW, 742, 10, dark(AHSAP, .35)) + rect(SX, 108, SW, 734, 10, AHSAP) + rect(SX + 14, 122, SW - 28, 708, 5, '#4a2412') + slab(SX - 14, 92, SW + 28, 24, 6, lite(AHSAP, .12)) + slab(SX - 10, 832, SW + 20, 24, 5, dark(AHSAP, .15));
const CILT = [KIR, '#2e9e63', SARI, '#2f6fe4', '#8c62d8', TUR, '#12a59b', '#ff8fb5', KAG];
const kutu = (x, y, w, h) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
raf.concat(818).forEach((y, ri) => { let golg = '', ser = '', x = SX + 18, ust = ri === 0 ? 122 : raf[ri - 1] + 14, enc = y - ust - 14; while (x < SX + SW - 34) { const w = 15 + r() * 17, h = enc * (.68 + r() * .28), c = CILT[Math.floor(r() * CILT.length)]; if (ri === 2 && x > SX + 74 && x < SX + 190) { x = SX + 190; continue; } if (x + w > SX + SW - 16) break; const eg = r() < .1 && x > SX + 40 ? -7 : 0; if (!eg) { golg += kutu(x + w * .68, y - h, w * .32, h); if (c !== KAG) ser += kutu(x + 3, y - h + 10, w - 6, 4) + kutu(x + 3, y - 18, w - 6, 3); } kt += g(rect(x, y - h, w, h, 3, c) + (eg || c === KAG ? path(kutu(x + 3, y - h + 10, w - 6, 4) + kutu(x + 3, y - 18, w - 6, 3), c === KAG ? KIR : KAG) : '') + (w > 26 ? circ(x + w / 2 - 5.5, y - h * .55, 4.6, '#fff', `stroke="${LACI}" stroke-width="2"`) + circ(x + w / 2 + 5.5, y - h * .55, 4.6, '#fff', `stroke="${LACI}" stroke-width="2"`) : ''), eg ? `transform="rotate(${eg} ${n(x)} ${y})"` : ''); x += w + 1.5; } kt += path(golg, '#000', 'opacity=".14"') + path(ser, KAG, 'opacity=".8"') + slab(SX + 10, y, SW - 20, 14, 3, lite(AHSAP, .08)); });
kt += rect(SX + 84, 340, 96, 98, 5, '#2a1208') + rect(SX + 90, 346, 84, 92, 4, 'none', `stroke="${SARI}" stroke-width="3" stroke-dasharray="9 8"`) + line(`M${SX + 84} 340l28 20M${SX + 84} 362q14 0 18 -9t10 -13`, '#fff', 1.4, 'opacity=".35"') + at(SX + 132, 398, g(rect(-46, -22, 92, 46, 5, '#c9b88e') + rect(-46, -24, 92, 46, 5, KAG) + rect(-46, -24, 92, 14, 5, KIR) + text(0, -13, 10.5, '#fff', 'İADE TARİHİ') + text(0, 11, 19, EM, 'GEÇTİ!')), { r: -6 });
kt += rect(SX + 40, 70, 182, 34, 7, dark(EM, .3)) + rect(SX + 40, 66, 182, 34, 7, EM) + rect(SX + 44, 70, 174, 26, 5, 'none', `stroke="${KAG}" stroke-width="2"`) + text(SX + 131, 91, 21, KAG, 'KÜTÜPHANE') + g(path('M0 0C-22 -8 -26 -30 -20 -42C-8 -36 -2 -20 0 0C2 -24 10 -40 24 -44C26 -28 18 -8 0 0Z', '#2e9e63') + path('M-16 0H16L12 24H-12Z', TUR), `transform="translate(${SX + 246} 66)"`);
body += shadow(SX + SW / 2, 868, 160, 12, .35) + kt;

// ---------- sağ: sokak tabelası, madalyalar, simit arabası ve hırsız martı ----------
body += g(rect(1322, 90, 246, 134, 14, '#081a52', 'opacity=".35" transform="translate(7 11)"') + rect(1322, 90, 246, 134, 14, '#cdbb8f') + rect(1322, 86, 246, 134, 14, KAG) + rect(1329, 93, 232, 120, 9, 'none', `stroke="${EM}" stroke-width="4"`) + path('M1331 126V102Q1331 95 1338 95H1552Q1559 95 1559 102V126Z', KIR) + text(1445, 118, 18, '#fff', 'NERD MAHALLESİ') + text(1445, 170, 45, EM, 'RunNerd') + text(1445, 200, 21, LACI, 'Koşan Sokak, No 34') + circ(1337, 153, 4, '#9a8c66') + circ(1553, 153, 4, '#9a8c66'), 'transform="rotate(2 1445 153)"');
const madalya = (x, c, no, gec) => circ(x, 262, 7, '#ffdf7a') + g(path(`M${x - 18} 262L${x - 4} 262L${x + 8} 326H${x - 8}Z`, KIR) + path(`M${x + 18} 262L${x + 4} 262L${x - 8} 326H${x + 8}Z`, EM) + circ(x, 350, 29, dark(c, .3)) + circ(x, 348, 27, c) + circ(x, 348, 20, 'none', `stroke="${lite(c, .5)}" stroke-width="2.5"`) + text(x, 357, 25, dark(c, .55), no), `class="rn-sal" style="animation-delay:-${gec}s"`);
body += madalya(1372, '#c9d3df', 2, 1.1) + madalya(1446, '#ffcf3d', 1, 0) + madalya(1520, '#d98a4b', 3, 2.2);
const AX = 1452; let ar = shadow(AX, 902, 160, 14, .4) + line(`M${AX - 118} 760L${AX - 170} 716`, '#5a230c', 13) + circ(AX - 176, 711, 10, KIR);
ar += slab(AX - 124, 734, 248, 96, 12, KIR) + rect(AX - 124, 800, 248, 14, 0, SARI) + text(AX, 786, 40, KAG, 'SİMİT') + rect(AX - 112, 596, 224, 142, 8, '#cfeaf8', 'opacity=".55"');
const yigin = [[-78, 716], [-26, 716], [26, 716], [78, 716], [-52, 684], [0, 684], [52, 684], [-26, 652], [26, 652]]; ar += yigin.map(([x, y]) => simit(AX + x, y, 27, 8)).join('') + path(`M${AX - 100} 734L${AX - 46} 600H${AX - 14}L${AX - 68} 734Z`, '#fff', 'opacity=".28"') + rect(AX - 116, 596, 9, 142, 3, SARI) + rect(AX + 107, 596, 9, 142, 3, SARI);
ar += many(8, i => path(`M${AX - 136 + i * 34} 562H${AX - 102 + i * 34}V594A17 15 0 0 1 ${AX - 136 + i * 34} 594Z`, i % 2 ? KAG : KIR)) + slab(AX - 140, 546, 280, 24, 8, '#b8291a') + [-70, 70].map(x => { const cx = AX + x; return circ(cx, 856, 44, LACI) + circ(cx, 856, 35, SARI) + circ(cx, 856, 28, '#c98a10') + many(4, i => line(`M${n(cx - Math.cos(i * .785 + .3) * 34)} ${n(856 - Math.sin(i * .785 + .3) * 34)}L${n(cx + Math.cos(i * .785 + .3) * 34)} ${n(856 + Math.sin(i * .785 + .3) * 34)}`, SARI, 5)) + circ(cx, 856, 9, KIR); }).join('');
// martı, ağzında simit
ar += at(AX - 20, 546, g(line('M-8 0V-18M10 0V-18M-14 0h10M4 0h10', TUR, 4.5) + path('M-52 -46C-50 -14 -18 -10 8 -12C40 -14 62 -30 78 -56C56 -52 44 -58 30 -62Z', '#fff') + path('M-14 -44C4 -20 44 -26 80 -58C52 -56 30 -72 6 -64C-12 -60 -18 -52 -14 -44Z', '#aebdd0') + path('M56 -48L92 -64L78 -46Z', LACI) + circ(-42, -66, 27, '#fff') + path('M-60 -60C-84 -62 -96 -54 -98 -47C-84 -46 -70 -48 -58 -50Z', SARI) + path('M-98 -47C-94 -44 -90 -45 -88 -47Z', KIR) + goz(-52, -72, 9.5, LACI) + goz(-31, -72, 9.5, LACI) + simit(-88, -30, 21, 8) + line('M-64 -88L-48 -84', LACI, 3.5), 'class="rn-marti"'));
body += ar;

// ---------- geciken kitap ----------
/** (0,0) kitabın ortası; 260 x 190 */
const kitap = (sayfa, yazi, yuz) => path('M-134 -80Q-70 -96 0 -78Q70 -96 134 -80V84Q70 70 0 88Q-70 70 -134 84Z', dark(BORDO, .35)) + path('M-134 -86Q-70 -102 0 -84Q70 -102 134 -86V78Q70 64 0 82Q-70 64 -134 78Z', BORDO) + [[-134, -86], [134, -86], [-134, 78], [134, 78]].map(([x, y]) => { const a = -Math.sign(x), b = -Math.sign(y); return path(`M${x} ${y}h${26 * a}L${x} ${y + 26 * b}Z`, SARI); }).join('') + path('M-122 -84Q-62 -98 0 -76V72Q-62 52 -122 66Z', sayfa) + path('M122 -84Q62 -98 0 -76V72Q62 52 122 66Z', sayfa) + path('M0 -76V72Q-18 62 -34 59V-88Q-16 -84 0 -76Z', '#b79a5e', 'opacity=".28"') + line('M0 -76V72', '#a5874c', 2.5) + yazi + yuz;
const satir = many(6, i => line(`M-108 ${n(-66 + i * 21)}Q-66 ${n(-74 + i * 21)} -18 ${n(-62 + i * 21)}M108 ${n(-66 + i * 21)}Q66 ${n(-74 + i * 21)} 18 ${n(-62 + i * 21)}`, '#cbb684', 3.4));
const DIS = 'M-44 24L-34 40L-24 23L-13 39L0 22L13 39L24 23L34 40L44 24Z', KIZGIN = goz(-46, -22, 33, SARI, .28) + goz(46, -22, 33, SARI, .28) + line('M-13 -24Q0 -33 13 -24', SARI, 7) + path('M-92 -72L-14 -44L-18 -30L-92 -56Z', '#4a0f28') + path('M92 -72L14 -44L18 -30L92 -56Z', '#4a0f28') + g(path('M-46 26Q0 18 46 26Q50 62 0 62Q-50 62 -46 26Z', '#4a0f28') + g(path(DIS, '#fff') + path('M-40 64L-30 50L-19 62L-8 50L4 62L16 50L28 62L40 50V66H-40Z', '#fff'), 'clip-path="url(#rn-agiz)"'), 'class="rn-cene"') + g(path('M-9 58H11V128L1 116L-9 128Z', KIR) + path('M-9 58H0V122L-9 128Z', '#fff', 'opacity=".18"'), 'class="rn-dil"');
const KX = 486, KY = 424; body += at(KX, KY, g(kitap('url(#rn-sayfa)', satir, KIZGIN), 'class="rn-kitap"'), { s: 1.12 }) + g(line('M330 356q-34 -14 -58 -6M322 414h-62M334 474q-32 16 -56 12', '#fff', 7, 'opacity=".8"'), 'class="rn-yan"');

// ---------- Nerdy ----------
const NX = 800, NY = 912, NS = 2.5;
body += ell(NX, 918, 124, 17, '#1a1433', 'opacity=".38"') + [[-112, 0], [112, .5], [-78, .3], [88, .75]].map(([x, d]) => circ(NX + x, 908, 15, '#e9e2f2', `class="rn-toz" style="animation-delay:-${d}s"`)).join('') + at(NX, NY, g(KISI.replace(/^<ellipse[^>]*>/, ''), `transform="scale(${NS}) translate(-80 -146)"`), { x2: 'class="kisi"' });
body += [[-128, 560, -34, 0], [-108, 520, -26, .5], [130, 540, 36, .8], [112, 508, 24, .25]].map(([x, y, k, d]) => path(`M${NX + x} ${y}q11 15 0 21q-11 -6 0 -21Z`, '#bfeaff', `stroke="#5fb4e2" stroke-width="2" class="rn-ter" style="--x:${k}px;animation-delay:-${d}s"`)).join('');
body += many(20, () => circ(r() * 1600, 100 + r() * 540, 1.4 + r() * 2, '#fff', `opacity="${n(.15 + r() * .3)}"`)) + rect(0, 0, 1600, 1000, 0, 'url(#rn-kenar)');

// ---------- ışık kapanınca: kitabın asıl derdi ----------
let o = rect(0, 0, 1600, 1000, 0, '#070a22', 'opacity=".9"');
let gece = '', gP = '', gG = ''; const gBas = rect(CX, CY, CW, CH, 0, '#1a1450') + many(34, () => circ(CX + 230 + r() * 480, CY + r() * 230, 1.2 + r() * 2.2, '#fff', `opacity="${n(.4 + r() * .6)}"`)) + path('M786 262H814V366H786ZM779 256L800 206L821 256Z', '#0d0a30') + rect(796, 276, 8, 11, 3, SARI);
for (const s of [-1, 1]) evler[s].slice().reverse().forEach(([a, b, h, c], ters) => { const no = 5 - ters, X = 5 * s, u = b - a; gece += q([[X, 0, a], [X, h, a], [X, h, b], [X, 0, b]], mix('#120e3a', c, .16)); if (no > 4) return; for (let y = 4.4; y + 1.9 < h; y += 2.75) { const k = no < 2 ? 3 : 2; for (let i = 0; i < k; i++) { const z1 = a + u * (.12 + i * .8 / k), z2 = z1 + u * .8 / k * .56, acik = (i * 3 + no * 2 + (y * 4 | 0) + (s > 0 ? 1 : 0)) % 3; if (acik) gP += q([[X, y, z1], [X, y + 1.66, z1], [X, y + 1.66, z2], [X, y, z2]], '#ffdf7a'); if (acik === 1 && no < 3) { const [ex, ey] = P(X, y + .8, (z1 + z2) / 2), m = 70 / a; gG += circ(ex - m * .62, ey, m * .55, '#1a1450') + circ(ex + m * .62, ey, m * .55, '#1a1450') + circ(ex - m * .62, ey, m * .24, '#fff') + circ(ex + m * .62, ey, m * .24, '#fff'); } } } });
const ampul = (Z, Y, k, sar) => { const [x1, y1] = P(-5, Y, Z), [x2] = P(5, Y, Z); return line(`M${n(x1)} ${n(y1)}Q${n((x1 + x2) / 2)} ${n(y1 + sar * 2)} ${n(x2)} ${n(y1)}`, '#0d0a30', 3) + many(k, i => { const u = (i + .5) / k, x = x1 + (x2 - x1) * u, y = y1 + Math.sin(u * Math.PI) * sar + 7, c = ['#6fe9ff', '#ff8ad6', '#ffdf7a', '#9dff7a'][i % 4]; return circ(x, y, 15, c, 'opacity=".22"') + circ(x, y, 6.5, c); }); };
o += g(gBas + gece + gP + gG + ampul(30, 8.2, 9, 12) + ampul(15, 7.3, 11, 26), 'clip-path="url(#rn-tablo)"') + rect(CX - 4, CY - 4, CW + 8, CH + 8, 12, 'none', 'stroke="#ffdf7a" stroke-width="4" opacity=".7"') + path(kos(-YOL, YOL, 66, 4.5), '#120e36', 'opacity=".6"');
o += [[-W3, '#6fe9ff'], [W3, '#ff8ad6']].map(([x, c]) => many(9, i => { const Z = 4.6 + i * D; return i === 1 ? '' : path(kos(x - .2, x + .2, Z, Z + 1.8), c, 'opacity=".25"') + path(kos(x - .09, x + .09, Z, Z + 1.7), c); })).join('') + [[-YOL, '#6fe9ff'], [YOL, '#ff8ad6']].map(([x, c]) => path(kos(x - .06, x + .06, 66, 4.5), c, 'opacity=".9"')).join('');
o += [[-2 * W3, 13.4, 2, -64], [2 * W3, 15.6, 1.95, -45]].map(([X, Z, w, gy], i) => { const [x, y] = P(X, 0, Z), s = w * F / Z / 108, d = i ? 24 : 20; return [-1, 1].map(k => glow(x + k * d * s, y + gy * s, 44, 'rn-hale', 'opacity=".8"') + circ(x + k * d * s, y + gy * s, 13 * s, '#fff3c4') + circ(x + k * d * s, y + gy * s, 6 * s, LACI)).join(''); }).join('');
// kitap: "Son üç sayfam kaldı"
const UZGUN = [-46, 46].map(x => circ(x, -34, 27, '#fff') + g(circ(x, -29, 15, LACI) + circ(x - 5, -35, 5.5, '#fff') + circ(x + 5, -24, 3, '#fff'), 'class="goz" data-r="6"') + circ(x, -34, 27, 'none', `stroke="${SARI}" stroke-width="7"`)).join('') + line('M-18 -36Q0 -45 18 -36', SARI, 7) + line('M-82 -60Q-62 -80 -32 -76M82 -60Q62 -80 32 -76', '#4a0f28', 8) + ell(-88, -8, 12, 7, '#ff8fb5', 'opacity=".7"') + ell(88, -8, 12, 7, '#ff8fb5', 'opacity=".7"') + line('M-13 4Q0 -5 13 4', '#4a0f28', 6) + path('M64 -4q9 13 0 18q-9 -5 0 -18Z', '#6fc8ff') + text(-60, 41, 28, BORDO, 'Son 3') + text(60, 38, 22, BORDO, 'sayfam') + text(60, 57, 17, BORDO, 'kaldı…');
o += glow(KX, KY, 330, 'rn-hale', 'opacity=".6"') + at(KX, KY, kitap('#fff6d2', '', UZGUN), { s: 1.12, r: -5 });
// raftaki boş yer ve simitler
o += rect(SX + 90, 346, 84, 92, 4, 'none', 'stroke="#6fe9ff" stroke-width="4" stroke-dasharray="9 8"') + text(SX + 132, 388, 22, '#6fe9ff', 'Evim') + text(SX + 132, 414, 22, '#6fe9ff', 'burası') + text(1448, 173, 45, '#6fe9ff', 'RunNerd', 'transform="rotate(2 1445 153)"') + yigin.map(([x, y]) => circ(AX + x, y, 18, 'none', 'stroke="#ffb52e" stroke-width="6" opacity=".55"')).join('') + [[-72, -72], [-51, -72]].map(([x, y]) => circ(AX + x, 546 + y, 8, '#fff') + circ(AX + x, 547 + y, 4, '#070a22')).join('');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 13 - 146) * NS, circ(0, 0, 40, '#0a0d2a') + `<circle r="42" fill="none" stroke="${TUR}" stroke-width="8"/>` + ell(0, 0, 24, 27, '#fff') + g(circ(0, 0, 13, '#0d1117'), 'class="goz" data-r="9"')); o += gz(61) + gz(99);

/** Art arda gelen aynı renkli yolları tek yola diker (dosya küçülür) */
const dik = s => { let once; do { once = s; s = s.replace(/<path d="([^"]*)" fill="([^"]*)" \/>(<path d="[^"]*" fill="\2" \/>)+/g, (m, _, c) => `<path d="${[...m.matchAll(/ d="([^"]*)"/g)].map(x => x[1]).join('')}" fill="${c}" />`); } while (once !== s); return s; };
save('runnerd', { defs, css, body: dik(body), ortu: dik(o) });
