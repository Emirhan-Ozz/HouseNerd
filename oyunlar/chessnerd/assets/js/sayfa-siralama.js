// Rating sıralaması ve profildeki rating bölümü: süre türü başına. Sayfaların kendisi ortak/js'tedir.
import { T } from './dil.js?v=33';
const modlar = [{ id: 'bullet', ad: ['Bullet', 'Bullet'] }, { id: 'blitz', ad: ['Blitz', 'Blitz'] }, { id: 'hizli', ad: ['Hızlı', 'Rapid'] }, { id: 'klasik', ad: ['Klasik', 'Classical'] }];
// Profildeki özet, puansız canlı maçları da sayar.
const profilModlari = [...modlar, { id: 'canli', ad: ['Canlı maç', 'Live game'] }];
// Sapması 110'un üstünde olan rating henüz oturmamıştır (docs/plan.md bölüm 6).
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: sayi(puan) + (a.sapma > 110 ? '?' : ''), ek: [a.oyun !== undefined && `${sayi(a.oyun)} ${T('oyun', a.oyun === 1 ? 'game' : 'games')}`] });
// Rating'in dönemi yoktur: sıralama şimdiki rating'dir (hn_rating_siralama).
const cagri = (s, sayfa, boyut) => ['hn_rating_siralama', { p_tur: s.mod, p_kapsam: s.kapsam, p_sayfa: sayfa, p_boyut: boyut }];
export default async (ic, k) => {
  const [m, satranc, rating] = k.sayfa === 'profil'
    ? await Promise.all([import('../../../ortak/js/profil.js?v=30'), import('./gecmis.js?v=33'), import('./rating-profil.js?v=33')])
    : [await import('../../../ortak/js/siralama.js?v=30')];
  if (ic.isConnected) return m.default(ic, { ...k, oyun: 'chessnerd', T, modlar: k.sayfa === 'profil' ? profilModlari : modlar, yaz, satranc, ek: rating?.default, cagri, donemsiz: true });
};
