begin;

-- READ COMMITTED altında aynı sayaçta sayım ve ekleme birlikte sıraya girer.
-- Kilit işlem sonunda bırakılır. WordNerd'in kendi çağrıları değişmez.
create or replace function hn.deneme(tur text, hesap text, adet integer, saniye integer)
returns boolean language plpgsql volatile set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(tur), hashtext(hesap));
  return public.take_attempt(tur, hesap, adet, saniye);
end $$;
revoke all on function hn.deneme(text,text,integer,integer) from public, anon, authenticated, service_role;

-- Şema taşıması ve sonraki oyun kurallarıyla oluşan tanımları koru.
do $$
declare f regprocedure; d text;
begin
  foreach f in array array[
    'public.hn_basla(text,text,uuid)', 'public.hn_bitir(uuid,numeric,jsonb)',
    'public.hn_mac_ac(text,text,uuid)', 'public.hn_mac_katil(uuid,uuid)',
    'public.hn_mac_bildir(uuid,uuid,integer,jsonb)', 'public.hn_tekrar_oku(uuid,uuid)',
    'public.hn_satranc_oku(uuid,uuid,text)'
  ]::regprocedure[] loop
    d := pg_get_functiondef(f);
    if position('public.take_attempt(' in d) > 0 then
      execute replace(d, 'public.take_attempt(', 'hn.deneme(');
    elsif position('hn.deneme(' in d) = 0 then
      raise exception 'Sayaç bulunamadı: %', f;
    end if;
  end loop;
end $$;
commit;
