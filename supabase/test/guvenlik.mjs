import { PGlite } from '@electric-sql/pglite';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { uygula, zemin } from './zemin.mjs';
import { dogrulayici } from '../functions/hn-dogrula/dogrula.js';
import { satrancSunucusu } from '../functions/hn-satranc/oyun.js';
import { supabase } from '../functions/_shared/istek.js';

const acik = new Set(`blocknerd_bolumler blocknerd_siralama candy_bolumler candy_siralama huni
  fastnerd_en_iyi fightnerd_en_iyi gecmis noworry_zar profil rating_oku rating_seyri
  rating_siralama runnerd_en_iyi siralama`.split(/\s+/));
const uye = new Set(`basla bitir kayit_oku kayit_yaz mac_ac mac_bildir mac_katil skinler yonetim_ad_degistir
  yonetim_geri_al yonetim_gunluk_oku yonetim_huni yonetim_hesap_sil yonetim_oyuncu_oku yonetim_oyuncu_sayfa
  yonetim_oyuncu_yaz`.split(/\s+/));
const servis = new Set(`satranc_ac satranc_bekleyen satranc_oku satranc_rating satranc_yaz
  tekrar_kesinlestir tekrar_oku rating_oku rating_seyri rating_siralama`.split(/\s+/));

async function katalog(db, bolum) {
  const { rows: erisim } = await db.query(`
    select rol from (values ('anon'), ('authenticated')) r(rol)
    where has_schema_privilege(rol,'hn','USAGE,CREATE')
       or exists (select from pg_class c join pg_namespace n on n.oid=c.relnamespace
         where nspname='hn' and relkind='v'
         and has_table_privilege(rol,c.oid,'SELECT,INSERT,UPDATE,DELETE'))`);
  assert.deepEqual(erisim, []);
  const { rows: tablolar } = await db.query(`
    select nspname, relname, relrowsecurity, relispartition,
      pg_get_userbyid(c.relowner) = current_user kuran_sahip,
      has_any_column_privilege('anon', c.oid, 'SELECT') anon_sutun,
      has_any_column_privilege('authenticated', c.oid, 'SELECT') uye_sutun,
      has_table_privilege('anon', c.oid, 'SELECT') anon,
      has_table_privilege('authenticated', c.oid, 'SELECT') uye,
      array(select yetki from unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']) yetki
            where has_table_privilege('service_role', c.oid, yetki)) servis,
      exists (select from (values ('anon'), ('authenticated')) r(rol)
        where has_table_privilege(rol,c.oid,'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER,MAINTAIN')
           or has_any_column_privilege(rol,c.oid,'INSERT,UPDATE,REFERENCES')) yazma,
      (select array_agg(polcmd order by polname) from pg_policy where polrelid=c.oid) kurallar,
      array(select rol::regrole::text from pg_policy, unnest(polroles) rol
            where polrelid=c.oid order by 1) roller,
      (select pg_get_expr(polqual,polrelid) from pg_policy where polrelid=c.oid) kosul
    from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where relkind in ('r','p') and (left(relname,3)='hn_' or nspname='hn'
      or (nspname='nerdhouse' and relname='tasima_islev')
      or exists (select from pg_inherits i join pg_class ana on ana.oid=i.inhparent
        where i.inhrelid=c.oid and left(ana.relname,3)='hn_'))
    order by 1,2`);
  assert.equal(tablolar.length, bolum ? 70 : 15);
  for (const t of tablolar) {
    const ad = t.nspname + '.' + t.relname;
    assert.equal(t.kuran_sahip, true, ad);
    assert.equal(t.anon_sutun, t.anon, ad);
    assert.equal(t.uye_sutun, t.uye, ad);
    assert.equal(t.relrowsecurity, true, ad);
    assert.equal(t.yazma, false, ad);
    assert.equal(t.anon, ['hn_rating','hn_rating_gecmis','hn_oyun'].includes(t.relname), ad);
    assert.equal(t.uye, t.relname.startsWith('hn_'), ad);
    const beklenen = !t.uye || t.relname === 'hn_kayit' ? []
      : t.relname.startsWith('hn_rating') ? ['SELECT'] : ['SELECT','INSERT','UPDATE','DELETE'];
    assert.deepEqual(t.servis, beklenen, ad);
    assert.deepEqual(t.kurallar, t.uye ? ['r'] : null, ad);
    assert.deepEqual(t.roller, t.anon ? ['anon','authenticated'] : t.uye ? ['authenticated'] : [], ad);
    if (t.anon) assert.equal(t.kosul, 'true', ad);
    // Hamleler, oyuncu kontrolünü bağlı oldukları oyunun RLS politikasından alır.
    else if (t.relname === 'hn_satranc_hamle')
      assert.match(t.kosul, /EXISTS .*hn_satranc_oyun o\s+WHERE \(o\.id = hn_satranc_hamle\.oyun\)/s, ad);
    else if (t.uye) assert.match(t.kosul, /auth\.uid\(\)/, ad);
  }
  const { rows: islevler } = await db.query(`
    select nspname, proname, p.oid::regprocedure::text imza, prosecdef, proconfig, prosrc,
      pg_get_userbyid(p.proowner) = current_user kuran_sahip,
      has_function_privilege('anon',p.oid,'EXECUTE') anon,
      has_function_privilege('authenticated',p.oid,'EXECUTE') uye,
      has_function_privilege('service_role',p.oid,'EXECUTE') servis
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where nspname='hn' or (nspname='public' and left(proname,3)='hn_') order by 3`);
  const sayaclar = [];
  assert.deepEqual(new Set(islevler.filter(f => f.nspname === 'public').map(f => f.proname.slice(3))),
    new Set([...acik, ...uye, ...servis]));
  for (const f of islevler) {
    const ic = f.nspname === 'hn', ad = ic ? f.proname : f.proname.slice(3);
    assert.equal(f.kuran_sahip, true, f.imza);
    assert.deepEqual(f.proconfig, ['search_path=""'], f.imza);
    assert.equal(f.anon, !ic && acik.has(ad), f.imza);
    assert.equal(f.uye, !ic && (acik.has(ad) || uye.has(ad)), f.imza);
    assert.equal(f.servis, ic ? ['oyun_mu','satranc_tur'].includes(ad) : servis.has(ad), f.imza);
    assert.equal(f.prosecdef, !ic || ['bos_maci_sil','bos_satranci_sil','fightnerd_denetle',
      'mac_kapat','noworry_galibiyet'].includes(ad), f.imza);
    if (ic && ad === 'deneme') assert.match(f.prosrc, /pg_advisory_xact_lock[^;]+;\s*return public.take_attempt/);
    else assert.doesNotMatch(f.prosrc, /public\.take_attempt/);
    if (f.prosrc.includes('hn.deneme(')) sayaclar.push(ad);
  }
  assert.deepEqual(sayaclar.sort(), ['basla','bitir','huni','mac_ac','mac_bildir','mac_katil','satranc_oku','tekrar_oku']);
  const { rows: oyunlar } = await db.query('select * from public.hn_oyun order by oyun,mod');
  return { tablolar, islevler, oyunlar };
}

for (const bolum of [false, true]) test('Güvenlik · iki tur migration, RLS ve RPC izinleri · ' +
  (bolum ? 'oyun şemaları' : 'public'), async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await db.exec(`
    create table public.words(id integer primary key, kelime text);
    insert into public.words values (1,'deneme');
    alter table public.words enable row level security;
    create policy ornek on public.words for select to authenticated using (true);
    revoke all on public.words from anon, authenticated;
    grant select on public.words to authenticated;
    create function public.wn_ornek() returns text language sql set search_path = ''
      as $$ select kelime from public.words where id=1 $$;
  `);
  const iz = async () => (await db.query(`
    select c.oid, c.relacl::text, c.relrowsecurity, polname, polroles, polqual::text,
      p.oid islev, p.proacl::text, p.proconfig, public.wn_ornek() kelime
    from pg_class c join pg_policy on polrelid=c.oid cross join pg_proc p
    where c.relname='words' and c.relkind='r' and p.oid='public.wn_ornek()'::regprocedure`)).rows;
  const wordnerd = await iz();
  assert.equal(wordnerd.length, 1);
  // Taşınan ortak tabloları OID ile izle. Aynı adla oluşturulan görünüm tablo yerine geçmesin.
  await db.exec(`
    insert into auth.users(id) select gen_random_uuid() from generate_series(1,2);
    insert into public.profiles(id,username) select id,'wn' || row_number() over () from auth.users;
    insert into public.follows(follower,followee)
      select a.id,b.id from public.profiles a,public.profiles b where a.username='wn1' and b.username='wn2';
    select public.take_attempt('wn_test','ornek',1,60);
  `);
  const ortakIz = async (tasindi) => {
    const sema = tasindi ? 'nerdhouse' : 'public', ozel = tasindi ? sema : 'private';
    return (await db.query(`
      select c.oid, c.relname, c.relacl::text, c.relowner, c.relrowsecurity,
        p.oid sayac, p.proacl::text, p.proowner, p.prosecdef, p.proconfig,
        (select jsonb_agg(x order by username) from ${sema}.profiles x where username in ('wn1','wn2')) profiller,
        (select jsonb_agg(x) from ${sema}.follows x) takip,
        (select jsonb_agg(x) from ${ozel}.attempts x where kind='wn_test') deneme
      from pg_class c cross join pg_proc p
      where c.oid in ('${sema}.profiles'::regclass,'${sema}.follows'::regclass,'${ozel}.attempts'::regclass)
        and p.oid='public.take_attempt(text,text,integer,integer)'::regprocedure
      order by c.relname`)).rows;
  };
  const ortak = await ortakIz(false);
  assert.equal(ortak.length, 3);
  await uygula(db, bolum, false);
  assert.deepEqual(await ortakIz(bolum), ortak);
  assert.deepEqual(await iz(), wordnerd);
  const once = await katalog(db, bolum);
  const id = randomUUID();
  await db.query('insert into auth.users(id) values ($1)', [id]);
  await db.query("insert into public.profiles(id,username) values ($1,'test')", [id]);
  await db.query("insert into public.hn_kayit(sahip,oyun,veri,surum) values ($1,'runnerd','{}',1)", [id]);
  await uygula(db, bolum, false);
  assert.deepEqual(await ortakIz(bolum), ortak);
  if (bolum) {
    const { rows } = await db.query(`select relname, reloptions from pg_class
      where oid in ('public.words'::regclass,'public.profiles'::regclass) and relkind='v'`);
    assert.equal(rows.length, 2);
    for (const v of rows) assert.ok(v.reloptions.includes('security_invoker=true'), v.relname);
  }
  assert.deepEqual(await iz(), wordnerd);
  assert.deepEqual(await katalog(db, bolum), once);
  assert.deepEqual((await db.query(`select k.sahip from public.hn_kayit k join public.profiles p
    on p.id=k.sahip where p.username='test'`)).rows, [{ sahip: id }]);
  await db.exec('set role service_role');
  const oku = async () => (await db.query('select public.hn_tekrar_oku($1,$2) r', [id, randomUUID()])).rows[0].r;
  for (let i = 0; i < 30; i++) assert.equal((await oku()).kod, 'err_bilet');
  assert.equal((await oku()).kod, 'err_rate_limit');
});

test('Edge · motor süresi bittiğinde sonuç kesinleştirilmez', async t => {
  let saat = 0;
  t.mock.method(performance, 'now', () => (saat += 2000));
  for (const [oyun, mod] of [['blocknerd','sonsuz'], ['candynerd','bolum'], ['runnerd','kosu'], ['fastnerd','sonsuz']]) {
    const cagrilar = [];
    const edge = dogrulayici({ oturum: async () => ({ id: randomUUID() }), rpc: async ad => {
      cagrilar.push(ad);
      return { ok: true, durum: 'bekliyor', oyun, mod };
    } });
    const r = await edge(new Request('https://edge.test', {
      method: 'POST', headers: { Authorization: 'Bearer uye' }, body: JSON.stringify({ bilet: randomUUID() }),
    }));
    assert.equal(r.status, 503, oyun);
    assert.deepEqual(cagrilar, ['hn_tekrar_oku'], oyun);
  }
});

test('Edge · Auth ve RPC başlıkları ayrı tutulur, yönlendirme izlenmez', async t => {
  const cagrilar = [];
  t.mock.method(globalThis, 'fetch', async (url, ayar) => {
    cagrilar.push([url, ayar.headers.authorization, ayar.redirect]);
    return Response.json({});
  });
  const api = supabase('https://edge.test', 'test');
  await api.oturum('Bearer uye');
  await api.rpc('hn_tekrar_oku', {});
  assert.deepEqual(cagrilar, [
    ['https://edge.test/auth/v1/user', 'Bearer uye', 'error'],
    ['https://edge.test/rest/v1/rpc/hn_tekrar_oku', 'Bearer test', 'error'],
  ]);
});

for (const [islev, veri] of [[dogrulayici, { bilet: randomUUID() }],
  [satrancSunucusu, { is: 'ac', sure: '5+3', renk: 'w' }]]) {
  test('Edge · ' + islev.name + ' gövde sınırı ve UTF-8 kontrolü Auth öncesinde', async () => {
    let cagri = 0;
    const say = async () => { cagri++; };
    const sunucu = islev({ oturum: say, rpc: say });
    const json = JSON.stringify(veri);
    for (const [body, kod] of [[json.padEnd(1025), 413], [new Uint8Array([34, 255, 34]), 400]]) {
      const r = await sunucu(new Request('https://edge.test', {
        method: 'POST', headers: { Authorization: 'Bearer uye' }, body,
      }));
      assert.equal(r.status, kod);
    }
    assert.equal(cagri, 0);
  });
  test('Edge · ' + islev.name + ' kimlik ve hata yanıtları', async () => {
    const id = randomUUID(), cagrilar = [];
    for (const kim of [null, { id, is_anonymous: true }, { id }]) {
      const sunucu = islev({ oturum: async () => kim, rpc: async (ad, p) => {
        cagrilar.push(p.p_sahip);
        throw new Error('iç hata');
      } });
      const r = await sunucu(new Request('https://edge.test', {
        method: 'POST', headers: { Authorization: 'Bearer uye' }, body: JSON.stringify(veri),
      }));
      assert.equal(r.status, kim?.id && !kim.is_anonymous ? 503 : 401);
      assert.deepEqual(await r.json(), { ok: false });
    }
    assert.deepEqual(cagrilar, [id]);
  });
}
