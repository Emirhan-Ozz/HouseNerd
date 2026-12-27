// Günün Tahtası: herkese aynı resim, aynı dünya, aynı parçalar. Madalya sınırları, aynı parçalarla oynayan bilgisayar oyuncunun puanından gelir.
import { rastgele, tohumla, gunDizisi, Oyun, Bot } from './motor.js?v=10'; import { BOLUMLER } from './bolumler.js?v=10'; import { TEMALAR } from './dunya-ad.js?v=10'; import { bugun } from './kayit.js?v=10';
export const HAMLE = 36, HAK = 3, MADAD = [['', ''], ['Bronz', 'Bronze'], ['Gümüş', 'Silver'], ['Altın', 'Gold']]; const bellek = new Map();
export function gunTahta(gun = bugun()) {
  if (bellek.has(gun)) return bellek.get(gun); const r = rastgele(tohumla('blocknerd' + gun)), no = 1 + Math.floor(r() * BOLUMLER.length), dunya = TEMALAR[Math.floor(r() * TEMALAR.length)], q = BOLUMLER[no - 1], tohum = Math.floor(r() * 1e9), b = { resim: q.resim, hedef: {}, hamle: HAMLE }, dizi = gunDizisi(tohum, b, HAMLE / 3 + 1);
  const p = [11, 23, 35, 47, 59].map(t => new Bot(new Oyun({ tohum, b, dizi, mod: 'gun' }), { en: 3, gur: 2.5, tohum: t }).bitir(HAMLE).puan).sort((a, b) => a - b)[2], yuv = v => Math.max(50, Math.round(v / 10) * 10), o = { gun, no, ad: q.ad, resim: q.resim, dunya, tohum, b, dizi, sinir: [yuv(p * .4), yuv(p * .7), yuv(p)] }; bellek.set(gun, o); return o;
}
export const madalya = (p, sinir) => sinir.filter(s => p >= s).length;
