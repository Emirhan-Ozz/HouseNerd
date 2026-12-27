// Rating sıralaması: süre türü başına. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=18';
const modlar = [{ id: 'bullet', ad: ['Bullet', 'Bullet'] }, { id: 'blitz', ad: ['Blitz', 'Blitz'] }, { id: 'hizli', ad: ['Hızlı', 'Rapid'] }, { id: 'klasik', ad: ['Klasik', 'Classical'] }];
// Sapması 110'un üstünde olan rating henüz oturmamıştır (docs/plan.md bölüm 6).
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: sayi(puan) + (a.sapma > 110 ? '?' : ''), ek: [a.oyun !== undefined && `${sayi(a.oyun)} ${T('oyun', a.oyun === 1 ? 'game' : 'games')}`] });
export default async (ic, k) => {
  const [m, satranc] = k.sayfa === 'profil'
    ? await Promise.all([import('../../../ortak/js/profil.js?v=17'), import('./gecmis.js?v=18')])
    : [await import('../../../ortak/js/siralama.js?v=17')];
  if (ic.isConnected) return m.default(ic, { ...k, oyun: 'chessnerd', T, modlar, yaz, satranc });
};
