// On dört atölye: her dünyanın malzemesi, tezgâhı, eşyası ve ışığı kendi dosyasındadır. Yalnız açılan dünyanın dosyası iner.
const DOSYA = {
  classic: () => import('./atolye/classic.js?v=23'), 'classic-dark': () => import('./atolye/classic-dark.js?v=23'), aqua: () => import('./atolye/aqua.js?v=23'), neon: () => import('./atolye/neon.js?v=23'), granite: () => import('./atolye/granite.js?v=23'), chill: () => import('./atolye/chill.js?v=23'), ruby: () => import('./atolye/ruby.js?v=23'),
  forest: () => import('./atolye/forest.js?v=23'), retro: () => import('./atolye/retro.js?v=23'), gold: () => import('./atolye/gold.js?v=23'), stardust: () => import('./atolye/stardust.js?v=23'), ekim29: () => import('./atolye/ekim29.js?v=23'), nisan23: () => import('./atolye/nisan23.js?v=23'), xmas: () => import('./atolye/xmas.js?v=23'),
};
/** Dosya sekiz saniyede inmezse hata verir. İndirme arkada sürer, bir sonraki açılışta hazır bulunur */
export const atolye = async id => { let z; try { return (await Promise.race([(DOSYA[id] || DOSYA.classic)(), new Promise((_, r) => { z = setTimeout(r, 8000, new Error('atölye inmedi: ' + id)); })])).default; } finally { clearTimeout(z); } };
