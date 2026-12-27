// Rating sıralaması: süre türü başına. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=17';
const modlar = [{ id: 'bullet', ad: ['Bullet', 'Bullet'] }, { id: 'blitz', ad: ['Blitz', 'Blitz'] }, { id: 'hizli', ad: ['Hızlı', 'Rapid'] }, { id: 'klasik', ad: ['Klasik', 'Classical'] }];
// Sapması 110'un üstünde olan rating henüz oturmamıştır (docs/plan.md bölüm 6).
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: sayi(puan) + (a.sapma > 110 ? '?' : ''), ek: [a.oyun !== undefined && `${sayi(a.oyun)} ${T('oyun', a.oyun === 1 ? 'game' : 'games')}`] });
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=15')
    : await import('../../../ortak/js/siralama.js?v=15');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'chessnerd', T, modlar, yaz });
};
