// Glicko-2 (Mark Glickman). Sunucudaki hn.glicko2 ile aynı hesap; bulmaca ve bilgisayar rating'i tarayıcıda bununla yürür.
const OLCEK = 173.7178, TAU = .5, DONEM = 403056e3; // sunucudaki sapma dönemi, ms
export const YENI = { puan: 1500, sapma: 350, oynaklik: .06 };

/** Oyunsuz geçen sürede sapma büyür */
export const sapmaZamanla = (sapma, oynaklik, ms) => Math.min(350, OLCEK * Math.sqrt((sapma / OLCEK) ** 2 + Math.max(0, ms || 0) / DONEM * oynaklik ** 2));

/** o: { puan, sapma, oynaklik }; maclar: [[rakibin puanı, rakibin sapması, sonuç 1 | .5 | 0], …] */
export function glicko2({ puan, sapma, oynaklik }, maclar) {
  const mu = (puan - 1500) / OLCEK, phi = sapma / OLCEK;
  let tersV = 0, toplam = 0;
  for (const [rp, rs, s] of maclar) {
    const g = 1 / Math.sqrt(1 + 3 * (rs / OLCEK) ** 2 / Math.PI ** 2), e = 1 / (1 + Math.exp(-g * (mu - (rp - 1500) / OLCEK)));
    tersV += g * g * e * (1 - e); toplam += g * (s - e);
  }
  const v = 1 / tersV, d2 = (v * toplam) ** 2, a = Math.log(oynaklik ** 2);
  const f = x => { const u = Math.exp(x); return u * (d2 - phi * phi - v - u) / (2 * (phi * phi + v + u) ** 2) - (x - a) / (TAU * TAU); };
  let A = a, B, k = 1;
  if (d2 > phi * phi + v) B = Math.log(d2 - phi * phi - v); else { while (f(a - k * TAU) < 0) k++; B = a - k * TAU; }
  let fa = f(A), fb = f(B);
  for (let i = 0; i < 100 && Math.abs(B - A) > 1e-6 && fa !== fb; i++) {
    const C = A + (A - B) * fa / (fb - fa), fc = f(C);
    if (fc * fb <= 0) { A = B; fa = fb; } else fa /= 2;
    B = C; fb = fc;
  }
  const yeni = Math.exp(A / 2), p = 1 / Math.sqrt(1 / (phi * phi + yeni * yeni) + tersV);
  return { puan: 1500 + OLCEK * (mu + p * p * toplam), sapma: Math.min(350, OLCEK * p), oynaklik: yeni };
}

/** Tarayıcıdaki bir rating kaydını (k: { puan, rd, oyn, son }) tek sonuçla ilerletir ve farkı döndürür */
export function isle(k, rakip, rakipSapma, sonuc, simdi = Date.now()) {
  const oynaklik = k.oyn || .06, y = glicko2({ puan: k.puan, sapma: sapmaZamanla(k.rd, oynaklik, k.son ? simdi - k.son : 0), oynaklik }, [[rakip, rakipSapma, sonuc]]);
  const once = Math.round(k.puan); k.puan = Math.max(100, Math.min(3200, y.puan)); k.rd = Math.max(45, y.sapma); k.oyn = y.oynaklik; k.son = simdi;
  return Math.round(k.puan) - once;
}
/** "1532?" : sapma 110'un üstündeyse rating henüz oturmamıştır */
export const yaz = k => Math.round(k.puan) + (k.rd > 110 ? '?' : '');
