// Apartmanın kapısındaki arkadaş düğmesi. Liste, davetler ve günün sonuçları oyunlardakiyle aynıdır (oyunlar/ortak): oyunlardan biri açılmadan da
// kimin çevrimiçi olduğu görülür, arkadaş oyuna çağrılır, gelen davet kabul edilir. Davet bağlantısı da bu sayfaya gelebilir (#/arkadas/<kod>).
import { arkadaslik } from '../../../oyunlar/ortak/js/arkadaslik.js?v=9';
import { pencereKur } from '../../../oyunlar/ortak/js/pencere.js?v=9';
const T = tr => tr, eko = arkadaslik({ oyun: 'housenerd', ad: 'HouseNerd', D: { ad: '' }, sakla() { }, T, ...pencereKur(T) });
document.getElementById('arkadaslar').hidden = false; document.getElementById('hesap').hidden = false; eko.tazele();
