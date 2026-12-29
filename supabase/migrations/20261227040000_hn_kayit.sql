-- Kişisel oyun ilerlemesi. İstemci verisidir, sonuç veya sıralama kaynağı değildir.
begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$
create schema if not exists hn;
revoke all on schema hn from public, anon, authenticated;

create or replace function hn.oyun_mu(oyun text)
returns boolean language sql immutable set search_path = '' as $$
  select oyun in ('ballnerd', 'blocknerd', 'candynerd', 'chessnerd', 'fastnerd',
                  'fightnerd', 'noworrynerd', 'runnerd', 'tennisnerd');
$$;
revoke all on function hn.oyun_mu(text) from public, anon, authenticated;

create table if not exists public.hn_kayit (
  sahip uuid not null references public.profiles(id) on delete cascade,
  oyun text not null check (hn.oyun_mu(oyun)),
  veri jsonb not null check (jsonb_typeof(veri) = 'object' and octet_length(veri::text) <= 524288),
  surum integer not null check (surum > 0),
  primary key (sahip, oyun)
);
alter table public.hn_kayit enable row level security;
revoke all on public.hn_kayit from public, anon, authenticated;
grant select on public.hn_kayit to authenticated;
drop policy if exists hn_kayit_sahibi on public.hn_kayit;
create policy hn_kayit_sahibi on public.hn_kayit for select to authenticated using (
  sahip = (select auth.uid()) and exists (
    select 1 from public.profiles p where p.id = sahip and p.role <> 'guest'
  )
);

-- p_sahip, istek hazırlanırken sekmede görülen üyedir. Oturum bu sırada
-- değişmişse yeni üyenin kaydına eski sekmenin verisi yazılamaz.
create or replace function hn.kayit_kontrol(p_oyun text, p_sahip uuid)
returns void language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles
                 where id = auth.uid() and id = p_sahip and role <> 'guest') then
    raise insufficient_privilege;
  end if;
  if hn.oyun_mu(p_oyun) is not true then raise invalid_parameter_value; end if;
end;
$$;
revoke all on function hn.kayit_kontrol(text, uuid) from public, anon, authenticated;

create or replace function public.hn_kayit_oku(p_oyun text, p_sahip uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare k public.hn_kayit;
begin
  perform hn.kayit_kontrol(p_oyun, p_sahip);
  select * into k from public.hn_kayit where sahip = p_sahip and oyun = p_oyun;
  return jsonb_build_object('surum', coalesce(k.surum, 0), 'veri', k.veri);
end;
$$;

create or replace function public.hn_kayit_yaz(p_oyun text, p_sahip uuid, p_surum integer, p_veri jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare yeni integer;
begin
  perform hn.kayit_kontrol(p_oyun, p_sahip);
  -- Sürüm 0 yalnızca ilk kayıt. Karşılaştırma ve yazma aynı komutta.
  if p_surum = 0 then
    insert into public.hn_kayit (sahip, oyun, veri, surum)
      values (p_sahip, p_oyun, p_veri, 1)
      on conflict do nothing returning surum into yeni;
  elsif p_surum > 0 then
    update public.hn_kayit set veri = p_veri, surum = surum + 1
      where sahip = p_sahip and oyun = p_oyun and surum = p_surum
      returning surum into yeni;
  else
    raise invalid_parameter_value;
  end if;
  if yeni is null then return '{"cakisma":true}'::jsonb; end if;
  return jsonb_build_object('surum', yeni);
end;
$$;

revoke all on function public.hn_kayit_oku(text, uuid), public.hn_kayit_yaz(text, uuid, integer, jsonb)
  from public, anon, authenticated;
grant execute on function public.hn_kayit_oku(text, uuid), public.hn_kayit_yaz(text, uuid, integer, jsonb)
  to authenticated;
$betik$;
end $uygula$;
commit;
