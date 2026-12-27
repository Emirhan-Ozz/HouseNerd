// node --test test/tur-tarayici.js · hata ve hız turunda bulunan hataların testleri (docs/hatalar.md).
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from '../../../test/tarayici.mjs';
import { OYUNLAR, gunluk } from '../assets/js/oyunlar.js';
import { tohumla, karma } from '../assets/js/cekirdek.js';

const D = duzenek({ sayfalar: { '/bos.html': '<!doctype html><title>boş</title>' } });
const OYUN = '/oyunlar/noworrynerd/';
const TELEFON = { width: 390, height: 844, mobile: true, deviceScaleFactor: 2 }, YATAY = { width: 844, height: 390, mobile: true, deviceScaleFactor: 2 }, MASAUSTU = { width: 1280, height: 800 };
const KAYIT = { dil: 'tr', ayar: { ses: false, sakin: true, bayram: false, gezin: false } };
const bugun = () => new Date(Date.now() + 108e5).toISOString().slice(0, 10);
const uclu = () => gunluk(bugun(), k => tohumla(karma('noworry' + k)));

async function ac(t, { ekran = TELEFON, kayit = {}, ham, arkadas } = {}) {
  const { ac } = await D.tarayici(t), bos = await ac('/bos.html');
  await bos.al(`localStorage.setItem('noworrynerd-1', ${JSON.stringify(ham ?? JSON.stringify({ ...KAYIT, ...kayit }))})`);
  if (arkadas) await bos.al(`localStorage.setItem('nerd-1', ${JSON.stringify(JSON.stringify(arkadas))})`);
  return ac(OYUN, { ekran });
}
async function git(a, yol, hazir) {
  await a.al(`(WN.oyunT = null, location.hash = '#/${yol}')`);
  await a.olana(hazir ?? (/^(oyna|yaris)\//.test(yol) ? '!!WN.oyunT' : `!!document.querySelector('#main.s-${yol || 'ana'} .ic > *')`), 15_000);
}
async function basla(a) { await a.al('WN.oyunT.basla()'); await a.olana(`WN.oyunT.hal === 'oyun'`); }
// Kayıt 120 ms gecikmeyle yazılır (ortak/js/bulut.js).
const kayit = async (a, ifade) => { await bekle(300); return a.al(`JSON.parse(localStorage.getItem('noworrynerd-1')).${ifade}`); };
const tikla = (a, q) => a.al(`document.querySelector(${JSON.stringify(q)}).click()`);
// Dil düğmesi üst menüde değil, Ayarlar penceresinde.
const dilDegis = async a => { await tikla(a, '#ayarBtn'); await tikla(a, 'dialog[open] [data-dil][aria-pressed="false"]'); };
/** Oyunu elle ilerletip botla oynatır. */
const botla = (a, sn) => a.al(`(async () => { const s = WN.oyunT.s; for (let n = 0; n < ${sn} * 60 && !s.bittiMi; n++) { s.adim(1 / 60); s.oyun.bot(); if (n % 30 === 0) await new Promise(r => setTimeout(r)); } return s.puan; })()`);
const CAY = { kalici: { cay: { c: 0, t: 100, u: [0, 5, 0, 0, 0, 0, 0, 0], el: 0 } } };
const cayKaydi = sonra => ({ kalici: { cay: { ...CAY.kalici.cay, son: Date.now() - sonra } } });

describe('NoWorryNerd hata turu', () => {
  before(D.ac);
  after(D.kapat);

  test('Demli: başlamadan çıkınca çevrimdışı kazanç silinmez', async t => {
    const a = await ac(t, { kayit: cayKaydi(36e5) });
    await git(a, 'oyna/cay');
    await git(a, 'oyunlar');
    await git(a, 'oyna/cay');
    await basla(a);
    // 5 çırak × 1 çay/sn × 3600 sn × yarım hız; ilk karede eklenir.
    await a.olana(`WN.oyunT.s.oyun.ozet().puan >= 100 + 9000`);
  });

  test('Demli: sekme arkadayken geçen süre de demlenir', async t => {
    const a = await ac(t, { kayit: cayKaydi(1000) });
    await git(a, 'oyna/cay');
    await basla(a);
    // İlk kare çizilmiş olsun (puan sahneye ilk karede yazılır).
    await a.olana(`WN.oyunT.s.puan >= 100`);
    await a.komut('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
    await a.olana('!navigator.onLine');
    const once = await a.al(`WN.oyunT.s.oyun.ozet().puan`);
    // Arkadaki sekmede kare çizilmez; dönüşte saat bir saat ileridedir.
    await a.al(`(() => { const s = Date.now.bind(Date); Date.now = () => s() + 36e5; })()`);
    await a.olana(`WN.oyunT.s.oyun.ozet().puan >= ${once} + 9000`);
    await bekle(500);
    const sonra = await a.al(`WN.oyunT.s.oyun.ozet().puan`);
    assert.ok(sonra - once >= 9000 && sonra - once < 9200, 'bir kez ve yarım hızda: ' + (sonra - once));
  });

  test('Günün Üçlüsü: yarıda çıkmak ya da yenilemek ikinci hak vermez', async t => {
    const a = await ac(t), l = uclu();
    // Geri okuyla çıkış sorulur; vazgeçince oyun sürer.
    await git(a, `oyna/${l[0]}/gun`);
    await basla(a);
    await a.al(`WN.oyunT.s.puanYaz(321)`);
    await tikla(a, '.oy-ust a.yuv');
    await a.olana(`!!document.querySelector('dialog[open]')`);
    assert.match(await a.al(`document.querySelector('dialog[open]').textContent`), /hakkın/);
    await tikla(a, 'dialog[open] [data-kapat=""]');
    await a.olana(`!document.querySelector('dialog[open]') && WN.oyunT.hal === 'oyun' && !WN.oyunT.s.dur`);
    await tikla(a, '.oy-ust a.yuv');
    await a.olana(`!!document.querySelector('dialog[open]')`);
    await tikla(a, 'dialog[open] [data-kapat="evet"]');
    await a.olana(`location.hash === '#/gunluk' && !!document.querySelector('.uc')`);
    assert.equal((await kayit(a, `gun['${bugun()}']`))[l[0]].p, 321);
    // Aynı oyuna adresle dönmek Üçlü sayfasına atar.
    await a.al(`location.hash = '#/oyna/${l[0]}/gun'`);
    await a.olana(`location.hash === '#/gunluk'`);
    // Sayfa yenilense de hak geri gelmez.
    await git(a, `oyna/${l[1]}/gun`);
    await basla(a);
    await a.al(`WN.oyunT.s.puanYaz(77)`);
    await a.yenile();
    await a.olana(`location.hash === '#/gunluk' && !!document.querySelector('.uc')`);
    assert.equal((await kayit(a, `gun['${bugun()}']`))[l[1]].p, 77);
    // Başlamadan çıkmak hakkı yemez.
    await git(a, `oyna/${l[2]}/gun`);
    await git(a, 'gunluk');
    assert.equal((await kayit(a, `gun['${bugun()}']`))[l[2]], undefined);
  });

  test('sonsuz olmayan oyunda geri oku sorar, kayıtlı oyunda sormaz', async t => {
    const a = await ac(t);
    await git(a, 'oyna/kule');
    await basla(a);
    await tikla(a, '.oy-ust a.yuv');
    await a.olana(`!!document.querySelector('dialog[open]')`);
    assert.equal(await a.al(`WN.oyunT.s.dur`), true);
    await tikla(a, 'dialog[open] [data-kapat="evet"]');
    await a.olana(`location.hash === '#/'`);
    await git(a, 'oyna/cay');
    await basla(a);
    await tikla(a, '.oy-ust a.yuv');
    await a.olana(`location.hash === '#/' && !document.querySelector('dialog[open]')`);
  });

  test('Düğme: molada "Baştan" yok', async t => {
    const a = await ac(t);
    await git(a, 'oyna/dugme');
    await basla(a);
    await tikla(a, '[data-dur]');
    await a.olana(`!!document.querySelector('dialog[open]')`);
    assert.equal(await a.al(`!!document.querySelector('dialog[open] [data-kapat="bas"]')`), false);
  });

  test('Düğme: kırkıncı basışın ardından hemen çıkılsa da sonuç yazılır', async t => {
    const a = await ac(t, { kayit: { kalici: { dugme: { n: 39 } } } });
    await git(a, 'oyna/dugme');
    await basla(a);
    await a.al(`(async () => { const s = WN.oyunT.s; while (s.oyun.ozet().ayrinti.basis < 40) { s.oyun.tus({ key: ' ' }); await new Promise(r => setTimeout(r, 100)); } })()`);
    await git(a, 'oyunlar');
    await git(a, 'oyna/dugme');
    await basla(a);
    await a.olana(`WN.oyunT.hal === 'son'`, 8000);
    const r = await kayit(a, 'rekor.dugme');
    assert.equal(r.n, 1);
    assert.equal(r.p, 1000);
  });

  test('duraklamışken kaldırılan parmak kaybolmaz', async t => {
    const a = await ac(t, { ekran: MASAUSTU });
    const n = await a.al(`(async () => { const { Sahne } = await import('./assets/js/cekirdek.js' + new URL(document.querySelector('script[type=module]').src).search);
      const k = document.createElement('div'); k.style.cssText = 'position:fixed;inset:0'; document.body.append(k);
      const s = new Sahne(k, { puan() {}, bilgi() {}, ustPx: 0 }); let n = 0; s.baslat({ bas() {}, birak() { n++; } });
      const olay = ad => s.tuval.dispatchEvent(new PointerEvent(ad, { pointerId: 1, button: 0, clientX: 50, clientY: 50 }));
      olay('pointerdown'); s.dur = true; olay('pointercancel'); s.kapat(); k.remove(); return n; })()`);
    assert.equal(n, 1);
  });

  test('geri sayımda arkaya alınan sekme oyunu duraklatılmış açar', async t => {
    const a = await ac(t, { kayit: { ayar: { ...KAYIT.ayar, sakin: false } } });
    await git(a, 'oyna/kule');
    await a.al(`(async () => { const s = WN.oyunT.basla(); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); await s; })()`);
    await a.olana(`WN.oyunT.hal === 'oyun' && !!document.querySelector('dialog[open]') && WN.oyunT.s.dur`, 4000);
    await a.al('delete document.hidden');
  });

  test('Kelime Yağmuru: yatay telefonda ekran klavyesiyle yazılır', async t => {
    const a = await ac(t, { ekran: YATAY });
    await git(a, 'oyna/yagmur');
    // Oyun başlamadan sıra sabitlenir: düşen her kelime "AA" olur ve alttaki şeridin her yerine dokunulur: ancak orada A tuşu varsa puan gelir.
    const puan = await a.al(`(async () => { const s = WN.oyunT.s; s.sec = () => 'aa'; await WN.oyunT.basla(); s.dur = true; for (let i = 0; i < 60 * 3; i++) s.adim(1 / 60); s.dur = false;
      for (let tur = 0; tur < 40 && !s.puan; tur++) for (let y = s.H - 300; y < s.H; y += 24) for (let x = 0; x < s.W; x += 40) s.oyun.bas({ x, y }); return s.puan; })()`);
    assert.ok(puan > 0);
  });

  test('Kelime Yağmuru: Türkçe klavyenin bütün harfleri yazılır', async t => {
    const a = await ac(t, { ekran: MASAUSTU });
    await git(a, 'oyna/yagmur');
    const yazilan = await a.al(`(async () => { const s = WN.oyunT.s, { YAGMUR } = await import('./assets/js/kelimeler.js' + new URL(document.querySelector('script[type=module]').src).search);
      // Her Türkçe harfi en az bir kez içeren kelimeler sırayla düşürülür ve küçük harfli klavye olaylarıyla yazılır.
      const harfler = 'abcçdefgğhıijklmnoöprsştuüvyz', havuz = YAGMUR.tr.flat(), secilen = []; for (const h of harfler) if (!secilen.some(k => k.includes(h))) { const k = havuz.find(k => k.includes(h)); if (k) secilen.push(k); }
      // Oyun başlamadan sıra sabitlenir ki başka kelime düşmesin. Yazarken döngü durur ki araya kare girmesin.
      let i = 0, once = 0; const kalan = []; s.sec = () => secilen[i]; await WN.oyunT.basla(); s.dur = true;
      for (; i < secilen.length; i++) { for (let k = 0; k < 400 && s.puan === once; k++) { s.adim(1 / 60); s.dur = false; for (const h of ['Backspace', ...secilen[i]]) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: h, bubbles: true })); s.dur = true; } if (s.puan === once) kalan.push(secilen[i]); once = s.puan; }
      return kalan; })()`);
    assert.deepEqual(yazilan, []);
  });

  test('donuk sahne boşuna çizilmez', async t => {
    const a = await ac(t);
    await git(a, 'oyna/kule');
    const say = () => a.al(`(async () => { const s = WN.oyunT.s, c = s.ciz; let n = 0; s.ciz = () => { n++; c.call(s); }; await new Promise(r => setTimeout(r, 500)); s.ciz = c; return n; })()`);
    await bekle(1500);
    assert.ok(await say() <= 1, 'giriş kartı');
    await basla(a);
    assert.ok(await say() > 10, 'oyun akarken çizilir');
    await tikla(a, '[data-dur]');
    await bekle(200);
    assert.ok(await say() <= 1, 'mola');
    // Ekran dönünce tuval silinir, donukken de yeniden çizilmeli.
    await a.komut('Emulation.setDeviceMetricsOverride', { ...YATAY });
    await bekle(400);
    assert.ok(await a.al(`(() => { const c = WN.oyunT.s.tuval; return c.getContext('2d').getImageData(c.width >> 1, c.height >> 1, 1, 1).data[3] > 0; })()`), 'döndürünce boş kaldı');
  });

  test('bozuk kayıtla bütün sayfalar açılır', { timeout: 120_000 }, async t => {
    for (const ham of ['{bozuk', '"metin"', '[1,2]', '{"rekor":null,"gun":null,"kalici":null,"ist":null,"ayar":null}', '{"kalici":{"cay":{"u":[1]},"mutfak":{"b":["yok"]},"dugme":{"n":99}},"gun":{"x":null}}']) {
      const a = await ac(t, { ham });
      for (const yol of ['', 'oyunlar', 'gunluk', 'defter']) await git(a, yol).catch(e => { throw new Error(ham + ' ' + yol + ': ' + e.message); });
      for (const id of ['cay', 'mutfak', 'dugme']) { await git(a, 'oyna/' + id); await basla(a); await botla(a, 2); }
    }
  });

  test('dil ve tema yenilemede kalır, oyun ayara uyum sağlar', async t => {
    const a = await ac(t);
    await dilDegis(a);
    await a.olana(`document.documentElement.lang === 'en' && !document.querySelector('dialog[open]')`);
    await tikla(a, '#ayarBtn');
    await tikla(a, 'dialog[open] .ek-tema-d');
    await tikla(a, '.ek-menu [data-tema="classic"]');
    await a.olana(`document.documentElement.dataset.theme === 'classic'`);
    await a.yenile();
    await git(a, 'oyna/yagmur');
    assert.equal(await a.al('document.documentElement.lang'), 'en');
    assert.equal(await a.al('document.documentElement.dataset.theme'), 'classic');
    assert.equal(await a.al(`document.querySelector('.gk h1').textContent`), OYUNLAR.find(o => o.id === 'yagmur').ad[1]);
  });

  test('uzun oturumda eski sahneler ve tuvaller kapanır', { timeout: 60_000 }, async t => {
    const a = await ac(t, { ekran: MASAUSTU });
    await git(a, 'oyna/hesap');
    await basla(a);
    const bellek = async () => {
      await a.komut('HeapProfiler.collectGarbage');
      return Math.round((await a.komut('Runtime.getHeapUsage')).usedSize / 1024);
    };
    await botla(a, 45);
    const once = await bellek();
    for (let tur = 0; tur < 12; tur++) {
      await a.al('window.oncekiSahne = WN.oyunT.s');
      await tikla(a, '[data-dur]');
      await a.olana(`!!document.querySelector('dialog[open] [data-kapat="bas"]')`);
      await tikla(a, 'dialog[open] [data-kapat="bas"]');
      await a.olana('WN.oyunT.hal === "oyun" && WN.oyunT.s !== oncekiSahne');
      assert.equal(await a.al('oncekiSahne.kapali && !oncekiSahne.tuval.isConnected'), true);
      await a.al('delete window.oncekiSahne');
      await botla(a, 45);
    }
    t.diagnostic(`Çöp toplama sonrası JS heap: ${once} → ${await bellek()} KiB (9 dakika simülasyon, 12 yeniden başlatma)`);
  });

  test('Günün Üçlüsü ve çark baştan sona', { timeout: 300_000 }, async t => {
    const a = await ac(t);
    await git(a, 'gunluk');
    for (const id of uclu()) {
      await git(a, `oyna/${id}/gun`);
      await basla(a);
      await botla(a, 1500);
      await a.olana(`WN.oyunT.hal === 'son' && !!document.querySelector('.sk a.dug.ana')`);
    }
    await git(a, 'gunluk');
    assert.equal(await a.al(`document.querySelectorAll('.uc-k.bitti').length`), 3);
    assert.equal(await a.al(`!!document.querySelector('[data-pay]')`), true);
    // Çark: çevir, oyna.
    await git(a, '', `!!document.querySelector('[data-cark]')`);
    await tikla(a, '[data-cark]');
    await tikla(a, 'dialog[open] [data-cevir]');
    await a.olana(`!document.querySelector('dialog[open] [data-kapat="oyna"]').hidden`);
    const ad = await a.al(`document.querySelector('dialog[open] .cark-soz b').textContent`);
    await a.al('WN.oyunT = null');
    await tikla(a, 'dialog[open] [data-kapat="oyna"]');
    await a.olana('!!WN.oyunT');
    assert.equal(await a.al(`document.querySelector('.gk h1').textContent`), ad);
    assert.ok(OYUNLAR.some(o => o.ad[0] === ad));
  });

  const kod = 'abcdef0123456789', kanal = '12345678901234567890';
  const arkadas = () => ({ gorun: false, ark: { [kanal]: { kanal, ad: 'Deniz', tema: 'classic' } },
    yaris: { kod, kanal, oyun: 'noworrynerd', z: Date.now(), ben: null, o: { p: 0, b: 1 } } });

  test('yarış: sonuç kartı ve puan yenilemede kalır, yeni tur açılmaz', { timeout: 60_000 }, async t => {
    const a = await ac(t, { arkadas: arkadas() });
    await git(a, `yaris/${kod}`);
    assert.match(await a.al(`document.querySelector('.gk-gun').textContent`), /Deniz ile yarışıyorsun/);
    await tikla(a, '[data-basla]');
    await a.olana(`WN.oyunT.hal === 'oyun'`);
    await botla(a, 1500);
    await a.olana(`!!document.querySelector('.sk [data-pay]')`);
    const puan = await a.al(`JSON.parse(localStorage.getItem('nerd-1')).yaris.ben.p`);
    assert.equal(puan, await a.al('WN.sonuc.puan'));
    assert.equal(await a.al(`document.querySelector('.ek-yaris').dataset.an`), 'bitti');
    const oyunModulleri = `performance.getEntriesByType('resource').map(e => new URL(e.name).pathname).filter(yol => yol.includes('/assets/js/oyun/'))`;
    const oynarken = await a.al(oyunModulleri);
    const yarisModulu = oynarken.find(yol => !yol.endsWith('/cay.js'));
    assert.ok(yarisModulu);
    await a.yenile();
    await a.olana(`document.querySelector('.ek-yaris')?.dataset.an === 'bitti'`);
    assert.equal(await a.al(`!!document.querySelector('[data-basla]')`), false);
    const sonucta = await a.al(oyunModulleri);
    assert.ok(!sonucta.includes(yarisModulu));
    assert.equal(await a.al(`JSON.parse(localStorage.getItem('nerd-1')).yaris.ben.p`), puan);
    t.diagnostic(`Mini oyun dizininden istek: oynarken ${oynarken.length}, sonuç yeniden açılınca ${sonucta.length}`);
  });

  test('yarış: sıfır puanda geri çıkışı sorar ve sonucu kaydeder', async t => {
    const a = await ac(t, { arkadas: arkadas() });
    await git(a, `yaris/${kod}`);
    await basla(a);
    await tikla(a, '.oy-ust .yuv');
    await a.olana(`/Yarıştan çıkılsın mı/.test(document.querySelector('dialog[open]')?.textContent)`);
    await tikla(a, 'dialog[open] [data-kapat=""]');
    await a.olana(`!document.querySelector('dialog[open]') && !WN.oyunT.s.dur`);
    await tikla(a, '[data-dur]');
    await a.olana(`!!document.querySelector('dialog[open] [data-kapat="cik"]')`);
    await tikla(a, 'dialog[open] [data-kapat="cik"]');
    await a.olana(`/Yarıştan çıkılsın mı/.test(document.querySelector('dialog[open]')?.textContent)`);
    await tikla(a, 'dialog[open] [data-kapat="evet"]');
    await a.olana(`location.hash === '#/'`);
    assert.deepEqual(await a.al(`JSON.parse(localStorage.getItem('nerd-1')).yaris.ben`), { p: 0, b: 1 });
  });

  test('yarış: daveti olmayan adres oyun başlatmaz', async t => {
    const a = await ac(t);
    await a.al(`location.hash = '#/yaris/${kod}'`);
    await a.olana(`location.hash === '#/'`);
    assert.equal(await a.al(`!!document.querySelector('[data-basla]')`), false);
  });

  test('yarış: oyun sırasında yenileme o anki puanla turu kapatır', async t => {
    const a = await ac(t, { arkadas: arkadas() });
    await git(a, `yaris/${kod}`);
    await basla(a);
    await a.al('WN.oyunT.s.puanYaz(123)');
    await a.yenile();
    await a.olana(`document.querySelector('.ek-yaris')?.dataset.an === 'bitti'`);
    assert.equal(await a.al(`document.querySelector('.ek-yaris [data-b]').textContent`), '123');
    assert.equal(await a.al(`!!document.querySelector('[data-basla]')`), false);
  });
});
