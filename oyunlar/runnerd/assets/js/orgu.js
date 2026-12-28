// Örgü kurucusunun kısa yazımı: kutu, silindir, küre, tabela ve pencere. Bütün eşya çizimleri bununla yapılır.
import { M, Orgu } from './gl.js?v=19'; import { MAL } from './cizer.js?v=19'; import { YERI } from './atlas.js?v=19';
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
  lv(x, y, z, w, h, ad, m) { const [a, b, c, d] = YERI[ad]; this.renk('#ffffff', MAL.yazi).yr(M.tasi(x, y, z), m || M.bir()); const t = [[-1, 1, a, b], [1, 1, c, b], [1, -1, c, d], [-1, -1, a, d]].map(([p, q, u, v]) => this.kose([p * w / 2, q * h / 2, 0], [0, 0, 1], [u, v])); this.i.push(t[0], t[1], t[2], t[0], t[2], t[3]); return this; }
  /** Tek levhada nx × ny pencere: uzun binaların cephesi. Duvarı binanın boyasını alır, geceleri her göz ayrı yanar */
  cephe(x, y, z, w, h, nx, ny, m) { const no = this.pnNo = (this.pnNo || 0) + 1, u = no * 13, v = no * 7 % 90; this.renk('#ffffff', MAL.cephe).yr(M.tasi(x, y, z), m || M.bir()); const q = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => this.kose([a * w / 2, b * h / 2, 0], [0, 0, 1], [u + (a > 0 ? nx - .001 : .001), v + (b > 0 ? ny - .001 : .001)])); this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); return this; }
  /** Işıklı kenar: noktalardan geçen neon boru */
  neon(l, renk, r = .045) { return this.renk(renk, MAL.isik).yr().boru(l, r, 6); }
  /** Çerçeveli pencere: ortası (x, y), +z'ye bakar */
  pn(x, y, z, w, h, { renk = '#fff8ea', cam = '#5f8fae', p = .09, bol = 1, m } = {}) { const no = this.pnNo = (this.pnNo || 0) + 1, t = m ? [M.tasi(x, y, z), m] : [M.tasi(x, y, z)]; this.renk(cam, MAL.cam).yr(...t); const q = [[-1, 1, 0, 1], [1, 1, 1, 1], [1, -1, 1, 0], [-1, -1, 0, 0]].map(([a, b, u, v]) => this.kose([a * w / 2, b * h / 2, .015], [0, 0, 1], [no * 3 + .01 + u * .98, no % 7 + .01 + v * .98])); this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    const e = (a, b, c, d) => this.renk(renk, MAL.mat).yr(...t, M.tasi(a, b, .03)).kutu(c / 2, d / 2, .045); e(0, h / 2 + p / 2, w + p * 2, p); e(0, -h / 2 - p * .6, w + p * 3, p * 1.2); e(-w / 2 - p / 2, 0, p, h); e(w / 2 + p / 2, 0, p, h); if (bol) { e(0, 0, p * .55, h); e(0, h * .16, w, p * .5); } return this; }
}
