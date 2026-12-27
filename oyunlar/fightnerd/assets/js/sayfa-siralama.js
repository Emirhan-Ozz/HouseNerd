// Ulaşılan en yüksek sayfa ve o koşunun silahı. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=9';
import { SILAH } from './silahlar.js?v=9';
import siralama from '../../../ortak/js/siralama.js?v=14';
const modlar = [{ id: 'kosu', ad: ['Koşu', 'Run'] }, { id: 'gunluk', ad: ['Günün sayısı', 'Daily issue'] }];
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: `${T('Sayfa', 'Page')} ${sayi(puan)}`, ek: [SILAH[a.silah] && T(...SILAH[a.silah].ad), a.skor !== undefined && `${sayi(a.skor)} ${T('puan', 'points')}`, a.yardim && T('yardımcı mod', 'helper mode')] });
export default (ic, k) => siralama(ic, { ...k, oyun: 'fightnerd', T, modlar, yaz });
