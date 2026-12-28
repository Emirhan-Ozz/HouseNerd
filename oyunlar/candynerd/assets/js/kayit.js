import { kayitKur } from '../../../ortak/js/bulut.js?v=30';
const ANAHTAR = 'candynerd-1';
export const oku = a => { try { return JSON.parse(localStorage.getItem(a)); } catch { return null; } };
const ILK = () => ({ ad: '', dil: '', bolum: {}, acik: 1, alet: { kasik: 3, masa: 3, cirpici: 2 }, kayip: {}, gun: {}, telas: { en: 0, say: 0 }, goren: {}, basarim: {}, ist: { oyun: 0, kazanilan: 0, seker: 0, puan: 0, zincir: 0, ozel: {}, birlesim: 0, sure: 0, ikram: 0, topla: {} }, ayar: { ses: true, sakin: false, ipucu: true, bayram: false, gezin: true } });
export const { D, sakla, hepsiniSil, silmeNotu, bulutBagla } = kayitKur(ANAHTAR, ILK);
export const toplamYildiz = () => Object.values(D.bolum).reduce((a, b) => a + b.y, 0);
export const katYildiz = k => { let t = 0; for (let n = k * 20 - 19; n <= k * 20; n++) t += D.bolum[n]?.y || 0; return t; };
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunSeri = () => { let i = D.gun[bugun()] ? 0 : -1, n = 0; while (D.gun[bugun(i)]) { n++; i--; } return n; };
