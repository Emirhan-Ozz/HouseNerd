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
      role text not null default 'user', is_demo boolean default false, avatar jsonb,
      season_titles jsonb not null default '[]', unlock_all boolean not null default false);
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
    -- WordNerd'in avatar kilitleri: clean_avatar ve save_avatar oradakiyle harfi harfine aynı, liste kısaltılmış.
    -- Başarımlar orada oyun kayıtlarından hesaplanır; burada kazanilan tablosundan okunur.
    create table private.achievement_list(id text primary key, target integer not null, pos integer generated always as identity);
    insert into private.achievement_list (id, target) values ('first_game', 1), ('streak3', 3), ('wins25', 25);
    create table private.kazanilan(uid uuid, id text);
    create table private.avatar_items(slot text not null, item text not null, need text references private.achievement_list (id),
      pos integer generated always as identity, primary key (slot, item));
    insert into private.avatar_items (slot, item, need) values
      ('skin','s1',null), ('skin','s2',null), ('hair','short',null), ('hair','curly',null), ('hairColor','h1',null), ('face','smile',null), ('face','wink','streak3'),
      ('bg','b1',null), ('outfit','tshirt',null), ('outfit','suit','wins25'), ('hat','none',null), ('hat','cap',null), ('glasses','none',null),
      ('frame','none',null), ('frame','neon','streak3'), ('banner','none',null), ('banner','city',null), ('title','none',null), ('title','rookie','first_game');
    create function private.achievements(uid uuid)
      returns table (id text, target integer, progress integer, unlocked boolean) language sql stable security definer set search_path = '' as $$
      select l.id, l.target, case when k.id is null then 0 else l.target end, k.id is not null
      from private.achievement_list l left join private.kazanilan k on k.id = l.id and k.uid = achievements.uid order by l.pos $$;
    create function private.season_title_ids(titles jsonb) returns text[] language sql immutable set search_path = '' as $$
      select coalesce(array_agg('s' || (t ->> 'season') || '_' || (t ->> 'board') || '_' || (t ->> 'rank') order by i), '{}')
      from jsonb_array_elements(titles) with ordinality x(t, i) $$;
create or replace function private.clean_avatar(avatar jsonb, titles jsonb, unlocked text[] default null)
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_object_agg(d.slot, case
      when d.slot = 'title' and v.val = any (private.season_title_ids(titles)) then v.val
      when exists (select 1 from private.avatar_items i where i.slot = d.slot and i.item = v.val
                   and (i.need is null or unlocked is null or i.need = any (unlocked))) then v.val
      else d.def end)
  from (values ('skin', 's2'), ('hair', 'short'), ('hairColor', 'h1'), ('face', 'smile'), ('bg', 'b1'), ('outfit', 'tshirt'),
    ('hat', 'none'), ('glasses', 'none'), ('title', 'none'), ('banner', 'none'), ('frame', 'none')) d(slot, def)
  cross join lateral (select coalesce(avatar ->> d.slot, d.def) as val) v
$$;
create function public.save_avatar(avatar jsonb)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  uid  uuid := auth.uid();
  p    public.profiles;
  mine text[];
  res  jsonb;
begin
  select * into p from public.profiles x where x.id = uid;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'err_session');
  end if;
  if p.role = 'guest' then
    return jsonb_build_object('ok', false, 'error', 'msg_guest_only');
  end if;
  if jsonb_typeof(save_avatar.avatar) is distinct from 'object' then
    return jsonb_build_object('ok', false, 'error', 'err_bad_request');
  end if;
  if not public.take_attempt('avatar', uid::text, 30, 60) then
    return jsonb_build_object('ok', false, 'error', 'err_rate_limit');
  end if;
  if not (p.role = 'admin' and p.unlock_all) then
    mine := array(select a.id from private.achievements(uid) a where a.unlocked);
  end if;
  res := private.clean_avatar(save_avatar.avatar, p.season_titles, mine);
  update public.profiles x set avatar = res where x.id = uid;
  return jsonb_build_object('ok', true, 'avatar', res);
end $$;
    revoke all on all functions in schema private from public, anon, authenticated;
    revoke all on function public.save_avatar(jsonb) from public, anon;
    grant execute on function public.save_avatar(jsonb) to authenticated;
    -- Supabase varsayılanları gibi geniş başla. Migration'ın geri aldığını da sına.
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
  `);
}
