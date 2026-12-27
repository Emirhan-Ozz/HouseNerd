// Rating sıralaması: süre türü başına. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=16';
import siralama from '../../../ortak/js/siralama.js?v=14';
const modlar = [{ id: 'bullet', ad: ['Bullet', 'Bullet'] }, { id: 'blitz', ad: ['Blitz', 'Blitz'] }, { id: 'hizli', ad: ['Hızlı', 'Rapid'] }, { id: 'klasik', ad: ['Klasik', 'Classical'] }];
// Sapması 110'un üstünde olan rating henüz oturmamıştır (docs/plan.md bölüm 6).
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: sayi(puan) + (a.sapma > 110 ? '?' : ''), ek: [a.oyun !== undefined && `${sayi(a.oyun)} ${T('oyun', a.oyun === 1 ? 'game' : 'games')}`] });
export default (ic, k) => siralama(ic, { ...k, oyun: 'chessnerd', T, modlar, yaz });
