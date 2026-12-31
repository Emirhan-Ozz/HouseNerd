// Çıkartmalar: [kimlik, eşya, ad, nasıl alınır, koşul]
import { D, sakla, madalya, toplamMadalya, gunSeri } from './kayit.js?v=24';
import { cikartmalar } from './cikartmalar.js?v=24';
export const CIKARTMA = cikartmalar({ D, madalya, toplamMadalya, gunSeri });
/** Yeni kazanılanları işaretler ve döndürür */
export function cikartmaBak() { const y = []; for (const c of CIKARTMA) if (!D.cikartma[c[0]] && D.cikartma[c[0]] !== false && c[4]()) { D.cikartma[c[0]] = Date.now(); y.push(c); } if (y.length) sakla(); return y; }
