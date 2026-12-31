// Örgü kurucusunun kısa yazımı: kutu, silindir, küre, tabela ve pencere. Bütün eşya çizimleri bununla yapılır.
import { M, Orgu, dogrusal } from './gl.js?v=25'; import { MAL } from './cizer.js?v=25'; import { YERI } from './atlas.js?v=25';
export class O extends Orgu {
  constructor() { super(); this.t = M.bir(); }
  ic(m, f) { const e = this.t; this.t = M.carp(e, m); f(this); this.t = e; return this; }
  yr(...l) { return this.yer(l.length ? M.zincir(this.t, ...l) : this.t); }
  /** Kutu: x ve z ortası, y tabanı */
  k(x, y, z, w, h, d, renk, mal = MAL.mat, r = 0, n = 2) { return this.renk(renk, mal).yr(M.tasi(x, y + h / 2, z)).kutu(w / 2, h / 2, d / 2, r, n); }
  /** Döndürülmüş kutu: ortası (x, y, z) */
  kd(x, y, z, w, h, d, m, renk, mal = MAL.mat, r = 0) { return this.renk(renk, mal).yr(M.tasi(x, y, z), m).kutu(w / 2, h / 2, d / 2, r, 2); }
  /** Silindir ya da kesik koni, tabanı (x, y, z) */
  s(x, y, z, r, h, renk, mal = MAL.mat, r2 = r, n = 14) { this.renk(renk, mal).yr(M.tasi(x, y, z)); return this.torna([[0, 0], [r, 0], [r, 0], [r2, h], [r2, h], [0, h]], n); }
  /** Küre ya da elipsoit */
  kr(x, y, z, r, renk, mal = MAL.mat, ex = 1, ey = 1, ez = 1, n = 14) { return this.renk(renk, mal).yr(M.tasi(x, y, z), M.olc(ex, ey, ez)).kure(r, n, Math.max(6, n * .65 | 0)); }
  /** Uçlar arası çubuk */
  c(a, b, r, renk, mal = MAL.mat, n = 7) { return this.renk(renk, mal).yr().boru([a, b], r, n); }
  yolu(l, r, renk, mal = MAL.mat, n = 7) { return this.renk(renk, mal).yr().boru(l, r, n); }
  /** Dokulu levha: ortası (x, y, z), +z'ye bakar */
  /** Dalgalanan levha (bayrak): göndere bağlı kenarının ortası (x, y, z); iki yüzü de görünür */
  kumas(x, y, z, w, h, ad, dalga = .12, faz = 0, m) { const [a, b, c, d, s] = YERI[ad], n = 9; this.renk('#ffffff', s ? MAL.yaziS : MAL.yazi).yr(M.tasi(x, y, z), m || M.bir()); for (const yz of [1, -1]) { let once; for (let i = 0; i <= n; i++) { const u = i / n, f = u * 6.5 + faz, zz = Math.sin(f) * dalga * w * (.25 + .75 * u), e = -Math.cos(f) * dalga * 6.5 * (.25 + .75 * u), k = [1, -1].map(q => this.kose([u * w, q * h / 2 - u * u * h * .07, zz], [e * yz, 0, yz], [a + (c - a) * u, q > 0 ? b : d])); if (once) { const l = [once[0], k[0], k[1], once[0], k[1], once[1]]; this.i.push(...(yz > 0 ? l : l.reverse())); } once = k; } } return this; }
  lv(x, y, z, w, h, ad, m) { const [a, b, c, d, s] = YERI[ad]; this.renk('#ffffff', s ? MAL.yaziS : MAL.yazi).yr(M.tasi(x, y, z), m || M.bir()); const t = [[-1, 1, a, b], [1, 1, c, b], [1, -1, c, d], [-1, -1, a, d]].map(([p, q, u, v]) => this.kose([p * w / 2, q * h / 2, 0], [0, 0, 1], [u, v])); this.i.push(t[0], t[1], t[2], t[0], t[2], t[3]); return this; }
  /** Tek levhada nx × ny pencere: uzun binaların cephesi. Duvarı binanın boyasını alır, geceleri her göz ayrı yanar */
  cephe(x, y, z, w, h, nx, ny, m) { const no = this.pnNo = (this.pnNo || 0) + 1, u = no * 13, v = no * 7 % 90; this.renk('#ffffff', MAL.cephe).yr(M.tasi(x, y, z), m || M.bir()); const q = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => this.kose([a * w / 2, b * h / 2, 0], [0, 0, 1], [u + (a > 0 ? nx - .001 : .001), v + (b > 0 ? ny - .001 : .001)])); this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); return this; }
  /** Işık halesi: ortası (x, y, z), hep kameraya bakar. Yalnız şehirlerde görünür */
  hale(x, y, z, R, renk) { const e = this.v.length / 12, p = M.uygula(this.t, [x, y, z]), k = [...dogrusal(renk), MAL.hale]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.v.push(p[0], p[1], p[2], a * R, b * R, 0, a, b, ...k); (this.hl ||= []).push(e, e + 1, e + 2, e, e + 2, e + 3); return this; }
  /** Işık huzmesi: a noktasından b noktasına, yarı genişliği ra'dan rb'ye açılan yassı ışık; iki yüzü çapraz konur */
  huzme(a, b, ra, rb, renk) { const k = [...dogrusal(renk), MAL.huzme]; for (const y of [[1, 0, 0], [0, 0, 1]]) { const e = this.v.length / 12; for (const [q, r, u, v] of [[a, ra, -1, 0], [a, ra, 1, 0], [b, rb, 1, 1], [b, rb, -1, 1]]) { const p = M.uygula(this.t, [q[0] + y[0] * u * r, q[1], q[2] + y[2] * u * r]); this.v.push(p[0], p[1], p[2], 0, 0, 1, u, v, ...k); } (this.hl ||= []).push(e, e + 1, e + 2, e, e + 2, e + 3); } return this; }
  /** Işıklı kenar: noktalardan geçen neon boru */
  neon(l, renk, r = .045) { return this.renk(renk, MAL.isik).yr().boru(l, r, 6); }
  /** Çerçeveli pencere: ortası (x, y), +z'ye bakar */
  pn(x, y, z, w, h, { renk = '#fff8ea', cam = '#5f8fae', p = .09, bol = 1, m } = {}) { const no = this.pnNo = (this.pnNo || 0) + 1, t = m ? [M.tasi(x, y, z), m] : [M.tasi(x, y, z)]; this.renk(cam, MAL.cam).yr(...t); const q = [[-1, 1, 0, 1], [1, 1, 1, 1], [1, -1, 1, 0], [-1, -1, 0, 0]].map(([a, b, u, v]) => this.kose([a * w / 2, b * h / 2, .015], [0, 0, 1], [no * 3 + .01 + u * .98, no % 7 + .01 + v * .98])); this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    const e = (a, b, c, d) => this.renk(renk, MAL.mat).yr(...t, M.tasi(a, b, .03)).kutu(c / 2, d / 2, .045); e(0, h / 2 + p / 2, w + p * 2, p); e(0, -h / 2 - p * .6, w + p * 3, p * 1.2); e(-w / 2 - p / 2, 0, p, h); e(w / 2 + p / 2, 0, p, h); if (bol) { e(0, 0, p * .55, h); e(0, h * .16, w, p * .5); } return this; }
}
