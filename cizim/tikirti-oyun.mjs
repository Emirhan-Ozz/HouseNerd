// Tıkırtı oyununun çizimleri: node cizim/tikirti-oyun.mjs
//   ->  oyunlar/tikirti/assets/js/cizimler.js (sayfaya gömülen parçalar) ve assets/img/*.svg (arka plan)
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { n, rng, rect, circ, ell, path, g, at, star, lin, rad, clip, shadow, slab, dark, lite } from './lib.mjs';
import { line, nokta, dizi, gec, komsu, gozN, al, davul, kuvet, manti, muz, ayaklar, defs as DEFS, css as CSS, EGIM, GECE, SARI, SU, KREM, TAHTA, PEMBE } from './tikirti.mjs';

const yol = p => fileURLToPath(new URL('../oyunlar/tikirti/' + p, import.meta.url));
const sik = s => s.replace(/\n\s*/g, '').replace(/ {2,}/g, ' ').replace(/ \/>/g, '/>').replace(/ >/g, '>');
const r = rng(12), KW = 180, KH = 152, D = 12;
const TEN = '#f6c39c';

// ---------- oda kabuğu: (0,0) sol üst köşe. İç çizimin (0,0)'ı sol alt, yer çizgisidir ----------
const oda = (c, ic, desen = '') => rect(0, 0, KW, KH, 3, c) + desen + `<circle cx="90" cy="56" r="84" fill="url(#to-oda)" opacity=".8"/>` + rect(0, KH - 14, KW, 14, 0, dark(c, .42)) + rect(0, 0, KW, 8, 0, '#3a1f2a', 'opacity=".28"') + rect(0, 0, 6, KH, 0, '#3a1f2a', 'opacity=".16"') + at(0, KH - 5, ic);
const cini = c => line(dizi(7, k => `M${24 + k * 24} 0V138`).join('') + dizi(5, k => `M0 ${24 + k * 24}H180`).join(''), c, 2, 'opacity=".45"');
const serit = c => line(dizi(7, k => `M${16 + k * 25} 4V138`).join(''), c, 7, 'opacity=".35" stroke-linecap="butt"');
const puan = c => nokta(dizi(28, k => [14 + (k % 7) * 25, 18 + Math.floor(k / 7) * 32]), 3.4, c, 'opacity=".5"');
const mutlu = line('M-12 -62q4 -5 8 0M3 -62q4 -5 8 0', GECE, 2.6);
const pis = (x, y, k = 1, s = 0) => line(`M${x} ${y}q${-7 * k} -8 0 -16t0 -16`, '#8fbf4a', 4.5, gec(s, 'tk-merak'));

// 3 koku+su: Balıkçı Barbaros, akvaryumu çatlak
const balik = (x, y, c, k = 1) => at(x, y, path('M-16 0Q-6 -13 10 -8Q18 -4 18 0Q18 4 10 8Q-6 13 -16 0Z', c) + path('M-13 0L-26 -10V10Z', dark(c, .12)) + path('M-4 -9Q4 -17 10 -8Z', dark(c, .12)) + circ(10, -2, 3.6, '#fff') + circ(11, -2, 1.9, GECE) + path('M-2 -5Q3 0 -2 5', 'none', `stroke="${dark(c, .2)}" stroke-width="2"`), { s: k });
const balikci = rect(76, -46, 100, 46, 4, '#8a5a4a') + rect(72, -50, 108, 8, 3, '#b57b5c') + rect(84, -36, 38, 30, 3, '#a56e58') + rect(130, -36, 38, 30, 3, '#a56e58') + circ(116, -22, 3, SARI) + circ(136, -22, 3, SARI)
  + rect(78, -122, 96, 72, 5, '#d6f1ff') + rect(82, -110, 88, 58, 3, '#4fb0dc') + rect(82, -110, 88, 7, 0, '#a7e2f7') + path('M82 -58Q100 -66 120 -58T170 -60V-52H82Z', '#f3d9a4') + line('M98 -58q-6 -12 0 -22t0 -14M104 -58q5 -8 0 -16', '#3f9f77', 5) + g(balik(134, -84, '#ff8a3c', 1.25), 'class="tk-kay"') + nokta([[112, -92], [118, -100], [160, -98]], 3, '#e2f7ff')
  + line('M84 -76l9 6l-5 8l9 7', '#fff', 3) + line('M84 -116V-56', '#fff', 5, 'opacity=".55"')
  + path('M80 -72Q60 -74 58 -30L56 -4H68L70 -30Q70 -60 82 -62Z', SU) + line('M66 -8Q66 -58 80 -68', '#fff', 3, 'opacity=".7"') + path('M0 -1Q18 -11 50 -7T110 -7T152 -3V5H0Z', SU) + line('M14 -3h26M84 -4h30', '#fff', 3, 'opacity=".7"')
  + at(36, 0, komsu({ giysi: '#f2b72e', yuz: gozN(-7, 7, -60) + al() + path('M-14 -52Q0 -58 14 -52Q16 -36 0 -34Q-16 -36 -14 -52Z', '#e9e4f2') + ell(0, -47, 5, 3.4, '#7a1f35'), ust: path('M-20 -66Q-20 -90 0 -90Q20 -90 20 -66Z', '#f2b72e') + path('M-28 -64Q0 -74 28 -64Q30 -58 22 -58Q0 -66 -22 -58Q-30 -58 -28 -64Z', '#d9951f') + line('M-12 -80Q-8 -86 0 -86', '#fff', 3, 'opacity=".7"') }))
  + line('M20 -30Q10 -44 16 -92', '#f2b72e', 9) + circ(16, -96, 6, TEN) + at(20, -112, g(balik(0, 0, '#8fb0a8', 1.05), 'transform="rotate(-24)"')) + pis(6, -124, 1) + pis(24, -128, -1, 1) + pis(40, -122, 1, 2);

// 5 koku+ses: Mısırcı Nuri, tencere kapağı kalkanı
const patlak = (x, y, k = 1, x2 = '') => at(x, y, circ(-5, 0, 6, '#fff3cf') + circ(5, -2, 6.5, '#fffaf0') + circ(0, -7, 6, '#fff') + circ(1, 4, 5, '#ffe9b0') + circ(0, -1, 2.6, '#f0b84a'), { s: k, x2 });
const misirci = slab(8, -46, 86, 46, 4, '#8ad0c4') + rect(18, -36, 66, 28, 4, '#24505a') + rect(24, -30, 54, 16, 3, '#ffab4a') + circ(24, -41, 2.6, '#c8483c') + circ(36, -41, 2.6, '#c8483c')
  + g(path('M14 -84H88V-58Q88 -48 76 -48H26Q14 -48 14 -58Z', '#4a3a78') + path('M14 -84H70V-48H26Q14 -48 14 -58Z', '#7a62b8') + rect(4, -78, 14, 8, 4, '#33285a') + rect(84, -78, 14, 8, 4, '#33285a') + line('M22 -76V-60', '#fff', 5, 'opacity=".5"') + [[24, -86], [38, -89], [52, -90], [66, -89], [78, -86], [45, -98], [60, -99], [32, -96]].map(p => patlak(...p)).join(''), 'class="tk-tit"')
  + [[20, -118, .9], [48, -132, 1], [74, -114, .85], [104, -128, .95], [36, -112, .7], [92, -138, .7], [118, -104, .75]].map((p, i) => patlak(...p, gec(i * .43, 'to-pat'))).join('')
  + line('M30 -106l-8 -10M52 -108v-12M76 -102l9 -9', '#ff8a3c', 4) + [[112, -5, .8], [26, -3, .7], [168, -4, .8]].map(p => patlak(...p)).join('')
  + at(140, 0, komsu({ giysi: '#c8483c', sac: '#6a3a2a', yuz: circ(-7, -61, 6, '#fff') + circ(8, -61, 6, '#fff') + circ(-8.5, -62, 2.7, GECE) + circ(6.5, -62, 2.7, GECE) + al() + ell(0, -46, 6, 5, '#7a1f35') + line('M-14 -71L-5 -73M15 -71L6 -73', '#6a3a2a', 3), ust: path('M-22 -70Q-20 -94 0 -94Q20 -94 22 -70Z', '#b9c2d8') + path('M-22 -70Q-20 -94 0 -94Q-10 -86 -10 -70Z', '#e2e8f5') + rect(-26, -73, 52, 7, 3.5, '#9aa5c2') + nokta([[-10, -80], [0, -86], [0, -78], [10, -80]], 2, '#5f6a8c') + line('M26 -70h12', '#9aa5c2', 6) }))
  + line('M124 -32Q112 -36 108 -48', '#c8483c', 9) + ell(104, -52, 15, 27, '#8f9ab8') + ell(101, -52, 14, 26, '#dfe5f2') + ell(98, -56, 6, 15, '#fff', 'opacity=".8"') + circ(98, -52, 5, '#5f6a8c');

// 6 su+ses: Çamaşırcı Cemile, makinesi zıplıyor
const camasirci = path('M0 -2Q20 -12 60 -8T130 -8T180 -4V5H0Z', SU) + line('M10 -3h24M120 -4h36', '#fff', 3, 'opacity=".7"')
  + g(rect(46, -76, 88, 72, 7, '#a9b6d6') + rect(46, -78, 80, 72, 7, '#f2f5fc') + rect(46, -78, 80, 15, 6, '#7d9be0') + rect(54, -74, 20, 7, 2, '#dfe8ff') + circ(100, -70, 4, SARI) + circ(112, -70, 4, '#ff7a66') + circ(86, -36, 24, '#8a97ba') + circ(86, -36, 20, '#dff0fb') + circ(86, -36, 17, '#4fb0dc') + path('M70 -34Q78 -44 88 -36T103 -36Q102 -20 86 -19Q71 -20 70 -34Z', '#eafaff') + line('M78 -46q8 -6 16 0', '#fff', 4, 'opacity=".9"') + path('M80 -32q8 -8 14 2q-6 8 -14 -2Z', '#f0698c')
    + at(86, -74, komsu({ giysi: '#e0517a', sac: '#7a3f8a', yuz: mutlu + al() + ell(0, -48, 7, 6.5, '#7a1f35') + ell(0, -45, 4, 2.6, '#ff8f9f'), ust: path('M-21 -58Q-24 -82 0 -82Q24 -82 21 -58Q16 -72 0 -72Q-16 -72 -21 -58Z', '#7a3f8a') }), { s: .82 }) + [[-15, 128], [0, 134], [15, 128]].map(([x, y]) => rect(86 + x - 6, -y - 6, 12, 10, 4, '#8fe0c8') + line(`M${86 + x - 4} ${-y - 1}h8`, '#4c9a9a', 2)).join('') + line('M72 -100L50 -122M100 -100L124 -122', '#e0517a', 8) + circ(48, -124, 6, TEN) + circ(126, -124, 6, TEN), 'class="to-zip"')
  + path('M62 -18Q50 -14 44 -4H112Q108 -14 104 -16Q84 -6 62 -18Z', '#eafaff') + nokta([[44, -10], [30, -20], [36, -34], [122, -14], [136, -24], [20, -8]], 6, '#fff', 'opacity=".9"') + nokta([[24, -40], [146, -40], [152, -14]], 4, '#fff', 'opacity=".75"')
  + line('M30 -66l-14 -5M28 -52H12M150 -66l14 -5M152 -52h16', '#fff', 5) + line('M8 -118H34M146 -118H174', '#5a3a3a', 3) + path('M12 -118h18l-3 24h-12Z', '#ffcf5c') + path('M152 -118h9v16h5v-16h7v22h-21Z', '#8fc3f0');

// 7 koku+su+ses: Bebek Bıdık. Yanında bitkin babası
const bebek = path('M0 -1Q20 -10 60 -7T120 -6T150 -2V5H0Z', SU) + line('M14 -3h30', '#fff', 3, 'opacity=".7"')
  + at(150, 0, komsu({ giysi: '#5f86d6', sac: '#4a3428', yuz: line('M-13 -61h9M4 -61h9', GECE, 2.6) + line('M-12 -55q4 3 7 0M5 -55q4 3 7 0', '#b98a9a', 2.4) + line('M-5 -46q5 -3 10 0', GECE, 2.6), ust: path('M-20 -64Q-26 -84 -8 -82L-4 -90L2 -83L10 -90L12 -80Q24 -78 18 -62Q8 -72 -20 -64Z', '#4a3428') })) + line('M134 -30Q124 -40 122 -56', '#5f86d6', 9) + circ(121, -59, 6, TEN) + g(line('M121 -60V-74', '#fff3da', 4) + circ(121, -82, 10, '#ff7a66') + circ(118, -85, 3, '#fff'), 'class="tk-tit"')
  + at(62, -34, g(ell(0, -8, 27, 24, '#fff') + path('M-26 -8Q0 4 26 -8Q22 18 0 18Q-22 18 -26 -8Z', '#e6ecfa') + circ(0, -8, 3, SARI) + line('M-24 -26Q-38 -34 -36 -50M24 -26Q38 -34 36 -50', TEN, 11) + circ(-36, -53, 7, TEN) + circ(36, -53, 7, TEN) + circ(0, -50, 32, dark(TEN, .12)) + circ(-1.5, -51.5, 30, TEN)
    + line('M-20 -62l11 6l-11 5M19 -62l-11 6l11 5', GECE, 4) + path('M-15 -44Q0 -50 15 -44Q17 -24 0 -23Q-17 -24 -15 -44Z', '#7a1f35') + ell(0, -28, 9, 5, '#ff8f9f') + rect(-3, -45, 6, 5, 1.5, '#fff') + ell(-22, -45, 6, 4, '#ff7f7f', 'opacity=".7"') + ell(21, -45, 6, 4, '#ff7f7f', 'opacity=".7"') + line('M0 -81Q10 -94 0 -96Q-8 -96 -5 -89', '#8a5a2a', 4.5), 'class="to-agla"'))
  + line('M38 -92Q14 -112 8 -72M86 -92Q108 -112 114 -76', SU, 7) + nokta([[8, -60], [6, -44], [115, -62], [117, -46], [20, -102], [104, -102]], 4.5, SU)
  + rect(10, -44, 104, 8, 4, '#c98a5c') + line(dizi(7, i => `M${18 + i * 14.7} -38V-6`).join(''), '#e8b184', 6) + rect(10, -12, 104, 9, 4, '#c98a5c') + rect(6, -58, 9, 58, 4, '#b57344') + rect(109, -58, 9, 58, 4, '#b57344') + circ(10, -61, 6, SARI) + circ(114, -61, 6, SARI)
  + pis(28, -112, 1) + pis(64, -122, -1, 1.2) + pis(100, -114, 1, 2.1) + line('M18 -126l-9 -8M8 -108H-0', '#fff', 0);

const renk = { 1: '#ffd06a', 2: '#bfeee2', 3: '#a9d8c9', 4: '#ffb58a', 5: '#c9b6f0', 6: '#ffc0cf', 7: '#bcd8ff' };
const ODA = {
  1: oda(renk[1], manti, cini('#eda33c')), 2: oda(renk[2], kuvet, cini('#7cc9ba')), 3: oda(renk[3], balikci, serit('#7fbfae')), 4: oda(renk[4], davul, serit('#ff8f6b')),
  5: oda(renk[5], misirci, puan('#9a80d8')), 6: oda(renk[6], camasirci, cini('#f08fa8')), 7: oda(renk[7], bebek, nokta(dizi(14, k => [16 + (k % 7) * 25, 18 + Math.floor(k / 7) * 30 + (k % 2) * 12]), 4, '#fff', 'opacity=".75"')),
};
/** Seçim kartındaki yüz: odanın ilgili köşesi [x, y, en] */
const YUZ = { 1: [100, 54, 64], 2: [38, 22, 74], 3: [2, 56, 66], 4: [30, 54, 68], 5: [106, 50, 66], 6: [50, 8, 74], 7: [20, 48, 84] };

// ---------- perde: içeride biri var ----------
const perde = (c, desen) => { const k = 9, w = KW / k; return rect(0, 0, KW, KH, 3, '#f9c66a') + `<circle cx="90" cy="80" r="110" fill="url(#to-oda)"/>` + dizi(k, i => { const x = i * w, ac = Math.abs(i - 4) < 1 ? 0 : 0; return path(`M${n(x)} 8H${n(x + w)}V${n(146 - ac + (i % 2) * 3)}Q${n(x + w / 2)} ${152 + (i % 2) * 3} ${n(x)} ${n(146 + (i % 2) * 3)}Z`, i % 2 ? c : lite(c, .13)) + rect(x + w * .68, 8, w * .32, 138, 0, dark(c, .28), 'opacity=".55"') + rect(x + w * .14, 10, 3, 132, 1.5, '#fff', 'opacity=".16"'); }).join('') + desen + `<rect width="180" height="152" fill="url(#to-arka)"/>` + rect(0, 0, KW, 9, 0, '#6b3a2e') + rect(0, 7, KW, 5, 2, SARI) + nokta(dizi(10, i => [9 + i * 18, 12]), 3.4, '#fff3da') + rect(0, 0, 5, KH, 0, '#3a1f2a', 'opacity=".22"') + path('M0 12H180V22Q90 12 0 22Z', '#2a1020', 'opacity=".25"'); };
const PERDE = [
  perde('#c8483c', nokta(dizi(18, i => [20 + (i % 6) * 28, 36 + Math.floor(i / 6) * 40 + (i % 2) * 18]), 5, '#ffd9a0', 'opacity=".75"')),
  perde('#3f8f8a', line(dizi(3, j => `M0 ${44 + j * 38}` + dizi(9, () => 'q5 -9 10 0t10 0').join('')).join(''), '#cdeee2', 4, 'opacity=".65"')),
  perde('#d98a2b', dizi(15, i => path(star(22 + (i % 5) * 34, 38 + Math.floor(i / 5) * 40 + (i % 2) * 14, 8), '#fff3da', 'opacity=".75"')).join('')),
  perde('#7a5ab8', dizi(14, i => { const x = 18 + (i % 5) * 36, y = 38 + Math.floor(i / 5) * 40 + (i % 2) * 12; return circ(x, y, 3, SARI) + nokta(dizi(5, k => [x + Math.cos(k * 1.257) * 7, y + Math.sin(k * 1.257) * 7]), 3.4, '#ffc4d6', 'opacity=".9"'); }).join('')),
];

// ---------- boş daire: ay ışığı ve üstü örtülü eşyalar ----------
const bos = ic => rect(0, 0, KW, KH, 3, '#27336e') + `<rect width="180" height="152" fill="url(#to-gece)"/>` + rect(0, KH - 14, KW, 14, 0, '#161e48') + rect(0, 0, KW, 8, 0, '#0a1030', 'opacity=".5"') + rect(0, 0, 6, KH, 0, '#0a1030', 'opacity=".3"') + at(0, KH - 5, ic);
const cam = (x, y) => path(`M${x} ${y + 62}L${x - 34} 0H${x + 32}L${x + 50} ${y + 62}Z`, '#8fa6ef', 'opacity=".13"') + rect(x - 3, y - 3, 56, 66, 4, '#141b46') + rect(x, y, 50, 60, 2, '#4c62b8') + circ(x + 34, y + 18, 9, '#fff3cf') + circ(x + 38, y + 15, 8, '#4c62b8') + nokta([[x + 10, y + 12], [x + 18, y + 40], [x + 38, y + 46]], 2.4, '#fff') + line(`M${x + 25} ${y}V${y + 60}M${x} ${y + 30}H${x + 50}`, '#141b46', 5);
const ortulu = d => path(d, '#8f9ccf') + path(d, '#c3ccee', 'transform="translate(-3 -2) scale(.97)" opacity=".75"');
const BOS = [
  bos(cam(112, -122) + ortulu('M12 0Q8 -34 16 -58Q34 -72 54 -58Q62 -50 62 -34L96 -34Q104 -30 102 0Q94 -8 84 0Q72 -8 60 0Q48 -8 36 0Q24 -8 12 0Z') + line('M30 -52Q28 -28 32 -8M62 -28Q60 -16 64 -6', '#6f7dbb', 3)),
  bos(cam(22, -122) + rect(96, -44, 62, 44, 4, '#7a5a52') + rect(96, -44, 62, 10, 3, '#94705f') + line('M127 -44V0', '#d9b48a', 7, 'stroke-linecap="butt"') + rect(108, -80, 44, 36, 4, '#6b4c48') + rect(108, -80, 44, 9, 3, '#86645a') + line('M130 -80V-44', '#d9b48a', 6, 'stroke-linecap="butt"') + line('M166 -147V-100M166 -124l12 -14M166 -112l14 -6', '#8fa0dc', 1.6, 'opacity=".7"') + circ(160, -98, 4, GECE) + line('M160 -147V-102', '#8fa0dc', 1.6)),
  bos(cam(66, -124) + ortulu('M18 0Q16 -52 22 -66Q34 -74 44 -66Q48 -40 48 0Q40 -7 33 0Q26 -7 18 0Z') + rect(118, -28, 44, 28, 3, '#5a4a6e') + rect(114, -32, 52, 7, 3, '#77648c') + path('M126 -32Q124 -52 132 -52Q136 -60 142 -52Q154 -52 152 -32Z', '#2a2140') + path('M127 -48l1 -12l8 7ZM141 -53l9 -6l1 12Z', '#2a2140') + nokta([[134, -44], [145, -44]], 3.4, '#ffe27a') + nokta([[134, -44], [145, -44]], 1.4, GECE) + line('M152 -34Q170 -34 164 -14', '#2a2140', 5)),
];

// ---------- izler (24'lük kutu) ----------
const IZ = {
  1: `<path d="M7 20q-4.500 -4 0 -8t0 -8M12.500 20q-4.500 -4 0 -8t0 -8M18 20q-4.500 -4 0 -8t0 -8" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/>`,
  2: `<path d="M12 2.500C15.500 8 19 11.500 19 15.200A7 7 0 0 1 5 15.200C5 11.500 8.500 8 12 2.500Z" fill="currentColor"/>`,
  4: `<path d="M9.500 18.500V5.500L19.500 3.500V16" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="6.800" cy="18.500" rx="3.600" ry="2.900" fill="currentColor"/><ellipse cx="16.800" cy="16.200" rx="3.600" ry="2.900" fill="currentColor"/>`,
};

// ---------- evin gövdesi: her boy için bir kere ----------
const PX = 46, CATI = 118, ALT = 20;
const govde = (en, kat) => {
  const EW = KW * en + D * (en + 1), EH = KH * kat + D * (kat + 1), X = PX, Y = CATI, OX = X + EW / 2, W = EW + PX * 2, H = CATI + EH + ALT, ust = Math.min(96, EW * .22);
  let e = rect(X + 10, Y + 14, EW + 8, EH - 2, 6, '#070c24', 'opacity=".4"') + rect(X + EW * .77, 22, 46, 74, 3, '#a65a52') + rect(X + EW * .77, 22, 15, 74, 3, '#c9776a') + rect(X + EW * .77 - 7, 14, 60, 15, 4, '#d9897a');
  e += path(`M${X - 38} ${Y + 9}L${OX - ust} 14Q${OX} 4 ${OX + ust} 14L${X + EW + 38} ${Y + 9}Z`, '#7c2a38') + path(`M${X - 36} ${Y}L${OX - ust} 9Q${OX} 0 ${OX + ust} 9L${X + EW + 36} ${Y}Z`, 'url(#to-cati)');
  e += line(dizi(5, k => { const yy = 28 + k * 19, yari = ust + (EW / 2 + 36 - ust) * (yy - 9) / (Y - 9) - 4, a = Math.floor(yari * 2 / 28); return `M${n(OX - a * 14)} ${yy}` + dizi(a, () => 'q7 11 14 11t14 -11').join(''); }).join(''), '#7c2a38', 3.2, 'opacity=".6"') + line(`M${OX - ust + 4} 11Q${OX} 3 ${OX + ust - 4} 11`, '#ffb39a', 4, 'opacity=".8"');
  // çatı penceresi: lamba yanar, kedi oturur
  e += path(`M${OX - 58} ${Y}V66L${OX} 24L${OX + 58} 66V${Y}Z`, '#8a3242') + path(`M${OX - 50} ${Y}V69L${OX} 33L${OX + 50} 69V${Y}Z`, KREM) + line(`M${OX - 64} 68L${OX} 21L${OX + 64} 68`, '#f7a48c', 7) + circ(OX, 78, 25, '#a98563') + circ(OX, 78, 22, '#ffd77a') + circ(OX, 78, 22, 'url(#to-oda)') + line(`M${OX} 56V100M${OX - 22} 78H${OX + 22}`, '#c99e6e', 4) + path(`M${OX - 14} 99Q${OX - 16} 82 ${OX - 5} 80Q${OX - 8} 70 ${OX - 5} 64L${OX + 1} 69H${OX + 6}L${OX + 12} 64Q${OX + 15} 72 ${OX + 11} 80Q${OX + 16} 88 ${OX + 13} 99Z`, '#2a1a2c') + nokta([[OX, 74], [OX + 7, 74]], 1.9, '#9df0a8') + line(`M${OX - 14} 98Q${OX - 26} 104 ${OX - 24} 112`, '#2a1a2c', 4);
  e += rect(X - 4, Y, EW + 8, EH + 8, 6, '#a98563') + rect(X, Y, EW, EH + 4, 5, KREM) + rect(X, Y, 5, EH, 2, '#fff', 'opacity=".7"') + rect(X + EW - 6, Y, 6, EH, 2, '#c99e6e', 'opacity=".8"') + rect(X - 14, Y - 5, EW + 28, 14, 5, '#fdf0d0') + rect(X - 14, Y + 6, EW + 28, 4, 2, '#a98563', 'opacity=".6"') + rect(X - 12, Y + EH, EW + 24, 14, 5, '#a98563') + rect(X - 12, Y + EH, EW + 24, 8, 4, '#fdf0d0');
  return { en: W, boy: H, x: X + D, y: Y + D, kw: KW + D, kh: KH + D, govde: sik(e) };
};
const EV = [[2, 3], [3, 3], [3, 4]].map(a => govde(...a));

const tanim = rad('to-oda', [[0, '#fff4cf', .75], [1, '#fff4cf', 0]]) + rad('to-arka', [[0, '#ffe08a', .5], [.55, '#ffb04a', .16], [1, '#3a0f28', .34]], .5, .5, .72) + lin('to-gece', [[0, '#101844', .5], [1, '#4a5cae', .28]]) + lin('to-cati', [[0, '#e0664c'], [1, '#a83a3f']]) + clip('to-kutu', rect(0, 0, KW, KH, 3, '#fff'));
/** Müzeyyen'in kullandığı tanımlar */
const muzTanim = DEFS.match(/<(linearGradient|clipPath) id="tk-(cam|dip|camsicak|parilti|gk|sal)".*?<\/\1>/g).join('');
const muzeyyen = `<svg viewBox="-232 -520 450 545" aria-hidden="true"><defs>${muzTanim}</defs>` + shadow(0, 8, 150, 15, .5) + g(ayaklar + g(g(muz, `transform="translate(0 -14) rotate(${EGIM})"`), 'class="tk-egil"'), 'class="tk-hop kisi"') + '</svg>';

// ---------- pencere: --v (0 gece, 1 sabah) ilerledikçe ay batar, güneş doğar ----------
const pencere = `<svg viewBox="0 0 300 400" aria-hidden="true"><defs>${clip('to-pc', path('M30 384V130Q30 24 150 24Q270 24 270 130V384Z', '#fff'))}${lin('to-g1', [[0, '#0f1745'], [1, '#3c4a9c']])}${lin('to-g2', [[0, '#4a4a9e'], [.55, '#e0789a'], [1, '#ffc27a']])}${rad('to-gn', [[0, '#fff3c4', .95], [.4, '#ffd77a', .5], [1, '#ffb04a', 0]])}</defs>`
  + path('M18 392V130Q18 10 150 10Q282 10 282 130V392Z', '#0b1130', 'opacity=".45" transform="translate(6 8)"') + path('M18 390V130Q18 10 150 10Q282 10 282 130V390Z', '#5667b4') + path('M24 390V130Q24 16 150 16Q276 16 276 130V390Z', '#8d9ce0')
  + g(rect(20, 10, 260, 380, 0, 'url(#to-g1)') + g(rect(20, 10, 260, 380, 0, 'url(#to-g2)'), 'class="safak"') + g(nokta(dizi(26, () => [34 + r() * 232, 34 + r() * 210]), 2, '#fff'), 'class="yildiz"')
    + g(circ(200, 104, 30, '#fff3cf') + circ(192, 96, 6, '#e8d9a8') + circ(208, 114, 8, '#e8d9a8') + circ(188, 114, 4, '#e8d9a8'), 'class="ay"') + g(circ(104, 300, 90, 'url(#to-gn)') + circ(104, 300, 28, '#ffe08a'), 'class="gunes"')
    + path('M20 330L44 330V306H60V322H78V290L88 278L98 290V330H112V300H140V318H156V284H184V326H200V308H226V296H242V330H280V400H20Z', '#1d2658') + path('M20 352H40V336H70V356H96V332H128V350H150V326H172V352H206V336H236V350H280V400H20Z', '#141b46') + rect(204, 262, 8, 60, 0, '#1d2658') + path('M198 266Q208 246 218 266Z', '#1d2658')
    + [[50, 312], [66, 344], [88, 302], [120, 310], [108, 342], [166, 296], [172, 310], [160, 338], [214, 344], [232, 306], [222, 342]].map(([x, y], i) => rect(x, y, 6, 8, 1, '#ffd77a', `opacity="${.95 - (i % 3) * .2}" class="isik${i % 3}"`)).join(''), 'clip-path="url(#to-pc)"')
  + line('M150 24V384M30 214H270', '#8d9ce0', 9) + line('M150 24V384M30 214H270', '#5667b4', 2.5, 'opacity=".6"') + path('M52 92Q72 44 118 38', 'none', 'stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".28"') + rect(6, 380, 288, 18, 5, '#5667b4') + rect(6, 380, 288, 9, 4, '#a9b6f2')
  + at(236, 380, path('M-22 0L-26 -30H26L22 0Z', '#c8483c') + rect(-29, -36, 58, 10, 4, '#e8743b') + line('M0 -36Q-4 -66 -18 -76M0 -36V-84M0 -36Q6 -62 20 -70', '#3f9f77', 5) + ell(-22, -80, 9, 6, '#5fbf8f') + ell(24, -74, 9, 6, '#5fbf8f') + circ(0, -88, 9, PEMBE) + circ(0, -88, 3.6, SARI)) + '</svg>';

// ---------- guguklu saat: kollar --yel ve --ak ile döner, .guk sınıfında kuş çıkar ----------
const saat = `<svg viewBox="0 0 200 290" aria-hidden="true">` + path('M100 6L188 84L176 98L100 34L24 98L12 84Z', '#0b1130', 'opacity=".4" transform="translate(5 7)"') + line('M70 196V268M130 196V250', '#c98a3c', 4, 'stroke-dasharray="2 6"') + path('M62 262q8 -6 16 0l-2 24h-12Z', '#6d3d1c') + path('M122 244q8 -6 16 0l-2 24h-12Z', '#6d3d1c')
  + g(line('M100 190V246', '#e3b25a', 5) + circ(100, 252, 13, '#a8742f') + circ(99, 250, 11, '#ffd77a'), 'class="sarkac"') + path('M36 80H164V200Q100 222 36 200Z', '#5b2f1c') + path('M36 80H158V196Q100 216 36 196Z', '#8a4f2c') + path('M100 6L190 86L176 100L100 34L24 100L10 86Z', '#5b2f1c') + path('M100 4L188 82L176 94L100 28L24 94L12 82Z', '#a8683a')
  + [[-1, 34], [1, 166]].map(([k, x]) => path(`M${x} 96q${-22 * k} 10 ${-20 * k} 34q${20 * k} -2 ${24 * k} -24Z`, '#3f8f5a') + path(`M${x} 190q${-24 * k} -4 ${-26 * k} -28q${20 * k} 0 ${28 * k} 16Z`, '#3f8f5a')).join('')
  + path('M82 84V66Q82 48 100 48Q118 48 118 66V84Z', '#2a140c') + g(at(100, 72, ell(0, 0, 15, 12, '#ff7a66') + circ(0, -10, 10, '#ff7a66') + path('M-4 -8L0 2L4 -8Z', SARI) + circ(-4, -12, 2.2, GECE) + circ(4, -12, 2.2, GECE) + line('M0 -20v-6', '#ff7a66', 4)), 'class="kus"') + path('M82 84V66Q82 48 100 48V84Z', '#c98a5c', 'class="kapak1"') + path('M118 84V66Q118 48 100 48V84Z', '#b57344', 'class="kapak2"')
  + circ(100, 142, 50, '#5b2f1c') + circ(100, 140, 47, '#e3b25a') + circ(100, 140, 41, '#fff7e2') + nokta(dizi(12, i => [100 + Math.sin(i * .5236) * 34, 140 - Math.cos(i * .5236) * 34]), 2.6, '#8a5a3a') + path('M100 140L79.500 104.500A41 41 0 0 1 100 99Z', 'none') + g(line('M100 140V116', GECE, 6), 'class="akrep"') + g(line('M100 140V108', '#c8483c', 3.6), 'class="yelkovan"') + circ(100, 140, 4.6, GECE) + '</svg>';

// ---------- arka plan dosyaları ----------
const yaz = (ad, kutu, body, defs = '', x = '') => { const s = sik(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kutu}"${x}>${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`); writeFileSync(yol('assets/img/') + ad + '.svg', s); console.log(ad + '.svg', (s.length / 1024).toFixed(1), 'KB'); };
yaz('duvar', '0 0 104 132', /<pattern id="tk-kagit".*?>(.*?)<\/pattern>/.exec(DEFS)[1], '', ' width="104" height="132"');
{ // yer: süpürgelik ve tahtalar, yatayda döşenir
  const q = rng(4); yaz('zemin', '0 0 720 220', rect(0, 0, 720, 220, 0, 'url(#z)') + rect(0, 0, 720, 50, 0, '#222b60') + rect(0, 0, 720, 8, 0, '#5a6bb8') + rect(0, 0, 720, 3, 0, '#9dabea', 'opacity=".7"') + rect(0, 46, 720, 7, 0, '#0d1330') + line('M0 78H720M0 114H720M0 160H720', '#241a3d', 3, 'opacity=".65" stroke-linecap="butt"') + line(dizi(16, i => { const k = i % 4; return `M${n(i * 45 + k * 13)} ${[53, 78, 114, 160][k]}V${[78, 114, 160, 220][k]}`; }).join(''), '#241a3d', 3, 'opacity=".65"') + line(dizi(14, i => `M${n(20 + q() * 620)} ${[66, 96, 136, 190][i % 4]}h${n(26 + q() * 50)}`).join(''), '#b98aa0', 2.4, 'opacity=".25"'), lin('z', [[0, '#3a2c55'], [1, '#6d4a62']]), ' width="720" height="220"');
}
{ // sehpa ve dantel örtü
  const W = 800; let m = ell(400, 143, 390, 7, '#0a0f28', 'opacity=".4"') + path('M60 30H98L86 144H66ZM702 30H740L734 144H714Z', dark(TAHTA, .25)) + path('M60 30H74L76 144H66ZM702 30H716L722 144H714Z', lite(TAHTA, .15)) + rect(76, 108, 648, 12, 5, dark(TAHTA, .3)) + rect(76, 108, 648, 4, 2, lite(TAHTA, .2), 'opacity=".6"') + slab(6, 4, 788, 26, 8, TAHTA);
  m += path(`M30 2H770V36` + dizi(18, i => `Q${n(770 - i * 41.11 - 20.5)} 78 ${n(770 - (i + 1) * 41.11)} 36`).join('') + 'Z', '#fdf3dd') + rect(30, 2, 740, 7, 3, '#fff') + nokta(dizi(18, i => [50.500 + i * 41.11, 42]), 6.5, '#8a5a5c') + nokta(dizi(36, i => [40 + i * 20.55, 23]), 3, '#c79a8a') + line('M32 36H768', '#d9b99a', 2, 'stroke-dasharray="6 6"');
  yaz('masa', `0 0 ${W} 150`, m);
}
yaz('simge', '0 0 64 64', rect(0, 0, 64, 64, 14, '#2f3e7a') + path('M8 30L32 8L56 30Z', '#e0664c') + rect(13, 28, 38, 28, 2, KREM) + rect(17, 32, 13, 9, 1, '#1c2656') + rect(34, 32, 13, 9, 1, SARI) + rect(17, 44, 13, 9, 1, SARI) + rect(34, 44, 13, 9, 1, '#1c2656') + circ(21, 36.500, 1.8, '#fff') + circ(26, 36.500, 1.8, '#fff'));

const js = `// node cizim/tikirti-oyun.mjs yazdı, elle değiştirme.
export const TANIM = ${JSON.stringify(sik(tanim))};
export const ODA = ${JSON.stringify(Object.fromEntries(Object.entries(ODA).map(([k, v]) => [k, sik(v)])))};
export const YUZ = ${JSON.stringify(YUZ)};
export const PERDE = ${JSON.stringify(PERDE.map(sik))};
export const BOS = ${JSON.stringify(BOS.map(sik))};
export const IZ = ${JSON.stringify(IZ)};
export const EV = ${JSON.stringify(EV)};
export const PENCERE = ${JSON.stringify(sik(pencere))};
export const SAAT = ${JSON.stringify(sik(saat))};
export const MUZEYYEN = ${JSON.stringify(sik(muzeyyen))};
`;
writeFileSync(yol('assets/js/cizimler.js'), js); console.log('cizimler.js', (js.length / 1024).toFixed(1), 'KB');
// komşuların ve Müzeyyen'in hareketleri dairedekiyle aynı; oyuna özgü üç hareket eklenir
const hareket = CSS.replace(/\.tk-son\{.*?\}|\.karanlik.*?\}|\.tk-(dus|halka|lamba|ses)\{.*?\}/g, '').replace(/@keyframes tk-(son|dus|halka|lamba|ses)\{.*?\}\}/g, '').replace(/@media\(prefers.*$/s, '').trim() + `
.to-pat{animation:to-pat 1.5s ease-out infinite;}
.to-zip{animation:to-zip .5s cubic-bezier(.3,.6,.6,1) infinite;transform-box:fill-box;transform-origin:50% 100%}
.to-agla{animation:to-zip .8s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes to-pat{0%{opacity:0;translate:0 34px;scale:.4}25%{opacity:1}70%{opacity:1}100%{opacity:0;translate:0 -14px;scale:1.1}}
@keyframes to-zip{0%,100%{transform:translateY(0) rotate(-1.500deg)}50%{transform:translateY(-5px) rotate(1.500deg)}}
`;
writeFileSync(yol('assets/css/hareket.css'), '/* node cizim/tikirti-oyun.mjs yazdı, elle değiştirme. */\n' + hareket); console.log('hareket.css', (hareket.length / 1024).toFixed(1), 'KB');
