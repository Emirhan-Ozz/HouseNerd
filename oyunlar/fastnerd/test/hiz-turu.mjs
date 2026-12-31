// Hata ve hız turu: yarıda bırakılan sürüş, odak kaybı, devam teklifi, mola ayarları, dünya hazırlığı ve 14 dünya.
// node --test oyunlar/fastnerd/test/hiz-turu.mjs · FASTNERD_ONCE=<git sürümü> ile eski dosyalar sunulur.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { after, before, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from '../../../test/tarayici.mjs';

const onceki = process.env.FASTNERD_ONCE, sayfalar = {};
if (onceki) for (const yol of execFileSync('git', ['diff', '--name-only', onceki, '--', 'oyunlar/fastnerd/assets', 'oyunlar/fastnerd/index.html', 'oyunlar/fastnerd/test/surucu.js'], { encoding: 'utf8' }).trim().split(/\r?\n/).filter(Boolean))
  sayfalar['/' + yol] = execFileSync('git', ['show', `${onceki}:${yol}`]);
const d = duzenek({ sayfalar });
before(() => d.ac());
after(() => d.kapat());

const HAZIR = "document.readyState === 'complete' && !document.querySelector('#perde') && !!document.querySelector('.ic > *')";
const EKRAN = { width: 960, height: 600 };
async function ac(t) {
  const { ac } = await d.tarayici(t);
  return ac('/oyunlar/fastnerd/', { ekran: EKRAN, hazir: HAZIR });
}
const sv = s => s.al("/\\?v=(\\d+)/.exec(document.querySelector('script[src*=\"uygulama.js\"]').src)[1]");
async function sur(s, mod = 'sonsuz') {
  await s.al(`location.hash = '#/sur/${mod}'`);
  await s.olana(`window.__fn?.hal === 'sur' && __fn.m.mod === '${mod}'`, 20_000);
  await s.al(`import('./test/surucu.js?v=${await sv(s)}').then(() => 1)`);
}
const kayit = s => s.al("JSON.parse(localStorage.getItem('fastnerd-1') || '{}')");
const tikla = (s, q) => s.al(`document.querySelector(${JSON.stringify(q)}).click()`);
const gizle = (s, v) => s.al(`Object.defineProperty(document, 'hidden', { configurable: true, get: () => ${v} }); document.dispatchEvent(new Event('visibilitychange'))`);

test('Geri tuşuyla yarıda bırakılan sürüşte para, yol ve rekor kalır', async t => {
  const s = await ac(t);
  await sur(s);
  const m = await s.al('surucu.bagla(30); ({ metre: Math.floor(__fn.m.metre), para: Math.round(__fn.m.para) })');
  await s.al("location.hash = '#/'");
  await s.olana("!!document.querySelector('[data-gaz]')");
  // Kayıt 120 ms sonra yazılır
  await s.olana("/\"oyun\":1/.test(localStorage.getItem('fastnerd-1'))", 5000);
  const k = await kayit(s);
  assert.equal(k.ist?.oyun, 1);
  assert.ok(k.ist.metre >= m.metre && k.para >= m.para, JSON.stringify({ m, k: [k.ist.metre, k.para] }));
  assert.equal(k.skor.sonsuz.length, 1);
});

test('Sayfa yenilenince Günün Yolu hakkının metresi kaybolmaz', async t => {
  const s = await ac(t);
  await sur(s, 'gunluk');
  await s.al('surucu.bagla(30); 1');
  await s.al('window.eski = 1');
  await s.komut('Page.reload');
  await s.olana(`!window.eski && ${HAZIR}`, 20_000);
  const g = Object.values((await kayit(s)).gun)[0];
  // Yenilenen adres yeni bir sürüş başlatır, o da bir hak sayılır
  assert.equal(g.n, 2);
  assert.ok(g.m > 100, `günün metresi ${g.m}`);
});

test('Moladaki ayarlar sürüşü baştan kuramaz', async t => {
  const s = await ac(t);
  await sur(s);
  await s.al('surucu.bagla(5); __fn.durakla()');
  await tikla(s, 'dialog.mola [data-ayar]');
  await s.olana("!!document.querySelector('dialog.ayar [data-kalite]')");
  assert.equal(await s.al("document.querySelectorAll('dialog.ayar [data-dil]').length"), 0);
});

test('Geri sayımda odak gidince mola verilir; devam teklifi arka planda saymaz', async t => {
  const s = await ac(t);
  await sur(s);
  await s.al('surucu.bagla(30); __fn.durakla()');
  await tikla(s, 'dialog.mola [data-kapat=devam]');
  await s.olana("__fn.hal === 'geri'");
  await s.al("dispatchEvent(new Event('blur'))");
  assert.equal(await s.al('__fn.hal'), 'dur');
  await tikla(s, 'dialog.mola [data-kapat=devam]');
  await s.olana("__fn.hal === 'sur'");
  await s.al("surucu.birak(); const m = __fn.m; m.para = 5000; m.bitti = true; m.neden = 'carpma'; m.bildir('carpis', { neden: 'carpma' })");
  await s.olana("__fn.hal === 'teklif'");
  await gizle(s, true);
  await bekle(5800);
  assert.equal(await s.al('__fn.hal'), 'teklif');
  await gizle(s, false);
  await tikla(s, '.teklif [data-evet]');
  assert.equal(await s.al('__fn.hal'), 'sur');
});

test('İlk saniyelerde kendi bitirilen sürüş kaza çıkartması vermez', async t => {
  const s = await ac(t);
  await sur(s);
  await s.al('surucu.bagla(2); __fn.durakla()');
  await tikla(s, 'dialog.mola [data-kapat=cik]');
  await s.olana("__fn.hal === 'sonuc'");
  await bekle(250);
  assert.equal((await kayit(s)).cikartma.sakar, undefined);
});

test('Sıradaki dünya tek karede değil adım adım kurulur; 14 dünyada sürülür', async t => {
  const s = await ac(t);
  await sur(s);
  const o = await s.al(`(async () => {
    const v = '?v=${await sv(s)}', { oda } = await import('./assets/js/oda.js' + v), { DUNYALAR } = await import('./assets/js/motor.js' + v), { dunyaYukle } = await import('./assets/js/dunyalar.js' + v), sh = oda.sahne;
    const yeni = DUNYALAR.find(id => !sh.kur.has(id)); await dunyaYukle(yeni);
    let adim = 0; while (!sh.kur.has(yeni) && adim < 40) { sh.hazirla(yeni); adim++; }
    const dokular = ['yol', 'yer'].every(a => sh.kur.get(yeni).doku[a]);
    const hata = [];
    await Promise.all(DUNYALAR.map(dunyaYukle));
    for (const id of DUNYALAR) { const d = sh.dunya(id); d.ciz(10, 0, 100, 1); if (!d.doku.yol || !d.doku.yer) hata.push(id); }
    return { adim, dokular, hata, sayi: DUNYALAR.length, onbellek: sh.kur.size, kalan: [...sh.c.top_.keys()].filter(a => DUNYALAR.some(id => !sh.kur.has(id) && (a.startsWith('d-' + id + '-') || a.startsWith('*d-' + id + '-')) && !DUNYALAR.some(y => sh.kur.has(y) && y.startsWith(id + '-') && a.includes('d-' + y + '-')))), gl: sh.c.gl.getError() };
  })()`);
  assert.ok(o.adim >= 8, `adım ${o.adim}`);
  assert.ok(o.dokular);
  assert.deepEqual(o.hata, []);
  assert.equal(o.sayi, 14);
  assert.ok(o.onbellek <= 6, `önbellek ${o.onbellek}`);
  assert.deepEqual(o.kalan, [], 'bellekten çıkan dünyanın örgüleri de silinir');
});

test('Dünyanın dosyası hiç gelmezse perde kalkar, sürüş ve günlük hak boşa başlamaz', { timeout: 90_000 }, async t => {
  const dunyalar = ['classic', 'classic-dark', 'aqua', 'neon', 'granite', 'chill', 'ruby', 'forest', 'retro', 'gold', 'stardust', 'ekim29', 'nisan23', 'xmas'], yol = id => `/oyunlar/fastnerd/assets/js/dunya/${id}.js`;
  t.after(() => { for (const id of dunyalar) delete sayfalar[yol(id)]; });
  for (const id of dunyalar) sayfalar[yol(id)] = 'await new Promise(() => {}); export default {};';
  const { ac: yeni } = await d.tarayici(t), s = await yeni('/oyunlar/fastnerd/', { ekran: EKRAN, hazir: HAZIR, sure: 20_000, kisaSure: true });
  await s.al("location.hash = '#/sur/gunluk'");
  await s.olana("/Bağlantını kontrol et|Check your connection/.test(document.body.textContent)", 15_000);
  await s.olana("!location.hash.startsWith('#/sur')");
  assert.deepEqual(Object.values((await kayit(s)).gun ?? {}).filter(g => g.n), []);
});

test('Yalnız seçilen dünyanın dosyası iner; başkası seçilince o da iner ve çizilir', async t => {
  const s = await ac(t), inen = () => [...new Set(s.istekler.map(u => /\/assets\/js\/dunya\/([\w-]+)\.js/.exec(u)?.[1]).filter(Boolean))].sort();
  await s.olana("import('./assets/js/oda.js?v=" + await sv(s) + "').then(m => !!m.oda.sahne?.kur.size)");
  const ilk = inen(), secili = await s.al("document.documentElement.dataset.theme");
  assert.deepEqual(ilk, [secili]);
  const yeni = secili === 'neon' ? 'forest' : 'neon';
  await s.al(`document.querySelector('[data-dn="${yeni}"]').click()`);
  await s.olana(`import('./assets/js/oda.js?v=${await sv(s)}').then(m => m.oda.sahne.kur.has('${yeni}'))`);
  assert.deepEqual(inen(), [secili, yeni].sort());
  assert.equal(await s.al("document.documentElement.dataset.theme"), yeni);
});
