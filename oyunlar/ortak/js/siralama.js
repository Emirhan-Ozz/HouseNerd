// Ortak sıralama sayfası (#/siralama; docs/plan.md bölüm 4 ve 5). Oyun yalnızca modlarını ve bir satırın nasıl yazılacağını verir:
//   export default (ic, k) => siralama(ic, { ...k, oyun: 'runnerd', T, modlar, yaz });
//   modlar: [{ id, ad: ['Türkçe', 'English'], yon?: 'artan', galibiyet?: true }]   galibiyet: yerel listede en iyi yerine son maçlar
//   modlar'da resim (güvenilir HTML) varsa mod seçici resimli ızgara olur · tekil?: true → yerel listede yalnız en iyisi (biriken ölçüler)
//   mod: açılışta seçili mod · secildi(mod): seçim değişince · altBaslik(mod) → seçicinin altına yazılacak güvenilir HTML
//   alt?: { ad: ['Türkçe', 'English'], secenekler() → [[değer, yazı]] } modun ikinci seçimi (BlockNerd'de bölüm); seçilen s.alt'tır, c.alt açılıştaki değerdir
//   yerel?(alt) → "Bu tarayıcıda" listesi geçmiş yerine buradan: [{ mod, puan, ayrinti, baslik }]
//   eski?() → { puan, ayrinti?, t? }: sonuç geçmişi tutulmadan önceki en iyi; geçmişte daha iyisi yoksa listenin başına yazılır
//   ozet?: true → en iyi listesinin üstünde galibiyet/mağlubiyet sayısı · donemsiz?: true → o modda dönem seçimi gizlenir · not?: ['Türkçe', 'English'] → o modda listenin üstünde açıklama
//   yaz(s, { T, sayi }) → { deger, ek: [], rozet? }   düz metin. s: { mod, puan, ayrinti, sonuc, yerel }. Ayrıntıda alan eksik olabilir. rozet: adın yanında işaret.
//   detay?(s) → güvenilir HTML ('' yoksa): satır açılınca görünür (FightNerd'de build) · detayAdi: ['Türkçe', 'English']
//   cagri(secim, sayfa, boyut) → [rpc, args]: hn_siralama yerine başka okuma (aynı yanıt biçimi) · donemsiz: true → dönem seçimi yok
//   siralama: false → sunucu sıralaması yok, yalnızca bu tarayıcıdaki maç geçmişi (8BallNerd).
// SQL, ağ ya da oturum yokken de açılır; bu tarayıcıdaki sonuçlar her durumda görünür.
import { uyeMi, rpc, degisince } from './hesap.js?v=34';
import { gecmis } from './sonuc.js?v=34';
import { renkVer, unvan, yuzCiz } from './gorunum.js?v=34';

const BOYUT = 25, BEKLEME = 12_000;
const DONEMLER = [['gun', 'Bugün', 'Today'], ['hafta', 'Bu hafta', 'This week'], ['ay', 'Bu ay', 'This month'], ['tum', 'Tüm zamanlar', 'All time']];
const KAPSAMLAR = [['herkes', 'Herkes', 'Everyone'], ['takip', 'Takip ettiklerim', 'Following']];
const secimler = new Map(); // oyun → { mod, donem, kapsam }: sayfaya dönünce ve dil değişince kalır

const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/** Büyük sayılar kısaltılır (1,2 Tn); tam hali satırın ipucunda durur. */
function bicimci(T) {
  const yer = T('tr-TR', 'en-GB');
  return n => {
    if (!Number.isFinite(n)) return '–';
    const a = Math.abs(n);
    return new Intl.NumberFormat(yer, a >= 1e15 ? { notation: 'scientific', maximumFractionDigits: 2 }
      : a >= 1e9 ? { notation: 'compact', maximumFractionDigits: 2 } : { maximumFractionDigits: 2 }).format(n);
  };
}

let stil = null;
function stilYukle() {
  return stil ||= new Promise(tamam => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = new URL('../css/siralama.css?v=34', import.meta.url).href;
    l.onload = () => tamam();
    l.onerror = () => { stil = null; l.remove(); tamam(); }; // biçimsiz de okunur
    setTimeout(tamam, 3000);
    document.head.append(l);
  });
}

export default async function siralama(ic, c) {
  const { oyun, T, modlar, yaz, cagri, donemsiz } = c, sunuculu = c.siralama !== false, sayi = bicimci(T), arac = { T, sayi };
  const baslikYazi = sunuculu ? T('Sıralama', 'Leaderboard') : T('Maç geçmişi', 'Match history');
  c.baslik?.(baslikYazi);
  await stilYukle();

  const s = secimler.get(oyun) || { mod: modlar[0].id, donem: 'tum', kapsam: 'herkes' };
  secimler.set(oyun, s);
  if (c.mod && modlar.some(m => m.id === c.mod)) s.mod = c.mod;
  if (!modlar.some(m => m.id === s.mod)) s.mod = modlar[0].id;
  const simdikiMod = () => modlar.find(m => m.id === s.mod);
  if (c.alt !== undefined && c.alt !== null) s.alt = String(c.alt);
  // Modun alt seçimi; tanımsız ya da listede olmayan değer ilk seçeneğe döner.
  const altSecici = () => {
    const a = simdikiMod().alt;
    if (!a) return '';
    const l = a.secenekler();
    if (!l.some(([v]) => v === s.alt)) s.alt = l[0][0];
    return `<label class="srl-secici"><span>${esc(T(...a.ad))}</span><select data-alt>${l.map(([v, y]) => `<option value="${esc(v)}"${v === s.alt ? ' selected' : ''}>${esc(y)}</option>`).join('')}</select></label>`;
  };

  // Seçim grubu: ok tuşlarıyla gezilir, sekme tuşu gruba bir kez uğrar.
  const grup = (ad, etiket, liste, sinif = 'srl-grup') => `<div class="${sinif} srl-${ad}" role="radiogroup" data-grup="${ad}" aria-label="${esc(etiket)}">${liste.map(([v, y, resim]) =>
    `<button type="button" role="radio" data-v="${esc(v)}" aria-checked="${v === s[ad]}" tabindex="${v === s[ad] ? 0 : -1}">${resim ? `${resim}<span>${esc(y)}</span>` : esc(y)}</button>`).join('')}</div>`;
  const modEtiketi = T('Mod', 'Mode');
  const modSecici = modlar.length < 2 ? '' : modlar.some(m => m.resim)
    ? grup('mod', modEtiketi, modlar.map(m => [m.id, T(...m.ad), m.resim]), 'srl-izgara')
    : modlar.length > 6
    ? `<label class="srl-secici"><span>${modEtiketi}</span><select data-mod>${modlar.map(m => `<option value="${esc(m.id)}"${m.id === s.mod ? ' selected' : ''}>${esc(T(...m.ad))}</option>`).join('')}</select></label>`
    : grup('mod', modEtiketi, modlar.map(m => [m.id, T(...m.ad)]));

  // section değil: oyunların "section > p" kuralları içeriye karışmasın.
  const kutu = document.createElement('div');
  kutu.className = 'srl';
  kutu.innerHTML = `<h1>${baslikYazi}</h1>${sunuculu ? `${modSecici}${c.altBaslik ? '<div class="srl-altbaslik"></div>' : ''}${modlar.some(m => m.alt) ? '<div data-alt-alan></div>' : ''}
    <div class="srl-suzgec">${grup('kapsam', T('Kimler', 'Who'), KAPSAMLAR.map(([v, tr, en]) => [v, T(tr, en)]))}${donemsiz ? '' : grup('donem', T('Dönem', 'Period'), DONEMLER.map(([v, tr, en]) => [v, T(tr, en)]))}</div>
    <p class="srl-soluk" data-mod-not hidden></p>
    <p class="srl-durum" role="status"></p>
    <div class="srl-sunucu"></div>` : ''}
    <div class="srl-yerel"></div>`;
  ic.replaceChildren(kutu);
  const bul = q => kutu.querySelector(q);
  const modaUy = () => {
    const m = simdikiMod(), donem = bul('[data-grup="donem"]'), not = bul('[data-mod-not]');
    if (donem) donem.hidden = !!m.donemsiz;
    const secim = bul('[data-alt-alan]');
    if (secim) { secim.innerHTML = altSecici(); secim.hidden = !m.alt; }
    const alt = bul('.srl-altbaslik');
    if (alt) alt.innerHTML = c.altBaslik(s.mod);
    if (not) { not.textContent = m.not ? T(...m.not) : ''; not.hidden = !m.not; }
  };
  modaUy();

  let kapali = false, sira = 0, sayfa = 1, hal = '';

  /* ---------- satırlar ---------- */
  const anlat = o => {
    try { const r = yaz(o, arac) || {}; return { deger: String(r.deger ?? sayi(o.puan)), ek: (r.ek || []).filter(Boolean).join(' · '), rozet: r.rozet ? `<em class="srl-rozet">${esc(r.rozet)}</em>` : '' }; }
    catch (e) { console.warn('sıralama satırı', e); return { deger: sayi(o.puan), ek: '' }; }
  };
  // Açılır ayrıntı: oyun detay() verdiyse satırın altında durur.
  const acilir = o => {
    let h = '';
    try { h = c.detay?.(o) || ''; } catch (e) { console.warn('sıralama ayrıntısı', e); }
    return h && `<details class="srl-detay"><summary>${esc(T(...(c.detayAdi || ['Ayrıntı', 'Details'])))}</summary>${h}</details>`;
  };
  const tarih = t => { const d = new Date(t); return Number.isNaN(+d) ? '' : d.toLocaleDateString(T('tr-TR', 'en-GB'), { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }); };
  const tam = n => (Number.isFinite(n) ? n.toLocaleString(T('tr-TR', 'en-GB')) : '');

  function sunucuSatiri(r, galibiyet) {
    const puan = Number(r.puan), o = { mod: s.mod, puan, ayrinti: r.ayrinti || {}, sonuc: null, yerel: false }, a = galibiyet ? { deger: `${sayi(puan)} ${T('galibiyet', puan === 1 ? 'win' : 'wins')}`, ek: '', rozet: '' } : anlat(o), detay = galibiyet ? '' : acilir(o);
    if (galibiyet && Number.isSafeInteger(o.ayrinti.mac_sayisi) && o.ayrinti.mac_sayisi > 0) {
      const n = o.ayrinti.mac_sayisi, oran = Math.round(100 * puan / n);
      a.ek = T(`${sayi(n)} maç · %${oran} galibiyet`, `${sayi(n)} ${n === 1 ? 'match' : 'matches'} · ${oran}% wins`);
    }
    const ad = String(r.ad ?? '?'), rutbe = unvan(r.avatar, T);
    return `<li class="${[r.ben && 'srl-ben', detay && 'srl-acilir'].filter(Boolean).join(' ')}"><b class="srl-n">${sayi(Number(r.sira))}</b><i class="srl-harf" aria-hidden="true">${esc([...ad][0]?.toLocaleUpperCase(T('tr-TR', 'en-GB')) || '?')}</i><span class="srl-kim"><span class="srl-adk"><a class="srl-ad" href="#/profil/${encodeURIComponent(ad)}" title="${esc(ad)}">${esc(ad)}</a>${r.ben ? ` <em>${T('(sen)', '(you)')}</em>` : ''}${a.rozet}</span><small>${rutbe ? `<b>${esc(rutbe)}</b> · ` : ''}${esc([a.ek, tarih(r.t)].filter(Boolean).join(' · '))}</small></span><span class="srl-deger" title="${esc(tam(puan))}">${esc(a.deger)}</span>${detay}</li>`;
  }

  /* ---------- sunucu ---------- */
  function durum(yazi) { const e = bul('.srl-durum'); if (e) e.textContent = yazi; }
  function goster(yeniHal, html, yazi = '') {
    hal = yeniHal;
    const e = bul('.srl-sunucu');
    e.dataset.hal = yeniHal;
    e.removeAttribute('aria-busy');
    e.innerHTML = html;
    durum(yazi);
  }
  const ileti = (yeniHal, baslik, yazi, dugme = '') =>
    goster(yeniHal, `<div class="srl-ileti"><h2>${baslik}</h2>${yazi ? `<p>${yazi}</p>` : ''}${dugme}</div>`, baslik);
  const yeniden = () => `<button type="button" class="srl-dug" data-yeniden>${T('Yeniden dene', 'Try again')}</button>`;
  const girisDugmesi = () => `<button type="button" class="srl-dug" data-giris>${T('Giriş yap', 'Sign in')}</button>`;

  async function yukle() {
    if (!sunuculu) return;
    const no = ++sira;
    if (s.kapsam === 'takip' && !uyeMi()) return ileti('giris', T('Giriş gerekli', 'Sign in needed'), T('Takip ettiklerini görmek için giriş yap.', 'Sign in to see the players you follow.'), girisDugmesi());
    const e = bul('.srl-sunucu');
    e.setAttribute('aria-busy', 'true');
    e.dataset.hal = hal = 'yukleniyor';
    e.innerHTML = `<div class="srl-ileti"><span class="srl-don" aria-hidden="true"></span><p>${T('Sıralama yükleniyor…', 'Loading the leaderboard…')}</p></div>`;
    durum(T('Yükleniyor', 'Loading'));
    let sure;
    const r = await Promise.race([
      rpc(...(cagri ? cagri(s, sayfa, BOYUT) : ['hn_siralama', { p_oyun: oyun, p_mod: s.mod, p_donem: s.donem, p_kapsam: s.kapsam, p_sayfa: sayfa, p_boyut: BOYUT }])),
      new Promise(ok => { sure = setTimeout(() => ok({ hata: 'sunucu' }), BEKLEME); }),
    ]);
    clearTimeout(sure);
    if (kapali || no !== sira) return;
    const v = r.veri;
    // Fonksiyon yayında değil ya da bu modun satırı henüz eklenmemiş.
    if (r.hata === 'fonksiyon' || v?.error === 'err_bad_request') return ileti('kapali', T('Sıralama henüz açılmadı', 'The leaderboard is not open yet'), T('Sonuçların bu tarayıcıda duruyor.', 'Your results are kept in this browser.'));
    if (r.hata === 'oturum') return ileti('giris', T('Giriş gerekli', 'Sign in needed'), T('Oturumun kapanmış. Yeniden giriş yap.', 'You have been signed out. Sign in again.'), girisDugmesi());
    if (r.hata === 'sinir' || v?.error === 'err_rate_limit') return ileti('hata', T('Çok fazla istek', 'Too many requests'), T('Biraz bekleyip yeniden dene.', 'Wait a moment and try again.'), yeniden());
    if (r.hata === 'sunucu') return ileti('hata', T('Sunucuya ulaşılamadı', 'Could not reach the server'), T('Bağlantını kontrol edip yeniden dene.', 'Check your connection and try again.'), yeniden());
    if (!v?.ok || !Array.isArray(v.satirlar)) return ileti('hata', T('Sıralama alınamadı', 'Could not load the leaderboard'), '', yeniden());
    ciz(v);
  }

  function ciz(v) {
    const toplam = Number(v.toplam) || 0, sayfaSayisi = Math.max(1, Math.ceil(toplam / BOYUT));
    if (sayfa > sayfaSayisi) { sayfa = sayfaSayisi; return void yukle(); }
    const uye = uyeMi(), satir = r => sunucuSatiri(r, v.galibiyet);
    let altNot = '';
    if (!uye) altNot = `<div class="srl-not">${girisDugmesi()}</div>`;
    else if (!v.ben) altNot = `<div class="srl-not"><p>${T('Bu listede henüz sonucun yok.', 'You have no result on this list yet.')}</p></div>`;
    else if (!v.satirlar.some(r => r.ben)) altNot = `<div class="srl-kendi"><h2>${T('Senin sıran', 'Your rank')}</h2><ol class="srl-liste">${satir(v.ben)}</ol></div>`;
    const takipNotu = s.kapsam === 'takip' && toplam <= 1 ? `<p class="srl-soluk">${T('Oyuncuları WordNerd profillerinden takip edebilirsin.', 'Follow players from their WordNerd profiles.')}</p>` : '';
    const sinirNotu = v.satirlar.some(r => r.dogrulama === 'sinir') ? `<span class="srl-bilgi" tabindex="0" role="note" title="${T('Bu puanlar tarayıcıdan gelir; sunucu yalnızca süre ve üst sınır denetler.', 'These scores come from the browser; the server only checks time and upper limits.')}" aria-label="${T('Bu puanlar tarayıcıdan gelir; sunucu yalnızca süre ve üst sınır denetler.', 'These scores come from the browser; the server only checks time and upper limits.')}">i</span>` : '';
    const liste = v.satirlar.length
      ? `<ol class="srl-liste" aria-label="${T('Sıralama', 'Leaderboard')}">${v.satirlar.map(satir).join('')}</ol>`
      : `<div class="srl-ileti"><h2>${T('Henüz sonuç yok', 'No results yet')}</h2><p>${s.donem === 'tum' ? T('İlk sırayı sen al.', 'Be the first on the list.') : T('Bu dönemde henüz kimse oynamadı.', 'Nobody has played in this period yet.')}</p></div>`;
    const sayfalar = sayfaSayisi > 1 ? `<div class="srl-sayfa"><button type="button" class="srl-dug" data-sayfa="-1"${sayfa <= 1 ? ' disabled' : ''}>${T('Önceki', 'Previous')}</button><span>${sayi(sayfa)} / ${sayi(sayfaSayisi)}</span><button type="button" class="srl-dug" data-sayfa="1"${sayfa >= sayfaSayisi ? ' disabled' : ''}>${T('Sonraki', 'Next')}</button></div>` : '';
    const no = sira;
    goster(v.satirlar.length ? 'liste' : 'bos', liste + sayfalar + altNot + takipNotu + sinirNotu,
      toplam ? T(`${tam(toplam)} oyuncu`, `${tam(toplam)} ${toplam === 1 ? 'player' : 'players'}`) : T('Henüz sonuç yok', 'No results yet'));
    // Satırlar baş harfle çizilir, avatarlar sonra gelir.
    const kisiler = [...v.satirlar, v.ben], gecerli = () => !kapali && no === sira;
    kutu.querySelectorAll('.srl-sunucu .srl-liste > li').forEach((li, i) => {
      const avatar = kisiler[i]?.avatar, harf = li.querySelector('.srl-harf');
      renkVer(li, avatar);
      void yuzCiz(harf, avatar, gecerli).then(oldu => oldu && harf.classList.add('resim'));
    });
  }

  /* ---------- bu tarayıcıdaki sonuçlar ---------- */
  const DURUM = { bekliyor: ['gönderilecek', 'waiting to be sent'], dogrulaniyor: ['doğrulama bekliyor', 'awaiting verification'], ret: ['kabul edilmedi', 'not accepted'] };
  const SONUC = { kazandi: ['Kazandın', 'Won'], kaybetti: ['Kaybettin', 'Lost'], berabere: ['Berabere', 'Draw'] };

  let yerelSira = 0;
  async function yerelCiz() {
    const no = ++yerelSira, m = simdikiMod();
    const hepsi = await gecmis(oyun);
    if (kapali || no !== yerelSira) return;
    let l = m.yerel ? m.yerel(s.alt) : sunuculu ? hepsi.filter(k => k.mod === s.mod) : hepsi;
    const macli = !sunuculu || m.galibiyet;
    let ozet = '';
    if (macli || m.ozet) {
      const say = x => l.filter(k => k.sonuc === x).length, g = say('kazandi'), y = say('kaybetti'), b = say('berabere');
      if (g + y + b) ozet = T(`${g} galibiyet · ${y} mağlubiyet · ${b} beraberlik`, `${g} won · ${y} lost · ${b} drawn`);
    }
    if (macli) {
      l = l.slice(0, sunuculu ? 10 : 50);
    } else if (!m.yerel) {
      const yon = m.yon === 'artan' ? 1 : -1;
      l = l.filter(k => Number.isFinite(k.puan)).sort((a, b) => yon * (a.puan - b.puan) || a.t - b.t);
      const e = m.eski?.();
      if (e && !(l.length && yon * (l[0].puan - e.puan) <= 0)) l.unshift({ mod: m.id, ...e, baslik: e.t ? null : T('En iyin', 'Your best') });
      l = l.slice(0, m.tekil ? 1 : 10);
    }
    const satir = (k, i) => {
      const o = { mod: k.mod, puan: k.puan, ayrinti: k.ayrinti || {}, sonuc: k.sonuc, yerel: true }, a = anlat(o), detay = acilir(o);
      const d = k.sunucu === 'bekliyor' ? 'dogrulaniyor' : ['gonderildi', 'yerel'].includes(k.durum) ? '' : k.durum;
      const rakip = typeof k.rakip === 'string' ? k.rakip : k.rakip?.ad, sonuc = SONUC[k.sonuc] ? T(...SONUC[k.sonuc]) : '';
      const modAdi = !sunuculu && modlar.length > 1 ? modlar.find(x => x.id === k.mod)?.ad : null;
      const ust = k.baslik ?? (macli ? [sonuc, rakip].filter(Boolean).join(' · ') || tarih(k.t) : tarih(k.t));
      const alt = [macli && ust !== tarih(k.t) ? tarih(k.t) : '', modAdi && T(...modAdi), a.ek, DURUM[d] && T(...DURUM[d])].filter(Boolean).join(' · ');
      return `<li${detay ? ' class="srl-acilir"' : ''}><b class="srl-n">${i + 1}</b><span class="srl-kim"><span class="srl-adk"><span class="srl-ad" title="${esc(ust)}">${esc(ust)}</span>${a.rozet}</span><small>${esc(alt)}</small></span><span class="srl-deger" title="${esc(tam(k.puan))}">${k.puan === null && macli ? '' : esc(a.deger)}</span>${detay}</li>`;
    };
    bul('.srl-yerel').innerHTML = `<h2>${T('Bu tarayıcıda', 'In this browser')}</h2>${ozet ? `<p class="srl-soluk">${ozet}</p>` : ''}${l.length
      ? `<ol class="srl-liste srl-yerel-l">${l.map(satir).join('')}</ol>`
      : `<p class="srl-soluk">${macli ? T('Burada henüz kayıtlı maç yok.', 'No saved matches here yet.') : T('Burada henüz kayıtlı sonuç yok.', 'No saved results here yet.')}</p>`}`;
  }

  /* ---------- etkileşim ---------- */
  function sec(ad, v) {
    if (s[ad] === v) return;
    s[ad] = v; sayfa = 1;
    for (const b of kutu.querySelectorAll(`[data-grup="${ad}"] button`)) { const bu = b.dataset.v === v; b.setAttribute('aria-checked', bu); b.tabIndex = bu ? 0 : -1; }
    if (ad === 'mod') { modaUy(); yerelCiz(); c.secildi?.(v); }
    yukle();
  }
  kutu.addEventListener('click', e => {
    // Satırın boş yerine basmak da ayrıntıyı açar
    const li = e.target.closest('li.srl-acilir');
    if (li && !e.target.closest('a, button, details')) { const d = li.querySelector('details'); d.open = !d.open; return; }
    const b = e.target.closest('button');
    if (!b) return;
    const g = b.closest('[data-grup]');
    if (g) return sec(g.dataset.grup, b.dataset.v);
    if (b.dataset.sayfa) { sayfa += +b.dataset.sayfa; yukle().then(() => { if (!kapali) bul('.srl-sayfa button:not([disabled])')?.focus(); }); return; }
    if ('yeniden' in b.dataset) return void yukle();
    // Giriş penceresi üst menüdeki düğmenindir (hesap-menu.js).
    if ('giris' in b.dataset) document.querySelector('.ek-hesap')?.click();
  });
  kutu.addEventListener('change', e => {
    if (e.target.matches('select[data-mod]')) sec('mod', e.target.value);
    if (e.target.matches('select[data-alt]')) { s.alt = e.target.value; sayfa = 1; yerelCiz(); yukle(); }
  });
  kutu.addEventListener('keydown', e => {
    const g = e.target.closest('[data-grup]');
    if (!g || e.altKey || e.ctrlKey || e.metaKey) return;
    const l = [...g.querySelectorAll('button')], i = l.indexOf(e.target);
    const n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: l.length - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault(); e.stopPropagation();
    const h = l[(n + l.length) % l.length];
    h.focus(); sec(g.dataset.grup, h.dataset.v);
  });

  const agGeldi = () => { if (hal === 'hata') yukle(); };
  addEventListener('online', agGeldi);
  const birak = degisince(() => { sayfa = 1; yukle(); yerelCiz(); });
  yerelCiz();
  yukle();
  return () => { kapali = true; birak(); removeEventListener('online', agGeldi); };
}
