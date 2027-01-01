// BlockNerd hata turu (tarayıcıda):  node --test oyunlar/blocknerd/test/hiz-turu.mjs
// BLOCKNERD_OLC=1 ile açılış ve kare ölçümü de yazılır; BLOCKNERD_ONCE=<git sürümü> aynı ölçümü eski kodla yapar.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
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
  await s.al("import('./test/surucu.js?v=23').then(() => { const D = surucu.D; D.ayar.ses = D.ayar.muzik = false; D.gordu = new Proxy({}, { get: () => 1 }); surucu.sakla(); })");
  return s;
}
const git = async (s, yol) => { await s.al(`location.hash = '#/${yol}'`); await oyunda(s); };
/** Gelişigüzel hamlelerle oyun bitirilir (her hamle oyunun kendi yolundan geçer) */
const bitir = s => s.al(`import('./assets/js/motor.js?v=23').then(({ Bot }) => {
  const o = window.__bn, b = new Bot(o.g, { tohum: 5 });
  while (!o.g.bitti) { const h = b.hamle2(); if (!h) break; o.oynat(h); }
  return o.g.bitti;
})`);
const kayit = (s, ifade) => s.al(`import('./assets/js/kayit.js?v=23').then(({ D }) => (${ifade}))`);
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

test('Sonsuz: 20 çizginin ödülü bir güçtür, sunucunun tekrarıyla aynı', async t => {
  const s = await ac(t);
  await git(s, 'oyna/sonsuz/classic');
  const r = await s.al(`import('./assets/js/motor.js?v=23').then(({ Bot }) => {
    const { g, oynat } = window.__bn, say = () => g.guc.cekic + g.guc.dondur + g.guc.yenile, b = new Bot(g, { en: 8 }), ilk = say();
    for (let i = 0; i < 400 && g.cizgi < 20 && !g.bitti; i++) { const h = b.hamle(); if (!h) break; oynat(h, false); }
    return { cizgi: g.cizgi, bitti: !!g.bitti, artan: say() - ilk };
  })`);
  assert.ok(r.cizgi >= 20 && !r.bitti, JSON.stringify(r));
  assert.equal(r.artan, 1);
});

test('Tema: yalnız açılan dünyanın dosyası ve simgesi iner', async t => {
  const s = await ac(t);
  await s.yenile();
  await s.al('new Promise(r => setTimeout(r, 1500))');
  const inen = re => s.al(`[...new Set(performance.getEntriesByType('resource').map(q => q.name.match(${re})?.[1]).filter(Boolean))]`);
  const tema = await s.al('document.documentElement.dataset.theme');
  assert.deepEqual(await inen('/\\/atolye\\/([\\w-]+)\\.js/'), [tema]);
  assert.deepEqual(await inen('/img\\/tema\\/([\\w-]+)\\.svg/'), [tema]);
  await s.al("import('./test/surucu.js?v=23')");
  await git(s, 'oyna/sonsuz/gold');
  assert.deepEqual((await inen('/\\/atolye\\/([\\w-]+)\\.js/')).sort(), [tema, 'gold'].sort());
});

const DOSYA = id => `/oyunlar/blocknerd/assets/js/atolye/${id}.js`;
test('Dünyanın dosyası bozuksa oyun açık olan dünyada başlar, "Tezgâh kuruluyor" kalmaz', async t => {
  t.after(() => { delete sayfalar[DOSYA('aqua')]; });
  sayfalar[DOSYA('aqua')] = "throw new Error('yok'); export default {};";
  const s = await ac(t);
  await git(s, 'oyna/sonsuz/aqua');
  assert.deepEqual(await s.al("[window.__bn.s.id, !!document.querySelector('.h-bek:not(.git)'), /kuruluyor|Setting up/.test(document.querySelector('.h-uyari').className.includes('var') ? document.querySelector('.h-uyari').textContent : '')]"), ['classic', false, false]);
  await s.al('surucu.oyna(2, 0)');
  assert.equal(await s.al('window.__bn.g.hamle'), 2);
});

test('Hiçbir dünya inmezse perde kalkar, Günün Tahtası hakkı gitmez', { timeout: 90_000 }, async t => {
  const hepsi = ['classic', 'classic-dark', 'aqua', 'neon', 'granite', 'chill', 'ruby', 'forest', 'retro', 'gold', 'stardust', 'ekim29', 'nisan23', 'xmas'];
  t.after(() => { for (const id of hepsi) delete sayfalar[DOSYA(id)]; });
  for (const id of hepsi) sayfalar[DOSYA(id)] = 'await new Promise(() => {}); export default {};';
  const sessiz = duzenek({ sayfalar, konsol: false }); await sessiz.ac(); // hata ekranı nedenini konsola yazar
  const { ac: yeni } = await sessiz.tarayici(t); t.after(() => sessiz.kapat());
  const s = await yeni(adres + '#/oyna/gunluk', { kisaSure: true, ekran: masa, hazir: "!!document.querySelector('#main .ic')" });
  await s.olana("/Tahta kurulamadı|could not be set up/.test(document.querySelector('#main').textContent) && !document.querySelector('#perde:not(.git)')", 25_000);
  assert.deepEqual(await kayit(s, 'Object.values(D.gun).filter(q => q.n)'), []);
});

test('İlk dünya inerken oyuna geçilirse geç gelen gösteri oyunu ele geçirmez', async t => {
  t.after(() => { delete sayfalar[DOSYA('classic')]; delete sayfalar[DOSYA('classic-asil')]; });
  sayfalar[DOSYA('classic-asil')] = await readFile(new URL('../assets/js/atolye/classic.js', import.meta.url), 'utf8');
  sayfalar[DOSYA('classic')] = "await new Promise(r => { globalThis.birak = r; }); const m = await import('./classic-asil.js'); export default m.default;";
  const { ac: yeni } = await d.tarayici(t), s = await yeni(adres, { ekran: masa, hazir: "!!globalThis.birak && !!document.querySelector('#main .ic')" });
  await git(s, 'oyna/sonsuz/aqua');
  await s.al("import('./assets/js/oda.js?v=23').then(({ oda }) => { window.oncekiKare = oda.kare; birak(); })");
  await s.al('new Promise(r => setTimeout(r, 2500))');
  assert.deepEqual(await s.al("import('./assets/js/oda.js?v=23').then(({ oda }) => [oda.kare === window.oncekiKare, oda.sahne.id, oda.sahne.oyun === window.__bn.g])"), [true, 'aqua', true]);
});

test('Bellekten çıkan dünyanın örgüleri ekran kartından silinir, dönünce yeniden kurulur', { timeout: 55_000 }, async t => {
  const s = await ac(t);
  await s.olana("import('./assets/js/oda.js?v=23').then(({ oda }) => !!oda.sahne?.id)", 20_000);
  const o = await s.al(`import('./assets/js/oda.js?v=23').then(async ({ oda }) => { const q = oda.sahne, bekle = ms => new Promise(r => setTimeout(r, ms)), ilk = q.id;
    for (const id of ['aqua', 'gold', 'neon']) { await q.getir(id); q.tema(id); await bekle(300); }
    const kalan = q.orguler.get(ilk).filter(ad => q.c.top_.has(ad)), acik = q.orguler.get('neon').filter(ad => q.c.top_.has(ad)).length;
    await q.getir(ilk); q.tema(ilk); await bekle(300);
    return { kalan, acik: acik > 5, donus: q.orguler.get(ilk).filter(ad => q.c.top_.has(ad)).length > 5, gl: q.c.gl.getError(), hata: String(oda.hata || '') }; })`);
  assert.deepEqual(o, { kalan: [], acik: true, donus: true, gl: 0, hata: '' });
});

test('Üst çubuk dar telefonda tek satırda kalır', async t => {
  const s = await ac(t, telefon);
  for (const width of [320, 360, 375, 390, 412, 430]) {
    await s.komut('Emulation.setDeviceMetricsOverride', { width, height: 760, deviceScaleFactor: 1, mobile: true });
    const o = await s.al("(() => { const m = document.querySelector('.menu-ic'); m.querySelector('.kese b').textContent = '300'; const l = [...m.children].filter(e => e.tagName !== 'NAV' && e.getClientRects().length).map(e => e.getBoundingClientRect().top); return [Math.max(...l) - Math.min(...l) < 20, document.documentElement.scrollWidth <= innerWidth]; })()");
    assert.deepEqual(o, [true, true], `${width}`);
  }
});

test('Tahta her ekran boyunda sığar; bayrak ve tarih kesilmez, göstergenin altında kalmaz', async t => {
  const s = await ac(t, { width: 390, height: 844, mobile: true });
  await s.al('surucu.ac(100)');
  const boylar = [[360, 640], [390, 664], [360, 800], [375, 812], [390, 844], [412, 915], [768, 1024], [820, 1180], [1024, 768], [1366, 1024], [1280, 800], [1920, 1080]]; // yatay iPad'de üstte yer yok: ikisi kartın altına konur
  for (const no of [80, 87]) { // 29 Ekim ve 23 Nisan: göstergesi en uzun olan bölüm sayfası
    await s.al('window.__bn = null');
    await git(s, 'oyna/' + no);
    for (const [width, height] of boylar) for (const kombo of width < 500 ? [false, true] : [true]) {
      await s.komut('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 });
      const kotu = await s.al(`import('./assets/js/gl.js?v=23').then(async ({ M }) => {
        document.querySelector('.h-kombo').classList.toggle('var', ${kombo});
        const q = window.__bn.s, kotu = [], yari = { pano: [1.75, 1.25], levha: [1.65, .51], tabak: [2.12, 2.12], masaBayrak: [1.35, .93], afis: [3.1, .95] }, bek = () => new Promise(r => setTimeout(() => requestAnimationFrame(r), 50));
        const yer = () => [...q.c.ekran, ...q.c.ekrana(-4.4, 0, -4.4), document.querySelector('.h-kart').offsetHeight].map(Math.round).join();
        await bek(); for (let ayni = 0, son = ''; ayni < 3;) { await bek(); const y = yer(); ayni = y === son && q.c.ekran[0] === innerWidth ? ayni + 1 : 0; son = y; } // kamera ve gösterge yerine otursun
        const kart = [...document.querySelectorAll('.h-sol .yuv, .h-kart')].map(e => e.getBoundingClientRect());
        const bak = (ad, l) => { const x = l.map(p => p[0]), y = l.map(p => p[1]), a = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
          if (a[0] < 0 || a[1] < 0 || a[2] > innerWidth || a[3] > innerHeight || a[2] - a[0] < 20) kotu.push(ad + ' ekran dışında ' + a.map(Math.round));
          if (kart.some(k => a[0] < k.right && a[2] > k.left && a[1] < k.bottom && a[3] > k.top)) kotu.push(ad + ' göstergenin altında ' + a.map(Math.round)); };
        bak('tahta', [[-4.4, -4.4], [4.4, -4.4], [-4.4, 4.4], [4.4, 4.4]].map(([x, z]) => q.c.ekrana(x, 0, z)));
        const sayi = q.dun.sabit.filter(([ad, m, , , , kip]) => { const k = ad.split('-').at(-1), h = kip === 'oyun' && yari[k]; if (h) bak(k, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => q.c.ekrana(...M.uygula(m, [a * h[0], 0, b * h[1]])))); return h; }).length;
        if (sayi !== 2) kotu.push('bayrak ya da tarih yok: ' + sayi);
        return kotu;
      })`);
      assert.deepEqual(kotu, [], `${no}. bölüm ${width}x${height}${kombo ? ' Kombo açık' : ''}`);
    }
  }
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
    const { Bot } = await import('./assets/js/motor.js?v=23'), o = window.__bn, b = new Bot(o.g, { en: 8 });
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
  await s.al("import('./test/surucu.js?v=23')");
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
    const { Bot } = await import('./assets/js/motor.js?v=23'), bozuk = [], bek = () => new Promise(r => setTimeout(r, 15));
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
    await s.al("import('./test/surucu.js?v=23')");
    await git(s, 'oyna/sonsuz/aqua');
    await s.al('surucu.oyna(9, 0)');
    await s.al('new Promise(r => setTimeout(r, 2500))');
    await s.komut('Performance.enable');
    const olcum = async () => Object.fromEntries((await s.komut('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
    const a = await olcum();
    const kare = await s.al(`import('./assets/js/oda.js?v=23').then(({ oda }) => new Promise(bitti => {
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
    import('./assets/js/kayit.js?v=23').then(({ bugun }) => { for (let i = 1; i <= 28; i++) surucu.D.gun[bugun().slice(0, 8) + String(i).padStart(2, '0')] = { n: 1, p: 500 }; surucu.sakla(); })`);
  await s.al('new Promise(r => setTimeout(r, 300))');
  for (const kez of ['ilk', 'sonraki']) {
    await s.yenile();
    const ms = await s.al(`new Promise(bitti => { const t = performance.now(); new MutationObserver((_, g) => { if (document.querySelector('.tak')) { g.disconnect(); bitti(Math.round(performance.now() - t)); } }).observe(document.querySelector('#main'), { childList: true, subtree: true }); location.hash = '#/gunluk'; })`);
    console.log(`takvim (${kez} açılış) ${ms} ms`);
    await s.al("location.hash = '#/'");
    await s.al('new Promise(r => setTimeout(r, 300))');
  }
});
