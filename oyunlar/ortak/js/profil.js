// Ortak profil ve arkadaşların bu tarayıcıdaki maçları.
import { ben, uyeMi, rpc, degisince } from './hesap.js?v=34';
import { sor } from './hesap-menu.js?v=34';
import { gecmis } from './sonuc.js?v=34';
import { OYUNLAR } from './arkadas.js?v=34';
import { EV } from './ev.js?v=34';
import { kapakHtml, renkVer, stilYukle as gorunumStili, unvan, yuzCiz } from './gorunum.js?v=34';

const WORDNERD = 'https://emirhan-ozz.github.io/WordNerdRevolution/';
const OYUN = Object.keys(OYUNLAR).filter(o => o !== 'wordnerd');
const BOYUT = 20;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const profilYolu = ad => '#/profil' + (ad ? '/' + encodeURIComponent(ad) : '');
const wordProfil = ad => WORDNERD + 'profile.html?u=' + encodeURIComponent(ad);
const rakipAdi = s => typeof s.rakip === 'string' ? s.rakip : s.rakip?.ad;
const SONUC = { kazandi: ['Galibiyet', 'Win'], kaybetti: ['Mağlubiyet', 'Loss'], berabere: ['Beraberlik', 'Draw'] };
const DURUM = {
  bekliyor: ['Gönderim bekliyor', 'Awaiting submission'], dogrulaniyor: ['Doğrulama bekliyor', 'Awaiting verification'],
  ret: ['Kabul edilmedi', 'Rejected'], reddedildi: ['Kabul edilmedi', 'Rejected'],
  anlasmazlik: ['Anlaşmazlık', 'Disputed'], tek_tarafli: ['Tek taraflı bildirim', 'One-sided report'],
};

let stil;
function stilYukle() {
  if (stil) return;
  stil = document.createElement('link');
  stil.rel = 'stylesheet';
  stil.href = new URL('../css/profil.css?v=34', import.meta.url).href;
  stil.onerror = () => { stil.remove(); stil = null; };
  document.head.append(stil);
}

function istek(ad, args) {
  let sure;
  return Promise.race([
    rpc(ad, args),
    new Promise(ok => { sure = setTimeout(() => ok({ hata: 'sunucu' }), 12_000); }),
  ]).finally(() => clearTimeout(sure));
}

async function yerel(oyun, sahip) {
  const liste = await Promise.all((sahip ? [sahip, null] : [null]).map(id => gecmis(oyun, { sahip: id })));
  return liste.flat().sort((a, b) => b.t - a.t);
}

function satirArac({ T, modlar = [], yaz, detay: ayrintiHtml, detayAdi = ['Ayrıntı', 'Details'] }) {
  const yer = T('tr-TR', 'en-GB');
  const sayi = n => Number.isFinite(n) ? n.toLocaleString(yer, { maximumFractionDigits: 2 }) : '';
  const tarih = t => t && Number.isFinite(+new Date(t)) ? new Date(t).toLocaleDateString(yer) : '';
  const cevir = (l, k) => Object.hasOwn(l, k) ? T(...l[k]) : '';
  const modAdi = m => { const ad = modlar.find(x => x.id === m)?.ad; return ad ? T(...ad) : m; };
  const olcu = s => yaz?.({ ...s, ayrinti: s.ayrinti || {} }, { T, sayi }) || {};
  const satir = (s, arkadas = false) => {
    const rakip = rakipAdi(s), sonuc = cevir(SONUC, s.sonuc);
    const a = !arkadas ? olcu(s) : {};
    const durum = s.sunucu === 'bekliyor' ? 'dogrulaniyor'
      : s.tur === 'sonuc' && s.durum === 'bekliyor' ? 'dogrulaniyor' : s.durum;
    const detay = [tarih(s.t), arkadas && modAdi(s.mod), !arkadas && rakip ? modAdi(s.mod) : '',
      cevir(DURUM, durum), ...(a.ek || [])].filter(Boolean);
    const puan = s.puan == null || s.tur === 'mac' ? '' : a.deger ?? sayi(s.puan);
    const h = !arkadas && ayrintiHtml?.({ ...s, ayrinti: s.ayrinti || {} }) || '';
    const rozet = a.rozet ? ` <em class="hn-rozet">${esc(a.rozet)}</em>` : '';
    return `<li${h ? ' class="hn-acilir"' : ''}><div><b>${esc(arkadas ? [OYUNLAR[s.oyun], sonuc].filter(Boolean).join(' · ')
      : [sonuc, rakip].filter(Boolean).join(' · ') || modAdi(s.mod) || T('Oyun', 'Game'))}</b>${rozet}<small>${esc(detay.join(' · '))}</small></div>${puan === '' ? '' : `<strong>${esc(puan)}</strong>`}${h ? `<details class="hn-detay"><summary>${esc(T(...detayAdi))}</summary>${h}</details>` : ''}</li>`;
  };
  return { sayi, modAdi, olcu, satir };
}

const liste = (satirlar, satir, bos) => satirlar.length
  ? `<ol class="hn-profil-liste">${satirlar.map(satir).join('')}</ol>` : `<p>${bos}</p>`;

// ek(alan, { ad, T, gecerli }): oyunun profile eklediği bölüm (ChessNerd'de rating). Sunucu profili gelince çağrılır.
// enIyi: her modun en iyi sonucu ayrı bölümde, hiç oynanmamışlar da. { baglanti(mod) → adres, kayit?() → { mod: puan } (bu oyuncunun eski rekorları) }
export default function profil(ic, { T, oyun, yol, baslik, modlar, yaz, satranc, ek, enIyi, macGorunumu, detay, detayAdi }) {
  let takipte = null;
  stilYukle(); gorunumStili();
  macGorunumu?.stilYukle();
  baslik(T('Profil', 'Profile'));
  let ad = null, gecersiz = false;
  try {
    ad = yol[0] ? decodeURIComponent(yol[0]) : null;
    gecersiz = yol.length > 1 || !!ad && !/^[a-z0-9_]{3,20}$/i.test(ad);
  } catch { gecersiz = true; }
  const kutu = document.createElement('article');
  kutu.className = 'hn-profil';
  kutu.innerHTML = `<header class="hn-profil-kim"><span class="hn-kapak" aria-hidden="true" hidden></span><span class="hn-profil-yuz" aria-hidden="true"></span><div><h1></h1><span class="hn-unvan"></span><p data-takip></p></div></header>
    <div data-hesap-eylem></div><p role="status" data-profil-durum></p>
    <section data-ek></section><section data-eniyi></section><section data-ozet></section>${satranc ? `<div data-satranc-suz hidden>${satranc.suzgec(T)}</div>` : ''}
    <section data-gecmis></section><section data-yerel></section>
    <nav aria-label="${T('Diğer oyunlar', 'Other games')}" data-oyunlar></nav>`;
  ic.replaceChildren(kutu);
  const bul = s => kutu.querySelector(s);
  const { sayi, modAdi, olcu, satir } = satirArac({ T, modlar, yaz, detay, detayAdi });
  const hesapDugmesi = uye => `<button type="button" data-hesap-pencere>${uye ? T('Hesabı yönet', 'Manage account') : T('Giriş yap', 'Sign in')}</button>${uye ? ` <a class="hn-dugme" href="${EV}#skinler">${T('Skinler', 'Skins')}</a>` : ''}`;
  const bos = macGorunumu ? T(...macGorunumu.bos) : T('Henüz sonuç yok.', 'No results yet.');
  const gecmisBaslik = macGorunumu ? T(...macGorunumu.baslik) : T('Sonuç geçmişi', 'Result history');
  let sira = 0, gecmisSira = 0, kendi = false, sayfa = 1, yerelAdet = BOYUT, yerelListe = [], hazir = false;
  const gecerli = no => kutu.isConnected && no === sira;
  const macSatiri = k => `<li>${satranc.satirIci(k, T, { baskasi: !kendi })}</li>`;
  const ozelSatir = macGorunumu ? k => `<li>${macGorunumu.satir(k, T)}</li>` : null;
  const yerelCiz = () => {
    const y = satranc ? satranc.suz(kutu, yerelListe) : yerelListe;
    const baslik = macGorunumu ? T('Bu tarayıcıdaki maçlar', 'Matches in this browser') : T('Bu tarayıcıda', 'In this browser');
    bul('[data-yerel]').innerHTML = kendi && hazir ? `<h2>${baslik}</h2>${liste(
      y.slice(0, yerelAdet), ozelSatir || (satranc ? macSatiri : s => satir({ ...s, yerel: true })), bos)}
      ${yerelAdet < y.length ? `<button type="button" data-yerel-daha>${T('Daha fazla', 'Show more')}</button>` : ''}` : '';
  };

  let sunucuOzet = null;
  function enIyiCiz() {
    if (!enIyi) return;
    const alan = bul('[data-eniyi]');
    if (!sunucuOzet && !(kendi && hazir)) { alan.replaceChildren(); return; }
    const kayit = kendi ? enIyi.kayit?.() || {} : {};
    const satirlar = modlar.map(m => {
      const yon = m.yon === 'artan' ? 1 : -1, sunucu = sunucuOzet?.find(s => s.mod === m.id);
      const adaylar = kendi ? yerelListe.filter(k => k.mod === m.id && Number.isFinite(k.puan)) : [];
      if (Number.isFinite(kayit[m.id])) adaylar.push({ puan: kayit[m.id], ayrinti: {} });
      const yerelde = adaylar.sort((a, b) => yon * (a.puan - b.puan))[0];
      const hesapta = sunucu && !sunucu.galibiyet ? Number(sunucu.puan) : null;
      // Tarayıcıdaki daha iyiyse o gösterilir; hesaptaki yanında yazılır.
      const yerelUstun = yerelde && (hesapta === null || yon * (yerelde.puan - hesapta) < 0);
      const secilen = yerelUstun ? yerelde : sunucu;
      if (!secilen) return `<li class="hn-eniyi-bos" data-mod="${esc(m.id)}"><div><b><a href="${enIyi.baglanti(m.id)}">${esc(T(...m.ad))}</a></b><small>${T('Henüz oynanmadı', 'Not played yet')}</small></div><strong>–</strong></li>`;
      const a = olcu({ mod: m.id, puan: Number(secilen.puan), ayrinti: secilen.ayrinti || {} });
      const notlar = [...(a.ek || []), yerelUstun ? T('bu tarayıcıda', 'in this browser') : T('hesapta', 'on your account')];
      if (yerelUstun && hesapta !== null) notlar.push(T('hesapta ', 'on your account ') + (olcu({ mod: m.id, puan: hesapta, ayrinti: {} }).deger ?? sayi(hesapta)));
      return `<li data-mod="${esc(m.id)}"><div><b><a href="${enIyi.baglanti(m.id)}">${esc(T(...m.ad))}</a></b><small>${esc(notlar.join(' · '))}</small></div><strong>${esc(a.deger ?? sayi(Number(secilen.puan)))}</strong></li>`;
    });
    alan.innerHTML = `<h2>${T('Oyun başına en iyi', 'Best in each game')}</h2><ol class="hn-profil-liste">${satirlar.join('')}</ol>`;
  }

  function kim(ad, avatar, no) {
    bul('h1').textContent = ad;
    const yuz = bul('.hn-profil-yuz');
    yuz.innerHTML = '<span class="nerdy" data-anim="still"></span>';
    const nerdy = yuz.firstElementChild;
    window.WN?.nerdy?.(nerdy, 'still');
    const kapak = bul('.hn-kapak'), resim = kapakHtml(avatar?.banner);
    if (kapak.ekIc !== resim) kapak.innerHTML = kapak.ekIc = resim;
    renkVer(kutu, avatar);
    kapak.hidden = !resim && !kutu.classList.contains('hn-renkli');
    bul('.hn-unvan').textContent = unvan(avatar, T);
    void yuzCiz(yuz, avatar, () => gecerli(no) && yuz.firstElementChild === nerdy);
  }

  function oyunlar(kullanici) {
    const baglar = OYUN.filter(o => o !== oyun).map(o =>
      `<a href="${new URL('../../' + o + '/' + profilYolu(kullanici), import.meta.url).href}">${OYUNLAR[o]}</a>`);
    baglar.push(`<a href="${kullanici ? wordProfil(kullanici) : WORDNERD}">WordNerd</a>`);
    bul('[data-oyunlar]').innerHTML = `<h2>${T('Diğer oyunlar', 'Other games')}</h2><div>${baglar.join('')}</div>`;
  }

  async function sunucuGecmisi(no, istenen = 1) {
    const alan = bul('[data-gecmis]'), istekNo = ++gecmisSira;
    alan.setAttribute('aria-busy', 'true');
    const { veri, hata } = await istek('hn_gecmis', { p_ad: ad, p_oyun: oyun, p_sayfa: istenen, p_boyut: BOYUT });
    if (!gecerli(no) || istekNo !== gecmisSira) return;
    alan.removeAttribute('aria-busy');
    const baslik = `<h2>${gecmisBaslik}</h2>`;
    if (hata || !veri?.ok) {
      alan.innerHTML = baslik + `<p>${T('Geçmiş alınamadı.', 'Could not load history.')}</p><button type="button" data-gecmis-sayfa="${istenen}">${T('Yeniden dene', 'Try again')}</button>`;
      return;
    }
    sayfa = istenen;
    const toplam = Math.max(1, Math.ceil(veri.toplam / BOYUT));
    const satirlar = veri.satirlar || [];
    alan.innerHTML = baslik + liste(macGorunumu ? satirlar.filter(macGorunumu.macMi) : satirlar, ozelSatir || (s => satir(s)), bos)
      + (toplam > 1 ? `<div class="hn-profil-sayfa"><button type="button" data-gecmis-sayfa="${sayfa - 1}" ${sayfa === 1 ? 'disabled' : ''}>${T('Önceki', 'Previous')}</button>
        <span>${sayfa} / ${toplam}</span><button type="button" data-gecmis-sayfa="${sayfa + 1}" ${sayfa >= toplam ? 'disabled' : ''}>${T('Sonraki', 'Next')}</button></div>` : '');
  }

  let uzak = [], uzakSayfa = 1, uzakDaha = false, uzakHazir = false, uzakHata = false, uzakAdet = BOYUT;
  async function satrancGecmisi(no, devam = false) {
    const alan = bul('[data-gecmis]'), istekNo = ++gecmisSira;
    const guncel = () => gecerli(no) && istekNo === gecmisSira;
    const yerelMaclar = new Set(yerelListe.map(satranc.macKimligi).filter(Boolean));
    const secilen = () => satranc.suz(kutu, uzak.filter(k => !yerelMaclar.has(satranc.macKimligi(k))));
    if (!devam) uzakAdet = BOYUT;
    alan.setAttribute('aria-busy', 'true');
    while (!uzakHazir || uzakDaha && secilen().length < uzakAdet) {
      const { veri, hata } = await istek('hn_gecmis', { p_ad: ad, p_oyun: oyun, p_sayfa: uzakSayfa, p_boyut: BOYUT });
      if (!guncel()) return;
      uzakHata = !!hata || !veri?.ok;
      if (uzakHata) break;
      uzakHazir = true;
      uzak.push(...(veri.satirlar || []).map(satranc.sunucuSatiri).filter(k => k?.sonuc));
      uzakDaha = !!veri.satirlar?.length && uzakSayfa * BOYUT < veri.toplam;
      uzakSayfa++;
    }
    if (!guncel()) return;
    alan.removeAttribute('aria-busy');
    const secim = secilen();
    alan.innerHTML = `<h2>${T('Sonuç geçmişi', 'Result history')}</h2>${liste(secim.slice(0, uzakAdet), macSatiri, bos)}
      ${uzakHata ? `<button type="button" data-satranc-yeniden>${T('Yeniden dene', 'Try again')}</button>`
        : uzakDaha || secim.length > uzakAdet ? `<button type="button" data-satranc-daha>${T('Daha fazla', 'Show more')}</button>` : ''}`;
  }

  const takipCiz = (yazi, kisi, hata) => {
    if (takipte === null) { yazi.textContent = T('Takip durumu alınamadı.', 'Could not load follow status.'); return; }
    yazi.innerHTML = `<button type="button" data-takip-et="${esc(kisi)}" aria-pressed="${takipte}">${takipte ? T('Takip ediyorsun', 'Following') : T('Takip et', 'Follow')}</button>${hata ? ' ' + T('Olmadı, yeniden dene.', 'That did not work, try again.') : ''}`;
  };
  async function takipDegis(b) {
    const no = sira, kisi = b.dataset.takipEt, yeni = !takipte;
    if (!yeni && !await sor(T(`@${kisi} takipten çıkarılsın mı?`, `Unfollow @${kisi}?`), '', T('Takipten çık', 'Unfollow'))) return;
    if (!gecerli(no) || !b.isConnected) return;
    b.disabled = true;
    const r = await istek('set_follow', { username: kisi, follow: yeni });
    if (!gecerli(no)) return;
    if (r.veri?.ok) takipte = yeni;
    const yazi = b.parentElement;
    takipCiz(yazi, kisi, !r.veri?.ok);
    yazi.querySelector('button')?.focus();
  }

  async function yukle() {
    const no = ++sira, uye = uyeMi() ? ben() : null;
    const durum = bul('[data-profil-durum]');
    kendi = !ad && !gecersiz || !!uye && uye.username.toLowerCase() === ad?.toLowerCase();
    hazir = false; yerelAdet = BOYUT; yerelListe = [];
    uzak = []; uzakSayfa = 1; uzakDaha = uzakHazir = uzakHata = false;
    sunucuOzet = null;
    bul('[data-eniyi]').replaceChildren();
    if (satranc) bul('[data-satranc-suz]').hidden = !kendi;
    bul('[data-ozet]').replaceChildren();
    bul('[data-ek]').replaceChildren();
    bul('[data-gecmis]').replaceChildren();
    bul('[data-gecmis]').removeAttribute('aria-busy');
    bul('[data-takip]').replaceChildren();
    bul('[data-hesap-eylem]').innerHTML = kendi ? hesapDugmesi(uye) : '';
    yerelCiz();
    kim(kendi ? uye?.username ? '@' + uye.username : T('Misafir', 'Guest') : gecersiz ? T('Profil', 'Profile') : '@' + ad, kendi ? uye?.avatar : null, no);
    oyunlar(!gecersiz && ad);
    const yerelYuklendi = kendi ? (satranc ? satranc.satrancGecmisi(uye?.id) : yerel(oyun, uye?.id)).then(s => {
      if (gecerli(no)) { yerelListe = macGorunumu ? s.filter(macGorunumu.macMi) : s; hazir = true; yerelCiz(); enIyiCiz(); }
    }) : Promise.resolve();
    durum.textContent = '';
    if (gecersiz) { durum.textContent = T('Kullanıcı bulunamadı.', 'User not found.'); return; }
    if (!ad && !uye) return;
    durum.textContent = T('Profil yükleniyor…', 'Loading profile…');
    const { veri, hata } = await istek('hn_profil', { p_ad: ad });
    if (!gecerli(no)) return;
    if (!veri?.ok) {
      durum.textContent = veri?.error === 'err_yok' ? T('Kullanıcı bulunamadı.', 'User not found.')
        : hata === 'fonksiyon' ? T('Hesap profilleri henüz açılmadı.', 'Account profiles are not open yet.')
          : T('Profil alınamadı.', 'Could not load profile.');
      if (hata && hata !== 'fonksiyon') {
        durum.insertAdjacentHTML('beforeend', ` <button type="button" data-profil-yeniden>${T('Yeniden dene', 'Try again')}</button>`);
      }
      return;
    }
    durum.textContent = '';
    kim('@' + veri.ad, veri.avatar, no);
    void ek?.(bul('[data-ek]'), { ad: veri.ad, T, gecerli: () => gecerli(no) });
    const ozet = (veri.oyunlar || []).filter(s => s.oyun === oyun);
    sunucuOzet = ozet;
    enIyiCiz();
    if (!enIyi && !macGorunumu) bul('[data-ozet]').innerHTML = `<h2>${OYUNLAR[oyun]} · ${T('Özet', 'Summary')}</h2>${liste(ozet, s => {
      const a = s.galibiyet ? {} : olcu(s);
      const notlar = [T(`${sayi(s.adet)} sonuç`, `${sayi(s.adet)} results`), ...(a.ek || [])];
      if (s.galibiyet) notlar.push(T(`${sayi(s.puan)} galibiyet · ${sayi(s.maglubiyet)} mağlubiyet · ${sayi(s.beraberlik)} beraberlik`,
        `${sayi(s.puan)} wins · ${sayi(s.maglubiyet)} losses · ${sayi(s.beraberlik)} draws`));
      return `<li><div><b>${esc(modAdi(s.mod))}</b><small>${esc(notlar.filter(Boolean).join(' · '))}</small></div>
        ${s.galibiyet ? '' : `<strong>${esc(a.deger ?? sayi(s.puan))}</strong>`}</li>`;
    }, bos)}`;
    if (satranc) {
      await yerelYuklendi;
      if (!gecerli(no)) return;
      bul('[data-satranc-suz]').hidden = false;
      void satrancGecmisi(no);
    } else void sunucuGecmisi(no);
    if (veri.ben) return;
    const takip = bul('[data-takip]');
    takip.innerHTML = `<span></span><a href="${wordProfil(veri.ad)}">${T('WordNerd profili', 'WordNerd profile')}</a>`;
    const yazi = takip.querySelector('span');
    if (!uye) { yazi.textContent = T('Takip durumunu görmek için giriş yap.', 'Sign in to see follow status.'); return; }
    const r = await istek('get_profile', { username: veri.ad });
    if (!gecerli(no)) return;
    takipte = r.veri?.followed ?? null;
    takipCiz(yazi, veri.ad);
  }

  kutu.addEventListener('click', e => {
    // Ayrıntılı satırın boş yerine basmak da açar (oyunun eklediği listeler dahil)
    const li = e.target.closest('li.hn-acilir');
    if (li && !e.target.closest('a, button, details')) { const d = li.querySelector('details'); d.open = !d.open; return; }
    const b = e.target.closest('button');
    if (!b) return;
    if ('takipEt' in b.dataset) void takipDegis(b);
    if ('profilYeniden' in b.dataset) void yukle();
    if ('gecmisSayfa' in b.dataset) void sunucuGecmisi(sira, Number(b.dataset.gecmisSayfa));
    if ('yerelDaha' in b.dataset) { yerelAdet += BOYUT; yerelCiz(); }
    if ('satrancDaha' in b.dataset) { uzakAdet += BOYUT; void satrancGecmisi(sira, true); }
    if ('satrancYeniden' in b.dataset) void satrancGecmisi(sira, true);
  });
  kutu.addEventListener('change', e => {
    if (!satranc || !e.target.closest('[data-satranc-suz]')) return;
    yerelAdet = BOYUT; yerelCiz();
    if (bul('[data-gecmis]').hasChildNodes() || bul('[data-gecmis]').hasAttribute('aria-busy')) void satrancGecmisi(sira);
  });
  const birak = degisince(yukle);
  void yukle();
  return () => { sira++; birak(); };
}

export async function arkadasMaclari(alan, f, { T }) {
  stilYukle();
  const sahip = uyeMi() ? ben().id : null;
  const adlar = new Set([f.ad, f.hesap].filter(Boolean).map(ad => ad.toLocaleLowerCase('tr')));
  const satranc = await import('../../chessnerd/assets/js/gecmis.js?v=36');
  const hepsi = await Promise.all(OYUN.map(o => o === 'chessnerd' ? satranc.satrancGecmisi(sahip) : yerel(o, sahip)));
  if (!alan.isConnected || (uyeMi() ? ben().id : null) !== sahip) return;
  const maclar = hepsi.flat().filter(s => {
    if (!s.rakip || s.oyun === 'chessnerd' && s.mod !== 'canli') return false;
    const r = s.rakip, ad = rakipAdi(s);
    if (r.kanal || r.id) return !!r.kanal && r.kanal === f.kanal || !!r.id && r.id === f.id;
    if (r.hesap) return !!f.hesap && r.hesap.toLowerCase() === f.hesap.toLowerCase();
    return typeof ad === 'string' && adlar.has(ad.toLocaleLowerCase('tr'));
  }).sort((a, b) => b.t - a.t);
  // Kendi maç kartı olan oyunlar; yalnız o oyunun maçı varsa yüklenir.
  const kartlar = Object.fromEntries(await Promise.all(Object.entries({
    ballnerd: () => import('../../ballnerd/assets/js/gecmis-gorunumu.js?v=24'),
    tennisnerd: () => import('../../tennisnerd/assets/js/gecmis-gorunumu.js?v=25'),
  }).filter(([o]) => maclar.some(m => m.oyun === o)).map(async ([o, al]) => [o, (await al()).macGorunumu])));
  if (!alan.isConnected || (uyeMi() ? ben().id : null) !== sahip) return;
  for (const k of Object.values(kartlar)) k.stilYukle();
  const { satir } = satirArac({ T });
  let adet = BOYUT;
  alan.innerHTML = (maclar.some(m => m.oyun === 'chessnerd') ? satranc.suzgec(T) : '') + '<div data-ark-satirlar></div>';
  const satirlar = alan.querySelector('[data-ark-satirlar]');
  const ciz = () => {
    const mac = satranc.suz(alan, maclar);
    satirlar.innerHTML = liste(mac.slice(0, adet), s => {
      if (s.oyun === 'chessnerd') return `<li>${satranc.satirIci(s, T, { arkadas: true })}</li>`;
      if (kartlar[s.oyun]?.macMi(s)) return `<li>${kartlar[s.oyun].satir(s, T, { arkadas: true })}</li>`;
      return satir(s, true);
    },
    T('Birlikte oynanmış kayıtlı maç yok.', 'No saved matches together.'))
      + (adet < mac.length ? `<button type="button" class="ek-dug" data-mac-daha>${T('Daha fazla', 'Show more')}</button>` : '');
    alan.removeAttribute('aria-busy');
    alan.querySelector('[data-mac-daha]')?.addEventListener('click', () => { adet += BOYUT; ciz(); });
  };
  alan.addEventListener('change', () => { adet = BOYUT; ciz(); });
  ciz();
}
