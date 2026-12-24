// Bulmacaların zorluğunu ölçer: node test/olc.mjs
import { uret, durum, it, rasgele } from '../assets/js/bulmaca.js';
const r = rasgele(5), gauss = s => { const u = Math.sqrt(-2 * Math.log(r() || 1e-9)) * s, a = r() * 6.283; return [u * Math.cos(a), u * Math.sin(a)]; };
const N = 400, yuzde = v => String(Math.round(v * 100)).padStart(3) + '%';
for (const k of [0, 1, 2]) {
  const t0 = performance.now(), b = Array.from({ length: N }, (_, i) => uret(i + 1, k)), ms = (performance.now() - t0) / N;
  const oyna = (f, tekrar = 1) => { let renk = 0, goz = 0, yRenk = 0, yGoz = 0, top = 0; for (const B of b) for (let q = 0; q < tekrar; q++) { const d = durum(B.map((x, i) => ({ yer: f(x, i, B), r: x.r })), B); renk += d.every(v => v > 0); goz += d.every(v => v === 2); yRenk += d.filter(v => v).length / d.length; yGoz += d.filter(v => v === 2).length / d.length; top++; } return [renk, goz, yRenk, yGoz].map(v => yuzde(v / top)).join('  '); };
  const kayma = b.flatMap(B => B.slice(0, -1).map(x => Math.hypot(x.cozum[0] - x.yildiz[0], x.cozum[1] - x.yildiz[1])));
  console.log(`\nKağıt ${k + 1}: ${b[0].length} yıldız, üretim ${ms.toFixed(1)} ms, ortalama kayma ${(kayma.reduce((a, c) => a + c, 0) / kayma.length).toFixed(0)}, en çok ${Math.max(...kayma).toFixed(0)}`);
  console.log('                        hepsi renkte / hepsi gözde / yıldız başı renk / göz');
  console.log('  çözüm birebir         ' + oyna(x => x.cozum));
  console.log('  saf (yıldızın üstüne) ' + oyna(x => x.yildiz));
  // yalnız bir sonraki damlayı hesaba katan oyuncu
  console.log('  yalnız sonrakini gören' + oyna((x, i, B) => { if (i === B.length - 1) return x.yildiz; const s = B[i + 1], dx = x.yildiz[0] - s.yildiz[0], dy = x.yildiz[1] - s.yildiz[1], d = Math.hypot(dx, dy), k = Math.sqrt(Math.max(.05, 1 - s.r * s.r / (d * d))); return [s.yildiz[0] + dx * k, s.yildiz[1] + dy * k]; }));
  for (const s of [8, 14, 20, 28]) console.log(`  çözüm ± ${String(s).padEnd(2)} birim hata ` + oyna(x => { const g = gauss(s); return [x.cozum[0] + g[0], x.cozum[1] + g[1]]; }, 5));
}
