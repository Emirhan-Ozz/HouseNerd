// Tıkırtı'nın kuralı, üreticisi ve çözücüsü. Ekranla işi yok; test/olc.mjs de bunu kullanır.
//
// Yedi komşu, {koku, su, ses} kümesinin yedi dolu alt kümesidir: her birinin izi ayrıdır.
// Koku bir üst kata çıkar, su bir alt kata damlar, ses iki yandaki komşuya geçer.
export const KOKU = 1, SU = 2, SES = 4;
/** Evler: en x kat, oturanların izleri */
export const EVLER = [
  { ad: 'küçük', en: 2, kat: 3, kim: [1, 2, 4, 5] },
  { ad: 'orta', en: 3, kat: 3, kim: [1, 2, 4, 3, 6] },
  { ad: 'büyük', en: 3, kat: 4, kim: [1, 2, 4, 3, 5, 6, 7] },
];
export const rasgele = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** Odanın çevresi: [alt, üst, sol, sağ], yoksa -1. Oda 0 en üst katın solu. */
export const cevre = (ev, r) => { const x = r % ev.en, y = Math.floor(r / ev.en); return [y < ev.kat - 1 ? r + ev.en : -1, y ? r - ev.en : -1, x ? r - 1 : -1, x < ev.en - 1 ? r + 1 : -1]; };
/** O odada kulak verince duyulan: bit 0 alttan koku, 1 üstten su, 2 soldan ses, 3 sağdan ses. dolu[r] = oturanın izi, boşsa 0 */
export function dinle(ev, dolu, r) { const [a, u, s, g] = cevre(ev, r); return (a >= 0 && dolu[a] & KOKU ? 1 : 0) | (u >= 0 && dolu[u] & SU ? 2 : 0) | (s >= 0 && dolu[s] & SES ? 4 : 0) | (g >= 0 && dolu[g] & SES ? 8 : 0); }

const dizilis = new Map();
/** Listenin bütün sıralanışları */
export function sirala(l) { const k = l.join(); if (!dizilis.has(k)) { const o = []; const f = (a, b) => { if (!b.length) o.push(a); b.forEach((x, i) => f([...a, x], b.filter((_, j) => j !== i))); }; f([], l); dizilis.set(k, o); } return dizilis.get(k); }

/** Çözücü. Işığı yanan odalar bellidir; hangi düzenlerin hâlâ mümkün olduğunu tutar. */
export class Cozucu {
  constructor(ev, odalar) {
    this.ev = ev; this.odalar = odalar; this.l = sirala(ev.kim); this.R = ev.en * ev.kat;
    this.obs = new Uint8Array(this.l.length * this.R); const d = new Uint8Array(this.R);
    this.l.forEach((p, i) => { p.forEach((k, j) => { d[odalar[j]] = k; }); for (let r = 0; r < this.R; r++) this.obs[i * this.R + r] = dinle(ev, d, r); });
    this.hepsi = this.l.map((_, i) => i);
  }
  ele(ids, r, duyulan) { return ids.filter(i => this.obs[i * this.R + r] === duyulan); }
  /** Bu odayı dinlemek kaç bit öğretir */
  bilgi(ids, r) { const s = new Float64Array(16); for (const i of ids) s[this.obs[i * this.R + r]]++; let e = 0; for (const v of s) if (v) e -= v / ids.length * Math.log2(v / ids.length); return e; }
  enIyi(ids) { let r = -1, e = 1e-9; for (let q = 0; q < this.R; q++) { const b = this.bilgi(ids, q); if (b > e + 1e-9) { e = b; r = q; } } return r; }
}

const karistir = (l, r) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
/** Müzeyyen'in derecesi: her adımda en çok şey öğreten odayı dinler, tahmin etmez. Çözülemiyorsa Infinity. */
export function derece(c, dogru) { let ids = c.hepsi, n = 0; while (ids.length > 1) { const r = c.enIyi(ids); if (r < 0) return Infinity; ids = c.ele(ids, r, c.obs[dogru * c.R + r]); n++; } return n; }
const ISTENEN = [[3, 3], [4, 4], [5, 6]];
/** Bedeller (saat): bir dinleme ve bir yanlış kapı. Yanlış kapı ucuz olursa dinlemeden çalmak kazandırıyor. */
export const DINLEME = 1, YANLIS = 2;
/** Gecenin uzunluğu (saat). Gün 06.00'da ağarır; süre dolunca oyun biter. */
export const GECE = [6, 8, 10];
/** Aynı tohum hep aynı apartmanı verir. dolu[r]: oturanın izi, 0 boş. Her apartman tahminsiz çözülebilir. */
export function uret(tohum, b) {
  const ev = EVLER[b], R = ev.en * ev.kat, r = rasgele(tohum * 7919 + b * 104729 + 17), [az, cok] = ISTENEN[b];
  for (;;) {
    const od = karistir([...Array(R).keys()], r).slice(0, ev.kim.length).sort((x, y) => x - y);
    if (new Set(od.map(o => Math.floor(o / ev.en))).size < ev.kat) continue; // hiçbir kat bomboş kalmasın
    const c = new Cozucu(ev, od), dogru = Math.floor(r() * c.l.length), d = derece(c, dogru);
    if (d < az || d > cok) continue;
    const dolu = Array(R).fill(0); od.forEach((o, i) => { dolu[o] = c.l[dogru][i]; });
    return { b, ev, odalar: od, dolu, derece: d, gece: GECE[b], cozucu: c };
  }
}
/** 1. apartman 24 Aralık 2026 */
export const gunNo = (t = new Date()) => Math.round((Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(2026, 11, 24)) / 864e5) + 1;
