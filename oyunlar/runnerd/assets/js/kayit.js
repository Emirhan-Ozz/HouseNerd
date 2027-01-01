import { kayitKur } from '../../../ortak/js/bulut.js?v=35';
const ANAHTAR = 'runnerd-1';
/** gorev: { set, il: ilerleme, ok }   gun: { '2026-12-25': { n: deneme, p: puan, m: metre } }   kademe: güçlerin yükseltmesi 0-6   soz, harf: toplanan kaçıncı kelime ve harfi   tema: koşulan yerin teması ya da 'karisik' */
const ILK = () => ({ ad: '', dil: '', simit: 0, rekor: 0, uzak: 0, gorev: { set: 0, il: [0, 0, 0], ok: [0, 0, 0] }, harf: 0, soz: 0, tema: 'istanbul', kademe: { miknatis: 0, zipzip: 0, cift: 0, baret: 0, marti: 0 }, giy: 'kosucu', kiyafet: { kosucu: 1 }, gun: {}, cikartma: {}, ogrendi: false, ist: { kosu: 0, metre: 0, simit: 0, zipla: 0, kay: 0, kilpayi: 0, guc: 0, ucus: 0, kelime: 0, carpti: 0, yakalandi: 0, ceza: 0, paylas: 0, meydan: 0 }, ayar: { ses: true, muzik: true, sakin: false } });
export const { D, sakla, hemenSakla, hepsiniSil, silmeNotu, bulutBagla } = kayitKur(ANAHTAR, ILK);
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunSeri = () => { let i = D.gun[bugun()] ? 0 : -1, n = 0; while (D.gun[bugun(i)]) { n++; i--; } return n; };
export const HAK = 3, hak = () => HAK - (D.gun[bugun()]?.n || 0);
/** Biten her görev üçlüsü çarpanı bir artırır */
export const AZAMI = 30, carpan = () => Math.min(AZAMI, 1 + D.gorev.set);
