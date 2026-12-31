// Bilgisayar rakibi, seviye 1-10. Atış listesi CueStrike'tan geldi; üst seviyeler atışları kafasında oynatıp beyazın nerede kalacağına da bakıyor.
import { G, R, UZ, EN, KAYMA, YUVAR, SEKME, HIZ0, HIZ1, AZ, uzak, CEPLER, BASX, AYAK, bosluk, konur, hafif, bitir, vur } from './fizik.js?v=23';
import { hedefler, yargila } from './kural.js?v=23';
const KD = KAYMA * G, YD = YUVAR * G, normal = r => Math.sqrt(-2 * Math.log(Math.max(r(), 1e-12))) * Math.cos(2 * Math.PI * r());
export const nisanHata = s => 3.1 * .69 ** (s - 1), gucHata = s => .02 + .011 * (10 - s), enIyiSans = s => .35 + .065 * s;
export function sonraHiz(h, yol) { const k = 12 / 49 * h * h / KD; if (yol <= k) return Math.sqrt(Math.max(0, h * h - 2 * KD * yol)); const y = 5 / 7 * h; return Math.sqrt(Math.max(0, y * y - 2 * YD * (yol - k))); }
/** Hedef topun cebe .35 m/s ile varması için gereken güç */
function guc(b, t, kos) { const a = (1 + SEKME) / 2 * kos, f = h => sonraHiz(a * sonraHiz(h, b), t) >= .35; if (!f(HIZ1)) return null; let x = HIZ0, y = HIZ1; for (let i = 0; i < 20; i++) { const o = (x + y) / 2; if (f(o)) y = o; else x = o; } return AZ(.05, (y * 1.15 - HIZ0) / (HIZ1 - HIZ0), 1); }
const cizgiUzak = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = AZ(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 1); return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
const acik = (l, ax, ay, bx, by, a, b) => l.every(t => t.cep || t.no === a || t.no === b || cizgiUzak(t.x, t.y, ax, ay, bx, by) >= 2 * R);
function girer(x, y, c) { const u = uzak(x, y, c.x, c.y), dx = (c.x - x) / u, dy = (c.y - y) / u; for (let s = 0; ; s += R / 2) { const a = x + dx * s, b = y + dy * s; if (uzak(a, b, c.x, c.y) < c.r) return true; if (s > 0 && bosluk(a, b) < 0) return false; } }
function agiz(c, dx, dy) { const ox = Math.sign(c.x - UZ / 2), oy = Math.sign(c.y - EN / 2); if (c.yan) { const f = dy * oy; return f < .55 ? 0 : f; } return AZ(.1, .4 + (dx * ox + dy * oy) / Math.SQRT2 * .6, 1); }
/** Doğrudan sokulabilecek bütün atışlar, iyiden kötüye */
export function atislar(l, bx, by, hedef) {
  const o = []; for (const no of hedef) { const t = l.find(q => q.no === no); if (!t || t.cep) continue; for (const c of CEPLER) {
    const u = uzak(c.x, c.y, t.x, t.y), tx = (c.x - t.x) / u, ty = (c.y - t.y) / u, gx = t.x - tx * 2 * R, gy = t.y - ty * 2 * R, bu = uzak(bx, by, gx, gy); if (bu < R) continue;
    const dx = (gx - bx) / bu, dy = (gy - by) / bu, kos = dx * tx + dy * ty; if (kos < .3) continue; const ag = agiz(c, tx, ty); if (!ag || bosluk(gx, gy) < 0 || !acik(l, bx, by, gx, gy, 0, no) || !acik(l, t.x, t.y, c.x, c.y, 0, no) || !girer(t.x, t.y, c)) continue;
    const yol = Math.max(0, u - c.r), g = guc(bu, yol, kos); if (g === null) continue; const yn = Math.sign(dx * -ty + dy * tx) || 1, kx = -ty * yn, ky = tx * yn, risk = kos < .98 && CEPLER.some(p => cizgiUzak(p.x, p.y, gx, gy, gx + kx * .7, gy + ky * .7) < p.r + R) ? .35 : 1;
    o.push({ a: Math.atan2(dy, dx), g, p: kos * kos * ag * risk / (1 + .6 * bu + 1.2 * yol), no, c: c.id }); } } return o.sort((a, b) => b.p - a.p);
}
const beyazda = (l, x, y) => l.map(t => (t.no ? t : { ...t, x, y, cep: 0 }));
/** Üreteç: ızgaranın her noktası bir düşünme parçası, tarama tek karede yapılınca ekran donuyordu */
function* yerSec(l, d, s, hedef) {
  const b = l.find(t => !t.no), m = d.el === 'mutfak', sim = !b.cep && konur(l, b.x, b.y, 0, m) ? [b.x, b.y] : null; if (s <= 3 && sim) return sim; let en = null, ep = -2, ad = s < 6 ? .16 : .1;
  for (let x = R * 2; x <= (m ? BASX : UZ - R); x += ad) for (let y = R * 2; y <= EN - R * 2; y += ad) if (konur(l, x, y, 0, m)) { const p = atislar(beyazda(l, x, y), x, y, hedef)[0]?.p ?? -1; if (p > ep) { ep = p; en = [x, y]; } yield; } return en || sim || [b.x, b.y];
}
/** Atışı kafada oynatır, sonucu puanlar */
function dene(l, d, v) {
  const k = hafif(l), masa = k.filter(t => !t.cep).map(t => t.no); vur(k[0].no ? k.find(t => !t.no) : k[0], v); const ol = bitir(k, 14), y = yargila(d, masa, ol), o = d.sira; if (y.d.kazanan === o) return 1e4; if (y.d.kazanan !== null) return -1e4;
  const b = k.find(t => !t.no), kalan = k.filter(t => !t.cep).map(t => t.no), kotu = y.cep.length - y.iyi.length; let p = y.iyi.length * 900 - kotu * 260; if (y.faul) return p * .2 - 1500 - (atislar(k, b.x, b.y, hedefler(y.d, kalan))[0]?.p || 0) * 200;
  if (b.cep) return -1500; const son = atislar(k, b.x, b.y, hedefler(y.d, kalan))[0]?.p || 0; return p + (y.surer ? son * 700 : -son * 700);
}
/** Üreteç: her yield bir düşünme anı, ekran donmasın diye. Sonunda { yer, v } döner */
export function* dusun(l, d, s, r = Math.random) {
  const masa = l.filter(t => !t.cep).map(t => t.no), hedef = hedefler(d, masa), yer = d.el && !(d.acilis) ? yield* yerSec(l, d, s, hedef) : null, m = yer ? beyazda(l, ...yer) : l, b = m.find(t => !t.no), hata = nisanHata(s) * Math.PI / 180; yield;
  if (d.acilis) return { yer: null, v: { a: Math.atan2(AYAK[1] - b.y, AYAK[0] - b.x) + normal(r) * hata, g: AZ(0, .8 + .02 * s, 1), yan: 0, dik: 0 } };
  const at = atislar(m, b.x, b.y, hedef); let v = null;
  if (at.length) {
    if (s >= 5) { let en = -Infinity; const n = Math.min(at.length, s - 2), gl = s >= 7 ? [1, 1.4, 1.9] : [1, 1.5], dl = s >= 8 ? [0, .6, -.6] : s >= 6 ? [0, -.5] : [0]; for (const q of at.slice(0, n)) for (const gk of gl) for (const dik of dl) { const w = { a: q.a, g: AZ(.05, q.g * gk, 1), yan: 0, dik }, p = dene(m, d, w) + q.p * 420 - (gk - 1) * 60; if (p > en) { en = p; v = w; } yield; } if (r() > enIyiSans(s)) v = { ...at[Math.floor(r() * Math.min(3, at.length))], yan: 0, dik: 0 }; else if (en < -500) v = null; }
    else v = { ...(r() < enIyiSans(s) ? at[0] : at[Math.floor(r() * Math.min(3, at.length))]), yan: 0, dik: 0 };
  }
  if (!v && s >= 4) { let en = -Infinity; const n = 10 + s * 5; for (let i = 0; i < n; i++) { const t = m.find(q => q.no === hedef[i % hedef.length]), ac = i < hedef.length * 2 ? Math.atan2(t.y - b.y, t.x - b.x) + (r() - .5) * .05 : r() * Math.PI * 2, w = { a: ac, g: .16 + r() * .5, yan: 0, dik: 0 }, p = dene(m, d, w); if (p > en) { en = p; v = w; } if (i % 2) yield; } }
  if (!v) { const l2 = hedef.map(n => m.find(t => t.no === n)).sort((p, q) => uzak(b.x, b.y, p.x, p.y) - uzak(b.x, b.y, q.x, q.y)), t = l2.find(q => acik(m, b.x, b.y, q.x, q.y, 0, q.no)) || l2[0]; v = { a: Math.atan2(t.y - b.y, t.x - b.x), g: .4, yan: 0, dik: 0 }; }
  return { yer, v: { a: v.a + normal(r) * hata, g: AZ(.05, v.g * (1 + normal(r) * gucHata(s)), 1), yan: v.yan || 0, dik: v.dik || 0 } };
}
export const hemen = (...a) => { const u = dusun(...a); for (;;) { const { done, value } = u.next(); if (done) return value; } };
