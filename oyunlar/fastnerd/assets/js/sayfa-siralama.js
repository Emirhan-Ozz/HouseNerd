// Sürüş biçimi başına en yüksek skor, yanında metre ve araba. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { D } from './kayit.js?v=23';
import { T } from './dil.js?v=23';
import { oda, odaAc } from './oda.js?v=23';
import { vurguKur } from './uygulama.js?v=23';
import { MOD } from './modlar.js?v=23';
import { ARABA } from './araclar.js?v=23';
const modlar = Object.entries(MOD).map(([id, m]) => ({ id, ad: m.ad }));
const arabaAdi = id => Object.hasOwn(ARABA, id) ? T(...ARABA[id].ad) : '';
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: sayi(puan), ek: [a.metre !== undefined && `${sayi(a.metre)} m`, arabaAdi(a.araba)] });

async function enIyiSurusler(alan, { ad, T, gecerli }) {
  const { rpc } = await import('../../../ortak/js/hesap.js?v=34');
  const { veri } = await rpc('hn_fastnerd_en_iyi', { p_ad: ad });
  if (!gecerli() || !veri?.ok || !veri.satirlar.length) return;
  const yer = T('tr-TR', 'en-GB'), sayi = n => Number(n).toLocaleString(yer);
  alan.innerHTML = `<h2>${T('En iyi sürüşler', 'Best drives')}</h2>` + modlar.map(m => {
    const liste = veri.satirlar.filter(s => s.mod === m.id);
    return liste.length ? `<h3>${T(...m.ad)}</h3><ol class="hn-profil-liste">${liste.map(s =>
      `<li><div><b>${sayi(s.metre)} m · ${arabaAdi(s.araba)}</b><small>${new Date(s.t).toLocaleDateString(yer)}</small></div><strong>${sayi(s.puan)}</strong></li>`).join('')}</ol>` : '';
  }).join('');
}
// Arkadaki yol, Skorlar'daki gibi. Sahne açılamasa da liste okunur.
async function sahne(ic) {
  const s = await odaAc();
  if (!ic.isConnected) return;
  s.sifirla(null, { araba: D.secim.araba, tema: D.secim.kiyafet || undefined }); s.k.ilk = undefined;
  let t = 0;
  oda.kare = dt => { t += dt; s.kare(dt, dt, 0, { dunya: D.secim.dunya, duz: 1, vitrin: { aci: 2.5 + Math.sin(t * .12) * .5, yuk: .3, uzak: 15, dx: innerWidth < 900 ? 0 : -5, fov: .7 } }); };
}
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=34')
    : await import('../../../ortak/js/siralama.js?v=34');
  if (!ic.isConnected) return;
  vurguKur(D.secim.dunya);
  const kapat = await ac(ic, { ...k, oyun: 'fastnerd', T, modlar, yaz,
    ...(k.sayfa === 'profil' ? { ek: enIyiSurusler } : { mod: k.soru?.get('mod') }) });
  sahne(ic).catch(e => console.warn('sıralama sahnesi', e));
  return kapat; // oda.kare sayfa değişince sıfırlanır
};
