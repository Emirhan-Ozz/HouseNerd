// Kimin hangi bölümde olduğu ve Sonsuz puanları. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=10';
const modlar = [{ id: 'bolum', ad: ['Bölümler', 'Levels'] }, { id: 'sonsuz', ad: ['Sonsuz', 'Endless'] }];
const yaz = ({ mod, puan, ayrinti: a }, { sayi }) => mod === 'bolum'
  ? { deger: `${T('Bölüm', 'Level')} ${sayi(puan)}`, ek: [a.yildiz !== undefined && `${sayi(a.yildiz)} ★`, a.hamle !== undefined && `${sayi(a.hamle)} ${T('hamle', a.hamle === 1 ? 'move' : 'moves')}`] }
  : { deger: sayi(puan), ek: [a.cizgi !== undefined && `${sayi(a.cizgi)} ${T('çizgi', a.cizgi === 1 ? 'line' : 'lines')}`] };
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=18')
    : await import('../../../ortak/js/siralama.js?v=18');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'blocknerd', T, modlar, yaz });
};
