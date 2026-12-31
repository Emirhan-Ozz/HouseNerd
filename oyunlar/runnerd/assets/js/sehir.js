// Şehir temaları: her birinin ışığı, binaları, levhaları, gölgelendirici parçaları ve müziği kendi dosyasındadır. Yalnız seçilen şehrin dosyası iner.
import { TEMA, temaKimlik } from './mekan.js?v=25'; import { ORGULER, golgesizEkle } from './esyalar2.js?v=25'; import { levhaEkle } from './atlas.js?v=25'; import { sarkiEkle } from './sarkilar.js?v=25';
export const DOSYA = {
  classic: () => import('./sehir-classic.js?v=25'), 'classic-dark': () => import('./sehir-classic-dark.js?v=25'), aqua: () => import('./sehir-aqua.js?v=25'), neon: () => import('./sehir-neon.js?v=25'), granite: () => import('./sehir-granite.js?v=25'), chill: () => import('./sehir-chill.js?v=25'), ruby: () => import('./sehir-ruby.js?v=25'),
  forest: () => import('./sehir-forest.js?v=25'), retro: () => import('./sehir-retro.js?v=25'), gold: () => import('./sehir-gold.js?v=25'), stardust: () => import('./sehir-stardust.js?v=25'), ekim29: () => import('./sehir-ekim29.js?v=25'), nisan23: () => import('./sehir-nisan23.js?v=25'), xmas: () => import('./sehir-xmas.js?v=25'),
};
/** Şehrin tarifini yerine koyar: { kapi, semt: [dört mekân], orgu: { ad: o => {} }, levha: { ad: [en, boy, çiz] }, glsl, ufuk(x, W, H), sarki: { ad: … }, golgesiz, ustluk, simitKenar: sıcak renkli yolda simidi öne çıkaran çizgi } */
export function sehirKur(id, s) {
  const t = TEMA[id]; if (t.hazir) return t; levhaEkle(s.levha); Object.assign(ORGULER, s.orgu); golgesizEkle(s.golgesiz || []); sarkiEkle(id, s.sarki, s.sira);
  t.semt.forEach((q, i) => Object.assign(q, s.semt[i])); return Object.assign(t, { sehir: s, kapi: s.kapi, ufuk: s.ufuk, ustluk: s.ustluk, simitKenar: s.simitKenar, hazir: true });
}
const inen = {};
/** Temanın dosyasını indirir; İstanbul hep hazırdır. İnemezse ya da sekiz saniyede gelmezse söz bozulur, sonraki istek yeniden dener */
export function sehirYukle(ad) { const id = temaKimlik(ad); if (TEMA[id]?.hazir) return Promise.resolve(id); let z; return inen[id] ||= Promise.race([DOSYA[id](), new Promise((_, r) => { z = setTimeout(r, 8000, new Error('şehir gecikti: ' + id)); })]).then(m => { sehirKur(id, m.default); return id; }).finally(() => { clearTimeout(z); delete inen[id]; }); }
