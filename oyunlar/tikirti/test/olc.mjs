// Zorluk ölçümü: node test/olc.mjs   (bulmaca.js'teki bir sayıyı değiştirince çalıştır)
import { EVLER, uret, rasgele, cevre, KOKU, SU, SES, YANLIS } from '../assets/js/bulmaca.js';
const N = 400, kar = (l, r) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
for (let b = 0; b < 3; b++) {
  const r = rasgele(9), T = {}, bas = performance.now(); let enUzun = 0; const ad = ['tahminsiz en iyi', 'yarı yarıyaysa kapı çalan', 'insan gibi', 'insan gibi, dalgın', 'rastgele dinleyen', 'dinlemeden kapı çalan']; ad.forEach(a => { T[a] = { top: 0, kazan: 0 }; });
  for (let t = 1; t <= N; t++) {
    const t0 = performance.now(), p = uret(t, b); enUzun = Math.max(enUzun, performance.now() - t0); const { cozucu: c, odalar: od } = p, g = c.l.findIndex(x => x.every((k, j) => k === p.dolu[od[j]])), o = q => c.obs[g * c.R + q];
    /** esik: en olası (oda, komşu) çifti bu olasılığa ulaşınca kapıyı çal */
    const oyna = (sec, esik) => { let i = c.hepsi, n = 0; const bul = new Set(); while (bul.size < od.length && n < 40) { let e = [0]; od.forEach((_, j) => { if (bul.has(j)) return; const s = {}; for (const x of i) s[c.l[x][j]] = (s[c.l[x][j]] || 0) + 1; for (const q in s) if (s[q] / i.length > e[0] + 1e-9) e = [s[q] / i.length, j, +q]; }); if (e[0] >= esik - 1e-9) { const d = c.l[g][e[1]] === e[2]; i = i.filter(x => (c.l[x][e[1]] === e[2]) === d); d ? bul.add(e[1]) : n += YANLIS; } else { const q = sec(i); i = c.ele(i, q, o(q)); n++; } } return n; };
    /** Bilmediği en çok izi duyacağı odayı seçer; dalgın olan üçte bir rastgele odaya gider */
    const insan = dalgin => { const bil = new Set(), gor = new Set(); return () => { let en = [-1]; for (let q = 0; q < c.R; q++) { if (gor.has(q)) continue; const [a, u, s, g2] = cevre(p.ev, q), y = [[a, KOKU], [u, SU], [s, SES], [g2, SES]].filter(([z, iz]) => z >= 0 && p.dolu[z] && !bil.has(z * 8 + iz)); const puan = r() < dalgin ? r() * 9 : y.length + r() * .5; if (puan > en[0]) en = [puan, q, y]; } gor.add(en[1]); en[2].forEach(([z, iz]) => bil.add(z * 8 + iz)); return en[1]; }; };
    const s = kar([...Array(c.R).keys()], r); let k = 0;
    [[i => c.enIyi(i), 1], [i => c.enIyi(i), .5], [insan(0), 1], [insan(.33), 1], [() => s[k++ % s.length], 1], [() => 0, 0]].forEach(([f, e], j) => { const n = oyna(f, e); T[ad[j]].top += n; T[ad[j]].kazan += n < p.gece; });
  }
  console.log(`\n${EVLER[b].ad} ev (${EVLER[b].en}x${EVLER[b].kat}, ${EVLER[b].kim.length} komşu, ${uret(1, b).gece} saatlik gece): üretim ortalama ${((performance.now() - bas) / N).toFixed(1)} ms (ölçüm dahil), en uzun üretim ${enUzun.toFixed(0)} ms`);
  for (const a of ad) console.log(`  ${a.padEnd(26)} ${(T[a].top / N).toFixed(1)} saat, gün ağarmadan bitiren %${(T[a].kazan / N * 100).toFixed(0)}`);
}
const p = uret(1, 2); console.log('\n1. gün, derece', p.derece); for (let y = 0; y < 4; y++) console.log('  ' + p.dolu.slice(y * 3, y * 3 + 3).join(' '));
