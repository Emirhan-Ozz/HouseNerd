// Maç geçmişi: BallNerd'de sıralama yoktur, yalnızca bu tarayıcıdaki maçlar listelenir. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=13';
const modlar = [{ id: '8', ad: ['8 Top', '8-Ball'] }, { id: '9', ad: ['9 Top', '9-Ball'] }];
const yaz = ({ ayrinti: a }, { sayi }) => ({ deger: '', ek: [a.vurus !== undefined && `${sayi(a.vurus)} ${T('vuruş', a.vurus === 1 ? 'shot' : 'shots')}`, a.faul !== undefined && `${sayi(a.faul)} ${T('faul', a.faul === 1 ? 'foul' : 'fouls')}`] });
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=20')
    : await import('../../../ortak/js/siralama.js?v=20');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'ballnerd', T, modlar, yaz, siralama: false });
};
