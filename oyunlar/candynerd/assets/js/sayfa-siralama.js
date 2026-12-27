// Kimin kaçıncı bölümde olduğu ve Telaş puanları. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=12';
const modlar = [{ id: 'bolum', ad: ['Bölümler', 'Levels'] }, { id: 'telas', ad: ['Telaş', 'Rush'] }];
const yaz = ({ mod, puan, ayrinti: a }, { sayi }) => mod === 'bolum'
  ? { deger: `${T('Bölüm', 'Level')} ${sayi(puan)}`, ek: [a.yildiz !== undefined && `${sayi(a.yildiz)} ★`] }
  : { deger: sayi(puan) };
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=15')
    : await import('../../../ortak/js/siralama.js?v=15');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'candynerd', T, modlar, yaz });
};
