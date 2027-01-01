// Arkadaşların ekranda görünen kısmı: liste penceresi, gelen davet kartı, selamlar ve yarış çubuğu.
import { K, temam, OYUNLAR, YER, TEPKI, GUN, arkadaslar, acikMi, acikSayi, adim, temizAd, hesapAdiMi, bugun, dinle, degis, davetYap, davetIptal, davetAc, arkadasSil, tepkiYolla, cagir, cevapla, gorunAyar, bilgiYenile, yokla, yarisKur, yarisim, yarisPuan, yarisBirak } from './arkadas.js?v=35';
import { rastKod, kodMu } from './hat.js?v=35';
import { ikon } from './ikon.js?v=35';
let C = null, T = null; const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), $ = (s, k = document) => k.querySelector(s);
const ner = (hal, tema = document.documentElement.dataset.theme ? '' : temam(), sinif = '') => `<span class="nerdy ${sinif}" data-anim="${hal}"${tema ? ` data-theme="${esc(tema)}"` : ''} aria-hidden="true"></span>`;
const WORDNERD = 'https://emirhan-ozz.github.io/WordNerdRevolution/'; // kendi deposunda durur, adresi aynı site olduğu için kaydı ortaktır
const simge = o => `<img src="${new URL(o === 'wordnerd' ? '../img/wordnerd.svg' : `../../${o}/assets/img/simge.svg`, import.meta.url).href}" alt="${OYUNLAR[o]}" title="${OYUNLAR[o]}">`;
const git = (oyun, yol) => { C.giderken?.(); if (oyun === 'wordnerd') { if (C.oyun !== oyun) location.href = WORDNERD; } else if (oyun === C.oyun) { if (location.hash === '#/' + yol) location.reload(); else location.hash = '#/' + yol; } else location.href = new URL(`../../${oyun}/#/${yol}`, import.meta.url).href; };
const sayi = n => Math.round(n).toLocaleString(T('tr-TR', 'en-GB')), sn = ms => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
const gecen = z => { const d = (Date.now() - z) / 6e4; return d < 2 ? T('az önce', 'just now') : d < 60 ? T(`${Math.round(d)} dakika önce`, `${Math.round(d)} minutes ago`) : d < 1440 ? T(`${Math.round(d / 60)} saat önce`, `${Math.round(d / 60)} hours ago`) : T(`${Math.round(d / 1440)} gün önce`, `${Math.round(d / 1440)} days ago`); };
/** Çağrılabilecek oyunlar: [oyun, adı, İngilizcesi, çağıranın yolu, gelenin yolu, tür]. Canlı oyunda iki kişi aynı masadadır;
 *  gelenin yolu ayrı yazılmamışsa yarıştır: ikisi aynı anda aynı oyunu kendi ekranında oynar, puanları karşılaşır */
const YAR = k => `yaris/${k}`, CAN = k => `canli/${k}`;
const CAGRI = [
  ['chessnerd', 'Canlı satranç', 'Live chess', (k, f) => `canli/${k}?ev=1&ark=${encodeURIComponent(f.kanal)}`,
    (k, f) => `canli/${k}?ark=${encodeURIComponent(f.kanal)}`], ['ballnerd', 'Canlı bilardo', 'Live pool', k => `canli/${k}?o=8`, CAN],
  ['tennisnerd', 'Canlı tenis', 'Live tennis', k => `canli/${k}?o=tenis&b=hizli`, CAN, 'tenis'], ['tennisnerd', 'Canlı masa tenisi', 'Live table tennis', k => `canli/${k}?o=masa&b=hizli`, CAN, 'masa'],
  ['candynerd', 'Telaş yarışı', 'Rush race', k => `telas/${k}`], ['noworrynerd', 'Sürpriz oyun yarışı', 'Surprise game race', YAR],
  ['runnerd', 'Sokak yarışı', 'Street race', YAR], ['fastnerd', 'Yol yarışı', 'Road race', YAR], ['blocknerd', 'Blok yarışı', 'Block race', YAR], ['fightnerd', 'Dövüş yarışı', 'Fight race', YAR],
  ['wordnerd', 'Günün kelimesi', 'Word of the day', () => '', () => ''],
];
const cagriBul = (oyun, tur) => CAGRI.find(x => x[0] === oyun && (x[5] || '') === (tur || '')) || CAGRI.find(x => x[0] === oyun), yarisMi = c => !c[4];

/* ---------- günün sonuçları ---------- */
const pn = g => sayi(g.p), GUNYAZ = { wordnerd: g => (g.d ? g.d + '/6' : 'X/6'), chessnerd: g => (g.c ? `✓ ${sn(g.ms)}` : '✗'), candynerd: pn, runnerd: pn, blocknerd: pn, fastnerd: g => sayi(g.m) + ' m', fightnerd: g => T(`${g.n}. sayfa`, `page ${g.n}`), tennisnerd: g => T(`${g.v} puan`, `${g.v} pts`), noworrynerd: g => g.m.map(x => ['▫️', '🥉', '🥈', '🥇'][x]).join(''), ballnerd: g => T(`${g.v} vuruş`, `${g.v} shots`) };
function skorTablo(l) {
  const t = bugun(), al = g => (g?.t === t ? g.s : {}), sat = [{ ad: T('Sen', 'You'), s: al(K.gun), ben: 1 }, ...l.filter(f => !f.bekliyor).map(f => ({ ad: f.ad, s: al(f.gun) }))], o = Object.keys(OYUNLAR).filter(x => sat.some(q => q.s[x])), en = Object.fromEntries(o.map(x => [x, Math.max(...sat.map(q => (q.s[x] ? GUN[x].puan(q.s[x]) : -1)))]));
  if (!o.length) return `<p class="ek-soluk">${T('Bugün henüz sonuç yok', 'No results yet today')}</p>`;
  return `<div class="ek-tas" tabindex="0" role="region" aria-label="${T('Günün sonuçları', "Today's results")}" style="--n:${o.length}"><table class="ek-skor"><thead><tr><th scope="col"><span class="ek-soluk">${T('Bugün', 'Today')}</span></th>${o.map(x => `<th scope="col">${simge(x)}</th>`).join('')}</tr></thead><tbody>${sat.map(q => `<tr${q.ben ? ' class="ben"' : ''}><th scope="row">${esc(q.ad)}</th>${o.map(x => (q.s[x] ? `<td${GUN[x].puan(q.s[x]) === en[x] && sat.length > 1 ? ' class="en"' : ''}>${GUNYAZ[x](q.s[x])}</td>` : '<td class="yok">–</td>')).join('')}</tr>`).join('')}</tbody></table></div>`;
}

/* ---------- liste penceresi ---------- */
let pen = null, acilan = '', kodAc = false;
const baglanti = kod => (C.adres || location.href.replace(/[#?].*$/, '')) + '#/arkadas/' + kod;
function macPencere(f) {
  const baslik = T(`${f.ad} ile maçlar`, `Matches with ${f.ad}`);
  const yol = '#/profil/' + (hesapAdiMi(f.hesap) ? encodeURIComponent(f.hesap) : '');
  const oyun = C.oyun === 'housenerd' ? Object.hasOwn(OYUNLAR, f.oyun) && f.oyun !== 'wordnerd' ? f.oyun : 'chessnerd' : C.oyun;
  const profil = C.oyun === 'wordnerd' ? WORDNERD + 'profile.html?u=' + encodeURIComponent(f.hesap)
    : oyun === C.oyun ? yol : new URL(`../../${oyun}/${yol}`, import.meta.url).href;
  const p = C.pencere(`<div class="ek-kutu"><h2>${esc(baslik)}</h2>
    ${hesapAdiMi(f.hesap) ? `<div class="ek-satir"><a class="ek-dug" href="${profil}">${T('Profili aç', 'Open profile')}</a></div>` : ''}
    <div role="region" aria-label="${T('Bu tarayıcıda', 'In this browser')}" aria-busy="true" data-ark-gecmis><p>${T('Maçlar yükleniyor…', 'Loading matches…')}</p></div></div>`, { sinif: 'ek-ark', ad: baslik });
  const alan = $('[data-ark-gecmis]', p.d);
  p.d.addEventListener('click', e => {
    if (!e.target.closest('a') || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    p.kapat(); pen?.kapat();
  });
  import('./profil.js?v=35').then(m => m.arkadasMaclari(alan, f, C)).catch(() => {
    alan.removeAttribute('aria-busy');
    alan.textContent = T('Maçlar alınamadı.', 'Could not load matches.');
  });
}
// Hesabı olan arkadaş NerdHouse'taki görünüşüyle durur; gelene kadar temasının Nerdy'si görünür. WordNerd'in oturumu ayrı olduğu için orada sorulmaz.
const gorunus = new Map(); // hesap → { yuz, unvan }
async function gorunusAl() {
  const l = arkadaslar().filter(f => !f.bekliyor && hesapAdiMi(f.hesap)); if (!l.length || C.oyun === 'wordnerd') return;
  try { const m = await import('./gorunum.js?v=35'); await Promise.all(l.map(async f => { const g = await m.hesapGorunusu(f.hesap, T); if (g) gorunus.set(f.hesap, g); })); } catch { return; }
  if (gorunus.size) ciz();
}
function kisi(f) {
  if (f.bekliyor) return `<li class="ek-kisi"><span class="ek-yuz">${ner('think', 'classic')}</span><div><b>${T('Davet açıldı', 'Invite opened')}</b><small>${T('Arkadaşın bekleniyor', 'Waiting for your friend')}</small></div><div class="ek-is"><button type="button" class="ek-dug yuv" data-sil="${esc(f.kanal)}" aria-label="${T('Daveti sil', 'Remove invite')}" title="${T('Daveti sil', 'Remove invite')}">${ikon('trash', 18)}</button></div></li>`;
  const a = acikMi(f), ac = acilan === f.kanal && a, g = gorunus.get(f.hesap);
  return `<li class="ek-kisi${a ? ' acik' : ''}"><span class="ek-yuz${g ? ' resim' : ''}">${g?.yuz || ner(a ? 'idle' : 'sleep', f.tema)}</span><div><b>${esc(f.ad)}</b><small>${g?.unvan ? `<em class="ek-unvan">${esc(g.unvan)}</em>` : ''}${a ? (YER[f.oyun] ? T(`Çevrimiçi · ${YER[f.oyun]}`, `Online · ${YER[f.oyun]}`) : T('Çevrimiçi', 'Online')) : T(`Son görülme: ${gecen(f.son || f.eklendi)}`, `Last seen ${gecen(f.son || f.eklendi)}`)}</small></div>
    <div class="ek-is"><button type="button" class="ek-dug ince" data-maclar="${esc(f.kanal)}">${T('Maçlar', 'Matches')}</button>${a ? `<button type="button" class="ek-dug yuv" data-salla="${esc(f.kanal)}" aria-label="${T('El salla', 'Wave')}" title="${T('El salla', 'Wave')}">${ikon('el', 20)}</button><button type="button" class="ek-dug ince ana" data-ac="${esc(f.kanal)}" aria-expanded="${ac}">${ikon('play', 16)}${T('Çağır', 'Invite')}</button>` : ''}<button type="button" class="ek-dug yuv" data-sil="${esc(f.kanal)}" aria-label="${T(`${esc(f.ad)}: arkadaşlıktan çıkar`, `Remove ${esc(f.ad)}`)}" title="${T('Arkadaşlıktan çıkar', 'Remove friend')}">${ikon('trash', 18)}</button></div>
    ${ac ? `<div class="ek-cagir">${[...CAGRI].sort((a, b) => (b[0] === C.oyun) - (a[0] === C.oyun)).map(([o, tr, en, , , tur]) => `<button type="button" class="ek-dug" data-cagir="${o}" data-tur="${tur || ''}" data-kim="${esc(f.kanal)}">${simge(o)}<span>${T(tr, en)}<br><small>${OYUNLAR[o]}</small></span></button>`).join('')}</div>` : ''}</li>`;
}
function govde() {
  const l = arkadaslar(), d = Object.keys(K.davet)[0];
  return `<h2>${T('Arkadaşlar', 'Friends')}</h2>
  <div class="ek-ben">${ner('wave')}<label class="ek-alan">${T('Adın', 'Your name')}<input id="ekAd" maxlength="20" autocomplete="nickname" value="${esc(temizAd(C.hesapAdi?.() || C.D.ad))}" ${C.hesapAdi?.() ? 'readonly' : ''} placeholder="${T('Oyuncu', 'Player')}"></label></div>
  ${l.length ? `<ul class="ek-liste">${l.map(kisi).join('')}</ul>` : `<div class="ek-bos">${ner('peek')}</div>`}
  ${d ? `<div class="ek-kutu" style="gap:8px"><p class="ek-soluk">${T('Tek kişilik bağlantı', 'Link for one person')}</p><div class="ek-satir"><input readonly id="ekBag" value="${esc(baglanti(d))}" aria-label="${T('Davet bağlantısı', 'Invite link')}"><button type="button" class="ek-dug ana" data-kopya>${ikon('copy', 18)}${T('Kopyala', 'Copy')}</button>${navigator.share ? `<button type="button" class="ek-dug" data-yolla>${ikon('paylas', 18)}${T('Yolla', 'Share')}</button>` : ''}<button type="button" class="ek-dug yuv" data-iptal="${d}" aria-label="${T('Bağlantıyı iptal et', 'Cancel link')}" title="${T('Bağlantıyı iptal et', 'Cancel link')}">${ikon('trash', 18)}</button></div></div>` : ''}
  <div class="ek-satir">${d ? '' : `<button type="button" class="ek-dug ana" data-ekle>${ikon('plus', 18)}${T('Arkadaş ekle', 'Add a friend')}</button>`}<button type="button" class="ek-dug" data-kodac aria-expanded="${kodAc}">${ikon('link', 18)}${T('Bana bağlantı geldi', 'I have a link')}</button>${C.araAc ? `<button type="button" class="ek-dug" data-oyuncuara>${ikon('ara', 18)}${T('Oyuncu ara', 'Find players')}</button>` : ''}</div>
  ${kodAc ? `<form class="ek-satir" id="ekKodF"><input id="ekKod" autocomplete="off" spellcheck="false" placeholder="${T('Bağlantıyı yapıştır', 'Paste the link')}" aria-label="${T('Davet bağlantısı', 'Invite link')}"><button class="ek-dug ana">${T('Ekle', 'Add')}</button></form>` : ''}
  <div><h3>${T('Günün sonuçları', "Today's results")}</h3>${skorTablo(l)}</div>
  <div class="ek-anahtar"><span id="ekG">${T('Çevrimiçi görün', 'Show me online')}</span><button type="button" role="switch" data-gorun aria-checked="${K.gorun}" aria-labelledby="ekG"></button></div>
  `;
}
function ciz() {
  if (!pen) return; const k = $('.ek-kutu', pen.d), o = document.activeElement, id = k.contains(o) ? o.id : '', yer = id && o.selectionStart, deg = id === 'ekKod' ? o.value : null, sec = k.contains(o) && !id ? (o.matches('.ek-tas') ? '.ek-tas' : ['ac', 'salla', 'sil', 'cagir', 'maclar', 'ekle', 'kopya', 'yolla', 'iptal', 'kodac', 'gorun'].filter(a => a in o.dataset).map(a => `[data-${a}="${o.dataset[a]}"]` + (a === 'cagir' ? `[data-tur="${o.dataset.tur}"]` : ''))[0]) : '';
  // Odaktaki düğme listeden kalktıysa (silinen arkadaş, iptal edilen bağlantı) odak pencerenin düğmelerinde kalır
  const kay = pen.d.scrollTop, yana = $('.ek-tas', k)?.scrollLeft; k.innerHTML = govde(); C.canlandir(k); pen.d.scrollTop = kay; if (yana) $('.ek-tas', k)?.scrollTo(yana, 0); const y = id ? $('#' + id, k) : sec ? $(sec, k) || $('[data-ekle], [data-kopya]', k) : null; if (y) { if (deg !== null) y.value = deg; y.focus({ preventScroll: true }); if (typeof yer === 'number') try { y.setSelectionRange(yer, yer); } catch { /* seçilemeyen alan */ } }
}
export function arkadasPencere() {
  if (pen) return; acilan = ''; kodAc = false; pen = C.pencere(`<div class="ek-kutu"></div>`, { sinif: 'ek-ark', ad: T('Arkadaşlar', 'Friends') }); const { d } = pen; ciz(); yokla(); void gorunusAl(); pen.soz.then(() => { pen = null; bilgiYenile(); if (kart && !kart.isConnected) { document.body.append(kart); C.canlandir(kart); } });
  d.addEventListener('input', e => { if (e.target.id !== 'ekAd') return; const a = temizAd(e.target.value); C.D.ad = a; C.sakla(); clearTimeout(adS); adS = setTimeout(() => { degis(k => { k.ad = a; }); bilgiYenile(); }, 600); });
  d.addEventListener('focusin', e => { if (e.target.id === 'ekBag') e.target.select(); });
  d.addEventListener('submit', e => { if (e.target.id !== 'ekKodF') return; e.preventDefault(); const v = $('#ekKod', d).value.trim().toLowerCase(), kod = v.split('/').pop().replace(/[^a-z0-9]/g, ''); if (ac(kod)) { kodAc = false; ciz(); } });
  d.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const s = b.dataset, f = K.ark[s.sil || s.salla || s.kim || s.maclar];
    if ('ekle' in s) { davetYap(); ciz(); $('#ekBag', d)?.focus(); } else if ('kopya' in s) C.kopyala($('#ekBag', d).value, T('Bağlantı kopyalandı', 'Link copied')); else if ('yolla' in s) navigator.share({ title: C.ad, text: T(`${adim()} seni Nerd oyunlarında arkadaş eklemek istiyor`, `${adim()} wants to add you as a friend in the Nerd games`), url: $('#ekBag', d).value }).catch(() => { });
    else if (s.iptal) { if (await C.sor(T('Davet bağlantısı silinsin mi?', 'Delete the invite link?'), T('Bağlantıyı yolladığın kişi artık onu kullanamaz.', 'The person you sent it to can no longer use it.'), T('Sil', 'Delete'))) davetIptal(s.iptal); ciz(); }
    else if ('oyuncuara' in s) { pen.kapat(); C.araAc(); }
    else if ('kodac' in s) { kodAc = !kodAc; ciz(); if (kodAc) $('#ekKod', d)?.focus(); }
    else if (s.sil && f) { const evet = f.bekliyor ? await C.sor(T('Bekleyen davet silinsin mi?', 'Delete the pending invite?'), T('Bağlantıyı yeniden açarsan tekrar eklenir.', 'Open the link again to add it back.'), T('Sil', 'Delete')) : await C.sor(T(`${f.ad} silinsin mi?`, `Remove ${f.ad}?`), T(`${f.ad} arkadaş listenden çıkar, sen de onun listesinden çıkarsın. Yeniden eklemek için yeni bir bağlantı gerekir.`, `${f.ad} leaves your list and you leave theirs. You will need a new link to add each other again.`), T('Sil', 'Remove')); if (evet) arkadasSil(f); }
    else if (s.salla && f) { tepkiYolla(f, 'wave'); b.disabled = true; setTimeout(() => { b.disabled = false; }, 3000); C.bildir(T(`${esc(f.ad)}: el salladın`, `You waved at ${esc(f.ad)}`)); }
    else if (s.ac) { acilan = acilan === s.ac ? '' : s.ac; ciz(); }
    else if (s.cagir && f) davetEt(f, s.cagir, s.tur);
    else if (s.maclar && f && !f.bekliyor) macPencere(f);
    else if ('gorun' in s) { gorunAyar(!K.gorun); b.setAttribute('aria-checked', K.gorun); }
  });
}
let adS = 0;
/** Arkadaşı oyuna çağırır ve beni de o oyunun odasına götürür */
export function davetEt(f, oyun, tur) { const kod = rastKod(10), c = cagriBul(oyun, tur); if (yarisMi(c)) yarisKur(f, oyun, kod); cagir(f, oyun, kod, c[5]); C.bildir(T(`${esc(f.ad)} çağrıldı`, `Invited ${esc(f.ad)}`)); setTimeout(() => { pen?.kapat(); git(oyun, c[3](kod, f)); }, 350); }
function ac(kod) {
  const s = davetAc(kod), y = { kendi: T('Bu senin kendi bağlantın. Onu arkadaşına yolla.', 'This is your own link. Send it to a friend.'), var: T('Bu arkadaş zaten listende.', 'This friend is already on your list.'), cok: T('Listende yer kalmadı (en çok 30 arkadaş).', 'Your list is full (30 friends at most).'), bozuk: T('Bu bağlantı eksik ya da hatalı.', 'This link is incomplete or wrong.') }[s]; C.bildir(y || T('Davet açıldı', 'Invite opened')); return !y;
}
/** #/arkadas/<kod> bağlantısıyla gelen kişi: önce ne olacağı söylenir, onaylarsa eklenir */
async function baglantiSor(kod) {
  if (!kodMu(kod)) return void ac(kod); if (K.davet[kod] || K.ark[kod]) { ac(kod); return arkadasPencere(); }
  const p = C.pencere(`<div class="ek-kutu"><h2>${T('Arkadaşlık daveti', 'Friend invite')}</h2><div class="ek-ben">${ner('love')}<label class="ek-alan">${T('Arkadaşın seni hangi adla görsün?', 'What name should your friend see?')}<input id="ekAd2" maxlength="20" autocomplete="nickname" value="${esc(temizAd(C.D.ad))}" placeholder="${T('Oyuncu', 'Player')}"></label></div><p class="ek-soluk">${T('Eklersen birbirinizin adını, hangi Nerd oyununda olduğunu ve günlük sonuçlarını görürsünüz; birbirinizi oyuna çağırabilirsiniz. Hesap gerekmez, istediğin an silebilirsin.', 'If you add them, you will see each other’s name, which Nerd game you are in and your daily results, and you can invite each other to play. No account needed, remove it any time.')}</p><div class="ek-satir" style="justify-content:flex-end"><button type="button" class="ek-dug" data-kapat="">${T('Vazgeç', 'Cancel')}</button><button type="button" class="ek-dug ana" data-kapat="evet">${ikon('plus', 18)}${T('Arkadaş ol', 'Become friends')}</button></div></div>`, { sinif: 'ek-ark', ad: T('Arkadaşlık daveti', 'Friend invite') });
  if (!$('.nerdy svg', p.d)) C.canlandir(p.d); let ad = temizAd(C.D.ad); $('#ekAd2', p.d).addEventListener('input', e => { ad = temizAd(e.target.value); }); if (await p.soz !== 'evet') return; C.D.ad = ad; C.sakla(); degis(k => { k.ad = ad; }); if (ac(kod)) arkadasPencere();
}
function adresBak() { const m = /^#\/arkadas\/([a-z0-9]+)/i.exec(location.hash); if (!m) return; const kod = m[1].toLowerCase(); history.replaceState(null, '', '#/'); setTimeout(() => baglantiSor(kod), 700); }

/* ---------- gelen davet ve selam kartı: arkadaş penceresi açıksa onun üstünde çıkar, başka bir pencere varsa kapanmasını bekler ---------- */
const sira = []; let kart = null;
function kartSira() { if (kart || !sira.length) return; const acik = $('dialog[open]'); if (acik && acik !== pen?.d) return void setTimeout(kartSira, 700); const s = sira.shift(); if (s.son < Date.now()) return kartSira(); kart = document.createElement('div'); kart.className = 'ek-davet'; kart.setAttribute('role', s.dug ? 'alertdialog' : 'status'); kart.setAttribute('aria-label', s.yazi); kart.innerHTML = `${ner(s.hal, s.tema)}<p>${esc(s.yazi)}</p>${s.dug ? `<div class="ek-satir"><button type="button" class="ek-dug" data-c="">${T('Şimdi olmaz', 'Not now')}</button><button type="button" class="ek-dug ana" data-c="1">${T('Geliyorum', 'Join')}</button></div>` : ''}`; (acik || document.body).append(kart); C.canlandir(kart); const el = kart, bit = v => { if (kart !== el) return; clearTimeout(z); el.remove(); kart = null; s.dug?.(v); setTimeout(kartSira, 300); }, z = setTimeout(() => bit(null), s.ms); el.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) bit(!!b.dataset.c); else if (!s.dug) bit(null); }); }
const kartEkle = s => { if (sira.length < 4) sira.push({ son: Date.now() + 9e4, ms: 4500, ...s }); kartSira(); };
function olay(ne, v) {
  if (ne === 'liste') { rozet(); if (pen && !kaydirma) { kaydirma = setTimeout(() => { kaydirma = 0; ciz(); }, 150); } }
  else if (ne === 'yeni') { kartEkle({ hal: 'cheer', tema: v.tema, yazi: T(`${v.ad} artık arkadaşın!`, `${v.ad} is now your friend!`) }); bilgiYenile(true); }
  else if (ne === 'dolu') C.bildir(T('Bu davet kullanılmış ya da karşı tarafın listesi dolu. Yeni bir bağlantı iste.', 'This invite was already used or their list is full. Ask for a new link.'), 4500);
  else if (ne === 'ayrildi') C.bildir(T(`${esc(v.ad)} arkadaş listenden çıktı`, `${esc(v.ad)} left your friends list`));
  else if (ne === 'tepki') kartEkle({ hal: v.t[0], tema: v.f.tema, yazi: `${v.f.ad}: ${T(v.t[1], v.t[2])}` });
  else if (ne === 'cevap') C.bildir(v.ev ? T(`${esc(v.f.ad)} geliyor!`, `${esc(v.f.ad)} is on the way!`) : T(`${esc(v.f.ad)} şu an oynayamıyor`, `${esc(v.f.ad)} cannot play right now`), 3500);
  else if (ne === 'davet') { const c = cagriBul(v.oyun, v.tur); kartEkle({ hal: 'wave', tema: v.f.tema, ms: 45000, son: Date.now() + 9e4, yazi: T(`${v.f.ad} seni çağırıyor: ${c[1]} (${OYUNLAR[v.oyun]})`, `${v.f.ad} invites you: ${c[2]} (${OYUNLAR[v.oyun]})`) + (C.mesgul?.() && !K.yaris?.ben?.b ? T('. Gidersen şu anki oyunun yarım kalır.', '. Joining leaves your current game.') : ''), dug: ev => { cevapla(v.f, v.kod, !!ev); if (!ev) return; if (yarisMi(c)) yarisKur(v.f, v.oyun, v.kod); setTimeout(() => git(v.oyun, (c[4] || c[3])(v.kod, v.f)), 200); } }); }
}
let kaydirma = 0;
export function rozet() { const n = acikSayi(); for (const b of document.querySelectorAll('.ek-ark-d')) { const r = $('.ek-rozet', b); r.hidden = !n; r.textContent = n; b.setAttribute('aria-label', n ? T(`Arkadaşlar, ${n} çevrimiçi`, `Friends, ${n} online`) : T('Arkadaşlar', 'Friends')); b.title = T('Arkadaşlar', 'Friends'); } }
const IKI = '<svg class="ek-iki" viewBox="0 0 38 28" width="33" height="25" aria-hidden="true"><g transform="rotate(8 27 13)"><rect x="17" y="3" width="19" height="19" rx="6.500" fill="#f2a33c"/><path d="M17 15h19v.500a6.500 6.500 0 0 1-6.500 6.500h-6a6.500 6.500 0 0 1-6.500-6.500z" fill="#d07d18"/><g fill="#fff" stroke="#1d2433" stroke-width="1.700"><circle cx="23.300" cy="11.500" r="3.300"/><circle cx="30.700" cy="11.500" r="3.300"/></g><circle cx="23.800" cy="11.700" r="1.300" fill="#1d2433"/><circle cx="30.200" cy="11.700" r="1.300" fill="#1d2433"/></g><g transform="rotate(-7 12 15)"><rect x="2" y="5" width="21" height="21" rx="7" fill="#6cc06f"/><path d="M2 18h21v1a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7z" fill="#3f8f4c"/><g fill="#fff" stroke="#1d2433" stroke-width="1.800"><circle cx="8.600" cy="14" r="3.700"/><circle cx="16.800" cy="14" r="3.700"/></g><circle cx="9.200" cy="14.200" r="1.500" fill="#1d2433"/><circle cx="16.200" cy="14.200" r="1.500" fill="#1d2433"/><path d="M10.700 20q2 1.500 4 0" fill="none" stroke="#1d2433" stroke-width="1.500" stroke-linecap="round"/></g></svg>';
export const arkadasDugmesi = (sinif = 'ek-d') => `<button type="button" class="${sinif} ek-ark-d">${IKI}<span class="ek-rozet" hidden></span></button>`;

/* ---------- yarış çubuğu ---------- */
/** Oyun sayfası çağırır. Bu kodla süren bir yarış yoksa null. Dönen: { ad, puan(p), bitti(p), kapat() } */
export function yaris(kod, { ust = false, cikisOnayi = true, kapaninca } = {}) {
  const ilk = yarisim(kod); if (!ilk) return null; const f = () => K.ark[ilk.kanal], el = document.createElement('div'); el.className = 'ek-yaris' + (ust ? ' ust' : ''); el.setAttribute('role', 'status'); document.body.append(el); document.documentElement.classList.add('yarista'); let puan = 0, son = !!ilk.ben?.b, acik = true;
  const ad = f().ad, tema = f().tema; el.innerHTML = `<div>${ner('idle')}<span><b data-b>0</b><small>${T('Sen', 'You')}</small></span></div><i>${T('yarış', 'race')}</i><div>${ner('idle', tema)}<span><b data-o>–</b><small>${esc(ad)}</small></span></div>`; C.canlandir(el);
  const yaz = () => { const y = K.yaris; if (!acik || y?.kod !== kod) return; const o = y.o; if (y.ben?.b) puan = y.ben.p; $('[data-b]', el).textContent = sayi(puan); $('[data-o]', el).textContent = o ? sayi(o.p) : '–'; const [bk, ok] = el.querySelectorAll(':scope > div'); bk.classList.toggle('once', puan > (o?.p ?? -1)); ok.classList.toggle('once', !!o && o.p > puan); if (son) sonuc(o); };
  const sonuc = o => { const bit = !!o?.b, [b1, b2] = el.querySelectorAll('.nerdy'), kaz = bit ? Math.sign(puan - o.p) : 0; const an = bit ? 'bitti' : o ? 'oynuyor' : 'yok'; if (el.dataset.an === an && !bit) return; el.dataset.an = an; el.classList.toggle('bitti', true); el.querySelectorAll('p, .ek-satir').forEach(q => q.remove());
    el.insertAdjacentHTML('beforeend', `<p>${!bit ? (o ? T(`${esc(ad)} hâlâ oynuyor`, `${esc(ad)} is still playing`) : T(`${esc(ad)} henüz başlamadı`, `${esc(ad)} has not started yet`)) : kaz > 0 ? T('Yarışı kazandın!', 'You won the race!') : kaz < 0 ? T(`${esc(ad)} kazandı`, `${esc(ad)} won`) : T('Berabere!', 'It is a tie!')}</p><div class="ek-satir"><button type="button" class="ek-dug ince" data-kp>${T('Kapat', 'Close')}</button>${bit && f() ? `<button type="button" class="ek-dug ince ana" data-rv>${T('Rövanş', 'Rematch')}</button>` : ''}</div>`); if (bit) { WN.nerdy(b1, kaz > 0 ? 'cheer' : kaz < 0 ? 'sad' : 'clap'); WN.nerdy(b2, kaz < 0 ? 'cheer' : kaz > 0 ? 'sad' : 'clap'); } };
  el.addEventListener('click', e => { if (e.target.closest('[data-kp]')) { yarisBirak(); kapat(); kapaninca?.(); } else if (e.target.closest('[data-rv]')) { const q = f(); if (q && acikMi(q)) davetEt(q, C.oyun); else C.bildir(T(`${esc(ad)} şu an çevrimiçi değil`, `${esc(ad)} is not online right now`)); } });
  const birak = dinle(ne => { if (ne === 'yaris' || ne === 'liste') yaz(); }), gitme = e => { if (!son && puan > 0) e.preventDefault(); }; addEventListener('beforeunload', gitme);
  // Oyun sürerken sayfadaki bir bağlantıya basmak: önce sorulur
  const cikis = async e => { const a = e.target.closest?.('a[href^="#"]'); if (!a || son || !puan || e.defaultPrevented) return; e.preventDefault(); e.stopPropagation(); if (await C.sor(T('Yarıştan çıkılsın mı?', 'Leave the race?'), T(`Puanın ${sayi(puan)} olarak yazılır, geri dönüp devam edemezsin.`, `Your score is recorded as ${sayi(puan)} and you cannot come back to it.`), T('Çık', 'Leave'))) location.hash = a.getAttribute('href'); }; if (cikisOnayi) document.addEventListener('click', cikis, true);
  const kapat = () => { if (!acik) return; acik = false; birak(); removeEventListener('beforeunload', gitme); document.removeEventListener('click', cikis, true); document.documentElement.classList.remove('yarista'); el.remove(); }; yarisPuan(kod, 0); yaz();
  return { ad, get bittiMi() { return son; }, puan(p) { if (son) return; puan = Math.round(p); yarisPuan(kod, puan); yaz(); }, bitti(p) { if (son) return; puan = Math.round(p); son = true; yarisPuan(kod, puan, true); yaz(); }, kapat() { if (acik && !son && puan > 0) { yarisPuan(kod, puan, true); } kapat(); } };
}

export function ekranKur(c) {
  // Yazı seçilirken fare pencerenin dışında bırakılırsa tarayıcı basışı pencereye yazar; "dışına basıldı" sayılıp pencere kapanmasın (oyunların kendi pencerelerinde de)
  let basilan = null; addEventListener('pointerdown', e => { basilan = e.target; }, true); addEventListener('click', e => { if (e.isTrusted && e.target.tagName === 'DIALOG' && basilan !== e.target) e.stopPropagation(); }, true);
  C = c; T = c.T; dinle(olay); document.addEventListener('click', e => { if (e.target.closest?.('.ek-ark-d')) arkadasPencere(); }); addEventListener('hashchange', adresBak); adresBak();
}
