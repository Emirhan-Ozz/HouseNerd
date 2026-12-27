// node supabase/test/calistir.mjs · yalnız bellekte, WordNerd'e bağlanmaz.
import { PGlite } from '@electric-sql/pglite';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';

const dizin = new URL('../migrations/', import.meta.url);
const oyunlar = ['ballnerd', 'blocknerd', 'candynerd', 'chessnerd', 'fastnerd', 'fightnerd', 'noworrynerd', 'runnerd', 'tennisnerd'];

async function uygula(db) {
  const dosyalar = (await readdir(dizin)).filter(ad => ad.endsWith('.sql')).sort();
  for (const ad of dosyalar) await db.exec(await readFile(new URL(ad, dizin), 'utf8'));
}

async function zemin(db) {
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable set search_path = ''
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    create table public.profiles(
      id uuid primary key references auth.users on delete cascade, username text unique,
      role text not null default 'user', is_demo boolean default false, avatar jsonb);
    create table public.follows(
      follower uuid references public.profiles on delete cascade,
      followee uuid references public.profiles on delete cascade,
      created_at timestamptz default now(), primary key(follower, followee));
    grant select on public.profiles, public.follows to anon, authenticated;
    create function public.take_attempt(kind text, key text, max_count integer, window_seconds integer)
      returns boolean language sql set search_path = '' as $$ select true $$;
    revoke execute on function public.take_attempt(text,text,integer,integer) from public;
    grant execute on function public.take_attempt(text,text,integer,integer) to service_role;
    -- Supabase varsayılanları gibi geniş başla. Migration'ın geri aldığını da sına.
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
  `);
}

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
  assert.deepEqual(await tumu(), [{ sahip: veli, oyun: 'runnerd', surum: 1, veri: { para: 42 } }]);
});

// Dahili FK tetikleyicileri yeni HouseNerd tablolarına ait referansları uygular.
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
  assert.deepEqual(await wordnerdDurumu(db), wordnerd);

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
    insert into public.hn_mac_taraf (mac, taraf, sahip, bildirim, bildirim_at) values
      ($1, 1, $2, '{"kazanan":1}', now()), ($1, 2, $3, '{"kazanan":1}', now()),
      ($4, 1, $5, null, null)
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
    hn_mac_taraf: `(mac, taraf, sahip) values ('${baskaMac}', 2, '${ali}')`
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
    return Promise.all(Object.keys(tablolar).map(tablo =>
      oku(tablo, '*', tablo === 'hn_mac_taraf' ? 'mac, taraf' : 1)));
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
      assert.deepEqual(await oku('hn_oyun', 'oyun'), [{ oyun: 'runnerd' }, { oyun: 'tennisnerd' }]);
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
  assert.deepEqual(await wordnerdDurumu(db), wordnerd);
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
    insert into public.hn_mac_taraf (mac, taraf, sahip) values ($1, 2, $2)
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
