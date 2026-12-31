// Şehirlerin ortak takımı: kemer, kubbe, çatı, direk, palmiye, küçük insanlar, ufuk kalemi ve engel süsleri. Yalnız bir şehir seçilince iner.
// Kurallar esyalar.js'teki gibi: binanın cephesi z=0'da +z'ye bakar, kaldırım eşyasının tabanı y=0'dır; |x| < 3,4 üstünden geçen hiçbir şey 12-19 metre arasına giremez.
import { M } from './gl.js?v=23'; import { MAL as L, renk } from './cizer.js?v=23'; import { TUR } from './parkur.js?v=23'; import { ORGULER, sin, cos, PI, KOYU, KREM, AHSAP, AHSAPK, DEMIR, BEYAZ, YAPRAK, YAPRAKA, r, sec, yesil, tac, gozluk, duvar, ipK, duz, tenteUzun } from './esyalar.js?v=23'; import { isikYap } from './mekan.js?v=23'; import { yaz, kutu, emaye, neon, gozluk as gozlukCiz, YT } from './atlas.js?v=23';
export { M, L, renk, TUR, ORGULER, sin, cos, PI, KOYU, KREM, AHSAP, AHSAPK, DEMIR, BEYAZ, YAPRAK, YAPRAKA, r, sec, yesil, tac, gozluk, duvar, ipK, duz, tenteUzun, isikYap, yaz, kutu, emaye, neon, gozlukCiz, YT };
export const { abs, min, max, hypot, atan2 } = Math, TAU = PI * 2, dizi = (n, f) => Array.from({ length: n }, (_, i) => f(i, n)), R = (...l) => l.map(renk);
/** n şeyi w genişliğine eşit aralıkla dizer: f(x, i) */
export const sirala = (n, w, f) => { for (let i = 0; i < n; i++) f(n > 1 ? -w / 2 + w * i / (n - 1) : 0, i); };

/* ---------- biçimler ---------- */
/** Kesit: köşeleri ortasından görünen çokgeni z'den geriye d kadar kalınlaştırır */
export function kesit(o, l, z, d, rk, mal = L.mat, m = M.bir(), uv) {
  const n = l.length, c = [l.reduce((a, p) => a + p[0], 0) / n, l.reduce((a, p) => a + p[1], 0) / n]; o.renk(rk, mal).yr(m);
  for (const [zz, q] of d ? [[z, 1], [z - d, -1]] : [[z, 1]]) { const e = o.kose([...c, zz], [0, 0, q], uv ? uv(c) : [.5, .5]), k = l.map(p => o.kose([...p, zz], [0, 0, q], uv ? uv(p) : [0, 0])); for (let i = 0; i < n; i++) o.i.push(e, k[i], k[(i + 1) % n]); }
  if (d) for (let i = 0; i < n; i++) { const a = l[i], b = l[(i + 1) % n], nn = [b[1] - a[1], a[0] - b[0], 0], s = (a[0] - c[0]) * nn[0] + (a[1] - c[1]) * nn[1] < 0 ? -1 : 1, N = [nn[0] * s, nn[1] * s, 0], k = [[...a, z], [...b, z], [...b, z - d], [...a, z - d]].map(p => o.kose(p, N)); o.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); }
  return o;
}
/** İki eğri arasındaki bant (kemer, çerçeve); eğrilerin nokta sayısı aynıdır */
export function bant(o, ic, dis, z, d, rk, mal = L.mat, m = M.bir()) {
  o.renk(rk, mal).yr(m); const n = ic.length; for (const [zz, q] of [[z, 1], [z - d, -1]]) { const a = ic.map(p => o.kose([...p, zz], [0, 0, q])), b = dis.map(p => o.kose([...p, zz], [0, 0, q])); for (let i = 0; i < n - 1; i++) o.i.push(a[i], a[i + 1], b[i], a[i + 1], b[i + 1], b[i]); }
  for (const [e, s] of [[ic, -1], [dis, 1]]) for (let i = 0; i < n - 1; i++) { const a = e[i], b = e[i + 1], N = [(a[1] - b[1]) * s, (b[0] - a[0]) * s, 0]; if (!N[0] && !N[1]) continue; const k = [[...a, z], [...b, z], [...b, z - d], [...a, z - d]].map(p => o.kose(p, N)); o.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); } return o;
}
/** Kemer açıklığının sınırı: soldan sağa. tip: yuvarlak, sivri, nal (at nalı), basik */
export function yay(w, h, tip = 'yuvarlak', n = 14) {
  const a = w / 2, l = []; const t = { yuvarlak: a, sivri: a * 1.35, nal: a * 1.25, basik: a * .5 }[tip], y0 = h - t; l.push([-a, 0]);
  for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; if (tip === 'sivri') l.push([u * a, y0 + t * Math.sqrt(max(0, 1 - abs(u) ** 1.55)) * (1 - .12 * (1 - abs(u)) * abs(u) * 4)]); else if (tip === 'nal') { const f = PI * 1.16 * (i / n) - PI * .08, q = a * 1.1; l.push([-cos(f) * q, h - q + sin(f) * q]); } else { const f = PI * i / n; l.push([-cos(f) * a, y0 + sin(f) * t]); } } l.push([a, 0]); return l;
}
/** Kemerin dışını k kadar genişletir */
const disari = (l, w, h, k) => l.map(([x, y], i) => i === 0 ? [x - k, y] : i === l.length - 1 ? [x + k, y] : [x * (1 + 2 * k / w), y + k * max(0, min(1, y / h))]);
/** Kemer çerçevesi: açıklığı w × h */
export const kemer = (o, x, y, z, w, h, k, d, rk, mal = L.mat, tip) => { const l = yay(w, h, tip); return bant(o, l, disari(l, w, h, k), 0, d, rk, mal, M.tasi(x, y, z)); };
/** İçi dolu kemer: pencere camı, kapı, niş */
export const kemerDolu = (o, x, y, z, w, h, d, rk, mal = L.mat, tip) => { const no = mal === L.cam ? (o.pnNo = (o.pnNo || 0) + 1) : 0; return kesit(o, yay(w, h, tip), 0, d, rk, mal, M.tasi(x, y, z), no && (p => [no * 3 + .5 + p[0] / w * .98, no % 7 + .01 + p[1] / h * .97])); };
/** Ortasında kemer açıklığı olan duvar: W × H */
export function kemerDuvar(o, x, y, z, W, H, w, h, d, rk, mal = L.mat, tip) { const l = yay(w, h, tip, 16), n = l.length, dis = l.map(([a, b], i) => { if (i === 0) return [-W / 2, 0]; if (i === n - 1) return [W / 2, 0]; const q = b < h * .62; return q ? [a < 0 ? -W / 2 : W / 2, b * H / (h * .62) * .8] : [a / (w / 2) * W / 2, H]; }); return bant(o, l, dis, 0, d, rk, mal, M.tasi(x, y, z)); }
/** Tepesi kesik piramit: taban w × d, tepe w2 × d2; taban ortası (x, y, z) */
export function kesik(o, x, y, z, w, d, w2, d2, h, rk, mal = L.mat) {
  o.renk(rk, mal).yr(M.tasi(x, y, z)); const A = [[-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2]], B = [[-w2 / 2, h, d2 / 2], [w2 / 2, h, d2 / 2], [w2 / 2, h, -d2 / 2], [-w2 / 2, h, -d2 / 2]], N = [[0, (d - d2) / 2, h], [h, (w - w2) / 2, 0], [0, (d - d2) / 2, -h], [-h, (w - w2) / 2, 0]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; const k = [A[i], A[j], B[j], B[i]].map((p, q) => o.kose(p, N[i], [q === 1 || q === 2 ? 1 : 0, q > 1 ? 1 : 0])); o.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); } if (w2 > .01 && d2 > .01) { const k = B.map(p => o.kose(p, [0, 1, 0])); o.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); } return o;
}
/** Beşik çatı: mahyası x boyunca; üçgen alınları duvarın boyasıyla kapanır */
export function besik(o, w, h, d, y, z, e, rk, mal = L.kiremitS, alin = BEYAZ, alinMal = L.boya) {
  for (const s of [1, -1]) { const a = atan2(h, d / 2), b = hypot(h, d / 2) + e; o.ic(M.zincir(M.tasi(0, y + h, z - d / 2), M.dx(s * a)), q => q.k(0, -.02, s * b / 2, w + e * 1.3, .14, b, rk, mal)); }
  for (const s of [-1, 1]) { o.renk(alin, alinMal).yr(M.tasi(s * w / 2, y, z - d / 2)); const k = [[0, 0, d / 2], [0, 0, -d / 2], [0, h, 0]].map(p => o.kose(p, [s, 0, 0])); o.i.push(...k); } return o;
}
/** Önü üçgen (kalkan) duvarlı çatı: mahyası z boyunca, üçgeni sokağa bakar */
export function kalkan(o, x, w, h, d, y, z, e, rk, mal = L.kiremitS, alin = BEYAZ, alinMal = L.boya) {
  for (const s of [1, -1]) { const a = atan2(h, w / 2), b = hypot(h, w / 2) + e; o.ic(M.zincir(M.tasi(x, y + h, z - d / 2), M.dz(-s * a)), q => q.k(s * b / 2, -.02, 0, b, .16, d + e * 1.4, rk, mal)); } return kesit(o, [[-w / 2, 0], [w / 2, 0], [0, h]], 0, .12, alin, alinMal, M.tasi(x, y, z));
}
/** Kubbe. tip: yarim, sogan, sivri */
export function kubbe(o, x, y, z, b, rk, mal = L.parlak, tip = 'yarim', n = 22) { const p = { yarim: [[1, 0], [.98, .2], [.88, .48], [.7, .72], [.42, .91], [0, 1]], sogan: [[.8, 0], [1.02, .3], [1.05, .58], [.88, .95], [.52, 1.3], [.2, 1.62], [.05, 1.95], [0, 2.1]], sivri: [[1, 0], [1, .35], [.9, .75], [.66, 1.12], [.34, 1.4], [0, 1.56]] }[tip]; o.renk(rk, mal).yr(M.tasi(x, y, z)).torna(p.map(([a, h]) => [a * b, h * b]), n); return o; }
/** Kıvrık saçaklı çatı: dört köşesi yukarı kalkar */
export function kivrikCati(o, x, y, z, w, d, h, rk, mal = L.kiremitS, kalk = .5, sivri = .12) {
  const n = 8;
  for (let e = 0; e < 4; e++) { const yan = e % 2, W = yan ? d : w, D = yan ? w : d, W2 = yan ? .02 : w * .5, D2 = yan ? w * .5 : .02; o.renk(rk, mal).yr(M.tasi(x, y, z), M.dy(e * PI / 2)); o.izgara(n, 5, (s, t) => { const u = s * 2 - 1, k = 1 - t, q = t ** .75, en = W / 2 * k + W2 / 2 * t, on = D / 2 * k + D2 / 2 * t; return [[u * en, h * (.55 * t + .45 * t * t) + kalk * k ** 3 * abs(u) ** 4, on], [0, .75 + q * .1, .6], [s, t]]; }); }
  for (let e = 0; e < 4; e++) { const yan = e % 2, W = yan ? d : w, D = yan ? w : d; o.yolu(dizi(n + 1, i => { const u = i / n * 2 - 1, a = e * PI / 2, X = u * W / 2, Z = D / 2; return [x + cos(a) * X + sin(a) * Z, y + kalk * abs(u) ** 4, z - sin(a) * X + cos(a) * Z]; }), sivri, rk, L.mat, 5); } o.k(x, y + h - .05, z, w * .52, .34, .3, rk, L.mat, .08, 1); return o;
}
/** Sütun: kaideli, başlıklı */
export const sutun = (o, x, y, z, b, h, rk, mal = L.mat, n = 14) => o.k(x, y, z, b * 2.7, h * .04, b * 2.7, rk, mal).s(x, y + h * .04, z, b * 1.18, h * .03, rk, mal, b, n).s(x, y + h * .07, z, b, h * .84, rk, mal, b * .84, n).s(x, y + h * .91, z, b * .86, h * .045, rk, mal, b * 1.28, n).k(x, y + h * .955, z, b * 2.7, h * .045, b * 2.7, rk, mal);
/** Silmeler: cephenin enine giden ince bantlar */
export const silme = (o, w, ys, rk = KREM, h = .14, d = .3, z = 0) => { for (const y of ys) o.k(0, y, z, w, h, d, rk, L.mat, .02, 1); };
/** Kapı: kemerli ya da düz, basamaklı */
export const giris = (o, x, z, w, h, rk, cer = KREM, tip = 'yuvarlak') => { kemer(o, x, 0, z + .1, w, h, .16, .2, cer, L.mat, tip); kemerDolu(o, x, 0, z + .04, w, h, .05, rk, L.parlak, tip); for (const s of [-1, 1]) o.k(x + s * w * .23, .3, z + .06, w * .3, h * .52, .04, rk, L.mat, .02, 1); o.kr(x + w * .06, h * .45, z + .12, .045, '#f2c65a', L.metal, 1, 1, 1, 8).k(x, -.04, z + .3, w + .5, .14, .6, '#b9b2a6', L.mat, .02, 1); };
/** Dükkân tabelası: arkalıklı levha */
export const tabela = (o, x, y, z, w, h, ad, rk = KOYU) => o.k(x, y - h / 2 - .05, z - .06, w + .12, h + .1, .1, rk, L.mat, .03, 1).lv(x, y, z, w, h, ad);
/** Yan tabela: binadan sokağa dik çıkar, iki yüzü de yazılıdır */
export const yanTabela = (o, x, y, z, w, h, ad, rk = KOYU, isikli = '') => { o.k(x, y - h / 2 - .05, z + w / 2 + .15, .14, h + .1, w + .1, rk, L.mat, .03, 1); for (const s of [-1, 1]) o.ic(M.zincir(M.tasi(x + s * .08, y, z + w / 2 + .15), M.dy(s * PI / 2)), q => q.lv(0, 0, 0, w, h, ad)); for (const q of [.3, -.3]) o.c([x, y + h * q, z], [x, y + h * q, z + .2], .03, DEMIR); if (isikli) o.hale(x, y, z + w / 2 + .15, max(w, h) * .95, isikli); };

/** Dükkân önü: iki vitrin, ortada kapı, üstte tabela; tente istenirse renkleri verilir */
export function vitrin(o, w, h, { renk: c = '#1f3f38', ad, tente, cam = '#f0c987', z = 0, yazi = 1.05 } = {}) { o.k(0, 0, z + .05, w, h, .16, c, L.parlak, .03, 1); for (const s of [-1, 1]) { const x = s * w * .29; o.pn(x, h * .47, z + .14, w * .32, h * .56, { renk: c, cam, p: .07, bol: 0 }); o.k(x, .1, z + .16, w * .34, h * .14, .07, c, L.mat, .02, 1); for (let i = 0; i < 4; i++) o.k(x - w * .12 + i * w * .08, h * .2, z + .17, w * .05, r(.2, .45), .08, sec(['#ffcf3d', '#e85d75', '#7cc95a', '#fff8ea', '#5fa8d8']), L.mat, .02, 1); } o.pn(0, h * .42, z + .14, w * .17, h * .7, { renk: c, cam, p: .07, bol: 0 }); o.kr(w * .06, h * .4, z + .22, .05, '#f2c65a', L.metal, 1, 1, 1, 8); if (ad) tabela(o, 0, h - .32, z + .2, w * .62, yazi * .62, ad, c); if (tente) tenteUzun(o, w * .96, h - .75, z + .14, ...tente); }
/** Demir korkuluk: x ortası, y tabanı */
export const korkuluk = (o, x, y, z, w, h = .7, rk = '#23262e', n = Math.round(w / .24)) => { for (let i = 0; i <= n; i++) o.k(x - w / 2 + i * w / n, y, z, .03, h, .03, rk); for (const q of [h, h * .12]) o.k(x, y + q, z, w + .05, .045, .055, rk); };

/* ---------- bitki ve insan ---------- */
/** Küçük, ucuz yeşillik ya da çiçek topağı: saksı, sarmaşık, uzaktaki çalı */
export const cali = (o, x, y, z, b, rk = YAPRAK, mal = L.yaprak) => o.renk(rk, mal).yr(M.tasi(x, y, z), M.dy(r(0, 6)), M.olc(1, r(.75, .95), 1)).kure(b, 6, 4);
/** Palmiye: eğik gövde, sarkan yapraklar */
export function palmiye(o, { h = 5, egim = .5, g = '#8a6238', g2 = '#6f4c2b', y = '#3f8a45', y2 = '#5fae4f', n = 9, b = 1.9, hurma = '' } = {}) {
  const P = u => [sin(u * 1.2) * egim, u * h, 0], k = 8; for (let i = 0; i < k; i++) o.renk(i % 2 ? g : g2, L.mat).yr().boru([P(i / k), P((i + 1) / k)], [.2 - i * .01, .155 - i * .009], 8); const [tx, ty] = P(1);
  for (let i = 0; i < n; i++) { const a = i / n * TAU + (i % 2) * .2, c = i % 2 ? y : y2, q = b * (.88 + (i * 7 % 5) * .06), e = i % 3 ? .5 : .85; o.renk(c, L.mat).yr(M.tasi(tx, ty, 0), M.dy(a)); o.izgara(6, 2, (s, t) => { const u = s * q, w = .34 * sin(min(1, s * 1.08 + .1) * PI) ** .8 * (t - .5) * 2; return [[u, e * sin(s * 1.9) * .75 - s * s * 1.05 - abs(t - .5) * .22, w], [-.2, 1, (t - .5) * 1.1], [s, t]]; }); } o.kr(tx, ty, 0, .2, g2, L.mat, 1, .8, 1, 9); if (hurma) for (let i = 0; i < 10; i++) o.kr(tx + cos(i * 2.4) * .24, ty - .25 - (i % 3) * .1, sin(i * 2.4) * .24, .075, hurma, L.parlak, 1, 1.2, 1, 6);
}
/** Selvi: ince uzun koyu ağaç */
export const selvi = (o, h = 6, rk = '#2f6b42', b = .75) => { o.s(0, 0, 0, .12, .7, '#6b4a2e', L.mat, .1, 7); for (let i = 0; i < 4; i++) o.renk(i % 2 ? rk : '#3a7a4c', L.yaprak).yr(M.tasi(0, .5 + i * h * .2, 0), M.dy(i * 1.3)).torna([[0, 0], [b * (1 - i * .16), h * .07], [b * (.82 - i * .16), h * .24], [b * (.4 - i * .07), h * .36], [0, h * .42]], 9); };
/** Küçük insan: hapsı gözlüklü. k: { ust, alt, ten, sac, sapka: f(o, y), el: f(o), don: bakış yönü, b: boy } */
export function kisi(o, x, z, { ust = '#3f6fb5', alt = '#2b3040', ten = '#f1c09a', sac = '#3a2417', sapka, el, don = 0, b = 1, etek = false, kol = -.2, goz = KOYU } = {}) {
  o.ic(M.zincir(M.tasi(x, 0, z), M.dy(don), M.olc(b)), q => {
    if (etek) q.renk(alt, L.mat).yr().torna([[.27, 0], [.25, .1], [.17, .75], [0, .78]], 12); else for (const s of [-1, 1]) q.c([s * .1, .06, 0], [s * .1, .7, 0], .075, alt).k(s * .1, 0, .04, .13, .09, .25, KOYU, L.mat, .04, 1);
    q.renk(ust, L.mat).yr().torna([[0, .62], [.19, .64], [.235, .86], [.2, 1.12], [.09, 1.25], [0, 1.26]], 12); for (const s of [-1, 1]) q.yolu([[s * .2, 1.12, 0], [s * .31, .95, .05], [s * .27, .8 + (s > 0 ? max(0, kol) * .55 : 0), .16 + (s > 0 ? max(0, kol) * .1 : 0)]], .06, ust, L.mat, 6).kr(s * .27, .77 + (s > 0 ? max(0, kol) * .58 : 0), .19 + (s > 0 ? max(0, kol) * .1 : 0), .062, ten, L.mat, 1, 1, 1, 8);
    q.kr(0, 1.45, 0, .23, ten, L.mat, 1, 1.04, .98, 14); q.renk(sac, L.mat).yr(M.tasi(0, 1.47, -.02), M.dx(-.25)).torna([[.245, .02], [.24, .12], [.16, .21], [0, .25]], 12); gozluk(q, 0, 1.46, .22, .068, goz, .2); q.yolu([[-.06, 1.34, .21], [0, 1.32, .222], [.06, 1.34, .21]], .012, '#8a3a2a', L.mat, 5); sapka?.(q); el?.(q);
  }); return o;
}
/** Kedi: gözlüklü; oyunun her yerinde bir köşede oturur */
export const kedi = (o, x, y, z, b = 1, T = '#f08a34', K = '#d8691c', don = 0) => o.ic(M.zincir(M.tasi(x, y, z), M.dy(don), M.olc(b)), q => { q.kr(0, .2, 0, .17, T, L.mat, 1, 1.15, 1.15).kr(0, .46, .1, .135, T, L.mat, 1.1, .95, 1); for (const s of [-1, 1]) { q.renk(T, L.mat).yr(M.tasi(s * .085, .55, .09), M.dz(s * -.25)).torna([[.055, 0], [0, .11]], 5); q.kr(s * .055, .47, .215, .036, BEYAZ, L.parlak, 1, 1, .5, 9).kr(s * .055, .468, .232, .017, KOYU, L.parlak, 1, 1, .6, 7); q.kr(s * .08, .05, .16, .055, T, L.mat, 1, .7, 1.3, 7); } gozluk(q, 0, .47, .235, .055, KOYU, .18); q.kr(0, .425, .235, .018, '#e06a7a', L.parlak, 1, .8, 1, 6); q.yolu([[0, .12, -.16], [.16, .08, -.28], [.26, .2, -.22], [.24, .34, -.18]], .038, K, L.mat, 6); });

/** Islak yol: sokak lambalarının yerde uzayan yansıması; yer noktasından göze doğru çizilir */
export const YANSI = `vec3 yansi(vec3 n,float x,float s){vec3 y=vec3(0.);float k=floor(s/14.),g=uS-uGoz.z;for(int e=0;e<3;e++)for(int j=0;j<2;j++){float lz=(k+float(e))*14.+4.+3.*float(j),t=(lz-s)/max(lz-g,.1);if(t<=0.||t>=1.)continue;float u=(mix(j==0?-4.4:4.4,uGoz.x,t)-x+n.x*5.)/(.16+.30*t);y+=uLamba*exp(-u*u)*smoothstep(0.,.12,t)*smoothstep(1.,.35,t)*.62;}return y*uGece;}
`;

/* ---------- ufuk ---------- */
/** Ufuk kalemi: t koyuluk (0 uzak, soluk; 1 yakın), pencereler gece yanar, isik günün vurduğu yüz */
export function ufukKalem(x, W, H, tohum = 7) {
  let g = tohum; const rg = (a = 0, b = 1) => a + (b - a) * ((g = g * 16807 % 2147483647) / 2147483647), boya = (t, isik = 0) => { x.fillStyle = x.strokeStyle = `rgb(${Math.round(t * 255)},0,${Math.round(isik * 255)})`; }, cok = l => { x.beginPath(); l.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], H - p[1])); x.closePath(); x.fill(); };
  return { rg, boya, cok, kutu: (a, w, h, y = 0) => x.fillRect(a, H - y - h, w, h), daire: (a, y, b, bas = 0, son = 7) => { x.beginPath(); x.arc(a, H - y, b, bas, son); x.fill(); }, cizgi: (l, en) => { x.lineWidth = en; x.beginPath(); l.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], H - p[1])); x.stroke(); },
    pencere: (a, y, w = 3.4, h = 5) => { const e = x.fillStyle; x.fillStyle = `rgb(${e.startsWith('#') ? parseInt(e.slice(1, 3), 16) : 128},255,0)`; x.fillRect(a, H - y - h, w, h); x.fillStyle = e; },
    /** Tepeler: yükseklik işlevi */
    tepe: (f, t, isik = 0) => { boya(t, isik); x.beginPath(); x.moveTo(0, H); for (let a = 0; a <= W; a += 6) x.lineTo(a, H - f(a)); x.lineTo(W, H); x.fill(); } };
}

/* ---------- engellerin üstüne giydirilen süsler: ölçü TUR'dan gelir, engelin biçimi değişmez ---------- */
const GECIS = { zipla: '#35ffa8', kay: '#ff2a8f', ikisi: '#ffd23f', dur: '#ff5a2a', rampa: '#1ad1ff' }, KUTULU = ['konteyner', 'bufe', 'dolmus', 'tramvay'], AMP = ['#ffd76a', '#ff5a5a', '#6fe07a', '#6fb8ff'], sus = (tip, l, f) => Object.fromEntries(l.map(t => [`ust-${tip}-${t}`, f(t)]));
/** Neon kenar; rengi engelin nasıl geçileceğini de söyler: yeşil zıpla, pembe kay, sarı ikisi, turuncu geçilmez */
export const ustNeon = sus('neon', Object.keys(TUR).filter(t => t !== 'kurye'), t => o => { const { en, y0, y1, boy, gec, egik, ust, genis } = TUR[t], w = genis ? en : min(en, 1) + .03, e = .035; if (egik) { for (const s of [-1, 1]) o.neon([[s * w, .1, .02], [s * w, y1 + .12, -boy]], GECIS.rampa, .05); return; } const c = GECIS[ust ? 'dur' : gec], a = y0 + .02, b = gec === 'kay' ? y0 + .78 : y1 + .03; o.neon([[-w, a, .05], [-w, b, .05], [w, b, .05], [w, a, .05], [-w, a, .05]], c, e); if (ust) { for (const s of [-1, 1]) o.neon([[s * w, b, .05], [s * w, b, -boy - .03]], c, e); o.neon([[-w, b, -boy - .03], [w, b, -boy - .03]], c, e); } });
/** Kenara dizilen küçük şeyler: ampul, çiçek, fener */
export const ustDizi = (tip, ara, f) => sus(tip, KUTULU, t => o => { const { en, y1, boy } = TUR[t], w = en + .02, n = Math.round(w * 2 / ara); for (let i = 0; i <= n; i++) f(o, -w + i * w * 2 / n, y1, .04, i); for (const s of [-1, 1]) for (let i = 1; i * .5 < boy; i++) f(o, s * w, y1, -i * .5, i); });
export const ustAmpul = ustDizi('ampul', .24, (o, x, y, z, i) => { yesil(o, x, y + .02, z, .085, i % 2 ? '#2c7a4b' : '#24693f'); o.kr(x, y - .06, z + (z > 0 ? .05 : 0), .055, AMP[i % 4], L.isik, 1, 1.15, 1, 6); });
/** Oyuncak küpün düğmeleri */
export const ustKup = sus('kup', KUTULU, t => o => { const { en, y1, boy } = TUR[t], n = max(1, Math.round(boy / .62)); for (let i = 0; i < 4; i++) for (let j = 0; j < n; j++) o.s(-en + en * 2 * (i + .5) / 4, y1 - .04, -boy * (j + .5) / n, .15, .13, ['#ff6f61', '#ffcf3d', '#5fc3e8', '#8fd27a'][(i + j) % 4], L.parlak, .15, 12); });
