// Atölye dosyalarının ortak takım çantası: eşya dizme (Yer), yazılı levhalar (pano), bayrak ve birkaç hazır alet.
import { M, V, doku, dogrusal } from './gl.js?v=22'; import { esyaAd } from './bloklar.js?v=22'; import { rastgele, tohumla } from './motor.js?v=22'; import { MAT, METAL, PARLAK, AHSX, KAGIT } from './malzeme.js?v=22';
export { M, V }; export * from './malzeme.js?v=22'; export { E, kut, katli, sisman, cevreYol, yildizK, kalpK } from './bloklar.js?v=22';
export const PI = Math.PI, sin = Math.sin, cos = Math.cos, B = '#ffffff', mod = (a, b) => ((a % b) + b) % b, kis = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), yum = t => t * t * (3 - 2 * t);
/** Belirli sırayla gelen sayı: örgüler her açılışta aynı kurulsun */
export const zar = tohum => rastgele(tohum * 7919);
const RK = new Map(), rk = h => { if (!h) return null; if (typeof h !== 'string') return h; let v = RK.get(h); if (!v) RK.set(h, v = dogrusal(h)); return v; };
export const yerlestir = (x, y, z, { don = 0, yat = 0, yan = 0, olc = 1 } = {}) => M.zincir(M.tasi(x, y - .1, z), M.dy(don), M.dx(yat), M.dz(yan), Array.isArray(olc) ? M.olc(...olc) : M.olc(olc));
/** Tahtanın çevresine eşya dizer. Ölçü: 1 birim bir blok; tezgâhın yüzü y=0. o.ana: yalnız menü kamerasında çizilir, o.oyun: yalnız oyunda */
export class Yer {
  constructor(id, yatay, sik = '') { this.id = id; this.yatay = yatay; this.sik = sik; this.r = rastgele(tohumla(id + (yatay ? 'y' : 'd'))); this.sabit = []; this.can = []; this.isik = []; }
  sec(l) { return l[Math.floor(this.r() * l.length)]; } ara(a, b) { return a + this.r() * (b - a); }
  koy(ad, x, z, o = {}) { this.sabit.push([esyaAd(this.id, ad), yerlestir(x, o.y || 0, z, o), rk(o.renk), o.tohum ?? this.r(), o.e || 0, o.ana ? 'ana' : o.oyun ? 'oyun' : '', o.e0 || 0]); return this; }
  /** Yatay ve dikey ekranın yeri ayrı: [x, z, ayar?] ya da null (o ekranda yok) */
  iki(ad, yatay, dikey, o = {}) { const q = this.yatay ? yatay : dikey; return q ? this.koy(ad, q[0], q[1], { ...o, ...q[2] }) : this; }
  /** f(ek, t, c): her karede çizilir. ek(ad, x, y, z, ayar) */
  canli(f, yalniz = '') { const id = this.id; this.can.push([(c, t) => f((ad, x, y, z, o = {}) => c.ekle(esyaAd(id, ad), yerlestir(x, y, z, o), rk(o.renk), o.tohum ?? .4, o.e0 || 0, o.e1 || 0, 0, o.e || 0), t, c), yalniz]); return this; }
  /** Nokta ışık: yarıçap ve renk (doğrusal, 1'den büyük olabilir) */
  lamba(x, y, z, r, renk) { this.isik.push([x, y, z, r, renk]); return this; }
}
export function kur(id, A, yatay, sik) { const y = new Yer(id, yatay, sik); A.kur(y); return y; }
/** Yazılı ve resimli levhalar tek dokuda. l: { ad: [en, boy, f(tuval, en, boy)] }. at(ad) → [u0, v0, u1, v1] */
export function pano(l, W = 1024) {
  const yer = {}; let x = 2, y = 2, s = 0; for (const ad in l) { const [w, h] = l[ad]; if (x + w + 2 > W) { x = 2; y += s + 2; s = 0; } yer[ad] = [x, y, w, h]; x += w + 2; s = Math.max(s, h); } const H = y + s + 2;
  return { at: ad => { const [a, b, w, h] = yer[ad]; return [(a + .5) / W, (b + .5) / H, (a + w - .5) / W, (b + h - .5) / H]; }, doku(gl) { const c = document.createElement('canvas'); c.width = W; c.height = H; const k = c.getContext('2d'); for (const ad in l) { const [a, b, w, h] = yer[ad]; k.save(); k.translate(a, b); k.beginPath(); k.rect(0, 0, w, h); k.clip(); k.lineCap = k.lineJoin = 'round'; l[ad][2](k, w, h); k.restore(); } return doku(gl, c); } };
}
export const YAZI = '"Rowdies","Arial Black",sans-serif';
export const yaz = (k, s, x, y, b, r, { en, font = YAZI, kalin = 700, hiza = 'center' } = {}) => { k.font = `${kalin} ${b}px ${font}`; k.textAlign = hiza; k.textBaseline = 'middle'; k.fillStyle = r; k.fillText(s, x, y, en); };
/** Türk bayrağı, 3:2. Ölçüler bayrak kanunundaki gibi enin (G) katlarıdır: dış daire .25, iç daire .2, merkezleri .0625 arayla */
export const bayrak = (k, W, H) => { const G = H, s = (x, r) => { k.beginPath(); k.arc(x * G, H / 2, r * G, 0, 7); k.fill(); }; k.fillStyle = '#e30a17'; k.fillRect(0, 0, W, H); k.fillStyle = '#fff'; s(.5, .25); k.fillStyle = '#e30a17'; s(.5625, .2); k.fillStyle = '#fff'; k.beginPath(); for (let i = 0; i < 10; i++) { const a = PI + i * PI / 5, q = G * (i % 2 ? .125 * .382 : .125); k.lineTo(.8208 * G + cos(a) * q, H / 2 + sin(a) * q); } k.closePath(); k.fill(); };
/* ---------- hazır aletler (x boyunca yatar, ortası 0) ---------- */
/** Altıgen kurşun kalem */
export const kalem = (o, boy, r, renk, uc = '#2a2a30') => { o.renk(renk, PARLAK).yat(0, r, 0, r, boy - r * 7, 'x', 6); o.renk('#efcf9e', AHSX).iken(M.zincir(M.tasi(boy / 2 - r * 3.5, r, 0), M.dz(-PI / 2)), q => q.torna([[r * .98, 0], [r * .30, r * 3]], 6)); o.renk(uc, MAT).iken(M.zincir(M.tasi(boy / 2 - r * .5, r, 0), M.dz(-PI / 2)), q => q.torna([[r * .30, 0], [.0001, r * 1]], 6)); o.renk('#cfd6de', METAL).yat(-boy / 2 + r * 2.6, r, 0, r * 1.06, r * 1.8, 'x', 12); o.renk('#ff8fa3', MAT).yat(-boy / 2 + r * 1.1, r, 0, r, r * 2, 'x', 12); return o; };
/** Fırça: sap, bilezik, kıl */
export const firca = (o, boy, r, renk, kil, uc = kil) => { o.renk(renk, PARLAK).iken(M.zincir(M.tasi(-boy / 2, r, 0), M.dz(-PI / 2)), q => q.torna([[.0001, 0], [r * .4, r * .3], [r * .8, boy * .3], [r * .55, boy * .6], [r * .8, boy * .68]], 12)); o.renk('#d8b45a', METAL).iken(M.zincir(M.tasi(boy * .18, r, 0), M.dz(-PI / 2)), q => q.torna([[r * .8, 0], [r * .95, boy * .02], [r * .9, boy * .05], [r * 1.02, boy * .13]], 12)); o.renk(kil, MAT).iken(M.zincir(M.tasi(boy * .31, r, 0), M.dz(-PI / 2)), q => q.torna([[r * 1.0, 0], [r * 1.18, boy * .05], [r * .9, boy * .11, uc], [r * .4, boy * .165, uc], [.0001, boy * .19, uc]], 12)); return o; };
/** Ağzı açık kap: dış profil + iç dip rengi. pr: [[yarıçap, y], …] dıştan yukarı */
export const kap = (o, pr, renk, mal, ic, icMal, dolu = .82, n = 26) => { const [r, h] = pr.at(-1); o.renk(renk, mal).torna([[.0001, pr[0][1]], ...pr, [r * .9, h], [r * .88, h * dolu]], n); o.renk(ic, icMal).torna([[r * .89, h * dolu], [.0001, h * dolu]].reverse(), n); return o; };
/** Kâğıt yaprak: hafif kıvrık */
export const yaprakK = (o, w, h, renk, kiv = .1, mal = KAGIT, uv = null) => { o.renk(renk, mal).izgara(8, 6, (s, t) => { const x = (s - .5) * w, z = (t - .5) * h, u = Math.abs(s - .5) * 2, y = kiv * u ** 3 * (t > .5 ? 1 : .4) + .02; return [[x, y, z], [-(s - .5) * kiv * 3, 1, 0], uv ? [uv[0] + (uv[2] - uv[0]) * s, uv[1] + (uv[3] - uv[1]) * t] : [s, t]]; }); return o; };
/** Levhadan kesilmiş düz parça. n: [[x, z], …] sırayla çevresi, y0-y1 kalınlığı; or: herkesi gören orta nokta */
export const kesme = (o, n, y0, y1, or = [n.reduce((a, p) => a + p[0], 0) / n.length, n.reduce((a, p) => a + p[1], 0) / n.length]) => { const t = o.v.length / 12, L = n.length; o.kose([or[0], y1, or[1]], [0, 1, 0], or); for (const p of n) o.kose([p[0], y1, p[1]], [0, 1, 0], p); for (let i = 0; i < L; i++) { const a = n[i], b = n[(i + 1) % L], N = V.bir([b[1] - a[1], 0, a[0] - b[0]]); o.i.push(t, t + 1 + (i + 1) % L, t + 1 + i); o.dort([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], N); } return o; };
/** Kıvrılmış ince şerit (talaş, kurdele, bant): r dış yarıçap, en eksen boyu, tur sayısı */
export const kivrim = (o, r, en, tur, dar = .55, kay = .2) => o.izgara(Math.round(tur * 14), 1, (s, t) => { const a = s * tur * 2 * PI, q = r * (1 - s * dar); return [[cos(a) * q, r + sin(a) * q, (t - .5) * en + s * kay], [cos(a), sin(a), 0], [s, t]]; });
/** Dik tel sap (kova, teneke) */
export const kulp = (o, r, y, yuk, kal = .04) => o.boru(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI; return [cos(a) * r, y + sin(a) * yuk, 0]; }), kal, 6);
/** Nerdy'nin başlıkları: kasket ve bant. Taban y=0 başın tepesi, ön +z; gövdenin yarı eni .3, yarı kalınlığı .2 */
export const kasket = (o, r1, r2, r3) => { for (let i = 0; i < 6; i++) o.renk([r1, r2][i % 2], 22).torna([[.235, 0], [.225, .07], [.17, .15], [.09, .19], [.0001, .2]], 5, i * PI / 3, (i + 1) * PI / 3); o.renk(r3, 22).izgara(3, 12, (u, w) => { const a = PI * (.14 + .72 * w), q = .22 + u * .16; return [[cos(a) * q * .95, .025 - u * .03, sin(a) * q], [0, 1, .15]]; }).top(0, .2, 0, .025, 8, 6); return o; };
export const basBant = (o, renk, y0 = -.13, y1 = -.02, sis = .014) => o.renk(renk, 22).izgara(1, 44, (u, w) => { const a = w * PI * 2, c = cos(a), d = sin(a), q = (Math.abs(c / (.3 + sis)) ** 5 + Math.abs(d / (.2 + sis)) ** 5) ** -.2; return [[c * q, y0 + u * (y1 - y0), d * q], [c, 0, d]]; });
/** Bezelye hareket: gidip gelen 0..1..0 */
export const gel = (t, s) => { const u = mod(t / s, 2); return yum(u < 1 ? u : 2 - u); };
