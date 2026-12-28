// Apartmanın kapısındaki arkadaş düğmesi. Liste, davetler ve günün sonuçları oyunlardakiyle aynıdır (oyunlar/ortak): oyunlardan biri açılmadan da
// kimin çevrimiçi olduğu görülür, arkadaş oyuna çağrılır, gelen davet kabul edilir. Davet bağlantısı da bu sayfaya gelebilir (#/arkadas/<kod>).
import { arkadaslik } from '../../../oyunlar/ortak/js/arkadaslik.js?v=28';
import { pencereKur } from '../../../oyunlar/ortak/js/pencere.js?v=28';
const ingilizce = document.documentElement.lang === 'en';
const T = (tr, en) => ingilizce ? en : tr;
const arac = pencereKur(T);

// Yönetim paneli yalnız yöneticiye yüklenir: öbür oyuncular ne düğmesini görür ne dosyasını indirir. hesap.js'e buradan bakılmaz, misafir onu indirmez.
let yonetim = null;
const yonetici = () => { try { return !!localStorage.getItem('wn_auth') && JSON.parse(localStorage.getItem('wn_me'))?.role === 'admin'; } catch { return false; } };
const yonetimBak = () => {
  if (yonetim || !yonetici()) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/yonetim.css?v=25', import.meta.url).href; document.head.append(l);
  yonetim = import('./yonetim.js?v=25').then(m => m.yonetimKur({ T, ...arac })).catch(e => { console.error(e); yonetim = null; });
};

const eko = arkadaslik({ oyun: 'housenerd', ad: 'NerdHouse', D: { ad: '' }, sakla() { }, T, ...arac, hesapDegisti: yonetimBak });
document.getElementById('arkadaslar').querySelector('span').textContent = T('Arkadaşlar', 'Friends');
document.getElementById('arkadaslar').hidden = false; document.getElementById('hesap').hidden = false; eko.tazele(); yonetimBak();
