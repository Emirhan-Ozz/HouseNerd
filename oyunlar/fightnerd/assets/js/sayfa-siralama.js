// Ulaşılan en yüksek sayfa ve o koşunun silahı. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=19';
import { SILAH } from './silahlar.js?v=19';
const modlar = [{ id: 'kosu', ad: ['Koşu', 'Run'] }, { id: 'gunluk', ad: ['Günün sayısı', 'Daily issue'] }];
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: `${T('Sayfa', 'Page')} ${sayi(puan)}`, ek: [SILAH[a.silah] && T(...SILAH[a.silah].ad), a.skor !== undefined && `${sayi(a.skor)} ${T('puan', 'points')}`, a.yardim && T('yardımcı mod', 'helper mode')] });
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=29')
    : await import('../../../ortak/js/siralama.js?v=29');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'fightnerd', T, modlar, yaz });
};
