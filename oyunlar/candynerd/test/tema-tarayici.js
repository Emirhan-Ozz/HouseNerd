// Dükkânlar gerçek sayfada: yalnız seçili temanın dosyası iner, oyun içinde tema değişince tepsi yenilenir ama oyun değişmez, az hareket ayarında sahne durur.
//   node --test test/tema-tarayici.js
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from '../../../test/tarayici.mjs';

const D = duzenek({ sayfalar: { '/bos.html': '<!doctype html><title>boş</title>' } });
const ESKI = { acik: 9, goren: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1 }, dil: 'tr', ayar: { ses: false, ipucu: false, bayram: true, gezin: false } };
const inen = s => [...new Set(s.istekler.filter(u => u.includes('/candynerd/assets/img/dukkan/')).map(u => u.match(/dukkan\/([\w-]+)\.svg/)[1]))];
const duran = `document.getAnimations().filter(a => a.effect?.target?.closest?.('.dukkan') && a.playState === 'running').length`;

async function ac(t, tema, hash = '', { ekran = { width: 390, height: 844, mobile: true, deviceScaleFactor: 1 }, ayar = {} } = {}) {
  const { ac } = await D.tarayici(t), bos = await ac('/bos.html');
  await bos.al(`localStorage.setItem('candynerd-1', ${JSON.stringify(JSON.stringify({ ...ESKI, ...(tema ? { tema } : {}), ayar: { ...ESKI.ayar, ...ayar } }))})`);
  const s = await ac('/oyunlar/candynerd/' + hash, { ekran });
  // Özel gün haftasında o günün teması kendiliğinden gelir: o güne "istemiyorum" denmiş gibi yeniden açılır
  await s.olana('!!window.BAYRAM');
  await s.al(`(() => { const k = JSON.parse(localStorage.getItem('candynerd-1')); k.bayramAtla = BAYRAM.atla; localStorage.setItem('candynerd-1', JSON.stringify(k)); })()`);
  s.istekler.length = 0;
  await s.yenile();
  await s.olana(`!!document.querySelector('#main')?.firstElementChild`);
  await bekle(1200);
  return s;
}

describe('CandyNerd dükkânları', () => {
  before(D.ac);
  after(D.kapat);

  test('açılışta yalnız seçili temanın dosyaları iner; kendi görünümünde hiçbiri inmez', { timeout: 90_000 }, async t => {
    const aqua = await ac(t, 'aqua');
    assert.equal(await aqua.al('document.documentElement.dataset.theme'), 'aqua', 'eski kayıttaki tema');
    const l = inen(aqua);
    assert.ok(l.length >= 6, l.join());
    assert.deepEqual(l.filter(f => !f.startsWith('aqua-')), []);
    assert.deepEqual(aqua.istekler.filter(u => /assets\/img\/tema\//.test(u)), [], 'simgeler liste açılınca iner');
    const kendi = await ac(t, null);
    assert.equal(await kendi.al(`document.documentElement.classList.contains('kendi')`), true);
    assert.deepEqual(inen(kendi), []);
    assert.equal(await kendi.al(`getComputedStyle(document.querySelector('.dukkan')).display`), 'none');
  });

  test('tema oyun ortasında değişince yeni dükkân gelir, oyun olduğu gibi kalır', { timeout: 90_000 }, async t => {
    const s = await ac(t, 'neon', '#/oyna/9');
    await s.olana(`!!window.WN?.oyun?.s && !WN.oyun.bitti && !WN.oyun.s.mesgul`, 20_000);
    const durum = `JSON.stringify([WN.oyun.m.tohum, WN.oyun.m.hamle, WN.oyun.m.puan, [...WN.oyun.m.t]])`;
    const kenar = `(() => { const c = WN.oyun.s.tepsi, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 397) h = (h * 31 + d[i]) | 0; return h; })()`;
    const once = await s.al(durum), k1 = await s.al(kenar);
    await s.al(`document.querySelector('#ayarBtn').click()`);
    await s.olana(`!!document.querySelector('.ek-tema-d')`);
    await s.al(`document.querySelector('.ek-tema-d').click()`);
    await s.olana(`document.querySelectorAll('.ek-menu img[src*="assets/img/tema/"]').length === 14`);
    await s.olana(`[...document.querySelectorAll('img[src*="assets/img/tema/"]')].every(i => i.complete && i.naturalWidth > 0)`);
    await s.al(`document.querySelector('.ek-menu [data-tema="retro"]').click()`);
    await s.olana(`document.documentElement.dataset.theme === 'retro'`);
    await bekle(900);
    assert.equal(await s.al(durum), once);
    assert.notEqual(await s.al(kenar), k1, 'tepsi yeni dükkânın çerçevesini almadı');
    assert.ok(inen(s).some(f => f.startsWith('retro-')));
    assert.deepEqual(inen(s).filter(f => !/^(neon|retro)-/.test(f)), []);
  });

  test('az hareket ayarında dükkân durur', { timeout: 60_000 }, async t => {
    const acik = await ac(t, 'nisan23', '', { ekran: { width: 1280, height: 800 } });
    assert.ok(await acik.al(duran) >= 3, 'sahne hiç kıpırdamıyor');
    const sakin = await ac(t, 'nisan23', '', { ekran: { width: 1280, height: 800 }, ayar: { sakin: true } });
    assert.equal(await sakin.al(duran), 0);
    await acik.komut('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await bekle(300);
    assert.equal(await acik.al(duran), 0, 'sistemin az hareket ayarı');
  });
});
