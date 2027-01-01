// RunNerd: duvardaki sokak tablosu çerçevesinden taşmış, yol odanın içine akıyor; Nerdy tablodan dışarı koşuyor, geciken kitap peşinde. Önek: rn-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, poly, star, lin, rad, clip, glow, shadow, dark, lite, mix, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
import { isikDefs, isikCss, derin, gok, bulut, los, lamba, kose, bokeh, damar, piril } from './isik.mjs';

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

// ---------- vakit: sayfanın değişkenlerinden. AKS: akşam ve gece yanar, GND: dışarıdaki ışık kadar ----------
const ISIN = 'var(--oda-isin,#ffbe85)', AKS = 'style="opacity:calc(var(--oda-los,.14)*5.5)"', GND = 'style="opacity:var(--oda-guc,.6)"';
const ton = (k, sekil) => sekil.replace('/>', ` style="fill:var(--oda-los-renk,#1d0d3a);opacity:calc((var(--oda-los,.14) - .07)*${k})"/>`);
const isinli = (id, ek, l) => `<${ek.startsWith('c') ? 'radial' : 'linear'}Gradient id="${id}" ${ek}>${l.map(([o, a]) => `<stop offset="${o}" style="stop-color:${ISIN}" stop-opacity="${a}"/>`).join('')}</${ek.startsWith('c') ? 'radial' : 'linear'}Gradient>`;

// ---------- perspektif: X sağa, Y yukarı, Z derine (metre); kaçış noktası tablonun ortası ----------
const VX = 800, VY = 330, F = 800, GOZ = 4, P = (X, Y, Z) => [VX + F * X / Z, VY + F * (GOZ - Y) / Z].map(v => Z < 26 ? Math.round(v) : v), q = (p, c, x2) => path(poly(p.map(k => P(...k))), c, x2), YOL = 3.2;
const CX = 330, CY = 62, CW = 940, CH = 588, ALT = CY + CH, GUN = [862, 166, 27];
/** Sokağa bakan dik yüzey: X sabit, y1-y2 yükseklik, z1-z2 derinlik */
const du = (X, y1, y2, z1, z2) => { const [a, b] = P(X, y1, z1), c = P(X, y2, z1)[1], [d, e] = P(X, y2, z2), f = P(X, y1, z2)[1]; return `M${n(a)} ${n(b)}V${n(c)}L${n(d)} ${n(e)}V${n(f)}Z`; };
/** Yerdeki şerit: X1-X2 arası, Z1'den Z2'ye */
const kos = (X1, X2, Z1, Z2) => poly([P(X1, 0, Z1), P(X2, 0, Z1), P(X2, 0, Z2), P(X1, 0, Z2)]);
/** Yüzü bize dönük kutu */
const on = (X1, X2, y1, y2, Z) => { const [a, b] = P(X1, y2, Z), [c, d] = P(X2, y1, Z); return `M${n(a)} ${n(b)}H${n(c)}V${n(d)}H${n(a)}Z`; };
const kutu = (x, y, w, h) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
const nokta = (d, renk, w, x2 = '') => `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${n(w)}" stroke-linecap="round" ${x2}/>`;
/** Renk renk biriktirir: aynı renkteki parçalar tek yol olur. Anahtarın | sonrası yalnız sırayı ayırır. */
const boyaci = () => { const k = {}; return { ek: (c, d) => { k[c] = (k[c] || '') + d; }, al: (x2 = '') => Object.entries(k).map(([c, d]) => path(d, c.split('|')[0], x2)).join('') }; };

// ---------- simit: bir kez çizilir, her yerde kullanılır (yarıçap 40) ----------
const SIMIT = '<g id="rn-si">' + circ(0, 3, 28, 'none', 'stroke="#7d3d08" stroke-width="23"') + circ(0, 0, 28, 'none', 'stroke="#d98a2b" stroke-width="20"') + line(many(11, i => { const a = i * .571; return `M${n(Math.cos(a) * 19)} ${n(Math.sin(a) * 19)}Q${n(Math.cos(a + .16) * 29)} ${n(Math.sin(a + .16) * 29)} ${n(Math.cos(a + .5) * 37)} ${n(Math.sin(a + .5) * 37)}`; }), '#a65c12', 3, 'opacity=".55"')
  + line('M-31 -14A34 34 0 0 1 12 -32', '#ffd488', 6, 'opacity=".85"') + line('M26 21A33 33 0 0 1 -12 31', '#8a450c', 5, 'opacity=".4"') + line(many(22, i => { const a = i * 2.4, u = 20 + (i * 7 % 17); return `M${n(Math.cos(a) * u)} ${n(Math.sin(a) * u)}l${n(Math.cos(a * 3) * 2.6)} ${n(Math.sin(a * 3) * 2.6)}`; }), '#fff3cf', 3) + '</g>';
const sim = (x, y, R, x2 = '') => `<use href="#rn-si" transform="translate(${n(x)} ${n(y)}) scale(${+(R / 40).toFixed(3)})" ${x2}/>`;
/** Yuvarlak gözlüklü göz */
const goz = (x, y, R, cam, dx = .24) => circ(x, y, R, '#fff') + g(circ(x, y, R * .5, LACI) + circ(x - R * .16, y - R * .18, R * .17, '#fff'), `class="goz" data-r="${n(R * dx)}"`) + circ(x, y, R, 'none', `stroke="${cam}" stroke-width="${n(R * .24)}"`);

// ---------- parke yol: tek bir kuşak; kopyaları kaçış noktasına doğru 1/1,6 oranıyla küçülür, kuşak bir boy küçülünce başa sarar ----------
const K = 1.6, SIRA = 6, Q = K ** (1 / SIRA), Y0 = 700, tam = Math.round, yx = (X, y) => tam(X * y / GOZ);
let derz = '', acik = '', koyu = '', cila = '', bordur = '';
for (let j = 0; j < SIRA; j++) {
  const y = Y0 * K / Q ** j, y2 = y / Q; derz += `M${yx(-YOL, y)} ${tam(y)}H${yx(YOL, y)}`;
  for (let i = -8; i <= 8; i++) { const X = (i + (j % 2) / 2) * .4; if (X > YOL) continue; if (X > -YOL) derz += `M${yx(X, y)} ${tam(y)}L${yx(X, y2)} ${tam(y2)}`; if (X + .4 > YOL + .01) continue;
    const z = r(), tas = `M${yx(X, y)} ${tam(y)}H${yx(X + .4, y)}L${yx(X + .4, y2)} ${tam(y2)}H${yx(X, y2)}Z`; if (z < .2) acik += tas; else if (z < .42) koyu += tas; if (z > .3 && z < .75) cila += `M${yx(X + .08, y2 * 1.018)} ${tam(y2 * 1.018)}H${yx(X + .29, y2 * 1.018)}`; }
  if (j % 3 === 0) bordur += [-1, 1].map(s => `M${yx(YOL * s, y)} ${n(y)}H${yx((YOL + .42) * s, y)}`).join('');
}
const serit = [-1, 1].map(s => { const X = YOL / 3 * s, a = Y0 * K, b = a / 1.27; return `M${yx(X - .085, a)} ${n(a)}H${yx(X + .085, a)}L${yx(X + .085, b)} ${n(b)}H${yx(X - .085, b)}Z`; }).join('');
const KUSAK = '<g id="rn-bt">' + path(acik, '#fff', 'opacity=".1"') + path(koyu, '#2a2148', 'opacity=".17"') + line(derz, '#3d3658', 6, 'opacity=".55"') + line(cila, '#fff', 6, 'opacity=".22"') + line(bordur, '#8f7c5c', 6) + path(serit, '#fffaf0') + path(serit, '#8c86a0', 'opacity=".28" transform="translate(0 5)"') + '</g>';
const akan = `<g transform="translate(${VX} ${VY})"><g class="rn-ak">${many(7, i => `<use href="#rn-bt" transform="scale(${+(K ** -i).toFixed(4)})"/>`)}</g></g>`;

const ayakiz = (x, y) => at(x, y, ell(0, -9, 9, 14, '#fff') + ell(0, 15, 6.5, 7.5, '#fff'), { r: 14 }), halka = (x, y) => circ(x, y, 15, 'none', 'stroke="#fff" stroke-width="9"');
const evler = { [-1]: [[6.4, 12, 11.5, '#f8b47c'], [12, 18, 13, '#7fbfe6'], [18, 25, 11, '#f7d67e'], [25, 34, 13.5, '#f29a94'], [34, 46, 12, '#9bd6b2'], [46, 66, 13, '#c9b0e8']], 1: [[6.4, 11.6, 13, '#b7a0e2'], [11.6, 17.4, 11, '#f7c294'], [17.4, 24, 13.5, '#86ccaa'], [24, 33, 11.5, '#f4b3c6'], [33, 45, 13, '#f2d88c'], [45, 66, 12, '#98c2ea']] };
const DUK = [KIR, '#1f8f5a', EM, TUR, '#8c62d8', '#1f8f5a'];

// ---------- evler: dükkân, tente, cumba, pencere, çiçek. Yanan pencereler tek yolda birikir (gece ve ışık kapalıyken yeniden kullanılır) ----------
let EV = '', PEN = '', PEN2 = '', KAY = '', MAL = '', GOZLU = '', sayac = 0;
for (const s of [-1, 1]) evler[s].slice().reverse().forEach(([a, b, h, c0], ters) => {
  const no = 5 - ters, X = 5 * s, yak = d => { if (sayac++ * 7 % 5 < 3) PEN += d; else PEN2 += d; }, c = s > 0 ? dark(c0, .1) : c0, u = b - a, ko = DUK[(no + (s > 0 ? 2 : 0)) % 6], B = boyaci(), pencere = (d, yan) => { B.ek(yan ? '#a9d4ec' : '#54809f', d); if (yan) yak(d); };
  B.ek(c, du(X, 0, h, a, b)); B.ek(lite(c, .5), du(X, h, h + .5, a, b) + du(X, 3.35, 3.65, a, b)); B.ek(dark(c, .24), du(X, 0, h, b - u * .05, b) + du(X, h - .22, h, a, b) + du(X, 3.2, 3.35, a, b));
  // dükkân
  B.ek(dark(ko, .32), du(X, 0, 3.1, a + u * .06, b - u * .06)); const v = no < 3 ? 3 : 2;
  for (let i = 0; i < v; i++) { const z1 = a + u * (.1 + i * .8 / v), z2 = z1 + u * .8 / v * .84; if (i === 1) { B.ek('#6d3a1c', du(X, .1, 2.7, z1, z2)); B.ek('#ffe2a8', du(X, 1.3, 2.4, z1 + (z2 - z1) * .2, z2 - (z2 - z1) * .2)); yak(du(X, 1.3, 2.4, z1 + (z2 - z1) * .2, z2 - (z2 - z1) * .2)); } else { pencere(du(X, .7, 2.7, z1, z2), 1); if (no < 3) { MAL += du(X, 1.6, 1.72, z1, z2) + du(X, .7, .86, z1, z2); for (const [y, w] of [[1.05, .2], [1.02, .52], [1.06, .8], [1.9, .3], [1.92, .68]]) { const [px, py] = P(X, y, z1 + (z2 - z1) * w), e = 130 / z1; MAL += `M${tam(px - e)} ${tam(py + e)}q${tam(e * .2)} ${tam(-e * 2)} ${tam(e)} ${tam(-e * 2)}t${tam(e)} ${tam(e * 2)}Z`; } } } }
  // tente: çizgili, önünde saçağı
  const ser = no < 3 ? 7 : 4, onX = X - s * 1.05; for (const k of [0, 1]) for (let i = k; i < ser; i += 2) { const z1 = a + u * (.05 + .9 * i / ser), z2 = a + u * (.05 + .9 * (i + 1) / ser), renk = k ? '#fff6e2' : ko; B.ek(renk + '|t', poly([P(X, 3.2, z1), P(X, 3.2, z2), P(onX, 2.45, z2), P(onX, 2.45, z1)])); B.ek(dark(renk, .18) + '|t', du(onX, 2.12, 2.45, z1, z2)); }
  // cumba: öne taşan kapalı balkon
  const cum = (s < 0 ? no === 1 || no === 3 : no === 2 || no === 1) && h > 9, c1 = a + u * .16, c2 = a + u * .6, X2 = s * 4.15;
  for (let y = 4.4; y + 1.9 < h; y += 2.75) { const k = no < 2 ? 3 : 2; for (let i = 0; i < k; i++) {
    const z1 = a + u * (.12 + i * .8 / k), z2 = z1 + u * .8 / k * .56; if (P(X, y, z1)[1] < CY + 4 || (s < 0 ? P(X, y, z2)[0] < CX : P(X, y, z2)[0] > CX + CW) || (cum && z1 < c2 * 1.14 && y < 9)) continue;
    if (no < 3) B.ek('#fff8e6', du(X, y - .18, y + 1.85, z1 - u * .03, z2 + u * .03)); const yan = (i + no + (y * 4 | 0)) % 4 !== 1; pencere(du(X, y, y + 1.66, z1, z2), yan);
    if (no < 3) KAY += du(X, y + 1, y + 1.1, z1, z2) + du(X, y, y + 1.66, z1 + (z2 - z1) * .46, z1 + (z2 - z1) * .54); if (yan && no < 2 && i % 2 === 0) GOZLU += `M${P(X, y + .5, z1 + (z2 - z1) * .24).join(' ')}h0M${P(X, y + .5, z1 + (z2 - z1) * .76).join(' ')}h0`;
    if (no < 3 && (i + no) % 2) { const XS = X - s * .3; B.ek('#c2542a', du(XS, y - .5, y - .12, z1, z2)); B.ek('cicek', many(5, w => `M${P(XS, y + .02, z1 + (z2 - z1) * (w + .5) / 5).join(' ')}h0`)); } } }
  let ev = B.al();
  const ci = /<path d="([^"]*)" fill="cicek" \/>/.exec(ev); if (ci) ev = ev.replace(ci[0], nokta(ci[1], '#2e9e63', 100 / a) + nokta(ci[1], ['#ff5f7a', '#ffd54a', '#ff8ad6'][no % 3], 52 / a, `transform="translate(0 ${n(-26 / a)})"`));
  if (cum) { const C = boyaci(), yc = lite(c, .14), [kx] = P(X2, 0, c1); C.ek(dark(c, s < 0 ? .04 : .3), on(X, X2, 4.05, 9.1, c1)); C.ek(yc, du(X2, 4.05, 9.1, c1, c2)); C.ek('#fff8e6', du(X2, 9.1, 9.4, c1, c2) + on(X, X2, 9.1, 9.4, c1) + du(X2, 6.35, 6.6, c1, c2) + on(X, X2, 6.35, 6.6, c1)); C.ek(dark(c, .35), du(X2, 3.85, 4.05, c1, c2) + on(X, X2, 3.85, 4.05, c1));
    for (const y of [4.5, 6.95]) { for (const i of [0, 1]) { const z1 = c1 + (c2 - c1) * (.1 + i * .46), z2 = z1 + (c2 - c1) * .34, d = du(X2, y, y + 1.6, z1, z2); C.ek('#fff8e6|c', du(X2, y - .12, y + 1.74, z1 - .1, z2 + .1)); C.ek('#a9d4ec|c', d); yak(d); KAY += du(X2, y + 1, y + 1.1, z1, z2) + du(X2, y, y + 1.6, z1 + (z2 - z1) * .44, z1 + (z2 - z1) * .56); } const d = on(X - s * .22, X2 + s * .22, y, y + 1.6, c1); C.ek('#a9d4ec|c', d); yak(d); KAY += on(X - s * .22, X2 + s * .22, y + 1, y + 1.1, c1); }
    ev += C.al() + line(`M${n(kx)} ${n(P(0, 4.05, c1)[1])}V${n(P(0, 9.1, c1)[1])}`, '#fff', 26 / a, 'opacity=".5"'); }
  EV += ev;
});

// ---------- ağaçlar, sokak lambaları, ipler ----------
let TAC = ''; const top = (x, y, R) => { const d = `M${n(x - R)} ${n(y)}a${n(R)} ${n(R)} 0 1 0 ${n(2 * R)} 0a${n(R)} ${n(R)} 0 1 0 ${n(-2 * R)} 0Z`; return d; };
const agac = (X, Z) => { const [x, y] = P(X, 0, Z), m = F / Z, alt = top(x - .55 * m, y - 3 * m, .85 * m) + top(x + .6 * m, y - 3 * m, .8 * m) + top(x, y - 3.6 * m, m), govde = `M${n(x - .12 * m)} ${n(y)}h${n(.24 * m)}v${n(-2.3 * m)}h${n(-.24 * m)}Z`; TAC += govde + alt; return ell(x, y, .7 * m, .12 * m, '#1a1040', 'opacity=".3"') + path(govde, '#7a4a28') + path(alt, '#2f8a48') + path(top(x + .05 * m, y - 3.75 * m, .8 * m) + top(x - .6 * m, y - 3.2 * m, .5 * m), '#49a955') + path(top(x - .3 * m, y - 3.95 * m, .42 * m) + top(x - .75 * m, y - 3.4 * m, .2 * m) + top(x + .35 * m, y - 3.5 * m, .16 * m), '#8ad67a'); };
let HALE = ''; const direk = (X, Z, s) => { const [x, y] = P(X, 0, Z), m = F / Z, fx = x - s * .8 * m, fy = y - 4.5 * m; HALE += glow(fx, fy, 1.5 * m, 'rn-vamp') + ell(fx, y, 1.5 * m, .26 * m, 'url(#rn-vamp)', 'opacity=".7"');
  return ell(x, y, .5 * m, .08 * m, '#1a1040', 'opacity=".4"') + line(`M${x} ${n(y - .3 * m)}V${n(y - 4 * m)}Q${x} ${n(y - 4.8 * m)} ${n(fx)} ${n(y - 4.75 * m)}`, '#1d3040', m * .15) + line(`M${n(x - m * .03)} ${n(y - .6 * m)}V${n(y - 4 * m)}`, '#6f8fa4', m * .04) + path(`M${n(x - m * .2)} ${y}h${n(m * .4)}l${n(-m * .08)} ${n(-m * .6)}h${n(-m * .24)}Z`, '#1d3040') + path(`M${n(fx - .28 * m)} ${n(fy + .2 * m)}h${n(.56 * m)}l${n(-.12 * m)} ${n(-.42 * m)}h${n(-.32 * m)}Z`, '#ffe9a0') + path(`M${n(fx - .3 * m)} ${n(fy - .2 * m)}h${n(.6 * m)}l${n(-.3 * m)} ${n(-.2 * m)}Z`, '#1d3040'); };
const AGAC = agac(4.1, 30) + agac(-4.1, 27) + direk(3.75, 20, 1) + direk(-3.75, 18, -1) + agac(4.15, 16.5) + agac(-4.15, 15.5) + direk(3.85, 11.4, 1);
const RENKB = [SARI, '#2f8fe6', '#49a955', KIR, TUR, '#c86bd8'];
/** Bayrak ipi: bayraklar üçerli öbekler hâlinde rüzgârda sallanır */
const ip = (x1, x2, y, sar, k, boy, kal = 2.4) => { const e = u => [x1 + (x2 - x1) * u, y + 4 * u * (1 - u) * sar]; return line(`M${n(x1)} ${n(y)}Q${n((x1 + x2) / 2)} ${n(y + sar * 2)} ${n(x2)} ${n(y)}`, LACI, kal) + [0, 1, 2, 3].map(o => { let sus = '', golge = '', parla = ''; for (let i = 0; i < k; i++) { if (Math.floor(i * 4 / k) !== o) continue; const [x, yy] = e((i + .5) / k).map(tam), w = tam((x2 - x1) / k * .36); sus += path(`M${x - w} ${yy}h${2 * w}l${-w} ${boy}Z`, RENKB[i % 6]); golge += `M${x} ${yy}h${w}l${-w} ${boy}Z`; parla += `M${x - w + 4} ${yy + 4}h${2 * w - 8}`; } return g(sus + path(golge, '#1a0c30', 'opacity=".25"') + line(parla, '#fff', 3, 'opacity=".6"'), `class="rn-ruz${o % 2 ? '2' : ''}"`); }).join(''); };
// karşıdan karşıya çamaşır ipi
const CAMASIR = g(line('M606 205Q800 246 992 205', LACI, 1.8) + path('M668 220h9q5 5 10 0h9l8 9l-7 6l-4 -4v26h-22v-26l-4 4l-7 -6Z', '#fff') + path('M733 226h24v34h-9l-3 -22l-3 22h-9Z', EM) + path('M868 227h9q5 5 10 0h9l8 9l-7 6l-4 -4v26h-22v-26l-4 4l-7 -6Z', KIR) + path('M918 223h10v20q0 6 9 6v6h-19Z', SARI), 'transform="translate(0 41)"');

const YAN = '<use href="#rn-pen" fill="#ffd977" stroke="#ffb84a" stroke-width="8" stroke-opacity=".25"/><use href="#rn-pen2" fill="#f7a54a"/>';
// ---------- dışarısı: gök, karşı kıyı, kule, evler ----------
const KARSI = 'M680 372V350q20 -12 42 -6V330l3 -14l3 14v10q10 -16 24 0V330l3 -14l3 14v18q40 -10 72 -2q26 -12 50 0l40 -6q10 -6 20 2v28Z';
const KULE = rect(784, 262, 32, 110, 0, '#d9c6a4') + rect(802, 262, 14, 110, 0, '#a88d68') + line('M786 284h28M786 322h28', '#8f7651', 1.6, 'opacity=".6"') + rect(779, 254, 42, 13, 2, '#c9b38b') + rect(779, 262, 42, 5, 0, '#8f7651') + path('M778 254L800 200L822 254Z', '#5f7f9c') + path('M800 200L822 254H804Z', '#3f5a75') + line('M800 200V186', SARI, 3) + path('M801 186h14l-4 4l4 4h-14Z', KIR) + path('M790 274h5v9h-5ZM798 274h5v9h-5ZM806 274h5v9h-5ZM797 300h6v11h-6Z', '#5a4630');
const sokakYeri = [-1, 1].map(s => q([[YOL * s, 0, 4.6], [5 * s, 0, 4.6], [5 * s, 0, 66], [YOL * s, 0, 66]], s > 0 ? '#cdbda6' : '#f0e4c8')).join('');
const tablo = derin(1, gok('rn', 590, CY, 420, 320, { gunes: GUN, yildiz: 22, tohum: 9 }) + g(bulut(672, 176, 1.1, .85) + bulut(890, 118, .7, .7) + bulut(760, 112, .5, .6), 'class="rn-bulut"') + `<path d="${KARSI}" style="fill:var(--sehir1,#a65f8d)"/>` + rect(660, 358, 280, 40, 0, '#5fb2da') + line('M838 364h34M846 371h22M748 366h20M700 372h26M884 374h30', '#fff', 2.5, 'opacity=".7"') + KULE)
  + '<g id="rn-sok">' + sokakYeri + EV + '</g>' + CAMASIR
  // akşam loşluğu, yanan pencereler, güneşin evlere vurduğu yer
  + ton(2.6, `<path d="M${CX} ${CY}H${CX + CW}V${ALT}H${CX}Z"/>`) + path(`M${CX} ${CY}H690L739 200V378L${CX} ${ALT}Z`, 'url(#rn-solisik)', GND) + path(`M${CX + CW} ${CY}H960L861 210V378L${CX + CW} ${ALT}Z`, 'url(#rn-saggol)')
  + g(YAN, AKS) + `<path d="${KAY}" style="fill:color-mix(in srgb,#fff8e6,var(--oda-los-renk,#1d0d3a) calc(var(--oda-los,.14)*130%))"/>` + path(MAL, '#5a2a18', 'opacity=".62"') + circ(GUN[0], GUN[1] + 60, 300, 'url(#rn-sis)', GND)
  + AGAC + ton(2.6, '<path d="@"/>'.replace('@', TAC)) + g(HALE, AKS);

const defs = kisiDefs + isikDefs('rn') + SIMIT + KUSAK + `<path id="rn-pen" d="${PEN}"/><path id="rn-pen2" d="${PEN2}"/><pattern id="rn-kagit" width="236" height="156" patternUnits="userSpaceOnUse">${ayakiz(48, 44) + ayakiz(70, 28) + halka(177, 36) + halka(59, 114) + ayakiz(166, 122) + ayakiz(188, 106)}</pattern>`
  + isinli('rn-sis', 'cx=".5" cy=".5" r=".5"', [[0, .7], [.35, .3], [1, 0]]) + isinli('rn-solisik', 'x1="0" x2="1" y1="0" y2="0"', [[0, .04], [1, .46]]) + isinli('rn-cila', 'x1="0" y1="0" x2="0" y2="1"', [[0, .95], [.4, .5], [1, .12]]) + isinli('rn-isin', `cx="${GUN[0]}" cy="${GUN[1]}" r="900" gradientUnits="userSpaceOnUse"`, [[0, .7], [.3, .32], [1, 0]])
  + lin('rn-saggol', [[0, '#1a1040', 0], [1, '#1a1040', .34]], 'h') + lin('rn-duvar', [[0, '#173b93'], [.6, '#2f6bd0'], [1, '#2a5fbe']]) + lin('rn-yol', [[0, '#a79bb4'], [.3, '#8880a0'], [1, '#625c7c']]) + lin('rn-cerceve', [[0, '#ffe59a'], [.45, '#e9a62c'], [1, '#a8640f']], 'd') + lin('rn-ic', [[0, '#8a5210'], [1, '#f3c65a']])
  + rad('rn-isik', [[0, '#fff6d8', .7], [1, '#fff6d8', 0]]) + rad('rn-kenar', [[.55, '#081338', 0], [1, '#081338', .55]], .5, .5, .72) + rad('rn-hale', [[0, '#ffe58a', .8], [1, '#ffb52e', 0]])
  + lin('rn-sayfa', [[0, '#fffdf2'], [1, '#efe0b8']]) + lin('rn-rafisik', [[0, '#ffe3a0', .55], [1, '#ffe3a0', 0]]) + lin('rn-agac', [[0, '#9a5630'], [1, '#6a3518']]) + lin('rn-altin', [[0, '#fff3b0'], [.5, '#ffcf3d'], [1, '#c98a14']], 'd') + lin('rn-kirmizi', [[0, '#f0523a'], [1, '#b3261a']]) + lin('rn-camek', [[0, '#eaf7ff', .75], [1, '#a9d4ec', .45]], 'd')
  + clip('rn-tablo', rect(CX, CY, CW, CH, 10, '#000')) + clip('rn-agiz', path('M-46 26Q0 18 46 26Q50 62 0 62Q-50 62 -46 26Z', '#000'));

// 12 saniyelik sahne: simitler dizi hâlinde gelir, kitap hamle yapar, Nerdy zıplar, sayfalar savrulur, kısa bir soluk. Simit dizisi 6 saniyede bir gelir.
const css = `${isikCss('rn')}
.rn-nefes{transform-origin:80px 146px}
.rn-hop{animation:rn-hop .34s ease-in-out infinite alternate}
.rn-ayak1{animation:rn-adim .68s ease-in-out infinite}
.rn-ayak2{animation:rn-adim .68s ease-in-out -.34s infinite}
.rn-kol2{animation:rn-kol2 .34s ease-in-out infinite alternate}
.rn-kol{animation:rn-selam 3.6s ease-in-out infinite}
.rn-kapak{animation:rn-kirp 5s infinite}
.rn-ak{animation:rn-ak 1.3s linear infinite;transform-origin:0 0}
.rn-sm{animation:rn-sm 6s linear infinite;transform-origin:0 0}
.rn-top{animation:rn-top 6s linear infinite}
.rn-pir{animation:rn-pir .32s ease-out infinite;transform-origin:0 0}
.rn-art{animation:rn-art 6s ease-out infinite}
.rn-ham{animation:rn-ham 12s ease-in-out infinite;transform-origin:0 0}
.rn-atla{animation:rn-atla 12s ease-in-out infinite;transform-origin:0 0}
.rn-gol{animation:rn-gol 12s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.rn-say{animation:rn-say 12s ease-out infinite;transform-origin:0 0}
.rn-ucu{animation:rn-ucu 9s linear infinite;transform-origin:0 0}
.rn-toz{animation:rn-toz 1.02s ease-out infinite;transform-box:fill-box;transform-origin:center}
.rn-ter{animation:rn-ter 1.4s ease-in infinite;transform-box:fill-box}
.rn-kitap{animation:rn-kitap 2.3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 60%}
.rn-cene{animation:rn-cene .5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.rn-dil{animation:rn-dil .8s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.rn-arac{animation:rn-arac .5s ease-in-out infinite alternate}
.rn-marti{animation:rn-marti 4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.rn-kus{animation:rn-kus 17s linear infinite;transform-origin:0 0}
.rn-kus2{animation:rn-kus2 23s linear infinite;transform-origin:0 0}
.rn-kanat{animation:rn-kanat .46s ease-in-out infinite alternate;transform-origin:0 0}
.rn-ruz{animation:rn-ruz 1.5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.rn-ruz2{animation:rn-ruz 1.9s ease-in-out -.8s infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.rn-sal{animation:rn-sal 3.4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.rn-bulut{animation:rn-bulut 46s ease-in-out infinite alternate}
.rn-yan{animation:rn-yan 2.6s ease-in-out infinite}
.zil .rn-kol{animation:rn-cal .4s ease-in-out infinite}
.zil .rn-hop{animation:rn-zipla .5s ease-in-out infinite}
.zil .rn-kitap{animation:rn-sas .5s ease-in-out infinite}
.karanlik .rn-atla,.karanlik .rn-ham,.karanlik .rn-say{animation:none}
@keyframes rn-hop{from{transform:translateY(1px)}to{transform:translateY(-6px)}}
@keyframes rn-adim{0%,100%{transform:translateY(0)}45%,55%{transform:translateY(-17px)}}
@keyframes rn-kol2{from{transform:rotate(-14deg)}to{transform:rotate(16deg)}}
@keyframes rn-selam{0%,55%,100%{transform:rotate(0)}65%,85%{transform:rotate(16deg)}75%{transform:rotate(-12deg)}}
@keyframes rn-cal{50%{transform:rotate(-28deg)}}
@keyframes rn-zipla{50%{transform:translateY(-26px)}}
@keyframes rn-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes rn-ak{${[0, 1, 2, 3, 4].map(i => `${i * 25}%{transform:scale(${+(K ** (-i / 4)).toFixed(4)})}`).join('')}}
@keyframes rn-sm{0%{transform:translate(1400px,1120px) scale(2.1);opacity:1}9%{transform:translate(1232px,900px) scale(1.25)}16%{transform:translate(1110px,752px) scale(.8)}21%{transform:translate(1016px,688px) scale(.5);opacity:1}22%{transform:translate(1000px,684px) scale(.1);opacity:0}100%{transform:translate(1000px,684px) scale(.1);opacity:0}}
@keyframes rn-top{0%,20%{opacity:0}21%,47%{opacity:1}50%,100%{opacity:0}}
@keyframes rn-pir{0%{transform:scale(.3) rotate(0);opacity:1}100%{transform:scale(1.25) rotate(50deg);opacity:0}}
@keyframes rn-art{0%,50%{transform:translateY(30px);opacity:0}54%,68%{transform:translateY(0);opacity:1}76%,100%{transform:translateY(-36px);opacity:0}}
@keyframes rn-ham{0%,33%{transform:none}37%,40%{transform:translate(-34px,-26px) rotate(-12deg) scale(.95)}44%{transform:translate(206px,290px) rotate(13deg) scale(1.12)}46%{transform:translate(222px,304px) rotate(9deg) scale(1.08,.8)}49%{transform:translate(206px,286px) rotate(12deg) scale(1)}60%,100%{transform:none}}
@keyframes rn-atla{0%,40%{transform:none}42%{transform:scale(1.07,.9)}45.500%{transform:translateY(-150px) scale(.97,1.05) rotate(-3deg)}48%{transform:translateY(-172px) rotate(5deg)}52.500%{transform:translateY(0) scale(1)}54%{transform:scale(1.1,.87)}56.500%,100%{transform:none}}
@keyframes rn-gol{0%,41%,53%,100%{transform:scale(1);opacity:.42}46%,49%{transform:scale(.62);opacity:.2}}
@keyframes rn-say{0%,45%{transform:translate(650px,760px) scale(.2);opacity:0}46%{opacity:1}58%{transform:translate(calc(650px + var(--a)),calc(760px + var(--b))) rotate(200deg) scale(1);opacity:1}72%,100%{transform:translate(calc(650px + var(--a)*1.5),calc(840px + var(--b)*.7)) rotate(420deg) scale(.9);opacity:0}}
@keyframes rn-ucu{0%{transform:translate(420px,330px) rotate(0) scale(.35);opacity:0}8%{opacity:1}35%{transform:translate(700px,250px) rotate(160deg) scale(.6)}65%{transform:translate(1090px,470px) rotate(300deg) scale(.9)}92%{opacity:1}100%{transform:translate(1500px,330px) rotate(540deg) scale(1.2);opacity:0}}
@keyframes rn-toz{0%{transform:translateY(4px) scale(.3);opacity:0}25%{opacity:.8}100%{transform:translateY(-22px) scale(1.5);opacity:0}}
@keyframes rn-ter{0%{transform:translate(0,0) scale(.4);opacity:0}30%{opacity:1}100%{transform:translate(var(--x),26px) scale(1);opacity:0}}
@keyframes rn-kitap{0%,100%{transform:translate(0,0) rotate(-7deg)}35%{transform:translate(-14px,-12px) rotate(-13deg)}60%{transform:translate(26px,10px) rotate(2deg)}}
@keyframes rn-sas{50%{transform:translate(-20px,-14px) rotate(-16deg) scale(1.06)}}
@keyframes rn-cene{from{transform:scaleY(.72)}to{transform:scaleY(1.06)}}
@keyframes rn-dil{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
@keyframes rn-arac{from{transform:translateY(0)}to{transform:translateY(-3px)}}
@keyframes rn-marti{0%,60%,100%{transform:rotate(0)}70%,86%{transform:rotate(-9deg)}78%{transform:rotate(3deg)}}
@keyframes rn-kus{0%{transform:translate(742px,250px) scale(.3);opacity:0}5%{opacity:1}34%{transform:translate(950px,120px) scale(.62)}50%{transform:translate(1180px,150px) scale(1);opacity:1}72%,100%{transform:translate(1640px,-60px) scale(1.5);opacity:1}}
@keyframes rn-kus2{0%,20%{transform:translate(905px,205px) scale(.28);opacity:0}25%{opacity:1}55%{transform:translate(720px,110px) scale(.55);opacity:1}75%,100%{transform:translate(430px,-60px) scale(1)}}
@keyframes rn-kanat{from{transform:scaleY(1)}to{transform:scaleY(-.45)}}
@keyframes rn-ruz{from{transform:skewX(-9deg) scaleY(1)}to{transform:skewX(13deg) scaleY(.9)}}
@keyframes rn-sal{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes rn-bulut{to{transform:translateX(46px)}}
@keyframes rn-yan{0%,100%{opacity:1}50%{opacity:.45}}
@media(prefers-reduced-motion:reduce){[class^=rn-]{animation:none!important}.rn-toz,.rn-ter{opacity:0}}`;

// ---------- oda: duvar kâğıdında ayak izleri ve simitler, lambri ----------
let body = rect(0, 0, 1600, 1000, 0, 'url(#rn-duvar)') + rect(0, 0, 1600, 668, 0, 'url(#rn-kagit)', 'opacity=".07"') + glow(800, 330, 800, 'rn-isik', 'opacity=".5"');
body += rect(0, 668, 1600, 160, 0, '#ead9b2') + path(many(17, i => kutu(i * 98 - 22, 690, 78, 112)), '#d3bd8c') + path(many(17, i => kutu(i * 98 - 22, 690, 78, 106)), '#fbf1d8') + path(many(17, i => kutu(i * 98 - 12, 700, 58, 88)), 'none', 'stroke="#dcc794" stroke-width="3"') + line(many(17, i => `M${i * 98 - 12} 788V700h58`), '#fff', 3, 'opacity=".8"') + slab(-10, 654, 1620, 24, 6, KIR) + slab(-10, 806, 1620, 24, 4, '#b8291a') + kose('rn', 828);
// karo zemin, yolla aynı perspektifte, cilalı
const zs = [6.45, 5.75, 5.15, 4.62], KARO = boyaci(), elm = (x, y, w, h) => `M${n(x)} ${n(y - h)}L${n(x + w)} ${n(y)}L${n(x)} ${n(y + h)}L${n(x - w)} ${n(y)}Z`;
for (let j = 0; j < 3; j++) for (let i = -8; i < 8; i++) { const [a, b, c, d] = [P(i, 0, zs[j]), P(i + 1, 0, zs[j]), P(i + 1, 0, zs[j + 1]), P(i, 0, zs[j + 1])]; if (b[0] < -40 || a[0] > 1640 || (i > -4 && i < 3)) continue; const mx = (a[0] + b[0] + c[0] + d[0]) / 4, my = (a[1] + c[1]) / 2, w = (b[0] - a[0]) * .5, h = (c[1] - a[1]) * .5, t = (i + j) & 1; if (t) KARO.ek('#6f9ce0', poly([a, b, c, d])); KARO.ek(t ? '#fbf3da' : '#d9402c', elm(mx, my, w * .62, h * .62)); KARO.ek(t ? EM : SARI, elm(mx, my, w * .24, h * .24)); }
body += rect(0, 828, 1600, 172, 0, '#efe3c4') + KARO.al() + rect(0, 828, 1600, 18, 0, '#0b1a4a', 'opacity=".28"');

// ---------- sol: kitaplık; bir kitabın yeri boş ----------
// oda iki yandan kırpılır: okunacak her yazı x 130-1470 arasında durur
const SX = 34, SW = 262, BOS = 168, raf = [190, 316, 442, 568, 700, 818];
let kt = rect(SX, 108, SW, 742, 10, dark(AHSAP, .35)) + rect(SX, 108, SW, 734, 10, 'url(#rn-agac)') + rect(SX + 14, 122, SW - 28, 708, 5, '#3a1a0c') + rect(SX + 14, 122, SW - 28, 20, 5, '#000', 'opacity=".25"') + damar(SX, 130, 14, 690, '#c98a52', { tohum: 3, adet: 9, a: .4 }) + slab(SX - 14, 92, SW + 28, 24, 6, lite(AHSAP, .12)) + slab(SX - 10, 832, SW + 20, 24, 5, dark(AHSAP, .15));
{ const CILT = [KIR, '#2e9e63', SARI, '#2f6fe4', '#8c62d8', TUR, '#12a59b', '#ff8fb5', KAG], C = boyaci(); let golge = '', isik = '', yaldiz = '', kirm = '', goz1 = '', goz2 = '';
  raf.forEach((y, ri) => { const ust = ri === 0 ? 122 : raf[ri - 1] + 14, enc = y - ust - 14; let x = SX + 20, once = -1;
    while (x < SX + SW - 34) { const w = 15 + r() * 17, h = enc * (.68 + r() * .28); let ci = Math.floor(r() * CILT.length); if (ci === once) ci = (ci + 4) % CILT.length; once = ci; const c = CILT[ci]; if (ri === 2 && x > SX + 100 && x < SX + 222) { x = SX + 222; continue; } if (x + w > SX + SW - 16) break;
      if (r() < .1 && x > SX + 60) { const e = .12; C.ek(c, poly([[x, y - 2], [x + w, y - 2], [x + w + h * e, y - h + 2], [x + h * e, y - h - 1]])); x += w + h * e + 3; continue; }
      C.ek(c, kutu(x + 1.5, y - h + 1.5, w - 3, h - 3)); isik += kutu(x + 1, y - h + 1, w * .24, h - 2); golge += kutu(x + w * .72, y - h, w * .28, h); const s = kutu(x + 3, y - h + 10, w - 6, 4) + kutu(x + 3, y - 18, w - 6, 3); if (c === KAG) kirm += s; else yaldiz += s;
      if (w > 26) { const gx = x + w / 2, gy = y - h * .55; goz1 += `M${n(gx - 5.5)} ${n(gy)}h0M${n(gx + 5.5)} ${n(gy)}h0`; } x += w + 1; } });
  kt += C.al('').replace(/fill="(#\w+)" /g, 'fill="$1" stroke="$1" stroke-width="3" stroke-linejoin="round"') + path(isik, '#fff', 'opacity=".22"') + path(golge, '#12041e', 'opacity=".26"') + path(yaldiz, '#ffe9b0', 'opacity=".85"') + path(kirm, KIR) + nokta(goz1, LACI, 11) + nokta(goz1, '#fff', 7.6) + nokta(goz1, LACI, 3); }
kt += path(raf.map(y => kutu(SX + 14, y, SW - 28, 12)).join(''), lite(AHSAP, .1)) + path(raf.map(y => kutu(SX + 14, y, SW - 28, 3)).join(''), '#e0a468', 'opacity=".8"') + path(raf.slice(0, 5).map(y => kutu(SX + 14, y + 12, SW - 28, 16)).join(''), '#12041e', 'opacity=".4"');
kt += rect(SX + BOS - 48, 340, 96, 98, 5, '#210c05') + rect(SX + BOS - 42, 346, 84, 92, 4, 'none', `stroke="${SARI}" stroke-width="3" stroke-dasharray="9 8"`) + line(`M${SX + BOS - 48} 340l28 20m-28 2q14 0 18 -9t10 -13m-28 12q12 -2 20 -12`, '#fff', 1.4, 'opacity=".4"') + at(SX + BOS, 398, rect(-46, -20, 92, 46, 5, '#000', 'opacity=".35"') + rect(-46, -24, 92, 46, 5, KAG) + path('M-46 -10V-19Q-46 -24 -41 -24H41Q46 -24 46 -19V-10Z', KIR) + text(0, -13, 10.5, '#fff', 'İADE TARİHİ') + text(0, 11, 19, EM, 'GEÇTİ!'), { r: -6 });
kt += rect(150, 70, 136, 32, 7, dark(EM, .3)) + rect(150, 66, 136, 32, 7, EM) + rect(154, 70, 128, 24, 5, 'none', `stroke="${KAG}" stroke-width="2"`) + text(218, 88, 15.5, KAG, 'KÜTÜPHANE');

// ---------- sağ: simit arabası, tabela, madalyalar ----------
const AX = 1406, AOL = `translate(${n(AX * .1)} 90.100) scale(.9)`, yigin = [[-78, 714], [-26, 714], [26, 714], [78, 714], [-52, 682], [0, 682], [52, 682], [-26, 650], [26, 650]];
const teker = x => { const d = many(6, i => { const a = i * .524 + .2, c = Math.cos(a) * 35, s = Math.sin(a) * 35; return `M${n(x - c)} ${n(856 - s)}L${n(x + c)} ${n(856 + s)}`; }); return circ(x, 856, 42, 'none', `stroke="${LACI}" stroke-width="9"`) + circ(x, 856, 35, 'none', 'stroke="#c98a10" stroke-width="5"') + line(d, '#a86d08', 5) + line(d, '#ffd968', 2.4) + circ(x, 856, 10, '#8e1d12') + circ(x - 2, 853, 6, '#ff7a5e') + line(`M${x - 29} 833A37 37 0 0 1 ${x - 2} 819`, '#fff3c0', 3.5, 'opacity=".9"'); };
let ar = line(`M${AX + 118} 760L${AX + 170} 716`, '#4a1c0a', 13) + line(`M${AX + 120} 757L${AX + 168} 717`, '#a5552c', 4) + circ(AX + 176, 711, 10, KIR) + circ(AX + 173, 708, 3.5, '#fff', 'opacity=".7"');
ar += rect(AX - 112, 590, 224, 148, 6, '#5a2410') + rect(AX - 112, 590, 224, 148, 6, 'url(#rn-rafisik)') + glow(AX, 640, 150, 'rn-vamp', 'opacity=".55"') + `<path d="${kutu(AX - 110, 700, 220, 5)}${kutu(AX - 110, 668, 220, 4)}" fill="#e9b25a" opacity=".5"/>` + yigin.map(([x, y]) => sim(AX + x, y, 27)).join('') + rect(AX - 112, 590, 224, 148, 6, 'url(#rn-camek)', 'opacity=".07"') + path(`M${AX - 100} 734L${AX - 46} 596H${AX - 10}L${AX - 64} 734ZM${AX + 20} 734L${AX + 74} 596H${AX + 84}L${AX + 30} 734Z`, '#fff', 'opacity=".24"');
ar += path(kutu(AX - 117, 590, 11, 148) + kutu(AX + 106, 590, 11, 148), 'url(#rn-altin)') + rect(AX - 124, 730, 248, 104, 12, '#7d1712') + rect(AX - 124, 730, 248, 94, 12, 'url(#rn-kirmizi)') + rect(AX - 124, 730, 248, 9, 4, '#ff9a80', 'opacity=".7"') + rect(AX - 112, 746, 224, 52, 8, 'none', 'stroke="#ffcf3d" stroke-width="3"') + rect(AX - 124, 804, 248, 11, 0, 'url(#rn-altin)') + text(AX - 32, 788, 37, '#6d140c', 'SİMİT') + text(AX - 33, 785, 37, '#ffe9a8', 'SİMİT') + sim(AX + 72, 772, 20);
// tente: dilimli, kıvrımları gölgeli
const dilim = k => many(4, i => `M${AX - 136 + (i * 2 + k) * 34} 560h34V594a17 15 0 0 1 -34 0Z`); ar += path(dilim(0), KIR) + path(dilim(1), KAG) + path(many(8, i => kutu(AX - 110 + i * 34, 560, 8, 34)), '#2a0c1c', 'opacity=".14"') + rect(AX - 136, 560, 272, 12, 0, '#2a0c1c', 'opacity=".22"') + rect(AX - 140, 542, 280, 28, 9, '#7d1712') + rect(AX - 140, 542, 280, 22, 9, 'url(#rn-kirmizi)') + rect(AX - 130, 545, 260, 4, 2, '#ffb09a', 'opacity=".8"') + [-70, 70].map(x => teker(AX + x)).join('');
const ayna = (id, y) => `<use href="#${id}" transform="matrix(1 0 0 -1 0 ${2 * y})"/>`;
body += clip('rn-yer', rect(0, 846, 1600, 154, 0, '#000')) + g(ayna('rn-dolap', 858) + ayna('rn-araba', 900), 'clip-path="url(#rn-yer)" opacity=".3"') + rect(0, 846, 1600, 20, 0, '#fff', 'opacity=".1"') + shadow(SX + SW / 2, 862, 160, 10, .4);
body += rect(SX + 10, 120, SW, 720, 10, '#081a52', 'opacity=".35"') + g(kt, 'id="rn-dolap"') + g(path('M0 0C-22 -8 -26 -30 -20 -42C-8 -36 -2 -20 0 0C2 -24 10 -40 24 -44C26 -28 18 -8 0 0Z', '#2e9e63') + line('M0 0C-4 -16 -10 -28 -18 -38M0 0C4 -20 12 -32 22 -40', '#8fe0a8', 2, 'opacity=".6"') + path('M-16 0H16L12 24H-12Z', TUR) + path('M6 0H16L12 24H4Z', '#9c3f06', 'opacity=".5"'), 'transform="translate(82 68)"');
// loşluk; sonra lambalar: raf altı ışıkları ve arabanın vitrini
body += los() + raf.slice(0, 5).map(y => path(`M${SX + 16} ${y + 13}h230l-14 84h-202Z`, 'url(#rn-rafisik)', 'opacity=".4"')).join('') + path(raf.slice(0, 5).map(y => kutu(SX + 18, y + 12, SW - 36, 3)).join(''), '#ffe9a8', 'opacity=".85"') ;

// ---------- çerçeve ve tablo ----------
const boncuk = (x, y, w, h, renk, k, dy = 0) => rect(x, y + dy, w, h, 14, 'none', `stroke="${renk}" stroke-width="${k}" stroke-linecap="round" stroke-dasharray="0 15.030"`);
body += glow(800, 360, 720, 'rn-vhale', 'opacity=".4"') + rect(CX - 12, CY + 4, CW + 40, CH + 26, 22, '#081a52', 'opacity=".45"') + rect(CX - 28, CY - 28, CW + 56, CH + 56, 22, '#7a4508') + rect(CX - 28, CY - 28, CW + 56, CH + 50, 22, 'url(#rn-cerceve)') + rect(CX - 24, CY - 24, CW + 48, CH + 42, 19, 'none', 'stroke="#fff3c4" stroke-width="3" opacity=".8"') + boncuk(CX - 15, CY - 15, CW + 30, CH + 28, '#8a5210', 9, 2) + boncuk(CX - 15, CY - 15, CW + 30, CH + 28, '#ffe08a', 7) + rect(CX - 7, CY - 7, CW + 14, CH + 14, 13, 'url(#rn-ic)') + rect(CX - 3, CY - 3, CW + 6, CH + 6, 11, '#4a2a08')
  + [[CX - 14, CY - 14], [CX + CW + 14, CY - 14], [CX - 14, ALT + 12], [CX + CW + 14, ALT + 12]].map(([x, y]) => circ(x, y + 2, 22, '#7a4508') + circ(x, y - 1, 20, 'url(#rn-altin)') + circ(x - 7, y - 2, 5.5, '#fff6d8', 'stroke="#8a5210" stroke-width="2.6"') + circ(x + 7, y - 2, 5.5, '#fff6d8', 'stroke="#8a5210" stroke-width="2.6"') + line(`M${x - 5} ${y + 8}q5 4 10 0`, '#8a5210', 2.6)).join('');
body += g(tablo, 'clip-path="url(#rn-tablo)"');

// ---------- yol: tablodan çıkıp odaya iner; taşlar geriye akar ----------
body += path(poly([[VX - 250, ALT - 8], [VX + 262, ALT - 8], [VX + 640, 1010], [VX - 620, 1010]]), '#081a52', 'opacity=".3"');
for (const s of [-1, 1]) { const z = 10.35; body += path(poly([P((YOL + .4) * s, 0, z), P((YOL + .52) * s, -.12, z), P((YOL + .52) * s, -.25, 4.5), P((YOL + .4) * s, 0, 4.5)]), '#7f6c4c') + path(poly([P(YOL * s, 0, z), P((YOL + .42) * s, 0, z), P((YOL + .42) * s, 0, 4.5), P(YOL * s, 0, 4.5)]), s > 0 ? '#cdbda0' : '#f3e7cd'); }
body += path(kos(-YOL, YOL, 66, 4.5), 'url(#rn-yol)') + akan;
// tramvay rayları, kenar gölgesi, güneşin taşlardaki izi
const W3 = YOL / 3, rayl = (x, e) => poly([P(x - e, 0, 66), P(x + e, 0, 66), P(x + e, 0, 4.5), P(x - e, 0, 4.5)]);
body += path([-.52, .52].map(d => rayl(-2 * W3 + d, .07)).join(''), '#3a3350', 'opacity=".8"') + path([-.52, .52].map(d => rayl(-2 * W3 + d - .02, .03)).join(''), '#e9e4f4', 'opacity=".85"') + path(rayl(-YOL + .1, .1) + rayl(YOL - .1, .1), '#2a2344', 'opacity=".5"') + path(kos(.9, YOL, 66, 4.5), '#1a1040', 'opacity=".12"');
body += path('M846 380H880L1090 1000H720Z', 'url(#rn-cila)', GND) + g(ell(1140, 575, 90, 15, 'url(#rn-vamp)') + ell(930, 480, 46, 8, 'url(#rn-vamp)'), AKS) + path(kos(-YOL, YOL, 12.2, 9.4), '#1a1040', 'opacity=".14"');
// arabanın, tabelanın ve madalyaların yeri çerçevenin önü: hepsi görünen alanda kalsın
body += shadow(AX, 901, 146, 12, .5) + g(ar, `id="rn-araba" transform="${AOL}"`);
const TABELA = 'transform="translate(1338 156) scale(.78) rotate(2) translate(-1445 -153)"'; body += g(rect(1322, 90, 246, 134, 14, '#081a52', 'opacity=".35" transform="translate(7 11)"') + rect(1322, 90, 246, 134, 14, '#b9a675') + rect(1322, 86, 246, 134, 14, KAG) + rect(1329, 93, 232, 120, 9, 'none', `stroke="${EM}" stroke-width="4"`) + path('M1331 126V102Q1331 95 1338 95H1552Q1559 95 1559 102V126Z', KIR) + text(1445, 118, 18, '#fff', 'NERD MAHALLESİ') + text(1445, 170, 45, EM, 'RunNerd') + text(1445, 200, 21, LACI, 'Koşan Sokak, No 34') + path('M1340 213L1392 93H1424L1372 213Z', '#fff', 'opacity=".28"') + circ(1337, 153, 4, '#9a8c66') + circ(1553, 153, 4, '#9a8c66'), TABELA);
const madalya = (x, c, no, gec) => g(path(`M${x - 18} 262L${x - 4} 262L${x + 8} 326H${x - 8}Z`, KIR) + path(`M${x + 18} 262L${x + 4} 262L${x - 8} 326H${x + 8}Z`, EM) + circ(x, 351, 29, dark(c, .4)) + circ(x, 348, 28, c) + circ(x, 348, 21, dark(c, .14)) + circ(x, 349, 19, lite(c, .18)) + text(x, 357, 25, dark(c, .55), no) + line(`M${x - 21} 338A24 24 0 0 1 ${x + 2} 324`, '#fff', 4, 'opacity=".85"') + piril(x + 17, 332, 11, '#fff'), `class="rn-sal" style="animation-delay:-${gec}s"`) + circ(x, 262, 8, '#a8640f') + circ(x - 1, 260, 6.5, '#ffdf7a');
body += g(madalya(-58, '#c9d3df', 2, 1.1) + madalya(0, '#ffcf3d', 1, 0) + madalya(58, '#d98a4b', 3, 2.2), 'transform="translate(1380 90) scale(.68)"');
// güneş huzmesi: evlerin arasından odaya kadar uzanır
const hz = (a1, a2, R) => `M${GUN[0]} ${GUN[1]}L${n(GUN[0] + Math.cos(a1) * R)} ${n(GUN[1] + Math.sin(a1) * R)}L${n(GUN[0] + Math.cos(a2) * R)} ${n(GUN[1] + Math.sin(a2) * R)}Z`;
const HUZ = g(path(hz(.62, .72, 800) + hz(1.02, 1.2, 860) + hz(1.62, 1.72, 860) + hz(1.98, 2.2, 880) + hz(2.42, 2.5, 800) + hz(2.68, 2.82, 700), 'url(#rn-isin)', 'class="rn-vs"'), GND);

// ---------- trafik: gözlüklü tramvay ve dolmuş ----------
const cam3 = (l, y, h) => l.map(([x, w]) => rect(x, y, w, h, 5, '#274a66') + path(`M${x + 2} ${y + h * .55}V${y + 5}q0 -3 3 -3h${n(w * .6)}Z`, '#bfe6f7', 'opacity=".45"')).join('');
const far = (x, y) => glow(-x, y, 30, 'rn-vamp', AKS) + glow(x, y, 30, 'rn-vamp', AKS);
const tram = shadow(0, 2, 62, 9, .45) + rect(-46, -14, 92, 12, 4, LACI) + rect(-54, -152, 108, 142, 15, '#7d1712') + rect(-54, -154, 108, 138, 15, 'url(#rn-kirmizi)') + path('M-54 -96V-139Q-54 -154 -39 -154H39Q54 -154 54 -139V-96Z', KAG) + path('M30 -154H39Q54 -154 54 -139V-96H30Z', '#b79a5e', 'opacity=".3"') + rect(-58, -162, 116, 14, 7, '#7d1712') + rect(-54, -161, 108, 4, 2, '#ff9a80', 'opacity=".8"') + line('M0 -178V-198M-12 -198H12', LACI, 4) + rect(-30, -178, 60, 18, 5, LACI) + text(0, -164, 13, SARI, 'NERDY') + cam3([[-45, 26], [-15, 30], [19, 26]], -141, 40) + rect(-54, -98, 108, 5, 0, SARI) + far(20, -64) + goz(-20, -64, 17, LACI) + goz(20, -64, 17, LACI) + line('M-4 -67Q0 -71 4 -67', LACI, 4) + path('M-20 -40Q0 -26 20 -40Q18 -22 0 -22Q-18 -22 -20 -40Z', '#5c0f12') + circ(-44, -44, 6, '#ff8f7a', 'opacity=".7"') + circ(44, -44, 6, '#ff8f7a', 'opacity=".7"') + line('M-48 -90V-26', '#fff', 3, 'opacity=".35"');
const dolmus = shadow(0, 2, 62, 9, .45) + rect(-46, -12, 22, 14, 4, LACI) + rect(24, -12, 22, 14, 4, LACI) + rect(-54, -112, 108, 104, 16, '#a86d08') + rect(-54, -114, 108, 100, 16, 'url(#rn-altin)') + cam3([[-45, 90]], -106, 38) + rect(-32, -130, 64, 18, 5, '#fff') + text(0, -116, 13, LACI, 'DOLMUŞ') + far(24, -45) + goz(-24, -45, 15, LACI) + goz(24, -45, 15, LACI) + line('M-9 -46Q0 -51 9 -46', LACI, 4) + line('M-10 -28Q0 -21 10 -28', LACI, 4) + rect(-54, -20, 108, 9, 4, '#e9e4d6') + rect(-17, -19, 34, 9, 2, '#fff') + text(0, -11.5, 8, LACI, '34 NERD');
const arac = (ic, X, Z, w, gec) => { const [x, y] = P(X, 0, Z); return at(x, y, g(ic, `class="rn-arac" style="animation-delay:-${gec}s"`), { s: n(w * F / Z) / 108 }); };
body += arac(dolmus, 2 * W3, 15.6, 1.95, .2) + arac(tram, -2 * W3, 13.4, 2, 0);
// rayın üstünde unutulmuş koni
{ const [x, y] = P(-2 * W3, 0, 5.9); body += at(x, y, shadow(0, 2, 66, 11, .4) + slab(-52, -16, 104, 20, 7, dark(TUR, .1)) + path('M-34 -14L-10 -122Q0 -130 10 -122L34 -14Z', TUR) + path('M-28 -42L-21 -72H21L28 -42ZM-15 -96L-11 -116H11L15 -96Z', '#fff') + path('M10 -122L34 -14H12L2 -124Z', '#7a2c00', 'opacity=".28"') + line('M-9 -116L-28 -22', '#ffd9b0', 4, 'opacity=".7"') + goz(-11, -82, 9, LACI) + goz(11, -82, 9, LACI)); }

// ---------- martılar, huzme, çerçeveden sarkan bayraklar ----------
const kus = path('M-20 1Q-4 -8 16 -5L26 -3Q18 8 -2 8Z', '#fff') + path('M-20 1L-34 -3L-32 7Z', LACI) + circ(20, -5, 7.5, '#fff') + path('M26 -6L37 -3L26 0Z', SARI) + circ(21, -6.5, 1.7, LACI) + g(path('M-8 0Q-18 -30 -46 -34Q-30 -16 8 0Z', '#dfe7f0') + path('M-4 0Q6 -34 34 -42Q26 -16 14 0Z', '#fff') + path('M34 -42L27 -24L22 -33ZM-46 -34L-32 -22L-28 -30Z', LACI), 'class="rn-kanat"');
body += g(g(kus, 'class="rn-kus2" transform="translate(716 120) scale(.5)"'), 'clip-path="url(#rn-tablo)"') + HUZ + ip(308, 1292, 46, 36, 16, 46, 4) + [308, 1292].map(x => circ(x, 46, 7, '#7a4508') + circ(x - 1, 44, 5, '#ffe08a')).join('');

// ---------- geciken kitap ----------
/** (0,0) kitabın ortası; 260 x 190 */
const kitap = (sayfa, yazi, yuz) => path('M-134 -78Q-70 -94 0 -76Q70 -94 134 -78V90Q70 76 0 94Q-70 76 -134 90Z', dark(BORDO, .5)) + path('M-134 -86Q-70 -102 0 -84Q70 -102 134 -86V80Q70 66 0 84Q-70 66 -134 80Z', BORDO) + line('M-131 -82Q-70 -98 0 -80Q70 -98 131 -82', '#d1598a', 3, 'opacity=".8"') + [[-134, -86], [134, -86], [-134, 80], [134, 80]].map(([x, y]) => { const a = -Math.sign(x), b = -Math.sign(y); return path(`M${x} ${y}h${28 * a}L${x} ${y + 28 * b}Z`, 'url(#rn-altin)'); }).join('')
  + path('M-122 -80Q-62 -94 0 -72V76Q-62 56 -122 71ZM122 -80Q62 -94 0 -72V76Q62 56 122 71Z', '#c9b27c') + line('M-122 68Q-62 53 0 73Q62 53 122 68', '#8f7a48', 1.5) + path('M-122 -84Q-62 -98 0 -76V70Q-62 50 -122 64Z', sayfa) + path('M122 -84Q62 -98 0 -76V70Q62 50 122 64Z', sayfa) + path('M0 -76V70Q-22 60 -44 57V-90Q-20 -86 0 -76Z', '#a5874c', 'opacity=".26"') + path('M0 -76V70Q12 64 22 61V-85Q10 -81 0 -76Z', '#fff', 'opacity=".45"') + line('M0 -76V70', '#a5874c', 2.5) + yazi + yuz;
const satir = many(6, i => line(`M-108 ${n(-66 + i * 21)}Q-66 ${n(-74 + i * 21)} -18 ${n(-62 + i * 21)}M108 ${n(-66 + i * 21)}Q66 ${n(-74 + i * 21)} 18 ${n(-62 + i * 21)}`, '#cbb684', 3.4));
const DIS = 'M-44 24L-34 40L-24 23L-13 39L0 22L13 39L24 23L34 40L44 24Z', KIZGIN = goz(-46, -22, 33, SARI, .28) + goz(46, -22, 33, SARI, .28) + line('M-70 -40A33 33 0 0 1 -44 -55M22 -40A33 33 0 0 1 48 -55', '#fff6cf', 3) + line('M-13 -24Q0 -33 13 -24', SARI, 7) + path('M-92 -72L-14 -44L-18 -30L-92 -56Z', '#4a0f28') + path('M92 -72L14 -44L18 -30L92 -56Z', '#4a0f28') + g(path('M-46 26Q0 18 46 26Q50 62 0 62Q-50 62 -46 26Z', '#4a0f28') + g(path(DIS, '#fff') + path('M-40 64L-30 50L-19 62L-8 50L4 62L16 50L28 62L40 50V66H-40Z', '#fff'), 'clip-path="url(#rn-agiz)"'), 'class="rn-cene"') + g(path('M-9 58H11V128L1 116L-9 128Z', KIR) + path('M-9 58H0V122L-9 128Z', '#fff', 'opacity=".18"'), 'class="rn-dil"');
const KX = 486, KY = 424; body += g(line('M330 356q-34 -14 -58 -6M322 414h-62M334 474q-32 16 -56 12', '#fff', 7, 'opacity=".8"'), 'class="rn-yan"') + at(KX, KY, g(g(kitap('url(#rn-sayfa)', satir, KIZGIN), 'class="rn-kitap"'), 'class="rn-ham"'), { s: 1.12 });
// savrulan sayfalar
const YAPRAK = '<use href="#rn-yp"/>', yaprak = '<g id="rn-yp">' + path('M-26 -32Q0 -40 24 -30L28 30Q2 20 -24 32Z', '#fff8e2') + path('M24 -30L28 30Q16 25 6 26Q20 0 24 -30Z', '#cbb684', 'opacity=".55"') + line('M-17 -20Q0 -25 15 -19M-17 -8Q0 -13 16 -7M-16 4Q0 -1 17 5M-16 16Q-6 12 4 13', '#a8946a', 2.6) + '</g>';
body += [[0, 0, 0, '652 250', 20], [-40, 120, 3.2, '1010 560', -24], [30, 40, 6.1, '1240 300', 40]].map(([x, y, d, yer, a]) => at(x, y, g(YAPRAK, `class="rn-ucu" style="animation-delay:-${d}s" transform="translate(${yer}) rotate(${a}) scale(.62)"`))).join('');

// ---------- Nerdy ve simit dizisi ----------
const NX = 800, NY = 912, NS = 2.5;
body += '<g class="dk4">' + glow(NX, 690, 330, 'rn-vhale', 'opacity=".55"') + ell(NX, 920, 128, 18, '#120a30', 'opacity=".42" class="rn-gol"') + [[-112, 0], [112, .5], [-78, .3], [88, .75]].map(([x, d]) => circ(NX + x, 908, 15, '#efe8f6', `class="rn-toz" style="animation-delay:-${d}s"`)).join('');
body += [[-190, -90], [-110, -170], [40, -190], [130, -110], [-230, 20]].map(([a, b], i) => g(YAPRAK, `class="rn-say" opacity="0" style="--a:${a}px;--b:${b}px;animation-delay:${n(i * .06)}s"`)).join('');
body += at(NX, NY, g(g(KISI.replace(/^<ellipse[^>]*>/, ''), `transform="scale(${NS}) translate(-80 -146)"`), 'class="rn-atla"'), { x2: 'class="kisi"' });
body += [[-128, 560, -34, 0], [130, 540, 36, .8], [112, 508, 24, .25]].map(([x, y, k, d]) => path(`M${NX + x} ${y}q11 15 0 21q-11 -6 0 -21Z`, '#bfeaff', `stroke="#5fb4e2" stroke-width="2" class="rn-ter" style="--x:${k}px;animation-delay:-${d}s"`)).join('') + '</g>';
// altı simit arka arkaya elin hizasına gelir, toplandıkça parlar, sonunda sayaç çıkar
body += [[1000, 684, .4], [1030, 700, .55], [1078, 726, .72], [1138, 772, .88], [1210, 840, 1.08], [1300, 944, 1.36]].map(([x, y, s], i) => `<use href="#rn-si" class="rn-sm" transform="translate(${x} ${y}) scale(${s})" style="animation-delay:${+(i * .32 - 6).toFixed(2)}s"/>`).join('');
body += at(1002, 684, g(g(glow(0, 0, 74, 'rn-vamp') + piril(0, 0, 58, '#ffd84a') + piril(0, 0, 34, '#fff') + line('M30 -30l12 -12M-30 -30l-12 -12M30 30l12 12M-30 30l-12 12', SARI, 6), 'class="rn-pir"'), 'class="rn-top" opacity="0"')) + g(text(1066, 606, 62, '#8a3a06', '+6', 'stroke="#8a3a06" stroke-width="12" stroke-linejoin="round"') + text(1066, 602, 62, SARI, '+6') + sim(1130, 582, 24), 'class="rn-art" opacity="0"');

// ---------- önden geçen martı, arabanın üstündeki hırsız martı ----------
body += g(path('M-52 -46C-50 -14 -18 -10 8 -12C40 -14 62 -30 78 -56C56 -52 44 -58 30 -62Z', '#fff') + line('M-8 0V-14M10 0V-14M-14 0h10M4 0h10', TUR, 4.5) + path('M-14 -44C4 -20 44 -26 80 -58C52 -56 30 -72 6 -64C-12 -60 -18 -52 -14 -44Z', '#aebdd0') + line('M0 -46Q24 -36 52 -48M6 -54Q28 -46 50 -54', '#8fa2ba', 3) + path('M56 -48L92 -64L78 -46Z', LACI) + circ(-42, -66, 27, '#fff') + path('M-60 -60C-84 -62 -96 -54 -98 -47C-84 -46 -70 -48 -58 -50Z', SARI) + path('M-98 -47C-94 -44 -90 -45 -88 -47Z', KIR) + goz(-52, -72, 9.5, LACI) + goz(-31, -72, 9.5, LACI) + sim(-88, -30, 21) + line('M-64 -88L-48 -84', LACI, 3.5), 'class="rn-marti"').replace('<g ', `<g transform="translate(${AX - 14} 579) scale(.94)"><g `) + '</g>';
body += g(kus, 'class="rn-kus" transform="translate(1030 130) scale(.8)"') + rect(0, 0, 1600, 1000, 0, 'url(#rn-kenar)');
// en önde: odağı kaçmış iri simit ve bir sayfa
const bulanik = (x, y, R) => at(x, y, [1.3, 1.16, 1, .8, .5].map((k, i) => circ(0, i * -2.5, R, 'none', `stroke="${['#2a1016', '#3f1b10', '#6a340c', '#87460f', '#a25a15'][i]}" stroke-width="${n(R * .74 * k)}" opacity="${[.3, .55, .8, .75, .55][i]}"`)).join('') + line(many(9, i => { const a = i * .698 + .1, d = (e, u) => n(Math.cos(a + e) * R * u) + ' ' + n(Math.sin(a + e) * R * u); return `M${d(0, .7)}Q${d(.12, 1)} ${d(.42, 1.3)}`; }), '#3f1b10', R * .07, 'opacity=".35"') + line(many(26, i => { const a = i * 2.4, u = R * (.74 + (i * 5 % 9) * .065), e = a * 3; return `M${n(Math.cos(a) * u)} ${n(Math.sin(a) * u)}l${n(Math.cos(e) * R * .06)} ${n(Math.sin(e) * R * .06)}`; }), '#f3d9a4', R * .09, 'opacity=".5"') + line(`M${n(-R * 1.16)} ${n(-R * .5)}A${n(R * 1.26)} ${n(R * 1.26)} 0 0 1 ${n(R * .3)} ${n(-R * 1.22)}`, '#ffc46a', R * .07, 'opacity=".55"'));
body += derin(5, bulanik(1520, 1012, 108) + at(158, 1012, path('M-190 -60Q-120 -150 -6 -112Q70 -170 186 -128L214 70H-200Z', '#140c2c', 'opacity=".35"') + path('M-180 -50Q-110 -138 0 -96Q74 -152 176 -114L200 70H-190Z', '#6d5f86') + path('M-180 -50Q-110 -138 0 -96L10 70H-190Z', '#8b7c9e') + path('M0 -96Q74 -152 176 -114L200 70H10Z', '#a697ae') + line('M0 -96Q74 -152 176 -114M-180 -50Q-110 -138 0 -96', '#ead9d0', 4, 'opacity=".6"') + line('M26 -84Q86 -122 158 -96M30 -54Q90 -92 164 -66M34 -24Q94 -62 170 -36M-156 -44Q-96 -102 -22 -72M-160 -12Q-98 -70 -18 -40', '#4d4068', 9, 'opacity=".5"'), { r: 7 }) + bokeh('rn', [[330, 800, 44, .4], [1250, 640, 52, .35], [1120, 930, 32, .45]]));

// ---------- ışık kapanınca: kitabın asıl derdi ----------
const YAZ = ['#6fe9ff', '#ff8ad6', '#ffdf7a', '#9dff7a'], ampul = (x1, x2, y, sar, k, R) => { const e = i => { const u = (i + .5) / k; return [x1 + (x2 - x1) * u, y + 4 * u * (1 - u) * sar + 7]; }; return line(`M${x1} ${y}Q${(x1 + x2) / 2} ${y + sar * 2} ${x2} ${y}`, '#0d0a30', 3) + YAZ.map((c, o) => { const d = many(k, i => i % 4 === o ? `M${e(i).map(n).join(' ')}h0` : ''); return nokta(d, c, R * 4.4, 'opacity=".2"') + nokta(d, c, R * 2); }).join(''); };
let o = rect(0, 0, 1600, 1000, 0, '#070a22', 'opacity=".9"') + g(rect(CX, CY, CW, CH, 0, '#1a1450') + path(many(34, () => { const s = 1 + r() * 2.4; return `M${n(CX + 230 + r() * 480)} ${n(CY + r() * 220)}l${n(s)} ${n(s)}l${n(-s)} ${n(s)}l${n(-s)} ${n(-s)}Z`; }), '#fff', 'opacity=".85"') + path('M784 262H816V372H784ZM778 254L800 200L822 254Z', '#0d0a30') + rect(796, 276, 8, 11, 3, SARI) + '<use href="#rn-sok"/>' + rect(CX, CY, CW, CH, 0, '#120e3a', 'opacity=".84"') + YAN + path(KAY, '#1a1450') + nokta(GOZLU, '#1a1450', 17) + nokta(GOZLU, '#fff', 10) + nokta(GOZLU, '#1a1450', 4.5) + ampul(533, 1067, 150, 24, 11, 6) + ampul(606, 992, 246, 18, 9, 4), 'clip-path="url(#rn-tablo)"') + rect(CX - 4, CY - 4, CW + 8, CH + 8, 12, 'none', 'stroke="#ffdf7a" stroke-width="4" opacity=".7"') + path(kos(-YOL, YOL, 66, 4.5), '#120e36', 'opacity=".75"');
o += [[-W3, '#6fe9ff'], [W3, '#ff8ad6']].map(([x, c]) => { const d = e => many(8, i => { const Z = 4.6 + i * 3.2; return i === 1 ? '' : kos(x - e, x + e, Z, Z + 1.7); }); return path(d(.2), c, 'opacity=".25"') + path(d(.09), c); }).join('') + [[-YOL, '#6fe9ff'], [YOL, '#ff8ad6']].map(([x, c]) => path(rayl(x, .16), c, 'opacity=".22"') + path(rayl(x, .06), c, 'opacity=".95"')).join('');
o += [[-2 * W3, 13.4, 2, -64], [2 * W3, 15.6, 1.95, -45]].map(([X, Z, w, gy], i) => { const [x, y] = P(X, 0, Z), s = w * F / Z / 108, d = i ? 24 : 20; return [-1, 1].map(k => glow(x + k * d * s, y + gy * s, 44, 'rn-hale', 'opacity=".8"') + circ(x + k * d * s, y + gy * s, 13 * s, '#fff3c4') + circ(x + k * d * s, y + gy * s, 6 * s, LACI)).join(''); }).join('');
// kitap: "Son üç sayfam kaldı"
const UZGUN = [-46, 46].map(x => circ(x, -34, 27, '#fff') + g(circ(x, -29, 15, LACI) + circ(x - 5, -35, 5.5, '#fff') + circ(x + 5, -24, 3, '#fff'), 'class="goz" data-r="6"') + circ(x, -34, 27, 'none', `stroke="${SARI}" stroke-width="7"`)).join('') + line('M-18 -36Q0 -45 18 -36', SARI, 7) + line('M-82 -60Q-62 -80 -32 -76M82 -60Q62 -80 32 -76', '#4a0f28', 8) + ell(-88, -8, 12, 7, '#ff8fb5', 'opacity=".7"') + ell(88, -8, 12, 7, '#ff8fb5', 'opacity=".7"') + line('M-13 4Q0 -5 13 4', '#4a0f28', 6) + path('M64 -4q9 13 0 18q-9 -5 0 -18Z', '#6fc8ff') + text(-60, 41, 28, BORDO, 'Son 3') + text(60, 38, 22, BORDO, 'sayfam') + text(60, 57, 17, BORDO, 'kaldı…');
o += glow(KX, KY, 330, 'rn-hale', 'opacity=".6"') + at(KX, KY, kitap('#fff6d2', '', UZGUN), { s: 1.12, r: -5 });
// raftaki boş yer, tabela, vitrindeki simitler, hırsızın gözleri
o += rect(SX + BOS - 42, 346, 84, 92, 4, 'none', 'stroke="#6fe9ff" stroke-width="4" stroke-dasharray="9 8"') + text(SX + BOS, 388, 22, '#6fe9ff', 'Evim') + text(SX + BOS, 414, 22, '#6fe9ff', 'burası') + g(rect(1322, 86, 246, 138, 14, '#0c1030') + rect(1329, 93, 232, 120, 9, 'none', 'stroke="#6fe9ff" stroke-width="3" opacity=".55"') + text(1445, 170, 45, '#6fe9ff', 'RunNerd'), TABELA) + `<path d="${yigin.map(([x, y]) => top(AX + x, y, 18)).join('')}" fill="none" stroke="#ffb52e" stroke-width="6" opacity=".6" transform="${AOL}"/>` + [[-63, -68], [-43, -68]].map(([x, y]) => circ(AX + x, 579 + y, 8, '#fff') + circ(AX + x, 580 + y, 4, '#070a22')).join('');
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 13 - 146) * NS, circ(0, 0, 40, '#0a0d2a') + `<circle r="42" fill="none" stroke="${TUR}" stroke-width="8"/>` + ell(0, 0, 24, 27, '#fff') + g(circ(0, 0, 13, '#0d1117'), 'class="goz" data-r="9"')); o += gz(61) + gz(99);

/** Art arda gelen aynı renkli yolları tek yola diker (dosya küçülür) */
const dik = s => { let once; do { once = s; s = s.replace(/<path d="([^"]*)" fill="([^"]*)" \/>(<path d="[^"]*" fill="\2" \/>)+/g, (m, _, c) => `<path d="${[...m.matchAll(/ d="([^"]*)"/g)].map(x => x[1]).join('')}" fill="${c}" />`); } while (once !== s); return s; };
save('runnerd', { defs: defs + yaprak, css, body: dik(body), ortu: dik(o) });
