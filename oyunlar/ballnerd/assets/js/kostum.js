// Nerdy'nin üstündeki parçalar: şapka, gözlük, bıyık, boyun, sırt ve ayakkabı örgüleri. Beden nerdy3b.js'te, seçenekler karakter.js'te.
import { M, V, Orgu, dogrusal } from './gl.js?v=23';
export const BX = .3, BY = .33, BZ = .19;
const { sin, cos, abs, PI } = Math, KIL = '#33200f';
/** Yassı yumurta: normalleri de doğru */
const yumurta = (o, a, b, c, n = 16, k = 10) => o.izgara(k, n, (s, t) => { const f = s * PI, g = t * PI * 2, q = [sin(f) * cos(g), cos(f), sin(f) * sin(g)]; return [[q[0] * a, q[1] * b, q[2] * c], [q[0] / a, q[1] / b, q[2] / c], [t, s]]; });
/** Bedenin yatay kesiti (yuvarlak köşeli dikdörtgen) boyunca nokta */
const cevre = (a, pay, us = 5) => { const c = cos(a), d = sin(a), q = (abs(c / (BX + pay)) ** us + abs(d / (BZ + pay)) ** us) ** (-1 / us); return [c * q, d * q]; };

/* ---------- gözlük ---------- */
/** Camın kenarı: göz ortasına göre nokta. Hem çerçeve hem yüz dokusundaki göz akı bunu izler */
export function camYolu(tur, a) {
  const c = cos(a), s = sin(a); if (tur === 'kare') { const q = (abs(c) ** 5 + abs(s) ** 5) ** -.2 * .094; return [c * q, s * q]; }
  if (tur === 'yildiz') { const m = ((a - PI / 2) / (PI / 5) % 2 + 2) % 2, q = .142 - .06 * (m < 1 ? m : 2 - m); return [c * q, s * q]; }
  if (tur === 'kalp') { const t = PI / 2 - a; return [16 * sin(t) ** 3 * .0079, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) * .0079 + .012]; } return [c * .098, s * .098];
}
export function gozlukOr(o, g = {}) {
  const tek = g.tur === 'tek'; o.renk(g.renk || '#15161a', g.metal ? 3 : 4);
  for (const s of [-1, 1]) { if (tek && s < 0) continue; o.yer(M.tasi(s * .117, .075, BZ + .012)); if (!g.tur || g.tur === 'yuvarlak' || tek) o.halka(.098, tek ? .011 : .0125, 34, 10); else o.boru(Array.from({ length: 61 }, (_, i) => [...camYolu(g.tur, i / 60 * PI * 2), 0]), .0125, 8); o.yer(); if (!tek) o.boru([[s * .213, .085, BZ + .008], [s * (BX - .012), .09, BZ * .72], [s * (BX + .008), .085, .0], [s * (BX + .004), .06, -.06]], .0085, 7); }
  if (tek) o.boru([[.2, .03, BZ + .014], [.235, -.03, BZ + .004], [.24, -.1, BZ], [.19, -.16, BZ + .008]], .005, 6); else o.boru([[-.024, .085, BZ + .016], [0, .097, BZ + .02], [.024, .085, BZ + .016]], .0085, 7); o.yer();
}
/* ---------- yüz ---------- */
export function yuzOr(o, tur) {
  o.renk(KIL, 9); if (tur === 'biyik') for (const s of [-1, 1]) o.boru([[0, -.028, BZ + .012], [s * .035, -.036, BZ + .02], [s * .075, -.034, BZ + .018], [s * .108, -.014, BZ + .014], [s * .117, .008, BZ + .012], [s * .104, .016, BZ + .012]], [.013, .017, .013, .008, .005, .002], 9);
  else if (tur === 'pala') for (const s of [-1, 1]) o.boru([[0, -.024, BZ + .012], [s * .04, -.032, BZ + .022], [s * .085, -.048, BZ + .016], [s * .112, -.078, BZ + .008]], [.022, .027, .021, .006], 10);
  else if (tur === 'sakal') { for (const s of [-1, 1]) o.boru([[s * .05, -.07, BZ + .004], [s * .034, -.098, BZ + .01], [0, -.106, BZ + .012]], [.006, .012, .013], 8); yumurta(o.yer(M.tasi(0, -.142, BZ + .03)), .027, .052, .022).yer(); }
}
/* ---------- boyun ---------- */
export function boyunOr(o, b) {
  const m = b.metal ? 3 : 9, z = BZ + .014; o.renk(b.renk || '#e23b2e', m);
  if (b.tur === 'papyon') { for (const s of [-1, 1]) o.yer(M.zincir(M.tasi(s * .042, -.135, z), M.dz(s * PI / 2))).torna([[.0, -.045], [.012, -.038], [.036, .03], [.034, .038], [0, .036]], 12); o.yer(M.tasi(0, -.135, z + .004)).kure(.018, 12, 8); }
  else if (b.tur === 'kravat') { yumurta(o.yer(M.tasi(0, -.13, z)), .024, .02, .014); const a = dogrusal(b.renk), k = a.map(v => v * .45 + .3 * v ** .5 * .4); o.yer().izgara(18, 2, (u, w) => { const e = u < .82 ? .015 + .024 * (u / .82) : .039 * (1 - u) / .18; return [[(w - .5) * 2 * e, -.143 - u * .165, z - .003 + .006 * (1 - abs(w - .5) * 2)], [(w - .5) * .8, 0, 1], [w, u], [...(Math.floor(u * 9) % 3 === 1 ? k : a), m]]; }); }
  else if (b.tur === 'atki') { const iki = dogrusal(b.iki), bir = dogrusal(b.renk), N = 14; for (let i = 0; i < N; i++) o.renk(i % 2 ? iki : bir, 0).boru(Array.from({ length: 6 }, (_, j) => { const [x, y] = cevre((i + j / 5) / N * PI * 2 + .2, .012); return [x, -.118 + .012 * sin((i + j / 5) / N * PI * 4), y]; }), .034, 9); o.renk(bir, 0).izgara(12, 3, (u, w) => [[.075 + (w - .5) * .078 + u * .02, -.125 - u * .2, BZ + .05 + .012 * sin(u * 5) - u * .02], [(w - .5) * .5, .1, 1], [w, u], [...(Math.floor(u * 6) % 2 ? iki : bir), 0]]); yumurta(o.renk(bir, 0).yer(M.tasi(.075, -.122, BZ + .045)), .05, .04, .034); }
  else if (b.tur === 'madalya') { for (const s of [-1, 1]) o.boru([[s * .13, -.112, BZ + .006], [s * .07, -.16, z], [0, -.21, z + .004]], .0085, 6); o.renk('#ffc42e', 3).yer(M.zincir(M.tasi(0, -.236, z + .006), M.dx(PI / 2))).torna([[0, .006], [.036, .006], [.04, .012], [.047, .01], [.047, -.008], [0, -.008]], 28); o.renk('#fff2c4', 3).yer(M.tasi(0, -.236, z + .015)).kure(.013, 12, 8); }
  o.yer();
}
/* ---------- şapka ---------- */
export function sapkaOr(o, r) {
  const t = BY - .012, k = r.sapkaRenk || '#1b1c22', s = r.serit || '#e23b2e', y = (...p) => o.yer(M.zincir(M.tasi(.02, t, 0), M.dz(-.09), ...p));
  if (r.sapka === 'melon') { y(); o.renk(k, 9).torna([[0, .205], [.08, .195], [.14, .16], [.17, .1], [.172, .02], [.19, .006], [.245, .012], [.262, .03], [.255, .036], [.235, .02], [.17, .0]], 32).renk(s, 9).torna([[.1745, .055], [.1755, .052], [.1765, .018], [.175, .014]], 32); }
  else if (r.sapka === 'silindir') { y(); o.renk(k, 9).torna([[0, .3], [.16, .3], [.17, .29], [.155, .15], [.16, .02], [.24, .01], [.25, .02], [.24, .0], [.15, -.004]], 32).renk(s, 9).torna([[.158, .075], [.162, .07], [.166, .025], [.163, .02]], 32); }
  else if (r.sapka === 'bere') { y(M.dz(-.12)); o.renk(k, 9).torna([[0, .1], [.1, .096], [.2, .07], [.235, .035], [.21, .005], [.15, 0]], 30).torna([[0, .135], [.008, .13], [.012, .09]], 10); }
  else if (r.sapka === 'yun') { y(); o.renk(k, 9).torna([[0, .2], [.09, .185], [.165, .12], [.19, .05], [.19, .04]], 28).renk(s, 9).torna([[.19, .055], [.205, .05], [.207, .005], [.19, -.005]], 28).yer(M.tasi(0, t + .22, 0)).kure(.045, 16, 12); }
  else if (r.sapka === 'siperlik') { o.renk(k, 9).yer(M.tasi(0, t - .035, 0)).torna([[.2, .05], [.31, .045], [.312, .005], [.2, 0]], 30).renk(s, 4).izgara(4, 14, (u, w) => { const a = Math.PI * (.12 + .76 * w), q = .29 + u * .15; return [[cos(a) * q * 1.02, .02 - u * .035, sin(a) * q * .95 - .06], [0, 1, .2]]; }); }
  else if (r.sapka === 'tac') { y(); o.renk('#ffc42e', 3).torna([[.15, 0], [.172, 0], [.178, .07], [.158, .07]], 30); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; o.yer(M.zincir(M.tasi(.02, t, 0), M.dz(-.09), M.dy(-a), M.tasi(.166, .07, 0))).renk('#ffc42e', 3).torna([[.034, -.005], [.004, .075]], 8).renk(i % 2 ? s : '#ffffff', 4).kure(.0, 4, 4).yer(M.zincir(M.tasi(.02, t, 0), M.dz(-.09), M.dy(-a), M.tasi(.166, .15, 0))).kure(.015, 10, 8); } }
  else if (r.sapka === 'bant') { o.renk(s, 9).yer(M.tasi(0, .215, 0)).izgara(1, 48, (u, w) => { const a = w * Math.PI * 2, [x, z] = cevre(a, .008); return [[x, u * .055, z], [cos(a), 0, sin(a)]]; }); }
  else if (r.sapka === 'parti') { y(); o.renk(k, 9).torna([[0, .3], [.02, .27], [.13, .0], [.125, -.005]], 24).renk(s, 9); for (let i = 0; i < 3; i++) o.torna([[.118 - i * .036, .03 + i * .08], [.106 - i * .036, .058 + i * .08]], 24); o.yer(M.tasi(.05, t + .3, 0)).kure(.032, 14, 10); }
  else if (r.sapka === 'kep') { o.renk(k, 9).yer(M.tasi(0, t - .02, 0)).torna([[0, .15], [.1, .14], [.19, .09], [.225, .02], [.225, 0]], 30).renk(s, 9).izgara(3, 12, (u, w) => { const a = Math.PI * (.14 + .72 * w), q = .2 + u * .17; return [[cos(a) * q * .95, .02 + .012 * sin(w * Math.PI) - u * .02, sin(a) * q], [0, 1, .15]]; }); }
  else if (r.sapka === 'sekiz') { o.renk('#101114', 4).yer(M.tasi(.03, t + .1, 0)).kure(.13, 30, 20).renk('#f7f1e2', 4).izgara(5, 24, (u, w) => { const f = u * .52, g = w * Math.PI * 2, n = [sin(f) * cos(g), sin(f) * sin(g), cos(f)]; return [V.kat(n, .1312), n]; }).renk('#101114', 0).yer(M.tasi(.03, t + .1, 0)); for (const q of [1, -1]) o.yer(M.tasi(.03, t + .1 + q * .021, .131)).halka(q > 0 ? .0165 : .0205, .0062, 20, 8); }
  else if (r.sapka === 'kovboy') { y(); o.renk(k, 9).izgara(6, 40, (u, w) => { const a = w * PI * 2, c = cos(a), d = sin(a), q = .15 + u * .165, h = u ** 1.4; return [[c * q * (1 - .12 * h), .012 + .12 * h * c * c, d * q * .92], [-c * h * abs(c) * 1.1, 1, 0]]; }).torna([[0, .162], [.05, .168], [.1, .186], [.135, .176], [.15, .11], [.165, .02], [.16, .008]], 30).renk(s, 9).torna([[.1595, .07], [.165, .065], [.1705, .03], [.166, .024]], 30); }
  else if (r.sapka === 'kulaklik') { o.renk(k, 4).yer().boru(Array.from({ length: 25 }, (_, i) => { const a = PI * i / 24, q = (abs(cos(a) / (BX + .035)) ** 4 + abs(sin(a) / .3) ** 4) ** -.25; return [cos(a) * q, .075 + sin(a) * q, 0]; }), .021, 10); for (const s2 of [-1, 1]) o.yer(M.zincir(M.tasi(s2 * (BX + .002), .06, 0), M.dz(-s2 * PI / 2))).renk('#2a2c34', 0).torna([[.05, 0], [.094, .004], [.098, .02], [.09, .03]], 26).renk(k, 4).torna([[.09, .028], [.092, .05], [.075, .064], [0, .066]], 26).renk(s, 5).torna([[.056, .067], [.05, .07], [.044, .067]], 24); }
  else if (r.sapka === 'sef') { y(); o.renk(k, 0).torna([[0, .275], [.09, .272], [.165, .245], [.2, .2], [.19, .15], [.16, .115], [.152, .1]], 30).renk(s, 0).torna([[.15, .108], [.158, .104], [.16, .006], [.152, -.002]], 30); }
  else if (r.sapka === 'buyucu') { y(); o.renk(k, 9).torna([[0, .4], [.012, .385], [.05, .27], [.1, .13], [.146, .02], [.15, .012], [.275, .006], [.28, -.002], [.15, -.004]], 30).renk(s, 9).torna([[.139, .058], [.146, .054], [.155, .018], [.15, .012]], 30); for (const [a, h] of [[1.2, .12], [2.3, .17], [1.75, .25], [4.4, .12], [5.3, .19], [3.4, .22]]) { const q = .1 + (.13 - h) * .4; o.renk(s, 5).yer(M.zincir(M.tasi(.02, t, 0), M.dz(-.09), M.tasi(cos(a) * q, h, sin(a) * q))).kure(.0125, 8, 6); } }
  o.yer();
}
/* ---------- sırt: omuz hizasındaki menteşeden sallanır, noktalar bedenin ortasına göredir ---------- */
export const MENTESE = [0, .12, -BZ];
function askilar(o, renk) { for (const s of [-1, 1]) o.renk(renk, 9).yer().boru([[-1.15, .13], [-.95, .135], [-.75, .135], [-.55, .13], [-.35, .12], [-.12, .09], [.05, .03], [0, -.05], [-.2, -.11], [-.45, -.145], [-.7, -.16], [-.95, -.165], [-1.15, -.165]].map(([a, y]) => { const [x, z] = cevre(a, .009); return [s * x, y, z]; }), .0135, 8); }
export function sirtOr(s) {
  if (!s?.tur) return null; const o = new Orgu(), z = -BZ, a = dogrusal(s.renk), b = dogrusal(s.iki);
  if (s.tur === 'pelerin') { const f = (u, w) => [(w - .5) * (.5 + .2 * u), .13 - .68 * u, z - .018 - .11 * u ** 1.4 - .022 * cos(w * PI * 6) * u]; o.izgara(14, 30, (u, w) => { const e = .02, p = f(u, w), n = V.cap(V.cik(f(Math.min(1, u + e), w), f(Math.max(0, u - e), w)), V.cik(f(u, w + e), f(u, w - e))); return [p, V.bir(n), [w, u], [...(u > .93 || w < .03 || w > .97 ? b : a), 0]]; }); o.renk(s.iki, 9).boru(Array.from({ length: 9 }, (_, i) => [(i / 8 - .5) * .5, .13, z - .012]), .013, 8); for (const k of [-1, 1]) { const y = (a, h) => { const [x, d] = cevre(a, .007); return [k * x, h, d]; }, u = y(.62, .062); o.renk(s.iki, 9).boru([y(-1, .13), y(-.8, .13), y(-.6, .127), y(-.4, .12), y(-.2, .11), y(0, .1), y(.2, .088), y(.42, .073), u], .009, 7).yer(M.tasi(...u)).kure(.021, 12, 8).yer(); } }
  else if (s.tur === 'canta') { o.renk(s.renk, 9).yer(M.tasi(0, -.03, z - .072)).kutu(.17, .19, .072, .05, 4).renk(s.iki, 9).yer(M.tasi(0, -.095, z - .146)).kutu(.115, .075, .022, .02, 3).renk(s.renk, 9).yer(M.tasi(0, .165, z - .06)).halka(.036, .009, 20, 8).renk('#ffffff', 4).yer(M.tasi(0, .06, z - .147)).kure(.026, 14, 10).yer(); askilar(o, s.iki); }
  else if (s.tur === 'kilif') { const p = [-.23, -.37, z - .055], q = [.24, .43, z - .055], n = t => V.ara(p, q, t); o.renk(s.renk, 9).boru([n(0), n(.01), n(.5), n(.98), n(1)], [.03, .047, .047, .04, .026], 14).yer(M.tasi(...p)).kure(.03, 12, 8).yer(M.tasi(...q)).kure(.026, 12, 8).yer(); for (const t of [.08, .5, .9]) o.renk(s.iki, 9).boru([n(t - .012), n(t + .012)], .05 - (t > .8 ? .006 : 0), 14); askilar(o, s.renk); }
  else if (s.tur === 'kabuk') { const k = a.map(v => v * .34); o.izgara(16, 44, (u, w) => { const f = u * PI / 2, g = w * PI * 2, n = [sin(f) * cos(g), sin(f) * sin(g), -cos(f)], x = n[0] * .262, y = n[1] * .285, d = abs(((w * 6 + .5) % 1) - .5) / 6 * PI * 2 * sin(f), ic = abs(sin(f) - .46); return [[x, y - .01, z + .01 + n[2] * .13], [n[0] / .262, n[1] / .285, n[2] / .13], [w, u], [...(ic < .035 || sin(f) > .46 && d < .045 ? k : a), 4]]; }); o.renk(s.iki, 9).boru(Array.from({ length: 41 }, (_, i) => { const g = i / 40 * PI * 2; return [cos(g) * .268, sin(g) * .291 - .01, z]; }), .024, 9); }
  else if (s.tur === 'kanat') for (const k of [-1, 1]) for (const [aci, u, en] of [[1.02, .34, .058], [.62, .37, .062], [.24, .32, .056], [-.12, .25, .048], [-.42, .17, .038]]) { o.renk(aci > .3 ? s.renk : s.iki, 9).yer(M.zincir(M.tasi(k * .08, .06, z - .045 - aci * .012), M.dy(k * .32), M.dz(k * aci), M.tasi(k * u * .55, 0, 0))); yumurta(o, u * .55, en, .02, 18, 12); }
  else if (s.tur === 'roket') { for (const k of [-1, 1]) o.yer(M.tasi(k * .1, 0, z - .085)).renk(s.renk, 3).torna([[.058, .1], [.066, .06], [.068, -.12], [.05, -.16], [.03, -.165]], 24).renk(s.iki, 4).torna([[0, .2], [.018, .19], [.042, .145], [.059, .098]], 24).renk('#2a2c34', 9).torna([[.03, -.16], [.05, -.2], [.044, -.2]], 20).renk('#ff9a1f', 5).torna([[.036, -.196], [.03, -.25], [0, -.35]], 16).renk('#fff3b0', 5).torna([[.02, -.196], [.014, -.23], [0, -.275]], 12); o.renk(s.iki, 4).yer(M.tasi(0, .02, z - .07)).kutu(.05, .05, .03, .015, 3); askilar(o, '#2a2c34'); }
  o.yer(); return o;
}
/* ---------- ayakkabı: ortası bileğin altında, y ekseni yukarı, +z burun ---------- */
export function ayakOr(p, renk = '#14151a') {
  const o = new Orgu(), t = p?.tur || 'duz', c = p?.renk || renk, i = p?.iki || '#ffffff', m = p?.metal ? 3 : 4;
  if (t === 'duz') yumurta(o.renk(c, m), .07, .043, .105);
  else if (t === 'spor') { yumurta(o.renk(c, 9).yer(M.tasi(0, .008, 0)), .07, .05, .106); yumurta(o.renk(i, 9).yer(M.tasi(0, -.024, .002)), .078, .019, .116); for (const z of [.018, .044, .07]) o.renk(i, 9).yer().boru([[-.04, .046 - z * .35, z], [0, .06 - z * .3, z + .004], [.04, .046 - z * .35, z]], .0055, 6); }
  else if (t === 'cizme') { yumurta(o.renk(c, 4), .068, .046, .108); o.yer(M.tasi(0, 0, -.022)).torna([[.057, .2], [.054, .1], [.055, .0]], 20).renk(i, 9).torna([[.05, .206], [.061, .204], [.0625, .178], [.057, .172]], 20); yumurta(o.yer(M.tasi(0, -.03, .002)), .073, .013, .112); }
  else if (t === 'tavsan') { yumurta(o.renk(c, 0).yer(M.tasi(0, .012, .004)), .08, .056, .118); for (const s of [-1, 1]) { yumurta(o.renk(c, 0).yer(M.zincir(M.tasi(s * .032, .085, .03), M.dz(-s * .22), M.dx(-.35))), .019, .062, .012); yumurta(o.renk(i, 0).yer(M.zincir(M.tasi(s * .033, .086, .039), M.dz(-s * .22), M.dx(-.35))), .01, .046, .008); o.renk('#15161a', 4).yer(M.tasi(s * .03, .045, .098)).kure(.0085, 8, 6); } o.renk(i, 4).yer(M.tasi(0, .028, .118)).kure(.01, 8, 6); }
  else if (t === 'paten') { yumurta(o.renk(c, 9).yer(M.tasi(0, .03, 0)), .062, .04, .1); o.yer(M.tasi(0, .03, -.022)).torna([[.052, .1], [.05, .04], [.052, 0]], 18).renk(i, 9).torna([[.047, .104], [.056, .102], [.057, .086]], 18).yer(M.tasi(0, -.004, 0)).kutu(.05, .007, .09, .004, 2); for (const z of [-.058, .058]) for (const s of [-1, 1]) o.renk(i, 4).yer(M.zincir(M.tasi(s * .042, -.022, z), M.dz(PI / 2))).torna([[0, .014], [.02, .014], [.024, .008], [.024, -.008], [.02, -.014], [0, -.014]], 16); }
  return o.yer();
}
/* ---------- yelek deseni: tuvalde (x, y, w, h) dikdörtgenine; n: birim boyu ---------- */
export function desenCiz(c, d, x, y, w, h, arka) {
  if (!d?.desen) return; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = c.fillStyle = d.iki; c.lineCap = 'round'; const u = w / 384;
  if (d.desen === 'cizgi') { c.globalAlpha = .75; c.lineWidth = 3 * u; for (let i = 0; i <= 16; i++) { c.beginPath(); c.moveTo(x + i * 24 * u, y); c.lineTo(x + i * 24 * u, y + h); c.stroke(); } }
  else if (d.desen === 'ekose') { c.globalAlpha = .5; for (let i = 0; i < 9; i++) c.fillRect(x + (i * 48 - 6) * u, y, 24 * u, h); for (let i = 0; i < 4; i++) c.fillRect(x, y + (i * 44 + 8) * u, w, 22 * u); c.globalAlpha = .7; c.fillStyle = '#ffd34d'; for (let i = 0; i < 9; i++) c.fillRect(x + (i * 48 + 28) * u, y, 3 * u, h); for (let i = 0; i < 4; i++) c.fillRect(x, y + (i * 44 + 38) * u, w, 3 * u); }
  else if (d.desen === 'puan') { for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(x + (i * 46 + (j % 2) * 23 + 6) * u, y + (j * 36 + 18) * u, 9 * u, 0, 7); c.fill(); } }
  else if (d.desen === 'dikis') { c.lineWidth = 3 * u; c.setLineDash([9 * u, 8 * u]); for (const s of [-1, 1]) { c.strokeRect(x + w / 2 + (s * 122 - 38) * u, y + 52 * u, 76 * u, 58 * u); } c.beginPath(); c.moveTo(x, y + 12 * u); c.lineTo(x + w, y + 12 * u); c.stroke(); }
  else if (d.desen === 'forma') { c.fillRect(x, y + 6 * u, w, 7 * u); const px = arka ? x + w / 2 : x + w / 2 + 118 * u, r = arka ? 52 : 34; c.beginPath(); c.arc(px, y + (arka ? 74 : 62) * u, r * u, 0, 7); c.fill(); c.fillStyle = '#14151a'; c.font = `900 ${(arka ? 82 : 52) * u}px Unbounded, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('8', px, y + (arka ? 78 : 65) * u); }
  else if (d.desen === 'pirilti') { let s = 7; const q = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 130; i++) { c.globalAlpha = .25 + q() * .75; c.beginPath(); c.arc(x + q() * w, y + q() * h, (2 + q() * 4) * u, 0, 7); c.fill(); } }
  c.restore();
}
