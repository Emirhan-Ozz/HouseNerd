import { kayitKur } from '../../../ortak/js/bulut.js?v=30';
import { BOLUMLER } from './bolumler.js?v=20';
const ANAHTAR = 'blocknerd-1';
/** bolum: { 12: { y: yıldız, p: puan, h: hamle } } · skor: sonsuzun en iyi onu [{ p, c, k, w, t }] · gun: { '2026-12-25': { n, p } } · yarim: yarım kalan sonsuz oyun { w, o } */
const ILK = () => ({ dil: '', dunya: 'classic', bolum: {}, guc: { cekic: 3, dondur: 3, yenile: 3 }, skor: [], enDunya: {}, gun: {}, rozet: {}, gordu: {}, yarim: null,
  ist: { oyun: 0, kazan: 0, sure: 0, hamle: 0, kare: 0, cizgi: 0, enCizgi: 0, enKombo: 0, temiz: 0, renkli: 0, buz: 0, sandik: 0, bomba: 0, hediye: 0, guc: 0, piksel: 0, paylas: 0, gem: 0 }, ayar: { ses: true, muzik: true, titre: true, sakin: false, ipucu: true, kalite: 'oto' }, oto: null });
export const { D, sakla, hemenSakla, hepsiniSil, silmeNotu, bulutBagla } = kayitKur(ANAHTAR, ILK);
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunSeri = () => { let i = D.gun[bugun()]?.n ? 0 : -1, n = 0; while (D.gun[bugun(i)]?.n) { n++; i--; } return n; };

export const SAYI = BOLUMLER.length;
/** Bitmemiş ilk bölüm (hepsi bittiyse son bölüm) */
export const siradaki = () => { for (let i = 1; i <= SAYI; i++) if (!D.bolum[i]) return i; return SAYI; };
/** Takılan iki bölüm atlayabilsin diye sıradaki üç bitmemiş bölüm açıktır */
export const acik = no => { if (D.bolum[no]) return true; let n = 0; for (let i = 1; i < no; i++) if (!D.bolum[i] && ++n > 2) return false; return true; };
export const bitenSay = () => Object.keys(D.bolum).length;
export const yildizTop = (l = null) => (l || BOLUMLER.map((_, i) => i + 1)).reduce((a, n) => a + (D.bolum[n]?.y || 0), 0);
/** Bir dünyanın bölüm numaraları */
export const dunyaBolum = d => BOLUMLER.flatMap((b, i) => b.d === d ? [i + 1] : []);
/** Sonsuz skorunu yerine koyar; sırasını (0-9) ya da -1 döner */
export function skorYaz(k) { D.skor.push(k); D.skor.sort((a, b) => b.p - a.p); D.skor.length = Math.min(D.skor.length, 10); D.enDunya[k.w] = Math.max(D.enDunya[k.w] || 0, k.p); return D.skor.indexOf(k); }
export const enPuan = () => D.skor[0]?.p || 0;
