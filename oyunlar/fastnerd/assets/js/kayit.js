import { kayitKur } from '../../../ortak/js/bulut.js?v=33';
import { ARABA, METRE } from './araclar.js?v=21';
const ANAHTAR = 'fastnerd-1';
/** araba: { id: { motor, direksiyon, renk } } sahip olunanlar · skor: { mod: [{ p, m, w, a, t }] } en iyi on · dunya: { id: en uzun metre } · gun: { '2026-12-25': { n, p, m } } · gorev: { bit, no, l: [{ n, i }] } */
const ILK = () => ({ dil: '', para: 0, secim: { araba: 'karton', mod: 'sonsuz', dunya: 'classic', kiyafet: '' }, araba: { karton: { motor: 0, direksiyon: 0, renk: 0 } }, guc: { nitro: 0, miknatis: 0, kalkan: 0, yavas: 0, iki: 0, dev: 0 }, skor: { sonsuz: [], ters: [], tur: [], sure: [] }, dunya: {}, gun: {}, gorev: { bit: 0, no: 3, l: [{ n: 0, i: 0 }, { n: 1, i: 0 }, { n: 2, i: 0 }] }, cikartma: {}, gordu: {}, soz: 0,
  ist: { oyun: 0, metre: 0, sure: 0, para: 0, yakin: 0, jilet: 0, arasi: 0, sollama: 0, serit: 0, nitro: 0, guc: 0, nerd: 0, elmas: 0, ezik: 0, savrulan: 0, rampa: 0, polis: 0, yolver: 0, korna: 0, enHiz: 0, enKombo: 0, paylas: 0 }, ayar: { ses: true, muzik: true, titre: true, sakin: false, kamera: 0, kalite: 'oto' }, oto: null });
/** Sayfa kapanırken yapılacaklar. kayitKur'dan önce bağlanmalı: onun dinleyicisi bekleyen kaydı yazar, buradakiler ondan önce kaydetmiş olmalı */
export const kapanis = new Set();
globalThis.addEventListener?.('pagehide', () => kapanis.forEach(f => f()));
export const { D, sakla, hepsiniSil, silmeNotu, bulutBagla } = kayitKur(ANAHTAR, ILK, D => { if (!ARABA[D.secim.araba] || !D.araba[D.secim.araba]) D.secim.araba = 'karton'; });
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunSeri = () => { let i = D.gun[bugun()]?.n ? 0 : -1, n = 0; while (D.gun[bugun(i)]?.n) { n++; i--; } return n; };
export const YILDIZ = [1000, 2500, 5000], yildiz = id => YILDIZ.filter(m => (D.dunya[id] || 0) >= m).length;
export const enUzak = mod => Math.max(0, ...(D.skor[mod] || []).map(k => k.m)), enPuan = mod => D.skor[mod]?.[0]?.p || 0;
/** Yeni skoru yerine koyar; sırasını (0-9) ya da -1 döner */
export function skorYaz(mod, k) { const l = D.skor[mod]; if (!l) return -1; l.push(k); l.sort((a, b) => b.p - a.p); l.length = Math.min(l.length, 10); return l.indexOf(k); }
export { METRE };
