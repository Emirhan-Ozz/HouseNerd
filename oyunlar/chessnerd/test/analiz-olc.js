// node test/analiz-olc.js (ayrı koşulur, yaklaşık 70 sn)
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { duzenek } from '../../../test/tarayici.mjs';
import { Konum } from '../assets/js/satranc.js';
import { UNLU } from '../assets/js/unlu.js';

const d = duzenek();
after(d.kapat);

test('Analiz sayfasında 20 sabit konum, üç yol', async t => {
  await d.ac();
  const a = await d.tarayici(t);
  const s = await a.ac('/oyunlar/chessnerd/', { hazir: "document.querySelector('#main .ic') != null" });
  // Sayfanın gerçek isteğinden son işçi mesajına kadar (işçinin yüklenmesi dahil).
  await s.al(`window.Worker = class extends Worker {
    postMessage(m, ...args) {
      if (m.is === 'bak') {
        const bas = performance.now();
        let ilk;
        this.addEventListener('message', ({data}) => {
          if (m.no !== data.no) return;
          const ms = Math.round(performance.now() - bas);
          ilk ??= ms;
          if (data.son) window.olcum = [m.fen, m.sec, data.derinlik, ms, ilk];
        });
      }
      super.postMessage(m, ...args);
    }
  }`);
  const konumlar = [];
  for (const [i, adet] of [[0, [0, 3, 6, 10, 13, 18, 23, 28]], [1, [4, 9, 14, 19, 24, 31]], [3, [7, 22, 35, 46, 57, 64]]]) {
    for (const n of adet) {
      const k = new Konum();
      for (const h of UNLU[i].h.split(' ').slice(0, n)) k.yap(k.sanOku(h));
      konumlar.push([i, n, k.fen()]);
    }
  }
  assert.equal(new Set(konumlar.map(x => x[2])).size, 20);
  for (const [i, n, fen] of konumlar) {
    await s.al(`window.olcum = null; location.hash = '#/analiz?fen=${encodeURIComponent(fen)}'`);
    const [f, sec, derinlik, ms, ilk] = await s.olana('window.olcum');
    assert.equal(f, fen);
    assert.equal(sec.sure, 4000);
    assert.equal(sec.coklu, 3);
    assert.equal(await s.al("document.querySelectorAll('#yollar li').length"), Math.min(new Konum(fen).hamleler().length, 3));
    console.log(i, n, derinlik, ms, ilk, fen);
  }
});
