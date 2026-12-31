// Kimin hangi bölümde olduğu ve Sonsuz puanları. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=22';
import { evDunya } from './uygulama.js?v=22';
import { gosteri } from './gosteri.js?v=22';
const modlar = [{ id: 'bolum', ad: ['Bölümler', 'Levels'] }, { id: 'sonsuz', ad: ['Sonsuz', 'Endless'] }];
const yaz = ({ mod, puan, ayrinti: a }, { sayi }) => mod === 'bolum'
  ? { deger: `${T('Bölüm', 'Level')} ${sayi(puan)}`, ek: [a.yildiz !== undefined && `${sayi(a.yildiz)} ★`, a.hamle !== undefined && `${sayi(a.hamle)} ${T('hamle', a.hamle === 1 ? 'move' : 'moves')}`] }
  : { deger: sayi(puan), ek: [a.cizgi !== undefined && `${sayi(a.cizgi)} ${T('çizgi', a.cizgi === 1 ? 'line' : 'lines')}`] };
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=32')
    : await import('../../../ortak/js/siralama.js?v=32');
  if (!ic.isConnected) return;
  const kapat = await ac(ic, { ...k, oyun: 'blocknerd', T, modlar, yaz });
  // Arkadaki masa, Skorlar'daki gibi. Sahne açılamasa da liste okunur.
  let gitti = false, sahneKapat = null;
  gosteri(evDunya(), { ic, hiz: .7, kay: yat => yat ? [.02, -.06] : [0, .45] })
    .then(v => { if (gitti) v?.kapat?.(); else sahneKapat = v?.kapat; }).catch(e => console.warn('sıralama sahnesi', e));
  return () => { gitti = true; sahneKapat?.(); kapat?.(); };
};
