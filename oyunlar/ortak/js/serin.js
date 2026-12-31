// Telefon ısınmasın: dokunmatik ekranda süs hareketleri oyun oynanırken ve bir süre dokunulmayınca dinlenir. Resim yerinde kalır, yalnızca kıpırdamaz; dokununca sürer.
// Dinlenirken <html> "dinlen" sınıfını alır (nerdy.js duran Nerdy'yi çizmez). ekosistem.js ve arkadaslik.js kurar. WordNerd'deki karşılığı common.js'in sonundadır.
// Oyunların Node'da koşan testleri de bu dosyayı yükler: orada pencere yoktur
export const TELEFON = !!globalThis.matchMedia?.('(pointer: coarse)').matches;
const kok = globalThis.document?.documentElement, SUS = '.theme-fx, .oyun-manzara, .gok, .bina, .s-ana', OYUNDA = 6000; let BOSTA = 15000, son = performance.now(), basi = son, duran = [], mesgul = null;
/** Son dokunuştan bu yana geçen süre (ms) */
export const dokunulmadi = () => performance.now() - son;
// Yalnız süsler: manzara, çizimlerin içindeki kıpırtılar, ana sayfaların resimleri. Bekleme halkası, sayaç gibi bir şey anlatan hareketler sürer.
const susMu = a => { const h = a.effect?.target; return h && a.effect.getComputedTiming().iterations === Infinity && (h === document.body || h.ownerSVGElement || h.closest(SUS)); };
function bak() {
  if (document.hidden) return; const t = performance.now(), dinlen = t - son > BOSTA || (t - basi > OYUNDA && !!mesgul?.());
  if (dinlen) { for (const a of document.getAnimations()) if (a.playState === 'running' && susMu(a)) { a.pause(); duran.push(a); } } else if (duran.length) { for (const a of duran.splice(0)) if (a.effect?.target?.isConnected) a.play(); }
  if (dinlen !== kok.classList.contains('dinlen')) { kok.classList.toggle('dinlen', dinlen); if (!dinlen) globalThis.WN?.nerdyWake?.(); }
}
/** m(): oyun sürüyor mu · bosta: süsler kaç ms dokunulmayınca dursun */
export function serinKur(m, bosta) {
  if (!TELEFON || mesgul || globalThis.WN?.rests) return; /* WordNerd kendi dinlenmesini kurar */ mesgul = m || (() => false); BOSTA = bosta || BOSTA; const dokun = () => { const uzun = dokunulmadi() > BOSTA; son = performance.now(); if (uzun) bak(); };
  for (const o of ['pointerdown', 'touchmove', 'scroll', 'keydown']) addEventListener(o, dokun, { passive: true, capture: true }); addEventListener('hashchange', () => { son = basi = performance.now(); bak(); }); /* ekran dönünce tuval silinir, sekmeye dönünce resim eski kalır: ikisi de dokunuş sayılır */ addEventListener('resize', dokun); document.addEventListener('visibilitychange', dokun); setInterval(bak, 2000);
}
