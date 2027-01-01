import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { after, before, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from '../../../test/tarayici.mjs';

const adres = '/oyunlar/runnerd/';
// İstenirse aynı test düzeneği çalışma ağacı yerine verilen Git sürümünü sunar.
const onceki = process.env.RUNNERD_ONCE;
const sayfalar = {};
if (onceki) {
  const dosyalar = execFileSync('git', ['diff', '--name-only', onceki, '--', 'oyunlar/runnerd', 'oyunlar/ortak'], { encoding: 'utf8' });
  for (const yol of dosyalar.trim().split(/\r?\n/).filter(Boolean)) {
    sayfalar['/' + yol] = execFileSync('git', ['show', `${onceki}:${yol}`]);
  }
}
const d = duzenek({ sayfalar });
const telefon = { width: 390, height: 760, mobile: true };
const masa = { width: 960, height: 600 };
const tikla = (s, secici) => s.al(`document.querySelector(${JSON.stringify(secici)}).click()`);
const mola = 'dialog.mola[open]';
before(() => d.ac());
after(() => d.kapat());

async function ac(t, ekran) {
  const tarayici = await d.tarayici(t);
  const s = await tarayici.ac(adres, { ekran, hazir: "!!document.querySelector('.kapi')" });
  await s.al(`import('./test/surucu.js').then(m => m.kur())`);
  await s.al(`Object.assign(D, { ogrendi: true, dil: 'en', tema: 'istanbul' }); D.ayar.ses = D.ayar.muzik = false; sakla()`);
  return s;
}

async function kos(s, yol = 'kos') {
  await s.al(`location.hash = '#/${yol}'`);
  await s.olana("!!document.querySelector('#durBtn') && S.mod === 'kosu'");
}

async function dokun(s, tur, ...noktalar) {
  await s.komut('Input.dispatchTouchEvent', {
    type: tur,
    touchPoints: noktalar.map(([id, x, y]) => ({ id, x, y })),
  });
}

test('Telefon: tek uzun hareket ve ikinci parmak', async t => {
  const s = await ac(t, telefon);
  await kos(s);
  await dokun(s, 'touchStart', [0, 210, 405]);
  await dokun(s, 'touchStart', [0, 210, 405], [1, 315, 450]);
  await dokun(s, 'touchMove', [0, 165, 405], [1, 315, 450]);
  await dokun(s, 'touchMove', [0, 100, 405], [1, 315, 450]);
  await dokun(s, 'touchEnd');
  assert.deepEqual(await s.al("S.k.kayit.map(x => x[1])"), ['sol']);
  await dokun(s, 'touchStart', [0, 150, 405]);
  await dokun(s, 'touchMove', [0, 150, 350]);
  await dokun(s, 'touchCancel');
  await dokun(s, 'touchStart', [0, 150, 350]);
  await dokun(s, 'touchMove', [0, 150, 405]);
  await dokun(s, 'touchEnd');
  assert.deepEqual(await s.al("S.k.kayit.map(x => x[1])"), ['sol', 'zipla', 'kay']);
  await s.komut('Emulation.setDeviceMetricsOverride', { mobile: true, deviceScaleFactor: 1, width: 760, height: 390 });
  await s.olana('S.oran > 1.9 && S.c.en > S.c.boyu');
  assert.equal(await s.al("getComputedStyle(S.tuval).touchAction"), 'none');
});

test('Meydan: eşit puanda hedef geçildi bildirimi çıkmaz', async t => {
  const s = await ac(t, masa);
  await s.al("location.hash = '#/meydan/2.63z/rs/Arkadas'");
  await s.olana("!!document.querySelector('a[href^=\"#/kos/\"]')");
  await tikla(s, 'a[href^="#/kos/"]');
  await s.olana("!!document.querySelector('#durBtn')");
  await tikla(s, '#durBtn');
  assert.equal(await s.al('S.k.tohum'), 7919);
  assert.equal(await s.al('S.k.carpan'), 1);
  await s.al('S.k.puan = 1000; S.k.s = 20; S.her(0)');
  assert.equal(await s.al("document.querySelector('.h-hedef').classList.contains('gecti')"), false);
  await tikla(s, 'dialog [data-kapat=bitir]');
  assert.equal(await s.olana('S.k.yazildi') && await s.al('S.k.yazildi.kazandi'), false);
});

test('Yarış: sekme ve geri tuşu, çıkarken son tam puan bir kez kaydedilir', async t => {
  const s = await ac(t, masa);
  await s.al(`localStorage.setItem('nerd-1', JSON.stringify({ kimlik: 'abcdefghijklmnop', ark: {
    qrstuvwxyzabcdef: { kanal: 'qrstuvwxyzabcdef', ad: 'Arkadas', eklendi: Date.now() }
  }, yaris: { kod: 'deneme', kanal: 'qrstuvwxyzabcdef', oyun: 'runnerd', z: Date.now() } }))`);
  await s.yenile();
  await s.al(`import('./test/surucu.js').then(m => m.kur())`);
  await kos(s, 'yaris/deneme');
  // Başsız Chrome pencereleri aynı anda görünür sayabiliyor. Sayfa görünürlüğü
  // olayını kontrollü vererek arka planda geçen süreyi kararlı biçimde deneriz.
  await s.al(`window.gizle = v => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: v });
    document.dispatchEvent(new Event('visibilitychange'));
  }; S.k.g.cift = 4; gizle(true)`);
  await s.olana(`!!document.querySelector('${mola}')`);
  const metre = await s.al('S.k.s');
  await bekle(170);
  assert.equal(await s.al('S.k.s'), metre);
  assert.equal(await s.al('S.k.g.cift'), 4);
  await s.al('gizle(false)');
  await tikla(s, 'dialog [data-kapat=devam]');
  await s.olana("document.querySelector('.h-say')?.textContent === '3'");
  await s.al('gizle(true)');
  await s.olana(`!!document.querySelector('${mola}')`);
  assert.equal(await s.al('S.k.s'), metre);
  await s.al('gizle(false)');
  await tikla(s, 'dialog [data-kapat=devam]');
  await s.olana('!S.dur');
  await s.al("S.dur = true; S.k.puan = 71.9; S.k.s = 20; S.her(.3)");
  await tikla(s, '.marka');
  await s.olana("!!document.querySelector('dialog[open] [data-kapat=evet]')");
  assert.equal(await s.al("document.querySelector('dialog[open] h2').textContent"), 'Leave the run?');
  await tikla(s, 'dialog[open] .pencere-alt [data-kapat=""]');
  await s.olana('!S.dur');
  assert.equal(await s.al('location.hash'), '#/yaris/deneme');
  await s.al("S.dur = true; S.k.puan = 87.9");
  await s.al('history.back()');
  await s.olana("!!document.querySelector('dialog[open] [data-kapat=evet]')");
  await tikla(s, 'dialog[open] [data-kapat=evet]');
  await s.olana("!!document.querySelector('.kapi')");
  assert.deepEqual(await s.al("JSON.parse(localStorage.getItem('nerd-1')).yaris.ben"), { p: 87, b: 1 });
  assert.equal(await s.al("document.querySelectorAll('.ek-yaris, dialog[open]').length"), 0);
  assert.equal(await s.al('D.ist.kosu'), 1);
  await s.al(`{
    const k = JSON.parse(localStorage.getItem('nerd-1'));
    Object.assign(k.yaris, { kod: 'ikinci', ben: null, o: { p: 80, b: 1 } });
    localStorage.setItem('nerd-1', JSON.stringify(k));
  }`);
  await s.yenile();
  await s.al(`import('./test/surucu.js').then(m => m.kur())`);
  await kos(s, 'yaris/ikinci');
  await tikla(s, '#durBtn');
  await s.al('S.k.puan = 80.9; S.k.s = 20');
  await tikla(s, 'dialog [data-kapat=bitir]');
  assert.equal(await s.olana("document.querySelector('.ek-yaris p')?.textContent"), 'It is a tie!');
  assert.equal(await s.al("getComputedStyle(document.querySelector('.ek-yaris')).position"), 'fixed');
  assert.deepEqual(await s.al("JSON.parse(localStorage.getItem('nerd-1')).yaris.ben"), { p: 80, b: 1 });
});

test('Şehirler: yalnız seçilen iner, karışıkta sıradaki koşarken hazırlanır', async t => {
  const s = await ac(t, masa);
  const inen = "[...new Set(performance.getEntriesByType('resource').map(r => r.name.match(/sehir-([\\w-]+)\\.js/)?.[1]).filter(Boolean))].sort().join()";
  assert.equal(await s.al(inen), '');
  const tema = async ad => {
    await s.al(`D.tema = '${ad}'; sakla()`);
    await s.olana(`JSON.parse(localStorage.getItem('runnerd-1'))?.tema === '${ad}'`);
    await s.yenile();
    await s.al(`import('./test/surucu.js').then(m => m.kur())`);
    await s.olana("!!document.querySelector('.kapi')");
  };
  await tema('yilbasi'); // eski kayıt Laponya'da açılır
  assert.equal(await s.al('S.temaAd'), 'xmas');
  assert.equal(await s.al(inen), 'ortak,xmas');
  await tema('karisik');
  const ilk = await s.al('S.temaAd');
  assert.equal(await s.al(inen), ilk === 'istanbul' ? '' : [ilk, 'ortak'].sort().join());
  await kos(s);
  assert.equal(await s.al('S.k.tema'), ilk);
  await s.olana('!!S.yedek && !S.sira.length');
  assert.notEqual(await s.al('S.yedek === S.tema'), true);
  assert.ok((await s.al(inen)).split(',').length <= 3);
});

test('Şehir hiç gelmezse ya da derlenemezse İstanbul açılır; günlük hak ancak koşu başlayınca gider', { timeout: 90_000 }, async t => {
  sayfalar[adres + 'assets/js/sehir-gold.js'] = 'await new Promise(() => {}); export default {};';
  t.after(() => { delete sayfalar[adres + 'assets/js/sehir-gold.js']; });
  const s = await ac(t, masa);
  const n = "(Object.values(D.gun)[0]?.n ?? 0)";
  // menüde gölgelendiricisi bozuk şehir
  await s.al(`import('./assets/js/sehir-forest.js' + new URL([...performance.getEntriesByType('resource')].find(r => /\\/sehir\\.js\\?/.test(r.name)).name).search).then(m => { m.default.glsl = { ...m.default.glsl, gok: 'bozuk;' }; })`);
  assert.equal(await s.al(`import('./assets/js/sahnem.js' + new URL([...performance.getEntriesByType('resource')].find(r => /\\/sahnem\\.js\\?/.test(r.name)).name).search).then(m => m.temaGoster('forest'))`), false);
  assert.equal(await s.al('S.temaAd'), 'istanbul');
  // koşuda hiç gelmeyen şehir
  await s.al(`D.tema = 'gold'; D.gun = {}; sakla(); location.hash = '#/kos?gun=1'; location.hash = '#/gunluk'`);
  await s.olana("!!document.querySelector('.levha a[href^=\"#/kos\"], .levha button')");
  await s.al(`location.hash = document.querySelector('.levha a[href^="#/kos"]').getAttribute('href')`);
  await bekle(1500);
  assert.equal(await s.al(n), 0, 'şehir beklenirken hak gitmemeli');
  await s.olana("!!document.querySelector('#durBtn') && S.mod === 'kosu'", 15_000);
  assert.equal(await s.al(n), 1);
  assert.equal(await s.al('S.k.tema'), 'istanbul');
});

test('Anıta takılı bayrak, saat ve ışık yalnız kendi anıtıyla çizilir', async t => {
  const s = await ac(t, masa);
  for (const [tema, parca, anit] of [['ekim29', 'anBuyuk', /^an(Anit|Kale)$/], ['nisan23', 'oyBuyuk', /^oyMeclis$/], ['granite', 'edFlama', /^edKale$/], ['classic-dark', 'loAkrep', /^loKule$/], ['classic', 'paIsikci', /^paKuleG$/]]) {
    const y = await s.al(`(async () => {
      const m = await import('./assets/js/sahnem.js' + new URL([...performance.getEntriesByType('resource')].find(r => /\\/sahnem\\.js\\?/.test(r.name)).name).search);
      if (!await m.temaGoster('${tema}')) return 'açılmadı';
      const c = S.c, eski = c.koy, kotu = []; let gorulen = 0;
      try { for (let s = 0; s < 2300; s += 4) { const l = []; c.koy = (ad, mt) => l.push([ad, mt[14]]); S.d.ciz(s, 1); const p = l.filter(x => x[0] === '${parca}'), a = l.find(x => ${anit}.test(x[0])); gorulen += p.length; if (p.length > 1 || p.length && (!a || Math.abs(a[1] - p[0][1]) > 40)) kotu.push(s); } } finally { delete c.koy; S.dunyaKur(1, 0); }
      return gorulen > 100 ? kotu.join() : 'hiç çizilmedi';
    })()`);
    assert.equal(y, '', tema);
  }
});

test('Serbest koşu: eski ve bozuk kayıt, tema, ceza, yenileme ve ESC', async t => {
  const s = await ac(t, masa);
  await s.olana("JSON.parse(localStorage.getItem('runnerd-1'))?.ogrendi === true");
  await s.al("localStorage.setItem('runnerd-1', '{')");
  await s.yenile();
  assert.ok(await s.al("document.querySelector('a[href=\"#/kos\"]').textContent.includes('öğretir') || document.querySelector('a[href=\"#/kos\"]').textContent.includes('teaches')"));
  await s.al("localStorage.setItem('runnerd-1', JSON.stringify({ ogrendi: true, simit: 500, tema: 'neon', dil: 'en' }))");
  await s.yenile();
  await s.al(`import('./test/surucu.js').then(m => m.kur())`);
  await tikla(s, '#ayarBtn');
  await tikla(s, 'dialog [data-dil=tr]');
  await s.olana("document.documentElement.lang === 'tr' && !!document.querySelector('.kapi')");
  await tikla(s, 'a[href="#/kos"]');
  await s.olana("!!document.querySelector('#durBtn')");
  assert.equal(await s.al('S.k.tema'), 'neon');
  await s.komut('Network.emulateNetworkConditions', {
    offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0,
  });
  await s.al("S.k.s = 65; carp('carpti')");
  await s.olana("!!document.querySelector('#ode')");
  await tikla(s, '#ode');
  assert.equal(await s.al('S.k.canlanma'), 1);
  await s.al("tus('Escape')");
  await s.olana(`!!document.querySelector('${mola}')`);
  assert.equal(await s.al('S.k.odenen'), 100);
  await s.al("const e = new Event('beforeunload', { cancelable: true }); dispatchEvent(e); window.cikisSoruldu = e.defaultPrevented");
  assert.equal(await s.al('cikisSoruldu'), true);
  await s.olana("JSON.parse(localStorage.getItem('runnerd-1')).ist.ceza === 1");
  const toplanan = await s.al('S.k.simit'); // sokak rastgele: canlanınca yolda bir simit kapılmış olabilir
  const sonuc = await s.al(`(() => {
    dispatchEvent(new PageTransitionEvent('pagehide'));
    const kayit = JSON.parse(localStorage.getItem('runnerd-1'));
    return { simit: kayit.simit, kosu: kayit.ist.kosu };
  })()`);
  assert.deepEqual(sonuc, { simit: 400 + toplanan, kosu: 1 });
  await s.komut('Network.emulateNetworkConditions', {
    offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1,
  });
  await s.al('window.eski = true');
  await s.komut('Page.reload');
  await s.olana("!window.eski && !!document.querySelector('#durBtn')");
  assert.equal(await s.al("JSON.parse(localStorage.getItem('runnerd-1')).simit"), 400 + toplanan);
});

test('3000 m, kare süresi ve bellek', { skip: !process.env.RUNNERD_OLC }, async t => {
  for (const [ad, ekran] of [['masaüstü', masa], ['telefon', telefon]]) {
    const s = await ac(t, ekran);
    await s.komut('Performance.enable');
    await s.komut('Page.addScriptToEvaluateOnNewDocument', {
      source: `const ciz = WebGL2RenderingContext.prototype.drawElementsInstanced;
        WebGL2RenderingContext.prototype.drawElementsInstanced = function (...a) {
          performance.mark('ilk-webgl');
          WebGL2RenderingContext.prototype.drawElementsInstanced = ciz;
          return ciz.apply(this, a);
        };`,
    });
    s.istekler.length = 0;
    await s.yenile();
    await s.olana("performance.getEntriesByName('ilk-webgl').length");
    const acilis = await s.al(`({
      kib: +(performance.getEntriesByType('resource').reduce((b, r) => b + r.encodedBodySize, performance.getEntriesByType('navigation')[0].encodedBodySize) / 1024).toFixed(1),
      cizim: +performance.getEntriesByName('ilk-webgl')[0].startTime.toFixed(1)
    })`);
    acilis.istek = s.istekler.length;
    await s.al(`import('./test/surucu.js').then(m => m.kur())`);
    await kos(s, 'kos/2.c7y/rs/Arkadas');
    await s.al(String.raw`S.kaliteTamam = true; S.c.olcek = 1;
      const Kur = async () => {
        const url = [...performance.getEntriesByType('resource')].find(r => /\/motor\.js\?/.test(r.name)).name;
        S.surucu = new (await import(url)).Surucu(S.k);
        window.hizTest = {
          ilerle(m) {
            const k = S.k;
            while (k.s < m && !k.bitti) {
              S.surucu.adim();
              for (const e of k.adim()) if (e.t !== 'simit' && e.t !== 'indi') S.olay(e);
              S.d.uret(k.s + 170);
              if (k.n % 120 === 0) S.d.l = S.d.l.filter(o => o.s + o.boy > k.s - 17);
            }
            S.eski = { s: k.s, x: k.x, y: k.y }; S.bir = 0;
            return [k.s, k.bitti, k.simit];
          },
          olc() {
            const ara = [], is = [], kare = S.kare;
            return new Promise(tamam => {
              let once;
              S.kare = function (t) {
                const bas = performance.now();
                kare.call(this, t);
                if (this.once !== t) return;
                if (once !== undefined) { ara.push(t - once); is.push(performance.now() - bas); }
                once = t;
                if (ara.length === 50) { S.kare = kare; tamam({ ara, is }); }
              };
            });
          }
        };
      }; Kur()`);
    const ara = [], is = [], bellek = [];
    const metrik = async key => (await s.komut('Performance.getMetrics')).metrics.find(m => m.name === key).value;
    const layout = await metrik('LayoutCount'), layoutSure = await metrik('LayoutDuration');
    for (const hedef of [50, 950, 1950, 3000]) {
      const [m, bitti] = await s.al(`hizTest.ilerle(${hedef})`);
      assert.ok(m >= hedef && !bitti, `${ad}: ${m} m, ${bitti}`);
      const pencere = await s.al('hizTest.olc()');
      ara.push(...pencere.ara);
      is.push(...pencere.is);
      await s.komut('HeapProfiler.collectGarbage');
      bellek.push({
        ...(await s.al('({ m: Math.floor(S.k.s), rota: S.k.p.rota.length, girdi: S.k.kayit.length, dunya: S.d.l.length })')),
        mib: +(await metrik('JSHeapUsedSize') / 1024 ** 2).toFixed(2),
      });
    }
    const ozet = veri => {
      const ort = l => +(l.reduce((a, b) => a + b) / l.length).toFixed(2);
      return { ort: ort(veri), enKotuYuzde1: ort(veri.toSorted((a, b) => b - a).slice(0, Math.ceil(veri.length / 100))) };
    };
    const durum = await s.al('({ metre: S.k.s, guc: S.k.ist.guc, simit: S.k.simit, bitti: S.k.bitti })');
    console.log(JSON.stringify({ ad, acilis, ara: ozet(ara), is: ozet(is), layout: await metrik('LayoutCount') - layout, layoutMs: +((await metrik('LayoutDuration') - layoutSure) * 1000).toFixed(2), bellek, durum }));
    assert.ok(durum.metre >= 3000 && !durum.bitti);
    assert.equal(Object.keys(durum.guc).length, 5);
    await tikla(s, '#durBtn');
    await tikla(s, 'dialog [data-kapat=bitir]');
    assert.ok(await s.olana("document.querySelector('.son-satir')?.textContent.includes(' m')"));
  }
});
