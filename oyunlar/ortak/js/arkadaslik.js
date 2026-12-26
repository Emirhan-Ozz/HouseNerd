// Ortak paketin hafif girişi: arkadaşlar ve HouseNerd'e dönüş düğmesi. Kendi dünyası, kendi menüsü ve kendi renkleri olan oyunlar (RunNerd, FastNerd, BlockNerd, FightNerd),
// apartmanın ana sayfası ve WordNerd bunu çağırır; temaları ve sayfada gezen Nerdy'yi de isteyenler ekosistem.js'i kullanır.
import { arkadasKur, sonucYaz, bilgiYenile } from './arkadas.js?v=8';
import { ekranKur, arkadasDugmesi, arkadasPencere, rozet, yaris } from './arkadas-ekran.js?v=8';
import { evKoy } from './ev.js?v=8';

/** c: { oyun, ad, D, sakla, T, pencere, sor, bildir, kopyala, sonuc(), mesgul() }: ekosistem.js'teki adlarla aynı, yalnızca daha azı.
 *  canlandir verilmezse Nerdy'leri kendisi çizer; bunun için sayfada ortak/js/nerdy.js ve ortak/css/arkadas.css bulunmalıdır. */
export function arkadaslik(c) {
  const k = { canlandir: kap => kap.querySelectorAll('.nerdy').forEach(el => { if (!WN.nerdyKnown(el)) WN.nerdy(el, el.dataset.anim); }), ...c }; arkadasKur(k); ekranKur(k);
  const bak = () => { try { sonucYaz(c.sonuc?.()); } catch (e) { console.error(e); } }; setTimeout(bak, 900); setInterval(() => { if (!document.hidden) { bak(); bilgiYenile(); } }, 6000);
  return { dugme: arkadasDugmesi, tazele: () => { rozet(); evKoy(k.T); }, yaris, arkadaslar: arkadasPencere, bilgiYenile };
}
