// En yüksek skor, yanında metre. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=16';
const modlar = [{ id: 'kosu', ad: ['Koşu', 'Run'] }, { id: 'gunluk', ad: ['Günün Koşusu', 'Daily Run'] }];
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: sayi(puan), ek: [a.metre !== undefined && `${sayi(a.metre)} m`] });
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=25')
    : await import('../../../ortak/js/siralama.js?v=25');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'runnerd', T, modlar, yaz });
};
