begin;

-- WordNerd tabloları kurulum düzenine göre public veya wordnerd şemasındadır.
create or replace function hn.yonetim_wordnerd(p_sahip uuid, p_ad text)
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  sema text := case when to_regclass('wordnerd.scores') is null then 'public' else 'wordnerd' end;
  sayfa jsonb;
  profil jsonb;
begin
  if to_regclass(format('%I.scores', sema)) is null then
    return jsonb_build_object('ok', false, 'error', 'oyuncu_verisi_yok');
  end if;
  execute format($q$
    with sonuc as (
      select id, mode as mod, lang as dil, created_at as bitis,
        case when won then attempts end as puan, 'deneme' as olcu, won as kazandi
      from %1$I.scores where user_id = $1
      union all
      select id, 'timed-' || minutes, lang, coalesce(ends_at, created_at),
        score, 'puan', null
      from %1$I.timed_runs where user_id = $1 and status = 'finished'
    ), mac as (
      select c.id, c.format as mod, c.lang as dil, c.finished_at as bitis, p.wins as puan,
        case when c.winner is null then 'beraberlik' when c.winner = $1 then 'galibiyet' else 'maglubiyet' end as durum,
        (select string_agg(u.username, ', ' order by u.username)
          from %1$I.challenge_players r join public.profiles u on u.id = r.user_id
          where r.challenge_id = c.id and r.user_id <> $1 and r.joined_at is not null) as rakip
      from %1$I.challenge_players p join %1$I.challenges c on c.id = p.challenge_id
      where p.user_id = $1 and p.joined_at is not null and c.status = 'finished'
    ), en_iyi as (
      select mod, dil, olcu, case when olcu = 'deneme' then min(puan) else max(puan) end as puan
      from sonuc where puan is not null group by mod, dil, olcu
    )
    select jsonb_build_object('ok', true,
      'oynama', (select count(*) from sonuc) + (select count(*) from mac),
      'en_iyi', coalesce((select jsonb_agg(e order by mod, dil) from en_iyi e), '[]'),
      'sonuclar', coalesce((select jsonb_agg(s order by bitis desc, id desc)
        from (select * from sonuc order by bitis desc, id desc limit 10) s), '[]'),
      'maclar', coalesce((select jsonb_agg(m order by bitis desc, id desc)
        from (select * from mac order by bitis desc, id desc limit 10) m), '[]'))
  $q$, sema) into sayfa using p_sahip;
  if to_regprocedure('public.get_profile(text,text,text)') is not null then
    profil := public.get_profile(p_ad, 'daily', null);
    sayfa := sayfa || jsonb_build_object('wordnerd', jsonb_build_object(
      'streak', profil->'streak', 'points', profil->'points', 'achievements', profil->'achievements',
      'items', profil->'items', 'season_titles', profil->'season_titles',
      'unlock_all', (select to_jsonb(p)->'unlock_all' from public.profiles p where p.id = p_sahip)));
  end if;
  return sayfa;
end $$;

revoke all on function hn.yonetim_wordnerd(uuid, text) from public, anon, authenticated, service_role;

create or replace function public.hn_yonetim_oyuncu_sayfa(p_ad text, p_oyun text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uye uuid;
  genel jsonb;
  sema text;
begin
  perform hn.yonetici_kontrol();
  select p.id into uye from public.profiles p where p.username = p_ad and p.role <> 'guest';
  if not found then return jsonb_build_object('ok', false, 'error', 'err_not_found'); end if;

  if p_oyun is null then
    sema := case when to_regclass('nerdhouse.follows') is null then 'public' else 'nerdhouse' end;
    execute format($q$
      select jsonb_build_object('ok', true, 'sahip', u.id, 'son_giris', u.last_sign_in_at,
        'takipci', (select count(*) from %1$I.follows where followee = $1),
        'takip', (select count(*) from %1$I.follows where follower = $1),
        'takip_ediliyor', exists (select 1 from %1$I.follows where follower = auth.uid() and followee = $1))
      from auth.users u where u.id = $1
    $q$, sema) into genel using uye;
    return genel;
  end if;
  if p_oyun = 'wordnerd' then return hn.yonetim_wordnerd(uye, p_ad); end if;
  perform hn.yonetim_hedef(uye, p_oyun);

  return (
    with sonuc as (
      select s.id, s.mod, s.puan, s.sure_ms, s.bitis, s.durum, o.olcu, o.yon
      from public.hn_sonuc s join public.hn_oyun o on o.oyun = s.oyun and o.mod = s.mod
      where s.sahip = uye and s.oyun = p_oyun and s.mac is null
    ), en_iyi as (
      select mod, olcu, case when yon = 'artan' then min(puan) else max(puan) end as puan
      from sonuc where durum = 'onayli' group by mod, olcu, yon
      union all
      select r.tur, 'rating', round(max(r.puan)::numeric)
      from hn.yonetim_rating_gecmis r where p_oyun = 'chessnerd' and r.sahip = uye group by r.tur
    ), mac_id as (
      select m.id from public.hn_mac m where m.kuran = uye and m.oyun = p_oyun
      union
      select t.mac from public.hn_mac_taraf t where t.sahip = uye and coalesce(to_jsonb(t)->>'oyun', p_oyun) = p_oyun
    ), mac as (
      select m.id, m.mod, m.bitis,
        case when m.durum <> 'onayli' then m.durum when m.kazanan is null then 'beraberlik'
          when m.kazanan = t.taraf then 'galibiyet' else 'maglubiyet' end as durum,
        coalesce((select p.username from public.hn_mac_taraf r join public.profiles p on p.id = r.sahip
          where r.mac = m.id and r.sahip <> uye and coalesce(to_jsonb(r)->>'oyun', m.oyun) = m.oyun),
          (select p.username from public.profiles p where p.id = m.kuran and p.id <> uye)) as rakip
      from mac_id i join public.hn_mac m on m.id = i.id left join public.hn_mac_taraf t
        on t.mac = m.id and t.sahip = uye and coalesce(to_jsonb(t)->>'oyun', m.oyun) = m.oyun
      where m.oyun = p_oyun and m.bitis is not null
      union all
      select m.id, m.tur, m.bitis,
        case when m.kazanan is null then 'beraberlik'
          when (m.kazanan = 'w' and m.beyaz = uye) or (m.kazanan = 'b' and m.siyah = uye) then 'galibiyet'
          else 'maglubiyet' end,
        p.username
      from hn.yonetim_satranc m
      left join public.profiles p on p.id = case when m.beyaz = uye then m.siyah else m.beyaz end
      where p_oyun = 'chessnerd' and uye in (m.beyaz, m.siyah) and m.durum = 'bitti'
    )
    select jsonb_build_object('ok', true,
      'sahip', uye,
      'oynama', (select count(*) from sonuc) + (select count(*) from mac),
      'en_iyi', coalesce((select jsonb_agg(e order by mod) from en_iyi e), '[]'),
      'sonuclar', coalesce((select jsonb_agg(s order by bitis desc, id desc)
        from (select mod, puan, olcu, sure_ms, bitis, durum, id from sonuc
          order by bitis desc, id desc limit 10) s), '[]'),
      'maclar', coalesce((select jsonb_agg(m order by bitis desc, id desc)
        from (select * from mac order by bitis desc, id desc limit 10) m), '[]'),
      'kayit', public.hn_yonetim_oyuncu_oku(uye, p_oyun, 'kayit'))
  );
end $$;

do $$
begin
  if to_regclass('chessnerd.hn_rating_gecmis') is null then
    create or replace view hn.yonetim_rating_gecmis as select * from public.hn_rating_gecmis;
  else
    create or replace view hn.yonetim_rating_gecmis as select * from chessnerd.hn_rating_gecmis;
  end if;
end $$;
revoke all on hn.yonetim_rating_gecmis from public, anon, authenticated, service_role;
revoke all on function public.hn_yonetim_oyuncu_sayfa(text, text) from public, anon, authenticated, service_role;
grant execute on function public.hn_yonetim_oyuncu_sayfa(text, text) to authenticated;

-- Ad, giriş ve kurtarma aynı kimliğe bağlı kalır. WordNerd'ün mevcut
-- fonksiyonu doğrulamayı ve hesap güncellemesini tek işlemde yapar.
create or replace function public.hn_yonetim_ad_degistir(p_sahip uuid, p_once text, p_yeni text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  mevcut text;
  hata text;
begin
  perform hn.yonetici_kontrol();
  select p.username into mevcut from public.profiles p where p.id = p_sahip for update;
  if not found or mevcut is distinct from p_once then
    return jsonb_build_object('ok', false, 'error', 'err_username_changed');
  end if;
  hata := public.rename_user(p_sahip, btrim(p_yeni));
  if hata is not null then return jsonb_build_object('ok', false, 'error', hata); end if;
  return jsonb_build_object('ok', true, 'username', btrim(p_yeni));
end $$;
revoke all on function public.hn_yonetim_ad_degistir(uuid, text, text) from public, anon, authenticated, service_role;
grant execute on function public.hn_yonetim_ad_degistir(uuid, text, text) to authenticated;

-- Oyuncu sayfasındaki onay, bu kimliğe ve onayda gösterilen ada aittir.
create or replace function public.hn_yonetim_hesap_sil(p_sahip uuid, p_ad text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform hn.yonetici_kontrol();
  perform 1 from public.profiles p where p.id = p_sahip and p.username = p_ad for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'err_not_found'); end if;
  return public.admin_user_delete(p_ad);
end $$;
revoke all on function public.hn_yonetim_hesap_sil(uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.hn_yonetim_hesap_sil(uuid, text) to authenticated;

commit;
