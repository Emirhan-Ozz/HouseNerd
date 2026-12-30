// Dalgaların planı. İlk 70 dalganın her biri kütükten yeni bir düşman getirir; her beşinci dalga patrondur. 70'ten sonra "ikinci baskı" başlar: aynı dünyalar, karışık ve daha sert ekipler.
import { TEMALAR, DUSMAN, KUTUK, HUYLAR } from './dusmanlar.js?v=21';
export const rastgele = t => () => { t |= 0; t = t + 0x6D2B79F5 | 0; let s = Math.imul(t ^ t >>> 15, 1 | t); s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s; return ((s ^ s >>> 14) >>> 0) / 4294967296; };
const sec = (l, r) => l[Math.floor(r() * l.length)];
/** Dalganın sayıları: can ve hasar çarpanı. Oyuncu güçlendikçe can ondan biraz hızlı büyür */
export const guc = n => ({ can: 1.25 + (n - 1) * .19 + Math.pow(Math.max(0, n - 5), 1.95) * .034, h: 1.2 + (n - 1) * .055 + Math.pow(Math.max(0, n - 15), 1.5) * .008, hiz: Math.min(1.3, 1 + n * .0035) });
export const dunyaNo = n => Math.floor((n - 1) / 5) % 14, baski = n => Math.floor((n - 1) / 70) + 1;
export const KURAL = {
  ruzgar: { ad: ['Ters rüzgâr', 'Crosswind'], ac: ['Rüzgâr seni sürükler.', 'The wind drags you along.'], ek: 1 }, yagmur: { ad: ['Mürekkep yağmuru', 'Ink rain'], ac: ['Gökten mürekkep damlar. Gölgelere dikkat.', 'Ink falls from above. Mind the shadows.'], ek: .9 }, kaygan: { ad: ['Kaygan sayfa', 'Slippery page'], ac: ['Zemin kayıyor.', 'The floor slides.'], ek: 1 }, telasli: { ad: ['Telaşlı sayfa', 'Rushed page'], ac: ['Düşmanlar daha hızlı, canları daha az.', 'Enemies are faster but frailer.'], ek: 1 },
  dev: { ad: ['Büyük punto', 'Large print'], ac: ['Az ama kocaman düşman.', 'Fewer enemies, but huge.'], ek: .55 }, kalabalik: { ad: ['Kalabalık kare', 'Crowded panel'], ac: ['Çok ama çelimsiz düşman.', 'Many enemies, all flimsy.'], ek: 1.5 }, karanlik: { ad: ['Işıklar gitti', 'Lights out'], ac: ['Yalnız çevreni görürsün.', 'You only see what is near.'], ek: .9 }, seckin: { ad: ['Seçkin baskı', 'Deluxe edition'], ac: ['Herkes özel. Maalesef.', 'Everyone is special. Unfortunately.'], ek: .6 },
};
const KURALLAR = Object.keys(KURAL);
/** Kolonların yerleşimi: arenanın içindeki engeller */
const DIZ = [[], [[-6, -2, 1.1], [6, -2, 1.1]], [[0, -2.5, 1.3]], [[-7, -4, 1], [7, -4, 1], [-7, 4, 1], [7, 4, 1]], [[-5, 1, 1.2], [5, -3, 1.2]], [[-4, -4, .9], [0, -5, .9], [4, -4, .9]], [[-8, 0, 1.2], [8, 0, 1.2], [0, -4.5, 1]], [[-3.5, 0, 1], [3.5, 0, 1]], [[-6, 3, 1], [-2, -4, 1], [4, -3, 1], [7, 3, 1]]];
/** Bir dalgayı kurar. Aynı n ve tohum hep aynı dalgayı verir */
export function dalgaKur(n, tohum = 1) {
  const r = rastgele(tohum * 7919 + n * 104729), dn = dunyaNo(n), tur = baski(n), d = TEMALAR[dn], ic = (n - 1) % 5, patron = ic === 4, baslar = KUTUK.slice(dn * 5, dn * 5 + 4), yeni = tur === 1 && !patron ? baslar[ic] : null; // dunyanın düşmanları sırayla açılır
  if (patron) return { n, d, tur, yeni: tur === 1 ? KUTUK[dn * 5 + 4] : null, patron: KUTUK[dn * 5 + 4], ikinci: tur > 1 ? KUTUK[(dn * 5 + 4 + 5 * (1 + Math.floor(r() * 12))) % 70] : null, gruplar: [], kural: null, kolon: DIZ[dn % 3 === 1 ? 1 : 0] };
  const acik = tur === 1 ? baslar.slice(0, ic + 1) : baslar, eski = KUTUK.slice(0, tur > 1 ? 70 : dn * 5).filter(k => !DUSMAN[k].patron), kural = n > 6 && (tur > 1 || ic === 3 || (n > 20 && ic === 1)) ? KURALLAR[Math.floor(r() * KURALLAR.length)] : null;
  let butce = (5.4 + n * .55 + Math.min(4, n * .16)) * (kural ? KURAL[kural].ek : 1); const havuz = [yeni || sec(baslar, r)]; for (const k of acik) if (!havuz.includes(k) && r() < .7) havuz.push(k); if (eski.length && (tur > 1 || r() < .75)) havuz.push(sec(eski, r)); if (tur > 1 || (n > 25 && r() < .5)) havuz.push(sec(eski, r));
  // her havuz en çok iki "duran" ve bir şifacı taşır
  const sinir = { tot: 2, iyi: 1, cag: 2, isin: 3 }, say = {}, hepsi = []; const koy = k => { const t = DUSMAN[k].tip; if (sinir[t] && (say[t] || 0) >= sinir[t]) return false; say[t] = (say[t] || 0) + 1; hepsi.push(k); butce -= DUSMAN[k].bed; return true; };
  if (yeni) { const adet = Math.max(1, Math.min(5, Math.round(butce * .5 / DUSMAN[yeni].bed))); for (let i = 0; i < adet; i++) koy(yeni); } let z = 0; while (butce > .6 && z++ < 60 && hepsi.length < 34) { const k = sec(havuz, r); if (DUSMAN[k].bed <= butce + .6) koy(k); else if (z > 30) break; }
  const gs = Math.max(2, Math.min(5, Math.round(hepsi.length / 4.2))), gruplar = Array.from({ length: gs }, () => []); hepsi.forEach((k, i) => gruplar[yeni && i === 0 ? 0 : i % gs].push([k, null]));
  // seçkinler
  const se = kural === 'seckin' ? hepsi.length : n < 8 ? 0 : Math.min(6, Math.floor((n - 4) / 7) + (r() < .4 ? 1 : 0)); const duz = gruplar.flat(); for (let i = 0; i < se && duz.length; i++) { const q = duz.splice(Math.floor(r() * duz.length), 1)[0]; q[1] = sec(HUYLAR, r); }
  if (kural === 'dev') gruplar.flat().forEach(q => { q[1] = 'dev'; });
  return { n, d, tur, yeni, patron: null, gruplar, kural, kolon: DIZ[n < 3 ? 0 : Math.floor(r() * DIZ.length)] };
}
