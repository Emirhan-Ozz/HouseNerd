// Taş çizimleri. canli (gözlüklü, Nerdy'nin akrabaları), klasik ve harf (WordNerd kareleri) burada; turnuva, cam, oyma, piksel taslar-ek.js'te.
// Her taş 100x100'lük kutuya çizilir, tabanı y=90'dadır. Sayfaya bir kez <symbol> olarak konur, tahtada <use> ile çağrılır;
// göz bebekleri --gx, --gy değişkenlerini, göz kırpma sırası --d değişkenini tahtadan alır.
import { EK_TAKIMLAR, ekTas, ekGecisler } from './taslar-ek.js?v=18';
export const TAKIMLAR = ['canli', 'klasik', ...EK_TAKIMLAR, 'harf'];

const TABAN = '<path d="M25 90H75Q81 90 81 85Q81 78 72 78H28Q19 78 19 85Q19 90 25 90Z"/>';
const BILEZIK = (y, w) => `<rect x="${50 - w}" y="${y}" width="${w * 2}" height="7" rx="3.5"/>`;
const GOVDE = {
  P: `<path d="M41 50C41 62 34 69 30 79H70C66 69 59 62 59 50Z"/>${TABAN}${BILEZIK(46, 16)}<circle cx="50" cy="32" r="16.500"/>`,
  R: `<path d="M35 42L32 79H68L65 42Z"/>${TABAN}<path d="M26 20Q26 17 29 17H37Q39 17 39 19V25H45V19Q45 17 47 17H53Q55 17 55 19V25H61V19Q61 17 63 17H71Q74 17 74 20V36Q74 38 72 39.500L66 44H34L28 39.500Q26 38 26 36Z"/>`,
  N: `<path d="M31 79C29 64 43 59 46 47C40 51 35 52 31 56C27 60 17 57 17 49C17 42 27 36 30 28C31 23 34 19 38 17L39 8Q40 5 43 8L50 15C68 16 80 31 79 54C78.500 66 74 71 72 79Z"/>${TABAN}`,
  B: `<path d="M42 62C41 70 34 74 31 79H69C66 74 59 70 58 62Z"/>${TABAN}<path d="M50 15C65 26 71 37 69 47C68 54 63 58 60 61H40C37 58 32 54 31 47C29 37 35 26 50 15Z"/>${BILEZIK(58, 17)}<circle cx="50" cy="12" r="5.500"/>`,
  Q: `<path d="M29 66C34 71 31 75 28 79H72C69 75 66 71 71 66Z"/>${TABAN}<path d="M27 67L13 33L31 47L33 21L45 42L50 16L55 42L67 21L69 47L87 33L73 67Q50 60 27 67Z"/><circle cx="13" cy="30" r="4.800"/><circle cx="33" cy="18" r="4.800"/><circle cx="50" cy="13" r="4.800"/><circle cx="67" cy="18" r="4.800"/><circle cx="87" cy="30" r="4.800"/>`,
  K: `<path d="M46.500 21V16H41V9.500H46.500V4H53.500V9.500H59V16H53.500V21Z"/><path d="M30 67C33 71 31 75 28 79H72C69 75 67 71 70 67Z"/>${TABAN}<path d="M30 68C11 58 11 33 32 32C38 32 43 35 46 40C40 30 43 20 50 20C57 20 60 30 54 40C57 35 62 32 68 32C89 33 89 58 70 68Q50 61 30 68Z"/>`,
};
/** Işık çizgileri */
const ISIK = {
  P: 'M39 29Q41 21 49 20M40 72Q44 66 45 58', R: 'M31 22V34M39 48L37.500 72', N: 'M44 19Q62 21 69 36M25 47Q32 42 35 33', B: 'M38 46Q36 36 46 26M41 73Q45 70 46 66', Q: 'M20 43L31 62M37 74Q40 71 38 68M36 30L42 50', K: 'M24 53Q20 40 33 38M37 74Q40 72 39 69',
};
/** Taşın kendine özgü iç çizgisi */
const IC = { P: '', R: 'M34 44H66', N: 'M55 17C70 24 73 42 68 62M27 50Q29 49 30 47', B: 'M55 24L46 38', Q: 'M29 72Q50 66 71 72', K: 'M50 42V56M31 72Q50 66 69 72' };
/** Gözler: [x, y, yarıçap] ve ağız */
const GOZ = { P: [[43.5, 31, 7.2], [57, 31, 7.2]], R: [[41.5, 34, 7.6], [58.5, 34, 7.6]], N: [[45, 30, 8.6]], B: [[42, 43, 7.8], [58, 43, 7.8]], Q: [[42, 54, 7], [58, 54, 7]], K: [[39, 50, 8], [61, 50, 8]] };
const AGIZ = { P: [50, 42, 3.4], R: [50, 53, 5], N: [24, 53, 0], B: [50, 54.500, 3.4], Q: [50, 63, 3], K: [50, 60.500, 4] };

const RENK = {
  w: { a: '#fffdf6', b: '#ecdcbc', c: '#cdb68c', cizgi: '#4a3524', isik: '#ffffff', ic: '#a98e64', gozluk: '#2b1d12', yanak: '#ff8d8d' },
  b: { a: '#655c78', b: '#3a3349', c: '#241e31', cizgi: '#120e1a', isik: '#b7abd6', ic: '#8d80ad', gozluk: '#ffcf3d', yanak: '#ff6f91' },
};
const gozler = (t, r) => {
  const [ax, ay, aw] = AGIZ[t], g = GOZ[t];
  const tek = ([x, y, c]) => `<circle cx="${x}" cy="${y}" r="${c}" fill="#fff"/><g class="tg-bak"><circle cx="${x}" cy="${y}" r="${(c * .5).toFixed(1)}" fill="#1b1420"/><circle cx="${x - c * .18}" cy="${y - c * .2}" r="${(c * .17).toFixed(1)}" fill="#fff"/></g><g class="tg-kapak" style="transform-origin:${x}px ${y - c}px"><circle cx="${x}" cy="${y}" r="${c}" fill="${r.b}"/><path d="M${x - c * .6} ${y + 1}Q${x} ${y + c * .6} ${x + c * .6} ${y + 1}" fill="none" stroke="${r.cizgi}" stroke-width="1.800" stroke-linecap="round"/></g><circle cx="${x}" cy="${y}" r="${c}" fill="none" stroke="${r.gozluk}" stroke-width="2.600"/>`;
  const kopru = g.length > 1 ? `<path d="M${g[0][0] + g[0][2]} ${g[0][1]}Q50 ${g[0][1] - 2.500} ${g[1][0] - g[1][2]} ${g[1][1]}" fill="none" stroke="${r.gozluk}" stroke-width="2.600"/>` : `<path d="M53 28L64 25" stroke="${r.gozluk}" stroke-width="2.600" stroke-linecap="round"/>`;
  const agiz = aw ? `<path class="tg-gul" d="M${ax - aw} ${ay}Q${ax} ${ay + aw * 1.1} ${ax + aw} ${ay}" fill="none" stroke="${r === RENK.b ? '#f3ecff' : r.cizgi}" stroke-width="2.200" stroke-linecap="round"/><ellipse class="tg-kork" cx="${ax}" cy="${ay + 1}" rx="${aw * .7}" ry="${aw * .85}" fill="#7a1f35" stroke="${r.cizgi}" stroke-width="1.400"/>` : '';
  return g.map(tek).join('') + kopru + agiz;
};

const klasik = (t, w, canli, tekBasina = false) => {
  const r = RENK[w];
  return `<g fill="${tekBasina ? r.b : `url(#tg-${w})`}" stroke="${r.cizgi}" stroke-width="3.200" stroke-linejoin="round">${GOVDE[t]}</g>`
    + (IC[t] ? `<path d="${IC[t]}" fill="none" stroke="${r.ic}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>` : '')
    + `<path d="${ISIK[t]}" fill="none" stroke="${r.isik}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="${w === 'w' ? .9 : .55}"/>`
    + (canli ? gozler(t, r) : t === 'N' ? `<circle cx="43" cy="31" r="3.400" fill="${r.cizgi}"/><circle cx="42" cy="30" r="1.100" fill="${w === 'w' ? '#fff' : r.isik}"/>` : '');
};
const HARFLER = { tr: { P: 'P', N: 'A', B: 'F', R: 'K', Q: 'V', K: 'Ş' }, en: { P: 'P', N: 'N', B: 'B', R: 'R', Q: 'Q', K: 'K' } };
const kucuk = { P: 46, N: 56, B: 56, R: 56, Q: 60, K: 60 };
const harf = (t, w, dil) => {
  const on = w === 'w' ? '#fffaf0' : '#3b4149', kenar = w === 'w' ? '#cbbd9b' : '#15181d', yazi = w === 'w' ? '#2a2f2b' : '#f6f8f6', serit = { K: '#63c05f', Q: '#f2c14b' }[t];
  const p = t === 'P' ? 9 : 0;
  return `<rect x="${10 + p}" y="${10 + p}" width="${80 - p * 2}" height="${82 - p * 2}" rx="${19 - p / 3}" fill="${kenar}" stroke="${w === 'w' ? '#8d7c58' : '#000'}" stroke-width="1.600"/><rect x="${10 + p}" y="${10 + p}" width="${80 - p * 2}" height="${75 - p * 2}" rx="${18 - p / 3}" fill="${serit || on}"/><rect x="${20 + p}" y="${14 + p}" width="${60 - p * 2}" height="4" rx="2" fill="#fff" opacity="${w === 'w' || serit ? .75 : .22}"/>`
    + (serit ? `<rect x="17" y="21" width="66" height="56" rx="13" fill="${on}"/>` : '')
    + `<text x="50" y="${t === 'P' ? 64 : 69}" text-anchor="middle" font-size="${kucuk[t] - (t === 'P' ? 0 : 2)}" font-weight="850" fill="${yazi}" font-family="Rubik, 'Segoe UI', sans-serif">${HARFLER[dil][t]}</text>`;
};

/** Sayfaya konacak gizli svg: bütün takımların sembolleri */
export function sembolSvg(dil) {
  const gecis = w => `<linearGradient id="tg-${w}" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="${RENK[w].a}"/><stop offset=".55" stop-color="${RENK[w].b}"/><stop offset="1" stop-color="${RENK[w].c}"/></linearGradient>`;
  // Tahtanın koyu kareleri de burada: tek çizim, kareler arasında dikiş kalmaz
  let o = `<defs>${gecis('w')}${gecis('b')}${ekGecisler()}</defs><symbol id="dama" viewBox="0 0 8 8"><path d="${Array.from({ length: 32 }, (_, i) => `M${(i * 2) % 8 + (Math.floor(i / 4) % 2 ? 0 : 1)} ${Math.floor(i / 4)}h1v1h-1z`).join('')}" shape-rendering="crispEdges"/></symbol>`;
  for (const w of ['w', 'b']) for (const t of 'PNBRQK') o += `<symbol id="canli-${w}${t}" viewBox="0 0 100 100">${klasik(t, w, true)}</symbol><symbol id="klasik-${w}${t}" viewBox="0 0 100 100">${klasik(t, w, false)}</symbol><symbol id="harf-${w}${t}" viewBox="0 0 100 100">${harf(t, w, dil)}</symbol>`;
  for (const ad of EK_TAKIMLAR) for (const w of ['w', 'b']) for (const t of 'PNBRQK') o += `<symbol id="${ad}-${w}${t}" viewBox="0 0 100 100">${ekTas(ad, t, w)}</symbol>`;
  return o;
}
let takim = 'canli';
export const takimSec = t => { takim = TAKIMLAR.includes(t) ? t : 'canli'; };
export const takimNe = () => takim;
/** p: 'wK' gibi. Takımı sembol adında taşır; takım değişince tahtalar yeniden çizilir */
export const tasSvg = (p, hangi = takim) => `<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#${hangi}-${p}"/></svg>`;
export const klasikTasSvg = p => `<svg viewBox="0 0 100 100" aria-hidden="true">${klasik(p[1], p[0], false, true)}</svg>`;
export const damaSvg = '<svg class="dama-svg" viewBox="0 0 8 8" aria-hidden="true"><use href="#dama"/></svg>';
/** 'N' -> 'bN', 'p' -> 'bP' */
export const tasKodu = c => (c === c.toUpperCase() ? 'w' : 'b') + c.toUpperCase();
export const tasHarfi = (t, dil) => HARFLER[dil][t];
