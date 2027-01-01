import { kayitKur } from '../../../ortak/js/bulut.js?v=35';
const AD = 'chessnerd-1';
const BOS = {
  ad: '', kiyafet: '', dil: '', tema: '', bayramAtla: '',
  ayar: { ses: true, tahta: 'tema', takim: 'canli', uc: false, nokta: true, koor: true, onsoz: true, hareket: true, nerdy: true, koc: true, bayram: false, gezin: true, renkkoru: null, vezir: false, onay: false, boy: 100, sag: false },
  son: { seviye: 2, sure: '10+0', renk: 'r' },
  oyunlar: [], bot: { puan: 1000, rd: 350, oyun: 0, gecmis: [] }, bulmaca: { puan: 800, rd: 250, cozulen: 0, yanlis: 0, gorulen: [], hatali: [], gecmis: [] },
  gunluk: {}, firtina: { en: 0, son: [] }, seri: { en: 0 }, koor: { en: 0 }, ders: {}, basarim: {}, yenilen: {}, canli: {}, girisler: 0,
};
export const oku = ad => { try { return JSON.parse(localStorage.getItem(ad)); } catch { return null; } };
// Sayfa kapanırken, kayıt diske yazılmadan hemen önce çalışacak işler. Kayıt katmanı kendi kapanış yazmasını kayitKur içinde
// kaydeder; dinleyiciler eklenme sırasıyla çalıştığı için bu satır ondan önce durmalı.
const kapanis = new Set();
globalThis.addEventListener?.('pagehide', () => kapanis.forEach(f => f()));
/** Dönen işlev kaydı geri alır */
export const kapanista = f => { kapanis.add(f); return () => kapanis.delete(f); };
export const { D, sakla, hepsiniSil, silmeNotu, bulutBagla } = kayitKur(AD, () => structuredClone(BOS));

/** Türkiye saatiyle bugünün numarası; 1 = 25 Aralık 2026 */
export const gunNo = (t = Date.now()) => Math.floor((t + 3 * 3600e3) / 864e5) - Math.floor(Date.UTC(2026, 11, 25) / 864e5) + 1;
export const gunTarihi = no => new Date(Date.UTC(2026, 11, 24 + no));
/** Yarına kalan süre, ms */
export const yarina = () => 864e5 - (Date.now() + 3 * 3600e3) % 864e5;

export const oyunEkle = o => { D.oyunlar = [o, ...D.oyunlar.filter(x => x.id !== o.id)].slice(0, 200); sakla(); };
export const oyunBul = id => D.oyunlar.find(o => o.id === id);
export const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function gunlukSeri(bugun = gunNo()) { const oldu = n => D.gunluk[n]?.bitti && !D.gunluk[n]?.kaldi; let n = oldu(bugun) ? bugun : bugun - 1, s = 0; while (oldu(n)) { s++; n--; } return s; }
