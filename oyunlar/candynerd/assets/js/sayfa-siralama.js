// Kimin kaçıncı bölümde olduğu ve Telaş puanları. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=13';
import { bolumListesi } from './bolum-listesi.js?v=13';
const modlar = [{ id: 'bolum', ad: ['Bölümler', 'Levels'] }, { id: 'telas', ad: ['Telaş', 'Rush'] }];
const yaz = ({ mod, puan, ayrinti: a }, { sayi }) => mod === 'bolum'
  ? { deger: `${T('Bölüm', 'Level')} ${sayi(puan)}`, ek: [a.yildiz !== undefined && `${sayi(a.yildiz)} ★`] }
  : { deger: sayi(puan) };
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=19')
    : await import('../../../ortak/js/siralama.js?v=19');
  if (!ic.isConnected) return;
  const kapat = await ac(ic, { ...k, oyun: 'candynerd', T, modlar, yaz });
  return k.sayfa === 'profil' ? benimBolumlerim(ic, k.yol, kapat) : kapat;
};

// Bölüm kayıtları bu cihazda (üyede hesap kopyasında) durduğu için liste yalnız kendi profilinde görünür.
async function benimBolumlerim(ic, yol, kapat) {
  const { uyeMi, ben, degisince } = await import('../../../ortak/js/hesap.js?v=19');
  const profil = ic.querySelector('.hn-profil');
  if (!profil) return kapat;
  const alan = document.createElement('section');
  alan.dataset.bolumler = '';
  profil.querySelector('[data-ozet]').before(alan);
  const ciz = () => {
    const kendi = !yol[0] || yol.length === 1 && uyeMi() && ben().username.toLowerCase() === yol[0].toLowerCase();
    alan.hidden = !kendi;
    alan.innerHTML = kendi ? `<h2>${T('Bölümler', 'Levels')}</h2>${bolumListesi()}` : '';
  };
  ciz();
  const birak = degisince(ciz);
  return () => { birak(); kapat?.(); };
}
