// Satranç kurallarının testi: node test/kural.mjs   (--uzun: daha derin sayımlar)
// Sayımlar satranç programcılarının kullandığı bilinen konumlardır; tek bir yanlış kural sayıyı bozar.
import assert from 'node:assert/strict';
import { Konum, perft, pgnOku, pgnYaz, uci, BASLANGIC } from '../assets/js/satranc.js';

const uzun = process.argv.includes('--uzun');
const SAYIM = [
  ['başlangıç', BASLANGIC, [20, 400, 8902, 197281, 4865609]],
  ['kiwipete', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039, 97862, 4085603]],
  ['oyunsonu', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238, 674624]],
  ['terfi', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467, 422333]],
  ['karışık', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486, 62379, 2103487]],
  ['simetrik', 'r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10', [46, 2079, 89890, 3894594]],
];
let gecen = 0;
const dene = (ad, f) => { f(); gecen++; console.log('  tamam  ' + ad); };

for (const [ad, fen, beklenen] of SAYIM) dene('perft ' + ad, () => {
  const k = new Konum(fen), h = [k.h1, k.h2];
  beklenen.forEach((n, i) => { if (n > 500000 && !uzun) return; assert.equal(perft(k, i + 1), n, `derinlik ${i + 1}`); });
  assert.equal(k.fen(), fen); assert.deepEqual([k.h1, k.h2], h);
});

dene('hash artımlı ve sıfırdan aynı', () => {
  let s = 7; const r = n => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s % n; };
  for (let o = 0; o < 60; o++) { const k = new Konum(); for (let i = 0; i < 120; i++) { const l = k.hamleler(); if (!l.length) break; k.yap(l[r(l.length)]); const y = new Konum(k.fen()); assert.deepEqual([k.h1, k.h2], [y.h1, y.h2], k.fen()); } }
});
dene('san yazılan her hamle geri okunur', () => {
  let s = 99; const r = n => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >> 8) % n; };
  for (let o = 0; o < 40; o++) { const k = new Konum(); for (let i = 0; i < 100; i++) { const l = k.hamleler(); if (!l.length) break; const yaz = l.map(m => k.san(m)); assert.equal(new Set(yaz).size, l.length, k.fen()); l.forEach((m, j) => assert.equal(k.sanOku(yaz[j]), m, yaz[j] + ' ' + k.fen())); k.yap(l[r(l.length)]); } }
});
const oyna = (sanlar, fen) => { const k = new Konum(fen); sanlar.split(' ').forEach(s => { const m = k.sanOku(s); assert.ok(m, s); k.yap(m); }); return k; };
dene('çoban matı', () => assert.deepEqual(oyna('e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7').sonuc(), { tur: 'mat', kazanan: 0 }));
dene('pat', () => assert.equal(new Konum('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1').sonuc().tur, 'pat'));
dene('üç tekrar', () => { const k = oyna('Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1'); assert.equal(k.sonuc(), null); k.yap(k.sanOku('Ng8')); assert.equal(k.sonuc().tur, 'tekrar'); });
dene('elli hamle', () => assert.equal(new Konum('4k3/8/8/8/8/8/4R3/4K3 b - - 100 80').sonuc().tur, 'elli'));
dene('yetersiz taş', () => {
  for (const f of ['4k3/8/8/8/8/8/8/4K3', '4k3/8/8/8/8/8/8/4KN2', '4k3/8/8/8/8/8/8/2B1K3', '2b1k3/8/8/8/8/8/8/4KB2']) assert.equal(new Konum(f + ' w - - 0 1').yetersiz(), true, f);
  for (const f of ['4k3/8/8/8/8/8/P7/4K3', '4kn2/8/8/8/8/8/8/4KN2', '4kb2/8/8/8/8/8/8/4KB2']) assert.equal(new Konum(f + ' w - - 0 1').yetersiz(), false, f);
});
dene('geçerken alma yalnızca hemen sonra', () => { assert.ok(oyna('e4 a6 e5 d5').sanOku('exd6')); assert.equal(oyna('e4 a6 e5 d5 a3 a5').sanOku('exd6'), 0); });
dene('açmazdaki piyon geçerken alamaz', () => { const k = new Konum('8/8/8/K2pP2r/8/8/8/7k w - d6 0 1'); assert.equal(k.hamleler().some(m => uci(m) === 'e5d6'), false); });
dene('vurulan kareden rok yok', () => { assert.equal(new Konum('4k3/8/8/8/8/5r2/8/4K2R w K - 0 1').sanOku('O-O'), 0); assert.ok(new Konum('4k3/8/8/8/8/7r/8/4K2R w K - 0 1').sanOku('O-O')); });
dene('bozuk fen reddedilir', () => { for (const f of ['', 'abc', '8/8/8/8/8/8/8/8 w - - 0 1', 'kk6/8/8/8/8/8/8/K7 w - - 0 1', 'P3k3/8/8/8/8/8/8/4K3 w - - 0 1', '4k3/4R3/8/8/8/8/8/4K3 w - - 0 1', 'rnbqkbnr/pppppppp/9/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1']) assert.throws(() => new Konum(f), undefined, f); });
dene('pgn: yorum, varyant, nag, sonuç', () => {
  const p = pgnOku('[White "A \\"B\\""]\n[Black "C"]\n\n1. e4 {[%clk 0:03:00] iyi} e5 (1... c5 2. Nf3 (2. c3 d5) 2... d6) 2. Nf3! $1 Nc6?! 3.Bb5 a6 1-0');
  assert.equal(p.etiket.White, 'A "B"'); assert.deepEqual(p.yol.map(h => h.san), ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6']);
  assert.equal(p.yol[0].yorum, 'iyi'); assert.deepEqual(p.yol[1].varyant[0].map(h => h.san), ['c5', 'Nf3', 'd6']); assert.deepEqual(p.yol[1].varyant[0][1].varyant[0].map(h => h.san), ['c3', 'd5']);
  assert.throws(() => pgnOku('1. e4 e5 2. Ke3'));
});
dene('pgn yaz ve geri oku', () => {
  const s = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5']; assert.deepEqual(pgnOku(pgnYaz({ White: 'Ş"ü' }, s, BASLANGIC, '1-0')).yol.map(h => h.san), s);
  const f = '4k3/8/8/8/8/8/4P3/4K3 b - - 0 7', q = pgnYaz({}, ['Kd7', 'e4'], f); assert.match(q, /7\.\.\. Kd7 8\. e4/); assert.deepEqual(pgnOku(q).yol.map(h => h.san), ['Kd7', 'e4']);
});
console.log(`\n${gecen} test geçti`);
