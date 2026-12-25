// Bütün örgüleri kurar; bozuk sayı var mı, üçgen sayısı ve yükseklikler makul mü diye bakar.  node test/orgu.mjs
import { ORGULER } from '../assets/js/esyalar.js'; import { O } from '../assets/js/orgu.js';
let t = 0, hata = 0; const l = [], b = performance.now();
for (const a in ORGULER) { const o = new O(); ORGULER[a](o); const k = o.v.findIndex(v => !Number.isFinite(v)); if (k >= 0 || !o.i.length) { hata++; console.log('bozuk örgü', a, k); } let y0 = 9e9, y1 = -9e9; for (let i = 1; i < o.v.length; i += 12) { y0 = Math.min(y0, o.v[i]); y1 = Math.max(y1, o.v[i]); } l.push(`${a} ${o.i.length / 3} (${y0.toFixed(2)}..${y1.toFixed(2)})`); t += o.i.length / 3; }
console.log(`${l.length} örgü, ${t} üçgen, ${Math.round(performance.now() - b)} ms, ${hata} bozuk`); if (process.argv[2]) console.log(l.join('\n')); process.exit(hata ? 1 : 0);
