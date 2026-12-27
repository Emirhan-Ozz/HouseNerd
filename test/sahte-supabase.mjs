// WordNerd'ün Supabase projesinin bellekteki taklidi: giriş, anahtar yenileme, çıkış, register ve account fonksiyonları, profiles okuma, RPC.
// Canlıya hiç gitmez. Tarayıcı testi *.supabase.co isteklerini keser ve yanitla() ile cevaplar (test/hesap.mjs).
//   const s = sahteSupabase();  s.uye('ali', 'sifre123');  s.rpc.hn_dene = (args, kullanici) => ({ tamam: true });
//   await s.yanitla({ method, url, headers, body })  →  { status, headers, body }  ya da  null (s.kapali: ağ yok)
import { randomUUID } from 'node:crypto';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, POST, PATCH, PUT, DELETE, OPTIONS',
};
const cevap = (status, veri) => ({
  status,
  headers: { ...CORS, 'Content-Type': 'application/json' },
  body: veri === undefined ? '' : JSON.stringify(veri),
});
const kodla = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const epostasi = ad => ad.toLowerCase() + '@users.wordnerd.local';

export function sahteSupabase({ omur = 3600 } = {}) {
  const kullanicilar = new Map(); // küçük harfli ad → kullanıcı
  const erisim = new Map();       // erişim anahtarı → oturum
  const yenileme = new Map();     // yenileme anahtarı → { oturum, kullanildi }

  const s = {
    kapali: false,
    istekler: [], // { yontem, yol, sorgu, govde }
    rpc: {},      // ad → (args, kullanici | null) => veri | { hataDurumu, code, message }
    edge: {},     // RPC ile aynı sözleşme
    kullanicilar,
    uye(ad, sifre, { role = 'user', avatar = null } = {}) {
      const u = { id: randomUUID(), ad, sifre, role, avatar, is_demo: false };
      kullanicilar.set(ad.toLowerCase(), u);
      return u;
    },
    /** Kullanıcının sunucudaki bütün oturumlarını düşürür (şifre değişmiş gibi). */
    dusur(ad) {
      const u = kullanicilar.get(ad.toLowerCase());
      for (const [a, o] of erisim) if (o.u === u) { erisim.delete(a); o.bitti = true; }
    },
    sayi: (yol, parca = '') => s.istekler.filter(i => i.yol === yol && i.sorgu.includes(parca)).length,
  };

  const kullaniciBilgisi = u => ({
    id: u.id, aud: 'authenticated', role: 'authenticated', email: epostasi(u.ad),
    app_metadata: { provider: 'email', role: u.role }, user_metadata: { username: u.ad },
    created_at: '2026-12-01T00:00:00Z',
  });
  function anahtarla(oturum) {
    const simdi = Math.floor(Date.now() / 1000);
    const access_token = [kodla({ alg: 'HS256', typ: 'JWT' }), kodla({ sub: oturum.u.id, exp: simdi + omur, n: randomUUID() }), 'sahte'].join('.');
    const refresh_token = randomUUID();
    erisim.set(access_token, oturum);
    yenileme.set(refresh_token, { oturum, kullanildi: 0 });
    oturum.son = {
      access_token, refresh_token, token_type: 'bearer',
      expires_in: omur, expires_at: simdi + omur, user: kullaniciBilgisi(oturum.u),
    };
    return oturum.son;
  }
  const yetkisiz = (error_code, msg) => cevap(400, { code: 400, error_code, msg });

  function auth(yol, sorgu, govde, oturum) {
    if (yol === '/auth/v1/token' && sorgu.get('grant_type') === 'password') {
      const u = [...kullanicilar.values()].find(k => epostasi(k.ad) === govde.email);
      if (!u || u.sifre !== govde.password) return yetkisiz('invalid_credentials', 'Invalid login credentials');
      return cevap(200, anahtarla({ u }));
    }
    if (yol === '/auth/v1/token' && sorgu.get('grant_type') === 'refresh_token') {
      const k = yenileme.get(govde.refresh_token);
      if (!k || k.oturum.bitti) return yetkisiz('refresh_token_not_found', 'Invalid Refresh Token');
      // Supabase gibi: kullanılmış anahtar 10 saniye içinde yeniden gelirse aynı oturum döner, sonra gelirse oturum düşer.
      if (k.kullanildi) {
        if (Date.now() - k.kullanildi < 10_000) return cevap(200, k.oturum.son);
        k.oturum.bitti = true;
        return yetkisiz('refresh_token_already_used', 'Invalid Refresh Token: Already Used');
      }
      k.kullanildi = Date.now();
      return cevap(200, anahtarla(k.oturum));
    }
    if (!oturum) return cevap(403, { code: 403, error_code: 'session_not_found', msg: 'Session not found' });
    if (yol === '/auth/v1/logout') {
      const kapsam = sorgu.get('scope') || 'global';
      for (const [a, o] of erisim) {
        if (o.u === oturum.u && (kapsam === 'global' || (kapsam === 'local') === (o === oturum))) { erisim.delete(a); o.bitti = true; }
      }
      return cevap(204);
    }
    if (yol === '/auth/v1/user') return cevap(200, kullaniciBilgisi(oturum.u));
    return cevap(404, { msg: 'yok' });
  }

  async function fonksiyon(ad, govde, oturum) {
    if (Object.hasOwn(s.edge, ad)) {
      const veri = await s.edge[ad](govde, oturum?.u ?? null);
      return cevap(veri.hataDurumu || 200, veri);
    }
    if (ad === 'register') {
      const kullaniciAdi = (govde.username ?? '').trim();
      if (!/^[A-Za-z0-9_]{3,20}$/.test(kullaniciAdi)) return cevap(200, { error: 'err_username_format' });
      if ([...(govde.password ?? '')].length < 6) return cevap(200, { error: 'err_password_short' });
      if (govde.password !== govde.password2) return cevap(200, { error: 'err_password_match' });
      if (kullanicilar.has(kullaniciAdi.toLowerCase())) return cevap(200, { error: 'err_username_taken' });
      s.uye(kullaniciAdi, govde.password);
      return cevap(200, { code: 'ABCD-1234-EF56' });
    }
    if (ad === 'account') {
      if (!oturum) return cevap(200, { error: 'err_session' });
      if (govde.action === 'leave' && oturum.u.role === 'guest') {
        kullanicilar.delete(oturum.u.ad.toLowerCase());
        return cevap(200, { ok: true });
      }
      // account/index.ts'in sırası: önce şu anki şifre, sonra işlem.
      const u = oturum.u;
      if (govde.current !== u.sifre) return cevap(200, { error: 'err_current_password' });
      if (govde.action === 'password') {
        if ([...(govde.password ?? '')].length < 6) return cevap(200, { error: 'err_password_short' });
        u.sifre = govde.password;
        s.dusur(u.ad);
        return cevap(200, { ok: true });
      }
      if (govde.action === 'username') {
        if (u.role !== 'user') return cevap(200, { error: 'err_fixed_rename' });
        if (kullanicilar.has(govde.username.toLowerCase()) && govde.username.toLowerCase() !== u.ad.toLowerCase()) return cevap(200, { error: 'err_username_taken' });
        kullanicilar.delete(u.ad.toLowerCase());
        u.ad = govde.username;
        kullanicilar.set(u.ad.toLowerCase(), u);
        return cevap(200, { ok: true });
      }
      if (govde.action === 'recovery') { u.kod = 'WXYZ-9876-QRST'; return cevap(200, { code: u.kod }); }
      if (govde.action === 'delete' && u.role !== 'admin') {
        s.dusur(u.ad);
        kullanicilar.delete(u.ad.toLowerCase());
        return cevap(200, { ok: true });
      }
      return cevap(200, { error: 'err_bad_request' });
    }
    if (ad === 'recover') {
      const u = kullanicilar.get((govde.username ?? '').toLowerCase());
      if (!u?.kod || u.kod !== govde.code) return cevap(200, { error: 'err_reset_invalid' });
      u.sifre = govde.password; u.kod = 'YENI-0000-KOD1';
      s.dusur(u.ad);
      return cevap(200, { code: u.kod });
    }
    return cevap(404, { code: 'NOT_FOUND', message: 'Requested function was not found' });
  }

  function profiller(sorgu, basliklar) {
    const id = (sorgu.get('id') ?? '').replace(/^eq\./, '');
    const satirlar = [...kullanicilar.values()].filter(u => !id || u.id === id)
      .map(u => ({ id: u.id, username: u.ad, role: u.role, is_demo: u.is_demo, avatar: u.avatar }));
    if (!basliklar.accept?.includes('vnd.pgrst.object')) return cevap(200, satirlar);
    return satirlar.length === 1 ? cevap(200, satirlar[0]) : cevap(406, { code: 'PGRST116', message: '0 rows' });
  }

  async function rpc(ad, govde, oturum) {
    if (!Object.hasOwn(s.rpc, ad)) return cevap(404, { code: 'PGRST202', message: 'Could not find the function' });
    const veri = await s.rpc[ad](govde, oturum?.u ?? null);
    if (veri?.hataDurumu) return cevap(veri.hataDurumu, { code: veri.code, message: veri.message ?? '' });
    return cevap(200, veri ?? null);
  }

  s.yanitla = async ({ method, url, headers = {}, body }) => {
    if (s.kapali) return null;
    if (method === 'OPTIONS') return { status: 204, headers: CORS, body: '' };
    const { pathname: yol, searchParams: sorgu, search } = new URL(url);
    const basliklar = Object.fromEntries(Object.entries(headers).map(([a, v]) => [a.toLowerCase(), v]));
    let govde = {};
    try { govde = JSON.parse(body || '{}'); } catch { /* boş */ }
    s.istekler.push({ yontem: method, yol, sorgu: search, govde });

    const anahtar = basliklar.authorization?.replace(/^Bearer /i, '') ?? '';
    const oturum = erisim.get(anahtar) ?? null;
    if (yol.startsWith('/auth/v1/')) return auth(yol, sorgu, govde, oturum);
    if (yol.startsWith('/functions/v1/')) return fonksiyon(yol.slice(14), govde, oturum);
    // Açık istemci anahtarı "anon"dur; tanınmayan bir oturum anahtarı reddedilir.
    if (!oturum && anahtar && !anahtar.startsWith('sb_publishable_')) return cevap(401, { code: 'PGRST301', message: 'JWT expired' });
    if (yol === '/rest/v1/profiles' && method === 'GET') return profiller(sorgu, basliklar);
    if (yol.startsWith('/rest/v1/rpc/')) return rpc(yol.slice(13), govde, oturum);
    return cevap(404, { code: 'PGRST205', message: 'yok' });
  };
  return s;
}
