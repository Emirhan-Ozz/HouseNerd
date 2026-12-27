// Her modda en çok kazananlar. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=9';
import siralama from '../../../ortak/js/siralama.js?v=14';
const modlar = [['tenis-bot', 'Tenis · bilgisayar', 'Tennis · computer'], ['tenis-mac', 'Tenis · 1v1', 'Tennis · 1v1'], ['masa-bot', 'Masa tenisi · bilgisayar', 'Table tennis · computer'], ['masa-mac', 'Masa tenisi · 1v1', 'Table tennis · 1v1']]
  .map(([id, tr, en]) => ({ id, ad: [tr, en], galibiyet: true }));
const yaz = ({ ayrinti: a }) => ({ deger: '', ek: [typeof a.skor === 'string' && a.skor] });
export default (ic, k) => siralama(ic, { ...k, oyun: 'tennisnerd', T, modlar, yaz });
