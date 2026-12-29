-- Tek proje, ayrı bölümler: hesaplar nerdhouse'ta, her oyunun verisi kendi şemasında.
-- Hesaplar (auth.users) yerinden kıpırdamaz. Tablolar kopyalanmaz, şema değiştirir; yalnızca dokuz oyunun
-- ortak tabloları oyun başına parçaya ayrılırken kopyalanır ve eskisi ancak satırlar eşitse silinir.
-- public, sitelerin kapısı olarak kalır: işlevlerin adı ve yanıtı değişmez. Geri dönüş: supabase/tasima/geri.sql
begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$
set local lock_timeout = '10s';
set local statement_timeout = '120s';
set local check_function_bodies = off;
set local search_path = ''; -- işlev tanımları tam adlarla çıksın

create schema if not exists nerdhouse;
create schema if not exists wordnerd;
do $$
declare o text;
begin
  foreach o in array array['ballnerd', 'blocknerd', 'candynerd', 'chessnerd', 'fastnerd', 'fightnerd', 'noworrynerd', 'runnerd', 'tennisnerd'] loop
    execute format('create schema if not exists %I', o);
    execute format('revoke all on schema %I from public, anon, authenticated', o);
  end loop;
end $$;
-- Bu şemalar API'ye açılmaz. Kullanım yetkisi, public'teki görünümler kendi satır kurallarıyla okuyabilsin diyedir.
grant usage on schema nerdhouse, wordnerd to anon, authenticated, service_role;
grant usage on schema chessnerd to service_role;

-- Geri dönüş için işlevlerin bugünkü hali.
create table nerdhouse.tasima_islev (ad text primary key, tanim text not null);
revoke all on nerdhouse.tasima_islev from public, anon, authenticated, service_role;
alter table nerdhouse.tasima_islev enable row level security;
insert into nerdhouse.tasima_islev
  select n.nspname || '.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')', pg_get_functiondef(p.oid)
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname in ('public', 'private', 'hn') and p.prokind = 'f'
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e');

create temp table yer (eski text primary key, sema text not null) on commit drop;
insert into yer values
  ('public.profiles', 'nerdhouse'), ('public.user_recovery', 'nerdhouse'), ('public.follows', 'nerdhouse'),
  ('private.settings', 'nerdhouse'), ('private.attempts', 'nerdhouse'), ('private.avatar_items', 'nerdhouse'), ('private.backups', 'nerdhouse'),
  ('public.words', 'wordnerd'), ('public.daily_words', 'wordnerd'), ('public.games', 'wordnerd'), ('public.scores', 'wordnerd'),
  ('public.timed_runs', 'wordnerd'), ('public.challenges', 'wordnerd'), ('public.challenge_players', 'wordnerd'),
  ('public.challenge_rounds', 'wordnerd'), ('public.challenge_boards', 'wordnerd'), ('public.chat_messages', 'wordnerd'),
  ('public.whispers', 'wordnerd'), ('public.notifications', 'wordnerd'), ('public.notebook_entries', 'wordnerd'),
  ('public.seasons', 'wordnerd'), ('public.season_awards', 'wordnerd'), ('public.definitions', 'wordnerd'),
  ('private.timed_clues', 'wordnerd'), ('private.achievement_list', 'wordnerd'),
  ('public.hn_satranc_oyun', 'chessnerd'), ('public.hn_satranc_hamle', 'chessnerd'),
  ('public.hn_rating', 'chessnerd'), ('public.hn_rating_gecmis', 'chessnerd');
delete from yer where to_regclass(eski) is null; -- yerel testin zemininde WordNerd'in her tablosu yoktur

do $$
declare y record;
begin
  for y in select * from yer order by eski loop
    execute format('alter table %s set schema %I', y.eski, y.sema);
  end loop;
end $$;

-- Dokuz oyunun ortak tabloları: public'teki ad ortak kapı, satırlar <oyun>.kural, bilet, mac, mac_taraf, sonuc, kayit.
create schema hn_eski;
revoke all on schema hn_eski from public;
alter table public.hn_kayit set schema hn_eski;
alter table public.hn_sonuc set schema hn_eski;
alter table public.hn_mac_taraf set schema hn_eski;
alter table public.hn_mac set schema hn_eski;
alter table public.hn_bilet set schema hn_eski;
alter table public.hn_oyun set schema hn_eski;

-- Kolonlar, varsayılanlar ve denetimler eskisinden aynen gelir; anahtarlara oyun eklenir (parçalı tablonun koşulu).
do $$
declare t text;
begin
  foreach t in array array['hn_oyun', 'hn_bilet', 'hn_mac', 'hn_sonuc', 'hn_kayit'] loop
    execute format('create table public.%1$I (like hn_eski.%1$I including defaults including constraints) partition by list (oyun)', t);
  end loop;
end $$;
-- Taraf satırı da oyunun kendi bölümünde durur; oyun, maçtakinin aynısıdır.
create table public.hn_mac_taraf (like hn_eski.hn_mac_taraf including defaults including constraints, oyun text not null) partition by list (oyun);

alter table public.hn_oyun add constraint hn_oyun_pkey primary key (oyun, mod);
alter table public.hn_bilet
  add constraint hn_bilet_pkey primary key (oyun, id),
  add constraint hn_bilet_id_sahip_oyun_mod_key unique (id, sahip, oyun, mod),
  add constraint hn_bilet_sahip_fkey foreign key (sahip) references nerdhouse.profiles (id) on delete cascade,
  add constraint hn_bilet_oyun_mod_fkey foreign key (oyun, mod) references public.hn_oyun (oyun, mod);
alter table public.hn_mac
  add constraint hn_mac_pkey primary key (oyun, id),
  add constraint hn_mac_id_oyun_mod_key unique (id, oyun, mod),
  add constraint hn_mac_kuran_fkey foreign key (kuran) references nerdhouse.profiles (id) on delete set null,
  add constraint hn_mac_oyun_mod_fkey foreign key (oyun, mod) references public.hn_oyun (oyun, mod);
alter table public.hn_mac_taraf
  add constraint hn_mac_taraf_pkey primary key (oyun, mac, taraf),
  add constraint hn_mac_taraf_mac_sahip_key unique (oyun, mac, sahip),
  add constraint hn_mac_taraf_sahip_fkey foreign key (sahip) references nerdhouse.profiles (id) on delete cascade,
  add constraint hn_mac_taraf_mac_fkey foreign key (oyun, mac) references public.hn_mac (oyun, id) on delete cascade;
alter table public.hn_sonuc
  add constraint hn_sonuc_pkey primary key (oyun, id),
  add constraint hn_sonuc_bilet_key unique (oyun, bilet),
  add constraint hn_sonuc_mac_sahip_key unique (oyun, mac, sahip),
  add constraint hn_sonuc_sahip_fkey foreign key (sahip) references nerdhouse.profiles (id) on delete cascade,
  add constraint hn_sonuc_oyun_mod_fkey foreign key (oyun, mod) references public.hn_oyun (oyun, mod),
  add constraint hn_sonuc_bilet_sahip_oyun_mod_fkey foreign key (bilet, sahip, oyun, mod) references public.hn_bilet (id, sahip, oyun, mod),
  add constraint hn_sonuc_mac_oyun_mod_fkey foreign key (mac, oyun, mod) references public.hn_mac (id, oyun, mod) on delete cascade,
  add constraint hn_sonuc_mac_sahip_fkey foreign key (oyun, mac, sahip) references public.hn_mac_taraf (oyun, mac, sahip) on delete cascade;
alter table public.hn_kayit
  add constraint hn_kayit_pkey primary key (sahip, oyun),
  add constraint hn_kayit_sahip_fkey foreign key (sahip) references nerdhouse.profiles (id) on delete cascade;

do $$
declare o text; t text[];
begin
  foreach o in array array['ballnerd', 'blocknerd', 'candynerd', 'chessnerd', 'fastnerd', 'fightnerd', 'noworrynerd', 'runnerd', 'tennisnerd'] loop
    foreach t slice 1 in array array[['kural', 'hn_oyun'], ['bilet', 'hn_bilet'], ['mac', 'hn_mac'],
                                     ['mac_taraf', 'hn_mac_taraf'], ['sonuc', 'hn_sonuc'], ['kayit', 'hn_kayit']] loop
      execute format('create table %I.%I partition of public.%I for values in (%L)', o, t[1], t[2], o);
      execute format('revoke all on %I.%I from public, anon, authenticated, service_role', o, t[1]);
      execute format('alter table %I.%I enable row level security', o, t[1]);
    end loop;
  end loop;
end $$;

insert into public.hn_oyun select * from hn_eski.hn_oyun;
insert into public.hn_bilet select * from hn_eski.hn_bilet;
insert into public.hn_mac select * from hn_eski.hn_mac;
insert into public.hn_mac_taraf select t.*, m.oyun from hn_eski.hn_mac_taraf t join hn_eski.hn_mac m on m.id = t.mac;
insert into public.hn_sonuc select * from hn_eski.hn_sonuc;
insert into public.hn_kayit select * from hn_eski.hn_kayit;

-- Tek satır eksik ya da farklıysa her şey geri alınır.
do $$
declare t text; farkli boolean;
begin
  foreach t in array array['hn_oyun', 'hn_bilet', 'hn_mac', 'hn_mac_taraf', 'hn_sonuc', 'hn_kayit'] loop
    execute format($q$select (select count(*) from hn_eski.%1$I) <> (select count(*) from public.%1$I)
      or exists (select to_jsonb(e) from hn_eski.%1$I e except select to_jsonb(y) - case when %1$L = 'hn_mac_taraf' then 'oyun' else '' end from public.%1$I y)$q$, t) into farkli;
    if farkli then raise exception 'Taşıma durdu, satırlar aynı değil: %', t; end if;
  end loop;
end $$;
drop schema hn_eski cascade;

create index hn_bilet_sahip_idx on public.hn_bilet (sahip);
create index hn_bilet_oyun_mod_idx on public.hn_bilet (oyun, mod);
create index hn_bilet_son_kullanim_idx on public.hn_bilet (son_kullanim) where kullanildi_at is null;
create index hn_mac_kuran_idx on public.hn_mac (kuran);
create index hn_mac_oyun_mod_idx on public.hn_mac (oyun, mod);
create index hn_mac_taraf_sahip_idx on public.hn_mac_taraf (sahip, mac);
create index hn_mac_taraf_mac_idx on public.hn_mac_taraf (mac);
create index hn_sonuc_gecmis_idx on public.hn_sonuc (sahip, bitis desc, id desc);
create index hn_sonuc_donem_idx on public.hn_sonuc (oyun, mod, bitis) where durum = 'onayli';
create index hn_sonuc_oyun_mod_idx on public.hn_sonuc (oyun, mod);
create index hn_sonuc_siralama_azalan_idx on public.hn_sonuc (oyun, mod, puan desc, bitis, id) where durum = 'onayli';
create index hn_sonuc_siralama_artan_idx on public.hn_sonuc (oyun, mod, puan, bitis, id) where durum = 'onayli';

create trigger hn_mac_bos after update of kuran on public.hn_mac
  for each row when (new.kuran is null) execute function hn.bos_maci_sil();
create trigger hn_mac_taraf_bos after delete on public.hn_mac_taraf
  for each row execute function hn.bos_maci_sil();

alter table public.hn_oyun enable row level security;
alter table public.hn_bilet enable row level security;
alter table public.hn_sonuc enable row level security;
alter table public.hn_mac enable row level security;
alter table public.hn_mac_taraf enable row level security;
alter table public.hn_kayit enable row level security;
revoke all on public.hn_oyun, public.hn_bilet, public.hn_sonuc, public.hn_mac, public.hn_mac_taraf, public.hn_kayit
  from public, anon, authenticated, service_role;
grant select on public.hn_oyun to anon, authenticated;
grant select on public.hn_bilet, public.hn_sonuc, public.hn_mac, public.hn_mac_taraf, public.hn_kayit to authenticated;
grant select, insert, update, delete
  on public.hn_oyun, public.hn_bilet, public.hn_sonuc, public.hn_mac, public.hn_mac_taraf to service_role;

create policy hn_oyun_oku on public.hn_oyun for select to anon, authenticated using (true);
do $$
declare t text[];
begin
  foreach t slice 1 in array array[['hn_bilet_sahibi', 'hn_bilet'], ['hn_sonuc_sahibi', 'hn_sonuc'],
                                   ['hn_mac_taraf_sahibi', 'hn_mac_taraf'], ['hn_kayit_sahibi', 'hn_kayit']] loop
    execute format($q$create policy %I on public.%I for select to authenticated using (
      sahip = (select auth.uid()) and exists (
        select 1 from nerdhouse.profiles p where p.id = (select auth.uid()) and p.role <> 'guest'))$q$, t[1], t[2]);
  end loop;
end $$;
create policy hn_mac_oyuncusu on public.hn_mac for select to authenticated using (
  exists (select 1 from nerdhouse.profiles p where p.id = (select auth.uid()) and p.role <> 'guest')
  and (kuran = (select auth.uid()) or exists (
    select 1 from public.hn_mac_taraf t where t.mac = hn_mac.id and t.sahip = (select auth.uid())
  ))
);

-- İşlevler: adları, yetkileri ve yanıtları aynı kalır, tabloların yeni yerine bakar.
do $$
declare f record; y record; d text; once text;
begin
  for f in select p.oid, n.nspname || '.' || p.proname ad from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname in ('public', 'private', 'hn') and p.prokind = 'f' and p.proname <> 'rls_auto_enable'
             and not exists (select 1 from pg_depend x where x.objid = p.oid and x.deptype = 'e') loop
    d := pg_get_functiondef(f.oid); once := d;
    for y in select * from yer loop
      d := regexp_replace(d, '\m' || replace(y.eski, '.', '\.') || '\M', y.sema || '.' || split_part(y.eski, '.', 2), 'g');
    end loop;
    case f.ad
      when 'public.hn_mac_ac', 'public.hn_mac_katil' then
        if position('public.hn_mac_taraf (mac, taraf, sahip) values (m.id, ' in d) = 0 then raise exception 'Beklenmeyen işlev: %', f.ad; end if;
        d := replace(d, 'public.hn_mac_taraf (mac, taraf, sahip) values (m.id, ', 'public.hn_mac_taraf (oyun, mac, taraf, sahip) values (m.oyun, m.id, ');
      when 'hn.bos_maci_sil' then -- tetik artık oyunun parçasında çalışır: <oyun>.mac
        if position('tg_table_name = ''hn_mac''' in d) = 0 then raise exception 'Beklenmeyen işlev: %', f.ad; end if;
        d := replace(d, 'tg_table_name = ''hn_mac''', 'tg_table_name = ''mac''');
      when 'private.make_backup' then
        if position('from public.%I x'', t)' in d) = 0 then raise exception 'Beklenmeyen işlev: %', f.ad; end if;
        d := replace(d, 'from public.%I x'', t)', 'from %I.%I x'', case when t in (''profiles'', ''follows'') then ''nerdhouse'' else ''wordnerd'' end, t)');
      else null;
    end case;
    if d <> once then execute d; end if;
  end loop;
end $$;

-- Sitelerin doğrudan okuduğu dört tablo. security_invoker: tablonun kendi yetkisi ve satır kuralı geçerlidir.
do $$
declare y record;
begin
  for y in select sema, split_part(eski, '.', 2) t from yer where eski in ('public.profiles', 'public.notebook_entries', 'public.words', 'public.definitions') loop
    execute format('create view public.%I with (security_invoker = true) as select * from %I.%I', y.t, y.sema, y.t);
    execute format('revoke all on public.%I from public, anon, authenticated, service_role', y.t);
    execute format('grant select, insert, update, delete on public.%I to service_role', y.t);
  end loop;
end $$;
grant select on public.profiles to anon, authenticated;
do $$
begin
  if to_regclass('public.notebook_entries') is not null then grant select on public.notebook_entries to authenticated; end if;
end $$;

-- Eski yeri anan işlev kalmadı mı?
do $$
declare kalan text;
begin
  select string_agg(p.oid::regprocedure::text, ', ') into kalan from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'private', 'hn') and exists (
      select 1 from yer where p.prosrc ~ ('\m' || replace(eski, '.', '\.') || '\M'));
  if kalan is not null then raise exception 'Eski yere bakan işlev kaldı: %', kalan; end if;
end $$;

notify pgrst, 'reload schema';
$betik$;
end $uygula$;
commit;
