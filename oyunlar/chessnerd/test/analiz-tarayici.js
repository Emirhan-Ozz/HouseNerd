// node test/analiz-tarayici.js · Yerel Chrome, dış ağ kapalı.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { duzenek } from '../../../test/tarayici.mjs';
import { pgnOku } from '../assets/js/satranc.js';

const d = duzenek();
after(d.kapat);

test('Analiz, içe aktarma, paylaşma ve işçilerin durması', async t => {
  await d.ac();
  const a = await d.tarayici(t);

  const s = await a.ac('/oyunlar/chessnerd/', { hazir: "!!document.querySelector('#main .ic')" });
  const { al, olana } = s;
  await al(`
    window.bul = x => document.querySelector(x);
    window.isciler = new Set();
    window.Worker = class extends Worker {
      constructor(...a) { super(...a); isciler.add(this); }
      terminate() { isciler.delete(this); super.terminate(); }
    };
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async y => { window.pano = y; } } });
    location.hash = '#/analiz?h=e2e4e7e5g1f3';
  `);
  const tik = x => al(`bul('${x}').click()`);
  const is = ad => tik('[data-is=' + ad + ']');
  const tus = key => al(`document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'${key}', bubbles:true}))`);
  const evet = async () => {
    await olana(`!!bul('dialog[open] [data-kapat=evet]')`);
    await tik('[open] [data-kapat=evet]');
  };
  const aktar = async m => {
    await is('ac');
    await al(`bul('#pgnY').value = ${JSON.stringify(m)}`);
    await tik('#pgnA');
    await evet();
    await olana("!bul('dialog[open]')");
  };
  await olana(`bul('#yollar')?.children.length === 3 && bul('#grafik .gr-cizgi')?.getAttribute('d')`);
  assert.match(await al("bul('#mBilgi').textContent"), /\d/);
  for (const n of [1, 2, 3]) {
    await al(`bul('#yolAdet').value = ${n}; bul('#yolAdet').dispatchEvent(new Event('change'))`);
    await olana(`document.querySelectorAll('.oklar .ok').length === ${n} && bul('#yollar').children.length === ${n}`);
  }
  await tik('#motorAc');
  await olana("!isciler.size && !bul('#yollar button') && !bul('.oklar .ok')");
  await tik('#motorAc');
  await olana("!!bul('.oklar .ok')");
  await is('ok');
  assert.equal(await al("bul('.oklar').children.length"), 0);
  await is('ok');
  await tus('t');
  await olana(`!!bul('.oklar .kotu') && !!bul('#yollar button:disabled')`);
  await tus('f');
  assert.ok(await al("!!bul('#cubuk.ters')"));
  await tus('ArrowLeft');
  await tus('t');
  await olana(`!!bul('#yollar button[data-yol]')`);
  await al("Array.from(document.querySelectorAll('#yollar button')).find(b => b.dataset.yol !== 'g1f3').click()");
  assert.ok(await al("!!bul('.varyant .simdi')"));
  await is('ac');
  await al("bul('#pgnY').value = '1. Ke3'");
  await tik('#pgnA');
  await olana("bul('#pgnH')?.textContent.includes('Ke3')");
  assert.ok(await al("!!bul('.varyant .simdi')"));
  await al("bul('#pgnY').value = ''");
  await tik('dialog[open] .dialog-x');
  await olana("!bul('#pgnY')");
  await aktar('[White "Deniz"]\n\n1. e4 e5 (1... c5!? {Sicilya} 2. Nf3) 2. Bc4 *');
  await tik('.varyant button');
  await tus('c');
  await al(`bul('#yorum').value = '<b>Test</b>'`);
  await tik('[data-nag="3"]');
  await tik('#notKaydet');
  assert.equal(await al("bul('#agac q').textContent"), '<b>Test</b>');
  await is('ana');
  assert.equal(await al("bul('#agac .simdi').textContent"), 'c5!!');
  await is('ver');
  await tik('dialog[open] [data-v=bag]');
  const bag = new URL(await al('window.pano'));
  assert.match(bag.hash, /yon=b/);
  assert.match(decodeURIComponent(bag.hash), /2p5/);
  await is('ver');
  await tik('dialog[open] [data-v=pgn]');
  const g = pgnOku(await al('window.pano'));
  assert.equal(g.yol[1].nag, 3);
  assert.equal(g.yol[1].varyant[0][0].san, 'e5');
  await is('incele');
  await olana(`!!bul('.rapor')`);
  assert.equal(await al("bul('#agac .simdi').textContent"), 'c5!!');
  assert.equal(await al("bul('dialog[open]')?.textContent"), undefined);
  await tus('Delete');
  await tik('dialog[open] .dialog-actions .btn');
  await olana("!bul('dialog[open]')");
  assert.equal(await al("document.querySelectorAll('#agac button').length"), 5);
  await tus('Delete');
  await evet();
  await olana("document.querySelectorAll('#agac button').length === 3");
  await aktar('7k/5Q2/6K1/8/8/8/8/8 w - - 0 1');
  await is('tehdit');
  await olana("/yasal hamlesi yok|no legal move/.test(bul('#mBilgi').textContent)");
  assert.equal(await al("bul('.oklar').children.length"), 0);
  await aktar('4k3/8/8/8/8/8/8/3KR3 b - - 0 1');
  assert.ok(await al("bul('[data-is=tehdit]').disabled"));
  await is('not');
  await al(`bul('#yorum').value = 'test'`);
  await tik('dialog[open] .dialog-x');
  await evet();
  await olana("!bul('dialog[open]')");
  await al("location.hash = '#/analiz/unlu/0'");
  await olana("bul('#agac')?.children.length > 30");
  for (const width of [320, 390, 768, 1440]) {
    await s.komut('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: width <= 768 });
    assert.ok(await al("bul('.analiz').scrollWidth <= innerWidth && bul('.tahta').clientWidth > 220"));
    if (width <= 390) assert.ok(await al("bul('.analiz .gezin').getBoundingClientRect().bottom < innerHeight"));
  }
  await is('incele');
  await olana("!!bul('.incele-sure') && isciler.size > 0");
  await al("location.hash = '#/'");
  await olana("!bul('#agac') && !isciler.size");
});
