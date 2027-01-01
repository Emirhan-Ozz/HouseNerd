// Ortak hesap düğmesi. Oturum varsa hesap.js hemen, pencere ise yalnızca düğmeye basınca yüklenir.
const KISI = '<svg class="ek-ik" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20.500a8 8 0 0 1 16 0"/></svg>';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

let C = null, T = null, H = null, yukleme = null, dolduSoylendi = false;

/* ---------- üst menüdeki düğme ---------- */

// Oturum modülü inmeden de düğme doğru adla çizilsin diye aynı kayıtlara bakılır (hesap.js ben()).
function uye() {
  if (H) return H.uyeMi() ? H.ben() : null;
  try { const m = JSON.parse(localStorage.getItem('wn_me')); return localStorage.getItem('wn_auth') && typeof m?.username === 'string' && m.role !== 'guest' ? m : null; } catch { return null; }
}
const etiket = m => (m ? T(`Hesabın: ${m.username}`, `Your account: ${m.username}`) : T('Giriş yap', 'Sign in'));
const icerik = m => (m ? `<i class="ek-harf" aria-hidden="true">${esc(m.username.slice(0, 1).toUpperCase())}</i><span>${esc(m.username)}</span>` : `${KISI}<span>${T('Giriş yap', 'Sign in')}</span>`);
const profileGider = m => !!m && C?.oyun !== 'housenerd';

/** Menüye konacak düğme. sinif: oyunun düğme görünümü. */
export function hesapDugmesi(sinif = 'ek-d') {
  const m = uye();
  return `<button type="button" class="${sinif} ek-hesap"${profileGider(m) ? '' : ' aria-haspopup="dialog"'} aria-label="${esc(etiket(m))}" title="${esc(etiket(m))}">${icerik(m)}</button>`;
}
/** Sayfadaki düğmeleri güncel ada ve dile getirir. Menü her çizildiğinde çağrılır. */
export function hesapTazele() {
  if (!C) return;
  const m = uye(), ad = etiket(m), ic = icerik(m);
  for (const b of document.querySelectorAll('.ek-hesap')) {
    if (b.ekIc !== ic) { b.innerHTML = ic; b.ekIc = ic; }
    if (profileGider(m)) b.removeAttribute('aria-haspopup'); else b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-label', ad); b.title = ad;
  }
}

/* ---------- kurulum ---------- */

function yukle() {
  return yukleme ||= import('./hesap.js?v=35').then(m => {
    H = m;
    H.degisince(degisti);
    C.bulutBagla?.(H, C);
    H.hazir().then(degisti); // beklenmez: çevrimdışıyken yenileme 30 saniye sürebilir
    degisti();
    return m;
  }).catch(e => { yukleme = null; throw e; });
}

function degisti() {
  hesapTazele();
  C.hesapDegisti?.();
  if (!H.suresiDoldu()) dolduSoylendi = false;
  else if (!dolduSoylendi) {
    dolduSoylendi = true;
    C.bildir(T('30 dakika işlem yapmadığın için oturumun kapandı.', 'You were signed out after 30 minutes of inactivity.'), 5000);
  }
}

/** Oyunun kendi onay penceresi; profil gibi ortak sayfalar da bunu kullanır. */
export const sor = (...a) => C.sor(...a);

/** c: { pencere gerekmez; sor, bildir, kopyala, T, mesgul(), girisGerek?() } girisGerek: süren oyun ancak giriş yapılınca devam edebiliyor (puanlı satranç) */
export function hesapKur(c) {
  C = c; T = c.T;
  c.hesapAdi = () => uye()?.username;
  document.addEventListener('click', e => {
    if (e.target.closest?.('[data-hesap-pencere]')) return void ac();
    if (e.target.closest?.('[data-skinler]')) return void ac(true);
    if (!e.target.closest?.('.ek-hesap')) return;
    if (!C.mesgul?.() && profileGider(uye()) && !/^#\/profil\/?$/.test(location.hash)) location.hash = '#/profil';
    else void ac();
  });
  const oturumVarsa = () => {
    if (H) return;
    // sonuc.js açılınca sırada bekleyen sonuçları gönderir: oyuncu yalnız ana sayfaya baksa da giderler.
    try { if (localStorage.getItem('wn_auth')) yukle().then(() => import('./sonuc.js?v=35')).catch(() => {}); } catch { /* depo kapalı */ }
  };
  oturumVarsa();
  // Skin düzenleyicisi yalnız NerdHouse ana sayfasındadır; oyunlar ve WordNerd #skinler bağlantısıyla gelir.
  if (c.oyun === 'housenerd') {
    const adres = () => { if (location.hash !== '#skinler') return; history.replaceState(history.state, '', location.pathname + location.search); void ac(true); };
    addEventListener('hashchange', adres);
    adres();
  }
  addEventListener('storage', e => {
    if (H || (e.key !== null && e.key !== 'wn_auth' && e.key !== 'wn_me')) return;
    hesapTazele(); // Arka plandaki sekmede modülün inmesini bekleme.
    oturumVarsa();
  });
  const geriDondu = () => {
    if (document.hidden) return;
    hesapTazele();
    oturumVarsa();
  };
  addEventListener('pageshow', geriDondu);
  document.addEventListener('visibilitychange', geriDondu);
  // Dokunma ve tuş wn_seen'i kendiliğinden tazeler (hesap.js). Oyun kolu ve rakibi beklemek bunlara girmez.
  const kollar = new Map();
  setInterval(() => {
    if (document.hidden || !H?.uyeMi() || !C.mesgul?.()) return;
    let oynadi = /^#\/(canli|yaris|telas)\//.test(location.hash);
    if (!oynadi) {
      for (const k of navigator.getGamepads?.() ?? []) if (k) {
        if (kollar.has(k.index) && kollar.get(k.index) !== k.timestamp) oynadi = true;
        kollar.set(k.index, k.timestamp);
      }
    }
    if (oynadi) H.dokun();
  }, 20000);
}

async function ac(skinler = false) {
  const engel = () => C.mesgul?.() && !C.girisGerek?.();
  if (engel()) return void C.bildir(T('Oyun sürüyor. Giriş penceresini oyun bitince açabilirsin.', 'A game is in progress. You can sign in when it ends.'));
  let ekran;
  try { [ekran] = await Promise.all([import('./hesap-ekran.js?v=35'), yukle()]); }
  catch { return C.bildir(T('Giriş ekranı yüklenemedi. Bağlantını kontrol et.', 'The sign-in screen could not load. Check your connection.')); }
  if (!engel()) ekran[skinler ? 'skinAc' : 'hesapAc'](C, H);
}
