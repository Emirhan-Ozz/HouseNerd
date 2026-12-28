begin;

-- TennisNerd canlı 1v1: iki taraf aynı sonucu bildirirse sayılır. Sıralamayı sıralama görevi açar.
-- Bilgisayara karşı ve aynı ekrandaki maçlar tarayıcıda kalır, sunucuda mod istemez.
insert into public.hn_oyun
  (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama, ayrinti_sinir, goster)
select 'tennisnerd', mod, 'galibiyet', 'azalan', 1, 0, 'iki_taraf', false, 65536,
       array['tur', 'spor', 'bicim', 'adlar', 'kazanan', 'setler', 'skor', 'taraflar', 'ralli', 'sure_ms']
from (values ('tenis-mac'), ('masa-mac')) as spor(mod)
on conflict (oyun, mod) do nothing;

commit;
