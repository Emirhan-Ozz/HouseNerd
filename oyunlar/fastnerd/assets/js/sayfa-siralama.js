// Sürüş biçimi başına en yüksek skor, yanında metre ve araba. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=8';
import { MOD } from './modlar.js?v=8';
import { ARABA } from './araclar.js?v=8';
import siralama from '../../../ortak/js/siralama.js?v=14';
const modlar = Object.entries(MOD).map(([id, m]) => ({ id, ad: m.ad }));
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: sayi(puan), ek: [a.metre !== undefined && `${sayi(a.metre)} m`, ARABA[a.araba] && T(...ARABA[a.araba].ad)] });
export default (ic, k) => siralama(ic, { ...k, oyun: 'fastnerd', T, modlar, yaz });
