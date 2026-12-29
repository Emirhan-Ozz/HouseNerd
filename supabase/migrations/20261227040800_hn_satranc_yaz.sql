-- hn-satranc Edge Function'ının okuma ve yazma çağrıları. Kuralları fonksiyon denetler; burada
-- yalnızca oyun ve hamle tek işlemde, sürüm numarası değişmediyse yazılır. Hepsi service_role'e özel.
begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$

-- Her yazmada artar: aynı anda gelen iki istekten ikincisi eski durumun üstüne yazamaz.
alter table public.hn_satranc_oyun add column if not exists surum integer not null default 0;

-- Oyunun güncel durumu, hamleleri ve sunucu saati. p_is istemcinin isteğidir ve hız sınırına
-- sayılır; fonksiyonun kendi iç okumalarında null gelir. Retler: err_uye, err_rate_limit.
create or replace function public.hn_satranc_oku(p_sahip uuid, p_oyun uuid, p_is text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles p where p.id = p_sahip and p.role <> 'guest') then
    return '{"ok":false,"error":"err_uye"}'::jsonb;
  end if;
  if p_is = 'ac' then
    if not public.take_attempt('hn_satranc_ac', p_sahip::text, 10, 60)
       or not public.take_attempt('hn_satranc_ac_gun', p_sahip::text, 300, 86400) then
      return '{"ok":false,"error":"err_rate_limit"}'::jsonb;
    end if;
  elsif p_is is not null then
    -- Bullet'te iki tarafın hamleleri ve saat soruları rahat sığar.
    if not public.take_attempt('hn_satranc', p_sahip::text, 300, 60) then
      return '{"ok":false,"error":"err_rate_limit"}'::jsonb;
    end if;
  end if;
  return jsonb_build_object('ok', true,
    'simdi', floor(extract(epoch from clock_timestamp()) * 1000)::bigint,
    'oyun', (
      select jsonb_build_object(
          'id', o.id, 'surum', o.surum, 'kuran', o.kuran, 'beyaz', o.beyaz, 'siyah', o.siyah,
          'beyaz_ad', (select p.username from public.profiles p where p.id = o.beyaz),
          'siyah_ad', (select p.username from public.profiles p where p.id = o.siyah),
          'sure', o.sure, 'tur', o.tur, 'puanli', o.puanli, 'durum', o.durum, 'fen', o.fen,
          'hamle_sayisi', o.hamle_sayisi, 'beyaz_ms', o.beyaz_ms, 'siyah_ms', o.siyah_ms,
          'teklif', o.teklif, 'kazanan', o.kazanan, 'neden', o.neden,
          'olusturma', floor(extract(epoch from o.olusturma) * 1000)::bigint,
          'baslama', floor(extract(epoch from o.baslama) * 1000)::bigint,
          'son_hamle_at', floor(extract(epoch from o.son_hamle_at) * 1000)::bigint,
          'bitis', floor(extract(epoch from o.bitis) * 1000)::bigint,
          'islendi', o.rating_at is not null,
          'hamleler', coalesce((select jsonb_agg(h.uci order by h.no)
            from public.hn_satranc_hamle h where h.oyun = o.id), '[]'::jsonb))
        from public.hn_satranc_oyun o where o.id = p_oyun));
end;
$$;

create or replace function public.hn_satranc_ac(p_sahip uuid, p_sure text, p_renk text)
returns uuid language sql security definer set search_path = '' as $$
  insert into public.hn_satranc_oyun (kuran, beyaz, siyah, sure)
    values (p_sahip, case when p_renk = 'w' then p_sahip end,
      case when p_renk = 'b' then p_sahip end, p_sure)
    returning id;
$$;

-- p_yeni oyunun değişebilen bütün alanlarıdır (zamanlar milisaniye). p_uci doluysa hamle de
-- yazılır. Sürüm tutmuyorsa hiçbir şey yazılmaz ve false döner.
create or replace function public.hn_satranc_yaz(
  p_oyun uuid, p_surum integer, p_yeni jsonb, p_uci text default null)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  y public.hn_satranc_oyun;
begin
  y := jsonb_populate_record(null::public.hn_satranc_oyun,
    p_yeni - array['olusturma', 'baslama', 'son_hamle_at', 'bitis']);
  update public.hn_satranc_oyun o set
      beyaz = y.beyaz, siyah = y.siyah, durum = y.durum, fen = y.fen,
      hamle_sayisi = y.hamle_sayisi, beyaz_ms = y.beyaz_ms, siyah_ms = y.siyah_ms,
      teklif = y.teklif, kazanan = y.kazanan, neden = y.neden,
      baslama = to_timestamp((p_yeni ->> 'baslama')::bigint / 1000.0),
      son_hamle_at = to_timestamp((p_yeni ->> 'son_hamle_at')::bigint / 1000.0),
      bitis = to_timestamp((p_yeni ->> 'bitis')::bigint / 1000.0),
      surum = o.surum + 1
    where o.id = p_oyun and o.surum = p_surum;
  if not found then return false; end if;
  if p_uci is not null then
    insert into public.hn_satranc_hamle (oyun, no, uci, fen, beyaz_ms, siyah_ms, oynandi)
      values (p_oyun, y.hamle_sayisi, p_uci, y.fen, y.beyaz_ms, y.siyah_ms,
        to_timestamp((p_yeni ->> 'son_hamle_at')::bigint / 1000.0));
  end if;
  return true;
end;
$$;

-- Üyenin kapanmamış ya da rating'e işlenememiş oyunları, en eskisi önce. Zamanlanmış görev
-- olmadığı için fonksiyon bunları üyenin sonraki isteklerinde kapatır.
create or replace function public.hn_satranc_bekleyen(p_sahip uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(s.id), '[]'::jsonb) from (
    select o.id from public.hn_satranc_oyun o
      where p_sahip in (o.kuran, o.beyaz, o.siyah)
        and (o.durum in ('bekliyor', 'suruyor')
          or (o.durum = 'bitti' and o.puanli and o.rating_at is null
            and o.hamle_sayisi >= 2 and o.beyaz is not null and o.siyah is not null))
      order by coalesce(o.son_hamle_at, o.olusturma) limit 5) s;
$$;

revoke all on function public.hn_satranc_oku(uuid, uuid, text), public.hn_satranc_ac(uuid, text, text),
  public.hn_satranc_yaz(uuid, integer, jsonb, text), public.hn_satranc_bekleyen(uuid)
  from public, anon, authenticated;
grant execute on function public.hn_satranc_oku(uuid, uuid, text), public.hn_satranc_ac(uuid, text, text),
  public.hn_satranc_yaz(uuid, integer, jsonb, text), public.hn_satranc_bekleyen(uuid)
  to service_role;
$betik$;
end $uygula$;
commit;
