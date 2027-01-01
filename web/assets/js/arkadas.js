// Apartmanın kapısındaki arkadaş düğmesi. Liste, davetler ve günün sonuçları oyunlardakiyle aynıdır (oyunlar/ortak): oyunlardan biri açılmadan da
// kimin çevrimiçi olduğu görülür, arkadaş oyuna çağrılır, gelen davet kabul edilir. Davet bağlantısı da bu sayfaya gelebilir (#/arkadas/<kod>).
import { arkadaslik } from '../../../oyunlar/ortak/js/arkadaslik.js?v=35';
import { pencereKur } from '../../../oyunlar/ortak/js/pencere.js?v=35';
const ingilizce = document.documentElement.lang === 'en';
const T = (tr, en) => ingilizce ? en : tr;
const eko = arkadaslik({ oyun: 'housenerd', ad: 'NerdHouse', D: { ad: '' }, sakla() { }, bosta: 8000, T, ...pencereKur(T) });
document.getElementById('arkadaslar').querySelector('span').textContent = T('Arkadaşlar', 'Friends');
document.getElementById('arkadaslar').hidden = document.getElementById('ara').hidden = false; document.getElementById('hesap').hidden = document.getElementById('skinler').hidden = false; document.querySelector('#skinler span').textContent = T('Skinler', 'Skins'); document.getElementById('skinler').setAttribute('aria-label', T('Skinler', 'Skins')); /* telefonda yazısı gizli */ eko.tazele();

// Yönetim paneli (yonetim.js, yonetim-kayit.js ve yonetim.css, 95 KB) yalnız yöneticide iner. Düğmeyi ve #yonetim bağlantısını panelin kendisi açar.
let panel = false; const yoneticiMi = () => { try { return !!localStorage.getItem('wn_auth') && JSON.parse(localStorage.getItem('wn_me'))?.role === 'admin'; } catch { return false; } };
async function panelBak() {
  if (panel || !yoneticiMi()) return; panel = true;
  const stil = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('../css/yonetim.css?v=30', import.meta.url).href }), indi = new Promise((ok, olmadi) => { stil.onload = ok; stil.onerror = olmadi; }); document.head.append(stil);
  try { await indi; await import('./yonetim.js?v=34'); clearInterval(panelS); } catch { stil.remove(); panel = false; }
}
const panelS = setInterval(panelBak, 2000); panelBak(); // aynı sekmede giriş depo olayı üretmez
