// Arkadaşlar: hesap yok, sunucuda kayıt yok. İki kişi bir davet bağlantısıyla eşleşir; liste yalnızca iki tarayıcıda durur (localStorage "nerd-1").
// Aynı adresteki bütün Nerd oyunları bu kaydı paylaşır: CandyNerd'de eklenen arkadaş ChessNerd'de de görünür.
//
// Eşleşme:  A davet kodu üretir (kanal 1) -> B bağlantıyı açıp "istek" yollar -> A yalnızca ilk geleni kabul eder ve ona yeni, gizli bir kanal verir (kanal 2).
//           Davet bağlantısı sonradan başkasının eline geçse de işe yaramaz. Kanalın adını yalnızca iki arkadaş bilir.
// Gelen her şey denetlenir: adlar temizlenir, tema ve oyun adları listeden, sayılar aralıktan, kodlar kalıptan geçer. Serbest yazı alınmaz.
import { Hat, rastKod, kodMu } from './hat.js?v=34';
import { temaGecerli } from './tema.js?v=34';
// Dil bir oyunda değiştirilince ortak kayda da yazılır: portal ve öbür oyunlar aynı dilde açılır.
export const dilSec = d => { try { localStorage.setItem('wn_ui_lang', d); } catch { /* depo kapalı */ } };
if (typeof MutationObserver === 'function') new MutationObserver(() => dilSec(document.documentElement.lang)).observe(document.documentElement, { attributeFilter: ['lang'] });
const AD = 'nerd-1', COK = 30, OMUR = 14 * 864e5;
export const OYUNLAR = { wordnerd: 'WordNerd', chessnerd: 'ChessNerd', candynerd: 'CandyNerd', noworrynerd: 'NoWorryNerd', ballnerd: '8BallNerd', runnerd: 'RunNerd', fastnerd: 'FastNerd', blocknerd: 'BlockNerd', fightnerd: 'FightNerd', tennisnerd: 'TennisNerd' };
/** Arkadaşın görülebileceği yerler: oyunlar ve apartmanın ana sayfası */
export const YER = { ...OYUNLAR, housenerd: 'NerdHouse' };
export const TEPKI = [['wave', 'Selam!', 'Hi!'], ['clap', 'Helal olsun!', 'Well played!'], ['laugh', 'Ha ha!', 'Ha ha!'], ['love', 'Çok iyisin!', 'You are great!'], ['dance', 'Bugün keyfim yerinde!', 'I am in a great mood!'], ['think', 'Sıra sende.', 'Your move.'], ['surprise', 'Yok artık!', 'No way!'], ['cheer', 'Hadi oynayalım!', 'Let us play!']];
export const temizAd = a => String(a ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 20);
export const bugun = () => new Date(Date.now() + 108e5).toISOString().slice(0, 10);
const say = (x, cok) => (Number.isFinite(x) && x >= 0 && x <= cok ? Math.round(x) : null);

/* ---------- günün sonuçları: her oyun kendi özetini yazar ---------- */
const puanli = { al: g => { const p = say(g.p, 1e8); return p === null ? null : { p }; }, puan: g => g.p };
/** Biçim: wordnerd {d: kaçıncı denemede bildi, 0 bilemedi}  chessnerd {c: çözdü 0/1, h: hata, ms}  candynerd, runnerd, blocknerd {p: puan}  noworrynerd {m: [madalya x3], p}
 *         ballnerd {v: vuruş}  fastnerd {m: metre}  fightnerd {n: sayfa, p: puan}  tennisnerd {v: puan} */
export const GUN = {
  wordnerd: { al: g => { const d = say(g.d, 6); return d === null ? null : { d }; }, puan: g => (g.d ? 10 - g.d : 0) },
  chessnerd: { al: g => { const h = say(g.h, 99), ms = say(g.ms, 864e5); return h === null || ms === null ? null : { c: g.c ? 1 : 0, h, ms }; }, puan: g => (g.c ? 1e9 - g.h * 1e8 - g.ms : 0) },
  candynerd: puanli, runnerd: puanli, blocknerd: puanli,
  noworrynerd: { al: g => { const m = Array.isArray(g.m) ? g.m.slice(0, 3).map(x => say(x, 3)) : [], p = say(g.p, 1e9); return !m.length || m.includes(null) || p === null ? null : { m, p }; }, puan: g => g.m.reduce((a, b) => a + b, 0) * 1e10 + g.p },
  ballnerd: { al: g => { const v = say(g.v, 999); return v ? { v } : null; }, puan: g => 1000 - g.v },
  fastnerd: { al: g => { const m = say(g.m, 1e7); return m ? { m } : null; }, puan: g => g.m },
  fightnerd: { al: g => { const n = say(g.n, 9999), p = say(g.p, 1e9); return n && p !== null ? { n, p } : null; }, puan: g => g.n * 1e10 + g.p },
  tennisnerd: { al: g => { const v = say(g.v, 999); return v ? { v } : null; }, puan: g => g.v },
};
const gunAl = g => { if (!g || typeof g !== 'object' || !/^\d{4}-\d\d-\d\d$/.test(g.t || '')) return null; const s = {}; for (const o in GUN) { const v = g.s?.[o]; if (v && typeof v === 'object') { const t = GUN[o].al(v); if (t) s[o] = t; } } return { t: g.t, s }; };

/* ---------- kayıt ---------- */
/** Kayıttan yalnız sağlam satırlar alınır: tek bozuk satır arkadaş ve hesap düğmelerini bütün sitelerden düşürüyordu */
const saglam = (o, iyi) => (o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([kod, v]) => iyi(v, kod))) : {});
const oku = () => { let k = null; try { k = JSON.parse(localStorage.getItem(AD)); } catch { /* bozuk ya da kapalı */ } if (!k || typeof k !== 'object') k = {}; return { kimlik: kodMu(k.kimlik) ? k.kimlik : '', ad: temizAd(k.ad), gorun: k.gorun !== false, ark: saglam(k.ark, (f, kod) => f?.kanal === kod), davet: saglam(k.davet, z => z > 0), gun: gunAl(k.gun), yaris: k.yaris || null }; };
export let K = oku();
const dinler = new Set(); export const dinle = f => { dinler.add(f); return () => dinler.delete(f); }; const haber = (ne, v) => { for (const f of [...dinler]) f(ne, v); };
/** Süren yarışın puanı her hamlede kayda yazılmaz; kayıt yeniden okununca kaybolmasın diye bellekteki taşınır (kayıttaki bitmiş puan geçerlidir) */
function yenile() { const y = K.yaris; K = oku(); if (y && K.yaris?.kod === y.kod) for (const a of ['ben', 'o']) if (!K.yaris[a]?.b) K.yaris[a] = y[a] || K.yaris[a]; }
/** Kaydı değiştirmenin tek yolu: önce en yenisi okunur, çünkü başka sekmede başka bir Nerd oyunu açık olabilir */
export function degis(f) { yenile(); if (!K.kimlik) K.kimlik = rastKod(16); f(K); try { localStorage.setItem(AD, JSON.stringify(K)); } catch { /* yer yok */ } }
addEventListener('storage', e => { if (e.key === AD || e.key === null) { yenile(); esitle(); haber('liste'); } });

/* ---------- hat ---------- */
let C = null, hat = null, gizliS = 0; const canli = new Map(), tepkiZ = new Map();
export const arkadaslar = () => Object.values(K.ark).sort((a, b) => acikMi(b) - acikMi(a) || (b.son || b.eklendi) - (a.son || a.eklendi));
export const acikMi = f => { const c = canli.get(f.kanal); return !!c && !f.bekliyor && (c.p || Date.now() - c.b < 9e5); };
export const acikSayi = () => Object.values(K.ark).filter(acikMi).length;
// Hesap adı yalnızca oturum açıkken görünür. Misafirin kayıtlı adı değişmez.
export const adim = () => temizAd(C?.hesapAdi?.()) || temizAd(C?.D.ad) || K.ad || C?.T('Oyuncu', 'Player') || 'Nerd';
/** Arkadaşların listesinde Nerdy'm hangi kıyafette görünür: sayfanın teması; teması olmayan oyunda WordNerd'de seçilen */
export const temam = () => { let w = null; try { w = localStorage.getItem('wn_theme'); } catch { /* kapalı */ } return temaGecerli(document.documentElement.dataset.theme || w); };
const kimlikBilgisi = () => ({ id: K.kimlik, ad: adim(), tema: temam(), hesap: C.hesapAdi?.() || null });
const bilgi = () => (K.gorun ? { ...kimlikBilgisi(), oyun: C.oyun, gun: K.gun?.t === bugun() ? K.gun : undefined, y: K.yaris?.ben ? { k: K.yaris.kod, p: K.yaris.ben.p, b: K.yaris.ben.b } : undefined } : null);
export const hesapAdiMi = ad => typeof ad === 'string' && /^[a-z0-9_]{3,20}$/i.test(ad);
const isim = m => ({ ad: temizAd(m.ad) || C.T('Oyuncu', 'Player'), tema: temaGecerli(m.tema),
  ...(m.hesap === null || hesapAdiMi(m.hesap) ? { hesap: m.hesap } : {}) });

/** Açık kanalları kayda uydurur: her arkadaş ve bekleyen her davet için bir kanal. Hiçbiri yoksa bağlantı da yoktur */
function esitle() {
  if (!C) return; const ist = new Map(), bil = bilgi(); for (const f of Object.values(K.ark)) { ist.set(f.kanal, f.bekliyor ? null : bil); if (f.eski) ist.set(f.eski, null); } for (const d in K.davet) ist.set(d, null);
  if (!ist.size) { hat?.kapat(); hat = null; canli.clear(); return; } if (document.hidden && !hat) return;
  hat ||= new Hat({ anahtar: K.kimlik, mesaj, kimler, girdi, durum: a => haber('hat', a) }); for (const k of [...hat.kanal.keys()]) if (!ist.has(k)) { hat.cik(k); canli.delete(k); } for (const [k, b] of ist) hat.gir(k, b); hat.ac();
}
const girdi = kod => { const f = K.ark[kod]; if (!f) return; if (f.bekliyor) hat.gonder(kod, { t: 'istek', ...kimlikBilgisi() }); else if (K.gorun) hat.gonder(kod, { t: 'burada', sor: 1, ...bilgi() }); };
function tanit(kod, m) {
  const f = K.ark[kod]; if (!f || f.bekliyor || m.id !== f.id) return false; const once = acikMi(f), i = isim(m), g = gunAl(m.gun), oy = Object.hasOwn(YER, m.oyun) ? m.oyun : '';
  if (f.ad !== i.ad || f.tema !== i.tema || (Object.hasOwn(i, 'hesap') && f.hesap !== i.hesap) || f.oyun !== oy || f.eski || (g && JSON.stringify(f.gun) !== JSON.stringify(g)) || Date.now() - (f.son || 0) > 6e4) { const eski = f.eski; degis(k => { const q = k.ark[kod]; if (q) { Object.assign(q, i, { oyun: oy, son: Date.now() }); if (g) q.gun = g; delete q.eski; } }); if (eski) hat?.cik(eski); }
  if (m.y && typeof m.y === 'object') yarisGeldi(m.y.k, m.y.p, m.y.b); return once;
}
function kimler(kod, l) { const f = K.ark[kod]; if (!f) return; const c = canli.get(kod) || { p: false, b: 0 }, m = l.find(q => q && q.id === f.id); canli.set(kod, c); if (m) { tanit(kod, m); c.p = true; } else if (c.p) { c.p = false; c.b = 0; } haber('liste'); }
function mesaj(kod, m) {
  if (typeof m.id !== 'string' || !kodMu(m.id) || m.id === K.kimlik) return; const f = K.ark[kod], ben = kimlikBilgisi();
  /* eşleşme */
  if (m.t === 'istek') {
    yenile(); const bagli = Object.values(K.ark).find(q => q.eski === kod);
    if (K.davet[kod]) { const var_ = Object.values(K.ark).find(q => q.id === m.id && !q.bekliyor), dolu = !var_ && Object.keys(K.ark).length >= COK; if (dolu) return hat.gonder(kod, { t: 'dolu', kime: m.id, id: K.kimlik }); const yeni = rastKod(24);
      degis(k => { delete k.davet[kod]; if (var_) delete k.ark[var_.kanal]; k.ark[yeni] = { kanal: yeni, eski: kod, id: m.id, ...isim(m), eklendi: Date.now(), son: Date.now() }; }); esitle(); hat.gonder(kod, { t: 'kabul', kime: m.id, kanal: yeni, ...ben }); haber('liste'); haber('yeni', K.ark[yeni]); }
    else if (bagli) hat.gonder(kod, bagli.id === m.id ? { t: 'kabul', kime: m.id, kanal: bagli.kanal, ...ben } : { t: 'dolu', kime: m.id, id: K.kimlik });
    return;
  }
  if (m.kime && m.kime !== K.kimlik) return;
  if (m.t === 'kabul') { if (!f?.bekliyor || !kodMu(m.kanal)) return; degis(k => { for (const q of Object.values(k.ark)) if (q.id === m.id) delete k.ark[q.kanal]; delete k.ark[kod]; k.ark[m.kanal] = { kanal: m.kanal, id: m.id, ...isim(m), eklendi: Date.now(), son: Date.now() }; }); esitle(); haber('liste'); haber('yeni', K.ark[m.kanal]); return; }
  if (m.t === 'dolu') { if (!f?.bekliyor) return; degis(k => { delete k.ark[kod]; }); esitle(); haber('liste'); haber('dolu'); return; }
  /* arkadaştan gelenler */
  if (!f || f.bekliyor || m.id !== f.id) return; const c = canli.get(kod) || { p: false, b: 0 }; canli.set(kod, c);
  if (m.t === 'burada') { tanit(kod, m); c.b = Date.now(); if (m.sor && K.gorun) hat.gonder(kod, { t: 'burada', ...bilgi() }); haber('liste'); }
  else if (m.t === 'gidiyor') { c.b = 0; haber('liste'); }
  else if (m.t === 'ayril') { degis(k => { delete k.ark[kod]; }); esitle(); haber('liste'); haber('ayrildi', f); }
  else if (m.t === 'tepki') { const t = TEPKI.find(x => x[0] === m.hal); if (t && Date.now() - (tepkiZ.get(kod) || 0) > 2500) { tepkiZ.set(kod, Date.now()); haber('tepki', { f, t }); } }
  else if (m.t === 'davet') { if (Object.hasOwn(OYUNLAR, m.oyun) && kodMu(m.kod, 8) && m.kod.length <= 16) haber('davet', { f, oyun: m.oyun, kod: m.kod, tur: typeof m.tur === 'string' ? m.tur.slice(0, 12) : '' }); }
  else if (m.t === 'cevap') { if (kodMu(m.kod, 8)) { if (!m.ev && K.yaris?.kod === m.kod) degis(k => { k.yaris = null; }); haber('cevap', { f, kod: m.kod, ev: !!m.ev }); } }
  else if (m.t === 'yaris') yarisGeldi(m.k, m.p, m.b);
}

/* ---------- yapılanlar ---------- */
export function davetYap() { const eski = Object.keys(K.davet)[0]; if (eski) return eski; const kod = rastKod(20); degis(k => { k.davet[kod] = Date.now(); }); esitle(); haber('liste'); return kod; }
export function davetIptal(kod) { degis(k => { delete k.davet[kod]; }); esitle(); haber('liste'); }
/** Bağlantıyı açan taraf. Sonuç: 'kendi' | 'var' | 'cok' | 'bozuk' | 'tamam' */
export function davetAc(kod) { if (!kodMu(kod)) return 'bozuk'; if (K.davet[kod]) return 'kendi'; if (K.ark[kod] || Object.values(K.ark).some(f => f.eski === kod)) return 'var'; if (Object.keys(K.ark).length >= COK) return 'cok'; degis(k => { k.ark[kod] = { kanal: kod, bekliyor: true, eklendi: Date.now(), ad: '', tema: 'classic' }; }); esitle(); haber('liste'); return 'tamam'; }
export function arkadasSil(f) { if (!f.bekliyor) hat?.gonder(f.kanal, { t: 'ayril', id: K.kimlik }); setTimeout(() => { degis(k => { delete k.ark[f.kanal]; }); esitle(); haber('liste'); }, 80); }
export const tepkiYolla = (f, hal) => hat?.gonder(f.kanal, { t: 'tepki', id: K.kimlik, hal });
export const cagir = (f, oyun, kod, tur) => hat?.gonder(f.kanal, { t: 'davet', id: K.kimlik, oyun, kod, tur });
export const cevapla = (f, kod, ev) => hat?.gonder(f.kanal, { t: 'cevap', id: K.kimlik, kod, ev });
export function gorunAyar(a) { if (!a) for (const f of Object.values(K.ark)) hat?.gonder(f.kanal, { t: 'gidiyor', id: K.kimlik }); degis(k => { k.gorun = a; }); esitle(); if (a) for (const f of Object.values(K.ark)) girdi(f.kanal); }
/** Adım, temam, oyunum ya da günün sonucu değişti: arkadaşların listesinde de değişsin */
/** Adım bütün oyunlarda aynıdır: açılışta ortak ad oyuna geçer, oyunun kendi ayarından değiştirilirse ortak ada yazılır */
let adSon = ''; const adEsle = () => { if (C.D.ad === adSon) return; adSon = C.D.ad; const a = temizAd(adSon); if (K.ad && a && a !== K.ad) degis(k => { k.ad = a; }); };
let bilgiSon = ''; export function bilgiYenile(zorla) { adEsle(); const b = JSON.stringify(bilgi()); if (b === bilgiSon && !zorla) return; bilgiSon = b; if (hat) esitle(); }
/** Liste açılınca: açık görünenler gerçekten açık mı diye bir kez sorulur */
export function yokla() { if (!hat) return; for (const f of Object.values(K.ark)) { const c = canli.get(f.kanal); if (f.bekliyor) continue; if (c && !c.p) c.b = Math.min(c.b, Date.now() - 9e5 + 5000); girdi(f.kanal); } setTimeout(() => haber('liste'), 5200); }
export function sonucYaz(s) { const t = bugun(), v = s && GUN[C.oyun]?.al(s); if (!v) return; if (K.gun?.t === t && JSON.stringify(K.gun.s[C.oyun]) === JSON.stringify(v)) return; degis(k => { if (k.gun?.t !== t) k.gun = { t, s: {} }; k.gun.s[C.oyun] = v; }); bilgiYenile(); haber('liste'); }

/* ---------- yarış: iki arkadaş aynı tohumla aynı oyunu oynar, puanlar karşılıklı uçar ---------- */
export function yarisKur(f, oyun, kod) { degis(k => { k.yaris = { kod, oyun, kanal: f.kanal, z: Date.now(), ben: null, o: null }; }); }
export const yarisim = kod => { const y = K.yaris; return y && y.kod === kod && y.oyun === C.oyun && Date.now() - y.z < 36e5 && K.ark[y.kanal] ? y : null; };
let yarisZ = 0, yarisS = 0;
const yarisYolla = () => { yarisZ = Date.now(); yarisS = 0; const y = K.yaris, b = y?.ben; if (b) hat?.gonder(y.kanal, { t: 'yaris', id: K.kimlik, k: y.kod, p: b.p, b: b.b }); };
export function yarisPuan(kod, p, bitti = false) {
  const y = K.yaris; if (!y || y.kod !== kod || y.ben?.b) return;
  const v = { p: Math.round(p), b: bitti ? 1 : 0 }; if (bitti) { degis(k => { if (k.yaris?.kod === kod) k.yaris.ben = v; }); clearTimeout(yarisS); yarisYolla(); bilgiYenile(); } else { y.ben = v; if (!yarisS) yarisS = setTimeout(yarisYolla, Math.max(0, 1300 - (Date.now() - yarisZ))); } haber('yaris');
}
function yarisGeldi(kod, p, b) { const y = K.yaris; if (!y || y.kod !== kod) return; p = say(p, 1e9); if (p === null || y.o?.b) return; const yeni = !y.o; if (b) degis(k => { if (k.yaris?.kod === kod) k.yaris.o = { p, b: 1 }; }); else y.o = { p, b: 0 }; haber('yaris'); if (yeni) yarisYolla(); /* rakip yeni katıldı: benim puanımı da hemen görsün */ }
export const yarisBirak = () => { degis(k => { k.yaris = null; }); bilgiYenile(); };

export function arkadasKur(c) {
  C = c; if (!K.kimlik) K.kimlik = rastKod(16); // ilk arkadaşa kadar kaydedilmez
  const s = Date.now(); if (Object.values(K.ark).some(f => f.bekliyor && s - f.eklendi > OMUR) || Object.values(K.davet).some(z => s - z > OMUR)) degis(k => { for (const f of Object.values(k.ark)) if (f.bekliyor && s - f.eklendi > OMUR) delete k.ark[f.kanal]; for (const d in k.davet) if (s - k.davet[d] > OMUR) delete k.davet[d]; });
  if (K.ad && C.D.ad !== K.ad) { C.D.ad = K.ad; C.sakla(); } adSon = C.D.ad; addEventListener('pagehide', adEsle);
  setTimeout(esitle, 1200);
  addEventListener('online', () => hat?.simdi());
  document.addEventListener('visibilitychange', () => { clearTimeout(gizliS); if (document.hidden) gizliS = setTimeout(() => { hat?.kapat(); hat = null; canli.clear(); }, 18e4); else if (!hat) esitle(); });
  addEventListener('pagehide', () => { if (hat && K.gorun) for (const f of Object.values(K.ark)) if (!f.bekliyor) hat.gonder(f.kanal, { t: 'gidiyor', id: K.kimlik }); });
  addEventListener('pageshow', e => { if (e.persisted) { hat?.kapat(); hat = null; canli.clear(); esitle(); } });
  document.addEventListener('wn:themechange', () => bilgiYenile());
}
