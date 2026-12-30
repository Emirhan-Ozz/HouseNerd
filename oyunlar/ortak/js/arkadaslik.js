// Ortak paketin hafif girişi: oyuncu arama, giriş düğmesi, arkadaşlar ve NerdHouse'e dönüş düğmesi. Kendi dünyası, kendi menüsü ve kendi renkleri olan oyunlar (RunNerd, FastNerd, BlockNerd, FightNerd),
// apartmanın ana sayfası ve WordNerd bunu çağırır; temaları ve sayfada gezen Nerdy'yi de isteyenler ekosistem.js'i kullanır.
import { arkadasKur, sonucYaz, bilgiYenile } from './arkadas.js?v=31';
import { ekranKur, arkadasDugmesi, arkadasPencere, rozet, yaris } from './arkadas-ekran.js?v=31';
import { evKoy } from './ev.js?v=31'; import './yakinlik.js?v=31'; import { serinKur } from './serin.js?v=31';
import { hesapKur, hesapDugmesi, hesapTazele } from './hesap-menu.js?v=31'; import { araKur, araDugmesi, araTazele } from './ara.js?v=31';

/** c: { oyun, ad, D, sakla, T, pencere, sor, bildir, kopyala, sonuc(), mesgul() }: ekosistem.js'teki adlarla aynı, yalnızca daha azı. bosta: süslerin kaç ms sonra dineceği (serin.js).
 *  canlandir verilmezse Nerdy'leri kendisi çizer; bunun için sayfada ortak/js/nerdy.js ve ortak/css/arkadas.css bulunmalıdır. */
export function arkadaslik(c) {
  const k = { canlandir: kap => kap.querySelectorAll('.nerdy').forEach(el => { if (!WN.nerdyKnown(el)) WN.nerdy(el, el.dataset.anim); }), ...c }; arkadasKur(k); ekranKur(k); serinKur(c.mesgul, c.bosta);
  const hesapli = c.oyun !== 'wordnerd'; // WordNerd'ün kendi girişi, kendi oturumu ve kendi oyuncu araması var
  if (hesapli) { k.hesapDegisti = bilgiYenile; hesapKur(k); araKur(k); }
  const bak = () => { try { sonucYaz(c.sonuc?.()); } catch (e) { console.error(e); } }; setTimeout(bak, 900); setInterval(() => { if (!document.hidden) { bak(); bilgiYenile(); } }, 6000);
  return { dugme: sinif => (hesapli ? araDugmesi(sinif) + hesapDugmesi(sinif) : '') + arkadasDugmesi(sinif), tazele: () => { rozet(); araTazele(); hesapTazele(); evKoy(k.T); }, yaris, arkadaslar: arkadasPencere, bilgiYenile };
}
