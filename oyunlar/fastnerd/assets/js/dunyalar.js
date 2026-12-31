// 14 dünya, evin 14 köşesi: adı, ışığı, havası ve zeminin biçimi. Resmi, eşyası ve dizilişi dunya/<kimlik>.js içindedir ve yalnız o dünya seçilince iner.
import { M } from './gl.js?v=23'; import { rastgele } from './motor.js?v=23'; import { renk3 } from './cizer.js?v=23'; import { yuzeyAdim } from './yuzey.js?v=23'; import { atlasEk } from './atlas.js?v=23';
export const PB = 48; const P = 2 * Math.PI / 480, sin = Math.sin, yum = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Zemin yüksekliği: golge.js'teki yuk() ile aynı formül. dal: dalgalanma (0 dümdüz) */
export const yukseklik = (k, x, s, dal = 1) => { const ax = Math.abs(x); if (ax < 9.35) return 0; const g = x < 0 ? k[0] : k[1], t = yum(10, 10 + k[3], ax), n = .62 + .2 * sin(P * 5 * s + x * .09) + .17 * sin(P * 13 * s - x * .17 + 1.3) + .13 * sin(P * 29 * s + x * .31 + 4); return k[2] + g * t * n + (Math.abs(k[2]) <= .5 ? (sin(P * 8 * s + x * .2) * .22 + sin(P * 21 * s - x * .33) * .16) * yum(9.5, 13, ax) * dal : 0); };

/* kes: masanın bittiği yer [sol, sağ], 20'den ötede tekrarlayan şeridin başı, dalgalanma · cila: parlaklık */
export const DUNYA = {
  classic: { ad: ['Çocuk Odası', "Kids' Room"], soz: ['Halıdaki yolda, dev küplerin arasında.', 'On the rug road, between giant blocks.'], vurgu: '#5fb84e', nerd: 'classic', yuk: [0, 0, 0, 10], tip: [0, 0, 0, 0], kes: [-999, 999, 16.8, 0], toz: '#e8e0c8',
    isik: { gun: [-.78, 1, .34], gunR: [2.05, 1.72, 1.30], gokR: [.40, .43, .52], yerR: [.30, .25, .18], sis: [.80, .74, .64], sisK: [70, 120, 0, 60], gece: 0, lamba: [0, 0, 1, 0], lambaR: [1, 1, 1], isima: .8, esik: 1.1, parla: .16, ton: [1.03, 1, .96], koyu: [.66, .6, .62] }, hava: { n: 110, h1: [.12, .3, 1.1, .5], h2: [.13, 0, 0, 1], r1: '#fff3cf', r2: '#ffffff', sek: 0, top: true, guc: .5 } },
  'classic-dark': { ad: ['Gece Masası', 'Night Desk'], soz: ['Defterin satırları şerit, ışık masa lambasından.', 'Notebook lines for lanes, a desk lamp for a moon.'], vurgu: '#8fcf6f', nerd: 'classic-dark', yuk: [0, 0, 0, 10], tip: [0, 0, 0, 0], kes: [-999, 23, 0, 0], cila: .5, toz: '#c8b89a',
    isik: { gun: [.62, 1, -.25], gunR: [.16, .21, .42], gokR: [.075, .085, .16], yerR: [.09, .06, .05], sis: [.018, .022, .052], sisK: [58, 88, 0, 60], gece: 1, lamba: [13, 13, 48, 1.25], lambaR: [1, .66, .30], isima: 1.4, esik: .8, parla: .28, ton: [1.02, 1, 1], koyu: [.42, .38, .62] }, hava: { n: 60, h1: [.1, .3, 1.2, .5], h2: [.2, 0, 0, 1], r1: '#ffd98a', r2: '#ffe8c0', sek: 0, top: true, guc: .7 } },
  aqua: { ad: ['Köpüklü Banyo', 'Bubble Bath'], soz: ['Küvetin kenarında, köpük ve ördek trafiği.', 'Along the bathtub rim, with ducks and foam.'], vurgu: '#16b4c6', nerd: 'aqua', yuk: [0, 0, -4, 3], tip: [1, 0, -1.6, 0], su: ['#0a7c98', '#3fcfd2', '#d6f4f6'], kes: [-999, 9.3, 0, 0], cila: .9, toz: '#eafcff',
    isik: { gun: [-.70, 1, .30], gunR: [1.50, 1.32, 1.02], gokR: [.24, .38, .48], yerR: [.14, .30, .34], sis: [.40, .74, .80], sisK: [80, 125, 0, 60], gece: 0, lamba: [0, 0, 1, 0], lambaR: [1, 1, 1], isima: .9, esik: 1.15, parla: .20, ton: [1.01, 1.01, 1], koyu: [.5, .72, .8] }, hava: { n: 130, h1: [-.7, .4, 1.1, .7], h2: [.30, 0, 0, 1], r1: '#ffffff', r2: '#bff4ff', sek: 4, top: false, guc: .7 } },
  neon: { ad: ['Kasanın İçi', 'Inside the PC'], soz: ['Devre yolunda, dönen pervanelerin altında.', 'On the circuit road, under spinning fans.'], vurgu: '#ff2bd6', nerd: 'neon', yuk: [0, 0, 0, 10], tip: [0, 1, 0, 0], kes: [-999, 999, 0, 0], cila: .7, toz: '#7af0ff',
    isik: { gun: [.5, 1, .35], gunR: [.30, .34, .62], gokR: [.07, .11, .20], yerR: [.10, .04, .16], sis: [.014, .020, .058], sisK: [58, 90, 0, 60], gece: 1, lamba: [15, 9, 24, .5], lambaR: [.65, .18, 1], isima: 1.25, esik: .75, parla: .34, ton: [1, 1, 1.05], koyu: [.4, .32, .8] }, hava: { n: 80, h1: [-.5, .3, .6, .7], h2: [.16, 0, 0, 1], r1: '#2ad9ff', r2: '#ff4fdd', sek: 0, top: true, guc: .9 } },
  granite: { ad: ['Mutfak Tezgâhı', 'Kitchen Counter'], soz: ['Mermerin üstünde, tencerelerle musluğun arasında.', 'Over the marble, between pots and the tap.'], vurgu: '#6fa3c8', nerd: 'granite', yuk: [0, 0, 0, 10], tip: [0, 0, 0, 0], kes: [-22, 999, 0, 0], cila: 1.1, toz: '#ffffff',
    isik: { gun: [-.85, 1, .10], gunR: [1.55, 1.24, .88], gokR: [.30, .37, .46], yerR: [.22, .20, .20], sis: [.50, .50, .50], sisK: [72, 118, 0, 60], gece: 0, lamba: [0, 0, 1, 0], lambaR: [1, 1, 1], isima: 1, esik: 1.15, parla: .16, ton: [1.01, 1, .99], koyu: [.52, .58, .68] }, hava: { n: 60, h1: [-.6, .4, 1.2, .5], h2: [.34, 0, .2, 1], r1: '#ffffff', r2: '#e8f2ff', sek: 0, top: true, guc: .35 } },
  chill: { ad: ['Kum Havuzu', 'Sandbox'], soz: ['Kova, kürek ve yıkılmayı bekleyen kaleler.', 'Buckets, spades and castles waiting to fall.'], vurgu: '#e88a3f', nerd: 'chill', yuk: [2.4, 2.4, 0, 14], tip: [0, 0, 0, 0], toz: '#f0d0a0',
    isik: { gun: [-.95, 1, .45], gunR: [2.15, 1.52, .92], gokR: [.40, .42, .52], yerR: [.40, .26, .14], sis: [.92, .72, .50], sisK: [74, 118, 0, 60], gece: 0, lamba: [0, 0, 1, 0], lambaR: [1, 1, 1], isima: .8, esik: 1.1, parla: .16, ton: [1.03, 1, .95], koyu: [.72, .56, .5] }, hava: { n: 90, h1: [.2, 1.4, .8, .8], h2: [.14, 0, 0, 1], r1: '#ffe2b0', r2: '#fff4dc', sek: 0, top: false, guc: .5 } },
  ruby: { ad: ['Mücevher Kutusu', 'Jewel Box'], soz: ['Kadifenin üstünde bir kurdele, iki yanı yakut.', 'A ribbon over velvet, with rubies on both sides.'], vurgu: '#e8254f', nerd: 'ruby', yuk: [1.6, 1.6, 0, 8], tip: [0, 0, 0, 0], cila: .22, toz: '#ffc8d0',
    isik: { gun: [-.60, 1, .40], gunR: [1.15, .84, .66], gokR: [.20, .11, .15], yerR: [.22, .05, .08], sis: [.075, .012, .026], sisK: [60, 96, 0, 60], gece: .55, lamba: [12, 11, 24, .55], lambaR: [1, .62, .42], isima: 1.2, esik: .85, parla: .30, ton: [1.03, .98, .98], koyu: [.62, .3, .4] }, hava: { n: 120, h1: [.08, .2, .8, .4], h2: [.20, 0, 1, 1], r1: '#ffe0c0', r2: '#ff9ab0', sek: 5, top: true, guc: .8 } },
  forest: { ad: ['Çim Ormanı', 'Grass Jungle'], soz: ['Uğur böceği boyunda, çiy damlalarının altında.', 'Ladybug-sized, under the drops of dew.'], vurgu: '#4fbf5a', nerd: 'forest', yuk: [2.6, 2.6, 0, 14], tip: [0, 0, 0, 0], toz: '#c8b890',
    isik: { gun: [-.62, 1, -.30], gunR: [1.75, 1.72, 1.02], gokR: [.26, .40, .32], yerR: [.16, .24, .08], sis: [.44, .66, .40], sisK: [54, 92, 0, 60], gece: 0, lamba: [0, 0, 1, 0], lambaR: [1, 1, 1], isima: 1, esik: 1.05, parla: .22, ton: [1, 1.03, .95], koyu: [.4, .58, .42] }, hava: { n: 150, h1: [-.1, .6, 1.4, .5], h2: [.20, 0, 0, 1], r1: '#f4ffb0', r2: '#ffffff', sek: 0, top: true, guc: .7 } },
  retro: { ad: ['Atari Kabini', 'Arcade Cabinet'], soz: ['Düğmelerin arasında, ekranın ışığında.', 'Between the buttons, lit by the screen.'], vurgu: '#ff4fa3', nerd: 'retro', yuk: [0, 0, 0, 10], tip: [0, 1, 0, 0], kes: [-999, 999, 0, 0], cila: .8, toz: '#b080ff',
    isik: { gun: [-.75, 1, -.2], gunR: [.42, .22, .60], gokR: [.10, .07, .22], yerR: [.16, .04, .14], sis: [.055, .012, .085], sisK: [58, 92, 0, 60], gece: 1, lamba: [16, 8, 48, .7], lambaR: [.28, .85, 1], isima: 1.1, esik: .75, parla: .32, ton: [1.03, .97, 1.05], koyu: [.6, .25, .75] }, hava: { n: 50, h1: [-.2, .2, .5, .6], h2: [.2, 0, 0, 1], r1: '#ff6bb3', r2: '#2ad9ca', sek: 6, top: true, guc: .4 } },
  gold: { ad: ['Kumbara', 'Piggy Bank'], soz: ['Banknottan bir yol, bozuk paradan tepeler.', 'A banknote road through hills of coins.'], vurgu: '#f2b705', nerd: 'gold', yuk: [4.4, 4.4, 0, 12], tip: [0, 0, 0, 0], cila: .5, toz: '#ffe39a',
    isik: { gun: [-.35, 1, .30], gunR: [1.30, .94, .52], gokR: [.24, .16, .15], yerR: [.30, .15, .08], sis: [.34, .13, .12], sisK: [56, 92, 0, 60], gece: .3, lamba: [0, 0, 1, 0], lambaR: [1, .7, .4], isima: 1.2, esik: 1.0, parla: .24, ton: [1.03, .99, .95], koyu: [.62, .38, .3] }, hava: { n: 130, h1: [.4, .2, .6, .7], h2: [.16, 0, 1.2, 1], r1: '#ffe07a', r2: '#fff6d0', sek: 5, top: true, guc: .8 } },
  stardust: { ad: ['Tavan Yıldızları', 'Ceiling Stars'], soz: ['Baş aşağı bir gece: ipli gezegenler, parlayan çıkartmalar.', 'An upside-down night of planets on strings.'], vurgu: '#b77bff', nerd: 'stardust', yuk: [0, 0, 0, 10], tip: [0, 0, 0, 0], kes: [-999, 999, 0, 0], toz: '#d8b0ff',
    isik: { gun: [-.55, 1, .45], gunR: [.52, .44, .86], gokR: [.12, .11, .28], yerR: [.10, .07, .20], sis: [.026, .020, .085], sisK: [64, 100, 0, 60], gece: .9, lamba: [0, 0, 1, 0], lambaR: [1, 1, 1], isima: 1.25, esik: .7, parla: .36, ton: [1.01, .99, 1.05], koyu: [.4, .32, .78] }, hava: { n: 130, h1: [.05, .3, .8, .4], h2: [.18, 0, .4, 1], r1: '#e8ffb0', r2: '#c8b0ff', sek: 5, top: true, guc: .8 } },
  ekim29: { ad: ['Bayram Sofrası', 'Republic Table'], soz: ['Kırmızı örtüde bayraklar, vitrinde fener alayı.', 'Flags on a red runner and a parade of lanterns.'], vurgu: '#e5283a', nerd: 'ekim29', yuk: [0, 0, 0, 10], tip: [0, 0, 0, 0], kes: [-999, 999, 0, 0], cila: .12, toz: '#f0d8c0', havai: true,
    isik: { gun: [-.62, 1, .32], gunR: [1.05, .80, .60], gokR: [.24, .20, .28], yerR: [.22, .15, .13], sis: [.15, .055, .085], sisK: [66, 104, 0, 60], gece: .75, lamba: [11.5, 7, 16, .8], lambaR: [1, .64, .30], isima: 1.35, esik: .9, parla: .27, ton: [1.03, .99, .98], koyu: [.52, .32, .42] }, hava: { n: 110, h1: [1.1, .4, .8, .9], h2: [.20, 0, 2.4, 1], r1: '#e30a17', r2: '#ffffff', sek: 3, top: false, guc: .9 } },
  nisan23: { ad: ['Pasta Masası', 'Party Table'], soz: ['Mumlar, balonlar ve el ele kâğıt çocuklar.', 'Candles, balloons and paper kids hand in hand.'], vurgu: '#2f9df0', nerd: 'nisan23', yuk: [0, 0, 0, 10], tip: [0, 0, 0, 0], kes: [-999, 999, 0, 0], cila: .10, toz: '#ffffff',
    isik: { gun: [-.62, 1, .42], gunR: [1.36, 1.20, .94], gokR: [.26, .32, .44], yerR: [.24, .19, .18], sis: [.46, .62, .80], sisK: [78, 120, 0, 60], gece: 0, lamba: [0, 0, 1, 0], lambaR: [1, 1, 1], isima: 1, esik: 1.15, parla: .17, ton: [1.02, 1, 1], koyu: [.7, .68, .85] }, hava: { n: 210, h1: [1.2, .6, 1, .8], h2: [.22, 0, 2.6, 1], r1: '#ff5a7a', r2: '#ffd84d', sek: 3, top: false, guc: .95 } },
  xmas: { ad: ['Ağacın Altı', 'Under the Tree'], soz: ['Atkının üstünde, paketlerle oyuncak trenin arasında.', 'On a scarf, between the gifts and the toy train.'], vurgu: '#2fae5e', nerd: 'xmas', yuk: [0, 0, 0, 10], tip: [0, 0, 0, 0], kes: [-999, 999, 0, 0], cila: .35, toz: '#ffe8c0',
    isik: { gun: [.62, 1, .35], gunR: [.88, .62, .40], gokR: [.15, .17, .24], yerR: [.20, .11, .07], sis: [.060, .034, .040], sisK: [58, 94, 0, 60], gece: .8, lamba: [11.5, 8, 16, .75], lambaR: [1, .56, .22], isima: 1.4, esik: .85, parla: .30, ton: [1.03, 1, .96], koyu: [.5, .4, .44] }, hava: { n: 110, h1: [.25, .3, .8, .5], h2: [.18, 0, 1, 1], r1: '#ffd98a', r2: '#ffffff', sek: 5, top: true, guc: .8 } },
};
/** Bütün oyunlarda aynı olan tema adları; dünya kartında yer adının üstünde küçük yazılır (ortak/js/tema.js'teki listeyle aynı, test/icerik.mjs karşılaştırır) */
const ORTAK = { classic: ['Klasik', 'Classic'], 'classic-dark': ['Klasik Koyu', 'Classic Dark'], aqua: ['Okyanus', 'Ocean'], neon: ['Neon', 'Neon'], granite: ['Granit', 'Granite'], chill: ['Toprak', 'Earth'], ruby: ['Yakut', 'Ruby'], forest: ['Orman', 'Forest'], retro: ['Retro Dalga', 'Retro Wave'], gold: ['Altın', 'Gold'], stardust: ['Yıldız Tozu', 'Stardust'], ekim29: ['29 Ekim', 'Republic Day'], nisan23: ['23 Nisan', "Children's Day"], xmas: ['X-mas', 'X-mas'] };
Object.keys(DUNYA).forEach((id, i) => { const d = DUNYA[id]; d.id = id; d.ortak = ORTAK[id]; d.tohum = i + 1; d.isik.lamba = [...d.isik.lamba]; });

/* ---------- dünyanın dosyası ---------- */
const DOSYA = {
  classic: () => import('./dunya/classic.js?v=23'), 'classic-dark': () => import('./dunya/classic-dark.js?v=23'), aqua: () => import('./dunya/aqua.js?v=23'), neon: () => import('./dunya/neon.js?v=23'), granite: () => import('./dunya/granite.js?v=23'), chill: () => import('./dunya/chill.js?v=23'), ruby: () => import('./dunya/ruby.js?v=23'),
  forest: () => import('./dunya/forest.js?v=23'), retro: () => import('./dunya/retro.js?v=23'), gold: () => import('./dunya/gold.js?v=23'), stardust: () => import('./dunya/stardust.js?v=23'), ekim29: () => import('./dunya/ekim29.js?v=23'), nisan23: () => import('./dunya/nisan23.js?v=23'), xmas: () => import('./dunya/xmas.js?v=23'),
}, GELEN = new Map(), SOZ = new Map();
/** Dosya indi mi? Sahne inmeyen dünyayı çizmez, eldekiyle sürer */
export const yuklu = id => GELEN.has(id);
/** Dünyanın dosyasını bir kez indirir. Bağlantı koparsa üç saniye sonra yeniden denenebilir */
export const dunyaYukle = id => { let s = SOZ.get(id); if (!s) { s = DOSYA[id]().then(m => { GELEN.set(id, m.default); return m.default; }); SOZ.set(id, s); s.catch(() => setTimeout(() => SOZ.delete(id), 3000)); } return s; };
/** Dünya çizilebilir olana dek, en çok ms kadar bekler; olduysa true. İndirme arkada sürer, geç gelen dünya yine yerine geçer */
export const dunyaBekle = (id, ms) => { let z; return Promise.race([dunyaYukle(id).then(() => true, () => false), new Promise(r => { z = setTimeout(r, ms, false); })]).finally(() => clearTimeout(z)); };

/* ---------- diziliş ---------- */
const RK = new Map(), rk = h => { if (!h) return null; if (typeof h !== 'string') return h; let v = RK.get(h); if (!v) RK.set(h, v = renk3(h)); return v; };
/** Eşyanın çizerdeki adı: dünyanın kendisininse kimliğiyle ayrılır; * ile başlayan gölge düşürmez */
const adi = (d, ad) => (d.dekor[ad] ? ad[0] === '*' ? `*d-${d.id}-${ad.slice(1)}` : `d-${d.id}-${ad}` : 'd-' + ad);
class Parca {
  constructor(d, no) { this.d = d; this.no = no; this.r = rastgele(no * 7919 + d.tohum * 104729); this.l = []; this.can = []; this.dolu = []; }
  sec(l) { return l[Math.floor(this.r() * l.length)]; }
  ara(a, b) { return a + this.r() * (b - a); }
  bos(x, s, R) { return R <= 0 || !this.dolu.some(([a, b, c]) => (a - x) ** 2 + (b - s) ** 2 < (c + R) ** 2); }
  yuk(x, s) { return yukseklik(this.d.yuk, x, this.no * PB + s, this.d.kes?.[3] ?? 1); }
  /** s: parça içindeki yer (0..48). R: kapladığı yarıçap; doluysa koymaz */
  koy(ad, x, s, { y, don = 0, olc = 1, renk, R = 0, e = 0, yat = 0, yan = 0 } = {}) { if (R && !this.bos(x, s, R)) return false; if (R) this.dolu.push([x, s, R]); const f = new Float32Array(24), m = M.zincir(M.tasi(x, y ?? this.yuk(x, s) - .04, -s), M.dy(don), M.dx(yat), M.dz(yan), Array.isArray(olc) ? M.olc(...olc) : M.olc(olc)), c = rk(renk); f.set(m); f[16] = c ? c[0] : 1; f[17] = c ? c[1] : 1; f[18] = c ? c[2] : 1; f[19] = this.r(); f[23] = e; this.l.push([adi(this.d, ad), f]); return true; }
  yanlar(f) { f(-1); f(1); }
  /** Yan boyunca eşit aralıkla */
  dizi(adim, f, kay = 0) { for (let s = kay + adim / 2; s < PB; s += adim) f(s, Math.round((this.no * PB + s) / adim)); }
  sac(n, x0, x1, f, yan) { const g = t => { for (let i = 0; i < n; i++) f(t * this.ara(x0, x1), this.r() * PB, i, t); }; yan ? g(yan) : this.yanlar(g); }
  /** Her kare çizilen hareketli: f(cizer, z(s), t). Az harekette t durur */
  canli(f) { this.can.push(f); }
  /** Kaçıncı durak: n parçada bir yinelenen kompozisyonun sırası */
  tur(n) { return ((this.no % n) + n) % n; }
  /** Yolun üstünden geçen yapı */
  kapi(ad, her = 3, kay = 1, s = 24) { if (this.tur(her) === kay % her) this.koy(ad, 0, s, { y: 0 }); }
  /** canli içinde tek eşya çizer */
  ek(c, ad, x, y, z, o = {}) { c.ekle(adi(this.d, ad), M.zincir(M.tasi(x, y, z), M.dy(o.don || 0), M.dx(o.yat || 0), M.dz(o.yan || 0), Array.isArray(o.olc) ? M.olc(...o.olc) : M.olc(o.olc ?? 1)), rk(o.renk), o.tohum ?? .4, 0, 0, 0, o.e || 0); }
  /** canli içinde hazır matrisle */
  mat(c, ad, m, renk, tohum = .4) { c.ekle(adi(this.d, ad), m, rk(renk), tohum); }
}
/** Bir dünyanın çizime hazır hâli: dokular ve kurulan parçalar */
export class DunyaKur {
  constructor(c, id) { const d = DUNYA[id], g = GELEN.get(id), su = (d.su || ['#808080', '#a0a0a0', '#ffffff']).map(rk); d.dekor = g.dekor; this.d = d; this.g = g; this.c = c; this.par = new Map(); this.sira = []; for (const ad in g.dekor) { const n = adi(d, ad); if (!c.kur_.has(n)) c.orgu(n, g.dekor[ad]); if (!c.top_.has(n)) this.sira.push(n); } this.doku = { yuk: d.yuk, tip: d.tip, kes: d.kes, cila: d.cila || 0, islak: d.islak || 0, su1: su[0], su2: su[1], kopuk: su[2] }; }
  /** Dünyayı parça parça kurar (çizim, sonra tek tek dokular); bitince DunyaKur döner. Dosyası önceden inmiş olmalı */
  static *adim(c, dokuF, id, buyuk, atlas) { const g = GELEN.get(id), t = yield* yuzeyAdim(g.yuzey, buyuk); if (g.resim) { yield; atlasEk(c.gl, atlas, g.resim); } const k = new DunyaKur(c, id); for (const a of ['yol', 'yolI', 'yer', 'yerI']) { yield; k.doku[a] = t[a] ? dokuF(c.gl, t[a], { tekrar: true }) : null; } return k; }
  /** Sıradaki örgüyü önceden kurar; yaklaşan dünyanın eşyası tek karede birikmesin */
  onKur() { const n = this.sira.pop(); if (n) this.c.hazir(n); }
  parca(no) { let p = this.par.get(no); if (!p) { p = new Parca(this.d, no); this.g.parca(p); this.par.set(no, p); if (this.par.size > 14) for (const k of this.par.keys()) if (Math.abs(k - no) > 8) this.par.delete(k); } return p; }
  /** [s0, s1] aralığındaki parçaları ekler. S: oyuncunun yeri */
  ciz(S, s0, s1, t, bas = -1e9, son = 1e9) { const c = this.c; for (let n = Math.floor(s0 / PB); n * PB < s1; n++) { const p = this.parca(n), dz = S - n * PB; for (const [ad, f] of p.l) { const s = n * PB - f[14]; if (s < bas || s > son) continue; c.sablon(ad, f, dz); } if (n * PB >= bas - 10 && (n + 1) * PB <= son + 10) for (const f of p.can) f(c, dz, t); } }
  sil() { const gl = this.c.gl; for (const k of ['yol', 'yolI', 'yer', 'yerI']) if (this.doku[k]) gl.deleteTexture(this.doku[k]); for (const ad in this.g.dekor) this.c.birak(adi(this.d, ad)); this.par.clear(); }
}
