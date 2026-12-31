// Tema salonları gerçek sayfada: yalnız seçili temanın dosyası iner, on dört salon da derlenip çizilir, maç ortasında tema değişince maç sürer,
// altı salondan biri seçilince oyunun kendi görünümüne dönülür, az hareket ayarında salon durur.   node --test test/tema-tarayici.js
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, describe, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from '../../../test/tarayici.mjs';
import { YER } from '../assets/js/salonlar.js?v=23';

const D = duzenek({ konsol: true, sayfalar: { '/bos.html': '<!doctype html><title>boş</title>' } }), yol = '/oyunlar/ballnerd/';
const v = (await readFile(new URL('../index.html', import.meta.url), 'utf8')).match(/uygulama\.js\?v=(\d+)/)[1];
const oyun = ad => `import('${yol}assets/js/${ad}.js?v=${v}')`;
const ESKI = { dil: 'tr', gordu: { k8: 1, k9: 1 }, secim: { masa: 'cati' }, ayar: { ses: false, bayram: true }, bayramAtla: 'xmas-' + new Date(Date.now() + 108e5).getUTCFullYear() };
const inen = s => [...new Set(s.istekler.map(u => u.match(/ballnerd\/assets\/js\/salon-([\w-]+)\.js/)?.[1]).filter(Boolean))].sort();
const tema = (s, t) => s.al(`import('/oyunlar/ortak/js/tema.js?v=' + performance.getEntriesByType('resource').map(r => r.name.match(/ortak\\/js\\/tema\\.js\\?v=(\\d+)/)?.[1]).find(Boolean)).then(m => m.temaSec('${t}'))`);
/** Salon derlenip ilk kez çizilene kadar bekler */
const salonda = (s, t) => s.olana(`document.documentElement.dataset.theme === '${t}' && ${oyun('oda')}.then(({ oda }) => oda.temaS && oda.c.t === '${t}' && !!oda.c.oda.p && !!oda.c.yandi)`, 30_000);

async function ac(t, kayit, hash = '', ekran = { width: 390, height: 844, mobile: true }) {
  const { ac } = await D.tarayici(t), bos = await ac('/bos.html');
  await bos.al(`localStorage.setItem('ballnerd-1', ${JSON.stringify(JSON.stringify({ ...ESKI, ...kayit }))})`);
  return ac(yol + hash, { ekran, sure: 30_000, hazir: `!!document.querySelector('.menu nav') && !!document.querySelector('#main .ic')?.firstElementChild` });
}

describe('8BallNerd tema salonları', () => {
  before(D.ac);
  after(D.kapat);

  test('açılışta yalnız seçili temanın dosyası iner; kendi görünümünde hiçbiri inmez', { timeout: 90_000 }, async t => {
    const a = await ac(t, { tema: 'aqua' });
    await salonda(a, 'aqua');
    assert.deepEqual(inen(a), ['aqua', 'cizim']);
    assert.deepEqual(a.istekler.filter(u => /assets\/img\/tema\//.test(u)), [], 'küçük resimler liste açılınca iner');
    const b = await ac(t, { tema: 'bilardo' });
    await bekle(800);
    assert.equal(await b.al(`document.documentElement.classList.contains('kendi')`), true);
    assert.deepEqual(inen(b), []);
    assert.deepEqual(await b.al(`${oyun('oda')}.then(({ oda }) => [oda.temaS, oda.c.t])`), [false, 'cati'], 'oyuncunun salonu');
  });

  test('on dört salon da hatasız derlenir ve çizilir', { timeout: 240_000 }, async t => {
    const s = await ac(t, { tema: 'classic' });
    for (const k of Object.keys(YER)) {
      await tema(s, k);
      await salonda(s, k);
      assert.equal(await s.al(`${oyun('oda')}.then(({ oda }) => oda.c.oda.bozuk || oda.c.gl.getError())`), 0, k);
    }
  });

  test('maç ortasında tema değişince salon değişir, maç olduğu gibi sürer', { timeout: 90_000 }, async t => {
    const s = await ac(t, { tema: 'gold' }, '#/mac/8/iki?a=Ada&b=Deniz');
    await salonda(s, 'gold');
    await s.olana(`${oyun('oda')}.then(({ oda }) => oda.mod === 'nisan')`, 15_000);
    const bak = () => s.al(`Promise.all([${oyun('oda')}, ${oyun('kayit')}]).then(([{ oda }, { D }]) => JSON.stringify([D.mac?.gecmis?.id, oda.mod, oda.a, oda.l.map(t => [t.no, t.x, t.y, t.cep])]))`), once = await bak();
    await tema(s, 'ruby');
    await salonda(s, 'ruby');
    assert.equal(await bak(), once);
    assert.deepEqual(inen(s), ['cizim', 'gold', 'ruby']);
  });

  test('Dolap’ta salon seçilince temadan çıkılır', { timeout: 90_000 }, async t => {
    const s = await ac(t, { tema: 'forest' }, '#/dolap');
    await salonda(s, 'forest');
    assert.match(await s.al(`document.querySelector('.esya.temada').innerText`), new RegExp(YER.forest[0]));
    await s.al(`document.querySelector('[data-tur="masa"][data-id="kahve"]').click()`);
    await s.olana(`document.documentElement.classList.contains('kendi') && !document.querySelector('.esya.temada')`, 10_000);
    assert.deepEqual(await s.al(`Promise.all([${oyun('oda')}, ${oyun('kayit')}]).then(([{ oda }, { D }]) => [oda.temaS, oda.c.t, D.secim.masa, D.tema])`), [false, 'kahve', 'kahve', 'bilardo']);
  });

  test('tema listesi yer adını ve oyunun küçük resmini gösterir', { timeout: 60_000 }, async t => {
    const s = await ac(t, { tema: 'chill' });
    await s.al(`document.getElementById('ayarBtn').click()`);
    await s.olana(`!!document.querySelector('dialog[open] .ek-tema-d')`);
    await s.al(`document.querySelector('dialog[open] .ek-tema-d').click()`);
    await s.olana(`document.querySelectorAll('.ek-tema').length >= 15`);
    const l = await s.al(`Object.fromEntries([...document.querySelectorAll('.ek-tema')].map(b => [b.dataset.tema, [b.querySelector('small')?.textContent, b.querySelector('img').getAttribute('src')]]))`);
    for (const [k, [tr]] of Object.entries(YER)) assert.deepEqual(l[k], [tr, `assets/img/tema/${k}.svg?v=${v}`]);
    await s.olana(`[...document.querySelectorAll('.ek-tema img')].every(i => i.complete && i.naturalWidth)`);
  });

  test('göz düğmesinde salon tek başına görünür; az hareket ayarında durur', { timeout: 90_000 }, async t => {
    // Karakterler az harekette de göz kırpar; bakılan yer onların üstünde kalan salon (karenin üst beşte ikisi). Tek düzeylik titremeler ekran kartının yuvarlaması
    const oynayan = async s => {
      const l = [];
      for (let i = 0; i < 2; i++) { l.push((await s.komut('Page.captureScreenshot', { format: 'png' })).data); await bekle(1300); }
      return s.al(`Promise.all(${JSON.stringify(l)}.map(async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const x = Object.assign(document.createElement('canvas'), { width: 390, height: 340 }).getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, 390, 340).data; })).then(([a, b]) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 12) n++; return n; })`);
    };
    for (const sakin of [true, false]) {
      const s = await ac(t, { tema: 'gold', ayar: { ...ESKI.ayar, sakin } });
      await salonda(s, 'gold');
      await s.al(`document.documentElement.classList.add('yalniz-tema')`);
      await bekle(3200);
      assert.equal(await s.al(`getComputedStyle(document.querySelector('#masa')).visibility`), 'visible');
      const n = await oynayan(s);
      assert.ok(sakin ? n < 20 : n > 300, `${sakin ? 'az harekette' : 'hareketliyken'} değişen nokta: ${n}`);
    }
  });
});
