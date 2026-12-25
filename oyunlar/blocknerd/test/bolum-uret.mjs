// 100 bölümü kurar ve ölçer:  node test/bolum-uret.mjs   → assets/js/bolumler.js
// Resimler tablolar.mjs'de, her dünyanın kuralı aşağıda. Zorluk insan gibi oynayan bir bilgisayar oyuncunun kazanma oranıyla ayarlanır.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { cpus } from 'node:os'; import { writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
import { TABLO } from './tablolar.mjs'; import { Oyun, Bot, rastgele, N } from '../assets/js/motor.js';
const DUNYALAR = Object.keys(TABLO), LISTE = []; DUNYALAR.forEach((d, w) => TABLO[d].forEach(([ad, en, resim], k) => LISTE.push({ no: LISTE.length + 1, w, k, son: k === TABLO[d].length - 1, d, ad: [ad, en], resim })));
/** Hedeflenen kazanma oranı: baştan sona iner, her dünyanın ilk bölümü biraz nefes aldırır, sonuncusu zorlar */
export const hedefOran = b => { const t = (b.no - 1) / 99, a = .97 - .67 * t ** .85; return Math.max(.26, Math.min(.98, a + (b.k === 0 ? .06 : b.son ? -.05 : (b.k % 2 ? .015 : -.015)))); };
class Kur {
  constructor(b, hafif = 1) { this.hf = hafif; this.r = rastgele(b.no * 7717 + 13); this.R = b.resim.split('/').map(s => [...s]); this.E = this.R.map(() => Array(8).fill('.')); this.b = b; this.o = { hedef: {}, zor: 0 }; }
  liste(f) { const l = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (this.E[y][x] === '.' && f(this.R[y][x], x, y)) l.push([x, y, this.r()]); return l.sort((a, b) => a[2] - b[2]); }
  /** n resim karesine ya da boş kareye özellik koyar. sil: resim karesini boşa çevirir */
  az(n) { return n < 3 ? n : Math.max(2, Math.round(n * this.hf)); }
  dolu(c, n, f = () => true) { n = this.az(n); this.liste((q, x, y) => q !== '.' && f(x, y)).slice(0, n).forEach(([x, y]) => this.E[y][x] = c); return this; }
  bos(c, n, f = () => true) { n = this.az(n); const kon = []; for (const [x, y] of this.liste((q, x, y) => q === '.' && f(x, y))) { if (kon.length >= n) break; if (kon.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 2)) continue; this.E[y][x] = c; kon.push([x, y]); } return this; }
  gem(...l) { this.o.gem = 1; const h = this.o.hedef.gem ||= [0, 0, 0]; l.forEach(([w, tahta, ek], i) => { this.dolu('*o+'[w], tahta); h[w] += Math.max(tahta, Math.round((tahta + ek) * this.hf)); }); return this; }
  hedef(h) { Object.assign(this.o.hedef, h); return this; }
  bitir() { const e = this.E.map(s => s.join('')).join('/'); return { ...this.o, d: this.b.d, resim: this.R.map(s => s.join('')).join('/'), ek: /[^./]/.test(e) ? e : '' }; }
}
const kenar = (x, y) => x === 0 || y === 0 || x === 7 || y === 7, orta = (x, y) => x > 1 && x < 6 && y > 1 && y < 6;
/** Dünyaların kuralları: k bölümün dünyadaki sırası (0-7) */
const KURAL = [
  (q, k) => { q.hedef({ resim: 1 }); if (k === 2) q.hedef({ puan: 400 }); if (k === 4) q.hedef({ coklu: 2 }); if (k === 6) q.hedef({ puan: 900 }); if (k === 7) q.hedef({ coklu: 3, puan: 1000 }); },
  (q, k) => { const L = [[[0, 3, 3]], [[1, 4, 4]], [[0, 3, 4], [2, 3, 4]], [[1, 5, 7]], [[0, 4, 5], [1, 4, 5]], [[2, 6, 10]], [[0, 4, 6], [2, 4, 6]], [[0, 4, 6], [1, 4, 6], [2, 4, 6]]][k]; q.gem(...L); if (k % 2 === 0 || k === 7) q.hedef({ resim: 1 }); },
  (q, k) => { const n = [4, 5, 6, 6, 7, 7, 8][k]; q.o.gem = 1; q.dolu('^', n, (x, y) => y > 2); const c = q.E.flat().filter(v => v === '^').length; q.hedef({ gem: [c, 0, 0], resim: 1 }); if (k > 2) q.gem([1 + k % 2, 2, 2 + k]); if (k === 6) q.hedef({ coklu: 3 }); },
  (q, k) => { q.hedef({ resim: 1 }); const s = [9, 8, 8, 8, 8, 8, 7][k]; q.dolu(String(s), [1, 2, 2, 3, 3, 2, 3][k]); if (k > 2) q.bos(String(Math.min(9, s + 2)), k > 4 ? 2 : 1); if (k === 2 || k === 5) q.gem([1, 3, 3 + k]); if (k === 6) q.hedef({ puan: 1400 }); },
  (q, k) => { q.hedef({ resim: 1 }); q.bos('#', [3, 4, 5, 5, 6, 6, 7][k]); if (k > 1) q.dolu('2', k); if (k === 3 || k === 6) q.gem([0, 3, 4 + k]); if (k === 5) q.dolu('7', 2); },
  (q, k) => { q.hedef({ resim: 1 }); q.bos('k', [3, 4, 5, 6, 6, 7, 8][k], k % 2 ? kenar : () => true); q.o.kapi = [3, 4, 5, 5, 6, 7, 8][k]; if (k === 2 || k === 5) q.gem([1, 3, 4 + k]); if (k > 3) q.bos('#', k - 3); if (k === 6) q.dolu('7', 2); },
  (q, k) => { q.hedef({ resim: 1 }); q.dolu('2', [5, 7, 9, 10, 11, 12, 14][k]); if (k === 1 || k === 4) q.gem([0, 3, 4], [2, 2, 4]); if (k > 2) q.bos('#', k - 1); if (k === 5) q.hedef({ coklu: 4 }); if (k === 6) q.dolu('6', 2); },
  (q, k) => { q.bos('v', [1, 2, 2, 3, 3, 3, 4][k], k < 3 ? orta : () => true); q.o.sarHiz = [4, 4, 3, 3, 3, 2, 2][k]; q.hedef({ sar: 1, resim: 1 }); if (k === 2 || k === 4) q.gem([1, 2, 5]); if (k > 2) q.dolu('2', k); if (k > 4) q.bos('#', k - 3); },
  (q, k) => { if (k % 2) q.hedef({ kombo: 4 + k, resim: 1 }); else q.hedef({ coklu: 4 + k, resim: 1 }); if (k > 1) q.bos('#', k); if (k === 2 || k === 5) q.gem([2, 3, 6]); if (k > 3) q.dolu('2', k + 2); if (k === 6) q.hedef({ puan: 2600 }); },
  (q, k) => { q.dolu('3', [2, 3, 3, 4, 4, 5, 6][k]); q.hedef({ sandik: 1 }); if (k % 2) q.hedef({ resim: 1 }); else q.gem([1, 3, 5 + k]); if (k > 1) q.bos('#', k); if (k > 3) q.bos('k', k - 1), q.o.kapi = k + 2; if (k === 6) q.hedef({ resim: 1 }); },
  (q, k) => { q.hedef({ resim: 1 }); q.bos('x', [4, 6, 6, 8, 8, 9, 10][k], k % 2 ? (x, y) => kenar(x, y) : () => true); if (k > 0) q.gem([k % 3, 3, 4 + k]); if (k > 2) q.dolu('2', k + 1); if (k === 4 || k === 6) q.dolu('6', 2); if (k === 5) q.bos('v', 1), q.o.sarHiz = 3, q.hedef({ sar: 1 }); },
  (q, k) => { q.hedef({ resim: 1 }); q.dolu('h', [2, 2, 3, 3, 3, 3, 4][k]); q.dolu('2', 6 + k * 2); if (k % 2) q.dolu('6', 2); else q.gem([k % 3, 3, 6], [(k + 1) % 3, 2, 4]); if (k > 1) q.bos('#', k); if (k > 3) q.hedef({ coklu: k }); if (k === 5) q.bos('k', 4), q.o.kapi = 6; },
  (q, k) => { q.o.gem = 1; q.dolu('>', [4, 4, 5, 5, 6, 6, 7][k]); q.hedef({ gem: [q.E.flat().filter(v => v === '>').length, 0, 0], resim: 1 }); if (k > 0) q.gem([1, 2, 4 + k]); if (k > 1) q.dolu('2', 4 + k); if (k === 2 || k === 5) q.dolu('6', 2); if (k > 3) q.bos('#', k - 1); if (k === 4) q.bos('v', 2), q.o.sarHiz = 3, q.hedef({ sar: 1 }); if (k === 6) q.dolu('3', 3), q.hedef({ sandik: 1 }); },
  (q, k) => { q.hedef({ resim: 1 }); q.dolu('2', 6 + k); [() => q.gem([0, 3, 6], [2, 3, 5]).bos('#', 3), () => q.dolu('3', 3).hedef({ sandik: 1 }).bos('x', 4), () => { q.bos('v', 2); q.o.sarHiz = 2; q.hedef({ sar: 1 }).dolu('h', 2).gem([1, 2, 6]); }, () => { q.bos('k', 6); q.o.kapi = 7; q.dolu('6', 2).bos('#', 3); }, () => { q.dolu('^', 5, (x, y) => y > 2); q.hedef({ gem: [q.E.flat().filter(v => v === '^').length, 0, 0] }).gem([2, 3, 7]).bos('#', 4).hedef({ coklu: 5 }); q.o.gem = 1; }, () => { q.dolu('3', 3).hedef({ sandik: 1 }).dolu('6', 3).bos('x', 6); q.bos('k', 3); q.o.kapi = 6; }, () => { q.gem([0, 3, 7], [1, 3, 7], [2, 3, 7]).dolu('h', 2).dolu('6', 2).bos('#', 4).hedef({ kombo: 6 }); }][k](); },
];
const kurBolum = (b, hafif) => { const q = new Kur(b, hafif); KURAL[b.w](q, b.k); return q.bitir(); };
/** İnsan gibi oyuncu: üç parçayı düşünür ama ara sıra yanılır */
export const OYUNCU = { en: 2, gur: 3.4, on: 3 };
export const dene = (b, tohum, o = OYUNCU, en = 170) => { const g = new Oyun({ tohum, b, mod: 'bolum' }); new Bot(g, { ...o, tohum: tohum * 31 + 7 }).bitir(en); return g; };
const olc = (b, n, t0) => { const h = []; let sik = 0; for (let i = 0; i < n; i++) { const g = dene(b, t0 + i * 97); if (g.bitti === 'kazandi') h.push(g.hamle); else sik++; } return { oran: h.length / n, h: h.sort((a, b) => a - b), n }; };
function ayarla(b) {
  const he = hedefOran(b), t = (b.no - 1) / 99, Z = [...new Set([.08 + t * .62, .02 + t * .45, .2 + t * .7, t * .3, 0].map(v => Math.round(Math.min(.95, Math.max(0, v)) * 100) / 100))]; let iyi = null;
  ara: for (const hf of [1, .72, .5]) for (const z of Z) { const bol = kurBolum(b, hf), s = olc({ ...bol, zor: z }, 26, b.no * 1000 + 1); s.zor = z; s.bol = bol; if (!iyi || (iyi.oran < he && s.oran > iyi.oran)) iyi = s; if (s.oran >= he - .02) { iyi = s; break ara; } if (z === Z[1] && s.oran < he - .3) break; }
  const bol = iyi.bol, s = olc({ ...bol, zor: iyi.zor }, 64, b.no * 1000 + 50001), hep = [...iyi.h, ...s.h].sort((a, b) => a - b), n = iyi.n + s.n; let hamle = 0, oran = hep.length / n; if (oran > he + .035 && b.no > 8) { const i = Math.min(hep.length - 1, Math.max(4, Math.ceil(he * n) - 1)); hamle = hep[i]; oran = hep.filter(v => v <= hamle).length / n; }
  const kal = hep.filter(v => !hamle || v <= hamle), q = p => kal[Math.floor((kal.length - 1) * p)] || 0; return { no: b.no, b: { ...bol, zor: iyi.zor, hamle, y: [q(.36), q(.74)] }, oran: Math.round(oran * 100), ham: Math.round(hep.length / n * 100), he: Math.round(he * 100), ort: q(.5) };
}
if (!isMainThread) { for (const no of workerData.l) parentPort.postMessage(ayarla(LISTE[no])); }
else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t0 = Date.now(), k = Math.max(2, cpus().length - 1), sec = process.argv[2] ? process.argv[2].split(',').map(v => +v - 1) : LISTE.map((_, i) => i), sonuc = new Map(); await Promise.all(Array.from({ length: k }, (_, i) => new Promise((ok, hata) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { l: sec.filter((_, j) => j % k === i) } }); w.on('message', s => sonuc.set(s.no, s)); w.on('error', hata); w.on('exit', ok); })));
  const l = [...sonuc.values()].sort((a, b) => a.no - b.no); console.log(l.map(s => `${s.no}:${s.oran}/${s.he}${s.b.hamle ? 'h' + s.b.hamle : ''} z${s.b.zor} ~${s.ort}`).join('  ')); DUNYALAR.forEach((d, w) => { const q = l.filter(s => LISTE[s.no - 1].w === w); if (q.length) console.log(d.padEnd(13), Math.round(q.reduce((a, s) => a + s.oran, 0) / q.length)); }); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' sn');
  if (!process.argv[2]) writeFileSync(new URL('../assets/js/bolumler.js', import.meta.url), `// 100 bölüm. Bu dosyayı test/bolum-uret.mjs yazar; elle değiştirme.\n// d dünya · ad · resim (r o y g b p w) · ek (özellikler, motor.js EK) · hedef · zor parça zorluğu · hamle sınırı (0: yok) · y [üç, iki yıldız hamlesi] · o ölçülen kazanma yüzdesi\nexport const BOLUMLER = [\n${l.map(s => { const { d, resim, ek, hedef, zor, hamle, y, gem, kapi, sarHiz } = s.b; return '  ' + JSON.stringify({ d, ad: LISTE[s.no - 1].ad, resim, ...(ek && { ek }), hedef, zor, ...(hamle && { hamle }), y, ...(gem && { gem }), ...(kapi && { kapi }), ...(sarHiz && { sarHiz }), o: s.oran }); }).join(',\n')}\n];\n`);
}
