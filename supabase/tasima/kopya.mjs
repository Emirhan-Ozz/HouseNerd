// Canlının yedeğinden bellekte birebir kopya kurar. Canlıya bağlanmaz.
// Yedek depo dışındadır (hesap ve şifre özetleri içerir): NERDHOUSE_YEDEK ya da ~/NerdHouse-yedek/2026-12-27.
import { readFile, readdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';

export const YEDEK = process.env.NERDHOUSE_YEDEK || join(homedir(), 'NerdHouse-yedek', '2026-12-27');
const WORDNERD = process.env.WORDNERD_DEPO || 'C:/GitHub/WordNerd-giris';

export async function yedekOku() {
  const d = {}, veri = {};
  for (const ad of (await readdir(YEDEK)).filter(a => a.endsWith('.json')).sort()) {
    const y = JSON.parse(await readFile(join(YEDEK, ad), 'utf8'))[0].yedek;
    if (y.veri) { Object.assign(veri, y.veri); delete y.veri; Object.assign(d, y); } else Object.assign(veri, y);
  }
  return { ...d, veri };
}

// Tablonun parmak izi: canlıda yedekle birlikte alınan hesabın aynısı.
export async function iz(db, tablo) {
  const { rows: [r] } = await db.query(`select count(*)::int n, md5(string_agg(j::text, E'\\n' order by j::text collate "C")) m
    from (select to_jsonb(t) j from ${tablo} t) x`);
  return r;
}

export async function yetimler(db) {
  const { rows } = await db.query(`select c.conname, c.conrelid::regclass::text t, c.confrelid::regclass::text u,
    (select string_agg(format('t.%I = u.%I', a.attname, b.attname), ' and ') from unnest(c.conkey, c.confkey) k(x, y)
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.x join pg_attribute b on b.attrelid = c.confrelid and b.attnum = k.y) es,
    (select string_agg(format('t.%I is not null', a.attname), ' and ') from unnest(c.conkey) k(x)
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.x) dolu
    from pg_constraint c where c.contype = 'f' and c.conparentid = 0`);
  let n = 0;
  for (const f of rows) n += (await db.query(`select count(*)::int n from ${f.t} t where ${f.dolu} and not exists (select 1 from ${f.u} u where ${f.es})`)).rows[0].n;
  return { bag: rows.length, yetim: n };
}

const sqlOku = async (dizin, sec = () => true) => {
  const adlar = (await readdir(dizin)).filter(a => a.endsWith('.sql') && sec(a)).sort();
  return Promise.all(adlar.map(async a => [a, (await readFile(join(dizin, a), 'utf8')).replace(/\r/g, '')]));
};

export async function kopya() {
  const y = await yedekOku();
  const db = new PGlite({ extensions: { pgcrypto } });
  const kolon = t => y.kolonlar.filter(k => k.startsWith(t + '.')).map(k => k.slice(t.length + 1));
  // auth tabloları: canlıdaki kolonlar, kopyada sade türlerle.
  const authTablo = t => `create table ${t} (${kolon(t).map(k => {
    const [, ad, tur] = k.match(/^(\S+) (.+?) (YES|NO) /);
    if (ad === 'confirmed_at') return `confirmed_at timestamptz generated always as (least(email_confirmed_at, phone_confirmed_at)) stored`;
    if (t === 'auth.identities' && ad === 'email') return `email text generated always as (lower(identity_data ->> 'email')) stored`;
    return `${ad} ${tur}${ad === 'id' ? ' primary key' : ''}${t === 'auth.identities' && ad === 'user_id' ? ' references auth.users on delete cascade' : ''}`;
  }).join(', ')})`;
  await db.exec(`set timezone = 'UTC';
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema extensions; create extension pgcrypto with schema extensions;
    grant usage on schema extensions to anon, authenticated, service_role;
    create schema cron; create table cron.job(jobname text, schedule text, command text);
    create function cron.schedule(a text, b text, c text) returns bigint language sql as $$ insert into cron.job values (a, b, c); select 1::bigint $$;
    create schema realtime; create table realtime.messages(topic text, extension text, payload jsonb, event text, private boolean); alter table realtime.messages enable row level security;
    create function realtime.topic() returns text language sql stable as $$ select current_setting('realtime.topic', true) $$;
    create function realtime.send(jsonb, text, text, boolean default true) returns void language sql as $$ select $$;
    create schema auth; ${authTablo('auth.users')}; ${authTablo('auth.identities')};
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    create function auth.role() returns text language sql stable as $$ select nullif(current_setting('request.jwt.claim.role', true), '') $$;
    grant usage on schema auth, public to anon, authenticated, service_role;
    alter default privileges in schema public grant truncate, references, trigger, maintain on tables to service_role; -- canlıdaki gibi
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`);
  // Supabase'in kendi koyduğu işlev; WordNerd yalnızca yetkisini kısar.
  await db.exec(y.fonksiyonlar.find(f => f.ad.startsWith('rls_auto_enable')).tanim);
  const sira = [...await sqlOku(join(WORDNERD, 'supabase/migrations')),
    ...await sqlOku(new URL('../migrations/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'), a => a < '20261227050000')];
  for (const [ad, sql] of sira) {
    try { await db.exec(sql.replace(/create extension if not exists pg_cron[^;]*;/, '')); }
    catch (e) { throw new Error(`${ad}: ${e.message}`); }
  }
  // Veri: tetikler ve bağlar yüklemede susar, sonra yetim satır aranır.
  await db.exec(`set session_replication_role = replica`);
  const { rows: tablolar } = await db.query(`select n.nspname || '.' || c.relname ad from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where c.relkind = 'r' and (n.nspname in ('public', 'private') or n.nspname = 'auth')`);
  await db.exec(`truncate ${tablolar.map(t => t.ad).join(', ')}`);
  for (const [ad, v] of Object.entries(y.veri)) {
    const { rows } = await db.query(`select string_agg(quote_ident(attname), ', ') k from pg_attribute
      where attrelid = $1::regclass and attnum > 0 and not attisdropped and attgenerated = ''`, [ad]);
    await db.query(`insert into ${ad} (${rows[0].k}) overriding system value select ${rows[0].k} from jsonb_populate_recordset(null::${ad}, $1::jsonb)`, [JSON.stringify(v.satirlar)]);
  }
  for (const s of y.siralar) await db.query(`select setval($1::regclass, $2)`, [`${s.schemaname}.${s.sequencename}`, s.last_value]);
  await db.exec(`set session_replication_role = origin`);
  return { db, y, tablolar: tablolar.map(t => t.ad) };
}

// Kısıt, dizin, işlev, kural ve yetki tanımları canlıdakiyle aynı mı?
export async function semaFarki(db, y) {
  let n = 0;
  const q = async s => (await db.query(s)).rows.map(r => r.x);
  const S = `n.nspname in ('public','private','hn')`;
  const fark = (ad, yerel, canli) => {
    const sade = x => x.replace(/\r/g, ''), A = new Set(yerel.map(sade)), B = new Set(canli.map(sade));
    const eksik = [...B].filter(x => !A.has(x)), fazla = [...A].filter(x => !B.has(x)); n += eksik.length + fazla.length;
    console.log(`${ad}: ${B.size - eksik.length}/${B.size} aynı`, ...eksik.map(x => '\n  yalnız canlıda ' + x.slice(0, 200)), ...fazla.map(x => '\n  yalnız burada ' + x.slice(0, 200)));
  };
  fark('kısıt', await q(`select conrelid::regclass::text||' '||conname||' '||pg_get_constraintdef(c.oid) x from pg_constraint c join pg_namespace n on n.oid=c.connamespace where contype not in ('n','t') and ${S}`), y.kisitlar);
  fark('indeks', await q(`select indexdef x from pg_indexes where schemaname in ('public','private','hn')`), y.indeksler);
  fark('işlev', await q(`select pg_get_functiondef(p.oid) x from pg_proc p join pg_namespace n on n.oid=p.pronamespace where ${S}`), y.fonksiyonlar.map(f => f.tanim));
  fark('politika', await q(`select tablename||policyname||cmd||roles::text||coalesce(qual,'') x from pg_policies where schemaname <> 'realtime'`), y.politikalar.map(p => p.tablename + p.policyname + p.cmd + (Array.isArray(p.roles) ? `{${p.roles}}` : p.roles) + (p.qual ?? '')));
  fark('kolon', await q(`select table_schema||'.'||table_name||'.'||column_name||' '||data_type||' '||is_nullable||' '||coalesce(column_default,'')||' '||is_generated||' '||is_identity x from information_schema.columns where table_schema in ('public','private','hn')`), y.kolonlar.filter(k => !k.startsWith('auth.')).map(k => k.replace('encode(gen_random_bytes', 'encode(extensions.gen_random_bytes')));
  const acl = x => x.replace(/\{(.*)\}/, (_, l) => '{' + l.split(',').sort() + '}');
  fark('yetki', (await q(`select n.nspname||'.'||c.relname||' '||coalesce(c.relacl::text,'')||' rls='||c.relrowsecurity::text x from pg_class c join pg_namespace n on n.oid=c.relnamespace where ${S} and c.relkind in ('r','p')`)).map(acl), y.tablo_izin.map(acl));
  return n;
}

if (process.argv[1]?.endsWith('kopya.mjs')) {
  const { db, y, tablolar } = await kopya();
  console.log((await db.query('select version()')).rows[0].version.slice(0, 16), 'kopya kuruldu');
  let ayni = 0;
  for (const t of tablolar) {
    const a = await iz(db, t), b = y.veri[t] || { n: 0, md5: null };
    if (a.n === b.n && a.m === b.md5) ayni++; else console.log('FARK', t, a.n, b.n);
  }
  console.log(`parmak izi aynı: ${ayni}/${tablolar.length} tablo, canlıda satırı olup kopyada olmayan: ${Object.keys(y.veri).filter(t => !tablolar.includes(t)).length}`);
  console.log(await yetimler(db));
  await semaFarki(db, y);
}
