// Yönetim paneli: apartmanın yöneticisi WordNerd'ün kelimelerini, sözlük kontrolünü, bütün hesapları, skorları ve yedekleri buradan yönetir.
// Yalnızca hesabı yönetici olana yüklenir (arkadas.js). Buradaki denetim görünüm içindir; yetkiyi her admin_* işlevi sunucuda ayrıca denetler (WordNerd deposu, 20261223112301_admin.sql).
// Bağlantısı: web/#yonetim, web/#yonetim/skorlar. WordNerd'deki eski admin.html de buraya yollar.
import { ben, rpc, degisince } from '../../../oyunlar/ortak/js/hesap.js?v=28';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const WORDNERD = new URL('../../../../WordNerdRevolution/', import.meta.url).href;
const ANAHTAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.700 6.300a1 1 0 0 0 0 1.400l1.600 1.600a1 1 0 0 0 1.400 0l3.770-3.770a6 6 0 0 1-7.940 7.940l-6.910 6.910a2.120 2.120 0 0 1-3-3l6.910-6.910a6 6 0 0 1 7.940-7.940z"/></svg>';

export function yonetimKur({ T, pencere, sor, bildir }) {
  const dil = T('tr-TR', 'en-GB'), buyuk = (s, d) => String(s).toLocaleUpperCase(d === 'tr' ? 'tr-TR' : 'en-US');
  const gun = (z, saat) => new Date(z).toLocaleString(dil, { timeZone: 'Europe/Istanbul', dateStyle: 'short', ...(saat && { timeStyle: 'short' }) });
  const SEKME = [['kelimeler', T('Kelimeler', 'Words')], ['sozluk', T('Sözlük kontrolü', 'Dictionary check')], ['kullanicilar', T('Kullanıcılar', 'Users')], ['skorlar', T('Skorlar', 'Scores')], ['yedek', T('Yedekleme', 'Backup')]];
  const HATA = {
    err_forbidden: T('Bu işlem için yetkin yok.', 'You are not allowed to do this.'), err_not_found: T('Kayıt bulunamadı, hiçbir şey değiştirilmedi.', 'Entry not found, nothing was changed.'),
    err_bad_request: T('Geçersiz istek.', 'Invalid request.'), err_word_format: T('Kelime beş harfli olmalı ve sadece o dilin harflerini içermeli.', 'The word must have five letters of that language.'),
    err_banned_word: T('Bu kelime kullanılamaz.', 'This word is not allowed.'), err_word_exists: T('Bu kelime zaten listede.', 'That word is already in the list.'), err_last_word: T('Listede en az bir kelime kalmalı.', 'At least one word must remain.'),
    err_self_delete: T('Kendi hesabını silemezsin.', "You can't delete your own account."), err_admin_fixed: T('Yönetici hesabı silinemez.', 'The admin account cannot be deleted.'), err_demo_fixed: T('Demo hesabı silinemez.', 'The demo account cannot be deleted.'),
    oturum: T('Oturumun kapandı, yeniden giriş yap.', 'Your session has ended, log in again.'), yetki: T('Bu işlem için yetkin yok.', 'You are not allowed to do this.'), sinir: T('Çok hızlı gidiyorsun, birazdan yeniden dene.', 'Too many requests, try again shortly.'), sunucu: T('Sunucuya ulaşılamadı.', 'Could not reach the server.'),
  };
  const dugme = document.createElement('button'); Object.assign(dugme, { type: 'button', id: 'yonetimAc', className: 'yonetim', innerHTML: `${ANAHTAR}<span>${T('Yönetim', 'Admin')}</span>` }); dugme.setAttribute('aria-haspopup', 'dialog'); dugme.setAttribute('aria-label', T('Yönetim paneli', 'Admin panel'));
  let acik = null;

  /** Sunucuya sorar; olmazsa nedenini söyler ve null döner */
  async function cagir(ad, a = {}) {
    const { veri, hata } = await rpc(ad, a); if (veri?.ok) return veri; const h = veri?.error || hata; bildir(esc(HATA[h] || T('Bir şeyler ters gitti, yeniden dene.', 'Something went wrong, try again.')), 4200); return null;
  }

  function ac(ilk) {
    if (acik) return acik.git(ilk);
    const p = pencere(`<h2>${T('Yönetim paneli', 'Admin panel')}</h2><nav class="yn-sek" aria-label="${T('Bölümler', 'Sections')}">${SEKME.map(([k, a]) => `<button type="button" data-sekme="${k}">${a}</button>`).join('')}</nav><div class="yn-ic" id="ynIc" aria-live="polite"></div>`, { sinif: 'yn', ad: T('Yönetim paneli', 'Admin panel') });
    const ic = p.d.querySelector('#ynIc'), $ = s => ic.querySelector(s), bos = y => `<p class="yn-bos">${y}</p>`; let sekme = '', sira = 0, yukle = async () => { }, isler = {};
    const ciz = (el, html) => { if (el?.isConnected) el.innerHTML = html; };
    const yap = async (ad, a, oldu) => { if (!await cagir(ad, a)) return false; bildir(oldu); await yukle(); return true; };
    const satir = (ust, alt, dugmeler = '') => `<li><div><p>${ust}</p><small>${alt}</small></div>${dugmeler ? `<span class="yn-dug">${dugmeler}</span>` : ''}</li>`;
    const dug = (is, ad, veri = {}, sinif = '') => `<button type="button" class="ek-dug ince ${sinif}" data-is="${is}"${Object.entries(veri).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${ad}</button>`;
    const SIL = T('Sil', 'Delete'), form = (sec, f) => $(sec).addEventListener('submit', async e => { e.preventDefault(); const d = e.submitter; if (d?.disabled) return; if (d) d.disabled = true; try { if (await f(Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()])))) e.target.reset(); } finally { if (d) d.disabled = false; } });

    const BOLUM = {
      kelimeler() {
        let d = 'tr', z = 0; const alan = (ad, yazi) => `<input name="${ad}" required minlength="5" maxlength="5" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${yazi}" aria-label="${yazi}">`;
        ic.innerHTML = `<div class="yn-sat"><select id="ynDil" aria-label="${T('Dil', 'Language')}"><option value="tr">Türkçe</option><option value="en">English</option></select><input id="ynAra" type="search" maxlength="30" autocomplete="off" placeholder="${T('Kelime ara', 'Search words')}" aria-label="${T('Kelime ara', 'Search words')}"></div>
          <form class="yn-sat" id="ynEkle">${alan('word', T('Yeni kelime', 'New word'))}<button class="ek-dug ana">${T('Ekle', 'Add')}</button></form>
          <form class="yn-sat" id="ynDegis">${alan('old_word', T('Değişecek kelime', 'Word to change'))}${alan('word', T('Yeni hâli', 'New value'))}<button class="ek-dug">${T('Güncelle', 'Update')}</button></form><p class="yn-bilgi" id="ynSay"></p><div id="ynListe"></div>`;
        yukle = async () => {
          const n = ++sira, r = await cagir('admin_words', { lang: d, q: $('#ynAra').value }); if (!r || n !== sira) return;
          ciz($('#ynSay'), `${T('Cevap listesi', 'Answers')}: <b>${r.answers}</b> · ${T('Geçerli tahmin', 'Valid guesses')}: <b>${r.valid}</b>`);
          ciz($('#ynListe'), !r.items.length ? bos(T('Aramana uygun kelime bulunamadı.', 'No words match your search.')) : `<div class="yn-kel">${r.items.map(k => `<button type="button" data-is="cikar" data-k="${esc(k)}" aria-label="${esc(buyuk(k, d))}: ${SIL}">${esc(buyuk(k, d))} <span aria-hidden="true">×</span></button>`).join('')}</div>${r.found > r.items.length ? `<p class="yn-bilgi">${r.items.length} / ${r.found}, ${T('daha fazlası için arama yap', 'use search to see more')}</p>` : ''}`);
        };
        isler.cikar = async ({ k }) => { if (await kelimeSor(k, d)) await yap('admin_word_remove', { lang: d, word: k }, T('Kelime cevap listesinden çıkarıldı.', 'Word removed from the answer list.')); };
        $('#ynAra').addEventListener('input', () => { clearTimeout(z); z = setTimeout(yukle, 220); }); $('#ynDil').addEventListener('change', e => { d = e.target.value; yukle(); });
        form('#ynEkle', f => yap('admin_word_save', { lang: d, word: f.word }, T('Kelime eklendi.', 'Word added.'))); form('#ynDegis', f => yap('admin_word_save', { lang: d, word: f.word, old_word: f.old_word }, T('Kelime güncellendi.', 'Word updated.')));
      },
      sozluk() {
        yukle = async () => {
          const n = ++sira, r = await cagir('admin_dictionary'); if (!r || n !== sira) return;
          ic.innerHTML = `<p class="yn-bilgi">${T('Oyun sonunda sözlükte anlamı bulunamayan cevap kelimeleri. Kelime gerçekse “Kalsın” de, değilse cevap listesinden çıkar.', 'Answer words that had no dictionary meaning at the end of a game. Keep real words, remove the rest.')}</p>${!r.items.length ? bos(T('Kontrol edilecek kelime yok.', 'No words to check.')) : `<ul class="yn-liste">${r.items.map(k => satir(`<b>${esc(buyuk(k.word, k.lang))}</b>`, `${k.lang.toUpperCase()} · ${gun(k.at)}`, dug('kalsin', T('Kalsın', 'Keep'), { d: k.lang, k: k.word }) + dug('at', T('Listeden çıkar', 'Remove'), { d: k.lang, k: k.word }, 'tehlike'))).join('')}</ul>`}`;
        };
        isler.kalsin = ({ d, k }) => yap('admin_dictionary_review', { lang: d, word: k, keep: true }, T('Kaydedildi.', 'Saved.'));
        isler.at = async ({ d, k }) => { if (await kelimeSor(k, d)) await yap('admin_dictionary_review', { lang: d, word: k, keep: false }, T('Kelime cevap listesinden çıkarıldı.', 'Word removed from the answer list.')); };
      },
      kullanicilar() {
        const ROL = { admin: T('yönetici', 'admin'), user: T('oyuncu', 'player'), guest: T('misafir', 'guest') };
        yukle = async () => {
          const n = ++sira, r = await cagir('admin_users'); if (!r || n !== sira) return;
          ic.innerHTML = `<ul class="yn-liste">${r.items.map(u => satir(`<a href="${WORDNERD}profile.html?u=${encodeURIComponent(u.username)}">${esc(u.username)}</a> <span class="yn-rol${u.role === 'admin' ? ' var' : ''}">${ROL[u.role] || esc(u.role)}</span>`, `${T('Oynanan', 'Played')}: ${u.played} · ${T('Kayıt', 'Joined')}: ${gun(u.at)}`, u.fixed ? '' : dug('kovala', SIL, { ad: u.username }, 'tehlike'))).join('')}</ul>`;
        };
        isler.kovala = async ({ ad }) => { if (await sor(T(`@${ad} silinsin mi?`, `Delete @${ad}?`), T(`@${ad} hesabı; skorları, mesajları, defteri ve oynadığı serilerle birlikte kalıcı olarak silinecek. Bu geri alınamaz.`, `The account @${ad} will be permanently deleted with its scores, messages, notebook and series. This cannot be undone.`), SIL)) await yap('admin_user_delete', { username: ad }, T('Silindi.', 'Deleted.')); };
      },
      skorlar() {
        const MOD = { daily: T('Günlük', 'Daily'), unlimited: T('Sınırsız', 'Unlimited'), timed: T('Zamanlı', 'Timed') };
        yukle = async () => {
          const n = ++sira, r = await cagir('admin_scores'); if (!r || n !== sira) return;
          ic.innerHTML = !r.items.length ? bos(T('Henüz oyun yok.', 'No games yet.')) : `<p class="yn-bilgi">${T('WordNerd’deki son 100 oyun', 'The last 100 WordNerd games')}</p><ul class="yn-liste">${r.items.map(s => { const k = s.words.map(w => buyuk(w, s.lang)).join(' → '); return satir(`<b>${esc(k)}</b> <span class="yn-rol ${s.won ? 'iyi' : 'kotu'}">${s.won ? s.attempts : 'X'}/6</span>`, `@${esc(s.username)} · ${s.lang.toUpperCase()} · ${MOD[s.mode] || esc(s.mode)} · ${gun(s.at, true)}`, dug('sil', SIL, { no: s.id, u: s.username, z: gun(s.at, true), k }, 'tehlike')); }).join('')}</ul>`;
        };
        isler.sil = async ({ no, u, z, k }) => { if (await sor(T('Bu skor silinsin mi?', 'Delete this score?'), T(`@${u}, ${z}: ${k}. Skor kalıcı olarak silinecek ve liderlik tablosundan düşecek.`, `@${u}, ${z}: ${k}. The score will be permanently deleted and drop off the leaderboard.`), SIL)) await yap('admin_score_delete', { score_id: no }, T('Silindi.', 'Deleted.')); };
      },
      yedek() {
        ic.innerHTML = `<h3>${T('Yedek indir', 'Download a backup')}</h3><p class="yn-bilgi">${T('Kullanıcılar, skorlar, kelime listeleri, sözlük, meydan okumalar, sohbet, bildirimler ve defterler tek bir JSON dosyasına yazılır. Şifreler ve kurtarma kodları dosyada yer almaz.', 'Users, scores, word lists, the dictionary, challenges, chat, notifications and notebooks go into one JSON file. Passwords and recovery codes are not included.')}</p>
          <div class="yn-sat">${dug('indir', T('Yedeği indir', 'Download backup'), {}, 'ana')}${dug('al', T('Sunucuda yedek al', 'Back up on the server'))}</div><h3>${T('Sunucudaki yedekler', 'Backups on the server')}</h3><p class="yn-bilgi">${T('Her pazar kendiliğinden yedek alınır, son 10 yedek saklanır. Bunlar sitenin kendi veritabanında durur; arada bir yedek indirip bilgisayarında da sakla.', 'A backup is taken every Sunday and the last 10 are kept. They live in the site’s own database, so download one now and then as well.')}</p><div id="ynYedek"></div>`;
        yukle = async () => {
          const n = ++sira, r = await cagir('admin_backups'); if (!r || n !== sira) return;
          ciz($('#ynYedek'), !r.items.length ? bos(T('Henüz sunucuda yedek yok.', 'No backups on the server yet.')) : `<ul class="yn-liste">${r.items.map(b => satir(`<b>${gun(b.at, true)}</b>`, `${(b.size / 1024).toLocaleString(dil, { maximumFractionDigits: 1 })} KB`, dug('indir', T('İndir', 'Download'), { no: b.id }))).join('')}</ul>`);
        };
        isler.al = () => yap('admin_backup_now', {}, T('Yedek sunucuya kaydedildi.', 'Backup saved on the server.'));
        isler.indir = async ({ no }) => {
          const r = await cagir('admin_backup_get', { backup_id: no ? Number(no) : null }); if (!r) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(r.backup)], { type: 'application/json' }));
          a.download = 'wordnerd-' + r.backup.created_at.slice(0, 19).replace(/[-:]/g, '').replace('T', '-') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
        };
      },
    };
    const kelimeSor = (k, d) => sor(T(`“${buyuk(k, d)}” silinsin mi?`, `Remove “${buyuk(k, d)}”?`), T('Kelime listeden çıkarılacak ve bir daha cevap olarak gelmeyecek.', 'The word leaves the list and will not be an answer again.'), SIL);
    const git = ad => {
      if (!BOLUM[ad]) ad = sekme || 'kelimeler'; if (ad === sekme) return; sekme = ad; sira++; isler = {}; ic.innerHTML = bos(T('Yükleniyor…', 'Loading…')); ic.scrollTop = 0; for (const b of p.d.querySelectorAll('[data-sekme]')) { const bu = b.dataset.sekme === ad; b.setAttribute('aria-current', bu); if (bu) b.parentNode.scrollTo({ left: b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2 }); } BOLUM[ad](); history.replaceState(history.state, '', '#yonetim/' + ad); yukle();
    };
    p.d.addEventListener('click', async e => {
      const s = e.target.closest('[data-sekme]'); if (s) return git(s.dataset.sekme); const b = e.target.closest('[data-is]'); if (!b || b.disabled) return; b.disabled = true; try { await isler[b.dataset.is]?.({ ...b.dataset }); } finally { b.disabled = false; }
    });
    acik = { git, kapat: p.kapat }; p.soz.then(() => { acik = null; sira++; if (location.hash.startsWith('#yonetim')) history.replaceState(history.state, '', location.pathname + location.search); }); git(ilk || 'kelimeler');
  }

  const bak = () => {
    const var_ = ben()?.role === 'admin', yol = location.hash.match(/^#yonetim(?:\/(\w+))?$/); if (!var_) { dugme.remove(); acik?.kapat(); return; }
    if (!dugme.isConnected) document.getElementById('hesap').after(dugme); if (yol) ac(yol[1]);
  };
  dugme.addEventListener('click', () => ac()); degisince(bak); addEventListener('hashchange', bak); bak();
}
