// Tarayıcıda saklananlar: günlerin sonucu ve defterdeki ebrular (resim değil, yalnız damla yerleri).
const AD = 'ebruli-1';
const bos = { ses: true, alistirma: false, gunler: {}, defter: [] };
let veri;
try { veri = { ...bos, ...JSON.parse(localStorage.getItem(AD) || '{}') }; } catch { veri = { ...bos }; }
export const D = veri;
export function sakla() {
  D.defter = D.defter.slice(-150);
  const g = Object.keys(D.gunler).map(Number).sort((a, b) => a - b); while (g.length > 90) delete D.gunler[g.shift()];
  try { localStorage.setItem(AD, JSON.stringify(D)); } catch { /* yer kalmadıysa oyun yine sürer */ }
}
/** Günün üç kâğıdı: { n: kaçıncı su, p: en iyi yıldızlar, t: defterdeki ebrunun kimliği } */
export const gunKaydi = no => D.gunler[no] ||= [{ n: 1 }, { n: 1 }, { n: 1 }];
