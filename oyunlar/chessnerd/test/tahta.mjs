// Tahta temaları: her dokulu tahtanın çizimi ve rengi var, üretilen dosyalar betikle aynı, kare yazıları okunuyor.  node --test test/tahta.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DUZ_TAHTALAR, DOKULU_TAHTALAR, TAHTALAR } from '../assets/js/tahtalar.js';
import { RENKLER, tahtaSvg, tahtaCss } from './tahta-uret.mjs';

const oku = yol => readFileSync(new URL('../' + yol, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const isik = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((t, c, i) => t + c * [.2126, .7152, .0722][i], 0);
const kontrast = (a, b) => { const [x, y] = [isik(a), isik(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };

test('eski tahta ayarları listede aynen duruyor', () => {
  assert.deepEqual(DUZ_TAHTALAR.map(t => t[0]), ['tema', 'ahsap', 'yesil', 'mavi', 'gri']);
  assert.equal(new Set(TAHTALAR.map(t => t[0])).size, TAHTALAR.length);
});
test('en az on dokulu tahta, hepsinin rengi ve çizimi var', () => {
  assert.ok(DOKULU_TAHTALAR.length >= 10);
  assert.deepEqual(DOKULU_TAHTALAR.map(t => t[0]).sort(), Object.keys(RENKLER).sort());
});
test('üretilen dosyalar betikle aynı', () => {
  const css = oku('assets/css/tahta.css'), v = oku('index.html').match(/tahta\.css\?v=(\d+)/)[1];
  assert.equal(css, tahtaCss(v));
  for (const ad of Object.keys(RENKLER)) assert.equal(oku(`assets/img/tahta/${ad}.svg`), tahtaSvg(ad), ad);
});
test('kare harfleri ve sayıları iki renkte de okunur (4,5:1)', () => {
  for (const [ad, c] of Object.entries(RENKLER)) {
    assert.ok(kontrast(c.koor[0], c.acik) >= 4.5, `${ad} açık kare ${kontrast(c.koor[0], c.acik).toFixed(2)}`);
    assert.ok(kontrast(c.koor[1], c.koyu) >= 4.5, `${ad} koyu kare ${kontrast(c.koor[1], c.koyu).toFixed(2)}`);
  }
});
