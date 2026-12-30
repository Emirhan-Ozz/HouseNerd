// NerdHouse yönetim paneli. Düğmesi yalnız yöneticide görünür; yetkiyi sunucu denetler (admin_* işlevleri yönetici olmayana err_forbidden döner).
// Hepsi WordNerd'ün yönetici işlevlerini kullanır: üyeler admin_users, admin_user_delete; kelimeler admin_words, admin_word_save, admin_word_remove;
// sözlük admin_dictionary, admin_dictionary_review; skorlar admin_scores, admin_score_delete; yedekler admin_backups, admin_backup_now, admin_backup_get.
// Bağlantısı: web/#yonetim, web/#yonetim/skorlar. WordNerd'deki eski admin.html buraya yollar.
import { pencereKur } from '../../../oyunlar/ortak/js/pencere.js?v=31';

const en = document.documentElement.lang === 'en';
const T = (tr, e) => (en ? e : tr);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dugme = document.getElementById('yonetim');
let acik = null;
const { pencere, sor, bildir } = pencereKur(T);
const tarih = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString(en ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }); };
const saat = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString(en ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
const boyut = b => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
const sayi = n => Number(n || 0).toLocaleString(en ? 'en-GB' : 'tr-TR');
const buyuk = (kelime, d) => String(kelime).toLocaleUpperCase(d === 'tr' ? 'tr-TR' : 'en-US');

/* ---------- düğme: tarayıcıdaki oturum yöneticiyse görünür ---------- */

function yonetici() {
  try { const m = JSON.parse(localStorage.getItem('wn_me')); return !!localStorage.getItem('wn_auth') && m?.role === 'admin'; } catch { return false; }
}
const tazele = () => { const y = yonetici(); dugme.hidden = !y; const yol = y && location.hash.match(/^#yonetim(?:\/(\w+))?$/); if (yol && !acik) ac(yol[1]); };
queueMicrotask(tazele);
addEventListener('storage', tazele);
addEventListener('hashchange', tazele);
addEventListener('pageshow', tazele);
document.addEventListener('visibilitychange', tazele);
setInterval(tazele, 2000); // aynı sekmede giriş ve çıkış depo olayı üretmez

/* ---------- sunucu ---------- */

let H = null;
const HATA = {
  err_forbidden: T('Bu hesap yönetici değil.', 'This account is not an admin.'),
  err_not_found: T('Kayıt bulunamadı. Liste yenilendi.', 'Not found. The list was refreshed.'),
  err_self_delete: T('Kendi hesabını buradan silemezsin.', 'You cannot delete your own account here.'),
  err_admin_fixed: T('Yönetici hesabı silinemez.', 'An admin account cannot be deleted.'),
  err_demo_fixed: T('Demo hesabı silinemez.', 'The demo account cannot be deleted.'),
  err_bad_request: T('Bu istek geçersiz.', 'That request is not valid.'),
  err_word_format: T('Kelime beş harfli olmalı ve yalnız o dilin harflerini içermeli.', 'The word needs five letters of that language.'),
  err_banned_word: T('Bu kelime kullanılamaz.', 'This word is not allowed.'),
  err_word_exists: T('Bu kelime zaten listede.', 'That word is already in the list.'),
  err_last_word: T('Listede en az bir kelime kalmalı.', 'At least one word must remain.'),
  oturum: T('Oturumun kapanmış. Yeniden giriş yap.', 'You are signed out. Sign in again.'),
  yetki: T('Bu hesap yönetici değil.', 'This account is not an admin.'),
  sinir: T('Çok sık denendi. Biraz bekle.', 'Too many tries. Wait a moment.'),
};
const GENEL = T('Sunucuya ulaşılamadı. Bağlantını kontrol edip yeniden dene.', 'Could not reach the server. Check your connection and try again.');
/** { veri } ya da { hata: okunur yazı } */
async function cagir(ad, args) {
  try {
    H ||= await import('../../../oyunlar/ortak/js/hesap.js?v=31');
    const r = await H.rpc(ad, args);
    if (r.hata) return { hata: HATA[r.hata] || GENEL };
    if (!r.veri?.ok) return { hata: HATA[r.veri?.error] || GENEL };
    return { veri: r.veri };
  } catch { return { hata: GENEL }; }
}

/* ---------- çizimler ---------- */

const RENK = ['#63bf5e', '#8b5cf6', '#f0525a', '#3b8df0', '#f59a23', '#ec5fa5', '#1fae9b', '#d9a400'];
const renk = ad => RENK[[...ad].reduce((t, c) => (t * 31 + c.codePointAt(0)) >>> 0, 7) % RENK.length];
/** Üyenin Nerd yüzü: rengi adından gelir, yönetici çatı şapkası takar */
const yuz = (ad, { capa = false, r = renk(ad) } = {}) => `<svg class="yn-yuz" viewBox="2 2 44 44" aria-hidden="true"><rect x="7" y="${capa ? 14 : 8}" width="34" height="${capa ? 31 : 36}" rx="11" fill="${r}"/><rect x="11" y="${capa ? 17 : 11}" width="13" height="4" rx="2" fill="#fff" opacity=".4"/>
  <g fill="#fff" stroke="#22161f" stroke-width="2.600"><circle cx="17" cy="27" r="6.500"/><circle cx="31" cy="27" r="6.500"/></g><path d="M23.500 26h1" stroke="#22161f" stroke-width="2.600" stroke-linecap="round"/><circle cx="18" cy="27.500" r="2.600" fill="#22161f"/><circle cx="30" cy="27.500" r="2.600" fill="#22161f"/><path d="M19 37q5 5 10 0z" fill="#7a1626"/>
  ${capa ? '<path d="M13 3h22l9 13H4z" fill="#d8323f"/><path d="M3 15h42v4H3z" fill="#fff1dc"/><path d="M20 15V9l4-3 4 3v6z" fill="#ffcf3d"/>' : ''}</svg>`;
const COP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10.500 11v5.500M13.500 11v5.500"/></svg>';
const INDIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/></svg>';
const BUYUTEC = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/></svg>';
const KASA = '<svg class="yn-kasa" viewBox="0 0 120 112" aria-hidden="true"><path d="M20 98h18v10H20zM82 98h18v10H82z" fill="#1b1830"/><rect x="6" y="6" width="108" height="96" rx="14" fill="#3d3a7c"/><rect x="15" y="15" width="90" height="78" rx="8" fill="#524fa0"/><path d="M15 23a8 8 0 0 1 8-8h74a8 8 0 0 1 8 8v3H15z" fill="#6b68bd"/><circle cx="54" cy="54" r="23" fill="#2c2a66"/><g class="yn-cark"><circle cx="54" cy="54" r="17" fill="#ffcf3d"/><path d="M54 33v42M33 54h42" stroke="#a87322" stroke-width="5" stroke-linecap="round"/><circle cx="54" cy="54" r="7" fill="#fff1dc"/></g><path d="M91 41v26" stroke="#ffcf3d" stroke-width="7" stroke-linecap="round"/></svg>';

const rtf = new Intl.RelativeTimeFormat(en ? 'en' : 'tr', { numeric: 'auto' });
const once = t => {
  const s = (new Date(t) - Date.now()) / 1000, a = Math.abs(s);
  if (isNaN(s)) return '';
  if (a < 60) return T('az önce', 'just now');
  for (const [ad, b] of [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]]) if (a >= b) return rtf.format(Math.round(s / b), ad);
  return '';
};

/* ---------- pencere ---------- */

// Kat numarası, ad: solda asansör panosunun düğmeleri
const SEKMELER = [['ozet', T('Özet', 'Overview')], ['uyeler', T('Üyeler', 'Members')], ['kelimeler', T('Kelimeler', 'Words')], ['sozluk', T('Sözlük', 'Dictionary')], ['skorlar', T('Skorlar', 'Scores')], ['yedekler', T('Yedekler', 'Backups')]];
const SIRALAR = [['yeni', T('En yeni', 'Newest')], ['oyun', T('Çok oynayan', 'Most played')], ['ad', T('A’dan Z’ye', 'A to Z')]];
const MOD = { daily: T('Günlük', 'Daily'), unlimited: T('Sınırsız', 'Unlimited'), timed: T('Zamanlı', 'Timed') };
const PROFIL = new URL('../../../../WordNerdRevolution/profile.html?u=', import.meta.url).href;

function ac(ilk) {
  if (acik) return;
  const p = pencere(`
    <aside class="yn-pano">
      <h2>${T('Yönetim', 'Admin')}</h2>
      <p class="yn-ekran" aria-hidden="true"></p>
      <div class="yn-sek" role="tablist" aria-label="${T('Bölümler', 'Sections')}">${SEKMELER.map(([k, ad], i) => `<button type="button" role="tab" id="yn-s-${k}" data-sekme="${k}" aria-selected="${!i}" aria-controls="yn-govde" tabindex="${i ? -1 : 0}"><i aria-hidden="true">${SEKMELER.length - i}</i><span>${ad}</span></button>`).join('')}</div>
      <div class="yn-bekci">${yuz('', { capa: true, r: '#63bf5e' })}</div>
    </aside>
    <div class="yn-govde" id="yn-govde" role="tabpanel" tabindex="0"></div>`, { sinif: 'yn', ad: T('Yönetim paneli', 'Admin panel') });
  const d = p.d, govde = d.querySelector('.yn-govde'), ekran = d.querySelector('.yn-ekran');
  const durum = { sekme: 'ozet', uyeler: null, yedekler: null, sozluk: null, skorlar: null, ara: '', sira: 'yeni', kelime: '', dil: 'tr' };
  let istek = 0, bekleyen = 0;
  acik = p; p.soz.then(() => { acik = null; istek++; clearTimeout(bekleyen); if (location.hash.startsWith('#yonetim')) history.replaceState(history.state, '', location.pathname + location.search); });

  const bekle = () => { govde.innerHTML = `<p class="yn-bekle" role="status"><i></i><i></i><i></i><span>${T('Yükleniyor', 'Loading')}</span></p>`; };
  const hata = yazi => { govde.innerHTML = `<div class="yn-hata" role="alert"><p>${esc(yazi)}</p><button type="button" class="yn-dug" data-yenile>${T('Yeniden dene', 'Try again')}</button></div>`; };

  async function uyeler(yeniden) {
    if (durum.uyeler && !yeniden) return true;
    const r = await cagir('admin_users');
    if (r.hata) { hata(r.hata); return false; }
    durum.uyeler = r.veri.items || [];
    return true;
  }
  async function yedekler(yeniden) {
    if (durum.yedekler && !yeniden) return true;
    const r = await cagir('admin_backups');
    if (r.hata) { hata(r.hata); return false; }
    durum.yedekler = r.veri.items || [];
    return true;
  }

  /** Sözlükte anlamı çıkmayan cevaplar ve son oyunlar */
  async function dizi(ad, islev, yeniden) {
    if (durum[ad] && !yeniden) return true;
    const r = await cagir(islev);
    if (r.hata) { hata(r.hata); return false; }
    durum[ad] = r.veri.items || [];
    return true;
  }

  const demo = x => x.fixed && x.role !== 'admin';
  const rozet = x => (x.role === 'admin' ? `<em>${T('Yönetici', 'Admin')}</em>` : demo(x) ? '<em class="demo">Demo</em>' : '');
  const yeniler = () => durum.uyeler.slice().sort((a, b) => new Date(b.at) - new Date(a.at));
  const oynayanlar = () => durum.uyeler.slice().sort((a, b) => (b.played || 0) - (a.played || 0));

  function ozetCiz() {
    const u = durum.uyeler, y = durum.yedekler, G = 14;
    const gunler = Array.from({ length: G }, (_, i) => { const b = new Date(); b.setHours(0, 0, 0, 0); b.setDate(b.getDate() - (G - 1 - i)); const s = new Date(b); s.setDate(s.getDate() + 1); return { b, n: u.filter(x => { const t = new Date(x.at); return t >= b && t < s; }).length }; });
    const tepe = Math.max(...gunler.map(g => g.n)), birim = Math.max(1, Math.ceil(tepe / 10)), kat = Math.max(5, Math.ceil(tepe / birim));
    const hafta = gunler.slice(-7).reduce((t, g) => t + g.n, 0), oyun = u.reduce((t, x) => t + (x.played || 0), 0);
    const enler = oynayanlar().filter(x => x.played > 0).slice(0, 4), enCok = enler[0]?.played || 1;
    govde.innerHTML = `<section class="yn-gece">
        <div class="yn-buyuk"><b class="yn-uye-sayi">${sayi(u.length)}</b><span>${T('üye', 'members')}</span></div>
        <ul class="yn-yan"><li><b>${sayi(hafta)}</b>${T('son 7 günde katıldı', 'joined in the last 7 days')}</li><li><b>${sayi(u.filter(x => x.played > 0).length)}</b>${T('WordNerd oynadı', 'played WordNerd')}</li><li><b>${sayi(oyun)}</b>${T('WordNerd oyunu', 'WordNerd games')}</li></ul>
        <figure class="yn-apartman"><figcaption>${T('Son 14 gün: yanan her pencere', 'Last 14 days: each lit window is')} ${birim > 1 ? T(`${birim} yeni üye`, `${birim} new members`) : T('yeni bir üye', 'one new member')}</figcaption>
          <div class="yn-cephe" role="img" aria-label="${esc(gunler.map(g => `${tarih(g.b)}: ${g.n}`).join(', '))}">${gunler.map((g, i) => `<div class="yn-gun${i === G - 1 ? ' bugun' : ''}" title="${esc(`${tarih(g.b)}: ${g.n}`)}"><small>${g.n || ''}</small>${Array.from({ length: kat }, (_, k) => `<i${kat - k <= Math.ceil(g.n / birim) ? ` class="yanik" style="--g:${i * 45 + (kat - k) * 60}ms"` : ''}></i>`).join('')}<span>${i === G - 1 ? T('Bugün', 'Today') : g.b.getDate()}</span></div>`).join('')}</div></figure>
      </section>
      <div class="yn-iki">
        <section><h3>${T('Son katılanlar', 'Newest members')}</h3><ul class="yn-kisa">${yeniler().slice(0, 4).map(x => `<li>${yuz(x.username, { capa: x.role === 'admin' })}<strong>${esc(x.username)}</strong><span>${once(x.at)}</span></li>`).join('')}</ul></section>
        <section><h3>${T('WordNerd’de en çok oynayanlar', 'Most WordNerd games')}</h3>${enler.length ? `<ul class="yn-kisa">${enler.map(x => `<li>${yuz(x.username, { capa: x.role === 'admin' })}<strong>${esc(x.username)}</strong><span class="yn-cubuk" style="--p:${Math.max(4, x.played / enCok * 100)}%;--r:${renk(x.username)}"></span><b>${sayi(x.played)}</b></li>`).join('')}</ul>` : `<p class="yn-bos">${T('Henüz oynayan yok.', 'Nobody has played yet.')}</p>`}</section>
      </div>
      <button type="button" class="yn-serit" data-git="yedekler">${KASA}<span><strong>${y.length ? T(`Son yedek ${once(y[0].at)} alındı`, `Last backup was ${once(y[0].at)}`) : T('Henüz yedek yok', 'No backups yet')}</strong>${y.length ? `${saat(y[0].at)}, ${boyut(y[0].size)}` : T('İlk yedeği almak için aç', 'Open to make the first one')}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
  }

  function uyeCiz() {
    const q = durum.ara.trim().toLocaleLowerCase('tr');
    const hepsi = durum.sira === 'oyun' ? oynayanlar() : durum.sira === 'ad' ? durum.uyeler.slice().sort((a, b) => a.username.localeCompare(b.username, 'tr')) : yeniler();
    const liste = hepsi.filter(x => !q || x.username.toLocaleLowerCase('tr').includes(q)), enCok = Math.max(1, ...durum.uyeler.map(x => x.played || 0));
    const satirlar = liste.length ? `<ul class="yn-uyeler">${liste.map(x => `<li>${yuz(x.username, { capa: x.role === 'admin' })}
        <div class="yn-ad"><strong><a href="${PROFIL}${encodeURIComponent(x.username)}">${esc(x.username)}</a></strong>${rozet(x)}<span title="${esc(tarih(x.at))}">${T(`${once(x.at)} katıldı`, `joined ${once(x.at)}`)}</span></div>
        <div class="yn-oyun"><b>${sayi(x.played)}</b> ${T('oyun', x.played === 1 ? 'game' : 'games')}<span class="yn-cubuk" style="--p:${(x.played || 0) / enCok * 100}%;--r:${renk(x.username)}"></span></div>
        ${x.fixed ? '<span class="yn-yer"></span>' : `<button type="button" class="yn-sil" data-sil="${esc(x.username)}" title="${T('Sil', 'Delete')}" aria-label="${esc(T(`${x.username} hesabını sil`, `Delete ${x.username}`))}">${COP}</button>`}</li>`).join('')}</ul>`
      : `<p class="yn-bos">${q ? T(`“${esc(durum.ara.trim())}” adında üye yok.`, `No member called “${esc(durum.ara.trim())}”.`) : T('Henüz üye yok.', 'No members yet.')}</p>`;
    const say = q ? T(`${liste.length} sonuç`, `${liste.length} found`) : T(`${liste.length} üye`, `${liste.length} members`);
    if (!govde.querySelector('.yn-ara')) govde.innerHTML = `<div class="yn-ust"><h3>${T('Üyeler', 'Members')}</h3><span class="yn-say" role="status"></span></div>
      <div class="yn-arac"><label class="yn-ara">${BUYUTEC}<input type="search" aria-label="${T('Üye ara', 'Search members')}" placeholder="${T('Üye ara', 'Search members')}" value="${esc(durum.ara)}" autocomplete="off"></label>
        <div class="yn-sira" role="group" aria-label="${T('Sıralama', 'Sort')}">${SIRALAR.map(([k, ad]) => `<button type="button" data-sira="${k}">${ad}</button>`).join('')}</div></div>
      <div class="yn-liste"></div>`;
    govde.querySelector('.yn-say').textContent = say;
    govde.querySelector('.yn-liste').innerHTML = satirlar;
    govde.querySelectorAll('[data-sira]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sira === durum.sira));
  }

  function yedekCiz() {
    const y = durum.yedekler;
    govde.innerHTML = `<section class="yn-kasa-kart">${KASA}<div><h3>${y.length ? T(`Son yedek ${once(y[0].at)}`, `Last backup ${once(y[0].at)}`) : T('Kasa boş', 'The safe is empty')}</h3>
        <p>${y.length ? T(`Kasada ${y.length} yedek var.`, `${y.length} ${y.length === 1 ? 'backup' : 'backups'} in the safe.`) : T('İlk yedeği şimdi al.', 'Make the first backup now.')}</p>
        <button type="button" class="yn-dug ana" data-yedekle>${T('Şimdi yedekle', 'Back up now')}</button></div></section>
      ${y.length ? `<ul class="yn-yedekler">${y.map(b => `<li><div><strong>${saat(b.at)}</strong><span>${once(b.at)}</span></div><b>${boyut(b.size)}</b><button type="button" class="yn-dug" data-indir="${esc(b.id)}" aria-label="${esc(T(`${saat(b.at)} yedeğini indir`, `Download backup from ${saat(b.at)}`))}">${INDIR}<span>${T('İndir', 'Download')}</span></button></li>`).join('')}</ul>
      <p class="yn-not">${T('Yedekte üyelerin kayıtları var; indirdiğin dosyayı kimseyle paylaşma.', 'Backups contain members’ records; do not share a downloaded file.')}</p>` : ''}`;
  }

  /* kelimeler: cevap listesi. Arama sunucuda yapılır, liste uzun. */
  function kelimeCiz() {
    const alan = (ad, yazi) => `<input name="${ad}" required minlength="5" maxlength="5" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${yazi}" aria-label="${yazi}">`;
    govde.innerHTML = `<div class="yn-ust"><h3>${T('Kelimeler', 'Words')}</h3><span class="yn-say" role="status"></span></div>
      <div class="yn-arac"><label class="yn-ara">${BUYUTEC}<input type="search" maxlength="30" aria-label="${T('Kelime ara', 'Search words')}" placeholder="${T('Kelime ara', 'Search words')}" value="${esc(durum.kelime)}" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
        <div class="yn-sira" role="group" aria-label="${T('Dil', 'Language')}"><button type="button" data-dil="tr">Türkçe</button><button type="button" data-dil="en">English</button></div></div>
      <div class="yn-formlar"><form data-form="ekle">${alan('word', T('Yeni kelime', 'New word'))}<button class="yn-dug ana">${T('Ekle', 'Add')}</button></form>
        <form data-form="degis">${alan('old_word', T('Eski hâli', 'Old spelling'))}${alan('word', T('Yeni hâli', 'New spelling'))}<button class="yn-dug">${T('Değiştir', 'Change')}</button></form></div>
      <div class="yn-liste"></div>`;
    kelimeYukle();
  }
  async function kelimeYukle() {
    const n = ++istek, dil = durum.dil;
    govde.querySelectorAll('[data-dil]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dil === dil));
    const r = await cagir('admin_words', { lang: dil, q: durum.kelime.trim() });
    if (n !== istek || durum.sekme !== 'kelimeler') return;
    if (r.hata) return hata(r.hata);
    const v = r.veri, k = v.items || [];
    govde.querySelector('.yn-say').textContent = T(`${sayi(v.answers)} cevap, ${sayi(v.valid)} geçerli tahmin`, `${sayi(v.answers)} answers, ${sayi(v.valid)} valid guesses`);
    govde.querySelector('.yn-liste').innerHTML = !k.length ? `<p class="yn-bos">${T('Bu aramaya uyan kelime yok.', 'No words match.')}</p>`
      : `<ul class="yn-kel">${k.map(x => `<li lang="${dil}"><span>${esc(buyuk(x, dil))}</span><button type="button" class="yn-sil" data-cikar="${esc(x)}" data-dili="${dil}" title="${T('Listeden çıkar', 'Remove')}" aria-label="${esc(T(`${buyuk(x, dil)} kelimesini listeden çıkar`, `Remove ${buyuk(x, dil)}`))}">${COP}</button></li>`).join('')}</ul>${v.found > k.length ? `<p class="yn-not">${T(`${sayi(v.found)} kelimenin ilk ${k.length} tanesi. Gerisi için ara.`, `First ${k.length} of ${sayi(v.found)}. Search for the rest.`)}</p>` : ''}`;
  }

  function sozlukCiz() {
    const y = durum.sozluk;
    govde.innerHTML = `<div class="yn-ust"><h3>${T('Sözlük', 'Dictionary')}</h3><span class="yn-say" role="status">${T(`Anlamı bulunamayan ${y.length} cevap`, `${y.length} ${y.length === 1 ? 'answer' : 'answers'} without a meaning`)}</span></div>
      ${y.length ? `<ul class="yn-sozluk">${y.map(x => `<li><div class="yn-ad"><strong lang="${esc(x.lang)}">${esc(buyuk(x.word, x.lang))}</strong><span>${x.lang === 'tr' ? 'Türkçe' : 'English'}, ${once(x.at)}</span></div>
        <button type="button" class="yn-dug" data-kalsin="${esc(x.word)}" data-dili="${esc(x.lang)}">${T('Kalsın', 'Keep')}</button><button type="button" class="yn-dug kirmizi" data-cikar="${esc(x.word)}" data-dili="${esc(x.lang)}">${T('Listeden çıkar', 'Remove')}</button></li>`).join('')}</ul>` : `<p class="yn-bos">${T('Bakılacak kelime yok.', 'No words to check.')}</p>`}`;
  }

  function skorCiz() {
    const y = durum.skorlar;
    govde.innerHTML = `<div class="yn-ust"><h3>${T('Skorlar', 'Scores')}</h3><span class="yn-say" role="status">${T('WordNerd, son 100 oyun', 'WordNerd, last 100 games')}</span></div>
      ${y.length ? `<ul class="yn-skorlar">${y.map(x => { const yol = x.words.map(k => buyuk(k, x.lang)).join(', '); return `<li>${yuz(x.username)}<div class="yn-ad"><strong>${esc(x.username)}</strong><span title="${esc(saat(x.at))}">${MOD[x.mode] || esc(x.mode)}, ${x.lang === 'tr' ? 'Türkçe' : 'English'}, ${once(x.at)}</span></div>
        <div class="yn-yol" lang="${esc(x.lang)}">${esc(yol)}</div><b class="yn-sonuc${x.won ? ' iyi' : ''}">${x.won ? x.attempts : 'X'}/6</b>
        <button type="button" class="yn-sil" data-skor="${esc(x.id)}" title="${T('Sil', 'Delete')}" aria-label="${esc(T(`${x.username}, ${yol}: skoru sil`, `Delete ${x.username}'s score, ${yol}`))}">${COP}</button></li>`; }).join('')}</ul>` : `<p class="yn-bos">${T('Henüz oyun yok.', 'No games yet.')}</p>`}`;
  }

  async function ciz(yeniden = false) {
    const s = durum.sekme;
    bekle();
    if (s === 'ozet') { if (await uyeler(yeniden) && await yedekler(yeniden) && durum.sekme === s) ozetCiz(); }
    else if (s === 'uyeler') { if (await uyeler(yeniden) && durum.sekme === s) uyeCiz(); }
    else if (s === 'kelimeler') kelimeCiz();
    else if (s === 'sozluk') { if (await dizi('sozluk', 'admin_dictionary', yeniden) && durum.sekme === s) sozlukCiz(); }
    else if (s === 'skorlar') { if (await dizi('skorlar', 'admin_scores', yeniden) && durum.sekme === s) skorCiz(); }
    else if (await yedekler(yeniden) && durum.sekme === s) yedekCiz();
  }
  function sekme(k, odak) {
    durum.sekme = k;
    ekran.textContent = SEKMELER.find(x => x[0] === k)[1];
    govde.scrollTop = 0; istek++; clearTimeout(bekleyen);
    d.querySelectorAll('[data-sekme]').forEach(b => { const o = b.dataset.sekme === k; b.setAttribute('aria-selected', o); b.tabIndex = o ? 0 : -1; if (o && odak) b.focus(); });
    govde.setAttribute('aria-labelledby', 'yn-s-' + k);
    ciz();
  }

  d.addEventListener('keydown', e => {
    const b = e.target.closest('[data-sekme]');
    if (!b || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const i = SEKMELER.findIndex(x => x[0] === b.dataset.sekme);
    sekme(SEKMELER[(i + (/Right|Down/.test(e.key) ? 1 : SEKMELER.length - 1)) % SEKMELER.length][0], true);
  });
  d.addEventListener('input', e => { 
    if (!e.target.matches('.yn-ara input')) return;
    if (durum.sekme === 'uyeler') { durum.ara = e.target.value; uyeCiz(); }
    else { durum.kelime = e.target.value; istek++; clearTimeout(bekleyen); bekleyen = setTimeout(kelimeYukle, 220); }
  });
  d.addEventListener('submit', async e => {
    const f = e.target.closest('[data-form]');
    if (!f) return;
    e.preventDefault();
    const b = f.querySelector('button'), a = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]));
    if (b.disabled) return;
    b.disabled = true;
    const r = await cagir('admin_word_save', { lang: durum.dil, ...a });
    b.disabled = false;
    if (r.hata) return bildir(esc(r.hata), 4500);
    f.reset();
    bildir(f.dataset.form === 'ekle' ? T('Kelime eklendi.', 'Word added.') : T('Kelime değiştirildi.', 'Word changed.'));
    if (durum.sekme === 'kelimeler') kelimeYukle();
  });
  d.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.sekme) return sekme(b.dataset.sekme);
    if (b.dataset.git) return sekme(b.dataset.git, true);
    if (b.dataset.dil) { durum.dil = b.dataset.dil; return kelimeYukle(); }
    if (b.dataset.sira) { durum.sira = b.dataset.sira; return uyeCiz(); }
    if ('yenile' in b.dataset) return ciz(true);
    if (b.dataset.sil) {
      const ad = b.dataset.sil;
      if (!await sor(T(`${ad} silinsin mi?`, `Delete ${ad}?`), T('Hesabı, sonuçları ve arkadaşlıkları kalıcı olarak silinir. Geri alınamaz.', 'The account, results and friendships are removed for good. This cannot be undone.'), T('Kalıcı olarak sil', 'Delete for good'))) return;
      b.disabled = true;
      const r = await cagir('admin_user_delete', { username: ad });
      if (r.hata) { bildir(esc(r.hata), 4500); b.disabled = false; if (r.hata === HATA.err_not_found) { durum.uyeler = null; ciz(); } return; }
      durum.uyeler = durum.uyeler.filter(x => x.username !== ad);
      bildir(esc(T(`${ad} silindi.`, `${ad} was deleted.`)));
      if (durum.sekme === 'uyeler') { uyeCiz(); govde.querySelector('.yn-ara input').focus(); }
      return;
    }
    if (b.dataset.cikar || b.dataset.kalsin) {
      const kelime = b.dataset.cikar || b.dataset.kalsin, dil = b.dataset.dili, at = !!b.dataset.cikar, sozluk = durum.sekme === 'sozluk';
      if (at && !await sor(T(`${buyuk(kelime, dil)} listeden çıkarılsın mı?`, `Remove ${buyuk(kelime, dil)}?`), T('Kelime bir daha cevap olarak gelmez.', 'The word will not be an answer again.'), T('Listeden çıkar', 'Remove'))) return;
      b.disabled = true;
      const r = await (sozluk ? cagir('admin_dictionary_review', { lang: dil, word: kelime, keep: !at }) : cagir('admin_word_remove', { lang: dil, word: kelime }));
      b.disabled = false;
      if (r.hata) { bildir(esc(r.hata), 4500); if (r.hata === HATA.err_not_found) { durum.sozluk = null; ciz(); } return; }
      bildir(esc(at ? T(`${buyuk(kelime, dil)} listeden çıkarıldı.`, `${buyuk(kelime, dil)} was removed.`) : T(`${buyuk(kelime, dil)} listede kaldı.`, `${buyuk(kelime, dil)} stays.`)));
      if (sozluk) { durum.sozluk = durum.sozluk.filter(x => x.word !== kelime || x.lang !== dil); if (durum.sekme === 'sozluk') sozlukCiz(); }
      else { durum.sozluk = null; if (durum.sekme === 'kelimeler') kelimeYukle(); }
      return;
    }
    if (b.dataset.skor) {
      const x = durum.skorlar.find(k => String(k.id) === b.dataset.skor);
      if (!await sor(T('Bu skor silinsin mi?', 'Delete this score?'), T(`${x.username}, ${saat(x.at)}. Skor liderlik tablosundan da düşer. Geri alınamaz.`, `${x.username}, ${saat(x.at)}. It drops off the leaderboard too. This cannot be undone.`), T('Kalıcı olarak sil', 'Delete for good'))) return;
      b.disabled = true;
      const r = await cagir('admin_score_delete', { score_id: x.id });
      if (r.hata) { bildir(esc(r.hata), 4500); b.disabled = false; if (r.hata === HATA.err_not_found) { durum.skorlar = null; ciz(); } return; }
      durum.skorlar = durum.skorlar.filter(k => k !== x); durum.uyeler = null;
      bildir(T('Skor silindi.', 'Score deleted.'));
      if (durum.sekme === 'skorlar') skorCiz();
      return;
    }
    if ('yedekle' in b.dataset) {
      b.disabled = true; b.textContent = T('Yedekleniyor…', 'Backing up…'); b.closest('.yn-kasa-kart').classList.add('doner');
      const r = await cagir('admin_backup_now');
      if (r.hata) { bildir(esc(r.hata), 4500); b.disabled = false; b.textContent = T('Şimdi yedekle', 'Back up now'); b.closest('.yn-kasa-kart')?.classList.remove('doner'); return; }
      bildir(T('Yedek alındı.', 'Backup saved.'));
      durum.yedekler = null;
      if (durum.sekme === 'yedekler') ciz();
      return;
    }
    if (b.dataset.indir) {
      b.disabled = true;
      const r = await cagir('admin_backup_get', { backup_id: +b.dataset.indir });
      b.disabled = false;
      if (r.hata) return bildir(esc(r.hata), 4500);
      const kayit = durum.yedekler.find(x => String(x.id) === b.dataset.indir);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(r.veri.backup)], { type: 'application/json' }));
      a.download = `nerdhouse-yedek-${new Date(kayit?.at || Date.now()).toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
  });
  sekme(SEKMELER.some(x => x[0] === ilk) ? ilk : 'ozet');
}

dugme.addEventListener('click', () => ac());
