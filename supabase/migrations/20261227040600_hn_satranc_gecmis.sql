begin;
-- Şema taşıması tamamlandıysa eski public düzenini yeniden kurma.
do $uygula$
begin
  if to_regclass('nerdhouse.tasima_islev') is not null then return; end if;
  execute $betik$

-- Puanlanmayan canlı maç geçmişi. Yalnızca iki hesabın uyuşan bildirimi herkese görünür.
insert into public.hn_oyun
  (oyun, mod, olcu, yon, tavan, az_sure_ms, dogrulama, siralama, ayrinti_sinir, goster)
values ('chessnerd', 'canli', 'galibiyet', 'azalan', 1, 0, 'iki_taraf', false, 65536,
        array['ev_renk', 'kazanan', 'neden', 'sure', 'ac', 'fen', 'hamleler'])
on conflict (oyun, mod) do nothing;

$betik$;
end $uygula$;
commit;
