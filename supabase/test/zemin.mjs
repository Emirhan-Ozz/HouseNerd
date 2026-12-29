// Testlerin ortak veritabanı zemini: auth, roller, WordNerd'den kullanılan nesneler ve migration'lar.
import { readdir, readFile } from 'node:fs/promises';

const dizin = new URL('../migrations/', import.meta.url);

// BOLUM=1: testler, tablolar NerdHouse ve oyun şemalarına taşındıktan sonraki düzende koşar.
export const BOLUM = process.env.BOLUM === '1';
const TASIMA = '20261227200000_nerdhouse_bolumler.sql';

export async function uygula(db, bolum = BOLUM, testGorunumleri = true) {
  const dosyalar = (await readdir(dizin)).filter(ad => ad.endsWith('.sql') && (bolum || ad !== TASIMA)).sort();
  for (const ad of dosyalar) await db.exec(await readFile(new URL(ad, dizin), 'utf8'));
  // Testlerin doğrudan okuyup yazdığı tablolar. Siteler kullanmadığı için gerçek düzende görünümleri yoktur.
  if (bolum && testGorunumleri && !(await db.query("select to_regclass('public.follows') v")).rows[0].v) await db.exec(`create view public.follows as select * from nerdhouse.follows;
    create view private.attempts as select * from nerdhouse.attempts;
    grant usage on schema chessnerd to anon, authenticated;
    ${['hn_satranc_oyun', 'hn_satranc_hamle', 'hn_rating', 'hn_rating_gecmis'].map(t => `
      create view public.${t} with (security_invoker = true) as select * from chessnerd.${t};
      grant all on public.${t} to anon, authenticated, service_role;`).join('')}`);
}

export async function zemin(db) {
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create table auth.users(id uuid primary key, last_sign_in_at timestamptz);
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
    -- WordNerd'deki sayacın aynısı: hız sınırları gerçekten denensin.
    create schema private;
    create table private.attempts(kind text, key text, at timestamptz not null default now());
    create function public.take_attempt(kind text, key text, max_count integer, window_seconds integer)
      returns boolean language plpgsql security definer set search_path = '' as $$
      begin
        delete from private.attempts a where a.at < now() - interval '1 day';
        if (select count(*) from private.attempts a
            where a.kind = take_attempt.kind and a.key = take_attempt.key
              and a.at > now() - make_interval(secs => window_seconds)) >= max_count then
          return false;
        end if;
        insert into private.attempts (kind, key) values (take_attempt.kind, take_attempt.key);
        return true;
      end $$;
    revoke execute on function public.take_attempt(text,text,integer,integer) from public;
    grant execute on function public.take_attempt(text,text,integer,integer) to service_role;
    -- Supabase varsayılanları gibi geniş başla. Migration'ın geri aldığını da sına.
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
  `);
}
