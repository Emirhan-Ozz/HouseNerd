-- Oyun kuralları ve sonuçların saklanması. RPC'ler ayrı migration'larda gelir.
begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$

create schema if not exists hn;
revoke all on schema hn from public, anon, authenticated;
grant usage on schema hn to service_role;
grant execute on function hn.oyun_mu(text) to service_role;

-- Satırlar, oyun görevlerinde motorun kurallarından çıkarılan değerlerle eklenir.
-- "artan" en küçük değeri, "azalan" en büyük değeri öne alır.
create table if not exists public.hn_oyun (
  oyun text not null check (hn.oyun_mu(oyun)),
  mod text not null check (btrim(mod) <> ''),
  olcu text not null check (btrim(olcu) <> ''),
  yon text not null check (yon in ('artan', 'azalan')),
  tavan numeric not null check (tavan >= 0 and tavan < 'Infinity'::numeric),
  az_sure_ms integer not null check (az_sure_ms >= 0),
  dogrulama text not null check (dogrulama in ('tekrar', 'iki_taraf', 'sinir')),
  siralama boolean not null default false,
  primary key (oyun, mod)
);

create table if not exists public.hn_bilet (
  id uuid primary key default gen_random_uuid(),
  sahip uuid not null references public.profiles(id) on delete cascade,
  oyun text not null,
  mod text not null,
  tohum bigint not null check (tohum between 0 and 4294967295),
  baslangic timestamptz not null default now(),
  son_kullanim timestamptz not null check (son_kullanim > baslangic),
  kullanildi_at timestamptz check (kullanildi_at between baslangic and son_kullanim),
  foreign key (oyun, mod) references public.hn_oyun (oyun, mod),
  unique (id, sahip, oyun, mod)
);

create table if not exists public.hn_mac (
  id uuid primary key default gen_random_uuid(),
  -- Kurucu silinince boşalır: rakibin maçı ve sonucu silinmez.
  kuran uuid references public.profiles(id) on delete set null,
  oyun text not null,
  mod text not null,
  baslangic timestamptz not null default now(),
  bitis timestamptz check (bitis >= baslangic),
  durum text not null default 'bekliyor'
    check (durum in ('bekliyor', 'onayli', 'anlasmazlik', 'tek_tarafli')),
  -- Kazanan, taraf numarasıdır. Onaylanmış maçta boşsa sonuç beraberliktir.
  kazanan smallint check (kazanan is null or (kazanan in (1, 2) and durum = 'onayli')),
  ayrinti jsonb not null default '{}' check (jsonb_typeof(ayrinti) = 'object'),
  check ((durum = 'bekliyor') = (bitis is null)),
  foreign key (oyun, mod) references public.hn_oyun (oyun, mod),
  unique (id, oyun, mod)
);

create table if not exists public.hn_mac_taraf (
  mac uuid not null references public.hn_mac(id) on delete cascade,
  taraf smallint not null check (taraf in (1, 2)),
  sahip uuid not null references public.profiles(id) on delete cascade,
  bildirim jsonb check (jsonb_typeof(bildirim) = 'object'),
  bildirim_at timestamptz,
  check ((bildirim is null) = (bildirim_at is null)),
  primary key (mac, taraf),
  unique (mac, sahip)
);

create table if not exists public.hn_sonuc (
  id uuid primary key default gen_random_uuid(),
  sahip uuid not null references public.profiles(id) on delete cascade,
  oyun text not null,
  mod text not null,
  bilet uuid unique,
  mac uuid,
  puan numeric not null check (puan >= 0 and puan < 'Infinity'::numeric),
  sure_ms bigint not null check (sure_ms >= 0),
  bitis timestamptz not null default now(),
  ayrinti jsonb not null default '{}' check (jsonb_typeof(ayrinti) = 'object'),
  durum text not null default 'bekliyor' check (durum in ('bekliyor', 'onayli', 'reddedildi')),
  -- Kural değişse de sonucun kabul edildiği doğrulama düzeyi saklanır.
  dogrulama text not null check (dogrulama in ('tekrar', 'iki_taraf', 'sinir')),
  check (
    (bilet is not null and mac is null and dogrulama in ('tekrar', 'sinir'))
    or (bilet is null and mac is not null and dogrulama = 'iki_taraf')
  ),
  foreign key (oyun, mod) references public.hn_oyun (oyun, mod),
  foreign key (bilet, sahip, oyun, mod) references public.hn_bilet (id, sahip, oyun, mod),
  foreign key (mac, oyun, mod) references public.hn_mac (id, oyun, mod) on delete cascade,
  foreign key (mac, sahip) references public.hn_mac_taraf (mac, sahip) on delete cascade,
  unique (mac, sahip)
);

-- Kurucusu da tarafı da kalmayan maç silinir.
create or replace function hn.bos_maci_sil() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  kimlik uuid;
begin
  if tg_table_name = 'hn_mac' then kimlik := old.id; else kimlik := old.mac; end if;
  delete from public.hn_mac m
    where m.id = kimlik and m.kuran is null
      and not exists (select 1 from public.hn_mac_taraf t where t.mac = m.id);
  return null;
end;
$$;
revoke all on function hn.bos_maci_sil() from public, anon, authenticated;

drop trigger if exists hn_mac_bos on public.hn_mac;
create trigger hn_mac_bos after update of kuran on public.hn_mac
  for each row when (new.kuran is null) execute function hn.bos_maci_sil();
drop trigger if exists hn_mac_taraf_bos on public.hn_mac_taraf;
create trigger hn_mac_taraf_bos after delete on public.hn_mac_taraf
  for each row execute function hn.bos_maci_sil();

create index if not exists hn_bilet_sahip_idx on public.hn_bilet (sahip);
create index if not exists hn_bilet_oyun_mod_idx on public.hn_bilet (oyun, mod);
create index if not exists hn_bilet_son_kullanim_idx on public.hn_bilet (son_kullanim) where kullanildi_at is null;
create index if not exists hn_mac_kuran_idx on public.hn_mac (kuran);
create index if not exists hn_mac_oyun_mod_idx on public.hn_mac (oyun, mod);
create index if not exists hn_mac_taraf_sahip_idx on public.hn_mac_taraf (sahip, mac);
create index if not exists hn_sonuc_gecmis_idx on public.hn_sonuc (sahip, bitis desc, id desc);
create index if not exists hn_sonuc_oyun_mod_idx on public.hn_sonuc (oyun, mod);
create index if not exists hn_sonuc_siralama_azalan_idx
  on public.hn_sonuc (oyun, mod, puan desc, bitis, id) where durum = 'onayli';
create index if not exists hn_sonuc_siralama_artan_idx
  on public.hn_sonuc (oyun, mod, puan, bitis, id) where durum = 'onayli';

alter table public.hn_oyun enable row level security;
alter table public.hn_bilet enable row level security;
alter table public.hn_sonuc enable row level security;
alter table public.hn_mac enable row level security;
alter table public.hn_mac_taraf enable row level security;

revoke all on public.hn_oyun, public.hn_bilet, public.hn_sonuc, public.hn_mac, public.hn_mac_taraf
  from public, anon, authenticated, service_role;
grant select on public.hn_oyun to anon, authenticated;
grant select on public.hn_bilet, public.hn_sonuc, public.hn_mac, public.hn_mac_taraf to authenticated;
grant select, insert, update, delete
  on public.hn_oyun, public.hn_bilet, public.hn_sonuc, public.hn_mac, public.hn_mac_taraf to service_role;

drop policy if exists hn_oyun_oku on public.hn_oyun;
create policy hn_oyun_oku on public.hn_oyun for select to anon, authenticated using (true);

drop policy if exists hn_bilet_sahibi on public.hn_bilet;
create policy hn_bilet_sahibi on public.hn_bilet for select to authenticated using (
  sahip = (select auth.uid()) and exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role <> 'guest'
  )
);

drop policy if exists hn_sonuc_sahibi on public.hn_sonuc;
create policy hn_sonuc_sahibi on public.hn_sonuc for select to authenticated using (
  sahip = (select auth.uid()) and exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role <> 'guest'
  )
);

-- Karşı tarafın ham bildirimi, kendi bildirimini etkilememesi için özel kalır.
drop policy if exists hn_mac_taraf_sahibi on public.hn_mac_taraf;
create policy hn_mac_taraf_sahibi on public.hn_mac_taraf for select to authenticated using (
  sahip = (select auth.uid()) and exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role <> 'guest'
  )
);

drop policy if exists hn_mac_oyuncusu on public.hn_mac;
create policy hn_mac_oyuncusu on public.hn_mac for select to authenticated using (
  exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role <> 'guest')
  and (kuran = (select auth.uid()) or exists (
    select 1 from public.hn_mac_taraf t where t.mac = hn_mac.id and t.sahip = (select auth.uid())
  ))
);

$betik$;
end $uygula$;
commit;
