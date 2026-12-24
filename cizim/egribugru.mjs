// Eğri Büğrü: krom Cıva'nın kahkaha aynaları evi. Önek: eg-
// Yerdeki karalama ile Cıva'nın karnındaki kedi AYNI çizimdir: kedinin y'si yarıçapa, x'i açıya gider (silindir anamorfoz).
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, poly, star, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';

const r = rng(23);
const SIYAH = '#101418', GUMUS = '#C9D3DC', KIR = '#FF3D2E', SARI = '#FFC400', KREM = '#F5F1E6';
const KADIFE = '#D62B26', CELIK = '#5C6B78', ALTIN = '#E9A713';

// ---------- eğri araçları ----------
/** Noktalardan geçen yumuşak eğri (Catmull-Rom), sık örneklenmiş */
const kiv = (p, kapali = true, k = 12) => { const N = p.length, al = i => kapali ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))], o = []; for (let i = 0; i < (kapali ? N : N - 1); i++) { const [a, b, c, d] = [al(i - 1), al(i), al(i + 1), al(i + 2)]; for (let j = 0; j < k; j++) { const t = j / k; o.push([0, 1].map(e => .5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3))); } } if (!kapali) o.push(p.at(-1)); return o; };
const elips = (x, y, a, b, k = 40) => Array.from({ length: k }, (_, i) => [x + Math.cos(i / k * 2 * Math.PI) * a, y + Math.sin(i / k * 2 * Math.PI) * b]);
/** Düz kenarları sık böl ki bükülünce kırılmasın */
const sik = (p, m, kapali = true) => p.flatMap((a, i) => { if (!kapali && i === p.length - 1) return [a]; const b = p[(i + 1) % p.length], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / m)); return Array.from({ length: k }, (_, j) => [a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); });
/** Fazla noktaları at (Douglas-Peucker) */
const sade = (a, tol, kapali = true) => {
  const git = (i, j) => { let m = 0, k = -1; const [x1, y1] = a[i], [x2, y2] = a[j % a.length], L = Math.hypot(x2 - x1, y2 - y1); for (let t = i + 1; t < j; t++) { const [x, y] = a[t], d = L < 1e-3 ? Math.hypot(x - x1, y - y1) : Math.abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / L; if (d > m) { m = d; k = t; } } return m > tol ? [...git(i, k), ...git(k, j)] : [a[i]]; };
  if (a.length < 4) return a; if (!kapali) return [...git(0, a.length - 1), a.at(-1)];
  let u = 0, e = 0; a.forEach((p, i) => { const d = Math.hypot(p[0] - a[0][0], p[1] - a[0][1]); if (d > e) { e = d; u = i; } });
  return [...git(0, u), ...git(u, a.length)];
};
const kis = v => String(v / 10).replace(/^(-?)0\./, '$1.');
/** Keskin köşelerin iki yanına nokta koy: yumuşatma köşeyi en çok kr birim yuvarlar */
const kose = (a, kapali, kr) => a.flatMap((v, i) => {
  const N = a.length; if (!kapali && (i === 0 || i === N - 1)) return [v];
  const u = a[(i + N - 1) % N], w = a[(i + 1) % N], A = [u[0] - v[0], u[1] - v[1]], B = [w[0] - v[0], w[1] - v[1]], la = Math.hypot(...A), lb = Math.hypot(...B);
  if ((A[0] * B[0] + A[1] * B[1]) / (la * lb || 1) < -.4) return [v];
  return [...(la > kr * 2.2 ? [[v[0] + A[0] / la * kr, v[1] + A[1] / la * kr]] : []), v, ...(lb > kr * 2.2 ? [[v[0] + B[0] / lb * kr, v[1] + B[1] / lb * kr]] : [])];
});
/** Kısa ve pürüzsüz yazım: kenar ortalarından geçen ikinci derece eğri. Denetim noktası bir öncekinin yansıması olduğundan köşe başına yalnız iki sayı ("t") yeter */
const yol = (a, kapali = true, kr = 1.4) => {
  const p = kose(a, kapali, kr).map(q => [q[0] * 10, q[1] * 10]), N = p.length, R = q => q.map(Math.round);
  const yaz = (h, ...l) => l.reduce((s, q) => s + (s === h || q[0] < 0 ? '' : ' ') + kis(q[0]) + (q[1] < 0 ? '' : ' ') + kis(q[1]), h), fark = (b, c) => [b[0] - c[0], b[1] - c[1]];
  if (N < 3) return yaz('M', R(p[0])) + yaz('l', fark(R(p[1]), R(p[0])));
  const ilk = kapali ? 0 : 1, son = kapali ? N - 1 : N - 2, bas0 = kapali ? R([(p[N - 1][0] + p[0][0]) / 2, (p[N - 1][1] + p[0][1]) / 2]) : R(p[0]);
  let nk = bas0, c = R(p[ilk]), d = yaz('M', bas0);
  for (let i = ilk; i <= son; i++) { const m = i === son ? (kapali ? bas0 : R(p[N - 1])) : R([(c[0] + p[i + 1][0]) / 2, (c[1] + p[i + 1][1]) / 2]); d += i === ilk ? yaz('q', fark(c, nk), fark(m, nk)) : yaz('t', fark(m, nk)); c = [2 * m[0] - c[0], 2 * m[1] - c[1]]; nk = m; }
  return d.replace(/(?:t[^a-z]*){2,}/g, s => 't' + s.split('t').slice(1).reduce((x, y) => x + (y[0] === '-' ? '' : ' ') + y)) + (kapali ? 'z' : '');
};
/** Bir şekil listesini istenen bükmeyle çiz. Şekil: { p, d: dolgu, c: çizgi rengi, w: kalınlık, a: açık uçlu } */
const ciz = (l, f = p => p, { tol = .3, kal = 1, ek = '' } = {}) => l.map(s => { const d = yol(sade(sik(s.p, 5, !s.a).map(f), tol, !s.a), !s.a); return `<path d="${d}" fill="${s.d || 'none'}"${s.c ? ` stroke="${s.c}" stroke-width="${n(s.w * kal)}"` : ''}${s.o ? ` opacity="${s.o}"` : ''}${ek}/>`; }).join('');

// ---------- KEDİ: x -100..100, y 0 (patiler) .. 200 (kulak ucu) ----------
const ayna = p => p.map(([x, y]) => [-x, y]).reverse();
const kulak = [[-54, 138], [-60, 198], [-14, 164]], icKulak = [[-48, 150], [-52, 182], [-27, 162]];
const KEDI = [
  { p: kiv([[34, 14], [66, 6], [88, 26], [86, 58], [70, 72]], false), a: 1, c: SIYAH, w: 21 }, { p: kiv([[34, 14], [66, 6], [88, 26], [86, 58], [70, 72]], false), a: 1, c: SARI, w: 11 },
  { p: kiv([[-44, 3], [0, 0], [44, 3], [52, 34], [34, 84], [0, 96], [-34, 84], [-52, 34]]), d: SARI, c: SIYAH, w: 5 },
  { p: kiv([[-20, 6], [0, 4], [20, 6], [24, 34], [0, 62], [-24, 34]]), d: KREM },
  { p: [[-16, 4], [-16, 24]], a: 1, c: SIYAH, w: 4 }, { p: [[16, 4], [16, 24]], a: 1, c: SIYAH, w: 4 }, { p: [[0, 4], [0, 32]], a: 1, c: SIYAH, w: 4 },
  { p: kulak, d: SARI, c: SIYAH, w: 5 }, { p: ayna(kulak), d: SARI, c: SIYAH, w: 5 }, { p: icKulak, d: KIR }, { p: ayna(icKulak), d: KIR },
  { p: elips(0, 124, 62, 46), d: SARI, c: SIYAH, w: 5 },
  { p: kiv([[-38, 80], [0, 70], [38, 80]], false), a: 1, c: KIR, w: 9 }, { p: elips(0, 66, 8, 8, 16), d: KREM, c: SIYAH, w: 3 },
  ...[[-14, 158, -11, 142], [0, 162, 0, 142], [14, 158, 11, 142]].map(([a, b, c, d]) => ({ p: [[a, b], [c, d]], a: 1, c: SIYAH, w: 5 })),
  { p: elips(-26, 126, 11, 15, 24), d: SIYAH }, { p: elips(26, 126, 11, 15, 24), d: SIYAH }, { p: elips(-29, 131, 4, 5, 12), d: '#fff' }, { p: elips(23, 131, 4, 5, 12), d: '#fff' },
  { p: [[-7, 111], [7, 111], [0, 103]], d: KIR, c: KIR, w: 2 }, { p: kiv([[-16, 98], [-8, 93], [0, 102], [8, 93], [16, 98]], false), a: 1, c: SIYAH, w: 4 },
  ...[-1, 1].flatMap(s => [[114, 122], [106, 106], [98, 90]].map(([a, b]) => ({ p: [[s * 46, a], [s * 94, b]], a: 1, c: SIYAH, w: 3 }))),
];
/** Kâğıttaki kareli kılavuz: karında kare, yerde yelpaze */
const IZGARA = [...[-100, -50, 0, 50, 100].map(x => ({ p: [[x, 0], [x, 200]], a: 1, c: '#6FA3C7', w: 2 })), ...[0, 50, 100, 150, 200].map(y => ({ p: [[-100, y], [100, y]], a: 1, c: '#6FA3C7', w: 2 }))];

// ---------- zemin izdüşümü: Cıva (0, ZC) noktasında durur ----------
const ZC = 1380, KAGIT = 262;
const yere = ([X, Z]) => [800 + X * 1400 / Z, 400 + 658000 / Z];
/** Silindir anamorfoz: kedinin x'i açı, y'si yarıçap olur */
const anamorfoz = ([x, y]) => { const a = x / 100 * 1.72, R = 86 + y / 200 * 164; return yere([R * Math.sin(a), ZC - R * Math.cos(a)]); };
// karnındaki yansıma: silindirin üstüne sarılı düz resim
const karin = ([x, y]) => { const a = x / 100 * 1.02; return [800 + Math.sin(a) * 82, 826 - y * .74 + Math.cos(a) * 7 - 4]; };

// ---------- CIVA'nın gövde ölçüleri ----------
const GX = 800, UST = 488, ALT = 848, YG = 110;
const HAP = 'M690 598A110 110 0 0 1 910 598V738A110 110 0 0 1 690 738Z';
const hapNokta = [...Array.from({ length: 25 }, (_, i) => [800 - 110 * Math.cos(i / 24 * Math.PI), 598 - 110 * Math.sin(i / 24 * Math.PI)]), ...Array.from({ length: 25 }, (_, i) => [800 + 110 * Math.cos(i / 24 * Math.PI), 738 + 110 * Math.sin(i / 24 * Math.PI)])];
const BIYIK = 'M800 616C786 602 764 606 752 620C742 632 728 630 726 616C716 634 734 650 754 644C774 640 788 634 800 624C812 634 826 640 846 644C866 650 884 634 874 616C872 630 858 632 848 620C836 606 814 602 800 616Z';
const biyikNokta = kiv([[800, 616], [776, 607], [752, 620], [738, 629], [726, 616], [730, 640], [754, 644], [800, 625], [846, 644], [870, 640], [874, 616], [862, 629], [848, 620], [824, 607]]);

// ---------- aynadaki yansımalar: aynı kukla, üç ayrı bükme ----------
const KUKLA = [
  { p: [[766, 836], [764, 880]], a: 1, c: CELIK, w: 13 }, { p: [[834, 836], [836, 880]], a: 1, c: CELIK, w: 13 },
  { p: kiv([[738, 890], [742, 874], [764, 868], [782, 878], [782, 890]]), d: SIYAH }, { p: kiv([[818, 890], [818, 878], [836, 868], [858, 874], [862, 890]]), d: SIYAH },
  { p: hapNokta, d: 'url(#eg-krom)', c: CELIK, w: 3 },
  { p: [[691, 668], ...kiv([[691, 668], [800, 684], [909, 668]], false), ...hapNokta.slice(25)], d: 'url(#eg-yer)' }, { p: kiv([[692, 666], [800, 682], [908, 666]], false), a: 1, c: SIYAH, w: 7 },
  { p: [...hapNokta.slice(18, 34), [840, 830], [872, 740], [872, 600], [850, 520]], d: '#1b2733', o: .35 },
  { p: kiv([[712, 640], [710, 590], [734, 540]], false), a: 1, c: '#fff', w: 12 },
  { p: elips(800, 712 + 22, 28, 22), d: SARI, c: SIYAH, w: 4 }, { p: kiv([[774, 776], [780, 822], [820, 822], [826, 776], [800, 752]]), d: SARI, c: SIYAH, w: 4 }, { p: [[774, 726], [772, 696], [794, 712]], d: SARI, c: SIYAH, w: 4 }, { p: [[826, 726], [828, 696], [806, 712]], d: SARI, c: SIYAH, w: 4 }, { p: elips(789, 733, 4, 6, 14), d: SIYAH }, { p: elips(811, 733, 4, 6, 14), d: SIYAH },
  { p: biyikNokta, d: SIYAH }, { p: kiv([[784, 644], [800, 652], [816, 644]], false), a: 1, c: SIYAH, w: 5 },
];
const KKOL = [{ p: kiv([[706, 690], [674, 712], [660, 752]], false), a: 1, c: CELIK, w: 20 }, { p: kiv([[706, 690], [674, 712], [660, 752]], false), a: 1, c: GUMUS, w: 11 }, { p: elips(657, 762, 17, 18), d: '#fff' }];
const KSAPKA = [
  { p: kiv([[894, 700], [934, 664], [936, 590], [902, 528]], false), a: 1, c: CELIK, w: 20 }, { p: kiv([[894, 700], [934, 664], [936, 590], [902, 528]], false), a: 1, c: GUMUS, w: 11 },
  { p: kiv([[734, 506], [736, 452], [760, 418], [800, 410], [840, 418], [864, 452], [866, 506], [800, 512]]), d: '#1C232B' }, { p: kiv([[752, 470], [760, 438], [784, 424]], false), a: 1, c: '#6b7a88', w: 7 },
  { p: [[734, 482], [866, 482], [867, 506], [733, 506]], d: KIR }, { p: kiv([[692, 494], [720, 508], [800, 514], [880, 508], [908, 494], [904, 512], [860, 524], [800, 528], [740, 524], [696, 512]]), d: '#1C232B' }, { p: elips(896, 520, 16, 15), d: '#fff' },
];
const KGOZ = x => [{ p: elips(x, 574, 33, 33), d: '#fff', c: SIYAH, w: 5 }], KBEBEK = x => [{ p: elips(x, 574, 19, 19, 28), d: SIYAH }, { p: elips(x - 7, 566, 7, 7, 14), d: '#fff' }];
const kukla = (f, kal, gz = 3, kol = KKOL) => ciz([...kol, ...KUKLA], f, { kal, tol: .4 }) + ciz([...KGOZ(761), ...KGOZ(839)], f, { kal }) + g(ciz([...KBEBEK(761), ...KBEBEK(839)], f), `class="goz" data-r="${gz}"`) + ciz(KSAPKA, f, { kal, tol: .4 });
const ara = (t, l) => { for (let i = 1; i < l.length; i++) if (t <= l[i][0] || i === l.length - 1) { const [a, b] = [l[i - 1], l[i]], k = (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * k; } };
const F_YASSI = ([x, y]) => { const t = (y - 410) / 480, s = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, t * .96)))); return [455 + (x - 800) * (.56 + .5 * s * s), 736 - (1 - t) * 272 + (x - 800) ** 2 * .0011 * (t - .5)]; };
const F_UZUN = ([x, y]) => { const t = (y - 410) / 480; return [800 + (x - 800) * (.86 - .3 * Math.sin(Math.PI * Math.min(1, t * 1.15))), ara(y, [[405, 118], [512, 186], [540, 214], [660, 408], [900, 820]])]; };
const F_DALGA = ([x, y]) => { const Y = 286 + (y - 410) * .95; return [1145 + (x - 800) * .74 + 25 * Math.sin(Y / 31), Y + 7 * Math.sin((x - 800) / 36)]; };

// ---------- ayna çerçeveleri ----------
const aynaSekil = (cx, y0, y1, hw, kay) => { const N = 64, k = t => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 9)), 1 / 4), so = [], sa = []; for (let i = 0; i <= N; i++) { const t = .5 - .5 * Math.cos(i / N * Math.PI), y = y0 + (y1 - y0) * t; so.push([cx + kay(t) - hw(t) * k(t), y]); sa.push([cx + kay(t) + hw(t) * k(t), y]); } return [...so.slice(0, -1), ...sa.reverse().slice(0, -1)]; };
const AYNA = [
  aynaSekil(455, 132, 768, t => 104 + 32 * Math.sin(Math.PI * t) ** 2, () => 0),
  aynaSekil(800, 78, 776, t => 150 - 22 * Math.sin(Math.PI * t) ** 2, () => 0),
  aynaSekil(1145, 132, 768, () => 112, t => 15 * Math.sin(t * Math.PI * 3)),
];
/** Çevre boyunca eşit aralıklı noktalar (ampuller) */
const diz = (p, adim) => { const L = p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), T = L.reduce((a, b) => a + b), k = Math.round(T / adim / 3) * 3, o = []; let i = 0, u = 0; for (let j = 0; j < k; j++) { const h = j * T / k; while (u + L[i] < h) u += L[i++]; const f = (h - u) / L[i], a = p[i], b = p[(i + 1) % p.length]; o.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } return o; };
const AMPUL = AYNA.map(a => diz(a, 43)), nokta = l => l.map(([x, y]) => `M${Math.round(x)} ${Math.round(y)}h.1`).join('');
const FAZ = [0, 1, 2].map(k => nokta(AMPUL.flatMap(a => a.filter((_, i) => i % 3 === k))));

// ---------- tanımlar ----------
const defs = lin('eg-duvar', [[0, '#12171d'], [1, '#2a3441']]) + lin('eg-cam', [[0, '#6E1224'], [.5, '#C5342F'], [1, '#7A1626']]) + lin('eg-kadife', [[0, '#7d1018'], [.12, KADIFE], [.22, '#8c141b'], [.36, '#E8392F'], [.48, '#8c141b'], [.62, KADIFE], [.74, '#7d1018'], [.88, '#E8392F'], [1, '#7d1018']], 'h')
  + lin('eg-krom', [[0, '#ffffff'], [.12, '#F2F7FA'], [.3, '#C3D0DB'], [.42, '#93A5B4'], [.52, '#6B7B89'], [1, '#6B7B89']]) + lin('eg-yer', [[0, '#8A7C6A'], [.1, '#F5F1E6'], [.7, '#FFFDF6'], [1, '#B9C6D1']])
  + lin('eg-yan', [[0, '#0d141b', .85], [.05, '#0d141b', .5], [.09, '#ffffff', .7], [.15, '#ffffff', .55], [.24, '#ffffff', 0], [.7, '#0d141b', 0], [.86, '#0d141b', .5], [.92, '#0d141b', .7], [.95, '#ffffff', .65], [.985, '#ffffff', .4], [1, '#0d141b', .7]], 'h')
  + lin('eg-kromH', [[0, '#3a4652'], [.18, '#ffffff'], [.4, '#A9B8C4'], [.62, '#46535f'], [.8, '#DCE5EB'], [1, '#56636f']], 'h') + lin('eg-kromV', [[0, '#ffffff'], [.3, '#D5DFE6'], [.46, '#8A9AA7'], [.5, '#222b34'], [.56, '#A08F78'], [.72, '#F5F1E6'], [1, '#7f8e9a']])
  + rad('eg-top', [[0, '#ffffff'], [.35, '#D5DFE6'], [.7, '#7b8b98'], [1, '#2a343e']], .36, .28, .75) + lin('eg-sapka', [[0, '#3b4651'], [.4, '#1C232B'], [1, '#0c1013']])
  + lin('eg-huzme', [[0, '#FFF3C4', .5], [.25, '#FFF3C4', .16], [.8, '#FFF3C4', .1], [1, '#FFF3C4', 0]]) + rad('eg-hale', [[0, '#FFE58A', .85], [.4, '#FFC400', .25], [1, '#FFC400', 0]]) + rad('eg-isik', [[0, '#FFF6D8', .6], [.6, '#FFF6D8', .22], [1, '#FFF6D8', 0]]) + rad('eg-kose', [[.52, '#05070a', 0], [1, '#05070a', .62]], .5, .5, .74)
  + rad('eg-yesil', [[0, '#8CFFB0', .75], [.6, '#2fd67a', .25], [1, '#2fd67a', 0]]) + lin('eg-parilti', [[0, '#fff', 0], [.5, '#fff', .85], [1, '#fff', 0]], 'h') + lin('eg-altin', [[0, '#FFE48A'], [.5, SARI], [1, '#B97708']])
  + clip('eg-hap', `<path d="${HAP}"/>`) + AYNA.map((a, i) => clip('eg-c' + i, `<path d="${yol(sade(a, .4))}"/>`)).join('') + clip('eg-kc', `<circle r="54"/>`)
  + `<pattern id="eg-kagit" width="150" height="160" patternUnits="userSpaceOnUse"><path d="M0 0Q26 40 0 80T0 160H75Q101 120 75 80T75 0Z" fill="#3a4757" opacity=".42"/><path d="${star(112, 40, 11)}${star(38, 122, 8)}" fill="${SARI}" opacity=".3"/></pattern>`;

const css = `
.eg-a0{animation:eg-yan 1.5s steps(1) infinite}
.eg-a1{animation:eg-yan 1.5s steps(1) -1s infinite}
.eg-a2{animation:eg-yan 1.5s steps(1) -.5s infinite}
.eg-e0{animation:eg-esne0 4.4s ease-in-out infinite alternate;transform-origin:455px 740px}
.eg-e1{animation:eg-esne1 5.2s ease-in-out infinite alternate;transform-origin:800px 110px}
.eg-e2{animation:eg-esne2 3.8s ease-in-out infinite alternate;transform-origin:1145px 740px}
.eg-kay{animation:eg-kay 4.8s ease-in-out infinite}
.eg-nefes{animation:eg-nefes 3.4s ease-in-out infinite;transform-origin:800px 892px}
.eg-kirp{animation:eg-kirp 4.9s infinite}
.eg-kol{animation:eg-kol 4s ease-in-out infinite alternate;transform-origin:704px 700px}
.eg-selam{animation:eg-dur 6s ease-in-out infinite;transform-origin:898px 700px}
.eg-sarkac{animation:eg-sarkac 1.6s ease-in-out infinite alternate;transform-origin:246px 420px}
.eg-buhar{animation:eg-buhar 4s ease-out infinite}
.eg-tabela{animation:eg-tabela 5s ease-in-out infinite alternate;transform-origin:1376px 96px}
.eg-toz{animation:eg-toz 9s linear infinite}
.eg-huz{animation:eg-huz 5s ease-in-out infinite alternate}
.eg-bebe{transform-origin:800px 500px}
.zil .eg-selam{animation:eg-selam 1.5s cubic-bezier(.3,1.3,.5,1) infinite}
.zil .eg-nefes{animation:eg-zipla .75s ease-in-out infinite}
.zil .eg-bebe{animation:eg-bebe .5s ease-in-out infinite}
.zil .eg-a0,.zil .eg-a1,.zil .eg-a2{animation-duration:.75s}
.zil .eg-a1{animation-delay:-.5s}
.zil .eg-a2{animation-delay:-.25s}
.zil .eg-e0,.zil .eg-e1,.zil .eg-e2{animation-duration:.6s}
@keyframes eg-yan{0%{opacity:1}34%{opacity:.12}100%{opacity:.12}}
@keyframes eg-esne0{from{transform:scale(.97,1.05)}to{transform:scale(1.05,.95)}}
@keyframes eg-esne1{from{transform:scaleY(.985)}to{transform:scale(.97,1.03)}}
@keyframes eg-esne2{from{transform:skewX(-2.5deg)}to{transform:skewX(2.5deg) scaleY(1.03)}}
@keyframes eg-kay{0%,40%{transform:translateX(-190px)}80%,100%{transform:translateX(330px)}}
@keyframes eg-nefes{50%{transform:scale(1.018,.98)}}
@keyframes eg-zipla{50%{transform:translateY(-10px) scale(.985,1.02)}}
@keyframes eg-kirp{0%,93%,100%{transform:translateY(0)}96.5%{transform:translateY(68px)}}
@keyframes eg-kol{from{transform:rotate(-2deg)}to{transform:rotate(4deg)}}
@keyframes eg-dur{0%,80%,100%{transform:rotate(0)}88%{transform:rotate(2.5deg)}}
@keyframes eg-selam{0%,100%{transform:rotate(0) scale(1)}30%,75%{transform:rotate(27deg) scale(1.2)}52%{transform:rotate(33deg) scale(1.23)}}
@keyframes eg-bebe{50%{transform:scale(.9,1.16)}}
@keyframes eg-sarkac{from{transform:rotate(-13deg)}to{transform:rotate(13deg)}}
@keyframes eg-buhar{0%{transform:translate(0,16px) scale(.7);opacity:0}30%{opacity:.8}100%{transform:translate(12px,-46px) scale(1.15);opacity:0}}
@keyframes eg-tabela{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes eg-toz{0%{transform:translate(0,0);opacity:0}20%,70%{opacity:.8}100%{transform:translate(-50px,-140px);opacity:0}}
@keyframes eg-huz{from{opacity:.75}to{opacity:1}}
@media(prefers-reduced-motion:reduce){[class^=eg-]{animation:none!important}}`;

// ================= SAHNE =================
let body = rect(0, 0, 1600, 820, 0, 'url(#eg-duvar)') + rect(0, 0, 1600, 820, 0, 'url(#eg-kagit)');
body += rect(0, 744, 1600, 58, 0, '#0c1014') + rect(0, 740, 1600, 9, 0, ALTIN) + rect(0, 740, 1600, 3, 0, '#FFE48A');

// ---------- damalı zemin: kareler Cıva'nın çevresinden kaçar ----------
{ const K = 116, it = ([X, Z]) => { const dx = X, dz = Z - ZC, d = Math.hypot(dx, dz) || 1, R = KAGIT + 6, k = Math.sqrt(1 + R * R / (d * d)), a = .62 * Math.exp(-(d * k - R) / 190), c = Math.cos(a), s = Math.sin(a); return yere([(dx * c - dz * s) * k, ZC + (dx * s + dz * c) * k]); };
  let d = ''; for (let i = -9; i < 9; i++) for (let j = -4; j < 4; j++) { if ((i + j) & 1) continue; const x = i * K, z = ZC + j * K + 20; const p = sik([[x, z], [x + K, z], [x + K, z + K], [x, z + K]], 14).filter(([a, b]) => b > 720).map(it); if (p.some(q => q[1] > 796 && q[1] < 1060 && q[0] > -60 && q[0] < 1660) && p.every(q => q[1] < 1900 && q[1] > 400)) d += yol(sade(p, .5)); }
  body += clipli('eg-zc', rect(0, 798, 1600, 210, 0, KREM) + path(d, '#1A2028')) + rect(0, 798, 1600, 14, 0, '#000', 'opacity=".3"'); }
function clipli(id, ic) { return `<clipPath id="${id}"><path d="M0 798H1600V1000H0Z"/></clipPath><g clip-path="url(#${id})">${ic}</g>`; }

// ---------- ışıklı aynalar ----------
AYNA.forEach((a, i) => { const d = yol(sade(a, .4)), cx = [455, 800, 1145][i], y1 = [768, 776, 768][i];
  body += slab(cx - 118, y1 + 8, 236, 26, 10, '#7A4A0C') + path(d, 'none', 'stroke="#05070a" stroke-width="64" opacity=".45" transform="translate(9 12)"') + path(d, '#5E1020', 'stroke="#7A4A0C" stroke-width="58"') + path(d, 'none', `stroke="${ALTIN}" stroke-width="50"`) + path(d, 'none', 'stroke="#B8161C" stroke-width="36"') + path(d, 'none', 'stroke="#7A4A0C" stroke-width="10"')
    + g(path(d, 'url(#eg-cam)') + [
      ell(455, 420, 90, 230, '#FF6A4A', 'opacity=".28"') + ell(455, 740, 84, 10, '#000', 'opacity=".35"') + g(kukla(F_YASSI, .72, 3), 'class="eg-e0"'),
      ell(800, 260, 84, 220, '#FF6A4A', 'opacity=".32"') + g(kukla(F_UZUN, .86, 4, []), 'class="eg-e1"'),
      ell(1145, 420, 90, 240, '#FF6A4A', 'opacity=".28"') + ell(1118, 744, 70, 10, '#000', 'opacity=".35"') + g(kukla(F_DALGA, .78, 3), 'class="eg-e2"')][i]
      + path(`M${cx - 150} 420L${cx + 10} 90H${cx + 62}L${cx - 150} 540ZM${cx - 150} 590L${cx + 92} 90H${cx + 108}L${cx - 150} 626Z`, '#fff', 'opacity=".13"') + path(d, 'none', 'stroke="#2b0610" stroke-width="16" opacity=".5"'), `clip-path="url(#eg-c${i})"`); });
// ampuller: üç faz, sırayla yanar
body += line(nokta(AMPUL.flat()), '#5a1a10', 23) + line(nokta(AMPUL.flat()), '#C98A2A', 17) + FAZ.map((d, i) => g(line(d, '#FFC400', 40, 'opacity=".22"') + line(d, '#FFD95A', 27, 'opacity=".45"') + line(d, '#FFFBE0', 17), `class="eg-a${i}"`)).join('');

// ---------- eğri duvar saati ----------
{ const f = ([x, y]) => [246 + x + 17 * Math.sin(y / 52), 250 + y], S = (p, d, c, w) => ({ p, d, c, w });
  const kasa = [[-46, 40], [-30, 8], [0, -18], [30, 8], [46, 40], [46, 128], [34, 146], [34, 262], [0, 292], [-34, 262], [-34, 146], [-46, 128]];
  body += ciz([S(kasa, '#000')], p => { const q = f(p); return [q[0] + 8, q[1] + 10]; }, { ek: ' opacity=".35"' }) + ciz([S(kasa, '#8A4A1E', '#5A2C10', 6), S(kasa.map(([x, y]) => [x * .84, y * .97 + 3]), '#B0662C'), S([[-24, 152], [24, 152], [24, 256], [0, 274], [-24, 256]], '#2a1208')], f)
    + g(line('M246 420L262 494', SARI, 5) + circ(263, 498, 14, 'url(#eg-altin)') + circ(259, 494, 4, '#fff', 'opacity=".8"'), 'class="eg-sarkac"')
    + ciz([S(elips(0, 78, 40, 42), SARI), S(elips(0, 78, 34, 36), KREM), ...Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return { p: [[Math.sin(a) * 27, 78 - Math.cos(a) * 29], [Math.sin(a) * 31, 78 - Math.cos(a) * 33]], a: 1, c: SIYAH, w: i % 3 ? 3 : 5 }; }), { p: kiv([[0, 78], [6, 66], [-2, 58], [4, 48]], false), a: 1, c: SIYAH, w: 5 }, { p: kiv([[0, 78], [10, 74], [14, 84], [22, 82]], false), a: 1, c: SIYAH, w: 5 }, S(elips(0, 78, 5, 5, 12), KIR), S([[-9, 8], [0, -4], [9, 8], [0, 20]], SARI)], f); }

// ---------- kadife perdeler ----------
const perde = `M-20 60H236C232 220 214 400 128 556C190 640 190 730 178 838Q150 850 120 838Q90 850 60 838Q30 850 -20 838Z`;
const yanPerde = path(perde, '#000', 'opacity=".35" transform="translate(12 6)"') + path(perde, 'url(#eg-kadife)') + path('M232 60C226 230 200 400 118 556L98 550C176 400 196 230 200 60ZM150 60C146 240 128 400 78 548L62 544C104 400 116 240 118 60Z', '#5e0b13', 'opacity=".5"') + path('M196 60C190 240 166 404 92 552L86 550C156 404 178 240 182 60ZM98 60C96 240 84 400 46 542L40 540C74 400 82 240 84 60Z', '#FF7A62', 'opacity=".6"') + path('M126 566C166 640 166 740 156 842L140 844C146 740 142 640 100 566ZM84 566C104 650 104 740 98 844L82 843C84 740 82 650 62 566Z', '#5e0b13', 'opacity=".5"')
  + path('M-20 526Q70 566 140 536L146 564Q70 598 -20 560Z', 'url(#eg-altin)') + line('M-20 532Q70 571 138 542', '#FFF3C4', 3, 'opacity=".8"') + path('M112 560q16 34 8 74h-26q-2 -44 -2 -72Z', ALTIN) + circ(106, 562, 15, SARI) + circ(102, 557, 4, '#fff', 'opacity=".8"') + line('M99 590v42M107 590v42M115 590v42', '#9a6208', 2.5) + line('M-20 834Q30 846 60 834Q90 846 120 834Q150 846 176 834', SARI, 7);
body += g(yanPerde) + g(yanPerde, 'transform="translate(1600 0) scale(-1 1)"');

// ---------- tabela: düz çizgi yasak ----------
body += g(line('M1346 90L1338 196M1406 90L1416 188', '#8896a3', 3.5) + path('M1312 200Q1376 178 1440 190Q1450 250 1438 312Q1376 306 1318 322Q1304 262 1312 200Z', '#000', 'opacity=".35" transform="translate(7 9)"') + path('M1312 200Q1376 178 1440 190Q1450 250 1438 312Q1376 306 1318 322Q1304 262 1312 200Z', KIR) + path('M1321 208Q1376 188 1432 199Q1440 250 1429 303Q1376 298 1326 312Q1314 260 1321 208Z', KREM)
  + text(1376, 230, 25, SIYAH, 'DÜZ', 'transform="rotate(-6 1376 230)"') + line('M1336 246L1416 240', SIYAH, 6) + line('M1348 230L1404 256', KIR, 5) + text(1377, 274, 21, SIYAH, 'ÇİZGİ', 'transform="rotate(4 1377 274)"') + text(1376, 297, 21, KIR, 'YASAK!', 'transform="rotate(-5 1376 297)"'), 'class="eg-tabela"');

// ---------- üst perde ve sahne lambaları ----------
const DIL = 9, dg = 1600 / DIL;
body += path('M0 0H1600V72' + many(DIL, i => `Q${n(1600 - (i + .5) * dg)} 150 ${n(1600 - (i + 1) * dg)} 72`) + 'Z', '#000', 'opacity=".35" transform="translate(0 9)"');
body += many(DIL, i => { const x = i * dg; return path(`M${n(x)} 0H${n(x + dg)}V72Q${n(x + dg / 2)} 150 ${n(x)} 72Z`, i % 2 ? '#C4241F' : KADIFE) + path(`M${n(x + dg * .18)} 0H${n(x + dg * .3)}Q${n(x + dg * .34)} 70 ${n(x + dg * .42)} 110Q${n(x + dg * .24)} 106 ${n(x + dg * .16)} 92ZM${n(x + dg * .62)} 0H${n(x + dg * .74)}Q${n(x + dg * .78)} 60 ${n(x + dg * .72)} 102L${n(x + dg * .6)} 109Z`, '#7d1018', 'opacity=".55"') + path(`M${n(x + dg * .44)} 0h12q4 60 2 110h-10Z`, '#FF7A62', 'opacity=".5"'); })
  + line('M0 74' + many(DIL, i => `Q${n((i + .5) * dg)} 152 ${n((i + 1) * dg)} 74`), SARI, 9) + line('M0 84' + many(DIL, i => `Q${n((i + .5) * dg)} 162 ${n((i + 1) * dg)} 84`), '#C98208', 6, 'stroke-dasharray="1 9"') + many(DIL + 1, i => path(`M${n(i * dg - 9)} 70h18l5 34h-28Z`, ALTIN) + circ(i * dg, 70, 11, SARI));
const lamba = (x, y, a) => at(x, y, rect(-5, -60, 10, 50, 3, '#39434d') + path('M-30 -14Q0 -30 30 -14L38 48H-38Z', '#1C232B') + path('M-30 -14Q-18 -22 -10 -23L-14 48H-38Z', '#56636f') + ell(0, 48, 38, 11, '#FFF6D8') + ell(0, 48, 28, 7, '#fff'), { r: a });
body += path('M318 132L372 116L960 1000H560Z', 'url(#eg-huzme)', 'class="eg-huz"') + path('M1282 132L1228 116L640 1000H1040Z', 'url(#eg-huzme)', 'class="eg-huz" style="animation-delay:-2.5s"') + lamba(322, 82, -34) + lamba(1278, 82, 34);

// ---------- yere serili kâğıt ve çarpık karalama ----------
const halka = R => elips(0, ZC, R, R, 72).map(yere);
body += path(yol(halka(420)), 'url(#eg-isik)') + path(yol(halka(KAGIT + 4)), '#000', 'opacity=".4" transform="translate(5 8)"') + path(yol(halka(KAGIT)), '#D9CDB4', 'transform="translate(0 4)"') + path(yol(halka(KAGIT)), '#FFFDF5') + path(yol(halka(KAGIT - 7)), 'none', `stroke="${KIR}" stroke-width="3.5"`)
  + ciz(IZGARA, anamorfoz, { ek: ' opacity=".5"' }) + ciz(KEDI, anamorfoz, { tol: .25, kal: .84 });

// ---------- krom küre (sol) ve cıva damlaları ----------
body += shadow(330, 938, 74, 12, .4) + path('M294 936L306 906H354L366 936Z', 'url(#eg-altin)') + at(330, 862, circ(0, 0, 56, '#26303a') + circ(0, 0, 54, 'url(#eg-top)') + g(path('M-60 8Q0 26 60 8V60H-60Z', KREM) + path('M-50 12l14 4l-10 40h-20ZM-20 19h20v40h-26ZM20 18l16 -4l16 40h-22Z', '#1A2028') + line('M-58 7Q0 25 58 7', SIYAH, 6) + path('M-58 -30Q-46 -6 -50 4L-60 8ZM58 -30Q46 -6 50 4L60 8Z', KIR, 'opacity=".8"') + path('M-9 14q0 -34 9 -34t9 34Z', '#46535f') + rect(-8, -24, 16, 6, 3, SIYAH), 'clip-path="url(#eg-kc)"') + ell(-18, -30, 17, 10, '#fff', 'opacity=".9" transform="rotate(-32 -18 -30)"') + circ(12, -40, 4, '#fff', 'opacity=".9"') + path('M54 0A54 54 0 0 1 -20 50A62 62 0 0 0 54 0Z', '#0d141b', 'opacity=".45"'));
const civaDamla = (x, y, a) => shadow(x + 3, y + a * .4, a * 1.1, a * .3, .35) + ell(x, y, a, a * .5, '#3a4652') + ell(x, y - a * .05, a * .94, a * .43, 'url(#eg-kromV)') + ell(x - a * .35, y - a * .22, a * .25, a * .1, '#fff');
body += civaDamla(446, 962, 26) + civaDamla(496, 976, 12) + civaDamla(1130, 958, 20) + civaDamla(1172, 972, 9);

// ---------- krom çaydanlık, kıvrık bacaklı sehpa ----------
body += shadow(1334, 902, 104, 14, .42) + line('M1334 726C1296 770 1376 806 1334 852', '#5A2C10', 26) + line('M1334 726C1296 770 1376 806 1334 852', '#B0662C', 17) + line('M1330 730C1292 772 1370 806 1329 850', '#E09A58', 4) + line('M1334 846Q1300 858 1270 896M1334 846Q1368 858 1398 896M1334 846V890', '#5A2C10', 18) + line('M1334 846Q1300 858 1271 894M1334 846Q1368 858 1397 894M1334 846V888', '#B0662C', 10)
  + ell(1334, 724, 98, 20, '#5A2C10') + ell(1334, 716, 98, 20, '#B0662C') + ell(1334, 713, 88, 15, '#FFFDF5') + path('M1246 713a88 15 0 0 0 176 0q-14 26 -26 6q-14 28 -30 10q-14 24 -32 8q-16 20 -30 -2q-18 20 -30 -8q-16 14 -28 -14Z', '#FFFDF5');
body += g(line('M1346 556q-14 -16 0 -30t0 -30t4 -26', '#fff', 8, 'opacity=".7"'), 'class="eg-buhar"') + g(line('M1322 560q12 -16 0 -28t2 -28', '#fff', 7, 'opacity=".6"'), 'class="eg-buhar" style="animation-delay:-2s"');
body += ell(1334, 712, 62, 9, '#000', 'opacity=".25"') + line('M1382 612C1440 596 1446 676 1386 680', '#2a343e', 19) + line('M1382 612C1440 596 1446 676 1386 680', '#C9D3DC', 11) + line('M1392 610C1430 606 1434 656 1400 672', '#fff', 4)
  + path('M1288 668C1256 664 1252 628 1232 612L1246 602C1276 612 1280 640 1296 640Z', '#2a343e') + path('M1290 662C1262 658 1258 628 1238 612L1246 606C1272 616 1276 642 1296 646Z', 'url(#eg-kromH)') + ell(1239, 607, 9, 5, SIYAH, 'transform="rotate(38 1239 607)"')
  + path('M1276 660C1276 616 1302 594 1334 594C1366 594 1392 616 1392 660C1392 694 1372 712 1334 712C1296 712 1276 694 1276 660Z', '#2a343e') + path('M1279 660C1279 618 1304 597 1334 597C1364 597 1389 618 1389 660C1389 692 1370 709 1334 709C1298 709 1279 692 1279 660Z', 'url(#eg-kromV)') + path('M1281 652Q1334 668 1387 652', 'none', `stroke="${SIYAH}" stroke-width="5"`) + path('M1292 640Q1294 612 1318 604Q1302 620 1302 644Z', '#fff', 'opacity=".9"') + path('M1378 640Q1376 620 1362 608Q1370 624 1368 643Z', KIR, 'opacity=".7"') + path('M1318 674q16 6 32 0l-4 30q-12 4 -24 0Z', '#1A2028', 'opacity=".85"')
  + path('M1304 600Q1306 584 1334 584Q1362 584 1364 600Q1334 608 1304 600Z', 'url(#eg-kromH)', 'stroke="#2a343e" stroke-width="3"') + circ(1334, 576, 10, KIR) + circ(1331, 573, 3, '#fff', 'opacity=".9"');

// ================= CIVA =================
const kromKol = d => line(d, '#2a343e', 27) + line(d, '#8D9DAA', 21) + line(d, '#EEF4F8', 9, 'transform="translate(-3 -3)"');
const eldiven = (x, y, a, ayna = 1) => at(x, y, rect(-17, 10, 34, 15, 7, '#D8E2EA', `stroke="${SIYAH}" stroke-width="3.5"`) + path('M-20 10C-26 -8 -20 -26 -10 -26C-4 -34 6 -32 8 -25C18 -26 24 -12 20 10Q0 18 -20 10Z', '#fff', `stroke="${SIYAH}" stroke-width="4"`) + path('M18 6C28 6 34 -4 30 -14C24 -20 16 -10 14 -4Z', '#fff', `stroke="${SIYAH}" stroke-width="4"`) + line('M-8 -24L-7 -10M6 -23L4 -10', SIYAH, 3), { r: a, s: [ayna, 1] });
const sapka = path('M732 508C726 446 752 410 800 410C848 410 874 446 868 508Z', 'url(#eg-sapka)') + path('M748 480C746 448 762 426 788 422C770 438 764 456 766 482Z', '#8b9aa7', 'opacity=".75"') + path('M856 484C858 452 850 432 836 424C846 440 848 462 846 486Z', KIR, 'opacity=".4"') + path('M731 482Q800 498 869 482L869 508Q800 524 731 508Z', KIR) + path('M731 482Q800 498 869 482V488Q800 504 731 488Z', '#FF8A76') + path('M846 486l10 -3l14 24l-14 4Z', '#B8161C')
  + path('M684 492C688 480 706 484 716 496Q800 520 884 496C894 484 912 480 916 492C918 512 886 530 800 532C714 530 682 512 684 492Z', 'url(#eg-sapka)') + path('M690 494C692 486 704 490 713 500Q800 525 887 500C896 490 908 486 910 494Q894 512 800 515Q706 512 690 494Z', '#46525e') + line('M702 512Q750 526 812 526', '#8b9aa7', 3, 'opacity=".8"');
const goz = x => at(x, 574, circ(0, 0, 39, '#2a343e') + circ(0, 0, 36, 'url(#eg-kromV)') + circ(0, 0, 31.500, SIYAH) + circ(0, 0, 29.500, '#fff') + g(circ(0, 0, 19, '#1a2a38') + circ(0, 0, 12, '#000') + circ(-6, -7, 6.500, '#fff') + circ(6, 6, 3, '#fff', 'opacity=".9"'), 'class="goz" data-r="8"') + `<clipPath id="eg-g${x}"><circle r="30"/></clipPath>` + g(g(path('M-36 -98H36V-38Q0 -28 -36 -38Z', GUMUS, `stroke="${CELIK}" stroke-width="3"`), 'class="eg-kirp"'), `clip-path="url(#eg-g${x})"`));
// eğri büğrü kalem
const KALEM = kiv([[570, 904], [594, 852], [586, 800], [614, 752], [600, 700], [622, 652], [616, 606]], false, 14);
const kalemSerit = (a, b, w, kay = 0) => { const p = KALEM.slice(Math.round(a * (KALEM.length - 1)), Math.round(b * (KALEM.length - 1)) + 1), y = p.map((q, i) => { const u = p[Math.max(0, i - 1)], v = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [(v[1] - u[1]) / L, -(v[0] - u[0]) / L]; }), W = i => typeof w === 'function' ? w(i / (p.length - 1)) : w; return yol(sade([...p.map((q, i) => [q[0] + y[i][0] * (W(i) + kay), q[1] + y[i][1] * (W(i) + kay)]), ...p.map((q, i) => [q[0] - y[i][0] * (W(i) - kay), q[1] - y[i][1] * (W(i) - kay)]).reverse()], .25)); };
const kalem = path(kalemSerit(.13, .97, 17), '#7a4a00') + path(kalemSerit(.14, .86, 14), SARI) + path(kalemSerit(.14, .86, 5, 8), '#FFE48A') + path(kalemSerit(.14, .86, 4, -10), '#D58F00') + path(kalemSerit(0, .16, t => 1.5 + 14.500 * t), '#F0D2A0', `stroke="#7a4a00" stroke-width="3"`) + path(kalemSerit(0, .06, t => 1 + 6 * t), SIYAH) + path(kalemSerit(.86, .92, 14.500), 'url(#eg-kromH)') + path(kalemSerit(.92, .985, 14), '#FF7A8A') + path(kalemSerit(.92, .985, 4, 8), '#FFB3BC');

const bebe = at(800, 500, path('M-30 6C-34 -18 -12 -26 0 -52C12 -26 34 -18 30 6Q0 16 -30 6Z', '#2a343e') + path('M-27 5C-30 -16 -9 -25 0 -46C9 -25 30 -16 27 5Q0 13 -27 5Z', 'url(#eg-kromV)') + circ(-10, -10, 8.500, '#fff', `stroke="${SIYAH}" stroke-width="2.5"`) + circ(10, -10, 8.500, '#fff', `stroke="${SIYAH}" stroke-width="2.5"`) + circ(-9, -10, 4, SIYAH) + circ(11, -10, 4, SIYAH) + line('M-4 1Q0 5 4 1', SIYAH, 2.5), { s: 1.25 });

const bacak = s => { const x = 800 + s * 36; return kromKol(`M${x} 834V872`) + path(s < 0 ? 'M740 892C736 872 752 864 766 864H782Q788 880 786 892Z' : 'M860 892C864 872 848 864 834 864H818Q812 880 814 892Z', '#1C232B', `stroke="${SIYAH}" stroke-width="3"`) + rect(s < 0 ? 736 : 812, 887, 52, 9, 4, KIR) + line(s < 0 ? 'M750 874Q756 868 766 868' : 'M828 868Q838 868 846 873', '#8b9aa7', 3.5); };

const civa = g(bacak(-1) + bacak(1)
  // krom hap: gökyüzü, ufuk, yer
  + path(HAP, '#26303a', 'stroke="#26303a" stroke-width="7"') + g(rect(690, 488, 220, 362, 0, 'url(#eg-krom)')
    + path('M690 528Q740 560 720 672H690ZM910 528Q860 560 880 672H910Z', KIR, 'opacity=".55"') + path('M690 510Q700 560 700 672H690ZM910 510Q900 560 900 672H910Z', '#5e0b13', 'opacity=".6"')
    + line('M716 556h.1M726 540h.1M741 527h.1M884 556h.1M874 540h.1M859 527h.1', '#FFE27A', 7)
    + path('M690 664Q800 688 910 664V860H690Z', 'url(#eg-yer)') + path('M690 668Q712 676 730 678L716 700Q700 696 690 692ZM910 668Q888 676 870 678L884 700Q900 696 910 692ZM690 716Q700 720 708 721L704 748Q696 746 690 742ZM910 716Q900 720 892 721L896 748Q904 746 910 742Z', '#1A2028')
    + line('M688 663Q800 688 912 663', SIYAH, 9) + line('M688 655Q800 680 912 655', '#fff', 3, 'opacity=".7"')
    + path('M716 700Q800 716 884 700C892 760 886 806 866 832Q800 850 734 832C714 806 708 760 716 700Z', '#FFFDF5') + ciz(IZGARA, karin, { ek: ' opacity=".45"' }) + ciz(KEDI, karin, { tol: .2, kal: .72 })
    + rect(690, 488, 220, 362, 0, 'url(#eg-yan)') + path('M690 780Q740 850 800 850Q860 850 910 780V860H690Z', '#0d141b', 'opacity=".22"')
    + g(path('M690 480H740L700 860H650Z', 'url(#eg-parilti)', 'opacity=".75"'), 'class="eg-kay"'), 'clip-path="url(#eg-hap)"')
  // yüz
  + ell(728, 624, 15, 9, KIR, 'opacity=".5"') + ell(872, 624, 15, 9, KIR, 'opacity=".5"') + goz(761) + goz(839) + line('M784 640Q800 656 816 640', SIYAH, 6) + path(BIYIK, SIYAH) + line('M756 625Q774 614 790 620M844 625Q826 614 810 620', '#6b7a88', 3, 'opacity=".8"')
  + g(bebe, 'class="eg-bebe"')
  // sol kol ve kalem
  + g(kromKol('M704 700C676 700 654 716 626 748') + kalem + at(606, 756, path('M-26 -16C-30 -28 -14 -34 -4 -28C10 -32 24 -24 25 -8C28 10 18 22 2 22C-16 24 -28 10 -26 -16Z', '#fff', `stroke="${SIYAH}" stroke-width="4"`) + line('M-25 -12Q-8 -8 0 -13M-26 1Q-10 5 -2 0M-20 13Q-8 15 0 11', SIYAH, 3.2)), 'class="eg-kol"')
  // sağ kol şapkada
  + g(sapka + kromKol('M898 700C962 686 978 604 916 540') + eldiven(904, 520, -34, -1), 'class="eg-selam"'), 'class="eg-nefes"');
body += path(yol(elips(0, ZC, 96, 80, 40).map(yere)), '#000', 'opacity=".32"') + g(civa, 'class="kisi"');

// ışıkta tozlar, köşe karartması
body += many(12, i => circ(560 + r() * 480, 260 + r() * 520, 1.6 + r() * 2.4, '#FFF3C4', `class="eg-toz" style="animation-delay:-${n(r() * 9)}s"`)) + rect(0, 0, 1600, 1000, 0, 'url(#eg-kose)');

// ================= IŞIK KAPANINCA =================
let ortu = rect(0, 0, 1600, 1000, 0, '#04060d', 'opacity=".88"') + g(line(nokta(AMPUL.flat()), '#1b222b', 17) + line(nokta(AMPUL.flat().map(([x, y]) => [x - 3, y - 3])), '#5C6B78', 4), 'clip-path="url(#eg-ust)"');
// ortadaki aynada bambaşka biri (üst perdenin altında kalsın diye dilimli kırpma)
const bask = (d, x = '') => path(d, '#0c3320', x);
ortu += clip('eg-ust', `<path d="M0 90${many(DIL, i => `Q${n((i + .5) * dg)} 168 ${n((i + 1) * dg)} 90`)}V1000H0Z"/>`) + g(g(path(yol(sade(AYNA[1], .4)), '#06281a') + ell(800, 290, 190, 260, 'url(#eg-yesil)')
  + rect(716, 214, 168, 170, 50, '#0c3320', 'stroke="#2fd67a" stroke-width="3"') + bask('M738 222C738 184 764 168 800 168C836 168 862 184 862 222Z', 'stroke="#2fd67a" stroke-width="3"') + bask('M730 226Q800 206 870 226Q872 238 864 238Q800 222 736 238Q728 238 730 226Z') + rect(797, 146, 6, 26, 3, '#0c3320') + bask('M800 150C780 136 754 138 750 148C758 158 782 158 800 150ZM800 150C820 136 846 138 850 148C842 158 818 158 800 150Z') + path('M800 382C780 364 754 364 750 374V400C754 412 780 410 800 394C820 410 846 412 850 400V374C846 364 820 364 800 382Z', '#1f8a52', 'stroke="#8CFFB0" stroke-width="3"')
  + line('M880 330Q914 312 908 270', '#0c3320', 13) + circ(907, 258, 16, '#0c3320') + line('M897 248L892 236M907 244V230M917 248L923 237', '#0c3320', 8)
  + [762, 838].map(x => circ(x, 288, 36, '#0c3320') + `<circle cx="${x}" cy="288" r="33" fill="#D9FFE4" stroke="#8CFFB0" stroke-width="7"/>` + g(circ(x, 288, 15, '#0b2417') + circ(x - 5, 282, 5, '#fff'), 'class="goz" data-r="9"')).join('') + line('M795 284Q800 280 805 284', '#8CFFB0', 7) + line('M780 340Q800 356 820 340', '#8CFFB0', 6) + line('M718 250Q722 218 750 216', '#8CFFB0', 4, 'opacity=".7"'), 'clip-path="url(#eg-c1)"')
  + path(yol(sade(AYNA[1], .4)), 'none', 'stroke="#2fd67a" stroke-width="4" opacity=".7"'), 'clip-path="url(#eg-ust)"');
// yan aynalarda yalnız gözler kalır
const gozler = (f, k) => ciz([...KGOZ(761), ...KGOZ(839)].map(s => ({ ...s, c: 0, d: '#EAF1F6' })), f) + g(ciz([...KBEBEK(761), ...KBEBEK(839)], f), `class="goz" data-r="${k}"`);
ortu += g(gozler(F_YASSI, 3), 'opacity=".8"') + g(gozler(F_DALGA, 3), 'opacity=".8"');
// Cıva: karanlıkta kenarı parlayan krom
ortu += g(path(HAP, '#0b1117') + path('M700 600A100 100 0 0 1 800 498', 'none', 'stroke="#8CFFB0" stroke-width="5" opacity=".7"') + line('M900 600V738A100 100 0 0 1 840 830', '#5C6B78', 4, 'opacity=".7"') + path('M732 508C726 446 752 410 800 410C848 410 874 446 868 508Z', '#06090d') + path('M684 492C688 480 706 484 716 496Q800 520 884 496C894 484 912 480 916 492C918 512 886 530 800 532C714 530 682 512 684 492Z', '#06090d') + line('M736 480C738 440 760 414 800 414C840 414 862 440 864 480', '#8CFFB0', 4, 'opacity=".65"') + line('M690 500Q720 524 800 526T910 500', '#8CFFB0', 3, 'opacity=".4"')
  + [761, 839].map(x => at(x, 574, circ(0, 0, 31, '#fff') + g(circ(0, 0, 19, '#1a2a38') + circ(0, 0, 12, '#000') + circ(-6, -7, 6.5, '#fff'), 'class="goz" data-r="8"'))).join('') + path(BIYIK, '#34414d') + line('M898 700C962 686 978 604 916 540', '#0b1117', 27) + line('M906 688C952 676 962 606 912 552', '#5C6B78', 4) + at(904, 520, path('M-20 10C-26 -8 -20 -26 -10 -26C-4 -34 6 -32 8 -25C18 -26 24 -12 20 10Q0 18 -20 10Z', '#8C9BA8') + path('M18 6C28 6 34 -4 30 -14C24 -20 16 -10 14 -4Z', '#8C9BA8'), { r: -34, s: [-1, 1] }) + g(ciz(KEDI.filter(s => s.c === SIYAH).map(s => ({ ...s, d: 0, c: '#3d4c59' })), karin, { tol: .3, kal: .6 })), 'class="eg-nefes"');

const topla = b => `<g stroke-linecap="round" stroke-linejoin="round">${b.replaceAll(' stroke-linecap="round" stroke-linejoin="round"', '')}</g>`;
save('egribugru', { defs, css, body: topla(body), ortu: topla(ortu) });
