// On dört adanın ortak kalemi. Her katman kendi SVG dosyasıdır; Kalem geçişleri, kırpmaları ve kopyaları toplar, aynısını iki kez yazmaz.
import { writeFileSync, mkdirSync } from 'node:fs';
import { n, rng, many, rect, circ, ell, path, line, g, at, poly, star, mix as mix0 } from '../../../cizim/lib.mjs';
const alti = c => (c.length === 4 ? '#' + [...c.slice(1)].map(q => q + q).join('') : c);
/** t kadar karıştır · koyulaştır (laciverte doğru, oyundaki eşyalarla aynı gölge) · aç */
export const mix = (a, b, t) => mix0(alti(a), alti(b), t), dark = (c, t = .2, g = '#0d1a36') => mix(c, g, t), lite = (c, t = .25) => mix(c, '#ffffff', t);
export { n, rng, many, rect, circ, ell, path, line, g, at, poly, star };
export const PI = Math.PI, TAU = PI * 2, B = '#ffffff', L = '#14304a', dizi = (m, f) => Array.from({ length: m }, (_, i) => f(i));
export const ADA = new URL('../assets/img/ada/', import.meta.url), SIMGE = new URL('../assets/img/tema/', import.meta.url); mkdirSync(ADA, { recursive: true }); mkdirSync(SIMGE, { recursive: true });
export const boylar = {};

export class Kalem {
  constructor(tohum = 1) { this.r = rng(tohum); this.d = new Map(); this.p = new Map(); this.no = 0; }
  tanim(f) { const k = f('@'); if (!this.d.has(k)) this.d.set(k, 'k' + (this.no++).toString(36)); return `url(#${this.d.get(k)})`; }
  static dur(l) { return l.map((c, i) => { const [o, r, a] = Array.isArray(c) ? c : [l.length > 1 ? i / (l.length - 1) : 0, c]; return `<stop offset="${n(o * 100)}%" stop-color="${r}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`; }).join(''); }
  /** Geçişler: v yukarıdan aşağı, y yandan yana, c çapraz, o ortadan dışa. Renk ya da [yer, renk, saydamlık] alır */
  v(...l) { return this.tanim(i => `<linearGradient id="${i}" x2="0" y2="1">${Kalem.dur(l)}</linearGradient>`); }
  y(...l) { return this.tanim(i => `<linearGradient id="${i}">${Kalem.dur(l)}</linearGradient>`); }
  c(...l) { return this.tanim(i => `<linearGradient id="${i}" x2="1" y2="1">${Kalem.dur(l)}</linearGradient>`); }
  o(l, cx = .5, cy = .5, r = .5) { return this.tanim(i => `<radialGradient id="${i}" cx="${cx}" cy="${cy}" r="${r}">${Kalem.dur(l)}</radialGradient>`); }
  /** Çizimin kendi ölçüsünde geçiş: bütün parçalar aynı ışığı alır */
  ov(x0, y0, x1, y1, ...l) { return this.tanim(i => `<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${n(x0)}" y1="${n(y0)}" x2="${n(x1)}" y2="${n(y1)}">${Kalem.dur(l)}</linearGradient>`); }
  oo(x, y, r, ...l) { return this.tanim(i => `<radialGradient id="${i}" gradientUnits="userSpaceOnUse" cx="${n(x)}" cy="${n(y)}" r="${n(r)}">${Kalem.dur(l)}</radialGradient>`); }
  desen(w, h, ic, x2 = '') { return this.tanim(i => `<pattern id="${i}" width="${n(w)}" height="${n(h)}" patternUnits="userSpaceOnUse" ${x2}>${ic}</pattern>`); }
  kirp(sekil, ic, x2 = '') { return `<g clip-path="${this.tanim(i => `<clipPath id="${i}">${sekil}</clipPath>`)}" ${x2}>${ic}</g>`; }
  /** Yumuşak ışık ya da gölge */
  isik(x, y, r, c, a = .8, ry = r) { return ell(x, y, r, ry, this.o([[0, c, a], [.45, c, n(a * 45) / 100], [1, c, 0]])); }
  golge(x, y, rx, ry = rx * .28, a = .22, c = '#0d1a36') { return ell(x, y, rx, ry, c, `opacity="${a}"`); }
  /** Çok kullanılan parça dosyada bir kez durur, yerine kopyası konur */
  es(kod) { if (!this.p.has(kod)) this.p.set(kod, 'p' + (this.no++).toString(36)); return `<use href="#${this.p.get(kod)}"/>`; }
  sec(l) { return l[Math.floor(this.r() * l.length)]; }
  ara(a, b) { return a + this.r() * (b - a); }
  neon(d, c, w = 6, x2 = '') { return g(line(d, c, w * 4.2, 'opacity=".16"') + line(d, c, w * 2.1, 'opacity=".42"') + line(d, lite(c, .72), w * .8), x2); }
  /** Işık huzmeleri: [açı, genişlik (derece), boy] */
  huzme(x, y, l, c = B, a = .5) { return l.map(([q, e, u]) => { const p = (q - e / 2) * PI / 180, s = (q + e / 2) * PI / 180; return path(`M${n(x)} ${n(y)}L${n(x + Math.cos(p) * u)} ${n(y + Math.sin(p) * u)}L${n(x + Math.cos(s) * u)} ${n(y + Math.sin(s) * u)}Z`, this.oo(x, y, u, [0, c, a], [1, c, 0])); }).join(''); }
  /** Yazı tipi istemeyen fırça harfler. (x, y) sol alt; orta: 1 ise x ortadır */
  harf(yazi, x, y, h, c, { kal = h * .17, ara = h * .2, orta = 0, x2 = '' } = {}) { const H = HARF, en = [...yazi].map(q => (H[q] || H[' '])[0] * h), T = en.reduce((a, b) => a + b, 0) + ara * (en.length - 1); let u = orta ? x - T / 2 : x, d = ''; [...yazi].forEach((q, i) => { d += (H[q] || H[' '])[1].replace(/([MLHVCQZ])([^MLHVCQZ]*)/g, (_, k, v) => { const s = v.trim().split(/[ ,]+/).filter(Boolean).map(Number); return k + (k === 'H' ? n(u + s[0] * h) : k === 'V' ? n(y - h + s[0] * h) : s.map((p, j) => n(j % 2 ? y - h + p * h : u + p * h)).join(' ')); }); u += en[i] + ara; }); return line(d, c, kal, x2); }

  /* ---------- her adada geçen parçalar: tabanı (0, 0) ---------- */
  /** Afiş bulutu: düz altlı, üstü aydınlık, altı gölgeli */
  bulut(x, y, s, c = '#fffaf0', c2 = dark(c, .14), a = 1) { return at(x, y, g(path('M-150 0C-176 -4 -172 -40 -140 -40C-138 -74 -92 -84 -72 -62C-56 -104 14 -108 30 -66C52 -88 96 -74 96 -42C132 -46 152 -8 128 0Z', this.v(c, [.55, c], [1, c2])) + path('M-120 -34C-112 -56 -86 -62 -70 -50M-46 -68C-30 -88 0 -86 12 -66', 'none', `stroke="${lite(c, .6)}" stroke-width="7" stroke-linecap="round"`), a < 1 ? `opacity="${a}"` : ''), { s }); }
  /** Yüzlü kaya: ışık soldan. w en, h boy */
  kaya(x, y, w, h, c, { yon = 1, tepe = '' } = {}) { const p = [[-.5, 0], [-.44, -.46], [-.2, -.86], [.08, -1], [.34, -.7], [.5, -.24], [.46, 0]].map(([a, b]) => [a * w, b * h]), P = l => poly(l.map(i => (typeof i === 'number' ? p[i] : [i[0] * w, i[1] * h]))); return at(x, y, path(P([0, 1, 2, 3, 4, 5, 6]), c) + path(P([1, 2, 3, [-.06, -.52]]), lite(c, .24)) + path(P([3, 4, 5, 6, [.12, 0], [.06, -.5]]), dark(c, .2)) + path(P([[.12, 0], [.2, -.4], 5, 6]), dark(c, .34)) + (tepe ? path(P([1, 2, 3, 4, [.2, -.62], [.02, -.7], [-.16, -.6], [-.3, -.4]]), tepe) : ''), { s: [yon, 1] }); }
  /** Palmiye: boyu ~230, tepesi (30, -200). d: yaprak sayısı */
  palmiye(x, y, s = 1, { yon = 1, g1 = '#9a6a3e', y1 = '#4fb35a', y2 = '#2f8f4e', ceviz = '#6e4420', r = 0, egim = 34 } = {}) {
    const T = [egim, -196], govde = path(`M-12 0Q-8 -96 ${T[0] - 8} ${T[1] + 4}L${T[0] + 9} ${T[1]}Q14 -92 15 0Z`, this.y(lite(g1, .2), g1, dark(g1, .28))) + many(9, i => { const t = (i + .6) / 9.6, a = -10 + t * t * (T[0] + 4), b = -t * 192; return line(`M${n(a + 1)} ${n(b)}q${n(11 - i * .5)} 5 ${n(22 - i * 1.1)} 0`, dark(g1, .34), 3, 'opacity=".6"'); });
    const yap = (a, u, c, dus = .5) => { const q = a * PI / 180, ex = Math.cos(q) * u, ey = Math.sin(q) * u * .72 + u * dus * .5, mx = Math.cos(q) * u * .5, my = Math.sin(q) * u * .62 - u * .2; const kes = many(5, i => { const t = .34 + i * .13, bx = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * mx + t * t * ex, by = 2 * (1 - t) * t * (my + u * .1) + t * t * ey; return `M${n(bx)} ${n(by)}l${n(Math.sign(ex || 1) * -7)} ${n(13)}`; }); return path(`M0 0Q${n(mx)} ${n(my - u * .1)} ${n(ex)} ${n(ey)}Q${n(mx * 1.02)} ${n(my + u * .24)} 0 0Z`, c) + line(kes, dark(c, .3), 3, 'opacity=".45"') + line(`M0 0Q${n(mx)} ${n(my + u * .03)} ${n(ex * .96)} ${n(ey * .98)}`, lite(c, .35), 2.500, 'opacity=".7"'); };
    const taban = [[-172, 112, y2, .7], [-8, 116, y2, .72], [150, 96, dark(y2, .15), .95], [28, 92, dark(y2, .15), 1], [-140, 116, y1, .5], [-40, 118, y1, .5], [-104, 96, lite(y1, .14), .34], [-72, 98, lite(y1, .14), .34], [-160, 90, lite(y1, .06), .6], [-20, 92, lite(y1, .06), .6]].map(q => yap(...q)).join('');
    return at(x, y, this.es(govde + at(...T, taban + (ceviz ? circ(-8, 8, 9, ceviz) + circ(9, 10, 9, dark(ceviz, .2)) + circ(0, 15, 8, lite(ceviz, .12)) : ''))), { s: yon === 1 ? s : [s * yon, s], r });
  }
  /** Küp ev: sol yüz ışıkta, sağ yüz gölgede. pen: pencere sayısı */
  ev(x, y, w, h, { c = '#fffaf0', kap = '#2f7fb8', cam = kap, der = w * .34, dam = 0, damc = '#c9603a', golge = dark(c, .2), pen = 2, kapi = 1, isik = 0 } = {}) {
    const u = w / 100, P = (a, b, q, e) => rect(a, b, q, e, q * .12, isik ? isik : cam) + (isik ? '' : line(`M${n(a + q / 2)} ${n(b + 2)}V${n(b + e - 2)}`, lite(cam, .5), 1.500 * u) + rect(a - 2 * u, b + e, q + 4 * u, 3 * u, 1, lite(golge, .4)));
    return at(x, y, path(poly([[w, 0], [w + der, -der * .3], [w + der, -h - der * .3 + (dam ? 0 : der * .02)], [w, -h]]), golge) + rect(0, -h, w, h, 0, c) + (dam ? path(poly([[-4 * u, -h], [w / 2, -h - dam], [w + 4 * u, -h]]), lite(damc, .14)) + path(poly([[w + 4 * u, -h], [w / 2, -h - dam], [w / 2 + der, -h - dam - der * .3], [w + der + 4 * u, -h - der * .3]]), dark(damc, .12)) : path(poly([[0, -h], [der, -h - der * .3], [w + der, -h - der * .3], [w, -h]]), lite(c, .5)) + line(`M0 ${n(-h)}H${n(w)}l${n(der)} ${n(-der * .3)}`, dark(c, .1), 2 * u))
      + (kapi ? path(`M${n(w * .12)} 0V${n(-h * .36)}a${n(w * .1)} ${n(w * .1)} 0 0 1 ${n(w * .2)} 0V0Z`, kap) + circ(w * .28, -h * .18, 1.800 * u, '#ffd84f') : '') + many(pen, i => P(w * (.46 + (i % 2) * .26), -h * (.42 + (i >> 1) * .36), w * .15, h * .19)) + (pen > 1 ? path(poly([[w + der * .3, -h * .56 - der * .09], [w + der * .7, -h * .56 - der * .21], [w + der * .7, -h * .36 - der * .21], [w + der * .3, -h * .36 - der * .09]]), isik ? dark(isik, .25) : dark(cam, .25)) : ''));
  }
  /** Çalı ya da ağaç tacı: üst üste daireler, ışık sol üstten */
  tac(x, y, r, c, { cicek = '', m = 0, x2 = '' } = {}) { return g(circ(x, y, r, dark(c, .2)) + circ(x - r * .7, y + r * .3, r * .66, dark(c, .2)) + circ(x + r * .72, y + r * .34, r * .62, dark(c, .28)) + circ(x - r * .12, y - r * .1, r * .84, c) + circ(x - r * .7, y + r * .2, r * .52, c) + circ(x + r * .6, y + r * .22, r * .44, c) + circ(x - r * .34, y - r * .36, r * .42, lite(c, .2)) + (cicek ? many(m, () => circ(x + this.ara(-1.1, 1.1) * r, y + this.ara(-.8, .8) * r, r * this.ara(.07, .13), Array.isArray(cicek) ? this.sec(cicek) : cicek)) : ''), x2); }
  /** Çam: tabanı (x, y), boyu h. kar: dallardaki kar rengi */
  cam(x, y, h, c = '#2f6b57', kar = '') { const w = h * .46; return at(x, y, this.es(rect(-5, -h * .12, 10, h * .12, 1, '#5a3b26').replace(/-5\.?\d*/, '-5') + [[0, 1], [.24, .8], [.48, .58]].map(([a, b]) => { const y0 = -h * (.08 + a), y1 = y0 - h * .44, e = w * b; return path(poly([[-e, y0], [0, y1], [e, y0], [e * .4, y0 + h * .03], [0, y0 - h * .01], [-e * .4, y0 + h * .03]]), dark(c, a ? .06 : .16)) + path(poly([[-e, y0], [0, y1], [e * .1, y0 - h * .01], [-e * .4, y0 + h * .03]]), lite(c, .12)) + (kar ? path(poly([[-e * .62, y0 - h * .17], [0, y1], [e * .62, y0 - h * .17], [e * .3, y0 - h * .12], [0, y0 - h * .19], [-e * .3, y0 - h * .11]]), kar) : ''); }).join(''))); }
  /** Yelkenli: tabanı su çizgisi, boyu ~150 */
  yelkenli(x, y, s = 1, { g1 = '#c0432f', y1 = '#fffaf0', y2 = '#ffd9a0', yon = 1, serit = '#fffaf0', a = 0 } = {}) { return at(x, y, line('M0 -8V-142', '#7a4a2c', 5) + path('M8 -136Q70 -84 74 -22H8Z', y1) + path('M8 -136Q34 -84 30 -22H8Z', dark(y1, .08)) + path('M-7 -120Q-52 -74 -60 -22H-7Z', y2) + path('M0 -142L26 -134L0 -126Z', g1) + path('M-66 -16H78Q70 12 48 18H-38Q-58 10 -66 -16Z', g1) + path('M12 -16H78Q70 12 48 18H20Z', dark(g1, .2)) + line('M-60 -9H74', serit, 4), { s: yon === 1 ? s : [s * yon, s], r: a }); }
  /** Türk bayrağı, kanuni oranlarla (en 1,5 G). (x, y) direk tarafının üst köşesi, G boy. dal: kumaşın dalgası */
  bayrak(x, y, G, { dal = 0, x2 = '' } = {}) {
    const yl = dizi(10, i => { const a = PI + i * PI / 5, q = i % 2 ? .125 * .382 : .125; return [.8208 + Math.cos(a) * q, .5 + Math.sin(a) * q]; }), D = ([a, b]) => [a * G, (b + (dal ? Math.sin(a / 1.5 * TAU * .9) * .045 * a : 0)) * G], cember = (cx, r) => poly(dizi(40, i => D([cx + Math.cos(i / 40 * TAU) * r, .5 + Math.sin(i / 40 * TAU) * r])));
    const kose = dal ? [...dizi(17, i => D([i / 16 * 1.5, 0])), ...dizi(17, i => D([1.5 - i / 16 * 1.5, 1]))] : [[0, 0], [1.5, 0], [1.5, 1], [0, 1]].map(D);
    // Ay: dış daireden iç daire çıkarılır; zemin kırmızısı iç dairede görünür.
    return at(x, y, path(poly(kose), '#e30a17') + path(cember(.5, .25), B) + path(cember(.5625, .2), '#e30a17') + path(poly(yl.map(D)), B) + (dal ? path(poly(kose), this.y([0, '#000', .16], [.2, '#fff', .1], [.42, '#000', .12], [.66, '#fff', .12], [.88, '#000', .14], [1, '#fff', .05])) : ''), { x2 });
  }
  /** Direğiyle bayrak: (x, y) direğin dibi, h direk boyu, G bayrak boyu */
  direk(x, y, h, G, { c = '#e8ecf2', yon = 1, dal = 1 } = {}) { return rect(x - h * .012, y - h, h * .024, h, 1, this.y(lite(c, .5), dark(c, .3))) + circ(x, y - h, h * .026, '#ffd23f') + this.bayrak(x + (yon > 0 ? h * .012 : -h * .012 - G * 1.5), y - h * .97, G, { dal }); }
}
// Harfler: [en, yol], birim kare; üst 0, alt 1
const HARF = { ' ': [.32, ''], 0: [.56, 'M.28 0C.02 0 0 .3 0 .5C0 .7 .02 1 .28 1C.54 1 .56 .7 .56 .5C.56 .3 .54 0 .28 0Z'], 1: [.3, 'M.02 .2L.24 0V1'], 2: [.56, 'M.02 .26C.04 .06 .16 0 .28 0C.44 0 .55 .1 .55 .27C.55 .5 .2 .7 .01 1H.56'], 3: [.54, 'M.03 .14C.1 .03 .18 0 .28 0C.42 0 .51 .1 .51 .24C.51 .4 .38 .47 .22 .47C.4 .47 .54 .56 .54 .73C.54 .9 .42 1 .26 1C.14 1 .06 .95 0 .85'], 6: [.56, 'M.48 .06C.2 .02 .02 .28 .02 .66C.02 .88 .12 1 .28 1C.44 1 .55 .88 .55 .69C.55 .5 .44 .39 .29 .39C.14 .39 .03 .5 .02 .66'], 8: [.54, 'M.27 .46C.12 .46 .04 .36 .04 .24C.04 .1 .13 0 .27 0C.41 0 .5 .1 .5 .24C.5 .36 .42 .46 .27 .46C.1 .46 0 .57 0 .73C0 .9 .11 1 .27 1C.43 1 .54 .9 .54 .73C.54 .57 .44 .46 .27 .46'], 9: [.56, 'M.54 .33C.54 .53 .42 .63 .28 .63C.12 .63 .01 .5 .01 .32C.01 .13 .12 0 .28 0C.48 0 .55 .18 .55 .38C.55 .72 .44 1 .14 1'], E: [.46, 'M.46 0H0V1H.46M0 .48H.38'], k: [.44, 'M0 -.02V1M.4 .36L0 .72M.13 .62L.44 1'], i: [.02, 'M.01 .36V1M.01 .08V.09'], m: [.8, 'M0 .36V1M0 .6C0 .42 .1 .36 .2 .36C.32 .36 .4 .44 .4 .58V1M.4 .6C.4 .42 .5 .36 .6 .36C.72 .36 .8 .44 .8 .58V1'], N: [.6, 'M0 1V0L.6 1V0'], s: [.4, 'M.38 .46C.34 .39 .28 .36 .2 .36C.1 .36 .02 .42 .02 .51C.02 .72 .4 .6 .4 .83C.4 .94 .31 1 .2 1C.1 1 .03 .96 0 .88'], a: [.46, 'M.46 .36V1M.46 .68C.46 .48 .36 .36 .23 .36C.09 .36 0 .5 0 .68C0 .86 .09 1 .23 1C.36 1 .46 .88 .46 .68'], n: [.44, 'M0 .36V1M0 .62C0 .44 .1 .36 .22 .36C.36 .36 .44 .44 .44 .6V1'], M: [.7, 'M0 1V0L.35 .62L.7 0V1'], I: [.02, 'M.01 0V1'], A: [.62, 'M0 1L.31 0L.62 1M.11 .66H.51'], O: [.7, 'M.35 0C.1 0 0 .24 0 .5C0 .76 .1 1 .35 1C.6 1 .7 .76 .7 .5C.7 .24 .6 0 .35 0Z'], T: [.56, 'M.28 0V1M0 0H.56'], E2: [.46, ''], L: [.42, 'M0 0V1H.42'] };

/* ---------- kıyı ---------- */
// Adadaki on sekiz yerin ortaları (assets/js/ada.js ile aynı): geniş ekranda enine, telefonda boyuna.
export const EN = { ad: 'en', W: 1600, H: 900, kutu: [-160, -150, 1920, 1230], m: [806, 430], r: 176, l: [[385, 150], [662, 128], [938, 140], [1214, 160], [1368, 342], [1092, 326], [815, 318], [540, 322], [262, 344], [246, 542], [528, 520], [808, 516], [1084, 524], [1364, 540], [1216, 730], [940, 714], [664, 712], [392, 730]],
  // Yerlerin arasındaki boşluklar (taban noktası) ve kıyıya yakın köşeler: süs yalnız buralara konur.
  ara: [[523, 118], [800, 108], [1076, 122], [401, 306], [677, 292], [953, 292], [1230, 306], [387, 506], [668, 486], [946, 488], [1224, 506], [528, 694], [802, 684], [1078, 694]], kose: [[196, 176], [1408, 176], [200, 742], [1410, 742], [118, 452], [1496, 446]], ols: 1 };
export const BOY = { ad: 'boy', W: 780, H: 1650, kutu: [-90, -130, 960, 1960], m: [390, 830], r: 148, l: [[150, 150], [390, 200], [632, 152], [634, 420], [392, 466], [148, 422], [150, 692], [392, 736], [632, 694], [634, 962], [390, 1006], [148, 964], [150, 1232], [392, 1276], [632, 1234], [632, 1496], [390, 1530], [148, 1498]],
  ara: [[268, 118], [514, 122], [268, 352], [514, 352], [268, 622], [514, 624], [268, 894], [514, 892], [268, 1164], [514, 1164], [268, 1432], [514, 1430]], kose: [[62, 318], [718, 318], [60, 590], [720, 590], [60, 860], [720, 860], [60, 1130], [720, 1130], [60, 1398], [720, 1398]], ols: .72 };

/** Yerleri saran dairelerin dış sınırı, eşit aralıklı noktalarla: [x, y, nx, ny]. r: daire, yum: yumuşatma (nokta), adim: iki nokta arası, gur: [[dalga sayısı, boy], …] */
export function kiyi(A, { r = A.r - 8, yum = 7, adim = 38, gur = [], tohum = 5 } = {}) {
  const N = 720, [mx, my] = A.m, rs = rng(tohum), faz = gur.map(() => rs() * TAU);
  let ro = dizi(N, i => { const t = i / N * TAU, dx = Math.cos(t), dy = Math.sin(t); let e = 0; for (const [x, y] of A.l) { const ax = x - mx, ay = y - my, b = ax * dx + ay * dy, c = ax * ax + ay * ay - b * b; if (c < r * r) e = Math.max(e, b + Math.sqrt(r * r - c)); } return e; });
  const boyalt = (l, w) => l.map((_, i) => { let t = 0; for (let j = -w; j <= w; j++) t += l[(i + j + N) % N]; return t / (2 * w + 1); }); for (let i = 0; i < 2; i++) ro = boyalt(ro, yum);
  const P = ro.map((q, i) => { const t = i / N * TAU, e = q + gur.reduce((a, [k, b], j) => a + Math.sin(t * k + faz[j]) * b, 0); return [mx + Math.cos(t) * e, my + Math.sin(t) * e]; });
  const cev = P.reduce((a, p, i) => a + Math.hypot(p[0] - P[(i + 1) % N][0], p[1] - P[(i + 1) % N][1]), 0), M = Math.round(cev / adim), ad = cev / M, D = []; let i = 0, kal = 0;
  while (D.length < M) { const a = P[i % N], b = P[(i + 1) % N], u = Math.hypot(b[0] - a[0], b[1] - a[1]); if (kal <= u) { const t = kal / u; D.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); kal += ad; if (kal <= u) continue; } kal -= u; i++; }
  return D.map(([x, y], j) => { const a = D[(j - 1 + M) % M], b = D[(j + 1) % M], u = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x, y, (b[1] - a[1]) / u, -(b[0] - a[0]) / u]; });
}
/** Kıyıyı dışa (+) ya da içe (-) kaydırır; d sayı ya da f(i, nokta) */
export const kaydir = (P, d) => P.map((p, i) => { const e = typeof d === 'function' ? d(i, p) : d; return [p[0] + p[2] * e, p[1] + p[3] * e, p[2], p[3]]; });
const t0 = v => Math.round(v);
/** Yumuşak kapalı eğri */
export const egri = P => { const m = P.length; let d = `M${t0(P[0][0])} ${t0(P[0][1])}`; for (let i = 0; i < m; i++) { const a = P[(i - 1 + m) % m], b = P[i], c = P[(i + 1) % m], e = P[(i + 2) % m]; d += `C${t0(b[0] + (c[0] - a[0]) / 6)} ${t0(b[1] + (c[1] - a[1]) / 6)} ${t0(c[0] - (e[0] - b[0]) / 6)} ${t0(c[1] - (e[1] - b[1]) / 6)} ${t0(c[0])} ${t0(c[1])}`; } return d + 'Z'; };
export const kose = P => 'M' + P.map(p => t0(p[0]) + ' ' + t0(p[1])).join('L') + 'Z';
/** Öne bakan kıyının dik yüzü: her parça ışığa göre bir tonda. h sayı ya da f(i); tonlar soldan (ışık) sağa (gölge) */
export function ucurum(P, h, tonlar) {
  const H = i => (typeof h === 'function' ? h(i % P.length) : h), yol = tonlar.map(() => ''); P.forEach((p, i) => { const q = P[(i + 1) % P.length], ny = (p[3] + q[3]) / 2, nx = (p[2] + q[2]) / 2; if (ny < -.12) return; const t = Math.max(0, Math.min(tonlar.length - 1, Math.round((nx + 1) / 2 * (tonlar.length - 1) + ((i * 7) % 3 - 1) * .6))); yol[t] += `M${t0(p[0])} ${t0(p[1])}L${t0(q[0])} ${t0(q[1])}L${t0(q[0])} ${t0(q[1] + H(i + 1))}L${t0(p[0])} ${t0(p[1] + H(i))}Z`; });
  return yol.map((d, i) => (d ? path(d, tonlar[i], `stroke="${tonlar[i]}" stroke-width="1.500"`) : '')).join('');
}
/** Adanın içine rastgele, yerlerin ve yazıların altına gelmeyen noktalar */
export function serp(A, k, m, { r = A.r - 40, uzak = 34, yer = [104, 100] } = {}) { const l = []; for (let i = 0; i < m * 60 && l.length < m; i++) { const [cx, cy] = A.l[Math.floor(k.r() * 18)], a = k.r() * TAU, q = Math.sqrt(k.r()) * r, x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q; if (A.l.some(([u, v]) => Math.abs(u - x) < yer[0] * A.ols ** .3 && y > v - yer[1] && y < v + yer[1] * .92)) continue; if (l.some(p => Math.hypot(p[0] - x, p[1] - y) < uzak)) continue; l.push([x, y]); } return l.sort((a, b) => a[1] - b[1]); }
/** Kıyı boyunca eşit aralıklı nokta: her i. */
export const boyunca = (P, m, f, bas = 0) => dizi(m, i => { const p = P[Math.floor((i + bas) / m * P.length) % P.length]; return f(p, i); }).join('');

/** Bir katmanı yaz: katman('aqua-yapi', en, boy, k => çizim, { bas: [x0, y0] }) */
export function katman(ad, w, h, f, { tohum = ad.length * 97 + ad.charCodeAt(0) * 7 + ad.charCodeAt(ad.length - 1), oran = '', bas = [0, 0], dizin = ADA } = {}) {
  const k = new Kalem(tohum), ic = f(k), par = [...k.p].map(([s, i]) => `<g id="${i}">${s}</g>`).join(''), hep = ic + par + [...k.d.keys()].join(''), kul = [...k.d].filter(([, i]) => hep.includes(`#${i})`));
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bas.join(' ')} ${w} ${h}" width="${w}" height="${h}"${oran ? ` preserveAspectRatio="${oran}"` : ''}><defs>${kul.map(([s, i]) => s.replace('"@"', `"${i}"`)).join('')}${par}</defs>${ic}</svg>`;
  s = s.replace(/<defs><\/defs>/, '').replace(/\n\s*/g, '').replace(/ {2,}/g, ' ').replace(/ \/>/g, '/>').replace(/ >/g, '>').replace(/([ "(,MLHVCSQTAlhvcsqtaZz-])0\.(\d)/g, '$1.$2').replace(/\d{3,}\.\d+/g, x => Math.round(x)).replace(/\d{2}\.\d{2,}/g, x => +(+x).toFixed(1)).replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3(?=["';])/gi, '#$1$2$3');
  writeFileSync(new URL(ad + '.svg', dizin), s); boylar[ad] = s.length; return s.length;
}
/** Adanın zemini iki yerleşimde birden: f(k, A) */
export const zemin = (tema, f) => { for (const A of [EN, BOY]) katman(`${tema}-${A.ad}`, A.kutu[2], A.kutu[3], k => f(k, A), { bas: A.kutu.slice(0, 2), oran: 'none' }); };
export const simge = (t, f) => katman(t, 64, 64, f, { dizin: SIMGE });
/** Üst üste kıyı şeritleri: [dışa kayma, renk, ek]. Kıyı dosyada bir kez durur; dışa kayma kalın çizgiyle verilir, içe kayma ayrı yoldur */
export const serit = (k, P, l, yol = egri) => l.map(([d, c, x2 = '']) => (d >= 0 ? k.es(`<path d="${yol(P)}"/>`).replace('/>', ` fill="${c}"${d ? ` stroke="${c}" stroke-width="${n(d * 2)}" stroke-linejoin="round"` : ''} ${x2}/>`) : path(yol(kaydir(P, d)), c, x2))).join('');
/** Su yüzünde kısa çizgiler */
export const pirilti = (k, x, y, w, h, m, c, a = .5, en = [20, 70]) => line(many(m, () => { const u = k.ara(...en), px = x + k.r() * w, py = y + k.r() * h; return `M${n(px)} ${n(py)}h${n(u)}`; }), c, 3, `opacity="${a}"`);
