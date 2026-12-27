// Sürüş biçimi başına en yüksek skor, yanında metre ve araba. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { D } from './kayit.js?v=10';
import { T } from './dil.js?v=10';
import { oda, odaAc } from './oda.js?v=10';
import { vurguKur } from './uygulama.js?v=10';
import { MOD } from './modlar.js?v=10';
import { ARABA } from './araclar.js?v=10';
const modlar = Object.entries(MOD).map(([id, m]) => ({ id, ad: m.ad }));
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: sayi(puan), ek: [a.metre !== undefined && `${sayi(a.metre)} m`, ARABA[a.araba] && T(...ARABA[a.araba].ad)] });
// Arkadaki yol, Skorlar'daki gibi. Sahne açılamasa da liste okunur.
async function sahne(ic) {
  const s = await odaAc();
  if (!ic.isConnected) return;
  s.sifirla(null, { araba: D.secim.araba, tema: D.secim.kiyafet || undefined }); s.k.ilk = undefined;
  let t = 0;
  oda.kare = dt => { t += dt; s.kare(dt, dt, 0, { dunya: D.secim.dunya, duz: 1, vitrin: { aci: 2.5 + Math.sin(t * .12) * .5, yuk: .3, uzak: 15, dx: innerWidth < 900 ? 0 : -5, fov: .7 } }); };
}
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=20')
    : await import('../../../ortak/js/siralama.js?v=20');
  if (!ic.isConnected) return;
  vurguKur(D.secim.dunya);
  const kapat = await ac(ic, { ...k, oyun: 'fastnerd', T, modlar, yaz });
  sahne(ic).catch(e => console.warn('sıralama sahnesi', e));
  return kapat; // oda.kare sayfa değişince sıfırlanır
};
