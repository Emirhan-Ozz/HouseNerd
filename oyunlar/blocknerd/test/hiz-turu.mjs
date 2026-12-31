// BlockNerd hata turu (tarayıcıda):  node --test oyunlar/blocknerd/test/hiz-turu.mjs
// BLOCKNERD_OLC=1 ile açılış ve kare ölçümü de yazılır; BLOCKNERD_ONCE=<git sürümü> aynı ölçümü eski kodla yapar.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { after, before, test } from 'node:test';
import { duzenek } from '../../../test/tarayici.mjs';

const adres = '/oyunlar/blocknerd/';
const onceki = process.env.BLOCKNERD_ONCE;
const sayfalar = {};
if (onceki) {
  const dosyalar = execFileSync('git', ['diff', '--name-only', onceki, '--', 'oyunlar/blocknerd', 'oyunlar/ortak'], { encoding: 'utf8' });
  for (const yol of dosyalar.trim().split(/\r?\n/).filter(y => y && !y.includes('/test/'))) {
    sayfalar['/' + yol] = execFileSync('git', ['show', `${onceki}:${yol}`]);
  }
}
const d = duzenek({ sayfalar });
const telefon = { width: 390, height: 760, mobile: true };
const masa = { width: 960, height: 600 };
before(() => d.ac());
after(() => d.kapat());

/** Açık oyun: tahta kurulmuş, açılış pencereleri kapanmış */
const oyunda = async s => {
  await s.olana("!!window.__bn && !!document.querySelector('.hud')", 20_000);
  await s.al("document.querySelector('dialog.yeni [data-kapat]')?.click()");
  await s.olana("!document.querySelector('dialog[open]')");
};
async function ac(t, ekran = masa) {
  const tarayici = await d.tarayici(t);
  const s = await tarayici.ac(adres, { ekran, hazir: "!!document.querySelector('.menu nav a') && !!document.querySelector('#main .ic')" });
  await s.al("import('./test/surucu.js?v=22').then(() => { const D = surucu.D; D.ayar.ses = D.ayar.muzik = false; D.gordu = new Proxy({}, { get: () => 1 }); surucu.sakla(); })");
  return s;
}
const git = async (s, yol) => { await s.al(`location.hash = '#/${yol}'`); await oyunda(s); };
/** Gelişigüzel hamlelerle oyun bitirilir (her hamle oyunun kendi yolundan geçer) */
const bitir = s => s.al(`import('./assets/js/motor.js?v=22').then(({ Bot }) => {
  const o = window.__bn, b = new Bot(o.g, { tohum: 5 });
  while (!o.g.bitti) { const h = b.hamle2(); if (!h) break; o.oynat(h); }
  return o.g.bitti;
})`);
const kayit = (s, ifade) => s.al(`import('./assets/js/kayit.js?v=22').then(({ D }) => (${ifade}))`);
const tahta = s => s.al("JSON.stringify([window.__bn.g.hamle, window.__bn.g.puan, window.__bn.g.kare.map(c => c && c.r)])");

test('Sonsuz: yeni açılan oyunda sayfa yenilenince tahta korunur', async t => {
  const s = await ac(t);
  await git(s, 'oyna/sonsuz/aqua');
  await s.al('surucu.oyna(6, 0)');
  const once = await tahta(s);
  await s.al('new Promise(r => setTimeout(r, 250))');
  await s.yenile();
  await oyunda(s);
  assert.equal(await tahta(s), once);
});

test('Moladan dil değişince bölüm, sonsuz ve Günün Tahtası sürer', async t => {
  const s = await ac(t);
  for (const yol of ['oyna/3', 'oyna/sonsuz/aqua', 'oyna/gunluk']) {
    await git(s, yol);
    await s.al('surucu.oyna(4, 0)');
    const once = await tahta(s), hak = await kayit(s, 'Object.values(D.gun)[0]?.n || 0');
    const dil = await s.al('document.documentElement.lang');
    await s.al("document.querySelector('[data-mola]').click(); document.querySelector('dialog [data-kapat=ayar]').click()");
    await s.olana("!!document.querySelector('dialog.ayar')");
    await s.al('window.eskiOyun = window.__bn');
    await s.al(`document.querySelector('dialog.ayar [data-dil="${dil === 'tr' ? 'en' : 'tr'}"]').click()`);
    await s.olana('!!window.__bn && window.__bn !== window.eskiOyun', 20_000);
    assert.equal(await tahta(s), once, yol);
    assert.equal(await kayit(s, 'Object.values(D.gun)[0]?.n || 0'), hak, yol + ': hak harcanmaz');
  }
});

test('Bölüm kazanılır kazanılmaz geri dönülse de yazılır', async t => {
  const s = await ac(t);
  await git(s, 'oyna/1');
  // Kazanan hamlenin hemen ardından, kutlama beklenmeden sayfadan çık
  const sonuc = await s.al(`(async () => {
    const { Bot } = await import('./assets/js/motor.js?v=22'), o = window.__bn, b = new Bot(o.g, { en: 8 });
    while (!o.g.bitti) o.oynat(b.hamle());
    location.hash = '#/album';
    return o.g.bitti;
  })()`);
  assert.equal(sonuc, 'kazandi');
  await s.olana("!!document.querySelector('.s-album')");
  assert.ok(await kayit(s, 'D.bolum[1]?.y'), 'bölüm 1 albümde');
});

test('Biten sonsuz oyunun puanı "Bir şans daha" sorulurken yenilense de yazılır', async t => {
  const s = await ac(t);
  await git(s, 'oyna/sonsuz/aqua');
  await s.al('window.__bn.g.guc.cekic = window.__bn.g.guc.yenile = window.__bn.g.guc.dondur = 0');
  await bitir(s);
  await s.olana("!!document.querySelector('dialog.teklif')");
  const puan = await s.al('window.__bn.g.puan');
  await s.yenile();
  assert.deepEqual(await kayit(s, 'D.skor.map(k => k.p)'), [puan]);
  assert.equal(await kayit(s, 'D.yarim'), null);
});

test('Günün Tahtası: yarıda çıkılan denemenin puanı kaybolmaz', async t => {
  const s = await ac(t);
  await git(s, 'oyna/gunluk');
  await s.al('surucu.oyna(8, 0)');
  const puan = await s.al('window.__bn.g.puan');
  await s.al("location.hash = '#/gunluk'");
  await s.olana("!!document.querySelector('.s-gunluk')");
  assert.equal(await kayit(s, 'Object.values(D.gun)[0].p'), puan);
});

test('Sürüklerken klavyeye basmak tutulan parçayı oynatmaz', async t => {
  const s = await ac(t);
  await git(s, 'oyna/sonsuz/aqua');
  await s.al('new Promise(r => setTimeout(r, 1500))');
  const [x, y] = await s.al('(() => { const q = window.__bn.s, [x, z] = q.tepYer(0); return q.c.ekrana(x, .2, z); })()');
  const fare = (type, x, y) => s.komut('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await fare('mousePressed', x, y);
  await fare('mouseMoved', x, y - 120);
  assert.equal(await s.al('window.__bn.s.tut_?.i'), 0);
  for (const [key, code] of [['1', 49], ['Enter', 13], ['e', 69]]) {
    await s.komut('Input.dispatchKeyEvent', { type: 'keyDown', key, windowsVirtualKeyCode: code });
    await s.komut('Input.dispatchKeyEvent', { type: 'keyUp', key, windowsVirtualKeyCode: code });
  }
  await s.al('new Promise(r => setTimeout(r, 200))');
  await fare('mouseReleased', x, y - 120);
  assert.equal(await s.al('window.__bn.g.ist.guc'), 0);
});

test('Klavye: odak bir düğmede kalmışken oklarla seçilen parça Enter ile bırakılır', async t => {
  const s = await ac(t);
  await git(s, 'oyna/sonsuz/aqua');
  await s.al("document.querySelector('[data-mola]').focus()");
  const bas = async (key, code) => {
    await s.komut('Input.dispatchKeyEvent', { type: 'keyDown', key, windowsVirtualKeyCode: code, ...(key === 'Enter' ? { text: '\r' } : {}) });
    await s.komut('Input.dispatchKeyEvent', { type: 'keyUp', key, windowsVirtualKeyCode: code });
  };
  await bas('1', 49);
  await bas('Enter', 13);
  assert.equal(await s.al('window.__bn.g.hamle'), 1);
  assert.equal(await s.al("!!document.querySelector('dialog[open]')"), false);
});

test('Yarış: moladan dil değişince yarış bitmez, aynı tahtada sürer', async t => {
  const s = await ac(t);
  await s.al(`localStorage.setItem('nerd-1', JSON.stringify({ kimlik: 'abcdefghijklmnop', ark: {
    qrstuvwxyzabcdef: { kanal: 'qrstuvwxyzabcdef', ad: 'Arkadas', eklendi: Date.now() }
  }, yaris: { kod: 'deneme', kanal: 'qrstuvwxyzabcdef', oyun: 'blocknerd', z: Date.now() } }))`);
  await s.yenile();
  await s.al("import('./test/surucu.js?v=22')");
  await git(s, 'yaris/deneme');
  await s.al('surucu.oyna(4, 0)');
  const once = await tahta(s), dil = await s.al('document.documentElement.lang');
  await s.al("document.querySelector('[data-mola]').click(); document.querySelector('dialog [data-kapat=ayar]').click()");
  await s.olana("!!document.querySelector('dialog.ayar')");
  await s.al('window.eskiOyun = window.__bn');
  await s.al(`document.querySelector('dialog.ayar [data-dil="${dil === 'tr' ? 'en' : 'tr'}"]').click()`);
  await s.olana('!!window.__bn && window.__bn !== window.eskiOyun');
  assert.equal(await tahta(s), once);
  assert.equal(await s.al("document.querySelectorAll('.ek-yaris').length"), 1);
});

test('Sonsuz: yarım oyun ancak onaylanınca silinir', async t => {
  const s = await ac(t);
  await git(s, 'oyna/sonsuz/aqua');
  await s.al('surucu.oyna(3, 0)');
  await s.al("location.hash = '#/sonsuz'");
  await s.olana("!!document.querySelector('[data-basla]')");
  await s.al("document.querySelector('[data-basla]').click()");
  await s.olana("!!document.querySelector('dialog[open]')");
  await s.al("document.querySelector('dialog [data-kapat=\"\"].dug').click()");
  assert.equal(await kayit(s, 'D.yarim?.o.hamle'), 3);
});

test('100 bölümün hepsi açılır ve ilk hamle oynanır', { timeout: 55_000 }, async t => {
  const s = await ac(t, telefon);
  await s.al('surucu.ac(100)');
  const bozuk = await s.al(`(async () => {
    const { Bot } = await import('./assets/js/motor.js?v=22'), bozuk = [], bek = () => new Promise(r => setTimeout(r, 15));
    for (let no = 1; no <= 100; no++) {
      location.hash = '#/oyna/' + no;
      const son = performance.now() + 5000;
      while ((window.__bn?.g.b == null || window.__bn === window.onceki) && performance.now() < son) await bek();
      const o = window.__bn;
      if (!o || o === window.onceki) { bozuk.push(no + ': açılmadı'); continue; }
      window.onceki = o;
      const h = new Bot(o.g, { en: 2 }).hamle();
      if (h) o.oynat(h);
      await new Promise(r => requestAnimationFrame(r));
      if (o.g.hamle !== 1) bozuk.push(no + ': hamle yapılamadı');
    }
    return bozuk;
  })()`);
  assert.deepEqual(bozuk, []);
});

test('Ölçüm: açılış ve oyun sırasında kare süresi', { skip: !process.env.BLOCKNERD_OLC }, async t => {
  for (const [ad, ekran] of [['masaüstü', masa], ['telefon', telefon]]) {
    const s = await ac(t, ekran);
    await s.komut('Page.addScriptToEvaluateOnNewDocument', { source: `const p = WebGL2RenderingContext.prototype;
      for (const k of ['drawElements', 'drawElementsInstanced', 'drawArrays']) { const f = p[k]; p[k] = function (...a) { window.ilkCizim ||= performance.now(); return f.apply(this, a); }; }` });
    await s.yenile();
    await s.olana('!!window.ilkCizim', 20_000);
    await s.al('new Promise(r => setTimeout(r, 2000))');
    const acilis = await s.al(`(() => { const l = performance.getEntriesByType('resource'); return { istek: l.length + 1, kib: +(l.reduce((a, q) => a + q.decodedBodySize, 0) / 1024).toFixed(1), ilkCizim: Math.round(window.ilkCizim) }; })()`);
    await s.al("import('./test/surucu.js?v=22')");
    await git(s, 'oyna/sonsuz/aqua');
    await s.al('surucu.oyna(9, 0)');
    await s.al('new Promise(r => setTimeout(r, 2500))');
    await s.komut('Performance.enable');
    const olcum = async () => Object.fromEntries((await s.komut('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
    const a = await olcum();
    const kare = await s.al(`import('./assets/js/oda.js?v=22').then(({ oda }) => new Promise(bitti => {
      const f = oda.kare, sure = [], ara = []; let once = 0;
      oda.kare = dt => { const t = performance.now(); if (once) ara.push(t - once); once = t; window.__bn.s.uyan(); f(dt); sure.push(performance.now() - t);
        if (sure.length === 200) { oda.kare = f; const oz = l => { l.sort((x, y) => x - y); return [+(l.reduce((x, y) => x + y) / l.length).toFixed(2), +((l.at(-1) + l.at(-2)) / 2).toFixed(2)]; }; bitti({ islev: oz(sure), aralik: oz(ara) }); } };
    }))`);
    const b = await olcum();
    console.log(ad, JSON.stringify({ ...acilis, ...kare, duzen: b.LayoutCount - a.LayoutCount, betikMs: Math.round((b.ScriptDuration - a.ScriptDuration) * 1000) }));
  }
});

test('Ölçüm: 28 günü oynanmış takvimin açılışı', { skip: !process.env.BLOCKNERD_OLC }, async t => {
  const s = await ac(t, telefon);
  await s.al(`for (let i = 1; i <= 28; i++) surucu.D.gun['2026-11-' + String(i).padStart(2, '0')] = { n: 1, p: 500 };
    import('./assets/js/kayit.js?v=22').then(({ bugun }) => { for (let i = 1; i <= 28; i++) surucu.D.gun[bugun().slice(0, 8) + String(i).padStart(2, '0')] = { n: 1, p: 500 }; surucu.sakla(); })`);
  await s.al('new Promise(r => setTimeout(r, 300))');
  for (const kez of ['ilk', 'sonraki']) {
    await s.yenile();
    const ms = await s.al(`new Promise(bitti => { const t = performance.now(); new MutationObserver((_, g) => { if (document.querySelector('.tak')) { g.disconnect(); bitti(Math.round(performance.now() - t)); } }).observe(document.querySelector('#main'), { childList: true, subtree: true }); location.hash = '#/gunluk'; })`);
    console.log(`takvim (${kez} açılış) ${ms} ms`);
    await s.al("location.hash = '#/'");
    await s.al('new Promise(r => setTimeout(r, 300))');
  }
});
