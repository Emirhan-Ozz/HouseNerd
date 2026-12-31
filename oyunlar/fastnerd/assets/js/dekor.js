// Dünyaların ortak eşya kutusu: kitap, kalem, kristal, bayrak, tel, kapı gibi kurucular ve her dünyada kullanılan tünelle kapılar. Dünyaya özgü eşyalar dunya/<kimlik>.js içindedir.
import { M, V, dogrusal } from './gl.js?v=21'; import { at } from './atlas.js?v=21';
import { MAT, BOYA, CAM, METAL, PARLAK, ISIL, YAPRAK, BAYRAK, RMAT, ATL, ATLI, KAR, KRIS, YANSON, KUMAS, RITIM } from './kasa.js?v=21';
export { M, V, at, dogrusal, MAT, BOYA, CAM, METAL, PARLAK, ISIL, YAPRAK, BAYRAK, RMAT, ATL, ATLI, KAR, KRIS, YANSON, KUMAS, RITIM };
/** 19: ince cam (kenarı parlar), 25: atlaslı dalgalanan kumaş, 26: örnek rengiyle ışıldar */
export const SIRCA = 19, KUMASB = 25, ISILB = 26, B = '#ffffff', PI = Math.PI; const sin = Math.sin, cos = Math.cos;
export const hs = (a, b = 0) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Girintili çıkıntılı küre: kaya, köpük, kum yığını */
export const kaya = (o, x, y, z, rx, ry, rz, t = 1, p = .28, a = 9, b = 7) => { const P = (s, q) => { const f = s * PI, g = (q % 1) * 2 * PI, n = [sin(f) * cos(g), cos(f), sin(f) * sin(g)], k = 1 - p + p * 2 * hs(Math.round(s * b) * 3.1 + t, Math.round((q % 1) * a) * 1.7 * (s > 0 && s < 1 ? 1 : 0)); return [x + n[0] * rx * k, y + n[1] * ry * k, z + n[2] * rz * k]; }; for (let i = 0; i < b; i++) for (let j = 0; j < a; j++) { const q = [P(i / b, j / a), P(i / b, (j + 1) / a), P((i + 1) / b, (j + 1) / a), P((i + 1) / b, j / a)], n = V.bir(V.cap(V.cik(q[2], q[0]), V.cik(q[1], q[3]))), m = V.cik(q[0], [x, y, z]), s = n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0 ? -1 : 1; if (!n.some(Number.isNaN)) o.dort(q, V.kat(n, s)); } return o; };
export const kristal = (o, l, m = KRIS, n = 6) => { for (const [x, y, z, r, h, a, b, c] of l) o.renk(c || B, m).iken(M.zincir(M.tasi(x, y, z), M.dz(a), M.dx(b)), q => q.torna([[.0001, 0], [r * .8, .02], [r, h * .3], [r * .82, h * .78], [.0001, h]], n)); };
export const balon = (o, x, y, z, r, c, m = PARLAK) => o.renk(c, m).top(x, y, z, r, 16, 12, 1.16);
/** Parça boyunca uzanan çubuk: yol virajla büküldüğü için uzun şeyler tek parça olamaz, her 4 birimde bir kesiti olur. (x, y) kesitin ortası */
export const uzun = (o, x, y, w, h, { r = 0, n = 12, k = 3, uz = 48 } = {}) => o.iken(M.tasi(x, 0, 0), q => q.loft(Array.from({ length: n + 1 }, (_, i) => [-uz + i * uz / n, w / 2, y - h / 2, y + h / 2, Math.max(.001, r)]), { n: k, kapak: false }));
/** Aynı şey düz yüzey için: (x0, y0) ile (x1, y1) arasını parça boyunca kaplar */
export const uzunY = (o, x0, y0, x1, y1, n = 12, uz = 48) => { const a = [y0 - y1, x1 - x0, 0], b = V.boy(a) || 1; return o.izgara(n, 1, (s, t) => [[x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, -uz * s], [a[0] / b, a[1] / b, 0]]); };
/** Yolun üstünden sarkan ip: ayakları x = ±gen */
export const tel = (o, h, dip, c = '#2a2f38', z = 0, gen = 10.4, r = .05, m = MAT) => o.renk(c, m).boru(Array.from({ length: 17 }, (_, i) => { const t = i / 16; return [-gen + t * 2 * gen, h - dip * 4 * t * (1 - t), z]; }), r, 6);
/** İpin üstüne eşit aralıkla dizer: f(o, x, y, sıra) */
export const ipte = (o, h, dip, n, f, gen = 10.4) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n; f(o, -gen + t * 2 * gen, h - dip * 4 * t * (1 - t), i); } };
/** Çember boyunca n kez */
export const cember = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(a0 + i / n * 2 * PI, i); };
/** Yatık kitap: sırtı -x yanında, üst kapağında resmi */
export const kitap = (o, w, h, d, r, { ad, x = 0, y = 0, z = 0, don = 0, m = PARLAK, sayfa = '#f3e8cf' } = {}) => o.iken(M.zincir(M.tasi(x, y, z), M.dy(don)), q => { q.renk(sayfa, MAT).k(.15, h / 2, 0, w - .7, h - .3, d - .5); q.renk('#d9caa6', MAT); for (let i = 1; i < 5; i++) q.k(.15, h * i / 5, 0, w - .66, .035, d - .46); q.renk(r, m).k(0, h - .12, 0, w, .24, d, .1).k(0, .12, 0, w, .24, d, .1).k(-w / 2 + .14, h / 2, 0, .34, h, d, .15); if (ad) q.renk(B, ATL).levha(.12, h + .012, 0, w * .86, d * .88, at(ad)); });
/** Kurşun kalem: ucu -z'ye bakar, altı köşe gövde */
export const kalem = (o, boy, r, c = B, m = BOYA) => o.iken(M.zincir(M.tasi(0, r * .9, 0), M.dx(-PI / 2)), q => { const a = boy / 2; q.renk(c, m).torna([[r, -a + r * 2.2], [r, a - r * 3.4]], 6); q.renk('#e9c79a', MAT).torna([[r, a - r * 3.4], [r * .3, a - r * .8]], 6); q.renk('#2a2a30', MAT).torna([[r * .3, a - r * .8], [.001, a]], 6); q.renk('#d9dde2', METAL).sil(0, -a + r * 1.1, 0, r * 1.02, r * 1.02, r * 1.2, 12, 0); q.renk('#f08a94', MAT).torna([[.001, -a], [r * .8, -a + r * .1], [r * .96, -a + r * .5], [r * .96, -a + r * 1.15]], 12); });
/** Türk bayrağı: gönderi x = 0'da, kumaşı +x yönünde. h: bayrağın eni; boyu kanundaki gibi 1,5 h */
export const bayrak = (o, h, y = 0, z = 0) => { const [u0, v0, u1, v1] = at('bayrak'); return o.izgara(12, 2, (s, t) => [[s * h * 1.5, y + (.5 - t) * h, z], [0, 0, 1], [u0 + (u1 - u0) * s, v0 + (v1 - v0) * t], [s, 0, 0, KUMASB]]); };
/** Durağan bayrak levhası: iki yüzü de doğru görünür */
export const bayrakL = (o, h, x, y, z = 0) => { o.renk(B, ATL).levha(x, y, z + .02, h * 1.5, h, at('bayrak'), true); };
/** Kameraya dönük, arkaya yatık yazı levhası: ortası (0, y, z) */
export const pankart = (o, ad, w, h, y, z = 0, { cer = '#c9a24a', m = ATL, yat = -.7, kal = .16, mc = METAL, k = .35 } = {}) => o.iken(M.zincir(M.tasi(0, y, z), M.dx(yat)), q => { q.renk(cer, mc).k(0, 0, -kal / 2 - .02, w + k * 2, h + k * 2, kal, .08); q.renk(B, m).levha(0, 0, .02, w, h, at(ad), true); });
/** Dilim dilim boyalı küre */
export const dilimTop = (o, x, y, z, r, renkler, m = PARLAK, n = renkler.length, b = 14) => { for (let i = 0; i < n; i++) o.renk(renkler[i % renkler.length], m).izgara(b, 5, (s, t) => { const f = s * PI, g = (i + t) / n * 2 * PI, q = [sin(f) * cos(g), cos(f), sin(f) * sin(g)]; return [[x + q[0] * r, y + q[1] * r, z + q[2] * r], q]; }); return o; };
/** Kurdeleyle bağlanmış fiyonk */
export const fiyonk = (o, x, y, z, r, c, m = PARLAK) => { o.renk(c, m).top(x, y, z, r * .3, 10, 8); for (const s of [-1, 1]) { o.boru(Array.from({ length: 11 }, (_, i) => { const a = i / 10 * 2 * PI; return [x + s * (1 - cos(a)) * r * .55, y + sin(a) * r * .42 + r * .12, z + sin(a) * r * .1]; }), r * .13, 6); o.boru([[x, y, z], [x + s * r * .5, y - r * .15, z + r * .35], [x + s * r * .8, y - r * .3, z + r * .9]], [r * .14, r * .12, r * .05], 6); } return o; };

const DEKOR = {
  /* tünel: yolun üstüne kapanmış karton rulo. 10 birimlik parça, üstü açık kesik; iç yanında küçük lambalar */
  tunel: o => { for (const s of [-1, 1]) { o.renk('#b5834e', MAT).k(s * 9.95, 2.4, 0, .9, 4.8, 10); o.renk('#8f6235', MAT); for (let i = 0; i < 10; i++) o.k(s * 9.48, 2.3, -4.5 + i, .08, 4.4, .34); o.renk('#d9ac72', MAT).k(s * 10.0, 4.9, 0, 1.2, .3, 10.02); o.renk('#ffd23f', PARLAK).k(s * 9.42, 1.1, 0, .06, .34, 10); o.renk('#ffc46a', ISIL).k(s * 9.4, 3.9, 0, .1, .24, 2.6, .05); } o.renk('#a87643', MAT).boru(Array.from({ length: 11 }, (_, i) => { const a = i / 10 * PI; return [cos(a) * 10.2, 4.7 + sin(a) * 2, 5]; }), .16, 6); },
  tunelag: o => { for (const s of [-1, 1]) { o.renk('#d9ac72', MAT).k(s * 10.4, 3, 0, 2, 6, 1.4, .1); o.renk('#a87643', MAT); for (let i = 0; i < 5; i++) o.k(s * 10.4, .9 + i * 1.05, .72, 1.7, .3, .05); o.renk('#e0283a', PARLAK).k(s * 9.38, 2, .72, .1, 3.6, .06); } o.renk('#d9ac72', MAT).boru(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * PI; return [cos(a) * 10.4, 5.6 + sin(a) * 2.2, 0]; }), .42, 8); },
  kapirekor: o => kapi(o, 'rekor', '#ff5c1f'), kapisure: o => kapi(o, 'sure', '#0f8a4a'), kapidunya: o => kapi(o, 'dunya', '#7a2be0'),
};
function kapi(o, ad, c) { for (const s of [-1, 1]) o.iken(M.tasi(s * 10, 0, 0), q => { q.renk('#2a2f38', PARLAK).k(0, 3, 0, .7, 6.4, .7, .08); q.renk(c, ISIL).k(-s * .37, 3, 0, .06, 6, .3).k(0, 3, .37, .3, 6, .06); }); o.renk('#2a2f38', PARLAK).k(0, 6.3, 0, 20.6, .5, .6, .08); o.iken(M.zincir(M.tasi(0, 7, .2), M.dx(-.75)), q => { q.renk(c, PARLAK).k(0, 0, -.12, 13.4, 1.9, .2, .08); q.renk(B, ATLI).levha(0, 0, .01, 13, 1.62, at(ad), true); }); }
export const dekorKur = c => { for (const id in DEKOR) c.orgu('d-' + id, DEKOR[id]); };
