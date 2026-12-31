// FightNerd hata turu (tarayıcıda):  node --test oyunlar/fightnerd/test/hiz-turu.mjs
// FIGHTNERD_OLC=1 ile açılış, kare ve bellek ölçümü de yazılır; FIGHTNERD_ONCE=<git sürümü> aynı testleri eski kodla yapar.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { after, before, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from '../../../test/tarayici.mjs';

const adres = '/oyunlar/fightnerd/';
const onceki = process.env.FIGHTNERD_ONCE;
const sayfalar = {};
if (onceki) {
  const dosyalar = execFileSync('git', ['diff', '--name-only', onceki, '--', 'oyunlar/fightnerd', 'oyunlar/ortak'], { encoding: 'utf8' });
  for (const yol of dosyalar.trim().split(/\r?\n/).filter(y => y && !y.includes('/test/'))) {
    sayfalar['/' + yol] = execFileSync('git', ['show', `${onceki}:${yol}`]);
  }
}
const d = duzenek({ sayfalar });
const telefon = { width: 390, height: 760, mobile: true };
const masa = { width: 960, height: 600 };
before(() => d.ac());
after(() => d.kapat());

const KAYIT = { dil: 'tr', gordu: { ogren: 1, kapi: 1 }, ayar: { ses: false, muzik: false, sakin: true, kalite: 1 } };
const kayit = (s, ifade) => s.al(`import('./assets/js/kayit.js?v=22').then(({ D }) => (${ifade}))`);
const kapakta = "!!document.querySelector('#main a[href=\"#/oyna\"]')";
/** Sayfa çevirmesi bitmiş, oyun akıyor */
const oyunda = s => s.olana("!!window.__fn && !window.__fn.dur && document.querySelector('#cevir').classList.contains('kapali')", 30_000);
async function ac(t, { ekran = masa, ek = {} } = {}) {
  const tarayici = await d.tarayici(t);
  const s = await tarayici.ac(adres, { ekran, hazir: "!!document.querySelector('.menu nav a') && !!document.querySelector('#main .ic')" });
  await s.al(`localStorage.setItem('fightnerd-1', ${JSON.stringify(JSON.stringify({ ...KAYIT, ...ek }))})`);
  await s.yenile();
  return s;
}
const basla = async (s, yol = 'oyna') => { await s.al(`location.hash = '#/${yol}'`); await oyunda(s); };
/** Menüden değil, adres çubuğundan ya da paylaşılan bağlantıdan açılmış gibi baştan yükle */
async function adresten(s, hash) {
  await s.al('window.eski = true');
  await s.al(`history.replaceState(null, '', '#/${hash}')`);
  await s.komut('Page.reload', {});
  await s.olana('!window.eski && !!document.querySelector("#main .ic > *")', 30_000);
}

/** Sayfaları gerçek motor ve sahne koduyla hızla geçer: temizle, ödülü koy, kapıları aç, çiz */
const sayfaGec = (s, kac) => s.al(`(() => {
  const f = window.__fn, o = f.o; f.dur = true; document.querySelector('#cevir').classList.add('kapali');
  for (let i = 0; i < ${kac}; i++) {
    o.faz = 'gecis'; o.gec(); f.isle(); for (let n = 0; n < 6 && o.gruplar.length; n++) o.grupDogur(); f.isle();
    o.d.forEach(e => e.dog = 0); f.s.ciz(o, .5, 1);
    o.d = []; o.gruplar = []; o.dalgaBitti(); f.isle(); f.s.ciz(o, .5, 1); o.odul = null; o.kapiKur(); f.isle(); f.s.ciz(o, .5, 1); f.s.ciz(o, .5, 1);
  }
  return { sayfa: o.dalga, geo: f.s.r.info.memory.geometries, doku: f.s.r.info.memory.textures };
})()`);

test('30. sayfadan sonra three.js kaynakları birikmez', async t => {
  const s = await ac(t);
  await basla(s);
  // 14 dünya 70 sayfada bir döner: aynı dünya dizisinin iki turu karşılaştırılır
  const ilk = await sayfaGec(s, 70), son = await sayfaGec(s, 70);
  if (process.env.FIGHTNERD_OLC) console.log('# bellek', JSON.stringify({ ilk, son }));
  assert.ok(son.geo - ilk.geo < 40, `geometri birikiyor: ${ilk.geo} → ${son.geo}`);
  assert.ok(son.doku - ilk.doku < 15, `doku birikiyor: ${ilk.doku} → ${son.doku}`);
});

test('Pencere boyu değiştikçe doku birikmez', async t => {
  const s = await ac(t);
  await basla(s);
  const say = () => s.al('window.__fn.s.r.info.memory.textures');
  const boyla = async n => {
    for (let i = 0; i < n; i++) {
      await s.komut('Emulation.setDeviceMetricsOverride', { width: 960, height: i % 2 ? 600 : 560, deviceScaleFactor: 1, mobile: false });
      await bekle(120);
    }
    return say();
  };
  const ilk = await boyla(4), son = await boyla(12);
  if (process.env.FIGHTNERD_OLC) console.log('# boy', ilk, son);
  assert.ok(son - ilk <= 2, `doku birikiyor: ${ilk} → ${son}`);
});

test('Ölür ölmez sayfadan çıkılsa da koşu biter ve yazılır', async t => {
  const s = await ac(t);
  await basla(s);
  await s.al("window.__fn.bitir(); location.hash = '#/'");
  await s.olana(kapakta);
  await bekle(300);
  assert.equal(await kayit(s, 'D.yarim'), null, 'ölen koşu sürdürülemez');
  assert.equal(await kayit(s, 'D.ist.kosu'), 1);
});

test('Gazetede sayfa yenilenince kendiliğinden yeni koşu başlamaz', async t => {
  const s = await ac(t);
  await basla(s);
  await s.al('window.__fn.bitir()');
  await s.olana("!document.querySelector('#gazete').hidden", 20_000);
  await s.al('window.eski = true');
  await s.komut('Page.reload', {});
  await s.olana('!window.eski && !!document.querySelector("#main .ic > *")', 30_000);
  await s.olana(kapakta);
  assert.equal(await kayit(s, 'D.yarim'), null);
});

test('Kayıtlı koşu varken bağlantıdan gelen yeni koşu sormadan silmez', async t => {
  const s = await ac(t);
  await basla(s);
  await s.al("location.hash = '#/'");
  await s.olana(kapakta);
  const tohum = await kayit(s, 'D.yarim.tohum');
  await adresten(s, 'oyna/gunluk');
  await s.olana("!!document.querySelector('dialog [data-kapat=devam]')", 10_000);
  assert.equal(await kayit(s, 'D.yarim?.tohum'), tohum);
  await s.al("document.querySelector('dialog [data-kapat=yeni]').click()");
  await oyunda(s);
  assert.equal(await s.al('window.__fn.o.mod'), 'gunluk');
});

test('Yenilenip sürdürülen günün sayısı günün sayısı olarak kalır', async t => {
  const s = await ac(t);
  await basla(s, 'oyna/gunluk');
  await s.komut('Page.reload', {});
  await bekle(300);
  await oyunda(s);
  assert.match(await s.al('document.title'), /Günün sayısı/);
  await s.al('window.__fn.bitir()');
  await s.olana("!document.querySelector('#gazete').hidden", 20_000);
  assert.equal(await s.al("document.querySelector('#gzT').getAttribute('href')"), '#/oyna/gunluk');
});

test('Dükkân: ekranda 40 jeton yazıyorsa 40 jetonluk şey alınır', async t => {
  const s = await ac(t);
  await basla(s);
  const r = await s.al(`(async () => {
    const f = window.__fn, o = f.o; o.jeton = 39.6; o.odul = { tur: 'dukkan', x: 0, z: 0, t: 0 }; o.d = []; o.gruplar = []; o.faz = 'odul'; o.odulAl(); f.isle();
    await new Promise(r => setTimeout(r, 200));
    return { kese: document.querySelector('.sc-b .jt b').textContent, fiyat: o.secim.l[0].f, ust: document.querySelector('#hJt').textContent };
  })()`);
  assert.equal(r.fiyat, 40);
  assert.equal(r.kese, '39');
});

test('Yarıştan geri tuşuyla çıkılırsa kazanılan mürekkep kalır', async t => {
  const s = await ac(t);
  await s.al(`localStorage.setItem('nerd-1', JSON.stringify({ kimlik: '', ad: 'Ben', ark: { k1: { kanal: 'k1', ad: 'Ali' } }, yaris: { kod: 'abcdefgh', oyun: 'fightnerd', kanal: 'k1', z: Date.now() } }))`);
  await s.yenile();
  await basla(s, 'yaris/abcdefgh');
  await s.al('window.__fn.o.murekkep = 12');
  await s.al("location.hash = '#/'");
  await s.olana(kapakta);
  await bekle(300);
  assert.equal(await kayit(s, 'D.murekkep'), 12);
});

/** Sahte oyun kolu: basılı tuşlar window.__tus kümesindedir */
const kol = s => s.al(`(() => {
  window.__tus = new Set();
  navigator.getGamepads = () => [{ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: window.__tus.has(i) })) }];
})()`);
async function bas(s, i) { await s.al(`window.__tus.add(${i})`); await bekle(150); await s.al(`window.__tus.delete(${i})`); await bekle(150); }

test('Oyun kolu: Başlat molayı açıp kapatır, onay penceresi kolla yanıtlanır', async t => {
  const s = await ac(t);
  await basla(s);
  await kol(s);
  await bekle(200);
  await bas(s, 9);
  await s.olana("!!document.querySelector('dialog.mola')");
  await bas(s, 9);
  await s.olana("!document.querySelector('dialog[open]')");
  await bas(s, 9);
  await s.olana("!!document.querySelector('dialog.mola')");
  await s.al("document.querySelector('dialog [data-bit]').click()");
  await s.olana("document.querySelectorAll('dialog[open]').length === 2");
  // Odak üstteki pencerede gezinir
  await s.al("document.activeElement.blur()");
  for (let i = 0; i < 6 && !await s.al("document.activeElement?.dataset?.kapat === 'evet'"); i++) await bas(s, 15);
  assert.equal(await s.al("document.activeElement?.dataset?.kapat"), 'evet');
  await bas(s, 0);
  await s.olana("!document.querySelector('#gazete').hidden", 20_000);
});

test('Telefon: kol ve düğmeler aynı anda çalışır', async t => {
  const s = await ac(t, { ekran: telefon });
  await basla(s);
  const yer = await s.al("(() => { const r = document.querySelector('.t-vur').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()");
  const once = await s.al('({ x: window.__fn.o.p.x })');
  await s.komut('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 80, y: 500, id: 1 }] });
  await s.komut('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 140, y: 500, id: 1 }] });
  await s.komut('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 140, y: 500, id: 1 }, { ...yer, id: 2 }] });
  await bekle(600);
  const r = await s.al("({ x: window.__fn.o.p.x, bas: document.querySelector('.t-vur').classList.contains('bas') })");
  await s.komut('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.ok(r.x - once.x > 1, 'sağa yürümedi ' + r.x);
  assert.ok(r.bas, 'vur düğmesi basılı görünmüyor');
});

test('Altı silah tarayıcıda oynanır, patron sayfası açılır', { timeout: 150_000 }, async t => {
  const s = await ac(t, { ek: { silahlar: { kalem: 1, cetvel: 1, silgi: 1, kitap: 1, pergel: 1, zimba: 1 } } });
  for (const silah of ['kalem', 'cetvel', 'silgi', 'kitap', 'pergel', 'zimba']) {
    await s.al(`import('./assets/js/kayit.js?v=22').then(({ D, sakla }) => { D.silah = '${silah}'; D.yarim = null; sakla(); })`);
    await basla(s);
    assert.equal(await s.al('window.__fn.o.sid'), silah);
    await s.al("import('./test/surucu.js').then(() => surucu.atla(5))");
    await s.al('surucu.oyna(1, { olumsuz: true })');
    assert.equal(await s.al('window.__fn.o.plan.patron != null'), true);
    await s.al("location.hash = '#/'");
    await s.olana(kapakta);
  }
});

test('Sayfa çevrilirken arkaya alınan oyun molada açılır', async t => {
  const s = await ac(t);
  await s.al(`location.hash = '#/oyna'`);
  await s.olana('!!window.__fn');
  await s.al(`Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })`);
  await s.olana("!!document.querySelector('dialog.mola')", 20_000);
});

// Ölçüm: açılış, 31-35. sayfalarda çizilmiş kare ve 70 sayfa sonrasında bellek
test('ölçüm', { skip: !process.env.FIGHTNERD_OLC, timeout: 180_000 }, async t => {
  for (const [ad, ekran] of [['masaüstü', masa], ['telefon', telefon]]) {
    const s = await ac(t, { ekran, ek: { ayar: { ses: false, muzik: false, kalite: 1 } } });
    const acilis = await s.al(`(() => { const l = performance.getEntriesByType('resource'); return { istek: l.length + 1, kib: +((l.reduce((a, q) => a + q.encodedBodySize, performance.getEntriesByType('navigation')[0].encodedBodySize)) / 1024).toFixed(1) }; })()`);
    await s.komut('Page.addScriptToEvaluateOnNewDocument', { source: "for (const ad of ['drawElements', 'drawArrays']) { const f = WebGL2RenderingContext.prototype[ad]; WebGL2RenderingContext.prototype[ad] = function (...a) { window.__ilk ??= performance.now(); return f.apply(this, a); }; }" });
    await s.yenile();
    await s.olana('!!window.__ilk', 30_000);
    acilis.ilkCizim = Math.round(await s.al('window.__ilk'));
    await basla(s);
    await s.al('window.__fn.dur = true');
    await sayfaGec(s, 30);
    // 31. sayfadan başlayarak: beş sayfa, her birinde 80 kare. Süre motor adımı + sahne çizimi + GPU'nun bitirmesi.
    const kare = await s.al(`import('./assets/js/bot.js?v=22').then(({ Bot }) => {
      const f = window.__fn, o = f.o, gl = f.s.r.getContext(), bot = new Bot(o, { us: .9 }), px = new Uint8Array(4), sure = [], gecis = [];
      for (let n = 31; n <= 35; n++) {
        const t0 = performance.now(); o.dalga = n - 1; o.faz = 'gecis'; o.d = []; o.gec(); f.isle(); f.s.ciz(o, 1 / 60, 1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gecis.push(performance.now() - t0);
        for (let i = 0; i < 80; i++) { const a = performance.now(); o.p.can = o.p.tam; if (o.faz === 'dalga') { f.s.once(o); o.adim(bot.adim()); f.isle(); } f.s.ciz(o, 1 / 60, 1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); sure.push(performance.now() - a); }
      }
      const ort = l => +(l.reduce((a, b) => a + b, 0) / l.length).toFixed(2), l = [...sure].sort((a, b) => b - a);
      return { ort: ort(sure), kotu1: ort(l.slice(0, 4)), sayfaKur: ort(gecis) };
    })`);
    const yig = async () => { await s.komut('HeapProfiler.collectGarbage'); return +((await s.al('performance.memory.usedJSHeapSize')) / 1048576).toFixed(1); };
    const bellek = { once: await sayfaGec(s, 1), mib0: await yig() };
    bellek.sonra = await sayfaGec(s, 70); bellek.mib1 = await yig();
    console.log('# ölçüm', ad, JSON.stringify({ acilis, kare, bellek }));
    await s.al("location.hash = '#/'");
  }
});
