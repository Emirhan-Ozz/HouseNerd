// 200 bölümü üretir:  node test/bolum-uret.mjs            (bütün bölümler, assets/js/bolumler.js'i yazar)
//                     node test/bolum-uret.mjs 41 60      (yalnız bu aralık, ötekiler olduğu gibi kalır)
// Her bölüm: elle yazılmış tepsi biçimi + bölgenin tarifi + tohum. Hamle hakkını ve yıldız sınırlarını, bölümü defalarca oynayan
// "insan gibi" bilgisayar oyuncunun sonuçları belirler (hatalı oynar, gelecek şekerleri bilmez).
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Motor, enIyiHamle } from '../assets/js/motor.js';

const CIKTI = fileURLToPath(new URL('../assets/js/bolumler.js', import.meta.url));
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- tepsi biçimleri: sol yarı (orta sütun dahil), sağı aynadır ----------
const BICIM = {
  tepsi: [['Tepsi', 'Tray'], '..... ..... ..... ..... ..... ..... ..... ..... .....'],
  oval: [['Oval', 'Oval'], '#.... ..... ..... ..... ..... ..... ..... ..... #....'],
  yuvarlak: [['Yuvarlak', 'Round'], '##... #.... ..... ..... ..... ..... ..... #.... ##...'],
  baklava: [['Baklava', 'Diamond'], '###.. ##... #.... ..... ..... ..... #.... ##... ###..'],
  kalp: [['Kalp', 'Heart'], '#...# ..... ..... ..... ..... #.... ##... ###.. ####.'],
  simit: [['Simit', 'Bagel'], '#.... ..... ..... ...## ...## ...## ..... ..... #....'],
  kuleler: [['İki kule', 'Two towers'], '....# ....# ....# ....# ....# ..... ..... ..... .....'],
  kopru: [['Köprü', 'Bridge'], '..... ..... ..... ..... ...## ...## ...## ...## ...##'],
  papyon: [['Papyon', 'Bow tie'], '..... ..... #.... ##... ###.. ##... #.... ..... .....'],
  arti: [['Artı', 'Plus'], '##... ##... ..... ..... ..... ..... ..... ##... ##...'],
  tac: [['Taç', 'Crown'], '.##.# .#... ..... ..... ..... ..... ..... ..... .....'],
  hharfi: [['Merdiven', 'Ladder'], '...## ...## ..... ..... ...## ..... ..... ...## ...##'],
  pencere: [['Pencere', 'Window'], '..... ..... ..#.. ..... ..... ..... ..#.. ..... .....'],
  adalar: [['Dört ada', 'Four islands'], '....# ....# ....# ....# ##### ....# ....# ....# ....#'],
  semsiye: [['Şemsiye', 'Umbrella'], '##... #.... ..... ..... ..... .##.. ###.. ###.. ##...'],
  fincan: [['Çay bardağı', 'Tea glass'], '..... ..... #.... ##... ##... #.... ..... ..... #....'],
  seker: [['Şeker kâğıdı', 'Candy wrapper'], '.#... ..... ..... ..... #.... ..... ..... ..... .#...'],
  kelebek: [['Kelebek', 'Butterfly'], '...#. ..... ..... ..... #.... ..... ..... ..... ...#.'],
  cicek: [['Çiçek', 'Flower'], '#..#. ..... ..... #.... ..... #.... ..... ..... #..#.'],
  mantar: [['Mantar', 'Mushroom'], '##... #.... ..... ..... ..... ##... ##... ##... #....'],
  kapi: [['Kapı', 'Gate'], '#.... ..... ..... ..... ..... ...#. ...## ...## ...##'],
  zigzag: [['Testere', 'Zigzag'], '..... #.... ..... #.... ..... #.... ..... #.... .....'],
  sise: [['Şişe', 'Bottle'], '###.. ###.. ##... #.... ..... ..... ..... ..... .....'],
  gulen: [['Gülen yüz', 'Smile'], '#.... ..... ..#.. ..#.. ..... ..... .#... ..### #....'],
};
const KUCUK = { kare7: [['Küçük tepsi', 'Small tray'], '.... .... .... .... .... .... ....'], oval7: [['Tabak', 'Plate'], '#... .... .... .... .... .... #...'], uzun7: [['Uzun tepsi', 'Long tray'], '.... .... .... .... .... .... .... ....'], kalp7: [['Minik kalp', 'Tiny heart'], '#..# .... .... .... #... ##.. ###.'], baklava7: [['Minik baklava', 'Small diamond'], '##.. #... .... .... .... #... ##..'] };
const ayna = s => s.split(' ').map(q => q + [...q.slice(0, -1)].reverse().join(''));

// ---------- yerleşim kalıpları: hangi kareler seçilsin ----------
const KALIP = {
  alt: (x, y, w, h, n) => y >= h - n, orta: (x, y, w, h, n) => Math.abs(x - (w - 1) / 2) <= n && Math.abs(y - (h - 1) / 2) <= n, dama: (x, y) => (x + y) % 2 === 0, seyrek: (x, y) => x % 2 === 0 && y % 2 === 1, noktali: (x, y) => x % 3 === 1 && y % 3 === 1,
  cerceve: (x, y, w, h) => !x || !y || x === w - 1 || y === h - 1, sutun: (x, y, w) => x === 1 || x === w - 2, ortasutun: (x, y, w) => Math.abs(x - (w - 1) / 2) < 1, kose: (x, y, w, h, n) => Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y) < n + 1, capraz: (x, y, w, h) => x === y || x === w - 1 - y,
  halka: (x, y, w, h) => { const d = Math.max(Math.abs(x - (w - 1) / 2), Math.abs(y - (h - 1) / 2)); return d > 1.4 && d < 2.6; }, serit: (x, y, w, h) => y === (h >> 1) || y === (h >> 1) + 1, dalga: (x, y) => y >= 4 && (y + (x % 4 < 2 ? 0 : 1)) % 3 === 0, vharfi: (x, y, w, h) => Math.abs(Math.abs(x - (w - 1) / 2) - (h - 2 - y) * .8) < .9, taban: (x, y, w, h) => y === h - 1 || y === h - 3,
};
const TAM = { pudra: ['orta', 'alt', 'dama', 'capraz', 'halka', 'cerceve', 'serit', 'vharfi', 'sutun', 'kose', 'dalga'], biskuvi: ['alt', 'serit', 'seyrek', 'kose', 'noktali', 'taban', 'halka', 'capraz', 'sutun'], pamuk: ['serit', 'dama', 'halka', 'capraz', 'kose', 'sutun', 'seyrek', 'orta'], karamel: ['kose', 'alt', 'noktali', 'orta', 'ortasutun'], kavanoz: ['noktali', 'seyrek', 'kose', 'taban'] };

const BOLGE = [['pudra'], ['biskuvi'], ['yumurta'], ['karamel'], ['bant'], ['kavanoz'], ['kase'], ['pamuk'], ['recel'], ['uzay']].map(x => x[0]);

/** n numaralı bölümün taslağı (hamlesi ve yıldızları sonra ölçülür) */
export function taslak(n, dene = 0) {
  const r = rng(n * 7919 + dene * 104729), bolge = Math.floor((n - 1) / 20), s = (n - 1) % 20 + 1, sec = a => a[Math.floor(r() * a.length)], ana = BOLGE[bolge]; let ad, satir;
  const kucuk = bolge === 0 && s <= 7; if (kucuk) { const k = ['kare7', 'kare7', 'oval7', 'uzun7', 'baklava7', 'kalp7', 'uzun7'][s - 1]; ad = KUCUK[k][0]; satir = ayna(KUCUK[k][1]); }
  else {
    const adlar = Object.keys(BICIM), uygun = ana === 'yumurta' || ana === 'bant' ? ['tepsi', 'oval', 'yuvarlak', 'papyon', 'arti', 'tac', 'pencere', 'fincan', 'seker', 'kelebek', 'mantar', 'zigzag', 'sise', 'cicek', 'kuleler', 'kopru'] : adlar;
    const k = s === 1 || s === 2 ? sec(['tepsi', 'oval', 'yuvarlak']) : uygun[(n * 5 + bolge * 3 + dene) % uygun.length]; ad = BICIM[k][0]; satir = ayna(BICIM[k][1]);
    const kes = s < 4 ? 1 : r() < .35 ? 1 : 0; if (kes && k !== 'kalp' && k !== 'adalar') satir = satir.slice(0, 8); if (bolge === 0 && s < 12) satir = satir.slice(0, 8);
  }
  const w = satir[0].length, h = satir.length, A = satir.map(q => [...q].map(c => (c === '#' ? '#' : '.'))), Z = satir.map(q => [...q].map(() => '_')), hedef = {}, kav = {}; let bant = null, yer = null;
  const bos = (x, y) => x >= 0 && y >= 0 && x < w && y < h && A[y][x] === '.', hepsi = f => { const o = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (A[y][x] === '.' && f(x, y)) o.push([x, y]); return o; };
  const kalip = (tip, ad2, en) => { const k = ad2 || sec(TAM[tip]); let l = hepsi((x, y) => KALIP[k](x, y, w, h, 1 + Math.floor(r() * 2))); if (en && l.length > en) { // bakışımlı seyrelt
    const c = new Map(); for (const [x, y] of l) { const a = Math.min(x, w - 1 - x) + ',' + y; (c.get(a) || c.set(a, []).get(a)).push([x, y]); } const g = [...c.values()]; for (let i = g.length - 1; i > 0; i--) { const q = Math.floor(r() * (i + 1));[g[i], g[q]] = [g[q], g[i]]; } l = []; for (const q of g) if (l.length + q.length <= en) l.push(...q); } return l; };
  const zor = s === 20 ? 3 : s % 5 === 0 ? 2 : s > 12 ? 1 : 0, ilk = s <= 3, dolu = [];
  const koy = {
    renk(k = 1) { const c = [1, 2, 3, 4, 5].sort(() => r() - .5).slice(0, k); for (const i of c) hedef['r' + i] = Math.round((18 + s * .6 + bolge + r() * 14) / 1) - (k - 1) * 5; },
    pudra() { const l = kalip('pudra', ilk ? 'orta' : null, 18 + zor * 6 + Math.floor(r() * 8)); for (const [x, y] of l) Z[y][x] = bolge + s / 20 > .6 && r() < .2 + zor * .15 ? 'U' : 'u'; hedef.pudra = 1; },
    biskuvi() { const l = kalip('biskuvi', ilk ? 'alt' : null, 10 + zor * 3 + Math.floor(r() * 5)); for (const [x, y] of l) A[y][x] = ilk ? 'b' : ['b', 'b', 'B', 'B', 'C'][Math.floor(r() * (2 + Math.min(3, zor + (bolge > 3 ? 1 : 0))))]; hedef.biskuvi = l.length; dolu.push('biskuvi'); },
    karamel() { const l = kalip('karamel', ilk ? 'kose' : null, 4 + zor * 2 + Math.floor(r() * 3)); for (const [x, y] of l) A[y][x] = 'k'; hedef.karamel = 1; },
    pamuk() { const l = kalip('pamuk', ilk ? 'serit' : null, 12 + zor * 3 + Math.floor(r() * 6)); for (const [x, y] of l) A[y][x] = !ilk && r() < .2 + zor * .12 ? 'P' : 'p'; hedef.pamuk = l.length; },
    kavanoz() { const l = kalip('kavanoz', ilk ? 'noktali' : null, 4 + zor + Math.floor(r() * 3)); l.forEach(([x, y], i) => { A[y][x] = '*'; kav[y * w + x] = [1 + (Math.min(x, w - 1 - x) + y) % 5, ilk ? 1 : 2 + (r() < .3 + zor * .1 ? 1 : 0)]; }); hedef.kavanoz = l.length; },
    kase() { const yer_ = [[Math.floor(w / 2) - 1, 3], [1, h - 4], [w - 3, h - 4], [Math.floor(w / 2) - 1, h - 3], [1, 2], [w - 3, 2], [0, 4], [w - 2, 4]], cift = s <= 2 ? [0] : sec([[1, 2], [4, 5], [1, 2, 0], [6, 7], [3, 4, 5], [1, 2, 4, 5]]); let k = 0; for (const i of cift) { const [x, y] = yer_[i]; if ([[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => bos(x + a, y + b))) { A[y][x] = 'K'; A[y][x + 1] = A[y + 1][x] = A[y + 1][x + 1] = 'q'; k++; } } if (!k) for (let y = 2; y < h - 2 && !k; y++) for (let x = 1; x < w - 2 && !k; x++) if ([[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => bos(x + a, y + b))) { A[y][x] = 'K'; A[y][x + 1] = A[y + 1][x] = A[y + 1][x + 1] = 'q'; k++; } hedef.kase = k; },
    yumurta() { const k = 2 + Math.min(3, zor) + (s > 8 ? 1 : 0), sut = [...Array(w).keys()].filter(x => bos(x, 0) || bos(x, 1)).sort(() => r() - .5).slice(0, 2); for (const x of sut) { const y = bos(x, 0) ? 0 : 1; A[y][x] = 'o'; } for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) if (A[y][x] !== '#') { Z[y][x] = 's'; break; } hedef.yumurta = Math.max(sut.length, k); },
    recel() { const l = kalip('pudra', sec(['orta', 'kose', 'noktalı', 'ortasutun', 'capraz'].filter(k => KALIP[k])), ilk ? 9 : 5 + Math.floor(r() * 3)); (l.length ? l : [[w >> 1, h >> 1]]).forEach(([x, y]) => { Z[y][x] = 'r'; }); hedef.recel = 1; },
    bant() {
      const l = [], sat = (y, ters) => { const q = []; for (let x = 0; x < w; x++) { if (!bos(x, y) || Z[y][x] === 's') return false; q.push(y * w + x); } l.push(ters ? q.reverse() : q); return true; }, halka = (x1, y1, x2, y2) => { const q = []; for (let x = x1; x < x2; x++) q.push([x, y1]); for (let y = y1; y < y2; y++) q.push([x2, y]); for (let x = x2; x > x1; x--) q.push([x, y2]); for (let y = y2; y > y1; y--) q.push([x1, y]); if (!q.every(([x, y]) => bos(x, y) && Z[y][x] !== 's')) return false; l.push(q.map(([x, y]) => y * w + x)); return true; };
      const m = s === 1 ? 0 : s % 4; if (m === 0) sat(h >> 1) || sat((h >> 1) + 1); else if (m === 1) { sat(2); sat(h - 3, 1); } else if (m === 2) halka(1, 1, w - 2, h - 2) || halka(2, 2, w - 3, h - 3); else halka(2, 2, w - 3, h - 3) || sat(h - 2);
      if (!l.length) for (let y = 2; y < h - 1 && !l.length; y++) sat(y); bant = l.length ? l : null;
    },
    uzay() { yer = 'don'; },
  };
  // tarif: bölgenin yeni malzemesi, sonra eski malzemelerle karışır
  const eski = BOLGE.slice(0, bolge).filter(x => !['bant', 'uzay', 'recel'].includes(x)), yan = () => sec(eski.length ? eski : ['pudra']);
  if (bolge === 0) { if (s <= 5) koy.renk(s < 3 ? 1 : 2); else if (s <= 8) koy.pudra(); else if (s % 3 === 0) koy.renk(3); else { koy.pudra(); if (s % 2) koy.renk(1); } }
  else if (ana === 'bant' || ana === 'uzay') { koy[ana](); if (ilk) koy.renk(2); else { koy[yan()](); if (s % 3 === 0) koy.renk(1); else if (s > 9) koy.pudra(); } }
  else { koy[ana](); if (!ilk) { if (s % 4 === 0) koy.renk(1); else if (s % 4 === 2 && ana !== 'recel') koy.pudra(); else if (s > 5 && s % 4 !== 1) { const y = yan(); if (!hedef[y] && !(ana === 'recel' && y === 'pudra')) koy[y](); } if (zor > 1 && Object.keys(hedef).length < 2) koy.renk(1); } }
  if (hedef.recel && Object.keys(hedef).length > 1) delete hedef.pudra;
  if (hedef.recel) for (const q of Z) q.forEach((c, i) => { if (c === 'u' || c === 'U') q[i] = '_'; }); // reçelli tepside pudra olmaz
  const harita = A.map((q, y) => q.map((c, x) => c + Z[y][x]).join('')), renk = bolge === 0 && s <= 4 ? 4 : hedef.recel || hedef.yumurta ? (s % 5 === 1 ? 4 : 5) : s === 20 ? 5 : s % 7 === 0 ? 4 : 5;
  const b = { w, h, harita: harita.map(q => q.replace(/\*/g, '.')), renk, hamle: 60, hedef, ad }; if (bant) b.bant = bant; if (Object.keys(kav).length) b.kavanoz = kav; if (yer) b.yercekimi = yer; return b;
}

/** İnsan gibi oynar: üçte bir ihtimalle rastgele, yoksa gözüne iyi görünen */
export function insanOyna(b, tohum, hamle = b.hamle, ustalik = .68, gurultu = .45) {
  const m = new Motor({ ...b, hamle }, tohum), r = rng(tohum * 31 + 7); m.kayit = false; const yol = [];
  while (!m.durum) { const l = m.hamleler(); if (!l.length) break; const h = r() < ustalik ? enIyiHamle(m, r, gurultu) : l[Math.floor(r() * l.length)]; yol.push([h[0], h[1]]); m.oyna(h[0], h[1]); }
  return { m, yol, kazandi: m.durum === 'kazandi', kullanilan: hamle - m.hamle };
}
const yuzde = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
export const hedefOran = n => { const bolge = Math.floor((n - 1) / 20), s = (n - 1) % 20 + 1; return Math.max(.5, .93 - bolge * .018 - s * .006 - (s === 20 ? .16 : s % 10 === 0 ? .12 : s % 5 === 0 ? .07 : 0)); };

function olc(n) {
  let en = null;
  for (let d = 0; d < 14; d++) {
    const b = taslak(n, d), N = 24; let m; try { m = new Motor(b, 1); } catch { continue; } if (!m.hamleVar() || m.gruplar().length || m.hedef.some(h => h.kalan <= 0)) continue;
    const g = []; for (let i = 0; i < N; i++) g.push(insanOyna(b, 1000 + i, 60)); const bitti = g.filter(x => x.kazandi), son = g.map(x => (x.kazandi ? x.kullanilan : 99)).sort((a, b) => a - b), med = yuzde(son, .5), q = yuzde(son, hedefOran(n));
    const iyi = q >= 11 && q <= (n < 20 ? 28 : 36) && med >= 7, uzak = Math.abs(Math.min(q, 80) - 23); if (!en || uzak < en.uzak) en = { b, uzak, d }; if (iyi && bitti.length >= N * .8) { en = { b, uzak: 0, d }; break; }
  }
  const { b, d } = en, N = 90, son = []; for (let i = 0; i < N; i++) { const g = insanOyna(b, 5000 + i, 60); son.push(g.kazandi ? g.kullanilan : 99); } son.sort((a, b) => a - b);
  b.hamle = Math.max(8, Math.min(48, yuzde(son, hedefOran(n)) + 1));
  const puan = []; let kaz = 0, kanit = null; for (let i = 0; i < N; i++) { const g = insanOyna(b, 9000 + i); if (g.kazandi) { kaz++; if (!kanit || g.yol.length < kanit[1].length) kanit = [9000 + i, g.yol]; g.m.solen(); puan.push(g.m.puan); } } puan.sort((a, b) => a - b);
  const yv = v => Math.round(v / 500) * 500, y2 = puan.length ? yv(yuzde(puan, .3)) : 5000, y3 = puan.length ? Math.max(y2 + 1000, yv(yuzde(puan, .72))) : 9000; b.yildiz = [y2, y3];
  return { n, b, d, oran: kaz / N, kanit };
}

if (!isMainThread) { parentPort.on('message', n => { parentPort.postMessage(olc(n)); }); }
else if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [bas, bit] = [+(process.argv[2] || 1), +(process.argv[3] || process.argv[2] || 200)], t0 = Date.now(), cik = {}; if (existsSync(CIKTI)) { const { BOLUMLER, OLCUM } = await import(pathToFileURL(CIKTI).href); BOLUMLER.forEach((b, i) => { cik[i + 1] = { b, oran: OLCUM[i] }; }); }
  const is = []; for (let n = bas; n <= bit; n++) is.push(n); is.reverse(); let kal = is.length;
  await new Promise(ok => { for (let i = 0; i < Math.min(8, is.length); i++) { const w = new Worker(fileURLToPath(import.meta.url)); const ver = () => { const n = is.pop(); if (n) w.postMessage(n); else w.terminate(); }; w.on('message', x => { cik[x.n] = x; if (--kal % 20 === 0) console.log(`kalan ${kal}  ${((Date.now() - t0) / 1000).toFixed(0)} sn`); if (!kal) ok(); ver(); }); w.on('error', e => { console.error(e); process.exit(1); }); ver(); } });
  const l = Object.keys(cik).map(Number).sort((a, b) => a - b);
  writeFileSync(CIKTI, `// node test/bolum-uret.mjs yazdı, elle değiştirme. Harita simgeleri motor.js'in başında.\nexport const BOLUMLER = [\n${l.map(n => JSON.stringify(cik[n].b)).join(',\n')}\n];\n/** İnsan gibi oynayan bilgisayarın kazanma oranı */\nexport const OLCUM = ${JSON.stringify(l.map(n => +cik[n].oran.toFixed(2)))};\n`);
  for (const n of l.filter(n => n >= bas && n <= bit)) { const { b, oran, d } = cik[n]; console.log(`${String(n).padStart(3)} ${b.ad[0].padEnd(14)} hamle ${String(b.hamle).padStart(2)}  oran ${(oran * 100).toFixed(0).padStart(3)}  hedef ${(hedefOran(n) * 100).toFixed(0)}  dene ${d}  ${JSON.stringify(b.hedef)}  yıldız ${b.yildiz}`); }
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} sn`); process.exit(0);
}
