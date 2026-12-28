-- FightNerd sıralaması: ulaşılan en yüksek sayfa ve o koşunun build'i. Doğrulama "sinir" düzeyindedir:
-- puanı ve build'i tarayıcı söyler; sunucu yalnız süreyi ve build'in oyunda alınabilecek bir bileşim olduğunu denetler.
begin;

insert into public.hn_oyun (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama, goster)
values
  ('fightnerd', 'kosu', 'sayfa', 'azalan', 1000, 0, 'sinir', true, '{silah,tiras,guc,masa,skor,yardim,konuk}'),
  ('fightnerd', 'gunluk', 'sayfa', 'azalan', 1000, 0, 'sinir', true, '{silah,tiras,guc,masa,skor,yardim,konuk}')
on conflict (oyun, mod) do nothing;

-- uretim:bas (node supabase/fightnerd-uret.mjs)
create or replace function hn.fightnerd_katalog()
returns jsonb language sql immutable set search_path = '' as $$
  select '{"silahlar":["kalem","cetvel","silgi","kitap","pergel","zimba"],"tiras":{"kalem":["uzun","cift","firtina","sivri","dalga"],"cetvel":["otuz","uclu","hizli","del","iz"],"silgi":["kirinti","hafif","genis","leke","zirh"],"kitap":["ansik","dizi","iade","iki","sert"],"pergel":["cift","hizli","patlar","cember","guclu"],"zimba":["uzun","uclu","isi","kova","tetik"]},"guc":{"w_vur":{"yuva":"vur","efsane":0},"w_ozel":{"yuva":"ozel","efsane":0},"w_fikir":{"yuva":"fikir","efsane":0},"w_atil":{"yuva":"atil","efsane":0},"w_ilk":{"yuva":"pasif","efsane":0},"w_zayif":{"yuva":"pasif","efsane":0},"w_altin":{"yuva":"pasif","efsane":0},"w_efsane":{"yuva":"pasif","efsane":1},"c_vur":{"yuva":"vur","efsane":0},"c_ozel":{"yuva":"ozel","efsane":0},"c_fikir":{"yuva":"fikir","efsane":0},"c_atil":{"yuva":"atil","efsane":0},"c_acilis":{"yuva":"pasif","efsane":0},"c_catal":{"yuva":"pasif","efsane":0},"c_rok":{"yuva":"pasif","efsane":0},"c_efsane":{"yuva":"pasif","efsane":1},"s_vur":{"yuva":"vur","efsane":0},"s_ozel":{"yuva":"ozel","efsane":0},"s_fikir":{"yuva":"fikir","efsane":0},"s_atil":{"yuva":"atil","efsane":0},"s_sekerleme":{"yuva":"pasif","efsane":0},"s_zincir":{"yuva":"pasif","efsane":0},"s_agir":{"yuva":"pasif","efsane":0},"s_efsane":{"yuva":"pasif","efsane":1},"n_vur":{"yuva":"vur","efsane":0},"n_ozel":{"yuva":"ozel","efsane":0},"n_fikir":{"yuva":"fikir","efsane":0},"n_atil":{"yuva":"atil","efsane":0},"n_deniz":{"yuva":"pasif","efsane":0},"n_sakin":{"yuva":"pasif","efsane":0},"n_kum":{"yuva":"pasif","efsane":0},"n_efsane":{"yuva":"pasif","efsane":1},"b_vur":{"yuva":"vur","efsane":0},"b_ozel":{"yuva":"ozel","efsane":0},"b_fikir":{"yuva":"fikir","efsane":0},"b_atil":{"yuva":"atil","efsane":0},"b_falso":{"yuva":"pasif","efsane":0},"b_bant":{"yuva":"pasif","efsane":0},"b_cep":{"yuva":"pasif","efsane":0},"b_efsane":{"yuva":"pasif","efsane":1},"f_vur":{"yuva":"vur","efsane":0},"f_ozel":{"yuva":"ozel","efsane":0},"f_fikir":{"yuva":"fikir","efsane":0},"f_atil":{"yuva":"atil","efsane":0},"f_gaz":{"yuva":"pasif","efsane":0},"f_makas":{"yuva":"pasif","efsane":0},"f_ivme":{"yuva":"pasif","efsane":0},"f_efsane":{"yuva":"pasif","efsane":1},"k_vur":{"yuva":"vur","efsane":0},"k_ozel":{"yuva":"ozel","efsane":0},"k_fikir":{"yuva":"fikir","efsane":0},"k_atil":{"yuva":"atil","efsane":0},"k_duvar":{"yuva":"pasif","efsane":0},"k_satir":{"yuva":"pasif","efsane":0},"k_agir":{"yuva":"pasif","efsane":0},"k_efsane":{"yuva":"pasif","efsane":1},"i_mat":{"yuva":"pasif","efsane":0},"i_jole":{"yuva":"pasif","efsane":0},"i_jet":{"yuva":"pasif","efsane":0},"i_harf":{"yuva":"pasif","efsane":0},"i_yildirim":{"yuva":"pasif","efsane":0},"i_kek":{"yuva":"pasif","efsane":0},"i_plaj":{"yuva":"pasif","efsane":0}},"konuklar":["word","chess","candy","noworry","ball","fast","block"],"masa":{"can":6,"hasar":6,"diril":3,"atil":3,"arka":3,"zirh":4,"sifa":4,"fikir":2,"kritik":4,"kapak":3,"harclik":4,"parlak":5,"cizim":4,"murekkep":5,"taslak":1,"son":3},"gunluk_masa":{"can":3,"hasar":3,"diril":1,"zirh":1,"fikir":1,"cizim":1},"dalga_ms":3150,"patron_ms":3200,"ara_ms":1850}'::jsonb;
$$;
-- uretim:son

-- p. sayfaya varmak için en az süre (önceki p-1 sayfa). ara: sayfalar arası geçiş de sayılsın mı.
create or replace function hn.fightnerd_en_az_ms(p integer, ara boolean)
returns bigint language sql immutable set search_path = '' as $$
  select coalesce(sum((case when n % 5 = 0 then k.v->>'patron_ms' else k.v->>'dalga_ms' end)::bigint
                      + case when ara then (k.v->>'ara_ms')::bigint else 0 end), 0)::bigint
    from generate_series(1, p - 1) n, (select hn.fightnerd_katalog() v) k;
$$;

-- Günün sayısının silahı: motor.js'teki tohumla (FNV-1a, 32 bit) ile aynı.
create or replace function hn.fightnerd_gun_silahi(p_gun text)
returns text language plpgsql immutable set search_path = '' as $$
declare
  h bigint := 2166136261;
  s text := 'fightnerd-gun-' || p_gun;
  l jsonb := hn.fightnerd_katalog()->'silahlar';
begin
  for i in 1..length(s) loop
    h := ((h # ascii(substr(s, i, 1))) * 16777619) % 4294967296;
  end loop;
  return l->>((h % jsonb_array_length(l))::integer);
end;
$$;

-- p: ulaşılan sayfa. Her sayfa en çok bir yeni güç ya da kalemtıraş verir; dükkân (en sık dört sayfada bir)
-- ikisini birden verebilir. Güç en çok 4. seviyede gelir, her yükseltme bir ekler.
create or replace function hn.fightnerd_uygun(a jsonb, p integer, p_mod text, p_gun date, p_sure_ms bigint)
returns boolean language plpgsql immutable set search_path = '' as $$
declare
  k jsonb := hn.fightnerd_katalog();
  silah text := a->>'silah';
  tiras integer;
  guc integer;
  taslak integer;
  sure numeric;
  gun text;
begin
  if exists (select 1 from jsonb_object_keys(a) x
             where x not in ('silah', 'tiras', 'guc', 'masa', 'skor', 'sure', 'yardim', 'konuk', 'gun')) then return false; end if;
  if not coalesce(k->'silahlar' ? silah, false) then return false; end if;
  if jsonb_typeof(a->'tiras') is distinct from 'array' or jsonb_typeof(a->'guc') is distinct from 'array'
     or jsonb_typeof(a->'masa') is distinct from 'object' or jsonb_typeof(a->'skor') is distinct from 'number'
     or jsonb_typeof(a->'sure') is distinct from 'number' then return false; end if;
  if (a->>'skor')::numeric < 0 or (a->>'skor')::numeric > 1000000000 then return false; end if;

  -- Süre: oyundaki dövüş süresi de, sunucunun ölçtüğü süre de bu kadar sayfaya yetmeli.
  sure := (a->>'sure')::numeric * 1000;
  if p_sure_ms < hn.fightnerd_en_az_ms(p, true) or sure + 1000 < hn.fightnerd_en_az_ms(p, false)
     or sure > p_sure_ms + 3000 then return false; end if;

  -- Kalıcı geliştirmeler: bilinen ad, masada alınabilecek basamak.
  if exists (select 1 from jsonb_each(a->'masa') m
             where not k->'masa' ? m.key or jsonb_typeof(m.value) <> 'number'
                or m.value::text !~ '^[1-9]$' or m.value::text::integer > (k->'masa'->>m.key)::integer) then return false; end if;
  taslak := coalesce((a->'masa'->>'taslak')::integer, 0);

  -- Kalemtıraşlar: bu silahın, her biri bir kez.
  tiras := jsonb_array_length(a->'tiras');
  if exists (select 1 from jsonb_array_elements(a->'tiras') t
             where jsonb_typeof(t) <> 'string' or not coalesce(k->'tiras'->silah ? (t #>> '{}'), false))
     or (select count(distinct t) from jsonb_array_elements(a->'tiras') t) <> tiras then return false; end if;

  -- Konuk güçleri: [kimlik, seviye].
  guc := jsonb_array_length(a->'guc');
  if guc > 80 then return false; end if;
  if exists (select 1 from jsonb_array_elements(a->'guc') g
             where jsonb_typeof(g) <> 'array') then return false; end if;
  if exists (select 1 from jsonb_array_elements(a->'guc') g
             where jsonb_array_length(g) <> 2 or jsonb_typeof(g->0) <> 'string' or jsonb_typeof(g->1) <> 'number'
                or (g->1)::text !~ '^[1-9][0-9]{0,3}$' or not k->'guc' ? (g->>0)) then return false; end if;
  if (select count(distinct g->>0) from jsonb_array_elements(a->'guc') g) <> guc then return false; end if;
  -- Her etkin yuvada tek güç; efsane güç 7. sayfadan sonra ve tek seviye.
  if exists (select 1 from jsonb_array_elements(a->'guc') g
             where k->'guc'->(g->>0)->>'yuva' <> 'pasif'
             group by k->'guc'->(g->>0)->>'yuva' having count(*) > 1) then return false; end if;
  if exists (select 1 from jsonb_array_elements(a->'guc') g
             where k->'guc'->(g->>0)->>'efsane' = '1' and (p < 8 or (g->>1)::integer <> 1)) then return false; end if;
  if guc > p or (select coalesce(sum((g->>1)::integer), 0) from jsonb_array_elements(a->'guc') g) > 4 * p then return false; end if;
  if guc + tiras - taslak > p + p / 4 + 1 or tiras - taslak > p then return false; end if;

  if a ? 'yardim' and a->'yardim' <> '1'::jsonb then return false; end if;
  if a ? 'konuk' and not coalesce(k->'konuklar' ? (a->>'konuk'), false) then return false; end if;

  -- Günün sayısı: herkese aynı silah ve masa; yardımcı mod ve ayraç yok. Gün, biletin gününden en çok bir gün sapar.
  if p_mod = 'gunluk' then
    gun := a->>'gun';
    if gun is null or gun !~ '^\d{4}-\d{2}-\d{2}$' or abs(gun::date - p_gun) > 1 then return false; end if;
    return silah = hn.fightnerd_gun_silahi(gun) and a->'masa' = k->'gunluk_masa' and not a ? 'yardim' and not a ? 'konuk';
  end if;
  return not a ? 'gun';
exception when others then
  return false; -- biçimi bozuk kayıt
end;
$$;
revoke all on function hn.fightnerd_katalog(), hn.fightnerd_en_az_ms(integer, boolean), hn.fightnerd_gun_silahi(text),
  hn.fightnerd_uygun(jsonb, integer, text, date, bigint) from public, anon, authenticated;

-- hn_bitir "sinir" sonucunu onaylı yazar; FightNerd satırı yazılmadan burada denetlenir.
create or replace function hn.fightnerd_denetle()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  gun date;
begin
  select (b.baslangic at time zone 'Europe/Istanbul')::date into gun from public.hn_bilet b where b.id = new.bilet;
  if new.puan < 1 or new.puan <> trunc(new.puan)
     or not coalesce(hn.fightnerd_uygun(new.ayrinti, new.puan::integer, new.mod, gun, new.sure_ms), false) then
    new.durum := 'reddedildi';
  end if;
  return new;
end;
$$;
revoke all on function hn.fightnerd_denetle() from public, anon, authenticated;
drop trigger if exists hn_fightnerd_denetle on public.hn_sonuc;
create trigger hn_fightnerd_denetle before insert on public.hn_sonuc
  for each row when (new.oyun = 'fightnerd' and new.mod in ('kosu', 'gunluk') and new.durum = 'onayli')
  execute function hn.fightnerd_denetle();

-- hn_bitir tetiğin verdiği durumu döndürsün (istemci reddi görsün). Tanımın kalanı aynen kalır:
-- şema taşımasından önce de sonra da çalışır. 20261227040200 yeniden çalıştırılırsa bu dosya da çalıştırılır.
do $$
declare
  d text := pg_get_functiondef('public.hn_bitir(uuid,numeric,jsonb)'::regprocedure);
  eski constant text := 'returning id into yeni;';
  yeni constant text := 'returning id, durum into yeni, yeni_durum;';
begin
  if position(eski in d) > 0 then execute replace(d, eski, yeni);
  elsif position(yeni in d) = 0 then raise exception 'Beklenmeyen hn_bitir';
  end if;
end $$;

-- Profil: her modda en yüksek sayfaya varan beş doğrulanmış koşu, build'iyle.
create or replace function public.hn_fightnerd_en_iyi(p_ad text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  kim public.profiles;
begin
  select * into kim from public.profiles p where lower(p.username) = lower(p_ad) and p.role <> 'guest';
  if not found then return '{"ok":false,"error":"err_yok"}'::jsonb; end if;
  return jsonb_build_object('ok', true, 'ad', kim.username, 'satirlar', coalesce((
    select jsonb_agg(jsonb_build_object('mod', g.mod, 'puan', g.puan, 'ayrinti', g.ayrinti - 'sure' - 'gun', 't', g.bitis)
                     order by g.mod desc, g.sira)
      from (
        select s.mod, s.puan, s.ayrinti, s.bitis,
               row_number() over (partition by s.mod order by s.puan desc, s.bitis, s.id) sira
          from public.hn_sonuc s
          where s.sahip = kim.id and s.oyun = 'fightnerd' and s.mod in ('kosu', 'gunluk') and s.durum = 'onayli'
      ) g where g.sira <= 5), '[]'::jsonb));
end;
$$;

revoke all on function public.hn_fightnerd_en_iyi(text) from public, anon, authenticated;
grant execute on function public.hn_fightnerd_en_iyi(text) to anon, authenticated;
commit;
