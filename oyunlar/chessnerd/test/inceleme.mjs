import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Konum, uci, pgnOku } from '../assets/js/satranc.js';
import { Motor, matMi, matHamle } from '../assets/js/motor.js';
import { Agac, yol } from '../assets/js/analiz-agaci.js';
import { DUGUM, degerlendir, kayip } from '../assets/js/inceleme.js';

// Bilerek bırakılan matlar, vezirler ve hafif taşlar. Hamleler SAN,
// beklenen yarım hamle numarası 1'den başlar. Motor puanlarını sabitleme.
const oyunlar = [
  ['Budala matı', '1. f3 e5 2. g4 Qh4#', 3],
  ['Çoban matı', '1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#', 6],
  ['Beyaz veziri bırakır', '1. e4 d5 2. Qh5 Nf6 3. a3 Nxh5', 5],
  ['Siyah veziri bırakır', '1. e4 d5 2. exd5 Qxd5 3. Nc3 e6 4. Nxd5', 6],
  ['At piyona gider', '1. d4 d5 2. Nf3 Nc6 3. Ne5 e6 4. Ng6 hxg6', 7],
  // 4...Ba5?? sonrası b4 fili hapseder. 5...h6 öncesinde kayıp zaten kaçınılmaz.
  ['Fil kapana girer', '1. d4 d5 2. c4 e6 3. Nc3 Bb4 4. a3 Ba5 5. b4 h6 6. bxa5', 8],
];
for (const [ad, pgn, beklenen] of oyunlar) test(ad, () => {
  const l = yol(Agac.aktar(pgnOku(pgn)).kok);
  const motor = new Motor();
  for (const d of l) {
    const k = new Konum(d.fen), s = k.sonuc();
    if (s) {
      d.ev = { bitis: true, puan: s.kazanan === null ? 0 : s.kazanan ? -10000 : 10000 };
      continue;
    }
    const { puan, pv } = motor.ara(k, { dugum: DUGUM }).yollar[0], yon = k.sira ? -1 : 1;
    d.ev = { puan: puan * yon, mat: matMi(puan) ? matHamle(puan) * yon : null, en: pv.map(uci) };
  }
  const { hamleler, donum, ozet } = degerlendir(l);
  const h = hamleler[beklenen - 1];
  assert.equal(h.tur, 4, h.d.san + ' ' + h.dusus);
  assert.ok(donum.includes(h));
  assert.ok(ozet[h.renk].ortalama > 0 && ozet[h.renk].isabet < 100);
  assert.equal(ozet.flatMap(s => s.adet).reduce((a, b) => a + b), l.length - 1);
  if (pgn.endsWith('#')) assert.equal(hamleler.at(-1).tur, 0);
});

test('Renk, sınıflar, ortalama, mat sınırı ve hiç oynamayan taraf', () => {
  const p = puan => ({ puan, en: ['e2e4'] });
  assert.equal(kayip(p(0), p(30000), true).puan, 1000);
  assert.equal(kayip(p(0), p(30000), false).puan, 0);
  const hamleler = [0, 20, 80, 150, 300].map((n, i) => ({
    p: { fen: '8/8/8/8/8/8/8/8 w - - 0 1', ev: p(0) }, u: i ? 'd2d4' : 'e2e4', ev: p(-n),
  }));
  const { ozet } = degerlendir([{}, ...hamleler]);
  assert.deepEqual(ozet[0].adet, [1, 1, 1, 1, 1]);
  assert.equal(ozet[0].ortalama, 110);
  assert.equal(ozet[1].isabet, null);
});
