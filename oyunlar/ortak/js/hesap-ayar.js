// Girili oyuncunun hesap penceresi: Profil ve Ayarlar. Portalda, dokuz oyunda aynıdır; WordNerd'e gitmeden her şey burada yapılır.
// Pencerenin kendisi (geri tuşu, yarım form sorusu) hesap-ekran.js'teki kutu()'dur; yalnızca girili oyuncu açınca yüklenir.
import { ikon } from './ikon.js?v=28';
import { OYUNLAR } from './arkadas.js?v=28';
import { PARCA, BASARIM } from './avatar-ad.js?v=28';

const WORDNERD = 'https://emirhan-ozz.github.io/WordNerdRevolution/';
const RENKLI = ['skin', 'hairColor'];
const TUR = { face: ['Yüz', 'Face'], skin: ['Ten', 'Skin'], hair: ['Saç', 'Hair'], hairColor: ['Saç rengi', 'Hair color'], outfit: ['Kıyafet', 'Outfit'],
  hat: ['Şapka', 'Hat'], glasses: ['Gözlük', 'Glasses'], bg: ['Arka plan', 'Background'], frame: ['Çerçeve', 'Frame'] };

export function hesapPenceresi({ C, T, H, kutu, kodCiz, hataYaz, esc, pen }) {
  const ben = () => H.ben(), kim = ben().id, sabit = ben().role !== 'user' || ben().is_demo;
  const ilkSekme = C.oyun === 'housenerd' ? 'profil' : 'ayar';
  let sekme = ilkSekme, sayfa = null, kirli = () => false, gonderiliyor = false, kod = '';
  const k = kutu({
    kirli: () => kirli(),
    kilit: () => (kod ? T('Önce kurtarma kodunu kaydet, sonra “Kaydettim”e bas.', 'Save your recovery code first, then press “I saved it”.')
      : gonderiliyor ? T('İşlemin tamamlanmasını bekle.', 'Please wait for the request to finish.') : ''),
    adim: { var: () => !!sayfa, git: () => ana(sayfa) },
  });
  const d = k.d, bul = s => d.querySelector(s);
  pen({ degisti: () => { if (!gonderiliyor && !kod && ben()?.id !== kim) k.kapat(); } });

  /* ---------- sunucudaki profil ---------- */

  let istekler = null;
  const verileriAl = () => istekler ||= Promise.all([H.rpc('get_profile', {}), H.rpc('hn_profil', { p_ad: null })]).then(([w, n]) => {
    if (w.veri?.ok && n.veri?.ok) return { w: w.veri, n: n.veri };
    istekler = null; // yeniden denenebilsin
    return null;
  });
  const cizici = () => import('./wordnerd-avatar.js?v=28').then(() => window.WN.avatarSVG);
  async function yuzCiz(alan, avatar) {
    if (!alan) return;
    if (avatar && Object.keys(avatar).length) {
      try { const svg = await cizici(); if (alan.isConnected) alan.innerHTML = svg(avatar); return; } catch { /* Nerdy çizilir */ }
    }
    alan.innerHTML = '<span class="nerdy" data-anim="still"></span>';
    window.WN?.nerdy?.(alan.firstElementChild, 'still');
  }

  /* ---------- ilk sayfa: Profil | Ayarlar ---------- */

  const AYAR = [
    ['avatar', 'palet', 'Avatar', 'Avatar'],
    !sabit && ['ad', 'kisi', 'Kullanıcı adı', 'Username'],
    !ben().is_demo && ['sifre', 'anahtar', 'Şifre', 'Password'],
    !ben().is_demo && ['kurtarma', 'can', 'Kurtarma kodu', 'Recovery code'],
    ['cihaz', 'cihaz', 'Diğer cihazlardan çık', 'Sign out other devices'],
    !sabit && ['sil', 'trash', 'Hesabı sil', 'Delete account'],
  ].filter(Boolean);

  function ana(odak) {
    sayfa = null; kirli = () => false;
    k.ciz('@' + esc(ben().username), `<div class="ek-hp-govde ek-hs">
        <div class="ek-hp-sek" role="group" aria-label="${T('Bölüm', 'Section')}"><button type="button" data-bolum="profil">${T('Profil', 'Profile')}</button><button type="button" data-bolum="ayar">${T('Ayarlar', 'Settings')}</button></div>
        <div class="ek-hs-icerik"></div>
      </div>
      <div class="ek-hp-alt"><button type="button" class="ek-dug ana" data-kapat="">${C.oyun === 'housenerd' ? T('Kapat', 'Close') : T('Oynamaya devam et', 'Keep playing')}</button><button type="button" class="ek-dug" data-cik>${T('Çıkış yap', 'Sign out')}</button></div>`);
    bul('[data-cik]').addEventListener('click', cik);
    for (const b of d.querySelectorAll('[data-bolum]')) b.addEventListener('click', () => { sekme = b.dataset.bolum; bolum(); });
    bolum();
    if (odak) (bul(`[data-ayar="${odak}"]`) || bul('.ek-hs-yuz'))?.focus();
  }

  function bolum() {
    for (const b of d.querySelectorAll('[data-bolum]')) b.setAttribute('aria-pressed', String(b.dataset.bolum === sekme));
    const alan = bul('.ek-hs-icerik');
    if (sekme === 'profil') return void profilCiz(alan);
    alan.removeAttribute('aria-busy');
    alan.innerHTML = `<div class="ek-hs-liste">${AYAR.map(([a, i, tr, en]) => `<button type="button" data-ayar="${a}"${a === 'sil' ? ' class="sil"' : ''}>${ikon(i, 20)}<span>${T(tr, en)}</span>${a === 'cihaz' ? '' : ikon('ileri', 16)}</button>`).join('')}</div>`;
    for (const b of alan.querySelectorAll('[data-ayar]')) b.addEventListener('click', () => SAYFA[b.dataset.ayar](b));
  }

  async function profilCiz(alan) {
    alan.innerHTML = `<div class="ek-hs-kim"><button type="button" class="ek-hs-yuz" aria-label="${T('Avatarı düzenle', 'Edit avatar')}"></button><p class="ek-hs-takip"></p></div><div class="ek-hs-oyunlar"></div>`;
    alan.setAttribute('aria-busy', 'true');
    alan.querySelector('.ek-hs-yuz').addEventListener('click', () => avatar());
    void yuzCiz(alan.querySelector('.ek-hs-yuz'), ben().avatar);
    const v = await verileriAl(), oyunlar = alan.querySelector('.ek-hs-oyunlar');
    if (!oyunlar?.isConnected || sekme !== 'profil') return;
    alan.removeAttribute('aria-busy');
    if (!v) {
      oyunlar.innerHTML = `<p>${T('Profil alınamadı.', 'Could not load profile.')}</p><button type="button" class="ek-dug">${T('Yeniden dene', 'Try again')}</button>`;
      oyunlar.querySelector('button').addEventListener('click', () => profilCiz(alan));
      return;
    }
    const sayi = n => Number(n).toLocaleString(T('tr-TR', 'en-GB'));
    const { w, n } = v, cok = (x, bir, iki) => `${sayi(x)} ${Number(x) === 1 ? bir : iki}`;
    alan.querySelector('.ek-hs-takip').innerHTML = `<b>${sayi(w.followers)}</b> ${T('takipçi', Number(w.followers) === 1 ? 'follower' : 'followers')} · <b>${sayi(w.following)}</b> ${T('takip', 'following')}`;
    const satirlar = Object.entries(OYUNLAR).map(([o, ad]) => {
      let not = '';
      if (o === 'wordnerd') {
        not = [Number(w.points) && T(`${sayi(w.points)} puan`, cok(w.points, 'point', 'points')), w.streak?.current > 1 && T(`${sayi(w.streak.current)} gün seri`, `${sayi(w.streak.current)}-day streak`)].filter(Boolean).join(' · ');
      } else {
        const s = (n.oyunlar || []).filter(x => x.oyun === o), adet = s.reduce((t, x) => t + Number(x.adet), 0), galip = s.reduce((t, x) => t + (x.galibiyet ? Number(x.puan) : 0), 0);
        not = [adet && T(`${sayi(adet)} oyun`, cok(adet, 'game', 'games')), galip && T(`${sayi(galip)} galibiyet`, cok(galip, 'win', 'wins'))].filter(Boolean).join(' · ');
      }
      const adres = o === 'wordnerd' ? WORDNERD + 'profile.html' : new URL(`../../${o}/#/profil`, import.meta.url).href;
      return { bos: !not, html: `<li${not ? '' : ' class="bos"'}><a href="${adres}" data-oyun="${o}"><img src="${new URL(`../../../web/assets/img/simge/${o}.svg`, import.meta.url).href}" alt="" width="34" height="34"><b>${ad}</b><small>${not || '–'}</small></a></li>` };
    });
    // Oynananlar önce gelir; kendi içinde apartmandaki sıra korunur.
    oyunlar.innerHTML = `<ul>${satirlar.sort((a, b) => a.bos - b.bos).map(s => s.html).join('')}</ul>`;
    oyunlar.addEventListener('click', e => {
      const a = e.target.closest('a[data-oyun]');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey || a.dataset.oyun === 'wordnerd') return;
      e.preventDefault(); // pencerenin geçmiş kaydı düşsün, sonra gidilsin: oyundan geri dönünce boş adım kalmaz
      k.iste(() => { location.href = a.href; });
    });
  }

  async function cik() {
    const evet = await C.sor(T('Çıkış yapılsın mı?', 'Sign out?'), T('Bütün Nerd oyunlarından çıkmış olursun. Bu tarayıcıdaki oyun kayıtların silinmez.', 'You will be signed out of every Nerd game. Your game saves in this browser are kept.'), T('Çıkış yap', 'Sign out'));
    if (!evet || !d.isConnected || ben()?.id !== kim) return;
    k.kapat();
    await H.cik();
    C.bildir(T('Çıkış yapıldı. Misafir olarak devam ediyorsun.', 'Signed out. You are playing as a guest.'));
  }

  /* ---------- formlar ---------- */

  const alan = (ad, tr, en, ek = '') => `<label class="ek-alan">${T(tr, en)}<input name="${ad}" aria-describedby="ekHpHata" ${ek}></label>`;
  const SIMDIKI = alan('simdiki', 'Şu anki şifre', 'Current password', 'type="password" autocomplete="current-password"');
  // Şifre yöneticisi hangi hesabın şifresi olduğunu bilsin.
  const KIMLIK = () => `<input type="text" name="hesap" autocomplete="username" value="${esc(ben().username)}" hidden>`;

  /** denetle(f) hata adı döner ya da boş; gonder(f) { hata } ya da tamam. sor(): göndermeden önceki onay. */
  function form(ad, baslik, govde, yazi, { denetle, gonder, onay, tamam, tehlike = false }) {
    sayfa = ad;
    k.ciz(baslik, `<form novalidate>${KIMLIK()}<div class="ek-hp-govde">${govde}</div>
      <div class="ek-hp-alt"><p class="ek-hp-hata" id="ekHpHata" role="alert"></p><button type="submit" class="ek-dug ${tehlike ? 'tehlike' : 'ana'}">${yazi}</button></div></form>`);
    const f = bul('form'), girdiler = [...f.querySelectorAll('input:not([hidden])')], dugme = f.querySelector('[type="submit"]');
    kirli = () => f.isConnected && girdiler.some(i => i.value !== '');
    f.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); f.querySelector('.ek-hp-hata').textContent = ''; });
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (gonderiliyor) return;
      for (const i of girdiler) i.removeAttribute('aria-invalid');
      const yanlis = denetle?.(f.elements) || (f.elements.simdiki.value ? '' : 'simdikiYok');
      if (yanlis) return hataYaz(f, yanlis);
      if (onay && !await onay()) return;
      if (!f.isConnected || gonderiliyor) return;
      gonderiliyor = dugme.disabled = true;
      f.setAttribute('aria-busy', 'true');
      const r = await gonder(f.elements);
      gonderiliyor = dugme.disabled = false;
      f.removeAttribute('aria-busy');
      if (r.hata && ben()?.id === kim) return void (f.isConnected && hataYaz(f, r.hata));
      kirli = () => false;
      if (ben()?.id !== kim && !r.silindi) { k.kapat(); return void C.bildir(T('Oturum sona erdi. Yeniden giriş yap.', 'Your session expired. Please sign in again.')); }
      tamam(r);
    });
    if (matchMedia('(pointer: fine)').matches) girdiler[0].focus(); else bul('[data-geri]').focus();
  }

  const SAYFA = {
    avatar: () => avatar(),
    ad: () => form('ad', T('Kullanıcı adı', 'Username'),
      alan('ad', 'Yeni kullanıcı adı', 'New username', `maxlength="20" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="${esc(ben().username)}"`)
      + `<small class="ek-soluk">${T('3-20 karakter: İngilizce harf, rakam, alt çizgi (_).', '3-20 characters: English letters, digits, underscore (_).')}</small>` + SIMDIKI,
      T('Adımı değiştir', 'Change my username'), {
        denetle: e => (!e.ad.value.trim() ? 'adYok' : !/^[A-Za-z0-9_]{3,20}$/.test(e.ad.value.trim()) ? 'err_username_format' : ''),
        gonder: async e => { const r = await H.hesapIslem('username', { username: e.ad.value.trim(), current: e.simdiki.value }); if (!r.hata) await H.profil(); return r; },
        tamam: () => { ana('ad'); C.bildir(T(`Yeni adın: ${esc(ben().username)}`, `Your new username: ${esc(ben().username)}`)); },
      }),
    sifre: () => form('sifre', T('Şifre', 'Password'),
      SIMDIKI + alan('sifre', 'Yeni şifre', 'New password', 'type="password" autocomplete="new-password"') + alan('sifre2', 'Yeni şifre (tekrar)', 'New password again', 'type="password" autocomplete="new-password"'),
      T('Şifremi değiştir', 'Change my password'), {
        denetle: e => (!e.simdiki.value ? 'simdikiYok' : [...e.sifre.value].length < 6 ? 'err_password_short' : e.sifre.value !== e.sifre2.value ? 'err_password_match' : ''),
        async gonder(e) {
          const ad = ben().username, yeni = e.sifre.value;
          const r = await H.hesapIslem('password', { current: e.simdiki.value, password: yeni, password2: e.sifre2.value });
          if (r.hata) return r;
          // Şifre değişince sunucu bütün oturumları kapatır; bu tarayıcı yeni şifreyle yeniden girer.
          const g = await H.gir(ad, yeni);
          if (g.hata) await H.cik();
          return g;
        },
        tamam: () => { ana('sifre'); C.bildir(T('Şifren değişti. Diğer cihazlardan çıkıldı.', 'Your password was changed. Other devices were signed out.')); },
      }),
    kurtarma: () => form('kurtarma', T('Kurtarma kodu', 'Recovery code'), SIMDIKI, T('Yeni kod oluştur', 'Create a new code'), {
      onay: () => C.sor(T('Yeni kurtarma kodu oluşturulsun mu?', 'Create a new recovery code?'), T('Eski kodun hemen geçersiz olur.', 'Your old code stops working at once.'), T('Yeni kod oluştur', 'Create a new code')),
      gonder: async e => { const r = await H.hesapIslem('recovery', { current: e.simdiki.value }); return r.hata || r.veri?.code ? r : { hata: 'sunucu' }; },
      tamam: r => { sayfa = null; kod = r.veri.code; kodCiz(k, kod, () => { kod = ''; ana('kurtarma'); }); },
    }),
    sil: () => form('sil', T('Hesabı sil', 'Delete account'), SIMDIKI, T('Hesabımı sil', 'Delete my account'), {
      tehlike: true,
      onay: () => C.sor(T(`@${ben().username} hesabı silinsin mi?`, `Delete the account @${ben().username}?`), T('Bütün Nerd oyunlarındaki hesap kayıtların, skorların, takiplerin ve avatarın kalıcı olarak silinir. Geri alınamaz.', 'Your account records, scores, follows and avatar in every Nerd game are permanently deleted. This cannot be undone.'), T('Sil', 'Delete')),
      async gonder(e) { const r = await H.hesapIslem('delete', { current: e.simdiki.value }); if (r.hata) return r; await H.cik(); return { silindi: true }; },
      tamam: () => { k.kapat(); C.bildir(T('Hesabın silindi.', 'Your account was deleted.')); },
    }),
    async cihaz(b) {
      if (gonderiliyor || !await C.sor(T('Diğer cihazlardan çıkılsın mı?', 'Sign out other devices?'), T('Bu tarayıcıda girişin açık kalır.', 'You stay signed in on this browser.'), T('Çıkış yaptır', 'Sign out')) || !d.isConnected) return;
      gonderiliyor = b.disabled = true;
      const r = await H.digerCihazlardanCik();
      gonderiliyor = b.disabled = false;
      C.bildir(r.hata ? T('Sunucuya ulaşılamadı. Yeniden dene.', 'Could not reach the server. Please try again.') : T('Diğer cihazlardan çıkıldı.', 'Other devices were signed out.'));
    },
  };

  /* ---------- avatar ---------- */

  async function avatar() {
    sayfa = 'avatar'; kirli = () => false;
    k.ciz('Avatar', `<div class="ek-hp-govde" aria-busy="true"><p>${T('Yükleniyor…', 'Loading…')}</p></div>`);
    bul('[data-geri]').focus();
    const acik = bul('.ek-hp-govde');
    const [v, svg] = await Promise.all([verileriAl(), cizici().catch(() => null)]);
    if (!acik.isConnected) return; // beklerken geri dönüldü
    if (!v || !svg) {
      acik.removeAttribute('aria-busy');
      acik.innerHTML = `<p>${T('Avatar alınamadı.', 'Could not load your avatar.')}</p><button type="button" class="ek-dug">${T('Yeniden dene', 'Try again')}</button>`;
      acik.querySelector('button').addEventListener('click', avatar);
      return;
    }
    const { w } = v, ilk = w.avatar, secim = { ...ilk };
    const acilan = new Set(w.achievements.filter(a => a.unlocked).map(a => a.id));
    const kilitli = need => !!need && !w.unlock_all && !acilan.has(need);
    // Açık olanlar önce gelir. Unvan ve WordNerd kapağı burada seçilmez; kayıtta olduğu gibi kalır.
    const parcalar = t => w.items.filter(i => i[0] === t).sort((a, b) => kilitli(a[2]) - kilitli(b[2]));
    const ad = (t, i) => { const a = PARCA[`${t}_${i}`]; return a ? T(...a) : i; };
    let tur = 'face';
    k.ciz('Avatar', `<div class="ek-hs-onizleme"><span class="ek-hs-yuz buyuk"></span><button type="button" class="ek-dug yuv" data-zar aria-label="${T('Rastgele', 'Random')}" title="${T('Rastgele', 'Random')}">${ikon('zar', 20)}</button></div>
      <div class="ek-hs-turler" role="group" aria-label="${T('Avatar parçaları', 'Avatar parts')}">${Object.entries(TUR).filter(([t]) => parcalar(t).length).map(([t, a]) => `<button type="button" data-tur="${t}">${T(...a)}</button>`).join('')}</div>
      <div class="ek-hp-govde"><div class="ek-hs-parca"></div></div>
      <div class="ek-hp-alt"><p class="ek-hs-not" role="status"></p><p class="ek-hp-hata" role="alert"></p><button type="button" class="ek-dug ana" data-kaydet>${T('Kaydet', 'Save')}</button></div>`);
    const kaydet = bul('[data-kaydet]'), not = bul('.ek-hs-not');
    kirli = () => kaydet.isConnected && Object.keys(TUR).some(t => secim[t] !== ilk[t]);
    const goster = () => {
      bul('.ek-hs-yuz').innerHTML = svg(secim);
      kaydet.disabled = !kirli();
      for (const b of d.querySelectorAll('[data-parca]')) b.setAttribute('aria-pressed', String(secim[tur] === b.dataset.parca));
    };
    const turCiz = () => {
      for (const b of d.querySelectorAll('[data-tur]')) b.setAttribute('aria-pressed', String(b.dataset.tur === tur));
      not.textContent = '';
      bul('.ek-hs-parca').className = 'ek-hs-parca' + (RENKLI.includes(tur) ? ' renk' : '');
      bul('.ek-hs-parca').innerHTML = parcalar(tur).map(([t, i, need]) => {
        const kapali = kilitli(need), yazi = esc(ad(t, i));
        const ic = RENKLI.includes(t) ? `<i style="background:${window.WN.avatarSwatch(t, i)}"></i>` : t === 'bg' ? window.WN.avatarPart('bg', i) : svg({ ...secim, ...(t === 'frame' ? {} : { frame: 'none' }), [t]: i });
        return `<button type="button" data-parca="${esc(i)}"${kapali ? ` data-kilit="${esc(need)}"` : ''} aria-label="${yazi}${kapali ? T(', kilitli', ', locked') : ''}" title="${yazi}"><span aria-hidden="true">${ic}</span>${kapali ? `<em>${ikon('kilit', 14)}</em>` : ''}</button>`;
      }).join('');
      bul('.ek-hs-parca').closest('.ek-hp-govde').scrollTop = 0;
      goster();
    };
    bul('.ek-hs-turler').addEventListener('click', e => { const b = e.target.closest('[data-tur]'); if (!b || gonderiliyor) return; tur = b.dataset.tur; turCiz(); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
    bul('.ek-hs-parca').addEventListener('click', e => {
      const b = e.target.closest('[data-parca]');
      if (!b || gonderiliyor) return;
      const a = b.dataset.kilit && BASARIM[b.dataset.kilit];
      not.textContent = a ? 'WordNerd: ' + T(...a) : '';
      if (b.dataset.kilit) return;
      secim[tur] = b.dataset.parca;
      goster();
    });
    bul('[data-zar]').addEventListener('click', () => {
      if (gonderiliyor) return;
      for (const t of Object.keys(TUR)) { const l = parcalar(t).filter(i => !kilitli(i[2])); if (l.length) secim[t] = l[Math.floor(Math.random() * l.length)][1]; }
      turCiz();
    });
    kaydet.addEventListener('click', async () => {
      if (gonderiliyor || !kirli()) return;
      const hata = bul('.ek-hp-hata');
      hata.textContent = '';
      gonderiliyor = kaydet.disabled = true;
      const r = await H.rpc('save_avatar', { avatar: secim });
      if (r.veri?.ok) await H.profil();
      gonderiliyor = kaydet.disabled = false;
      if (!kaydet.isConnected) return;
      if (!r.veri?.ok) { hata.textContent = r.veri?.error === 'err_rate_limit' ? T('Çok fazla deneme oldu. Biraz sonra yeniden dene.', 'Too many attempts. Please try again later.') : T('Avatar kaydedilemedi. Yeniden dene.', 'Could not save your avatar. Please try again.'); return; }
      istekler = null;
      ana('avatar');
      C.bildir(T('Yeni avatarın hazır.', 'Your new avatar is ready.'));
    });
    turCiz();
  }

  ana();
  k.goster();
}
