import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { duzenek } from './tarayici.mjs';

const ortam = duzenek({ sayfalar: { '/deneme.html': '<!doctype html><title>Huni</title>' } });
before(ortam.ac);
after(ortam.kapat);

test('iki sekmede eşzamanlı açılış, RunNerd tur sonu ve ertesi gün dönüşü birer kez sayılır', async t => {
  const o = await ortam.tarayici(t);
  const sekmeler = await Promise.all([o.ac('/deneme.html'), o.ac('/deneme.html')]);
  const birlikte = ifade => Promise.all(sekmeler.map(s => s.al(ifade)));
  await birlikte(`(async () => {
    const { huniBagla } = await import('/oyunlar/ortak/js/huni.js');
    const { Kosu, ADIM } = await import('/oyunlar/runnerd/assets/js/motor.js');
    const { kosuYaz } = await import('/oyunlar/runnerd/assets/js/sonuc.js');
    window.giden = [];
    window.an = Date.parse('2026-12-29T12:00:00+03:00');
    window.basla = () => huniBagla('runnerd', {
      simdi: () => an, yolla: (oyun, olay) => giden.push(oyun + ':' + olay)
    });
    window.bitir = () => {
      const k = new Kosu({ tohum: 5, carpan: 1 });
      for (let i = 0; i < 20000 && !k.bitti; i++) k.adim(ADIM);
      if (!k.bitti) throw Error('Koşu bitmedi');
      kosuYaz(k, { tip: 'serbest' });
    };
  })()`);
  const bekle = "navigator.locks.request('nerd-huni:runnerd', () => giden.splice(0))";
  await birlikte('basla(); bitir()');
  assert.deepEqual((await birlikte(bekle)).flat().sort(), ['runnerd:acildi', 'runnerd:bitti']);
  await birlikte("an += 86400000; document.dispatchEvent(new Event('visibilitychange')); bitir()");
  assert.deepEqual((await birlikte(bekle)).flat().sort(), ['runnerd:acildi', 'runnerd:bitti', 'runnerd:dondu']);
});
