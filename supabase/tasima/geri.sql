-- 20261227200000_nerdhouse_bolumler.sql'in tersi: tablolar eski yerine döner, taşımadan sonra yazılan satırlar da korunur.
-- Yalnızca taşıma canlıda sorun çıkarırsa elle çalıştırılır. Taşımadan sonra eklenen yeni işlev varsa önce ona bakılmalıdır.
begin;
set local lock_timeout = '10s';
set local statement_timeout = '120s';
set local check_function_bodies = off;
set local search_path = ''; -- işlev tanımları tam adlarla çıksın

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

delete from yer where to_regclass(sema || '.' || split_part(eski, '.', 2)) is null;

do $$
declare y record; t text;
begin
  foreach t in array array['profiles', 'notebook_entries', 'words', 'definitions'] loop execute format('drop view if exists public.%I', t); end loop;
  for y in select * from yer order by eski loop
    execute format('alter table %I.%I set schema %I', y.sema, split_part(y.eski, '.', 2), split_part(y.eski, '.', 1));
  end loop;
end $$;

create schema hn_yeni;
revoke all on schema hn_yeni from public;
do $$
declare t text; k text;
begin
  foreach t in array array['hn_oyun', 'hn_bilet', 'hn_mac', 'hn_mac_taraf', 'hn_sonuc', 'hn_kayit'] loop
    execute format('alter table public.%I set schema hn_yeni', t);
    execute format('create table public.%1$I (like hn_yeni.%1$I including defaults including constraints)', t);
    if t = 'hn_mac_taraf' then alter table public.hn_mac_taraf drop column oyun; end if;
    select string_agg(quote_ident(attname), ', ' order by attnum) into k from pg_attribute
      where attrelid = ('public.' || t)::regclass and attnum > 0 and not attisdropped;
    execute format('insert into public.%1$I (%2$s) select %2$s from hn_yeni.%1$I', t, k);
  end loop;
end $$;

alter table public.hn_oyun add constraint hn_oyun_pkey primary key (oyun, mod);
alter table public.hn_bilet
  add constraint hn_bilet_pkey primary key (id),
  add constraint hn_bilet_id_sahip_oyun_mod_key unique (id, sahip, oyun, mod),
  add constraint hn_bilet_sahip_fkey foreign key (sahip) references public.profiles (id) on delete cascade,
  add constraint hn_bilet_oyun_mod_fkey foreign key (oyun, mod) references public.hn_oyun (oyun, mod);
alter table public.hn_mac
  add constraint hn_mac_pkey primary key (id),
  add constraint hn_mac_id_oyun_mod_key unique (id, oyun, mod),
  add constraint hn_mac_kuran_fkey foreign key (kuran) references public.profiles (id) on delete set null,
  add constraint hn_mac_oyun_mod_fkey foreign key (oyun, mod) references public.hn_oyun (oyun, mod);
alter table public.hn_mac_taraf
  add constraint hn_mac_taraf_pkey primary key (mac, taraf),
  add constraint hn_mac_taraf_mac_sahip_key unique (mac, sahip),
  add constraint hn_mac_taraf_sahip_fkey foreign key (sahip) references public.profiles (id) on delete cascade,
  add constraint hn_mac_taraf_mac_fkey foreign key (mac) references public.hn_mac (id) on delete cascade;
alter table public.hn_sonuc
  add constraint hn_sonuc_pkey primary key (id),
  add constraint hn_sonuc_bilet_key unique (bilet),
  add constraint hn_sonuc_mac_sahip_key unique (mac, sahip),
  add constraint hn_sonuc_sahip_fkey foreign key (sahip) references public.profiles (id) on delete cascade,
  add constraint hn_sonuc_oyun_mod_fkey foreign key (oyun, mod) references public.hn_oyun (oyun, mod),
  add constraint hn_sonuc_bilet_sahip_oyun_mod_fkey foreign key (bilet, sahip, oyun, mod) references public.hn_bilet (id, sahip, oyun, mod),
  add constraint hn_sonuc_mac_oyun_mod_fkey foreign key (mac, oyun, mod) references public.hn_mac (id, oyun, mod) on delete cascade,
  add constraint hn_sonuc_mac_sahip_fkey foreign key (mac, sahip) references public.hn_mac_taraf (mac, sahip) on delete cascade;
alter table public.hn_kayit
  add constraint hn_kayit_pkey primary key (sahip, oyun),
  add constraint hn_kayit_sahip_fkey foreign key (sahip) references public.profiles (id) on delete cascade;

do $$
declare t text; farkli boolean;
begin
  foreach t in array array['hn_oyun', 'hn_bilet', 'hn_mac', 'hn_mac_taraf', 'hn_sonuc', 'hn_kayit'] loop
    execute format($q$select (select count(*) from hn_yeni.%1$I) <> (select count(*) from public.%1$I)
      or exists (select to_jsonb(e) - case when %1$L = 'hn_mac_taraf' then 'oyun' else '' end from hn_yeni.%1$I e except select to_jsonb(y) from public.%1$I y)$q$, t) into farkli;
    if farkli then raise exception 'Geri dönüş durdu, satırlar aynı değil: %', t; end if;
  end loop;
end $$;
drop schema hn_yeni cascade; -- parçalar da gider: oyun şemaları boşalır

create index hn_bilet_sahip_idx on public.hn_bilet (sahip);
create index hn_bilet_oyun_mod_idx on public.hn_bilet (oyun, mod);
create index hn_bilet_son_kullanim_idx on public.hn_bilet (son_kullanim) where kullanildi_at is null;
create index hn_mac_kuran_idx on public.hn_mac (kuran);
create index hn_mac_oyun_mod_idx on public.hn_mac (oyun, mod);
create index hn_mac_taraf_sahip_idx on public.hn_mac_taraf (sahip, mac);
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

grant truncate, references, trigger, maintain on public.hn_kayit to service_role; -- taşımadan önceki hali

create policy hn_oyun_oku on public.hn_oyun for select to anon, authenticated using (true);
do $$
declare t text[];
begin
  foreach t slice 1 in array array[['hn_bilet_sahibi', 'hn_bilet'], ['hn_sonuc_sahibi', 'hn_sonuc'],
                                   ['hn_mac_taraf_sahibi', 'hn_mac_taraf']] loop
    execute format($q$create policy %I on public.%I for select to authenticated using (
      sahip = (select auth.uid()) and exists (
        select 1 from public.profiles p where p.id = (select auth.uid()) and p.role <> 'guest'))$q$, t[1], t[2]);
  end loop;
end $$;
create policy hn_mac_oyuncusu on public.hn_mac for select to authenticated using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role <> 'guest')
  and (kuran = (select auth.uid()) or exists (
    select 1 from public.hn_mac_taraf t where t.mac = hn_mac.id and t.sahip = (select auth.uid())
  ))
);

create policy hn_kayit_sahibi on public.hn_kayit for select to authenticated using (
  sahip = (select auth.uid()) and exists (
    select 1 from public.profiles p where p.id = sahip and p.role <> 'guest'
  )
);

do $$
declare f record;
begin
  for f in select i.tanim from nerdhouse.tasima_islev i left join (
      select n.nspname || '.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' ad, pg_get_functiondef(p.oid) tanim
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'private', 'hn') and p.prokind = 'f'
    ) s using (ad) where s.tanim is distinct from i.tanim loop
    execute f.tanim;
  end loop;
end $$;
drop table nerdhouse.tasima_islev;
-- İçinde beklenmeyen bir şey varsa silmez, durur.
drop schema nerdhouse, wordnerd, ballnerd, blocknerd, candynerd, chessnerd, fastnerd, fightnerd, noworrynerd, runnerd, tennisnerd;

notify pgrst, 'reload schema';
commit;
