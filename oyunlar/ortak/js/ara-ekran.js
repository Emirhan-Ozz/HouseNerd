// Oyuncu arama penceresi (WordNerd'deki aramanın aynısı). Hesaplar WordNerd ile ortak sunucudadır: search_users bulur, set_follow takip eder.
// Arkadaşlar bu tarayıcıdaki listeden gelir (arkadas.js). Son aramalar da WordNerd ile ortaktır: localStorage "wn_searches_<hesap>", biçimi suggest.js'teki gibi [{ q, user }].
import { ben, uyeMi, rpc, degisince } from './hesap.js?v=35';
import { arkadaslar, acikMi, YER, hesapAdiMi } from './arkadas.js?v=35';
import { arkadasPencere } from './arkadas-ekran.js?v=35';
import { ikon } from './ikon.js?v=35';
import { unvan, yuzCiz } from './gorunum.js?v=35';

const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), kucuk = s => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i');
const COK = 5, SATIR = 20, SURE = 12000;
let pen = null;

/* ---------- son aramalar ---------- */
const yer = () => 'wn_searches_' + (ben()?.id || '');
const sonlar = () => { try { const l = JSON.parse(localStorage.getItem(yer())); return Array.isArray(l) ? l.filter(s => s && typeof s.q === 'string').slice(0, COK) : []; } catch { return []; } };
const sonYaz = l => { try { if (l.length) localStorage.setItem(yer(), JSON.stringify(l)); else localStorage.removeItem(yer()); } catch { /* yer yok */ } };
function sonEkle(q, user) { if (!q || !ben()) return; const l = sonlar(), ayni = s => kucuk(s.q) === kucuk(q); sonYaz([{ q, user: user || !!l.find(ayni)?.user }, ...l.filter(s => !ayni(s))].slice(0, COK)); }

export function araPencere(C) {
  if (pen) return; const { T } = C, baslik = T('Oyuncu ara', 'Find players');
  pen = C.pencere(`<div class="ek-kutu ek-ara"><h2>${baslik}</h2><label class="ek-ara-alan">${ikon('ara', 20)}<input type="search" id="ekAra" maxlength="30" autofocus autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="${T('Oyuncu adı', 'Player name')}" aria-label="${baslik}"></label><div class="ek-ara-liste" aria-live="polite"></div></div>`, { sinif: 'ek-ark ek-ara-p', ad: baslik });
  const { d } = pen, $ = s => d.querySelector(s), giris = $('#ekAra'), liste = $('.ek-ara-liste');
  let no = 0, sayac = 0, sonuc = null, git = ''; // sonuc: { q, kisiler } ya da { q, hata }   git: Enter'a basıldıysa aranan ad
  const sorgu = () => giris.value.trim().replace(/^@/, '');
  // Apartmanın kendi profil sayfası yok; arkadaş penceresindeki gibi ChessNerd'deki açılır
  const profil = ad => (C.oyun === 'housenerd' ? new URL('../../chessnerd/', import.meta.url).href : '') + '#/profil/' + encodeURIComponent(ad);

  /* ---------- çizim ---------- */
  const yuz = (a, sinif = '') => `<span class="ek-yuz ${sinif}"${a ? ` data-yuz="${esc(JSON.stringify(a))}"` : ''}><span class="nerdy" data-anim="still" aria-hidden="true"></span></span>`;
  const durum = f => { const o = YER[f.oyun]; return acikMi(f) ? T('Çevrimiçi', 'Online') + (o ? ' · ' + o : '') : T('Arkadaşın', 'Your friend'); };
  const satir = (ic, alt, y, acik, hedef, yan = '') => `<li class="ek-kisi ek-bulunan${acik ? ' acik' : ''}"><${hedef ? `a href="${esc(hedef)}"` : 'button type="button" data-arklar'} class="ek-bul">${y}<span><b>${esc(ic)}</b>${alt ? `<small>${alt}</small>` : ''}</span></${hedef ? 'a' : 'button'}>${yan}</li>`;
  const arkSatir = f => satir(f.ad, esc(durum(f)), yuz(null, 'ark').replace('class="nerdy"', `class="nerdy" data-theme="${esc(f.tema)}"`), acikMi(f), hesapAdiMi(f.hesap) ? profil(f.hesap) : '');
  const takip = u => (u.me || !uyeMi() ? '' : `<button type="button" class="ek-dug ince${u.followed ? '' : ' ana'}" data-takip="${esc(u.username)}" aria-pressed="${!!u.followed}">${u.followed ? T('Takipte', 'Following') : T('Takip et', 'Follow')}</button>`);
  const takipci = u => T(`${u.followers} takipçi`, `${u.followers} follower${u.followers === 1 ? '' : 's'}`);
  function kisiSatir(u, arklar) {
    const f = arklar.find(x => x.hesap && kucuk(x.hesap) === kucuk(u.username));
    const rutbe = unvan(u.avatar, T);
    return satir('@' + u.username, (rutbe ? `<em class="ek-unvan">${esc(rutbe)}</em>` : '') + (u.me ? T('Sen', 'You') : `${f ? esc(durum(f)) + ' · ' : ''}<span data-takipci="${esc(u.username)}">${takipci(u)}</span>`), yuz(u.avatar), !!f && acikMi(f), profil(u.username), takip(u));
  }
  const bolum = (ad, satirlar, yan = '') => (satirlar.length ? `<section><h3>${ad}${yan}</h3><ul class="ek-liste">${satirlar.join('')}</ul></section>` : '');
  const bos = (yazi, hal, ek = '') => `<div class="ek-bos"><span class="nerdy" data-anim="${hal}" aria-hidden="true"></span><p class="ek-soluk">${yazi}</p>${ek}</div>`;

  function ciz() {
    if (!d.open) return; const q = sorgu(), m = ben(), arklar = arkadaslar().filter(f => !f.bekliyor);
    const uyan = arklar.filter(f => !q || kucuk(f.ad).includes(kucuk(q)) || (f.hesap && kucuk(f.hesap).includes(kucuk(q)))), ARK = T('Arkadaşların', 'Your friends'); let h = '';
    if (!m) h = bolum(ARK, uyan.map(arkSatir)) + bos(T('Bütün oyuncular arasında aramak için giriş yap.', 'Sign in to search all players.'), 'peek', `<button type="button" class="ek-dug ana" data-hesap-pencere>${T('Giriş yap', 'Sign in')}</button>`);
    else if (!q) {
      const s = sonlar();
      h = (s.length ? `<section><h3>${T('Son aramalar', 'Recent searches')}<button type="button" class="ek-ara-sil" data-hepsi>${T('Temizle', 'Clear')}</button></h3><ul class="ek-son">${s.map(x => `<li><${x.user && hesapAdiMi(x.q) ? `a href="${esc(profil(x.q))}"` : `button type="button" data-yeniden="${esc(x.q)}"`} class="ek-bul">${ikon(x.user ? 'kisi' : 'ara', 17)}<span>${x.user ? '@' : ''}${esc(x.q)}</span></${x.user && hesapAdiMi(x.q) ? 'a' : 'button'}><button type="button" class="ek-ara-x" data-unut="${esc(x.q)}" aria-label="${esc(T(`${x.q} aramasını sil`, `Remove ${x.q}`))}">${ikon('close', 14)}</button></li>`).join('')}</ul></section>` : '')
        + bolum(ARK, uyan.map(arkSatir)) || bos(T('Oyuncunun adını yaz, profiline git ya da onu takip et.', 'Type a player name to open their profile or follow them.'), 'wave');
    } else {
      const kisiler = sonuc?.kisiler || [], var_ = new Set(kisiler.map(u => kucuk(u.username)));
      h = bolum(ARK, uyan.filter(f => !f.hesap || !var_.has(kucuk(f.hesap))).map(arkSatir));
      h += !sonuc ? `<p class="ek-soluk ek-ariyor">${T('Aranıyor…', 'Searching…')}</p>`
        : sonuc.hata ? bos(T('Arama yapılamadı. Bağlantını kontrol et.', 'Search did not work. Check your connection.'), 'sad', `<button type="button" class="ek-dug" data-tekrar>${T('Yeniden dene', 'Try again')}</button>`)
          : kisiler.length ? bolum(T('Oyuncular', 'Players'), kisiler.map(u => kisiSatir(u, arklar))) : bos(T(`“${esc(sonuc.q)}” adında oyuncu yok.`, `No player named “${esc(sonuc.q)}”.`), 'think');
    }
    liste.innerHTML = h; C.canlandir(liste); void yuzler();
  }
  // Kayıtlı avatarı olan Nerdy yerine kendi yüzüyle görünür
  async function yuzler() {
    await Promise.all([...d.querySelectorAll('[data-yuz]')].map(async y => { const a = JSON.parse(y.dataset.yuz); y.removeAttribute('data-yuz'); if (await yuzCiz(y, a)) y.classList.add('resim'); }));
  }

  /* ---------- arama ---------- */
  async function ara() {
    clearTimeout(sayac); const q = sorgu(), benim = ++no; if (!q || !ben()) { sonuc = null; return ciz(); }
    if (!sonuc || sonuc.hata) { sonuc = null; ciz(); } liste.setAttribute('aria-busy', 'true'); let sure = 0;
    const r = await Promise.race([rpc('search_users', { q: q.replace(/[ıİ]/g, 'i'), max_rows: SATIR }), new Promise(ok => { sure = setTimeout(() => ok({ hata: 'sunucu' }), SURE); })]); clearTimeout(sure);
    if (benim !== no || !d.open) return; liste.removeAttribute('aria-busy');
    sonuc = r.veri?.ok ? { q, kisiler: (r.veri.items || []).filter(u => hesapAdiMi(u?.username)) } : { q, hata: r.hata || 'hata' }; ciz();
    if (git && kucuk(git) === kucuk(q)) { git = ''; sonEkle(q, false); const u = sonuc.kisiler?.find(x => kucuk(x.username) === kucuk(q)); if (u) [...liste.querySelectorAll('a.ek-bul')].find(a => a.getAttribute('href') === profil(u.username))?.click(); }
  }
  async function takipDegis(b) {
    const ad = b.dataset.takip, u = sonuc?.kisiler?.find(x => x.username === ad); if (!u) return; const yeni = !u.followed;
    if (!yeni && !await C.sor(T(`@${ad} takipten çıkarılsın mı?`, `Unfollow @${ad}?`), '', T('Takipten çık', 'Unfollow'))) return;
    if (!b.isConnected) return; b.disabled = true; const r = await rpc('set_follow', { username: ad, follow: yeni }); b.disabled = false;
    if (!r.veri?.ok) return C.bildir(T('Olmadı, yeniden dene.', 'That did not work, try again.'));
    u.followed = r.veri.followed ?? yeni; if (Number.isFinite(r.veri.followers)) u.followers = r.veri.followers; sonEkle(ad, true);
    const t = document.createElement('div'); t.innerHTML = takip(u); const odak = document.activeElement === b || !d.contains(document.activeElement), y = t.firstElementChild; b.replaceWith(y); if (odak) y.focus();
    const s = [...liste.querySelectorAll('[data-takipci]')].find(x => x.dataset.takipci === ad); if (s) s.textContent = takipci(u);
  }

  giris.addEventListener('input', () => { git = ''; clearTimeout(sayac); no++; if (!sorgu()) { sonuc = null; liste.removeAttribute('aria-busy'); ciz(); } else if (!ben()) ciz(); else { if (!sonuc) ciz(); sayac = setTimeout(ara, 180); } });
  d.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target === giris) { e.preventDefault(); if (sorgu()) { git = sorgu(); void ara(); } return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; const l = [...liste.querySelectorAll('.ek-bul')], i = l.indexOf(document.activeElement.closest?.('li')?.querySelector('.ek-bul')), s = i + (e.key === 'ArrowDown' ? 1 : -1);
    if (!l.length || (i < 0 && e.target !== giris)) return; e.preventDefault(); (s < 0 ? giris : l[Math.min(s, l.length - 1)]).focus();
  });
  d.addEventListener('click', e => {
    const x = s => e.target.closest(s), a = x('a.ek-bul'), b = x('button');
    if (a) { const ad = decodeURIComponent(a.getAttribute('href').split('/').pop()); if (hesapAdiMi(ad)) sonEkle(ad, true); if (!(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) pen?.kapat(); return; }
    if (!b) return; const s = b.dataset;
    if ('hesapPencere' in s) pen?.kapat(); else if ('arklar' in s) { pen?.kapat(); arkadasPencere(); }
    else if (s.takip) void takipDegis(b); else if ('tekrar' in s) void ara();
    else if (s.yeniden) { giris.value = s.yeniden; giris.focus(); void ara(); }
    else if ('hepsi' in s) { sonYaz([]); ciz(); giris.focus(); } else if (s.unut) { sonYaz(sonlar().filter(q => q.q !== s.unut)); ciz(); giris.focus(); }
  });
  const birak = degisince(() => { sonuc = null; if (sorgu()) void ara(); else ciz(); });
  // Telefonda klavye açılınca liste görünen alana sığsın
  const v = window.visualViewport, sigdir = () => d.style.setProperty('--ek-ah', v.height + 'px'); if (v) { sigdir(); v.addEventListener('resize', sigdir); }
  pen.soz.then(() => { pen = null; no++; clearTimeout(sayac); birak(); v?.removeEventListener('resize', sigdir); }); ciz(); giris.focus();
}
