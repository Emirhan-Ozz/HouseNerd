// En yüksek skor, yanında metre. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=10';
import siralama from '../../../ortak/js/siralama.js?v=14';
const modlar = [{ id: 'kosu', ad: ['Koşu', 'Run'] }, { id: 'gunluk', ad: ['Günün Koşusu', 'Daily Run'] }];
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: sayi(puan), ek: [a.metre !== undefined && `${sayi(a.metre)} m`] });
export default (ic, k) => siralama(ic, { ...k, oyun: 'runnerd', T, modlar, yaz });
