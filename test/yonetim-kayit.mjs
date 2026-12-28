import assert from 'node:assert/strict';
import { test } from 'node:test';
import { esyaAcik } from '../oyunlar/ballnerd/assets/js/kilit.js';
import { islemler, kaydiDegistir, kayitFarki } from '../web/assets/js/yonetim-kayit.js';

const T = tr => tr;
async function duzenle(oyun, alan, id, v, n, yon, grup) {
  const islem = (await islemler(oyun, T)).find(x => x.id === alan);
  const secenekler = islem.secenekler ?? islem.gruplar.find(x => x.alan === grup).secenekler;
  return kaydiDegistir(v, islem, secenekler.find(x => x.id === id), n, yon);
}

test('para ve aletler tam sayı ile değişir ve eksiye inmez', async () => {
  for (const [oyun, alan, id, bakiye] of [
    ['fightnerd', 'murekkep', 'murekkep', 0], ['runnerd', 'simit', 'simit', 0], ['fastnerd', 'para', 'para', 0],
    ['blocknerd', 'guc', 'cekic', 3], ['candynerd', 'alet', 'cirpici', 2],
  ]) {
    const v = { dokunma: { x: 1 } };
    assert.equal(await duzenle(oyun, alan, id, v, String(bakiye + 1), 'al'), null);
    assert.equal(await duzenle(oyun, alan, id, v, '1.5', 'ver'), null);
    const ek = await duzenle(oyun, alan, id, v, '5', 'ver');
    assert.equal(ek.deger, bakiye + 5);
    const al = await duzenle(oyun, alan, id, ek.veri, String(ek.deger), 'al');
    assert.equal(al.deger, 0);
    assert.deepEqual(al.veri.dokunma, v.dokunma);
  }
});

test('bölüm ve madalya düzenlemeleri kayıttaki puan ve hamleleri korur', async () => {
  const v = { bolum: { 5: { p: 850, h: 15, k: 4, y: 2 } }, acik: 5 };
  const candy = await duzenle('candynerd', 'bolum', '5', v, '3');
  assert.deepEqual(candy.veri, { bolum: { 5: { p: 850, h: 15, k: 4, y: 3 } }, acik: 6 });
  assert.equal(await duzenle('candynerd', 'acik', 'acik', v, '202'), null);
  const block = await duzenle('blocknerd', 'bolum', '5', { bolum: { 5: { p: 850, h: 15, y: 2 } } }, '0');
  assert.deepEqual(block.veri.bolum, {});
  const medal = await duzenle('noworrynerd', 'rekor', 'yengec', { rekor: { yengec: { p: 900, m: 2, n: 5 } } }, '3');
  assert.deepEqual(medal.veri.rekor.yengec, { p: 900, m: 3, n: 5 });
  const sticker = await duzenle('noworrynerd', 'cikartma', 'ilk', {}, '', 'ac');
  assert.ok(sticker.veri.cikartma.ilk > 0);
  const kilitli = await duzenle('noworrynerd', 'cikartma', 'ilk', sticker.veri, '', 'kapat');
  assert.equal(kilitli.veri.cikartma.ilk, false);
  const lesson = await duzenle('chessnerd', 'ders', 'R0', {}, '', 'ac');
  assert.equal(lesson.veri.ders.R0, 1);
  const chess = await duzenle('chessnerd', 'basarim', 'ilk', lesson.veri, '', 'ac');
  assert.ok(chess.veri.basarim.ilk > 0);
  assert.deepEqual(chess.veri.ders, lesson.veri.ders);
});

test('seçili silah ve kıyafet kilitlenince başlangıç seçimine dönülür', async () => {
  const [silah] = (await islemler('fightnerd', T)).find(x => x.id === 'silahlar').secenekler;
  const locked = await duzenle('fightnerd', 'silahlar', silah.id, { silah: silah.id, silahlar: { kalem: 1, [silah.id]: 1 } }, '', 'kapat');
  assert.deepEqual(locked.veri, { silah: 'kalem', silahlar: { kalem: 1 } });
  const [guc] = (await islemler('fightnerd', T)).find(x => x.id === 'guc').secenekler;
  const open = await duzenle('fightnerd', 'guc', guc.id, {}, '', 'ac');
  assert.equal(open.veri.guc[guc.id], 1);
  assert.deepEqual((await duzenle('fightnerd', 'guc', guc.id, open.veri, '', 'kapat')).veri, { guc: {} });

  const old = { rakip: { '8-1': { g: 1 } }, secim: { masa: 'kutup' } };
  assert.equal(esyaAcik(old, 'masa', 'kutup'), true);
  const ball = await duzenle('ballnerd', 'acik', 'masa/kutup', old, '', 'kapat');
  assert.equal(esyaAcik(ball.veri, 'masa', 'kutup'), false);
  assert.equal(ball.veri.secim.masa, 'kahve');
  assert.deepEqual(ball.veri.rakip, old.rakip);
  const outfit = await duzenle('ballnerd', 'karakter', 'tac', {}, '', '', 'sapka');
  assert.equal(esyaAcik(outfit.veri, 'sapka', 'tac'), true);
  assert.equal(outfit.veri.karakter.sapka, 'tac');

  const tennis = await duzenle('tennisnerd', 'secim', 'altin', {}, '', '', 'kilik');
  assert.deepEqual(tennis.veri, { secim: { kilik: 'altin' }, acik: { 'k-altin': 1 } });
  assert.deepEqual(kayitFarki(tennis.veri, { acik: { 'k-altin': 1 }, secim: { kilik: 'altin' } }), []);
  const relock = await duzenle('tennisnerd', 'acik', 'k-altin', tennis.veri, '', 'kapat');
  assert.deepEqual(relock.veri, { secim: { kilik: 'beyaz' }, acik: {} });
});

test('NoWorryNerd defteri yönetimden kilitlenen çıkartmayı yeniden vermez', async () => {
  const [{ D }, { cikartmaBak }] = await Promise.all([
    import('../oyunlar/noworrynerd/assets/js/kayit.js?v=20'), import('../oyunlar/noworrynerd/assets/js/cikartma.js'),
  ]);
  D.rekor.yengec = { p: 900, n: 1, m: 3 };
  D.cikartma.ilk = false;
  const kazanilan = cikartmaBak().map(([id]) => id);
  assert.ok(kazanilan.includes('altin1'));
  assert.ok(!kazanilan.includes('ilk'));
  assert.equal(D.cikartma.ilk, false);
});
