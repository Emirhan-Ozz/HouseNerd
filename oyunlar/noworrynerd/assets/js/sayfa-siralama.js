// Her mini oyunun kendi sıralaması. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=11';
import { OYUN, OYUNLAR } from './oyunlar.js?v=11';
const modlar = OYUNLAR.map(o => ({ id: o.id, ad: o.ad }));
const EK = [['kat', 'kat', 'floors'], ['kelime', 'kelime', 'words'], ['tur', 'tur', 'rounds'], ['galibiyet', 'galibiyet', 'wins']];
const yaz = ({ mod, puan, ayrinti: a }, { sayi }) => ({
  deger: `${sayi(puan)} ${T(...(OYUN[mod]?.birim || ['puan', 'points']))}`,
  ek: EK.filter(([ad]) => a[ad] !== undefined).map(([ad, tr, en]) => `${sayi(a[ad])} ${T(tr, en)}`),
});
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=19')
    : await import('../../../ortak/js/siralama.js?v=19');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'noworrynerd', T, modlar, yaz });
};
