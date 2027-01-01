// Pencere oyunlarınkini değil kendi <dialog>'unu kullanır: yarım formu ve gösterilen kurtarma kodunu Esc, geri tuşu ya da oyunun
// "bütün pencereleri kapat"ı sormadan kapatmasın.
import { ikon } from './ikon.js?v=34';
import { EV } from './ev.js?v=34';

const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

let C, T, H, pen, sonra = null; // sonra: giriş yapılınca açılacak pencere

export function hesapAc(c, hesap) {
  if (pen) return;
  C = c; T = c.T; H = hesap; sonra = null;
  if (!H.uyeMi()) return girisPenceresi();
  import('./hesap-ayar.js?v=34').then(m => { if (!pen && H.uyeMi()) m.hesapPenceresi({ C, T, H, kutu, kodCiz, hataYaz, esc, skinlereGit, pen: p => { pen = p; } }); },
    () => C.bildir(T('Hesap penceresi yüklenemedi. Bağlantını kontrol et.', 'The account window could not load. Check your connection.')));
}

/** Skin düzenleyicisi (yalnız NerdHouse ana sayfasında). Misafir önce giriş yapar. */
export function skinAc(c, hesap) {
  if (pen) return;
  C = c; T = c.T; H = hesap; sonra = null;
  if (!H.uyeMi()) { sonra = () => skinAc(c, hesap); return girisPenceresi(); }
  import('./skin-ekran.js?v=34').then(m => { if (!pen && H.uyeMi()) m.skinPenceresi({ C, T, H, kutu, esc, pen: p => { pen = p; } }); },
    () => C.bildir(T('Skinler yüklenemedi. Bağlantını kontrol et.', 'Skins could not load. Check your connection.')));
}
const skinlereGit = () => { if (C.oyun === 'housenerd') skinAc(C, H); else { C.giderken?.(); location.href = EV + '#skinler'; } };

/* ---------- pencere ---------- */

/** kirli(): yazılmış ama gönderilmemiş bir şey var mı. kilit(): doluysa kapanmaz, dönen yazı gösterilir.
 * adim: pencerenin iç sayfası varken Esc ve geri tuşu pencereyi kapatmaz, bir önceki sayfaya döner. */
function kutu({ kirli = () => false, kilit = () => '', adim = null, uyari = T('Yazdıkların silinecek.', 'What you typed will be lost.') } = {}) {
  const d = document.createElement('dialog');
  d.lang = T('tr', 'en');
  d.className = 'ek-hp';
  d.setAttribute('aria-labelledby', 'ekHpBaslik');
  let bitti = false, soruyor = false;
  const eskiOdak = document.activeElement;
  const dinlemeBitir = H.degisince(() => pen?.degisti());
  const sakli = () => kirli() || !!kilit();

  function kapat() {
    if (bitti) return;
    bitti = true; pen = null;
    removeEventListener('popstate', geri); removeEventListener('beforeunload', cikarken);
    visualViewport?.removeEventListener('resize', sigdir); visualViewport?.removeEventListener('scroll', sigdir);
    if (d.open) d.close();
    d.remove();
    if (history.state?.ekHesap) history.back();
    dinlemeBitir();
    // Menü yeniden çizilmiş olabilir: odak gövdede kalmasın.
    if (document.activeElement === document.body && (!eskiOdak?.isConnected || eskiOdak === document.body)) document.querySelector('.ek-hesap')?.focus({ preventScroll: true });
  }
  async function iste(sonra, geriDon = false) {
    if (bitti || soruyor) return;
    if (kilit()) return void C.bildir(kilit());
    if (kirli()) {
      soruyor = true;
      const evet = await C.sor(T('Kaydetmeden çıkılsın mı?', 'Leave without saving?'), uyari, T('Çık', 'Leave'));
      soruyor = false;
      if (!evet || bitti) return;
    }
    if (geriDon && adim?.var()) return void adim.git();
    const geriGidecek = !!history.state?.ekHesap;
    if (sonra && geriGidecek) addEventListener('popstate', sonra, { once: true });
    kapat();
    if (sonra && !geriGidecek) sonra();
  }

  // Geri tuşu: açılışta aynı adrese bir kayıt eklenir, geri basılınca yalnızca o düşer ve oyun sayfa değiştirmez.
  const isaretle = () => history.pushState({ ...history.state, ekHesap: 1 }, '');
  const geri = () => { if (bitti || history.state?.ekHesap) return; if (sakli() || adim?.var()) { isaretle(); iste(null, true); } else kapat(); };
  const cikarken = e => { if (sakli()) { e.preventDefault(); e.returnValue = ''; } };
  // Telefonda klavye açılınca pencere görünen alana sığar; düğmeler altta kalır.
  const sigdir = () => {
    const v = visualViewport;
    if (!v) return;
    d.style.setProperty('--ek-vh', v.height + 'px');
    d.style.setProperty('--ek-vt', v.offsetTop + 'px');
    d.classList.toggle('klavye', v.height < innerHeight - 80);
    d.classList.toggle('kisa', v.height < 440);
    if (d.contains(document.activeElement)) document.activeElement.scrollIntoView({ block: 'nearest' });
  };

  d.addEventListener('cancel', e => { e.preventDefault(); iste(null, true); });
  // Tarayıcı ikinci Esc'te ya da oyun sayfa değiştirirken pencereyi sormadan kapatabilir: saklanacak bir şey varsa geri açılır.
  d.addEventListener('close', () => { if (bitti || d.open) return; if (sakli()) { d.showModal(); if (!soruyor) iste(); } else kapat(); });
  d.addEventListener('click', e => { if (e.target.closest('[data-kapat]')) iste(); else if (e.target.closest('[data-geri]')) iste(null, true); });

  // Ekran okuyucu ilk duyuruda başlığı ve odaklanan alanı bulabilsin.
  const goster = () => {
    document.body.append(d);
    d.showModal();
    isaretle();
    addEventListener('popstate', geri); addEventListener('beforeunload', cikarken);
    visualViewport?.addEventListener('resize', sigdir); visualViewport?.addEventListener('scroll', sigdir);
    sigdir();
  };

  const ciz = (baslik, html) => {
    d.innerHTML = `<header>${adim?.var() ? `<button type="button" class="ek-hp-x" data-geri aria-label="${T('Geri', 'Back')}">${ikon('geri', 18)}</button>` : ''}<h2 id="ekHpBaslik">${baslik}</h2><button type="button" class="ek-hp-x" data-kapat="" aria-label="${T('Kapat', 'Close')}">${ikon('close', 18)}</button></header>${html}`;
  };
  return { d, ciz, goster, kapat, iste };
}

/** Kurtarma kodu sayfası; giriş, "şifremi unuttum" ve ayarlar aynısını gösterir. bitti(): kullanıcı "Kaydettim" dedi. */
function kodCiz(k, kod, bitti, not = '') {
  k.ciz(T('Kurtarma kodun', 'Your recovery code'), `<div class="ek-hp-govde">
      <p>${T('Bu kod yalnızca şimdi gösteriliyor. Şifreni unutursan hesabına bununla dönersin. Güvenli bir yere yaz.', 'This code is shown only now. If you forget your password, it is the way back into your account. Write it down somewhere safe.')}</p>
      <output class="ek-hp-kod" tabindex="-1" aria-labelledby="ekHpBaslik">${esc(kod)}</output>
      <button type="button" class="ek-dug" data-kopya>${ikon('copy', 18)}${T('Kodu kopyala', 'Copy the code')}</button>
      ${not ? `<p class="ek-hp-hata">${not}</p>` : ''}
    </div>
    <div class="ek-hp-alt"><button type="button" class="ek-dug ana" data-kaydettim>${T('Kaydettim', 'I saved it')}</button></div>`);
  k.d.querySelector('[data-kopya]').addEventListener('click', () => C.kopyala(kod, T('Kod kopyalandı', 'Code copied')));
  k.d.querySelector('[data-kaydettim]').addEventListener('click', bitti);
  k.d.querySelector('.ek-hp-kod').focus();
}
const KOD_KILIT = () => T('Önce kurtarma kodunu kaydet, sonra “Kaydettim”e bas.', 'Save your recovery code first, then press “I saved it”.');
const BEKLE = () => T('İşlemin tamamlanmasını bekle.', 'Please wait for the request to finish.');

/* ---------- giriş ve kayıt ---------- */

const HATA = {
  giris: ['Kullanıcı adı veya şifre yanlış.', 'Wrong username or password.', 'sifre'],
  sinir: ['Çok fazla deneme oldu. Biraz sonra yeniden dene.', 'Too many attempts. Please try again later.'],
  sunucu: ['Sunucuya ulaşılamadı. İnternetini kontrol et. Misafir olarak oynayabilirsin.', 'Could not reach the server. Check your connection. You can still play as a guest.'],
  fonksiyon: ['Kayıt şu anda kullanılamıyor.', 'Sign-up is not available right now.'],
  oturum: ['Oturum sona erdi. Yeniden giriş yap.', 'Your session expired. Please sign in again.'],
  yetki: ['Bu işlem için iznin yok.', 'You do not have permission for this action.'],
  adYok: ['Kullanıcı adını yaz.', 'Enter your username.', 'ad'],
  sifreYok: ['Şifreni yaz.', 'Enter your password.', 'sifre'],
  err_username_format: ['Kullanıcı adı 3-20 karakter olmalı: İngilizce harf, rakam ve alt çizgi (_), boşluk olmadan.', 'Username must be 3-20 characters: English letters, digits and underscore (_), no spaces.', 'ad'],
  err_username_taken: ['Bu kullanıcı adı alınmış.', 'That username is taken.', 'ad'],
  err_username_reserved: ['Bu kullanıcı adı ayrılmış. Başka bir ad seç.', 'That username is reserved. Pick another one.', 'ad'],
  err_username_banned: ['Bu kullanıcı adında uygunsuz bir kelime var.', 'This username contains an inappropriate word.', 'ad'],
  err_password_short: ['Şifre en az 6 karakter olmalı.', 'Password must be at least 6 characters.', 'sifre'],
  err_password_long: ['Bu şifre çok uzun.', 'That password is too long.', 'sifre'],
  err_password_match: ['Şifreler aynı değil.', 'Passwords do not match.', 'sifre2'],
  simdikiYok: ['Şu anki şifreni yaz.', 'Enter your current password.', 'simdiki'],
  kodYok: ['Kurtarma kodunu yaz.', 'Enter your recovery code.', 'kod'],
  err_current_password: ['Şu anki şifre yanlış.', 'The current password is wrong.', 'simdiki'],
  err_username_same: ['Bu zaten senin adın.', 'That is already your username.', 'ad'],
  err_fixed_rename: ['Bu hesabın adı değiştirilemez.', 'This account cannot be renamed.'],
  err_demo_fixed: ['Demo hesabı değiştirilemez.', 'The demo account cannot be changed.'],
  err_reset_invalid: ['Kullanıcı adı ya da kurtarma kodu yanlış.', 'Wrong username or recovery code.', 'kod'],
  err_registration_closed: ['Yeni kayıtlar şimdilik kapalı.', 'New sign-ups are closed for now.'],
};
HATA.err_rate_limit = HATA.err_reset_limit = HATA.sinir;
const BILINMEYEN = ['Bir şeyler ters gitti. Biraz sonra yeniden dene.', 'Something went wrong. Please try again shortly.'];

/** Hatayı formun altına yazar, ilgili alanı seçer. */
function hataYaz(f, anahtar) {
  const [tr, en, alan] = Object.hasOwn(HATA, anahtar) ? HATA[anahtar] : BILINMEYEN, i = alan && f.elements[alan];
  f.querySelector('.ek-hp-hata').textContent = T(tr, en);
  if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); i.select(); }
}

function girisPenceresi(ilkAd = '') {
  let kayit = false, gonderiliyor = false, kod = '', birak = false;
  const kirli = () => !kod && !birak && (hatirla.checked !== hatirliyor || [ad, sifre, sifre2].some(i => i.value !== ''));
  const k = kutu({
    kirli,
    kilit: () => (kod ? KOD_KILIT() : gonderiliyor ? BEKLE() : ''),
  });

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
      <button type="button" class="ek-hp-bag" data-giris data-unuttum>${T('Şifremi unuttum', 'I forgot my password')}</button>
      ${C.oyun !== 'housenerd' && !/^#\/profil\/?$/.test(location.hash) ? `<button type="button" class="ek-dug" data-profilim>${T('Tarayıcıdaki profilim', 'My browser profile')}</button>` : ''}
    </div>
    <div class="ek-hp-alt">
      <p class="ek-hp-hata" id="ekHpHata" role="alert"></p>
      <button type="submit" class="ek-dug ana"></button>
      <button type="button" class="ek-dug" data-kapat="misafir">${T('Misafir olarak devam et', 'Continue as a guest')}</button>
    </div></form>`);
  const d = k.d, f = d.querySelector('form'), { ad, sifre, sifre2, hatirla } = f.elements, gonder = f.querySelector('[type="submit"]'), hata = f.querySelector('.ek-hp-hata');
  d.querySelector('[data-unuttum]').addEventListener('click', () => { if (gonderiliyor) return; birak = true; k.iste(() => unuttumPenceresi(ad.value.trim())); });
  d.querySelector('[data-profilim]')?.addEventListener('click', () => k.iste(() => { location.hash = '#/profil'; }));

  const temizle = () => { hata.textContent = ''; for (const i of [ad, sifre, sifre2]) i.removeAttribute('aria-invalid'); };
  const yaz = () => {
    d.querySelector('#ekHpBaslik').textContent = kayit ? T('Hesap aç', 'Create an account') : T('Giriş yap', 'Sign in');
    d.querySelector('#ekHpNot').textContent = kayit
      ? T('E-posta yok, kurtarma kodu var.', 'No email, just a recovery code.')
      : '';
    for (const e of d.querySelectorAll('[data-kayit]')) e.hidden = !kayit;
    sifre2.disabled = !kayit;
    for (const i of [ad, sifre, sifre2]) { i.required = !i.disabled; i.readOnly = gonderiliyor; }
    hatirla.disabled = gonderiliyor;
    f.setAttribute('aria-busy', String(gonderiliyor));
    for (const e of d.querySelectorAll('[data-giris]')) e.hidden = kayit;
    for (const b of d.querySelectorAll('[data-sek]')) b.setAttribute('aria-pressed', String((b.dataset.sek === 'kayit') === kayit));
    sifre.autocomplete = kayit ? 'new-password' : 'current-password';
    gonder.textContent = gonderiliyor ? (kayit ? T('Hesap açılıyor…', 'Creating…') : T('Giriliyor…', 'Signing in…')) : kayit ? T('Hesap aç', 'Create account') : T('Giriş yap', 'Sign in');
    gonder.disabled = gonderiliyor || H.uyeMi();
    for (const b of d.querySelectorAll('[data-sek]')) b.disabled = gonderiliyor;
  };
  const soyle = anahtar => hataYaz(f, anahtar);

  // Başka sekmede giriş, burada yarım kalan formu veya kurtarma kodunu silmesin.
  pen = { degisti: () => {
    if (gonderiliyor || kod) return;
    if (H.uyeMi() && !kirli()) return k.kapat();
    yaz();
    hata.textContent = H.uyeMi() ? T('Başka bir sekmede giriş yaptın. Bu formu kapatabilirsin.', 'You signed in on another tab. You can close this form.') : '';
    f.querySelector('[data-kapat="misafir"]').textContent = H.uyeMi() ? T('Kapat', 'Close') : T('Misafir olarak devam et', 'Continue as a guest');
  } };
  d.addEventListener('click', e => { const b = e.target.closest('[data-sek]'); if (!b || gonderiliyor) return; kayit = b.dataset.sek === 'kayit'; temizle(); yaz(); });
  f.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); hata.textContent = ''; });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (gonderiliyor || H.uyeMi()) return;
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
    if (r.kod) return kodGoster(r.kod, ad.value.trim(), !!r.ben);
    if (r.hata || !r.ben) { yaz(); return soyle(r.hata || 'oturum'); }
    birak = true; k.iste(sonra);
    C.bildir(T(`Hoş geldin, ${esc(r.ben.username)}`, `Welcome, ${esc(r.ben.username)}`));
  });

  function kodGoster(yeni, kimin, girdi) {
    kod = yeni;
    sifre.value = sifre2.value = '';
    kodCiz(k, kod, () => {
      kod = '';
      birak = true; k.iste(girdi ? sonra : null);
      if (girdi) C.bildir(T(`Hoş geldin, ${esc(kimin)}`, `Welcome, ${esc(kimin)}`));
    }, girdi ? '' : T('Hesabın açıldı ama giriş yapılamadı. Kodu kaydettikten sonra “Giriş yap” ile dene.', 'Your account was created but signing in failed. Save the code, then use “Sign in”.'));
  }

  yaz();
  // Telefonda klavye kendiliğinden açılmasın: önce pencerenin tamamı görülsün.
  if (matchMedia('(pointer: fine)').matches) ad.autofocus = true;
  k.goster();
  if (ilkAd) ad.value = ilkAd;
}

/* ---------- şifremi unuttum ---------- */

function unuttumPenceresi(ilkAd) {
  let gonderiliyor = false, yeniKod = '', birak = false;
  const alanlar = () => ['ad', 'kod', 'sifre', 'sifre2'].map(a => f.elements[a]);
  const kirli = () => !yeniKod && !birak && alanlar().some(i => i.value !== i.defaultValue);
  const girise = () => { birak = true; k.iste(() => girisPenceresi(f.elements.ad.value.trim())); };
  const k = kutu({ kirli, kilit: () => (yeniKod ? KOD_KILIT() : gonderiliyor ? BEKLE() : '') });
  pen = { degisti: () => { if (!gonderiliyor && !yeniKod && H.uyeMi() && !kirli()) k.kapat(); } };
  k.ciz(T('Şifremi unuttum', 'I forgot my password'), `<form novalidate>
    <div class="ek-hp-govde">
      <label class="ek-alan">${T('Kullanıcı adı', 'Username')}<input name="ad" maxlength="20" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" value="${esc(ilkAd)}" aria-describedby="ekHpHata"></label>
      <label class="ek-alan">${T('Kurtarma kodu', 'Recovery code')}<input name="kod" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX" aria-describedby="ekHpHata"></label>
      <label class="ek-alan">${T('Yeni şifre', 'New password')}<input name="sifre" type="password" autocomplete="new-password" aria-describedby="ekHpHata"></label>
      <label class="ek-alan">${T('Yeni şifre (tekrar)', 'New password again')}<input name="sifre2" type="password" autocomplete="new-password" aria-describedby="ekHpHata"></label>
    </div>
    <div class="ek-hp-alt">
      <p class="ek-hp-hata" id="ekHpHata" role="alert"></p>
      <button type="submit" class="ek-dug ana">${T('Şifremi yenile', 'Reset my password')}</button>
      <button type="button" class="ek-dug" data-girise>${T('Girişe dön', 'Back to sign in')}</button>
    </div></form>`);
  const f = k.d.querySelector('form'), gonder = f.querySelector('[type="submit"]');
  f.querySelector('[data-girise]').addEventListener('click', () => { if (gonderiliyor) return void C.bildir(BEKLE()); girise(); });
  f.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); f.querySelector('.ek-hp-hata').textContent = ''; });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (gonderiliyor) return;
    const [ad, kod, sifre, sifre2] = alanlar().map(i => i.value);
    if (!ad.trim()) return hataYaz(f, 'adYok');
    if (!kod.trim()) return hataYaz(f, 'kodYok');
    if ([...sifre].length < 6) return hataYaz(f, 'err_password_short');
    if (sifre !== sifre2) return hataYaz(f, 'err_password_match');
    gonderiliyor = gonder.disabled = true;
    const r = await H.sifreKurtar(ad.trim(), kod.trim(), sifre, sifre2);
    const g = r.kod ? await H.gir(ad.trim(), sifre) : null;
    gonderiliyor = gonder.disabled = false;
    if (!k.d.isConnected) return;
    if (!r.kod) return hataYaz(f, r.hata);
    yeniKod = r.kod;
    kodCiz(k, yeniKod, () => { yeniKod = ''; birak = true; k.iste(g.ben ? sonra : null); if (g.ben) C.bildir(T(`Hoş geldin, ${esc(g.ben.username)}`, `Welcome, ${esc(g.ben.username)}`)); },
      g.ben ? '' : T('Şifren yenilendi ama giriş yapılamadı. Kodu kaydettikten sonra “Giriş yap” ile dene.', 'Your password was reset but signing in failed. Save the code, then use “Sign in”.'));
  });
  k.goster();
}
