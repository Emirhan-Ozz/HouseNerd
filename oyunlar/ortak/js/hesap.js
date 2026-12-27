// Ortak hesap oturumu (docs/plan.md bölüm 3). Hesaplar WordNerd'ün Supabase projesindedir ve iki site aynı adreste olduğu için localStorage ortaktır:
// wn_auth (oturum; supabase-js yazar), wn_me (profil özeti), wn_seen (son işlem), wn_keep ("Beni hatırla").
// Anahtarlar, biçimleri ve 30 dakika kuralı WordNerd'ün boot.js ve auth.js dosyalarıyla aynıdır; birini değiştiren öbürünü de gözetmeli.
// 223 KB'lık supabase-js yalnızca gerekince iner: oturum varsa ya da sunucuya bir şey sorulunca. Misafir hiç indirmez.
//
// Hata adları:  'sunucu' ulaşılamıyor · 'fonksiyon' sunucuda o RPC/fonksiyon yok · 'oturum' giriş yok ya da düşmüş
//               'giris' ad ya da şifre yanlış · 'sinir' çok deneme · 'yetki' izin yok · 'hata' diğer · 'err_…' register'ın kendi anahtarı

const ADRES = 'https://zxpyncdaylrmxkyutmkb.supabase.co';
const ACIK_ANAHTAR = 'sb_publishable_ltbejgx7aGrFfGVrD829uA_D5Kx_Pbr'; // herkese açık istemci anahtarı
const SURE = 30 * 60 * 1000;
const ALANLAR = 'id,username,role,is_demo,avatar';

const ham = a => { try { return localStorage.getItem(a); } catch { return null; } };
const oku = a => { try { return JSON.parse(ham(a)); } catch { return null; } };
const yaz = (a, v) => { try { if (v === null) localStorage.removeItem(a); else localStorage.setItem(a, JSON.stringify(v)); } catch { /* depo kapalı */ } };

/** Tarayıcıdaki profil özeti; oturum yoksa null. Yalnızca görünüm içindir, yetkiyi sunucu denetler. */
export function ben() {
  if (!oku('wn_auth')) return null;
  const m = oku('wn_me');
  return m && typeof m === 'object' && typeof m.username === 'string' ? m : null;
}
/** Hesabı olan oyuncu mu? WordNerd'ün misafir oturumu burada da misafirdir. */
export const uyeMi = (m = ben()) => !!m && m.role !== 'guest';

// ---------------------------------------------------------------- değişim olayı

const dinleyenler = new Set();
let sonHal = 'null';
/** f(ben) kim olduğu değişince çağrılır: bu sekmede giriş/çıkış, başka sekmede (WordNerd dahil) giriş/çıkış, süre dolması. Dönen işlev aboneliği bitirir. */
export function degisince(f) { dinleyenler.add(f); return () => dinleyenler.delete(f); }
function haber() {
  const m = ben(), hal = JSON.stringify(m);
  if (hal === sonHal) return;
  sonHal = hal;
  for (const f of dinleyenler) { try { f(m); } catch (e) { console.error(e); } }
}

// ---------------------------------------------------------------- istemci

let yukleme = null;
function kitaplik() {
  if (globalThis.supabase?.createClient) return Promise.resolve();
  return new Promise((tamam, hata) => {
    const s = document.createElement('script');
    s.src = new URL('./vendor/supabase.js?v=26', import.meta.url).href;
    s.onload = () => tamam();
    s.onerror = () => { s.remove(); hata(new Error('supabase-js yüklenemedi')); };
    document.head.append(s);
  });
}
function istemci() {
  return yukleme ||= kitaplik().then(() => {
    const sb = globalThis.supabase.createClient(ADRES, ACIK_ANAHTAR, { auth: { storageKey: 'wn_auth', detectSessionInUrl: false } });
    // Sunucu yenileme anahtarını reddederse ya da öbür sekme çıkarsa. Geri çağrı içinde istemciye yeniden sorulmaz (kilitlenir).
    sb.auth.onAuthStateChange(olay => { if (olay === 'SIGNED_OUT') { yaz('wn_me', null); haber(); } });
    return sb;
  }).catch(e => { yukleme = null; throw e; }); // ağ gelince yeniden denenir
}

// Anahtar ağ yüzünden yenilenemediyse oturum boş döner ama tarayıcıda durur: bu bir çıkış değildir.
async function oturumAl(sb) {
  let { data: { session }, error } = await sb.auth.getSession();
  // İki sekme aynı anda yenilediyse geç kalan kendi sonucunu atar; kazananın yazdığı anahtar okunur.
  if (error?.name === 'AuthRefreshDiscardedError') ({ data: { session }, error } = await sb.auth.getSession());
  return { session, kopuk: !session && !!error && ham('wn_auth') !== null };
}

// Giriş, çıkış ve süre dolması birbirinin üstüne binmesin.
let sira = Promise.resolve();
const siraya = is => { const s = sira.then(is); sira = s.catch(() => { }); return s; };

async function yerelCikis() {
  try {
    const sb = await istemci();
    await sb.auth.signOut({ scope: 'local' });
  } catch { yaz('wn_auth', null); } // kitaplık inemedi: bu tarayıcıdaki oturum yine de kapanır
  yaz('wn_me', null);
}

// ---------------------------------------------------------------- 30 dakika kuralı

// Üye 30 dakika işlem yapmadıysa oturumu kapanır. "Beni hatırla" (wn_keep) seçildiyse kapanmaz; yöneticide bu seçim geçersizdir.
let doldu = false;
/** Bu sayfada oturum süre dolduğu için mi kapandı? */
export const suresiDoldu = () => doldu;
function denetle(pay = 5000) {
  const m = ben();
  if (!uyeMi(m) || (m.role !== 'admin' && oku('wn_keep') === true) || Date.now() - (oku('wn_seen') || 0) <= SURE + pay) return false;
  doldu = true;
  yaz('wn_me', null);
  // Sıra gelene kadar başka sekmede yeniden girildiyse (wn_seen taze) dokunulmaz.
  siraya(async () => { if (Date.now() - (oku('wn_seen') || 0) > SURE) await yerelCikis(); haber(); });
  haber();
  return true;
}

let sonDokunus = 0;
/** Oyuncu etkin: wn_seen tazelenir. Dokunma ve tuş kendiliğinden sayılır; bunlar olmadan süren oyun (ör. gamepad, rakibi beklemek) bunu çağırmalı. */
export function dokun() {
  if (denetle() || !uyeMi()) return;
  sonDokunus = Date.now();
  yaz('wn_seen', sonDokunus);
}

// ---------------------------------------------------------------- oturum işlemleri

async function profilOku() {
  const sb = await istemci(), { session, kopuk } = await oturumAl(sb);
  if (kopuk) return;
  if (!session) { yaz('wn_me', null); return; }
  const { data, error } = await sb.from('profiles').select(ALANLAR).eq('id', session.user.id).maybeSingle();
  if (!error && oku('wn_auth')?.user?.id === session.user.id) yaz('wn_me', data); // hesap değişmişse eski yanıtı at
}

/** Profil özetini sunucudan tazeler; ulaşılamazsa eldeki kalır. */
export async function profil() {
  await sira;
  try { await profilOku(); } catch { /* sunucu yok */ }
  denetle(0); // wn_me yeni geldiyse süre şimdi bakılır
  haber();
  return ben();
}

let acilis = null;
/** Sayfa açılışında bir kez: oturum varsa doğrular. Oyunu bunu bekletmemeli (çevrimdışı yenileme 30 saniye sürebilir); ben() hemen döner. */
export function hazir() {
  return acilis ||= (async () => {
    await sira;
    if (ham('wn_auth') !== null) return profil();
    yaz('wn_me', null);
    haber();
    return null;
  })();
}

const epostasi = ad => ad.trim().toLowerCase() + '@users.wordnerd.local';

/** { ben } ya da { hata: 'giris' | 'sinir' | 'sunucu' }. hatirla verilmezse önceki seçim kalır. */
export function gir(ad, sifre, hatirla = oku('wn_keep')) {
  return siraya(async () => {
    let sonuc;
    try {
      const sb = await istemci();
      sonuc = await sb.auth.signInWithPassword({ email: epostasi(ad), password: sifre });
    } catch { return { hata: 'sunucu' }; }
    const { data, error } = sonuc;
    if (error) {
      if (error.status === 429) return { hata: 'sinir' };
      return { hata: error.code === 'invalid_credentials' || error.code === 'validation_failed' ? 'giris' : 'sunucu' };
    }
    yaz('wn_seen', Date.now());
    yaz('wn_keep', hatirla === true ? true : null);
    doldu = false;
    const u = data.user;
    if (oku('wn_me')?.id !== u.id) yaz('wn_me', null); // başka hesabın özeti kalmasın
    try { await profilOku(); } catch { /* aşağıda */ }
    // Giriş oldu ama profil okunamadı: girişten bilinenler yazılır, sonraki açılış düzeltir.
    if (!ben()) yaz('wn_me', { id: u.id, username: u.user_metadata?.username || ad.trim(), role: u.app_metadata?.role === 'admin' ? 'admin' : 'user', is_demo: false, avatar: null });
    haber();
    return { ben: ben() };
  });
}

/** Hesap açar ve girer. { kod, ben } · { kod, hata } (hesap açıldı, giriş aksadı: kod yine gösterilmeli) · { hata } */
export async function kaydol(ad, sifre, sifre2, hatirla = false) {
  const r = await fonksiyon('register', { username: ad, password: sifre, password2: sifre2 });
  if (r.hata) return r;
  if (!r.veri?.code) return { hata: 'sunucu' };
  return { kod: r.veri.code, ...await gir(ad, sifre, hatirla) };
}

/** Çıkış; WordNerd'den de çıkılmış olur. WordNerd'deki gibi misafir çıkınca hesabı silinir. */
export function cik() {
  return siraya(async () => {
    if (ben()?.role === 'guest') await cagir('account', { action: 'leave' });
    await yerelCikis();
    yaz('wn_keep', null);
    haber();
  });
}

/** Hesap ayarı: 'username' { username } · 'password' { password, password2 } · 'recovery' · 'delete'. Hepsi current (şu anki şifre) ister. */
export const hesapIslem = (action, alanlar) => fonksiyon('account', { action, ...alanlar });

/** Kurtarma koduyla yeni şifre. { kod } (yeni kurtarma kodu) ya da { hata } */
export async function sifreKurtar(ad, kod, sifre, sifre2) {
  const r = await fonksiyon('recover', { username: ad, code: kod, password: sifre, password2: sifre2 });
  return r.veri?.code ? { kod: r.veri.code } : { hata: r.hata || 'sunucu' };
}

/** Bu tarayıcı dışındaki bütün oturumları kapatır. {} ya da { hata } */
export function digerCihazlardanCik() {
  return siraya(async () => {
    try {
      const { error } = await (await istemci()).auth.signOut({ scope: 'others' });
      return error ? { hata: 'sunucu' } : {};
    } catch { return { hata: 'sunucu' }; }
  });
}

// ---------------------------------------------------------------- sunucu çağrıları

// Sunucu oturumu reddetti: iki sitede de düşmüş sayılır.
async function oturumDustu(oturum) {
  await siraya(async () => {
    // Önceki hesabın gecikmiş RPC yanıtı yeni oturumu kapatmasın.
    if (oturum && oturum.access_token !== oku('wn_auth')?.access_token) return;
    await yerelCikis(); yaz('wn_keep', null); haber();
  });
  return { hata: 'oturum' };
}

async function cagir(ad, govde) {
  try {
    const sb = await istemci(), { session, kopuk } = await oturumAl(sb);
    if (kopuk) return { hata: 'sunucu' }; // anahtarsız istek "oturum yok" cevabı alır
    const { data, error } = await sb.functions.invoke(ad, { body: govde });
    if (!error) return data?.error ? { hata: data.error === 'err_session' ? 'oturum' : data.error, oturumlu: !!session } : { veri: data };
    const durum = error.name === 'FunctionsHttpError' ? error.context?.status : 0;
    return { hata: durum === 404 ? 'fonksiyon' : durum === 401 ? 'oturum' : durum === 429 ? 'sinir' : 'sunucu', oturumlu: !!session };
  } catch { return { hata: 'sunucu' }; }
}

/** Edge Function: { veri } ya da { hata } */
export async function fonksiyon(ad, govde = {}) {
  denetle();
  await sira;
  const { oturumlu, ...r } = await cagir(ad, govde);
  return r.hata === 'oturum' && oturumlu ? oturumDustu() : r;
}

/** Veritabanı fonksiyonu: { veri } ya da { hata }. Girişsiz de çağrılabilir (ör. sıralama okumak). Hata fırlatmaz. */
export async function rpc(ad, args) {
  denetle();
  await sira;
  try {
    const sb = await istemci(), { session, kopuk } = await oturumAl(sb);
    if (kopuk) return { hata: 'sunucu' };
    const { data, error, status } = await sb.rpc(ad, args);
    if (!error) return data?.error === 'err_session' ? (session ? oturumDustu(session) : { hata: 'oturum' }) : { veri: data };
    if (status === 404 || error.code === 'PGRST202') return { hata: 'fonksiyon' };
    if (status === 429) return { hata: 'sinir' };
    if (!status || status >= 500) return { hata: 'sunucu' };
    if (!session && (status === 401 || status === 403 || error.code === '42501')) return { hata: 'oturum' };
    if (status === 401) return oturumDustu(session);
    // Üyeyken 42501 bir yetki ayarıdır; oturumu kapatıp oyuncuyu iki siteden de atmaz.
    return { hata: status === 403 || error.code === '42501' ? 'yetki' : 'hata', kod: error.code };
  } catch { return { hata: 'sunucu' }; }
}

// ---------------------------------------------------------------- açılış

// boot.js'teki gibi: süresi dolmuşsa oturum yok sayılır, değilse bu açılış da bir işlemdir.
if (!denetle(0)) dokun();
sonHal = JSON.stringify(ben());

addEventListener('storage', e => { if (e.key === null || e.key === 'wn_auth' || e.key === 'wn_me') haber(); });
addEventListener('pageshow', e => { if (e.persisted) { denetle(); haber(); } });
// Mobil tarayıcı askıya aldığı sekmenin storage olayını geciktirebilir.
document.addEventListener('visibilitychange', () => { if (!document.hidden) { denetle(); haber(); } });
for (const olay of ['pointerdown', 'keydown', 'scroll', 'touchstart']) {
  document.addEventListener(olay, () => { if (Date.now() - sonDokunus > 5000) dokun(); }, { passive: true, capture: true });
}
setInterval(() => denetle(), 30000);
