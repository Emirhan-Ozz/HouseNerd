// Günün bulmacası: günün numarası herkese aynı bulmacayı verir. Pazartesi en kolay, pazar en zor.
import { BULMACALAR } from './bulmacalar.js?v=33';
import { gunTarihi } from './kayit.js?v=33';
const ARALIK = [[1500, 3000], [600, 950], [700, 1050], [800, 1150], [950, 1300], [1050, 1450], [1200, 1700]]; // pazardan cumartesiye
const uygun = ARALIK.map(([a, b]) => BULMACALAR.filter(x => x.puan >= a && x.puan < b && !x.konular.includes('asili') && x.hamleler.length >= 4));
export function gunluk(no) {
  const g = gunTarihi(no).getUTCDay(), l = uygun[g].length ? uygun[g] : BULMACALAR, hafta = Math.floor((no + 700) / 7);
  return l[(Math.imul(hafta * 7 + g, 2654435761) >>> 0) % l.length];
}
