// On dört atölye: her dünyanın malzemesi, tezgâhı, eşyası ve ışığı kendi dosyasındadır. Yalnız açılan dünyanın dosyası iner.
const DOSYA = {
  classic: () => import('./atolye/classic.js?v=22'), 'classic-dark': () => import('./atolye/classic-dark.js?v=22'), aqua: () => import('./atolye/aqua.js?v=22'), neon: () => import('./atolye/neon.js?v=22'), granite: () => import('./atolye/granite.js?v=22'), chill: () => import('./atolye/chill.js?v=22'), ruby: () => import('./atolye/ruby.js?v=22'),
  forest: () => import('./atolye/forest.js?v=22'), retro: () => import('./atolye/retro.js?v=22'), gold: () => import('./atolye/gold.js?v=22'), stardust: () => import('./atolye/stardust.js?v=22'), ekim29: () => import('./atolye/ekim29.js?v=22'), nisan23: () => import('./atolye/nisan23.js?v=22'), xmas: () => import('./atolye/xmas.js?v=22'),
};
/** Dosya sekiz saniyede inmezse hata verir. İndirme arkada sürer, bir sonraki açılışta hazır bulunur */
export const atolye = async id => { let z; try { return (await Promise.race([(DOSYA[id] || DOSYA.classic)(), new Promise((_, r) => { z = setTimeout(r, 8000, new Error('atölye inmedi: ' + id)); })])).default; } finally { clearTimeout(z); } };
