-- Okuma RPC'leri: hn_siralama, hn_profil, hn_gecmis. Girişsiz ziyaretçi de okur.
-- Misafirin satırı görünmez. Sonuç ayrıntısından yalnızca modun "goster" alanları döner.
begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$

-- goster: ayrıntıda herkese gösterilecek alan adları. Boşsa ayrıntı hiç dönmez.
alter table public.hn_oyun add column if not exists goster text[] not null default '{}';
-- birlesim: sıralamada oyuncunun satırı en iyi sonucu mu, galibiyet (puan = 1) sayısı mı.
-- "iki_taraf" modları her zaman galibiyet sayılır.
alter table public.hn_oyun add column if not exists birlesim text not null default 'en_iyi'
  check (birlesim in ('en_iyi', 'galibiyet'));

-- Dönemli sıralama (gün, hafta, ay) yalnızca o aralığı okur.
create index if not exists hn_sonuc_donem_idx
  on public.hn_sonuc (oyun, mod, bitis) where durum = 'onayli';

create or replace function hn.ayikla(p_ayrinti jsonb, p_alanlar text[])
returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
    from jsonb_each(p_ayrinti) e where e.key = any(p_alanlar);
$$;
revoke all on function hn.ayikla(jsonb, text[]) from public, anon, authenticated;

-- p_donem: 'gun', 'hafta' (pazartesiden), 'ay', 'tum'. Günler Europe/Istanbul'a göre.
-- p_kapsam: 'herkes' ya da 'takip' (takip ettiklerim ve ben; üyelik ister, yoksa 42501).
-- "ben": kendi sıran, sayfada olmasa da döner. Eşitlikte o puana önce ulaşan üsttedir.
create or replace function public.hn_siralama(
  p_oyun text, p_mod text, p_donem text default 'tum', p_kapsam text default 'herkes',
  p_sayfa integer default 1, p_boyut integer default 50)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  o public.hn_oyun;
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
    kimler := array(select f.followee from public.follows f where f.follower = uid) || uid;
  end if;
  galibiyet := o.dogrulama = 'iki_taraf' or o.birlesim = 'galibiyet';
  artan := o.yon = 'artan' and not galibiyet;
  bas := case p_donem when 'tum' then '-infinity'::timestamptz else
    date_trunc(case p_donem when 'gun' then 'day' when 'hafta' then 'week' else 'month' end,
               now() at time zone 'Europe/Istanbul') at time zone 'Europe/Istanbul' end;

  with adaylar as (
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
      where galibiyet and s.oyun = o.oyun and s.mod = o.mod and s.durum = 'onayli' and s.puan = 1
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
             'ayrinti', hn.ayikla(r.ayrinti, o.goster), 'dogrulama', r.dogrulama,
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

-- p_ad: kullanıcı adı (büyük/küçük harf farksız); boşsa kendi profilin.
-- Bilinmeyen ad ve misafir aynı yanıtı alır: err_yok.
create or replace function public.hn_profil(p_ad text default null)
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

  return jsonb_build_object(
    'ok', true, 'ad', kim.username, 'avatar', kim.avatar, 'ben', coalesce(kim.id = uid, false),
    'oyunlar', (
      with benim as (
        select s.* from public.hn_sonuc s where s.sahip = kim.id and s.durum = 'onayli'
      ), ozet as (
        select s.oyun, s.mod, count(*) adet, max(s.bitis) son,
               count(*) filter (where s.puan = 1) kazanma,
               count(*) filter (where s.puan = 0) kaybetme,
               count(*) filter (where s.puan = 0.5) berabere
          from benim s group by s.oyun, s.mod
      )
      select coalesce(jsonb_agg(
          jsonb_build_object('oyun', z.oyun, 'mod', z.mod, 'olcu', h.olcu, 'yon', h.yon,
                             'siralama', h.siralama, 'adet', z.adet, 'son', z.son)
          || case when h.dogrulama = 'iki_taraf' or h.birlesim = 'galibiyet'
               then jsonb_build_object('galibiyet', true, 'puan', z.kazanma,
                                       'maglubiyet', z.kaybetme, 'beraberlik', z.berabere)
               else (
                 select jsonb_build_object('galibiyet', false, 'puan', s.puan, 't', s.bitis,
                                           'ayrinti', hn.ayikla(s.ayrinti, h.goster),
                                           'dogrulama', s.dogrulama)
                   from benim s where s.oyun = z.oyun and s.mod = z.mod
                   order by case when h.yon = 'artan' then s.puan else -s.puan end, s.bitis, s.id
                   limit 1)
             end
          order by z.oyun, z.mod), '[]'::jsonb)
        from ozet z join public.hn_oyun h on h.oyun = z.oyun and h.mod = z.mod));
end;
$$;

-- Kişinin biletli sonuçları ("sonuc") ve 1v1 maçları ("mac"), yeniden eskiye.
-- Başkaları yalnızca onaylı olanları görür; sahibi bekleyen, reddedilen, anlaşmazlık ve
-- tek taraflı olanları da görür. Maç satırındaki "taraf" o kişinin taraf numarasıdır.
-- Süresi dolan maçlar burada da kapatıldığı için fonksiyon "stable" değildir.
create or replace function public.hn_gecmis(
  p_ad text default null, p_oyun text default null,
  p_sayfa integer default 1, p_boyut integer default 20)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  kim public.profiles;
  benim boolean;
  sayfa integer := least(greatest(coalesce(p_sayfa, 1), 1), 100000);
  boyut integer := least(greatest(coalesce(p_boyut, 20), 1), 50);
  adet bigint;
  liste jsonb;
begin
  if p_ad is null then
    select * into kim from public.profiles p where p.id = uid and p.role <> 'guest';
  else
    select * into kim from public.profiles p where lower(p.username) = lower(p_ad) and p.role <> 'guest';
  end if;
  if not found then return '{"ok":false,"error":"err_yok"}'::jsonb; end if;
  benim := coalesce(kim.id = uid, false);
  if uid is not null then perform hn.mac_kapat(uid); end if;

  select (select count(*) from public.hn_sonuc s
           where s.sahip = kim.id and s.mac is null and (benim or s.durum = 'onayli')
             and (p_oyun is null or s.oyun = p_oyun))
       + (select count(*) from public.hn_mac_taraf t join public.hn_mac m on m.id = t.mac
           where t.sahip = kim.id and (m.durum = 'onayli' or benim and m.katilim_at is not null)
             and (p_oyun is null or m.oyun = p_oyun))
    into adet;

  -- İki kaynaktan da en çok istenen sayfanın sonuna kadar alınır, sonra birleştirilir.
  select coalesce(jsonb_agg(h.veri order by h.t desc, h.id desc), '[]'::jsonb) into liste
    from (
      select * from (
        (select s.bitis t, s.id, jsonb_build_object(
                  'tur', 'sonuc', 'id', s.id, 'oyun', s.oyun, 'mod', s.mod, 't', s.bitis,
                  'puan', s.puan, 'sure_ms', s.sure_ms, 'durum', s.durum, 'dogrulama', s.dogrulama,
                  'ayrinti', hn.ayikla(s.ayrinti, o.goster)) veri
           from public.hn_sonuc s join public.hn_oyun o on o.oyun = s.oyun and o.mod = s.mod
           where s.sahip = kim.id and s.mac is null and (benim or s.durum = 'onayli')
             and (p_oyun is null or s.oyun = p_oyun)
           order by s.bitis desc, s.id desc
           limit sayfa::bigint * boyut)
        union all
        (select coalesce(m.bitis, m.katilim_at), m.id, jsonb_build_object(
                  'tur', 'mac', 'id', m.id, 'oyun', m.oyun, 'mod', m.mod,
                  't', coalesce(m.bitis, m.katilim_at), 'durum', m.durum, 'taraf', t.taraf,
                  'sonuc', case when m.durum <> 'onayli' then null
                                when m.kazanan is null then 'berabere'
                                when m.kazanan = t.taraf then 'kazandi'
                                else 'kaybetti' end,
                  'rakip', (select jsonb_build_object('ad', p.username, 'avatar', p.avatar)
                              from public.hn_mac_taraf r
                              join public.profiles p on p.id = r.sahip and p.role <> 'guest'
                              where r.mac = m.id and r.taraf <> t.taraf),
                  'ayrinti', hn.ayikla(m.ayrinti, o.goster))
           from public.hn_mac_taraf t
           join public.hn_mac m on m.id = t.mac
           join public.hn_oyun o on o.oyun = m.oyun and o.mod = m.mod
           where t.sahip = kim.id and (m.durum = 'onayli' or benim and m.katilim_at is not null)
             and (p_oyun is null or m.oyun = p_oyun)
           order by 1 desc, 2 desc
           limit sayfa::bigint * boyut)
      ) birlesik
      order by 1 desc, 2 desc
      offset (sayfa - 1)::bigint * boyut limit boyut
    ) h;

  return jsonb_build_object('ok', true, 'ad', kim.username, 'ben', benim,
                            'sayfa', sayfa, 'boyut', boyut, 'toplam', adet, 'satirlar', liste);
end;
$$;

revoke all on function public.hn_siralama(text, text, text, text, integer, integer),
  public.hn_profil(text), public.hn_gecmis(text, text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.hn_siralama(text, text, text, text, integer, integer),
  public.hn_profil(text), public.hn_gecmis(text, text, integer, integer)
  to anon, authenticated;
$betik$;
end $uygula$;
commit;
