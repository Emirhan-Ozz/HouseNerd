// NerdHouse ekosistemi: bir oyun yalnızca bu dosyayı çağırır. Temalar, dil düğmesi, giriş düğmesi, arkadaşlar, NerdHouse'e dönüş düğmesi ve sayfada gezen Nerdy buradan gelir.
// Yeni bir oyuna nasıl takılacağı: ../../README.md, "Ortak paket" bölümü.
import { ikon, BAYRAK } from './ikon.js?v=35';
import { temaKur, temaDugmeleri, temaSec, tazele, cubukRengi, bayramAyari } from './tema.js?v=35';
import { arkadasKur, sonucYaz, bilgiYenile } from './arkadas.js?v=35';
import { ekranKur, arkadasDugmesi, arkadasPencere, rozet, yaris } from './arkadas-ekran.js?v=35';
import { hayatKur, hayatSayfa, hayatAyari } from './hayat.js?v=35';
import { evKoy } from './ev.js?v=35'; import './yakinlik.js?v=35'; import { serinKur } from './serin.js?v=35';
import { hesapKur, hesapDugmesi, hesapTazele } from './hesap-menu.js?v=35'; import { araKur, araDugmesi, araTazele } from './ara.js?v=35';

/** c: {
 *    oyun: 'candynerd', ad: 'CandyNerd', D, sakla, T, dil,           oyunun kaydı ve dili
 *    kendi: { ad: ['Şekerci', 'Candy shop'], simge: 'assets/img/simge.svg' },  oyunun kendi görünümü (yoksa verilmez)
 *    kendiSahne: true,                                                göz düğmesi kendi görünümde de işe yarıyorsa
 *    temaYeri: { aqua: ['Denizaltı', 'Submarine'] },                 temanın bu oyundaki yeri; listede ortak adın altında yazar
 *    temaSimge: t => 'assets/img/tema/' + t + '.svg',                 listede ortak simgenin yerine oyunun kendi resmi
 *    azHareket, pencere, sor, bildir, kopyala, canlandir,             oyunun parca.js'indeki araçlar
 *    dilSec(yeni), sonuc(), mesgul(), ipucu() }                       dil değişince ne olacağı; günün sonucu; oyun sürüyor mu; Nerdy'nin fısıltıları
 */
export function ekosistem(c) {
  serinKur(c.mesgul); temaKur(c); arkadasKur(c); ekranKur(c); hayatKur(c); c.hesapDegisti = bilgiYenile; hesapKur(c); araKur(c);
  const bak = () => { try { sonucYaz(c.sonuc()); } catch (e) { console.error(e); } }; setTimeout(bak, 900); setInterval(() => { if (!document.hidden) { bak(); bilgiYenile(); } }, 6000);
  document.addEventListener('click', e => { const b = e.target.closest?.('.ek-dil'); if (!b) return; b.closest('dialog')?.close(); c.dilSec(c.dil() === 'tr' ? 'en' : 'tr'); });
  return {
    /** Üst menüye konacak düğmeler; menü çizildikten sonra tazele() çağrılır */
    arac: () => `<div class="ek-arac">${araDugmesi()}${hesapDugmesi()}${arkadasDugmesi()}</div>`,
    /** Ayarlar penceresinin tema satırı (tema seçici ve "yalnızca tema" düğmesi). sinif: oyunun ayar satırı. dil: true → dil düğmesi de konur (oyunun kendi dil satırı yoksa) */
    gorunum: (sinif, dil = false) => `<div class="${sinif} ek-gor">${ikon('palet')}<span>${c.T('Tema', 'Theme')}</span>${temaDugmeleri()}</div>${dil ? `<div class="${sinif} ek-gor">${BAYRAK[c.dil()]}<span>${c.T('Dil', 'Language')}</span><button type="button" class="ek-d ek-dil" lang="${c.dil() === 'tr' ? 'en' : 'tr'}">${c.dil() === 'tr' ? 'Switch to English' : 'Türkçeye geç'}</button></div>` : ''}`,
    tazele: () => { tazele(); rozet(); araTazele(); hesapTazele(); evKoy(c.T); },
    /** Ayarlar penceresine eklenen satırlar: [ayar adı, simge html, türkçe, ingilizce]. Değişince ayar(ad) çağrılır */
    ayarlar: [['gezin', ikon('spark'), 'Nerdy sayfada gezinsin', 'Nerdy wanders around'], ['bayram', ikon('calendar'), 'Özel gün temaları hep açık', 'Holiday themes always on']],
    ayar: k => { if (k === 'gezin') hayatAyari(); if (k === 'bayram') bayramAyari(); },
    sayfa: hayatSayfa, arkadaslar: arkadasPencere, temaSec, cubukRengi, yaris, bilgiYenile,
  };
}
