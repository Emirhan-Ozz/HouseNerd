// Sahte Supabase'in arkasına gerçek SQL ve gerçek Edge kodunu koyar: PGlite üstünde supabase/migrations, hn-dogrula ve hn-satranc.
// İşlevler veritabanının kataloğundan bulunur. PostgREST gibi: adı ya da argümanları tutmayan çağrı 404, izni olmayan 401/403 alır.
//   const z = await gercekSunucu();  z.bagla(s);  s.uye('ali', 'sifre123');  await z.sql('select …');  await z.kapat();
// s.rpc.ad = f ile tek işlev taklit edilebilir (WordNerd'in bu depoda olmayan işlevleri); silinince gerçeği döner.
import { PGlite } from '@electric-sql/pglite';
import { dogrulayici } from '../supabase/functions/hn-dogrula/dogrula.js';
import { satrancSunucusu } from '../supabase/functions/hn-satranc/oyun.js';
import { uygula, zemin } from '../supabase/test/zemin.mjs';

export async function gercekSunucu() {
  const db = new PGlite();
  await zemin(db);
  await uygula(db);
  // Tek bağlantı: rol ve kullanıcı değiştiren çağrılar sıraya girer.
  let sira = Promise.resolve();
  const sirala = is => { const p = sira.then(is); sira = p.catch(() => { }); return p; };
  const sql = (q, p) => sirala(async () => { await db.exec('reset role'); return (await db.query(q, p)).rows; });

  const islevler = new Map();
  for (const f of await sql(`select p.proname ad, coalesce(p.proargnames, '{}') adlar, p.pronargs::int adet, p.pronargdefaults::int varsayilan,
      array(select format_type(x, null) from unnest(p.proargtypes) with ordinality u(x, i) order by i) turler
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'`)) {
    islevler.set(f.ad, [...islevler.get(f.ad) ?? [], { ...f, adlar: f.adlar.slice(0, f.adet) }]);
  }

  async function cagir(rol, uid, ad, args = {}) {
    const verilen = Object.keys(args);
    const f = islevler.get(ad)?.find(x => verilen.every(a => x.adlar.includes(a)) && x.adlar.slice(0, x.adet - x.varsayilan).every(a => verilen.includes(a)));
    if (!f) return { hataDurumu: 404, code: 'PGRST202', message: `Could not find the function public.${ad}(${verilen})` };
    const deger = a => (args[a] !== null && /^jsonb?$/.test(f.turler[f.adlar.indexOf(a)]) ? JSON.stringify(args[a]) : args[a]);
    return sirala(async () => {
      await db.exec('reset role');
      await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [uid ?? '']);
      await db.exec('set role ' + rol);
      try {
        return (await db.query(`select public.${ad}(${verilen.map((a, i) => `${a} => $${i + 1}`).join(', ')}) r`, verilen.map(deger))).rows[0].r;
      } catch (e) {
        return { hataDurumu: e.code === '42501' ? (uid ? 403 : 401) : 400, code: e.code, message: e.message };
      }
    });
  }

  // Edge kodu servis rolüyle çağırır; RPC hatasını istek.js gibi fırlatır.
  const edge = kur => {
    const isle = kur({
      oturum: async k => ({ id: k.slice(7) }),
      rpc: async (ad, args) => {
        const r = await cagir('service_role', null, ad, args);
        if (r?.hataDurumu) throw new Error(r.message);
        return r;
      },
    });
    return async (govde, u) => {
      if (!u) return { hataDurumu: 401 };
      const y = await isle(new Request('https://edge.test/', { method: 'POST', headers: { Authorization: 'Bearer ' + u.id }, body: JSON.stringify(govde) }));
      return { ...await y.json(), ...(y.status !== 200 && { hataDurumu: y.status }) };
    };
  };
  const fonksiyonlar = { 'hn-dogrula': edge(dogrulayici), 'hn-satranc': edge(satrancSunucusu) };

  const uyeler = new Map(), bagli = new Set();
  /** Üye bütün bağlı tarayıcılarda ve veritabanında aynı kişidir. */
  function uyeYaz(u) {
    uyeler.set(u.ad.toLowerCase(), u);
    for (const s of bagli) s.kullanicilar.set(u.ad.toLowerCase(), u);
    sql('insert into auth.users(id) values ($1)', [u.id]);
    sql('insert into public.profiles(id, username, role) values ($1, $2, $3)', [u.id, u.ad, u.role]);
    return u;
  }
  // Kaydedilen görünüş sahte sunucunun okuduğu profile de geçer.
  const cagirYaz = async (u, ad, args) => {
    const r = await cagir(u ? 'authenticated' : 'anon', u?.id, ad, args);
    if (ad === 'save_avatar' && r?.ok) u.avatar = r.avatar;
    return r;
  };
  /** Bir tarayıcının sahte Supabase'ini bu veritabanına bağlar. */
  function bagla(s) {
    for (const [ad, u] of uyeler) s.kullanicilar.set(ad, u);
    const asil = s.uye;
    s.uye = (...a) => uyeYaz(asil(...a)); // pencereden kaydolan da veritabanına yazılır
    s.rpc = new Proxy({}, {
      getOwnPropertyDescriptor: (elle, ad) => (ad in elle || islevler.has(ad) ? { configurable: true, enumerable: true, writable: true, value: null } : undefined),
      get: (elle, ad) => elle[ad] ?? ((args, u) => cagirYaz(u, ad, args)),
      defineProperty: (elle, ad, t) => { elle[ad] = t.value; return true; },
      set: (elle, ad, v) => { elle[ad] = v; return true; },
    });
    Object.assign(s.edge, fonksiyonlar);
    bagli.add(s);
    return s;
  }
  return { sql, cagir, bagla, kapat: () => sirala(() => db.close()) };
}
