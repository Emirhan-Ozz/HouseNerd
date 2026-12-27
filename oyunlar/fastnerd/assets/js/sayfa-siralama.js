// Sürüş biçimi başına en yüksek skor, yanında metre ve araba. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=10';
import { MOD } from './modlar.js?v=10';
import { ARABA } from './araclar.js?v=10';
const modlar = Object.entries(MOD).map(([id, m]) => ({ id, ad: m.ad }));
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: sayi(puan), ek: [a.metre !== undefined && `${sayi(a.metre)} m`, ARABA[a.araba] && T(...ARABA[a.araba].ad)] });
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=21')
    : await import('../../../ortak/js/siralama.js?v=21');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'fastnerd', T, modlar, yaz });
};
