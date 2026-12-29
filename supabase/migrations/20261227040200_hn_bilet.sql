-- Tek kullanımlık bilet (hn_basla) ve sonuç bildirimi (hn_bitir).
-- "sinir" düzeyi hileyi zorlaştırır, bütünüyle önlemez: puanı yine tarayıcı söyler.
begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$

-- Mod başına ek sınırlar. Değerler, mod satırıyla birlikte oyun görevlerinde verilir.
-- puan_hizi: oyunda saniyede kazanılabilecek en yüksek puan (boşsa bakılmaz).
alter table public.hn_oyun add column if not exists puan_hizi numeric
  check (puan_hizi > 0 and puan_hizi < 'Infinity'::numeric);
-- ayrinti_sinir: ayrıntının en çok bayt boyu. "tekrar" modları girdi kaydı için yükseltir.
alter table public.hn_oyun add column if not exists ayrinti_sinir integer not null default 4096
  check (ayrinti_sinir between 2 and 262144);

-- Misafir, girişsiz ya da başka hesap adına istek 42501 alır.
-- Diğer retler hata fırlatmaz: fırlatılsaydı deneme sayacı ve harcanan bilet geri alınırdı.
create or replace function public.hn_basla(p_oyun text, p_mod text, p_sahip uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  b public.hn_bilet;
begin
  if not exists (select 1 from public.profiles p
                 where p.id = uid and p.id = p_sahip and p.role <> 'guest') then
    raise insufficient_privilege;
  end if;
  -- Dakikada 30, günde 1000 bilet. Dakika sınırına takılan istek günlükten düşmez.
  if not public.take_attempt('hn_basla', uid::text, 30, 60)
     or not public.take_attempt('hn_basla_gun', uid::text, 1000, 86400) then
    return '{"ok":false,"error":"err_rate_limit"}'::jsonb;
  end if;
  -- 1v1 modların sonucu maç RPC'lerinden gelir.
  if not exists (select 1 from public.hn_oyun o
                 where o.oyun = p_oyun and o.mod = p_mod and o.dogrulama in ('tekrar', 'sinir')) then
    return '{"ok":false,"error":"err_bad_request"}'::jsonb;
  end if;
  insert into public.hn_bilet (sahip, oyun, mod, tohum, son_kullanim)
    values (uid, p_oyun, p_mod,
            -- 0..4294967295; random() yerine tahmin edilemeyen UUID bitleri.
            ('x' || substr(gen_random_uuid()::text, 1, 8))::bit(32)::bigint,
            now() + interval '24 hours')
    returning * into b;
  return jsonb_build_object('ok', true, 'bilet', b.id, 'tohum', b.tohum, 'son_kullanim', b.son_kullanim);
end;
$$;

create or replace function public.hn_bitir(p_bilet uuid, p_puan numeric, p_ayrinti jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  b public.hn_bilet;
  o public.hn_oyun;
  gecen bigint;
  yeni uuid;
  yeni_durum text;
begin
  if not exists (select 1 from public.profiles p where p.id = uid and p.role <> 'guest') then
    raise insufficient_privilege;
  end if;
  if not public.take_attempt('hn_bitir', uid::text, 30, 60) then
    return '{"ok":false,"error":"err_rate_limit"}'::jsonb; -- bilet harcanmaz
  end if;

  -- Tek komutta harcanır: aynı bilet aynı anda iki kez geçemez. Aşağıdaki retlerde de
  -- harcanmış kalır, sınırlar aynı biletle yoklanamaz.
  update public.hn_bilet set kullanildi_at = now()
    where id = p_bilet and sahip = uid and kullanildi_at is null and son_kullanim >= now()
    returning * into b;
  if not found then return '{"ok":false,"error":"err_bilet"}'::jsonb; end if;

  select * into strict o from public.hn_oyun where oyun = b.oyun and mod = b.mod;
  gecen := floor(extract(epoch from now() - b.baslangic) * 1000);

  -- numeric'te NaN ve Infinity her sayıdan büyüktür, tavan denetimine takılır.
  if p_puan is null or p_puan < 0 or p_puan > o.tavan or p_puan <> round(p_puan, 3) then
    return '{"ok":false,"error":"err_score"}'::jsonb;
  end if;
  if gecen < o.az_sure_ms or p_puan > o.puan_hizi * gecen / 1000 then
    return '{"ok":false,"error":"err_too_fast"}'::jsonb;
  end if;
  -- Nesne, en çok 32 alan, alan adları kısa küçük harf. İçeriği oyun görevleri denetler.
  if jsonb_typeof(p_ayrinti) is distinct from 'object'
     or octet_length(p_ayrinti::text) > o.ayrinti_sinir then
    return '{"ok":false,"error":"err_detail"}'::jsonb;
  end if;
  if (select count(*) > 32 or coalesce(bool_or(k !~ '^[a-z][a-z0-9_]{0,31}$'), false)
      from jsonb_object_keys(p_ayrinti) k) then
    return '{"ok":false,"error":"err_detail"}'::jsonb;
  end if;

  -- "tekrar" sonucu, sunucu oyunu yeniden oynatana kadar bekler.
  yeni_durum := case o.dogrulama when 'sinir' then 'onayli' else 'bekliyor' end;
  insert into public.hn_sonuc (sahip, oyun, mod, bilet, puan, sure_ms, ayrinti, dogrulama, durum)
    values (uid, b.oyun, b.mod, b.id, trim_scale(p_puan), gecen, p_ayrinti, o.dogrulama, yeni_durum)
    returning id into yeni;
  return jsonb_build_object('ok', true, 'sonuc', yeni, 'durum', yeni_durum, 'sure_ms', gecen);
end;
$$;

revoke all on function public.hn_basla(text, text, uuid), public.hn_bitir(uuid, numeric, jsonb)
  from public, anon, authenticated;
grant execute on function public.hn_basla(text, text, uuid), public.hn_bitir(uuid, numeric, jsonb)
  to authenticated;
$betik$;
end $uygula$;
commit;
