// Rating sıralaması: süre türü başına. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=20';
const modlar = [{ id: 'bullet', ad: ['Bullet', 'Bullet'] }, { id: 'blitz', ad: ['Blitz', 'Blitz'] }, { id: 'hizli', ad: ['Hızlı', 'Rapid'] }, { id: 'klasik', ad: ['Klasik', 'Classical'] }];
// Profildeki özet, puansız canlı maçları da sayar.
const profilModlari = [...modlar, { id: 'canli', ad: ['Canlı maç', 'Live game'] }];
// Sapması 110'un üstünde olan rating henüz oturmamıştır (docs/plan.md bölüm 6).
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: sayi(puan) + (a.sapma > 110 ? '?' : ''), ek: [a.oyun !== undefined && `${sayi(a.oyun)} ${T('oyun', a.oyun === 1 ? 'game' : 'games')}`] });
export default async (ic, k) => {
  const [m, satranc] = k.sayfa === 'profil'
    ? await Promise.all([import('../../../ortak/js/profil.js?v=18'), import('./gecmis.js?v=20')])
    : [await import('../../../ortak/js/siralama.js?v=18')];
  if (ic.isConnected) return m.default(ic, { ...k, oyun: 'chessnerd', T, modlar: k.sayfa === 'profil' ? profilModlari : modlar, yaz, satranc });
};
