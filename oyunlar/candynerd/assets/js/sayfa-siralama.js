// Kimin kaçıncı bölümde olduğu ve Telaş puanları. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=11';
import siralama from '../../../ortak/js/siralama.js?v=14';
const modlar = [{ id: 'bolum', ad: ['Bölümler', 'Levels'] }, { id: 'telas', ad: ['Telaş', 'Rush'] }];
const yaz = ({ mod, puan, ayrinti: a }, { sayi }) => mod === 'bolum'
  ? { deger: `${T('Bölüm', 'Level')} ${sayi(puan)}`, ek: [a.yildiz !== undefined && `${sayi(a.yildiz)} ★`] }
  : { deger: sayi(puan) };
export default (ic, k) => siralama(ic, { ...k, oyun: 'candynerd', T, modlar, yaz });
