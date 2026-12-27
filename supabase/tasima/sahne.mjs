// Aynı çağrıları iki düzende yapıp yanıtları toplar. Kişisel veri basmaz, yalnızca karşılaştırmaya döner.
const sade = o => JSON.parse(JSON.stringify(o ?? null)
  .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, 'uuid')
  .replace(/"[0-9a-f]{12}"/g, '"kimlik"').replace(/\d{4}-\d\d-\d\d[T ]\d\d:\d\d:\d\d[.\d]*(\+00(:00)?|Z)?/g, 'an').replace(/"tohum":\s*\d+/g, '"tohum":0').replace(/"(simdi|olusturma|baslama|son_hamle_at)":\s*\d+/g, '"$1":0').replace(/"(sure_ms|remaining)":\s*\d+/g, '"$1":0'));

export async function cagir(db, kim, rol, sql, p = []) {
  await db.exec('begin');
  try {
    await db.query(`select set_config('request.jwt.claim.sub', $1, true), set_config('request.jwt.claims', $2, true), set_config('request.jwt.claim.role', $3, true)`,
      [kim || '', JSON.stringify({ sub: kim, role: rol }), rol]);
    await db.exec(`set local role ${rol}`);
    const { rows } = await db.query(sql, p);
    await db.exec('commit');
    return rows;
  } catch (e) { await db.exec('rollback'); return { hata: e.message }; }
}

export async function yanitlar(db, dilim = '0/1') {
  const [kac, bolu] = dilim.split('/').map(Number);
  const c = {}, { rows: uye } = await db.query(`select id from public.profiles order by id`);
  const { rows: seri } = await db.query(`select id from ${(await db.query(`select coalesce(to_regclass('wordnerd.challenges'), to_regclass('public.challenges'))::text t`)).rows[0].t} order by id`);
  const oyunlar = ['ballnerd', 'blocknerd', 'candynerd', 'chessnerd', 'fastnerd', 'fightnerd', 'noworrynerd', 'runnerd', 'tennisnerd'];
  for (const u of uye.filter((_, i) => i % bolu === kac)) {
    const q = async (ad, sql, p) => { c[`${u.id} ${ad}`] = await cagir(db, u.id, 'authenticated', sql, p); };
    await q('profil', `select get_profile(null, t, l) v from unnest(array['daily','unlimited','timed','challenge']) t, unnest(array['tr','en']) l`);
    await q('baskalari', `select get_profile(x.username) v from (select username from public.profiles order by username) x`);
    await q('takip', `select follow_list(x.username, k) v from (select username from public.profiles order by username) x, unnest(array['followers','following']) k`);
    await q('liste', `select leaderboard(b, l, p, s) v from unnest(array['daily','unlimited','challenge','timed1','timed2']) b, unnest(array['tr','en']) l, unnest(array['today','week','month','season','all']) p, unnest(array['all','friends']) s`);
    await q('arama', `select search_users(x) v from unnest(array['a','e','r','de']) x`);
    await q('bildirim', `select notifications_list()`);
    await q('sohbet', `select chat_view(r) v from unnest(array['general','daily:tr','daily:en']) r`);
    await q('duellolar', `select challenge_list()`);
    await q('duello', `select challenge_view(x) v from unnest($1::text[]) x`, [seri.map(s => s.id)]);
    await q('zamanli', `select timed_state()`);
    await q('defter', `select * from public.notebook_entries order by id`);
    await q('kendi', `select id, username, role, is_demo, avatar from public.profiles where id = $1`, [u.id]);
    await q('kayit', `select o, hn_kayit_oku(o, $1) v from unnest($2::text[]) o`, [u.id, oyunlar]);
    await q('hn', `select hn_profil(), hn_gecmis(), hn_rating_oku(), hn_rating_seyri()`);
    await q('hn-siralama', `select hn_candy_siralama(), hn_rating_siralama('blitz'), hn_noworry_zar(), (select jsonb_agg(hn_siralama(o.oyun, o.mod) order by o.oyun, o.mod) from hn_oyun o where o.siralama)`);
    await q('yonetici', `select admin_users(), admin_scores(), admin_words('tr'), admin_words('en', 'ab'), admin_dictionary(), admin_backups()`);
  }
  c.anon = await cagir(db, null, 'anon', `select site_stats(), hn_candy_siralama(), (select jsonb_agg(p order by p.id) from public.profiles p) p`);
  c.yedek = await db.query(`select md5((private.make_backup() - 'created_at')::text) m`).then(r => r.rows);
  return c;
}

export async function izinler(db) {
  const c = {};
  for (const r of (await db.query(`select n.nspname || '.' || p.proname || '/' || p.pronargs ad, p.prosecdef, p.provolatile, p.proconfig, p.proacl::text acl, r rol, has_function_privilege(r, p.oid, 'execute') x
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace, unnest(array['anon','authenticated','service_role']) r where n.nspname in ('public','private','hn')`)).rows) c[`${r.ad} ${r.rol}`] = r;
  for (const t of ['profiles', 'notebook_entries', 'words', 'definitions', 'hn_kayit', 'hn_sonuc', 'hn_mac', 'hn_mac_taraf', 'hn_bilet', 'hn_oyun'])
    for (const r of ['anon', 'authenticated', 'service_role'])
      c[`tablo ${t} ${r}`] = (await db.query(`select string_agg(a.attname || ':' || (select string_agg(y, ',') from unnest(array['select','insert','update']) y where has_column_privilege($2, a.attrelid, a.attname, y)), ' ' order by a.attname) x
        from pg_attribute a where attrelid = ('public.' || $1)::regclass and attnum > 0 and not (a.attname = 'oyun' and $1 = 'hn_mac_taraf') and not attisdropped`, [t, r])).rows;
  const { rows: gizli } = await db.query(`select n.nspname || '.' || c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relkind in ('r','p') and (n.nspname ~ 'nerd' or n.nspname = 'private')
    and (has_table_privilege('anon', c.oid, 'insert,update,delete') or has_table_privilege('authenticated', c.oid, 'insert,update,delete'))`);
  c['tarayıcının doğrudan yazabildiği tablo'] = gizli;
  return c;
}

export async function yazmalar(db) {
  // Rastgele kelime seçimi iki düzende aynı olsun: dil başına tek cevap kalır.
  const t = async ad => (await db.query(`select coalesce(to_regclass('wordnerd.' || $1), to_regclass('public.' || $1), to_regclass('private.' || $1))::text t`, [ad])).rows[0].t;
  await db.exec(`update ${await t('words')} set is_answer = word in ('sabun', 'stone'), rank = case when word in ('sabun', 'stone') then 1 end where is_answer or word in ('sabun', 'stone');
    delete from ${await t('timed_clues')} c where (c.*)::text not in (select min((x.*)::text) from ${await t('timed_clues')} x group by lang)`);
  const c = {}, yeni = ['00000000-0000-4000-8000-00000000000a', '00000000-0000-4000-8000-00000000000b'];
  const yap = async (ad, kim, rol, sql, p) => { await db.exec('select setseed(0.42)'); const r = await cagir(db, kim, rol, sql, p); c[ad] = sade(r); return Array.isArray(r) ? Object.values(r[0] ?? {})[0] : r; };
  for (const [i, ad] of ['TasimaBir', 'TasimaIki'].entries())
    c['kayıt ' + ad] = await db.query(`insert into auth.users (id, email, encrypted_password, raw_user_meta_data, raw_app_meta_data, created_at) values ($1, private.email_for($2), extensions.crypt('deneme-parola', extensions.gen_salt('bf', 4)), jsonb_build_object('username', $2::text), jsonb_build_object('username', $2::text), now()) returning 1`, [yeni[i], ad]).then(r => r.rows, e => ({ hata: e.message }));
  const [a, b] = yeni, U = 'authenticated';
  await yap('profil', a, U, `select username, role, avatar from public.profiles where id = $1`, [a]);
  await yap('parola', null, 'service_role', `select password_ok($1, 'deneme-parola'), password_ok($1, 'yanlis')`, [a]);
  await yap('ad', null, 'service_role', `select rename_user($1, 'TasimaUc')`, [b]);
  await yap('kurtarma', null, 'service_role', `select length(new_recovery_code($1)) n`, [a]);
  await yap('sayac', null, 'service_role', `select take_attempt('d', 'k', 2, 60), take_attempt('d', 'k', 2, 60), take_attempt('d', 'k', 2, 60)`);
  await yap('sozluk', null, 'service_role', `insert into public.definitions (lang, word, data) values ('tr', 'zzzzz', '{}') on conflict (lang, word) do nothing returning word`);
  await yap('sozluk2', null, 'service_role', `insert into public.definitions (lang, word, data) values ('tr', 'zzzzz', '{}') on conflict (lang, word) do nothing returning word`);
  await yap('avatar', a, U, `select save_avatar((select avatar from public.profiles where avatar is not null order by id limit 1))`);
  await yap('takip', a, U, `select set_follow('TasimaUc', true)`);
  await yap('takip2', b, U, `select follow_list('TasimaUc', 'followers'), notifications_list()`);
  for (const [l, m] of [['tr', 'daily'], ['en', 'unlimited']]) {
    const o = await yap(`oyun ${m}`, a, U, `select start_game($1, $2)`, [l, m]), id = o?.state?.id ?? o?.id;
    for (const w of l === 'tr' ? ['kalem', 'kitap', 'zzzzz'] : ['crane', 'moist', 'zzzzz']) await yap(`tahmin ${m} ${w}`, a, U, `select submit_guess($1, $2)`, [id, w]);
  }
  await yap('zamanli', a, U, `select timed_start('tr', 1)`); await yap('zamanli tahmin', a, U, `select timed_guess('kalem')`); await yap('zamanli bitir', a, U, `select timed_finish()`);
  await yap('not', a, U, `select note_save('kalem', 'yazar')`); await yap('defter', a, U, `select word, meaning from public.notebook_entries`);
  await yap('sohbet', a, U, `select chat_post('general', 'merhaba')`); await yap('fisilti', a, U, `select whisper_send('TasimaUc', 'selam')`); await yap('sohbet oku', b, U, `select chat_view('general')`);
  const d = await yap('duello', a, U, `select challenge_create('duel', 'tr', 'bo1', false, array['TasimaUc'])`), did = d?.id ?? d?.challenge_id ?? d?.challenge?.id;
  await yap('duello kabul', b, U, `select challenge_action($1, 'accept')`, [did]); await yap('duello basla', a, U, `select challenge_start($1)`, [did]);
  await yap('duello tahmin', a, U, `select challenge_guess($1, 0, 'kalem')`, [did]); await yap('duello bak', b, U, `select challenge_view($1)`, [did]); await yap('duello cekil', b, U, `select challenge_action($1, 'forfeit')`, [did]);
  await yap('kayit yaz', a, U, `select hn_kayit_yaz('candynerd', $1, 0, '{"x":1}')`, [a]); await yap('kayit yine', a, U, `select hn_kayit_yaz('candynerd', $1, 0, '{"x":2}')`, [a]); await yap('kayit 1', a, U, `select hn_kayit_yaz('candynerd', $1, 1, '{"x":2}')`, [a]);
  for (const { oyun, mod, dogrulama } of (await db.query(`select oyun, mod, dogrulama from public.hn_oyun order by 1, 2`)).rows) {
    if (dogrulama === 'iki_taraf') {
      const m = await yap(`mac ${oyun} ${mod}`, a, U, `select hn_mac_ac($1, $2, $3)`, [oyun, mod, a]), mid = m?.mac ?? m?.id;
      await yap(`katil ${oyun} ${mod}`, b, U, `select hn_mac_katil($1, $2)`, [mid, b]);
      await db.query(`update public.hn_mac set baslangic = baslangic - interval '1 hour' where id = $1`, [mid]).catch(() => {});
      await yap(`bildir1 ${oyun} ${mod}`, a, U, `select hn_mac_bildir($1, $2, 1)`, [mid, a]); await yap(`bildir2 ${oyun} ${mod}`, b, U, `select hn_mac_bildir($1, $2, 1)`, [mid, b]);
    } else {
      const m = await yap(`bilet ${oyun} ${mod}`, a, U, `select hn_basla($1, $2, $3)`, [oyun, mod, a]), bid = m?.bilet ?? m?.id;
      await db.query(`update public.hn_bilet set baslangic = baslangic - interval '30 minutes' where id = $1`, [bid]).catch(() => {});
      await yap(`bitir ${oyun} ${mod}`, a, U, `select hn_bitir($1, 1)`, [bid]);
    }
  }
  await yap('gecmis', a, U, `select hn_gecmis(), hn_profil()`);
  const s = await yap('satranc', null, 'service_role', `select hn_satranc_ac($1, '5+0', 'w')`, [a]);
  await yap('satranc oku', null, 'service_role', `select hn_satranc_oku($1, $2)`, [a, s]); await yap('satranc rating', null, 'service_role', `select hn_satranc_rating($1)`, [s]);
  // Üye silinince bütün oyunlardaki izi gider, rakibin maçı kalır.
  await yap('takma', b, U, `select count(*)::int n from public.hn_mac`);
  c.silme = await db.query(`delete from auth.users where id = $1 returning 1`, [a]).then(r => r.rows, e => ({ hata: e.message }));
  await yap('silme sonrası', b, U, `select (select count(*)::int from public.hn_mac) mac, (select count(*)::int from public.hn_sonuc) sonuc, notifications_list(), hn_gecmis()`);
  c.kalan = (await db.query(`select (select count(*)::int from public.hn_kayit) kayit, (select count(*)::int from public.hn_bilet) bilet, (select count(*)::int from public.hn_mac) mac, (select count(*)::int from public.hn_mac_taraf) taraf, (select count(*)::int from public.profiles) profil`)).rows;
  const hatali = Object.entries(c).filter(([, v]) => v?.hata).map(([k, v]) => `${k}: ${v.hata}`);
  console.log(`  senaryo ${Object.keys(c).length} adım, SQL hatası ${hatali.length}`, hatali.slice(0, 6));
  return c;
}
