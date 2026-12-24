// Ebruli: salyangoz Kitre'nin sabah ışıklı ebru atölyesi. Önek: eb-
// Teknedeki, kabuktaki ve ipteki bütün desenler gerçek ebru gibi hesaplanır: her yeni damla öncekileri iter.
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, poly, star, lin, rad, clip, glow, shadow, mix, dark, lite, slab } from './lib.mjs';

const r = rng(41);
const LAC = '#1F2A5A', KIR = '#C8432B', SARI = '#F1B434', PET = '#2F7F79', KREM = '#F6EDDC';
const WOOD = '#A8683A', TEN = '#F8BE8E', TENG = '#D4855A', MAVI = '#4C78B8';
const TAU = Math.PI * 2;

// ---------- ebru motoru ----------
/** Uzun kenarları böl ki sonraki damlalar eğriyi kırmadan itsin */
const sik = (a, m) => a.filter((p, i) => { const q = a[(i + 1) % a.length]; return i % 2 || Math.hypot(q[0] - p[0], q[1] - p[1]) > m * .3; }).flatMap((p, i, a) => { const q = a[(i + 1) % a.length], k = Math.min(12, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / m)); return Array.from({ length: k }, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
const tekne = (ince = 7) => {
  return {
    l: [],
    /** Damla: p' = c + (p-c) * sqrt(1 + r²/|p-c|²) */
    damla(x, y, R, c, ad) {
      for (const s of this.l) s.p = sik(s.p.map(([a, b]) => { const dx = a - x, dy = b - y, k = Math.sqrt(1 + R * R / (dx * dx + dy * dy + .01)); return [x + dx * k, y + dy * k]; }), ince);
      this.l.push({ c, ad, p: Array.from({ length: 48 }, (_, i) => [x + Math.cos(i / 48 * TAU) * R, y + Math.sin(i / 48 * TAU) * R]) });
      return this;
    },
    /** Bütün yüzeyi bükme (tarak, biz, gelgit) */
    it(f) { for (const s of this.l) s.p = sik(sik(s.p, ince).map(f), ince); return this; },
  };
};
/** Tarak dişleri: her diş çizgisi boyayı kendi yönüne sürükler, etkisi uzaklıkla söner */
const tarak = (disler, A, son, eksen = 0) => p => { const q = [...p]; for (const [L, s] of disler) q[eksen] += s * A * Math.exp(-(((p[1 - eksen] - L) / son) ** 2)); return q; };
const disler = (a, b, ara, ayni = false) => Array.from({ length: Math.ceil((b - a) / ara) }, (_, i) => [a + i * ara, ayni || i % 2 ? 1 : -1]);
/** Dikdörtgene kırp (Sutherland-Hodgman) */
const kirp = (a, x0, y0, x1, y1) => [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]].reduce((pts, [e, v, s]) => {
  const ic = p => (p[e] - v) * s >= 0;
  return pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length], o = []; if (ic(p)) o.push(p); if (ic(p) !== ic(q)) { const t = (v - p[e]) / (q[e] - p[e]); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } return o; });
}, a);
/** Fazla noktaları at (Douglas-Peucker) */
const sade = (a, tol) => {
  const git = (i, j) => { let m = 0, k = -1; const [x1, y1] = a[i], [x2, y2] = a[j % a.length], L = Math.hypot(x2 - x1, y2 - y1) || 1e-6; for (let t = i + 1; t < j; t++) { const [x, y] = a[t], d = L < 1e-3 ? Math.hypot(x - x1, y - y1) : Math.abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / L; if (d > m) { m = d; k = t; } } return m > tol ? [...git(i, k), ...git(k, j)] : [a[i]]; };
  if (a.length < 4) return a;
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
const cok = (a, kapali = true, kr = 1.4, has = 1) => {
  const p = kose(a, kapali, kr).map(q => [q[0] * 10, q[1] * 10]), N = p.length, R = q => q.map(v => Math.round(v / has) * has);
  const yaz = (h, ...l) => l.reduce((s, q) => s + (s === h || q[0] < 0 ? '' : ' ') + kis(q[0]) + (q[1] < 0 ? '' : ' ') + kis(q[1]), h), fark = (b, c) => [b[0] - c[0], b[1] - c[1]];
  if (N < 3) return yaz('M', R(p[0])) + yaz('l', fark(R(p[1]), R(p[0])));
  const ilk = kapali ? 0 : 1, son = kapali ? N - 1 : N - 2, bas0 = kapali ? R([(p[N - 1][0] + p[0][0]) / 2, (p[N - 1][1] + p[0][1]) / 2]) : R(p[0]);
  let nk = bas0, c = R(p[ilk]), d = yaz('M', bas0);
  for (let i = ilk; i <= son; i++) { const m = i === son ? (kapali ? bas0 : R(p[N - 1])) : R([(c[0] + p[i + 1][0]) / 2, (c[1] + p[i + 1][1]) / 2]); d += i === ilk ? yaz('q', fark(c, nk), fark(m, nk)) : yaz('t', fark(m, nk)); c = [2 * m[0] - c[0], 2 * m[1] - c[1]]; nk = m; }
  return d.replace(/(?:t[^a-z]*){2,}/g, s => 't' + s.split('t').slice(1).reduce((x, y) => x + (y[0] === '-' ? '' : ' ') + y)) + (kapali ? 'z' : '');
};
const alan = a => Math.abs(a.reduce((t, p, i) => { const q = a[(i + 1) % a.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
/** Lekeleri çiz; aynı renkten art arda gelenler tek yolda birleşir */
const bas = (l, { kutu, harita = p => p, tol = .3, has = 5, renk = c => `fill="${c}"` }) => {
  const s = [];
  for (const { c, p } of l) { const k = kirp(p, ...kutu); if (k.length < 3) continue; const q = sade(k.map(harita), Math.min(tol, Math.sqrt(alan(k)) * .03)); if (q.length < 3 || alan(q) < 9) continue; const d = cok(q, true, 1.4, alan(q) < 500 ? 1 : has); if (s.length && s.at(-1)[0] === c) s.at(-1)[1] += d; else s.push([c, d]); }
  return s.map(([c, d]) => `<path ${renk(c)} d="${d}"/>`).join('');
};
const sec = (...l) => { let t = r() * l.reduce((a, x) => a + x[1], 0); for (const [c, w] of l) if ((t -= w) <= 0) return c; return l[0][0]; };

// ---------- dev tekne: gelgit zemin + beş iri leke ----------
const TW = 700, TH = 440, T = tekne(6);
// önce açık renkler damlar, sonra koyular: açıklar sıkışıp ince damarlara dönüşür
for (let i = 0; i < 88; i++) {
  const ilk = i < 38, son = i > 72;
  const x = -90 + r() * (TW + 180), y = -90 + r() * (TH + 180);
  if (!ilk && i % 5 < 3) T.damla(x, y, 13 + r() * 6, i % 2 ? KREM : SARI); // koyu lekenin çevresinde ince damar bırakır
  T.damla(x, y, ilk ? 24 + r() * 16 : son ? 16 + r() * 16 : 34 + r() * 24, ilk ? sec([KREM, 4], [SARI, 2], [MAVI, 2.5], [KIR, 1.5]) : son ? sec([KIR, 4], [SARI, 2], [LAC, 2], [MAVI, 2]) : sec([LAC, 5], [PET, 5], [KIR, 1.6], [MAVI, 1.4]));
  T.l = T.l.filter(s => s.p.some(p => p[0] > -140 && p[0] < TW + 140 && p[1] > -140 && p[1] < TH + 140));
}
T.it(tarak(disler(-60, TH + 60, 62), 42, 27)).it(tarak(disler(-60, TW + 60, 96), 24, 36, 1));
const HALKA = [ // x, y, sıralı damlalar: her yeni damla öncekini dışarı iter
  [122, 96, [[KREM, 26], [LAC, 34], [SARI, 30], [KREM, 18], [KIR, 46]]],
  [588, 108, [[KREM, 24], [KIR, 34], [KREM, 24], [LAC, 26], [SARI, 48]]],
  [88, 262, [[SARI, 28], [KREM, 26], [LAC, 26], [KREM, 18], [PET, 46]]],
  [606, 316, [[KREM, 28], [PET, 32], [SARI, 24], [KREM, 18], [LAC, 48]]],
  [330, 96, [[LAC, 30], [KREM, 30], [KIR, 26], [SARI, 18], [KREM, 46]]],
];
for (let k = 0; k < 5; k++) for (const [x, y, s] of HALKA) T.damla(x, y, s[k][1], s[k][0], k === 4 ? 'oz' : '');
for (let i = 0; i < 34; i++) { const x = r() * TW, y = r() * TH; if (HALKA.every(h => Math.hypot(h[0] - x, h[1] - y) > 96)) T.damla(x, y, 4 + r() * 9, sec([KREM, 3], [SARI, 3], [KIR, 3], [LAC, 1])); }
// tekne bize doğru eğik durur: üst kenar dar, alt kenar geniş
const CX = 800, UST = 628, ALT = 712, Y0 = 134, Y1 = 580;
const egik = ([x, y]) => { const w = 1 / (1 / UST - y / TH * (1 / UST - 1 / ALT)); return [CX + (x / TW - .5) * w, Y0 + (Y1 - Y0) * (w - UST) / (ALT - UST)]; };
const suDesen = bas(T.l, { kutu: [0, 0, TW, TH], harita: egik, tol: .9 });
const OZ = T.l.filter(s => s.ad === 'oz').map(s => egik([0, 1].map(e => s.p.reduce((a, p) => a + p[e], 0) / s.p.length)));

// ---------- kabuk: bülbül yuvası (ortadan burulmuş ebru) ----------
const SR = 172, K = tekne(5);
[KREM, LAC, SARI, KREM, KIR, KREM, PET, SARI, KIR, KREM, LAC, SARI, KREM, KIR, SARI, KREM].forEach((c, i) => K.damla(.5, .5, i < 6 ? 62 : 54 - i, c));
for (let i = 0; i < 9; i++) { const a = r() * TAU, d = 60 + r() * 95; K.damla(Math.cos(a) * d, Math.sin(a) * d, 9 + r() * 9, sec([LAC, 2], [KIR, 2], [PET, 2], [SARI, 1])); }
K.it(([x, y]) => { const d = Math.hypot(x, y) || .01, a = Math.atan2(y, x), D = d + Math.sin(a * 7) * 19 * Math.min(1, d / 60), b = a + 3.4 * Math.exp(-d / 74); return [Math.cos(b) * D, Math.sin(b) * D]; });
const KRENK = { [KREM]: 'eb-k1', [LAC]: 'eb-k2', [SARI]: 'eb-k3', [KIR]: 'eb-k4', [PET]: 'eb-k5' };
const kabukDesen = bas(K.l, { kutu: [-SR, -SR, SR, SR], tol: .9, renk: c => `class="${KRENK[c]}"` });

/** Kabuğun kat çizgisi: logaritmik sarmal */
const sarmal = (a0, a1, k1, k2) => { const f = (a, k) => { const q = SR * Math.exp(-.158 * a) * k; return [Math.cos(a + .55) * q, Math.sin(a + .55) * q]; }, N = 90, s = Array.from({ length: N + 1 }, (_, i) => a0 + (a1 - a0) * i / N); return cok(sade([...s.map(a => f(a, k1)), ...s.reverse().map(a => f(a, k2))], .25)); };

// ---------- kuruyan kâğıtlar ----------
const PW = 112, PH = 154;
const kagit = [
  (() => { const t = tekne(6); for (let i = 0; i < 26; i++) t.damla(r() * PW, r() * PH, 11 + r() * 11, sec([KIR, 4], [SARI, 3], [KREM, 3], [LAC, 1.6])); return t; })(),
  (() => { const t = tekne(5); for (let i = 0; i < 20; i++) t.damla(-10 + r() * 132, -10 + r() * 174, 14 + r() * 14, sec([PET, 4], [KREM, 3], [LAC, 2], [SARI, 2])); return t.it(tarak(disler(-10, 170, 22), 20, 7)); })(),
  (() => { const t = tekne(5); for (let i = 0; i < 18; i++) t.damla(-10 + r() * 132, -10 + r() * 174, 15 + r() * 14, sec([SARI, 4], [KREM, 3], [KIR, 2], [PET, 1.5])); return t.it(p => [p[0] + Math.sin(p[1] / 17) * 9, p[1] + Math.sin(p[0] / 14) * 15]); })(),
  (() => { const t = tekne(6); for (let i = 0; i < 16; i++) t.damla(r() * PW, r() * PH, 14 + r() * 12, sec([LAC, 4], [MAVI, 3], [PET, 2])); [[56, 42], [56, 112]].forEach(([x, y]) => [[KREM, 22], [KIR, 18], [KREM, 13], [SARI, 14]].forEach(([c, q]) => t.damla(x, y, q, c))); return t.it(([x, y]) => { const cy = y < 77 ? 42 : 112, d = Math.hypot(x - 56, y - cy), a = Math.atan2(y - cy, x - 56), k = d < 48 ? 1 + .2 * Math.sin(a * 5 + 1.6) * Math.sin(d / 48 * Math.PI) : 1; return [56 + (x - 56) * k, cy + (y - cy) * k]; }); })(),
].map(t => bas(t.l, { kutu: [0, 0, PW, PH], tol: .9, has: 10 }));

// ---------- tanımlar ----------
const linU = (id, y1, y2, st) => lin(id, st).replace('x1="0" y1="0" x2="0" y2="1"', `gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}"`);
const defs = lin('eb-duvar', [[0, '#F3D79A'], [.45, '#FAE9C2'], [1, '#F8DDA6']]) + lin('eb-zemin', [[0, '#B9743C'], [1, '#E0A05A']]) + lin('eb-tavan', [[0, '#E9C98B'], [1, '#FBEBC6']])
  + lin('eb-gok', [[0, '#8FC6DC'], [.5, '#DDEBDD'], [.8, '#FFE1A6'], [1, '#FFC98A']]) + lin('eb-gece', [[0, '#0b1240'], [1, '#2c3f86']]) + lin('eb-ahsap', [[0, lite(WOOD, .2)], [1, dark(WOOD, .16)]]) + lin('eb-ahsapH', [[0, dark(WOOD, .16)], [.4, lite(WOOD, .14)], [1, dark(WOOD, .2)]], 'h')
  + rad('eb-gun', [[0, '#FFF6D8', .95], [.4, '#FFE9A8', .5], [1, '#FFE9A8', 0]]) + lin('eb-huzme', [[0, '#FFF7DA', .62], [.7, '#FFF1C4', .16], [1, '#FFF1C4', 0]], 'd') + rad('eb-kose', [[.6, '#5b2a10', 0], [1, '#5b2a10', .3]], .5, .46, .74)
  + linU('eb-ten', 500, 912, [[0, '#FFDDB8'], [.4, TEN], [1, '#E79C6B']]) + rad('eb-hacim', [[0, '#fff', .55], [.35, '#fff', .08], [.62, '#3a1408', 0], [1, '#3a1408', .5]], .34, .26, .78)
  + lin('eb-su', [[0, '#04102e', .5], [1, '#04102e', 0]]) + rad('eb-fos', [[0, '#7CFFE0', .75], [.5, '#38d6ff', .26], [1, '#38d6ff', 0]]) + rad('eb-yil', [[0, '#FFF3B0', .95], [1, '#FFD84D', 0]])
  + clip('eb-tc', '<path d="M0 0H1600V54H0Z"/>') + clip('eb-kc', `<circle r="${SR}"/>`) + clip('eb-cam', '<path d="M84 548V262Q84 116 210 116Q336 116 336 262V548Z"/>') + clip('eb-sol', '<path d="M592 646q38 -12 76 0q-3 34 -38 34q-35 0 -38 -34Z"/>')
  + `<pattern id="eb-lambri" width="110" height="140" y="670" patternUnits="userSpaceOnUse">${rect(8, 8, 92, 124, 8, dark(PET, .18)) + rect(12, 12, 84, 114, 6, lite(PET, .06)) + rect(16, 14, 76, 4, 2, lite(PET, .4), 'opacity=".6"')}</pattern>`
  + slab(0, 0, 70, 66, 6, lite(WOOD, .1), 'id="eb-cek"').replace('</g>', rect(14, 12, 42, 22, 3, '#FFF9EA') + circ(35, 48, 5.5, SARI) + circ(33.5, 46.5, 1.8, '#fff') + '</g>')
  + `<path id="eb-d" d="M0 -17C3 -10 10 -5 10 2A10 10 0 0 1 -10 2C-10 -5 -3 -10 0 -17Z" fill="currentColor"/>`
  + `<pattern id="eb-kagit" width="116" height="132" patternUnits="userSpaceOnUse"><g fill="none" stroke="#C98B3A" stroke-width="3" stroke-linecap="round" opacity=".2"><path d="M30 78V52M30 70q-16 0 -17 -17q15 1 17 13q2 -12 17 -13q-1 17 -17 17"/><path d="M88 144V118M88 136q-16 0 -17 -17q15 1 17 13q2 -12 17 -13q-1 17 -17 17M88 12V4"/></g><g fill="#C8432B" opacity=".13"><path d="M30 52q-13 -8 -9 -27l9 8l9 -8q4 19 -9 27Z"/><path d="M88 118q-13 -8 -9 -27l9 8l9 -8q4 19 -9 27Z"/></g></pattern>`
  + `<g id="eb-desen">${kabukDesen}<path class="eb-k6" d="${sarmal(0, 15, .83, .67)}" opacity=".36"/><path class="eb-k7" d="${sarmal(-.4, 15.4, .9, .83)}"/></g>`;

const css = `
.eb-k1{fill:var(--eb1,${KREM})}.eb-k2{fill:var(--eb2,${LAC})}.eb-k3{fill:var(--eb3,${SARI})}.eb-k4{fill:var(--eb4,${KIR})}.eb-k5{fill:var(--eb5,${PET})}.eb-k6{fill:var(--eb6,#3a1408)}.eb-k7{fill:var(--eb7,#FFF3D6)}
.eb-ip{animation:eb-ip 4.6s ease-in-out infinite alternate;transform-origin:0 0}
.eb-isil{animation:eb-isil 5s ease-in-out infinite alternate}
.eb-damla1{animation:eb-damla1 2.8s linear infinite}
.eb-damla2{animation:eb-damla2 3.4s linear infinite}
.eb-halka{animation:eb-halka 3.4s linear infinite;transform-box:fill-box;transform-origin:center}
.eb-halka1{animation:eb-halka1 2.8s linear infinite;transform-box:fill-box;transform-origin:center}
.eb-nefes{animation:eb-nefes 3.6s ease-in-out infinite;transform-origin:800px 908px}
.eb-salla1{animation:eb-salla 4.2s ease-in-out infinite alternate;transform-origin:640px 536px}
.eb-salla2{animation:eb-salla 5s ease-in-out -2s infinite alternate-reverse;transform-origin:700px 532px}
.eb-kapak{animation:eb-kirp 5.6s infinite}
.eb-yildiz{animation:eb-yildiz 3s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.eb-vapur{animation:eb-vapur 34s linear infinite alternate}
.eb-marti{animation:eb-marti 9s ease-in-out infinite alternate}
.eb-toz{animation:eb-toz 10s linear infinite}
.eb-dik,.eb-oo,.eb-sx{opacity:0}
.zil .eb-ant,.zil .eb-gul{opacity:0}
.zil .eb-dik{opacity:1;animation:eb-dik .5s cubic-bezier(.2,1.6,.4,1)}
.zil .eb-tit{animation:eb-tit .16s linear infinite}
.zil .eb-oo{opacity:1}
.zil .eb-iri{animation:eb-iri .7s ease-in-out infinite}
.zil .eb-nefes{animation:eb-zipla .6s ease-in-out infinite}
.zil .eb-sx{animation:eb-sx 1.1s linear infinite}
.zil .eb-sy{animation:eb-sy 1.1s linear infinite}
@keyframes eb-ip{from{transform:rotate(-3deg)}to{transform:rotate(3.4deg)}}
@keyframes eb-isil{from{transform:translateX(-16px);opacity:.45}to{transform:translateX(18px);opacity:1}}
@keyframes eb-damla1{0%{transform:translateY(0) scale(.2);opacity:1}34%{transform:translateY(5px) scale(1)}44%{transform:translateY(12px)}68%{transform:translateY(228px);opacity:1}69%,100%{transform:translateY(228px);opacity:0}}
@keyframes eb-damla2{0%{transform:translateY(0) scale(.2);opacity:1}44%{transform:translateY(5px) scale(1)}54%{transform:translateY(12px)}66%{transform:translateY(74px);opacity:1}67%,100%{transform:translateY(74px);opacity:0}}
@keyframes eb-halka{0%,65%{transform:scale(.1);opacity:0}67%{opacity:1}100%{transform:scale(1.5);opacity:0}}
@keyframes eb-halka1{0%,67%{transform:scale(.2);opacity:0}69%{opacity:1}100%{transform:scale(1.2);opacity:0}}
@keyframes eb-nefes{50%{transform:scale(1.012,.986)}}
@keyframes eb-zipla{50%{transform:translateY(-12px) scale(.985,1.03)}}
@keyframes eb-salla{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
@keyframes eb-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(66px)}}
@keyframes eb-yildiz{50%{transform:scale(1.16) rotate(8deg)}}
@keyframes eb-vapur{from{transform:translateX(-30px)}to{transform:translateX(170px)}}
@keyframes eb-marti{to{transform:translate(46px,-22px)}}
@keyframes eb-toz{0%{transform:translate(0,0);opacity:0}20%,70%{opacity:.85}100%{transform:translate(70px,-120px);opacity:0}}
@keyframes eb-dik{from{transform:scaleY(.4)}to{transform:scaleY(1)}}
@keyframes eb-tit{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.4deg)}}
@keyframes eb-iri{50%{transform:scale(1.1)}}
@keyframes eb-sx{0%{transform:translateX(0);opacity:1}85%{opacity:1}100%{transform:translateX(var(--x));opacity:0}}
@keyframes eb-sy{0%{transform:translateY(0);animation-timing-function:cubic-bezier(.2,.7,.5,1)}38%{transform:translateY(var(--y));animation-timing-function:cubic-bezier(.5,0,.9,.6)}100%{transform:translateY(360px)}}
@media(prefers-reduced-motion:reduce){[class^=eb-]{animation:none!important}}`;

// ---------- ufak yardımcılar ----------
const damlaSekli = (x, y, s, c) => path(`M${n(x)} ${n(y - s * 1.7)}C${n(x + s * .3)} ${n(y - s)} ${n(x + s)} ${n(y - s * .5)} ${n(x + s)} ${n(y + s * .2)}A${s} ${s} 0 0 1 ${n(x - s)} ${n(y + s * .2)}C${n(x - s)} ${n(y - s * .5)} ${n(x - s * .3)} ${n(y - s)} ${n(x)} ${n(y - s * 1.7)}Z`, c) + ell(x - s * .35, y + s * .1, s * .2, s * .34, '#fff', 'opacity=".7"');
/** Boya kavanozu; y = taban */
const kavanoz = (x, y, w, h, c, { dolu = .66, kapak = '', ad = '' } = {}) => at(x, y, rect(-w / 2, -h, w, h, 9, '#ffffff', 'opacity=".5"') + rect(-w / 2 + 4, -h * dolu, w - 8, h * dolu - 4, 7, c) + rect(-w / 2 + 4, -h * dolu, w - 8, 7, 3.5, lite(c, .35)) + rect(w / 2 - 14, -h * dolu + 6, 10, h * dolu - 12, 5, dark(c, .3), 'opacity=".6"')
  + (kapak ? rect(-w / 2 - 3, -h - 9, w + 6, 16, 5, kapak) + rect(-w / 2 - 3, -h - 9, w + 6, 5, 2.5, lite(kapak, .4)) : rect(-w / 2 - 3, -h - 3, w + 6, 8, 4, '#ffffff', 'opacity=".85"')) + rect(-w / 2 + 6, -h + 12, 5, h - 26, 2.5, '#fff', 'opacity=".75"') + (ad ? rect(-w / 2 + 6, -h * .48, w - 12, 20, 3, '#FFF9EA') + text(0, -h * .48 + 14.5, Math.min(13, (w - 16) / ad.length * 1.45), LAC, ad) : ''));
const firca = (x, y, h, a, c) => at(x, y, line(`M0 0V${-h}`, '#7A4A2C', 6) + line(`M-3 ${-h * .4}l-5 -5M3 ${-h * .62}l5 -5`, '#7A4A2C', 3) + path(`M-6 ${-h}Q-11 ${-h - 20} 0 ${-h - 36}Q11 ${-h - 20} 6 ${-h}Z`, '#3B2A26') + path(`M-7 ${-h - 16}Q-6 ${-h - 28} 0 ${-h - 36}Q6 ${-h - 28} 7 ${-h - 16}Q0 ${-h - 10} -7 ${-h - 16}Z`, c) + rect(-7, -h - 2, 14, 6, 3, KREM), { r: a });
const leke = (x, y, s, l) => at(x, y, l.map((c, i) => ell(i * 1.5, i, s * (1 - i * .27), s * .34 * (1 - i * .27), c)).join(''));

// ================= SAHNE =================
let body = rect(0, 0, 1600, 1000, 0, 'url(#eb-duvar)') + rect(0, 60, 1600, 600, 0, 'url(#eb-kagit)') + glow(210, 320, 620, 'eb-gun');

// tavan
body += rect(0, 0, 1600, 58, 0, 'url(#eb-tavan)') + line(many(15, i => `M${i * 114 + 2} 56L${Math.round(800 + (i * 114 - 798) * 1.18)} 0`), '#C08A45', 3, 'opacity=".4"') + rect(0, 54, 1600, 18, 0, WOOD) + rect(0, 54, 1600, 5, 0, lite(WOOD, .45)) + rect(0, 72, 1600, 9, 0, '#7a4a1c', 'opacity=".18"');
// su ışıltısı: Voronoi hücrelerinin arasında kalan ışık ağı
const isilti = (x0, x1, y0, y1, ax, ay, alfa) => {
  const s = []; for (let y = y0 - ay * 3, k = 0; y < y1 + ay * 3; y += ay, k++) for (let x = x0 - ax * 2; x < x1 + ax * 2; x += ax) s.push([x + (k % 2) * ax / 2 + (r() - .5) * ax * .7, y + (r() - .5) * ay * .7]);
  const kat = {};
  s.forEach(([x, y], i) => { const a = alfa(x, y); if (a <= 0) return; let c = [[x - 200, y - 200], [x + 200, y - 200], [x + 200, y + 200], [x - 200, y + 200]];
    s.forEach(([a, b], j) => { if (i === j) return; const ic = p => (p[0] - x) ** 2 + (p[1] - y) ** 2 - (p[0] - a) ** 2 - (p[1] - b) ** 2, d = []; c.forEach((p, k) => { const q = c[(k + 1) % c.length], u = ic(p), v = ic(q); if (u <= 0) d.push(p); if (u * v < 0) { const t = u / (u - v); d.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); c = d; });
    const h = c.map(p => [x + (p[0] - x) * .95, y + (p[1] - y) * .93]), m = h.map((p, k) => { const q = h[(k + 1) % h.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }), t = p => Math.round(p[0]) + ' ' + Math.round(p[1]);
    const k = n(Math.ceil(a * 5) / 5); kat[k] = (kat[k] || '') + 'M' + c.map(t).join('L') + 'ZM' + t(m.at(-1)) + h.map((p, q) => `Q${t(p)} ${t(m[q])}`).join('') + 'Z'; });
  return Object.entries(kat).map(([a, d]) => path(d, '#FFFEF4', `fill-rule="evenodd" opacity="${a}"`)).join('');
};
body += g(g(isilti(0, 1600, 4, 50, 112, 22, (x, y) => y > -12 && y < 66 && x > -60 && x < 1660 ? .95 : 0), 'class="eb-isil"'), 'clip-path="url(#eb-tc)"');

// ---------- pencere: sabah, Galata ve vapur ----------
body += path('M60 574V262Q60 92 210 92Q360 92 360 262V574Z', '#D9B87E', 'transform="translate(5 5)"') + path('M60 574V262Q60 92 210 92Q360 92 360 262V574Z', '#FFF6E2') + g(rect(84, 100, 260, 460, 0, 'url(#eb-gok)') + circ(272, 262, 104, '#FFF3C4', 'opacity=".4"') + circ(272, 262, 62, '#FFF6D8', 'opacity=".6"') + circ(272, 262, 34, '#FFFDF2')
  + path('M60 440q40 -22 70 -8q14 -34 40 -14q30 -20 58 4q40 -20 120 8V480H60Z', '#9FB9C4') + path('M112 470V364l5 -8v-14l14 -26l14 26v14l5 8V470Z', '#7F8FB0') + path('M117 342l14 -36l14 36Z', '#5D6C95') + rect(110, 360, 42, 7, 3, '#6A7AA0') + many(5, i => rect(115 + i * 7, 346, 4, 10, 2, '#F9E7BE')) + path('M60 474q60 -30 92 -10q40 -18 70 4q50 -16 120 6V486H60Z', '#6E9A8E')
  + rect(60, 474, 300, 90, 0, '#6FB3BE') + rect(60, 474, 300, 8, 0, '#FFF0C4', 'opacity=".7"') + many(12, i => line(`M${n(90 + r() * 230)} ${n(488 + i * 5)}h${n(14 + r() * 26)}`, '#FFF6D8', 2.6, 'opacity=".75"'))
  + g(path('M110 500h92l-9 18h-74Z', LAC) + rect(120, 486, 70, 14, 3, KREM) + rect(132, 475, 44, 12, 3, KREM) + rect(146, 456, 14, 20, 2, SARI) + rect(146, 456, 14, 6, 2, LAC) + many(6, i => rect(125 + i * 11, 490, 6, 5, 1, LAC)) + circ(140, 446, 6, '#fff', 'opacity=".7"') + circ(128, 438, 9, '#fff', 'opacity=".5"'), 'class="eb-vapur"')
  + g(line('M130 214q10 -12 20 0q10 -12 20 0M196 178q8 -9 15 0q8 -9 15 0M178 252q6 -7 12 0q6 -7 12 0', '#fff', 4), 'class="eb-marti"'), 'clip-path="url(#eb-cam)"')
  + line('M210 118V548M86 336H334', '#FFF6E2', 11) + line('M86 331H334', '#fff', 3, 'opacity=".8"') + line('M214 120V330M214 344V546', '#CDAF7D', 2.5, 'opacity=".7"') + path('M104 300L176 132Q120 160 106 230Z', '#fff', 'opacity=".28"');
body += slab(40, 548, 344, 28, 8, '#FFF6E2');
// pervazda lale saksısı
const lale = (x, y, h, a, c) => at(x, y, line(`M0 0Q${a * .4} ${-h * .5} ${a} ${-h}`, '#4E8A4A', 5) + path(`M0 -4Q-22 ${-h * .3} -18 ${-h * .62}Q-2 ${-h * .3} 0 -4Z`, '#5FA257') + at(a, -h, path('M-17 -8C-20 -34 -12 -46 -13 -52L0 -40L13 -52C12 -46 20 -34 17 -8Q0 10 -17 -8Z', c) + path('M-7 0C-14 -22 -4 -44 0 -56C4 -44 14 -22 7 0Q0 6 -7 0Z', lite(c, .22)) + path('M5 2C12 -10 14 -36 13 -52C12 -46 20 -34 17 -8Q12 -2 5 2Z', dark(c, .22)), { r: a * .4 }));
body += lale(292, 516, 70, -12, SARI) + lale(312, 516, 100, 4, KIR) + slab(272, 506, 60, 44, 8, LAC) + rect(268, 500, 68, 13, 6, lite(LAC, .16)) + line('M276 528H328', SARI, 4, 'stroke-dasharray="1 9"');

// ---------- ip ve kuruyan kâğıtlar ----------
const ipY = x => 92 + 26 * Math.sin((x - 330) / 1270 * Math.PI) * .5;
body += line(`M330 84Q960 122 1600 78`, '#8A5A34', 4.5) + line(`M330 82Q960 120 1600 76`, '#E9C79A', 1.6);
const asili = (x, i, d) => at(x, ipY(x) + 2, g(at(-PW / 2, 6, rect(6, 7, PW, PH, 3, '#6b3a12', 'opacity=".2"') + rect(-5, -5, PW + 10, PH + 10, 3, '#FFFBF0') + rect(0, 0, PW, PH, 0, [SARI, KIR, LAC, KREM][i]) + g(kagit[i]) + path(`M0 0H${PW}V10H0Z`, '#fff', 'opacity=".35"') + path(`M${PW + 5} ${PH + 5}h-22l22 -20Z`, '#E8D8B8')) + rect(-34, -8, 9, 26, 3, SARI) + rect(25, -8, 9, 26, 3, KIR) + rect(-34, -8, 3, 26, 1.5, '#fff', 'opacity=".5"') + rect(25, -8, 3, 26, 1.5, '#fff', 'opacity=".5"'), `class="eb-ip" style="animation-delay:-${d}s"`));
body += asili(1250, 0, 1) + asili(1388, 3, 2.4) + asili(1524, 1, 3.6);

// ---------- çerçevede lale ebrusu ----------
{ const t = tekne(6); for (let i = 0; i < 12; i++) t.damla(r() * 150, r() * 190, 18 + r() * 22, sec(['#F9E3AE', 3], [KREM, 3], ['#F5D08C', 2])); t.it(p => [p[0] + Math.sin(p[1] / 22) * 8, p[1]]);
  body += rect(1206, 322, 190, 236, 8, '#6b3a12', 'opacity=".22"') + slab(1196, 312, 190, 236, 8, '#8A4B27') + rect(1206, 322, 170, 214, 4, SARI) + rect(1212, 328, 158, 202, 2, '#FFFBF0') + g(bas(t.l, { kutu: [0, 0, 146, 190], tol: .4 }), 'transform="translate(1218 334)"')
    + at(1291, 520, path('M-3 0Q-8 -50 2 -84L6 -84Q0 -50 5 0Z', '#3E7A55') + path('M0 -2C-40 -20 -56 -60 -50 -100C-30 -76 -8 -50 0 -2Z', PET) + path('M0 -2C-28 -26 -42 -60 -50 -100C-44 -62 -30 -28 0 -2Z', '#7CC0A0') + path('M2 -2C34 -16 52 -44 56 -78C34 -62 12 -40 2 -2Z', PET) + path('M2 -2C24 -22 42 -48 56 -78C48 -46 34 -20 2 -2Z', '#7CC0A0')
      + path('M4 -78C-34 -84 -40 -124 -32 -170C-18 -152 -8 -146 4 -132C16 -146 26 -152 40 -170C48 -124 42 -84 4 -78Z', KIR) + path('M4 -80C-14 -104 -10 -140 4 -176C18 -140 22 -104 4 -80Z', SARI) + path('M4 -84C-5 -108 -4 -134 4 -158C12 -134 13 -108 4 -84Z', KREM) + path('M4 -88C0 -106 0 -124 4 -140C8 -124 8 -106 4 -88Z', KIR) + path('M-24 -94C-32 -116 -32 -140 -28 -156C-22 -140 -16 -120 -18 -92ZM32 -94C40 -116 40 -140 36 -156C30 -140 24 -120 26 -92Z', '#E8775A'))
    + path('M1212 328h60l-60 90Z', '#fff', 'opacity=".22"'); }
// raf ve kavanozlar (sağ duvar)
body += slab(1424, 446, 176, 18, 5, WOOD) + rect(1436, 464, 12, 20, 3, dark(WOOD)) + kavanoz(1458, 446, 50, 66, KIR, { kapak: WOOD, ad: 'AŞI' }) + kavanoz(1516, 446, 50, 82, LAC, { kapak: WOOD, ad: 'ÇİVİT' }) + kavanoz(1574, 446, 50, 60, SARI, { kapak: WOOD, ad: 'ZIRNIK' })
  + slab(1424, 574, 176, 18, 5, WOOD) + rect(1436, 592, 12, 20, 3, dark(WOOD)) + kavanoz(1464, 574, 60, 74, '#EADFC4', { kapak: KIR, ad: 'KİTRE' }) + kavanoz(1532, 574, 56, 62, '#8FA24A', { kapak: PET, ad: 'ÖD' });

// ---------- lambri ----------
body += rect(0, 644, 1600, 182, 0, PET) + rect(0, 644, 1600, 40, 0, dark(PET, .3), 'opacity=".35"') + rect(0, 670, 1600, 140, 0, 'url(#eb-lambri)') + rect(0, 634, 1600, 18, 0, '#FFF6E2') + rect(0, 648, 1600, 6, 0, '#C9AE7C');
// minik salyangoz: duvarda ebrulu iz bırakmış
body += line('M1604 616C1540 640 1500 596 1440 612S1330 636 1262 606', KIR, 7) + line('M1604 609C1540 633 1500 589 1440 605S1330 629 1262 599', SARI, 5) + line('M1604 622C1540 646 1500 602 1440 618S1330 642 1262 612', LAC, 4)
  + at(1240, 606, path('M34 10H-26Q-38 8 -34 -10Q-32 -22 -22 -18Q-12 -8 0 -4H28Z', TEN) + circ(8, -12, 20, SARI) + line('M20 -10A12 12 0 1 1 6 -22A9 9 0 0 1 14 -8A5 5 0 0 1 4 -12', KIR, 4) + line('M-30 -16L-38 -32M-24 -18L-22 -34', TEN, 3.5) + circ(-38, -34, 4.5, '#fff', `stroke="${TENG}" stroke-width="1.5"`) + circ(-22, -36, 4.5, '#fff', `stroke="${TENG}" stroke-width="1.5"`) + circ(-39, -34, 2, '#1a1420') + circ(-23, -36, 2, '#1a1420') + line('M-32 -4q3 3 6 0', '#8a3d22', 2));

// ---------- zemin ----------
body += rect(0, 822, 1600, 178, 0, 'url(#eb-zemin)') + rect(0, 816, 1600, 12, 0, '#FFF6E2') + rect(0, 826, 1600, 7, 0, '#7a4218', 'opacity=".5"') + line(many(19, i => `M${i * 90} 832L${Math.round(800 + (i * 90 - 800) * 1.32)} 1000`), '#9A5A2A', 3, 'opacity=".5"') + line(many(18, i => `M${Math.round(r() * 1560)} ${Math.round(850 + r() * 140)}h${Math.round(30 + r() * 60)}`), '#F6C98C', 2.5, 'opacity=".5"');
// pencereden yere düşen ışık
body += path('M250 846H384L470 906H316ZM404 846H538L650 906H492Z', '#FFF3C4', 'opacity=".42"');

// ---------- sol: boya dolabı ----------
body += shadow(206, 846, 200, 14, .3) + slab(44, 640, 336, 200, 10, WOOD) + rect(58, 672, 308, 150, 6, dark(WOOD, .34));
[LAC, KIR, SARI, PET, KREM, MAVI, SARI, LAC].forEach((c, i) => { const x = 64 + (i % 4) * 75, y = 678 + (i > 3) * 72; body += `<use href="#eb-cek" x="${x}" y="${y}"/>` + circ(x + 35, y + 23, 7.5, c); });
body += slab(30, 622, 364, 26, 8, lite(WOOD, .08));
body += firca(72, 566, 56, -12, KIR) + firca(84, 566, 70, 0, SARI) + firca(96, 566, 52, 12, PET) + slab(56, 556, 56, 68, 9, KIR) + rect(56, 580, 56, 8, 0, SARI) + kavanoz(166, 624, 60, 62, LAC) + kavanoz(234, 624, 60, 50, KIR) + kavanoz(302, 624, 60, 66, SARI) + path('M280 566q4 16 9 0Z', SARI);
// destiseng: boya ezme taşı
body += path('M334 624h54q-2 -14 -16 -16q8 -22 -11 -26q-19 4 -11 26q-14 2 -16 16Z', '#9AA7AE') + path('M361 582q19 4 11 26q14 2 16 16h-14q-2 -26 -13 -42Z', '#6E7C86') + ell(361, 624, 38, 5, MAVI);

// ---------- sağ: tahta tabure, tas ve fırçalar ----------
body += shadow(1306, 902, 128, 15, .32) + line('M1238 740L1214 896M1374 740L1398 896', dark(WOOD, .2), 20) + line('M1234 746L1211 888M1370 746L1392 888', lite(WOOD, .12), 7) + line('M1230 822H1382', dark(WOOD, .1), 14) + line('M1231 819H1381', lite(WOOD, .22), 4) + slab(1194, 710, 224, 36, 16, lite(WOOD, .06)) + line('M1216 724q60 -8 120 0t60 -2', dark(WOOD, .1), 2.5, 'opacity=".6"');
body += g(firca(1252, 664, 70, -13, LAC) + firca(1266, 664, 88, 2, KIR) + firca(1282, 664, 66, 15, SARI) + kavanoz(1267, 712, 62, 70, PET, { dolu: .5 }), 'transform="translate(96 0)"') + g(path('M1314 676H1406Q1402 712 1378 712H1342Q1318 712 1314 676Z', KIR) + path('M1382 676h24q-4 36 -28 36q6 -16 4 -36Z', dark(KIR, .25)) + ell(1360, 676, 46, 9, '#8F2A18') + ell(1360, 677, 39, 6, SARI) + ell(1352, 677, 16, 3, KREM), 'transform="translate(-102 0)"');
// yerde kâğıt ruloları
body += shadow(1500, 916, 96, 12, .3) + slab(1424, 846, 160, 70, 10, WOOD) + [[1454, KIR], [1488, KREM], [1524, PET], [1556, SARI]].map(([x, c], i) => rect(x - 15, 752 + i % 2 * 22, 30, 100 - i % 2 * 22, 6, c) + rect(x - 15, 752 + i % 2 * 22, 9, 100 - i % 2 * 22, 4, lite(c, .4), 'opacity=".6"') + ell(x, 752 + i % 2 * 22, 15, 6, lite(c, .5)) + ell(x, 752 + i % 2 * 22, 7, 3, dark(c, .4))).join('') + slab(1420, 838, 168, 78, 10, lite(WOOD, .05)) + rect(1430, 870, 148, 5, 2, dark(WOOD, .2), 'opacity=".5"');
// solda kova
body += shadow(296, 936, 74, 11, .3) + path('M236 852H356L342 932Q296 944 250 932Z', '#8FA3AE') + path('M320 852H356L342 932Q330 937 314 938Z', '#5F737F') + path('M250 852h22l6 84q-16 -1 -28 -4Z', '#D5E0E4', 'opacity=".8"') + ell(296, 852, 60, 13, '#5F737F') + ell(296, 854, 52, 9, MAVI) + line('M236 852C240 806 352 806 356 852', '#5F737F', 5) + ell(280, 853, 18, 3, KREM);

// pencereden giren ışık huzmesi
body += path('M150 140L336 180L900 830H470Z', 'url(#eb-huzme)', 'opacity=".7"') + path('M84 350L330 430L560 830H330Z', 'url(#eb-huzme)', 'opacity=".6"');

// ---------- dev tekne ----------
const dort = (u, a, x = '') => { const q = [[-u, -a[0]], [u, -a[0]], [u, a[1]], [-u, a[1]]].map(([sx, ay], i) => { const [px, py] = egik([sx > 0 ? TW : 0, i < 2 ? 0 : TH]); return [px + sx, py + ay]; }); return path(poly(q), x || WOOD, `stroke="${x || WOOD}" stroke-width="18" stroke-linejoin="round"`); };
// halatlar
body += [[486, 470], [1114, 1130]].map(([x, tx]) => line(`M${tx} 60L${x} 116`, '#7A4A2C', 8) + line(`M${tx} 60L${x} 116`, '#E9C79A', 4, 'stroke-dasharray="6 7"') + circ(tx, 62, 17, dark(WOOD, .3)) + circ(tx, 60, 13, SARI) + circ(tx, 60, 5, dark(WOOD, .3))).join('');
// tezgâh
body += shadow(800, 846, 400, 14, .28) + slab(486, 690, 30, 148, 5, dark(WOOD, .12)) + slab(1084, 690, 30, 148, 5, dark(WOOD, .12)) + slab(440, 664, 720, 32, 8, lite(WOOD, .1));
body += g(dort(26, [22, 74], '#5b2f14'), 'opacity=".3" transform="translate(12 12)"') + dort(24, [20, 74], dark(WOOD, .42)) + dort(24, [20, 34], WOOD) + dort(20, [16, 28], lite(WOOD, .16)) + dort(8, [6, 10], dark(WOOD, .5));
body += line(`M${egik([0, 0])[0] - 26} 108H${egik([TW, 0])[0] + 26}`, '#fff', 4, 'opacity=".55"') + line('M446 630H1154', lite(WOOD, .3), 3, 'opacity=".5"') + line('M470 648q120 -8 260 0t380 -2', dark(WOOD, .55), 3, 'opacity=".5"');
const suKose = [[0, 0], [TW, 0], [TW, TH], [0, TH]].map(egik);
body += path(poly(suKose), LAC) + suDesen;
// suyun derinliği, parlaklığı
body += path(poly([suKose[0], suKose[1], [suKose[1][0] + 7, suKose[1][1] + 40], [suKose[0][0] - 7, suKose[0][1] + 40]]), 'url(#eb-su)') + path(poly([egik([0, 0]), egik([16, 0]), egik([10, TH]), egik([0, TH])]), '#04102e', 'opacity=".28"')
  + path(poly([egik([150, 0]), egik([232, 0]), egik([60, TH]), egik([-0, TH]), egik([0, 380])]), '#fff', 'opacity=".09"') + path(poly([egik([262, 0]), egik([286, 0]), egik([120, TH]), egik([92, TH])]), '#fff', 'opacity=".09"') + line(`M${n(suKose[3][0] + 4)} ${Y1 - 3}H${n(suKose[2][0] - 4)}`, '#fff', 4, 'opacity=".5"');
// beş yıldız: dördü renginin üstünde, beşincisi son damlayı bekliyor
const YR = [KIR, SARI, PET, LAC, KREM];
const YILDIZ = OZ.map((p, i) => i === 4 ? [p[0] + 6, p[1] + 3] : p);
body += YILDIZ.map(([x, y], i) => g(path(star(x, y + 3, 21, .5), '#0b1030', 'opacity=".35" stroke="#0b1030" stroke-width="7" stroke-linejoin="round"') + path(star(x, y, 21, .5), i === 4 ? '#fff' : lite(YR[i], .5), `stroke="#FFFBF0" stroke-width="5" stroke-linejoin="round"`) + path(star(x, y, 13, .5), i === 4 ? SARI : YR[i]), `class="eb-yildiz" style="animation-delay:-${i * .6}s"`)).join('');
// kenardan süzülen boyalar
body += [[506, 44, KIR], [530, 26, SARI], [1062, 34, PET], [1084, 56, SARI], [1106, 28, LAC]].map(([x, h, c]) => path(`M${x - 17} 579H${x + 17}Q${x + 9} 588 ${x + 9} 604V${608 + h}a9 9 0 0 1 -18 0V604Q${x - 9} 588 ${x - 17} 579Z`, c) + rect(x - 5, 598, 4, h + 6, 2, '#fff', 'opacity=".5"')).join('');
// tezgâhta küçük taslar
body += kavanoz(462, 666, 40, 34, SARI, { dolu: .7 }) + kavanoz(1136, 666, 40, 38, KIR, { dolu: .7 });

// ---------- yer örtüsü ----------
body += path('M430 896Q470 862 560 866Q800 852 1040 864Q1130 862 1168 900Q1196 940 1150 966Q1010 988 800 980Q590 990 452 968Q396 940 430 896Z', '#7a4218', 'opacity=".3" transform="translate(4 10)"') + path('M430 896Q470 862 560 866Q800 852 1040 864Q1130 862 1168 900Q1196 940 1150 966Q1010 988 800 980Q590 990 452 968Q396 940 430 896Z', '#FFF6E2')
  + line('M452 960Q590 980 800 970Q1010 978 1144 958', '#D9C092', 4) + line('M470 900q60 -20 120 -16M1040 884q60 0 90 22M900 958q60 -8 120 0', '#E4D1A8', 4)
  + leke(502, 926, 40, [KIR, KREM, KIR]) + leke(1100, 930, 46, [SARI, KREM, PET]) + leke(1020, 954, 24, [LAC, KREM]) + leke(600, 958, 28, [PET, SARI]) + leke(446, 948, 12, [SARI]) + leke(1048, 900, 10, [KIR]) + leke(560, 896, 10, [LAC]) + leke(700, 964, 14, [KIR, SARI]) + leke(880, 964, 9, [SARI]);

// ================= KİTRE =================
const SX = 872, SY = 700; // kabuğun merkezi
const bez = (p, t) => { const u = 1 - t, f = i => u ** 3 * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t ** 3 * p[3][i], d = i => 3 * u * u * (p[1][i] - p[0][i]) + 6 * u * t * (p[2][i] - p[1][i]) + 3 * t * t * (p[3][i] - p[2][i]); const L = Math.hypot(d(0), d(1)) || 1; return [f(0), f(1), d(0) / L, d(1) / L]; };
const serit = (p, a, b, w1, w2, kay = 0) => { const k = 16, so = [], sa = []; for (let i = 0; i <= k; i++) { const t = a + (b - a) * i / k, [x, y, dx, dy] = bez(p, t), w = w1 + (w2 - w1) * i / k; so.push([x + dy * (w + kay), y - dx * (w + kay)]); sa.push([x - dy * (w - kay), y + dx * (w - kay)]); } return cok(sade([...so, ...sa.reverse()], .2)); };
/** Anten: tenden çıkan gül dalı, ucunda at kılı fırça */
const anten = (p, c, kabarik = false) => {
  const e = bez(p, 1), aci = Math.atan2(e[3], e[2]) * 180 / Math.PI - 90;
  const diken = [.5, .66, .82].map((t, i) => { const [x, y, dx, dy] = bez(p, t), s = i % 2 ? 1 : -1; return path(poly([[x + dy * s * 5 - dx * 6, y - dx * s * 5 - dy * 6], [x + dy * s * 17 + dx * 5, y - dx * s * 17 + dy * 5], [x + dy * s * 5 + dx * 6, y - dx * s * 5 + dy * 6]]), '#6B3D22'); }).join('');
  const y1 = bez(p, .58), ya = Math.atan2(y1[3], y1[2]) * 180 / Math.PI;
  const kil = kabarik ? 'M-10 0C-26 18 -30 44 -34 62L-20 52L-15 76L-5 58L2 82L8 58L19 74L21 50L35 58C30 40 24 16 10 0Z' : 'M-10 0C-19 20 -15 42 0 62C15 42 19 20 10 0Z';
  const boya = kabarik ? 'M-26 34C-29 44 -32 54 -34 62L-20 52L-15 76L-5 58L2 82L8 58L19 74L21 50L35 58C33 48 30 40 26 33Q0 46 -26 34Z' : 'M-15.500 26C-14 42 -6 54 0 62C6 54 14 42 15.500 26Q8 34 0 28Q-8 24 -15.500 26Z';
  return at(y1[0], y1[1], path('M0 0C8 -18 28 -22 42 -14C32 2 14 8 0 0Z', '#5FA257') + path('M0 0C14 -4 28 -10 42 -14C32 2 14 8 0 0Z', '#3E7A45'), { r: ya - 60 }) + diken
    + path(serit(p, .24, 1, 8, 6.5), '#7E4A2A') + path(serit(p, .24, 1, 2.4, 1.6, 2.6), '#B97B4B') + [.42, .6, .78, .9].map(t => { const [x, y, dx, dy] = bez(p, t); return line(`M${n(x + dy * 7)} ${n(y - dx * 7)}L${n(x - dy * 7)} ${n(y + dx * 7)}`, '#5A3219', 2.6); }).join('')
    + path(serit(p, 0, .36, 17, 10.500), TENG) + path(serit(p, 0, .35, 14.500, 8.500, -1), 'url(#eb-ten)')
    + at(e[0], e[1], path(kil, '#35251F') + line('M-6 8Q-10 20 -8 32M0 6V32M6 8Q10 20 8 32', '#6A4E40', 2) + path(boya, c) + line(kabarik ? 'M-18 44L-20 50M0 48V62' : 'M-8 36Q-6 46 -2 52', '#fff', 3, 'opacity=".6"') + rect(-11, -8, 22, 13, 5, KREM) + line('M-10 -4H10M-10 1H10', '#C9A36A', 2), { r: aci });
};
const SOL = [[640, 540], [634, 462], [522, 404], [518, 462]], SAG = [[700, 536], [706, 404], [880, 326], [880, 404]];
const SOLD = [[640, 540], [634, 470], [606, 400], [586, 344]], SAGD = [[700, 536], [706, 470], [742, 390], [768, 330]];

const kabuk = circ(0, 0, SR + 11, '#5B2A1C') + circ(-1, -2, SR + 8, '#FFF3D6') + circ(2, 4, SR + 2, '#C98B4A') + g('<use href="#eb-desen"/>' + path(sarmal(3.2, 5.2, .985, .95) + sarmal(9.6, 11.4, .985, .94), '#fff', 'opacity=".5"'), 'clip-path="url(#eb-kc)"')
  + circ(0, 0, SR, 'url(#eb-hacim)') + path('M-140 -62A154 154 0 0 1 -58 -142Q-104 -110 -122 -58Q-134 -48 -140 -62Z', '#fff', 'opacity=".6"') + circ(-32, -146, 8, '#fff', 'opacity=".6"');

const goz = (x, y, R) => at(x, y, g(circ(0, 0, R + 4, '#B9683F') + circ(0, 0, R, '#fff') + g(g(circ(0, 0, R * .6, LAC) + circ(0, 0, R * .36, '#0B0F22') + circ(-R * .2, -R * .24, R * .2, '#fff') + circ(R * .22, R * .2, R * .1, '#fff', 'opacity=".9"'), 'class="goz" data-r="8"')) + `<clipPath id="eb-g${x}"><circle r="${R}"/></clipPath>` + g(g(path(`M-40 -98H40V-38Q0 -26 -40 -38Z`, TEN, `stroke="${TENG}" stroke-width="3"`), 'class="eb-kapak"'), `clip-path="url(#eb-g${x})"`), 'class="eb-iri"'));
const kol = (d, x = '') => line(d, TENG, 31, x) + line(d, TEN, 25, x);

const ONLUK = 'M598 712Q680 738 764 712Q766 790 784 868Q680 896 574 868Q600 790 598 712Z';
const BAS = 'M786 912C808 880 802 832 792 796C782 762 764 742 768 722C780 704 790 690 789 652C787 578 746 520 673 520C598 520 560 578 559 652C558 690 570 706 582 722C592 746 586 782 580 818C574 858 556 876 556 892Q556 912 588 912Z';
const kitre = () => {
  // kuyruk ve taban
  let k = path('M1126 896C1096 850 1040 812 960 812H640C612 850 566 872 562 892Q562 910 588 910H1110Q1138 910 1126 896Z', TENG) + path('M1118 894C1088 854 1036 818 960 818H640C612 854 570 874 566 890Q566 904 588 904H1104Q1124 904 1118 894Z', 'url(#eb-ten)')
    + line('M588 906' + 'q12 -10 24 0'.repeat(22), '#FFE4C6', 6) + many(4, i => line(`M${1040 + i * 17} ${866 + i * 7}q6 -5 12 0`, TENG, 3, 'opacity=".7"'));
  k += ell(SX + 6, 872, 150, 16, '#5b2010', 'opacity=".35"');
  k += at(SX, SY, kabuk);
  // sağ damlanın kabukta açtığı halka
  k += g(ell(880, 536, 34, 9, 'none', `stroke="#fff" stroke-width="4"`) + ell(880, 536, 18, 5, SARI), 'class="eb-halka" opacity="0"');
  // antenler (başın arkasından çıkar)
  k += g(g(anten(SOL, KIR), 'class="eb-salla1"') + g(anten(SAG, SARI), 'class="eb-salla2"'), 'class="eb-ant"');
  k += g(g(anten(SOLD, KIR, true) + anten(SAGD, SARI, true), 'class="eb-tit" style="transform-origin:670px 536px"'), 'class="eb-dik" style="transform-origin:670px 536px"');
  // boyun ve baş
  const bas_ = BAS;
  k += path(bas_, '#5b2010', 'opacity=".28" transform="translate(12 4)"') + path(bas_, TENG) + path(bas_, 'url(#eb-ten)', 'transform="translate(670 716) scale(.968 .985) translate(-670 -716)"')
    + path('M588 606Q604 546 660 538Q612 562 600 616Q592 622 588 606Z', '#fff', 'opacity=".65"') + circ(676, 538, 5, '#fff', 'opacity=".65"') + line('M566 900' + 'q12 -10 24 0'.repeat(9), '#FFE4C6', 6);
  // önlük
  k += line('M606 716Q590 704 584 694M758 716Q770 704 774 692', KREM, 9) + path(ONLUK, dark(LAC, .4), 'transform="translate(3 6)"') + path(ONLUK, LAC) + line('M604 720Q680 745 758 720', KREM, 5) + line('M583 862Q680 887 775 862', KREM, 3.5, 'stroke-dasharray="9 9"')
    + path('M626 790Q680 806 736 790L742 846Q680 864 620 846Z', lite(LAC, .14)) + line('M626 791Q680 807 736 791', SARI, 5) + leke(730, 760, 13, [KIR]) + leke(640, 768, 9, [SARI]) + leke(655, 846, 11, [PET])
    // cepte tarak
    + at(694, 796, rect(-34, -34, 68, 13, 5, WOOD) + rect(-34, -34, 68, 4, 2, lite(WOOD, .5)) + many(8, i => rect(-30 + i * 8, -22, 3, 24, 1, '#E8D8B8')), { r: -9 }) + path('M626 790Q680 806 736 790L738 812Q680 828 624 812Z', lite(LAC, .14)) + line('M626 791Q680 807 736 791', SARI, 5);
  // yüz
  k += ell(596, 662, 19, 12, '#F0654A', 'opacity=".45"') + ell(752, 662, 19, 12, '#F0654A', 'opacity=".45"') + goz(632, 606, 36) + goz(714, 606, 36) + line('M602 556Q622 542 646 552M700 552Q724 542 744 556', '#8A4526', 7);
  k += g(at(42, 0, path('M592 646q38 -12 76 0q-3 34 -38 34q-35 0 -38 -34Z', '#7A1F2C') + g(ell(630, 682, 22, 13, '#FF8A7A') + rect(616, 640, 28, 10, 3, '#fff'), 'clip-path="url(#eb-sol)"')), 'class="eb-gul"') + g(ell(672, 664, 17, 21, '#7A1F2C') + ell(672, 675, 10, 8, '#FF8A7A'), 'class="eb-oo"');
  // sol kol: kavanozla damla yakalıyor
  k += kavanoz(518, 806, 62, 66, KIR, { dolu: .6 }) + g(ell(518, 766, 22, 5, 'none', `stroke="${lite(KIR, .5)}" stroke-width="3"`), 'class="eb-halka1" opacity="0"') + kol('M592 754Q560 812 540 792') + circ(536, 788, 19, TENG) + circ(536, 787, 16, TEN) + line('M530 780q-14 -4 -22 2M528 790q-14 -2 -20 4', TENG, 3) + ell(520, 782, 12, 7, TEN, `stroke="${TENG}" stroke-width="3"`) + ell(519, 796, 11, 6.500, TEN, `stroke="${TENG}" stroke-width="3"`);
  // sağ kol: belde
  k += kol('M774 750Q806 812 846 798') + circ(852, 794, 19, TENG) + circ(852, 793, 16, TEN) + [[866, 780, -30], [872, 792, 0], [867, 804, 28]].map(([x, y, a]) => ell(x, y, 12, 6.500, TEN, `stroke="${TENG}" stroke-width="3" transform="rotate(${a} ${x} ${y})"`)).join('') + circ(850, 794, 13, TEN);
  return k;
};
// damlalar
const damlalar = g(damlaSekli(518, 532, 9, KIR), 'class="eb-damla1" style="transform-box:fill-box;transform-origin:50% 0"') + g(damlaSekli(880, 474, 9, SARI), 'class="eb-damla2" style="transform-box:fill-box;transform-origin:50% 0"');
const sacilan = many(18, i => { const sol = i % 2, x = sol ? 568 : 790, y = sol ? 284 : 272, a = (r() * 2 - 1) * 260, c = [KIR, SARI, PET, LAC, KREM][i % 5]; return at(x, y, g(g(`<use href="#eb-d" color="${c}" transform="scale(${n(.6 + r() * .9)})"/>`, `class="eb-sy" style="--y:${-Math.round(40 + r() * 150)}px;animation-delay:-${n(i * .1)}s"`), `class="eb-sx" style="--x:${Math.round(a + (sol ? -70 : 70))}px;animation-delay:-${n(i * .1)}s"`)); });
body += shadow(806, 916, 270, 20, .32) + g(g(kitre(), 'class="eb-nefes"') + g(damlalar, 'class="eb-ant"') + sacilan, 'class="kisi"');

// ışıkta uçan tozlar, köşe gölgesi
body += many(12, i => circ(330 + r() * 560, 300 + r() * 500, 1.6 + r() * 2.4, '#FFFBE6', `class="eb-toz" style="animation-delay:-${n(r() * 10)}s"`)) + rect(0, 0, 1600, 1000, 0, 'url(#eb-kose)');

// ================= IŞIK KAPANINCA =================
let ortu = rect(0, 0, 1600, 1000, 0, '#050a24', 'opacity=".87"');
ortu += g(rect(84, 100, 260, 460, 0, 'url(#eb-gece)') + many(16, i => circ(96 + r() * 230, 130 + r() * 240, 1.4 + r() * 2, '#fff', 'opacity=".9"')) + path('M250 176a38 38 0 1 0 38 52a32 32 0 0 1 -38 -52Z', '#FFF3C4') + path('M60 474V440q40 -22 70 -8q14 -34 40 -14q30 -20 58 4q40 -20 120 8V564H60Z', '#0a1238') + many(9, i => rect(96 + i * 26, 448 + r() * 18, 5, 6, 1, SARI)), 'clip-path="url(#eb-cam)"') + line('M210 118V548M86 336H334', '#1b2450', 11);
// takımyıldız: beş yıldız ve küçükler birleşince bir salyangoz
const [ya, yb, yc, yd, ye] = YILDIZ;
const govde = [[600, 478], [720, 497], [900, 503], [1112, 498]], sarma = [[690, 436], [688, 318]], ic = [[1088, 336]], ic2 = [[930, 472], [812, 428], [800, 336], [884, 284], [972, 322], [958, 398], [888, 392]];
const kucuk = [[508, 268], ...govde, ...sarma, ...ic, ...ic2, [912, 180]];
const bag = p => line('M' + p.map(q => `${Math.round(q[0])} ${Math.round(q[1])}`).join('L'), '#BFEFFF', 4, 'opacity=".85" stroke-dasharray="1 9"');
ortu += bag([ya, yc, kucuk[0]]) + bag([yc, ...govde]) + bag([govde[1], ...sarma, ye, [912, 180], yb, ...ic, yd, ...ic2]);
ortu += kucuk.map(([x, y]) => circ(x, y, 14, 'url(#eb-yil)') + circ(x, y, 4.5, '#FFFBE0')).join('') + YILDIZ.map(([x, y], i) => glow(x, y, 62, 'eb-yil', 'opacity=".8"') + g(path(star(x, y, 25, .46), '#FFF9D0'), `class="eb-yildiz" style="animation-delay:-${i * .6}s"`)).join('');
// fosforlu kabuk
const los = (c, t) => mix(c, '#0a1236', t);
const ortuKitre = glow(SX, SY, 330, 'eb-fos') + at(SX, SY, circ(0, 0, SR + 8, '#0a2a3a') + g('<use href="#eb-desen"/>', 'clip-path="url(#eb-kc)" style="--eb1:#D6FFF2;--eb2:#0E3B6E;--eb3:#E9FF5C;--eb4:#FF5FA8;--eb5:#29E0C8;--eb6:#04102a;--eb7:#EFFFFA"') + `<circle r="${SR + 4}" fill="none" stroke="#9BFFE9" stroke-width="5"/>`)
  + path(BAS, los(TEN, .74)) + line('M789 652C787 578 746 520 673 520', '#7CFFE0', 5, 'opacity=".75"') + line('M770 726C766 742 782 762 792 796C799 824 802 850 798 876', '#7CFFE0', 5, 'opacity=".6"') + ell(596, 662, 19, 12, los('#F0654A', .6)) + ell(750, 662, 19, 12, los('#F0654A', .6))
  + path(ONLUK, los(LAC, .5)) + line('M604 720Q680 745 758 720', los(KREM, .6), 5) + line('M583 862Q680 887 775 862', los(KREM, .6), 3.5, 'stroke-dasharray="9 9"')
  + line('M592 754Q560 812 540 792M774 750Q806 812 846 798', los(TEN, .68), 26) + circ(536, 788, 17, los(TEN, .68)) + circ(854, 793, 19, los(TEN, .68)) + line('M790 790Q816 796 846 784', '#7CFFE0', 3.5, 'opacity=".6"')
  + [632, 714].map(x => at(x, 606, circ(0, 0, 36, '#fff') + g(circ(0, 0, 23, LAC) + circ(0, 0, 14, '#0B0F22') + circ(-7, -9, 7, '#fff'), 'class="goz" data-r="8"'))).join('') + line('M650 654Q672 672 696 654', '#7CFFE0', 6);
ortu += g(ortuKitre, 'class="eb-nefes"');

/** Çizgi uçlarını tek yerde söyle, dosya küçülsün */
const topla = b => `<g stroke-linecap="round" stroke-linejoin="round">${b.replaceAll(' stroke-linecap="round" stroke-linejoin="round"', '')}</g>`;
save('ebruli', { defs, css, body: topla(body), ortu: topla(ortu) });
