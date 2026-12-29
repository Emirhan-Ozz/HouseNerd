-- Puanlı satranç: oyun, hamleler, rating ve Glicko-2 (docs/plan.md bölüm 6).
-- Oyunu ve hamleleri yalnızca service_role (hn-satranc Edge Function) yazar. Rating'i ise
-- service_role bile doğrudan yazamaz: tek yol public.hn_satranc_rating(oyun) çağrısıdır.
-- Üyeler yalnızca okur.
begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$

-- "dakika+ek saniye" -> rating türü; oyunlar/chessnerd/assets/js/rakipler.js sureAdi ile aynı.
-- Süresiz ya da bozuk süre null döner: puanlı satranç oyunu süresiz olamaz.
create or replace function hn.satranc_tur(sure text)
returns text language sql immutable set search_path = '' as $$
  select case
      when t is null or t <= 0 then null
      when t < 180 then 'bullet'
      when t < 480 then 'blitz'
      when t < 1500 then 'hizli'
      else 'klasik'
    end
    from (select case when sure ~ '^(0|[1-9][0-9]{0,2})\+(0|[1-9][0-9]{0,2})$'
      then split_part(sure, '+', 1)::int * 60 + split_part(sure, '+', 2)::int * 40 end) s(t);
$$;
revoke all on function hn.satranc_tur(text) from public, anon, authenticated;
grant execute on function hn.satranc_tur(text) to service_role;

create table if not exists public.hn_satranc_oyun (
  id uuid primary key default gen_random_uuid(),
  -- Hesap silinince rakibin oyunu kalır, silinenin yeri boşalır.
  kuran uuid references public.profiles(id) on delete set null,
  beyaz uuid references public.profiles(id) on delete set null,
  siyah uuid references public.profiles(id) on delete set null,
  sure text not null,
  tur text not null generated always as (hn.satranc_tur(sure)) stored,
  puanli boolean not null default true,
  durum text not null default 'bekliyor' check (durum in ('bekliyor', 'suruyor', 'bitti', 'iptal')),
  fen text not null default 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  hamle_sayisi integer not null default 0 check (hamle_sayisi >= 0), -- yarım hamle
  -- Kalan süreler; son_hamle_at sırası gelenin saatinin işlemeye başladığı andır.
  beyaz_ms bigint check (beyaz_ms >= 0),
  siyah_ms bigint check (siyah_ms >= 0),
  son_hamle_at timestamptz,
  teklif text check (teklif in ('w', 'b')), -- beraberlik teklif eden renk
  kazanan text check (kazanan in ('w', 'b')), -- bitmiş oyunda boşsa beraberlik
  neden text check (neden in ('mat', 'pat', 'yetersiz', 'tekrar', 'elli', 'terk', 'sure', 'anlasma')),
  olusturma timestamptz not null default now(),
  baslama timestamptz,
  bitis timestamptz,
  rating_at timestamptz, -- rating'e işlendiği an; yalnızca hn_satranc_rating doldurur
  check (beyaz <> siyah),
  check ((durum in ('bitti', 'iptal')) = (bitis is not null)),
  check ((durum = 'bitti') = (neden is not null)),
  check (kazanan is null or durum = 'bitti'),
  -- Mat ve terkte kazanan vardır; süre bitince mat edecek taş yoksa beraberedir.
  check (neden is null or neden = 'sure' or (neden in ('mat', 'terk')) = (kazanan is not null))
);

create table if not exists public.hn_satranc_hamle (
  oyun uuid not null references public.hn_satranc_oyun(id) on delete cascade,
  no integer not null check (no >= 1), -- 1: beyazın ilk hamlesi
  uci text not null check (uci ~ '^[a-h][1-8][a-h][1-8][qrbn]?$'),
  fen text not null,
  beyaz_ms bigint check (beyaz_ms >= 0),
  siyah_ms bigint check (siyah_ms >= 0),
  oynandi timestamptz not null default now(),
  primary key (oyun, no) -- aynı hamle iki kez yazılamaz
);

create table if not exists public.hn_rating (
  sahip uuid not null references public.profiles(id) on delete cascade,
  tur text not null check (tur in ('bullet', 'blitz', 'hizli', 'klasik')),
  puan double precision not null default 1500,
  sapma double precision not null default 350 check (sapma > 0 and sapma <= 350),
  oynaklik double precision not null default 0.06 check (oynaklik > 0),
  oyun_sayisi integer not null default 0,
  galibiyet integer not null default 0,
  maglubiyet integer not null default 0,
  beraberlik integer not null default 0,
  son_oyun_at timestamptz,
  primary key (sahip, tur)
);

create table if not exists public.hn_rating_gecmis (
  oyun uuid not null references public.hn_satranc_oyun(id) on delete cascade,
  sahip uuid not null references public.profiles(id) on delete cascade,
  tur text not null check (tur in ('bullet', 'blitz', 'hizli', 'klasik')),
  renk text not null check (renk in ('w', 'b')),
  sonuc numeric not null check (sonuc in (0, 0.5, 1)),
  once_puan double precision not null,
  once_sapma double precision not null, -- oyunsuz geçen süre eklendikten sonraki
  once_oynaklik double precision not null,
  puan double precision not null,
  sapma double precision not null,
  oynaklik double precision not null,
  bitis timestamptz not null,
  primary key (oyun, sahip) -- bir oyun bir oyuncuya bir kez işlenir
);

create index if not exists hn_satranc_oyun_kuran_idx on public.hn_satranc_oyun (kuran);
create index if not exists hn_satranc_oyun_beyaz_idx on public.hn_satranc_oyun (beyaz);
create index if not exists hn_satranc_oyun_siyah_idx on public.hn_satranc_oyun (siyah);
create index if not exists hn_rating_siralama_idx on public.hn_rating (tur, puan desc);
create index if not exists hn_rating_gecmis_sahip_idx on public.hn_rating_gecmis (sahip, tur, bitis);

-- Kuranı da oyuncusu da kalmayan oyun silinir.
create or replace function hn.bos_satranci_sil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.hn_satranc_oyun o
    where o.id = old.id and o.kuran is null and o.beyaz is null and o.siyah is null;
  return null;
end;
$$;
revoke all on function hn.bos_satranci_sil() from public, anon, authenticated;
drop trigger if exists hn_satranc_bos on public.hn_satranc_oyun;
create trigger hn_satranc_bos after update of kuran, beyaz, siyah on public.hn_satranc_oyun
  for each row when (new.kuran is null and new.beyaz is null and new.siyah is null)
  execute function hn.bos_satranci_sil();

alter table public.hn_satranc_oyun enable row level security;
alter table public.hn_satranc_hamle enable row level security;
alter table public.hn_rating enable row level security;
alter table public.hn_rating_gecmis enable row level security;

revoke all on public.hn_satranc_oyun, public.hn_satranc_hamle, public.hn_rating, public.hn_rating_gecmis
  from public, anon, authenticated, service_role;
grant select on public.hn_satranc_oyun, public.hn_satranc_hamle to authenticated;
grant select on public.hn_rating, public.hn_rating_gecmis to anon, authenticated, service_role;
grant select, insert, update, delete on public.hn_satranc_oyun, public.hn_satranc_hamle to service_role;

-- Oyunu yalnızca ona katılan üyeler görür.
drop policy if exists hn_satranc_oyuncusu on public.hn_satranc_oyun;
create policy hn_satranc_oyuncusu on public.hn_satranc_oyun for select to authenticated using (
  ((select auth.uid()) in (kuran, beyaz, siyah)) and exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role <> 'guest'
  )
);
-- Alt sorgu yukarıdaki policy'den geçer: oyunu göremeyen hamlesini de göremez.
drop policy if exists hn_satranc_hamle_oyuncusu on public.hn_satranc_hamle;
create policy hn_satranc_hamle_oyuncusu on public.hn_satranc_hamle for select to authenticated using (
  exists (select 1 from public.hn_satranc_oyun o where o.id = hn_satranc_hamle.oyun)
);
-- Rating ve geçmişi profil ve sıralamada herkese açıktır.
drop policy if exists hn_rating_oku on public.hn_rating;
create policy hn_rating_oku on public.hn_rating for select to anon, authenticated using (true);
drop policy if exists hn_rating_gecmis_oku on public.hn_rating_gecmis;
create policy hn_rating_gecmis_oku on public.hn_rating_gecmis for select to anon, authenticated using (true);

/* ---------- Glicko-2 (Mark Glickman, "Example of the Glicko-2 system") ---------- */

-- Makalenin 5. adımındaki f(x).
create or replace function hn.glicko2_f(
  x double precision, delta2 double precision, phi2 double precision,
  v double precision, a double precision, tau double precision)
returns double precision language sql immutable set search_path = '' as $$
  select exp(x) * (delta2 - phi2 - v - exp(x)) / (2 * (phi2 + v + exp(x)) ^ 2) - (x - a) / (tau * tau);
$$;

-- Bir dönemde oynanan oyunlar (rakip puanı, rakip sapması, sonuç 1 / 0.5 / 0) sonrası yeni
-- değerler. tau, oynaklığın ne kadar hızlı değişebileceğidir.
create or replace function hn.glicko2(
  p_puan double precision, p_sapma double precision, p_oynaklik double precision,
  r_puan double precision[], r_sapma double precision[], sonuc double precision[],
  tau double precision default 0.5,
  out puan double precision, out sapma double precision, out oynaklik double precision)
language plpgsql immutable set search_path = '' as $$
declare
  olcek constant double precision := 173.7178;
  mu double precision := (p_puan - 1500) / olcek;
  phi double precision := p_sapma / olcek;
  g double precision;
  e double precision;
  ters_v double precision := 0;
  toplam double precision := 0;
  v double precision;
  delta2 double precision;
  a double precision := ln(p_oynaklik * p_oynaklik);
  x1 double precision;
  x2 double precision;
  x3 double precision;
  f1 double precision;
  f2 double precision;
  f3 double precision;
  k integer := 1;
  yeni_phi double precision;
begin
  -- 3 ve 4. adım: v ve delta
  for i in 1 .. cardinality(sonuc) loop
    g := 1 / sqrt(1 + 3 * (r_sapma[i] / olcek) ^ 2 / pi() ^ 2);
    e := 1 / (1 + exp(-g * (mu - (r_puan[i] - 1500) / olcek)));
    ters_v := ters_v + g * g * e * (1 - e);
    toplam := toplam + g * (sonuc[i] - e);
  end loop;
  v := 1 / ters_v;
  delta2 := (v * toplam) ^ 2;
  -- 5. adım: yeni oynaklık (Illinois yöntemi)
  x1 := a;
  if delta2 > phi * phi + v then
    x2 := ln(delta2 - phi * phi - v);
  else
    while hn.glicko2_f(a - k * tau, delta2, phi * phi, v, a, tau) < 0 loop k := k + 1; end loop;
    x2 := a - k * tau;
  end if;
  f1 := hn.glicko2_f(x1, delta2, phi * phi, v, a, tau);
  f2 := hn.glicko2_f(x2, delta2, phi * phi, v, a, tau);
  for i in 1 .. 100 loop
    exit when abs(x2 - x1) <= 0.000001 or f2 = f1;
    x3 := x1 + (x1 - x2) * f1 / (f2 - f1);
    f3 := hn.glicko2_f(x3, delta2, phi * phi, v, a, tau);
    if sign(f3) * sign(f2) <= 0 then
      x1 := x2; f1 := f2;
    else
      f1 := f1 / 2;
    end if;
    x2 := x3; f2 := f3;
  end loop;
  oynaklik := exp(x1 / 2);
  -- 6-8. adım
  yeni_phi := 1 / sqrt(1 / (phi * phi + oynaklik * oynaklik) + ters_v);
  puan := 1500 + olcek * (mu + yeni_phi * yeni_phi * toplam);
  sapma := least(350, olcek * yeni_phi);
end;
$$;

-- Oyunsuz geçen sürede sapma büyür (makalede 6. adım: phi² + dönem sayısı * oynaklık²).
-- Dönem 403056 sn (yaklaşık 4,67 gün): oynaklık 0,06 iken 60'lık sapma bir yılda 110'a,
-- yani soru işaretine döner.
create or replace function hn.sapma_zamanla(
  p_sapma double precision, p_oynaklik double precision, p_saniye double precision)
returns double precision language sql immutable set search_path = '' as $$
  select least(350, 173.7178 * sqrt((p_sapma / 173.7178) ^ 2
    + greatest(coalesce(p_saniye, 0), 0) / 403056 * p_oynaklik ^ 2));
$$;

revoke all on function hn.glicko2_f(double precision, double precision, double precision,
    double precision, double precision, double precision),
  hn.glicko2(double precision, double precision, double precision, double precision[],
    double precision[], double precision[], double precision),
  hn.sapma_zamanla(double precision, double precision, double precision)
  from public, anon, authenticated;

-- Biten puanlı oyunu iki oyuncunun rating'ine tek işlemde işler. Yinelenen çağrı bir şey
-- değiştirmez, ilk sonucu "tekrar": true ile döndürür. Retler: err_oyun (yok), err_bitmedi,
-- err_puansiz, err_kisa (iki taraf da oynamadan), err_oyuncu (silinmiş ya da misafir).
create or replace function public.hn_satranc_rating(p_oyun uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  o public.hn_satranc_oyun;
  w public.hn_rating;
  b public.hn_rating;
  yw record;
  yb record;
  s double precision; -- beyazın sonucu
  islenmis boolean;
begin
  -- Aynı oyun için eşzamanlı ikinci çağrı burada bekler.
  select * into o from public.hn_satranc_oyun where id = p_oyun for update;
  if not found then return '{"ok":false,"error":"err_oyun"}'::jsonb; end if;
  islenmis := o.rating_at is not null
    or exists (select 1 from public.hn_rating_gecmis g where g.oyun = o.id);

  if not islenmis then
    if o.durum <> 'bitti' then return '{"ok":false,"error":"err_bitmedi"}'::jsonb; end if;
    if not o.puanli then return '{"ok":false,"error":"err_puansiz"}'::jsonb; end if;
    if o.hamle_sayisi < 2 then return '{"ok":false,"error":"err_kisa"}'::jsonb; end if;
    if (select count(*) from public.profiles p
        where p.id in (o.beyaz, o.siyah) and p.role <> 'guest') <> 2 then
      return '{"ok":false,"error":"err_oyuncu"}'::jsonb;
    end if;

    -- Satırlar hep aynı sırayla açılıp kilitlenir: ortak oyuncusu olan iki oyun aynı anda
    -- bitince ikincisi bekler, ilkinin yazdığı rating'den devam eder, kilitlenme olmaz.
    insert into public.hn_rating (sahip, tur)
      select u, o.tur from unnest(array[o.beyaz, o.siyah]) u order by u
      on conflict (sahip, tur) do nothing;
    perform 1 from public.hn_rating r
      where r.tur = o.tur and r.sahip in (o.beyaz, o.siyah) order by r.sahip for update;
    select * into strict w from public.hn_rating where sahip = o.beyaz and tur = o.tur;
    select * into strict b from public.hn_rating where sahip = o.siyah and tur = o.tur;

    w.sapma := hn.sapma_zamanla(w.sapma, w.oynaklik, extract(epoch from o.bitis - w.son_oyun_at));
    b.sapma := hn.sapma_zamanla(b.sapma, b.oynaklik, extract(epoch from o.bitis - b.son_oyun_at));
    s := case o.kazanan when 'w' then 1 when 'b' then 0 else 0.5 end;
    -- İki hesap da oyun öncesi değerlerle yapılır.
    yw := hn.glicko2(w.puan, w.sapma, w.oynaklik, array[b.puan], array[b.sapma], array[s]);
    yb := hn.glicko2(b.puan, b.sapma, b.oynaklik, array[w.puan], array[w.sapma], array[1 - s]);

    insert into public.hn_rating_gecmis (oyun, sahip, tur, renk, sonuc, once_puan, once_sapma,
        once_oynaklik, puan, sapma, oynaklik, bitis)
      values
        (o.id, o.beyaz, o.tur, 'w', s, w.puan, w.sapma, w.oynaklik, yw.puan, yw.sapma, yw.oynaklik, o.bitis),
        (o.id, o.siyah, o.tur, 'b', 1 - s, b.puan, b.sapma, b.oynaklik, yb.puan, yb.sapma, yb.oynaklik, o.bitis);
    update public.hn_rating r set
        puan = g.puan, sapma = g.sapma, oynaklik = g.oynaklik,
        oyun_sayisi = r.oyun_sayisi + 1,
        galibiyet = r.galibiyet + (g.sonuc = 1)::int,
        maglubiyet = r.maglubiyet + (g.sonuc = 0)::int,
        beraberlik = r.beraberlik + (g.sonuc = 0.5)::int,
        son_oyun_at = greatest(r.son_oyun_at, g.bitis)
      from public.hn_rating_gecmis g
      where g.oyun = o.id and r.sahip = g.sahip and r.tur = g.tur;
    update public.hn_satranc_oyun set rating_at = now() where id = o.id;
  end if;

  return jsonb_build_object('ok', true, 'tekrar', islenmis, 'tur', o.tur)
    || coalesce((select jsonb_object_agg(case g.renk when 'w' then 'beyaz' else 'siyah' end,
          jsonb_build_object('once', g.once_puan, 'puan', g.puan, 'sapma', g.sapma))
        from public.hn_rating_gecmis g where g.oyun = o.id), '{}'::jsonb);
end;
$$;

-- Bir oyuncunun dört türdeki güncel rating'i (p_ad boşsa kendininki). Sapmaya oyunsuz geçen
-- süre eklenmiştir; hn_rating'deki sapma son oyundaki değerdir. Bilinmeyen ad ve misafir: err_yok.
create or replace function public.hn_rating_oku(p_ad text default null)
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
  return jsonb_build_object('ok', true, 'ad', kim.username, 'ben', coalesce(kim.id = uid, false),
    'turler', (
      select jsonb_object_agg(t.tur, jsonb_build_object(
          'puan', coalesce(r.puan, 1500),
          'sapma', case when r.son_oyun_at is null then 350
            else hn.sapma_zamanla(r.sapma, r.oynaklik, extract(epoch from now() - r.son_oyun_at)) end,
          'oyun', coalesce(r.oyun_sayisi, 0), 'galibiyet', coalesce(r.galibiyet, 0),
          'maglubiyet', coalesce(r.maglubiyet, 0), 'beraberlik', coalesce(r.beraberlik, 0)))
        from unnest(array['bullet', 'blitz', 'hizli', 'klasik']) t(tur)
        left join public.hn_rating r on r.sahip = kim.id and r.tur = t.tur));
end;
$$;

revoke all on function public.hn_satranc_rating(uuid), public.hn_rating_oku(text)
  from public, anon, authenticated;
grant execute on function public.hn_satranc_rating(uuid) to service_role;
grant execute on function public.hn_rating_oku(text) to anon, authenticated, service_role;
$betik$;
end $uygula$;
commit;
