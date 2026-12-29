// Adsız huni sayacının tarayıcı tarafı.   node --test test/huni.mjs
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { ACIK_ANAHTAR, ADRES, gonder, huniKur } from '../oyunlar/ortak/js/huni.js';

const kok = new URL('../', import.meta.url);
const oku = yol => readFile(new URL(yol, kok), 'utf8');

function duzenek() {
  const kayit = new Map(), giden = [];
  const d = {
    kayit, giden, an: Date.parse('2026-12-29T12:00:00+03:00'),
    depo: { getItem: a => kayit.get(a) ?? null, setItem: (a, v) => { kayit.set(a, v); } },
    al: () => giden.splice(0),
    kur: (oyun = 'runnerd', ek) => huniKur(oyun, { depo: d.depo, simdi: () => d.an, yolla: (o, olay) => giden.push(o + ':' + olay), ...ek }),
  };
  return d;
}
const GUN = 864e5;

test('aynı gün açılış ve ilk tur birer kez sayılır; yeniden yükleme ve ikinci sekme saymaz', () => {
  const d = duzenek(), h = d.kur();
  h.ac(); h.ac(); d.kur().ac();
  assert.deepEqual(d.al(), ['runnerd:acildi']);
  h.tur(); h.tur(); d.kur().tur();
  assert.deepEqual(d.al(), ['runnerd:bitti']);
  d.kur('candynerd').ac();
  assert.deepEqual(d.al(), ['candynerd:acildi'], 'oyunlar ayrı sayılır');
});

test('ertesi gün dönüş yalnız bir gün arayla sayılır', () => {
  const d = duzenek(), h = d.kur();
  h.ac(); d.al();
  d.an += GUN; h.ac(); h.ac();
  assert.deepEqual(d.al(), ['runnerd:acildi', 'runnerd:dondu']);
  d.an += 2 * GUN; h.ac();
  assert.deepEqual(d.al(), ['runnerd:acildi']);
});

test('gün Türkiye saatiyle döner; gece yarısını aşan tur yeni günü de açar', () => {
  const d = duzenek(), h = d.kur();
  d.an = Date.parse('2026-12-31T23:59:00+03:00');
  h.ac(); d.al();
  d.an += 2 * 60e3; h.tur();
  assert.deepEqual(d.al(), ['runnerd:acildi', 'runnerd:dondu', 'runnerd:bitti']);
});

test('bozuk kayıt ve kapalı depo oyuna hata fırlatmaz; yazılamayan sayılmaz', () => {
  const d = duzenek();
  d.kayit.set('nerd-huni:runnerd', '{bozuk');
  d.kur().ac();
  assert.deepEqual(d.al(), ['runnerd:acildi']);
  d.kayit.set('nerd-huni:runnerd', '[]');
  d.kur().ac(); d.kur().ac();
  assert.deepEqual(d.al(), ['runnerd:acildi']);
  d.kur('runnerd', { depo: { getItem() { throw Error(); }, setItem() {} } }).ac();
  assert.deepEqual(d.al(), []);
  d.kayit.clear();
  const h = d.kur('runnerd', { depo: { getItem: () => null, setItem: () => { throw new Error('dolu'); } } });
  h.ac(); h.tur();
  assert.deepEqual(d.al(), []);
});

test('giden istekte yalnız oyun ve olay var; sunucu yoksa sessiz', async t => {
  const istekler = [];
  t.mock.method(globalThis, 'fetch', (url, ayar) => { istekler.push([url, ayar]); return Promise.reject(new Error('ağ yok')); });
  gonder('runnerd', 'bitti');
  await new Promise(ok => setImmediate(ok));
  const [[url, ayar]] = istekler;
  assert.equal(url, ADRES + '/rest/v1/rpc/hn_huni');
  assert.deepEqual(JSON.parse(ayar.body), { p_oyun: 'runnerd', p_olay: 'bitti' });
  assert.deepEqual(ayar.headers, { apikey: ACIK_ANAHTAR, 'Content-Type': 'application/json' });
  assert.equal(ayar.credentials, 'omit');
  assert.equal(ayar.referrerPolicy, 'no-referrer');
  t.mock.method(globalThis, 'fetch', () => { throw new Error('fetch yok'); });
  assert.doesNotThrow(() => gonder('runnerd', 'bitti'));
});

test('adres ve açık anahtar hesap.js ile aynı', async () => {
  const hesap = await oku('oyunlar/ortak/js/hesap.js');
  assert.ok(hesap.includes(`'${ADRES}'`) && hesap.includes(`'${ACIK_ANAHTAR}'`));
});

test('her oyun sayacı yükler ve biten turu bildirir', async () => {
  const oyunlar = (await readdir(new URL('oyunlar/', kok))).filter(a => a.endsWith('nerd'));
  assert.equal(oyunlar.length, 9);
  for (const oyun of oyunlar) {
    assert.match(await oku(`oyunlar/${oyun}/index.html`), /ortak\/js\/huni\.js\?v=\d+/, oyun);
    const dizin = `oyunlar/${oyun}/assets/js/`;
    const kaynak = await Promise.all((await readdir(new URL(dizin, kok))).filter(a => a.endsWith('.js')).map(a => oku(dizin + a)));
    assert.ok(kaynak.some(k => k.includes("new Event('nerd:tur')")), oyun);
  }
});
