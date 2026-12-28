// Oyun her zaman yerelden açılır. Eski anahtar misafire ait kalır.
// Üyenin kopyası ve en son bildiği sunucu sürümü tek setItem ile değişir.
const nesne = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const ham = a => { try { return localStorage.getItem(a); } catch { return null; } };
const oku = a => { try { return JSON.parse(ham(a)); } catch { return null; } };
const kopya = x => JSON.parse(JSON.stringify(x));
const ayarlar = ['ad', 'dil', 'ayar', 'tema', 'bayramAtla', 'oto'];
const yerel = ['bulmaca', 'canli', 'girisler']; // Bulmaca puanı ve canlı oda kimlikleri cihazda kalır.
const sec = (d, liste) => Object.fromEntries(liste.filter(k => k in d).map(k => [k, d[k]]));
const ilerleme = d => Object.fromEntries(Object.entries(d).filter(([k]) => !ayarlar.includes(k) && !yerel.includes(k)));

// jsonb anahtar sırasını değiştirir. Eski sürümden eksik alanlar varsayılanı alır.
function ayni(a, b) {
  return a === b || !!(a && b && typeof a === 'object' && typeof b === 'object' &&
    Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every(k => Object.hasOwn(b, k) && ayni(a[k], b[k])));
}
function birlestir(a, b) {
  if (nesne(b)) for (const [k, v] of Object.entries(b)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    if (nesne(a[k])) birlestir(a[k], v);
    else if (!Array.isArray(a[k]) || Array.isArray(v)) a[k] = v;
  }
  return a;
}

// Profil ve anahtar farklı sekmelerde art arda değişebilir.
function uye() {
  const m = oku('wn_me'), oturum = oku('wn_auth');
  if (!m?.id || m.role === 'guest' || oturum?.user?.id !== m.id) return null;
  if ((m.role === 'admin' || oku('wn_keep') !== true) && Date.now() - (oku('wn_seen') || 0) > 1800000) return null;
  return m;
}

export function kayitKur(anahtar, ilk, duzelt = () => {}) {
  const oyun = anahtar.replace(/-\d+$/, ''), ilkUye = anahtar + ':ilk-uye';
  const bos = ilerleme(ilk()), D = {};
  let k, C, H, bekle, zaman, silindi = false, soru;
  const mesgul = () => C.mesgul?.() || document.querySelector('dialog[open]');
  const guncel = a => !silindi && k === a && a.id === uye()?.id;

  function depola(ad, v) {
    try { localStorage.setItem(ad, JSON.stringify(v)); return true; }
    catch {
      C?.bildir(C.T('Tarayıcıya kaydedilemedi. Depolama alanını kontrol et.', 'Could not save. Check browser storage.'));
      return false;
    }
  }

  function uygula(veri) {
    const yeni = birlestir(ilk(), veri);
    duzelt(yeni);
    if (ayni(D, yeni)) return;
    // Oyunlar D'yi, sayfa-bulmaca ise D.bulmaca'yı bir kez alıp tutar.
    if (D.bulmaca) {
      for (const ad of Object.keys(D.bulmaca)) delete D.bulmaca[ad];
      yeni.bulmaca = Object.assign(D.bulmaca, yeni.bulmaca);
    }
    for (const ad of Object.keys(D)) delete D[ad];
    Object.assign(D, yeni);
    C?.kayitDegisti();
  }

  function ac(m) {
    const eski = oku(anahtar), misafir = nesne(eski) ? eski : {};
    k = { id: m?.id, ad: m?.username, surum: 0, yonetim_surum: 0, anahtar, ayar: null };
    if (!m) uygula(misafir);
    else {
      k.anahtar += ':uye:' + m.id;
      const kayit = oku(k.anahtar);
      // Yalnız ilk üye eski ilerlemenin bir kopyasıyla başlar. Misafirin
      // asıl kaydı ve diğer üyelerin verileri ne girişte ne çıkışta taşınır.
      const aktar = !kayit && !ham(ilkUye);
      const veri = kayit?.veri ?? (aktar ? misafir : {});
      k.surum = kayit?.surum || 0;
      k.yonetim_surum = kayit?.yonetim_surum || 0;
      k.sifirla = kayit?.sifirla || false;
      k.son = ham(k.anahtar);
      uygula({ ...veri, ...sec(misafir, ayarlar) });
      k.ayar = kopya(sec(D, ayarlar));
      if (!kayit || kayit.ad !== k.ad) {
        if (saklaUye(k) && aktar) depola(ilkUye, m.id);
      }
    }
  }

  function saklaUye(a) {
    const veri = { ...ilerleme(D), ...sec(D, yerel) };
    const simdi = ham(a.anahtar);
    // Diğer sekme yerel kopyayı güncellemişse onu yedekle. Sürümünü
    // devralma, yoksa henüz görülmemiş bir sunucu kaydı ezilebilir.
    if (simdi && simdi !== a.son && !depola(a.anahtar + ':yedek:' + Date.now(), oku(a.anahtar))) return false;
    if (!depola(a.anahtar, { ad: a.ad, surum: a.surum, yonetim_surum: a.yonetim_surum, sifirla: a.sifirla, veri })) return false;
    a.son = ham(a.anahtar);
    return true;
  }

  function yaz() {
    clearTimeout(bekle); bekle = null;
    if (!k.id) return depola(anahtar, D);
    const ayar = sec(D, ayarlar);
    if (!ayni(ayar, k.ayar)) {
      // Açılış betikleri bu tercihleri eski anahtardan okur. Misafirin
      // ilerlemesini üyeninkiyle değiştirmeden sadece tercihleri güncelle.
      const eski = oku(anahtar), mevcut = nesne(eski) ? eski : {};
      for (const ad of ayarlar) if (!ayni(ayar[ad], k.ayar[ad])) mevcut[ad] = ayar[ad];
      if (depola(anahtar, mevcut)) k.ayar = kopya(ayar);
    }
    saklaUye(k);
    if (guncel(k)) planla(1000);
  }
  function sakla() { if (!silindi && !bekle) bekle = setTimeout(yaz, 120); }
  function silmeNotu(T) {
    const gecmis = T(' Bu oyunun bu tarayıcıdaki maç geçmişi de silinir.', ' Your match history for this game in this browser is removed too.');
    return gecmis + (k.id ? T(` Bağlantı kurulunca ${k.ad} hesabındaki ilerleme de sıfırlanır. Misafir kaydı kalır.`,
      ` Progress for ${k.ad} also resets when online. Guest progress is kept.`) : '');
  }
  function hepsiniSil() {
    clearTimeout(bekle); clearTimeout(zaman); silindi = true;
    // Geçmiş (sonuc.js) bu andan eskisini yok sayar ve sonra siler. Sayfa hemen yenilendiği için eşzamanlı yazılır.
    try { localStorage.setItem('nerd-sonuc-sil:' + oyun + ':' + (k.id || 'misafir'), Date.now()); } catch { /* depo kapalı */ }
    if (k.id) {
      const veri = { ...bos, ...sec(ilk(), yerel) };
      depola(k.anahtar, { ad: k.ad, surum: k.surum, yonetim_surum: k.yonetim_surum, sifirla: true, veri });
    } else {
      try { localStorage.removeItem(anahtar); } catch { /* depo kapalı */ }
    }
  }
  ac(uye());
  const hemenSakla = () => { if (!silindi && bekle) yaz(); };
  globalThis.addEventListener?.('pagehide', hemenSakla);

  function planla(ms = 0) {
    if (!H || silindi) return;
    clearTimeout(zaman);
    zaman = setTimeout(kontrol, ms);
  }
  function kontrol() {
    if (silindi) return;
    const m = uye();
    if (m?.id !== k.id) {
      // Başka sekmedeki geçiş yarım maçı, formu veya kurtarma kodunu kapatmasın.
      soru?.kapat();
      if (mesgul()) return planla(400);
      if (bekle) yaz();
      ac(m);
    }
    if (!m) return;
    // Bekleyen soru için oyun boyunca sunucuya tekrar tekrar sorma.
    if (k.beklet) {
      if (document.hidden) return;
      if (mesgul()) return planla(1000);
      k.beklet = false;
    }
    if (k.calisiyor) { k.tekrar = true; return; }
    const a = k;
    a.calisiyor = true;
    esitle(a).finally(() => {
      a.calisiyor = false;
      if (a.tekrar && guncel(a)) { a.tekrar = false; planla(); }
    });
  }

  async function esitle(a) {
    const args = { p_oyun: oyun, p_sahip: a.id };
    const r = await H.rpc('hn_kayit_oku', args);
    if (!guncel(a)) return;
    if (r.hata === 'sunucu') return planla(30000);
    const uzak = r.veri;
    if (!Number.isInteger(uzak?.surum) || uzak.surum < 0 || (uzak.surum && !nesne(uzak.veri))) return;
    const yonetim = uzak.yonetim_surum ?? 0;
    if (!Number.isInteger(yonetim) || yonetim < 0 || yonetim > uzak.surum) return;
    const veri = kopya(ilerleme(D)), sunucu = birlestir(kopya(bos), ilerleme(uzak.veri || {}));
    // Yönetim düzeltmesi, daha önce ertelenmiş bir çakışmadan veya sıfırlamadan önce gelir.
    if (yonetim > a.yonetim_surum) {
      if (!ayni(veri, sunucu)) {
        if (mesgul() || document.hidden) { a.beklet = true; return planla(1000); }
        const yedek = { ad: a.ad, surum: a.surum, yonetim_surum: a.yonetim_surum,
          sifirla: a.sifirla, veri: { ...veri, ...sec(D, yerel) } };
        if (!depola(a.anahtar + ':yedek:' + Date.now(), yedek)) return;
      }
      clearTimeout(bekle); bekle = null;
      a.surum = uzak.surum; a.yonetim_surum = yonetim; a.sifirla = false; a.ertele = false;
      uygula({ ...sunucu, ...sec(D, ayarlar), ...sec(D, yerel) });
      if (!ayni(sec(D, ayarlar), a.ayar)) yaz();
      else saklaUye(a);
      return;
    }
    if (a.ertele || yonetim < a.yonetim_surum) return;
    if (ayni(veri, sunucu)) {
      if (a.surum !== uzak.surum || a.sifirla) {
        a.surum = uzak.surum; a.sifirla = false; saklaUye(a);
      }
      return;
    }
    // Aynı sürümdeki değişiklik bu cihazda yapıldı. Yeni bir sürüm
    // bulunursa seçim yapmadan ne yerel kopyaya ne hesaba yazılır.
    if (uzak.surum && uzak.surum !== a.surum) {
      if (mesgul() || document.hidden) { a.beklet = true; return planla(1000); }
      const bosYerel = !a.surum && !a.sifirla && ayni(veri, bos);
      let secim = 'hesap';
      if (!bosYerel) {
        soru = kayitSor(C, a.ad, veri, sunucu);
        secim = await soru.soz;
        soru = null;
        if (!guncel(a)) return;
        if (!secim) { a.ertele = true; return; }
        if (!ayni(veri, kopya(ilerleme(D))) || mesgul()) return planla();
      }
      if (secim === 'hesap') {
        if (bekle) yaz();
        if (!bosYerel && !depola(a.anahtar + ':yedek:' + Date.now(), { ad: a.ad, surum: a.surum, veri })) return;
        a.surum = uzak.surum; a.sifirla = false;
        uygula({ ...sunucu, ...sec(D, ayarlar), ...sec(D, yerel) });
        saklaUye(a);
        return;
      }
    }
    const yonetimArg = yonetim ? { p_yonetim_surum: a.yonetim_surum } : {};
    const w = await H.rpc('hn_kayit_yaz', { ...args, ...yonetimArg, p_surum: uzak.surum, p_veri: veri });
    if (!guncel(a)) return;
    if (w.veri?.cakisma) return planla();
    if (w.hata === 'sunucu') return planla(30000);
    if (w.veri?.surum !== uzak.surum + 1) return;
    a.surum = w.veri.surum; a.sifirla = false;
    saklaUye(a);
    if (!ayni(veri, kopya(ilerleme(D)))) planla(1000);
  }

  function bulutBagla(h, c) {
    H = h; C = c;
    H.degisince(() => planla());
    H.hazir().then(() => planla());
    addEventListener('online', () => planla());
    addEventListener('pageshow', e => { if (e.persisted) planla(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) planla(); });
  }
  return { D, sakla, hemenSakla, hepsiniSil, silmeNotu, bulutBagla };
}

function ozet(oyun, d, T) {
  const say = x => Object.keys(x || {}).length;
  const toplam = (x, alan) => Object.values(x || {}).reduce((s, v) => s + (+v?.[alan] || 0), 0);
  const mac = () => T(`${d.ist.mac} maç · ${d.ist.galip} galibiyet`, `${d.ist.mac} matches · ${d.ist.galip} wins`);
  switch (oyun) {
    case 'candynerd':
    case 'blocknerd':
      return T(`${say(d.bolum)} bölüm · ${toplam(d.bolum, 'y')} yıldız`, `${say(d.bolum)} levels · ${toplam(d.bolum, 'y')} stars`)
        + (oyun === 'candynerd' ? T(` · açık bölüm ${d.acik}`, ` · level ${d.acik} unlocked`) : T(` · ${d.ist.hamle} hamle`, ` · ${d.ist.hamle} moves`));
    case 'runnerd': return T(`${d.rekor} puan · ${d.simit} simit`, `${d.rekor} points · ${d.simit} simit`);
    case 'fastnerd': return T(`${d.para} para · ${say(d.araba)} araba`, `${d.para} coins · ${say(d.araba)} cars`);
    case 'fightnerd': return T(`${d.ist.enDalga}. dalga · ${d.murekkep} mürekkep`, `Wave ${d.ist.enDalga} · ${d.murekkep} ink`);
    case 'noworrynerd': return T(`${d.ist.oyun} oyun · ${toplam(d.rekor, 'm')} madalya`, `${d.ist.oyun} games · ${toplam(d.rekor, 'm')} medals`);
    case 'chessnerd': return T(`${say(d.oyunlar)} oyun · ${say(d.basarim)} başarım`, `${say(d.oyunlar)} games · ${say(d.basarim)} achievements`);
    case 'ballnerd': return mac() + T(` · ${toplam(d.okul, 'y')} yıldız`, ` · ${toplam(d.okul, 'y')} stars`);
    case 'tennisnerd': return mac() + T(` · ${d.top} top`, ` · ${d.top} balls`);
  }
}

function kayitSor({ oyun, T, pencere }, ad, burasi, hesap) {
  const baslik = T('Hangi kayıt kullanılsın?', 'Which save should you use?');
  const dugme = oyun === 'chessnerd' ? 'btn' : 'dug';
  const p = pencere(`<h2>${baslik}</h2>
    <p>${T('Seçtiğin ilerleme hem burada hem hesabında kullanılır. Eski yerel kayıt yedeklenir.',
      'Your choice will be used here and in your account. The old local save will be backed up.')}</p>
    <p><b>${T('Bu tarayıcı', 'This browser')}</b><br><span></span></p>
    <p><b data-hesap></b><br><span></span></p>
    <div style="display:grid;gap:10px;margin-top:16px">
      <button type="button" class="${dugme}" data-kapat="yerel">${T('Tarayıcıdakini kullan', 'Use browser save')}</button>
      <button type="button" class="${dugme}" data-kapat="hesap">${T('Hesaptakini kullan', 'Use account save')}</button>
      <button type="button" class="${dugme}" data-kapat="">${T('Daha sonra', 'Decide later')}</button>
    </div>`, { ad: baslik, sinif: 'hn-kayit' });
  const [a, b] = p.d.querySelectorAll('p span');
  a.textContent = ozet(oyun, burasi, T);
  p.d.querySelector('[data-hesap]').textContent = T('Hesap', 'Account') + ' · ' + ad;
  b.textContent = ozet(oyun, hesap, T);
  return p;
}
