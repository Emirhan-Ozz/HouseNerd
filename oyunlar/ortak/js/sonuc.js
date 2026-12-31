// Yerel sonuç geçmişi ve sunucuya gönderme kuyruğu (docs/plan.md bölüm 4 ve 5).
//   const el = basla('runnerd', 'kosu');            // hemen döner; bilet arkada istenir
//   const tohum = el.tohumAl();                     // yalnız "tekrar" oyunları: tohum henüz yoksa null ve sonuç yerelde kalır
//   bitir(el, { sonuc, puan, ayrinti, rakip });     // hemen döner; sayfa kapanırken de çağrılabilir
//   sirali: true                                    // önceki doğrulanmadan sonraki gönderilmez (CandyNerd bölümleri)
//   basla(oyun, mod, { bilet: false })              // puanı sunucuya gitmeyen mod (yerel maç, 1v1: maç RPC'leri ayrı)
// Sonuç: { id, oyun, mod, t, sahip, rakip, sonuc, puan, ayrinti, durum }
// durum: 'yerel' hiç gönderilmeyecek · 'bekliyor' sırada · 'gonderildi' sunucu aldı ('sunucu' alanı onun durumu) · 'ret'
// Geçmiş IndexedDB'dedir (nerd-sonuc); açılamazsa bellekte durur. Hiçbir işlev oyuna hata fırlatmaz.
import { ben, uyeMi, rpc, fonksiyon, degisince } from './hesap.js?v=34';

const DB = 'nerd-sonuc', TABLO = 'sonuc';
// bitir() anında eşzamanlı yazılır, IndexedDB'ye geçince silinir: kapanan sayfada işlem yarım kalabilir.
const YEDEK = 'nerd-sonuc-yedek:';
// "Her şeyi sil" anı; bulut.js de yazar. Bundan eski sonuçlar yok sayılır ve ilk fırsatta silinir.
const SILME = 'nerd-sonuc-sil:';

const ham = a => { try { return localStorage.getItem(a); } catch { return null; } };
const yaz = (a, v) => { try { if (v === null) localStorage.removeItem(a); else localStorage.setItem(a, v); } catch { /* depo kapalı ya da dolu */ } };
const anahtarlar = on => { try { return Object.keys(localStorage).filter(a => a.startsWith(on)); } catch { return []; } };
const simdikiSahip = () => (uyeMi() ? ben().id : null);
const silmeAni = (oyun, sahip) => +ham(SILME + oyun + ':' + (sahip || 'misafir')) || 0;
const silinmis = k => k.t <= silmeAni(k.oyun, k.sahip);
const kopya = x => { try { const y = JSON.parse(JSON.stringify(x ?? {})); return y && typeof y === 'object' && !Array.isArray(y) ? y : {}; } catch { return {}; } };

// ---------------------------------------------------------------- depo

const bellek = new Map(); // IndexedDB'ye yazılamayanlar
let acilis = null;
function ac() {
  return acilis ||= new Promise(tamam => {
    const vazgec = setTimeout(() => tamam(null), 5000); // yanıt vermeyen depo kuyruğu kilitlemesin
    try {
      const istek = indexedDB.open(DB, 1);
      istek.onupgradeneeded = () => {
        const t = istek.result.createObjectStore(TABLO, { keyPath: 'id' });
        t.createIndex('oyun', ['oyun', 't']);
        t.createIndex('durum', 'durum');
      };
      istek.onsuccess = () => {
        clearTimeout(vazgec);
        const db = istek.result;
        db.onversionchange = () => { db.close(); acilis = null; };
        db.onclose = () => { acilis = null; };
        tamam(db);
      };
      istek.onerror = e => { e.preventDefault(); clearTimeout(vazgec); tamam(null); };
    } catch { clearTimeout(vazgec); tamam(null); }
  });
}

// is(tablo) işlemi kurar ve sonucu okuyan bir işlev döndürür. Depo yoksa ya da işlem tutmadıysa undefined.
async function islem(mod, is) {
  const db = await ac();
  if (!db) return undefined;
  return new Promise(tamam => {
    try {
      const x = db.transaction(TABLO, mod), sonuc = is(x.objectStore(TABLO));
      x.oncomplete = () => tamam(sonuc ? sonuc() : true);
      x.onabort = () => tamam(undefined);
    } catch { acilis = null; tamam(undefined); }
  });
}

/** Aynı kimlik varsa dokunmaz: yedekten dönüş gönderilmiş bir sonucu geri "bekliyor" yapamaz. */
async function ekle(k) {
  const oldu = await islem('readwrite', t => {
    const istek = t.get(k.id);
    istek.onsuccess = () => {
      const eski = istek.result;
      if (!eski) t.add(k);
      else if (k.bildirim && !eski.bildirim && !eski.silindi) t.put({ ...eski, bildirim: k.bildirim, dogrulama: k.dogrulama, durum: k.durum });
    };
  });
  if (oldu) yaz(YEDEK + k.id, null);
  else {
    const eski = bellek.get(k.id);
    if (!eski) bellek.set(k.id, k);
    else if (k.bildirim && !eski.bildirim && !eski.silindi) bellek.set(k.id, { ...eski, bildirim: k.bildirim, dogrulama: k.dogrulama, durum: k.durum });
    if (!await ac()) yaz(YEDEK + k.id, null); // depo hiç yok: yedekler 5 MB'ı doldurmasın
  }
}

async function guncelle(k) {
  if (bellek.has(k.id)) {
    if (!bellek.get(k.id).silindi) bellek.set(k.id, k);
  } else await islem('readwrite', t => {
    const istek = t.get(k.id);
    istek.onsuccess = () => { if (istek.result && !istek.result.silindi) t.put(k); };
  });
}

async function bekleyenler() {
  const depodan = await islem('readonly', t => { const i = t.index('durum').getAll('bekliyor'); return () => i.result; }) || [];
  return [...depodan, ...[...bellek.values()].filter(k => k.durum === 'bekliyor')].sort((a, b) => a.t - b.t);
}

// Yazımlar sırayla biter; okuyanlar son bitir()'i de görür.
let yazim = Promise.resolve();
const yazSirada = is => (yazim = yazim.then(is).catch(e => console.warn('sonuc', e)));

// Kapanan ya da çöken sayfadan kalan yedekler.
function kurtar() {
  for (const a of anahtarlar(YEDEK)) {
    let k = null;
    try { k = JSON.parse(ham(a)); } catch { /* bozuk */ }
    if (!k?.id || !k.oyun || silinmis(k)) yaz(a, null);
    else yazSirada(() => ekle(k));
  }
}

/** Sabit kimlikli oyunları içe alır. Yeni biten oyunlar sayfa kapanmasına karşı da yedeklenir. */
export function gecmiseYaz(k, yedekle = false) {
  if (silinmis(k)) return yazim;
  if (yedekle) yaz(YEDEK + k.id, JSON.stringify(k));
  const yazildi = yazSirada(() => ekle(k));
  if (yedekle && k.durum === 'bekliyor') gonder();
  return yazildi;
}

/** Kaynak kayıt eski bir sekmede veya bulut kopyasında kalmış olsa da yeniden içe alınmasın. */
export function kaydiSil(k) {
  yaz(YEDEK + k.id, null);
  const silinen = { id: k.id, oyun: k.oyun, t: k.t, sahip: k.sahip, ayrinti: { id: k.ayrinti?.id }, silindi: true };
  return yazSirada(async () => {
    bellek.set(k.id, silinen);
    if (await islem('readwrite', t => { t.put(silinen); })) bellek.delete(k.id);
  });
}

// "Her şeyi sil"den sonra sayfa hemen yenilendiği için kayıtlar sonraki açılışta silinir.
async function temizle() {
  for (const a of anahtarlar(SILME)) {
    const oyun = a.slice(SILME.length).split(':')[0], an = +ham(a) || 0;
    for (const k of bellek.values()) if (k.oyun === oyun && silinmis(k)) bellek.delete(k.id);
    await islem('readwrite', t => {
      const i = t.index('oyun').openCursor(IDBKeyRange.bound([oyun, 0], [oyun, an]));
      i.onsuccess = () => {
        const c = i.result;
        if (!c) return;
        if (silinmis(c.value)) c.delete();
        c.continue();
      };
    });
  }
}

// ---------------------------------------------------------------- oyun arayüzü

let kapaliKadar = 0; // sunucuda hn_basla yokken her oyunda yeniden sorulmaz

/** Oyunu bekletmez. Üyeyse tek kullanımlık bilet arkada istenir; misafirin oyunu baştan sona yereldir. */
export function basla(oyun, mod, { bilet = true, tekrar = false, onceki = null } = {}) {
  const el = { oyun, mod, sahip: simdikiSahip(), tohum: null, kayit: null };
  let gelen = null, yerel = false;
  if (onceki && onceki.sahip === el.sahip && el.sahip && onceki.son > Date.now()) {
    gelen = { bilet: onceki.bilet, son: onceki.son };
    el.tohum = onceki.tohum;
  }
  el.tekrar = tekrar;
  /** Bilet gelince { bilet, tohum, son } olur, alınamazsa null. */
  el.bilet = gelen ? Promise.resolve({ ...gelen, tohum: el.tohum })
    : !bilet || !el.sahip || Date.now() < kapaliKadar ? Promise.resolve(null)
    : rpc('hn_basla', { p_oyun: oyun, p_mod: mod, p_sahip: el.sahip }).then(r => {
      if (r.hata === 'fonksiyon') kapaliKadar = Date.now() + 5 * 60_000;
      // Oyun bittikten sonra gelen bilet sayılmaz: sunucunun ölçeceği süre oyunun süresi olmaz.
      if (!r.veri?.ok || el.kayit || yerel) return null;
      gelen = { bilet: r.veri.bilet, son: Date.parse(r.veri.son_kullanim) || 0 };
      el.tohum = r.veri.tohum;
      return { ...gelen, tohum: el.tohum };
    }).catch(() => null);
  /** Oyun kurulurken bir kez: tohum yoksa oyun kendi tohumuyla başlar, sonradan gelen bilet kullanılmaz. */
  el.tohumAl = () => { if (el.tohum === null) yerel = true; return el.tohum; };
  el.biletAl = () => (yerel ? null : gelen);
  return el;
}

/** Sonucu geçmişe yazar ve biletliyse sıraya koyar. Aynı oyun için ikinci çağrı yeni sonuç üretmez. */
export function bitir(el, { sonuc = null, puan = null, ayrinti = {}, rakip = null, yerel = false, sirali = false } = {}) {
  if (el.kayit) return el.kayit;
  const b = yerel ? null : el.biletAl();
  const sayi = Number.isFinite(puan) ? Math.round(puan * 1000) / 1000 : null;
  const k = el.kayit = {
    id: crypto.randomUUID(), oyun: el.oyun, mod: el.mod, t: Date.now(), sahip: el.sahip,
    rakip, sonuc, puan: sayi, ayrinti: kopya(ayrinti), durum: b && sayi !== null ? 'bekliyor' : 'yerel',
  };
  if (k.durum === 'bekliyor') Object.assign(k, { bilet: b.bilet, son: b.son, deneme: 0, tekrar: el.tekrar, ...(sirali && { sirali }) });
  try { yaz(YEDEK + k.id, JSON.stringify(k)); } catch { /* serileştirilemeyen alan */ }
  yazSirada(() => ekle(k));
  if (k.durum === 'bekliyor') gonder();
  return k;
}

/** Bu oyunun sonuçları, yeniden eskiye. sahip: verilmezse şimdiki oyuncu, null misafir, '*' herkes. */
export async function gecmis(oyun, { sahip = simdikiSahip(), sinir = Infinity, silinenler = false } = {}) {
  await yazim;
  const uygun = k => (silinenler || !k.silindi) && (sahip === '*' || k.sahip === sahip) && !silinmis(k);
  const liste = [];
  await islem('readonly', t => {
    const i = t.index('oyun').openCursor(IDBKeyRange.bound([oyun, 0], [oyun, Infinity]), 'prev');
    i.onsuccess = () => {
      const c = i.result;
      if (!c || liste.length >= sinir) return;
      if (uygun(c.value)) liste.push(c.value);
      c.continue();
    };
  });
  const ek = [...bellek.values()].filter(k => k.oyun === oyun && uygun(k));
  if (!ek.length) return liste;
  return [...liste, ...ek].sort((a, b) => b.t - a.t).slice(0, sinir);
}

/** Şimdiki oyuncunun bu oyundaki yerel geçmişini siler; gönderilmemişler de gitmez. */
export function sil(oyun) {
  yaz(SILME + oyun + ':' + (simdikiSahip() || 'misafir'), String(Date.now()));
  return yazSirada(temizle);
}

// ---------------------------------------------------------------- gönderme kuyruğu

let kuyruk = Promise.resolve(), yeniden = null;

async function macBildir(k) {
  const { id, katil, kazanan, ayrinti } = k.bildirim;
  let r;
  if (katil) {
    r = await rpc('hn_mac_katil', { p_mac: id, p_sahip: k.sahip });
    if (k.sahip !== simdikiSahip()) return;
    if (r.veri?.ok && (r.veri.oyun !== k.oyun || r.veri.mod !== k.mod)) {
      await guncelle({ ...k, durum: 'ret' });
      return;
    }
  }
  if (!katil || r.veri?.ok) {
    r = await rpc('hn_mac_bildir', { p_mac: id, p_sahip: k.sahip, p_kazanan: kazanan, p_ayrinti: ayrinti });
  }
  if (k.sahip !== simdikiSahip()) return;
  const durum = r.veri?.durum, kod = r.veri?.error;
  if (durum && durum !== 'bekliyor') await guncelle({ ...k, durum: 'gonderildi', sunucu: durum });
  else if (kod && !['err_rakip', 'err_rate_limit', 'err_too_fast'].includes(kod)) {
    await guncelle({ ...k, durum: 'ret', hata: kod });
  } else if (r.hata === 'hata') await guncelle({ ...k, durum: 'ret', hata: r.kod });
  else yenidenDene();
}

async function bosalt() {
  await yazim;
  // "sirali" sonuçlarda (CandyNerd bölümleri) sunucu öncekini doğrulamadan sonrakini reddeder:
  // öncekinin doğrulaması yarım kaldıysa sonrakiler de bekler.
  const tutulan = new Set();
  for (const k of await bekleyenler()) {
    // Yalnız sahibinin oturumunda gider. Misafirin sonucu hiç 'bekliyor' olmaz.
    if (k.sahip !== simdikiSahip() || silinmis(k)) continue;
    if (k.bildirim) { await macBildir(k); continue; }
    if (!k.sunucu && !(k.tekrar && k.deneme) && k.son && k.son < Date.now()) {
      await guncelle({ ...k, durum: 'yerel' }); continue;
    }
    const sira = k.sirali && k.sahip + ':' + k.oyun + '/' + k.mod;
    if (sira && tutulan.has(sira)) continue;
    const dogrulamaBekliyor = k.sunucu === 'bekliyor';
    const onceki = k.deneme || 0;
    if (!dogrulamaBekliyor) {
      k.deneme = onceki + 1;
      await guncelle(k); // istek yoldayken sayfa kapanırsa sonraki deneme bunu bilsin
    }
    let r = dogrulamaBekliyor ? null
      : await rpc('hn_bitir', { p_bilet: k.bilet, p_puan: k.puan, p_ayrinti: k.ayrinti });
    if (k.sahip !== simdikiSahip()) return;
    if (dogrulamaBekliyor || r.veri?.durum === 'bekliyor' || (k.tekrar && onceki && r.veri?.error === 'err_bilet')) {
      k.sunucu = 'bekliyor';
      await guncelle(k);
      r = await fonksiyon('hn-dogrula', { bilet: k.bilet });
      if (k.sahip !== simdikiSahip()) return;
      if (r.veri?.ok) await guncelle({ ...k, durum: r.veri.durum === 'onayli' ? 'gonderildi' : 'ret', sunucu: r.veri.durum });
      else if (r.veri?.kod === 'err_bilet' || r.veri?.kod === 'err_uye') {
        await guncelle({ ...k, durum: 'ret', sunucu: null, hata: r.veri.kod });
      } else {
        if (sira) tutulan.add(sira);
        yenidenDene();
      }
      continue;
    }
    if (k.sahip !== simdikiSahip()) return; // hesap değişti: yanıt bu sonuca sayılmaz
    if (r.veri?.ok) await guncelle({ ...k, durum: r.veri.durum === 'reddedildi' ? 'ret' : 'gonderildi', sunucu: r.veri.durum });
    else if (r.veri && r.veri.error !== 'err_rate_limit') {
      // Bilet harcanmış ve daha önce denemiştik: ilk istek ulaşmış, yanıtı kaybolmuş.
      const ulasmis = r.veri.error === 'err_bilet' && onceki > 0;
      await guncelle({ ...k, durum: ulasmis ? 'gonderildi' : 'ret', hata: r.veri.error });
    } else if (r.hata === 'hata') await guncelle({ ...k, durum: 'ret', hata: r.kod });
    else {
      // Sunucu, SQL ya da oturum yok: sonuç sırada kalır.
      yenidenDene();
      return;
    }
  }
}

function yenidenDene() {
  clearTimeout(yeniden);
  yeniden = setTimeout(gonder, 60_000);
}

/** Sıradakileri gönderir. Sekmeler arası kilit, aynı sonucun iki sekmeden birden gitmesini önler. */
export function gonder() {
  return kuyruk = kuyruk.then(() => {
    if (!uyeMi()) return;
    return navigator.locks ? navigator.locks.request('nerd-sonuc-gonder', bosalt) : bosalt();
  }).catch(e => console.warn('sonuc', e));
}

kurtar();
yazSirada(temizle);
gonder();
addEventListener('online', () => gonder());
addEventListener('pageshow', e => { if (e.persisted) { kurtar(); gonder(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) gonder(); });
degisince(() => gonder());
