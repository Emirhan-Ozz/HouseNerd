// Dükkân çizimlerinin ortak kalemi. Her katman kendi SVG dosyasıdır; Kalem geçişleri ve kırpmaları toplar, aynısını iki kez yazmaz.
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { n, rng, many, rect, circ, ell, path, line, g, at, poly, star, mix as mix0, dark as koyu0, lite as acik0 } from '../../../cizim/lib.mjs';
const alti = c => c.length === 4 ? '#' + [...c.slice(1)].map(q => q + q).join('') : c; // #fff -> #ffffff
const mix = (a, b, t) => mix0(alti(a), alti(b), t), dark = (c, t) => koyu0(alti(c), t), lite = (c, t) => acik0(alti(c), t);
export { n, rng, many, rect, circ, ell, path, line, g, at, poly, star, mix, dark, lite };
export const PI = Math.PI, TAU = PI * 2, B = '#ffffff';
const CIK = new URL('../assets/img/dukkan/', import.meta.url); mkdirSync(CIK, { recursive: true });
export const boylar = {};

export class Kalem {
  constructor(w, h, tohum = 1) { this.w = w; this.h = h; this.r = rng(tohum); this.d = new Map(); this.no = 0; }
  tanim(f) { const k = f('@'); if (!this.d.has(k)) this.d.set(k, 'k' + (this.no++).toString(36)); return `url(#${this.d.get(k)})`; }
  static dur(l) { return l.map((c, i) => { const [o, r, a] = Array.isArray(c) ? c : [l.length > 1 ? i / (l.length - 1) : 0, c]; return `<stop offset="${n(o * 100)}%" stop-color="${r}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`; }).join(''); }
  /** Geçişler: v yukarıdan aşağı, y yandan yana, c çapraz, o ortadan dışa. Renk ya da [yer, renk, saydamlık] alır */
  v(...l) { return this.tanim(i => `<linearGradient id="${i}" x2="0" y2="1">${Kalem.dur(l)}</linearGradient>`); }
  y(...l) { return this.tanim(i => `<linearGradient id="${i}">${Kalem.dur(l)}</linearGradient>`); }
  c(...l) { return this.tanim(i => `<linearGradient id="${i}" x2="1" y2="1">${Kalem.dur(l)}</linearGradient>`); }
  o(l, cx = .5, cy = .5, r = .5) { return this.tanim(i => `<radialGradient id="${i}" cx="${cx}" cy="${cy}" r="${r}">${Kalem.dur(l)}</radialGradient>`); }
  /** Döşenen desen: bir karesi çizilir */
  desen(w, h, ic, x = 0, y = 0) { return this.tanim(i => `<pattern id="${i}" width="${n(w)}" height="${n(h)}" x="${n(x)}" y="${n(y)}" patternUnits="userSpaceOnUse">${ic}</pattern>`); }
  kirp(sekil, ic, x2 = '') { return `<g clip-path="${this.tanim(i => `<clipPath id="${i}">${sekil}</clipPath>`)}" ${x2}>${ic}</g>`; }
  /** Yumuşak ışık ya da gölge */
  isik(x, y, r, c, a = .8, ry = r) { return ell(x, y, r, ry, this.o([[0, c, a], [.45, c, n(a * 45) / 100], [1, c, 0]])); }
  golge(x, y, rx, ry = rx * .16, a = .35, c = '#1a0b18') { return this.isik(x, y, rx, c, a, ry); }
  /** Çok kullanılan parça dosyada bir kez durur, yerine kopyası konur */
  es(kod) { this.p ||= new Map(); if (!this.p.has(kod)) this.p.set(kod, 'p' + (this.no++).toString(36)); return `<use href="#${this.p.get(kod)}"/>`; }
  sec(l) { return l[Math.floor(this.r() * l.length)]; }
  ara(a, b) { return a + this.r() * (b - a); }

  /* ---------- tatlılar ---------- */
  /** Parlak küre: kiraz, şeker, damla */
  kure(x, y, r, c, { p = .85, ry = r } = {}) { return ell(x, y, r, ry, this.o([lite(c, .5), [.42, c], [1, dark(c, .42)]], .36, .28, .8)) + ell(x - r * .34, y - ry * .42, r * .3, ry * .17, B, `opacity="${p}" transform="rotate(-32 ${n(x - r * .34)} ${n(y - ry * .42)})"`) + line(`M${n(x + r * .3)} ${n(y + ry * .78)}Q${n(x + r * .74)} ${n(y + ry * .56)} ${n(x + r * .82)} ${n(y + ry * .1)}`, lite(c, .6), r * .07, 'opacity=".6"'); }
  kiraz(x, y, r, { sx = r * .5, sy = r * 2, c = '#d81534' } = {}) { return line(`M${n(x)} ${n(y - r * .7)}Q${n(x + sx * .2)} ${n(y - sy * .8)} ${n(x + sx)} ${n(y - sy)}`, '#4f7a2c', r * .14) + this.kure(x, y, r, c) + ell(x + r * .04, y - r * .74, r * .3, r * .1, dark(c, .5), 'opacity=".6"'); }
  cilek(x, y, r, { a = 0 } = {}) { return at(x, y, path(`M0 ${n(r * 1.15)}C${n(-r * .6)} ${n(r * .8)} ${n(-r * 1.1)} ${n(-r * .2)} ${n(-r * .7)} ${n(-r * .6)}Q0 ${n(-r)} ${n(r * .7)} ${n(-r * .6)}C${n(r * 1.1)} ${n(-r * .2)} ${n(r * .6)} ${n(r * .8)} 0 ${n(r * 1.15)}Z`, this.o(['#ff8a86', [.4, '#ee2b45'], [1, '#a40f2e']], .34, .26, .85)) + many(11, i => ell((i % 4 - 1.5) * r * .36 + (i >> 2) % 2 * r * .16, -r * .28 + (i >> 2) * r * .42, r * .05, r * .08, '#ffe08a')) + path(`M0 ${n(-r * .95)}l${n(r * .24)} ${n(r * .1)}l${n(r * .5)} ${n(-r * .04)}l${n(-r * .34)} ${n(r * .3)}l${n(-r * .1)} ${n(r * .16)}l${n(-r * .3)} ${n(-r * .1)}l${n(-r * .32)} ${n(r * .12)}l${n(-r * .1)} ${n(-r * .2)}l${n(-r * .3)} ${n(-r * .26)}l${n(r * .5)} ${n(r * .02)}Z`, '#5da63a') + ell(-r * .36, -r * .3, r * .13, r * .24, B, 'opacity=".5" transform="rotate(24)"'), { r: a }); }
  /** Dondurma topu: altı eteklidir */
  top(x, y, r, c, { etek = 1, a = 0 } = {}) {
    const k = this, m = r < 50 ? 7 : 11, cz = r < 50 ? 4 : 9; let d = `M${n(-r)} ${n(r * .1)}A${r} ${n(r * .98)} 0 0 1 ${n(r)} ${n(r * .1)}`; const X = i => r * 1.1 * Math.cos(i / m * PI), Y = i => r * .1 + Math.sin(i / m * PI) * r * .52; d += `L${n(r * 1.1)} ${n(r * .1)}`; for (let i = 0; i < m; i++) { const u = (i + .5) / m * PI, q = r * k.ara(.14, .3) * etek; d += `Q${n(X(i + .5) + Math.cos(u) * q)} ${n(Y(i + .5) + Math.sin(u) * q)} ${n(X(i + 1))} ${n(Y(i + 1))}`; }
    return at(x, y, path(d + 'Z', dark(c, .3), `transform="translate(0 ${n(r * .07)})"`) + path(d + 'Z', this.o([lite(c, .5), [.4, c], [.8, mix(c, dark(c, .3), .5)], [1, dark(c, .3)]], .36, .24, .9)) + many(cz, i => { const q = k.ara(-2.7, -.3), u = r * k.ara(.35, .82), l = k.ara(.1, .3); return line(`M${n(Math.cos(q) * u)} ${n(Math.sin(q) * u)}Q${n(Math.cos(q + l) * u * 1.05)} ${n(Math.sin(q + l) * u * 1.05)} ${n(Math.cos(q + l * 2) * u)} ${n(Math.sin(q + l * 2) * u)}`, i % 2 ? dark(c, .16) : lite(c, .5), r * .035, 'opacity=".7"'); }) + ell(-r * .42, -r * .5, r * .26, r * .13, B, 'opacity=".75" transform="rotate(-34 ' + n(-r * .42) + ' ' + n(-r * .5) + ')"'), { r: a });
  }
  /** Gofret külahı: ağzı (x,y), boyu h, ağzının yarı eni w */
  kulah(x, y, w, h, { c = '#eaa654', a = 0, ag = 1 } = {}) { const s = path(`M${n(-w)} 0H${n(w)}L${n(w * .1)} ${n(h - w * .1)}Q0 ${n(h + w * .06)} ${n(-w * .1)} ${n(h - w * .1)}Z`, B), t = w / 2.6; return at(x, y, this.kirp(s, rect(-w, 0, w * 2, h + w * .1, 0, this.y(lite(c, .28), [.35, c], [1, dark(c, .42)])) + line(many(Math.ceil((h + w * 2) / t) + 1, i => `M${n(-w)} ${n(i * t - w)}l${n(w * 2)} ${n(w * 1.5)}M${n(w)} ${n(i * t - w)}l${n(-w * 2)} ${n(w * 1.5)}`), dark(c, .34), w * .05, 'opacity=".75"') + line(many(Math.ceil((h + w * 2) / t) + 1, i => `M${n(-w)} ${n(i * t - w + w * .05)}l${n(w * 2)} ${n(w * 1.5)}`), lite(c, .5), w * .025, 'opacity=".6"')) + (ag ? rect(-w * 1.08, -w * .1, w * 2.16, w * .26, w * .13, this.v(lite(c, .45), c, dark(c, .25))) : ''), { r: a }); }
  /** Aşağı damlayan sınır: x2'den x1'e. en: bir damlanın eni */
  damlaYol(x1, x2, y, boy, en = 46, ust = y - 40) { let d = `M${n(x1)} ${n(ust)}H${n(x2)}V${n(y)}`, x = x2; while (x > x1 + .5) { let w = Math.min(x - x1, en * this.ara(.7, 1.35)); if (x - x1 - w < en * .4) w = x - x1; const b = boy * this.ara(.2, 1); d += `q0 ${n(b)} ${n(-w / 2)} ${n(b)}t${n(-w / 2)} ${n(-b)}`; x -= w; } return d + 'Z'; }
  krema(x1, x2, y, boy, c, en = 46, ust = y - 40) { const e = this.r, t = this.r() * 1e6; this.r = rng(t); const a = this.damlaYol(x1, x2, y, boy, en, ust); this.r = rng(t); const b = path(a, dark(c, .22), 'transform="translate(0 6)" opacity=".55"') + path(a, this.v(lite(c, .35), c, dark(c, .1))); this.r = e; this.r(); return b; }
  /** Sıkma krema: burgulu tepecik. (x,y) tabanının ortası */
  sikma(x, y, w, h, c = '#fff6ea') { const S = 4; return many(S, i => { const q = i / S, yy = -h * q * .86, ww = w * (1 - q * .82), hh = h * .4 * (1 - q * .35); return path(`M${n(x - ww)} ${n(y + yy)}Q${n(x - ww * 1.12)} ${n(y + yy - hh)} ${n(x - ww * .3)} ${n(y + yy - hh * 1.05)}T${n(x + ww * .9)} ${n(y + yy - hh * .7)}Q${n(x + ww * 1.16)} ${n(y + yy)} ${n(x + ww * .5)} ${n(y + yy + h * .05)}Q${n(x - ww * .4)} ${n(y + yy + h * .12)} ${n(x - ww)} ${n(y + yy)}Z`, this.c(lite(c, .7), c, dark(c, .2))) + line(`M${n(x - ww * .75)} ${n(y + yy - hh * .1)}Q${n(x)} ${n(y + yy + h * .04)} ${n(x + ww * .8)} ${n(y + yy - hh * .3)}`, dark(c, .24), h * .02, 'opacity=".45"'); }) + path(`M${n(x - w * .22)} ${n(y - h * .78)}Q${n(x - w * .05)} ${n(y - h * 1.02)} ${n(x + w * .12)} ${n(y - h * 1.12)}Q${n(x + w * .1)} ${n(y - h * .94)} ${n(x + w * .22)} ${n(y - h * .8)}Z`, lite(c, .5)); }
  /** Yuvarlak pasta katı: (x,y) alt kenarın ortası, w tam en, h boy; ust: üst yüzün rengi */
  kat(x, y, w, h, c, { ust = lite(c, .35), damla = '', boy = h * .4, ry = w * .085, en = w / 11 } = {}) { const a = w / 2, X = n(x - a), Y = n(y - h); return path(`M${X} ${Y}V${n(y)}A${n(a)} ${n(ry)} 0 0 0 ${n(x + a)} ${n(y)}V${Y}Z`, this.y(dark(c, .1), [.18, lite(c, .4)], [.5, c], [1, dark(c, .3)])) + (damla ? this.kirp(rect(x - a, y - h - ry, w, h + ry * 2, 0, B), this.krema(x - a, x + a, y - h + ry * .7, boy, damla, en, y - h - ry)) : '') + ell(x, y - h, a, ry, damla ? this.o([lite(damla, .5), damla], .4, .3, .8) : ust) + ell(x, y - h, a * .93, ry * .84, damla ? lite(damla, .3) : ust, 'opacity=".6"'); }
  /** Bir elipsin ön yarısına ya da bütününe dizer: f(x, y, i, on) */
  diz(m, x, y, rx, ry, f, bas = 0, son = TAU) { return Array.from({ length: m }, (_, i) => bas + (son - bas) * (i + .5) / m).map((q, i) => [x + Math.cos(q) * rx, y + Math.sin(q) * ry, i]).sort((a, b) => a[1] - b[1]).map(([a, b, i]) => f(a, b, i)).join(''); }
  /** Işıklı çizgi: neon boru */
  neon(d, c, w = 6, x2 = '') { return g(line(d, c, w * 4.2, 'opacity=".16"') + line(d, c, w * 2.1, 'opacity=".4"') + line(d, lite(c, .72), w * .8), x2); }
  /** Yazı, dosyada yazı tipi olmasın diye kutu fırça harflerle: yalnız gereken harf ve rakamlar */
  harf(yazi, x, y, h, c, { kal = h * .17, ara = h * .2, orta = 0, x2 = '' } = {}) { const H = Kalem.HARF; let u = 0, d = ''; const en = [...yazi].map(q => (H[q] || H[' '])[0] * h); const T = en.reduce((a, b) => a + b, 0) + ara * (en.length - 1); u = orta ? x - T / 2 : x; [...yazi].forEach((q, i) => { d += (H[q] || H[' '])[1].replace(/([MLHVCQZ])([^MLHVCQZ]*)/g, (_, k, v) => { const s = v.trim().split(/[ ,]+/).filter(Boolean).map(Number); return k + (k === 'H' ? n(u + s[0] * h) : k === 'V' ? n(y - h + s[0] * h) : s.map((p, j) => n(j % 2 ? y - h + p * h : u + p * h)).join(' ')); }); u += en[i] + ara; }); return line(d, c, kal, x2); }
  /** Renkli serpinti: yer() [x, y] verir */
  serp(m, yer, renk, b = 5) { return many(m, i => { const [x, y] = yer(i), e = b * this.ara(.8, 1.3); return rect(x - e, y - e * .32, e * 2, e * .64, e * .32, this.sec(renk), `transform="rotate(${Math.round(this.ara(0, 180))} ${n(x)} ${n(y)})"`); }); }
  benek(m, yer, c, b = 2, x2 = '') { return g(many(m, i => { const [x, y] = yer(i); return circ(x, y, b * this.ara(.5, 1.5), Array.isArray(c) ? this.sec(c) : c); }), x2); }
  /** Çapraz çizgili çubuk (baston şekeri, pipet, tente direği) */
  cubuk(x, y, w, h, a, b, { aralik = 1.5, r = w / 2, e = .8 } = {}) { const t = w * aralik; return this.kirp(rect(x, y, w, h, r, B), rect(x, y, w, h, 0, a) + many(Math.ceil(h / t) + 2, i => path(`M${n(x)} ${n(y + i * t)}l${n(w)} ${n(-w * e)}v${n(t * .5)}l${n(-w)} ${n(w * e)}Z`, b)) + rect(x, y, w, h, 0, this.y([0, B, .45], [.3, B, .1], [.55, '#000', 0], [1, '#000', .32]))); }
  /** Kenarda da sürsün diye taşan parçayı iki yana birden koyar (yatay döşenen katmanlar) */
  dose(x, e, f) { return f(x) + (x - e < 0 ? f(x + this.w) : '') + (x + e > this.w ? f(x - this.w) : ''); }
  /** Işık huzmeleri: [açı, genişlik (derece), boy] */
  huzme(x, y, l, c = B, a = .5) { return l.map(([q, e, u]) => { const p = (q - e / 2) * PI / 180, s = (q + e / 2) * PI / 180; return path(`M${n(x)} ${n(y)}L${n(x + Math.cos(p) * u)} ${n(y + Math.sin(p) * u)}L${n(x + Math.cos(s) * u)} ${n(y + Math.sin(s) * u)}Z`, this.tanim(i => `<radialGradient id="${i}" gradientUnits="userSpaceOnUse" cx="${n(x)}" cy="${n(y)}" r="${n(u)}">${Kalem.dur([[0, c, a], [1, c, 0]])}</radialGradient>`)); }).join(''); }
}
// Harfler: [en, yol], birim kare; üst 0, alt 1
Kalem.HARF = { ' ': [.32, ''], 0: [.56, 'M.28 0C.02 0 0 .3 0 .5C0 .7 .02 1 .28 1C.54 1 .56 .7 .56 .5C.56 .3 .54 0 .28 0Z'], 1: [.3, 'M.02 .2L.24 0V1'], 2: [.56, 'M.02 .26C.04 .06 .16 0 .28 0C.44 0 .55 .1 .55 .27C.55 .5 .2 .7 .01 1H.56'], 3: [.54, 'M.03 .14C.1 .03 .18 0 .28 0C.42 0 .51 .1 .51 .24C.51 .4 .38 .47 .22 .47C.4 .47 .54 .56 .54 .73C.54 .9 .42 1 .26 1C.14 1 .06 .95 0 .85'], 9: [.56, 'M.54 .33C.54 .53 .42 .63 .28 .63C.12 .63 .01 .5 .01 .32C.01 .13 .12 0 .28 0C.48 0 .55 .18 .55 .38C.55 .72 .44 1 .14 1'], E: [.46, 'M.46 0H0V1H.46M0 .48H.38'], k: [.44, 'M0 -.02V1M.4 .36L0 .72M.13 .62L.44 1'], i: [.02, 'M.01 .36V1M.01 .08V.09'], m: [.8, 'M0 .36V1M0 .6C0 .42 .1 .36 .2 .36C.32 .36 .4 .44 .4 .58V1M.4 .6C.4 .42 .5 .36 .6 .36C.72 .36 .8 .44 .8 .58V1'], N: [.6, 'M0 1V0L.6 1V0'], s: [.4, 'M.38 .46C.34 .39 .28 .36 .2 .36C.1 .36 .02 .42 .02 .51C.02 .72 .4 .6 .4 .83C.4 .94 .31 1 .2 1C.1 1 .03 .96 0 .88'], a: [.46, 'M.46 .36V1M.46 .68C.46 .48 .36 .36 .23 .36C.09 .36 0 .5 0 .68C0 .86 .09 1 .23 1C.36 1 .46 .88 .46 .68'], n: [.44, 'M0 .36V1M0 .62C0 .44 .1 .36 .22 .36C.36 .36 .44 .44 .44 .6V1'], M: [.7, 'M0 1V0L.35 .62L.7 0V1'], I: [.02, 'M.01 0V1'], L: [.44, 'M0 0V1H.44'], K: [.54, 'M0 0V1M.52 0L0 .6M.18 .42L.54 1'], S: [.52, 'M.5 .16C.45 .05 .36 0 .26 0C.12 0 .03 .1 .03 .24C.03 .56 .52 .42 .52 .75C.52 .9 .41 1 .26 1C.13 1 .04 .94 0 .82'], H: [.56, 'M0 0V1M.56 0V1M0 .48H.56'], A: [.62, 'M0 1L.31 0L.62 1M.11 .66H.51'] };
/** Bir katmanı yaz: katman('aqua-sol', en, boy, k => çizim) */
export function katman(ad, w, h, f, { tohum = ad.length * 97 + ad.charCodeAt(0) * 7 + ad.charCodeAt(ad.length - 1), oran = '', dizin = CIK } = {}) {
  const k = new Kalem(w, h, tohum), ic = f(k), par = [...(k.p || [])].map(([s, i]) => `<g id="${i}">${s}</g>`).join(''), hep = ic + par + [...k.d.keys()].join(''), kul = [...k.d].filter(([, i]) => hep.includes(`#${i})`));
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"${oran ? ` preserveAspectRatio="${oran}"` : ` width="${w}" height="${h}"`}><defs>${kul.map(([s, i]) => s.replace('"@"', `"${i}"`)).join('')}${par}</defs>${ic}</svg>`;
  s = s.replace(/<defs><\/defs>/, '').replace(/\n\s*/g, '').replace(/ {2,}/g, ' ').replace(/ \/>/g, '/>').replace(/ >/g, '>').replace(/([ "(,MLHVCSQTAlhvcsqtaZz-])0\.(\d)/g, '$1.$2').replace(/\d{3,}\.\d+/g, x => Math.round(x)).replace(/\d{2}\.\d{2,}/g, x => +(+x).toFixed(1)).replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3(?=["';])/gi, '#$1$2$3');
  writeFileSync(new URL(ad + '.svg', dizin), s); const t = ad.replace(/-[a-z0-9]+$/, ''); boylar[ad] = s.length; return s.length;
}
export const yolu = u => fileURLToPath(u);
