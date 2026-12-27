// node supabase/test/calistir.mjs · yalnız bellekte, WordNerd'e bağlanmaz.
import { PGlite } from '@electric-sql/pglite';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';

const dizin = new URL('../migrations/', import.meta.url);
const oyunlar = ['ballnerd', 'blocknerd', 'candynerd', 'chessnerd', 'fastnerd', 'fightnerd', 'noworrynerd', 'runnerd', 'tennisnerd'];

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
  const sql = await Promise.all((await readdir(dizin)).filter(a => a.endsWith('.sql')).sort()
    .map(a => readFile(new URL(a, dizin), 'utf8')));
  async function uygula() { for (const metin of sql) await db.exec(metin); }
  await uygula();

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
  await uygula(); // ikinci uygulama veriyi ve izinleri bozmamalı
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
