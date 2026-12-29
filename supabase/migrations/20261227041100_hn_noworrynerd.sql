-- NoWorryNerd sıralaması. BU DOSYAYI ELLE DÜZELTME: node supabase/noworry-uret.mjs
-- Ölçü, yön, tavan ve en az süre oyunlar/noworrynerd/assets/js/oyunlar.js'teki tablo alanından gelir.
begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$

insert into public.hn_oyun (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama, goster) values
  ('noworrynerd', 'yengec', 'puan', 'azalan', 12000, 13300, 'sinir', true, '{kaplumbaga,ortalama_ms}'),
  ('noworrynerd', 'goz', 'puan', 'azalan', 8000, 21400, 'sinir', true, '{tam}'),
  ('noworrynerd', 'mutfak', 'tarif', 'azalan', 54, 0, 'sinir', true, '{}'),
  ('noworrynerd', 'pazar', 'puan', 'azalan', 5000, 9500, 'sinir', true, '{parca}'),
  ('noworrynerd', 'cay', 'cay', 'azalan', 1000000000000000000, 0, 'sinir', true, '{tezgah}'),
  ('noworrynerd', 'sinek', 'puan', 'azalan', 603250, 45000, 'sinir', true, '{sinek,zincir}'),
  ('noworrynerd', 'tirtil', 'puan', 'azalan', 150960, 3200, 'sinir', true, '{meyve,bahce}'),
  ('noworrynerd', 'kart', 'puan', 'azalan', 57900, 24400, 'sinir', true, '{hamle,yanlis}'),
  ('noworrynerd', 'koro', 'puan', 'azalan', 277750, 7300, 'sinir', true, '{tur}'),
  ('noworrynerd', 'sise', 'puan', 'azalan', 99000, 13600, 'sinir', true, '{kelime}'),
  ('noworrynerd', 'define', 'puan', 'azalan', 7835, 1900, 'sinir', true, '{sandik}'),
  ('noworrynerd', 'kule', 'puan', 'azalan', 130000, 1600, 'sinir', true, '{kat}'),
  ('noworrynerd', 'pitpit', 'puan', 'azalan', 283400, 2700, 'sinir', true, '{balon,naylon}'),
  ('noworrynerd', 'dugme', 'puan', 'azalan', 1100, 0, 'sinir', true, '{basis}'),
  ('noworrynerd', 'yagmur', 'puan', 'azalan', 420000, 15000, 'sinir', true, '{kelime}'),
  ('noworrynerd', 'hesap', 'puan', 'azalan', 100000, 9600, 'sinir', true, '{dogru,seri}'),
  ('noworrynerd', 'magara', 'puan', 'azalan', 188000, 5000, 'sinir', true, '{kat,altin}'),
  ('noworrynerd', 'zar', 'puan', 'azalan', 246, 6100, 'sinir', true, '{}')
on conflict (oyun, mod) do update set
  olcu = excluded.olcu, yon = excluded.yon, tavan = excluded.tavan, az_sure_ms = excluded.az_sure_ms,
  dogrulama = excluded.dogrulama, siralama = excluded.siralama, goster = excluded.goster
  where (hn_oyun.olcu, hn_oyun.yon, hn_oyun.tavan, hn_oyun.az_sure_ms, hn_oyun.dogrulama, hn_oyun.siralama, hn_oyun.goster)
    is distinct from (excluded.olcu, excluded.yon, excluded.tavan, excluded.az_sure_ms, excluded.dogrulama, excluded.siralama, excluded.goster);

-- Zar sıralaması: hn_siralama'nın yanıtına her oyuncunun toplam galibiyet sayısı eklenir.
create or replace function hn.noworry_galibiyet(p_satir jsonb)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_set(p_satir, '{ayrinti,toplam_galibiyet}', to_jsonb((
    select count(*) from public.hn_sonuc s join public.profiles p on p.id = s.sahip
      where p.username = p_satir->>'ad' and s.oyun = 'noworrynerd' and s.mod = 'zar'
        and s.durum = 'onayli' and s.ayrinti->>'kazandi' = '1')));
$$;
revoke all on function hn.noworry_galibiyet(jsonb) from public, anon, authenticated;

create or replace function public.hn_noworry_zar(
  p_donem text default 'tum', p_kapsam text default 'herkes', p_sayfa integer default 1, p_boyut integer default 50)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  y jsonb := public.hn_siralama('noworrynerd', 'zar', p_donem, p_kapsam, p_sayfa, p_boyut);
begin
  if y->>'ok' is distinct from 'true' then return y; end if;
  return y || jsonb_build_object(
    'satirlar', coalesce((select jsonb_agg(hn.noworry_galibiyet(e.r) order by e.i)
                            from jsonb_array_elements(y->'satirlar') with ordinality e(r, i)), '[]'::jsonb),
    'ben', case when jsonb_typeof(y->'ben') = 'object' then hn.noworry_galibiyet(y->'ben') end);
end;
$$;
revoke all on function public.hn_noworry_zar(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.hn_noworry_zar(text, text, integer, integer) to anon, authenticated;
$betik$;
end $uygula$;
commit;
