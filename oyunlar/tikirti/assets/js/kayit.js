// Tarayıcıda saklananlar: ses tercihi, alıştırma ve günlerin hamleleri. Yarım kalan gün kaldığı yerden sürer.
const AD = 'tikirti-1', bos = { ses: true, alistirma: false, gunler: {} };
let veri;
try { veri = { ...bos, ...JSON.parse(localStorage.getItem(AD) || '{}') }; } catch { veri = { ...bos }; }
export const D = veri;
export function sakla() { try { localStorage.setItem(AD, JSON.stringify(D)); } catch { /* yer yoksa oyun yine sürer */ } }
/** Gün kaydı: h hamleler (['d', oda] ya da ['k', oda, komşu]), b bitince 1 kazandı / 0 yetişemedi, s geçen saat */
export const gunKaydi = no => D.gunler[no] ||= { h: [] };
export function karne(bugun) {
  const g = Object.entries(D.gunler).filter(([, x]) => x.b !== undefined).map(([no, x]) => ({ no: +no, ...x })), kazanan = new Set(g.filter(x => x.b).map(x => x.no));
  let seri = 0; for (let n = kazanan.has(bugun) ? bugun : bugun - 1; kazanan.has(n); n--) seri++;
  const dagilim = Array(10).fill(0); g.forEach(x => { if (x.b) dagilim[x.s]++; });
  return { oynanan: g.length, kazanilan: kazanan.size, seri, eniyi: kazanan.size ? Math.min(...g.filter(x => x.b).map(x => x.s)) : null, dagilim };
}
