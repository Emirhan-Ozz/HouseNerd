begin;

-- Sıralamasız canlı maçlar. Yerel maçlar bilet istemez.
insert into public.hn_oyun
  (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama, ayrinti_sinir, goster)
select 'ballnerd', mod, 'galibiyet', 'azalan', 1, 0, 'iki_taraf', false, 65536,
       array['tur', 'oyun', 'adlar', 'kazanan', 'neden', 'sure_ms', 'eksik_sure', 'taraflar']
from (values ('canli-8'), ('canli-9')) as bicim(mod)
on conflict (oyun, mod) do nothing;

commit;
