-- Oyuncu yönetimi. Paylaşılan oyun tablolarının public kökleri iki düzende de aynıdır.
begin;

alter table public.hn_kayit add column if not exists yonetim_surum integer not null default 0
  check (yonetim_surum between 0 and surum);

-- Sıralama işlevleri yalnız onaylı sonuçları sayar. Gizli sonuç, doğrulamada
-- reddedilmiş sonuçtan ayrı tutulur; maç ve doğrulama verileri korunur.
alter table public.hn_sonuc drop constraint if exists hn_sonuc_durum_check;
alter table public.hn_sonuc add constraint hn_sonuc_durum_check
  check (durum in ('bekliyor', 'onayli', 'reddedildi', 'gizli'));

-- Bitmiş puanlı satranç oyunları için iki şema düzeninde aynı iç ad.
do $$
begin
  if to_regclass('chessnerd.hn_satranc_oyun') is null then
    create or replace view hn.yonetim_satranc as select * from public.hn_satranc_oyun;
  else
    create or replace view hn.yonetim_satranc as select * from chessnerd.hn_satranc_oyun;
  end if;
end $$;
revoke all on hn.yonetim_satranc from public, anon, authenticated, service_role;

create table if not exists hn.yonetim_gunluk (
  id bigint generated always as identity primary key,
  zaman timestamptz not null default clock_timestamp(),
  yapan uuid not null,
  sahip uuid not null references auth.users(id) on delete cascade,
  oyun text not null check (hn.oyun_mu(oyun)),
  tur text not null check (tur in ('kayit', 'sonuc', 'mac', 'satranc')),
  satir uuid,
  onceki jsonb,
  yeni jsonb not null,
  geri_alinan bigint references hn.yonetim_gunluk(id) on delete cascade
);
-- Geri alma da bir değişikliktir. Her olay, işlemden önce etkin olan
-- düzenlemeyi kaydeder ki art arda geri alma ve geri almayı tersine çevirme çalışsın.
alter table hn.yonetim_gunluk add column if not exists etkin_onceki bigint;
create index if not exists hn_yonetim_gunluk_sahip_idx on hn.yonetim_gunluk(sahip, oyun, id desc);
create index if not exists hn_yonetim_gunluk_satir_idx on hn.yonetim_gunluk(oyun, tur, satir, id desc)
  where satir is not null;
alter table hn.yonetim_gunluk enable row level security;
revoke all on hn.yonetim_gunluk from public, anon, authenticated, service_role;

create or replace function hn.yonetici_kontrol()
returns void language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') then
    raise insufficient_privilege;
  end if;
end $$;

create or replace function hn.yonetim_hedef(p_sahip uuid, p_oyun text)
returns void language plpgsql set search_path = '' as $$
begin
  if hn.oyun_mu(p_oyun) is not true then raise invalid_parameter_value; end if;
  if not exists (select 1 from public.profiles where id = p_sahip and role <> 'guest') then
    raise no_data_found;
  end if;
end $$;

create or replace function public.hn_yonetim_oyuncu_oku(
  p_sahip uuid, p_oyun text, p_tur text, p_son uuid default null, p_adet integer default 30)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform hn.yonetici_kontrol();
  perform hn.yonetim_hedef(p_sahip, p_oyun);
  if p_adet is null or p_adet not between 1 and 100 then raise invalid_parameter_value; end if;
  case p_tur
    when 'kayit' then
      return (select to_jsonb(k) from public.hn_kayit k where k.sahip = p_sahip and k.oyun = p_oyun);
    when 'sonuc' then
      return (select coalesce(jsonb_agg(to_jsonb(s) order by s.id desc), '[]')
              from (select s.* from public.hn_sonuc s where s.sahip = p_sahip and s.oyun = p_oyun
                    and (p_son is null or s.id < p_son) order by s.id desc limit p_adet) s);
    when 'siralama' then
      return (select coalesce(jsonb_agg(to_jsonb(s) order by s.bitis desc, s.id desc), '[]')
              from (select s.* from public.hn_sonuc s join public.hn_oyun o
                      on o.oyun = s.oyun and o.mod = s.mod
                    where s.sahip = p_sahip and s.oyun = p_oyun and o.siralama
                      and s.durum in ('onayli', 'gizli')
                      and (p_son is null or (s.bitis, s.id) < (
                        select c.bitis, c.id from public.hn_sonuc c
                        where c.oyun = p_oyun and c.sahip = p_sahip and c.id = p_son))
                    order by s.bitis desc, s.id desc limit p_adet) s);
    when 'mac' then
      return (select coalesce(jsonb_agg(to_jsonb(m) order by m.id desc), '[]')
              from (select m.* from public.hn_mac m where m.oyun = p_oyun
                    and (p_son is null or m.id < p_son)
                    and (m.kuran = p_sahip or exists (
                      select 1 from public.hn_mac_taraf t where t.mac = m.id and t.sahip = p_sahip
                        and coalesce(to_jsonb(t)->>'oyun', m.oyun) = m.oyun))
                    order by m.id desc limit p_adet) m);
    when 'satranc' then
      if p_oyun <> 'chessnerd' then raise invalid_parameter_value; end if;
      return (select coalesce(jsonb_agg(to_jsonb(m) order by m.id desc), '[]')
              from (select m.* from hn.yonetim_satranc m where p_sahip in (m.kuran, m.beyaz, m.siyah)
                    and (p_son is null or m.id < p_son) order by m.id desc limit p_adet) m);
    else raise invalid_parameter_value;
  end case;
end $$;

create or replace function public.hn_yonetim_gunluk_oku(
  p_sahip uuid, p_oyun text, p_son bigint default null, p_adet integer default 30)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform hn.yonetici_kontrol();
  perform hn.yonetim_hedef(p_sahip, p_oyun);
  if p_adet is null or p_adet not between 1 and 100 then raise invalid_parameter_value; end if;
  return (select coalesce(jsonb_agg(to_jsonb(g) - 'etkin_onceki' order by g.id desc), '[]')
          from (select g.* from hn.yonetim_gunluk g where g.sahip = p_sahip and g.oyun = p_oyun
                and (p_son is null or g.id < p_son) order by g.id desc limit p_adet) g);
end $$;

-- Beklenen satır ile güncel satır kilit altında karşılaştırılır. İlk kayıtta
-- benzersiz anahtar aynı görevi görür. Bundan sonra yalnız düzenlenebilir alanlar yazılır.
create or replace function hn.yonetim_degistir(
  p_sahip uuid, p_oyun text, p_tur text, p_satir uuid, p_once jsonb, p_yama jsonb,
  p_geri bigint)
returns jsonb language plpgsql set search_path = '' as $$
declare
  onceki jsonb;
  yeni jsonb;
  olay bigint;
  alanlar text[];
  para_alani text;
  guc_alani text;
  guc_degeri jsonb;
  s public.hn_sonuc;
  son_olay hn.yonetim_gunluk;
  etkin bigint;
begin
  perform hn.yonetim_hedef(p_sahip, p_oyun);
  -- Geri alma, günlükteki geçerli değerleri birleştirir. Bu yama, ilk
  -- istekte yalnız değişen alanlar gönderildiği için istek sınırını aşabilir.
  if jsonb_typeof(p_yama) is distinct from 'object'
    or (p_geri is null and p_tur is distinct from 'kayit' and octet_length(p_yama::text) > 524288) then
    raise invalid_parameter_value;
  end if;
  case p_tur
    when 'kayit' then
      alanlar := array['veri'];
      if p_satir is not null then raise invalid_parameter_value; end if;
      select to_jsonb(k) into onceki from public.hn_kayit k
        where k.sahip = p_sahip and k.oyun = p_oyun for update;
    when 'sonuc' then
      alanlar := array['puan', 'sure_ms', 'ayrinti', 'durum'];
      select to_jsonb(r) into onceki from public.hn_sonuc r
        where r.id = p_satir and r.oyun = p_oyun and r.sahip = p_sahip for update;
      if onceki->>'durum' = 'bekliyor' then raise object_not_in_prerequisite_state; end if;
    when 'mac' then
      alanlar := array['ayrinti'];
      select to_jsonb(r) into onceki from public.hn_mac r where r.id = p_satir and r.oyun = p_oyun
        and (r.kuran = p_sahip or exists (
          select 1 from public.hn_mac_taraf t where t.mac = r.id and t.sahip = p_sahip
            and coalesce(to_jsonb(t)->>'oyun', r.oyun) = r.oyun)) for update;
      if onceki->>'durum' = 'bekliyor' then raise object_not_in_prerequisite_state; end if;
    when 'satranc' then
      alanlar := array['neden'];
      if p_oyun <> 'chessnerd' then raise invalid_parameter_value; end if;
      select to_jsonb(m) into onceki from hn.yonetim_satranc m
        where m.id = p_satir and p_sahip in (m.kuran, m.beyaz, m.siyah) for update;
      if onceki is not null and onceki->>'durum' <> 'bitti' then raise object_not_in_prerequisite_state; end if;
    else raise invalid_parameter_value;
  end case;
  if exists (select 1 from jsonb_object_keys(p_yama) a where not (a = any(alanlar)))
    or p_yama = '{}' then raise invalid_parameter_value; end if;
  if onceki is null and p_tur <> 'kayit' then raise no_data_found; end if;
  select g.* into son_olay from hn.yonetim_gunluk g where g.oyun = p_oyun and g.tur = p_tur
      and (g.satir = p_satir or (p_satir is null and g.sahip = p_sahip))
    order by g.id desc limit 1;
  -- Oyuncu veya oyun akışı araya girmişse eski düzeltmelerin zinciri burada biter.
  if son_olay.id is not null and son_olay.yeni = onceki then
    if son_olay.geri_alinan is null then etkin := son_olay.id;
    else
      select g.etkin_onceki into etkin from hn.yonetim_gunluk g where g.id = son_olay.geri_alinan;
    end if;
  end if;
  if p_geri is null then
    if onceki is distinct from p_once then return '{"cakisma":true}'; end if;
  elsif son_olay.yeni is distinct from onceki
      or (p_geri is distinct from son_olay.id and p_geri is distinct from etkin) then
    return '{"cakisma":true}';
  end if;

  case p_tur
    when 'kayit' then
      if jsonb_typeof(p_yama->'veri') is distinct from 'object' then raise invalid_parameter_value; end if;
      para_alani := case p_oyun when 'runnerd' then 'simit' when 'fastnerd' then 'para'
                      when 'fightnerd' then 'murekkep' when 'tennisnerd' then 'top' end;
      if p_geri is null and (p_yama->'veri') ? para_alani then
        if jsonb_typeof(p_yama->'veri'->para_alani) <> 'number' then raise invalid_parameter_value; end if;
        if (p_yama->'veri'->>para_alani)::numeric < 0 then raise invalid_parameter_value; end if;
      end if;
      guc_alani := case p_oyun when 'blocknerd' then 'guc' when 'candynerd' then 'alet' end;
      if p_geri is null and (p_yama->'veri') ? guc_alani then
        if jsonb_typeof(p_yama->'veri'->guc_alani) <> 'object' then raise invalid_parameter_value; end if;
        for guc_degeri in select e.value from jsonb_each(p_yama->'veri'->guc_alani) e
          where e.key = any(case p_oyun when 'blocknerd' then array['cekic', 'dondur', 'yenile']
                             else array['kasik', 'masa', 'cirpici'] end)
        loop
          if jsonb_typeof(guc_degeri) <> 'number' then raise invalid_parameter_value; end if;
          if guc_degeri::numeric < 0 or trunc(guc_degeri::numeric) <> guc_degeri::numeric then raise invalid_parameter_value; end if;
        end loop;
      end if;
      if onceki is null then
        insert into public.hn_kayit as k (sahip, oyun, veri, surum, yonetim_surum)
          values (p_sahip, p_oyun, p_yama->'veri', 1, 1)
          on conflict do nothing returning to_jsonb(k) into yeni;
        if yeni is null then return '{"cakisma":true}'; end if;
      else
        update public.hn_kayit k set veri = p_yama->'veri', surum = k.surum + 1, yonetim_surum = k.surum + 1
          where k.sahip = p_sahip and k.oyun = p_oyun returning to_jsonb(k) into yeni;
      end if;
    when 'sonuc' then
      s := jsonb_populate_record(null::public.hn_sonuc, onceki || p_yama);
      if p_geri is null and ('gizli' in (s.durum, onceki->>'durum')) then
        if p_yama <> jsonb_build_object('durum', s.durum)
           or (onceki->>'durum', s.durum) not in (('onayli', 'gizli'), ('gizli', 'onayli'))
           or not exists (select 1 from public.hn_oyun o
                          where o.oyun = s.oyun and o.mod = s.mod and o.siralama) then
          raise invalid_parameter_value;
        end if;
      elsif s.durum not in ('onayli', 'reddedildi', 'gizli') then
        raise invalid_parameter_value;
      end if;
      update public.hn_sonuc r set puan = s.puan, sure_ms = s.sure_ms, ayrinti = s.ayrinti, durum = s.durum
        where r.id = p_satir and r.oyun = p_oyun returning to_jsonb(r) into yeni;
    when 'mac' then
      update public.hn_mac r set ayrinti = p_yama->'ayrinti'
        where r.id = p_satir and r.oyun = p_oyun returning to_jsonb(r) into yeni;
    when 'satranc' then
      update hn.yonetim_satranc r set neden = p_yama->>'neden', surum = r.surum + 1
        where r.id = p_satir returning to_jsonb(r) into yeni;
  end case;
  if yeni = onceki then return jsonb_build_object('satir', yeni); end if;
  insert into hn.yonetim_gunluk (yapan, sahip, oyun, tur, satir, onceki, yeni, geri_alinan, etkin_onceki)
    values (auth.uid(), p_sahip, p_oyun, p_tur, p_satir, onceki, yeni, p_geri, etkin)
    returning id into olay;
  return jsonb_build_object('satir', yeni, 'gunluk', olay);
end $$;

create or replace function public.hn_yonetim_oyuncu_yaz(
  p_sahip uuid, p_oyun text, p_tur text, p_satir uuid, p_once jsonb, p_yama jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform hn.yonetici_kontrol();
  return hn.yonetim_degistir(p_sahip, p_oyun, p_tur, p_satir, p_once, p_yama, null);
end $$;

create or replace function public.hn_yonetim_geri_al(p_gunluk bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  g hn.yonetim_gunluk;
  yama jsonb;
begin
  perform hn.yonetici_kontrol();
  select * into strict g from hn.yonetim_gunluk where id = p_gunluk;
  -- İlk kayıt geri alındığında varsayılan ilerlemeye dönülür; sürüm silinmez.
  yama := case g.tur
    when 'kayit' then jsonb_build_object('veri', coalesce(g.onceki->'veri', '{}'))
    when 'sonuc' then g.onceki - array['id', 'sahip', 'oyun', 'mod', 'bilet', 'mac', 'bitis', 'dogrulama']
    when 'mac' then jsonb_build_object('ayrinti', g.onceki->'ayrinti')
    when 'satranc' then jsonb_build_object('neden', g.onceki->'neden')
  end;
  return hn.yonetim_degistir(g.sahip, g.oyun, g.tur, g.satir, null, yama, g.id);
end $$;

create or replace function public.hn_kayit_oku(p_oyun text, p_sahip uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare k public.hn_kayit;
begin
  perform hn.kayit_kontrol(p_oyun, p_sahip);
  select * into k from public.hn_kayit where sahip = p_sahip and oyun = p_oyun;
  return jsonb_build_object('surum', coalesce(k.surum, 0), 'veri', k.veri)
    || case when k.yonetim_surum > 0 then jsonb_build_object('yonetim_surum', k.yonetim_surum) else '{}' end;
end $$;

create or replace function public.hn_kayit_yaz(
  p_oyun text, p_sahip uuid, p_surum integer, p_veri jsonb, p_yonetim_surum integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare yeni integer;
begin
  perform hn.kayit_kontrol(p_oyun, p_sahip);
  if p_surum = 0 and p_yonetim_surum = 0 then
    insert into public.hn_kayit (sahip, oyun, veri, surum)
      values (p_sahip, p_oyun, p_veri, 1)
      on conflict do nothing returning surum into yeni;
  elsif p_surum > 0 then
    update public.hn_kayit set veri = p_veri, surum = surum + 1
      where sahip = p_sahip and oyun = p_oyun and surum = p_surum and yonetim_surum = p_yonetim_surum
      returning surum into yeni;
  else
    raise invalid_parameter_value;
  end if;
  if yeni is null then return '{"cakisma":true}'; end if;
  return jsonb_build_object('surum', yeni);
end $$;

create or replace function public.hn_kayit_yaz(p_oyun text, p_sahip uuid, p_surum integer, p_veri jsonb)
returns jsonb language sql security definer set search_path = '' as $$
  select public.hn_kayit_yaz(p_oyun, p_sahip, p_surum, p_veri, 0);
$$;

revoke all on function hn.yonetici_kontrol(), hn.yonetim_hedef(uuid, text),
  hn.yonetim_degistir(uuid, text, text, uuid, jsonb, jsonb, bigint)
  from public, anon, authenticated, service_role;
revoke all on function public.hn_yonetim_oyuncu_oku(uuid, text, text, uuid, integer),
  public.hn_yonetim_gunluk_oku(uuid, text, bigint, integer),
  public.hn_yonetim_oyuncu_yaz(uuid, text, text, uuid, jsonb, jsonb),
  public.hn_yonetim_geri_al(bigint), public.hn_kayit_oku(text, uuid),
  public.hn_kayit_yaz(text, uuid, integer, jsonb), public.hn_kayit_yaz(text, uuid, integer, jsonb, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.hn_yonetim_oyuncu_oku(uuid, text, text, uuid, integer),
  public.hn_yonetim_gunluk_oku(uuid, text, bigint, integer),
  public.hn_yonetim_oyuncu_yaz(uuid, text, text, uuid, jsonb, jsonb),
  public.hn_yonetim_geri_al(bigint), public.hn_kayit_oku(text, uuid),
  public.hn_kayit_yaz(text, uuid, integer, jsonb), public.hn_kayit_yaz(text, uuid, integer, jsonb, integer)
  to authenticated;
notify pgrst, 'reload schema';
commit;
