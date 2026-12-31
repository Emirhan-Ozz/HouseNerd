// Güçlerin adları, anlatımı ve yükseltme fiyatları.
import { SURE, KADEME } from './motor.js?v=25'; import { D } from './kayit.js?v=25'; import { T } from './dil.js?v=25'; import { sure } from './parca.js?v=25';
export const GUC = {
  miknatis: { ad: ['Mıknatıs', 'Magnet'], ne: ['Yakındaki bütün simitleri çeker.', 'Pulls in every simit nearby.'] },
  zipzip: { ad: ['Zıpzıp Pabuç', 'Spring Shoes'], ne: ['Tramvaya rampasız çıkarsın, alttaki simitler de gelir.', 'Jump onto trams without a ramp and grab the simit below.'] },
  cift: { ad: ['Çift Gözlük', 'Double Glasses'], ne: ['Puanın ikiye katlanır.', 'Doubles your score.'] },
  baret: { ad: ['Baret', 'Hard Hat'], ne: ['Bir çarpmayı atlatırsın.', 'Survive one crash.'] },
  marti: { ad: ['Martı Taksi', 'Seagull Taxi'], ne: ['Sokağın üstünden uçurur, gökte simit dizili.', 'Flies you over the street. The sky is full of simit.'] },
};
export const ENYUKSEK = KADEME, FIYAT = [150, 400, 900, 1800, 4500, 9000];
export const gucAdi = g => T(...GUC[g].ad), gucSure = (g, k = D.kademe[g]) => SURE[g][0] + SURE[g][1] * k;
export const gucSureYazi = (g, k) => `${sure(gucSure(g, k))} ${T('sn', 's')}`;
