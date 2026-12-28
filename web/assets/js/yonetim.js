// NerdHouse yönetim paneli. Düğmesi yalnız yöneticide görünür; yetkiyi sunucu denetler (admin_* işlevleri yönetici olmayana err_forbidden döner).
// Üyeler ve yedekler WordNerd'ün yönetici işlevleriyle okunur: admin_users, admin_user_delete, admin_backups, admin_backup_now, admin_backup_get.
import { pencereKur } from '../../../oyunlar/ortak/js/pencere.js?v=27';

const en = document.documentElement.lang === 'en';
const T = (tr, e) => (en ? e : tr);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dugme = document.getElementById('yonetim');
const { pencere, sor, bildir } = pencereKur(T);
const tarih = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString(en ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }); };
const saat = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString(en ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
const boyut = b => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
const sayi = n => Number(n || 0).toLocaleString(en ? 'en-GB' : 'tr-TR');

/* ---------- düğme: tarayıcıdaki oturum yöneticiyse görünür ---------- */

function yonetici() {
  try { const m = JSON.parse(localStorage.getItem('wn_me')); return !!localStorage.getItem('wn_auth') && m?.role === 'admin'; } catch { return false; }
}
const tazele = () => { dugme.hidden = !yonetici(); };
tazele();
addEventListener('storage', tazele);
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
  oturum: T('Oturumun kapanmış. Yeniden giriş yap.', 'You are signed out. Sign in again.'),
  yetki: T('Bu hesap yönetici değil.', 'This account is not an admin.'),
  sinir: T('Çok sık denendi. Biraz bekle.', 'Too many tries. Wait a moment.'),
};
const GENEL = T('Sunucuya ulaşılamadı. Bağlantını kontrol edip yeniden dene.', 'Could not reach the server. Check your connection and try again.');
/** { veri } ya da { hata: okunur yazı } */
async function cagir(ad, args) {
  try {
    H ||= await import('../../../oyunlar/ortak/js/hesap.js?v=27');
    const r = await H.rpc(ad, args);
    if (r.hata) return { hata: HATA[r.hata] || GENEL };
    if (!r.veri?.ok) return { hata: HATA[r.veri?.error] || GENEL };
    return { veri: r.veri };
  } catch { return { hata: GENEL }; }
}

/* ---------- pencere ---------- */

const SEKMELER = [['ozet', T('Özet', 'Overview')], ['uyeler', T('Üyeler', 'Members')], ['yedekler', T('Yedekler', 'Backups')]];
let acik = null;

function ac() {
  if (acik) return;
  const p = pencere(`
    <header class="yn-bas"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l8 3v6c0 5-3.400 8.600-8 10-4.600-1.400-8-5-8-10v-6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/></svg>
      <div><h2>${T('Yönetim', 'Admin')}</h2><small>NerdHouse</small></div></header>
    <div class="yn-sek" role="tablist" aria-label="${T('Bölümler', 'Sections')}">${SEKMELER.map(([k, ad], i) => `<button type="button" role="tab" id="yn-s-${k}" data-sekme="${k}" aria-selected="${!i}" aria-controls="yn-govde" tabindex="${i ? -1 : 0}">${ad}</button>`).join('')}</div>
    <div class="yn-govde" id="yn-govde" role="tabpanel" tabindex="0" aria-live="polite"></div>`, { sinif: 'yn', ad: T('Yönetim paneli', 'Admin panel') });
  const d = p.d, govde = d.querySelector('.yn-govde');
  const durum = { sekme: 'ozet', uyeler: null, yedekler: null, ara: '' };
  acik = p; p.soz.then(() => { acik = null; });

  const bekle = () => { govde.innerHTML = `<p class="yn-bos">${T('Yükleniyor…', 'Loading…')}</p>`; };
  const hata = (yazi) => { govde.innerHTML = `<p class="yn-hata" role="alert">${esc(yazi)}</p><p style="margin-top:12px;text-align:center"><button type="button" class="ek-dug" data-yenile>${T('Yeniden dene', 'Try again')}</button></p>`; };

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

  function ozetCiz() {
    const u = durum.uyeler, y = durum.yedekler, gun = 86400000, bugun = new Date().setHours(0, 0, 0, 0);
    const son14 = Array.from({ length: 14 }, (_, i) => { const b = bugun - (13 - i) * gun; return u.filter(x => { const t = +new Date(x.at); return t >= b && t < b + gun; }).length; });
    const tepe = Math.max(1, ...son14);
    const kart = (n, ad) => `<div class="yn-kart"><b>${n}</b><span>${ad}</span></div>`;
    govde.innerHTML = `<div class="yn-kartlar">
      ${kart(sayi(u.length), T('üye', 'members'))}
      ${kart(sayi(u.filter(x => +new Date(x.at) >= bugun - 6 * gun).length), T('son 7 günde katılan', 'joined in the last 7 days'))}
      ${kart(sayi(u.filter(x => x.role === 'admin').length), T('yönetici', 'admins'))}
      ${kart(sayi(u.reduce((t, x) => t + (x.played || 0), 0)), T('WordNerd oyunu', 'WordNerd games'))}
      ${kart(sayi(u.filter(x => (x.played || 0) > 0).length), T('WordNerd oynayan üye', 'members who played WordNerd'))}
      </div>
      <h3>${T('Son 14 günde yeni üyeler', 'New members, last 14 days')}</h3>
      <div class="yn-cubuklar" role="img" aria-label="${esc(son14.map((n, i) => `${tarih(bugun - (13 - i) * gun)}: ${n}`).join(', '))}">${son14.map(n => `<i style="height:${Math.round(n / tepe * 100)}%" title="${n}"></i>`).join('')}</div>
      <div class="yn-eksen"><span>${tarih(bugun - 13 * gun)}</span><span>${T('en çok', 'peak')}: ${Math.max(...son14)}</span><span>${T('bugün', 'today')}</span></div>
      <h3>${T('Son yedek', 'Latest backup')}</h3>
      <p>${y.length ? `${saat(y[0].at)} · ${boyut(y[0].size)}` : T('Henüz yedek yok.', 'No backups yet.')}</p>`;
  }

  function uyeCiz() {
    const q = durum.ara.trim().toLocaleLowerCase('tr'), liste = durum.uyeler.filter(x => !q || x.username.toLocaleLowerCase('tr').includes(q)).slice().reverse();
    const eski = govde.querySelector('.yn-ara input');
    const satirlar = liste.map(x => `<tr><td>${esc(x.username)}${x.role === 'admin' ? `<span class="yn-rozet">${T('Yönetici', 'Admin')}</span>` : ''}${x.fixed && x.role !== 'admin' ? '<span class="yn-rozet demo">Demo</span>' : ''}</td>
      <td class="gizle">${tarih(x.at)}</td><td class="sayi">${sayi(x.played)}</td>
      <td class="is">${x.fixed ? '' : `<button type="button" class="yn-sil" data-sil="${esc(x.username)}">${T('Sil', 'Delete')}</button>`}</td></tr>`).join('');
    const tablo = liste.length ? `<table class="yn-tablo"><thead><tr><th scope="col">${T('Üye', 'Member')}</th><th scope="col" class="gizle">${T('Katıldı', 'Joined')}</th><th scope="col" class="sayi">${T('WordNerd oyunu', 'WordNerd games')}</th><th scope="col" class="is" aria-label="${T('İşlem', 'Action')}"></th></tr></thead><tbody>${satirlar}</tbody></table>` : `<p class="yn-bos">${T('Bu adla üye yok.', 'No member with that name.')}</p>`;
    if (eski) { govde.querySelector('.yn-liste').innerHTML = tablo; govde.querySelector('.yn-ara span').textContent = T(`${liste.length} üye`, `${liste.length} members`); return; }
    govde.innerHTML = `<div class="yn-ara"><input type="search" aria-label="${T('Üye ara', 'Search members')}" placeholder="${T('Üye ara', 'Search members')}" value="${esc(durum.ara)}" autocomplete="off"><span>${T(`${liste.length} üye`, `${liste.length} members`)}</span></div><div class="yn-liste">${tablo}</div>
      <p class="yn-not">${T('Silinen üyenin hesabı, sonuçları ve arkadaşlıkları kalıcı olarak gider. Yönetici ve demo hesapları silinemez.', 'Deleting a member permanently removes the account, results and friendships. Admin and demo accounts cannot be deleted.')}</p>`;
  }

  function yedekCiz() {
    const y = durum.yedekler;
    govde.innerHTML = `<div class="yn-ara"><button type="button" class="ek-dug ana" data-yedekle>${T('Şimdi yedekle', 'Back up now')}</button><span>${T(`${y.length} yedek`, `${y.length} backups`)}</span></div>
      ${y.length ? `<table class="yn-tablo"><thead><tr><th scope="col">${T('Tarih', 'Date')}</th><th scope="col" class="sayi">${T('Boyut', 'Size')}</th><th scope="col" class="is" aria-label="${T('İşlem', 'Action')}"></th></tr></thead><tbody>${y.map(b => `<tr><td>${saat(b.at)}</td><td class="sayi">${boyut(b.size)}</td><td class="is"><button type="button" class="ek-dug" data-indir="${esc(b.id)}">${T('İndir', 'Download')}</button></td></tr>`).join('')}</tbody></table>` : `<p class="yn-bos">${T('Henüz yedek yok.', 'No backups yet.')}</p>`}
      <p class="yn-not">${T('Yedek dosyası üyelerin kayıtlarını içerir. İndirdiğin dosyayı kimseyle paylaşma.', 'A backup file contains members’ records. Do not share a downloaded file.')}</p>`;
  }

  async function ciz(yeniden = false) {
    const s = durum.sekme;
    bekle();
    if (s === 'ozet') { if (await uyeler(yeniden) && await yedekler(yeniden) && durum.sekme === s) ozetCiz(); }
    else if (s === 'uyeler') { if (await uyeler(yeniden) && durum.sekme === s) uyeCiz(); }
    else if (await yedekler(yeniden) && durum.sekme === s) yedekCiz();
  }
  function sekme(k, odak) {
    durum.sekme = k;
    d.querySelectorAll('[data-sekme]').forEach(b => { const o = b.dataset.sekme === k; b.setAttribute('aria-selected', o); b.tabIndex = o ? 0 : -1; if (o && odak) b.focus(); });
    govde.setAttribute('aria-labelledby', 'yn-s-' + k);
    ciz();
  }

  d.addEventListener('keydown', e => {
    const b = e.target.closest('[data-sekme]');
    if (!b || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const i = SEKMELER.findIndex(x => x[0] === b.dataset.sekme);
    sekme(SEKMELER[(i + (e.key === 'ArrowRight' ? 1 : SEKMELER.length - 1)) % SEKMELER.length][0], true);
  });
  d.addEventListener('input', e => { if (e.target.matches('.yn-ara input')) { durum.ara = e.target.value; uyeCiz(); } });
  d.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.sekme) return sekme(b.dataset.sekme);
    if ('yenile' in b.dataset) return ciz(true);
    if (b.dataset.sil) {
      const ad = b.dataset.sil;
      if (!await sor(T(`${ad} silinsin mi?`, `Delete ${ad}?`), T('Hesabı, sonuçları ve arkadaşlıkları kalıcı olarak silinir. Geri alınamaz.', 'The account, results and friendships are removed for good. This cannot be undone.'), T('Kalıcı olarak sil', 'Delete for good'))) return;
      b.disabled = true;
      const r = await cagir('admin_user_delete', { username: ad });
      if (r.hata) { bildir(esc(r.hata), 4500); b.disabled = false; if (r.hata === HATA.err_not_found) { durum.uyeler = null; ciz(); } return; }
      durum.uyeler = durum.uyeler.filter(x => x.username !== ad);
      bildir(esc(T(`${ad} silindi.`, `${ad} was deleted.`)));
      if (durum.sekme === 'uyeler') uyeCiz();
      return;
    }
    if ('yedekle' in b.dataset) {
      b.disabled = true; b.textContent = T('Yedekleniyor…', 'Backing up…');
      const r = await cagir('admin_backup_now');
      if (r.hata) { bildir(esc(r.hata), 4500); b.disabled = false; b.textContent = T('Şimdi yedekle', 'Back up now'); return; }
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
  sekme('ozet');
}

dugme.addEventListener('click', ac);
