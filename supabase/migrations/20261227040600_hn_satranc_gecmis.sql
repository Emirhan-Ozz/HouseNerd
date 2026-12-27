begin;

-- Puanlanmayan canlı maç geçmişi. Yalnızca iki hesabın uyuşan bildirimi herkese görünür.
insert into public.hn_oyun
  (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama, ayrinti_sinir, goster)
values ('chessnerd', 'canli', 'galibiyet', 'azalan', 1, 0, 'iki_taraf', false, 65536,
        array['ev_renk', 'kazanan', 'neden', 'sure', 'ac', 'fen', 'hamleler'])
on conflict (oyun, mod) do nothing;

commit;
