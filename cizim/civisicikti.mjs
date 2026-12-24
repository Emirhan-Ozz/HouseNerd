// Çivisi Çıktı: Kıskaç'ın sanat galerisi. Üç çivi, bir ip, ipine hiç güvenmeyen bir tablo. Önek: cc-
import { save, rng, many, n, rect, circ, ell, path, line, g, at, poly, star, lin, rad, glow, shadow, mix, dark, lite, slab } from './lib.mjs';

const r = rng(41);
const BORDO = '#6E1F2B', ALTIN = '#F2C14E', MERMER = '#F4E9D8', PETROL = '#1E3A3A', YENGEC = '#E4572E';
const KIRMIZI = '#E5383B', MAVI = '#3F8DF0', SARI = '#FFCF3D';

const LALE = 'M0 34C-27 24 -27 -10 -15 -36C-9 -24 -5 -18 0 -11C5 -18 9 -24 15 -36C27 -10 27 24 0 34ZM-2 36h4v34h-4ZM-3 66C-26 62 -36 44 -36 26C-18 30 -5 44 -3 66ZM3 66C26 62 36 44 36 26C18 30 5 44 3 66Z';
const defs = lin('cc-duvar', [[0, '#521521'], [.45, '#7d2632'], [1, '#6b1d2a']]) + `<pattern id="cc-desen" width="130" height="190" patternUnits="userSpaceOnUse"><path d="${LALE}" transform="translate(65 48)" fill="#ffb59a"/><path d="${LALE}" transform="translate(0 143)" fill="#ffb59a"/><path d="${LALE}" transform="translate(130 143)" fill="#ffb59a"/></pattern>`
  + lin('cc-altin', [[0, '#ffe59a'], [.45, ALTIN], [1, '#a9702a']]) + lin('cc-altin2', [[0, '#b77a2c'], [.5, '#f7d06a'], [1, '#8a5520']], 'h') + lin('cc-mermer', [[0, '#fffaf0'], [1, '#d3bfae']]) + lin('cc-mermerH', [[0, '#cbb5a6'], [.3, '#fffaf0'], [.7, '#efe0cf'], [1, '#a58c84']], 'h')
  + lin('cc-lambri', [[0, '#28504f'], [1, '#1a3436']]) + lin('cc-yergolge', [[0, '#3a0f1c', .55], [.4, '#3a0f1c', .1], [1, '#3a0f1c', .5]]) + rad('cc-spot', [[0, '#ffe7b0', .62], [.5, '#ffcf87', .2], [1, '#ffcf87', 0]])
  + lin('cc-huzme', [[0, '#fff0c4', .5], [1, '#ffdf9a', 0]]) + rad('cc-lamba', [[0, '#fff6d6', 1], [.4, '#ffd877', .5], [1, '#ffd877', 0]]) + rad('cc-golge', [[.48, '#1c0510', 0], [1, '#1c0510', .68]], .5, .5, .74)
  + lin('cc-kabuk', [[0, '#ffbd7e'], [.4, '#ff8a48'], [1, '#ec5a2c']]) + lin('cc-kol', [[0, '#ff9a55'], [1, '#e4572e']]) + rad('cc-goz', [[.6, '#c9a58c', 0], [1, '#a8745c', .55]], .5, .62, .6)
  + lin('cc-minder', [[0, '#fffaf0'], [.5, '#f6e6cf'], [1, '#cfae95']]) + lin('cc-tuval', [[0, '#27605f'], [.6, '#5f9a84'], [1, '#d9b76a']]) + lin('cc-nerdy', [[0, '#b9e6a0'], [.4, '#93cf7b'], [1, '#5fae58']]) + lin('cc-celik', [[0, '#f3f6fb'], [1, '#8d99ad']], 'h')
  + '<clipPath id="cc-gk"><circle r="37"/></clipPath>' + rad('cc-gece', [[0, '#0b0714', 0], [.16, '#0b0714', .12], [.42, '#0b0714', .62], [1, '#0b0714', .8]], .5, .22, .62);

const css = `
.cc-yazi{font-weight:800;font-family:Rubik,'Segoe UI',system-ui,sans-serif;text-anchor:middle}
.cc-salla{animation:cc-salla 5.4s ease-in-out infinite alternate;transform-origin:800px 120px}
.cc-ip{transform-origin:800px 130px}
.cc-nefes{animation:cc-nefes 3s ease-in-out infinite;transform-origin:0 0}
.cc-sap{animation:cc-sap 6s ease-in-out infinite;transform-origin:0 -240px}
.cc-cene{animation:cc-cene 4.6s ease-in-out infinite;transform-origin:0 0}
.cc-cene2{animation:cc-cene2 4.6s ease-in-out infinite;transform-origin:0 0}
.cc-kapak{animation:cc-kirp 5.8s infinite}
.cc-bak{animation:cc-bak 7s ease-in-out infinite}
.cc-ter{animation:cc-ter 2.6s ease-in infinite}
.cc-toz{animation:cc-toz 11s linear infinite}
.cc-isik{animation:cc-isik 5s ease-in-out infinite alternate}
.cc-z{animation:cc-z 4s ease-in-out infinite}
.cc-fare{animation:cc-fare 12s ease-in-out infinite}
.cc-denge{animation:cc-denge 1.5s ease-in-out infinite alternate;transform-origin:0 0}
.zil .cc-tablo{animation:cc-dus 3s ease-out}
.zil .cc-ip{animation:cc-esne 3s ease-out}
.zil .cc-cene,.zil .cc-cene2{animation-duration:.36s;animation-name:cc-sakla}
.zil .cc-nefes{animation:cc-zip .5s ease-in-out infinite}
.zil .cc-sapka{animation:cc-sapka 3s ease-out}
@keyframes cc-salla{from{transform:rotate(-.75deg)}to{transform:rotate(.75deg)}}
@keyframes cc-nefes{50%{transform:scale(1.014,.984)}}
@keyframes cc-sap{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2.5deg)}}
@keyframes cc-cene{0%,70%,86%,100%{transform:rotate(0)}78%{transform:rotate(-9deg)}}
@keyframes cc-cene2{0%,70%,80%,90%,100%{transform:rotate(0)}75%,85%{transform:rotate(-17deg)}}
@keyframes cc-sakla{50%{transform:rotate(-19deg)}}
@keyframes cc-kirp{0%,93%,100%{transform:translateY(0)}96.5%{transform:translateY(62px)}}
@keyframes cc-bak{0%,30%,100%{transform:translateX(0)}40%,58%{transform:translateX(5px)}68%,88%{transform:translateX(-5px)}}
@keyframes cc-ter{0%{transform:translateY(-6px);opacity:0}25%{opacity:1}100%{transform:translateY(34px);opacity:0}}
@keyframes cc-toz{0%{transform:translate(0,0);opacity:0}20%,70%{opacity:.75}100%{transform:translate(50px,-130px);opacity:0}}
@keyframes cc-isik{from{opacity:.8}to{opacity:1}}
@keyframes cc-z{0%,100%{transform:translateY(5px);opacity:.45}50%{transform:translateY(-7px);opacity:1}}
@keyframes cc-fare{0%,8%,100%{transform:translateX(-46px)}46%,56%{transform:translateX(46px)}}
@keyframes cc-denge{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
@keyframes cc-dus{0%,8%{transform:translateY(0)}16%{transform:translateY(34px)}25%{transform:translateY(-10px)}34%{transform:translateY(20px)}44%{transform:translateY(-5px)}54%{transform:translateY(9px)}66%{transform:translateY(-2px)}78%,100%{transform:translateY(0)}}
@keyframes cc-esne{0%,8%{transform:scaleY(1)}16%{transform:scaleY(1.2)}25%{transform:scaleY(.94)}34%{transform:scaleY(1.118)}44%{transform:scaleY(.97)}54%{transform:scaleY(1.053)}66%{transform:scaleY(.988)}78%,100%{transform:scaleY(1)}}
@keyframes cc-zip{50%{transform:translateY(-13px) scale(.985,1.02)}}
@keyframes cc-sapka{0%,9%{transform:none}18%{transform:translateY(-34px) rotate(-8deg)}30%{transform:translateY(4px)}38%{transform:translateY(-12px) rotate(4deg)}48%,100%{transform:none}}
@media(prefers-reduced-motion:reduce){[class^=cc-]{animation:none!important}}`;

// ================= İP: kesişmeler kendiliğinden bulunur, bir alttan bir üstten geçer =================
const CIVI = [[590, 158, KIRMIZI], [800, 104, MAVI], [1010, 158, SARI]];
const AS = [664, 296], AG = [936, 296]; // tablonun halkaları
const ayna = l => l.map(([x, y]) => [1600 - x, y]).reverse();
const yay = (cx, cy, q, ...a) => a.map(d => [cx + Math.cos(d * Math.PI / 180) * q, cy + Math.sin(d * Math.PI / 180) * q]);
const yarim1 = [AS, [651, 252], [639, 204], ...yay(590, 158, 45, 8, -36, -80, -124, -168, -212, -256), [664, 197], [730, 170]];
const K1 = [...yarim1, [778, 155], ...yay(800, 104, 45, 52, 8, -40, -90, -140, -188, -232), [822, 155], ...ayna(yarim1)];
const yarim2 = [AS, [606, 264], [548, 228], ...yay(590, 158, 77, 165, 205, 250, 295, 335), [676, 180], [734, 226]];
const K2 = [...yarim2, [800, 240], ...ayna(yarim2)].reverse();
/** Catmull-Rom: hem örnek noktalar hem kısa bezier yolu */
function egri(P) {
  const q = [], sn = P.length - 1; let d = `M${P[0].map(n).join(' ')}`;
  for (let i = 0; i < sn; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], e = P[Math.min(sn, i + 2)];
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += `C${[...c1, ...c2, ...c].map(n).join(' ')}`;
    for (let k = 0; k < 24; k++) { const t = k / 24, u = 1 - t; q.push([0, 1].map(j => u * u * u * b[j] + 3 * u * u * t * c1[j] + 3 * u * t * t * c2[j] + t * t * t * c[j])); } }
  q.push(P[sn]); return { q, d };
}
const E1 = egri(K1), E2 = egri(K2), Q = [...E1.q, ...E2.q], BIRLES = E1.q.length - 1;
const uz = [0]; for (let i = 1; i < Q.length; i++) uz.push(uz[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
const kes = [];
for (let i = 0; i < Q.length - 1; i++) for (let j = i + 2; j < Q.length - 1; j++) { if (i === BIRLES || j === BIRLES) continue;
  const [a, b, c, e] = [Q[i], Q[i + 1], Q[j], Q[j + 1]], D = (b[0] - a[0]) * (e[1] - c[1]) - (b[1] - a[1]) * (e[0] - c[0]); if (Math.abs(D) < 1e-9) continue;
  const t = ((c[0] - a[0]) * (e[1] - c[1]) - (c[1] - a[1]) * (e[0] - c[0])) / D, u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / D;
  if (t >= 0 && t < 1 && u >= 0 && u < 1 && a[1] < 285) kes.push([uz[i] + t * (uz[i + 1] - uz[i]), uz[j] + u * (uz[j + 1] - uz[j]), Math.abs(D) / Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.hypot(e[0] - c[0], e[1] - c[1])]); }
const sira = kes.flat().filter((_, i) => i % 3 < 2).sort((a, b) => a - b), tek = s => sira.indexOf(s) % 2 === 0;
/** [üstteki, alttaki, kesişme açısının sinüsü] */
const CAPRAZ = kes.map(([a, b, q]) => tek(a) ? [a, b, q] : [b, a, q]), ust = CAPRAZ.map(c => c[0]);
const yer = s => { let i = 1; while (i < uz.length - 1 && uz[i] < s) i++; const t = (s - uz[i - 1]) / (uz[i] - uz[i - 1] || 1), a = Q[i - 1], b = Q[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, -(b[1] - a[1]) / L, (b[0] - a[0]) / L]; };
const parca = (s, w) => 'M' + [-1, -.5, 0, .5, 1].map(k => { const p = yer(s + k * w); return n(p[0]) + ' ' + n(p[1]); }).join('L');
const burgu = (s0, s1) => { let d = ''; for (let s = Math.ceil(s0 / 10) * 10; s < s1; s += 10) { const a = yer(s - 5), b = yer(s + 5); if (Math.abs(uz[BIRLES] - s) < 12) continue; const x = a[0] - a[2] * 7, y = a[1] - a[3] * 7; d += `M${n(x)} ${n(y)}l${n(b[0] + b[2] * 7 - x)} ${n(b[1] + b[3] * 7 - y)}`; } return d; };
const but = 'stroke-linecap="butt"', IPK = '#6b3a1c', IPR = '#eccb8f', IPG = '#b98546';
const duz = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${but} ${x}/>`;
const hepsi = E1.d + E2.d, pUst = w => ust.map(s => parca(s, w)).join('');
const ip = duz(hepsi, '#23060e', 20, 'opacity=".38" transform="translate(9 13)"') + duz(hepsi, IPK, 21) + duz(hepsi, mix(IPR, IPG, .28), 16) + duz(burgu(12, uz.at(-1) - 12), IPG, 3)
  + duz(CAPRAZ.map(([, a, q]) => parca(a, Math.min(10.5 / q + 12, 27))).join(''), '#3a1408', 20, 'opacity=".3"') + duz(CAPRAZ.map(([, a, q]) => parca(a, Math.min(10.5 / q + 5, 20))).join(''), '#3a1408', 20, 'opacity=".45"') + duz(pUst(19), IPK, 21) + duz(pUst(19.5), mix(IPR, IPG, .28), 16) + duz(ust.map(s => burgu(s - 18, s + 18)).join(''), IPG, 3);

// ================= küçük parçalar =================
const zzz = (x, y, b = 22, c = '#cfe0ff') => at(x, y, g(`<text font-size="${b}" class="cc-yazi" fill="${c}">z</text><text x="${b * .62}" y="${-b * .62}" font-size="${n(b * .74)}" class="cc-yazi" fill="${c}">z</text>`, `class="cc-z" style="animation-delay:-${n(r() * 4)}s"`));
const kapali = (x, y, q, c = '#2a1420', w = 4) => line(`M${n(x - q)} ${n(y)}Q${n(x)} ${n(y + q * .9)} ${n(x + q)} ${n(y)}`, c, w);
/** Portre gözü: beyaz yuvarlak + imleci izleyen bebek */
const pgoz = (x, y, q, uyku, c) => uyku ? kapali(x, y, q * .8, '#2a1420', q * .3) : circ(x, y, q, '#fff') + g(g(circ(x, y, q * .55, '#1a1220') + circ(x - q * .2, y - q * .2, q * .18, '#fff'), `class="goz" data-r="${n(q * .35)}"`), 'class="cc-bak"');

/** Yaldızlı çerçeve; içi (0,0) ortalı w x h, resim önce çizilir, çerçeve taşanı örter */
const cerceve = (w, h, zemin, resim, k = 18) => { const W2 = w / 2 + k, H2 = h / 2 + k, halka = (a, b, c, d, q1, q2) => `M${n(-a + q1)} ${n(-b)}H${n(a - q1)}Q${n(a)} ${n(-b)} ${n(a)} ${n(-b + q1)}V${n(b - q1)}Q${n(a)} ${n(b)} ${n(a - q1)} ${n(b)}H${n(-a + q1)}Q${n(-a)} ${n(b)} ${n(-a)} ${n(b - q1)}V${n(-b + q1)}Q${n(-a)} ${n(-b)} ${n(-a + q1)} ${n(-b)}ZM${n(-c)} ${n(-d)}V${n(d)}H${n(c)}V${n(-d)}Z`;
  return rect(-W2, -H2, W2 * 2, H2 * 2, 8, '#23060e', 'opacity=".42" transform="translate(9 13)"') + rect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 0, zemin) + resim + path(halka(W2, H2, w / 2, h / 2, 9), 'url(#cc-altin)', 'fill-rule="evenodd"') + path(halka(w / 2 + k * .42, h / 2 + k * .42, w / 2, h / 2, 2), '#8a5520', 'fill-rule="evenodd"') + rect(-w / 2 - k * .62, -h / 2 - k * .62, w + k * 1.24, h + k * 1.24, 4, 'none', 'stroke="#fff3c4" stroke-width="2" opacity=".65"')
    + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => circ(a * (W2 - k * .42), b * (H2 - k * .42), k * .46, '#ffe08a') + circ(a * (W2 - k * .42), b * (H2 - k * .42), k * .2, '#a9702a')).join(''); };
/** Çivi başı: duvardan çıkan sap + parlak kubbe */
const civi = (x, y, c, q = 31) => ell(x + 12, y + 17, q * 1.02, q * .96, '#23060e', 'opacity=".45"') + line(`M${x + 6} ${y + 9}L${x} ${y}`, '#8d99ad', q * .7) + circ(x, y + 3, q, dark(c, .42)) + circ(x, y, q, c) + circ(x, y, q * .72, lite(c, .16)) + ell(x - q * .3, y - q * .36, q * .34, q * .2, '#fff', `opacity=".85" transform="rotate(-32 ${n(x - q * .3)} ${n(y - q * .36)})"`) + line(`M${n(x + q * .15)} ${n(y + q * .74)}A${q * .78} ${q * .78} 0 0 0 ${n(x + q * .74)} ${n(y + q * .15)}`, '#fff', 2.5, 'opacity=".45"');

// ================= duvar =================
let body = rect(0, 0, 1600, 1000, 0, 'url(#cc-duvar)') + rect(0, 40, 1600, 640, 0, 'url(#cc-desen)', 'opacity=".1"');
body += glow(800, 330, 620, 'cc-spot', 'class="cc-isik"') + glow(300, 300, 330, 'cc-spot', 'opacity=".55"') + glow(1310, 300, 330, 'cc-spot', 'opacity=".55"');
// tavan silmesi
body += rect(0, 0, 1600, 40, 0, 'url(#cc-mermer)') + rect(0, 36, 1600, 9, 0, '#a9702a') + rect(0, 34, 1600, 6, 0, ALTIN) + path(many(40, i => `M${i * 40 + 8} 12h24v16h-24Z`), '#c9b09e') + path(many(40, i => `M${i * 40 + 8} 12h24v4h-24Z`), '#fff') + rect(0, 45, 1600, 16, 0, '#23060e', 'opacity=".4"');
// ışık huzmeleri
body += [['M424 106L450 92L1010 560H560Z', .3], ['M430 102L446 94L920 560H640Z', .34], ['M1176 106L1150 92L590 560H1040Z', .3], ['M1170 102L1154 94L680 560H960Z', .34]].map(([d, o]) => path(d, 'url(#cc-huzme)', `opacity="${o}"`)).join('') + path('M92 96L128 96L250 420H30Z', 'url(#cc-huzme)', 'opacity=".3"') + path('M1508 96L1472 96L1350 420H1570Z', 'url(#cc-huzme)', 'opacity=".3"');
// lambri
body += rect(0, 672, 1600, 152, 0, 'url(#cc-lambri)') + many(9, i => rect(i * 184 - 28, 700, 156, 96, 6, dark(PETROL, .25)) + rect(i * 184 - 24, 704, 148, 88, 5, '#2b5655') + line(`M${i * 184 - 20} 788V708H${i * 184 + 120}`, '#6ea59c', 2.5, 'opacity=".5"')) + rect(0, 664, 1600, 14, 0, 'url(#cc-altin)') + rect(0, 664, 1600, 3, 0, '#fff3c4', 'opacity=".8"') + rect(0, 678, 1600, 8, 0, '#0c1e20', 'opacity=".5"') + rect(0, 806, 1600, 22, 0, 'url(#cc-mermer)') + rect(0, 824, 1600, 6, 0, '#5a3a38');
// yan sütunlar
body += [0, 1536].map(x => rect(x - 10, 45, 84, 780, 0, '#23060e', 'opacity=".3"') + rect(x, 45, 64, 780, 0, 'url(#cc-mermerH)') + line(`M${x + 14} 96V760M${x + 32} 96V760M${x + 50} 96V760`, '#a58c84', 4, 'opacity=".55"') + rect(x - 8, 45, 80, 34, 4, 'url(#cc-mermer)') + rect(x - 8, 77, 80, 8, 2, ALTIN) + rect(x - 8, 774, 80, 54, 4, 'url(#cc-mermer)') + rect(x - 8, 768, 80, 8, 2, ALTIN)).join('');

// ================= zemin: damalı mermer =================
{ const Y = [828, 852, 886, 934, 1002], ufuk = 560, px = (i, y) => n(800 + i * 150 * (y - ufuk) / 300); let acik = '', koyu = '';
  for (let j = 0; j < 4; j++) for (let i = -9; i < 9; i++) { const d = `M${px(i, Y[j])} ${Y[j]}H${px(i + 1, Y[j])}L${px(i + 1, Y[j + 1])} ${Y[j + 1]}H${px(i, Y[j + 1])}Z`; if (px(i + 1, Y[j]) < 0 || px(i, Y[j]) > 1600) continue; if ((i + j) & 1) koyu += d; else acik += d; }
  body += path(acik, '#efdfcb') + path(koyu, '#b98d86') + line('M90 868l40 14l24 -4M560 960l36 -10l20 8M1230 872l34 10M1410 962l44 -12l16 6M300 950l30 12', '#fff', 2, 'opacity=".55"') + rect(0, 828, 1600, 172, 0, 'url(#cc-yergolge)') + ell(800, 930, 520, 62, '#ffe7b0', 'opacity=".2"'); }

// ================= küçük portreler =================
const hayalet = u => path('M-42 78V-6C-42 -40 -22 -56 0 -56C22 -56 42 -40 42 -6V78Z', '#fffdf6') + path('M14 -54C32 -48 42 -32 42 -6V78H22C30 40 30 -20 14 -54Z', '#cfd6e6') + many(6, i => circ(-26 + (i * 23) % 56, 22 + (i * 17) % 44, 4, ['#f48f86', '#8fd0ea', ALTIN][i % 3])) + ell(-26, 4, 8, 5, '#ffb3c0') + ell(26, 4, 8, 5, '#ffb3c0')
  + (u ? kapali(-15, -14, 8) + kapali(15, -14, 8) + ell(0, 8, 4, 5, '#2a1420') : g(g(ell(-15, -14, 8, 11, '#2a1420') + ell(15, -14, 8, 11, '#2a1420') + circ(-18, -18, 3, '#fff') + circ(12, -18, 3, '#fff'), 'class="goz" data-r="4"'), 'class="cc-bak"') + line('M-7 6Q0 13 7 6', '#2a1420', 4));
const salyangoz = u => path('M-60 50Q-64 34 -46 32L-34 -10Q-30 -26 -18 -20Q-8 -14 -14 6L-10 30H48Q66 34 70 50Z', '#f3c98b') + path('M-60 50Q-62 42 -54 38H60Q68 42 70 50Z', '#cf9450') + circ(20, 2, 38, '#1f7a6b') + path('M20 -36A38 38 0 0 1 58 2Q44 -10 34 -4Q26 -22 8 -12Q0 -26 20 -36Z', '#f2c14e') + path('M58 2A38 38 0 0 1 20 40Q24 26 14 20Q34 18 34 6Q46 10 58 2Z', '#e4572e') + path('M-18 2A38 38 0 0 0 4 36Q6 22 -2 14Q-10 16 -18 2Z', '#3f8df0') + line('M20 2Q26 -6 32 2Q34 18 18 18Q2 16 4 0Q8 -20 28 -18', '#fff6df', 4.5) + line('M-8 -14Q10 -34 32 -28M44 20Q34 34 16 34', '#fff6df', 3, 'opacity=".7"')
  + line('M-28 -14L-36 -40M-20 -14L-14 -42', '#f3c98b', 6) + pgoz(-37, -44, 9, u) + pgoz(-13, -46, 9, u) + line('M-36 8Q-30 13 -24 8', '#7a3f2a', 3.5);
const duduk = u => line('M-6 44V62M10 44V62', '#7a3f2a', 5) + path('M34 -2L62 -22L58 2L66 14L36 18Z', '#2fa58f') + circ(4, 8, 40, '#ffb52e') + path('M4 48A40 40 0 0 0 44 8Q30 30 4 34Q-20 34 -34 20Q-24 48 4 48Z', '#d9861c') + path('M-66 -34H8V-4H-66Q-70 -4 -70 -9V-29Q-70 -34 -66 -34Z', '#ffc94f') + path('M-66 -34H8V-28H-68Q-69 -34 -66 -34Z', '#fff0b8') + rect(-70, -34, 13, 30, 4, '#e4572e') + path('M-26 -34H-8L-14 -22H-26Z', '#5a2a14') + circ(14, 16, 13, '#7a3f12') + circ(16, 19, 8, '#e4572e') + pgoz(12, -14, 10, u) + (u ? '' : line('M-60 -52q6 -8 12 0t12 0M-52 -66q5 -6 10 0', '#fff', 3.5, 'opacity=".8"')) + path('M10 -38l4 -16l8 10l8 -8l-2 18Z', '#e4572e');
const ilgin = u => path('M-44 62Q-54 62 -54 52V46Q-54 36 -44 36H-32V-20H-42Q-52 -20 -52 -30V-36Q-52 -46 -42 -46H20Q32 -46 32 -34V36H44Q54 36 54 46V52Q54 62 44 62Z', '#ff5a4e') + path('M14 -46H20Q32 -46 32 -34V36H44Q54 36 54 46V52Q54 62 44 62H20Z', '#d83a44') + pgoz(-15, -10, 14, u) + pgoz(15, -10, 14, u) + line(u ? 'M-5 16h10' : 'M-8 14Q0 22 8 14', '#7a1230', 4) + '<circle cy="-68" r="14" fill="none" stroke="#fff1c9" stroke-width="4" stroke-dasharray="7 5"/>';
const CB = 'M-38 -40C-40 -16 -20 -4 -20 14C-21 30 -32 38 -28 56Q-24 62 0 62Q24 62 28 56C32 38 21 30 20 14C20 -4 40 -16 38 -40Z';
const bardak = u => ell(0, 78, 58, 14, '#a9b4c8') + ell(0, 74, 58, 14, '#fffaf0') + ell(0, 73, 46, 9.5, '#e5383b') + ell(0, 72, 39, 7.5, '#fffaf0') + path('M-47 -62C-50 -20 -29 -6 -29 14C-30 30 -42 40 -37 62Q-32 74 0 74Q32 74 37 62C42 40 30 30 29 14C29 -6 50 -20 47 -62Z', '#dfeaf5', 'opacity=".85"') + path(CB, '#c9541f') + path('M-38 -40C-40 -16 -20 -4 -20 14C-21 30 -32 38 -28 56Q-24 60 -12 61C-18 44 -8 30 -8 14C-9 -4 -26 -16 -24 -40Z', '#ffa05e', 'opacity=".8"') + line('M40 -36C40 -18 26 -4 25 12', '#fff', 4, 'opacity=".9"')
  + path('M-52 -46Q-56 -80 0 -82Q56 -80 52 -46Q0 -60 -52 -46Z', '#3f7fd0') + path('M38 -72Q66 -64 60 2Q54 24 45 6Q52 -32 36 -56Z', '#ffcf3d') + path('M-51 -48Q0 -66 51 -48Q52 -58 49 -61Q0 -78 -49 -61Q-52 -58 -51 -48Z', '#7fb2ee') + line('M44 -14V-2', '#fff', 2.4) + circ(44, 7, 9.5, '#fff') + circ(41, 4, 3, '#cfe0ff') + pgoz(-15, -26, 12, u) + pgoz(15, -26, 12, u) + (u ? line('M-5 -4H5', '#6b1a1a', 3) : ell(0, -4, 5, 4, '#7a1f1a'));
const kral = u => at(0, 0, path('M-7 -4H7V54L0 74L-7 54Z', 'url(#cc-celik)') + line('M-7 14H7M-7 26H7M-7 38H7', '#6f7b90', 2.5) + ell(0, -14, 38, 26, '#8d99ad') + ell(0, -18, 38, 25, '#d6deea') + ell(-12, -30, 12, 5, '#fff', 'opacity=".8"') + pgoz(-13, -16, 9, u) + pgoz(13, -16, 9, u) + line(u ? 'M-4 1h8' : 'M-9 0Q0 -6 9 0', '#3a4152', 3.5) + path('M-26 -38L-30 -66L-13 -52L0 -72L13 -52L30 -66L26 -38Q0 -46 -26 -38Z', '#f2c14e') + path('M0 -72L13 -52L30 -66L26 -38Q12 -42 0 -42Z', '#c98a2b') + circ(0, -50, 4, '#e5383b')) + path('M-52 90Q-46 52 -12 46Q0 56 12 46Q46 52 52 90Z', '#e5383b') + path('M-24 48Q0 64 24 48L18 62Q0 72 -18 62Z', '#fffaf0');
// [x, y, dönüş, w, h, zemin, resim, z yeri]
const PORTRE = [[150, 232, -5, 128, 168, '#2a2030', bardak, 40, -58], [366, 214, 7, 108, 128, '#2f6d78', hayalet, 26, -40], [146, 494, 6, 142, 124, '#6fb7d0', duduk, 34, -34], [1236, 212, -7, 142, 118, '#d9c2ee', salyangoz, 40, -36], [1444, 236, 5, 118, 164, '#262a66', ilgin, 32, -44], [1262, 436, 4, 100, 142, '#e8b84a', kral, 26, -50]];
const portreler = u => PORTRE.map(([x, y, a, w, h, z, f]) => at(x, y, cerceve(w, h, z, circ(0, 0, Math.min(w, h) * .46, '#fff', 'opacity=".13"') + f(u)), { r: a })).join('');
body += PORTRE.map(([x, y, a, w, h]) => line(`M${x - w * .3} ${n(y - h / 2 - 14)}L${x + a * 1.5} ${n(y - h / 2 - 42)}L${x + w * .3} ${n(y - h / 2 - 14)}`, '#e8c58a', 3.5) + circ(x + a * 1.5, y - h / 2 - 42, 6, ['#d6deea', '#ffcf3d'][Math.abs(a) % 2])).join('') + portreler(0);
// düşmüş tablonun solgun izi ve yerdeki kendisi
body += rect(1386, 396, 128, 144, 3, '#a8454c', 'opacity=".5"') + `<rect x="1386" y="396" width="128" height="144" fill="none" stroke="#4d121e" stroke-width="3" stroke-dasharray="9 7" opacity=".6"/>` + line('M1450 380v-4', '#23060e', 12) + line('M1454 398q14 40 -4 70q-12 26 6 44', '#e8c58a', 4) + circ(1450, 378, 5, '#3a0f1c');
body += at(1452, 758, cerceve(104, 96, '#7fb2a8', path('M-52 48V20L-20 -8L6 18L26 0L52 24V48Z', '#2f6d5f') + circ(-24, -26, 9, '#fff3c4') + line('M-52 -12L-18 4L-30 20L10 48M-18 4L20 -20L52 -14M-4 -48L-18 4', '#fff', 2.4, 'opacity=".85"')), { r: -13 });

// ray spotları
const spot = (x, a) => rect(x - 5, 40, 10, 30, 2, '#1c1418') + at(x, 72, rect(-17, -8, 34, 48, 8, '#2b2026') + rect(-17, -8, 11, 48, 6, '#5d4a52') + rect(-20, 34, 40, 9, 4, ALTIN) + ell(0, 44, 16, 5, '#fff6d6') + glow(0, 46, 42, 'cc-lamba'), { r: a });
body += spot(440, -38) + spot(1160, 38) + spot(110, 6) + spot(1490, -6);

// ================= mermer büst (sol) =================
body += shadow(306, 856, 104, 14, .4) + rect(240, 652, 132, 24, 4, 'url(#cc-mermer)') + rect(252, 676, 108, 150, 0, 'url(#cc-mermerH)') + line('M272 684V820M290 684V820M308 684V820M326 684V820M342 684V820', '#a58c84', 5, 'opacity=".5"') + rect(236, 822, 140, 30, 4, 'url(#cc-mermer)') + rect(244, 676, 124, 7, 2, ALTIN) + rect(240, 652, 132, 4, 2, '#fff');
const mg = '#b9a499';
body += at(306, 652, path('M-82 0Q-84 -52 -30 -66V-90H30V-66Q84 -52 82 0Z', 'url(#cc-mermer)') + path('M30 -90V-66Q84 -52 82 0H34Q48 -40 8 -58V-90Z', mg, 'opacity=".55"') + path('M-26 -66Q0 -40 26 -66L30 -60Q0 -26 -30 -60Z', mg, 'opacity=".6"') + line('M-62 -6Q-58 -34 -34 -44M58 -6Q54 -30 40 -40', mg, 4)
  + path('M-52 -146Q-54 -86 0 -76Q54 -86 52 -146Q52 -204 0 -206Q-52 -204 -52 -146Z', '#fbf2e4') + path('M8 -206Q52 -200 52 -146Q54 -86 0 -76Q34 -100 30 -150Q28 -190 8 -206Z', mg, 'opacity=".45"')
  + [[-48, -178, 17], [-38, -202, 18], [-14, -214, 19], [14, -214, 19], [38, -202, 18], [49, -178, 17], [-54, -154, 13], [55, -154, 13], [0, -196, 15], [-24, -192, 14], [24, -192, 14]].map(([x, y, q]) => circ(x, y + 3, q, mg) + circ(x, y, q, '#fffaf0') + line(`M${n(x - q * .4)} ${y}a${n(q * .4)} ${n(q * .4)} 0 1 1 ${n(q * .5)} ${n(q * .4)}`, mg, 3)).join('')
  + ell(-20, -142, 13, 9, '#fff') + ell(20, -142, 13, 9, '#fff') + line('M-34 -144Q-20 -156 -7 -144M34 -144Q20 -156 7 -144', mg, 4) + line('M-36 -160L-8 -156M36 -164L8 -156', '#c9b5a6', 6) + path('M-9 -142Q-14 -116 -13 -112Q0 -104 13 -112Q14 -116 9 -142Z', '#efe0cf') + line('M-16 -92Q0 -99 16 -92', '#9a8278', 5)
  + g(rect(-25, -128, 50, 17, 8, '#f2a98a') + rect(-9, -128, 18, 17, 2, '#ffd2bb') + circ(-3, -122, 1.6, '#c9785a') + circ(3, -122, 1.6, '#c9785a') + circ(-3, -117, 1.6, '#c9785a') + circ(3, -117, 1.6, '#c9785a'), 'transform="rotate(-9 0 -120)"') + line('M34 -118l8 12l-5 9', mg, 2.5));

// ================= dev minder =================
const MD = 'M440 694Q484 716 530 690Q800 640 1070 690Q1116 716 1160 694Q1142 730 1156 764Q1172 810 1152 858Q1144 882 1166 908Q1124 888 1076 900Q800 926 524 900Q476 888 434 908Q456 882 448 858Q428 810 444 764Q458 730 440 694Z';
body += ell(800, 900, 380, 26, '#23060e', 'opacity=".42"') + path(MD, '#8d6a5e', 'transform="translate(0 7)"') + path(MD, 'url(#cc-minder)')
  + [[-280, 24], [-200, 14], [200, -14], [280, -24]].map(([d, k]) => line(`M${800 + d * .96} ${Math.abs(d) > 240 ? 688 : 676}Q${800 + d * 1.1 + k * .2} 800 ${800 + d * .98} ${Math.abs(d) > 240 ? 901 : 906}`, '#2f7a74', 20, 'opacity=".85" stroke-linecap="butt"')).join('')
  + line('M470 712Q500 712 534 698Q800 650 1066 698Q1100 712 1130 712', '#fff', 6, 'opacity=".75"') + line(MD, ALTIN, 6) + line('M462 722Q500 744 516 780M1138 722Q1100 744 1084 780M462 882Q500 866 514 836M1138 882Q1100 866 1086 836', '#bfa08c', 5, 'opacity=".75"')
  + [[440, 694, 130], [1160, 694, -130], [434, 908, 55], [1166, 908, -55]].map(([x, y, a]) => at(x, y, path('M-8 6L-15 42H15L8 6Z', '#c98a2b') + line('M-9 18L-12 40M-3 18V40M4 18L6 40', '#ffe08a', 3) + circ(0, 2, 11, ALTIN) + circ(-3, -1, 3.5, '#fff3c4'), { r: a })).join('');

// ================= büyük tablo =================
const PM = '#0f1a22';
const buyuk = u => {
  const oy = 22, yuz = rect(-86, -70 + oy, 172, 158, 48, '#3f7f42') + rect(-86, -76 + oy, 172, 156, 48, 'url(#cc-nerdy)') + line('M-70 -36C-68 -54 -58 -62 -42 -63', '#fff', 7, 'opacity=".55" transform="translate(0 22)"');
  const gz = x => at(x, oy - 8, circ(0, 0, 33, u ? '#a9dc90' : '#fff') + (u ? kapali(0, -2, 20, PM, 6) : g(g(circ(0, -11, 12, '#2b5e2c') + circ(0, -11, 7, PM) + circ(-3, -15, 3.5, '#fff'), 'class="goz" data-r="8"'), 'class="cc-bak"')) + `<circle r="33" fill="none" stroke="${PM}" stroke-width="7"/>` + line('M-24 -20A32 32 0 0 1 4 -31', '#fff', 2.5, 'opacity=".5"'));
  return rect(-196, -146, 392, 292, 0, 'url(#cc-tuval)') + circ(-128, -78, 22, '#ffe9a8', 'opacity=".8"') + path('M-196 50L-150 -4L-112 34L-70 -14L-20 50L60 10L110 44L150 -10L196 40V146H-196Z', '#2f6d5f', 'opacity=".75"') + path('M-196 70Q-120 40 -60 80Q60 40 196 76V146H-196Z', '#1f5148') + path('M-196 128Q-124 116 -144 98Q-164 82 -118 66L-110 68Q-146 82 -122 98Q-96 122 -196 146Z', '#e8cf8a', 'opacity=".8"') + path('M130 70Q118 20 136 -22Q152 20 142 70ZM160 80Q150 40 164 8Q178 40 170 80Z', '#173f3a')
    // kadife kaftan, kolalı yaka
    + path('M-150 150Q-140 96 -70 92H70Q140 96 150 150Z', '#7b3fa0') + path('M-26 92L0 150L26 92Z', '#fff6df') + path('M60 92H70Q140 96 150 150H96Q100 110 60 92Z', '#54246f')
    + many(11, i => { const x = -100 + i * 20, y = 106 - Math.abs(i - 5) * 2.4; return ell(x, y + 3, 15, 19, '#b9c4d6') + ell(x, y, 14.5, 18, '#fffdf6') + ell(x, y + 5, 5, 10, '#d5dde9'); }) + yuz
    + ell(-60, oy + 34, 13, 8, '#ff7f97', 'opacity=".5"') + ell(60, oy + 34, 13, 8, '#ff7f97', 'opacity=".5"')
    + (u ? ell(0, oy + 46, 9, 10, '#7a1f35') + circ(24, oy + 40, 11, '#cfe8ff', 'opacity=".6"') : path(`M-36 ${oy + 40}Q-24 ${oy + 30} -12 ${oy + 39}T12 ${oy + 39}T36 ${oy + 38}Q36 ${oy + 66} 0 ${oy + 66}Q-36 ${oy + 66} -36 ${oy + 40}Z`, '#5e1530') + path(`M-30 ${oy + 40}Q-22 ${oy + 34} -12 ${oy + 40}T12 ${oy + 40}T31 ${oy + 40}L28 ${oy + 47}Q0 ${oy + 52} -28 ${oy + 47}Z`, '#fff'))
    + gz(-37) + gz(37) + line(`M-6 ${oy - 10}Q0 ${oy - 15} 6 ${oy - 10}`, PM, 7) + (u ? '' : line(`M-60 ${oy - 52}Q-42 ${oy - 66} -22 ${oy - 60}M60 ${oy - 52}Q42 ${oy - 66} 22 ${oy - 60}`, '#2f5a30', 7))
    // tüylü şapka
    + g(path(`M58 -62Q120 -78 146 -132Q90 -140 48 -84Z`, '#fff6df') + line('M60 -70Q100 -90 132 -124', '#d9b98a', 3) + path('M-88 -40Q-96 -108 -10 -112Q84 -112 90 -40Q0 -66 -88 -40Z', '#b0304a') + path('M-88 -40Q-96 -108 -10 -112Q-60 -92 -56 -52Q-74 -46 -88 -40Z', '#dd5468') + path('M-94 -34Q0 -74 94 -34Q98 -46 90 -50Q0 -84 -90 -50Q-98 -46 -94 -34Z', '#7a1c34') + circ(52, -62, 11, ALTIN) + circ(49, -65, 4, '#fff'), 'class="cc-sapka"')
    + (u ? '' : [[-104, -20, 0], [102, -4, 1.1], [-110, 34, 1.9]].map(([x, y, d]) => g(path(`M${x} ${y - 13}Q${x + 11} ${y + 3} ${x} ${y + 7}Q${x - 11} ${y + 3} ${x} ${y - 13}Z`, '#bfe6ff'), `class="cc-ter" style="animation-delay:-${d}s"`)).join(''));
};
const elP = path('M-20 -20Q-26 -32 -8 -34H12Q26 -32 24 -8V14Q22 32 4 32H-10Q-26 30 -20 16Z', '#cfdae6') + [-24, -8, 8, 23].map(y => rect(-22, y - 8, 40, 15, 7.5, '#fff', 'stroke="#c3cfdd" stroke-width="2"')).join('');
const TX = 800, TY = 462;
/** Tablo: çerçeve, köşe yaprakları, tepe istiridyesi */
const tablo = u => at(TX, TY, cerceve(392, 292, PM, buyuk(u), 32)
  + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => at(a * 214, b * 164, path('M-30 -8Q-34 -32 -8 -30Q18 -32 40 -14Q18 -12 12 -2Q0 2 -4 12Q-14 20 -16 40Q-34 18 -30 -8Z', '#8a5520', 'transform="translate(2 3)"') + path('M-30 -8Q-34 -32 -8 -30Q18 -32 40 -14Q18 -12 12 -2Q0 2 -4 12Q-14 20 -16 40Q-34 18 -30 -8Z', '#ffdf83') + line('M-22 -20Q0 -22 22 -15M-22 -18Q-24 0 -19 22', '#a9702a', 3) + circ(-17, -17, 6, '#fff3c4'), { s: [-a, -b] })).join('')
  + at(0, -178, path('M-44 16Q-52 -22 0 -30Q52 -22 44 16Q0 4 -44 16Z', '#8a5520', 'transform="translate(2 4)"') + path('M-44 16Q-52 -22 0 -30Q52 -22 44 16Q0 4 -44 16Z', '#ffe08a') + line('M0 8V-22M-16 8L-24 -16M16 8L24 -16M-30 11L-40 -4M30 11L40 -4', '#a9702a', 3.5) + circ(0, 12, 8, '#fff3c4'))
  + at(-212, 40, elP) + at(212, 40, elP, { s: [-1, 1] }));
const halkalar = [AS, AG].map(([x, y]) => `<circle cx="${x}" cy="${y - 4}" r="13" fill="none" stroke="#8a5520" stroke-width="8"/><circle cx="${x}" cy="${y - 5}" r="13" fill="none" stroke="#ffdf83" stroke-width="4.5"/>` + ell(x, y - 14, 17, 12, IPK) + ell(x, y - 16, 15.5, 11, IPR) + line(`M${x - 9} ${y - 10}l5 -12M${x - 2} ${y - 8}l5 -14M${x + 6} ${y - 9}l4 -10`, IPG, 3)).join('');
const asma = u => g(g(ip, 'class="cc-ip"') + g(tablo(u) + halkalar, 'class="cc-tablo"'), 'class="cc-salla"') + CIVI.map(c => civi(...c)).join('');
body += CIVI.map(([x, y]) => glow(x, y, 120, 'cc-spot', 'opacity=".6"')).join('') + asma(0);

// ================= kadife kordon, uyarı levhası =================
const direk = x => shadow(x, 926, 46, 9, .4) + ell(x, 922, 42, 11, '#8a5520') + ell(x, 917, 40, 10, '#ffdf83') + rect(x - 7, 706, 14, 212, 3, 'url(#cc-altin2)') + ell(x, 912, 16, 6, '#c98a2b') + rect(x - 14, 716, 28, 12, 5, 'url(#cc-altin2)') + circ(x, 696, 17, '#a9702a') + circ(x, 694, 16, ALTIN) + ell(x - 5, 688, 6, 4, '#fff', 'opacity=".85"');
const kadife = (a, b) => { const m = (a + b) / 2, d = `M${a} 726Q${m} 872 ${b} 726`; return line(d, '#23060e', 22, 'opacity=".3" transform="translate(6 10)"') + line(d, '#6b1230', 26) + line(d, '#c92f4a', 20, 'transform="translate(0 -2)"') + line(d, '#ff8a94', 4, 'opacity=".7" transform="translate(-1 -8)"') + circ(a, 726, 9, ALTIN) + circ(b, 726, 9, ALTIN); };
body += kadife(96, 412) + kadife(1188, 1504) + direk(96) + direk(1504) + direk(412) + direk(1188);
body += at(1250, 602, rect(-92, -40, 184, 84, 8, '#23060e', 'opacity=".3" transform="translate(6 8)"') + rect(-92, -40, 184, 84, 9, 'url(#cc-altin)') + rect(-84, -32, 168, 68, 5, MERMER) + [-76, 76].map(x => circ(x, -24, 3, '#a9702a') + circ(x, 28, 3, '#a9702a')).join('') + `<text y="-4" font-size="22" class="cc-yazi" fill="${BORDO}">ÇİVİLERE</text><text y="23" font-size="22" class="cc-yazi" fill="${BORDO}">DOKUNMA!</text>`);

// ================= çivi kovası (sağ), ip yumağı (sol) =================
const tekCivi = (x, y, a, c, b = 78) => at(x, y, rect(-4.5, -b, 9, b, 1, 'url(#cc-celik)') + ell(0, -b + 3, 17, 7, dark(c, .35)) + ell(0, -b, 17, 7.5, c) + ell(-5, -b - 2, 6, 2.4, '#fff', 'opacity=".8"'), { r: a });
body += shadow(1322, 966, 92, 13, .42) + [[1282, 890, -24, KIRMIZI, 74], [1300, 884, -10, '#d6deea', 92], [1322, 884, 3, SARI, 80], [1340, 886, 12, MAVI, 98], [1360, 892, 26, '#63c05f', 72], [1312, 888, -4, '#d6deea', 60]].map(a => tekCivi(...a)).join('') + ell(1322, 880, 64, 14, '#2c3b44') + many(9, i => circ(1276 + i * 11.5, 878 + (i % 3) * 5, 8, [KIRMIZI, '#d6deea', SARI, MAVI][i % 4]))
  + path('M1256 880Q1322 906 1388 880L1374 956Q1322 976 1270 956Z', '#4f8f8c') + path('M1350 890Q1372 886 1388 880L1374 956Q1356 964 1338 966Z', '#24504f') + path('M1262 884Q1276 890 1286 892L1296 962Q1282 960 1270 956Z', '#8fc9bf', 'opacity=".7"') + line('M1262 910Q1322 934 1382 910M1268 940Q1322 960 1376 940', '#24504f', 4, 'opacity=".7"') + line('M1256 880Q1322 906 1388 880', '#bfe6da', 6) + line('M1254 884Q1230 944 1290 952', '#24504f', 5) + `<text x="1318" y="940" font-size="24" class="cc-yazi" fill="${MERMER}">ÇİVİ</text>`;
body += tekCivi(1184, 970, 78, SARI, 62) + tekCivi(1246, 984, -66, KIRMIZI, 56);
const yumak = line('M378 952Q430 984 500 964Q560 944 610 966', IPK, 15) + line('M378 952Q430 984 500 964Q560 944 610 966', IPR, 10) + line('M378 952Q430 984 500 964Q560 944 610 966', IPG, 10, 'stroke-dasharray="2.5 7" stroke-linecap="butt"');
body += shadow(326, 974, 74, 12, .42) + yumak + circ(326, 918, 59, IPK) + circ(326, 917, 55, mix(IPR, IPG, .25)) + [-34, -20, -6, 8, 22, 36].map(d => line(`M${n(326 + d - 20)} ${n(918 + Math.sqrt(3000 - Math.min(2900, (d - 20) ** 2)) * .92)}Q${326 + d * 1.5 + 14} 916 ${n(326 + d + 20)} ${n(918 - Math.sqrt(3000 - Math.min(2900, (d + 20) ** 2)) * .92)}`, IPG, 4)).join('') + path('M272 926Q276 884 316 868Q360 862 376 896Q330 880 296 912Q284 930 284 950Q274 942 272 926Z', IPR) + line('M280 930Q288 892 330 878M276 914Q290 884 326 870M290 944Q292 908 344 888', IPG, 4) + ell(300, 888, 12, 6, '#fff', 'opacity=".4" transform="rotate(-38 300 888)"');

// ================= Kıskaç =================
const KD = '#a3331a';
const kgoz = (x, y, tek) => at(x, y, circ(0, 2, 39, KD) + circ(0, 0, 37, '#fff') + circ(0, 0, 37, 'url(#cc-goz)') + g(circ(0, -4, 20, '#1f7a7a') + `<circle cy="-4" r="20" fill="none" stroke="${PETROL}" stroke-width="3"/>` + circ(0, -4, 12, '#0d1117') + circ(-7, -12, 7, '#fff') + circ(7, 5, 3.4, '#fff', 'opacity=".9"'), 'class="goz" data-r="10"') + g(g(path('M-42 -128H42V-20Q0 -34 -42 -20Z', '#ff9450', `stroke="${KD}" stroke-width="4"`), 'class="cc-kapak"'), 'clip-path="url(#cc-gk)"')
  + (tek ? `<circle r="42" fill="none" stroke="#8a5520" stroke-width="10"/><circle r="42" cy="-1" fill="none" stroke="#ffd65c" stroke-width="6"/>` + line('M-24 -24A36 36 0 0 1 -4 -35', '#fff', 5, 'opacity=".9"') : ''));
const ayakkabi = path('M-15 -17H13V-5Q13 6 2 6H-24Q-34 6 -31 -3Q-27 -10 -15 -12Z', '#0f2326') + path('M-15 -18H13V-7Q13 2 2 2H-24Q-33 2 -30 -5Q-26 -11 -15 -13Z', PETROL) + path('M-15 -24H13V-8H-9Q-15 -12 -15 -24Z', '#fffaf0') + circ(3, -17, 1.8, KD) + circ(3, -11.5, 1.8, KD) + line('M-24 -4Q-20 -8 -15 -9', '#9fd0c6', 2.6);
const bacak = (d, x, y, a = 0) => line(d, KD, 23) + line(d, '#ef6a35', 18, 'transform="translate(0 -1)"') + at(x, y, ayakkabi, { r: a });
const BACAK = bacak('M-122 -104Q-176 -96 -166 -24', -166, -14, 4) + bacak('M-82 -92Q-124 -80 -108 -20', -108, -8) + bacak('M-38 -86Q-58 -66 -48 -18', -48, -4);
const cene = path('M6 12C-34 10 -72 -22 -64 -68C-58 -98 -34 -118 -4 -124L-4 -96C-24 -92 -33 -78 -33 -60C-33 -40 -18 -24 6 -20Z', KD, 'transform="translate(0 4)"') + path('M6 12C-34 10 -72 -22 -64 -68C-58 -98 -34 -118 -4 -124L-4 -96C-24 -92 -33 -78 -33 -60C-33 -40 -18 -24 6 -20Z', 'url(#cc-kol)') + path('M-36 -114Q-20 -122 -4 -124L-4 -96Q-16 -94 -24 -86Z', 'url(#cc-celik)') + line('M-55 -62Q-52 -88 -34 -102', '#fff', 6, 'opacity=".55"');
const kiskacA = path('M0 16C-50 12 -72 -40 -50 -90C-38 -116 -14 -130 8 -130C-8 -102 -10 -70 8 -38Z', KD, 'transform="translate(0 4)"') + path('M0 16C-50 12 -72 -40 -50 -90C-38 -116 -14 -130 8 -130C-8 -102 -10 -70 8 -38Z', 'url(#cc-kol)') + line('M-44 -50Q-44 -84 -22 -106', '#fff', 6, 'opacity=".55"') + path('M-4 -100l12 5l-13 7ZM-7 -78l12 6l-10 7Z', '#fff2dc');
const kiskacB = path('M0 16C38 14 62 -20 58 -62C56 -88 44 -106 28 -114C30 -88 24 -62 4 -38Z', KD, 'transform="translate(0 4)"') + path('M0 16C38 14 62 -20 58 -62C56 -88 44 -106 28 -114C30 -88 24 -62 4 -38Z', 'url(#cc-kol)') + path('M28 -92l-11 6l9 6ZM22 -72l-11 5l8 6Z', '#fff2dc');
const kolS = 'M-140 -186Q-214 -170 -232 -190Q-256 -210 -262 -246';
const KB = 'M-168 -158C-168 -236 -94 -258 0 -258C94 -258 168 -236 168 -158C168 -98 98 -72 0 -72C-98 -72 -168 -98 -168 -158Z';
const KX = 800, KY = 918;
const kiskac = ell(0, 4, 196, 14, '#23060e', 'opacity=".45"') + g(
  BACAK + at(0, 0, BACAK, { s: [-1, 1] })
  + [1, -1].map(s => at(0, 0, line(kolS, KD, 34) + line(kolS, '#f5743a', 27, 'transform="translate(0 -2)"') + line('M-150 -194Q-206 -182 -226 -200', '#fff', 5, 'opacity=".4"') + circ(-236, -196, 17, '#ff8a48'), { s: [s, 1] })).join('')
  // sol: kerpeten kıskaç ve tuttuğu çivi
  + at(-262, -250, path('M-6.5 -188H6.5V-60L0 -36L-6.5 -60Z', 'url(#cc-celik)') + ell(0, -184, 27, 11, '#8a5520') + ell(0, -190, 27, 12, ALTIN) + ell(-8, -194, 10, 4, '#fff', 'opacity=".85"') + g(cene, 'class="cc-cene"') + at(0, 0, g(cene, 'class="cc-cene"'), { s: [-1, 1] }) + circ(0, -2, 15, KD) + circ(0, -4, 13, ALTIN) + line('M-6 -8L6 0', '#8a5520', 4), { r: -9 })
  // sağ: bildiğimiz kıskaç
  + at(262, -250, at(0, 0, g(kiskacB, 'class="cc-cene2"'), { s: [1, 1] }) + kiskacA + circ(0, -2, 13, KD) + circ(0, -4, 11, '#ff9a55'), { r: 14 })
  // göz sapları kabuğun arkasından çıkar
  + g(line('M-40 -236Q-46 -270 -52 -304', KD, 30) + line('M40 -236Q46 -270 52 -304', KD, 30) + line('M-40 -236Q-46 -270 -52 -304', '#ff8a48', 23) + line('M40 -236Q46 -270 52 -304', '#ff8a48', 23) + kgoz(-52, -322) + kgoz(52, -322, 1), 'class="cc-sap"')
  + path(KB, KD) + path(KB, 'url(#cc-kabuk)', 'transform="translate(0 -7)"') + path('M-150 -140Q0 -186 150 -140Q132 -84 0 -80Q-132 -84 -150 -140Z', '#ffd3a0', 'opacity=".45"') + line('M-146 -194Q-120 -240 -42 -254', '#fff', 8, 'opacity=".55"') + [[-112, -222, 9], [-88, -238, 6], [96, -236, 8], [122, -216, 11], [140, -192, 6], [6, -248, 7], [-18, -242, 4]].map(([x, y, q]) => ell(x, y, q, q * .8, '#ffe0b0', 'opacity=".85"')).join('')
  + ell(-108, -172, 21, 12, '#ff5f6f', 'opacity=".5"') + ell(108, -172, 21, 12, '#ff5f6f', 'opacity=".5"')
  // ağız, burma bıyık
  + path('M-34 -178Q0 -168 34 -178Q30 -138 0 -138Q-30 -138 -34 -178Z', '#6b1424') + path('M-18 -146Q0 -158 18 -146Q10 -138 0 -138Q-10 -138 -18 -146Z', '#ff8f8f') + path('M-26 -176Q0 -170 26 -176L23 -166Q0 -161 -23 -166Z', '#fff')
  + path('M0 -190Q-26 -208 -52 -190Q-70 -178 -84 -190Q-92 -202 -82 -208Q-98 -210 -98 -194Q-94 -170 -62 -170Q-24 -168 0 -182Q24 -168 62 -170Q94 -170 98 -194Q98 -210 82 -208Q92 -202 84 -190Q70 -178 52 -190Q26 -208 0 -190Z', '#5a1f14') + line('M-48 -190Q-28 -200 -12 -192M48 -190Q28 -200 12 -192', '#a85a3c', 3)
  // papyon ve monokl zinciri
  + line('M93 -308Q130 -250 112 -176Q100 -120 34 -104', '#8a5520', 6) + line('M93 -308Q130 -250 112 -176Q100 -120 34 -104', '#ffd65c', 4, 'stroke-dasharray="1 8"')
  + path('M0 -100C-24 -126 -60 -132 -66 -120C-72 -108 -72 -84 -66 -74C-60 -64 -24 -72 0 -92C24 -72 60 -64 66 -74C72 -84 72 -108 66 -120C60 -132 24 -126 0 -100Z', '#0f2326', 'transform="translate(0 5)"') + path('M0 -100C-24 -126 -60 -132 -66 -120C-72 -108 -72 -84 -66 -74C-60 -64 -24 -72 0 -92C24 -72 60 -64 66 -74C72 -84 72 -108 66 -120C60 -132 24 -126 0 -100Z', '#2f7a74') + [[-52, -108], [-38, -90], [-56, -84], [52, -108], [38, -90], [56, -84]].map(([x, y]) => circ(x, y, 4.5, ALTIN)).join('') + rect(-13, -113, 26, 32, 9, '#1f5855') + rect(-9, -110, 8, 24, 4, '#6fc0b4', 'opacity=".6"')
, 'class="cc-nefes"');
body += at(KX, KY, kiskac, { x2: 'class="kisi"' });

// ışıkta uçan tozlar
body += many(16, i => circ(480 + r() * 640, 240 + r() * 460, 1.6 + r() * 2.4, '#fff0c4', `class="cc-toz" style="animation-delay:-${n(r() * 11)}s"`));
body += rect(0, 0, 1600, 1000, 0, 'url(#cc-golge)');

// ================= ışık kapanınca: herkes uyur, fare işe başlar =================
let ortu = rect(0, 0, 1600, 1000, 0, '#0b0714', 'opacity=".5"') + portreler(1) + g(g(tablo(1) + halkalar, 'class="cc-tablo"'), 'class="cc-salla"') + rect(0, 0, 1600, 1000, 0, 'url(#cc-gece)');
ortu += PORTRE.map(([x, y, , w, h, , , zx, zy]) => zzz(x + zx, y + zy, 28)).join('') + zzz(912, 400, 44, '#e3ecff') + zzz(356, 470, 26);
// Kıskaç uyanık: çiviyi sıkı tutuyor, yukarı bakıyor
ortu += at(KX, KY, g(g(line('M-40 -262Q-46 -280 -52 -304M40 -262Q46 -280 52 -304', '#6b2f22', 26) + kgoz(-52, -322) + kgoz(52, -322, 1), 'class="cc-sap"'), 'class="cc-nefes"'));
const fare = glow(-46, -28, 190, 'cc-lamba', 'opacity=".55" class="cc-isik"') + line('M22 -14Q48 -22 44 -44Q42 -56 54 -58', '#e3a7a7', 4) + line('M-8 -8V0M8 -8V0', '#b98f86', 6) + ell(-10, 1, 7, 3.5, '#e3a7a7') + ell(10, 1, 7, 3.5, '#e3a7a7') + ell(2, -24, 23, 20, '#8b8397') + ell(-3, -21, 14, 14, '#d9d2e0') + circ(-26, -58, 11, '#8b8397') + circ(-26, -58, 6.5, '#f2b6b6') + circ(4, -62, 12, '#8b8397') + circ(4, -62, 7, '#f2b6b6') + path('M-34 -40Q-30 -60 -8 -58Q12 -54 8 -36Q0 -24 -18 -28Q-36 -32 -34 -40Z', '#a49cb0') + circ(-35, -38, 4, '#e36a7a') + circ(-20, -45, 4.6, '#1a1220') + circ(-21.5, -46.5, 1.6, '#fff') + circ(-6, -45, 4.6, '#1a1220') + circ(-7.5, -46.5, 1.6, '#fff') + line('M-26 -33Q-20 -29 -15 -33', '#5a3a4a', 2.4)
  + path('M-24 -60Q-14 -92 16 -84Q8 -78 6 -58Q-10 -66 -24 -60Z', '#e4572e') + circ(18, -84, 6, '#fff6df') + line('M-25 -59Q-10 -66 7 -57', '#fff6df', 6)
  // denge çubuğu: bir ucunda fener
  + line('M-78 -22L78 -26', '#7a4a22', 6) + line('M-78 -23L78 -27', '#e8c58a', 3) + circ(-14, -24, 6, '#d9d2e0') + circ(18, -25, 6, '#d9d2e0') + line('M-72 -20V-10', '#c98a2b', 3) + glow(-72, 8, 74, 'cc-lamba') + path('M-84 -8H-60L-57 -4H-87Z', '#c98a2b') + rect(-84, -4, 24, 26, 4, '#fff3b8') + line('M-84 -2V20M-60 -2V20M-72 -4V22', '#c98a2b', 2.5) + rect(-87, 20, 30, 6, 2, '#c98a2b') + circ(78, -26, 6, '#e5383b');
ortu += duz('M676 200Q730 236 800 238Q870 236 924 200', '#ffe2a0', 6, 'opacity=".5" transform="translate(0 -5)"') + at(800, 231, g(g(fare, 'class="cc-denge"'), 'class="cc-fare"'), { s: 1.2 });
ortu += many(12, i => circ(700 + r() * 200, 60 + r() * 220, 1.5 + r() * 2, '#fff0c4', 'opacity=".7" class="cc-isik"'));

// çizgi uçları her yolda tekrarlanmasın: ortak öznitelikler tek grupta
const UC = ' stroke-linecap="round" stroke-linejoin="round"';
const topla = s => `<g${UC}>` + s.replace(/<(circle|ellipse|rect)(?![^>]*linecap)([^>]*dasharray)/g, '<$1 stroke-linecap="butt"$2').replaceAll(UC, '') + '</g>';
save('civisicikti', { defs, css, body: topla(body), ortu: topla(ortu) });
