-- Adsız huni sayacı: oyun ve gün başına üç sayı (açıldı, ilk tur bitti, ertesi gün dönüldü).
-- Kimlik, ad ve IP tutulmaz. Tarayıcı başına günde bir kez sayma istemcidedir (oyunlar/ortak/js/huni.js);
-- sunucudaki sınır, 20261227200700_hn_sayac.sql'in sayacıdır. Ayrı bir sayaç kurulmaz.
begin;

create table if not exists hn.huni (
  gun date not null,
  oyun text not null check (hn.oyun_mu(oyun)),
  acildi integer not null default 0,
  bitti integer not null default 0,
  dondu integer not null default 0,
  primary key (gun, oyun));
alter table hn.huni enable row level security;
revoke all on hn.huni from public, anon, authenticated, service_role;

-- Misafir de çağırır. Geçersiz istek ve sınır aşımı sessizce yok sayılır.
-- Sınır oyun ve olay başına saatte 500'dür: kimin çağırdığına bakılmaz.
create or replace function public.hn_huni(p_oyun text, p_olay text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if hn.oyun_mu(p_oyun) is not true or p_olay is null or p_olay not in ('acildi', 'bitti', 'dondu') then return; end if;
  if not hn.deneme('hn_huni', p_oyun || ':' || p_olay, 500, 3600) then return; end if;
  insert into hn.huni as h (gun, oyun, acildi, bitti, dondu)
    values ((now() at time zone 'Europe/Istanbul')::date, p_oyun,
      (p_olay = 'acildi')::integer, (p_olay = 'bitti')::integer, (p_olay = 'dondu')::integer)
    on conflict (gun, oyun) do update
      set acildi = h.acildi + excluded.acildi, bitti = h.bitti + excluded.bitti, dondu = h.dondu + excluded.dondu;
end $$;

create or replace function public.hn_yonetim_huni(p_gun integer default 14)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform hn.yonetici_kontrol();
  if p_gun is null or p_gun not between 1 and 90 then raise invalid_parameter_value; end if;
  return jsonb_build_object('ok', true, 'satirlar',
    (select coalesce(jsonb_agg(to_jsonb(h) order by h.gun desc, h.oyun), '[]')
     from hn.huni h where h.gun > (now() at time zone 'Europe/Istanbul')::date - p_gun));
end $$;

revoke all on function public.hn_huni(text, text), public.hn_yonetim_huni(integer)
  from public, anon, authenticated, service_role;
grant execute on function public.hn_huni(text, text) to anon, authenticated;
grant execute on function public.hn_yonetim_huni(integer) to authenticated;
notify pgrst, 'reload schema';
commit;
