-- BlockNerd sıralaması: Bölümler modu, Sonsuz listesinin açılması ve iki okuma RPC'si.
begin;

-- bolum: puan bölüm numarasıdır (1..100); yıldız, hamle, harcanan güç ve bölümün puanı ayrıntıdadır.
-- Önceki bölümü geçme şartı yoktur: oyun iki bölüm atlatır, eski ilerlemeler de sunucuda kayıtlı değildir.
insert into public.hn_oyun
  (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama, ayrinti_sinir, goster)
values ('blocknerd', 'bolum', 'bolum', 'azalan', 100, 0, 'tekrar', true, 65536, '{yildiz,hamle,guc,skor}')
on conflict (oyun, mod) do nothing;
update public.hn_oyun set siralama = true, goster = '{hamle,cizgi,kombo}' where oyun = 'blocknerd' and mod = 'sonsuz' and not siralama;

-- p_bolum boşsa genel liste: en ileri bölüm, eşitlikte bölüm başına en iyi yıldızların toplamı, sonra oraya önce ulaşan.
-- p_bolum doluysa o bölümün listesi (puan = hamle): çok yıldız, az hamle, az güç, sonra önce yapan.
-- Oyuncunun bir bölümdeki satırı en iyi geçişidir; daha kötü bir tekrar onu değiştirmez. Yanıt biçimi hn_siralama'nınki.
create or replace function public.hn_blocknerd_siralama(
  p_bolum integer default null, p_kapsam text default 'herkes', p_sayfa integer default 1, p_boyut integer default 50)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  kimler uuid[];
  sayfa integer := least(greatest(coalesce(p_sayfa, 1), 1), 100000);
  boyut integer := least(greatest(coalesce(p_boyut, 50), 1), 100);
  yanit jsonb;
begin
  if p_kapsam is null or p_kapsam not in ('herkes', 'takip') or p_bolum not between 1 and 100 then
    return '{"ok":false,"error":"err_bad_request"}'::jsonb;
  end if;
  if p_kapsam = 'takip' then
    if not exists (select 1 from public.profiles p where p.id = uid and p.role <> 'guest') then
      raise insufficient_privilege;
    end if;
    -- Takip tablosu bölümlere taşınınca nerdhouse'a geçer; işlev iki düzende de çalışır.
    execute format('select array(select followee from %s where follower = $1)',
      coalesce(to_regclass('nerdhouse.follows'), to_regclass('public.follows'))) into kimler using uid;
    kimler := kimler || uid;
  end if;

  with en_iyi as (
    select distinct on (s.sahip, s.puan) s.sahip, s.puan n, s.bitis,
           (s.ayrinti->>'yildiz')::int yildiz, (s.ayrinti->>'hamle')::int hamle, (s.ayrinti->>'guc')::int guc
      from public.hn_sonuc s
      where s.oyun = 'blocknerd' and s.mod = 'bolum' and s.durum = 'onayli'
        and (p_bolum is null or s.puan = p_bolum) and (kimler is null or s.sahip = any(kimler))
      order by s.sahip, s.puan, (s.ayrinti->>'yildiz')::int desc, (s.ayrinti->>'hamle')::int,
               (s.ayrinti->>'guc')::int, s.bitis, s.id
  ), oyuncu as (
    select b.sahip, max(b.n) puan, sum(b.yildiz) a, 0 h, 0 g, (array_agg(b.bitis order by b.n desc))[1] t,
           jsonb_build_object('toplam', sum(b.yildiz)) ayrinti
      from en_iyi b where p_bolum is null group by b.sahip
    union all
    select b.sahip, b.hamle, b.yildiz, b.hamle, b.guc, b.bitis,
           jsonb_build_object('bolumde', true, 'yildiz', b.yildiz, 'hamle', b.hamle, 'guc', b.guc)
      from en_iyi b where p_bolum is not null
  ), sirali as (
    select row_number() over (order by case when p_bolum is null then -o.puan else 0 end,
             o.a desc, o.h, o.g, o.t, o.sahip) sira, o.*, p.username ad, p.avatar
      from oyuncu o join public.profiles p on p.id = o.sahip and p.role <> 'guest'
  ), satir as (
    select r.sira, r.sahip = uid as benim, jsonb_build_object(
             'sira', r.sira, 'ad', r.ad, 'avatar', r.avatar, 'puan', r.puan, 't', r.t,
             'ayrinti', r.ayrinti, 'dogrulama', 'tekrar', 'ben', coalesce(r.sahip = uid, false)) veri
      from sirali r
      where r.sahip = uid or (r.sira > (sayfa - 1)::bigint * boyut and r.sira <= sayfa::bigint * boyut)
  )
  select jsonb_build_object(
    'ok', true, 'olcu', case when p_bolum is null then 'bolum' else 'hamle' end,
    'yon', case when p_bolum is null then 'azalan' else 'artan' end, 'galibiyet', false,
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

-- Profildeki bölüm listesi: doğrulanmış her bölümün en iyi geçişi.
create or replace function public.hn_blocknerd_bolumler(p_ad text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  kim public.profiles;
begin
  select * into kim from public.profiles p where lower(p.username) = lower(p_ad) and p.role <> 'guest';
  if not found then return '{"ok":false,"error":"err_yok"}'::jsonb; end if;
  return jsonb_build_object('ok', true, 'ad', kim.username, 'satirlar', coalesce((
    select jsonb_agg(jsonb_build_object('n', g.puan, 'yildiz', g.ayrinti->'yildiz', 'hamle', g.ayrinti->'hamle') order by g.puan)
      from (
        select distinct on (s.puan) s.puan, s.ayrinti
          from public.hn_sonuc s
          where s.sahip = kim.id and s.oyun = 'blocknerd' and s.mod = 'bolum' and s.durum = 'onayli'
          order by s.puan, (s.ayrinti->>'yildiz')::int desc, (s.ayrinti->>'hamle')::int,
                   (s.ayrinti->>'guc')::int, s.bitis, s.id
      ) g), '[]'::jsonb));
end;
$$;

revoke all on function public.hn_blocknerd_siralama(integer, text, integer, integer), public.hn_blocknerd_bolumler(text)
  from public, anon, authenticated;
grant execute on function public.hn_blocknerd_siralama(integer, text, integer, integer), public.hn_blocknerd_bolumler(text)
  to anon, authenticated;
commit;
