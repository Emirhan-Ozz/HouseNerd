-- CandyNerd sıralaması: mod satırları, bölümlerin sırayla sayılması ve iki okuma RPC'si.
begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$

-- bolum: puan bölüm numarasıdır (1..200); bölümün kendi puanı ayrıntıda "skor".
-- telas: tavan yalnızca akıl denetimidir, puanı sunucu hamlelerden hesaplar. Süre 90 saniyeden kısa olamaz.
insert into public.hn_oyun
  (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama, ayrinti_sinir, goster)
values
  ('candynerd', 'bolum', 'bolum', 'azalan', 200, 0, 'tekrar', true, 16384, '{skor,yildiz,hamle,kombo}'),
  ('candynerd', 'telas', 'puan', 'azalan', 100000000, 90000, 'tekrar', true, 32768, '{hamle,kombo}')
on conflict (oyun, mod) do nothing;

-- 20261227040500'deki işlev + CandyNerd şartı: bölüm n ancak n-1 doğrulanmış geçildiyse onaylanır.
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
  if d = 'onayli' and s.oyun = 'candynerd' and s.mod = 'bolum' and s.puan > 1
     and not exists (select 1 from public.hn_sonuc o
                     where o.sahip = p_sahip and o.oyun = s.oyun and o.mod = s.mod
                       and o.durum = 'onayli' and o.puan = s.puan - 1) then
    d := 'reddedildi';
  end if;
  update public.hn_sonuc set durum = d,
    puan = case when d = 'onayli' then p_puan else s.puan end,
    ayrinti = case when d = 'onayli' then p_ayrinti else '{}'::jsonb end
    where id = s.id;
  return jsonb_build_object('ok', true, 'durum', d);
end;
$$;

-- Oyuncunun satırı: doğrulanmış en ileri bölümü ve bölüm başına en iyi yıldızlarının toplamı.
-- Yanıt biçimi hn_siralama ile aynıdır. Eşit bölümde çok yıldız, sonra oraya önce ulaşan üsttedir.
create or replace function public.hn_candy_siralama(
  p_kapsam text default 'herkes', p_sayfa integer default 1, p_boyut integer default 50)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  kimler uuid[];
  sayfa integer := least(greatest(coalesce(p_sayfa, 1), 1), 100000);
  boyut integer := least(greatest(coalesce(p_boyut, 50), 1), 100);
  yanit jsonb;
begin
  if p_kapsam is null or p_kapsam not in ('herkes', 'takip') then
    return '{"ok":false,"error":"err_bad_request"}'::jsonb;
  end if;
  if p_kapsam = 'takip' then
    if not exists (select 1 from public.profiles p where p.id = uid and p.role <> 'guest') then
      raise insufficient_privilege;
    end if;
    kimler := array(select f.followee from public.follows f where f.follower = uid) || uid;
  end if;

  with bolum as (
    select s.sahip, s.puan n, max((s.ayrinti->>'yildiz')::int) yildiz, min(s.bitis) ilk
      from public.hn_sonuc s
      where s.oyun = 'candynerd' and s.mod = 'bolum' and s.durum = 'onayli'
        and (kimler is null or s.sahip = any(kimler))
      group by s.sahip, s.puan
  ), oyuncu as (
    select b.sahip, max(b.n) puan, sum(b.yildiz) toplam, (array_agg(b.ilk order by b.n desc))[1] t
      from bolum b group by b.sahip
  ), sirali as (
    select row_number() over (order by o.puan desc, o.toplam desc, o.t, o.sahip) sira,
           o.*, p.username ad, p.avatar
      from oyuncu o join public.profiles p on p.id = o.sahip and p.role <> 'guest'
  ), satir as (
    select r.sira, r.sahip = uid as benim, jsonb_build_object(
             'sira', r.sira, 'ad', r.ad, 'avatar', r.avatar, 'puan', r.puan, 't', r.t,
             'ayrinti', jsonb_build_object('toplam', r.toplam), 'dogrulama', 'tekrar',
             'ben', coalesce(r.sahip = uid, false)) veri
      from sirali r
      where r.sahip = uid or (r.sira > (sayfa - 1)::bigint * boyut and r.sira <= sayfa::bigint * boyut)
  )
  select jsonb_build_object(
    'ok', true, 'olcu', 'bolum', 'yon', 'azalan', 'galibiyet', false,
    'sayfa', sayfa, 'boyut', boyut,
    'toplam', (select count(*) from sirali),
    'satirlar', coalesce((select jsonb_agg(t.veri order by t.sira) from satir t
                          where t.sira > (sayfa - 1)::bigint * boyut
                            and t.sira <= sayfa::bigint * boyut), '[]'::jsonb),
    'ben', (select t.veri from satir t where t.benim))
  into yanit;
  return yanit;
end;
$$;

-- Profildeki bölüm listesi: doğrulanmış her bölümün en yüksek puanlı geçişi ve en iyi yıldızı.
create or replace function public.hn_candy_bolumler(p_ad text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  kim public.profiles;
begin
  select * into kim from public.profiles p where lower(p.username) = lower(p_ad) and p.role <> 'guest';
  if not found then return '{"ok":false,"error":"err_yok"}'::jsonb; end if;
  return jsonb_build_object('ok', true, 'ad', kim.username, 'satirlar', coalesce((
    select jsonb_agg(jsonb_build_object('n', g.puan, 'yildiz', g.yildiz, 'skor', g.ayrinti->'skor',
             'hamle', g.ayrinti->'hamle', 'kombo', g.ayrinti->'kombo') order by g.puan)
      from (
        select distinct on (s.puan) s.puan, s.ayrinti,
               max((s.ayrinti->>'yildiz')::int) over (partition by s.puan) yildiz
          from public.hn_sonuc s
          where s.sahip = kim.id and s.oyun = 'candynerd' and s.mod = 'bolum' and s.durum = 'onayli'
          order by s.puan, (s.ayrinti->>'skor')::numeric desc, (s.ayrinti->>'hamle')::int, s.bitis, s.id
      ) g), '[]'::jsonb));
end;
$$;

revoke all on function public.hn_candy_siralama(text, integer, integer), public.hn_candy_bolumler(text)
  from public, anon, authenticated;
grant execute on function public.hn_candy_siralama(text, integer, integer), public.hn_candy_bolumler(text)
  to anon, authenticated;
$betik$;
end $uygula$;
commit;
