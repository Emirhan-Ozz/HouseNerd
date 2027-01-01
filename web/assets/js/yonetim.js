// NerdHouse yönetim paneli. Düğmesi yalnız yöneticide görünür; yetkiyi sunucu denetler (admin_* işlevleri yönetici olmayana err_forbidden döner).
// Üye listesi ve silme WordNerd'ün admin_users ve admin_user_delete işlevlerini, oyuncu sayfası hn_yonetim_oyuncu_sayfa işlevini kullanır.
// Kelimeler admin_words, admin_word_save, admin_word_remove;
// sözlük admin_dictionary, admin_dictionary_review; skorlar admin_scores, admin_score_delete; yedekler admin_backups, admin_backup_now, admin_backup_get.
// Bağlantısı: web/#yonetim, web/#yonetim/skorlar. WordNerd'deki eski admin.html buraya yollar.
import { pencereKur } from '../../../oyunlar/ortak/js/pencere.js?v=35';
import { DUZENLENEN_OYUNLAR, islemler, degerOku, kaydiDegistir, kayitFarki } from './yonetim-kayit.js?v=31';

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
  err_fixed_rename: T('Bu hesabın adı değiştirilemez.', 'This account cannot be renamed.'),
  err_username_same: T('Yeni ad mevcut adla aynı.', 'The new username is the same as the current one.'),
  err_username_taken: T('Bu kullanıcı adı alınmış.', 'That username is taken.'),
  err_username_reserved: T('Bu kullanıcı adı ayrılmış.', 'That username is reserved.'),
  err_username_banned: T('Bu kullanıcı adı kullanılamaz.', 'This username is not allowed.'),
  err_username_format: T('3–20 İngilizce harf, rakam veya alt çizgi kullan.', 'Use 3–20 English letters, digits or underscores.'),
  err_username_changed: T('Hesabın adı değişmiş veya hesap bulunamadı. Üye listesini yenile.', 'The account was renamed or could not be found. Refresh the member list.'),
  err_bad_request: T('Bu istek geçersiz.', 'That request is not valid.'),
  err_word_format: T('Kelime beş harfli olmalı ve yalnız o dilin harflerini içermeli.', 'The word needs five letters of that language.'),
  err_banned_word: T('Bu kelime kullanılamaz.', 'This word is not allowed.'),
  err_word_exists: T('Bu kelime zaten listede.', 'That word is already in the list.'),
  err_last_word: T('Listede en az bir kelime kalmalı.', 'At least one word must remain.'),
  oyuncu_verisi_yok: T('Bu oyunun verileri henüz erişilebilir değil.', 'This game’s data is not available yet.'),
  fonksiyon: T('Oyuncu verileri sunucuda henüz açılmadı.', 'Player data is not enabled on the server yet.'),
  oturum: T('Oturumun kapanmış. Yeniden giriş yap.', 'You are signed out. Sign in again.'),
  yetki: T('Bu hesap yönetici değil.', 'This account is not an admin.'),
  sinir: T('Çok sık denendi. Biraz bekle.', 'Too many tries. Wait a moment.'),
};
const GENEL = T('Sunucuya ulaşılamadı. Bağlantını kontrol edip yeniden dene.', 'Could not reach the server. Check your connection and try again.');
/** { veri } ya da { hata: okunur yazı } */
async function cagir(ad, args, ham = false) {
  try {
    H ||= await import('../../../oyunlar/ortak/js/hesap.js?v=35');
    const r = await H.rpc(ad, args);
    if (r.hata) return { hata: HATA[r.hata] || GENEL };
    if (!ham && !r.veri?.ok) return { hata: HATA[r.veri?.error] || GENEL };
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
const SEKMELER = [['ozet', T('Özet', 'Overview')], ['uyeler', T('Üyeler', 'Members')], ['kelimeler', T('Kelimeler', 'Words')], ['sozluk', T('Sözlük', 'Dictionary')], ['skorlar', T('Skorlar', 'Scores')], ['huni', T('Huni', 'Funnel')], ['yedekler', T('Yedekler', 'Backups')]];
const SIRALAR = [['yeni', T('En yeni', 'Newest')], ['oyun', T('Çok oynayan', 'Most played')], ['ad', T('A’dan Z’ye', 'A to Z')]];
const MOD = { daily: T('Günlük', 'Daily'), unlimited: T('Sınırsız', 'Unlimited'), timed: T('Zamanlı', 'Timed') };
const OYUNLAR = [
  ['genel', T('Genel', 'General')], ['chessnerd', 'ChessNerd'], ['candynerd', 'CandyNerd'],
  ['noworrynerd', 'NoWorryNerd'], ['ballnerd', '8BallNerd'], ['runnerd', 'RunNerd'],
  ['fastnerd', 'FastNerd'], ['blocknerd', 'BlockNerd'], ['fightnerd', 'FightNerd'],
  ['tennisnerd', 'TennisNerd'], ['wordnerd', 'WordNerd'],
];
const OYUNCU_MOD = {
  ...MOD, 'timed-1': T('Zamanlı · 1 dk', 'Timed · 1 min'), 'timed-2': T('Zamanlı · 2 dk', 'Timed · 2 min'),
  bo1: T('Tek tur', 'One round'), bo3: T('Üç turluk seri', 'Best of three'),
  bo5: T('Beş turluk seri', 'Best of five'), endless: T('Sınırsız', 'Endless'),
  bot: T('Nerdy’ye karşı', 'Against Nerdy'), 8: T('8 Top', '8-ball'), 9: T('9 Top', '9-ball'),
  canli: T('Canlı', 'Live'), 'canli-8': T('Canlı 8 Top', 'Live 8-ball'), 'canli-9': T('Canlı 9 Top', 'Live 9-ball'),
  sonsuz: T('Sonsuz', 'Endless'), kosu: T('Koşu', 'Run'), gunluk: T('Günlük', 'Daily'),
  firtina: T('Bulmaca Fırtınası', 'Puzzle Storm'), dakika: T('Doksan Saniye', 'Ninety Seconds'),
  bolum: T('Bölüm', 'Level'), telas: T('Telaş', 'Rush'), ters: T('Ters', 'Reverse'),
  tur: T('Tur', 'Lap'), sure: T('Süreli', 'Timed'), hizli: T('Hızlı', 'Rapid'),
  klasik: T('Klasik', 'Classical'), bullet: 'Bullet', blitz: 'Blitz',
  yengec: T('Yengeç', 'Crab'), goz: T('Göz', 'Eye'), cay: T('Çay', 'Tea'), pazar: T('Pazar', 'Market'),
  mutfak: T('Mutfak', 'Kitchen'), sinek: T('Sinek', 'Fly'), tirtil: T('Tırtıl', 'Caterpillar'),
  kart: T('Kart', 'Cards'), koro: T('Koro', 'Choir'), sise: T('Şişe', 'Bottle'),
  define: T('Define', 'Treasure'), kule: T('Kule', 'Tower'), pitpit: 'Pıt Pıt',
  dugme: T('Düğme', 'Button'), yagmur: T('Kelime Yağmuru', 'Word Rain'), hesap: T('Hesap', 'Math'),
  magara: T('Mağara', 'Cave'), zar: T('Zar', 'Dice'),
};
const DURUMLAR = {
  onayli: T('Onaylı', 'Verified'), reddedildi: T('Reddedildi', 'Rejected'), bekliyor: T('Bekliyor', 'Pending'),
  gizli: T('Sıralamada gizli', 'Hidden from leaderboard'),
  anlasmazlik: T('Anlaşmazlık', 'Disputed'), tek_tarafli: T('Tek taraflı', 'One-sided'),
  galibiyet: T('Galibiyet', 'Win'), maglubiyet: T('Mağlubiyet', 'Loss'), beraberlik: T('Beraberlik', 'Draw'),
};
const OLCU = {
  puan: T('puan', 'points'), rating: T('rating', 'rating'), deneme: T('deneme', 'guesses'),
  bolum: T('bölüm', 'level'), tarif: T('tarif', 'recipes'), cay: T('çay', 'cups of tea'),
  dalga: T('dalga', 'wave'), galibiyet: T('galibiyet', 'wins'), bulmaca: T('bulmaca', 'puzzles'),
};
const modAdi = mod => Object.hasOwn(OYUNCU_MOD, mod) ? OYUNCU_MOD[mod] : mod;
const adDegistirBaslik = T('Kullanıcı adını değiştir', 'Change username');
const sil = T('Sil', 'Delete');
const skorYonetBaslik = T('Sıralama sonuçlarını yönet', 'Manage leaderboard results');
const sifirlaBaslik = T('İlerlemeyi sıfırla', 'Reset progress');
const BOS = '—';
const kimlikler = nesne => Object.keys(nesne || {});
const adet = nesne => kimlikler(nesne).length;
const istatistik = (ad, deger) => deger == null ? '' : `<div><dt>${esc(ad)}</dt><dd>${esc(typeof deger === 'number' ? sayi(deger) : deger)}</dd></div>`;
const adliListe = liste => liste.length ? liste.join(', ') : BOS;
const sayim = (ad, nesne) => istatistik(ad, adet(nesne));
const toplam = (nesne, alan) => Object.values(nesne || {}).reduce((n, x) => n + (Number(x?.[alan]) || 0), 0);

function oyunKaydi(oyun, v) {
  const basarim = T('Başarımlar', 'Achievements'), cikartma = T('Çıkartmalar', 'Stickers');
  const bolum = T('Tamamlanan bölümler', 'Completed levels'), yildiz = T('Yıldızlar', 'Stars');
  const galibiyet = T('Galibiyet', 'Wins');
  const goster = (ad, nesne) => istatistik(ad, adliListe(kimlikler(nesne)));
  const gun = () => sayim(T('Günlük kayıtlar', 'Daily records'), v.gun);
  const kazanilan = () => istatistik(galibiyet, v.ist?.galip);
  const stars = alan => istatistik(yildiz, toplam(alan, 'y'));
  const oyunSayisi = n => istatistik(T('İlerleme kaydındaki oyun sayısı', 'Games in the progress save'), n);
  const enYuksek = skor => {
    const puanlar = Array.isArray(skor) ? skor.map(x => x?.p).filter(Number.isFinite) : [];
    return puanlar.length ? Math.max(...puanlar) : null;
  };
  const rekor = (mod, puan, olcu = 'puan') => Number.isFinite(puan) && puan > 0 ? [{ mod, puan, olcu, kayittan: true }] : [];
  switch (oyun) {
    case 'chessnerd':
      return { esya: goster(basarim, v.basarim), ilerleme: sayim(T('Tamamlanan dersler', 'Completed lessons'), v.ders),
        rekorlar: rekor('firtina', v.firtina?.en, 'bulmaca') };
    case 'candynerd':
      return { esya: goster(basarim, v.basarim), ilerleme: sayim(bolum, v.bolum) + stars(v.bolum)
        + istatistik(T('Açık bölüm', 'Unlocked level'), v.acik) + oyunSayisi(v.ist?.oyun), rekorlar: rekor('telas', v.telas?.en) };
    case 'noworrynerd':
      return { esya: istatistik(cikartma, adliListe(Object.keys(v.cikartma || {}).filter(id => v.cikartma[id]))), ilerleme: sayim(T('Rekoru olan oyunlar', 'Games with records'), v.rekor)
        + istatistik(T('Madalyalar', 'Medals'), toplam(v.rekor, 'm')) + gun() + oyunSayisi(v.ist?.oyun),
        rekorlar: Object.entries(v.rekor || {}).flatMap(([mod, r]) => rekor(mod, r?.p)) };
    case 'ballnerd':
      return { esya: goster(cikartma, v.cikartma)
        + istatistik(T('Seçili masa, ıstaka ve top takımı', 'Selected table, cue and ball set'),
          v.secim && adliListe([v.secim.masa, v.secim.ista, v.secim.takim].filter(Boolean))),
        ilerleme: kazanilan() + stars(v.okul) + oyunSayisi(v.ist?.mac), rekorlar: rekor('dakika', v.dakika?.p) };
    case 'runnerd':
      return { para: istatistik(T('Simit', 'Simits'), v.simit), esya: goster(T('Kıyafetler', 'Outfits'), v.kiyafet) + goster(cikartma, v.cikartma),
        ilerleme: istatistik(T('En uzun mesafe (m)', 'Longest distance (m)'), v.uzak) + gun() + oyunSayisi(v.ist?.kosu),
        rekorlar: rekor('kosu', v.rekor) };
    case 'fastnerd':
      return { para: istatistik(T('Jeton', 'Coins'), v.para), esya: goster(T('Arabalar', 'Cars'), v.araba) + goster(cikartma, v.cikartma),
        ilerleme: istatistik(T('Tamamlanan görevler', 'Completed missions'), v.gorev?.bit) + gun() + oyunSayisi(v.ist?.oyun),
        rekorlar: Object.entries(v.skor || {}).flatMap(([mod, skor]) => rekor(mod, enYuksek(skor))) };
    case 'blocknerd':
      return { esya: goster(T('Rozetler', 'Badges'), v.rozet), ilerleme: sayim(bolum, v.bolum) + stars(v.bolum) + oyunSayisi(v.ist?.oyun),
        rekorlar: rekor('sonsuz', enYuksek(v.skor)) };
    case 'fightnerd':
      return { para: istatistik(T('Mürekkep', 'Ink'), v.murekkep), esya: goster(T('Silahlar', 'Weapons'), v.silahlar) + goster(T('Rozetler', 'Badges'), v.rozet),
        ilerleme: istatistik(T('En yüksek dalga', 'Highest wave'), v.ist?.enDalga) + oyunSayisi(v.ist?.kosu),
        rekorlar: rekor('kosu', v.ist?.enPuan) };
    case 'tennisnerd':
      return { para: istatistik(T('Top', 'Balls'), v.top), esya: goster(T('Dolap', 'Locker'), v.acik) + goster(cikartma, v.cikartma),
        ilerleme: kazanilan() + istatistik(T('Kupalar', 'Trophies'), (v.kupalar?.tenis || 0) + (v.kupalar?.masa || 0)) + oyunSayisi(v.ist?.mac) };
    case 'wordnerd': {
      const acik = new Set((v.achievements || []).filter(x => x.unlocked).map(x => x.id));
      const esya = (v.items || []).filter(([, , kosul]) => !kosul || v.unlock_all || acik.has(kosul)).map(([, id]) => id);
      return { esya: istatistik(T('Avatar parçaları ve unvanlar', 'Avatar items and titles'), adliListe([...esya, ...(v.season_titles || [])])),
        ilerleme: istatistik(T('Günlük puan', 'Daily points'), v.points) + istatistik(basarim, acik.size)
          + istatistik(T('Günlük seri', 'Daily streak'), v.streak?.current) + istatistik(T('En iyi seri', 'Best streak'), v.streak?.best) };
    }
  }
}

function oyuncuOyunCiz(oyun, veri) {
  const kayit = veri.kayit?.veri || veri.wordnerd;
  const bos = metin => `<p class="yn-bos">${metin}</p>`;
  const kart = (baslik, icerik) => `<section class="yn-oyuncu-kart"><h4>${baslik}</h4>${icerik}</section>`;
  const detay = alan => alan ? `<dl>${alan}</dl>` : bos(T('Kayıt yok.', 'No record.'));
  const { para, esya, ilerleme, rekorlar = [] } = kayit ? oyunKaydi(oyun, kayit) : {};
  const liste = (satirlar, icerik) => satirlar.length ? `<ul>${satirlar.map(x => `<li>${icerik(x)}</li>`).join('')}</ul>`
    : bos(T('Kayıt yok.', 'No records.'));
  const mod = x => `<strong>${esc(modAdi(x.mod))}${x.dil ? ' · ' + (x.dil === 'tr' ? 'TR' : 'EN') : ''}</strong>`;
  const puan = x => x.puan == null ? BOS : sayi(x.puan) + (Object.hasOwn(OLCU, x.olcu) ? ' ' + OLCU[x.olcu] : '');
  const durum = x => DURUMLAR[x.durum] || (x.kazandi === false ? DURUMLAR.maglubiyet : x.kazandi === true ? DURUMLAR.galibiyet : '');
  const son = (x, deger) => `${mod(x)} <b>${deger}</b><small>${[x.rakip, saat(x.bitis), durum(x)].filter(Boolean).map(esc).join(' · ')}</small>`;
  const parasiz = !['runnerd', 'fastnerd', 'fightnerd', 'tennisnerd'].includes(oyun);
  const skorlar = [...veri.en_iyi, ...rekorlar.filter(x => !veri.en_iyi.some(s => s.mod === x.mod))];
  return `<dl class="yn-oyuncu-bilgiler">${istatistik(T('Oynama sayısı (sunucu)', 'Games played (server)'), veri.oynama)}</dl>
    <div class="yn-oyuncu-kartlar">
      ${kart(T('En iyi skorlar', 'Best scores'), liste(skorlar, x => `${mod(x)} <b>${puan(x)}</b>${x.kayittan ? `<small>${T('İlerleme kaydından', 'From the progress save')}</small>` : ''}`))}
      ${kart(T('İlerleme', 'Progress'), detay(ilerleme))}
      ${kart(T('Para', 'Currency'), parasiz ? bos(T('Bu oyunda para birimi yok.', 'This game has no currency.')) : detay(para))}
      ${kart(T('Açılan eşyalar', 'Unlocked items'), detay(esya))}
      ${kart(T('Son sonuçlar', 'Recent results'), liste(veri.sonuclar, x => son(x, puan(x))))}
      ${kart(T('Son maçlar', 'Recent matches'), liste(veri.maclar, x => son(x, x.puan == null ? '' : `${sayi(x.puan)} ${T('tur galibiyeti', 'round wins')}`)))}
    </div>`;
}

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
  const durum = { sekme: 'ozet', uyeler: null, yedekler: null, sozluk: null, skorlar: null, huni: null, ara: '', sira: 'yeni', kelime: '', dil: 'tr' };
  let oyuncu = null;
  let duzenleme, yonetim;
  let istek = 0, bekleyen = 0;
  acik = p; p.soz.then(() => { acik = null; istek++; clearTimeout(bekleyen); if (location.hash.startsWith('#yonetim')) history.replaceState(history.state, '', location.pathname + location.search); });

  const bekle = () => { govde.innerHTML = `<p class="yn-bekle" role="status"><i></i><i></i><i></i><span>${T('Yükleniyor', 'Loading')}</span></p>`; };
  const hata = yazi => { govde.innerHTML = `<div class="yn-hata" role="alert"><p>${esc(yazi)}</p><button type="button" class="yn-dug" data-yenile>${T('Yeniden dene', 'Try again')}</button></div>`; };

  async function uyeler(yeniden, guncel) {
    if (durum.uyeler && !yeniden) return true;
    const r = await cagir('admin_users');
    if (!guncel()) return false;
    if (r.hata) { hata(r.hata); return false; }
    durum.uyeler = r.veri.items || [];
    return true;
  }
  async function yedekler(yeniden, guncel) {
    if (durum.yedekler && !yeniden) return true;
    const r = await cagir('admin_backups');
    if (!guncel()) return false;
    if (r.hata) { hata(r.hata); return false; }
    durum.yedekler = r.veri.items || [];
    return true;
  }

  /** Sözlükte anlamı çıkmayan cevaplar ve son oyunlar */
  async function dizi(ad, islev, yeniden, guncel) {
    if (durum[ad] && !yeniden) return true;
    const r = await cagir(islev);
    if (!guncel()) return false;
    if (r.hata) { hata(r.hata); return false; }
    durum[ad] = r.veri.items || [];
    return true;
  }

  const demo = x => x.fixed && x.role !== 'admin';
  const rozet = x => (x.role === 'admin' ? `<em>${T('Yönetici', 'Admin')}</em>` : demo(x) ? '<em class="demo">Demo</em>' : '');
  const yeniler = () => durum.uyeler.slice().sort((a, b) => new Date(b.at) - new Date(a.at));
  const oynayanlar = () => durum.uyeler.slice().sort((a, b) => (b.played || 0) - (a.played || 0));
  const uyeDugme = x => `<button type="button" class="yn-uye-ac" data-oyuncu="${esc(x.username)}">${esc(x.username)}</button>`;

  function oyuncuAc(uye) {
    oyuncu = uye;
    govde.scrollTop = 0;
    govde.innerHTML = `<div class="yn-oyuncu-bas">
      <button type="button" class="yn-dug" data-uyelere>${T('Üyelere dön', 'Back to members')}</button>
      <h3>${yuz(uye.username, { capa: uye.role === 'admin' })}<span>${esc(uye.username)}</span>${rozet(uye)}</h3>
    </div>
    <div class="yn-oyuncu-sek" role="tablist" aria-label="${T('Oyuncu bilgileri ve oyunlar', 'Player details and games')}">
      ${OYUNLAR.map(([k, ad]) => `<button type="button" role="tab" id="yn-o-${k}" aria-controls="yn-oyuncu-icerik" data-oyun="${k}">${ad}</button>`).join('')}
    </div>
    <div id="yn-oyuncu-icerik" role="tabpanel" tabindex="0"></div>`;
    oyuncuSekme('genel', true);
  }

  async function oyuncuSekme(oyun, odak = false) {
    const n = ++istek, uye = oyuncu, ic = govde.querySelector('#yn-oyuncu-icerik');
    duzenleme = yonetim = null;
    ic.setAttribute('aria-labelledby', 'yn-o-' + oyun);
    govde.querySelectorAll('[data-oyun]').forEach(b => {
      const secili = b.dataset.oyun === oyun;
      b.setAttribute('aria-selected', secili);
      b.tabIndex = secili ? 0 : -1;
      if (secili && odak) b.focus();
    });
    const genel = oyun === 'genel';
    const katilma = genel ? `<dl class="yn-oyuncu-bilgiler">${istatistik(T('Katılma', 'Joined'), uye.at ? tarih(uye.at) : BOS)}</dl>` : '';
    ic.innerHTML = katilma + `<p class="yn-bekle" role="status">${T('Yükleniyor', 'Loading')}</p>`;
    const r = await cagir('hn_yonetim_oyuncu_sayfa', { p_ad: uye.username, p_oyun: genel ? null : oyun });
    if (n !== istek || oyuncu !== uye) return;
    if (r.hata) {
      ic.innerHTML = katilma + `<div class="yn-hata" role="alert"><p>${esc(r.hata)}</p><button type="button" class="yn-dug" data-oyuncu-yenile="${oyun}">${T('Yeniden dene', 'Try again')}</button></div>`;
      return;
    }
    const v = r.veri;
    ic.innerHTML = genel ? `<dl class="yn-oyuncu-bilgiler">
      ${istatistik(T('Katılma', 'Joined'), uye.at ? tarih(uye.at) : BOS)}
      ${istatistik(T('Son giriş', 'Last sign-in'), v.son_giris ? saat(v.son_giris) : T('Giriş kaydı yok', 'No sign-in recorded'))}
      ${istatistik(T('Takipçi', 'Followers'), v.takipci)}
      ${istatistik(T('Takip edilen', 'Following'), v.takip)}
    </dl>${v.takip_ediliyor ? `<p>${T('Bu üyeyi takip ediyorsun.', 'You follow this member.')}</p>` : ''}` : oyuncuOyunCiz(oyun, v);
    if (!v.sahip) return;
    const k = { oyun, uye, sahip: v.sahip, satir: v.kayit ?? null, guncel: () => n === istek && d.open };
    yonetim = k;
    if (genel && !uye.fixed && uye.role === 'user') {
      ic.insertAdjacentHTML('beforeend', `<div class="yn-kayit-dugmeleri">
        <button type="button" class="yn-dug" data-ad-degistir>${adDegistirBaslik}</button>
        <button type="button" class="yn-dug" data-sil="${esc(uye.username)}">${T('Hesabı sil', 'Delete account')}</button>
      </div>`);
    }
    if (!DUZENLENEN_OYUNLAR.includes(oyun)) return;
    ic.insertAdjacentHTML('afterbegin', `<section class="yn-oyuncu-kart yn-duzenleme"><h4>${T('Yönetim işlemleri', 'Admin actions')}</h4>
      <div class="yn-kayit-dugmeleri"><button type="button" class="yn-dug" data-skor-yonet>${skorYonetBaslik}</button>
      ${k.satir && adet(k.satir.veri) ? `<button type="button" class="yn-dug" data-kayit-sifirla>${sifirlaBaslik}</button>` : ''}
      <button type="button" class="yn-dug" data-kayit-gunluk>${T('İşlem günlüğü', 'Change log')}</button></div></section>`);
    try {
      const ops = await islemler(oyun, T);
      if (n !== istek) return;
      duzenleme = { ...k, ops };
      ic.insertAdjacentHTML('afterbegin', `<section class="yn-oyuncu-kart yn-duzenleme"><h4>${T('İlerlemeyi düzenle', 'Edit progress')}</h4>
        <div class="yn-kayit-dugmeleri">${ops.map(op => `<button type="button" class="yn-dug" data-kayit-islem="${op.id}">${esc(op.ad)}</button>`).join('')}</div></section>`);
    } catch {
      if (n === istek) ic.insertAdjacentHTML('afterbegin', `<p role="alert">${T('Düzenleme seçenekleri yüklenemedi.', 'Editing options could not be loaded.')}</p>
        <button type="button" class="yn-dug" data-oyuncu-yenile="${oyun}">${T('Yeniden dene', 'Try again')}</button>`);
    }
  }

  const cakisma = T('Kayıt değişti veya bu işlem artık geri alınamıyor. Güncel kayıt yüklendi.', 'The save changed or this entry can no longer be undone. The current save has been loaded.');
  const vazgec = T('Vazgeç', 'Cancel');
  const kayitBaslik = k => `${k.uye.username} · ${OYUNLAR.find(([id]) => id === k.oyun)[1]}`;
  const farkMetni = fark => fark.map(({ yol, once, yeni }) => `${yol} ${farkDegeri(once)} → ${farkDegeri(yeni)}`);
  const farkDegeri = v => v == null ? BOS : typeof v === 'boolean' ? (v ? T('Açık', 'Unlocked') : T('Kapalı', 'Locked')) : String(v);

  function kapanmayiOnayla(p, kirli, mesgul) {
    let soruluyor = false;
    async function kapat(e) {
      if (!kirli() && !mesgul() && !soruluyor) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (mesgul() || soruluyor) return;
      soruluyor = true;
      if (await sor(T('Kaydetmeden çıkılsın mı?', 'Leave without saving?'), '', T('Çık', 'Leave'), { hayir: T('Düzenlemeye dön', 'Keep editing') })) p.kapat();
      soruluyor = false;
    }
    p.d.addEventListener('cancel', kapat);
    p.d.addEventListener('click', e => {
      const r = p.d.getBoundingClientRect();
      if (e.target.closest('[data-kapat]') || (e.target === p.d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))) kapat(e);
    }, true);
  }

  function oyuncuAdiDegistir(k) {
    const once = k.uye.username;
    const p = pencere(`<form class="ek-kutu yn-kayit-form" data-ad-form><h2>${adDegistirBaslik}</h2>
      <p>${esc(T(`Mevcut ad @${once}. Oyuncu yeni adıyla giriş yapacak.`, `Current username @${once}. The player will sign in with the new name.`))}</p>
      <label class="ek-alan">${T('Yeni kullanıcı adı', 'New username')}<input name="ad" value="${esc(once)}" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" required autofocus></label>
      <p role="alert" hidden></p><div class="ek-satir"><button type="button" class="ek-dug" data-kapat="">${vazgec}</button>
      <button type="submit" class="ek-dug ana">${T('Kaydet', 'Save')}</button></div></form>`, { ad: adDegistirBaslik });
    const f = p.d.querySelector('form'), alan = f.elements.ad, hataYeri = f.querySelector('[role="alert"]');
    const kaydet = f.querySelector('[type="submit"]');
    const hataYaz = yazi => { hataYeri.textContent = yazi; hataYeri.hidden = !yazi; };
    let mesgul = false;
    alan.select();
    alan.addEventListener('input', () => hataYaz(''));
    kapanmayiOnayla(p, () => alan.value !== once, () => mesgul);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (mesgul || !k.guncel()) return;
      const yeni = alan.value.trim();
      if (!/^[A-Za-z0-9_]{3,20}$/.test(yeni)) return hataYaz(HATA.err_username_format);
      if (yeni === once) return hataYaz(HATA.err_username_same);
      mesgul = kaydet.disabled = alan.readOnly = true;
      const r = await cagir('hn_yonetim_ad_degistir', { p_sahip: k.sahip, p_once: once, p_yeni: yeni });
      mesgul = kaydet.disabled = alan.readOnly = false;
      if (r.hata) return hataYaz(r.hata);
      k.uye.username = r.veri.username;
      durum.skorlar = null;
      p.kapat();
      if (k.guncel()) oyuncuAc(k.uye);
      bildir(T('Kullanıcı adı değiştirildi.', 'Username changed.'));
    });
  }

  async function kayitSifirla(k, b) {
    b.disabled = true;
    try {
      const ozet = T(
        'Bu oyunun hesaba kayıtlı ilerlemesi, açılan eşyaları, birikimleri ve kayıt içi rekorları başlangıç hâline döner. Sıralama sonuçları ve maç geçmişi korunur. Önceki kayıt İşlem günlüğünden geri alınabilir.',
        'This game’s saved progress, unlocked items, balances and personal bests in the save will return to their starting values. Leaderboard results and match history are kept. The previous save can be restored from the change log.');
      if (!await sor(`${kayitBaslik(k)} · ${sifirlaBaslik}`, ozet, sil) || !k.guncel()) return;
      const r = await cagir('hn_yonetim_oyuncu_yaz', {
        p_sahip: k.sahip, p_oyun: k.oyun, p_tur: 'kayit', p_satir: null, p_once: k.satir, p_yama: { veri: {} },
      }, true);
      if (r.hata) return bildir(esc(r.hata));
      if (k.guncel()) oyuncuSekme(k.oyun, true);
      bildir(esc(r.veri.cakisma ? cakisma : T('İlerleme sıfırlandı. Önceki kayıt saklandı.', 'Progress reset. The previous save was kept.')));
    } finally { b.disabled = false; }
  }

  function siralamaYonet(k) {
    const p = pencere(`<section class="ek-kutu yn-gunluk"><h2>${skorYonetBaslik}</h2><p>${esc(kayitBaslik(k))}</p>
      <div class="yn-gunluk-liste" data-siralama-liste></div><p data-siralama-durum role="status"></p>
      <button type="button" class="ek-dug" data-siralama-devam hidden>${T('Daha eski sonuçlar', 'Older results')}</button></section>`, { ad: skorYonetBaslik });
    const liste = p.d.querySelector('[data-siralama-liste]'), bilgi = p.d.querySelector('[data-siralama-durum]');
    const devam = p.d.querySelector('[data-siralama-devam]');
    const gizle = T('Sıralamadan gizle', 'Hide from leaderboard'), getir = T('Sıralamaya geri getir', 'Restore to leaderboard');
    const ozet = x => `${modAdi(x.mod)} · ${sayi(x.puan)} · ${saat(x.bitis)}`;
    const boyut = 30;
    let satirlar = [], sonraki = null, mesgul = false;
    function ciz() {
      liste.innerHTML = satirlar.length ? `<ul>${satirlar.map(x => `<li><strong>${esc(ozet(x))}</strong>
        ${x.durum === 'gizli' ? `<p>${DURUMLAR.gizli}</p>` : ''}
        <button type="button" class="ek-dug" data-skor-durum="${esc(x.id)}">${x.durum === 'gizli' ? getir : gizle}</button></li>`).join('')}</ul>`
        : `<p>${T('Henüz sıralama sonucu yok.', 'No leaderboard results yet.')}</p>`;
    }
    async function yukle(son = null) {
      sonraki = son;
      mesgul = devam.disabled = true;
      bilgi.textContent = T('Yükleniyor', 'Loading');
      const r = await cagir('hn_yonetim_oyuncu_oku', {
        p_sahip: k.sahip, p_oyun: k.oyun, p_tur: 'siralama', p_son: son, p_adet: boyut,
      }, true);
      mesgul = devam.disabled = false;
      bilgi.textContent = r.hata || '';
      if (r.hata) {
        devam.hidden = false;
        devam.textContent = T('Yeniden dene', 'Try again');
        return;
      }
      satirlar = son ? [...satirlar, ...r.veri] : r.veri;
      sonraki = satirlar.at(-1)?.id ?? null;
      devam.hidden = r.veri.length < boyut;
      devam.textContent = T('Daha eski sonuçlar', 'Older results');
      ciz();
    }
    devam.addEventListener('click', () => yukle(sonraki));
    liste.addEventListener('click', async e => {
      const x = satirlar.find(x => x.id === e.target.closest('[data-skor-durum]')?.dataset.skorDurum);
      if (!x || mesgul) return;
      const gizli = x.durum === 'gizli', eylem = gizli ? getir : gizle;
      mesgul = devam.disabled = true;
      try {
        const sonuc = gizli ? T('Bu sonuç tekrar sıralamaya katılacak.', 'This result will count toward the leaderboard again.')
          : T('Bu sonuç sıralamadan çıkarılacak ve daha sonra geri getirilebilecek.', 'This result will be excluded from the leaderboard and can be restored later.');
        if (!await sor(eylem, `${kayitBaslik(k)} · ${ozet(x)}. ${sonuc}`, eylem) || !p.d.open || !d.open) return;
        const r = await cagir('hn_yonetim_oyuncu_yaz', {
          p_sahip: k.sahip, p_oyun: k.oyun, p_tur: 'sonuc', p_satir: x.id, p_once: x, p_yama: { durum: gizli ? 'onayli' : 'gizli' },
        }, true);
        if (r.hata) { bilgi.textContent = r.hata; return; }
        if (govde.querySelector(`[data-oyun="${k.oyun}"][aria-selected="true"]`) && oyuncu === k.uye) oyuncuSekme(k.oyun);
        if (r.veri.cakisma) {
          await yukle();
          bilgi.textContent ||= cakisma;
        } else {
          Object.assign(x, r.veri.satir);
          ciz();
          [...liste.querySelectorAll('[data-skor-durum]')].find(b => b.dataset.skorDurum === x.id)?.focus();
          bilgi.textContent = gizli ? T('Sonuç geri getirildi.', 'Result restored.') : T('Sonuç gizlendi.', 'Result hidden.');
        }
      } finally { mesgul = devam.disabled = false; }
    });
    yukle();
  }

  function kayitDuzenle(k, op) {
    const v = k.satir?.veri ?? {};
    const secim = op.tur === 'secim', kilit = op.tur === 'kilit', miktar = op.tur === 'miktar';
    const sec = (ad, etiket, l) => `<label class="ek-alan">${esc(etiket)}<select name="${ad}">${l.map(x => `<option value="${esc(x.id)}">${esc(x.ad)}</option>`).join('')}</select></label>`;
    const p = pencere(`<form class="ek-kutu yn-kayit-form"><h2>${esc(op.ad)}</h2><p>${esc(kayitBaslik(k))}</p>
      ${secim ? sec('grup', T('Parça türü', 'Item type'), op.gruplar.map(g => ({ id: g.alan, ad: g.ad }))) : ''}
      <div data-kayit-sec></div><p data-kayit-once></p>${op.yardim ? `<p>${esc(op.yardim)}</p>` : ''}
      ${secim || kilit ? '' : `<label class="ek-alan">${miktar ? T('Miktar', 'Amount') : T('Yeni değer', 'New value')}<input name="deger" type="number" inputmode="numeric" required step="1" min="${op.alt ?? (miktar ? 1 : 0)}" max="${op.ust ?? Number.MAX_SAFE_INTEGER}"></label>`}
      <p data-kayit-hata role="alert" hidden></p><div class="ek-satir" data-kayit-eylemler>
      <button type="button" class="ek-dug" data-kapat="">${vazgec}</button>
      ${miktar ? `<button type="submit" class="ek-dug" value="al">${T('Al', 'Take')}</button><button type="submit" class="ek-dug ana" value="ver">${T('Ver', 'Give')}</button>`
        : kilit ? `<button type="submit" class="ek-dug" value="kapat">${T('Kilitle', 'Lock')}</button><button type="submit" class="ek-dug ana" value="ac">${T('Aç', 'Unlock')}</button>`
        : `<button type="submit" class="ek-dug ana">${T('Uygula', 'Apply')}</button>`}</div></form>`, { ad: op.ad });
    const f = p.d.querySelector('form'), kutu = f.querySelector('[data-kayit-sec]'), hataYeri = f.querySelector('[data-kayit-hata]');
    const grup = () => op.gruplar.find(g => g.alan === f.elements.grup.value);
    const secenekler = () => secim ? grup().secenekler : op.secenekler;
    const secili = () => secenekler().find(x => x.id === f.elements.esya?.value) ?? secenekler()[0];
    const yaz = (x, l) => kilit ? (x ? T('Açık', 'Unlocked') : T('Kilitli', 'Locked')) : secim ? (l.find(i => i.id === x)?.ad ?? x) : sayi(x);
    const hataYaz = m => { hataYeri.textContent = m; hataYeri.hidden = !m; };
    function goster(yeniden) {
      const l = secenekler();
      if (yeniden) {
        kutu.innerHTML = l.length > 1 ? sec('esya', T('Seçim', 'Item'), l) : '';
        if (secim && f.elements.esya) f.elements.esya.value = degerOku(v, op, l[0]);
      }
      const x = secili(), mevcut = degerOku(v, op, x);
      f.querySelector('[data-kayit-once]').textContent = T(`Mevcut değer ${yaz(mevcut, l)}`, `Current value ${yaz(mevcut, l)}`);
      if (kilit) {
        f.querySelector('[value="ac"]').disabled = mevcut;
        f.querySelector('[value="kapat"]').disabled = !mevcut;
      }
      hataYaz('');
    }
    goster(true);
    let kirli = false, mesgul = false;
    f.addEventListener('input', e => { kirli = true; if (e.target.name !== 'deger') goster(e.target.name === 'grup'); else hataYaz(''); });
    kapanmayiOnayla(p, () => kirli, () => mesgul);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (mesgul) return;
      const x = secili(), r = kaydiDegistir(v, op, x, f.elements.deger?.value, e.submitter?.value);
      if (!r || r.ayni) return hataYaz(r ? T('Değer aynı.', 'The value is unchanged.') : T('Geçerli bir tam sayı gir. Bakiye veya güç adedi eksiye düşemez.', 'Enter a valid whole number. Balances and power counts cannot go below zero.'));
      const baslik = `${kayitBaslik(k)} · ${x.ad}`;
      const ozet = `${yaz(r.once, secenekler())} → ${yaz(r.deger, secenekler())}. ${farkMetni(kayitFarki(v, r.veri)).join('. ')}.`;
      mesgul = true;
      try {
        if (!await sor(baslik, ozet, T('Onayla', 'Confirm')) || !k.guncel()) return;
        const a = await cagir('hn_yonetim_oyuncu_yaz', {
          p_sahip: k.sahip, p_oyun: k.oyun, p_tur: 'kayit', p_satir: null, p_once: k.satir, p_yama: { veri: r.veri },
        }, true);
        if (a.hata) return hataYaz(a.hata);
        p.kapat();
        if (k.guncel()) oyuncuSekme(k.oyun, true);
        bildir(esc(a.veri.cakisma ? cakisma : T('Değişiklik kaydedildi.', 'Change saved.')));
      } finally { mesgul = false; }
    });
  }

  function kayitGunlugu(k) {
    const ad = T('İşlem günlüğü', 'Change log');
    const p = pencere(`<section class="ek-kutu yn-gunluk"><h2>${ad}</h2><p>${esc(kayitBaslik(k))}</p><div class="yn-gunluk-liste"><p role="status">${T('Yükleniyor', 'Loading')}</p></div></section>`, { ad });
    const liste = p.d.querySelector('.yn-gunluk-liste');
    let satirlar = [], bekliyor = false;
    async function yukle(son = null) {
      bekliyor = true;
      liste.setAttribute('aria-busy', 'true');
      const r = await cagir('hn_yonetim_gunluk_oku', { p_sahip: k.sahip, p_oyun: k.oyun, p_son: son }, true);
      bekliyor = false;
      liste.setAttribute('aria-busy', 'false');
      if (r.hata) {
        if (!son) liste.innerHTML = `<p role="alert">${esc(r.hata)}</p>`;
        else bildir(esc(r.hata));
        return;
      }
      satirlar = son ? [...satirlar, ...r.veri] : r.veri;
      const kayitlar = satirlar.filter(x => x.tur === 'kayit');
      liste.innerHTML = (kayitlar.length ? `<ul>${kayitlar.map(x => `<li><strong>#${esc(x.id)} · ${esc(saat(x.zaman))}${x.geri_alinan ? ` · ${T('Geri alınan', 'Undid')} #${esc(x.geri_alinan)}` : ''}</strong>
        ${adet(x.onceki?.veri) && !adet(x.yeni?.veri) ? `<p>${T('İlerleme sıfırlandı.', 'Progress reset.')}</p>` : ''}
        <p>${farkMetni(kayitFarki(x.onceki?.veri, x.yeni?.veri)).map(esc).join('<br>')}</p>
        <button type="button" class="ek-dug" data-kayit-geri="${esc(x.id)}">${T('Geri al', 'Undo')}</button></li>`).join('')}</ul>` : `<p>${T('Henüz ilerleme işlemi yok.', 'No progress changes yet.')}</p>`)
        + (r.veri.length === 30 ? `<button type="button" class="ek-dug" data-kayit-devam>${T('Daha eski işlemler', 'Older changes')}</button>` : '');
    }
    liste.addEventListener('click', async e => {
      const b = e.target.closest('button');
      if (!b || bekliyor) return;
      if ('kayitDevam' in b.dataset) return yukle(satirlar.at(-1).id);
      const x = satirlar.find(s => String(s.id) === b.dataset.kayitGeri);
      if (!x) return;
      bekliyor = true;
      const geri = T('Geri al', 'Undo');
      const fark = farkMetni(kayitFarki(x.yeni?.veri, x.onceki?.veri)).join('. ');
      const ozet = `${kayitBaslik(k)}. ${T('Önceki değerler geri yüklenecek.', 'The previous values will be restored.')} ${fark}`;
      if (!await sor(`${geri} #${x.id}`, ozet, geri) || !p.d.open) { bekliyor = false; return; }
      const r = await cagir('hn_yonetim_geri_al', { p_gunluk: x.id }, true);
      if (r.hata) { bekliyor = false; return bildir(esc(r.hata)); }
      if (govde.querySelector(`[data-oyun="${k.oyun}"][aria-selected="true"]`) && oyuncu === k.uye) oyuncuSekme(k.oyun);
      if (p.d.open) await yukle();
      bildir(esc(r.veri.cakisma ? cakisma : T('İşlem geri alındı.', 'Change undone.')));
    });
    yukle();
  }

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
        <section><h3>${T('Son katılanlar', 'Newest members')}</h3><ul class="yn-kisa">${yeniler().slice(0, 4).map(x => `<li>${yuz(x.username, { capa: x.role === 'admin' })}<strong>${uyeDugme(x)}</strong><span>${once(x.at)}</span></li>`).join('')}</ul></section>
        <section><h3>${T('WordNerd’de en çok oynayanlar', 'Most WordNerd games')}</h3>${enler.length ? `<ul class="yn-kisa">${enler.map(x => `<li>${yuz(x.username, { capa: x.role === 'admin' })}<strong>${uyeDugme(x)}</strong><span class="yn-cubuk" style="--p:${Math.max(4, x.played / enCok * 100)}%;--r:${renk(x.username)}"></span><b>${sayi(x.played)}</b></li>`).join('')}</ul>` : `<p class="yn-bos">${T('Henüz oynayan yok.', 'Nobody has played yet.')}</p>`}</section>
      </div>
      <button type="button" class="yn-serit" data-git="yedekler">${KASA}<span><strong>${y.length ? T(`Son yedek ${once(y[0].at)} alındı`, `Last backup was ${once(y[0].at)}`) : T('Henüz yedek yok', 'No backups yet')}</strong>${y.length ? `${saat(y[0].at)}, ${boyut(y[0].size)}` : T('İlk yedeği almak için aç', 'Open to make the first one')}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
  }

  function uyeCiz() {
    const q = durum.ara.trim().toLocaleLowerCase('tr');
    const hepsi = durum.sira === 'oyun' ? oynayanlar() : durum.sira === 'ad' ? durum.uyeler.slice().sort((a, b) => a.username.localeCompare(b.username, 'tr')) : yeniler();
    const liste = hepsi.filter(x => !q || x.username.toLocaleLowerCase('tr').includes(q)), enCok = Math.max(1, ...durum.uyeler.map(x => x.played || 0));
    const satirlar = liste.length ? `<ul class="yn-uyeler">${liste.map(x => `<li>${yuz(x.username, { capa: x.role === 'admin' })}
        <div class="yn-ad"><strong>${uyeDugme(x)}</strong>${rozet(x)}<span title="${esc(tarih(x.at))}">${T(`${once(x.at)} katıldı`, `joined ${once(x.at)}`)}</span></div>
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

  /* huni: oyun başına günlük adsız üç sayı */
  function huniCiz() {
    const y = durum.huni, ad = id => OYUNLAR.find(x => x[0] === id)?.[1] || id;
    const gunAdi = g => new Date(g + 'T12:00:00Z').toLocaleDateString(en ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    const sutun = [T('Açıldı', 'Opened'), T('İlk tur bitti', 'First round finished'), T('Ertesi gün dönüldü', 'Returned next day')];
    govde.innerHTML = `<div class="yn-ust"><h3>${T('Huni', 'Funnel')}</h3><span class="yn-say" role="status">${T('Son 14 gün, adsız sayılar', 'Last 14 days, anonymous counts')}</span></div>
      ${y.length ? `<table class="yn-huni"><thead><tr><th scope="col">${T('Oyun', 'Game')}</th>${sutun.map(s => `<th scope="col">${s}</th>`).join('')}</tr></thead>
        <tbody>${y.map(x => `<tr><th scope="row">${esc(ad(x.oyun))}<small>${esc(gunAdi(x.gun))}</small></th><td>${sayi(x.acildi)}</td><td>${sayi(x.bitti)}</td><td>${sayi(x.dondu)}</td></tr>`).join('')}</tbody></table>`
      : `<p class="yn-bos">${T('Henüz sayı yok.', 'No counts yet.')}</p>`}`;
  }
  async function huni(yeniden, guncel) {
    if (durum.huni && !yeniden) return true;
    const r = await cagir('hn_yonetim_huni', { p_gun: 14 });
    if (!guncel()) return false;
    if (r.hata) { hata(r.hata === HATA.fonksiyon ? T('Sayaç sunucuda henüz açılmadı.', 'The counter is not enabled on the server yet.') : r.hata); return false; }
    durum.huni = r.veri.satirlar || [];
    return true;
  }

  async function ciz(yeniden = false) {
    const s = durum.sekme, n = ++istek;
    const guncel = () => n === istek;
    bekle();
    if (s === 'ozet') { if (await uyeler(yeniden, guncel) && await yedekler(yeniden, guncel) && guncel()) ozetCiz(); }
    else if (s === 'uyeler') { if (await uyeler(yeniden, guncel) && guncel()) uyeCiz(); }
    else if (s === 'kelimeler') kelimeCiz();
    else if (s === 'sozluk') { if (await dizi('sozluk', 'admin_dictionary', yeniden, guncel) && guncel()) sozlukCiz(); }
    else if (s === 'skorlar') { if (await dizi('skorlar', 'admin_scores', yeniden, guncel) && guncel()) skorCiz(); }
    else if (s === 'huni') { if (await huni(yeniden, guncel) && guncel()) huniCiz(); }
    else if (await yedekler(yeniden, guncel) && guncel()) yedekCiz();
  }
  function sekme(k, odak, listeyiCiz = true) {
    oyuncu = null;
    durum.sekme = k;
    ekran.textContent = SEKMELER.find(x => x[0] === k)[1];
    govde.scrollTop = 0; istek++; clearTimeout(bekleyen);
    d.querySelectorAll('[data-sekme]').forEach(b => { const o = b.dataset.sekme === k; b.setAttribute('aria-selected', o); b.tabIndex = o ? 0 : -1; if (o && odak) b.focus(); });
    govde.setAttribute('aria-labelledby', 'yn-s-' + k);
    if (listeyiCiz) ciz();
  }

  d.addEventListener('keydown', e => {
    const b = e.target.closest('[data-sekme], [data-oyun]');
    if (!b || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const oyun = b.dataset.oyun, liste = oyun ? OYUNLAR : SEKMELER;
    const i = liste.findIndex(x => x[0] === (oyun || b.dataset.sekme));
    const hedef = e.key === 'Home' ? 0 : e.key === 'End' ? liste.length - 1
      : (i + (/Right|Down/.test(e.key) ? 1 : liste.length - 1)) % liste.length;
    (oyun ? oyuncuSekme : sekme)(liste[hedef][0], true);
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
    if (b.dataset.oyuncu) {
      const uye = durum.uyeler?.find(x => x.username === b.dataset.oyuncu);
      if (!uye) return;
      if (durum.sekme !== 'uyeler') sekme('uyeler', false, false);
      return oyuncuAc(uye);
    }
    if ('uyelere' in b.dataset) {
      const ad = oyuncu.username;
      oyuncu = null;
      istek++;
      govde.scrollTop = 0;
      uyeCiz();
      ([...govde.querySelectorAll('[data-oyuncu]')].find(x => x.dataset.oyuncu === ad) || govde.querySelector('.yn-ara input')).focus();
      return;
    }
    if (b.dataset.oyun) return oyuncuSekme(b.dataset.oyun);
    if (b.dataset.oyuncuYenile) return oyuncuSekme(b.dataset.oyuncuYenile, true);
    if (yonetim?.guncel()) {
      if ('adDegistir' in b.dataset) return oyuncuAdiDegistir(yonetim);
      if ('kayitSifirla' in b.dataset) return kayitSifirla(yonetim, b);
      if ('skorYonet' in b.dataset) return siralamaYonet(yonetim);
      if ('kayitGunluk' in b.dataset) return kayitGunlugu(yonetim);
    }
    if (duzenleme?.guncel() && b.dataset.kayitIslem) return kayitDuzenle(duzenleme, duzenleme.ops.find(op => op.id === b.dataset.kayitIslem));
    if (b.dataset.dil) { durum.dil = b.dataset.dil; return kelimeYukle(); }
    if (b.dataset.sira) { durum.sira = b.dataset.sira; return uyeCiz(); }
    if ('yenile' in b.dataset) return ciz(true);
    if (b.dataset.sil) {
      const ad = b.dataset.sil;
      const hedef = yonetim?.guncel() && oyuncu?.username === ad ? yonetim : null;
      b.disabled = true;
      if (!await sor(T(`@${ad} hesabı silinsin mi?`, `Delete @${ad}’s account?`),
        T('Hesap, hesaba kayıtlı oyun ilerlemesi, sonuçlar ve takip bağlantıları kalıcı olarak silinir. Bu işlem geri alınamaz.',
          'The account, saved game progress, results and follows are permanently deleted. This cannot be undone.'), sil) || !d.open) {
        b.disabled = false;
        return;
      }
      const r = hedef ? await cagir('hn_yonetim_hesap_sil', { p_sahip: hedef.sahip, p_ad: ad })
        : await cagir('admin_user_delete', { username: ad });
      if (r.hata) {
        bildir(esc(r.hata), 4500);
        b.disabled = false;
        if (r.hata === HATA.err_not_found) { durum.uyeler = null; sekme('uyeler', true); }
        return;
      }
      if (durum.uyeler) durum.uyeler = durum.uyeler.filter(x => x.username !== ad);
      durum.skorlar = null;
      bildir(esc(T(`${ad} silindi.`, `${ad} was deleted.`)));
      if (d.open && durum.sekme === 'uyeler' && (!oyuncu || oyuncu.username === ad)) {
        oyuncu = null;
        istek++;
        await ciz();
        govde.querySelector('.yn-ara input')?.focus();
      }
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
      if (!await sor(T('Bu skor silinsin mi?', 'Delete this score?'), T(`${x.username}, ${saat(x.at)}. Bu WordNerd skoru ve sıralamadaki katkısı kalıcı olarak silinir.`, `${x.username}, ${saat(x.at)}. This WordNerd score and its contribution to the leaderboard are permanently deleted.`), sil)) return;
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
