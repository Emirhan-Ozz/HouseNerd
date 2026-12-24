// Su motoru: teknedeki her leke bir çokgendir. Damla, tarak ve biz bu çokgenleri iter; hiçbir desen hazır resim değildir.
import { EN, BOY, GOZ, rasgele } from './bulmaca.js?v=15';

const TAU = Math.PI * 2;
let X = 0, Y = 0; // itme işlevlerinin sonucu (her noktada yeni dizi açmamak için)

/** Bir damlanın ittiği nokta; r2 = yarıçapın karesi */
const damlaIt = (cx, cy) => (x, y, r2) => { const dx = x - cx, dy = y - cy, k = Math.sqrt(1 + r2 / (dx * dx + dy * dy || 1e-9)); X = cx + dx * k; Y = cy + dy * k; };

/** Uzayacak kenarları önceden böl ki eğri itilince köşelenmesin. Son hâldeki uzunluğa bakar. */
function sikilastir(p, it, son, adim) {
  const n = p.length, o = [], m2 = adim * adim;
  const bol = (ax, ay, fx, fy, bx, by, gx, gy, derin) => {
    if (derin > 9 || (fx - gx) ** 2 + (fy - gy) ** 2 <= m2) return;
    const mx = (ax + bx) / 2, my = (ay + by) / 2; it(mx, my, son); const hx = X, hy = Y;
    bol(ax, ay, fx, fy, mx, my, hx, hy, derin + 1); o.push(mx, my); bol(mx, my, hx, hy, bx, by, gx, gy, derin + 1);
  };
  it(p[n - 2], p[n - 1], son);
  let ax = p[n - 2], ay = p[n - 1], fx = X, fy = Y;
  for (let i = 0; i < n; i += 2) { const bx = p[i], by = p[i + 1]; it(bx, by, son); const gx = X, gy = Y; bol(ax, ay, fx, fy, bx, by, gx, gy, 0); o.push(bx, by); ax = bx; ay = by; fx = gx; fy = gy; }
  return Float64Array.from(o);
}

/** Üst üste binmiş gereksiz noktaları at */
function seyrelt(p, adim) {
  const n = p.length; if (n < 60) return p;
  const o = [], k = (adim * .32) ** 2; let sx = 1e9, sy = 1e9, atla = false;
  for (let i = 0; i < n; i += 2) { const yakin = (p[i] - sx) ** 2 + (p[i + 1] - sy) ** 2 < k; if (yakin && !atla) { atla = true; continue; } atla = false; sx = p[i]; sy = p[i + 1]; o.push(sx, sy); }
  return o.length < 16 ? p : Float64Array.from(o);
}

const disarida = p => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); c = Math.min(c, p[i + 1]); d = Math.max(d, p[i + 1]); } return b < -90 || a > EN + 90 || d < -90 || c > BOY + 90; };
const cember = (x, y, r, n) => { const p = new Float64Array(n * 2); for (let i = 0; i < n; i++) { p[i * 2] = x + Math.cos(i / n * TAU) * r; p[i * 2 + 1] = y + Math.sin(i / n * TAU) * r; } return p; };

export class Tekne {
  constructor(adim = 6) { this.adim = adim; this.l = []; }
  kopya() { const t = new Tekne(this.adim); t.l = this.l.map(s => ({ c: s.c, p: s.p })); return t; }
  get nokta() { return this.l.reduce((a, s) => a + s.p.length / 2, 0); }

  /** Ortak yol: bütün lekeleri `it` ile iter. Dönen işlev 0-1 arası bir anı çizer, `bitir` son hâli kaydeder. */
  #hazirla(it, son, an) {
    const eski = this.l, kaynak = eski.map(s => sikilastir(s.p, it, son, this.adim));
    this.l = eski.map((s, i) => ({ c: s.c, p: new Float64Array(kaynak[i].length) }));
    return t => { const v = an(t); this.l.forEach((s, i) => { const a = kaynak[i]; if (!a) return; const b = s.p; for (let j = 0; j < a.length; j += 2) { it(a[j], a[j + 1], v); b[j] = X; b[j + 1] = Y; } }); };
  }
  #topla() { this.l = this.l.filter(s => !disarida(s.p)); for (const s of this.l) s.p = seyrelt(s.p, this.adim); }

  /** Damla. halkalar: dıştan içe [yarıçap, renk] */
  damlaBaslat(x, y, r, halkalar) {
    const kare = this.#hazirla(damlaIt(x, y), r * r, t => r * r * t), yeni = halkalar.map(([q, c]) => ({ c, q, p: null }));
    this.l.push(...yeni);
    return {
      kare: t => { kare(t); for (const s of yeni) s.p = cember(x, y, Math.max(.01, s.q * Math.sqrt(t)), Math.max(20, Math.ceil(s.q * TAU / this.adim))); },
      /** t < 1: basılı tutarak büyütülen damla erken bırakıldı */
      bitir: (t = 1) => { kare(t); for (const s of yeni) { s.p = cember(x, y, s.q * Math.sqrt(t), Math.max(20, Math.ceil(s.q * TAU / this.adim))); delete s.q; } this.#topla(); },
    };
  }
  damla(x, y, r, halkalar) { this.damlaBaslat(x, y, r, typeof halkalar === 'string' ? [[r, halkalar]] : halkalar).bitir(); return this; }

  /** Bütün yüzeyi bük. f(x, y, t) -> [x, y], t 0-1 */
  bukBaslat(f) {
    const it = (x, y, t) => { const q = f(x, y, t); X = q[0]; Y = q[1]; }, kare = this.#hazirla(it, 1, t => t);
    return { kare, bitir: () => { kare(1); this.#topla(); } };
  }
  buk(f) { this.bukBaslat(f).bitir(); return this; }

  /** Biz: suda bir noktayı (dx, dy) kadar sürükle, etkisi g uzaklığında söner */
  surt(x, y, dx, dy, g = 26) {
    const it = (a, b) => { const u = a - x, v = b - y, d = u * u + v * v, k = d > g * g * 12 ? 0 : Math.exp(-d / (g * g)); X = a + dx * k; Y = b + dy * k; };
    for (const s of this.l) {
      let yakin = false; for (let i = 0; i < s.p.length && !yakin; i += 2) yakin = Math.abs(s.p[i] - x) < g * 4 && Math.abs(s.p[i + 1] - y) < g * 4;
      if (!yakin) continue;
      const k = sikilastir(s.p, it, 0, this.adim); for (let i = 0; i < k.length; i += 2) { it(k[i], k[i + 1]); k[i] = X; k[i + 1] = Y; } s.p = k;
    }
  }

  ciz(ctx, zemin) {
    ctx.fillStyle = zemin; ctx.fillRect(-2, -2, EN + 4, BOY + 4);
    ctx.lineJoin = 'round'; ctx.lineWidth = .9;
    for (const { c, p } of this.l) {
      const n = p.length; if (n < 6) continue;
      ctx.beginPath(); ctx.moveTo((p[n - 2] + p[0]) / 2, (p[n - 1] + p[1]) / 2);
      for (let i = 0; i < n; i += 2) { const j = i + 2 < n ? i + 2 : 0; ctx.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[j]) / 2, (p[i + 1] + p[j + 1]) / 2); }
      ctx.fillStyle = ctx.strokeStyle = c; ctx.fill(); ctx.stroke(); // ince kenar çizgisi komşu lekelerin arasındaki dikişi örter
    }
  }
}

// ---------- renkler ----------
const KREM = '#F6EDDC';
export const kar = (a, b, t) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
/** Her kâğıdın kendi suyu var. koyu: zemin lekeleri, damar: ince açık çizgiler, renk: oyuncunun boyaları */
export const SULAR = [
  { ad: 'gece', zemin: '#1B2550', koyu: ['#1F2A5A', '#18204A', '#2A3976', '#1D4A66', '#24316A'], damar: ['#CFC9C4', '#8FA4D6', '#D8A640'], renk: ['#E04B33', '#F6B93B', '#2FB5A4', '#F27F92', '#5B9FEA'], renkAd: ['kırmızı', 'sarı', 'turkuaz', 'pembe', 'mavi'] },
  { ad: 'çam', zemin: '#10403F', koyu: ['#134A48', '#0E383B', '#1C605A', '#1D3A5C', '#17544F'], damar: ['#D9D2BE', '#7FC0AE', '#D8A640'], renk: ['#E8563A', '#F8C044', '#F58CA0', '#7CC4F2', '#B596EC'], renkAd: ['kırmızı', 'sarı', 'pembe', 'mavi', 'eflatun'] },
  { ad: 'vişne', zemin: '#431030', koyu: ['#4C1335', '#380C29', '#661D43', '#331850', '#581739'], damar: ['#E2CDC4', '#C97A95', '#D8A640'], renk: ['#FF7F45', '#F9C846', '#3CC2B0', '#F7A3B9', '#6EB2F4'], renkAd: ['turuncu', 'sarı', 'turkuaz', 'pembe', 'mavi'] },
];
/** Damlanın halkaları: krem kenar, renk, ince koyu çizgi, açık göz */
export const halkalar = (renk, r) => [[r, KREM], [r - 5, renk], [GOZ + 4, kar(renk, '#170a24', .42)], [GOZ, kar(renk, '#FFFDF6', .74)]];

/** Serbest teknenin boyaları; sonuncusu boyasız su, araya boşluk açar */
export const SERBEST = { zemin: '#EADDBE', renk: ['#1F2A5A', '#D9452F', '#F6B93B', '#2FA596', '#F27F92', '#5B9FEA', '#FBF6EA', '#EADDBE'], renkAd: ['lacivert', 'kırmızı', 'sarı', 'yeşil', 'pembe', 'mavi', 'beyaz', 'su'] };

/** Kitre'nin sabahtan hazırladığı su: üst üste damlalar ve bir gelgit */
export function zeminHazirla(tohum, su) {
  const r = rasgele(tohum * 31 + 7), t = new Tekne(8), s = SULAR[su];
  for (let i = 0; i < 74; i++) {
    const x = -70 + r() * (EN + 140), y = -70 + r() * (BOY + 140);
    if (i % 3 === 0 && i > 8) t.damla(x, y, 12 + r() * 10, s.damar[r() < .55 ? 0 : r() < .7 ? 1 : 2]);
    t.damla(x, y, (i < 34 ? 62 : 46) + r() * 46, s.koyu[Math.floor(r() * s.koyu.length)]);
  }
  t.buk(tarak(0, 150, 46, 60)).buk(tarak(1, 190, 34, 74));
  // serpme: iğne ucu kadar damlalar, suyun nereye aktığını gösterir
  for (let i = 0; i < 46; i++) t.damla(r() * EN, r() * BOY, 2 + r() * r() * 8, s.damar[r() < .5 ? 0 : r() < .6 ? 1 : 2]);
  return t;
}

// ---------- son dokunuşlar ----------
const yumusak = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
/** Tarak: her diş kendi yolundaki boyayı sürükler. eksen 0: sağa sola, 1: aşağı yukarı. ayni: bütün dişler tek yöne, sivri: tüy deseni */
export function tarak(eksen, aralik, guc, genis, { ayni = false, sivri = false, kay = 0 } = {}) {
  const uz = eksen ? EN : BOY, boyu = eksen ? BOY : EN, dis = Array.from({ length: Math.ceil(uz / aralik) + 3 }, (_, i) => [(i - 1) * aralik + kay, ayni || i % 2 ? 1 : -1]);
  return (x, y, t) => {
    const u = eksen ? x : y, v = (eksen ? y : x) / boyu; let s = 0;
    for (const [d, yon] of dis) { const k = (u - d) / genis; if (sivri ? k > -6 && k < 6 : k > -3.2 && k < 3.2) s += yon * Math.exp(sivri ? -Math.abs(k) : -k * k); }
    s *= guc * yumusak(t * 1.7 - (ayni ? v : .5) * .7);
    return eksen ? [x, y + s] : [x + s, y];
  };
}
const dalga = (g, l) => (x, y, t) => { const k = yumusak(t * 1.7 - y / BOY * .7) * g; return [x + Math.sin(y / l) * k, y + Math.cos(x / l * 1.1) * k * .55]; };
const yuva = (x, y, t) => {
  // bülbül yuvaları: şaşırtmalı dizilmiş burgular
  const a = 180, satir = Math.round((y - 90) / 156), kay = satir & 1 ? a / 2 : 0, cx = Math.round((x - kay) / a) * a + kay, cy = satir * 156 + 90;
  const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || .01; if (d > 90) return [x, y];
  const b = 4.4 * (1 - d / 90) ** 2 * yumusak(t * 1.7 - (cx / EN + cy / BOY) * .35), c = Math.cos(b), s = Math.sin(b);
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
};
/** Kâğıttan önceki son dokunuş. Yıldızlar sayıldıktan sonra yapılır, puanı etkilemez. */
export const BITISLER = [
  { id: 'battal', ad: 'Battal', adimlar: [] },
  { id: 'gelgit', ad: 'Gelgit', adimlar: [tarak(0, 82, 66, 30)] },
  { id: 'tarak', ad: 'Taraklı', adimlar: [tarak(0, 74, 62, 27), tarak(1, 48, 74, 15, { ayni: true, sivri: true })] },
  { id: 'sal', ad: 'Şal', adimlar: [tarak(0, 82, 58, 30), dalga(34, 46)] },
  { id: 'yuva', ad: 'Bülbül yuvası', adimlar: [tarak(1, 60, 34, 22), yuva] },
];

/** Defterdeki kayıttan ebruyu yeniden kur: resim değil, yalnız damlaların yeri saklanır */
export function tekneKur(k, bulmaca) {
  let t, zemin;
  if (k.m === 'serbest') {
    t = new Tekne(6); zemin = SERBEST.zemin;
    for (const [tur, x, y, a, b] of k.o) tur ? t.surt(x, y, a, b) : t.damla(x, y, a, SERBEST.renk[b]);
  } else {
    t = zeminHazirla(k.s * 10 + k.k, k.u); zemin = SULAR[k.u].zemin;
    bulmaca.forEach((b, i) => t.damla(k.d[i * 2], k.d[i * 2 + 1], b.r, halkalar(SULAR[k.u].renk[b.renk], b.r)));
  }
  for (const f of BITISLER[k.b || 0].adimlar) t.buk(f);
  return { tekne: t, zemin };
}
