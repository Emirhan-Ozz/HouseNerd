// HouseNerd'e dönüş düğmesi: her sitenin üst menüsünde, adın solunda durur. ekosistem.js, arkadaslik.js ve wordnerd.js menü her çizildiğinde çağırır.
// Görünüşünü yanındaki arkadaş düğmesinden alır, böylece her oyunda oranın düğmelerine benzer. Yazısı geniş ekranda çıkar (css/ekosistem.css, .ek-ev).
export const EV = new URL('../../../web/', import.meta.url).href;
const SIMGE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.500 11.500 12 3.500l9.500 8M5 9.800V20.500h14V9.800"/><circle cx="9" cy="14" r="2.100"/><circle cx="15" cy="14" r="2.100"/><path d="M11.100 14h1.800"/></svg>';
export function evKoy(T, menu = document.querySelector('.menu, .topbar, .tente')) {
  if (!menu?.firstElementChild) return; let a = menu.querySelector('.ek-ev'); const ad = T('HouseNerd’e dön', 'Back to HouseNerd');
  if (!a) { a = document.createElement('a'); a.href = EV; const es = menu.querySelector('.ek-ark-d'); a.className = [...(es?.classList || ['ek-d'])].filter(c => c !== 'ek-ark-d' && c !== 'var').join(' ') + ' ek-ev'; a.innerHTML = SIMGE + '<span>HouseNerd</span>'; const m = menu.querySelector('.marka, .brand'), atla = menu.querySelector('.atla'); if (m) m.before(a); else if (atla) atla.after(a); else menu.prepend(a); }
  a.title = ad; a.setAttribute('aria-label', ad);
}
