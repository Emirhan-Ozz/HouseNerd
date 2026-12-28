// Beş sürüş biçimi, günün yolu ve sayıların yazılışı.
import { T } from './dil.js?v=18'; import { DUNYALAR, tohumla, rastgele, Motor } from './motor.js?v=18'; import { ARABA } from './araclar.js?v=18'; import { D, bugun, enUzak } from './kayit.js?v=18'; import { carpan } from './gorev.js?v=18';
export const MOD = {
  sonsuz: { ik: 'infinity', ad: ['Sonsuz Yol', 'Endless Road'], soz: ['Yol bitmez, hız durmaz. Gidebildiğin kadar git.', 'The road never ends and you never slow down. Go as far as you can.'] },
  ters: { ik: 'ters', ad: ['Çift Yön', 'Two-Way'], soz: ['Sol iki şerit üstüne geliyor. Orada puan iki kat.', 'The two left lanes come at you. Points are doubled there.'] },
  tur: { ik: 'globe', ad: ['Dünya Turu', 'World Tour'], soz: ['Her iki kilometrede yol başka bir dünyaya çıkar.', 'Every two kilometres the road enters another world.'] },
  sure: { ik: 'sure', ad: ['Süreye Karşı', 'Time Attack'], soz: ['Süre bitmeden kapıya yetiş, her kapı süre ekler.', 'Reach the gate before time runs out. Every gate adds time.'] },
  gunluk: { ik: 'calendar', ad: ['Günün Yolu', 'Daily Road'], soz: ['Bugün herkese aynı yol ve aynı araba. Üç hakkın var.', 'Same road and same car for everyone today. You get three tries.'] },
};
/** Arkadaşla yarış: günün yolu gibi kurulur, tohum yarışın kodudur */
export const YARIS = { ik: 'flag', ad: ['Yarış', 'Race'], soz: ['Aynı yol, aynı araba. Çok puan yapan kazanır.', 'Same road, same car. Most points wins.'] };
export const HAK = 3, MADALYA = [1200, 2500, 4500];
export const MADAD = [['Madalyasız', 'No medal'], ['Bronz', 'Bronze'], ['Gümüş', 'Silver'], ['Altın', 'Gold']];
export const madalya = m => MADALYA.filter(x => m >= x).length;
/** O günün dünyası, arabası ve yolu */
export const gunYolu = (g = bugun()) => { const r = rastgele(tohumla('fastnerd-gun-' + g)), a = Object.keys(ARABA); return { tohum: tohumla('yol' + g), dunya: DUNYALAR[Math.floor(r() * DUNYALAR.length)], araba: a[2 + Math.floor(r() * (a.length - 2))], g: { motor: 2, direksiyon: 2, nitro: 2, miknatis: 2, kalkan: 2, yavas: 2, iki: 2, dev: 2 } }; };
export const gucler = araba => ({ ...D.guc, motor: D.araba[araba]?.motor || 0, direksiyon: D.araba[araba]?.direksiyon || 0 });
export function motorKur(mod, { dunya = D.secim.dunya, araba = D.secim.araba, kod = '' } = {}) {
  if (kod) { const y = gunYolu('yaris-' + kod); return new Motor({ mod: 'gunluk', tohum: y.tohum, araba: y.araba, dunya: y.dunya, g: y.g, carpan: 1 }); }
  if (mod === 'gunluk') { const y = gunYolu(); return new Motor({ mod, tohum: y.tohum, araba: y.araba, dunya: y.dunya, g: y.g, carpan: 1, rekor: D.gun[bugun()]?.m || 0 }); }
  return new Motor({ mod, tohum: (Math.random() * 2 ** 32) >>> 0, araba, dunya, g: gucler(araba), carpan: carpan(), rekor: enUzak(mod), sakin: D.ayar.sakin, soz: D.soz });
}
export const GUCAD = { miknatis: ['Mıknatıs', 'Magnet'], yavas: ['Ağır çekim', 'Slow motion'], iki: ['İki kat puan', 'Double score'], dev: ['Dev lastik', 'Monster wheels'], kalkan: ['Kalkan', 'Shield'], yakit: ['Dolu nitro', 'Full nitro'] };
