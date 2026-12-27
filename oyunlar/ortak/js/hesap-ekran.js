// Giriş ekranı: üst menüdeki "Giriş yap" / kullanıcı düğmesi ve açtığı pencere. ekosistem.js ve arkadaslik.js çağırır; görünüşü css/ekosistem.css içindedir.
// Oturumun kendisi hesap.js'tedir ve yalnızca hesapKur ile yüklenir: WordNerd bu dosyayı indirse de oturum modülünü yüklemez.
// Pencere oyunlarınkini değil kendi <dialog>'unu kullanır: yarım formu ve gösterilen kurtarma kodunu Esc, geri tuşu ya da oyunun
// "bütün pencereleri kapat"ı sormadan kapatmasın.
import { ikon } from './ikon.js?v=9';

const WORDNERD = 'https://emirhan-ozz.github.io/WordNerdRevolution/';
const KISI = '<svg class="ek-ik" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20.500a8 8 0 0 1 16 0"/></svg>';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

let C = null, T = null, H = null, yukleme = null, pen = null, dolduSoylendi = false;

/* ---------- üst menüdeki düğme ---------- */

// Oturum modülü inmeden de düğme doğru adla çizilsin diye aynı kayıtlara bakılır (hesap.js ben()).
function uye() {
  if (H) return H.uyeMi() ? H.ben() : null;
  try { const m = JSON.parse(localStorage.getItem('wn_me')); return localStorage.getItem('wn_auth') && typeof m?.username === 'string' && m.role !== 'guest' ? m : null; } catch { return null; }
}
const etiket = m => (m ? T(`Hesabın: ${m.username}`, `Your account: ${m.username}`) : T('Giriş yap', 'Sign in'));
const icerik = m => (m ? `<i class="ek-harf" aria-hidden="true">${esc(m.username.slice(0, 1).toUpperCase())}</i><span>${esc(m.username)}</span>` : `${KISI}<span>${T('Giriş yap', 'Sign in')}</span>`);

/** Menüye konacak düğme. sinif: oyunun düğme görünümü. */
export function hesapDugmesi(sinif = 'ek-d') {
  const m = uye();
  return `<button type="button" class="${sinif} ek-hesap" aria-haspopup="dialog" aria-label="${esc(etiket(m))}" title="${esc(etiket(m))}">${icerik(m)}</button>`;
}
/** Sayfadaki düğmeleri güncel ada ve dile getirir. Menü her çizildiğinde çağrılır. */
export function hesapTazele() {
  if (!C) return;
  const m = uye(), ad = etiket(m), ic = icerik(m);
  for (const b of document.querySelectorAll('.ek-hesap')) {
    if (b.ekIc !== ic) { b.innerHTML = ic; b.ekIc = ic; }
    b.setAttribute('aria-label', ad); b.title = ad;
  }
}

/* ---------- kurulum ---------- */

function yukle() {
  return yukleme ||= import('./hesap.js?v=9').then(m => {
    H = m;
    H.degisince(degisti);
    H.hazir().then(degisti); // beklenmez: çevrimdışıyken yenileme 30 saniye sürebilir
    degisti();
    return m;
  }).catch(e => { yukleme = null; throw e; });
}

function degisti() {
  hesapTazele();
  if (H.suresiDoldu() && !dolduSoylendi) {
    dolduSoylendi = true;
    C.bildir(T('30 dakika işlem yapmadığın için oturumun kapandı.', 'You were signed out after 30 minutes of inactivity.'), 5000);
  }
  pen?.degisti?.();
}

/** c: { pencere gerekmez; sor, bildir, kopyala, T, mesgul() } */
export function hesapKur(c) {
  C = c; T = c.T;
  document.addEventListener('click', e => { if (e.target.closest?.('.ek-hesap')) ac(); });
  yukle().catch(() => { /* dosya inemedi: düğmeye basınca yeniden denenir */ });
  // Dokunma ve tuş wn_seen'i kendiliğinden tazeler (hesap.js). Oyun kolu ve rakibi beklemek bunlara girmez.
  const kollar = new Map();
  setInterval(() => {
    if (!H || document.hidden || !C.mesgul?.()) return;
    let oynadi = /^#\/(canli|yaris|telas)\//.test(location.hash);
    for (const k of navigator.getGamepads?.() ?? []) if (k) { if (kollar.has(k.index) && kollar.get(k.index) !== k.timestamp) oynadi = true; kollar.set(k.index, k.timestamp); }
    if (oynadi) H.dokun();
  }, 20000);
}

async function ac() {
  if (pen) return;
  if (C.mesgul?.()) return void C.bildir(T('Oyun sürüyor. Giriş penceresi oyun bitince açılır.', 'A game is on. You can open the account window when it ends.'));
  try { await yukle(); } catch { return void C.bildir(T('Giriş ekranı yüklenemedi. Bağlantını kontrol et.', 'The sign-in screen could not load. Check your connection.')); }
  if (pen) return;
  if (H.uyeMi()) hesapPenceresi(); else girisPenceresi();
}

/* ---------- pencere ---------- */

/** kirli(): yazılmış ama gönderilmemiş bir şey var mı. kilit(): doluysa kapanmaz, dönen yazı gösterilir. */
function kutu({ kirli = () => false, kilit = () => '' } = {}) {
  const d = document.createElement('dialog');
  d.className = 'ek-hp';
  d.setAttribute('aria-labelledby', 'ekHpBaslik');
  let bitti = false, soruyor = false;
  const eskiOdak = document.activeElement;
  const sakli = () => kirli() || !!kilit();

  function kapat() {
    if (bitti) return;
    bitti = true; pen = null;
    removeEventListener('popstate', geri); removeEventListener('beforeunload', cikarken);
    visualViewport?.removeEventListener('resize', sigdir); visualViewport?.removeEventListener('scroll', sigdir);
    if (d.open) d.close();
    d.remove();
    if (history.state?.ekHesap) history.back();
    hesapTazele();
    // Menü yeniden çizilmiş olabilir: odak gövdede kalmasın.
    if (!eskiOdak?.isConnected && document.activeElement === document.body) document.querySelector('.ek-hesap')?.focus({ preventScroll: true });
  }
  async function iste() {
    if (bitti || soruyor) return;
    if (kilit()) return void C.bildir(kilit());
    if (kirli()) {
      soruyor = true;
      const evet = await C.sor(T('Kaydetmeden çıkılsın mı?', 'Leave without saving?'), T('Yazdıkların silinecek.', 'What you typed will be lost.'), T('Çık', 'Leave'));
      soruyor = false;
      if (!evet) return;
    }
    kapat();
  }

  // Geri tuşu: açılışta aynı adrese bir kayıt eklenir, geri basılınca yalnızca o düşer ve oyun sayfa değiştirmez.
  const isaretle = () => history.pushState({ ...history.state, ekHesap: 1 }, '');
  const geri = () => { if (bitti || history.state?.ekHesap) return; if (sakli()) { isaretle(); iste(); } else kapat(); };
  const cikarken = e => { if (sakli()) { e.preventDefault(); e.returnValue = ''; } };
  // Telefonda klavye açılınca pencere görünen alana sığar; düğmeler altta kalır.
  const sigdir = () => {
    const v = visualViewport;
    if (!v) return;
    d.style.setProperty('--ek-vh', v.height + 'px');
    d.style.setProperty('--ek-vt', v.offsetTop + 'px');
    d.classList.toggle('klavye', v.height < innerHeight - 80);
    d.classList.toggle('kisa', v.height < 360);
    if (d.contains(document.activeElement)) document.activeElement.scrollIntoView({ block: 'nearest' });
  };

  d.addEventListener('cancel', e => { e.preventDefault(); iste(); });
  // Tarayıcı ikinci Esc'te ya da oyun sayfa değiştirirken pencereyi sormadan kapatabilir: saklanacak bir şey varsa geri açılır.
  d.addEventListener('close', () => { if (bitti || d.open) return; if (sakli()) { d.showModal(); if (!soruyor) iste(); } else kapat(); });
  d.addEventListener('click', e => { if (e.target.closest('[data-kapat]')) iste(); });

  document.body.append(d);
  d.showModal();
  isaretle();
  addEventListener('popstate', geri); addEventListener('beforeunload', cikarken);
  visualViewport?.addEventListener('resize', sigdir); visualViewport?.addEventListener('scroll', sigdir);
  sigdir();

  const ciz = (baslik, html) => {
    d.innerHTML = `<header><h2 id="ekHpBaslik">${baslik}</h2><button type="button" class="ek-hp-x" data-kapat="" aria-label="${T('Kapat', 'Close')}">${ikon('close', 18)}</button></header>${html}`;
  };
  return { d, ciz, kapat };
}

/* ---------- giriş ve kayıt ---------- */

const HATA = {
  giris: ['Kullanıcı adı veya şifre yanlış.', 'Wrong username or password.', 'sifre'],
  sinir: ['Çok fazla deneme oldu. Biraz sonra yeniden dene.', 'Too many attempts. Please try again later.'],
  sunucu: ['Sunucuya ulaşılamadı. İnternetini kontrol et. Misafir olarak oynayabilirsin.', 'Could not reach the server. Check your connection. You can still play as a guest.'],
  fonksiyon: ['Kayıt şu anda kullanılamıyor.', 'Sign-up is not available right now.'],
  adYok: ['Kullanıcı adını yaz.', 'Enter your username.', 'ad'],
  sifreYok: ['Şifreni yaz.', 'Enter your password.', 'sifre'],
  err_username_format: ['Kullanıcı adı 3-20 karakter olmalı: İngilizce harf, rakam ve alt çizgi (_), boşluk olmadan.', 'Username must be 3-20 characters: English letters, digits and underscore (_), no spaces.', 'ad'],
  err_username_taken: ['Bu kullanıcı adı alınmış.', 'That username is taken.', 'ad'],
  err_username_reserved: ['Bu kullanıcı adı ayrılmış. Başka bir ad seç.', 'That username is reserved. Pick another one.', 'ad'],
  err_username_banned: ['Bu kullanıcı adında uygunsuz bir kelime var.', 'This username contains an inappropriate word.', 'ad'],
  err_password_short: ['Şifre en az 6 karakter olmalı.', 'Password must be at least 6 characters.', 'sifre'],
  err_password_long: ['Bu şifre çok uzun.', 'That password is too long.', 'sifre'],
  err_password_match: ['Şifreler aynı değil.', 'Passwords do not match.', 'sifre2'],
  err_registration_closed: ['Yeni kayıtlar şimdilik kapalı.', 'New sign-ups are closed for now.'],
};
HATA.err_rate_limit = HATA.sinir;
const BILINMEYEN = ['Bir şeyler ters gitti. Biraz sonra yeniden dene.', 'Something went wrong. Please try again shortly.'];

function girisPenceresi() {
  let kayit = false, gonderiliyor = false, kod = '';
  const k = kutu({
    kirli: () => !kod && [...k.d.querySelectorAll('input:not([type="checkbox"])')].some(i => i.value !== ''),
    kilit: () => (kod ? T('Önce kurtarma kodunu kaydet, sonra “Kaydettim”e bas.', 'Save your recovery code first, then press “I saved it”.')
      : gonderiliyor && kayit ? T('Hesap açılıyor, biraz bekle.', 'Creating your account, hold on.') : ''),
  });
  // Başka sekmede girildiyse bu pencerenin işi kalmadı.
  pen = { degisti: () => { if (!gonderiliyor && !kod && H.uyeMi()) k.kapat(); } };

  const hatirliyor = (() => { try { return localStorage.getItem('wn_keep') === 'true'; } catch { return false; } })();
  k.ciz('', `<form novalidate>
    <div class="ek-hp-govde">
      <div class="ek-hp-sek" role="group" aria-label="${T('Giriş mi kayıt mı', 'Sign in or sign up')}"><button type="button" data-sek="giris">${T('Giriş', 'Sign in')}</button><button type="button" data-sek="kayit">${T('Kayıt', 'Sign up')}</button></div>
      <p class="ek-soluk" id="ekHpNot"></p>
      <label class="ek-alan">${T('Kullanıcı adı', 'Username')}<input name="ad" maxlength="20" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" aria-describedby="ekHpHata"></label>
      <small class="ek-soluk" data-kayit>${T('3-20 karakter: İngilizce harf, rakam, alt çizgi (_).', '3-20 characters: English letters, digits, underscore (_).')}</small>
      <label class="ek-alan">${T('Şifre', 'Password')}<input name="sifre" type="password" aria-describedby="ekHpHata"></label>
      <label class="ek-alan" data-kayit>${T('Şifre (tekrar)', 'Password again')}<input name="sifre2" type="password" autocomplete="new-password" aria-describedby="ekHpHata"></label>
      <label class="ek-hp-onay"><input type="checkbox" name="hatirla"${hatirliyor ? ' checked' : ''}><span>${T('Beni hatırla', 'Remember me')}<small>${T('İşaretlemezsen 30 dakika işlem yapmayınca çıkış yapılır.', 'If unchecked, you are signed out after 30 idle minutes.')}</small></span></label>
      <a class="ek-hp-bag" data-giris href="${WORDNERD}forgot.html" target="_blank" rel="noopener">${T('Şifremi unuttum', 'I forgot my password')}<small>${T('WordNerd’de, yeni sekmede açılır', 'Opens WordNerd in a new tab')}</small></a>
    </div>
    <div class="ek-hp-alt">
      <p class="ek-hp-hata" id="ekHpHata" role="alert"></p>
      <button type="submit" class="ek-dug ana"></button>
      <button type="button" class="ek-dug" data-kapat="misafir">${T('Misafir olarak devam et', 'Continue as a guest')}</button>
    </div></form>`);
  const d = k.d, f = d.querySelector('form'), { ad, sifre, sifre2, hatirla } = f.elements, gonder = f.querySelector('[type="submit"]'), hata = f.querySelector('.ek-hp-hata');

  const temizle = () => { hata.textContent = ''; for (const i of [ad, sifre, sifre2]) i.removeAttribute('aria-invalid'); };
  const yaz = () => {
    d.querySelector('#ekHpBaslik').textContent = kayit ? T('Hesap aç', 'Create an account') : T('Giriş yap', 'Sign in');
    d.querySelector('#ekHpNot').textContent = kayit
      ? T('E-posta istenmez. Sana bir kurtarma kodu verilir; şifreni unutursan onunla yenilersin.', 'No email needed. You get a recovery code; use it if you forget your password.')
      : T('WordNerd hesabın burada da geçerli. Hesap açmadan da oynayabilirsin.', 'Your WordNerd account works here too. You can also play without one.');
    for (const e of d.querySelectorAll('[data-kayit]')) e.hidden = !kayit;
    for (const e of d.querySelectorAll('[data-giris]')) e.hidden = kayit;
    for (const b of d.querySelectorAll('[data-sek]')) b.setAttribute('aria-pressed', String((b.dataset.sek === 'kayit') === kayit));
    sifre.autocomplete = kayit ? 'new-password' : 'current-password';
    gonder.textContent = gonderiliyor ? (kayit ? T('Hesap açılıyor…', 'Creating…') : T('Giriliyor…', 'Signing in…')) : kayit ? T('Hesap aç', 'Create account') : T('Giriş yap', 'Sign in');
    gonder.disabled = gonderiliyor;
    for (const b of d.querySelectorAll('[data-sek]')) b.disabled = gonderiliyor;
  };
  const soyle = anahtar => {
    const [tr, en, alan] = HATA[anahtar] ?? BILINMEYEN;
    hata.textContent = T(tr, en);
    if (!alan) return;
    const i = f.elements[alan];
    i.setAttribute('aria-invalid', 'true'); i.focus(); i.select();
  };

  d.addEventListener('click', e => { const b = e.target.closest('[data-sek]'); if (!b || gonderiliyor) return; kayit = b.dataset.sek === 'kayit'; if (!kayit) sifre2.value = ''; temizle(); yaz(); });
  f.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); hata.textContent = ''; });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (gonderiliyor) return;
    temizle();
    if (!ad.value.trim()) return soyle('adYok');
    if (!sifre.value) return soyle('sifreYok');
    if (kayit) {
      if (!/^[A-Za-z0-9_]{3,20}$/.test(ad.value.trim())) return soyle('err_username_format');
      if ([...sifre.value].length < 6) return soyle('err_password_short');
      if (sifre.value !== sifre2.value) return soyle('err_password_match');
    }
    gonderiliyor = true; yaz();
    const r = kayit ? await H.kaydol(ad.value.trim(), sifre.value, sifre2.value, hatirla.checked) : await H.gir(ad.value, sifre.value, hatirla.checked);
    gonderiliyor = false;
    if (!d.isConnected) return; // pencere beklerken kapatıldı
    if (r.kod) return kodGoster(r.kod, ad.value.trim(), !r.hata);
    if (r.hata) { yaz(); return soyle(r.hata); }
    k.kapat();
    C.bildir(T(`Hoş geldin, ${esc(r.ben.username)}`, `Welcome, ${esc(r.ben.username)}`));
  });

  function kodGoster(yeni, kimin, girdi) {
    kod = yeni;
    k.ciz(T('Kurtarma kodun', 'Your recovery code'), `<div class="ek-hp-govde">
        <p>${T('Bu kod yalnızca şimdi gösteriliyor. Şifreni unutursan hesabına bununla dönersin. Güvenli bir yere yaz.', 'This code is shown only now. If you forget your password, it is the way back into your account. Write it down somewhere safe.')}</p>
        <output class="ek-hp-kod">${esc(kod)}</output>
        <button type="button" class="ek-dug" data-kopya>${ikon('copy', 18)}${T('Kodu kopyala', 'Copy the code')}</button>
        ${girdi ? '' : `<p class="ek-hp-hata">${T('Hesabın açıldı ama giriş yapılamadı. Kodu kaydettikten sonra “Giriş yap” ile dene.', 'Your account was created but signing in failed. Save the code, then use “Sign in”.')}</p>`}
      </div>
      <div class="ek-hp-alt"><button type="button" class="ek-dug ana" data-kaydettim>${T('Kaydettim', 'I saved it')}</button></div>`);
    d.querySelector('[data-kopya]').addEventListener('click', () => C.kopyala(kod, T('Kod kopyalandı', 'Code copied')));
    d.querySelector('[data-kaydettim]').addEventListener('click', () => {
      kod = '';
      k.kapat();
      if (girdi) C.bildir(T(`Hoş geldin, ${esc(kimin)}`, `Welcome, ${esc(kimin)}`));
    });
    d.querySelector('[data-kopya]').focus();
  }

  yaz();
  // Telefonda klavye kendiliğinden açılmasın: önce pencerenin tamamı görülsün.
  if (matchMedia('(pointer: fine)').matches) ad.focus();
}

/* ---------- girili kullanıcı ---------- */

function hesapPenceresi() {
  const k = kutu(), ben = H.ben();
  pen = { degisti: () => { if (H.ben()?.id !== ben.id) k.kapat(); } };
  k.ciz(esc(ben.username), `<div class="ek-hp-govde">
      <p class="ek-soluk">${T('WordNerd hesabınla girdin. Bu tarayıcıda bütün Nerd oyunlarında girili görünürsün.', 'You are signed in with your WordNerd account, in every Nerd game on this browser.')}</p>
      <a class="ek-hp-bag" href="${WORDNERD}settings.html" target="_blank" rel="noopener">${T('Hesap ayarları', 'Account settings')}<small>${T('WordNerd’de, yeni sekmede açılır', 'Opens WordNerd in a new tab')}</small></a>
    </div>
    <div class="ek-hp-alt"><button type="button" class="ek-dug ana" data-kapat="">${T('Oynamaya devam et', 'Keep playing')}</button><button type="button" class="ek-dug" data-cik>${T('Çıkış yap', 'Sign out')}</button></div>`);
  k.d.querySelector('[data-cik]').addEventListener('click', async () => {
    const evet = await C.sor(T('Çıkış yapılsın mı?', 'Sign out?'), T('WordNerd’den de çıkmış olursun. Bu tarayıcıdaki oyun kayıtların silinmez.', 'You will be signed out of WordNerd too. Your game saves in this browser are kept.'), T('Çıkış yap', 'Sign out'));
    if (!evet) return;
    k.kapat();
    await H.cik();
    C.bildir(T('Çıkış yapıldı. Misafir olarak devam ediyorsun.', 'Signed out. You are playing as a guest.'));
  });
}
