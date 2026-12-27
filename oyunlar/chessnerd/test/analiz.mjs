import test from 'node:test';
import assert from 'node:assert/strict';
import { Agac, anaYap, yol, tehditFen } from '../assets/js/analiz-agaci.js';
import { Konum, pgnOku } from '../assets/js/satranc.js';

test('İç içe yan dallar, işaretler, yorumlar ve sonuç PGN ile gidip gelir', () => {
  const g = pgnOku('[White "Şule"]\n\n{Başlangıç} 1. e4! {a; b} e5$2 (1... c5!! 2. Nf3?? (2. c3!? d5?!) d6) (1... c6) 2. Nf3 1-0');
  const a = Agac.aktar(g);
  assert.deepEqual([...a.dugumler.values()].map(x => x.nag).filter(Boolean), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(pgnOku(a.pgn(g.etiket, '1-0')), g);
  assert.throws(() => pgnOku('1. e4 (1. d4'));
  assert.throws(() => pgnOku('1. e4 (1. Ke3)'));
});

test('Ana yol yaparken tüm üst dallar değişir, silince alt dallar da çıkar', () => {
  const a = Agac.aktar(pgnOku('1. e4 e5 (1... c5 2. Nf3 (2. c3 d5)) 2. Nc3'));
  const e4 = a.kok.c[0], c5 = e4.c[1], c3 = c5.c[1];
  assert.equal(a.ekle(e4, 'c7c5'), c5);
  assert.equal(a.ekle(e4, 'a1a3'), null);
  assert.deepEqual(yol(c3).map(d => d.san), ['', 'e4', 'c5', 'c3', 'd5']);
  anaYap(c3);
  assert.deepEqual(yol(a.kok), yol(c3));
  assert.equal(Agac.aktar(pgnOku(a.pgn({}))).dugumler.size, a.dugumler.size);
  a.sil(c5);
  assert.equal(a.dugumler.size, 4);
  assert.deepEqual(yol(a.kok).map(d => d.san), ['', 'e4', 'e5', 'Nc3']);
});

test('Siyah başlangıçlı FEN ve terfi', () => {
  const a = new Agac('4k3/8/8/8/8/8/1p6/4K3 b - - 0 17', ['b2b1n']);
  const p = a.pgn({});
  assert.match(p, /17\.\.\. b1=N/);
  assert.equal(pgnOku(p).yol[0].fen, a.kok.c[0].fen);
});

test('Tehditte yalnızca sıra değişir, geçerken alma kalkar ve şah altında pas yoktur', () => {
  const k = new Konum('4k3/8/8/8/3pP3/8/8/4K3 b - e3 0 7');
  assert.equal(tehditFen(k), '4k3/8/8/8/3pP3/8/8/4K3 w - - 0 8');
  assert.match(k.fen(), / b - e3 /);
  assert.equal(tehditFen(new Konum('4k3/8/8/8/8/8/8/3KR3 b - - 0 1')), null);
  assert.equal(tehditFen(new Konum('4k3/8/8/8/8/8/8/3K4 w - - 0 1')), null);
});
