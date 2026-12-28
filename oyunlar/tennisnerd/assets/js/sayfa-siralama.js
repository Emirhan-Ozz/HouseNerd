// Her modda en çok kazananlar. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=18';
const modlar = [['tenis-bot', 'Tenis · bilgisayar', 'Tennis · computer'], ['tenis-mac', 'Tenis · 1v1', 'Tennis · 1v1'], ['masa-bot', 'Masa tenisi · bilgisayar', 'Table tennis · computer'], ['masa-mac', 'Masa tenisi · 1v1', 'Table tennis · 1v1']]
  .map(([id, tr, en]) => ({ id, ad: [tr, en], galibiyet: true }));
const yaz = ({ ayrinti: a }) => ({ deger: '', ek: [typeof a.skor === 'string' && a.skor] });
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=28')
    : await import('../../../ortak/js/siralama.js?v=28');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'tennisnerd', T, modlar, yaz });
};
