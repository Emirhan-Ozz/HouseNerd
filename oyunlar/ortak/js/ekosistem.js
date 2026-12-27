// HouseNerd ekosistemi: bir oyun yalnızca bu dosyayı çağırır. Temalar, dil düğmesi, giriş düğmesi, arkadaşlar, HouseNerd'e dönüş düğmesi ve sayfada gezen Nerdy buradan gelir.
// Yeni bir oyuna nasıl takılacağı: ../../README.md, "Ortak paket" bölümü.
import { ikon, BAYRAK } from './ikon.js?v=17';
import { temaKur, temaDugmeleri, temaSec, tazele, cubukRengi, bayramAyari } from './tema.js?v=17';
import { arkadasKur, sonucYaz, bilgiYenile } from './arkadas.js?v=17';
import { ekranKur, arkadasDugmesi, arkadasPencere, rozet, yaris } from './arkadas-ekran.js?v=17';
import { hayatKur, hayatSayfa, hayatAyari } from './hayat.js?v=17';
import { evKoy } from './ev.js?v=17';
import { hesapKur, hesapDugmesi, hesapTazele } from './hesap-menu.js?v=17';

/** c: {
 *    oyun: 'candynerd', ad: 'CandyNerd', D, sakla, T, dil,           oyunun kaydı ve dili
 *    kendi: { ad: ['Şekerci', 'Candy shop'], simge: 'assets/img/simge.svg' },  oyunun kendi görünümü (yoksa verilmez)
 *    kendiSahne: true,                                                göz düğmesi kendi görünümde de işe yarıyorsa
 *    azHareket, pencere, sor, bildir, kopyala, canlandir,             oyunun parca.js'indeki araçlar
 *    dilSec(yeni), sonuc(), mesgul(), ipucu() }                       dil değişince ne olacağı; günün sonucu; oyun sürüyor mu; Nerdy'nin fısıltıları
 */
export function ekosistem(c) {
  temaKur(c); arkadasKur(c); ekranKur(c); hayatKur(c); c.hesapDegisti = bilgiYenile; hesapKur(c);
  const bak = () => { try { sonucYaz(c.sonuc()); } catch (e) { console.error(e); } }; setTimeout(bak, 900); setInterval(() => { if (!document.hidden) { bak(); bilgiYenile(); } }, 6000);
  document.addEventListener('click', e => { if (e.target.closest?.('.ek-dil')) c.dilSec(c.dil() === 'tr' ? 'en' : 'tr'); });
  return {
    /** Üst menüye konacak düğmeler; menü çizildikten sonra tazele() çağrılır */
    arac: () => `<div class="ek-arac">${hesapDugmesi()}${arkadasDugmesi()}${temaDugmeleri()}<button type="button" class="ek-d ek-dil" title="${c.dil() === 'tr' ? 'İngilizceye geç' : 'Switch to Turkish'}" aria-label="${c.dil() === 'tr' ? 'Dil: Türkçe. İngilizceye geç' : 'Language: English. Switch to Turkish'}">${BAYRAK[c.dil()]}<span>${c.dil().toUpperCase()}</span></button></div>`,
    tazele: () => { tazele(); rozet(); hesapTazele(); evKoy(c.T); },
    /** Ayarlar penceresine eklenen satırlar: [ayar adı, simge html, türkçe, ingilizce]. Değişince ayar(ad) çağrılır */
    ayarlar: [['gezin', ikon('spark'), 'Nerdy sayfada gezinsin', 'Nerdy wanders around'], ['bayram', ikon('calendar'), 'Özel gün temaları hep açık', 'Holiday themes always on']],
    ayar: k => { if (k === 'gezin') hayatAyari(); if (k === 'bayram') bayramAyari(); },
    sayfa: hayatSayfa, arkadaslar: arkadasPencere, temaSec, cubukRengi, yaris, bilgiYenile,
  };
}
