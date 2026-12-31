// Şehir temaları: her birinin ışığı, binaları, levhaları, gölgelendirici parçaları ve müziği kendi dosyasındadır. Yalnız seçilen şehrin dosyası iner.
import { TEMA, temaKimlik } from './mekan.js?v=23'; import { ORGULER, golgesizEkle } from './esyalar2.js?v=23'; import { levhaEkle } from './atlas.js?v=23'; import { sarkiEkle } from './sarkilar.js?v=23';
export const DOSYA = {
  classic: () => import('./sehir-classic.js?v=23'), 'classic-dark': () => import('./sehir-classic-dark.js?v=23'), aqua: () => import('./sehir-aqua.js?v=23'), neon: () => import('./sehir-neon.js?v=23'), granite: () => import('./sehir-granite.js?v=23'), chill: () => import('./sehir-chill.js?v=23'), ruby: () => import('./sehir-ruby.js?v=23'),
  forest: () => import('./sehir-forest.js?v=23'), retro: () => import('./sehir-retro.js?v=23'), gold: () => import('./sehir-gold.js?v=23'), stardust: () => import('./sehir-stardust.js?v=23'), ekim29: () => import('./sehir-ekim29.js?v=23'), nisan23: () => import('./sehir-nisan23.js?v=23'), xmas: () => import('./sehir-xmas.js?v=23'),
};
/** Şehrin tarifini yerine koyar: { kapi, semt: [dört mekân], orgu: { ad: o => {} }, levha: { ad: [en, boy, çiz] }, glsl, ufuk(x, W, H), sarki: { ad: … }, golgesiz, ustluk, simitKenar: sıcak renkli yolda simidi öne çıkaran çizgi } */
export function sehirKur(id, s) {
  const t = TEMA[id]; if (t.hazir) return t; levhaEkle(s.levha); Object.assign(ORGULER, s.orgu); golgesizEkle(s.golgesiz || []); sarkiEkle(id, s.sarki, s.sira);
  t.semt.forEach((q, i) => Object.assign(q, s.semt[i])); return Object.assign(t, { sehir: s, kapi: s.kapi, ufuk: s.ufuk, ustluk: s.ustluk, simitKenar: s.simitKenar, hazir: true });
}
const inen = {};
/** Temanın dosyasını indirir; İstanbul hep hazırdır. İnemezse ya da sekiz saniyede gelmezse söz bozulur, sonraki istek yeniden dener */
export function sehirYukle(ad) { const id = temaKimlik(ad); if (TEMA[id]?.hazir) return Promise.resolve(id); let z; return inen[id] ||= Promise.race([DOSYA[id](), new Promise((_, r) => { z = setTimeout(r, 8000, new Error('şehir gecikti: ' + id)); })]).then(m => { sehirKur(id, m.default); return id; }).finally(() => { clearTimeout(z); delete inen[id]; }); }
