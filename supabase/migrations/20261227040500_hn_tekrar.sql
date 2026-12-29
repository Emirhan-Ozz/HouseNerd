begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$

-- Oyun başına en çok 2048 eylem. Bir eylemde en fazla 16 çizgi,
-- 12 kombo çarpanı, 16 tek renk ödülü, 300 temiz tahta ve 9 kare puanı.
insert into public.hn_oyun
  (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, ayrinti_sinir)
values ('blocknerd', 'sonsuz', 'puan', 'azalan', 2048 * (16320 + 960 + 300 + 9), 0, 'tekrar', 65536)
on conflict (oyun, mod) do nothing;

-- Edge Function doğrulanmış oturumun kimliğini geçirir. Ham kayıt yalnız bilet sahibinindir.
create or replace function public.hn_tekrar_oku(p_sahip uuid, p_bilet uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s public.hn_sonuc;
  t bigint;
begin
  if not exists (select 1 from public.profiles where id = p_sahip and role <> 'guest') then
    return '{"ok":false,"kod":"err_uye"}'::jsonb;
  end if;
  if not public.take_attempt('hn_dogrula', p_sahip::text, 30, 60) then
    return '{"ok":false,"kod":"err_rate_limit"}'::jsonb;
  end if;
  select * into s from public.hn_sonuc
    where bilet = p_bilet and sahip = p_sahip and dogrulama = 'tekrar';
  if not found then return '{"ok":false,"kod":"err_bilet"}'::jsonb; end if;
  if s.durum <> 'bekliyor' then
    return jsonb_build_object('ok', true, 'durum', s.durum);
  end if;
  select tohum into strict t from public.hn_bilet where id = p_bilet;
  return jsonb_build_object('ok', true, 'durum', s.durum, 'oyun', s.oyun, 'mod', s.mod,
    'puan', s.puan, 'ayrinti', s.ayrinti, 'tohum', t);
end;
$$;

-- Aynı biletle eşzamanlı iki istek gelse de ilk kesinleşen sonuç korunur.
create or replace function public.hn_tekrar_kesinlestir(
  p_sahip uuid, p_bilet uuid, p_puan numeric, p_ayrinti jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s public.hn_sonuc;
  d text;
begin
  select * into s from public.hn_sonuc
    where bilet = p_bilet and sahip = p_sahip and dogrulama = 'tekrar'
      and exists (select 1 from public.profiles where id = p_sahip and role <> 'guest')
    for update;
  if not found then return '{"ok":false,"kod":"err_bilet"}'::jsonb; end if;
  if s.durum <> 'bekliyor' then
    return jsonb_build_object('ok', true, 'durum', s.durum);
  end if;
  d := case when p_puan = s.puan and jsonb_typeof(p_ayrinti) = 'object'
    and octet_length(p_ayrinti::text) <= 4096 then 'onayli' else 'reddedildi' end;
  update public.hn_sonuc set durum = d,
    puan = case when d = 'onayli' then p_puan else s.puan end,
    ayrinti = case when d = 'onayli' then p_ayrinti else '{}'::jsonb end
    where id = s.id;
  return jsonb_build_object('ok', true, 'durum', d);
end;
$$;

revoke all on function public.hn_tekrar_oku(uuid, uuid),
  public.hn_tekrar_kesinlestir(uuid, uuid, numeric, jsonb) from public, anon, authenticated;
grant execute on function public.hn_tekrar_oku(uuid, uuid),
  public.hn_tekrar_kesinlestir(uuid, uuid, numeric, jsonb) to service_role;
$betik$;
end $uygula$;
commit;
