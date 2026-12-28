// Oyunda biten koşu biletiyle sunucuya gidiyor mu (yenileyip sürdürünce de); sıralamada, profilde ve skorlarda build açılıyor mu.
// Sahte Supabase'in arkasında PGlite üstünde gerçek migration'lar çalışır.
//   node --test test/siralama-tarayici.js        (GORUNTU=klasör verilirse ekran görüntüsü de yazar)
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { PGlite } from '@electric-sql/pglite';
import { uygula, zemin } from '../../../supabase/test/zemin.mjs';
import { duzenek, kok } from '../../../test/tarayici.mjs';

const D = duzenek();
const OYUN = '/oyunlar/fightnerd/';
const ortakV = (await readFile(join(kok, 'oyunlar/ortak/js/profil.js'), 'utf8')).match(/hesap\.js\?v=(\d+)/)[1];
const V = (await readFile(join(kok, 'oyunlar/fightnerd/index.html'), 'utf8')).match(/uygulama\.js\?v=(\d+)/)[1];
const KAYIT = { dil: 'tr', gordu: { ogren: 1, kapi: 1 }, masa: { can: 6, hasar: 6 }, ayar: { ses: false, muzik: false, sakin: true, yardim: true, kalite: 0 } };
const kayit = `(await import('${OYUN}assets/js/kayit.js?v=${V}'))`;

async function goruntu(a, ad) {
  if (!process.env.GORUNTU) return;
  await mkdir(process.env.GORUNTU, { recursive: true });
  await bekle(700);
  const { data } = await a.komut('Page.captureScreenshot', {});
  await writeFile(join(process.env.GORUNTU, ad + '.png'), Buffer.from(data, 'base64'));
}

async function sunucu(t, s) {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  let sira = Promise.resolve();
  const sirala = is => { const p = sira.then(is); sira = p.catch(() => { }); return p; };
  const cagir = (rol, uid, ad, args) => sirala(async () => {
    await db.exec('reset role');
    await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [uid ?? '']);
    await db.exec('set role ' + rol);
    const a = Object.keys(args);
    const r = await db.query(`select public.${ad}(${a.map((x, i) => `${x} => $${i + 1}`).join(', ')}) r`,
      a.map(x => (args[x] !== null && typeof args[x] === 'object' ? JSON.stringify(args[x]) : args[x])));
    return r.rows[0].r;
  });
  const sql = (q, p) => sirala(async () => { await db.exec('reset role'); return (await db.query(q, p)).rows; });
  const ali = s.uye('ali', 'sifre123');
  await sql('insert into auth.users values ($1)', [ali.id]);
  await sql('insert into public.profiles(id, username) values ($1, $2)', [ali.id, 'ali']);
  for (const ad of ['hn_basla', 'hn_bitir', 'hn_siralama', 'hn_fightnerd_en_iyi', 'hn_profil', 'hn_gecmis']) {
    s.rpc[ad] = (args, u) => cagir(u ? 'authenticated' : 'anon', u?.id, ad, args);
  }
  return { sql };
}

describe('FightNerd sıralaması', () => {
  before(D.ac);
  after(D.kapat);

  test('koşu, yenileyip sürdürme, sıralama, profil ve skorlarda build', { timeout: 180_000 }, async t => {
    const { s, ac } = await D.tarayici(t);
    const z = await sunucu(t, s);
    const a = await ac(OYUN + '#/', { ekran: { width: 390, height: 844, mobile: true }, hazir: `!!document.querySelector('#main a[href="#/oyna"]')` });
    await a.al(`localStorage.setItem('fightnerd-1', ${JSON.stringify(JSON.stringify(KAYIT))})`);
    await a.al(`import('/oyunlar/ortak/js/hesap.js?v=${ortakV}').then(h => h.gir('ali', 'sifre123'))`);
    // İlk üye misafir kaydının kopyasıyla başlar
    await a.yenile();
    await a.olana(`!!document.querySelector('#main a[href="#/oyna"]')`, 30_000);
    await a.al(`document.querySelector('#main a[href="#/oyna"]').click()`);
    const bilet = `(async () => ${kayit}.D.yarim?.bilet?.bilet)()`;
    const ilk = await a.olana(bilet, 30_000);

    // Yenile: koşu aynı biletle sürer, yenisi istenmez. (yenile() ana sayfayı bekler; burada oyundayız.)
    await a.al('window.eski = true');
    await a.komut('Page.reload', {});
    await a.olana('!window.eski');
    await a.olana(`(async () => !!window.__fn && !window.__fn.dur)()`, 30_000);
    assert.equal(await a.al(bilet), ilk);
    assert.equal((await z.sql('select count(*)::int n from public.hn_bilet'))[0].n, 1);

    // Bilgisayar oyuncu motoru ileri sarar; sunucunun göreceği süre de geriye alınır.
    const sayfa = await a.al(`import('${OYUN}assets/js/bot.js?v=${V}').then(({ Bot }) => { const f = window.__fn; f.dur = true; new Bot(f.o, { us: .9 }).bitir(9, 900); f.o.olaylar.length = 0; return f.o.dalga; })`);
    assert.ok(sayfa >= 4, 'bot ilerlemedi: ' + sayfa);
    await z.sql("update public.hn_bilet set baslangic = now() - interval '1 hour'");
    await a.al(`window.__fn.bitir()`);
    await a.olana(`!document.querySelector('#gazete').hidden`, 20_000);
    let r;
    for (let i = 0; i < 200 && !(r = (await z.sql('select puan::int puan, durum, bilet, ayrinti from public.hn_sonuc'))[0]); i++) await bekle(50);
    assert.equal(r?.durum, 'onayli', JSON.stringify(r));
    assert.equal(r.puan, sayfa);
    assert.equal(r.bilet, ilk);
    assert.equal(r.ayrinti.yardim, 1);
    assert.ok(r.ayrinti.guc.length >= 1);

    // Sıralama: satır kapalıdır, basınca build adları ve simgeleriyle açılır.
    await a.al(`location.hash = '#/siralama'`);
    await a.olana(`!!document.querySelector('.srl-sunucu li.srl-acilir')`, 20_000);
    const satir = `document.querySelector('.srl-sunucu li.srl-acilir')`;
    assert.match(await a.al(`${satir}.querySelector('.srl-deger').textContent`), new RegExp('Sayfa ' + sayfa));
    assert.equal(await a.al(`${satir}.querySelector('.srl-rozet').textContent`), 'yardımcı mod');
    assert.equal(await a.al(`${satir}.querySelector('details').open`), false);
    await a.al(`${satir}.querySelector('.srl-deger').click()`);
    assert.equal(await a.al(`${satir}.querySelector('details').open`), true);
    const yapi = await a.al(`${satir}.querySelector('.yapi').innerText`);
    for (const baslik of ['Silah', 'Konuk güçleri', 'Kalıcı geliştirmeler']) assert.match(yapi, new RegExp(baslik, 'i'));
    assert.match(yapi, /seviye/);
    assert.ok(await a.al(`${satir}.querySelectorAll('.yapi li svg').length`) >= 3);
    assert.ok(await a.al(`!!document.querySelector('.srl-yerel li.srl-acilir .yapi')`), 'bu tarayıcıda build yok');
    assert.ok(await a.al(`document.documentElement.scrollWidth <= innerWidth + 1`), 'yana taşma');
    await goruntu(a, 'siralama');

    // Profil: en iyi koşular ve sonuç geçmişi build'leriyle.
    await a.al(`location.hash = '#/profil'`);
    await a.olana(`!!document.querySelector('[data-ek] li.hn-acilir .yapi') && !!document.querySelector('[data-gecmis] li.hn-acilir .yapi')`, 20_000);
    await a.al(`document.querySelector('[data-ek] li.hn-acilir > div').click()`);
    assert.equal(await a.al(`document.querySelector('[data-ek] li.hn-acilir details').open`), true);
    assert.ok(await a.al(`document.documentElement.scrollWidth <= innerWidth + 1`), 'yana taşma');
    await a.al(`document.querySelector('[data-ek]').scrollIntoView()`);
    await goruntu(a, 'profil');

    await a.al(`location.hash = '#/skorlar'`);
    await a.olana(`!!document.querySelector('.sk-t tr.yapili')`, 20_000);
    await a.al(`document.querySelector('.sk-t tr.yapili td').click()`);
    assert.equal(await a.al(`document.querySelector('.sk-t tr.yapi-s details').open`), true);
    assert.ok(await a.al(`document.documentElement.scrollWidth <= innerWidth + 1`), 'yana taşma');
    assert.ok(await a.al(`[...document.querySelectorAll('tr.yapi-s .yapi li')].every(li => li.getBoundingClientRect().right <= innerWidth)`), 'build tablodan taşıyor');
    await a.al(`document.querySelector('.sk-t').scrollIntoView()`);
    await goruntu(a, 'skorlar');

    await a.komut('Emulation.setDeviceMetricsOverride', { deviceScaleFactor: 1, mobile: false, width: 1280, height: 800 });
    for (const [yol, ac] of [['siralama', '.srl-sunucu li.srl-acilir .srl-deger'], ['profil', '[data-ek] li.hn-acilir > div'], ['skorlar', '.sk-t tr.yapili td']]) {
      await a.al(`location.hash = '#/${yol}'`);
      await a.olana(`!!document.querySelector('${ac}')`, 20_000);
      await a.al(`document.querySelector('${ac}').click()`);
      assert.ok(await a.al(`document.documentElement.scrollWidth <= innerWidth + 1`), 'yana taşma: ' + yol);
      await a.al(`document.querySelector('.yapi').closest('li, tr').scrollIntoView({ block: 'center' })`);
      await goruntu(a, yol + '-genis');
    }
  });
});
