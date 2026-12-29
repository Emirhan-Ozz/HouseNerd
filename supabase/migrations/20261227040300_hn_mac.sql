-- 1v1 maç: hn_mac_ac, hn_mac_katil, hn_mac_bildir.
-- Sonuç yalnızca iki tarafın bildirimi birebir uyuşunca hn_sonuc'a yazılır. Anlaşmazlık ve
-- tek taraflı maçların hn_sonuc satırı yoktur, bu yüzden sıralamaya giremezler.
-- İki hesabın anlaşarak sonuç uydurmasını bu düzey önleyemez.
begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$

-- Rakibin oturduğu an. Bir kez dolar: rakibin hesabı silinse de boşalan yere başkası oturamaz.
alter table public.hn_mac add column if not exists katilim_at timestamptz;

-- Tek bildirimin üstünden 15 dakika geçen maçlar "tek taraflı" kapanır. Zamanlanmış görev
-- yok: üyenin maçları, maç RPC'leri çağrıldıkça kapatılır.
create or replace function hn.mac_kapat(p_uye uuid)
returns void language sql security definer set search_path = '' as $$
  update public.hn_mac m set durum = 'tek_tarafli', bitis = now()
    from (select t.mac from public.hn_mac_taraf t
          where t.mac in (select b.mac from public.hn_mac_taraf b where b.sahip = p_uye)
          group by t.mac
          having count(t.bildirim) = 1 and min(t.bildirim_at) <= now() - interval '15 minutes') s
    where m.id = s.mac and m.durum = 'bekliyor';
$$;
revoke all on function hn.mac_kapat(uuid) from public, anon, authenticated;

-- Misafir, girişsiz ya da başka hesap adına istek 42501 alır. Diğer retler hata
-- fırlatmaz (hız sayacı geri alınmasın).
create or replace function public.hn_mac_ac(p_oyun text, p_mod text, p_sahip uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  m public.hn_mac;
begin
  if not exists (select 1 from public.profiles p
                 where p.id = uid and p.id = p_sahip and p.role <> 'guest') then
    raise insufficient_privilege;
  end if;
  if not public.take_attempt('hn_mac_ac', uid::text, 10, 60)
     or not public.take_attempt('hn_mac_ac_gun', uid::text, 500, 86400) then
    return '{"ok":false,"error":"err_rate_limit"}'::jsonb;
  end if;
  perform hn.mac_kapat(uid);
  if not exists (select 1 from public.hn_oyun o
                 where o.oyun = p_oyun and o.mod = p_mod and o.dogrulama = 'iki_taraf') then
    return '{"ok":false,"error":"err_bad_request"}'::jsonb;
  end if;
  -- Maç kodu, satırın rastgele UUID'sidir (122 bit): tahmin edilemez.
  insert into public.hn_mac (kuran, oyun, mod) values (uid, p_oyun, p_mod) returning * into m;
  insert into public.hn_mac_taraf (mac, taraf, sahip) values (m.id, 1, uid);
  return jsonb_build_object('ok', true, 'mac', m.id, 'taraf', 1,
                            'son_katilim', m.baslangic + interval '1 hour');
end;
$$;

create or replace function public.hn_mac_katil(p_mac uuid, p_sahip uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  m public.hn_mac;
  benim smallint;
begin
  if not exists (select 1 from public.profiles p
                 where p.id = uid and p.id = p_sahip and p.role <> 'guest') then
    raise insufficient_privilege;
  end if;
  if not public.take_attempt('hn_mac_katil', uid::text, 30, 60) then
    return '{"ok":false,"error":"err_rate_limit"}'::jsonb;
  end if;
  perform hn.mac_kapat(uid);
  -- Satır kilidi: aynı anda katılan iki kişiden yalnız biri oturur.
  select * into m from public.hn_mac where id = p_mac for update;
  if not found then return '{"ok":false,"error":"err_mac"}'::jsonb; end if;
  select t.taraf into benim from public.hn_mac_taraf t where t.mac = m.id and t.sahip = uid;
  if benim = 1 then return '{"ok":false,"error":"err_kendi"}'::jsonb; end if;
  if benim is null then -- yanıtı kaybolan katılım yeniden gönderilebilir
    if m.katilim_at is not null or m.durum <> 'bekliyor'
       or exists (select 1 from public.hn_mac_taraf t where t.mac = m.id and t.taraf = 2) then
      return '{"ok":false,"error":"err_dolu"}'::jsonb;
    end if;
    if not exists (select 1 from public.hn_mac_taraf t where t.mac = m.id and t.taraf = 1) then
      return '{"ok":false,"error":"err_mac"}'::jsonb;
    end if;
    if m.baslangic < now() - interval '1 hour' then
      return '{"ok":false,"error":"err_sure"}'::jsonb;
    end if;
    insert into public.hn_mac_taraf (mac, taraf, sahip) values (m.id, 2, uid);
    update public.hn_mac set katilim_at = now() where id = m.id;
  end if;
  return jsonb_build_object('ok', true, 'mac', m.id, 'taraf', 2, 'oyun', m.oyun, 'mod', m.mod);
end;
$$;

-- p_kazanan: 1 ya da 2 (taraf numarası), beraberlikte 0.
-- p_ayrinti, iki tarayıcının birebir aynı ürettiği değerleri taşımalıdır (yerel süre,
-- "ben/rakip" gibi tarafa göre değişen alanlar olmaz), yoksa anlaşmazlık çıkar.
create or replace function public.hn_mac_bildir(
  p_mac uuid, p_sahip uuid, p_kazanan integer, p_ayrinti jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  m public.hn_mac;
  o public.hn_oyun;
  benim public.hn_mac_taraf;
  oteki jsonb;
  yeni jsonb;
  ilk timestamptz;
begin
  if not exists (select 1 from public.profiles p
                 where p.id = uid and p.id = p_sahip and p.role <> 'guest') then
    raise insufficient_privilege;
  end if;
  if not public.take_attempt('hn_mac_bildir', uid::text, 30, 60) then
    return '{"ok":false,"error":"err_rate_limit"}'::jsonb;
  end if;
  -- Satır kilidi: aynı anda gelen iki bildirim sıraya girer, ikincisi ilkini görür.
  -- Üçüncü kişi, olmayan maçla aynı yanıtı alır.
  select * into m from public.hn_mac h
    where h.id = p_mac
      and exists (select 1 from public.hn_mac_taraf t where t.mac = h.id and t.sahip = uid)
    for update;
  if not found then return '{"ok":false,"error":"err_mac"}'::jsonb; end if;
  select * into strict o from public.hn_oyun where oyun = m.oyun and mod = m.mod;

  if p_kazanan is null or p_kazanan not in (0, 1, 2) then
    return '{"ok":false,"error":"err_bad_request"}'::jsonb;
  end if;
  if jsonb_typeof(p_ayrinti) is distinct from 'object'
     or octet_length(p_ayrinti::text) > o.ayrinti_sinir then
    return '{"ok":false,"error":"err_detail"}'::jsonb;
  end if;
  if (select count(*) > 32 or coalesce(bool_or(k !~ '^[a-z][a-z0-9_]{0,31}$'), false)
      from jsonb_object_keys(p_ayrinti) k) then
    return '{"ok":false,"error":"err_detail"}'::jsonb;
  end if;
  yeni := jsonb_build_object('kazanan', p_kazanan, 'ayrinti', p_ayrinti);

  if m.durum = 'bekliyor' and exists (
    select 1 from public.hn_mac_taraf t
    where t.mac = m.id and t.bildirim_at <= now() - interval '15 minutes') then
    update public.hn_mac set durum = 'tek_tarafli', bitis = now() where id = m.id;
    m.durum := 'tek_tarafli';
  end if;

  select * into strict benim from public.hn_mac_taraf where mac = m.id and sahip = uid;
  -- Bildirim değiştirilemez. Aynısını yeniden göndermek güncel durumu döndürür.
  if benim.bildirim is not null then
    if benim.bildirim <> yeni then return '{"ok":false,"error":"err_degisti"}'::jsonb; end if;
    return jsonb_build_object('ok', true, 'durum', m.durum, 'taraf', benim.taraf);
  end if;
  if m.durum <> 'bekliyor' then
    return jsonb_build_object('ok', false, 'error', 'err_sure', 'durum', m.durum);
  end if;
  if m.katilim_at is null
     or (select count(*) from public.hn_mac_taraf t where t.mac = m.id) <> 2 then
    return '{"ok":false,"error":"err_rakip"}'::jsonb;
  end if;

  select t.bildirim, t.bildirim_at into oteki, ilk
    from public.hn_mac_taraf t where t.mac = m.id and t.sahip <> uid;
  -- Hiç bildirilmeyen maça bir günden sonra sonuç yazılmaz.
  if oteki is null and m.katilim_at < now() - interval '1 day' then
    return '{"ok":false,"error":"err_sure"}'::jsonb;
  end if;
  -- Erken ret kaydedilmez, sonra yeniden bildirilebilir.
  if now() - m.katilim_at < o.az_sure_ms * interval '1 millisecond' then
    return '{"ok":false,"error":"err_too_fast"}'::jsonb;
  end if;
  update public.hn_mac_taraf set bildirim = yeni, bildirim_at = now()
    where mac = m.id and taraf = benim.taraf;

  if oteki is null then
    return jsonb_build_object('ok', true, 'durum', 'bekliyor', 'taraf', benim.taraf);
  end if;
  if oteki <> yeni then
    update public.hn_mac set durum = 'anlasmazlik', bitis = now() where id = m.id;
    return jsonb_build_object('ok', true, 'durum', 'anlasmazlik', 'taraf', benim.taraf);
  end if;
  update public.hn_mac set durum = 'onayli', kazanan = nullif(p_kazanan, 0),
      ayrinti = p_ayrinti, bitis = now()
    where id = m.id;
  -- puan: kazanan 1, kaybeden 0, beraberlik 0.5. Süre ilk bildirime kadardır.
  insert into public.hn_sonuc (sahip, oyun, mod, mac, puan, sure_ms, ayrinti, dogrulama, durum)
    select t.sahip, m.oyun, m.mod, m.id,
           case when p_kazanan = 0 then 0.5 when p_kazanan = t.taraf then 1 else 0 end,
           floor(extract(epoch from ilk - m.katilim_at) * 1000), p_ayrinti, 'iki_taraf', 'onayli'
      from public.hn_mac_taraf t where t.mac = m.id;
  return jsonb_build_object('ok', true, 'durum', 'onayli', 'taraf', benim.taraf);
end;
$$;

revoke all on function public.hn_mac_ac(text, text, uuid), public.hn_mac_katil(uuid, uuid),
  public.hn_mac_bildir(uuid, uuid, integer, jsonb) from public, anon, authenticated;
grant execute on function public.hn_mac_ac(text, text, uuid), public.hn_mac_katil(uuid, uuid),
  public.hn_mac_bildir(uuid, uuid, integer, jsonb) to authenticated;
$betik$;
end $uygula$;
commit;
