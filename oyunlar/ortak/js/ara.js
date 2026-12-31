// Oyuncu arama düğmesi: bütün sitelerin menüsünde durur. Pencere (ara-ekran.js) ve oturum modülü ancak düğmeye basılınca iner.
import { ikon } from './ikon.js?v=33';
let C = null;
export const araDugmesi = (sinif = 'ek-d') => `<button type="button" class="${sinif} ek-ara-d" aria-haspopup="dialog">${ikon('ara', 21)}<span></span></button>`;
/** Düğmenin adını sayfanın diline getirir. Menü her çizildiğinde çağrılır. */
export function araTazele() {
  if (!C) return; const ad = C.T('Oyuncu ara', 'Find players');
  for (const b of document.querySelectorAll('.ek-ara-d')) { b.querySelector('span').textContent = b.title = ad; b.setAttribute('aria-label', ad); }
}
async function araAc() {
  try { (await import('./ara-ekran.js?v=33')).araPencere(C); }
  catch (e) { console.error(e); C.bildir(C.T('Arama açılamadı. Bağlantını kontrol et.', 'Search could not open. Check your connection.')); }
}
export function araKur(c) { C = c; c.araAc = araAc; document.addEventListener('click', e => { if (e.target.closest?.('.ek-ara-d')) void araAc(); }); }
