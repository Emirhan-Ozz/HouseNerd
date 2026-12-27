// Dört semt: ışığı, yolu, binaları, kaldırım eşyaları. Koşarken 650 metrede bir su kemerinden geçilip değişir.
import { renk as R } from './cizer.js?v=17'; import { V } from './gl.js?v=17';
export const SEMT_BOY = 650;
const y = (...a) => V.bir(a), c = (h, k = 1) => R(h).map(v => v * k);
const PASTEL = ['#f7b7a3', '#ffd98a', '#a9dcc3', '#a8d4f0', '#f3a9b8', '#fff0cf', '#c9b8ec', '#f5c58c'], TAS = ['#e9d9bd', '#d9c3a0', '#efc9ae', '#cfd6cf', '#e6b9a0', '#d8cbe0'], YALI = ['#fbf6ea', '#c9473f', '#f2d9a0', '#8fc7c9', '#f0b9a8', '#fbf6ea'], GECE = ['#7d6bb0', '#a8648f', '#5f77b5', '#b5786a', '#6a8fa8', '#8f6fa8'];
export const SEMT = [
  { ad: ['Mahalle', 'The Neighbourhood'], yolTip: 0, yol: R('#a39a8d'), kaldirim: R('#d8ccb4'), zemin: R('#8dbb62'), boya: PASTEL, ip: 'bayrak',
    isik: { gun: y(-.5, .78, .5), gunR: [1.02, .9, .7], gok: [.44, .52, .62], yer: [.36, .30, .23], sis: c('#cfe9f5'), ust: c('#3a96e2'), gece: 0 },
    bina: [['evAhsap', 7.7, 4], ['apBakkal', 8, 2.4], ['apKitap', 8, 2.4], ['bahce', 7.4, 2.2], ['apCay', 8, 1.6], ['apFirin', 8, 2.2], ['kutuphane', 10, .7]], esya: [['agac', 3], ['cayMasa', 2.4], ['kedi', 2.2], ['bank', 1.6], ['simitci', 1], ['kumbara', .8], ['elektrik', .8]] },
  { ad: ['Cadde', 'The Avenue'], yolTip: 1, yol: R('#8b8078'), kaldirim: R('#cdb79c'), zemin: R('#b59f7f'), boya: TAS, ip: 'bayrak',
    isik: { gun: y(-.72, .46, .42), gunR: [1.2, .74, .42], gok: [.46, .40, .54], yer: [.42, .28, .22], sis: c('#ffcf9c'), ust: c('#6f74cf'), gece: .1 },
    bina: [['tasSinema', 8.3, 2], ['tasWord', 8.3, 1.6], ['tasChess', 8.3, 1.6], ['tasCandy', 8.3, 1.6], ['tasBall', 8.3, 1.6], ['tasTatil', 8.3, 1.6], ['apKitap', 8, 1.4], ['kutuphane', 10, .9]], esya: [['bank', 2], ['simitci', 2], ['cayMasa', 1.6], ['kedi', 2], ['kumbara', 1.4], ['agac', 1.6]] },
  { ad: ['Sahil', 'The Seafront'], yolTip: 2, yol: R('#cfd3cc'), kaldirim: R('#e6dcc6'), zemin: R('#a9c777'), boya: YALI, ip: '', deniz: true,
    isik: { gun: y(.42, .82, .4), gunR: [1.06, .96, .78], gok: [.42, .56, .64], yer: [.34, .38, .36], sis: c('#cdf1f0'), ust: c('#1f9bdc'), gece: 0 },
    bina: [['yali', 8.2, 5], ['evAhsap', 7.7, 2], ['bahce', 7.4, 2.4], ['apCay', 8, .9]], esya: [['cam', 3], ['semsiyeK', 1.6], ['semsiyeM', 1.6], ['bank', 2.4], ['kedi', 2.4], ['simitci', 1.2], ['cayMasa', 1.6]] },
  { ad: ['Gece Çarşısı', 'Night Bazaar'], yolTip: 3, yol: R('#4a4666'), kaldirim: R('#7d749c'), zemin: R('#4a4a6e'), boya: GECE, ip: 'ampul',
    isik: { gun: y(.35, .8, .42), gunR: [.34, .38, .66], gok: [.22, .21, .42], yer: [.20, .13, .25], sis: c('#5a3a8c'), ust: c('#120d3a'), gece: 1 },
    bina: [['tasBall', 8.3, 2], ['tasCandy', 8.3, 2], ['tasTatil', 8.3, 2], ['tasWord', 8.3, 2], ['tasChess', 8.3, 2], ['tasSinema', 8.3, 2], ['apBakkal', 8, 1.2], ['apFirin', 8, 1.2]], esya: [['cayMasa', 2.4], ['simitci', 2.4], ['kedi', 2.4], ['semsiyeK', 1.2], ['bank', 1.2], ['kumbara', 1]] },
];
export const semtNo = (s, ilk = 0) => (Math.floor(Math.max(0, s) / SEMT_BOY) + ilk) % SEMT.length;
/** s noktasındaki ışık; semt sınırında 80 metrede yumuşakça değişir */
export function isik(s, ilk = 0) { const k = Math.max(0, s) / SEMT_BOY, i = Math.floor(k), kalan = (k - i) * SEMT_BOY, a = SEMT[(i + ilk) % 4].isik; let b = a, t = 0; if (kalan > SEMT_BOY - 40) { b = SEMT[(i + 1 + ilk) % 4].isik; t = (kalan - SEMT_BOY + 40) / 80; } else if (kalan < 40 && i > 0) { b = SEMT[(i + 3 + ilk) % 4].isik; t = (40 - kalan) / 80; } if (!t) return a; const o = {}; for (const q in a) o[q] = Array.isArray(a[q]) ? V.ara(a[q], b[q], t) : a[q] + (b[q] - a[q]) * t; o.gun = V.bir(o.gun); return o; }
