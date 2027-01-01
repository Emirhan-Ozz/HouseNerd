// Skin kilitleri: liste, ilerleme, save_avatar ve clean_avatar. node supabase/test/skin.mjs (calistir.mjs de yükler)
import { PGlite } from '@electric-sql/pglite';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { SART, SKIN } from '../../oyunlar/ortak/js/skin-liste.js';
import { BASLANGIC } from '../../oyunlar/chessnerd/assets/js/satranc.js';
import { BOLUM, uygula, zemin } from './zemin.mjs';

test('Skin migration dosyası listeyle aynı', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../skin-uret.mjs', import.meta.url)), '--kontrol']);
});

async function kur(t) {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  const uyeAc = async (ad, rol = 'user') => {
    const id = randomUUID();
    await db.exec('reset role');
    await db.query('insert into auth.users values ($1)', [id]);
    await db.query('insert into public.profiles(id,username,role) values ($1,$2,$3)', [id, ad, rol]);
    return id;
  };
  const gir = async (rol, id = '') => {
    await db.exec('reset role; set role ' + rol);
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  };
  const tek = async (q, p) => Object.values((await db.query(q, p)).rows[0])[0];
  /** Üyenin onaylı sonucu. gun: kaç gün önce başladı; bitis ertesi güne kaymış olabilir. */
  const sonuc = async (sahip, oyun, mod, puan, ayrinti = {}, { gun = 0, durum = 'onayli', gec = 0 } = {}) => {
    await db.exec('reset role');
    const { dogrulama } = (await db.query('select dogrulama from public.hn_oyun where oyun = $1 and mod = $2', [oyun, mod])).rows[0];
    // Bugün öğlen (İstanbul): gece yarısına yakın koşan test gün atlamasın.
    const an = `(date_trunc('day', now() at time zone 'Europe/Istanbul') + interval '12 hours') at time zone 'Europe/Istanbul' - make_interval(days => ${gun})`;
    if (dogrulama === 'iki_taraf') {
      const rakip = await uyeAc('r' + randomUUID().slice(0, 8)), mac = randomUUID();
      await db.query(`insert into public.hn_mac(id,kuran,oyun,mod,baslangic,bitis,durum,kazanan) values ($1,$2,$3,$4,${an},${an},'onayli',$5)`, [mac, sahip, oyun, mod, puan === 0.5 ? null : puan ? 1 : 2]);
      for (const [taraf, kim] of [[1, sahip], [2, rakip]]) {
        await db.query(`insert into public.hn_mac_taraf(mac,taraf,sahip${BOLUM ? ',oyun' : ''}) values ($1,$2,$3${BOLUM ? `,'${oyun}'` : ''})`, [mac, taraf, kim]);
      }
      await db.query(`insert into public.hn_sonuc(sahip,oyun,mod,mac,puan,sure_ms,bitis,ayrinti,durum,dogrulama) values ($1,$2,$3,$4,$5,1000,${an},$6,$7,'iki_taraf')`, [sahip, oyun, mod, mac, puan, ayrinti, durum]);
      return;
    }
    const bilet = await tek(`insert into public.hn_bilet(sahip,oyun,mod,tohum,baslangic,son_kullanim) values ($1,$2,$3,1,${an},${an} + interval '1 day') returning id`, [sahip, oyun, mod]);
    // Önce bekleyen satır: FightNerd'in tetiği (hn_fightnerd_denetle) burada denenmeyen build ayrıntısını sormasın.
    const id = await tek(`insert into public.hn_sonuc(sahip,oyun,mod,bilet,puan,sure_ms,bitis,ayrinti,durum,dogrulama)
      values ($1,$2,$3,$4,$5,1000,${an} + make_interval(hours => $6),$7,'bekliyor',$8) returning id`, [sahip, oyun, mod, bilet, puan, gec, ayrinti, dogrulama]);
    await db.query('update public.hn_sonuc set durum = $2 where id = $1', [id, durum]);
  };
  const skinler = async id => { await gir('authenticated', id); return tek('select public.hn_skinler()'); };
  const kaydet = async (id, avatar) => { await gir('authenticated', id); return tek('select public.save_avatar($1)', [avatar]); };
  return { db, uyeAc, gir, tek, sonuc, skinler, kaydet };
}

test('hn_skinler · liste eksiksiz, yeni üyede yalnız ücretsizler açık, misafire ve girişsize kapalı', async t => {
  const { uyeAc, gir, tek, skinler } = await kur(t);
  const ali = await uyeAc('ali'), misafir = await uyeAc('konuk', 'guest');
  const r = await skinler(ali);
  assert.equal(r.ok, true);
  assert.deepEqual(r.skinler, Object.keys(SKIN).sort().flatMap(o => SKIN[o].map(([y, id, , s]) => [y, id, s && o + ':' + s])));
  assert.deepEqual(Object.keys(r.sartlar).sort(), Object.entries(SART).flatMap(([o, l]) => Object.keys(l).map(k => o + ':' + k)).sort());
  for (const [id, s] of Object.entries(r.sartlar)) {
    const [o, k] = id.split(':');
    assert.deepEqual(s, { hedef: SART[o][k][0], durum: 0, acik: false }, id);
  }
  await gir('authenticated', misafir);
  await assert.rejects(tek('select public.hn_skinler()'), { code: '42501' });
  await gir('anon');
  await assert.rejects(tek('select public.hn_skinler()'), { code: '42501' });
  await assert.rejects(tek('select count(*) from hn.skin'), { code: '42501' });
});

test('save_avatar · kilitli skin kaydedilmez, ücretsiz ve kazanılmış olan kaydedilir; WordNerd kilitleri aynı kalır', async t => {
  const { db, uyeAc, tek, sonuc, kaydet, gir } = await kur(t);
  const ali = await uyeAc('ali'), veli = await uyeAc('veli'), mudur = await uyeAc('mudur', 'admin');
  const istek = { skin: 's1', hair: 'curly', hairColor: 'h1', face: 'wink', bg: 'ballnerd-masa', outfit: 'ballnerd-yelek', hat: 'ballnerd-sekiz',
    glasses: 'ballnerd-toplar', title: 'ballnerd-istakaci', banner: 'ballnerd-salon', frame: 'ballnerd-bant', renk: 'ballnerd-cuha' };
  let r = await kaydet(ali, istek);
  const acik = { skin: 's1', hair: 'curly', hairColor: 'h1', face: 'smile', bg: 'b1', outfit: 'tshirt', hat: 'none',
    glasses: 'ballnerd-toplar', title: 'ballnerd-istakaci', banner: 'none', frame: 'none', renk: 'ballnerd-cuha' };
  assert.deepEqual(r, { ok: true, avatar: acik });

  // Kaptan Köpük'ü yenince yalnız onun ve ilk galibiyetin skinleri açılır; başka üyeyi etkilemez.
  await sonuc(ali, 'ballnerd', '8', 1, { seviye: 5, sure_ms: 400000 });
  await db.exec('reset role');
  await db.query("insert into private.kazanilan values ($1, 'streak3')", [ali]);
  r = await kaydet(ali, { ...istek, renk: 'ballnerd-gece' });
  assert.deepEqual(r.avatar, { ...acik, face: 'wink', outfit: 'ballnerd-yelek', renk: 'ballnerd-gece' });
  assert.deepEqual((await kaydet(veli, istek)).avatar, acik);

  // Yuvası tutmayan, uydurma ya da nesne olmayan değer varsayılana döner.
  r = await kaydet(ali, { hat: 'ballnerd-toplar', bg: 'ballnerd-yok', renk: 'blocknerd', title: { a: 1 }, frame: null });
  assert.deepEqual([r.avatar.hat, r.avatar.bg, r.avatar.renk, r.avatar.title, r.avatar.frame], ['none', 'b1', 'none', 'none', 'none']);
  assert.deepEqual(await kaydet(ali, []), { ok: false, error: 'err_bad_request' });

  // Yönetici "hepsini aç"ı kullanıyorsa kilide takılmaz.
  assert.equal((await kaydet(mudur, istek)).avatar.frame, 'none');
  await db.exec('reset role');
  await db.query('update public.profiles set unlock_all = true where id = $1', [mudur]);
  assert.deepEqual((await kaydet(mudur, istek)).avatar, istek);

  // Okurken kilide bakılmaz, sezon unvanı ve eski (renk alanı olmayan) avatar bozulmaz.
  await gir('service_role'); await db.exec('reset role');
  assert.deepEqual(await tek("select private.clean_avatar($1, '[]')", [istek]), istek);
  assert.equal(await tek(`select private.clean_avatar('{"title":"s3_daily_1"}', '[{"season":3,"board":"daily","rank":1}]') ->> 'title'`), 's3_daily_1');
  assert.equal(await tek(`select private.clean_avatar('{"hat":"cap"}', '[]') ->> 'renk'`), 'none');
  assert.deepEqual(await tek("select avatar from public.profiles where id = $1", [ali]), r.avatar);
});

test('skin_ilerleme · dokuz oyunun şartları', async t => {
  const { uyeAc, sonuc, skinler } = await kur(t);
  const ali = await uyeAc('ali'), veli = await uyeAc('veli');
  const bak = async (beklenen, kim = ali) => {
    const { sartlar } = await skinler(kim);
    for (const [id, durum] of Object.entries(beklenen)) {
      assert.equal(Number(sartlar[id].durum), durum, id);
      assert.equal(sartlar[id].acik, durum >= sartlar[id].hedef, id);
    }
  };

  // 8BallNerd: seri kaybedince kırılır, süre sınırı ve yarım kalmış maç, canlı maç.
  for (const [i, p] of [1, 1, 0, 1].entries()) await sonuc(ali, 'ballnerd', i % 2 ? '9' : '8', p, { seviye: 1, sure_ms: 300000 }, { gun: 9 - i });
  await sonuc(ali, 'ballnerd', '8', 1, { seviye: 10, sure_ms: 1000, eksik_sure: true }, { gun: 1 });
  await bak({ 'ballnerd:ilkmac': 1, 'ballnerd:on': 5, 'ballnerd:uc': 2, 'ballnerd:arkadas': 0, 'ballnerd:bes': 0, 'ballnerd:nerdy': 1, 'ballnerd:hizli': 0 });
  await sonuc(ali, 'ballnerd', 'canli-8', 1, { sure_ms: 299999 });
  await sonuc(ali, 'ballnerd', '8', 0, { seviye: 5 }, { gec: 1 });
  await bak({ 'ballnerd:uc': 2, 'ballnerd:arkadas': 1, 'ballnerd:hizli': 1, 'ballnerd:bes': 0, 'ballnerd:on': 7 });
  // Seri yalnız bilgisayara karşıdır: iki galibiyetin arasındaki canlı yenilgi bozmaz.
  await sonuc(veli, 'ballnerd', '8', 1, {}, { gun: 5 });
  await sonuc(veli, 'ballnerd', 'canli-8', 0, {}, { gun: 4 });
  await sonuc(veli, 'ballnerd', '9', 1, {}, { gun: 3 });
  await bak({ 'ballnerd:uc': 2, 'ballnerd:ilkmac': 1, 'ballnerd:arkadas': 1 }, veli);

  // BlockNerd ve CandyNerd: bölüm başına en iyi yıldız bir kez sayılır, onaysız sonuç sayılmaz.
  for (let b = 1; b <= 10; b++) await sonuc(ali, 'blocknerd', 'bolum', b, { yildiz: 2 });
  await sonuc(ali, 'blocknerd', 'bolum', 1, { yildiz: 3 });
  await sonuc(ali, 'blocknerd', 'bolum', 11, { yildiz: 3 }, { durum: 'reddedildi' });
  await sonuc(ali, 'blocknerd', 'sonsuz', 2000, { kombo: 4 });
  await bak({ 'blocknerd:on': 10, 'blocknerd:elli': 10, 'blocknerd:y30': 21, 'blocknerd:y150': 21, 'blocknerd:s2': 2000, 'blocknerd:s6': 2000, 'blocknerd:k5': 4 });
  // Kombo bölümde de sayılır; yıldızı olmayan eski satır yıldız getirmez.
  await sonuc(ali, 'blocknerd', 'bolum', 12, { kombo: 5 });
  await bak({ 'blocknerd:k5': 5, 'blocknerd:on': 10, 'blocknerd:y30': 21 });
  await sonuc(ali, 'candynerd', 'bolum', 1, { yildiz: 99 });
  await sonuc(ali, 'candynerd', 'telas', 24999);
  await bak({ 'candynerd:ilk': 1, 'candynerd:on': 1, 'candynerd:yuz': 1, 'candynerd:yildiz30': 3, 'candynerd:telas': 24999 });

  // ChessNerd: seviye yalnız yenilen rakip için; mat 15 hamleyi (30 yarım hamle) geçmez.
  const hamle = n => Array.from({ length: n }, () => 'a2a3');
  await sonuc(ali, 'chessnerd', 'bot', 1, { seviye: 4, neden: 'mat', hamleler: hamle(31), bas: BASLANGIC });
  await sonuc(ali, 'chessnerd', 'bot', 0, { seviye: 8, neden: 'mat', hamleler: hamle(10) });
  await sonuc(ali, 'chessnerd', 'bot', 0.5, { seviye: 6, neden: 'pat', hamleler: hamle(161) });
  await bak({ 'chessnerd:ilk': 1, 'chessnerd:dort': 1, 'chessnerd:alti': 0, 'chessnerd:sekiz': 0, 'chessnerd:cabuk': 0, 'chessnerd:sabir': 81, 'chessnerd:canli': 0 });
  await sonuc(ali, 'chessnerd', 'bot', 1, { seviye: 1, neden: 'mat', hamleler: hamle(30), bas: BASLANGIC });
  await sonuc(ali, 'chessnerd', 'bot', 1, { seviye: 8, neden: 'mat', hamleler: hamle(2), bas: '8/8/8/8/8/8/8/K1k5 w - - 0 1' });
  await sonuc(ali, 'chessnerd', 'canli', 0, { neden: 'terk', hamleler: hamle(5) });
  await bak({ 'chessnerd:cabuk': 1, 'chessnerd:canli': 1, 'chessnerd:ilk': 1, 'chessnerd:sekiz': 0 });

  // FastNerd: toplam yol, kutu arabası; seri başlangıç gününe bakar.
  for (let g = 0; g < 7; g++) await sonuc(ali, 'fastnerd', 'gunluk', 100, { metre: 500, araba: 'karton' }, { gun: g, gec: 14 });
  await sonuc(ali, 'fastnerd', 'sonsuz', 100, { metre: 3000, araba: 'x' });
  await bak({ 'fastnerd:bin': 1000, 'fastnerd:ucbin': 3000, 'fastnerd:yedibin': 3000, 'fastnerd:maraton': 6500, 'fastnerd:kutu': 500, 'fastnerd:gun': 1, 'fastnerd:hafta': 7 });
  // RunNerd: bir gün atlanınca seri baştan.
  for (const g of [0, 1, 2, 4, 5]) await sonuc(ali, 'runnerd', 'gunluk', 10, { metre: 2199 }, { gun: g });
  await bak({ 'runnerd:ilk': 1, 'runnerd:bin': 1000, 'runnerd:tur': 3, 'runnerd:sekiz': 3, 'runnerd:besbin': 2199, 'runnerd:gun': 1, 'runnerd:hafta': 3 });

  // FightNerd: 5. sayfayı geçmek 6. sayfadır.
  await sonuc(ali, 'fightnerd', 'kosu', 5);
  await bak({ 'fightnerd:ilk': 1, 'fightnerd:d5': 5, 'fightnerd:d10': 5, 'fightnerd:gun3': 0 });
  for (const g of [1, 2, 3]) await sonuc(ali, 'fightnerd', 'gunluk', 6, {}, { gun: g });
  await bak({ 'fightnerd:d5': 6, 'fightnerd:gun3': 3 });

  // NoWorryNerd: madalya en iyi puandan; kaptan için gümüş.
  await sonuc(ali, 'noworrynerd', 'yengec', 9200);
  await sonuc(ali, 'noworrynerd', 'yengec', 100);
  await sonuc(ali, 'noworrynerd', 'zar', 100);
  await sonuc(ali, 'noworrynerd', 'goz', 4199);
  await bak({ 'noworrynerd:ilk': 1, 'noworrynerd:bes': 2, 'noworrynerd:altin1': 1, 'noworrynerd:altin6': 1, 'noworrynerd:kare': 0, 'noworrynerd:kirk': 4, 'noworrynerd:tekrar': 4 });
  await sonuc(ali, 'noworrynerd', 'zar', 101);
  await bak({ 'noworrynerd:kare': 1, 'noworrynerd:kirk': 5 });
  await sonuc(ali, 'noworrynerd', 'cay', 1e9, { ara: 1 }); // süren oyunun ara durumu: madalyası sayılır, oyun sayısı artmaz
  await bak({ 'noworrynerd:tekrar': 5, 'noworrynerd:bes': 3 });

  // TennisNerd: iki spor, sıfır çekmek, bozuk ayrıntı hata vermez.
  await sonuc(ali, 'tennisnerd', 'tenis-bot', 1, { kazanan: 0, setler: [[6, 0], [6, 1]], ralli: 19 });
  await sonuc(ali, 'tennisnerd', 'tenis-bot', 1, { kazanan: 7, setler: 'x', ralli: 'çok' });
  await sonuc(ali, 'tennisnerd', 'tenis-bot', 1, { kazanan: 0, setler: [] });
  await bak({ 'tennisnerd:ilkmac': 1, 'tennisnerd:ilkgalip': 1, 'tennisnerd:cift': 1, 'tennisnerd:ralli20': 19, 'tennisnerd:sifir': 0, 'tennisnerd:arkadas': 0 });
  await sonuc(ali, 'tennisnerd', 'tenis-bot', 1, { kazanan: 0, setler: [[6, 0], [6]] });
  await sonuc(ali, 'tennisnerd', 'tenis-bot', 1, { kazanan: 0, setler: [[6, 0], [6, 1]] });
  await sonuc(ali, 'tennisnerd', 'masa-bot', 1, { kazanan: 0, setler: [[11, 0], [11, 2]] });
  await bak({ 'tennisnerd:sifir': 0 });
  await sonuc(ali, 'tennisnerd', 'masa-mac', 1, { kazanan: 1, setler: [[0, 11], [1, 11]], ralli: 40 }); // masa tenisinde set başına bir sayı verilebilir
  await bak({ 'tennisnerd:cift': 2, 'tennisnerd:ralli40': 40, 'tennisnerd:sifir': 1, 'tennisnerd:arkadas': 1 });

  const selin = await uyeAc('selin');
  assert.ok(Object.values((await skinler(selin)).sartlar).every(s => !s.acik && Number(s.durum) === 0), 'başkasının sonucu sayılmaz');
});

test('Bilgisayara karşı bilardo ve satranç: bilet alır, sonucu onaylanır, sıralamada görünmez', async t => {
  const { db, uyeAc, gir, tek } = await kur(t);
  const ali = await uyeAc('ali');
  for (const [oyun, mod] of [['ballnerd', '8'], ['ballnerd', '9'], ['chessnerd', 'bot']]) {
    await gir('authenticated', ali);
    const { bilet } = await tek('select public.hn_basla($1,$2,$3)', [oyun, mod, ali]);
    assert.equal((await tek('select public.hn_bitir($1,1,$2)', [bilet, { seviye: 2 }])).error, 'err_too_fast');
    const ikinci = (await tek('select public.hn_basla($1,$2,$3)', [oyun, mod, ali])).bilet;
    await db.exec('reset role');
    await db.query("update public.hn_bilet set baslangic = now() - interval '5 minutes' where id = $1", [ikinci]);
    await gir('authenticated', ali);
    assert.equal((await tek('select public.hn_bitir($1,1,$2)', [ikinci, { seviye: 2 }])).durum, 'onayli');
    assert.equal((await tek('select public.hn_siralama($1,$2)', [oyun, mod])).error, 'err_bad_request');
  }
});
