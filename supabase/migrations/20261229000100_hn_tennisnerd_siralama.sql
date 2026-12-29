begin;

update public.hn_oyun set siralama = true where oyun = 'tennisnerd' and mod in ('tenis-mac','masa-mac');
insert into public.hn_oyun (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama, birlesim, goster)
select oyun, replace(mod, '-mac', '-bot'), olcu, yon, 1, 0, 'sinir', true, 'galibiyet', goster
from public.hn_oyun where oyun = 'tennisnerd' and mod in ('tenis-mac','masa-mac')
on conflict (oyun, mod) do nothing;

-- hn_oku ile aynı dönem, takip, eşitlik ve sayfalama kuralları. Sınır yalnız sıralamada.
create or replace function public.hn_siralama(
  p_oyun text, p_mod text, p_donem text default 'tum', p_kapsam text default 'herkes',
  p_sayfa integer default 1, p_boyut integer default 50)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  o public.hn_oyun;
  tenis boolean;
  galibiyet boolean;
  artan boolean;
  bas timestamptz;
  kimler uuid[]; -- boşsa herkes
  sayfa integer := least(greatest(coalesce(p_sayfa, 1), 1), 100000);
  boyut integer := least(greatest(coalesce(p_boyut, 50), 1), 100);
  yanit jsonb;
begin
  select * into o from public.hn_oyun h where h.oyun = p_oyun and h.mod = p_mod and h.siralama;
  if not found
     or p_donem is null or p_donem not in ('gun', 'hafta', 'ay', 'tum')
     or p_kapsam is null or p_kapsam not in ('herkes', 'takip') then
    return '{"ok":false,"error":"err_bad_request"}'::jsonb;
  end if;
  if p_kapsam = 'takip' then
    if not exists (select 1 from public.profiles p where p.id = uid and p.role <> 'guest') then
      raise insufficient_privilege;
    end if;
    execute format('select array(select followee from %s where follower = $1)',
      coalesce(to_regclass('nerdhouse.follows'), to_regclass('public.follows'))) into kimler using uid;
    kimler := kimler || uid;
  end if;
  tenis := o.oyun = 'tennisnerd' and o.mod in ('tenis-mac','masa-mac','tenis-bot','masa-bot');
  galibiyet := o.dogrulama = 'iki_taraf' or o.birlesim = 'galibiyet';
  artan := o.yon = 'artan' and not galibiyet;
  bas := case p_donem when 'tum' then '-infinity'::timestamptz else
    date_trunc(case p_donem when 'gun' then 'day' when 'hafta' then 'week' else 'month' end,
               now() at time zone 'Europe/Istanbul') at time zone 'Europe/Istanbul' end;

  with maclar as (
    -- Her oyuncu için rakibin kimliğine göre say. Ev sahibi değişse de sayaç aynı.
    select s.sahip, s.puan, s.bitis,
           row_number() over (partition by s.sahip, r.sahip, (s.bitis at time zone 'Europe/Istanbul')::date
                              order by s.bitis, s.mac) n
      from public.hn_sonuc s
      join public.hn_mac m on m.id = s.mac and m.oyun = s.oyun and m.mod = s.mod and m.durum = 'onayli'
      join public.hn_sonuc r on r.mac = s.mac and r.oyun = s.oyun and r.mod = s.mod
        and r.sahip <> s.sahip and r.durum = 'onayli' and r.puan = 1 - s.puan
      where tenis and o.dogrulama = 'iki_taraf' and s.oyun = o.oyun and s.mod = o.mod
        and s.durum = 'onayli' and s.puan in (0, 1) and s.bitis >= bas
        and (kimler is null or s.sahip = any(kimler))
  ), sayilan as (
    select sahip, puan, bitis from maclar where n <= 3
    union all
    select s.sahip, s.puan, s.bitis from public.hn_sonuc s
      where tenis and o.dogrulama = 'sinir' and s.oyun = o.oyun and s.mod = o.mod
        and s.durum = 'onayli' and s.puan in (0, 1) and s.bitis >= bas
        and (kimler is null or s.sahip = any(kimler))
  ), adaylar as (
    select s.sahip, sum(s.puan) puan, coalesce(max(s.bitis) filter (where s.puan = 1), min(s.bitis)) bitis,
           null::uuid id, jsonb_build_object('mac_sayisi', count(*)) ayrinti, o.dogrulama dogrulama
      from sayilan s group by s.sahip
    union all
    -- Oyuncu başına en iyi sonuç.
    (select distinct on (s.sahip) s.sahip, s.puan, s.bitis, s.id, s.ayrinti, s.dogrulama
       from public.hn_sonuc s
       where not galibiyet and s.oyun = o.oyun and s.mod = o.mod and s.durum = 'onayli'
         and s.bitis >= bas and (kimler is null or s.sahip = any(kimler))
       order by s.sahip, case when artan then s.puan else -s.puan end, s.bitis, s.id)
    union all
    -- Oyuncu başına galibiyet sayısı; "bitis" o sayıya ulaştığı an.
    select s.sahip, count(*)::numeric, max(s.bitis), null::uuid, '{}'::jsonb, o.dogrulama
      from public.hn_sonuc s
      where not tenis and galibiyet and s.oyun = o.oyun and s.mod = o.mod and s.durum = 'onayli' and s.puan = 1
        and s.bitis >= bas and (kimler is null or s.sahip = any(kimler))
      group by s.sahip
  ), sirali as (
    select row_number() over (
             order by case when artan then a.puan else -a.puan end, a.bitis, a.id, a.sahip) sira,
           a.*, p.username ad, p.avatar
      from adaylar a join public.profiles p on p.id = a.sahip and p.role <> 'guest'
  ), satir as (
    select r.sira, r.sahip = uid as benim, jsonb_build_object(
             'sira', r.sira, 'ad', r.ad, 'avatar', r.avatar, 'puan', r.puan, 't', r.bitis,
             'ayrinti', case when tenis then r.ayrinti else hn.ayikla(r.ayrinti, o.goster) end, 'dogrulama', r.dogrulama,
             'ben', coalesce(r.sahip = uid, false)) veri
      from sirali r
      where r.sahip = uid or (r.sira > (sayfa - 1)::bigint * boyut and r.sira <= sayfa::bigint * boyut)
  )
  select jsonb_build_object(
    'ok', true, 'olcu', o.olcu, 'yon', o.yon, 'galibiyet', galibiyet,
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

commit;
