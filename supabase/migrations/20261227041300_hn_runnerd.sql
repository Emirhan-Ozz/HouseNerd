-- RunNerd sıralaması: mod satırları, Günün Koşusu kuralları ve profildeki en iyi koşular.
begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$

-- Puanı sunucu girdi kaydından hesaplar (kalıcı çarpansız); tavan yalnızca akıl denetimidir.
insert into public.hn_oyun
  (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama, ayrinti_sinir, goster)
values
  ('runnerd', 'kosu', 'puan', 'azalan', 1000000, 0, 'tekrar', true, 65536, '{metre}'),
  ('runnerd', 'gunluk', 'puan', 'azalan', 1000000, 0, 'tekrar', true, 65536, '{metre}')
on conflict (oyun, mod) do nothing;

-- 20261227040500'deki işlev + biletin Türkiye günü (Günün Koşusu'nun tohumu ondan çıkar).
create or replace function public.hn_tekrar_oku(p_sahip uuid, p_bilet uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s public.hn_sonuc;
  b public.hn_bilet;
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
  select * into strict b from public.hn_bilet where id = p_bilet;
  return jsonb_build_object('ok', true, 'durum', s.durum, 'oyun', s.oyun, 'mod', s.mod,
    'puan', s.puan, 'ayrinti', s.ayrinti, 'tohum', b.tohum,
    'gun', to_char(b.baslangic at time zone 'Europe/Istanbul', 'YYYY-MM-DD'));
end;
$$;

-- 20261227041000'deki işlev + RunNerd şartları:
--   koşu, biletin alınmasından sonra geçen süreden uzun olamaz (hazır üretilmiş kayıt hemen gönderilemez);
--   Günün Koşusu'nda günün yalnız ilk üç bileti sayılır ve sonuç, biletin gününe yazılır.
create or replace function public.hn_tekrar_kesinlestir(
  p_sahip uuid, p_bilet uuid, p_puan numeric, p_ayrinti jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s public.hn_sonuc;
  b public.hn_bilet;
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
  if d = 'onayli' and s.oyun = 'candynerd' and s.mod = 'bolum' and s.puan > 1
     and not exists (select 1 from public.hn_sonuc o
                     where o.sahip = p_sahip and o.oyun = s.oyun and o.mod = s.mod
                       and o.durum = 'onayli' and o.puan = s.puan - 1) then
    d := 'reddedildi';
  end if;
  if s.oyun = 'runnerd' then
    select * into strict b from public.hn_bilet where id = p_bilet;
    if d = 'onayli' and coalesce((p_ayrinti->>'sure_ms')::numeric, 'Infinity') > s.sure_ms + 3000 then
      d := 'reddedildi';
    end if;
    if d = 'onayli' and s.mod = 'gunluk'
       and (select count(*) from public.hn_bilet o
            where o.sahip = p_sahip and o.oyun = s.oyun and o.mod = s.mod
              and (o.baslangic, o.id) < (b.baslangic, b.id)
              and (o.baslangic at time zone 'Europe/Istanbul')::date
                = (b.baslangic at time zone 'Europe/Istanbul')::date) >= 3 then
      d := 'reddedildi';
    end if;
  end if;
  update public.hn_sonuc set durum = d,
    puan = case when d = 'onayli' then p_puan else s.puan end,
    ayrinti = case when d = 'onayli' then p_ayrinti else '{}'::jsonb end,
    bitis = case when s.oyun = 'runnerd' and s.mod = 'gunluk' then b.baslangic else s.bitis end
    where id = s.id;
  return jsonb_build_object('ok', true, 'durum', d);
end;
$$;

-- Profil: her modda en yüksek puanlı beş doğrulanmış koşu.
create or replace function public.hn_runnerd_en_iyi(p_ad text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  kim public.profiles;
begin
  select * into kim from public.profiles p where lower(p.username) = lower(p_ad) and p.role <> 'guest';
  if not found then return '{"ok":false,"error":"err_yok"}'::jsonb; end if;
  return jsonb_build_object('ok', true, 'ad', kim.username, 'satirlar', coalesce((
    select jsonb_agg(jsonb_build_object('mod', g.mod, 'puan', g.puan, 'metre', g.metre, 't', g.bitis)
                     order by g.mod desc, g.sira)
      from (
        select s.mod, s.puan, s.ayrinti->'metre' metre, s.bitis,
               row_number() over (partition by s.mod order by s.puan desc, s.bitis, s.id) sira
          from public.hn_sonuc s
          where s.sahip = kim.id and s.oyun = 'runnerd' and s.mod in ('kosu', 'gunluk') and s.durum = 'onayli'
      ) g where g.sira <= 5), '[]'::jsonb));
end;
$$;

revoke all on function public.hn_runnerd_en_iyi(text) from public, anon, authenticated;
grant execute on function public.hn_runnerd_en_iyi(text) to anon, authenticated;
$betik$;
end $uygula$;
commit;
