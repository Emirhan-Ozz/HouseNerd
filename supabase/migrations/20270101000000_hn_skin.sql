-- Skinler: oyun başarımlarının açtığı profil parçaları (docs/skinler.md).
-- Liste sonraki dosyadadır (skin-uret.mjs üretir). Kilidi sunucu, onaylı sonuçlardan hesaplar; tarayıcının kaydına bakılmaz.
-- Kaydetme WordNerd'in save_avatar işlevinden geçer: aşağıda ona ve clean_avatar'a oyun skinleri öğretilir.
-- Tablolar public'teyken de oyun şemalarına taşındıktan sonra da çalışır.
begin;

create table if not exists hn.skin_sart (
  id text primary key check (id ~ '^[a-z]+:[a-z0-9]+$'), -- 'ballnerd:on'
  oyun text not null check (hn.oyun_mu(oyun)),
  hedef numeric not null check (hedef > 0)
);
create table if not exists hn.skin (
  yuva text not null check (yuva in ('title', 'renk', 'bg', 'banner', 'frame', 'hat', 'glasses', 'outfit')),
  kimlik text not null check (kimlik ~ '^[a-z]+-[a-z0-9]+$'),
  oyun text not null check (hn.oyun_mu(oyun) and starts_with(kimlik, oyun || '-')),
  sart text references hn.skin_sart (id), -- boşsa herkese açık
  sira integer not null,
  primary key (yuva, kimlik)
);
-- NoWorryNerd madalya eşikleri.
create table if not exists hn.skin_ada (
  mod text primary key, bronz numeric not null, gumus numeric not null, altin numeric not null,
  check (bronz < gumus and gumus < altin)
);
alter table hn.skin_sart enable row level security;
alter table hn.skin enable row level security;
alter table hn.skin_ada enable row level security;
revoke all on hn.skin_sart, hn.skin, hn.skin_ada from public, anon, authenticated, service_role;

-- Bilgisayara karşı maçlar bugüne dek yalnız tarayıcıda kalıyordu. Kazanınca skin açtıkları için bilet alırlar; sıralamaları yoktur.
insert into public.hn_oyun (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama, birlesim, ayrinti_sinir, goster)
select v.oyun, v.mod, 'galibiyet', 'azalan', 1, v.sure, 'sinir', false, 'galibiyet', 65536, v.goster
from (values
  ('ballnerd', '8', 5000, array['tur', 'oyun', 'adlar', 'kazanan', 'neden', 'sure_ms', 'eksik_sure', 'taraflar', 'seviye']),
  ('ballnerd', '9', 5000, array['tur', 'oyun', 'adlar', 'kazanan', 'neden', 'sure_ms', 'eksik_sure', 'taraflar', 'seviye']),
  ('chessnerd', 'bot', 3000, array['ben', 'kazanan', 'neden', 'sure', 'ac', 'fen', 'bas', 'hamleler', 'seviye'])
) v(oyun, mod, sure, goster)
on conflict (oyun, mod) do nothing;

-- Ayrıntıdaki sayı; yoksa ya da sayı değilse boş. Ayrıntıyı tarayıcı yazdığı için her alan böyle okunur.
create or replace function hn.skin_sayi(p_ayrinti jsonb, p_alan text)
returns numeric language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p_ayrinti -> p_alan) = 'number' then (p_ayrinti ->> p_alan)::numeric end;
$$;

-- Bir modun en uzun üst üste gün serisi. Gün, oyunun başladığı andır: geç gönderilen sonuç ertesi güne kaymaz.
create or replace function hn.skin_seri(p_uid uuid, p_oyun text, p_mod text)
returns bigint language sql stable set search_path = '' as $$
  select coalesce(max(z.n), 0) from (
    select count(*) n from (
      select g.gun, g.gun - (row_number() over (order by g.gun))::integer grup from (
        select distinct (coalesce(b.baslangic, s.bitis) at time zone 'Europe/Istanbul')::date gun
          from public.hn_sonuc s left join public.hn_bilet b on b.id = s.bilet and b.oyun = s.oyun
          where s.sahip = p_uid and s.oyun = p_oyun and s.mod = p_mod and s.durum = 'onayli') g) y
      group by y.grup) z;
$$;

-- Her şartta ulaşılan sayı. Hedefle karşılaştırması skin_acik'tedir.
do $kur$
declare
  satranc text := case when to_regclass('chessnerd.hn_satranc_oyun') is null then 'public' else 'chessnerd' end || '.hn_satranc_oyun';
begin
  execute replace($islev$
create or replace function hn.skin_ilerleme(p_uid uuid)
returns table (id text, durum numeric) language sql stable set search_path = '' as $$
  with s as (
    select x.id, x.oyun, x.mod, x.puan, x.bitis, x.ayrinti from public.hn_sonuc x
      where x.sahip = p_uid and x.durum = 'onayli'
  ), bilardo as (
    select count(*) mac, count(*) filter (where s.puan = 1) galip, count(*) filter (where s.mod like 'canli-%') canli,
           count(*) filter (where s.puan = 1 and s.mod in ('8', '9') and hn.skin_sayi(s.ayrinti, 'seviye') = 5) bes,
           count(*) filter (where s.puan = 1 and s.mod in ('8', '9') and hn.skin_sayi(s.ayrinti, 'seviye') = 10) nerdy,
           count(*) filter (where s.puan = 1 and hn.skin_sayi(s.ayrinti, 'sure_ms') between 1 and 299999
                              and s.ayrinti -> 'eksik_sure' is distinct from 'true'::jsonb) hizli,
           (select coalesce(max(g.n), 0) from (
              select count(*) n from (
                -- Seri oyundaki gibi yalnız bilgisayara karşı maçlardandır; araya giren canlı maç onu bozmaz.
                select b.puan, row_number() over (order by b.bitis, b.id) - row_number() over (partition by b.puan order by b.bitis, b.id) grup
                  from s b where b.oyun = 'ballnerd' and b.mod in ('8', '9')) y
                where y.puan = 1 group by y.grup) g) seri
      from s where s.oyun = 'ballnerd'
  ), bolum as (
    select b.oyun, count(*) adet, sum(b.yildiz) yildiz from (
      select s.oyun, s.puan, least(coalesce(max(hn.skin_sayi(s.ayrinti, 'yildiz')), 0), 3) yildiz
        from s where s.oyun in ('blocknerd', 'candynerd') and s.mod = 'bolum' group by s.oyun, s.puan) b
      group by b.oyun
  ), en as (
    -- NoWorryNerd'in süren oyunları iki dakikada bir ara durum yollar (ayrintide "ara"); bitmiş oyun sayılmazlar.
    select s.oyun, s.mod, count(*) filter (where not s.ayrinti ? 'ara') adet, max(s.puan) puan, max(hn.skin_sayi(s.ayrinti, 'metre')) metre,
           sum(hn.skin_sayi(s.ayrinti, 'metre')) toplam, max(hn.skin_sayi(s.ayrinti, 'kombo')) kombo,
           max(hn.skin_sayi(s.ayrinti, 'metre')) filter (where s.ayrinti ->> 'araba' = 'karton') kutu,
           max(hn.skin_sayi(s.ayrinti, 'ralli')) ralli
      from s group by s.oyun, s.mod
  ), kosu as (
    select e.oyun, sum(e.adet) adet, max(e.metre) metre, sum(e.toplam) toplam, max(e.kutu) kutu, max(e.puan) puan, max(e.ralli) ralli, max(e.kombo) kombo,
           sum(e.adet) filter (where e.mod like '%-mac') canli
      from en e group by e.oyun
  ), ada as (
    select count(*) filter (where m.n >= 1) renkli, count(*) filter (where m.n = 3) altin, sum(m.n) madalya,
           count(*) filter (where m.mod = 'zar' and m.n >= 2) kaptan
      from (select a.mod, (e.puan >= a.bronz)::integer + (e.puan >= a.gumus)::integer + (e.puan >= a.altin)::integer n
              from en e join hn.skin_ada a on a.mod = e.mod where e.oyun = 'noworrynerd') m
  ), bot as (
    select count(*) filter (where h.bot) galip,
           count(*) filter (where h.bot and h.seviye = 4) dort,
           count(*) filter (where h.bot and h.seviye = 6) alti,
           count(*) filter (where h.bot and h.seviye = 8) sekiz,
           count(*) filter (where h.bot and s.ayrinti ->> 'neden' = 'mat' and h.n between 1 and 30) cabuk,
           max((h.n + 1) / 2) hamle, count(*) filter (where s.mod = 'canli') canli
      from s cross join lateral (select case when jsonb_typeof(s.ayrinti -> 'hamleler') = 'array'
                                             then jsonb_array_length(s.ayrinti -> 'hamleler') else 0 end n,
                                         s.mod = 'bot' and s.puan = 1 and s.ayrinti ->> 'bas' = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' bot, hn.skin_sayi(s.ayrinti, 'seviye') seviye) h
      where s.oyun = 'chessnerd'
  ), puanli as (
    select count(*) canli, max((o.hamle_sayisi + 1) / 2) hamle from @satranc@ o
      where (o.beyaz = p_uid or o.siyah = p_uid) and o.durum = 'bitti'
  ), tenis as (
    select count(*) filter (where s.puan = 1) galip,
           count(distinct split_part(s.mod, '-', 1)) filter (where s.puan = 1) spor,
           count(*) filter (where s.puan = 1 and k.sifir) sifir
      from s cross join lateral (
        -- Kaybedenin her setteki sayısı teniste sıfır, masa tenisinde en çok bir; setler [[6,0],[6,0]], kazanan 0 ya da 1.
        select coalesce(bool_and((jsonb_typeof(e.v -> 0) = 'number' and jsonb_typeof(e.v -> 1) = 'number'
                 and e.v -> (1 - hn.skin_sayi(s.ayrinti, 'kazanan')::integer) in ('0'::jsonb, case when s.mod like 'masa-%' then '1'::jsonb else '0'::jsonb end)) is true), false) sifir
          from jsonb_array_elements(case when jsonb_typeof(s.ayrinti -> 'setler') = 'array' and s.ayrinti -> 'kazanan' in ('0'::jsonb, '1'::jsonb)
                                         then s.ayrinti -> 'setler' else '[]'::jsonb end) e(v)) k
      where s.oyun = 'tennisnerd'
  )
  select v.id, coalesce(v.durum, 0) from (
    select 'ballnerd:' || x.k, x.d::numeric from bilardo b, lateral (values ('ilkmac', b.galip), ('on', b.mac), ('uc', b.seri),
      ('arkadas', b.canli), ('bes', b.bes), ('hizli', b.hizli), ('nerdy', b.nerdy)) x(k, d)
    union all
    select 'blocknerd:' || x.k, x.d from bolum b, lateral (values ('on', b.adet::numeric), ('elli', b.adet), ('y30', b.yildiz), ('y150', b.yildiz)) x(k, d)
      where b.oyun = 'blocknerd'
    union all
    select 'blocknerd:' || x.k, x.d from en e, lateral (values ('s2', e.puan), ('s6', e.puan)) x(k, d)
      where e.oyun = 'blocknerd' and e.mod = 'sonsuz'
    union all
    select 'blocknerd:k5', k.kombo from kosu k where k.oyun = 'blocknerd'
    union all
    select 'candynerd:' || x.k, x.d from bolum b, lateral (values ('ilk', b.adet::numeric), ('on', b.adet), ('elli', b.adet), ('yuz', b.adet),
      ('yildiz30', b.yildiz), ('yildiz300', b.yildiz)) x(k, d) where b.oyun = 'candynerd'
    union all
    select 'candynerd:telas', e.puan from en e where e.oyun = 'candynerd' and e.mod = 'telas'
    union all
    select 'chessnerd:' || x.k, x.d::numeric from bot b, puanli p, lateral (values ('ilk', b.galip), ('dort', b.dort), ('alti', b.alti), ('sekiz', b.sekiz),
      ('cabuk', b.cabuk), ('canli', b.canli + p.canli), ('sabir', greatest(b.hamle, p.hamle))) x(k, d)
    union all
    select 'fastnerd:' || x.k, x.d from kosu k, lateral (values ('bin', k.metre), ('ucbin', k.metre), ('yedibin', k.metre),
      ('maraton', k.toplam), ('kutu', k.kutu)) x(k, d) where k.oyun = 'fastnerd'
    union all
    select 'fightnerd:' || x.k, x.d from kosu k, lateral (values ('ilk', k.adet::numeric), ('d5', k.puan), ('d10', k.puan), ('d20', k.puan),
      ('d35', k.puan), ('d50', k.puan)) x(k, d) where k.oyun = 'fightnerd'
    union all
    select 'noworrynerd:' || x.k, x.d::numeric from ada a, lateral (values ('ilk', a.renkli), ('bes', a.renkli), ('altin1', a.altin), ('altin6', a.altin),
      ('kare', a.kaptan), ('kirk', a.madalya)) x(k, d)
    union all
    select 'noworrynerd:tekrar', k.adet from kosu k where k.oyun = 'noworrynerd'
    union all
    select 'runnerd:' || x.k, x.d from kosu k, lateral (values ('ilk', k.adet::numeric), ('bin', k.metre), ('besbin', k.metre),
      ('tur', floor(k.metre / 550)), ('sekiz', floor(k.metre / 550))) x(k, d) where k.oyun = 'runnerd'
    union all
    select e.oyun || ':gun', e.adet from en e where e.oyun in ('fastnerd', 'runnerd') and e.mod = 'gunluk'
    union all
    select o.v || ':hafta', hn.skin_seri(p_uid, o.v, 'gunluk') from (values ('fastnerd'), ('runnerd')) o(v)
    union all
    select 'fightnerd:gun3', hn.skin_seri(p_uid, 'fightnerd', 'gunluk')
    union all
    select 'tennisnerd:' || x.k, x.d from kosu k, tenis t, lateral (values ('ilkmac', k.adet::numeric), ('ilkgalip', t.galip), ('ralli20', k.ralli), ('ralli40', k.ralli),
      ('arkadas', k.canli), ('cift', t.spor), ('sifir', t.sifir)) x(k, d) where k.oyun = 'tennisnerd'
  ) v(id, durum);
$$;
$islev$, '@satranc@', satranc);
end $kur$;

-- Üyenin tamamladığı şartlar: save_avatar'ın kilit listesine eklenir ('ballnerd:on' biçimi WordNerd'in başarım adlarıyla çakışmaz).
create or replace function hn.skin_acik(p_uid uuid)
returns text[] language sql stable set search_path = '' as $$
  select coalesce(array_agg(i.id), '{}') from hn.skin_ilerleme(p_uid) i join hn.skin_sart k on k.id = i.id where i.durum >= k.hedef;
$$;

-- clean_avatar'ın sorusu: bu skin var mı, açık mı? Kilit listesi boşsa (okurken) kilide bakılmaz.
create or replace function hn.skin_uygun(p_yuva text, p_kimlik text, p_acik text[])
returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from hn.skin k where k.yuva = p_yuva and k.kimlik = p_kimlik
                 and (k.sart is null or p_acik is null or k.sart = any (p_acik)));
$$;

revoke all on function hn.skin_sayi(jsonb, text), hn.skin_seri(uuid, text, text), hn.skin_ilerleme(uuid), hn.skin_acik(uuid),
  hn.skin_uygun(text, text, text[]) from public, anon, authenticated;

-- Ana sayfadaki düzenleyici için: sunucunun tanıdığı skinler ve üyenin ilerlemesi. Kimse başkasınınkini göremez.
create or replace function public.hn_skinler()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
begin
  if not exists (select 1 from public.profiles p where p.id = uid and p.role <> 'guest') then
    raise insufficient_privilege;
  end if;
  return jsonb_build_object('ok', true,
    'skinler', (select coalesce(jsonb_agg(jsonb_build_array(k.yuva, k.kimlik, k.sart) order by k.oyun, k.sira), '[]'::jsonb) from hn.skin k),
    'sartlar', (select coalesce(jsonb_object_agg(k.id, jsonb_build_object(
                  'hedef', k.hedef, 'durum', least(coalesce(i.durum, 0), k.hedef), 'acik', coalesce(i.durum >= k.hedef, false))), '{}'::jsonb)
                from hn.skin_sart k left join hn.skin_ilerleme(uid) i on i.id = k.id));
end;
$$;
revoke all on function public.hn_skinler() from public, anon, authenticated;
grant execute on function public.hn_skinler() to authenticated;

-- WordNerd'in iki işlevine ekleme. Gövdeleri yeniden yazılmaz: beklenen satır yerinde değilse migration durur.
do $ek$
declare
  d text;
  parca text[];
begin
  d := replace(pg_get_functiondef('private.clean_avatar(jsonb,jsonb,text[])'::regprocedure), chr(13), '');
  if position('hn.skin_uygun' in d) = 0 then
    foreach parca slice 1 in array array[
      ['(''frame'', ''none'')) d(slot, def)', '(''frame'', ''none''), (''renk'', ''none'')) d(slot, def)'],
      ['      else d.def end)', '      when hn.skin_uygun(d.slot, v.val, unlocked) then v.val' || chr(10) || '      else d.def end)']] loop
      if (length(d) - length(replace(d, parca[1], ''))) <> length(parca[1]) then raise exception 'clean_avatar beklenen gibi değil: %', parca[1]; end if;
      d := replace(d, parca[1], parca[2]);
    end loop;
    execute d;
  end if;
  d := replace(pg_get_functiondef('public.save_avatar(jsonb)'::regprocedure), chr(13), '');
  if position('hn.skin_acik' in d) = 0 then
    parca := array['mine := array(select a.id from private.achievements(uid) a where a.unlocked);',
                   'mine := array(select a.id from private.achievements(uid) a where a.unlocked) || hn.skin_acik(uid);'];
    if (length(d) - length(replace(d, parca[1], ''))) <> length(parca[1]) then raise exception 'save_avatar beklenen gibi değil'; end if;
    execute replace(d, parca[1], parca[2]);
  end if;
end $ek$;

commit;
