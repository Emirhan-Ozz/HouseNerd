// Her modda en çok kazananlar. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=25';
const modlar = [['tenis-bot', 'Tenis · bilgisayar', 'Tennis · computer'], ['tenis-mac', 'Tenis · 1v1', 'Tennis · 1v1'], ['masa-bot', 'Masa tenisi · bilgisayar', 'Table tennis · computer'], ['masa-mac', 'Masa tenisi · 1v1', 'Table tennis · 1v1']]
  .map(([id, tr, en]) => ({ id, ad: [tr, en], galibiyet: true, not: id.endsWith("-mac") ? [
    "Aynı rakiple her gün İstanbul saatine göre ilk 3 karşılıklı onaylı maç sayılır.",
    "Only the first 3 matches confirmed by both players per opponent each day count (Istanbul time)."
  ] : undefined }));
const yaz = ({ ayrinti: a }) => ({ deger: '', ek: [typeof a.skor === 'string' && a.skor] });
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=34')
    : await import('../../../ortak/js/siralama.js?v=34');
  const macGorunumu = k.sayfa === 'profil' ? (await import('./gecmis-gorunumu.js?v=25')).macGorunumu : null;
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'tennisnerd', T, modlar, yaz, macGorunumu });
};
