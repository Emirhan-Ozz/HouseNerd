// node test/inceleme-tarayici.js · yerel Chrome, dış ağ ve WebSocket kapalı.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { duzenek } from '../../../test/tarayici.mjs';
import { Konum, uci } from '../assets/js/satranc.js';

const d = duzenek();
before(d.ac);
after(d.kapat);
const ekran = { width: 390, height: 844, mobile: true };
const mat = ['f2f3', 'e7e5', 'g2g4', 'd8h4'];
const yol = '/oyunlar/chessnerd/';
const izle = `window.bul = x => document.querySelector(x);
  window.isler = 0;
  window.Worker = class extends Worker {
    postMessage(d, ...args) {
      if (d.sec?.dugum === 220000) isler++;
      super.postMessage(d, ...args);
    }
  };`;

test('Defter, alıştırma, yalnız arşivde kalan oyun ve uzak profil', async t => {
  const { ac, s } = await d.tarayici(t);
  const { al, olana, komut, yenile } = await ac(yol, { ekran });
  await komut('Page.addScriptToEvaluateOnNewDocument', { source: izle });
  await al('new Promise(r => setTimeout(r, 400))'); // açılıştaki kayıt yazılsın, aşağıdakinin üstüne gelmesin
  await al(`localStorage.setItem('chessnerd-1', JSON.stringify({
    ayar: { motor: false }, oyunlar: [{ id:'deneme', zaman: Date.now(), tur:'canli', ben:'w',
      ad:'Deniz', sonuc: { tur:'mat', kazanan:1 }, hamleler:${JSON.stringify(mat)} }] }));
    location.hash='#/defter'`);
  await yenile();
  const tik = async sec => {
    await olana(`!!bul('${sec}')`);
    await al(`bul('${sec}').click()`);
  };
  await tik('#liste .hn-satranc-satir');
  await olana("!!bul('.rapor')");
  assert.equal(await al('isler'), 4);
  assert.equal(await al("bul('.ra-acilis').textContent"), 'Budala Matı');
  assert.equal(await al("document.querySelectorAll('.ra-kisi li').length"), 10);
  assert.equal(await al("document.querySelectorAll('.ra-kisi strong').length"), 2);
  assert.match(await al("bul('.rapor').textContent"), /cp/);
  await tik('.ra-donum [data-n="4"]');
  assert.match(await al("bul('#hamleNotu').textContent"), /g4.*Büyük hata.*En iyi/);
  assert.equal(await al("bul('#agac .simdi').textContent"), 'g4??');
  await tik('.hata-coz');
  assert.ok(await al("!bul('#agac').offsetHeight && !bul('#hamleNotu').offsetHeight"));
  await tik('[data-c=goster]');
  assert.ok(await al("!!bul('.oklar .iyi')"));
  await tik('[data-c=cik]');
  assert.equal(await al("bul('#agac .simdi').textContent"), 'g4??');
  for (const width of [320, 390, 768, 1300, 1440, 1520, 1600]) {
    await komut('Emulation.setDeviceMetricsOverride', { ...ekran, width, deviceScaleFactor: 1, mobile: width <= 768 });
    assert.ok(await al('document.documentElement.scrollWidth <= innerWidth'), 'yatay taşma: ' + width);
  }
  // İncelemenin sonunda planlanan kayıt yazılsın; yoksa kapanışta aşağıdaki elle düzenlemenin üstüne yazar
  await al('new Promise(r => setTimeout(r, 400))');
  await al(`const veri = JSON.parse(localStorage.getItem('chessnerd-1'));
    veri.oyunlar = []; localStorage.setItem('chessnerd-1', JSON.stringify(veri));`);
  await yenile();
  await olana("!!bul('.rapor')");
  assert.equal(await al('isler'), 0);
  assert.equal(await al("JSON.parse(localStorage.getItem('chessnerd-1')).oyunlar.length"), 0);
  await al("location.hash='#/profil'");
  await tik('[data-yerel] .hn-satranc-satir');
  await olana("!!bul('.rapor')");
  assert.equal(await al('isler'), 0);
  s.rpc.hn_profil = () => ({ ok: true, ad: 'deniz', oyunlar: [] });
  s.rpc.hn_gecmis = () => ({ ok: true, toplam: 1, satirlar: [{
    tur: 'mac', oyun: 'chessnerd', mod: 'canli', t: Date.now(), id: 'uzak', taraf: 2, sonuc: 'kaybetti',
    rakip: { ad: 'Selin' }, ayrinti: { ev_renk: 'w', hamleler: ['e2e4','e7e5','f1c4','b8c6','d1h5','g8f6','h5f7'], kazanan: 0, neden: 'mat' },
  }] });
  await al("location.hash='#/profil/deniz'");
  await tik('[data-gecmis] .hn-satranc-satir');
  await olana("!!bul('.rapor')");
  assert.equal(await al("bul('.ra-acilis').textContent"), 'Çoban Matı');
  assert.ok(await al("!!bul('#cubuk.ters') && isler > 0"));
  assert.match(await al('location.hash'), /ben=b/);
  await yenile();
  await olana("!!bul('.rapor')");
  assert.equal(await al('isler'), 0);
});

// Tohum sabit. Konum tekrarıyla bitmeyen 60 tam hamle (120 yarım hamle).
function uzunOyun() {
  let tohum = 45;
  const k = new Konum(), hamleler = [];
  for (let i = 0; i < 120; i++) {
    assert.equal(k.sonuc(), null);
    const l = k.hamleler();
    tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0;
    const m = l[Math.floor(tohum / 2 ** 32 * l.length)];
    hamleler.push(uci(m));
    k.yap(m);
  }
  return hamleler;
}

test('60 tam hamle, CPU 4 kat yavaş, inceleme boyunca gezinme ve kare aralıkları', async t => {
  const { ac } = await d.tarayici(t);
  const { al, olana, komut } = await ac(yol, { ekran });
  await komut('Emulation.setCPUThrottlingRate', { rate: 4 });
  const h = uzunOyun();
  await al(izle + `location.hash='#/analiz?incele=1&h=${h.join('')}';`);
  await olana("!!bul('.incele-sure')");
  await al(`window.basla = performance.now();
    window.aralik = []; window.uzun = [];
    new PerformanceObserver(l => uzun.push(...l.getEntries().map(e => e.duration))).observe({ type: 'longtask' });
    let son = basla;
    requestAnimationFrame(function kare() {
      const an = performance.now(); aralik.push(an-son); son=an;
      if (!bul('.rapor')) requestAnimationFrame(kare);
    });
    bul('[data-is=sonraki]').click()`);
  await olana("!!bul('#agac .simdi') && !!bul('.incele-sure')");
  await al("bul('[data-is=son]').click()");
  assert.ok(await al("bul('#agac .simdi').dataset.n === '121' && !!bul('.incele-sure')"));
  await olana("!!bul('.rapor')", 180000);
  await olana("aralik.length > 10");
  const olcum = await al(`({ ms:Math.round(performance.now()-basla), kare:aralik.length,
    enUzun:Math.round(Math.max(...aralik)), uzun, isler, hamle:document.querySelectorAll('#agac sup').length })`);
  t.diagnostic(JSON.stringify(olcum));
  assert.equal(olcum.hamle, 120);
  assert.ok(olcum.kare > 100 && olcum.enUzun < 500);
  assert.ok(olcum.uzun.every(ms => ms < 250));
});
