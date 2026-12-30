// Apartmanın kapısındaki arkadaş düğmesi. Liste, davetler ve günün sonuçları oyunlardakiyle aynıdır (oyunlar/ortak): oyunlardan biri açılmadan da
// kimin çevrimiçi olduğu görülür, arkadaş oyuna çağrılır, gelen davet kabul edilir. Davet bağlantısı da bu sayfaya gelebilir (#/arkadas/<kod>).
import { arkadaslik } from '../../../oyunlar/ortak/js/arkadaslik.js?v=31';
import { pencereKur } from '../../../oyunlar/ortak/js/pencere.js?v=31';
const ingilizce = document.documentElement.lang === 'en';
const T = (tr, en) => ingilizce ? en : tr;
const eko = arkadaslik({ oyun: 'housenerd', ad: 'NerdHouse', D: { ad: '' }, sakla() { }, bosta: 8000, T, ...pencereKur(T) });
document.getElementById('arkadaslar').querySelector('span').textContent = T('Arkadaşlar', 'Friends');
document.getElementById('arkadaslar').hidden = document.getElementById('ara').hidden = false; document.getElementById('hesap').hidden = false; eko.tazele();
