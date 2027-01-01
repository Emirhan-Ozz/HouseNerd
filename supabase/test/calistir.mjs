// node supabase/test/calistir.mjs · yalnız bellekte, WordNerd'e bağlanmaz.
import { PGlite } from '@electric-sql/pglite';
import { auto_explain } from '@electric-sql/pglite/contrib/auto_explain';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { uygula, zemin, BOLUM } from './zemin.mjs';
import './guvenlik.mjs';
import './skin.mjs';
import { dogrulayici, blocknerd, candynerd } from '../functions/hn-dogrula/dogrula.js';
import { Motor, enIyiHamle } from '../../oyunlar/candynerd/assets/js/motor.js';
import { BOLUMLER } from '../../oyunlar/candynerd/assets/js/bolumler.js';
import * as candy from '../../oyunlar/candynerd/assets/js/tekrar.js';
import { Bot } from '../../oyunlar/blocknerd/assets/js/motor.js';
import { sonsuzOyun, cizgiOdulu, hamleKaydi, SURUM, HAMLE_SINIRI, bolumOyna, gucKaydi } from '../../oyunlar/blocknerd/assets/js/tekrar.js';
import { Oyun } from '../../oyunlar/blocknerd/assets/js/motor.js';
import { BOLUMLER as BLOK_BOLUMLER } from '../../oyunlar/blocknerd/assets/js/bolumler.js';

import { OYUNLAR as NOWORRY } from '../../oyunlar/noworrynerd/assets/js/oyunlar.js';

import { satrancSunucusu, zaman, SURELER, ILK_HAMLE_MS, KATILIM_MS } from '../functions/hn-satranc/oyun.js';
import { Konum, uci, alinan, nereden, P } from '../../oyunlar/chessnerd/assets/js/satranc.js';

import { Kosu, Surucu, ADIM } from '../../oyunlar/runnerd/assets/js/motor.js';
import { rng, karma } from '../../oyunlar/runnerd/assets/js/parkur.js';
import * as kosu from '../../oyunlar/runnerd/assets/js/tekrar.js';
import { Motor as SurusMotoru, Bot as SurusBotu, ADIM as SURUS_ADIMI } from '../../oyunlar/fastnerd/assets/js/motor.js';
import * as surus from '../../oyunlar/fastnerd/assets/js/tekrar.js';
import { Oyun as Dovus } from '../../oyunlar/fightnerd/assets/js/motor.js';
import { Bot as DovusBotu } from '../../oyunlar/fightnerd/assets/js/bot.js';
import { dalgaKur } from '../../oyunlar/fightnerd/assets/js/dalgalar.js';
import { SILAHLAR as DOVUS_SILAH } from '../../oyunlar/fightnerd/assets/js/silahlar.js';
import { yapi } from '../../oyunlar/fightnerd/assets/js/yapi.js';
import { gunluk as dovusGunu, enAzSure, patronSayfasi } from '../../oyunlar/fightnerd/assets/js/sinir.js';

const dizin = new URL('../migrations/', import.meta.url);
// Taşınmış düzende taraf satırı hangi oyunun bölümüne gideceğini de söyler.
const TENIS = BOLUM ? ", 'tennisnerd'" : '';
const oyunlar = ['ballnerd', 'blocknerd', 'candynerd', 'chessnerd', 'fastnerd', 'fightnerd', 'noworrynerd', 'runnerd', 'tennisnerd'];

test('Edge motor kopyası, sürüm ekleri dışında kaynakla aynı', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../motor-kopyala.mjs', import.meta.url)), '--kontrol']);
});

// Bilgisayar oyuncu bölümü geçene kadar oynar. yavas: önce hamle sayısını artıran çekiçler kullanır.
function blokBolumu(no, tohum, { cekic = 0 } = {}) {
  for (let deneme = 0; deneme < 40; deneme++) {
    const g = new Oyun({ tohum, mod: 'bolum', b: BLOK_BOLUMLER[no - 1], guc: { cekic: 3, dondur: 3, yenile: 3 } });
    const guc = gucKaydi(g), hamleler = [], bot = new Bot(g, { en: 8, gur: deneme * .4, tohum: deneme + 1 });
    for (let i = 0; i < cekic && !g.bitti; i++) hamleler.push(hamleKaydi(g.cekic(g.kare.findIndex(c => c && !c.tas && !c.kapi))));
    while (!g.bitti && g.hamle < 300) {
      const h = bot.hamle();
      if (h) hamleler.push(hamleKaydi(g.oyna(...h)));
      else if (g.guc.cekic) hamleler.push(hamleKaydi(g.cekic(g.kare.findIndex(c => c && !c.kapi))));
      else break;
    }
    if (g.bitti === 'kazandi') return { puan: no, hamle: g.hamle, skor: g.puan, ayrinti: { bolum: no, surum: SURUM, tohum, guc, hamleler } };
  }
  assert.fail(no + '. bölüm geçilemedi');
}

test('BlockNerd bölümleri · gerçek kayıt doğrulanır, kurcalanan reddedilir, kötü tekrar iyi kaydı bozmaz', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  const kisiler = { uye: randomUUID(), baskasi: randomUUID(), konuk: randomUUID() };
  for (const [ad, id] of Object.entries(kisiler)) {
    await db.query('insert into auth.users values ($1)', [id]);
    await db.query('insert into public.profiles(id,username,role) values ($1,$2,$3)', [id, ad, ad === 'konuk' ? 'guest' : 'user']);
  }
  const sql = async (s, p) => (await db.query(s, p)).rows[0]?.r;
  const gir = async ad => {
    await db.exec(ad === 'servis' ? 'set role service_role' : ad ? 'set role authenticated' : 'set role anon');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [kisiler[ad] ?? '']);
  };
  const edge = dogrulayici({
    oturum: async baslik => ({ id: kisiler[baslik.slice(7)] }),
    rpc: async (ad, p) => {
      await gir('servis');
      return ad === 'hn_tekrar_oku' ? sql('select public.hn_tekrar_oku($1,$2) r', [p.p_sahip, p.p_bilet])
        : sql('select public.hn_tekrar_kesinlestir($1,$2,$3,$4) r', [p.p_sahip, p.p_bilet, p.p_puan, p.p_ayrinti ? JSON.stringify(p.p_ayrinti) : null]);
    },
  });
  const oyna = async (kim, no, secenek, boz = () => {}) => {
    await gir(kim);
    const b = await sql("select public.hn_basla('blocknerd','bolum',$1) r", [kisiler[kim]]);
    assert.ok(b.ok);
    const o = blokBolumu(no, b.tohum, secenek);
    boz(o);
    await gir(kim);
    assert.equal((await sql('select public.hn_bitir($1,$2,$3) r', [b.bilet, o.puan, JSON.stringify(o.ayrinti)])).durum, 'bekliyor');
    return { ...o, durum: (await (await edge(edgeBilet(b.bilet, kim))).json()).durum };
  };

  for (const no of [1, 2, 9, 25, 40]) assert.equal((await oyna('uye', no)).durum, 'onayli', no + '. bölüm');
  const enIyiKombo = Number((await db.query(`select max((ayrinti->>'kombo')::int) k from public.hn_sonuc where oyun = 'blocknerd' and mod = 'bolum' and durum = 'onayli'`)).rows[0].k);
  assert.ok(enIyiKombo >= 1, 'bölümün kombosu saklanır');
  for (const boz of [o => o.ayrinti.hamleler.pop(), o => { o.puan = 7; }, o => { o.puan = o.ayrinti.bolum = 7; },
    o => { o.ayrinti.tohum = (o.ayrinti.tohum + 1) >>> 0; }, o => { o.ayrinti.guc = [999, 3, 3]; }, o => { o.ayrinti.guc = null; }]) {
    assert.equal((await oyna('uye', 1, {}, boz)).durum, 'reddedildi');
  }
  assert.equal(bolumOyna(101, 1, [0, 0, 0], []), null);

  const oku = async () => { await gir(null); return sql("select public.hn_blocknerd_bolumler('UYE') r"); };
  const once = (await oku()).satirlar;
  assert.deepEqual(once.map(s => s.n), [1, 2, 9, 25, 40]);
  // Daha kötü tekrar kaydı bozmaz: aynı bölüm her biri birer hamle sayılmayan güçle de denenir.
  let kotu;
  for (let i = 0; i < 12; i++) {
    kotu = await oyna('uye', 2);
    if (kotu.hamle !== once[1].hamle) break;
  }
  const sonra = (await oku()).satirlar[1];
  assert.equal(sonra.hamle, Math.min(once[1].hamle, ...[kotu.hamle]));
  assert.ok(sonra.yildiz >= once[1].yildiz);

  await oyna('baskasi', 1);
  await gir(null);
  const genel = await sql('select public.hn_blocknerd_siralama() r');
  assert.equal(genel.toplam, 2);
  assert.deepEqual([genel.satirlar[0].ad, genel.satirlar[0].puan], ['uye', 40]);
  assert.equal(genel.satirlar[0].ayrinti.toplam, (await oku()).satirlar.reduce((a, s) => a + s.yildiz, 0));
  const bir = await sql('select public.hn_blocknerd_siralama(1) r');
  assert.equal(bir.toplam, 2);
  const [ilk, iki] = bir.satirlar.map(s => s.ayrinti);
  assert.ok(ilk.yildiz > iki.yildiz || ilk.yildiz === iki.yildiz && ilk.hamle <= iki.hamle, 'yıldız, sonra hamle sırası');
  assert.equal((await sql('select public.hn_blocknerd_siralama(101) r')).error, 'err_bad_request');
  assert.equal((await sql("select public.hn_blocknerd_bolumler('konuk') r")).error, 'err_yok');
  await assert.rejects(sql("select public.hn_blocknerd_siralama(null, 'takip') r"), { code: '42501' });
  await gir('baskasi');
  assert.equal((await sql("select public.hn_blocknerd_siralama(null, 'takip') r")).toplam, 1);
  await db.exec('reset role');
  await db.query('insert into public.follows (follower, followee) values ($1,$2)', [kisiler.baskasi, kisiler.uye]);
  await gir('baskasi');
  assert.equal((await sql("select public.hn_blocknerd_siralama(1, 'takip') r")).toplam, 2);
  assert.equal((await sql("select public.hn_siralama('blocknerd','sonsuz') r")).ok, true);
});

// Gerçek istemci motorunu oynatır. Aynı kayıt, Edge'in kopyasında yeniden yürütülür.
function sonsuzOyna(tohum, i) {
  const g = sonsuzOyun(tohum), bot = new Bot(g, { en: 4, gur: 1, tohum: i + 10 });
  const hamleler = [];
  const ekle = o => {
    assert.ok(o);
    hamleler.push(hamleKaydi(o));
    cizgiOdulu(g);
  };
  for (let j = 0; j < HAMLE_SINIRI && !g.bitti; j++) {
    if (j === 2 && i % 2 === 0) { ekle(g.yenile()); continue; }
    const h = j < 45 ? bot.hamle() : bot.hamle2();
    if (h) {
      if (j === 45 && i % 2 === 0) {
        const o = g.dondur(h[0]);
        if (o) { ekle(o); continue; }
      }
      ekle(g.oyna(...h));
    } else if (g.guc.cekic) {
      ekle(g.cekic(g.kare.findIndex(Boolean)));
    } else {
      assert.ok(g.sikisti());
      g.bitti = 'sikisti';
      hamleler.push(['pes']);
      if (!g.devam && i % 2 === 0) ekle(g.devamEt());
    }
    if (g.bitti && !g.devam && i % 2 === 0) ekle(g.devamEt());
  }
  assert.equal(g.bitti, 'sikisti');
  return { tohum, puan: g.puan, ayrinti: { tohum, surum: SURUM, hamleler },
    beklenen: { hamle: g.hamle, cizgi: g.cizgi, kombo: g.enKombo, sonuc: g.bitti } };
}

const edgeBilet = (bilet, token = 'uye') => new Request('https://edge.test/hn-dogrula', {
  method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: JSON.stringify({ bilet }),
});

test('hn-dogrula · oturum, istek boyutu ve süre sınırı', async () => {
  const yasak = () => assert.fail('RPC çağrılmamalı');
  const edge = dogrulayici({ oturum: async () => null, rpc: yasak }, 100);
  const url = 'https://edge.test/hn-dogrula';
  assert.equal((await edge(new Request(url, { method: 'OPTIONS' }))).status, 204);
  assert.equal((await edge(new Request(url))).status, 405);
  assert.equal((await edge(new Request(url, { method: 'POST' }))).status, 401);
  assert.equal((await edge(edgeBilet(randomUUID()))).status, 401);
  assert.equal((await edge(edgeBilet('uuid-degil'))).status, 400);
  const headers = { Authorization: 'Bearer uye' };
  assert.equal((await edge(new Request(url, { method: 'POST', headers, body: 'x'.repeat(1025) }))).status, 413);
  const govde = new ReadableStream({ start(c) { c.enqueue(new Uint8Array(5)); } });
  const zamanTut = setInterval(() => {}, 1000);
  try {
    assert.equal((await edge(new Request(url, { method: 'POST', headers, body: govde, duplex: 'half' }))).status, 408);
  } finally { clearInterval(zamanTut); }
  const oyun = sonsuzOyna(0, 0);
  assert.equal(blocknerd(oyun, performance.now() - 1), null);
  assert.equal(blocknerd({ ...oyun, ayrinti: { ...oyun.ayrinti, hamleler: Array(HAMLE_SINIRI + 1).fill(['pes']) } }), null);
});

test('hn-dogrula · 20 bitmiş BlockNerd oyunu, kurcalama ve servis yetkisi', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  const kisiler = { uye: randomUUID(), baskasi: randomUUID(), konuk: randomUUID() };
  for (const [ad, id] of Object.entries(kisiler)) {
    await db.query('insert into auth.users values ($1)', [id]);
    await db.query('insert into public.profiles(id,username,role) values ($1,$2,$3)', [id, ad, ad === 'konuk' ? 'guest' : 'user']);
  }
  const sql = async (s, p) => (await db.query(s, p)).rows[0]?.r;
  const gir = async ad => {
    await db.exec(ad === 'servis' ? 'set role service_role' : ad ? 'set role authenticated' : 'set role anon');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [kisiler[ad] ?? '']);
  };
  const oku = (id, bilet) => sql('select public.hn_tekrar_oku($1,$2) r', [id, bilet]);
  const kesinlestir = (id, bilet, puan, ayrinti) => sql(
    'select public.hn_tekrar_kesinlestir($1,$2,$3,$4) r', [id, bilet, puan, ayrinti]);
  for (const rol of [null, ...Object.keys(kisiler)]) {
    await gir(rol);
    await assert.rejects(oku(kisiler.uye, randomUUID()), { code: '42501' });
    await assert.rejects(kesinlestir(kisiler.uye, randomUUID(), 1, '{}'), { code: '42501' });
  }
  const edge = dogrulayici({
    oturum: async baslik => ({ id: kisiler[baslik.slice(7)] }),
    rpc: async (ad, p) => {
      await gir('servis');
      return ad === 'hn_tekrar_oku' ? oku(p.p_sahip, p.p_bilet)
        : kesinlestir(p.p_sahip, p.p_bilet, p.p_puan, p.p_ayrinti ? JSON.stringify(p.p_ayrinti) : null);
    },
  });
  for (let i = 0; i < 23; i++) {
    await gir('uye');
    const b = await sql("select public.hn_basla('blocknerd','sonsuz',$1) r", [kisiler.uye]);
    assert.ok(b.ok);
    // Aynı 23 oyunu iki şema düzeninde de tekrarla. Önce gerçek biletin
    // döndürdüğü tohumu doğrula, ardından yalnız test verisini sabitle.
    await db.exec('reset role');
    const tohum = Math.imul(i, 0x9e3779b1) >>> 0;
    const degisen = await db.query(
      'update public.hn_bilet set tohum = $1 where id = $2 and tohum = $3 returning id',
      [tohum, b.bilet, b.tohum]);
    assert.deepEqual(degisen.rows, [{ id: b.bilet }]);
    await gir('uye');
    const oyun = sonsuzOyna(tohum, i);
    if (i === 20) oyun.ayrinti.hamleler[0][2] = -1; // Tahta dışına yerleştirme.
    if (i === 21) oyun.puan++;
    if (i === 22) oyun.ayrinti.tohum = (tohum + 1) >>> 0;
    const s = await sql('select public.hn_bitir($1,$2,$3) r', [b.bilet, oyun.puan, JSON.stringify(oyun.ayrinti)]);
    assert.equal(s.durum, 'bekliyor', `oyun ${i + 1}, tohum ${tohum}: ${JSON.stringify(s)}`);
    if (i === 0) {
      assert.equal((await (await edge(edgeBilet(b.bilet, 'baskasi'))).json()).kod, 'err_bilet');
      assert.equal((await (await edge(edgeBilet(b.bilet, 'konuk'))).json()).kod, 'err_uye');
    }
    const durum = i < 20 ? 'onayli' : 'reddedildi';
    assert.deepEqual(await (await edge(edgeBilet(b.bilet))).json(), { ok: true, durum }, `oyun ${i + 1}`);
    if (i === 0 || i === 22) {
      assert.deepEqual(await (await edge(edgeBilet(b.bilet))).json(), { ok: true, durum });
    }
    await gir('uye');
    const veri = await sql("select jsonb_build_object('puan',puan,'durum',durum,'ayrinti',ayrinti) r from public.hn_sonuc where id = $1", [s.sonuc]);
    assert.deepEqual(veri, { puan: oyun.puan, durum, ayrinti: i < 20 ? oyun.beklenen : {} });
  }
});

// Oyun ekranının yaptığı gibi oynar: hamleler, 8. bölümden sonra aletler, hamle bitince bir kez ikram.
// oyala: hedefe az kala ilerletmeyen hamle seçer; hamle biter, ikram istenir.
function candyOyna(no, tohum, tur = 0, oyala = 0) {
  const b = BOLUMLER[no - 1], m = new Motor(b, tohum), hamleler = [];
  let z = tohum ^ tur, kombo = 1, ikram = false;
  const rast = () => (z = Math.imul(z ^ z >>> 15, 2246822519) + 7 | 0, (z >>> 0) / 4294967296);
  const isle = (kayit, olay) => {
    assert.ok(olay, JSON.stringify(kayit));
    hamleler.push(kayit);
    for (const o of olay) if (o.tur === 'patla') kombo = Math.max(kombo, o.zincir);
  };
  if (no >= 8) {
    isle(['c'], m.arac('cirpici'));
    const [a, c] = m.hamleler().find(h => h[0] !== h[1]);
    isle(['m', a, c], m.arac('masa', a, c));
    if (!m.durum) { const k = m.t.findIndex((t, i) => t > 0 && t <= 6 && !m.e[i]); isle(['k', k], m.arac('kasik', k)); }
  }
  while (m.durum !== 'kazandi') {
    if (m.durum === 'kaybetti') {
      if (ikram) return null;
      ikram = true;
      isle(['i'], candy.ikramVer(m));
    } else {
      let h = enIyiHamle(m, rast, 0);
      const kalan = x => x.hedef.reduce((a, q) => a + q.kalan, 0);
      if (!ikram && kalan(m) <= oyala) {
        const sonra = a => { const k = m.kopya(); k.oyna(a[0], a[1]); return kalan(k) || 1e6; }; // bitiren hamle en sona
        h = m.hamleler().map(a => [sonra(a) < 1e6 ? sonra(a) + rast() : -1, a]).sort((a, b) => b[0] - a[0])[0][1];
      }
      if (rast() < .2) enIyiHamle(m, rast, .25); // ipucu motoru değiştirmemeli
      isle([h[0], h[1]], m.oyna(h[0], h[1]));
    }
  }
  const hamle = b.hamle + (ikram ? 5 : 0) - m.hamle;
  m.solen();
  return { bolum: no, skor: m.puan, yildiz: candy.yildizSay(b, m.puan), hamle, kombo, surum: candy.SURUM, tohum, hamleler };
}
const sonucAlanlari = ({ bolum, skor, yildiz, hamle, kombo }) => ({ bolum, skor, yildiz, hamle, kombo });

test('CandyNerd · 10 bölümün gerçek hamle kaydı aynı sonucu verir; atlanan bölüm ve değiştirilmiş kayıt reddedilir', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  const kisiler = { uye: randomUUID(), baskasi: randomUUID(), konuk: randomUUID() };
  for (const [ad, id] of Object.entries(kisiler)) {
    await db.query('insert into auth.users values ($1)', [id]);
    await db.query('insert into public.profiles(id,username,role) values ($1,$2,$3)', [id, ad, ad === 'konuk' ? 'guest' : 'user']);
  }
  await db.query('insert into public.follows(follower,followee) values ($1,$2)', [kisiler.baskasi, kisiler.uye]);
  const sql = async (s, p) => (await db.query(s, p)).rows[0]?.r;
  const gir = async ad => {
    await db.exec('reset role');
    await db.exec('delete from private.attempts'); // hız sınırları kendi testinde
    await db.exec(ad === 'servis' ? 'set role service_role' : ad ? 'set role authenticated' : 'set role anon');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [kisiler[ad] ?? '']);
  };
  const edge = dogrulayici({
    oturum: async baslik => ({ id: kisiler[baslik.slice(7)] }),
    rpc: async (ad, p) => {
      await gir('servis');
      return ad === 'hn_tekrar_oku' ? sql('select public.hn_tekrar_oku($1,$2) r', [p.p_sahip, p.p_bilet])
        : sql('select public.hn_tekrar_kesinlestir($1,$2,$3,$4) r', [p.p_sahip, p.p_bilet, p.p_puan, p.p_ayrinti ? JSON.stringify(p.p_ayrinti) : null]);
    },
  });
  // Biletle oynar, kaydı (istenirse kurcalayıp) gönderir, doğrulatır.
  async function gonder(mod, oyna, { kim = 'uye', boz, gecen = 0, sabitTohum } = {}) {
    await gir(kim);
    const b = await sql("select public.hn_basla('candynerd',$1,$2) r", [mod, kisiler[kim]]);
    assert.ok(b.ok, JSON.stringify(b));
    if (sabitTohum !== undefined) {
      await db.exec('reset role');
      const degisen = await db.query('update public.hn_bilet set tohum=$1 where id=$2 and tohum=$3 returning id',
        [sabitTohum, b.bilet, b.tohum]);
      assert.deepEqual(degisen.rows, [{ id: b.bilet }]);
      b.tohum = sabitTohum;
      await gir(kim);
    }
    const oyun = oyna(b.tohum);
    const g = { puan: mod === 'bolum' ? oyun.bolum : oyun.skor, ayrinti: structuredClone(oyun) };
    boz?.(g);
    if (gecen) {
      await db.exec('reset role');
      await db.query("update public.hn_bilet set baslangic = now() - make_interval(secs => $1) where id = $2", [gecen, b.bilet]);
      await gir(kim);
    }
    const s = await sql('select public.hn_bitir($1,$2,$3) r', [b.bilet, g.puan, JSON.stringify(g.ayrinti)]);
    if (!s.ok) return { durum: s.error, oyun };
    const y = await (await edge(edgeBilet(b.bilet, kim))).json();
    await db.exec('reset role');
    const satir = await sql("select jsonb_build_object('puan',puan,'durum',durum,'ayrinti',ayrinti) r from public.hn_sonuc where id = $1", [s.sonuc]);
    assert.equal(satir.durum, y.durum);
    return { durum: y.durum, oyun, satir };
  }
  const kazanan = (no, tur = 0) => tohum => {
    // Tohum sunucudan rastgele gelir; zor tohumda bot daha çok dener (beklenen sonuçlar aynı).
    for (let i = 0; i < 3000; i++) { const o = candyOyna(no, tohum, tur + i); if (o) return o; }
    assert.fail(`bölüm ${no} bu tohumda geçilemedi`);
  };
  const bolum = (no, secenek) => gonder('bolum', kazanan(no), secenek);

  assert.equal((await bolum(2)).durum, 'reddedildi', '1. bölüm geçilmeden 2. bölüm');
  let yildiz = 0, aletli = 0;
  const kayitlar = [];
  for (let no = 1; no <= 10; no++) {
    const r = await bolum(no);
    assert.equal(r.durum, 'onayli', `bölüm ${no}`);
    assert.deepEqual(r.satir, { puan: no, durum: 'onayli', ayrinti: sonucAlanlari(r.oyun) }, `bölüm ${no}`);
    yildiz += r.oyun.yildiz;
    aletli += r.oyun.hamleler.some(h => typeof h[0] === 'string') ? 1 : 0;
    kayitlar.push(r.oyun);
  }
  assert.ok(aletli >= 3, 'alet kaydı denenmedi');

  // Hamlesi bitip 5 hamlelik ikramla kazanılan geçiş de aynı sonucu verir.
  const ikramli = await gonder('bolum', tohum => {
    for (let i = 0; i < 400; i++) { const o = candyOyna(1, tohum, i, 4 + i % 24); if (o?.hamleler.some(h => h[0] === 'i')) return o; }
    assert.fail('ikramlı geçiş üretilemedi');
  });
  assert.equal(ikramli.durum, 'onayli', 'ikramlı geçiş');
  assert.deepEqual(ikramli.satir.ayrinti, sonucAlanlari(ikramli.oyun));
  assert.ok(ikramli.oyun.hamle > BOLUMLER[0].hamle);
  yildiz += Math.max(0, ikramli.oyun.yildiz - kayitlar[0].yildiz);

  assert.equal((await bolum(12)).durum, 'reddedildi', 'atlanan bölüm');
  assert.equal((await bolum(2, { kim: 'baskasi' })).durum, 'reddedildi', 'başkasının ilerlemesi sayılmaz');
  const bozuklar = {
    'eksik hamle': g => { g.ayrinti.hamleler.pop(); },
    'fazla hamle': g => { g.ayrinti.hamleler.push(g.ayrinti.hamleler.at(-1)); },
    'değişen kare': g => { const h = g.ayrinti.hamleler.find(x => typeof x[0] === 'number'); h[0] = h[1] = 0; },
    'tahta dışı': g => { g.ayrinti.hamleler[0] = [-1, 500]; },
    'başka tohum': g => { g.ayrinti.tohum = (g.ayrinti.tohum + 1) >>> 0; },
    'başka bölüm numarası': g => { g.puan = g.ayrinti.bolum = 10; },
    'puanla uyuşmayan bölüm': g => { g.puan = 10; },
    'açılmamış alet': g => { g.ayrinti.hamleler.unshift(['c']); },
    'haksız ikram': g => { g.ayrinti.hamleler.unshift(['i']); },
    'kayıt yok': g => { delete g.ayrinti.hamleler; },
    'eski sürüm': g => { g.ayrinti.surum = 0; },
  };
  for (const [ad, boz] of Object.entries(bozuklar)) {
    assert.equal((await bolum(ad === 'açılmamış alet' ? 2 : 11, { boz })).durum, 'reddedildi', ad);
  }
  // Başka tohumla oynanmış gerçek bir kayıt bu bilete geçmez.
  assert.equal((await gonder('bolum', tohum => ({ ...kayitlar[9], tohum }))).durum, 'reddedildi', 'eski kaydı yineleme');
  // İstemcinin söylediği skor ve yıldız sayılmaz, sunucu kendisi hesaplar.
  const sisirme = await bolum(3, { boz: g => Object.assign(g.ayrinti, { skor: 999999, yildiz: 3, kombo: 99 }) });
  assert.deepEqual(sisirme.satir.ayrinti, sonucAlanlari(sisirme.oyun));
  yildiz += Math.max(0, sisirme.oyun.yildiz - kayitlar[2].yildiz);

  // Telaş: puanı sunucu hesaplar, 90 saniyeden kısa süren tur alınmaz.
  const telas = tohum => {
    const m = new Motor(candy.telasTepsisi(), tohum), hamleler = [];
    let kombo = 1;
    for (let i = 0; i < 40; i++) {
      const [a, c] = m.hamleler()[0];
      for (const o of m.oyna(a, c, { serbest: true })) if (o.tur === 'patla') kombo = Math.max(kombo, o.zincir);
      hamleler.push([a, c]);
    }
    m.hamle = 0;
    m.solen();
    return { skor: m.puan, kombo, surum: candy.SURUM, tohum, hamleler };
  };
  assert.equal((await gonder('telas', telas)).durum, 'err_too_fast');
  const tur = await gonder('telas', telas, { gecen: 95 });
  assert.deepEqual(tur.satir, { puan: tur.oyun.skor, durum: 'onayli', ayrinti: { hamle: 40, kombo: tur.oyun.kombo } });
  assert.equal((await gonder('telas', telas, { gecen: 95, boz: g => { g.puan += 20; } })).durum, 'reddedildi');
  // Bazı tahtalarda kısaltılmış dizi de aynı skoru verebilir. Bu tahtada eksik hamle sonucu değiştirir.
  assert.equal((await gonder('telas', telas, { gecen: 95, sabitTohum: 42, boz: g => {
    g.ayrinti.hamleler.splice(5, 1);
  } })).durum, 'reddedildi');
  const k = kayitlar[0];
  assert.equal(candynerd({ mod: 'bolum', tohum: k.tohum, ayrinti: k, puan: 1 }, performance.now() - 1), null, 'süre sınırı');

  // Sıralama ve profil listesi; migration ikinci kez uygulanınca bozulmaz.
  await db.exec('reset role');
  await uygula(db);
  await bolum(1, { kim: 'baskasi' });
  const sirala = kapsam => sql('select public.hn_candy_siralama($1) r', [kapsam]);
  await gir(null);
  let r = await sirala('herkes');
  assert.deepEqual([r.ok, r.toplam, r.ben, r.satirlar.map(x => [x.ad, x.puan])], [true, 2, null, [['uye', 10], ['baskasi', 1]]]);
  assert.deepEqual(r.satirlar[0].ayrinti, { toplam: yildiz });
  await assert.rejects(sirala('takip'), { code: '42501' });
  assert.equal((await sirala('x')).error, 'err_bad_request');
  const liste = await sql("select public.hn_candy_bolumler('UYE') r");
  assert.deepEqual(liste.satirlar.map(x => x.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const ucuncu = [kayitlar[2], sisirme.oyun].sort((a, b) => b.skor - a.skor)[0];
  assert.deepEqual([liste.satirlar[2].skor, liste.satirlar[2].hamle, liste.satirlar[2].yildiz], [ucuncu.skor, ucuncu.hamle, Math.max(kayitlar[2].yildiz, sisirme.oyun.yildiz)]);
  assert.equal((await sql("select public.hn_candy_bolumler('konuk') r")).error, 'err_yok');
  const rush = await sql("select public.hn_siralama('candynerd','telas') r");
  assert.deepEqual([rush.toplam, rush.satirlar[0].puan], [1, tur.oyun.skor]);
  await gir('baskasi');
  r = await sirala('takip');
  assert.deepEqual([r.toplam, r.ben.ad, r.ben.sira], [2, 'baskasi', 2]);
});

// Gerçek istemci motoru: rotayı izleyen sürücü, arada rastgele tuşlar, kalıcı çarpan ve yükseltmelerle.
function kosuOyna(tohum, i, { kademe = i % 7, enCok = 120 * (20 + i * 4), surum = kosu.SURUM } = {}) {
  const kd = { miknatis: kademe, zipzip: (kademe + 1) % 7, cift: (kademe + 2) % 7, baret: kademe, marti: (kademe + 3) % 7 };
  if (kademe === 0) for (const g in kd) kd[g] = 0;
  const k = new Kosu({ tohum, kademe: kd, carpan: 1 + i, altTopla: surum > 2 }), surucu = new Surucu(k), r = rng(i + 99);
  while (!k.bitti && k.n < enCok) {
    surucu.adim();
    if (r() < .001 * (i % 3)) k.bas(['sol', 'sag', 'zipla', 'kay'][Math.floor(r() * 4)]);
    k.adim(ADIM);
  }
  return { puan: Math.floor(k.ham), carpanli: Math.floor(k.puan),
    ayrinti: { surum, tohum, kademe: kosu.kademeYaz(k.kademe), adim: k.n, girdi: kosu.girdiYaz(k.kayit, k.n), metre: Math.floor(k.s) } };
}

test('RunNerd · 20 koşu sunucuda aynı skoru verir; değiştirilmiş kayıt reddedilir', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  const kisiler = { uye: randomUUID(), diger: randomUUID() };
  for (const [ad, id] of Object.entries(kisiler)) {
    await db.query('insert into auth.users values ($1)', [id]);
    await db.query('insert into public.profiles(id,username,role) values ($1,$2,$3)', [id, ad, 'user']);
  }
  const sql = async (s, p) => (await db.query(s, p)).rows[0]?.r;
  const gir = async ad => {
    await db.exec(ad === 'servis' ? 'set role service_role' : ad ? 'set role authenticated' : 'reset role');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [kisiler[ad] ?? '']);
  };
  const edge = dogrulayici({
    oturum: async baslik => ({ id: kisiler[baslik.slice(7)] }),
    rpc: async (ad, p) => {
      await gir('servis');
      return ad === 'hn_tekrar_oku' ? sql('select public.hn_tekrar_oku($1,$2) r', [p.p_sahip, p.p_bilet])
        : sql('select public.hn_tekrar_kesinlestir($1,$2,$3,$4) r', [p.p_sahip, p.p_bilet, p.p_puan, p.p_ayrinti ? JSON.stringify(p.p_ayrinti) : null]);
    },
  });
  const temizSayac = async () => { await gir(); await db.exec('delete from private.attempts'); };
  const basla = async mod => {
    await temizSayac(); await gir('uye');
    const b = await sql("select public.hn_basla('runnerd',$1,$2) r", [mod, kisiler.uye]);
    assert.equal(b.ok, true);
    return b;
  };
  // Koşu gerçek zamanda oynanmış sayılsın diye bilet geçmişe alınır.
  const gonder = async (b, puan, ayrinti, bekleme = 3600) => {
    await gir();
    await db.query("update public.hn_bilet set baslangic = baslangic - make_interval(secs => $2) where id = $1", [b.bilet, bekleme]);
    await gir('uye');
    const y = await sql('select public.hn_bitir($1,$2,$3) r', [b.bilet, puan, JSON.stringify(ayrinti)]);
    assert.equal(y.ok, true, JSON.stringify(y));
    return (await (await edge(edgeBilet(b.bilet))).json()).durum;
  };

  const sureler = [];
  let tekrarli, enYuksek = 0;
  for (let i = 0; i < 20; i++) {
    const b = await basla('kosu');
    const o = kosuOyna(b.tohum, i);
    assert.ok(o.ayrinti.girdi.length > 0);
    if (i > 0) assert.ok(o.carpanli > o.puan, 'kalıcı çarpan sıralama puanında yok');
    const once = performance.now();
    const s = kosu.yenidenOyna(b.tohum, o.ayrinti.kademe, o.ayrinti.adim, o.ayrinti.girdi);
    sureler.push(performance.now() - once);
    assert.deepEqual([s.puan, s.metre], [o.puan, o.ayrinti.metre]);
    assert.equal(await gonder(b, o.puan, o.ayrinti), 'onayli', 'koşu ' + i);
    enYuksek = Math.max(enYuksek, o.puan);
    tekrarli = o;
  }
  t.diagnostic(`20 koşu, en uzun yeniden oynatma ${Math.max(...sureler).toFixed(0)} ms`);

  // 30 dakikalık tavan bile Edge süre sınırına sığmalı.
  const uzun = kosuOyna(7, 3, { enCok: 120 * 300 });
  let once = performance.now();
  assert.ok(kosu.yenidenOyna(7, uzun.ayrinti.kademe, uzun.ayrinti.adim, uzun.ayrinti.girdi));
  t.diagnostic(`${(uzun.ayrinti.adim / 120).toFixed(0)} sn'lik koşu ${(performance.now() - once).toFixed(0)} ms'de oynatıldı`);

  const degisiklikler = {
    puan: o => ({ puan: o.puan + 1 }),
    tohum: o => ({ ayrinti: { tohum: (o.ayrinti.tohum + 1) >>> 0 } }),
    adim: o => ({ ayrinti: { adim: o.ayrinti.adim - 120 } }),
    girdi: o => ({ ayrinti: { girdi: '' } }),
    bozukGirdi: o => ({ ayrinti: { girdi: o.ayrinti.girdi + 'X' } }),
    fazlaKademe: () => ({ ayrinti: { kademe: '77777' } }), // en yükseği 6
    baskaKademe: o => ({ ayrinti: { kademe: o.ayrinti.kademe === '00000' ? '66666' : '00000' } }),
    surum: () => ({ ayrinti: { surum: 0 } }),
    carpanli: o => ({ puan: o.carpanli }),
  };
  for (const [ad, degistir] of Object.entries(degisiklikler)) {
    let b, o, d, a;
    // Güç alınmayan koşuda kademe sonucu değiştirmez; değiştirdiği bir koşu denenir.
    do {
      b = await basla('kosu');
      o = kosuOyna(b.tohum, 9);
      d = degistir(o);
      a = { ...o.ayrinti, ...d.ayrinti };
    } while (ad === 'baskaKademe' && kosu.yenidenOyna(b.tohum, a.kademe, a.adim, a.girdi)?.puan === o.puan);
    assert.equal(await gonder(b, d.puan ?? o.puan, { ...o.ayrinti, ...d.ayrinti }), 'reddedildi', ad);
  }
  // Başka biletin kaydı kopyalanamaz; bilet alınır alınmaz gönderilen uzun koşu da geçmez.
  let b = await basla('kosu');
  assert.equal(await gonder(b, tekrarli.puan, tekrarli.ayrinti), 'reddedildi');
  b = await basla('kosu');
  let o = kosuOyna(b.tohum, 9);
  assert.equal(await gonder(b, o.puan, o.ayrinti, 0), 'reddedildi', 'süreden hızlı');
  // Önbellekteki eski sayfanın 2. sürüm kaydı eski kuralla oynatılır (pabuçla zıplarken alttaki simitler sayılmaz); 3. sürüm diye gönderilirse puan tutmaz.
  for (const [surum, durum] of [[2, 'onayli'], [3, 'reddedildi']]) {
    do {
      b = await basla('kosu');
      o = kosuOyna(b.tohum, 9, { surum: 2 });
    } while (kosu.yenidenOyna(b.tohum, o.ayrinti.kademe, o.ayrinti.adim, o.ayrinti.girdi)?.puan === o.puan);
    assert.equal(await gonder(b, o.puan, { ...o.ayrinti, surum }), durum, surum + '. sürüm');
  }

  // Günün Koşusu: tohum biletin gününden, yükseltme yok, günde ilk üç bilet.
  await gir();
  const gun = await sql("select to_char(now() at time zone 'Europe/Istanbul', 'YYYY-MM-DD') r");
  const tohum = kosu.gunTohumu(gun);
  assert.equal(tohum, karma('runnerd-gun-' + gun));
  const sonuclar = [];
  for (let i = 0; i < 4; i++) {
    b = await basla('gunluk');
    o = kosuOyna(tohum, i, { kademe: 0, enCok: 1200 });
    await gir('uye');
    const y = await sql('select public.hn_bitir($1,$2,$3) r', [b.bilet, o.puan, JSON.stringify(o.ayrinti)]);
    assert.equal(y.ok, true);
    await gir();
    await db.query('update public.hn_sonuc set sure_ms = 3600000 where bilet = $1', [b.bilet]);
    sonuclar.push((await (await edge(edgeBilet(b.bilet))).json()).durum);
  }
  assert.deepEqual(sonuclar, ['onayli', 'onayli', 'onayli', 'reddedildi']);
  await gir();
  await db.exec('delete from public.hn_bilet where mod = \'gunluk\' and id not in (select bilet from public.hn_sonuc where bilet is not null)');
  await db.query("delete from public.hn_sonuc where mod = 'gunluk'");
  await db.query("delete from public.hn_bilet where mod = 'gunluk'");
  for (const [ad, kademe, baskaTohum] of [['yükseltmeli', 2, false], ['serbest tohumlu', 0, true]]) {
    b = await basla('gunluk');
    o = kosuOyna(baskaTohum ? b.tohum : tohum, 5, { kademe, enCok: 1200 });
    assert.equal(await gonder(b, o.puan, o.ayrinti, 60), 'reddedildi', ad);
  }

  await gir('diger');
  const s = await sql("select public.hn_siralama('runnerd','kosu') r");
  assert.equal(s.satirlar[0].puan, enYuksek);
  assert.ok(s.satirlar[0].ayrinti.metre > 0);
  const en = await sql("select public.hn_runnerd_en_iyi('UYE') r");
  const kosular = en.satirlar.filter(x => x.mod === 'kosu');
  assert.equal(kosular.length, 5);
  assert.equal(kosular[0].puan, enYuksek);
  assert.ok(kosular.every((x, i) => !i || x.puan <= kosular[i - 1].puan));
});

test('FastNerd · motor, tarayıcıdan tarayıcıya değişebilen hesap kullanmaz', async () => {
  const kod = await readFile(new URL('../../oyunlar/fastnerd/assets/js/motor.js', import.meta.url), 'utf8');
  assert.doesNotMatch(kod.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, ''), /(?<![\w.])(Math\.)?(exp|sin|cos|tan|pow|hypot|log)\(|Math\.random|sort\([^)]*\br\(\)/);
});

test('FastNerd · 20 sürüş Edge ile aynı skoru verir, değiştirilmiş kayıt reddedilir', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  await db.exec(await readFile(new URL('20261227200300_hn_fastnerd.sql', dizin), 'utf8'));
  const uye = randomUUID();
  await db.query('insert into auth.users values ($1)', [uye]);
  await db.query("insert into public.profiles(id,username) values ($1,'surucu')", [uye]);
  const sql = async (q, p) => (await db.query(q, p)).rows[0]?.r;
  const gir = async rol => {
    await db.exec(rol ? 'set role ' + rol : 'reset role');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [rol === 'authenticated' ? uye : '']);
  };
  const edge = dogrulayici({
    oturum: async () => ({ id: uye }),
    rpc: async (ad, p) => {
      await gir('service_role');
      return ad === 'hn_tekrar_oku' ? sql('select public.hn_tekrar_oku($1,$2) r', [p.p_sahip, p.p_bilet])
        : sql('select public.hn_tekrar_kesinlestir($1,$2,$3,$4) r',
          [p.p_sahip, p.p_bilet, p.p_puan, p.p_ayrinti ? JSON.stringify(p.p_ayrinti) : null]);
    },
  });
  const gun = await sql("select to_char(now() at time zone 'Europe/Istanbul','YYYY-MM-DD') r");
  const basla = async mod => {
    await gir('authenticated');
    const b = await sql("select public.hn_basla('fastnerd',$1,$2) r", [mod, uye]);
    assert.equal(b.ok, true);
    return b;
  };
  const gonder = async (b, o, sureMs = 60_000) => {
    await gir('authenticated');
    const r = await sql('select public.hn_bitir($1,$2,$3) r', [b.bilet, o.puan, JSON.stringify(o.ayrinti)]);
    assert.equal(r.durum, 'bekliyor');
    await gir();
    await db.query('update public.hn_sonuc set sure_ms = $2 where bilet = $1', [b.bilet, sureMs]);
    const y = await edge(edgeBilet(b.bilet));
    assert.equal(y.status, 200);
    return (await y.json()).durum;
  };
  function sur(mod, b, i) {
    const secim = mod === 'gunluk' ? surus.gunAyari(gun) : {
      tohum: b.tohum, araba: ['ralli', 'karton', 'roketli', 'cabrio'][i % 4],
      dunya: i % 2 ? 'retro' : 'classic', g: { motor: i % 6, direksiyon: 5, nitro: 3, iki: 2 },
      soz: i, sakin: i % 2 === 1,
    };
    const m = new SurusMotoru({ mod, ...secim, carpan: 4 });
    const bot = new SurusBotu(m, { tohum: i + 1 }), tuslar = [];
    let adim = 0;
    for (; adim < 3600 && !m.bitti; adim++) {
      if (adim % 180 === 0 && m.korna()) tuslar.push([adim, 'K']);
      const once = m.seri, nitro = m.ist.nitro;
      bot.adim(SURUS_ADIMI);
      if (m.seri !== once) tuslar.push([adim, m.seri < once ? 'L' : 'R']);
      if (m.ist.nitro > nitro) tuslar.push([adim, 'N']);
      m.adim(SURUS_ADIMI);
      m.olay.length = 0;
    }
    assert.ok(m.puan > m.ham);
    return { puan: Math.round(m.ham), ayrinti: { surum: surus.SURUM, tohum: secim.tohum,
      dunya: secim.dunya, araba: secim.araba, soz: secim.soz ?? 0, sakin: secim.sakin ?? false,
      kademe: surus.kademeYaz(secim.g), adim, girdi: surus.girdiYaz(tuslar, adim), metre: Math.floor(m.metre) } };
  }

  const rekor = new Map();
  for (let i = 0; i < 20; i++) {
    const mod = i < 17 ? surus.MODLAR[i % 4] : 'gunluk', b = await basla(mod), o = sur(mod, b, i);
    assert.equal(await gonder(b, o), 'onayli', mod + ' ' + i);
    if (!rekor.has(mod) || o.puan > rekor.get(mod).puan) rekor.set(mod, o);
  }
  const kurcala = [
    o => { o.puan++; },
    o => { o.ayrinti.tohum = (o.ayrinti.tohum + 1) >>> 0; },
    o => { o.ayrinti.adim -= 120; },
    o => { o.ayrinti.girdi += 'X'; },
    o => { o.ayrinti.girdi = ''; },
    o => { o.ayrinti.kademe = '60000000'; },
    o => { o.ayrinti.metre++; },
    o => { o.ayrinti.araba = 'karton'; },
  ];
  for (const [i, degistir] of kurcala.entries()) {
    const b = await basla('sonsuz'), o = sur('sonsuz', b, 0);
    degistir(o);
    assert.equal(await gonder(b, o), 'reddedildi', 'değişiklik ' + i);
  }
  const erken = await basla('sure');
  assert.equal(await gonder(erken, sur('sure', erken, 0), 0), 'reddedildi');
  const dorduncu = await basla('gunluk');
  assert.equal(await gonder(dorduncu, sur('gunluk', dorduncu, 0)), 'reddedildi');

  await gir('anon');
  for (const [mod, o] of rekor) {
    const l = await sql("select public.hn_siralama('fastnerd',$1) r", [mod]);
    assert.equal(l.toplam, 1);
    assert.equal(l.satirlar[0].puan, o.puan);
    assert.deepEqual(l.satirlar[0].ayrinti, { metre: o.ayrinti.metre, araba: o.ayrinti.araba });
  }
  const profil = await sql("select public.hn_fastnerd_en_iyi('SURUCU') r");
  assert.equal(profil.satirlar.length, 20);
  for (const [mod, o] of rekor) {
    const ilk = profil.satirlar.find(s => s.mod === mod);
    assert.deepEqual([ilk.puan, ilk.metre, ilk.araba], [o.puan, o.ayrinti.metre, o.ayrinti.araba]);
  }
});

test('hn_kayit · izinler, sürüm, sınırlar ve hesabın silinmesi', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);

  const ali = randomUUID(), veli = randomUUID(), misafir = randomUUID();
  for (const [id, ad, rol] of [[ali, 'ali', 'user'], [veli, 'veli', 'admin'], [misafir, 'konuk', 'guest']]) {
    await db.query('insert into auth.users values ($1)', [id]);
    await db.query('insert into public.profiles(id,username,role) values ($1,$2,$3)', [id, ad, rol]);
  }
  async function gir(id) {
    await db.exec(id ? 'set role authenticated' : 'set role anon');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id || '']);
  }
  const tek = async (sql, p) => (await db.query(sql, p)).rows[0].sonuc;
  const oku = (id, oyun = 'runnerd') => tek('select public.hn_kayit_oku($1,$2) sonuc', [oyun, id]);
  const yaz = (id, v, veri, oyun = 'runnerd') => tek('select public.hn_kayit_yaz($1,$2,$3,$4) sonuc', [oyun, id, v, JSON.stringify(veri)]);
  const tumu = async () => (await db.query('select * from public.hn_kayit')).rows;
  const yasak = p => assert.rejects(p, { code: '42501' });

  await gir(ali);
  for (const oyun of oyunlar) {
    assert.deepEqual(await oku(ali, oyun), { surum: 0, veri: null });
    assert.deepEqual(await yaz(ali, 0, { para: 1 }, oyun), { surum: 1 });
  }
  await db.exec('reset role');
  await uygula(db); // ikinci uygulama veriyi ve izinleri bozmamalı
  for (const id of [null, misafir, veli, ali]) {
    await gir(id);
    const hedef = id || ali;
    await yasak(db.query("insert into public.hn_kayit values ($1,'runnerd','{}',1)", [hedef]));
    await yasak(db.query("update public.hn_kayit set veri = '{}'"));
    await yasak(db.query('delete from public.hn_kayit'));
    await yasak(db.query("select hn.oyun_mu('runnerd')"));
    if (!id) await yasak(tumu());
    else assert.equal((await tumu()).length, id === ali ? oyunlar.length : 0);
    if (id !== ali) {
      await yasak(oku(ali));
      await yasak(yaz(ali, 1, {}));
    }
    if (id === misafir) {
      await yasak(oku(id));
      await yasak(yaz(id, 0, {}));
    }
    if (id === veli) {
      assert.deepEqual(await oku(id), { surum: 0, veri: null });
      assert.deepEqual(await yaz(id, 0, { para: 42 }), { surum: 1 });
    }
  }
  await yasak(oku(veli));
  await yasak(yaz(veli, 1, {}));
  assert.deepEqual(await oku(ali), { surum: 1, veri: { para: 1 } });
  assert.deepEqual(await yaz(ali, 0, {}), { cakisma: true });
  assert.deepEqual(await yaz(ali, 1, { para: 2 }), { surum: 2 });
  for (const v of [1, 3]) assert.deepEqual(await yaz(ali, v, {}), { cakisma: true });
  for (const oyun of [null, '', 'wordnerd', 'Runnerd']) {
    await assert.rejects(oku(ali, oyun), { code: '22023' });
    await assert.rejects(yaz(ali, 0, {}, oyun), { code: '22023' });
  }
  for (const v of [-1, null]) await assert.rejects(yaz(ali, v, {}), { code: '22023' });
  for (const veri of [null, [], true, 1, 'x', { x: 'ü'.repeat(262144) }]) {
    await assert.rejects(yaz(ali, 2, veri), { code: '23514' });
  }
  assert.deepEqual(await oku(ali), { surum: 2, veri: { para: 2 } });
  assert.deepEqual(await yaz(ali, 2, { x: 'a'.repeat(524288 - 9) }), { surum: 3 });
  await db.exec('reset role');
  await db.query('delete from auth.users where id=$1', [ali]);
  assert.deepEqual(await tumu(), [{ sahip: veli, oyun: 'runnerd', surum: 1, yonetim_surum: 0, veri: { para: 42 } }]);
});

// Dahili FK tetikleyicileri yeni NerdHouse tablolarına ait referansları uygular.
// WordNerd'in kendi tablo ayarlarını, fonksiyonlarını, policy'lerini ve verisini karşılaştır.
async function wordnerdDurumu(db) {
  const { rows } = await db.query(`
    select
      (select jsonb_agg(to_jsonb(p) order by id) from public.profiles p) profiller,
      (select jsonb_agg(to_jsonb(f) order by follower, followee) from public.follows f) takipler,
      (select jsonb_agg(id order by id) from auth.users) kullanicilar,
      (select jsonb_agg(jsonb_build_array(oid, relname, relacl, relrowsecurity) order by oid)
         from pg_class where oid in ('public.profiles'::regclass, 'public.follows'::regclass, 'auth.users'::regclass)) tablolar,
      (select jsonb_agg(to_jsonb(p) order by policyname) from pg_policies p
         where (schemaname, tablename) in (('public', 'profiles'), ('public', 'follows'), ('auth', 'users'))) kurallar,
      (select jsonb_agg(jsonb_build_array(oid, proacl, pg_get_functiondef(oid)) order by oid)
         from pg_proc where oid in ('public.take_attempt(text,text,integer,integer)'::regprocedure,
           'auth.uid()'::regprocedure, 'public.wn_test_tetikleyici()'::regprocedure)) fonksiyonlar,
      (select jsonb_agg(pg_get_triggerdef(oid) order by oid) from pg_trigger
         where not tgisinternal and tgrelid in ('public.profiles'::regclass, 'public.follows'::regclass, 'auth.users'::regclass)) tetikleyiciler
  `);
  return rows[0];
}

test('sonuç tabloları · dört kullanıcı durumu, veri bütünlüğü ve ikinci uygulama', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);

  const [ali, veli, ayse, misafir, bilet, baskaBilet, sonuc, macSonucu, mac, baskaMac] =
    Array.from({ length: 10 }, randomUUID);
  for (const [id, ad, rol] of [
    [ali, 'ali', 'user'], [veli, 'veli', 'user'], [ayse, 'ayse', 'admin'], [misafir, 'konuk', 'guest']
  ]) {
    await db.query('insert into auth.users values ($1)', [id]);
    await db.query('insert into public.profiles (id, username, role) values ($1, $2, $3)', [id, ad, rol]);
  }
  await db.query('insert into public.follows (follower, followee) values ($1, $2)', [ali, veli]);
  await db.exec(`
    alter table public.profiles enable row level security;
    create policy "herkes okur" on public.profiles for select to anon, authenticated using (true);
    create function public.wn_test_tetikleyici() returns trigger language plpgsql
      set search_path = '' as $$ begin return new; end; $$;
    create trigger wn_test before update on public.profiles for each row execute function public.wn_test_tetikleyici();
  `);
  const wordnerd = await wordnerdDurumu(db);
  await uygula(db);
  if (!BOLUM) assert.deepEqual(await wordnerdDurumu(db), wordnerd);

  await db.exec(`
    set role service_role;
    insert into public.hn_oyun (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama) values
      ('runnerd', 'test', 'puan', 'azalan', 100, 1000, 'tekrar', true),
      ('tennisnerd', 'test', 'galibiyet', 'azalan', 1, 1000, 'iki_taraf', true);
  `);
  await db.query(`
    insert into public.hn_bilet (id, sahip, oyun, mod, tohum, son_kullanim) values
      ($1, $2, 'runnerd', 'test', 42, now() + interval '1 hour'),
      ($3, $4, 'runnerd', 'test', 11, now() + interval '1 hour')
  `, [bilet, ali, baskaBilet, veli]);
  await db.query('update public.hn_bilet set kullanildi_at = now() where id = $1', [bilet]);
  await db.query(`
    insert into public.hn_mac (id, kuran, oyun, mod) values
      ($1, $2, 'tennisnerd', 'test'), ($3, $4, 'tennisnerd', 'test')
  `, [mac, ali, baskaMac, ayse]);
  await db.query(`
    insert into public.hn_mac_taraf (mac, taraf, sahip, bildirim, bildirim_at${BOLUM ? ', oyun' : ''}) values
      ($1, 1, $2, '{"kazanan":1}', now()${TENIS}), ($1, 2, $3, '{"kazanan":1}', now()${TENIS}),
      ($4, 1, $5, null, null${TENIS})
  `, [mac, ali, veli, baskaMac, ayse]);
  await db.query("update public.hn_mac set durum = 'onayli', kazanan = 1, bitis = now() where id = $1", [mac]);
  await db.query(`
    insert into public.hn_sonuc (id, sahip, oyun, mod, bilet, mac, puan, sure_ms, dogrulama, durum) values
      ($1, $2, 'runnerd', 'test', $3, null, 50, 2000, 'tekrar', 'bekliyor'),
      ($4, $5, 'tennisnerd', 'test', null, $6, 0, 3000, 'iki_taraf', 'onayli')
  `, [sonuc, ali, bilet, macSonucu, veli, mac]);
  await db.exec('reset role');

  const tablolar = {
    hn_oyun: "(oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama) values ('runnerd', 'yeni', 'puan', 'artan', 100, 0, 'sinir')",
    hn_bilet: `(sahip, oyun, mod, tohum, son_kullanim) values ('${ali}', 'runnerd', 'test', 5, now() + interval '1 hour')`,
    hn_sonuc: `(sahip, oyun, mod, bilet, puan, sure_ms, dogrulama) values ('${veli}', 'runnerd', 'test', '${baskaBilet}', 10, 1000, 'tekrar')`,
    hn_mac: `(kuran, oyun, mod) values ('${ali}', 'tennisnerd', 'test')`,
    hn_mac_taraf: `(mac, taraf, sahip${BOLUM ? ', oyun' : ''}) values ('${baskaMac}', 2, '${ali}'${TENIS})`
  };
  const sutunlar = {
    hn_oyun: 'olcu', hn_bilet: 'tohum', hn_sonuc: 'puan', hn_mac: 'ayrinti', hn_mac_taraf: 'bildirim'
  };
  const rls = await db.query(`
    select relname, relrowsecurity from pg_class
    where relnamespace = 'public'::regnamespace and relname = any($1::text[])
  `, [Object.keys(tablolar)]);
  assert.equal(rls.rows.length, Object.keys(tablolar).length);
  assert.ok(rls.rows.every(satir => satir.relrowsecurity));

  const oku = async (tablo, secim = '*', sira = 1) =>
    (await db.query(`select ${secim} from public.${tablo} order by ${sira}`)).rows;
  async function veri() {
    const siralar = { hn_oyun: 'oyun, mod', hn_mac_taraf: 'mac, taraf' };
    return Promise.all(Object.keys(tablolar).map(tablo =>
      oku(tablo, '*', siralar[tablo] ?? 1)));
  }

  async function izinleriDene() {
    for (const id of [null, misafir, ali, veli, ayse]) {
      await db.exec(id ? 'set role authenticated' : 'set role anon');
      await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id ?? '']);
      for (const [tablo, ekleme] of Object.entries(tablolar)) {
        const sutun = sutunlar[tablo];
        for (const sql of [
          `insert into public.${tablo} ${ekleme}`,
          `update public.${tablo} set ${sutun} = ${sutun}`,
          `delete from public.${tablo}`
        ]) {
          await assert.rejects(db.exec(sql), { code: '42501' }, `${id ?? 'anon'}: ${sql}`);
        }
      }
      const oyunlar = await oku('hn_oyun', 'oyun, mod', 'oyun, mod');
      assert.deepEqual(oyunlar.filter(o => o.oyun === 'tennisnerd').map(o => o.mod),
        ['masa-bot', 'masa-mac', 'tenis-bot', 'tenis-mac', 'test']);
      assert.deepEqual(oyunlar.map(o => o.oyun), [...Array(4).fill('ballnerd'), 'blocknerd', 'blocknerd', 'candynerd', 'candynerd',
        'chessnerd', 'chessnerd', ...Array(5).fill('fastnerd'), 'fightnerd', 'fightnerd', ...Array(18).fill('noworrynerd'),
        'runnerd', 'runnerd', 'runnerd', ...Array(5).fill('tennisnerd')]);
      if (!id) {
        for (const tablo of Object.keys(tablolar).filter(ad => ad !== 'hn_oyun')) {
          await assert.rejects(oku(tablo), { code: '42501' });
        }
        continue;
      }

      assert.deepEqual(await oku('hn_bilet', 'id'), id === ali ? [{ id: bilet }] : id === veli ? [{ id: baskaBilet }] : []);
      assert.deepEqual(await oku('hn_sonuc', 'id'), id === ali ? [{ id: sonuc }] : id === veli ? [{ id: macSonucu }] : []);
      const maclar = id === ali || id === veli ? [{ id: mac }] : id === ayse ? [{ id: baskaMac }] : [];
      assert.deepEqual(await oku('hn_mac', 'id'), maclar);
      assert.deepEqual(await oku('hn_mac_taraf', 'sahip'), id === misafir ? [] : [{ sahip: id }]);
    }
    await db.exec('reset role');
  }

  const ilkVeri = await veri();
  await izinleriDene();
  await uygula(db);
  assert.deepEqual(await veri(), ilkVeri);
  if (!BOLUM) assert.deepEqual(await wordnerdDurumu(db), wordnerd);
  await izinleriDene();

  // Daha önce veri sahibi olan bir profil misafire dönerse veriler gizlenir.
  await db.query("update public.profiles set role = 'guest' where id = $1", [ali]);
  await db.exec('set role authenticated');
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [ali]);
  for (const tablo of ['hn_bilet', 'hn_sonuc', 'hn_mac', 'hn_mac_taraf']) {
    assert.deepEqual(await oku(tablo), []);
  }
  await db.exec('reset role');
  await db.query("update public.profiles set role = 'user' where id = $1", [ali]);

  await assert.rejects(db.query(`
    insert into public.hn_sonuc (sahip, oyun, mod, bilet, puan, sure_ms, dogrulama)
    values ($1, 'runnerd', 'test', $2, 10, 1000, 'tekrar')
  `, [ali, baskaBilet]), { code: '23503' });
  await assert.rejects(db.query(`
    insert into public.hn_mac_taraf (mac, taraf, sahip${BOLUM ? ', oyun' : ''}) values ($1, 2, $2${TENIS})
  `, [baskaMac, ayse]), { code: '23505' });
  await assert.rejects(db.query(`
    insert into public.hn_sonuc (sahip, oyun, mod, bilet, puan, sure_ms, dogrulama)
    values ($1, 'runnerd', 'test', $2, 10, 1000, 'tekrar')
  `, [ali, bilet]), { code: '23505' });

  // Maçı kuran silinince rakibin tarafı, maçı ve sonucu kalır.
  await db.exec('begin');
  await db.query('delete from auth.users where id = $1', [ali]);
  assert.deepEqual(await oku('hn_sonuc', 'id'), [{ id: macSonucu }]);
  assert.deepEqual(await db.query('select kuran from public.hn_mac where id = $1', [mac]).then(r => r.rows), [{ kuran: null }]);
  await db.exec('set local role authenticated');
  await db.query("select set_config('request.jwt.claim.sub', $1, true)", [veli]);
  assert.deepEqual(await oku('hn_mac', 'id'), [{ id: mac }]);
  await db.exec('rollback');

  // Hiç rakibi olmayan maç, kurucusuyla birlikte silinir.
  const bosMac = randomUUID();
  await db.query("insert into public.hn_mac (id, kuran, oyun, mod) values ($1, $2, 'tennisnerd', 'test')", [bosMac, ali]);

  await db.query('delete from auth.users where id = $1', [veli]);
  assert.deepEqual(await oku('hn_sonuc', 'id'), [{ id: sonuc }]);
  assert.deepEqual(await oku('hn_bilet', 'id'), [{ id: bilet }]);
  assert.deepEqual(await oku('hn_mac_taraf', 'sahip'), [{ sahip: ali }, { sahip: ayse }]
    .sort((a, b) => a.sahip.localeCompare(b.sahip)));
  await db.query('delete from auth.users where id = $1', [ali]);
  assert.deepEqual(await oku('hn_sonuc'), []);
  assert.deepEqual(await oku('hn_bilet'), []);
  assert.deepEqual(await oku('hn_mac', 'id'), [{ id: baskaMac }]);
  assert.deepEqual(await oku('hn_mac_taraf', 'sahip'), [{ sahip: ayse }]);
});

test('hn_basla ve hn_bitir · bilet, sınırlar, hız sınırı ve yetkiler', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);

  const [ali, veli, misafir] = Array.from({ length: 3 }, randomUUID);
  for (const [id, ad, rol] of [[ali, 'ali', 'user'], [veli, 'veli', 'admin'], [misafir, 'konuk', 'guest']]) {
    await db.query('insert into auth.users values ($1)', [id]);
    await db.query('insert into public.profiles (id, username, role) values ($1, $2, $3)', [id, ad, rol]);
  }
  await db.exec(`
    insert into public.hn_oyun (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, puan_hizi, ayrinti_sinir) values
      ('fightnerd', 'test', 'puan', 'azalan', 1000, 5000, 'sinir', 10, 4096),
      ('runnerd', 'test', 'puan', 'azalan', 1000, 5000, 'tekrar', null, 20000),
      ('tennisnerd', 'test', 'galibiyet', 'azalan', 1, 0, 'iki_taraf', null, 4096);
  `);
  await uygula(db); // ikinci uygulama mod satırlarını bozmamalı

  let kim = null;
  async function gir(id) {
    kim = id;
    await db.exec(id ? 'set role authenticated' : 'set role anon');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id ?? '']);
  }
  // Sahip gözüyle (RLS'siz) iş yapar, sonra aynı kullanıcıya döner.
  async function yonetici(sql, p) {
    await db.exec('reset role');
    const r = (await db.query(sql, p)).rows;
    await gir(kim);
    return r;
  }
  const sayacSil = () => yonetici('delete from private.attempts');
  const tek = async (sql, p) => (await db.query(sql, p)).rows[0].r;
  const basla = (oyun = 'fightnerd', mod = 'test', sahip = kim) =>
    tek('select public.hn_basla($1, $2, $3) r', [oyun, mod, sahip]);
  const bitir = (bilet, puan = 50, ayrinti = '{}') =>
    tek('select public.hn_bitir($1, $2::numeric, $3::jsonb) r', [bilet, puan === null ? null : String(puan), ayrinti]);
  const eskit = (bilet, aralik = '10 seconds') =>
    yonetici('update public.hn_bilet set baslangic = baslangic - $2::interval where id = $1', [bilet, aralik]);
  async function bilet(oyun) {
    await sayacSil();
    const b = await basla(oyun);
    assert.equal(b.ok, true);
    await eskit(b.bilet);
    return b.bilet;
  }
  const ret = error => ({ ok: false, error });
  const sonucSayisi = async () => (await yonetici('select count(*)::int n from public.hn_sonuc'))[0].n;
  const yasak = p => assert.rejects(p, { code: '42501' });
  const yok = randomUUID();

  // Girişsiz, misafir ve başkası adına.
  await gir(null);
  await yasak(basla('fightnerd', 'test', ali));
  await yasak(bitir(yok));
  await gir(misafir);
  await yasak(basla());
  await yasak(bitir(yok));
  await gir(veli);
  await yasak(basla('fightnerd', 'test', ali));
  await yasak(basla('fightnerd', 'test', null));
  await yasak(db.query("select public.take_attempt('hn_basla', 'x', 1, 60)"));

  // Bilet: tohumu sunucu üretir, 1v1 ve bilinmeyen mod bilet almaz.
  await gir(ali);
  const tohumlar = new Set();
  for (let i = 0; i < 20; i++) {
    const b = await basla();
    assert.ok(Number.isInteger(b.tohum) && b.tohum >= 0 && b.tohum <= 4294967295);
    tohumlar.add(b.tohum);
  }
  assert.equal(tohumlar.size, 20);
  for (const [oyun, mod] of [['tennisnerd', 'test'], ['fightnerd', 'yok'], ['wordnerd', 'test'], [null, null]]) {
    assert.deepEqual(await basla(oyun, mod), ret('err_bad_request'));
  }

  // Biletsiz ve başkasının bileti. Başkasının denemesi sahibinin biletini harcamaz.
  assert.deepEqual(await bitir(null), ret('err_bilet'));
  assert.deepEqual(await bitir(yok), ret('err_bilet'));
  const alininki = await bilet('fightnerd');
  await gir(veli);
  assert.deepEqual(await bitir(alininki), ret('err_bilet'));
  await gir(ali);
  assert.equal(await sonucSayisi(), 0);

  // Geçerli sonuç, süreyi sunucu ölçer; ikinci kullanım reddedilir.
  const r = await bitir(alininki, '50.500', '{"sayfa":3,"silah":"kalem"}');
  assert.equal(r.ok, true);
  assert.equal(r.durum, 'onayli');
  assert.ok(r.sure_ms >= 10000 && r.sure_ms < 60000);
  assert.deepEqual(await bitir(alininki), ret('err_bilet'));
  assert.deepEqual(
    await yonetici('select sahip, oyun, mod, puan::text puan, sure_ms::int sure, ayrinti, durum, dogrulama from public.hn_sonuc'),
    [{ sahip: ali, oyun: 'fightnerd', mod: 'test', puan: '50.5', sure: r.sure_ms,
      ayrinti: { sayfa: 3, silah: 'kalem' }, durum: 'onayli', dogrulama: 'sinir' }]);

  // "tekrar" doğrulanmayı bekler ve büyük girdi kaydı taşıyabilir.
  const t2 = await bitir(await bilet('runnerd'), 900, JSON.stringify({ girdi: 'a'.repeat(15000) }));
  assert.equal(t2.durum, 'bekliyor');

  // Süresi geçmiş bilet.
  const eski = await bilet('fightnerd');
  await yonetici("update public.hn_bilet set baslangic = now() - interval '2 days', son_kullanim = now() - interval '1 day' where id = $1", [eski]);
  assert.deepEqual(await bitir(eski), ret('err_bilet'));

  // Reddedilen her sonuç bileti harcar ve satır bırakmaz.
  const once = await sonucSayisi();
  const retler = [
    ...[1001, 'NaN', 'Infinity', '-Infinity', -1, '1e1000', '99999999999999999999', 1.0001, null]
      .map(puan => ['err_score', puan, '{}']),
    ['err_too_fast', 500, '{}'], // 10 saniyede en çok 100 puan
    ...[null, '[]', '1', '"x"', 'null', '{"Ad":1}', '{"a b":1}',
      JSON.stringify(Object.fromEntries(Array.from({ length: 33 }, (_, i) => ['a' + i, 1]))),
      JSON.stringify({ x: 'ü'.repeat(2048) })].map(a => ['err_detail', 50, a])
  ];
  for (const [error, puan, ayrinti] of retler) {
    const b = await bilet('fightnerd');
    assert.deepEqual(await bitir(b, puan, ayrinti), ret(error), `${puan} ${ayrinti?.slice(0, 30)}`);
    assert.deepEqual(await bitir(b), ret('err_bilet'));
  }
  // En az süreden önce biten oyun.
  await sayacSil();
  const hizli = (await basla()).bilet;
  assert.deepEqual(await bitir(hizli, 0), ret('err_too_fast'));
  assert.deepEqual(await bitir(hizli, 0), ret('err_bilet'));
  assert.equal(await sonucSayisi(), once);
  // Sınır değerleri kabul edilir: 100 saniyede tam tavan, sıfır puan.
  const tam = await bilet('fightnerd');
  await eskit(tam, '90 seconds');
  assert.equal((await bitir(tam, 1000)).ok, true);
  assert.equal((await bitir(await bilet('fightnerd'), 0)).ok, true);

  // Dakikada 30 bilet; başka üyenin sayacı ayrı.
  await sayacSil();
  const biletler = [];
  for (let i = 0; i < 30; i++) biletler.push((await basla()).bilet);
  assert.ok(biletler.every(Boolean));
  assert.deepEqual(await basla(), ret('err_rate_limit'));
  await gir(veli);
  assert.equal((await basla()).ok, true);
  await gir(ali);
  // Günde 1000 bilet.
  await sayacSil();
  await yonetici(`insert into private.attempts (kind, key, at)
    select 'hn_basla_gun', $1, now() - interval '1 hour' from generate_series(1, 1000)`, [ali]);
  assert.deepEqual(await basla(), ret('err_rate_limit'));

  // Dakikada 30 bildirim; sınıra takılan bilet harcanmaz.
  await sayacSil();
  for (let i = 0; i < 30; i++) assert.deepEqual(await bitir(yok), ret('err_bilet'));
  const son = biletler[0];
  await eskit(son);
  assert.deepEqual(await bitir(son), ret('err_rate_limit'));
  await sayacSil();
  assert.equal((await bitir(son)).ok, true);
});

test('hn_mac_ac, hn_mac_katil, hn_mac_bildir · iki taraf, uyuşmazlık, tek taraf ve yetkiler', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);

  const [ali, veli, ayse, misafir] = Array.from({ length: 4 }, randomUUID);
  for (const [id, ad, rol] of [[ali, 'ali', 'user'], [veli, 'veli', 'user'], [ayse, 'ayse', 'admin'], [misafir, 'konuk', 'guest']]) {
    await db.query('insert into auth.users values ($1)', [id]);
    await db.query('insert into public.profiles (id, username, role) values ($1, $2, $3)', [id, ad, rol]);
  }
  await db.exec(`
    insert into public.hn_oyun (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama) values
      ('tennisnerd', 'test', 'galibiyet', 'azalan', 1, 5000, 'iki_taraf', true),
      ('runnerd', 'test', 'puan', 'azalan', 100, 0, 'sinir', true);
  `);
  await uygula(db);

  let kim = null;
  async function gir(id) {
    kim = id;
    await db.exec(id ? 'set role authenticated' : 'set role anon');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id ?? '']);
  }
  async function yonetici(sql, p) {
    await db.exec('reset role');
    const r = (await db.query(sql, p)).rows;
    await gir(kim);
    return r;
  }
  const sayacSil = () => yonetici('delete from private.attempts');
  const tek = async (sql, p) => (await db.query(sql, p)).rows[0].r;
  const ac = (oyun = 'tennisnerd', mod = 'test', sahip = kim) =>
    tek('select public.hn_mac_ac($1, $2, $3) r', [oyun, mod, sahip]);
  const katil = (mac, sahip = kim) => tek('select public.hn_mac_katil($1, $2) r', [mac, sahip]);
  const bildir = (mac, kazanan = 1, ayrinti = '{"skor":"6-4"}', sahip = kim) =>
    tek('select public.hn_mac_bildir($1, $2, $3, $4::jsonb) r', [mac, sahip, kazanan, ayrinti]);
  const olarak = async (id, is) => { await gir(id); return is(); };
  // Maçın bütün zamanlarını geriye alır.
  const eskit = async (mac, aralik = '10 seconds') => {
    await yonetici(`update public.hn_mac set baslangic = baslangic - $2::interval,
      katilim_at = katilim_at - $2::interval where id = $1`, [mac, aralik]);
    await yonetici('update public.hn_mac_taraf set bildirim_at = bildirim_at - $2::interval where mac = $1', [mac, aralik]);
  };
  async function hazirMac() {
    await sayacSil();
    const { mac } = await olarak(ali, () => ac());
    assert.equal((await olarak(veli, () => katil(mac))).ok, true);
    await eskit(mac);
    await gir(ali);
    return mac;
  }
  const durum = async mac => (await yonetici('select durum, kazanan, ayrinti, bitis is not null bitti from public.hn_mac where id = $1', [mac]))[0];
  const sonuclar = mac => yonetici(`select sahip, puan::text puan, sure_ms::int sure, ayrinti, durum, dogrulama
    from public.hn_sonuc where mac = $1 order by puan desc, sahip`, [mac]);
  const ret = error => ({ ok: false, error });
  const yasak = p => assert.rejects(p, { code: '42501' });
  const yok = randomUUID();

  // Girişsiz, misafir, başkası adına ve iç fonksiyon.
  await gir(null);
  await yasak(ac('tennisnerd', 'test', ali));
  await yasak(katil(yok, ali));
  await yasak(bildir(yok, 1, '{}', ali));
  await gir(misafir);
  await yasak(ac());
  await yasak(katil(yok));
  await yasak(bildir(yok));
  await gir(veli);
  await yasak(ac('tennisnerd', 'test', ali));
  await yasak(katil(yok, ali));

  const satranc = await olarak(ali, () => ac('chessnerd', 'canli'));
  assert.equal(satranc.ok, true);
  assert.equal((await olarak(veli, () => katil(satranc.mac))).ok, true);
  const satrancAyrinti = JSON.stringify({ ev_renk: 'b', kazanan: 0, neden: 'terk', sure: '10+0',
    ac: ['Şah Piyonu', 'King’s Pawn'], fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1', hamleler: ['e2e4'] });
  assert.equal((await olarak(ali, () => bildir(satranc.mac, 2, satrancAyrinti))).durum, 'bekliyor');
  const gecmis = ad => tek("select public.hn_gecmis($1, 'chessnerd', 1, 20) r", [ad]);
  assert.equal((await olarak(null, () => gecmis('ali'))).toplam, 0);
  assert.equal((await olarak(veli, () => bildir(satranc.mac, 2, satrancAyrinti))).durum, 'onayli');
  assert.equal((await olarak(veli, () => bildir(satranc.mac, 2, satrancAyrinti))).durum, 'onayli');
  const [satir] = (await olarak(null, () => gecmis('veli'))).satirlar;
  assert.equal(satir.sonuc, 'kazandi');
  assert.equal(satir.rakip.ad, 'ali');
  assert.deepEqual(satir.ayrinti, JSON.parse(satrancAyrinti));
  assert.equal((await sonuclar(satranc.mac)).length, 2);

  for (const spor of ['tenis', 'masa']) {
    const mod = `${spor}-mac`;
    const { mac } = await olarak(ali, () => ac('tennisnerd', mod));
    assert.equal((await olarak(veli, () => katil(mac))).mod, mod);
    const sayilar = { as: 1, cift: 0, kazandiran: 3, hata: 2, mukemmel: 4, hiz: 96 };
    const ayrinti = { tur: 'canli', spor, bicim: 'hizli', adlar: ['ali', 'veli'], kazanan: 1, setler: [[3, 7]], skor: '3–7',
      taraflar: [sayilar, { ...sayilar, as: 2 }], ralli: 11, sure_ms: 81000 };
    const veri = JSON.stringify(ayrinti);
    assert.equal((await olarak(ali, () => bildir(mac, 2, veri))).durum, 'bekliyor');
    assert.equal((await olarak(veli, () => bildir(mac, 2, veri))).durum, 'onayli');
    assert.deepEqual((await sonuclar(mac)).map(k => [k.sahip, k.puan, k.dogrulama, k.ayrinti]),
      [[veli, '1', 'iki_taraf', ayrinti], [ali, '0', 'iki_taraf', ayrinti]]);
    const gecmis = await olarak(null, () => tek("select public.hn_gecmis($1, 'tennisnerd', 1, 20) r", ['veli']));
    assert.deepEqual(gecmis.satirlar[0].ayrinti, ayrinti);
    const liste = (m = mod) => olarak(null, () => tek("select public.hn_siralama('tennisnerd',$1) r", [m]));
    const ozet = y => y.satirlar.map(s => [s.ad.toLowerCase(), s.puan, s.ayrinti.mac_sayisi]);
    for (const i of [1, 2, 3]) {
      const { mac: id } = await olarak(veli, () => ac('tennisnerd', mod));
      await olarak(ali, () => katil(id));
      await olarak(ali, () => bildir(id, 2, veri));
      assert.equal((await liste()).satirlar[0].ayrinti.mac_sayisi, i);
      await olarak(veli, () => bildir(id, 2, veri));
    }
    assert.deepEqual(ozet(await liste()), [['ali', 2, 3], ['veli', 1, 3]]);
    assert.equal((await tek("select public.hn_gecmis('ali','tennisnerd',1,50) r")).satirlar.filter(s => s.mod === mod).length, 4);
    await yonetici("update public.hn_sonuc set bitis = bitis - interval '1 day' where mac = $1", [mac]);
    assert.deepEqual(ozet(await liste()), [['ali', 3, 4], ['veli', 1, 4]]);
    const bot = spor + '-bot';
    await gir(ali);
    for (const puan of [1, 0]) {
      const b = await tek("select public.hn_basla('tennisnerd',$1,$2) r", [bot, ali]);
      assert.equal((await tek('select public.hn_bitir($1,$2,$3) r', [b.bilet, puan, veri])).ok, true);
    }
    assert.deepEqual(ozet(await liste(bot)), [['ali', 1, 2]]);
  }
  await sayacSil();
  for (const oyun of [8, 9]) {
    const mod = `canli-${oyun}`;
    const { mac } = await olarak(ali, () => ac('ballnerd', mod));
    assert.equal((await olarak(veli, () => katil(mac))).mod, mod);
    const ayrinti = { tur: 'canli', oyun, adlar: ['ali', 'veli'], kazanan: 1,
      neden: oyun === 8 ? 'sekizfaul' : 'dokuz', sure_ms: 54000, eksik_sure: false,
      taraflar: [{ vurus: 1, faul: 1, sokus: 0, toplar: [], cepler: oyun === 8 ? [8] : [] },
        { vurus: 1, faul: 0, sokus: 2, toplar: [2, 1], cepler: [2, 1] }] };
    const veri = JSON.stringify(ayrinti);
    assert.equal((await olarak(ali, () => bildir(mac, 2, veri))).durum, 'bekliyor');
    assert.deepEqual(await sonuclar(mac), []);
    assert.equal((await olarak(veli, () => bildir(mac, 2, veri))).durum, 'onayli');
    assert.equal((await olarak(veli, () => bildir(mac, 2, veri))).durum, 'onayli');
    const kayitlar = await sonuclar(mac);
    assert.deepEqual(kayitlar.map(k => [k.sahip, k.puan, k.dogrulama, k.ayrinti]),
      [[veli, '1', 'iki_taraf', ayrinti], [ali, '0', 'iki_taraf', ayrinti]]);
  }
  await sayacSil();
  await gir(veli);
  await yasak(bildir(yok, 1, '{}', ali));
  await yasak(ac('tennisnerd', 'test', null));
  await yasak(db.query('select hn.mac_kapat($1)', [veli]));

  // Açma: yalnız 1v1 modu, her maça ayrı rastgele kod.
  await gir(ali);
  for (const [oyun, mod] of [['runnerd', 'test'], ['tennisnerd', 'yok'], [null, null]]) {
    assert.deepEqual(await ac(oyun, mod), ret('err_bad_request'));
  }
  const acilan = await ac();
  assert.equal(acilan.ok, true);
  assert.equal(acilan.taraf, 1);
  assert.match(acilan.mac, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.notEqual((await ac()).mac, acilan.mac);

  // Kendine karşı maç yok; rakipsiz maça bildirim yok; ikinci rakip yok.
  const { mac } = acilan;
  assert.deepEqual(await katil(mac), ret('err_kendi'));
  assert.deepEqual(await katil(yok), ret('err_mac'));
  assert.deepEqual(await bildir(mac), ret('err_rakip'));
  await gir(veli);
  const katilim = { ok: true, mac, taraf: 2, oyun: 'tennisnerd', mod: 'test' };
  assert.deepEqual(await katil(mac), katilim);
  assert.deepEqual(await katil(mac), katilim); // yeniden gönderim
  await gir(ayse);
  assert.deepEqual(await katil(mac), ret('err_dolu'));
  await gir(ali);
  assert.deepEqual(await katil(mac), ret('err_kendi'));
  assert.equal((await yonetici('select count(*)::int n from public.hn_mac_taraf where mac = $1', [mac]))[0].n, 2);

  // En az süreden önce bildirim kaydedilmez, sonra yeniden gönderilebilir.
  assert.deepEqual(await bildir(mac), ret('err_too_fast'));
  await eskit(mac);

  // Üçüncü kişinin bildirimi.
  await gir(ayse);
  assert.deepEqual(await bildir(mac), ret('err_mac'));
  assert.deepEqual(await bildir(yok), ret('err_mac'));

  // Bozuk bildirim kaydedilmez.
  await gir(ali);
  for (const kazanan of [null, -1, 3]) assert.deepEqual(await bildir(mac, kazanan), ret('err_bad_request'));
  for (const ayrinti of [null, '[]', '1', '{"Ad":1}', JSON.stringify({ x: 'ü'.repeat(2048) }),
    JSON.stringify(Object.fromEntries(Array.from({ length: 33 }, (_, i) => ['a' + i, 1])))]) {
    assert.deepEqual(await bildir(mac, 1, ayrinti), ret('err_detail'));
  }

  // Tek bildirim sonuç doğurmaz; değiştirilemez; aynısı yinelenebilir.
  const bekliyor = { ok: true, durum: 'bekliyor', taraf: 1 };
  assert.deepEqual(await bildir(mac, 1, '{"skor":"6-4","set":1}'), bekliyor);
  assert.deepEqual(await bildir(mac, 2, '{"skor":"6-4","set":1}'), ret('err_degisti'));
  assert.deepEqual(await bildir(mac, 1, '{"skor":"6-0","set":1}'), ret('err_degisti'));
  assert.deepEqual(await bildir(mac, 1, '{"set":1,"skor":"6-4"}'), bekliyor);
  assert.deepEqual(await sonuclar(mac), []);
  await gir(veli); // rakibin ham bildirimi görünmez
  assert.deepEqual((await db.query('select sahip, bildirim from public.hn_mac_taraf where mac = $1', [mac])).rows,
    [{ sahip: veli, bildirim: null }]);

  // Uyuşunca kesinleşir (alan sırası önemsiz).
  assert.deepEqual(await bildir(mac, 1, '{"set":1,"skor":"6-4"}'), { ok: true, durum: 'onayli', taraf: 2 });
  assert.deepEqual(await durum(mac), { durum: 'onayli', kazanan: 1, ayrinti: { set: 1, skor: '6-4' }, bitti: true });
  const iki = await sonuclar(mac);
  assert.deepEqual(iki.map(s => [s.sahip, s.puan, s.durum, s.dogrulama]),
    [[ali, '1', 'onayli', 'iki_taraf'], [veli, '0', 'onayli', 'iki_taraf']]);
  assert.ok(iki.every(s => s.sure >= 9000 && s.sure < 60000));
  assert.deepEqual(await bildir(mac, 2), ret('err_degisti'));
  assert.deepEqual(await bildir(mac, 1, '{"set":1,"skor":"6-4"}'), { ok: true, durum: 'onayli', taraf: 2 });
  assert.equal((await sonuclar(mac)).length, 2);
  await gir(ayse);
  assert.deepEqual(await katil(mac), ret('err_dolu'));

  // Beraberlik.
  const berabere = await hazirMac();
  await bildir(berabere, 0, '{}');
  await olarak(veli, () => bildir(berabere, 0, '{}'));
  assert.equal((await durum(berabere)).kazanan, null);
  assert.deepEqual((await sonuclar(berabere)).map(s => s.puan), ['0.5', '0.5']);

  // Uyuşmazlık: kazananda ya da ayrıntıda. Sonuç satırı yok, sonradan düzeltilemez.
  for (const [kazanan, ayrinti] of [[2, '{"skor":"6-4"}'], [1, '{"skor":"6-3"}']]) {
    const m = await hazirMac();
    await bildir(m);
    assert.deepEqual(await olarak(veli, () => bildir(m, kazanan, ayrinti)), { ok: true, durum: 'anlasmazlik', taraf: 2 });
    assert.deepEqual(await bildir(m), ret('err_degisti'));
    assert.deepEqual(await durum(m), { durum: 'anlasmazlik', kazanan: null, ayrinti: {}, bitti: true });
    assert.deepEqual(await sonuclar(m), []);
  }

  // Aynı anda iki bildirim. PGlite tek bağlantılıdır, istekler sıraya girer: burada yalnız
  // sonucun bir kez yazıldığı denenir. Gerçek eşzamanlılıkta sırayı satır kilidi verir.
  const es = await hazirMac();
  await db.exec('reset role');
  const cagir = (uye) => db.transaction(async tx => {
    await tx.exec('set local role authenticated');
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [uye]);
    return (await tx.query(`select public.hn_mac_bildir($1, $2, 1, '{}') r`, [es, uye])).rows[0].r;
  });
  const yanitlar = await Promise.all([cagir(ali), cagir(veli)]);
  assert.deepEqual(yanitlar.map(y => y.durum).sort(), ['bekliyor', 'onayli']);
  await gir(ali);
  assert.equal((await sonuclar(es)).length, 2);

  // Tek taraflı: süre dolmadan bekler; dolunca geç gelen bildirim kabul edilmez.
  const tekli = await hazirMac();
  await bildir(tekli);
  await eskit(tekli, '14 minutes');
  assert.deepEqual(await bildir(tekli), bekliyor);
  await eskit(tekli, '2 minutes');
  assert.deepEqual(await olarak(veli, () => bildir(tekli)), { ok: false, error: 'err_sure', durum: 'tek_tarafli' });
  assert.deepEqual(await olarak(ali, () => bildir(tekli)), { ok: true, durum: 'tek_tarafli', taraf: 1 });
  assert.deepEqual(await durum(tekli), { durum: 'tek_tarafli', kazanan: null, ayrinti: {}, bitti: true });
  assert.deepEqual(await sonuclar(tekli), []);

  // Rakip hiç dönmezse üyenin sonraki maç çağrısı kapatır; başkasının çağrısı dokunmaz.
  const unutulan = await hazirMac();
  await bildir(unutulan);
  await eskit(unutulan, '20 minutes');
  await gir(ayse);
  await ac();
  assert.equal((await durum(unutulan)).durum, 'bekliyor');
  await gir(veli);
  await ac();
  assert.equal((await durum(unutulan)).durum, 'tek_tarafli');

  // Katılım bir saatte, ilk bildirim bir günde biter.
  await sayacSil();
  await gir(ali);
  const gec = (await ac()).mac;
  await eskit(gec, '61 minutes');
  assert.deepEqual(await olarak(veli, () => katil(gec)), ret('err_sure'));
  const bayat = await hazirMac();
  await eskit(bayat, '25 hours');
  assert.deepEqual(await bildir(bayat), ret('err_sure'));

  // Rakibin hesabı silinince yeri dolmaz, kalanın tek bildirimi sonuç doğurmaz.
  const giden = await hazirMac();
  await db.exec('begin');
  await db.exec('reset role');
  await db.query('delete from auth.users where id = $1', [veli]);
  await gir(ayse);
  assert.deepEqual(await katil(giden), ret('err_dolu'));
  assert.deepEqual(await olarak(ali, () => bildir(giden)), ret('err_rakip'));
  await db.exec('rollback');

  // Hız sınırları.
  await gir(ali);
  await sayacSil();
  for (let i = 0; i < 10; i++) assert.equal((await ac()).ok, true);
  assert.deepEqual(await ac(), ret('err_rate_limit'));
  await sayacSil();
  for (let i = 0; i < 30; i++) assert.deepEqual(await katil(yok), ret('err_mac'));
  assert.deepEqual(await katil(yok), ret('err_rate_limit'));
  for (let i = 0; i < 30; i++) assert.deepEqual(await bildir(yok), ret('err_mac'));
  assert.deepEqual(await bildir(yok), ret('err_rate_limit'));
});

async function okumaZemini(t, secenek) {
  const db = new PGlite(secenek);
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  const uye = async (ad, rol = 'user') => {
    const id = randomUUID();
    await db.query('insert into auth.users values ($1)', [id]);
    await db.query('insert into public.profiles (id, username, role) values ($1, $2, $3)', [id, ad, rol]);
    return id;
  };
  const gir = async id => {
    await db.exec(id ? 'set role authenticated' : 'set role anon');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id ?? '']);
  };
  const tek = async (sql, p, s) => (await db.query(sql, p, s)).rows[0].r;
  const siralama = ({ oyun = 'runnerd', mod = 'test', donem = 'tum', kapsam = 'herkes', sayfa = 1, boyut = 50 } = {}, s) =>
    tek('select public.hn_siralama($1, $2, $3, $4, $5, $6) r', [oyun, mod, donem, kapsam, sayfa, boyut], s);
  const profil = ad => tek('select public.hn_profil($1) r', [ad]);
  const gecmis = (ad, oyun = null, sayfa = 1, boyut = 20) =>
    tek('select public.hn_gecmis($1, $2, $3, $4) r', [ad, oyun, sayfa, boyut]);
  // Biletli sonuç, sahip gözüyle doğrudan yazılır. "once": kaç saniye önce bittiği.
  const sonuc = async (sahip, puan, { oyun = 'runnerd', mod = 'test', once = 100, durum = 'onayli', ayrinti = {} } = {}) => {
    const { rows: [b] } = await db.query(`insert into public.hn_bilet (sahip, oyun, mod, tohum, baslangic, son_kullanim)
      values ($1, $2, $3, 1, now() - interval '400 days', now() + interval '1 day') returning id`, [sahip, oyun, mod]);
    const dogrulama = 'sinir';
    await db.query(`insert into public.hn_sonuc (sahip, oyun, mod, bilet, puan, sure_ms, bitis, ayrinti, dogrulama, durum)
      values ($1, $2, $3, $4, $5, 1000, now() - $6 * interval '1 second', $7::jsonb, $8, $9)`,
      [sahip, oyun, mod, b.id, puan, once, JSON.stringify(ayrinti), dogrulama, durum]);
  };
  return { db, uye, gir, tek, siralama, profil, gecmis, sonuc };
}
const adlar = y => y.satirlar.map(s => s.ad);

test('okuma RPC\'leri · yön, eşitlik, dönem, takip, sayfa, ayrıntı, profil ve geçmiş', async t => {
  const { db, uye, gir, siralama, profil, gecmis, sonuc, tek } = await okumaZemini(t);
  const ali = await uye('Ali'), veli = await uye('veli'), ayse = await uye('ayse', 'admin'),
    can = await uye('cans'), misafir = await uye('konuk', 'guest');
  await db.exec(`
    insert into public.hn_oyun (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama, goster, birlesim) values
      ('runnerd', 'test', 'puan', 'azalan', 100000, 0, 'sinir', true, '{seviye}', 'en_iyi'),
      ('blocknerd', 'test', 'hamle', 'artan', 100000, 0, 'sinir', true, '{}', 'en_iyi'),
      ('tennisnerd', 'test', 'galibiyet', 'azalan', 1, 0, 'iki_taraf', true, '{skor}', 'en_iyi'),
      ('tennisnerd', 'bot', 'galibiyet', 'azalan', 1, 0, 'sinir', true, '{}', 'galibiyet'),
      ('fightnerd', 'gizli', 'puan', 'azalan', 100, 0, 'sinir', false, '{}', 'en_iyi');
  `);
  await uygula(db); // ikinci uygulama mod satırlarını bozmamalı

  await sonuc(ali, 50, { once: 300, ayrinti: { seviye: 3, sir: 'x' } });
  await sonuc(ali, 40);
  await sonuc(veli, 50, { once: 500, ayrinti: { seviye: 2, sir: 'y' } }); // Ali ile eşit, daha önce yaptı
  await sonuc(ayse, 70, { once: 400 * 86400 }); // eski dönem
  await sonuc(can, 10);
  await sonuc(misafir, 999);
  await sonuc(can, 999, { durum: 'bekliyor' });
  await sonuc(can, 998, { durum: 'reddedildi' });
  for (const [kim, puan, once] of [[ali, 30, 100], [ali, 20, 90], [veli, 20, 200], [ayse, 25, 100]]) {
    await sonuc(kim, puan, { oyun: 'blocknerd', once });
  }
  for (const [kim, puan, once] of [[ali, 1, 300], [ali, 1, 100], [veli, 1, 500], [veli, 1, 200], [ayse, 1, 50], [can, 0, 10], [can, 0.5, 9]]) {
    await sonuc(kim, puan, { oyun: 'tennisnerd', mod: 'bot', once });
  }
  await db.query('insert into public.follows values ($1, $2), ($1, $3), ($4, $1)', [ali, can, misafir, veli]);

  // Girişsiz okur; misafir, bekleyen ve reddedilen satır yok; eşitlikte önce yapan üstte.
  await gir(null);
  let y = await siralama();
  assert.deepEqual(adlar(y), ['ayse', 'veli', 'Ali', 'cans']);
  assert.deepEqual(y.satirlar.map(s => [s.sira, s.puan]), [[1, 70], [2, 50], [3, 50], [4, 10]]);
  assert.equal(y.toplam, 4);
  assert.equal(y.ben, null);
  assert.ok(y.satirlar.every(s => s.ben === false));
  // Ayrıntıdan yalnızca "goster" alanları; kimlik dönmez.
  assert.deepEqual(y.satirlar[2].ayrinti, { seviye: 3 });
  assert.deepEqual(Object.keys(y.satirlar[2]).sort(), ['ad', 'avatar', 'ayrinti', 'ben', 'dogrulama', 'puan', 'sira', 't']);
  // Artan yön: küçük üstte, eşitlikte önce yapan.
  y = await siralama({ oyun: 'blocknerd' });
  assert.deepEqual(y.satirlar.map(s => [s.ad, s.puan]), [['veli', 20], ['Ali', 20], ['ayse', 25]]);
  // Galibiyet sayısı: mağlubiyet ve beraberlik sayılmaz; eşitlikte o sayıya önce ulaşan.
  y = await siralama({ oyun: 'tennisnerd', mod: 'bot' });
  assert.deepEqual(y.satirlar.map(s => [s.ad, s.puan]), [['veli', 2], ['Ali', 2], ['ayse', 1]]);
  assert.equal(y.galibiyet, true);
  // Dönem.
  assert.deepEqual(adlar(await siralama({ donem: 'ay' })).includes('ayse'), false);
  await db.exec('reset role');
  await db.query(`update public.hn_sonuc set bitis = date_trunc('day', now() at time zone 'Europe/Istanbul')
    at time zone 'Europe/Istanbul' - interval '1 second' where sahip = $1 and oyun = 'runnerd' and durum = 'onayli'`, [veli]);
  await gir(null);
  assert.equal(adlar(await siralama({ donem: 'gun' })).includes('veli'), false);
  assert.equal(adlar(await siralama()).includes('veli'), true);
  // Eski zamanı geri koy: İstanbul'da 00:00-00:05 arasında "dün", Ali'nin sonucundan sonraya düşer ve eşitlik sırası döner.
  await db.exec('reset role');
  await db.query(`update public.hn_sonuc set bitis = now() - interval '500 seconds'
    where sahip = $1 and oyun = 'runnerd' and durum = 'onayli'`, [veli]);

  // Sayfa sınırı ve kendi sıran.
  await gir(can);
  y = await siralama({ boyut: 2 });
  assert.deepEqual(adlar(y), ['ayse', 'veli']);
  assert.deepEqual([y.ben.ad, y.ben.sira, y.ben.ben, y.toplam], ['cans', 4, true, 4]);
  assert.deepEqual(adlar(await siralama({ boyut: 2, sayfa: 2 })), ['Ali', 'cans']);
  assert.deepEqual(adlar(await siralama({ boyut: 3, sayfa: 2 })), ['cans']);
  y = await siralama({ boyut: 2, sayfa: 3 });
  assert.deepEqual([y.satirlar, y.toplam, y.ben.sira], [[], 4, 4]);
  y = await siralama({ boyut: 0, sayfa: -5 });
  assert.deepEqual([y.boyut, y.sayfa, y.satirlar.length], [1, 1, 1]);
  y = await siralama({ boyut: 1e6, sayfa: 2147483647 });
  assert.deepEqual([y.boyut, y.sayfa, y.satirlar.length], [100, 100000, 0]);
  assert.equal((await siralama({ boyut: null, sayfa: null })).boyut, 50);

  // Takip ettiklerim: ben ve takip ettiklerim; misafir takibi görünmez, beni takip eden sayılmaz.
  await gir(ali);
  y = await siralama({ kapsam: 'takip' });
  assert.deepEqual(y.satirlar.map(s => [s.ad, s.sira]), [['Ali', 1], ['cans', 2]]);
  assert.equal(y.toplam, 2);
  for (const id of [null, misafir]) {
    await gir(id);
    await assert.rejects(siralama({ kapsam: 'takip' }), { code: '42501' });
  }

  // Bozuk istek ve sıralaması kapalı mod.
  for (const istek of [{ mod: 'yok' }, { oyun: null }, { oyun: 'fightnerd', mod: 'gizli' },
    { donem: 'yil' }, { donem: null }, { kapsam: 'x' }, { kapsam: null }]) {
    assert.deepEqual(await siralama(istek), { ok: false, error: 'err_bad_request' }, JSON.stringify(istek));
  }

  // 1v1: Ali iki maç kazanır, bir berabere; ayrıca süren ve anlaşmazlıkla biten maç.
  const mac = async (kazanan, veliKazanan = kazanan) => {
    await gir(ali);
    const { mac: id } = await tek("select public.hn_mac_ac('tennisnerd', 'test', $1) r", [ali]);
    await gir(veli);
    await tek('select public.hn_mac_katil($1, $2) r', [id, veli]);
    for (const [kim, k] of [[ali, kazanan], [veli, veliKazanan]]) {
      if (k === null) continue;
      await gir(kim);
      await tek(`select public.hn_mac_bildir($1, $2, $3, '{"skor":"6-4","sir":1}') r`, [id, kim, k]);
    }
    return id;
  };
  await mac(1); await mac(1); await mac(0);
  const anlasmaz = await mac(1, 2), suren = await mac(null);
  await gir(null);
  y = await siralama({ oyun: 'tennisnerd' });
  assert.deepEqual(y.satirlar.map(s => [s.ad, s.puan, s.dogrulama]), [['Ali', 2, 'iki_taraf']]);

  // Profil: büyük/küçük harf farksız; misafir ve bilinmeyen aynı yanıt.
  let p = await profil('ALI');
  assert.deepEqual([p.ok, p.ad, p.ben], [true, 'Ali', false]);
  assert.deepEqual(p.oyunlar.map(o => `${o.oyun}/${o.mod}`),
    ['blocknerd/test', 'runnerd/test', 'tennisnerd/bot', 'tennisnerd/test']);
  const [blok, kos, bot, tenis] = p.oyunlar;
  assert.deepEqual([blok.puan, blok.adet], [20, 2]);
  assert.deepEqual([kos.puan, kos.adet, kos.ayrinti], [50, 2, { seviye: 3 }]);
  assert.deepEqual([bot.puan, bot.maglubiyet, bot.galibiyet], [2, 0, true]);
  assert.deepEqual([tenis.puan, tenis.maglubiyet, tenis.beraberlik], [2, 0, 1]);
  for (const ad of ['konuk', 'yok', '', null]) assert.deepEqual(await profil(ad), { ok: false, error: 'err_yok' });
  for (const ad of ['konuk', 'yok', null]) assert.deepEqual(await gecmis(ad), { ok: false, error: 'err_yok' });
  await gir(misafir);
  assert.deepEqual(await profil(null), { ok: false, error: 'err_yok' });
  await gir(ali);
  assert.deepEqual([(await profil(null)).ad, (await profil('ali')).ben], ['Ali', true]);

  // Geçmiş: sahibi her durumu görür, başkası yalnızca onaylıyı.
  const kendi = await gecmis(null, null, 1, 50);
  assert.equal(kendi.toplam, 6 + 5); // 2 runnerd, 2 blocknerd, 2 bot sonucu ve 5 maç
  assert.equal(kendi.satirlar.length, kendi.toplam);
  assert.ok(kendi.satirlar.some(s => s.id === anlasmaz && s.durum === 'anlasmazlik' && s.sonuc === null));
  assert.ok(kendi.satirlar.some(s => s.id === suren && s.durum === 'bekliyor'));
  await gir(null);
  const disari = await gecmis('ali', null, 1, 50);
  assert.equal(disari.toplam, 6 + 3);
  assert.ok(disari.satirlar.every(s => s.durum === 'onayli'));
  const zaman = disari.satirlar.map(s => Date.parse(s.t));
  assert.deepEqual(zaman, [...zaman].sort((a, b) => b - a));
  const maclar = await gecmis('ali', 'tennisnerd', 1, 50);
  const m = maclar.satirlar.filter(s => s.tur === 'mac');
  assert.deepEqual(m.map(s => s.sonuc), ['berabere', 'kazandi', 'kazandi']);
  assert.deepEqual([m[0].rakip.ad, m[0].taraf, m[0].ayrinti], ['veli', 1, { skor: '6-4' }]);
  assert.equal(maclar.toplam, 5); // 2 bot sonucu + 3 maç; maçın hn_sonuc satırı yinelenmez
  assert.deepEqual((await gecmis('veli', 'tennisnerd')).satirlar.filter(s => s.tur === 'mac').map(s => s.sonuc),
    ['berabere', 'kaybetti', 'kaybetti']);
  assert.equal(JSON.stringify(disari).includes('sir'), false);
  // Sayfalar çakışmaz, birleşince bütünü verir.
  const parcalar = [];
  for (let s = 1; s <= 4; s++) parcalar.push(...(await gecmis('ali', null, s, 4)).satirlar.map(x => x.id));
  assert.deepEqual(parcalar, disari.satirlar.map(x => x.id));
  assert.equal((await gecmis('ali', null, 1, 1000)).boyut, 50);
});

test('okuma RPC\'leri · 20 bin sonuçla sorgu planı dizin kullanır', async t => {
  const { db, uye, gir, siralama, profil, gecmis } = await okumaZemini(t, { extensions: { auto_explain } });
  await db.exec(`
    insert into public.hn_oyun (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama) values
      ('runnerd', 'test', 'puan', 'azalan', 100000, 0, 'sinir', true),
      ('runnerd', 'diger', 'puan', 'azalan', 100000, 0, 'sinir', true),
      ('fastnerd', 'test', 'puan', 'azalan', 100000, 0, 'sinir', true);
    insert into auth.users select gen_random_uuid() from generate_series(1, 500);
    insert into public.profiles (id, username) select id, 'u' || row_number() over () from auth.users;
    -- 2000 sorulan modda, 17500 aynı oyunun başka modunda, 500 başka oyunda: dizinsiz tarama belli olsun.
    create temp table g as
      select gen_random_uuid() bilet, p.id sahip, case when n <= 19500 then 'runnerd' else 'fastnerd' end oyun, case when n between 2001 and 19500 then 'diger' else 'test' end mod, n
      from generate_series(1, 20000) n
      join (select id, row_number() over () - 1 sira from public.profiles) p on p.sira = n % 500;
    insert into public.hn_bilet (id, sahip, oyun, mod, tohum, son_kullanim)
      select bilet, sahip, oyun, mod, 1, now() + interval '1 day' from g;
    analyze; -- toplu yüklemede bağ denetimi istatistiksiz kalmasın
    insert into public.hn_sonuc (sahip, oyun, mod, bilet, puan, sure_ms, bitis, dogrulama, durum)
      select sahip, oyun, mod, bilet, n % 997, 1000, now() - n * interval '1 minute', 'sinir', 'onayli' from g;
    analyze;
  `);
  const { rows: [{ id: ben }] } = await db.query("select id from public.profiles where username = 'u7'");
  await db.query('insert into public.follows select $1, id from public.profiles where id <> $1 limit 5', [ben]);
  await db.exec(`load 'auto_explain';
    set auto_explain.log_min_duration = 0; set auto_explain.log_nested_statements = on;
    set auto_explain.log_level = notice;`);
  await gir(ben);
  async function plan(is) {
    const notlar = [];
    const dinle = n => notlar.push(n.message);
    await db.exec('set client_min_messages = notice');
    const yanit = await is({ onNotice: dinle });
    return { yanit, metin: notlar.join('\n') };
  }
  const tarama = BOLUM ? /Seq Scan on (runnerd\.)?sonuc/ : /Seq Scan on (public\.)?hn_sonuc/;
  // Taşınmış düzende dizin oyunun parçasındadır: runnerd.sonuc üzerinde sonuc_..._idx.
  const dizinli = BOLUM ? /(Index( Only)? Scan( Backward)? using|Bitmap Index Scan on) sonuc_\w+_idx/
    : /(Index( Only)? Scan( Backward)? using|Bitmap Index Scan on) hn_sonuc_\w+_idx/;
  for (const istek of [{}, { donem: 'gun' }, { kapsam: 'takip' }, { sayfa: 9 }]) {
    const { yanit, metin } = await plan(s => siralama(istek, s));
    assert.equal(yanit.ok, true);
    assert.match(metin, dizinli, `${JSON.stringify(istek)}\n${metin}`);
    assert.doesNotMatch(metin, tarama, JSON.stringify(istek));
  }
  const y = await siralama();
  assert.equal(y.toplam, 500);
  assert.equal(y.satirlar.length, 50);
  assert.ok(y.satirlar.every((s, i) => !i || y.satirlar[i - 1].puan > s.puan
    || y.satirlar[i - 1].puan === s.puan && y.satirlar[i - 1].t <= s.t));
  assert.ok(y.ben.sira >= 1);
  assert.equal((await profil(null)).oyunlar.length, 3);
  assert.equal((await gecmis(null)).toplam, 40);
});

const yaklasik = (a, b, pay = 0.01) => assert.ok(Math.abs(a - b) <= pay, `${a} ≠ ${b}`);

async function satrancZemini(t) {
  const { db, uye, gir, tek } = await okumaZemini(t);
  const servis = () => db.exec('set role service_role');
  const sahip = () => db.exec('reset role');
  // Biten bir oyunu hn-satranc fonksiyonu gibi (service_role) yazar.
  async function oyun(beyaz, siyah, { sure = '5+0', kazanan = 'w', neden = kazanan ? 'mat' : 'pat',
    puanli = true, hamle = 4, durum = 'bitti', once = 0 } = {}) {
    await servis();
    const bitti = durum === 'bitti';
    const { rows: [r] } = await db.query(`insert into public.hn_satranc_oyun
        (kuran, beyaz, siyah, sure, puanli, hamle_sayisi, durum, kazanan, neden, bitis)
      values ($1, $1, $2, $3, $4, $5, $6, $7, $8,
        case when $6 in ('bitti', 'iptal') then now() - $9 * interval '1 second' end) returning id`,
      [beyaz, siyah, sure, puanli, hamle, durum, bitti ? kazanan : null, bitti ? neden : null, once]);
    return r.id;
  }
  const isle = async id => { await servis(); return tek('select public.hn_satranc_rating($1) r', [id]); };
  const oku = ad => tek('select public.hn_rating_oku($1) r', [ad]);
  const ratingler = async () => {
    await sahip();
    return (await db.query(`select p.username ad, r.tur, r.puan, r.sapma, r.oynaklik, r.oyun_sayisi n,
      r.galibiyet g, r.maglubiyet m, r.beraberlik b from public.hn_rating r
      join public.profiles p on p.id = r.sahip order by 1, 2`)).rows;
  };
  return { db, uye, gir, tek, servis, sahip, oyun, isle, oku, ratingler };
}

test('Glicko-2 · makaledeki örnek ve zamanla artan sapma', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  const { rows: [y] } = await db.query(`select * from hn.glicko2(1500, 200, 0.06,
    array[1400, 1550, 1700]::float8[], array[30, 100, 300]::float8[], array[1, 0, 0]::float8[], 0.5)`);
  yaklasik(y.puan, 1464.06);
  yaklasik(y.sapma, 151.52);
  yaklasik(y.oynaklik, 0.05999, 0.00001);

  const sapma = async (s, sn) => (await db.query('select hn.sapma_zamanla($1, 0.06, $2) r', [s, sn])).rows[0].r;
  const gun = 86400;
  yaklasik(await sapma(60, 0), 60);
  yaklasik(await sapma(60, -gun), 60);
  yaklasik(await sapma(60, 365 * gun), 110, 1);
  assert.ok(await sapma(60, 30 * gun) > 60 && await sapma(60, 30 * gun) < await sapma(60, 60 * gun));
  assert.equal(await sapma(340, 3650 * gun), 350);

  // Tür sınırları ekrandaki sureAdi ile aynı.
  const eski = globalThis.document;
  globalThis.document = { documentElement: { lang: 'en' } };
  t.after(() => { globalThis.document = eski; });
  const { SURELER, sureAdi } = await import('../../oyunlar/chessnerd/assets/js/rakipler.js');
  const tur = async s => (await db.query('select hn.satranc_tur($1) r', [s])).rows[0].r;
  const ad = { Bullet: 'bullet', Blitz: 'blitz', Rapid: 'hizli', Classical: 'klasik' };
  for (const s of [...SURELER.filter(Boolean), '2+0', '3+0', '7+0', '8+0', '24+0', '25+0']) {
    assert.equal(await tur(s), ad[sureAdi(s)], s);
  }
  for (const s of ['', null, '5', '0+0', '-1+0', '5+0x', '1000+0', 'a+b']) assert.equal(await tur(s), null, String(s));
});

test('satranç rating · bir kez, iki oyuncu birden, tür ayrımı ve retler', async t => {
  const { db, uye, gir, tek, servis, sahip, oyun, isle, oku, ratingler } = await satrancZemini(t);
  const ali = await uye('ali'), veli = await uye('veli'), ayse = await uye('ayse', 'admin'),
    konuk = await uye('konuk', 'guest');

  // İlk oyun: iki yeni oyuncu (1500 / 350 / 0,06).
  const ilk = await oyun(ali, veli);
  const y = await isle(ilk);
  assert.deepEqual([y.ok, y.tekrar, y.tur, y.beyaz.once, y.siyah.once], [true, false, 'blitz', 1500, 1500]);
  yaklasik(y.beyaz.puan, 1662.31);
  yaklasik(y.siyah.puan, 1337.69);
  yaklasik(y.beyaz.sapma, 290.32);
  yaklasik(y.siyah.sapma, 290.32);
  const bir = await ratingler();
  assert.deepEqual(bir.map(r => [r.ad, r.tur, r.n, r.g, r.m, r.b]), [['ali', 'blitz', 1, 1, 0, 0], ['veli', 'blitz', 1, 0, 1, 0]]);

  // Aynı oyun ikinci kez: aynı yanıt, hiçbir şey değişmez. İşaret silinse de geçmiş korur.
  assert.deepEqual(await isle(ilk), { ...y, tekrar: true });
  await servis();
  await db.query('update public.hn_satranc_oyun set rating_at = null where id = $1', [ilk]);
  assert.deepEqual(await isle(ilk), { ...y, tekrar: true });
  assert.deepEqual(await ratingler(), bir);

  // Tür ayrımı: bullet beraberliği blitz'e dokunmaz.
  const mermi = await isle(await oyun(ali, veli, { sure: '1+0', kazanan: null }));
  assert.deepEqual([mermi.tur, mermi.beyaz.once, mermi.beyaz.puan], ['bullet', 1500, 1500]);
  assert.deepEqual((await ratingler()).filter(r => r.tur === 'blitz'), bir);
  assert.deepEqual((await ratingler()).filter(r => r.tur === 'bullet').map(r => r.b), [1, 1]);

  // Retler rating'e dokunmaz.
  const once = await ratingler();
  const ret = error => ({ ok: false, error });
  assert.deepEqual(await isle(randomUUID()), ret('err_oyun'));
  assert.deepEqual(await isle(null), ret('err_oyun'));
  for (const [secenek, hata] of [[{ durum: 'suruyor' }, 'err_bitmedi'], [{ durum: 'bekliyor' }, 'err_bitmedi'],
    [{ durum: 'iptal' }, 'err_bitmedi'], [{ puanli: false }, 'err_puansiz'],
    [{ hamle: 1, neden: 'terk' }, 'err_kisa']]) {
    assert.deepEqual(await isle(await oyun(ali, veli, secenek)), ret(hata), hata);
  }
  assert.deepEqual(await isle(await oyun(ali, konuk)), ret('err_oyuncu'));
  assert.deepEqual(await isle(await oyun(ali, null)), ret('err_oyuncu'));
  assert.deepEqual(await ratingler(), once);

  // Tutarsız oyun satırı yazılamaz.
  for (const secenek of [{ kazanan: null, neden: 'mat' }, { kazanan: 'w', neden: 'pat' }, { sure: '' }]) {
    await assert.rejects(oyun(ali, veli, secenek), e => ['23514', '23502'].includes(e.code), JSON.stringify(secenek));
  }
  await assert.rejects(oyun(ali, ali), { code: '23514' });
  assert.ok(await oyun(ali, veli, { kazanan: null, neden: 'sure' }));

  // Uzun aradan sonra oyun: hesap, büyümüş sapmayla yapılır.
  await sahip();
  await db.exec(`update public.hn_rating set sapma = 60, son_oyun_at = now() - interval '365 days' where tur = 'blitz'`);
  await gir(null);
  yaklasik((await oku('ALI')).turler.blitz.sapma, 110, 1); // yalnız okurken de büyür
  await sahip();
  const ara = await oyun(ali, veli);
  await isle(ara);
  await sahip();
  const { rows } = await db.query('select once_sapma from public.hn_rating_gecmis where oyun = $1', [ara]);
  assert.equal(rows.length, 2);
  for (const r of rows) yaklasik(r.once_sapma, 110, 1);

  // Okuma RPC'si: oynanmamış tür varsayılan, misafir ve bilinmeyen ad err_yok.
  await gir(ali);
  const kendi = await oku(null);
  assert.deepEqual([kendi.ad, kendi.ben, Object.keys(kendi.turler).sort()], ['ali', true, ['blitz', 'bullet', 'hizli', 'klasik']]);
  assert.deepEqual(kendi.turler.klasik, { puan: 1500, sapma: 350, oyun: 0, galibiyet: 0, maglubiyet: 0, beraberlik: 0 });
  assert.equal(kendi.turler.blitz.oyun, 2);
  for (const ad of ['konuk', 'yok', '']) assert.deepEqual(await oku(ad), ret('err_yok'));
});

test('satranç rating · ortak oyunculu iki oyun aynı anda biter', async t => {
  // PGlite tek bağlantılıdır, işlemler sıraya girer: burada ikincinin ilkinin üstüne
  // yazmadığı denenir. Gerçek eşzamanlılıkta sırayı rating satırlarının kilidi verir.
  const { db, uye, sahip, oyun, ratingler } = await satrancZemini(t);
  const ali = await uye('ali'), veli = await uye('veli'), ayse = await uye('ayse');
  const bir = await oyun(ali, veli), iki = await oyun(ayse, ali, { kazanan: 'b', neden: 'terk' });
  await sahip();
  const cagir = id => db.transaction(async tx => {
    await tx.exec('set local role service_role');
    return (await tx.query('select public.hn_satranc_rating($1) r', [id])).rows[0].r;
  });
  const [x, y] = await Promise.all([cagir(bir), cagir(iki)]);
  assert.equal(y.siyah.once, x.beyaz.puan);
  const son = await ratingler();
  assert.deepEqual(son.map(r => [r.ad, r.n, r.g, r.m]), [['ali', 2, 2, 0], ['ayse', 1, 0, 1], ['veli', 1, 0, 1]]);
  assert.equal(son[0].puan, y.siyah.puan);
});

test('satranç tabloları · istemci yazamaz ve rating işletemez; okuma ve hesap silme', async t => {
  const { db, uye, gir, tek, servis, sahip, oyun, isle } = await satrancZemini(t);
  const ali = await uye('ali'), veli = await uye('veli'), ayse = await uye('ayse', 'admin'),
    konuk = await uye('konuk', 'guest');
  const id = await oyun(ali, veli);
  const bekleyen = await oyun(ali, veli);
  await db.query(`insert into public.hn_satranc_hamle (oyun, no, uci, fen) values ($1, 1, 'e2e4', 'x')`, [id]);
  await assert.rejects(db.query(`insert into public.hn_satranc_hamle (oyun, no, uci, fen) values ($1, 1, 'd2d4', 'x')`, [id]),
    { code: '23505' });
  await isle(id);
  const tablolar = ['hn_satranc_oyun', 'hn_satranc_hamle', 'hn_rating', 'hn_rating_gecmis'];
  const say = async tablo => (await db.query(`select count(*)::int n from public.${tablo}`)).rows[0].n;
  const yasak = p => assert.rejects(p, { code: '42501' });
  await sahip();
  await uygula(db); // ikinci uygulama veriyi ve izinleri bozmamalı
  assert.deepEqual(await Promise.all(tablolar.map(say)), [2, 1, 2, 2]);

  const yazma = {
    hn_satranc_oyun: ['(sure) values (\'5+0\')', 'puanli = true'],
    hn_satranc_hamle: [`(oyun, no, uci, fen) values ('${id}', 2, 'e7e5', 'x')`, 'uci = uci'],
    hn_rating: [`(sahip, tur, puan) values ('${ayse}', 'blitz', 3000)`, 'puan = 3000'],
    hn_rating_gecmis: [`select * from public.hn_rating_gecmis`, 'puan = 3000'],
  };
  for (const kim of [null, konuk, ali, veli, ayse]) {
    await gir(kim);
    for (const [tablo, [ekle, degistir]] of Object.entries(yazma)) {
      await yasak(db.query(`insert into public.${tablo} ${ekle}`));
      await yasak(db.query(`update public.${tablo} set ${degistir}`));
      await yasak(db.query(`delete from public.${tablo}`));
      await yasak(db.query(`truncate ${BOLUM ? 'chessnerd' : 'public'}.${tablo} cascade`));
    }
    await yasak(db.query('select public.hn_satranc_rating($1)', [bekleyen]));
    await yasak(db.query(`select * from hn.glicko2(1500, 200, 0.06, array[1500]::float8[], array[50]::float8[], array[1]::float8[])`));
    await yasak(db.query('select hn.sapma_zamanla(60, 0.06, 1)'));
    if (!kim) {
      await yasak(say('hn_satranc_oyun'));
      await yasak(say('hn_satranc_hamle'));
    } else {
      const oyuncu = kim === ali || kim === veli;
      assert.equal(await say('hn_satranc_oyun'), oyuncu ? 2 : 0);
      assert.equal(await say('hn_satranc_hamle'), oyuncu ? 1 : 0);
    }
    assert.equal(await say('hn_rating'), 2);
    assert.equal(await say('hn_rating_gecmis'), 2);
  }
  // service_role bile rating'i yalnız RPC ile değiştirir.
  await servis();
  for (const tablo of ['hn_rating', 'hn_rating_gecmis']) {
    await yasak(db.query(`insert into public.${tablo} ${yazma[tablo][0]}`));
    await yasak(db.query(`update public.${tablo} set puan = 3000`));
    await yasak(db.query(`delete from public.${tablo}`));
  }

  // Hesap silinince rating'i gider, rakibin rating'i ve oyunu kalır.
  await sahip();
  await db.query('delete from auth.users where id = $1', [ali]);
  assert.deepEqual(await Promise.all(tablolar.map(say)), [2, 1, 1, 1]);
  assert.equal((await isle(id)).tekrar, true);
  assert.deepEqual(await isle(bekleyen), { ok: false, error: 'err_oyuncu' });
  // İki oyuncu da gidince oyunlar ve hamleleri silinir.
  await sahip();
  await db.query('delete from auth.users where id = $1', [veli]);
  assert.deepEqual(await Promise.all(tablolar.map(say)), [0, 0, 0, 0]);
});

/* ---------- hn-satranc: istekler gerçek fonksiyondan geçip PGlite'taki RPC'lere gider ---------- */

async function sunucuZemini(t) {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  await uygula(db); // yeniden çalıştırmak zarar vermez
  const kisiler = {};
  for (const ad of ['ali', 'veli', 'ayse', 'konuk']) {
    kisiler[ad] = randomUUID();
    await db.query('insert into auth.users values ($1)', [kisiler[ad]]);
    await db.query('insert into public.profiles(id,username,role) values ($1,$2,$3)', [kisiler[ad], ad, ad === 'konuk' ? 'guest' : 'user']);
  }
  await db.exec('set role service_role');
  const durum = { bozuk: new Set(), cagrilar: [] };
  const rpc = async (ad, args) => {
    durum.cagrilar.push(ad);
    if (durum.bozuk.has(ad)) throw new Error('RPC yanıtı alınamadı');
    const adlar = Object.keys(args);
    const r = await db.query(`select public.${ad}(${adlar.map((a, i) => `${a} => $${i + 1}`).join(', ')}) r`,
      adlar.map(a => (a === 'p_yeni' ? JSON.stringify(args[a]) : args[a])));
    return r.rows[0].r;
  };
  const oturum = async k => (kisiler[k.slice(7)] ? { id: kisiler[k.slice(7)] } : null);
  let zar = 0;
  const edge = satrancSunucusu({ oturum, rpc }, { rastgele: () => zar });
  const istek = (kim, govde) => edge(new Request('https://edge.test/hn-satranc', {
    method: 'POST', headers: { Authorization: 'Bearer ' + kim }, body: JSON.stringify(govde),
  }));
  const yap = async (kim, govde) => {
    const r = await istek(kim, govde);
    assert.equal(r.status, 200, JSON.stringify(govde));
    return r.json();
  };
  // Doğrudan okuma ve saati geri alma: yönetici olarak.
  const yonetici = async (sql, p) => {
    await db.exec('reset role');
    const r = await db.query(sql, p);
    await db.exec('set role service_role');
    return r.rows;
  };
  const eskit = (id, ms) => yonetici(`update public.hn_satranc_oyun set olusturma = olusturma - $2 * interval '1 ms',
    son_hamle_at = son_hamle_at - $2 * interval '1 ms' where id = $1`, [id, ms]);
  const satir = async id => (await yonetici('select * from public.hn_satranc_oyun where id = $1', [id]))[0];
  const hamleler = id => yonetici('select no, uci, fen from public.hn_satranc_hamle where oyun = $1 order by no', [id]);
  const ratingler = async id => (await yonetici('select count(*)::int n from public.hn_rating_gecmis where oyun = $1', [id]))[0].n;
  const sayacSil = () => yonetici('delete from private.attempts');
  // ali beyaz kurar, veli katılır.
  const kur = async (sure = '5+3') => {
    await sayacSil();
    const a = await yap('ali', { is: 'ac', sure, renk: 'w' });
    assert.equal(a.ok, true);
    const k = await yap('veli', { is: 'katil', oyun: a.oyun.id });
    assert.equal(k.ok, true);
    return a.oyun.id;
  };
  const oyna = async (id, liste, bas = 0) => {
    let son;
    for (let i = 0; i < liste.length; i++) {
      const no = bas + i + 1;
      if (!(i % 100)) await sayacSil();
      son = await yap(no % 2 ? 'ali' : 'veli', { is: 'hamle', oyun: id, no, uci: liste[i] });
      assert.equal(son.ok, true, `${no}. ${liste[i]} ${son.error}`);
    }
    return son;
  };
  return { db, kisiler, durum, edge, istek, yap, yonetici, eskit, satir, hamleler, ratingler, sayacSil, kur, oyna };
}

// Morphy, Opera oyunu: rok, alışlar ve mat.
const OPERA = ('e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 '
  + 'c3b5 c6b5 c4b5 b8d7 e1c1 a8d8 d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8').split(' ');

// Belirli tohumla rastgele oyun; kosul sağlanınca hamle listesini döner.
function uret(secim, kosul, sinir = 1200) {
  for (let tohum = 1; tohum < 200; tohum++) {
    const k = new Konum(), liste = [], gorulen = new Set([k.fen().split(' ')[0]]);
    let s = tohum;
    while (liste.length < sinir) {
      const adaylar = k.hamleler().filter(m => secim(k, m, gorulen));
      if (!adaylar.length) break;
      s = (Math.imul(s, 48271) >>> 0) % 2147483647 || 1;
      const m = adaylar[s % adaylar.length];
      liste.push(uci(m));
      k.yap(m);
      gorulen.add(k.fen().split(' ')[0]);
      const sonuc = k.sonuc();
      if (sonuc) { if (kosul(sonuc)) return liste; break; }
    }
  }
  throw new Error('uygun oyun bulunamadı');
}

test('hn-satranc · süreler istemcinin listesiyle aynı', async () => {
  const kaynak = await readFile(new URL('../../oyunlar/chessnerd/assets/js/rakipler.js', import.meta.url), 'utf8');
  const [, liste] = /SURELER = (\[[^\]]*\])/.exec(kaynak);
  assert.deepEqual(SURELER, JSON.parse(liste.replaceAll("'", '"')).filter(Boolean));
});

test('hn-satranc · oturum, istek biçimi, misafir ve doğrudan RPC yasağı', async t => {
  const z = await sunucuZemini(t);
  const url = 'https://edge.test/hn-satranc';
  assert.equal((await z.edge(new Request(url, { method: 'OPTIONS' }))).status, 204);
  assert.equal((await z.edge(new Request(url))).status, 405);
  assert.equal((await z.edge(new Request(url, { method: 'POST' }))).status, 401);
  assert.equal((await z.istek('yabanci', { is: 'ac', sure: '5+3', renk: 'w' })).status, 401);
  const headers = { Authorization: 'Bearer ali' };
  assert.equal((await z.edge(new Request(url, { method: 'POST', headers, body: 'x'.repeat(1025) }))).status, 413);
  assert.equal((await z.edge(new Request(url, { method: 'POST', headers, body: '{' }))).status, 400);
  const oyun = randomUUID();
  for (const govde of [null, {}, { is: 'ac', sure: '', renk: 'w' }, { is: 'ac', sure: '0+0', renk: 'w' },
    { is: 'ac', sure: '5+3', renk: 'x' }, { is: 'katil', oyun: '1' }, { is: 'bitir', oyun },
    { is: 'hamle', oyun, no: 0, uci: 'e2e4' }, { is: 'hamle', oyun, no: 1, uci: 'e4' }, { is: 'teklif', oyun, v: 1 }]) {
    assert.equal((await z.istek('ali', govde)).status, 400, JSON.stringify(govde));
  }
  assert.deepEqual(await z.yap('konuk', { is: 'ac', sure: '5+3', renk: 'w' }), { ok: false, error: 'err_uye' });
  assert.deepEqual(await z.yap('ali', { is: 'sure', oyun }), { ok: false, error: 'err_oyun' });

  for (const rol of ['anon', 'authenticated']) {
    await z.db.exec('set role ' + rol);
    for (const sql of [`select public.hn_satranc_oku('${oyun}','${oyun}')`, `select public.hn_satranc_ac('${oyun}','5+3','w')`,
      `select public.hn_satranc_yaz('${oyun}',0,'{}')`, `select public.hn_satranc_bekleyen('${oyun}')`]) {
      await assert.rejects(z.db.query(sql), { code: '42501' });
    }
  }
  await z.db.exec('set role service_role');

  for (let i = 0; i < 10; i++) assert.equal((await z.yap('ayse', { is: 'ac', sure: '1+0', renk: 'r' })).ok, true);
  assert.deepEqual(await z.yap('ayse', { is: 'ac', sure: '1+0', renk: 'r' }), { ok: false, error: 'err_rate_limit' });
});

test('hn-satranc · tam bir puanlı oyun: açma, katılma, 33 hamle, mat ve rating', async t => {
  const z = await sunucuZemini(t);
  const acilan = await z.yap('ali', { is: 'ac', sure: '5+3', renk: 'r' }); // zar 0: siyah
  assert.equal(acilan.oyun.sen, 'b');
  assert.equal(acilan.oyun.durum, 'bekliyor');
  const a = await z.yap('ali', { is: 'ac', sure: '5+3', renk: 'w' });
  const { id } = a.oyun;
  assert.equal(a.oyun.tur, 'blitz');
  assert.equal(a.oyun.puanli, true);
  assert.equal(a.oyun.sen, 'w');
  assert.deepEqual(await z.yap('ali', { is: 'hamle', oyun: id, no: 1, uci: 'e2e4' }).then(r => r.error), 'err_bekliyor');
  const k = await z.yap('veli', { is: 'katil', oyun: id });
  assert.deepEqual([k.ok, k.oyun.sen, k.oyun.durum, k.oyun.beyaz_ad, k.oyun.siyah_ad], [true, 'b', 'suruyor', 'ali', 'veli']);
  assert.deepEqual([k.oyun.beyaz_ms, k.oyun.siyah_ms], [300000, 300000]);
  assert.equal((await z.yap('veli', { is: 'katil', oyun: id })).tekrar, true);
  assert.equal((await z.yap('ali', { is: 'katil', oyun: id })).tekrar, true);
  assert.deepEqual(await z.yap('ayse', { is: 'katil', oyun: id }), { ok: false, error: 'err_dolu' });

  const son = await z.oyna(id, OPERA);
  assert.deepEqual([son.oyun.durum, son.oyun.neden, son.oyun.kazanan], ['bitti', 'mat', 'w']);
  assert.ok(son.rating.beyaz.puan > 1500 && son.rating.siyah.puan < 1500);
  assert.equal(await z.ratingler(id), 2);
  const kayit = await z.satir(id);
  assert.equal(kayit.hamle_sayisi, 33);
  assert.ok(kayit.rating_at && kayit.bitis);
  const liste = await z.hamleler(id);
  assert.deepEqual(liste.map(h => h.uci), OPERA);
  assert.equal(liste.at(-1).fen, kayit.fen);
  // Saat: ilk iki yarım hamlede işlemez ve artış yoktur, sonrasında 3 sn eklenir.
  assert.ok(Number(kayit.beyaz_ms) > 300000 && Number(kayit.beyaz_ms) <= 300000 + 16 * 3000);

  // Rakip güncel durumu ister; biten oyunda ikinci kez rating işlenmez.
  const gor = await z.yap('veli', { is: 'sure', oyun: id });
  assert.deepEqual(gor.oyun.hamleler, OPERA);
  assert.deepEqual(gor.rating, son.rating); // öteki oyuncu da değişimi görür
  assert.equal((await z.yap('veli', { is: 'hamle', oyun: id, no: 34, uci: 'e8d8' })).error, 'err_bitti');
  assert.equal((await z.yap('veli', { is: 'terk', oyun: id })).error, 'err_bitti');
  assert.equal(await z.ratingler(id), 2);
});

test('hn-satranc · kuralsız, sıra dışı, başkasının oyunu ve iki kez gelen hamle', async t => {
  const z = await sunucuZemini(t);
  const id = await z.kur();
  const hamle = (kim, no, u) => z.yap(kim, { is: 'hamle', oyun: id, no, uci: u });
  for (const u of ['e2e5', 'e1e2', 'e7e5', 'd1h5', 'a3a4']) assert.equal((await hamle('ali', 1, u)).error, 'err_kural', u);
  assert.equal((await hamle('veli', 1, 'e2e4')).error, 'err_sira');
  assert.equal((await hamle('veli', 2, 'e7e5')).error, 'err_sira');
  assert.equal((await hamle('ali', 3, 'e2e4')).error, 'err_sira');
  for (const govde of [{ is: 'hamle', no: 1, uci: 'e2e4' }, { is: 'terk' }, { is: 'sure' }, { is: 'teklif', v: 'kabul' }]) {
    assert.deepEqual(await z.yap('ayse', { ...govde, oyun: id }), { ok: false, error: 'err_oyun' });
  }
  assert.equal((await z.satir(id)).surum, 1); // yalnız katılım yazıldı

  assert.equal((await hamle('ali', 1, 'e2e4')).ok, true);
  const tekrar = await hamle('ali', 1, 'e2e4');
  assert.deepEqual([tekrar.ok, tekrar.tekrar], [true, true]);
  assert.equal((await hamle('ali', 1, 'd2d4')).error, 'err_sira');
  assert.equal((await hamle('veli', 1, 'e2e4')).error, 'err_sira'); // rakibin hamlesi onun tekrarı sayılmaz
  assert.equal((await z.hamleler(id)).length, 1);

  // Aynı anda iki kez: biri yazar, öteki tekrar sayılır.
  await hamle('veli', 2, 'e7e5');
  const ikisi = await Promise.all([hamle('ali', 3, 'g1f3'), hamle('ali', 3, 'g1f3')]);
  assert.deepEqual(ikisi.map(r => r.ok), [true, true]);
  assert.equal(ikisi.filter(r => r.tekrar).length, 1);
  assert.deepEqual((await z.hamleler(id)).map(h => h.uci), ['e2e4', 'e7e5', 'g1f3']);

  // Aynı anda iki farklı hamle: yalnız biri.
  const farkli = await Promise.all([hamle('veli', 4, 'b8c6'), hamle('veli', 4, 'g8f6')]);
  assert.equal(farkli.filter(r => r.ok).length, 1);
  assert.equal((await z.hamleler(id)).length, 4);

  // Boş koltuğa aynı anda iki kişi: biri oturur.
  await z.sayacSil();
  const bos = (await z.yap('ali', { is: 'ac', sure: '5+0', renk: 'b' })).oyun.id;
  const gelen = await Promise.all(['veli', 'ayse'].map(k => z.yap(k, { is: 'katil', oyun: bos })));
  assert.equal(gelen.filter(r => r.ok).length, 1);
  assert.equal(gelen.find(r => !r.ok).error, 'err_dolu');
});

test('hn-satranc · süre aşımı: hamleyle, saat sorusuyla ve sonraki oyunda', async t => {
  const z = await sunucuZemini(t);
  // Sırası gelenin süresi bitmişse hamlesi kabul edilmez.
  let id = await z.kur('1+0');
  await z.oyna(id, ['e2e4', 'e7e5']);
  await z.eskit(id, 20_000);
  let r = await z.yap('veli', { is: 'sure', oyun: id });
  assert.equal(r.oyun.durum, 'suruyor');
  assert.ok(r.oyun.beyaz_ms <= 40_000 && r.oyun.beyaz_ms > 30_000);
  assert.equal(r.oyun.siyah_ms, 60_000);
  await z.eskit(id, 41_000);
  r = await z.yap('ali', { is: 'hamle', oyun: id, no: 3, uci: 'g1f3' });
  assert.deepEqual([r.ok, r.error, r.oyun.neden, r.oyun.kazanan, r.oyun.beyaz_ms], [false, 'err_bitti', 'sure', 'b', 0]);
  assert.equal((await z.hamleler(id)).length, 2);
  assert.equal(await z.ratingler(id), 2);

  // Harcanan süre düşer; rakip süre bitti der.
  id = await z.kur('3+2');
  await z.oyna(id, ['e2e4', 'e7e5']);
  await z.eskit(id, 50_000);
  await z.oyna(id, ['g1f3'], 2);
  const beyaz = Number((await z.satir(id)).beyaz_ms);
  assert.ok(beyaz <= 132_000 && beyaz > 122_000, String(beyaz));
  await z.eskit(id, 181_000);
  r = await z.yap('ali', { is: 'sure', oyun: id });
  assert.deepEqual([r.ok, r.oyun.neden, r.oyun.kazanan, r.oyun.siyah_ms], [true, 'sure', 'w', 0]);
  assert.ok(r.rating);

  // İki taraf da sayfayı kapatırsa oyun, üyenin sonraki oyununda kapanır.
  id = await z.kur('1+0');
  await z.oyna(id, ['e2e4', 'e7e5']);
  await z.eskit(id, 61_000);
  await z.sayacSil();
  await z.yap('veli', { is: 'ac', sure: '1+0', renk: 'w' });
  const kayit = await z.satir(id);
  assert.deepEqual([kayit.durum, kayit.neden, kayit.kazanan], ['bitti', 'sure', 'b']);
  assert.equal(await z.ratingler(id), 2);

  // Mat edecek taşı olmayana süre galibiyeti yazılmaz.
  const temel = { durum: 'suruyor', hamle_sayisi: 40, beyaz_ms: 1000, siyah_ms: 1000, son_hamle_at: 0 };
  const son = zaman({ ...temel, fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 21' }, 1000);
  assert.deepEqual([son.neden, son.kazanan], ['sure', null]);
  assert.equal(zaman({ ...temel, fen: '4k3/4p3/8/8/8/8/8/4K3 w - - 0 21' }, 1000).kazanan, 'b');
  assert.equal(zaman({ ...temel, fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 21' }, 999), null);
});

test('hn-satranc · ilk hamleden önce ayrılma oyunu iptal eder, rating değişmez', async t => {
  const z = await sunucuZemini(t);
  const iptalMi = async id => {
    const k = await z.satir(id);
    assert.deepEqual([k.durum, k.neden, k.kazanan], ['iptal', null, null]);
    assert.equal(await z.ratingler(id), 0);
  };
  // Kimse katılmadan kuran çıkar.
  let id = (await z.yap('ali', { is: 'ac', sure: '5+3', renk: 'w' })).oyun.id;
  assert.equal((await z.yap('ali', { is: 'terk', oyun: id })).ok, true);
  await iptalMi(id);
  assert.deepEqual(await z.yap('veli', { is: 'katil', oyun: id }), { ok: false, error: 'err_sure' });

  // Hiç hamle yokken ve yalnız beyaz oynamışken terk.
  for (const [hamleler, kim] of [[[], 'veli'], [[], 'ali'], [['e2e4'], 'ali'], [['e2e4'], 'veli']]) {
    id = await z.kur();
    await z.oyna(id, hamleler);
    const r = await z.yap(kim, { is: 'terk', oyun: id });
    assert.deepEqual([r.ok, r.oyun.durum], [true, 'iptal']);
    assert.equal((await z.yap(kim, { is: 'terk', oyun: id })).tekrar, true);
    await iptalMi(id);
  }

  // İlk hamlesini yapmadan kaybolan: süre dolunca iptal (saat bu sırada işlemez).
  id = await z.kur('1+0');
  await z.eskit(id, ILK_HAMLE_MS - 5000);
  assert.equal((await z.yap('veli', { is: 'sure', oyun: id })).oyun.durum, 'suruyor');
  await z.eskit(id, 6000);
  assert.equal((await z.yap('ali', { is: 'hamle', oyun: id, no: 1, uci: 'e2e4' })).error, 'err_bitti');
  await iptalMi(id);
  id = await z.kur();
  await z.oyna(id, ['e2e4']);
  await z.eskit(id, ILK_HAMLE_MS);
  assert.equal((await z.yap('ali', { is: 'sure', oyun: id })).oyun.durum, 'iptal');
  await iptalMi(id);

  // Katılım süresi.
  await z.sayacSil();
  id = (await z.yap('ali', { is: 'ac', sure: '5+3', renk: 'w' })).oyun.id;
  await z.eskit(id, KATILIM_MS);
  assert.equal((await z.yap('veli', { is: 'katil', oyun: id })).error, 'err_sure');
  await iptalMi(id);
});

test('hn-satranc · terk, beraberlik teklifi ve yarım kalan rating', async t => {
  const z = await sunucuZemini(t);
  let id = await z.kur();
  const teklif = (kim, v) => z.yap(kim, { is: 'teklif', oyun: id, v });
  assert.equal((await teklif('ali', 'teklif')).error, 'err_teklif'); // ilk hamlelerden önce
  await z.oyna(id, ['e2e4', 'e7e5']);
  assert.equal((await teklif('veli', 'kabul')).error, 'err_teklif');
  assert.equal((await teklif('ali', 'teklif')).oyun.teklif, 'w');
  assert.equal((await teklif('ali', 'teklif')).tekrar, true);
  assert.equal((await teklif('ali', 'kabul')).error, 'err_teklif'); // kendi teklifi
  assert.equal((await teklif('veli', 'ret')).oyun.teklif, null);
  await teklif('veli', 'teklif');
  assert.equal((await z.oyna(id, ['g1f3'], 2)).oyun.teklif, null); // hamle teklifi düşürür
  assert.equal((await teklif('ali', 'kabul')).error, 'err_teklif');
  await teklif('veli', 'teklif');
  let r = await teklif('ali', 'kabul');
  assert.deepEqual([r.oyun.durum, r.oyun.neden, r.oyun.kazanan], ['bitti', 'anlasma', null]);
  assert.equal((await teklif('ali', 'kabul')).tekrar, true);
  assert.equal(await z.ratingler(id), 2);

  // Terk: rating çağrısı başarısız olsa da oyun biter, sonraki istekte işlenir.
  id = await z.kur();
  await z.oyna(id, ['e2e4', 'e7e5']);
  z.durum.bozuk.add('hn_satranc_rating');
  r = await z.yap('veli', { is: 'terk', oyun: id });
  assert.deepEqual([r.ok, r.oyun.neden, r.oyun.kazanan, r.rating], [true, 'terk', 'w', undefined]);
  assert.equal(await z.ratingler(id), 0);
  z.durum.bozuk.clear();
  const sonraki = await z.kur();
  assert.equal(await z.ratingler(id), 2);
  assert.equal((await z.yap('veli', { is: 'terk', oyun: id })).tekrar, true);
  assert.equal((await z.satir(sonraki)).durum, 'suruyor');

  // Yazma yanıt vermezse 503, hiçbir şey yarım kalmaz.
  z.durum.bozuk.add('hn_satranc_yaz');
  assert.equal((await z.istek('ali', { is: 'hamle', oyun: sonraki, no: 1, uci: 'e2e4' })).status, 503);
  assert.equal((await z.hamleler(sonraki)).length, 0);
});

test('hn-satranc · pat, üç tekrar, 50 hamle, yetersiz taş ve terfiyi sunucu bulur', async t => {
  const z = await sunucuZemini(t);
  async function bitir(liste) {
    const id = await z.kur('30+0');
    const r = await z.oyna(id, liste);
    assert.equal(await z.ratingler(id), 2);
    return r.oyun;
  }
  const sonucu = o => [o.durum, o.neden, o.kazanan];
  const k = new Konum();
  const pat = 'e3 a5 Qh5 Ra6 Qxa5 h5 h4 Rah6 Qxc7 f6 Qxd7+ Kf7 Qxb7 Qd3 Qxb8 Qh7 Qxc8 Kg6 Qe6'.split(' ').map(s => {
    const m = k.sanOku(s);
    assert.ok(m, s);
    k.yap(m);
    return uci(m);
  });
  assert.deepEqual(sonucu(await bitir(pat)), ['bitti', 'pat', null]);

  const don = 'g1f3 g8f6 f3g1 f6g8'.split(' ');
  assert.deepEqual(sonucu(await bitir([...don, ...don])), ['bitti', 'tekrar', null]);

  // Piyon sürmeden ve taş almadan 100 yarım hamle; hiçbir konum yinelenmez.
  const elli = uret((konum, m, gorulen) => {
    if (alinan(m) || (konum.t[nereden(m)] & 7) === P) return false;
    konum.yap(m);
    const yeni = !gorulen.has(konum.fen().split(' ')[0]) && !konum.sahta();
    konum.geri();
    return yeni;
  }, s => s.tur === 'elli');
  assert.equal(elli.length, 100);
  assert.deepEqual(sonucu(await bitir(elli)), ['bitti', 'elli', null]);

  // Fırsat buldukça taş alan rastgele oyun, yalnız şahlar ve hafif taş kalana dek.
  const yetersiz = uret((konum, m) => !!alinan(m) || !konum.hamleler().some(x => alinan(x)), s => s.tur === 'yetersiz');
  assert.deepEqual(sonucu(await bitir(yetersiz)), ['bitti', 'yetersiz', null]);

  // Terfi: harfsiz gelen hamle vezir olur ve yeniden gönderilebilir.
  const id = await z.kur('10+0');
  await z.oyna(id, 'h2h4 g7g5 h4g5 g8f6 g5g6 f8g7 g6h7 h8f8'.split(' '));
  await z.oyna(id, ['h7h8'], 8);
  assert.equal((await z.hamleler(id)).at(-1).uci, 'h7h8q');
  assert.equal((await z.yap('ali', { is: 'hamle', oyun: id, no: 9, uci: 'h7h8' })).tekrar, true);
});

test('rating sıralaması ve seyri · sıra, takip, misafir ve yanıt biçimi', async t => {
  const { db, uye, gir, tek, sahip, oyun, isle } = await satrancZemini(t);
  const ali = await uye('ali'), veli = await uye('veli'), ayse = await uye('ayse'), konuk = await uye('konuk', 'guest');
  await isle(await oyun(ali, veli, { once: 60 }));
  await isle(await oyun(ali, ayse));
  await sahip();
  await uygula(db);
  const sirala = (tur = 'blitz', kapsam = 'herkes') => tek('select public.hn_rating_siralama($1, $2) r', [tur, kapsam]);
  const seyir = ad => tek('select public.hn_rating_seyri($1) r', [ad]);

  await gir(null);
  let r = await sirala();
  assert.deepEqual([r.ok, r.toplam, r.ben], [true, 3, null]);
  assert.equal(r.satirlar[0].ad, 'ali');
  assert.deepEqual([r.satirlar[0].ayrinti.oyun, r.satirlar[0].ayrinti.sapma > 110, Number.isInteger(r.satirlar[0].puan)], [2, true, true]);
  assert.equal((await sirala('bullet')).toplam, 0);
  assert.equal((await sirala('atom')).error, 'err_bad_request');
  await assert.rejects(sirala('blitz', 'takip'), { code: '42501' });
  const s = await seyir('ALI');
  assert.equal(s.turler.blitz.length, 2);
  assert.ok(s.turler.blitz[0][0] < s.turler.blitz[1][0] && s.turler.blitz[0][1] < s.turler.blitz[1][1]);
  assert.equal((await seyir('konuk')).error, 'err_yok');
  assert.equal((await seyir(null)).error, 'err_yok');

  await gir(veli);
  r = await sirala('blitz', 'takip');
  assert.deepEqual([r.toplam, r.ben.ad], [1, 'veli']);
  await gir(konuk);
  await assert.rejects(sirala('blitz', 'takip'), { code: '42501' });
});

test('NoWorryNerd · migration oyunlar.js ile aynı; satırlar, tavan, süre ve zar galibiyeti', async t => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../noworry-uret.mjs', import.meta.url)), '--kontrol']);
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  await uygula(db);
  const { rows } = await db.query("select * from public.hn_oyun where oyun = 'noworrynerd'");
  const satirlar = Object.fromEntries(rows.map(r => [r.mod, r]));
  assert.equal(rows.length, 18);
  for (const { id, esik, tablo } of NOWORRY) {
    const r = satirlar[id];
    assert.deepEqual([r.olcu, r.yon, Number(r.tavan), r.az_sure_ms, r.dogrulama, r.siralama, r.goster],
      [tablo.olcu, tablo.yon, tablo.tavan, tablo.azSure, 'sinir', true, tablo.goster], id);
    assert.ok(tablo.tavan >= esik[2] && tablo.azSure >= 0 && tablo.birim.length === 2, id + ': altın eşiği tavanı aşıyor');
  }

  const uye = randomUUID();
  await db.query('insert into auth.users values ($1)', [uye]);
  await db.query("insert into public.profiles(id,username,role) values ($1,'uye','user')", [uye]);
  const sql = async (s, p) => (await db.query(s, p)).rows[0].r;
  const uyeOl = async () => {
    await db.exec('set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uye]);
  };
  async function oyna(mod, puan, ayrinti, gecen) {
    await db.exec('reset role');
    await db.exec('delete from private.attempts');
    await uyeOl();
    const b = await sql("select public.hn_basla('noworrynerd',$1,$2) r", [mod, uye]);
    assert.ok(b.ok, mod);
    await db.exec('reset role');
    // Bilet "gecen" ms önce alınmış gibi: sunucunun ölçtüğü süre bu olur.
    await db.query('update public.hn_bilet set baslangic = now() - make_interval(secs => $2) where id = $1', [b.bilet, gecen / 1000]);
    await uyeOl();
    return sql('select public.hn_bitir($1,$2,$3) r', [b.bilet, puan, ayrinti]);
  }
  for (const { id, tablo } of NOWORRY) {
    const sure = tablo.azSure + 500;
    assert.equal((await oyna(id, tablo.tavan, {}, sure)).durum, 'onayli', id + ' tavan');
    assert.equal((await oyna(id, tablo.tavan > 1e15 ? tablo.tavan * 2 : tablo.tavan + 1, {}, sure)).error, 'err_score', id + ' tavan üstü');
    if (tablo.azSure > 1000) assert.equal((await oyna(id, 0, {}, tablo.azSure - 1000)).error, 'err_too_fast', id + ' erken');
  }
  for (const [puan, kazandi] of [[120, 1], [40, 0], [130, 1]]) assert.ok((await oyna('zar', puan, { kazandi }, 7000)).ok);
  const zar = await sql('select public.hn_noworry_zar() r');
  // Döngüdeki tavan sonucu (246) "kazandi" taşımaz: iki galibiyet sayılır.
  assert.equal(zar.satirlar[0].puan, 246);
  assert.equal(zar.satirlar[0].ayrinti.toplam_galibiyet, 2);
  assert.equal(zar.ben.ayrinti.toplam_galibiyet, 2);
  await db.exec('set role anon');
  await db.query("select set_config('request.jwt.claim.sub', '', false)");
  assert.equal((await sql('select public.hn_noworry_zar() r')).ben, null);
  assert.equal((await sql("select public.hn_noworry_zar('yil') r")).error, 'err_bad_request');
});

test('Oyuncu yönetimi · yetki, kayıt sürümü, maçlar ve geri alma', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  // WordNerd'ün ad değiştirme işlevinin yerel taklidi.
  await db.exec(`
    create function public.rename_user(user_id uuid, new_name text)
    returns text language plpgsql set search_path = '' as $$
    begin
      if not exists (select 1 from public.profiles where id = user_id and role = 'user' and not is_demo) then
        return 'err_fixed_rename';
      end if;
      update public.profiles set username = new_name where id = user_id;
      return null;
    exception when unique_violation then return 'err_username_taken';
    end $$;
    revoke all on function public.rename_user(uuid, text) from public, anon, authenticated;
  `);
  await uygula(db);
  await db.exec(`
    create function public.admin_user_delete(username text)
    returns jsonb language sql set search_path = '' as $$
      with silinen as (
        delete from auth.users where id = (
          select p.id from public.profiles p where p.username = $1 and p.role = 'user')
        returning id
      )
      select jsonb_build_object('ok', exists (select 1 from silinen))
    $$;
  `);
  const uye = async (ad, rol) => {
    const id = randomUUID();
    await db.query('insert into auth.users values ($1)', [id]);
    await db.query('insert into public.profiles(id, username, role) values ($1,$2,$3)', [id, ad, rol]);
    return id;
  };
  const ali = await uye('ali', 'user'), veli = await uye('veli', 'user');
  const konuk = await uye('konuk', 'guest'), admin = await uye('yonetici', 'admin');
  const gir = async (id, rol = id ? 'authenticated' : 'anon') => {
    await db.exec('reset role');
    await db.exec('set role ' + rol);
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id || '']);
  };
  const rpc = async (ad, ...p) => (await db.query(
    'select public.' + ad + '(' + p.map((_, i) => '$' + (i + 1)).join(',') + ') v', p)).rows[0].v;
  const oku = (oyun, tur, ...p) => rpc('hn_yonetim_oyuncu_oku', ali, oyun, tur, ...p);
  const sayfa = (oyun = null, ad = 'ali') => rpc('hn_yonetim_oyuncu_sayfa', ad, oyun);
  const yaz = (oyun, tur, id, once, yama) =>
    rpc('hn_yonetim_oyuncu_yaz', ali, oyun, tur, id, once, yama);
  const gunluk = (oyun, ...p) => rpc('hn_yonetim_gunluk_oku', ali, oyun, ...p);
  const geri = id => rpc('hn_yonetim_geri_al', id);
  const adDegistir = (id, once, yeni) => rpc('hn_yonetim_ad_degistir', id, once, yeni);
  const hesapSil = (id, ad) => rpc('hn_yonetim_hesap_sil', id, ad);
  const oyuncuYaz = (surum, veri, ...p) => rpc('hn_kayit_yaz', 'runnerd', ali, surum, veri, ...p);
  const yasak = p => assert.rejects(p, { code: '42501' });
  const cakisma = { cakisma: true };

  const mac = randomUUID(), yabanciMac = randomUUID(), sonuc = randomUUID(), satranc = randomUUID();
  await db.query(`insert into public.hn_oyun (oyun,mod,olcu,yon,tavan,az_sure_ms,dogrulama)
                 values ('tennisnerd','yonetim-test','puan','azalan',10,0,'iki_taraf')`);
  await db.query(`insert into public.hn_mac (id,kuran,oyun,mod,bitis,durum,kazanan)
                 values ($1,$2,'tennisnerd','yonetim-test',now(),'onayli',1),
                        ($3,$2,'tennisnerd','yonetim-test',now(),'onayli',1)`, [mac, veli, yabanciMac]);
  await db.query(`insert into public.hn_mac_taraf (mac,taraf,sahip${BOLUM ? ',oyun' : ''})
                 values ($1,2,$2${TENIS})`, [mac, ali]);
  await db.query(`insert into public.hn_sonuc (id,sahip,oyun,mod,mac,puan,sure_ms,durum,dogrulama)
                 values ($1,$2,'tennisnerd','yonetim-test',$3,0,123,'onayli','iki_taraf')`, [sonuc, ali, mac]);
  const satrancTablo = BOLUM ? 'chessnerd.hn_satranc_oyun' : 'public.hn_satranc_oyun';
  await db.query(`insert into ${satrancTablo} (id,kuran,beyaz,siyah,sure,durum,kazanan,neden,bitis)
                  values ($1,$2,$2,$3,'5+0','bitti','w','mat',now())`, [satranc, veli, ali]);
  await db.query("update auth.users set last_sign_in_at = '2026-12-25T12:00Z' where id = $1", [ali]);
  await db.query('insert into public.follows (follower, followee) values ($1,$2), ($2,$3)', [admin, ali, veli]);
  await db.query(`with bilet as (
    insert into public.hn_bilet (sahip, oyun, mod, tohum, son_kullanim)
    select $1, 'runnerd', 'kosu', i, now() + interval '1 hour' from generate_series(1, 3) i
    returning id, tohum
  )
  insert into public.hn_sonuc (sahip, oyun, mod, bilet, puan, sure_ms, bitis, durum, dogrulama)
  select $1, 'runnerd', 'kosu', id, tohum * 100, 1000, now() - make_interval(days => 3 - tohum::int),
    case when tohum = 3 then 'bekliyor' else 'onayli' end, 'tekrar' from bilet`, [ali]);

  for (const [id, rol] of [[null, 'anon'], [null, 'authenticated'], [konuk], [ali], [veli], [admin, 'service_role']]) {
    await gir(id, rol);
    await yasak(sayfa());
    await yasak(sayfa('wordnerd'));
    await yasak(oku('runnerd', 'kayit'));
    await yasak(oku('runnerd', 'siralama'));
    await yasak(adDegistir(ali, 'ali', 'arif'));
    await yasak(hesapSil(ali, 'ali'));
    await yasak(oku('tennisnerd', 'sonuc'));
    await yasak(oku('tennisnerd', 'mac'));
    await yasak(oku('chessnerd', 'satranc'));
    await yasak(yaz('runnerd', 'kayit', null, null, { veri: {} }));
    await yasak(yaz('tennisnerd', 'sonuc', sonuc, null, { puan: 1 }));
    await yasak(yaz('tennisnerd', 'mac', mac, null, { ayrinti: {} }));
    await yasak(yaz('chessnerd', 'satranc', satranc, null, { neden: 'terk' }));
    await yasak(gunluk('runnerd'));
    await yasak(geri(1));
    await yasak(db.query('select * from hn.yonetim_gunluk'));
    await yasak(db.query('select hn.yonetim_degistir(null,null,null,null,null,null,null)'));
  }

  await gir(ali);
  assert.deepEqual(await oyuncuYaz(0, { simit: 10 }), { surum: 1 });
  await yasak(rpc('hn_kayit_yaz', 'runnerd', veli, 0, {}, 0));
  await gir(admin);
  const genel = await sayfa();
  assert.deepEqual(genel, { ok: true, sahip: ali, son_giris: '2026-12-25T12:00:00+00:00', takipci: 1, takip: 1, takip_ediliyor: true });
  assert.deepEqual(await sayfa(null, 'yok'), { ok: false, error: 'err_not_found' });
  const kosuSayfa = await sayfa('runnerd');
  assert.equal(kosuSayfa.sahip, ali);
  assert.equal(kosuSayfa.kayit.veri.simit, 10);
  assert.equal(kosuSayfa.oynama, 3);
  assert.deepEqual(kosuSayfa.sonuclar.map(x => x.puan), [300, 200, 100]);
  assert.deepEqual(kosuSayfa.en_iyi.map(x => x.puan), [200], 'bekleyen skor onaylı rekor sayılmaz');
  const tenisSayfa = await sayfa('tennisnerd');
  assert.equal(tenisSayfa.sahip, ali);
  assert.equal(tenisSayfa.kayit, null);
  assert.equal(tenisSayfa.oynama, 1, 'sonucu da olan canlı maç bir defa sayılır');
  assert.deepEqual(tenisSayfa.maclar.map(x => [x.id, x.rakip, x.durum]), [[mac, 'veli', 'maglubiyet']]);
  assert.deepEqual((await sayfa('chessnerd')).maclar.map(x => [x.id, x.rakip, x.durum]), [[satranc, 'veli', 'maglubiyet']]);
  assert.deepEqual(await sayfa('wordnerd'), { ok: false, error: 'oyuncu_verisi_yok' });
  for (const oyun of oyunlar.filter(o => o !== 'runnerd')) {
    assert.equal(await oku(oyun, 'kayit'), null);
    const islem = await yaz(oyun, 'kayit', null, null, { veri: { acilanlar: { hediye: true } } });
    assert.equal(islem.satir.surum, 1);
    assert.deepEqual((await geri(islem.gunluk)).satir.veri, {});
    assert.equal((await oku(oyun, 'kayit')).yonetim_surum, 2);
  }
  const eskiBlock = await oku('blocknerd', 'kayit');
  await assert.rejects(yaz('blocknerd', 'kayit', null, eskiBlock, { veri: { guc: { cekic: -1 } } }), { code: '22023' });
  await assert.rejects(yaz('candynerd', 'kayit', null, await oku('candynerd', 'kayit'), { veri: { alet: { masa: -1 } } }), { code: '22023' });
  const sinirdakiVeri = { x: 'a'.repeat(524288 - 9) };
  const buyuk = await yaz('blocknerd', 'kayit', null, eskiBlock, { veri: sinirdakiVeri });
  assert.equal(buyuk.satir.veri.x.length, sinirdakiVeri.x.length);
  const ikinciBlock = await yaz('blocknerd', 'kayit', null, buyuk.satir, { veri: { acik: 20 } });
  assert.deepEqual(await geri(buyuk.gunluk), cakisma);
  const ikinciTers = await geri(ikinciBlock.gunluk);
  assert.deepEqual(ikinciTers.satir.veri, sinirdakiVeri);
  const ilkTers = await geri(buyuk.gunluk);
  assert.deepEqual(ilkTers.satir.veri, eskiBlock.veri);
  assert.equal(ilkTers.satir.yonetim_surum, ikinciTers.satir.yonetim_surum + 1);
  assert.deepEqual((await geri(ilkTers.gunluk)).satir.veri, sinirdakiVeri);
  const eski = await oku('runnerd', 'kayit');
  await assert.rejects(yaz('runnerd', 'kayit', null, eski, { veri: { simit: -1 } }), { code: '22023' });
  const duzenleme = await yaz('runnerd', 'kayit', null, eski, { veri: { simit: 48, kiyafet: { kep: 1 } } });
  assert.equal(duzenleme.satir.yonetim_surum, 2);
  assert.deepEqual(await yaz('runnerd', 'kayit', null, eski, { veri: {} }), cakisma);
  await gir(ali);
  assert.deepEqual(await oyuncuYaz(1, { simit: 3 }), cakisma);
  assert.deepEqual(await oyuncuYaz(2, { simit: 3 }), cakisma);
  assert.deepEqual(await rpc('hn_kayit_oku', 'runnerd', ali),
    { surum: 2, yonetim_surum: 2, veri: { simit: 48, kiyafet: { kep: 1 } } });
  await gir(admin);
  const ters = await geri(duzenleme.gunluk);
  assert.deepEqual(ters.satir.veri, eski.veri);
  assert.equal(ters.satir.yonetim_surum, 3);
  assert.deepEqual(await geri(duzenleme.gunluk), cakisma);
  const [son, ilk] = await gunluk('runnerd');
  assert.deepEqual([ilk.yapan, ilk.sahip, ilk.tur, ilk.onceki, ilk.yeni],
    [admin, ali, 'kayit', eski, duzenleme.satir]);
  assert.equal(son.geri_alinan, ilk.id);
  assert.deepEqual(await gunluk('runnerd', son.id, 1), [ilk]);
  await gir(ali);
  assert.deepEqual(await oyuncuYaz(3, { simit: 11 }, 2), cakisma);
  assert.deepEqual(await oyuncuYaz(3, { simit: 11 }, 3), { surum: 4 });

  await gir(admin);
  assert.deepEqual(await geri(ters.gunluk), cakisma);
  assert.deepEqual((await oku('runnerd', 'kayit')).veri, { simit: 11 });
  const oncekiKosu = await oku('runnerd', 'kayit');
  const sifir = await yaz('runnerd', 'kayit', null, oncekiKosu, { veri: {} });
  assert.deepEqual(sifir.satir.veri, {});
  assert.deepEqual((await gunluk('runnerd'))[0].onceki, oncekiKosu);
  assert.equal(sifir.satir.yonetim_surum, oncekiKosu.surum + 1);
  assert.deepEqual((await geri(sifir.gunluk)).satir.veri, oncekiKosu.veri);

  const lider = async () => (await rpc('hn_siralama', 'runnerd', 'kosu')).satirlar[0];
  const [rekor] = await oku('runnerd', 'siralama', null, 1);
  assert.equal(rekor.puan, 200);
  assert.deepEqual((await oku('runnerd', 'siralama', rekor.id, 1)).map(x => x.puan), [100]);
  assert.equal((await lider()).puan, 200);
  const gizle = await yaz('runnerd', 'sonuc', rekor.id, rekor, { durum: 'gizli' });
  assert.deepEqual(gizle.satir, { ...rekor, durum: 'gizli' });
  assert.deepEqual(await yaz('runnerd', 'sonuc', rekor.id, rekor, { durum: 'gizli' }), cakisma);
  assert.equal((await lider()).puan, 100);
  assert.deepEqual((await oku('runnerd', 'siralama')).map(x => x.durum), ['gizli', 'onayli']);
  assert.deepEqual((await sayfa('runnerd')).sonuclar.map(x => x.durum), ['bekliyor', 'gizli', 'onayli']);
  const getir = await yaz('runnerd', 'sonuc', rekor.id, gizle.satir, { durum: 'onayli' });
  assert.deepEqual(getir.satir, rekor);
  assert.equal((await lider()).puan, 200);

  assert.deepEqual(await adDegistir(admin, 'yonetici', 'arif'), { ok: false, error: 'err_fixed_rename' });
  assert.deepEqual(await adDegistir(ali, 'ali', 'veli'), { ok: false, error: 'err_username_taken' });
  assert.deepEqual(await adDegistir(ali, 'eski', 'arif'), { ok: false, error: 'err_username_changed' });
  assert.deepEqual(await adDegistir(ali, 'ali', ' arif '), { ok: true, username: 'arif' });
  assert.equal((await sayfa('runnerd', 'arif')).sahip, ali);
  assert.equal((await lider()).ad, 'arif');
  assert.deepEqual(await hesapSil(ali, 'veli'), { ok: false, error: 'err_not_found' });
  assert.deepEqual(await adDegistir(ali, 'arif', 'ali'), { ok: true, username: 'ali' });
  const [s] = await oku('tennisnerd', 'sonuc');
  assert.equal(s.id, sonuc);
  assert.deepEqual(await oku('tennisnerd', 'sonuc', s.id, 1), []);
  const sEdit = await yaz('tennisnerd', 'sonuc', s.id, s, { puan: 1, durum: 'reddedildi' });
  assert.equal(sEdit.satir.puan, 1);
  assert.deepEqual((await geri(sEdit.gunluk)).satir, s);
  const buyukAyrinti = { x: 'a'.repeat(524288 - 32) };
  const ayrintiEdit = await yaz('tennisnerd', 'sonuc', s.id, s, { ayrinti: buyukAyrinti });
  const puanEdit = await yaz('tennisnerd', 'sonuc', s.id, ayrintiEdit.satir, { puan: 2 });
  assert.deepEqual((await geri(puanEdit.gunluk)).satir, ayrintiEdit.satir);
  assert.deepEqual((await geri(ayrintiEdit.gunluk)).satir, s);
  const [m] = await oku('tennisnerd', 'mac');
  assert.equal(m.id, mac);
  assert.deepEqual(await oku('tennisnerd', 'mac', m.id, 1), []);
  await assert.rejects(yaz('tennisnerd', 'mac', yabanciMac, null, { ayrinti: {} }), { code: 'P0002' });
  await assert.rejects(yaz('tennisnerd', 'mac', m.id, m, { kuran: admin }), { code: '22023' });
  const mEdit = await yaz('tennisnerd', 'mac', m.id, m, { ayrinti: { duzeltme: true } });
  assert.deepEqual((await oku('tennisnerd', 'mac'))[0].ayrinti, { duzeltme: true });
  assert.deepEqual((await geri(mEdit.gunluk)).satir, m);
  const [c] = await oku('chessnerd', 'satranc');
  assert.equal(c.id, satranc);
  const cEdit = await yaz('chessnerd', 'satranc', c.id, c, { neden: 'terk' });
  assert.equal(cEdit.satir.neden, 'terk');
  assert.deepEqual((await geri(cEdit.gunluk)).satir, { ...c, surum: c.surum + 2 });

  const oncekiGunluk = await gunluk('runnerd');
  await db.exec('reset role');
  await db.exec(await readFile(new URL('20261227200100_hn_yonetim.sql', dizin), 'utf8'));
  await db.exec(await readFile(new URL('20261227200200_hn_yonetim_oyuncu.sql', dizin), 'utf8'));
  const wn = BOLUM ? 'wordnerd' : 'public';
  await db.exec(`
    create table ${wn}.scores (id text, user_id uuid, mode text, lang text, created_at timestamptz, won boolean, attempts int, answer text);
    create table ${wn}.timed_runs (id text, user_id uuid, minutes int, lang text, status text, ends_at timestamptz, created_at timestamptz, score int);
    create table ${wn}.challenges (id text, format text, lang text, status text, finished_at timestamptz, winner uuid);
    create table ${wn}.challenge_players (challenge_id text, user_id uuid, joined_at timestamptz, wins int);
  `);
  await db.query(`insert into ${wn}.scores values
    ('z', $1, 'daily', 'tr', '2026-12-24', true, 2, 'gizli'),
    ('a', $1, 'daily', 'tr', '2026-12-26', true, 5, 'gizli'),
    ('x', $2, 'daily', 'tr', '2026-12-27', true, 1, 'gizli')`, [ali, veli]);
  await db.query(`insert into ${wn}.timed_runs values ('t', $1, 2, 'en', 'finished', null, '2026-12-27', 30)`, [ali]);
  await db.query(`insert into ${wn}.challenges values ('m', 'bo3', 'tr', 'finished', '2026-12-27', $1)`, [ali]);
  await db.query(`insert into ${wn}.challenge_players values ('m', $1, now(), 2), ('m', $2, now(), 0)`, [ali, veli]);
  await gir(admin);
  const word = await sayfa('wordnerd');
  assert.equal(word.oynama, 4);
  assert.deepEqual(word.sonuclar.map(x => x.id), ['t', 'a', 'z']);
  assert.deepEqual(word.en_iyi.map(x => [x.mod, x.dil, x.puan]), [['daily', 'tr', 2], ['timed-2', 'en', 30]]);
  assert.deepEqual(word.maclar.map(x => [x.durum, x.rakip, x.puan]), [['galibiyet', 'veli', 2]]);
  assert.equal(JSON.stringify(word).includes('gizli'), false);
  assert.deepEqual(await gunluk('runnerd'), oncekiGunluk);
  await db.exec('reset role');
  const silinecek = await uye('silinecek_uye', 'user');
  await gir(admin);
  assert.deepEqual(await hesapSil(silinecek, 'silinecek_uye'), { ok: true });
  assert.deepEqual(await sayfa(null, 'silinecek_uye'), { ok: false, error: 'err_not_found' });
  await db.exec('reset role');
  await db.query("update public.profiles set role = 'user' where id = $1", [admin]);
  await gir(admin);
  await yasak(oku('runnerd', 'kayit'));
  await yasak(geri(ters.gunluk));
});

test('FightNerd · 10 bot koşusu kabul edilir; olanaksız build ve süre reddedilir', async t => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../fightnerd-uret.mjs', import.meta.url)), '--kontrol']);
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  await db.exec(await readFile(new URL('20261227200500_hn_fightnerd.sql', dizin), 'utf8')); // ikinci kez zararsız
  const uyeler = {};
  for (const ad of ['dovuscu', 'baskasi']) {
    uyeler[ad] = randomUUID();
    await db.query('insert into auth.users values ($1)', [uyeler[ad]]);
    await db.query('insert into public.profiles(id,username,role) values ($1,$2,$3)', [uyeler[ad], ad, 'user']);
  }
  const tek = async (s, p) => (await db.query(s, p)).rows[0].r;

  // Süre sınırı ve günün silahı sunucuda ve tarayıcıda aynı; sayfa yapısı varsayımı dalgalar.js'le uyuşuyor.
  for (const p of [1, 2, 5, 6, 11, 37, 200]) assert.equal(Number(await tek('select hn.fightnerd_en_az_ms($1, true) r', [p])), enAzSure(p), 'sayfa ' + p);
  for (let n = 1; n <= 150; n++) for (const tohum of [1, 7, 99991]) {
    const w = dalgaKur(n, tohum);
    assert.equal(!!w.patron, patronSayfasi(n));
    if (!w.patron) assert.ok(w.gruplar.length >= 2);
  }
  for (let i = 1; i <= 28; i++) {
    const g = '2027-02-' + String(i).padStart(2, '0');
    assert.equal(await tek('select hn.fightnerd_gun_silahi($1) r', [g]), dovusGunu(g).silah, g);
  }
  const bugun = new Date(Date.now() + 108e5).toISOString().slice(0, 10);

  // Sunucunun göreceği süre: biletin başlangıcı geriye alınır.
  async function gonder(puan, ayrinti, ms, mod = 'kosu', kim = 'dovuscu') {
    await db.exec('set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uyeler[kim]]);
    const b = await tek("select public.hn_basla('fightnerd', $1, $2) r", [mod, uyeler[kim]]);
    assert.equal(b.ok, true);
    await db.exec('reset role');
    await db.query("update public.hn_bilet set baslangic = now() - $2 * interval '1 millisecond' where id = $1", [b.bilet, ms]);
    await db.exec('set role authenticated');
    const r = await tek('select public.hn_bitir($1, $2, $3) r', [b.bilet, puan, JSON.stringify(ayrinti)]);
    await db.exec('reset role');
    await db.exec('delete from private.attempts');
    return r;
  }
  // Gerçek süre: motorun adımları ve her sayfa arasında çevirme.
  const sureMs = o => Math.ceil(o.t * 1000) + o.dalga * 2000;

  const kosular = [];
  for (let i = 0; i < 10; i++) {
    const gunlukMu = i >= 8, G = gunlukMu ? dovusGunu(bugun) : null;
    const o = new Dovus(gunlukMu ? { ...G, mod: 'gunluk' }
      : { tohum: 41 + i * 977, silah: DOVUS_SILAH[i % 6], masa: i < 3 ? {} : { can: 6, hasar: 6, zirh: 4, diril: 3, sifa: 4, taslak: i % 2, harclik: 4 }, kolay: i === 7, konuk: i === 6 ? 'chess' : null });
    if (gunlukMu) o.gun = bugun;
    new DovusBotu(o, { us: .9, tohum: i + 2 }).bitir(i < 8 ? 12 + i * 4 : 25, 3000);
    const r = await gonder(o.dalga, yapi(o), sureMs(o), gunlukMu ? 'gunluk' : 'kosu');
    assert.equal(r.durum, 'onayli', `koşu ${i}: sayfa ${o.dalga} ${JSON.stringify(yapi(o))}`);
    kosular.push(o);
  }
  assert.ok(Math.max(...kosular.map(o => o.dalga)) >= 15, 'botlar ilerlemedi');
  assert.ok(kosular.some(o => Object.keys(o.lut).length >= 5) && kosular.some(o => o.tiras.length >= 2), 'build denenmedi');

  // Kapıda kaydedilip sonradan bırakılan koşu da geçer.
  const yarim = new Dovus({ tohum: 5, silah: 'kalem', masa: { can: 6, hasar: 6 } }), bot = new DovusBotu(yarim, { us: .9 });
  bot.bitir(6, 900);
  const acilan = Dovus.oku(JSON.parse(JSON.stringify(yarim.yaz())));
  assert.equal((await gonder(acilan.dalga, yapi(acilan), sureMs(yarim))).durum, 'onayli', 'yarım koşu');

  const iyi = kosular.find(o => o.tiras.length && Object.keys(o.lut).length >= 3 && o.mod !== 'gunluk' && o.kolay === 1);
  const temel = yapi(iyi), p = iyi.dalga, ms = sureMs(iyi);
  const ret = async (ad, boz, ek = {}) => {
    const a = structuredClone(temel);
    boz(a);
    const r = await gonder(ek.puan ?? p, a, ek.ms ?? ms, ek.mod);
    assert.equal(r.durum, 'reddedildi', ad);
  };
  await ret('bilinmeyen silah', a => { a.silah = 'lazer'; });
  await ret('başka silahın kalemtıraşı', a => { a.tiras = [a.silah === 'kalem' ? 'otuz' : 'sivri']; });
  await ret('aynı kalemtıraş iki kez', a => { a.tiras = [a.tiras[0], a.tiras[0]]; });
  await ret('bilinmeyen güç', a => { a.guc = [['x_vur', 1]]; });
  await ret('aynı yuvada iki güç', a => { a.guc = [['w_vur', 1], ['c_vur', 1]]; });
  await ret('aynı güç iki kez', a => { a.guc = [['w_ilk', 1], ['w_ilk', 1]]; });
  await ret('aşırı seviye', a => { a.guc = [['w_ilk', 9999]]; });
  await ret('sıfır seviye', a => { a.guc = [['w_ilk', 0]]; });
  await ret('bozuk güç biçimi', a => { a.guc = ['w_ilk']; });
  await ret('erken efsane', a => { a.guc = [['s_efsane', 1]]; a.tiras = []; a.sure = 100; }, { puan: 4 });
  await ret('sayfadan fazla güç', a => { a.guc = [['w_ilk', 1], ['w_zayif', 1], ['c_acilis', 1], ['w_vur', 1]]; a.tiras = []; a.sure = 100; }, { puan: 3 });
  await ret('masada olmayan basamak', a => { a.masa = { can: 7 }; });
  await ret('bilinmeyen geliştirme', a => { a.masa = { ucmak: 1 }; });
  await ret('bilinmeyen alan', a => { a.hile = 1; });
  await ret('eksik build', a => { delete a.guc; });
  await ret('bilinmeyen konuk', a => { a.konuk = 'batman'; });
  await ret('süre kısa', () => {}, { ms: enAzSure(p) - 500 });
  await ret('dövüş süresi kısa', a => { a.sure = 1; });
  await ret('dövüş süresi gerçek süreden uzun', a => { a.sure = Math.ceil(ms / 1000) + 60; });
  await ret('çok yüksek sayfa', () => {}, { puan: 900 });
  await ret('kesirli sayfa', () => {}, { puan: p + 0.5 });
  await ret('günün sayısında yanlış masa', a => { a.gun = bugun; }, { mod: 'gunluk' });
  await ret('normal koşuda gün', a => { a.gun = bugun; });
  const gunun = yapi(kosular[8]);
  for (const [ad, boz] of [['yanlış silah', a => { a.silah = DOVUS_SILAH.find(q => q !== a.silah); a.tiras = []; }],
    ['eski gün', a => { a.gun = '2020-01-01'; }], ['yardımcı mod', a => { a.yardim = 1; }]]) {
    const a = structuredClone(gunun);
    boz(a);
    assert.equal((await gonder(kosular[8].dalga, a, sureMs(kosular[8]), 'gunluk')).durum, 'reddedildi', 'günün sayısı: ' + ad);
  }

  // Sıralama: oyuncu başına en yüksek sayfa ve o koşunun build'i; reddedilenler görünmez.
  const en = Math.max(...kosular.filter(o => o.mod !== 'gunluk').map(o => o.dalga));
  await db.exec('set role anon');
  const l = await tek("select public.hn_siralama('fightnerd', 'kosu') r");
  assert.equal(l.toplam, 1);
  assert.equal(Number(l.satirlar[0].puan), en);
  assert.equal(l.satirlar[0].dogrulama, 'sinir');
  for (const alan of ['silah', 'tiras', 'guc', 'masa', 'skor']) assert.ok(alan in l.satirlar[0].ayrinti, alan);
  assert.ok(!('sure' in l.satirlar[0].ayrinti));
  const prof = await tek("select public.hn_fightnerd_en_iyi('DOVUSCU') r");
  assert.equal(prof.satirlar.filter(s => s.mod === 'kosu').length, 5);
  assert.equal(prof.satirlar.filter(s => s.mod === 'gunluk').length, 2);
  assert.ok(prof.satirlar[0].ayrinti.silah);
  assert.equal((await tek("select public.hn_fightnerd_en_iyi('yok') r")).error, 'err_yok');
  await db.exec('reset role');
});

test('hn_huni · üç adsız sayı, saatlik sınır, yalnız yönetici okur, ikinci uygulama', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  const yonetici = randomUUID(), uye = randomUUID();
  for (const [id, ad, rol] of [[yonetici, 'mudur', 'admin'], [uye, 'ali', 'user']]) {
    await db.query('insert into auth.users values ($1)', [id]);
    await db.query('insert into public.profiles(id,username,role) values ($1,$2,$3)', [id, ad, rol]);
  }
  const gir = async (rol, id = '') => {
    await db.exec('reset role; set role ' + rol);
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  };
  const say = (oyun, olay) => db.query('select public.hn_huni($1,$2)', [oyun, olay]);
  const oku = async (gun = 14) => (await db.query('select public.hn_yonetim_huni($1) r', [gun])).rows[0].r;

  await gir('anon');
  for (const olay of ['acildi', 'acildi', 'acildi', 'bitti', 'bitti', 'dondu']) await say('runnerd', olay);
  for (const [oyun, olay] of [['yok', 'acildi'], ['runnerd', 'yok'], [null, 'acildi'], ['runnerd', null]]) await say(oyun, olay);
  await gir('authenticated', uye);
  await say('candynerd', 'acildi');
  await assert.rejects(oku(), { code: '42501' });
  await assert.rejects(db.query('select * from hn.huni'), { code: '42501' });
  await gir('anon');
  await assert.rejects(oku(), { code: '42501' });

  await gir('authenticated', yonetici);
  const { satirlar } = await oku();
  assert.deepEqual(satirlar.map(({ gun, ...s }) => s), [
    { oyun: 'candynerd', acildi: 1, bitti: 0, dondu: 0 },
    { oyun: 'runnerd', acildi: 3, bitti: 2, dondu: 1 }]);
  await assert.rejects(oku(0), { code: '22023' });

  // Sınır oyun ve olay başınadır: dolan sayaç sessizce artmaz, öbürleri sayılır.
  await gir('anon');
  for (let i = 0; i < 505; i++) await say('ballnerd', 'acildi');
  await say('ballnerd', 'bitti');
  await db.exec('reset role');
  await db.exec(await readFile(new URL('20261229000000_hn_huni.sql', dizin), 'utf8'));
  await gir('authenticated', yonetici);
  assert.deepEqual((await oku()).satirlar.map(s => [s.oyun, s.acildi, s.bitti]),
    [['ballnerd', 500, 1], ['candynerd', 1, 0], ['runnerd', 3, 2]]);
});
