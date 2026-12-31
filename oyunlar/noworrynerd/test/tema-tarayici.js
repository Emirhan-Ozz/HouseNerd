// Adalar gerçek sayfada: yalnız seçili temanın dosyası iner, oyun içinde tema değişince arka plan yenilenir ama oyun değişmez, az hareket ayarında sahne durur.
//   node --test test/tema-tarayici.js
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from '../../../test/tarayici.mjs';

const D = duzenek({ sayfalar: { '/bos.html': '<!doctype html><title>boş</title>', '/oyunlar/noworrynerd/assets/js/hava-granite.js': 'await new Promise(() => {}); export default {};' /* hiç gelmeyen dosya */ } });
const KAYIT = { dil: 'tr', ayar: { ses: false, bayram: true, gezin: false } }, TELEFON = { width: 390, height: 844, mobile: true, deviceScaleFactor: 1 }, MASAUSTU = { width: 1280, height: 800 };
// Sayım son belge isteğinden başlar: ilk açılışın (özel gün temasının) geç kalan istekleri karışmaz
function inen(s) {
  const i = s.istekler.findLastIndex(u => /\/oyunlar\/noworrynerd\/(#.*)?$/.test(u));
  assert.ok(i >= 0, 'belge isteği görünmedi');
  return [...new Set(s.istekler.slice(i).filter(u => /noworrynerd\/assets\/(img\/ada\/|js\/hava-)/.test(u)).map(u => u.match(/(?:img\/ada\/|js\/hava-)([\w-]+)\./)[1]))];
}
const duran = `document.getAnimations().filter(a => a.effect?.target?.closest?.('.manzara, .ada') && a.playState === 'running').length`;

async function ac(t, tema, hash = '', { ekran = TELEFON, ayar = {} } = {}) {
  const { ac } = await D.tarayici(t), bos = await ac('/bos.html');
  await bos.al(`localStorage.setItem('noworrynerd-1', ${JSON.stringify(JSON.stringify({ ...KAYIT, ...(tema ? { tema } : {}), ayar: { ...KAYIT.ayar, ...ayar } }))})`);
  const s = await ac('/oyunlar/noworrynerd/' + hash, { ekran });
  // Özel gün haftasında o günün teması kendiliğinden gelir: o güne "istemiyorum" denmiş gibi yeniden açılır
  await s.olana('!!window.BAYRAM');
  await s.al(`(() => { const k = JSON.parse(localStorage.getItem('noworrynerd-1')); k.bayramAtla = BAYRAM.atla; localStorage.setItem('noworrynerd-1', JSON.stringify(k)); })()`);
  await s.yenile();
  await s.olana(`!!document.querySelector('#main')?.firstElementChild?.firstElementChild`);
  await bekle(1200);
  return s;
}

describe('NoWorryNerd adaları', () => {
  before(D.ac);
  after(D.kapat);

  test('açılışta yalnız seçili temanın dosyaları iner; kendi görünümünde hiçbiri inmez', { timeout: 90_000 }, async t => {
    const aqua = await ac(t, 'aqua');
    assert.equal(await aqua.al('document.documentElement.dataset.theme'), 'aqua', 'eski kayıttaki tema');
    const l = inen(aqua);
    assert.ok(l.length >= 5, l.join());
    assert.deepEqual(l.filter(f => !f.startsWith('aqua-')), []);
    assert.ok(l.includes('aqua-boy') && !l.includes('aqua-en'), 'telefonda yalnız boyuna ada iner: ' + l.join());
    assert.deepEqual(aqua.istekler.filter(u => /assets\/img\/tema\//.test(u)), [], 'simgeler liste açılınca iner');
    const kendi = await ac(t, null);
    assert.equal(await kendi.al(`document.documentElement.classList.contains('kendi')`), true);
    assert.deepEqual(inen(kendi), []);
    assert.equal(await kendi.al(`getComputedStyle(document.querySelector('.manzara')).display`), 'none');
  });

  test('adadaki on sekiz yer her temada aynı yerde, tıklanır ve etiketi görünür', { timeout: 90_000 }, async t => {
    const s = await ac(t, null, '', { ekran: MASAUSTU }), yerler = `JSON.stringify([...document.querySelectorAll('.ada a')].map(a => [a.getAttribute('href'), a.style.cssText]))`, once = await s.al(yerler);
    assert.equal(JSON.parse(once).length, 18);
    for (const tema of ['granite', 'stardust', 'nisan23']) {
      await s.al(`(document.documentElement.classList.remove('kendi'), document.documentElement.dataset.theme = '${tema}', 1)`);
      assert.equal(await s.al(yerler), once, tema);
      assert.ok(await s.al('Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) <= innerWidth'), tema + ' yatay taşıyor');
      assert.deepEqual(await s.al(`(async () => { const kotu = []; for (const a of document.querySelectorAll('.ada a')) { a.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise(requestAnimationFrame); const r = a.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!a.contains(e)) kotu.push(a.getAttribute('href')); } return kotu; })()`), [], tema + ' üstü kapalı yer');
    }
  });

  test('oyun havası hiç gelmese ya da bulunamasa da oyun kendi renkleriyle açılır', { timeout: 90_000 }, async t => {
    for (const tema of ['granite', 'yok-boyle-tema']) {
      const s = await ac(t, 'aqua', '#/', { ekran: MASAUSTU });
      await s.al(`(document.documentElement.dataset.theme = '${tema}', location.hash = '#/oyna/mutfak', 1)`);
      await s.olana(`!!document.querySelector('.oy')`, 12_000);
      await s.al(`(location.hash = '#/oyna/yengec', 1)`);
      await s.olana(`!!window.WN?.oyunT && !!WN.sahne`, 12_000);
    }
  });

  test('tema oyun ortasında değişince yeni arka plan gelir, oyun olduğu gibi kalır', { timeout: 90_000 }, async t => {
    const s = await ac(t, 'neon', '#/oyna/yengec');
    await s.olana(`!!window.WN?.oyunT && !!WN.sahne`, 20_000);
    assert.ok(inen(s).includes('neon'), 'oyun havası inmedi');
    const kose = `(() => { WN.sahne.ciz(); const c = WN.sahne.tuval, d = c.getContext('2d').getImageData(0, 0, c.width, Math.round(c.height * .4)).data; let h = 0; for (let i = 0; i < d.length; i += 397) h = (h * 31 + d[i]) | 0; return h; })()`, oyun = `JSON.stringify([WN.sahne.puan, WN.sahne.t, WN.sahne.W, WN.sahne.H])`;
    const once = await s.al(oyun), k1 = await s.al(kose);
    await s.al(`(document.documentElement.dataset.theme = 'retro', document.dispatchEvent(new CustomEvent('wn:themechange')), 1)`);
    await bekle(900);
    assert.equal(await s.al(oyun), once);
    assert.notEqual(await s.al(kose), k1, 'arka plan yeni temayı almadı');
    assert.deepEqual(inen(s).filter(f => !/^(neon|retro)\b/.test(f)), []);
  });

  test('az hareket ayarında ada durur', { timeout: 60_000 }, async t => {
    const acik = await ac(t, 'nisan23', '', { ekran: MASAUSTU });
    assert.ok(await acik.al(duran) >= 3, 'sahne hiç kıpırdamıyor');
    const sakin = await ac(t, 'nisan23', '', { ekran: MASAUSTU, ayar: { sakin: true } });
    assert.equal(await sakin.al(duran), 0);
    await acik.komut('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await bekle(300);
    assert.equal(await acik.al(duran), 0, 'sistemin az hareket ayarı');
  });
});
