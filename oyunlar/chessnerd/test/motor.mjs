// Motorun testi: node test/motor.mjs            taktik ve sağlamlık
//               node test/motor.mjs turnuva 30 4   5. seviyeyi 4. seviyeyle 30 oyun oynatır. Son sayı yazılmazsa bütün çiftler sırayla.
//               6-7-8 yavaştır; dördüncü sayı düşünme bütçesini ikisinde de o kadar böler (turnuva 20 7 8)
import assert from 'node:assert/strict';
import { Konum, uci } from '../assets/js/satranc.js';
import { Motor, degerlendir, rakipHamlesi, matHamle, SEVIYELER } from '../assets/js/motor.js';

const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

if (process.argv[2] === 'turnuva') {
  const adet = +process.argv[3] || 20, tek = +process.argv[4] || 0, bol = +process.argv[5] || 1, r = rng(5);
  for (const s of SEVIYELER) { if (s.dugum) s.dugum /= bol; if (s.sure) s.sure /= bol; }
  for (let s = tek || 1; s < (tek ? tek + 1 : SEVIYELER.length); s++) {
    let puan = 0, berabere = 0, boy = 0; const a = new Motor(18), b = new Motor(18);
    for (let o = 0; o < adet; o++) {
      const k = new Konum(); let son;
      for (let i = 0; i < 4; i++) { const l = k.hamleler(); k.yap(l[Math.floor(r() * l.length)]); }
      while (!(son = k.sonuc()) && k.yigin.length < 6 * 240) { const guclu = (k.sira === 0) === (o % 2 === 0); k.yap(guclu ? rakipHamlesi(a, k, s + 1, r) : rakipHamlesi(b, k, s, r)); }
      boy += k.yigin.length / 6;
      if (!son || son.kazanan === null) { puan += .5; berabere++; } else puan += (son.kazanan === 0) === (o % 2 === 0) ? 1 : 0;
    }
    const y = puan / adet;
    console.log(`seviye ${s + 1} - ${s}:  %${Math.round(y * 100)}  (berabere ${berabere}, ortalama ${Math.round(boy / adet / 2)} hamle)`);
  }
  process.exit();
}

let gecen = 0; const dene = (ad, f) => { const t = performance.now(); f(); gecen++; console.log(`  tamam  ${ad}  ${Math.round(performance.now() - t)} ms`); };
const m = new Motor();
const bul = (fen, o) => { m.temizle(); const k = new Konum(fen), s = m.ara(k, o); assert.equal(k.fen(), new Konum(fen).fen(), 'konum bozuldu'); assert.equal(k.yigin.length, 0); return { ...s, ilk: uci(s.yollar[0].pv[0]), puan: s.yollar[0].puan, pv: s.yollar[0].pv.map(uci) }; };

dene('değerlendirme iki renkte simetrik', () => {
  const cevir = f => { const [y, s, r, , a, b] = f.split(' '); const ters = c => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()); return [y.split('/').reverse().map(x => [...x].map(ters).join('')).join('/'), s === 'w' ? 'b' : 'w', r === '-' ? '-' : [...r].map(ters).join(''), '-', a, b].join(' '); };
  const r = rng(3); for (let o = 0; o < 40; o++) { const k = new Konum(); for (let i = 0; i < 90; i++) { const l = k.hamleler(); if (!l.length) break; k.yap(l[Math.floor(r() * l.length)]); assert.equal(degerlendir(k), degerlendir(new Konum(cevir(k.fen()))), k.fen()); } }
});
for (const [ad, fen, n] of [
  ['1 hamlede mat', '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 1],
  ['2 hamlede mat (vezir fedası)', 'r1bq2r1/b4pk1/p1pp1p2/1p2pP2/1P2P1PB/3P4/1PPQ2P1/R3K2R w KQ - 0 1', 2],
  ['3 hamlede mat', 'r5rk/5p1p/5R2/4B3/8/8/7P/7K w - - 0 1', 3],
]) dene(ad, () => { const s = bul(fen, { derinlik: 9 }); assert.equal(matHamle(s.puan), n, s.pv.join(' ')); });
for (const [fen, iyi] of [ // taktik seti (Win at Chess kitabındaki konumlardan)
  ['2rr3k/pp3pp1/1nnqbN1p/3pN3/2pP4/2P3Q1/PPB4P/R4RK1 w - - 0 1', 'g3g6'],
  ['5rk1/1ppb3p/p1pb4/6q1/3P1p1r/2P1R2P/PP1BQ1P1/5RKN w - - 0 1', 'e3g3'], ['r1bq2rk/pp3pbp/2p1p1pQ/7P/3P4/2PB1N2/PP3PPR/2KR4 w - - 0 1', 'h6h7'],
  ['5k2/6pp/p1qN4/1p1p4/3P4/2PKP2Q/PP3r2/3R4 b - - 0 1', 'c6c4'], ['7k/p7/1R5K/6r1/6p1/6P1/8/8 w - - 0 1', 'b6b7'],
  ['rnbqkb1r/pppp1ppp/8/4P3/6n1/7P/PPPNPPP1/R1BQKBNR b KQkq - 0 1', 'g4e3'], ['r4q1k/p2bR1rp/2p2Q1N/5p2/5p2/2P5/PP3PPP/R5K1 w - - 0 1', 'e7f7'],
]) dene('taktik ' + iyi, () => { const s = bul(fen, { sure: 2500 }); assert.equal(s.ilk, iyi, `${s.pv.join(' ')} puan ${s.puan} derinlik ${s.derinlik}`); });
for (const [ad, fen] of [['vezirle mat', '8/8/8/4k3/8/8/8/KQ6 w - - 0 1'], ['kaleyle mat', '8/8/8/4k3/8/8/8/KR6 w - - 0 1'], ['iki fille mat', '8/8/8/4k3/8/8/8/KBB5 w - - 0 1']]) dene(ad, () => {
  const k = new Konum(fen); m.temizle(); let son; while (!(son = k.sonuc())) k.yap(m.ara(k, { dugum: 150000 }).yollar[0].pv[0]); assert.equal(son.tur, 'mat', son.tur + ' ' + k.fen()); });
dene('çoklu yol sıralı ve birbirinden farklı', () => { m.temizle(); const s = m.ara(new Konum(), { derinlik: 8, coklu: 3 }); assert.equal(s.yollar.length, 3); assert.equal(new Set(s.yollar.map(y => y.pv[0])).size, 3); assert.ok(s.yollar[0].puan >= s.yollar[1].puan && s.yollar[1].puan >= s.yollar[2].puan); });
dene('bütün yollar oynanabilir hamlelerden', () => { const r = rng(11); for (let o = 0; o < 12; o++) { const k = new Konum(); for (let i = 0; i < 16 + o * 5; i++) { const l = k.hamleler(); if (l.length < 2) break; k.yap(l[Math.floor(r() * l.length)]); } const f = k.fen(); for (const y of m.ara(k, { dugum: 30000, coklu: 3 }).yollar) { const z = new Konum(f); for (const h of y.pv) { assert.ok(z.hamleler().includes(h), uci(h) + ' ' + f); z.yap(h); } } } });
dene('her seviye yasal hamle verir', () => { for (let s = 1; s <= 8; s++) { const k = new Konum('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3'); assert.ok(k.hamleler().includes(rakipHamlesi(m, k, s, rng(s)))); } });
{ m.temizle(); const s = m.ara(new Konum('r1bq1rk1/pp2bppp/2n1pn2/3p4/3P4/2N1PN2/PP2BPPP/R1BQ1RK1 w - - 0 9'), { sure: 3000 }); console.log(`\n${gecen} test geçti. Hız: saniyede ${Math.round(s.dugum / 3000)} bin konum, 3 saniyede derinlik ${s.derinlik}`); }
