import { ben, uyeMi } from '../../../ortak/js/hesap.js?v=35';
import { gecmis, gecmiseYaz } from '../../../ortak/js/sonuc.js?v=35';
import { BASLANGIC, Konum } from './satranc.js?v=36';
import { acilisAdi } from './acilislar.js?v=36';
import { RAKIPLER } from './rakipler.js?v=36';
import { miniTahta } from './tahta.js?v=36';
import { analizYolu } from './analiz-yolu.js?v=36';

const OYUN = 'chessnerd', ANAHTAR = OYUN + '-1';
export const sahipKim = () => uyeMi() ? ben().id : null;
const kayitId = (id, sahip) => OYUN + ':' + (sahip || 'misafir') + ':' + id;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const TUR = { bot: ['Nerdy', 'Nerdy'], ikili: ['Aynı ekranda', 'Same screen'], canli: ['Canlı', 'Live'] };
const SONUC = { kazandi: ['Kazandım', 'Won'], kaybetti: ['Kaybettim', 'Lost'], berabere: ['Berabere', 'Draw'] };
const BILDIRIM = {
  bekliyor: ['Bildirim bekliyor', 'Report pending'], onayli: ['İki taraf onayladı', 'Confirmed by both players'],
  tek_tarafli: ['Tek taraflı bildirim', 'One-sided report'], anlasmazlik: ['Sonuçlar uyuşmadı', 'Reports disagree'],
  ret: ['Bildirim kabul edilmedi', 'Report rejected'],
};
const NEDEN = {
  mat: ['Şah mat', 'Checkmate'], pat: ['Pat: oynayacak hamle yok', 'Stalemate: no legal move'],
  yetersiz: ['Mat edecek taş kalmadı', 'Not enough material to mate'], tekrar: ['Aynı konum üç kez geldi', 'Threefold repetition'],
  elli: ['50 hamledir taş alınmadı, piyon oynamadı', 'Fifty moves without a capture or pawn move'], terk: ['Terk etti', 'Resignation'],
  sure: ['Süre bitti', 'Time ran out'], anlasma: ['Anlaşmayla', 'By agreement'],
};
const cevir = (tablo, k, T) => Object.hasOwn(tablo, k) ? T(...tablo[k]) : '';
const cift = (a, T) => Array.isArray(a) && a.length === 2 && a.every(s => typeof s === 'string') ? T(...a) : '';
const gecerliHamle = u => typeof u === 'string' && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u);
const stil = new URL('../css/gecmis.css', import.meta.url);
stil.search = new URL(import.meta.url).search;
function stilYukle() {
  if (document.querySelector('link[data-satranc-gecmis]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = stil.href;
  link.dataset.satrancGecmis = '';
  document.head.append(link);
}
export const oyunSonucu = o => !o.sonuc ? null : o.sonuc.kazanan === null ? 'berabere'
  : !o.ben ? null : o.sonuc.kazanan === (o.ben === 'w' ? 0 : 1) ? 'kazandi' : 'kaybetti';

export function sonucYazi(s, renk, T) {
  const bas = s.kazanan === null ? T('Berabere', 'Draw') : renk
    ? (s.kazanan === (renk === 'w' ? 0 : 1) ? T('Kazandın!', 'You won!') : T('Kaybettin', 'You lost'))
    : s.kazanan === 0 ? T('Beyaz kazandı', 'White wins') : T('Siyah kazandı', 'Black wins');
  return [bas, cevir(NEDEN, s.tur, T)];
}

function konumBilgisi(o) {
  let fen = typeof o.fen === 'string' ? o.fen : null, ac = o.ac;
  if (fen && ac !== undefined) return { fen, ac };
  try {
    const k = new Konum(o.bas || BASLANGIC);
    for (const u of o.hamleler) { const m = k.uciOku(u); if (!m) break; k.yap(m); ac = acilisAdi(k.fen()) || ac; }
    fen ||= k.fen();
  } catch { /* Eksik eski kayıtta eldeki bilgiler gösterilir. */ }
  return { fen, ac: ac || null };
}

const PUAN = { kazandi: 1, berabere: .5, kaybetti: 0 };
export function sonucKaydi(o, sahip, { bildirim, bilet } = {}) {
  const mod = o.tur;
  // Bilgisayara karşı oyunun sonucu biletle gider: skin kilitlerini sunucu buradan açar.
  const biletli = mod === 'bot' && sahip && bilet;
  const { fen, ac } = konumBilgisi(o);
  return {
    id: kayitId(o.id, sahip), oyun: OYUN, mod, sahip, t: o.bitis || o.zaman,
    rakip: mod === 'canli' ? o.rakip || { ad: o.ad } : mod === 'bot' ? { ad: 'Nerdy' } : null,
    sonuc: oyunSonucu(o), puan: biletli ? PUAN[oyunSonucu(o)] : null, durum: bildirim || biletli ? 'bekliyor' : 'yerel',
    ...(bildirim && { bildirim, dogrulama: 'iki_taraf' }), ...(biletli && { bilet: bilet.bilet, son: bilet.son, deneme: 0, dogrulama: 'sinir' }),
    ayrinti: { id: o.id, ben: o.ben, kazanan: o.sonuc?.kazanan, neden: o.sonuc?.tur, sure: o.sure,
      sure_ms: o.bitis ? Math.max(0, o.bitis - o.zaman) : null, ac, fen, bas: o.bas || BASLANGIC,
      hamleler: o.hamleler.slice(), seviye: o.seviye },
  };
}

export function arsivle(o, sahip, bildirim, bilet) {
  globalThis.dispatchEvent?.(new Event('nerd:tur'));
  return gecmiseYaz(sonucKaydi(o, sahip, { bildirim, bilet }), true);
}

const aktarilan = new Map();
async function eskiOyunlariAktar(sahip) {
  const anahtar = sahip ? ANAHTAR + ':uye:' + sahip : ANAHTAR;
  let ham;
  try { ham = localStorage.getItem(anahtar); } catch { return; }
  if (!ham) return;
  const onceki = aktarilan.get(anahtar);
  if (onceki?.ham === ham) return onceki.islem;
  const yazilan = onceki?.yazilan || new Set();
  const islem = (async () => {
    let kayit;
    try { kayit = JSON.parse(ham); } catch { return; }
    const oyunlar = (sahip ? kayit?.veri : kayit)?.oyunlar;
    if (!Array.isArray(oyunlar)) return;
    await Promise.all(oyunlar.filter(o => typeof o?.id === 'string' && o.id && Object.hasOwn(TUR, o.tur)
      && o.sonuc && [0, 1, null].includes(o.sonuc.kazanan) && Number.isFinite(o.zaman) && !yazilan.has(o.id)).map(o => {
      yazilan.add(o.id);
      return gecmiseYaz(sonucKaydi({ ...o, hamleler: Array.isArray(o.hamleler) ? o.hamleler.filter(gecerliHamle) : [] }, sahip));
    }));
  })();
  aktarilan.set(anahtar, { ham, islem, yazilan });
  return islem;
}

export function eskiGecmisiAktar(sahip = sahipKim()) {
  return Promise.all((sahip ? [sahip, null] : [null]).map(eskiOyunlariAktar));
}

export async function satrancGecmisi(sahip = sahipKim(), misafirDahil = true) {
  const sahipler = sahip && misafirDahil ? [sahip, null] : [sahip];
  await Promise.all(sahipler.map(eskiOyunlariAktar));
  const kayitlar = await Promise.all(sahipler.map(id => gecmis(OYUN, { sahip: id, silinenler: true })));
  const gorulen = new Set();
  return kayitlar.flat().filter(k => {
    const id = k.ayrinti?.id || k.id;
    if (gorulen.has(id)) return false;
    gorulen.add(id);
    return !k.silindi;
  }).sort((a, b) => b.t - a.t);
}

export function kayittanOyun(k) {
  const a = k.ayrinti;
  return { id: a.id, tur: k.mod, ben: a.ben, ad: k.rakip?.ad, seviye: a.seviye, zaman: k.t,
    bas: a.bas, fen: a.fen, sure: a.sure, hamleler: a.hamleler, sonuc: { kazanan: a.kazanan, tur: a.neden } };
}

/** Aynı oyunun sunucudaki ve tarayıcıdaki kaydını eşler. Bilgisayara karşı oyunun ortak kimliği yoktur, hamlelerinden tanınır. */
export const macKimligi = k => k.tur === 'mac' ? k.id : k.mod === 'bot'
  ? 'bot:' + [k.ayrinti?.ben, k.ayrinti?.seviye, k.ayrinti?.kazanan, k.ayrinti?.hamleler].join() : k.bildirim?.id;
/** hn_gecmis satırı: iki oyunculu maç sonucuyla gelir, bilgisayara karşı oyunun sonucu puanındadır. */
export const sunucuSatiri = k => k.tur === 'mac' ? k : k.mod === 'bot'
  ? { ...k, sonuc: Object.keys(PUAN).find(s => PUAN[s] === Number(k.puan)) } : null;
const tur = k => k.tur === 'mac' ? 'canli' : k.mod;
export function suzgec(T) {
  stilYukle();
  const sec = (ad, tablo, etiket) => `<label>${etiket}<select name="${ad}"><option value="">${T('Hepsi', 'All')}</option>${Object.entries(tablo).map(([id, a]) =>
    `<option value="${id}">${T(...a)}</option>`).join('')}</select></label>`;
  return `<div class="hn-satranc-suz">${sec('sonuc', SONUC, T('Sonuç', 'Result'))}${sec('tur', TUR, T('Oyun türü', 'Game type'))}</div>`;
}
export function suz(alan, kayitlar) {
  const sonuc = alan.querySelector('select[name=sonuc]')?.value, tip = alan.querySelector('select[name=tur]')?.value;
  return kayitlar.filter(k => (!sonuc || k.sonuc === sonuc) && (!tip || k.oyun === OYUN && tur(k) === tip));
}

/** baskasi: başka oyuncunun profili; "Kazandın" yerine kazanan rengin adı yazar. */
export function satirIci(k, T, { arkadas = false, baskasi = false } = {}) {
  stilYukle();
  const a = k.ayrinti || {}, tip = tur(k), sunucu = k.tur === 'mac';
  const renk = sunucu && ['w', 'b'].includes(a.ev_renk)
    ? (k.taraf === 1 ? a.ev_renk : a.ev_renk === 'w' ? 'b' : 'w') : a.ben;
  const hamleler = Array.isArray(a.hamleler) ? a.hamleler.filter(gecerliHamle) : null, devam = k.durum === 'suruyor';
  const ad = tip === 'bot' ? ['Nerdy', cift(RAKIPLER[a.seviye - 1]?.ad, T)].filter(Boolean).join(' · ')
    : (typeof k.rakip === 'string' ? k.rakip : k.rakip?.ad) || cevir(TUR, tip, T);
  const tarih = new Date(k.t), ms = a.sure_ms ?? k.sure_ms;
  const sure = a.sure === '' ? T('Süresiz', 'Unlimited') : typeof a.sure === 'string' ? a.sure : '';
  const gecen = Number.isFinite(ms) && ms >= 0 ? `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}` : '';
  const sonuc = devam ? T('Sürüyor', 'In progress') : [0, 1, null].includes(a.kazanan)
    ? sonucYazi({ kazanan: a.kazanan, tur: a.neden }, baskasi ? '' : renk, T)[0] : cevir(SONUC, k.sonuc, T);
  const bilgi = [
    arkadas && 'ChessNerd',
    tip !== 'ikili' && tip !== 'bot' && cevir(TUR, tip, T),
    renk === 'w' ? T('Beyaz', 'White') : renk === 'b' ? T('Siyah', 'Black') : tip === 'ikili' && T('Beyaz ve siyah', 'White and Black'),
    sure, gecen, hamleler && `${Math.ceil(hamleler.length / 2)} ${T('hamle', hamleler.length < 3 ? 'move' : 'moves')}`,
    hamleler && (cift(a.ac, T) || T('Açılış belirlenmedi', 'Unknown opening')),
    Number.isFinite(+tarih) && tarih.toLocaleDateString(T('tr-TR', 'en-GB')),
    k.bildirim && cevir(BILDIRIM, k.sunucu || k.durum, T),
  ].filter(Boolean);
  const yol = devam ? (tip === 'canli' ? '#/canli/' + a.id.split('-')[1] : '#/oyna/' + encodeURIComponent(a.id))
    : !sunucu && a.id ? '#/analiz/oyun/' + encodeURIComponent(a.id)
      : hamleler ? '#/' + analizYolu(a.bas, hamleler, renk) + '&incele=1' + (renk ? '&ben=' + renk : '') : '';
  const adres = yol && new URL('../../', import.meta.url);
  if (adres) adres.hash = yol.slice(1);
  const icerik = `${typeof a.fen === 'string' ? miniTahta(a.fen, { yon: renk || 'w', son: hamleler?.at(-1), tekBasina: !document.querySelector('#semboller #dama') }) : ''}
    <span><b>${esc(ad || T('ChessNerd', 'ChessNerd'))}</b><small>${esc([sonuc, cevir(NEDEN, a.neden, T)].filter(Boolean).join(' · '))}</small><small>${esc(bilgi.join(' · '))}</small>${!devam && hamleler?.length ? `<strong class="hn-incele">${T('Oyunu incele', 'Review game')} ›</strong>` : ''}</span>`;
  return adres ? `<a class="hn-satranc-satir" href="${esc(adres.href)}">${icerik}</a>` : `<div class="hn-satranc-satir">${icerik}</div>`;
}
