-- Rating sıralaması ve profildeki rating seyri. İkisi de girişsiz okunur, yalnızca okur.
-- Yanıt biçimi hn_siralama ile aynıdır; ortak sıralama sayfası ikisini de çizer.
begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$

-- p_tur: 'bullet', 'blitz', 'hizli', 'klasik'. En az bir puanlı oyunu olan üyeler.
-- "sapma" alanına oyunsuz geçen süre eklenmiştir; 110'un üstü ekranda "?" ile görünür.
create or replace function public.hn_rating_siralama(
  p_tur text, p_kapsam text default 'herkes', p_sayfa integer default 1, p_boyut integer default 50)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  kimler uuid[]; -- boşsa herkes
  sayfa integer := least(greatest(coalesce(p_sayfa, 1), 1), 100000);
  boyut integer := least(greatest(coalesce(p_boyut, 50), 1), 100);
  yanit jsonb;
begin
  if p_tur is null or p_tur not in ('bullet', 'blitz', 'hizli', 'klasik')
     or p_kapsam is null or p_kapsam not in ('herkes', 'takip') then
    return '{"ok":false,"error":"err_bad_request"}'::jsonb;
  end if;
  if p_kapsam = 'takip' then
    if not exists (select 1 from public.profiles p where p.id = uid and p.role <> 'guest') then
      raise insufficient_privilege;
    end if;
    kimler := array(select f.followee from public.follows f where f.follower = uid) || uid;
  end if;

  with sirali as (
    select row_number() over (order by r.puan desc, r.son_oyun_at, r.sahip) sira,
           r.*, p.username ad, p.avatar
      from public.hn_rating r join public.profiles p on p.id = r.sahip and p.role <> 'guest'
      where r.tur = p_tur and r.oyun_sayisi > 0 and (kimler is null or r.sahip = any(kimler))
  ), satir as (
    select s.sira, s.sahip = uid as benim, jsonb_build_object(
             'sira', s.sira, 'ad', s.ad, 'avatar', s.avatar, 'puan', round(s.puan), 't', s.son_oyun_at,
             'ayrinti', jsonb_build_object('oyun', s.oyun_sayisi,
               'sapma', round(hn.sapma_zamanla(s.sapma, s.oynaklik, extract(epoch from now() - s.son_oyun_at)))),
             'ben', coalesce(s.sahip = uid, false)) veri
      from sirali s
      where s.sahip = uid or (s.sira > (sayfa - 1)::bigint * boyut and s.sira <= sayfa::bigint * boyut)
  )
  select jsonb_build_object(
    'ok', true, 'galibiyet', false, 'sayfa', sayfa, 'boyut', boyut,
    'toplam', (select count(*) from sirali),
    'satirlar', coalesce((select jsonb_agg(t.veri order by t.sira) from satir t
                          where t.sira > (sayfa - 1)::bigint * boyut
                            and t.sira <= sayfa::bigint * boyut), '[]'::jsonb),
    'ben', (select t.veri from satir t where t.benim))
  into yanit;
  return yanit;
end;
$$;

-- Bir oyuncunun tür başına son 100 puanlı oyundaki rating'i, eskiden yeniye:
-- {"ok":true,"turler":{"blitz":[[milisaniye, puan], ...]}}. p_ad boşsa kendininki.
create or replace function public.hn_rating_seyri(p_ad text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  kim public.profiles;
begin
  if p_ad is null then
    select * into kim from public.profiles p where p.id = uid and p.role <> 'guest';
  else
    select * into kim from public.profiles p where lower(p.username) = lower(p_ad) and p.role <> 'guest';
  end if;
  if not found then return '{"ok":false,"error":"err_yok"}'::jsonb; end if;
  return jsonb_build_object('ok', true, 'turler', coalesce((
    select jsonb_object_agg(t.tur, t.noktalar) from (
      select s.tur, jsonb_agg(jsonb_build_array(floor(extract(epoch from s.bitis) * 1000)::bigint,
               round(s.puan)) order by s.bitis, s.oyun) noktalar
        from (select g.tur, g.bitis, g.oyun, g.puan,
                     row_number() over (partition by g.tur order by g.bitis desc, g.oyun desc) n
                from public.hn_rating_gecmis g where g.sahip = kim.id) s
        where s.n <= 100
        group by s.tur) t), '{}'::jsonb));
end;
$$;

revoke all on function public.hn_rating_siralama(text, text, integer, integer), public.hn_rating_seyri(text)
  from public, anon, authenticated;
grant execute on function public.hn_rating_siralama(text, text, integer, integer), public.hn_rating_seyri(text)
  to anon, authenticated, service_role;
$betik$;
end $uygula$;
commit;
