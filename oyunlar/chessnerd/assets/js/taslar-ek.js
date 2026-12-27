// Dört ek taş takımı: turnuva, cam, oyma, piksel. Hepsi bu repoda çizildi, hazır bir takımdan alınmadı.
// Kurallar taslar.js ile aynı: 100x100'lük kutu, taban y=90. Açık taş açık dolgu + koyu kenar, koyu taş koyu dolgu + açık hâle;
// böylece kare ne renk olursa olsun ya dolgu ya kenar ayrışır (test/icerik.mjs bu karşıtlığı denetler).
export const EK_TAKIMLAR = ['turnuva', 'cam', 'oyma', 'piksel'];

/** dolgu: gövdenin geçiş renkleri · kenar: dış çizgi · hale: kenarın dışındaki ince ışık (yalnız koyu taşta) · detay: oyuk ve çizgiler */
export const EK_RENK = {
  turnuva: {
    w: { dolgu: ['#fffef8', '#f4ead2', '#d6c49c'], kenar: '#2b2115', hale: null, detay: '#8a744c' },
    b: { dolgu: ['#4b4b52', '#26262b', '#101013'], kenar: '#050506', hale: '#f4ecd8', detay: '#c9c2b2' },
  },
  cam: {
    w: { dolgu: ['#ffffff', '#d6f6ff', '#9fdcef'], kenar: '#0b4a63', hale: null, detay: '#2b86a6' },
    b: { dolgu: ['#7a3f9e', '#441d66', '#1d0b33'], kenar: '#12041f', hale: '#f0d9ff', detay: '#d7a8ff' },
  },
  oyma: {
    w: { dolgu: ['#ffecc2', '#eec37d', '#c48d46'], kenar: '#3d2007', hale: null, detay: '#8c571f' },
    b: { dolgu: ['#80442a', '#502512', '#2b1007'], kenar: '#140602', hale: '#ffdfae', detay: '#d79a62' },
  },
  piksel: {
    w: { dolgu: ['#fffbe8', '#f7e6b5', '#d9b86c'], kenar: '#1d1a33', hale: null, detay: '#b08a3e' },
    b: { dolgu: ['#3d55a8', '#25336e', '#161c42'], kenar: '#05060f', hale: '#e6ecff', detay: '#8fa6f5' },
  },
};

const f = n => +n.toFixed(1);
/** Tornadan çıkmış gövde: sağ yarının noktaları [dx, y] ya da eğri için [dx, y, kx, ky]; sol yarı aynası */
function torna(ilk, ...yol) {
  const P = (dx, y) => `${f(50 + dx)} ${f(y)}`, M = (dx, y) => `${f(50 - dx)} ${f(y)}`;
  let d = `M${M(...ilk)}L${P(...ilk)}`;
  for (const [dx, y, kx, ky] of yol) d += kx === undefined ? `L${P(dx, y)}` : `Q${P(kx, ky)} ${P(dx, y)}`;
  const hepsi = [ilk, ...yol];
  d += `L${M(...hepsi.at(-1))}`; // üst kenar: aynaya aynı yükseklikten geçilir
  for (let i = hepsi.length - 1; i > 0; i--) { const [, , kx, ky] = hepsi[i], [dx, y] = hepsi[i - 1]; d += kx === undefined ? `L${M(dx, y)}` : `Q${M(kx, ky)} ${M(dx, y)}`; }
  return d + 'Z';
}
const yol = d => `<path d="${d}"/>`;
const top = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const haç = (ust, kol, en) => yol(`M${50 - en} ${ust}H${50 + en}V${ust + kol}H${50 + en + kol}V${ust + kol + en * 2}H${50 + en}V${ust + kol * 2 + en * 2 + 3}H${50 - en}V${ust + kol + en * 2}H${50 - en - kol}V${ust + kol}H${50 - en}Z`);

/* ---------- Turnuva: uzun, ince boyunlu, iki basamaklı tabanlı ---------- */
const TABAN_T = yol(torna([28, 90], [28, 84], [23, 82], [23, 77], [18, 74]));
const TURNUVA = {
  P: { govde: TABAN_T + yol(torna([18, 74], [8, 52, 9, 68])) + yol(torna([15, 53], [15, 48], [8, 46])) + top(50, 35, 13), cizgi: 'M27 83H73', isik: 'M43 32Q45 26 51 26M41 72Q45 66 45 58' },
  R: { govde: TABAN_T + yol(torna([19, 74], [15, 44, 15, 62])) + yol('M27 44V22H36V29H45V22H55V29H64V22H73V44L68 49H32Z'), cizgi: 'M27 83H73M32 44H68', isik: 'M31 27V40M39 70V52' },
  N: { govde: TABAN_T + yol('M31 75C31 64 40 58 48 49C41 50 37 56 29 54L22 47C24 40 31 34 37 26L43 21L42 9L52 18C69 20 79 36 78 52C77 63 72 68 71 75Z'), cizgi: 'M27 83H73M56 25C68 33 70 50 62 64M27 47L31 45', oyuk: top(44, 31, 3.2), isik: 'M46 22Q39 28 33 39M39 72Q42 66 48 61' },
  B: { govde: TABAN_T + yol(torna([17, 74], [7, 60, 9, 70])) + yol(torna([15, 61], [15, 56], [8, 54])) + yol(torna([8, 55], [15, 40, 18, 51], [0, 14, 12, 24])) + top(50, 11, 5), cizgi: 'M27 83H73M57 25L45 41', isik: 'M40 42Q40 33 47 24M42 72Q46 68 46 63' },
  Q: { govde: TABAN_T + yol(torna([18, 74], [8, 46, 9, 62])) + yol(torna([17, 47], [17, 42], [11, 40])) + yol('M39 41L25 18L39 28L42 12L50 26L58 12L61 28L75 18L61 41Z') + top(25, 17, 4) + top(42, 11, 4) + top(58, 11, 4) + top(75, 17, 4), cizgi: 'M27 83H73M36 46H64', isik: 'M44 37L36 27M42 72Q46 62 45 52' },
  K: { govde: TABAN_T + yol(torna([18, 74], [9, 46, 9, 62])) + yol(torna([18, 47], [18, 42], [12, 40])) + yol(torna([12, 41], [19, 26], [0, 24, 10, 20])) + haç(3, 6, 4), cizgi: 'M27 83H73M34 46H66', isik: 'M36 29L41 39M42 72Q46 62 45 52' },
};

/* ---------- Cam: düz yüzeyli, köşeli kristal ---------- */
const TABAN_C = yol('M22 90L18 83L27 76H73L82 83L78 90Z');
const CAM = {
  P: { govde: TABAN_C + yol('M36 76L44 52H56L64 76Z') + yol('M50 20L65 36L56 52H44L35 36Z'), cizgi: 'M35 36H65M50 20L44 36L50 52M50 76V58', isik: 'M40 35L49 25M40 72L45 58' },
  R: { govde: TABAN_C + yol('M31 76L35 45H65L69 76Z') + yol('M24 45V20H36L39 29H44V20H56V29H61L64 20H76V45Z'), cizgi: 'M24 36H76M42 45L40 76M58 45L60 76', isik: 'M29 25V34M38 70L40 52' },
  N: { govde: TABAN_C + yol('M29 76L35 63L51 48L34 57L19 51L22 41L39 23L40 8L52 17L70 25L80 45L75 62L72 76Z'), cizgi: 'M52 17L62 36L56 56L72 76M62 36L80 45M22 41L32 44M56 56L35 63', oyuk: yol('M40 29L47 29L43 35Z'), isik: 'M38 27L28 41M37 70L43 63' },
  B: { govde: TABAN_C + yol('M37 76L45 62H55L63 76Z') + yol('M50 6L68 36L58 62H42L32 36Z'), cizgi: 'M32 36L50 46L68 36M50 46V62M57 22L45 36', isik: 'M38 36L48 16M43 72L47 66' },
  Q: { govde: TABAN_C + yol('M33 76L40 58H60L67 76Z') + yol('M37 58L15 24L36 39L33 14L45 35L50 8L55 35L67 14L64 39L85 24L63 58Z'), cizgi: 'M36 39L50 58L64 39M45 35L50 58L55 35M38 66H62', isik: 'M24 31L39 50M40 72L43 66' },
  K: { govde: TABAN_C + yol('M36 76L42 54H58L64 76Z') + yol('M38 54L21 32L34 24L50 31L66 24L79 32L62 54Z') + haç(3, 6, 4), cizgi: 'M21 32L50 42L79 32M50 42V54M38 54L50 76L62 54', isik: 'M27 32L39 48M43 70L45 62' },
};

/* ---------- Ahşap oyma: tombul, boğumlu, yivli; filde derin yarık ---------- */
const TABAN_O = yol(torna([27, 90], [27, 79, 34, 84.5], [20, 76], [20, 72]));
const OYMA = {
  P: { govde: TABAN_O + yol(torna([14, 72], [14, 62, 22, 67], [7, 57])) + yol(torna([10, 58], [10, 50, 16, 54])) + yol(torna([8, 50], [0, 20, 28, 24])), cizgi: 'M27 83Q50 87 73 83M38 63Q50 67 62 63M41 44Q50 48 59 44M45 27Q52 29 56 35', isik: 'M40 37Q42 28 48 25' },
  R: { govde: TABAN_O + yol(torna([18, 72], [18, 47, 25, 60])) + yol(torna([23, 48], [23, 39, 27, 43.5])) + yol('M25 39V23Q31 19 37 23V30H44V23Q50 19 56 23V30H63V23Q69 19 75 23V39Z'), cizgi: 'M27 83Q50 87 73 83M33 49Q50 53 67 49M32 70Q50 74 68 70', isik: 'M30 26V36M35 55Q32 61 35 66' },
  N: { govde: TABAN_O + yol('M29 72C27 62 37 56 46 50C40 49 34 58 25 55C18 52 18 45 25 39C30 35 31 29 37 23C37 16 39 11 44 9L49 17C54 12 60 13 61 15L59 20C72 24 82 37 79 53C77 63 71 66 71 72Z'), cizgi: 'M27 83Q50 87 73 83M58 23Q68 27 67 35M66 33Q75 39 72 48M71 47Q76 56 67 62M26 45Q29 44 31 46M38 68Q45 60 55 55', oyuk: top(43, 30, 3.6), isik: 'M28 44Q34 38 37 30' },
  B: { govde: TABAN_O + yol(torna([15, 72], [8, 58, 8, 68])) + yol(torna([14, 59], [14, 52, 20, 55.5])) + yol(torna([9, 53], [6, 22, 28, 40])) + yol(torna([6, 23], [0, 7, 11, 11])), cizgi: 'M27 83Q50 87 73 83M37 56Q50 60 63 56M45 22Q50 25 55 22', oyuk: yol('M57 26L63 32L47 49L42 44Z'), isik: 'M39 44Q39 34 45 27' },
  Q: { govde: TABAN_O + yol(torna([17, 72], [8, 49, 8, 64])) + yol(torna([16, 50], [16, 43, 22, 46.500])) + yol('M37 44C22 40 17 27 22 19C27 15 33 20 34 28C35 16 39 11 44 14C47 18 46 25 50 29C54 25 53 18 56 14C61 11 65 16 66 28C67 20 73 15 78 19C83 27 78 40 63 44Z') + top(50, 13, 6), cizgi: 'M27 83Q50 87 73 83M36 47Q50 51 64 47M42 62Q50 65 58 62M26 27Q29 36 40 40M74 27Q71 36 60 40', isik: 'M24 24Q24 33 31 38' },
  K: { govde: TABAN_O + yol(torna([18, 72], [9, 50, 9, 64])) + yol(torna([17, 51], [17, 44, 23, 47.500])) + yol(torna([10, 45], [18, 29, 22, 40], [0, 24, 14, 21])) + haç(3, 6, 4.500), cizgi: 'M27 83Q50 87 73 83M35 48Q50 52 65 48M42 62Q50 65 58 62M36 31Q50 37 64 31', isik: 'M34 29Q33 37 41 42' },
};

function vektor(ad, cizim, t, w) {
  const r = EK_RENK[ad][w], c = cizim[t], cam = ad === 'cam';
  const cizgiler = (d, renk, en, saydam = 1) => `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${en}" stroke-linecap="round" stroke-linejoin="round" opacity="${saydam}"/>`;
  return (r.hale ? `<g fill="${r.hale}" stroke="${r.hale}" stroke-width="8.500" stroke-linejoin="round">${c.govde}</g>` : '')
    + `<g fill="url(#tg-${ad}-${w})"${cam ? ' fill-opacity=".9"' : ''} stroke="${r.kenar}" stroke-width="3.200" stroke-linejoin="round">${c.govde}</g>`
    + cizgiler(c.cizgi, r.detay, cam ? 1.6 : ad === 'oyma' ? 2.2 : 2.6, cam ? .75 : 1)
    + (c.oyuk ? `<g fill="${w === 'w' ? r.kenar : r.hale}">${c.oyuk}</g>` : '')
    + cizgiler(c.isik, '#ffffff', cam ? 4 : 2.4, cam ? (w === 'w' ? .9 : .5) : w === 'w' ? .55 : .3);
}

/* ---------- Piksel: 14 sütunluk kare ızgara; kenar ve hâle dolu karelerden kendiliğinden çıkar ---------- */
export const PIKSEL = {
  P: ['.....####.....', '....######....', '....######....', '....######....', '.....####.....', '...########...', '.....####.....', '.....####.....', '....######....', '...########...', '..##########..', '..##########..'],
  R: ['..##..##..##..', '..##..##..##..', '..##########..', '..##########..', '...########...', '....######....', '....######....', '....######....', '....######....', '...########...', '..##########..', '.############.', '.############.'],
  N: ['.....##.......', '.....###......', '.....#####....', '....#######...', '...##.######..', '..##########..', '.###########..', '.###...######.', '.......######.', '......######..', '.....######...', '....#######...', '...########...', '..##########..', '.############.'],
  B: ['......##......', '.....####.....', '......##......', '.....####.....', '....###.##....', '...###.####...', '...##.#####...', '...########...', '....######....', '.....####.....', '...########...', '.....####.....', '....######....', '...########...', '..##########..', '.############.'],
  Q: ['......##......', '.#....##....#.', '###...##...###', '.##..####..##.', '.##..####..##.', '.###.####.###.', '.############.', '..##########..', '...########...', '....######....', '.....####.....', '.....####.....', '....######....', '...########...', '..##########..', '.############.'],
  K: ['......##......', '......##......', '....######....', '......##......', '......##......', '.###..##..###.', '#####.##.#####', '##############', '##############', '.############.', '..##########..', '...########...', '....######....', '...########...', '..##########..', '.############.', '.############.'],
};
const KARE = 5.2, SOL = 50 - 7 * KARE, DIP = 90;
/** Verilen karelerin yol verisi: yatay dizileri birleştirir */
function kareler(kume, satir) {
  let d = '';
  for (let y = -1; y <= satir; y++) for (let x = -1; x <= 14; x++) {
    if (!kume(x, y) || kume(x - 1, y)) continue;
    let n = 1; while (kume(x + n, y)) n++;
    d += `M${f(SOL + x * KARE)} ${f(DIP - (satir - y) * KARE)}h${f(n * KARE)}v${KARE}h${f(-n * KARE)}z`;
  }
  return d;
}
function piksel(t, w) {
  const r = EK_RENK.piksel[w], harita = PIKSEL[t], h = harita.length, dolu = (x, y) => harita[y]?.[x] === '#';
  const komsu = (x, y) => [-1, 0, 1].some(a => [-1, 0, 1].some(b => dolu(x + a, y + b)));
  const kenar = (x, y) => !dolu(x, y) && komsu(x, y);
  // Sağ ve alt sıradaki kareler gölge, sol üsttekiler ışık: düz leke değil, hacimli görünür
  const golge = (x, y) => dolu(x, y) && (!dolu(x + 1, y) || !dolu(x, y + 1));
  const isik = (x, y) => dolu(x, y) && !golge(x, y) && (!dolu(x - 1, y) || !dolu(x, y - 1));
  const p = (kume, renk, ek = '') => `<path d="${kareler(kume, h)}" fill="${renk}"${ek}/>`;
  const tum = (x, y) => dolu(x, y) || komsu(x, y);
  return (r.hale ? p(tum, r.hale, ` stroke="${r.hale}" stroke-width="3.200"`) : '')
    + p(kenar, r.kenar) + p(dolu, r.dolgu[1]) + p(golge, r.dolgu[2]) + p(isik, r.dolgu[0]);
}

const CIZIM = { turnuva: TURNUVA, cam: CAM, oyma: OYMA };
export const ekTas = (ad, t, w) => (ad === 'piksel' ? piksel(t, w) : vektor(ad, CIZIM[ad], t, w));
export const ekGecisler = () => Object.entries(CIZIM).flatMap(([ad]) => ['w', 'b'].map(w => {
  const [a, b, c] = EK_RENK[ad][w].dolgu;
  return `<linearGradient id="tg-${ad}-${w}" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
})).join('');
