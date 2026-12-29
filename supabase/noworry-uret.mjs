// NoWorryNerd'in hn_oyun satırlarını oyunlar.js'teki tablo alanlarından üretir.
//   node supabase/noworry-uret.mjs            migration dosyasını yazar
//   node supabase/noworry-uret.mjs --kontrol  dosya listeyle aynı değilse 1 ile çıkar
import { readFile, writeFile } from 'node:fs/promises';
import { OYUNLAR } from '../oyunlar/noworrynerd/assets/js/oyunlar.js';

const hedef = new URL('./migrations/20261227041100_hn_noworrynerd.sql', import.meta.url);
const metin = v => `'${String(v).replaceAll("'", "''")}'`;
const satirlar = OYUNLAR.map(({ id, tablo: t }) =>
  `  ('noworrynerd', ${metin(id)}, ${metin(t.olcu)}, ${metin(t.yon)}, ${t.tavan}, ${t.azSure}, 'sinir', true, ${metin(`{${t.goster.join(',')}}`)})`);

const sql = `-- NoWorryNerd sıralaması. BU DOSYAYI ELLE DÜZELTME: node supabase/noworry-uret.mjs
-- Ölçü, yön, tavan ve en az süre oyunlar/noworrynerd/assets/js/oyunlar.js'teki tablo alanından gelir.
begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$

insert into public.hn_oyun (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama, goster) values
${satirlar.join(',\n')}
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
`;

if (process.argv.includes('--kontrol')) {
  const eski = await readFile(hedef, 'utf8').catch(() => '');
  if (eski.replaceAll('\r\n', '\n') !== sql) {
    console.error('NoWorryNerd migration dosyası oyunlar.js ile aynı değil: node supabase/noworry-uret.mjs');
    process.exit(1);
  }
} else await writeFile(hedef, sql);
