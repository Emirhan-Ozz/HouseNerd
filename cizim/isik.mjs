// Odaların ışığı, derinliği ve zemin yansıması. Renkler sayfanın vaktine uyar (web/assets/css/guzel.css: --oda-*, apartman.css: --g1..4);
// çizim tek başına açılırsa yanlarında yazan akşam renkleri kullanılır. on: dairenin öneki ("wn" gibi).
import { n, many, rect, circ, ell, path, line, lin, rad, clip, glow, g, poly, rng } from './lib.mjs';

const v = (ad, yedek) => `var(--${ad},${yedek})`;
const durak = l => l.map(([o, renk, a]) => `<stop offset="${o}" style="stop-color:${renk}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');
const ISIN = v('oda-isin', '#ffbe85');

/** Her odanın ortak tanımları; defs'e bir kez eklenir */
export const isikDefs = on => `<linearGradient id="${on}-vgok" x1="0" y1="0" x2="0" y2="1">${durak([[0, v('g1', '#2c2a66')], [.45, v('g2', '#8d4585')], [.78, v('g3', '#f0805f')], [1, v('g4', '#ffcf8a')]])}</linearGradient>`
  + `<linearGradient id="${on}-vhuz" x1="1" y1="0" x2=".25" y2="1">${durak([[0, ISIN, .75], [.55, ISIN, .26], [1, ISIN, 0]])}</linearGradient>`
  + `<linearGradient id="${on}-vhuzs" x1="0" y1="0" x2=".75" y2="1">${durak([[0, ISIN, .75], [.55, ISIN, .26], [1, ISIN, 0]])}</linearGradient>`
  + `<radialGradient id="${on}-vhale">${durak([[0, ISIN, .8], [.4, ISIN, .28], [1, ISIN, 0]])}</radialGradient>`
  + rad(on + '-vamp', [[0, '#fff6d8', 1], [.28, '#ffd873', .6], [1, '#ffb83d', 0]]) + rad(on + '-vbok', [[0, '#fff3cf', .5], [.7, '#ffe2a0', .32], [.86, '#ffe2a0', .1], [1, '#ffe2a0', 0]])
  + lin(on + '-vtav', [[0, '#0a0418', .5], [1, '#0a0418', 0]]) + lin(on + '-vsol', [[0, '#0a0418', .42], [1, '#0a0418', 0]], 'h') + lin(on + '-vsag', [[0, '#0a0418', 0], [1, '#0a0418', .42]], 'h')
  + lin(on + '-vdip', [[0, '#0a0418', .42], [1, '#0a0418', 0]]);

/** Ortak hareketler; css'e eklenir */
export const isikCss = on => `
.${on}-vg{animation:${on}-vg 3.4s ease-in-out infinite alternate}.${on}-vg2{animation:${on}-vg 3.4s ease-in-out -3.4s infinite alternate}
.${on}-vs{animation:${on}-vs 11s ease-in-out infinite alternate}
.${on}-vb{animation:${on}-vb 13s ease-in-out infinite alternate}
@keyframes ${on}-vg{from{opacity:.35}to{opacity:1}}
@keyframes ${on}-vs{from{opacity:.72}to{opacity:1}}
@keyframes ${on}-vb{from{transform:translate(0,0)}to{transform:translate(26px,-34px)}}`;

/** Derinlik katmanı. 1: pencerenin dışı, 3: eşyalar, 4: karakter, 5: en öndeki iri parçalar. İmleç gezdikçe farklı hızda kayar. */
export const derin = (k, body, x2 = '') => `<g class="dk${k}" ${x2}>${body}</g>`;

/** Pencereden görünen gök: vakte uyar. gunes: [x, y, yarıçap] */
export const gok = (on, x, y, w, h, { gunes, yildiz = 16, tohum = 3 } = {}) => {
  const r = rng(tohum);
  return rect(x - 30, y - 20, w + 60, h + 40, 0, `url(#${on}-vgok)`)
    + g(many(yildiz, () => circ(x + r() * w, y + r() * h * .6, .9 + r() * 1.9, '#fff', `opacity="${n(.5 + r() * .5)}"`)), `style="opacity:${v('oda-yildiz', '.35')}"`)
    + (gunes ? glow(gunes[0], gunes[1], gunes[2] * 3.6, on + '-vhale') + circ(gunes[0], gunes[1], gunes[2], v('gunes', '#ffe2a0')) + circ(gunes[0] - gunes[2] * .3, gunes[1] - gunes[2] * .3, gunes[2] * .5, '#fff', 'opacity=".25"') : '');
};
export const bulut = (x, y, s, a = .8) => `<path d="M${n(x)} ${n(y)}q${n(8 * s)} ${n(-22 * s)} ${n(30 * s)} ${n(-16 * s)}q${n(14 * s)} ${n(-26 * s)} ${n(44 * s)} ${n(-10 * s)}q${n(30 * s)} ${n(-8 * s)} ${n(38 * s)} ${n(26 * s)}Z" style="fill:${v('bulut', '#ffd2bd')}" opacity="${a}"/>`;
/** Uzaktaki şehir: iki sıra ev, pencereleri gece yanar */
export const sehir = (x, y, w, { tohum = 5, yuk = 120, sira = 2 } = {}) => {
  const r = rng(tohum);
  return many(sira, k => { let q = x, d = '', p = ''; while (q < x + w) { const e = 26 + r() * 34, h = (yuk * (k ? .62 : 1)) * (.45 + r() * .55); d += `M${n(q)} ${y}V${n(y - h)}h${n(e)}V${y}Z`; if (k || r() > .3) for (let i = 0; i < 4; i++) if (r() > .4) p += `M${n(q + 7 + (i % 2) * 13)} ${n(y - h + 10 + (i >> 1) * 17)}h6v8h-6Z`; q += e - 1; } return `<path d="${d}" style="fill:${k ? v('sehir2', '#6d3f7c') : v('sehir1', '#a65f8d')}"/><path d="${p}" style="fill:${v('pencere', '#ffd98a')}" opacity=".9"/>`; });
};
/** Pencereden odaya düşen ışık huzmesi. noktalar: önce pencere kenarı, sonra yerdeki izi. sol: pencere soldaysa true */
export const huzme = (on, noktalar, sol = false, a = 1) => g(path(poly(noktalar), `url(#${on}-vhuz${sol ? 's' : ''})`, `class="${on}-vs"`), `style="opacity:${v('oda-guc', '.6')}" opacity="${a}"`);
/** Pencerenin yere düşen izi; gozler: [[x1,x2,x3,x4] ...] üst kenar x1-x2, alt kenar x4-x3 */
export const iz = (gozler, y1, y2) => g(path(gozler.map(([a, b, c, d]) => `M${n(a)} ${n(y1)}L${n(b)} ${n(y1)}L${n(c)} ${n(y2)}L${n(d)} ${n(y2)}Z`).join(''), ISIN, 'opacity=".5"'), `style="opacity:${v('oda-guc', '.6')}"`);
/** Akşam ve gece odaya çöken loşluk: lambalardan ve karakterden önce çizilir */
export const los = () => `<path d="M0 0H1600V1000H0Z" style="fill:${v('oda-los-renk', '#1d0d3a')};opacity:${v('oda-los', '.14')}"/>`;
/** Lamba ışığı: gece güçlenir */
export const lamba = (x, y, r, id, x2 = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#${id})" style="opacity:${v('oda-lamba', '.9')}" ${x2}/>`;
/** Tavan, köşe ve süpürgelik gölgesi: oda kutu gibi değil, içi dolu durur */
export const kose = (on, zemin = 822) => rect(0, 0, 1600, 210, 0, `url(#${on}-vtav)`) + rect(0, 0, 250, zemin, 0, `url(#${on}-vsol)`) + rect(1350, 0, 250, zemin, 0, `url(#${on}-vsag)`) + rect(0, zemin, 1600, 60, 0, `url(#${on}-vdip)`);
/** Cilalı zeminde yansıma: id'si verilen grup y çizgisinden ters çizilir, uzaklaştıkça söner. sonduren: zeminin kendi rengi */
export const yansima = (on, idler, y, { a = .22, sonduren = '#7a4526' } = {}) => clip(on + '-vyc', rect(0, y, 1600, 1000 - y, 0, '#000')) + lin(on + '-vys', [[0, sonduren, 0], [1, sonduren, 1]]) + g(g(idler.map(i => `<use href="#${i}" transform="matrix(1 0 0 -1 0 ${n(2 * y)})"/>`).join(''), `opacity="${a}"`) + rect(0, y, 1600, 1000 - y, 0, `url(#${on}-vys)`, 'opacity=".55"'), `clip-path="url(#${on}-vyc)"`);
/** Sarkan ampul dizisi: iki direk arası ip, ampuller sırayla parlar */
export const ampuller = (on, x1, y1, x2, y2, sark, adet, renkler = ['#ffd873']) => {
  const q = t => [x1 + (x2 - x1) * t, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * ((y1 + y2) / 2 + sark * 2) + t * t * y2];
  const yer = Array.from({ length: adet }, (_, i) => [...q((i + .5) / adet), renkler[i % renkler.length]]);
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2 + sark * 2];
  return line(`M${n(x1)} ${n(y1)}Q${n(mx)} ${n(my)} ${n(x2)} ${n(y2)}`, '#1d1424', 3.5) + yer.map(([x, y, c]) => rect(x - 4, y - 2, 8, 9, 2, '#2b2230') + ell(x, y + 14, 7.5, 9.5, c) + ell(x - 2, y + 11, 2.4, 3.2, '#fff', 'opacity=".9"')).join('')
    + g([0, 1].map(k => g(yer.filter((_, i) => i % 2 === k).map(([x, y]) => glow(x, y + 14, 38, on + '-vamp')).join(''), `class="${on}-vg${k ? 2 : ''}"`)).join(''), `style="opacity:${v('oda-lamba', '.9')}"`);
};
/** Önde süzülen, odağı kaçmış ışık yuvarlakları */
export const bokeh = (on, liste) => liste.map(([x, y, r, a = .5], i) => circ(x, y, r, `url(#${on}-vbok)`, `opacity="${a}" class="${on}-vb" style="animation-delay:-${(i * 2.7).toFixed(1)}s"`)).join('');
/** Ahşap damarı: kutunun içine tek parça ince çizgiler */
export const damar = (x, y, w, h, renk, { tohum = 1, adet = 5, a = .3 } = {}) => { const r = rng(tohum); return line(many(adet, i => { const q = y + h * (i + .6) / adet, k = h / adet * .55; return `M${n(x + r() * w * .12)} ${n(q)}c${n(w * .2)} ${n(-k * r())} ${n(w * .34)} ${n(k * r())} ${n(w * (.5 + r() * .34))} ${n(k * (r() - .5))}`; }), renk, 2, `opacity="${a}"`); };
/** Yaprak dalı: sarmaşık, saksı bitkisi. d: dalın yolu, yapraklar: [[x, y, açı, boy] ...] */
export const yapraklar = (liste, c, c2) => liste.map(([x, y, aci, s]) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(aci)}) scale(${n(s)})">${path('M0 0C-16 -10 -18 -30 0 -46C18 -30 16 -10 0 0Z', c)}${path('M0 0C16 -10 18 -30 0 -46Z', c2)}</g>`).join('');
/** Yıldız parıltısı: dört uçlu */
export const piril = (x, y, r, c = '#fff', x2 = '') => path(`M${n(x)} ${n(y - r)}Q${n(x + r * .12)} ${n(y - r * .12)} ${n(x + r)} ${n(y)}Q${n(x + r * .12)} ${n(y + r * .12)} ${n(x)} ${n(y + r)}Q${n(x - r * .12)} ${n(y + r * .12)} ${n(x - r)} ${n(y)}Q${n(x - r * .12)} ${n(y - r * .12)} ${n(x)} ${n(y - r)}Z`, c, x2);
