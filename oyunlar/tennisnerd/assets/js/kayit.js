import { kayitKur } from '../../../ortak/js/bulut.js?v=33';
import { RAKIP } from './rakipler.js?v=23'; import { DUNYA } from './dunya-ad.js?v=23'; import { BICIM } from './kural.js?v=23';
const ANAHTAR = 'tennisnerd-1';
/** tur: { tenis: { rakipId: yıldız bitleri 1|2|4 }, masa: {…} } · gun: { '2026-12-25': { v: puan, d: deneme } } · kupa: süren turnuva · rekor: { çalışma: puan } */
const ILK = () => ({ ad: '', dil: '', spor: 'tenis', top: 60, bicim: 'hizli', secim: { raket: 'mahalle', kilik: 'beyaz', sapka: '', sol: false }, acik: { mahalle: 1, beyaz: 1 }, tur: { tenis: {}, masa: {} }, gun: {}, rekor: {}, kupa: null, kupalar: { tenis: 0, masa: 0 }, cikartma: {}, gordu: {}, ist: { mac: 0, galip: 0, seri: 0, enSeri: 0, sayi: 0, as: 0, mukemmel: 0, super: 0, enHiz: { tenis: 0, masa: 0 }, enRalli: { tenis: 0, masa: 0 }, arkadas: 0, dalis: 0 }, ayar: { ses: true, muzik: true, hakem: true, titre: true, sakin: false, yardim: 2, hiz: 1, kosu: true, tekrar: true, kalite: 'oto', bayram: false, gezin: true } });
const kupaTam = k => { const kisi = id => id === 'ben' || RAKIP.some(r => r.id === id); return [0, 1, 2].includes(k.i) && [0, 1, 2].includes(k.tur) && BICIM[k.spor] && DUNYA[k.kort] && [0, 1, 2].every(t => Array.isArray(k.s?.[t]) && Array.isArray(k.ag?.[t]) && k.ag[t].every(kisi) && (t > k.tur || k.ag[t].length === 8 >> t)) && kisi(k.rakip) && (!k.sampiyon || kisi(k.sampiyon)); };
/** Bozuk kayıt sayfayı boş bırakmasın: bilinmeyen spor ve biçim ilk hâline döner, tablosu eksik kupa silinir */
const duzelt = d => { if (!BICIM[d.spor]) d.spor = 'tenis'; if (!BICIM[d.spor][d.bicim]) d.bicim = 'hizli'; if (d.kupa && !kupaTam(d.kupa)) d.kupa = null; };
export const { D, sakla, hepsiniSil, silmeNotu, bulutBagla } = kayitKur(ANAHTAR, ILK, duzelt);
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunSeri = () => { let i = D.gun[bugun()] ? 0 : -1, n = 0; while (D.gun[bugun(i)]) { n++; i--; } return n; };
export const yildizSay = b => ((b || 0) & 1) + ((b >> 1) & 1) + ((b >> 2) & 1), turYildiz = o => Object.values(D.tur[o]).reduce((a, b) => a + yildizSay(b), 0);
/** Turda sıradaki rakibin numarası (hepsi yenildiyse 14) */
export const turSira = (o, l) => { const i = l.findIndex(r => !(D.tur[o][r.id] & 1)); return i < 0 ? l.length : i; };
