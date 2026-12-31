// Tema salonları: her temanın masası başka bir yerdedir. Bir temanın dosyası (renkler, resimler, gölgelendirici) yalnız o tema seçilince iner.
export const YER = {
  classic: ['Limonluk', 'Lemon house'], 'classic-dark': ['Caz kulübü', 'Jazz club'], aqua: ['Denizaltı', 'Submarine'], neon: ['Karaoke barı', 'Karaoke bar'], granite: ['Şato mahzeni', 'Castle cellar'],
  chill: ['Kervansaray', 'Caravanserai'], ruby: ['Opera locası', 'Opera house'], forest: ['Ağaç ev', 'Treehouse'], retro: ['Bowling salonu 86', 'Bowling alley 86'], gold: ['Saat kulesi', 'Clock tower'],
  stardust: ['Gözlemevi', 'Observatory'], ekim29: ['Cumhuriyet balosu', 'Republic ball'], nisan23: ['Oyun odası', 'Playroom'], xmas: ['Dağ evi', 'Mountain cabin'],
};
export const DOSYA = {
  classic: () => import('./salon-classic.js?v=23'), 'classic-dark': () => import('./salon-classic-dark.js?v=23'), aqua: () => import('./salon-aqua.js?v=23'), neon: () => import('./salon-neon.js?v=23'), granite: () => import('./salon-granite.js?v=23'),
  chill: () => import('./salon-chill.js?v=23'), ruby: () => import('./salon-ruby.js?v=23'), forest: () => import('./salon-forest.js?v=23'), retro: () => import('./salon-retro.js?v=23'), gold: () => import('./salon-gold.js?v=23'),
  stardust: () => import('./salon-stardust.js?v=23'), ekim29: () => import('./salon-ekim29.js?v=23'), nisan23: () => import('./salon-nisan23.js?v=23'), xmas: () => import('./salon-xmas.js?v=23'),
};
/** Seçili tema; oyunun kendi görünümünde null */
export const temada = () => { const k = document.documentElement, t = k.dataset.theme; return !k.classList.contains('kendi') && Object.hasOwn(DOSYA, t) ? t : null; };
/** Oyunun kendi görünümünün adı: altı salondan biri seçilince temadan buraya dönülür */
export const KENDI = 'bilardo';
/** Sayfa, tema değişince kendini yeniden çizsin; dönen işlev dinlemeyi bırakır */
export const temaDinle = f => { document.addEventListener('wn:themechange', f); return () => document.removeEventListener('wn:themechange', f); };
