// Her mini oyunun kendi sıralaması. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=10';
import { OYUN, OYUNLAR } from './oyunlar.js?v=10';
import siralama from '../../../ortak/js/siralama.js?v=14';
const modlar = OYUNLAR.map(o => ({ id: o.id, ad: o.ad }));
const EK = [['kat', 'kat', 'floors'], ['kelime', 'kelime', 'words'], ['tur', 'tur', 'rounds'], ['galibiyet', 'galibiyet', 'wins']];
const yaz = ({ mod, puan, ayrinti: a }, { sayi }) => ({
  deger: `${sayi(puan)} ${T(...(OYUN[mod]?.birim || ['puan', 'points']))}`,
  ek: EK.filter(([ad]) => a[ad] !== undefined).map(([ad, tr, en]) => `${sayi(a[ad])} ${T(tr, en)}`),
});
export default (ic, k) => siralama(ic, { ...k, oyun: 'noworrynerd', T, modlar, yaz });
