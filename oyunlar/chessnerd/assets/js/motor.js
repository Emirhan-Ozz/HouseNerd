// ChessNerd'ün satranç motoru: değerlendirme, arama ve 8 rakip seviyesi. Ekranla işi yok; işçide, testte ve bulmaca üretiminde aynı dosya çalışır.
//
// Arama: yinelemeli derinleşme, alfa-beta (PVS), konum tablosu, boş hamle, geç hamle indirimi, durgunluk araması.
// Puanlar yüzde piyondur (100 = bir piyon) ve sırası gelen açısındandır; MAT - n, n yarım hamlede mat demektir.
import { Konum, P, N, B, R, Q, K, nereden, nereye, alinan, terfi, ozel, uci } from './satranc.js?v=24';

export const MAT = 30000, SINIR = MAT - 500;
export const matMi = s => Math.abs(s) > SINIR;
/** Kaç hamlede mat (kaybeden için eksi) */
export const matHamle = s => (s > 0 ? Math.ceil((MAT - s) / 2) : -Math.ceil((MAT + s) / 2));

/* ---------- değerlendirme tabloları: PeSTO (Ronald Friederich), beyaz gözünden, a8 ilk eleman ---------- */

const MGD = [0, 82, 337, 365, 477, 1025, 0], EGD = [0, 94, 281, 297, 512, 936, 0], EVRE = [0, 0, 1, 1, 2, 4, 0];
const TABLO = {
  mg: [null,
    [0, 0, 0, 0, 0, 0, 0, 0, 98, 134, 61, 95, 68, 126, 34, -11, -6, 7, 26, 31, 65, 56, 25, -20, -14, 13, 6, 21, 23, 12, 17, -23, -27, -2, -5, 12, 17, 6, 10, -25, -26, -4, -4, -10, 3, 3, 33, -12, -35, -1, -20, -23, -15, 24, 38, -22, 0, 0, 0, 0, 0, 0, 0, 0],
    [-167, -89, -34, -49, 61, -97, -15, -107, -73, -41, 72, 36, 23, 62, 7, -17, -47, 60, 37, 65, 84, 129, 73, 44, -9, 17, 19, 53, 37, 69, 18, 22, -13, 4, 16, 13, 28, 19, 21, -8, -23, -9, 12, 10, 19, 17, 25, -16, -29, -53, -12, -3, -1, 18, -14, -19, -105, -21, -58, -33, -17, -28, -19, -23],
    [-29, 4, -82, -37, -25, -42, 7, -8, -26, 16, -18, -13, 30, 59, 18, -47, -16, 37, 43, 40, 35, 50, 37, -2, -4, 5, 19, 50, 37, 37, 7, -2, -6, 13, 13, 26, 34, 12, 10, 4, 0, 15, 15, 15, 14, 27, 18, 10, 4, 15, 16, 0, 7, 21, 33, 1, -33, -3, -14, -21, -13, -12, -39, -21],
    [32, 42, 32, 51, 63, 9, 31, 43, 27, 32, 58, 62, 80, 67, 26, 44, -5, 19, 26, 36, 17, 45, 61, 16, -24, -11, 7, 26, 24, 35, -8, -20, -36, -26, -12, -1, 9, -7, 6, -23, -45, -25, -16, -17, 3, 0, -5, -33, -44, -16, -20, -9, -1, 11, -6, -71, -19, -13, 1, 17, 16, 7, -37, -26],
    [-28, 0, 29, 12, 59, 44, 43, 45, -24, -39, -5, 1, -16, 57, 28, 54, -13, -17, 7, 8, 29, 56, 47, 57, -27, -27, -16, -16, -1, 17, -2, 1, -9, -26, -9, -10, -2, -4, 3, -3, -14, 2, -11, -2, -5, 2, 14, 5, -35, -8, 11, 2, 8, 15, -3, 1, -1, -18, -9, 10, -15, -25, -31, -50],
    [-65, 23, 16, -15, -56, -34, 2, 13, 29, -1, -20, -7, -8, -4, -38, -29, -9, 24, 2, -16, -20, 6, 22, -22, -17, -20, -12, -27, -30, -25, -14, -36, -49, -1, -27, -39, -46, -44, -33, -51, -14, -14, -22, -46, -44, -30, -15, -27, 1, 7, -8, -64, -43, -16, 9, 8, -15, 36, 12, -54, 8, -28, 24, 14]],
  eg: [null,
    [0, 0, 0, 0, 0, 0, 0, 0, 178, 173, 158, 134, 147, 132, 165, 187, 94, 100, 85, 67, 56, 53, 82, 84, 32, 24, 13, 5, -2, 4, 17, 17, 13, 9, -3, -7, -7, -8, 3, -1, 4, 7, -6, 1, 0, -5, -1, -8, 13, 8, 8, 10, 13, 0, 2, -7, 0, 0, 0, 0, 0, 0, 0, 0],
    [-58, -38, -13, -28, -31, -27, -63, -99, -25, -8, -25, -2, -9, -25, -24, -52, -24, -20, 10, 9, -1, -9, -19, -41, -17, 3, 22, 22, 22, 11, 8, -18, -18, -6, 16, 25, 16, 17, 4, -18, -23, -3, -1, 15, 10, -3, -20, -22, -42, -20, -10, -5, -2, -20, -23, -44, -29, -51, -23, -15, -22, -18, -50, -64],
    [-14, -21, -11, -8, -7, -9, -17, -24, -8, -4, 7, -12, -3, -13, -4, -14, 2, -8, 0, -1, -2, 6, 0, 4, -3, 9, 12, 9, 14, 10, 3, 2, -6, 3, 13, 19, 7, 10, -3, -9, -12, -3, 8, 10, 13, 3, -7, -15, -14, -18, -7, -1, 4, -9, -15, -27, -23, -9, -23, -5, -9, -16, -5, -17],
    [13, 10, 18, 15, 12, 12, 8, 5, 11, 13, 13, 11, -3, 3, 8, 3, 7, 7, 7, 5, 4, -3, -5, -3, 4, 3, 13, 1, 2, 1, -1, 2, 3, 5, 8, 4, -5, -6, -8, -11, -4, 0, -5, -1, -7, -12, -8, -16, -6, -6, 0, 2, -9, -9, -11, -3, -9, 2, 3, -1, -5, -13, 4, -20],
    [-9, 22, 22, 27, 27, 19, 10, 20, -17, 20, 32, 41, 58, 25, 30, 0, -20, 6, 9, 49, 47, 35, 19, 9, 3, 22, 24, 45, 57, 40, 57, 36, -18, 28, 19, 47, 31, 34, 39, 23, -16, -27, 15, 6, 9, 17, 10, 5, -22, -23, -30, -16, -16, -23, -36, -32, -33, -28, -22, -43, -5, -32, -20, -41],
    [-74, -35, -18, -18, -11, 15, 4, -17, -12, 17, 14, 17, 17, 38, 23, 11, 10, 17, 23, 15, 20, 45, 44, 13, -8, 22, 24, 27, 26, 33, 26, 3, -18, -4, 21, 24, 27, 23, 9, -11, -19, -3, 11, 21, 23, 16, 7, -9, -27, -11, 4, 13, 14, 4, -5, -17, -53, -34, -21, -11, -28, -14, -24, -43]],
};
const MG = new Int16Array(16 * 128), EG = new Int16Array(16 * 128), KARE = new Uint8Array(64);
for (let i = 0; i < 64; i++) KARE[i] = (i >> 3) * 16 + (i & 7);
for (let p = 1; p <= 6; p++) for (let i = 0; i < 64; i++) {
  const s = KARE[i], y = i >> 3, x = i & 7, beyaz = (7 - y) * 8 + x, siyah = y * 8 + x;
  MG[p * 128 + s] = MGD[p] + TABLO.mg[p][beyaz]; EG[p * 128 + s] = EGD[p] + TABLO.eg[p][beyaz];
  MG[(p + 8) * 128 + s] = MGD[p] + TABLO.mg[p][siyah]; EG[(p + 8) * 128 + s] = EGD[p] + TABLO.eg[p][siyah];
}
const YON = [null, null, [33, 31, 18, 14, -33, -31, -18, -14], [15, 17, -15, -17], [1, 16, -1, -16], [1, 15, 16, 17, -1, -15, -16, -17]];
const HAREKET_MG = [0, 0, 4, 5, 2, 1], HAREKET_EG = [0, 0, 3, 4, 4, 2], HAREKET_ORTA = [0, 0, 4, 6, 7, 13], SAHA = [0, 0, 20, 20, 32, 60];
const GECER_MG = [0, 0, 4, 8, 22, 48, 90, 0], GECER_EG = [0, 8, 14, 28, 52, 92, 150, 0];
export const DEGER = [0, 100, 320, 330, 500, 950, 20000];

const pa = new Int8Array(20), pb = new Int8Array(20), sayi = new Int8Array(20);
const uzak = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 4) - (b >> 4)));

/** Durağan değerlendirme, sırası gelen açısından */
export function degerlendir(k) {
  const t = k.t;
  let mg = 0, eg = 0, evre = 0, malzeme0 = 0, malzeme1 = 0, piyon0 = 0, piyon1 = 0, fil0 = 0, fil1 = 0, bas0 = 0, bas1 = 0, kac0 = 0, kac1 = 0;
  // pa: beyazın o sütundaki en geri piyonu, pb: siyahın en geri piyonu; sayi: sütundaki piyon sayısı (siyah + 10)
  pa.fill(9); pb.fill(-1); sayi.fill(0);
  for (let i = 8; i < 56; i++) { const p = t[KARE[i]]; if (p === P) { const x = (i & 7) + 1, y = i >> 3; if (y < pa[x]) pa[x] = y; sayi[x]++; piyon0++; } else if (p === 9) { const x = (i & 7) + 1, y = i >> 3; if (y > pb[x]) pb[x] = y; sayi[x + 10]++; piyon1++; } }
  const s0 = k.sah[0], s1 = k.sah[1];
  for (let i = 0; i < 64; i++) {
    const s = KARE[i], p = t[s];
    if (!p) continue;
    const siyah = p >> 3, tur = p & 7, x = (i & 7) + 1, y = i >> 3;
    let m = MG[p * 128 + s], e = EG[p * 128 + s];
    if (tur === P) {
      if (siyah) {
        if (pa[x - 1] >= y && pa[x] > y && pa[x + 1] >= y) { m += GECER_MG[7 - y]; e += GECER_EG[7 - y] + (uzak(s0, s - 16) - uzak(s1, s - 16)) * 5 * (y < 4 ? 1 : 0); if (t[s - 16]) e -= 14; }
        if (sayi[x + 10] > 1) { m -= 8; e -= 14; }
        if (!sayi[x + 9] && !sayi[x + 11]) { m -= 12; e -= 12; }
      } else {
        if (pb[x - 1] <= y && pb[x] < y && pb[x + 1] <= y) { m += GECER_MG[y]; e += GECER_EG[y] + (uzak(s1, s + 16) - uzak(s0, s + 16)) * 5 * (y > 3 ? 1 : 0); if (t[s + 16]) e -= 14; }
        if (sayi[x] > 1) { m -= 8; e -= 14; }
        if (!sayi[x - 1] && !sayi[x + 1]) { m -= 12; e -= 12; }
      }
    } else if (tur !== K) {
      evre += EVRE[tur];
      if (siyah) malzeme1 += DEGER[tur]; else malzeme0 += DEGER[tur];
      const yon = YON[tur], kayar = tur !== N, hedef = siyah ? s0 : s1, c = p & 8;
      let n = 0, v = 0;
      for (let j = 0; j < yon.length; j++) {
        const d = yon[j]; let a = s + d;
        while (!(a & 0x88)) {
          const q = t[a];
          if (!q || (q & 8) !== c) { n++; const f = a - hedef; if (f <= 17 && f >= -17 && (f === 0 || f === 1 || f === -1 || f >= 15 || f <= -15)) v++; }
          if (q || !kayar) break;
          a += d;
        }
      }
      m += (n - HAREKET_ORTA[tur]) * HAREKET_MG[tur]; e += (n - HAREKET_ORTA[tur]) * HAREKET_EG[tur];
      if (v) { if (siyah) { bas0 += SAHA[tur] + v * 6; kac0++; } else { bas1 += SAHA[tur] + v * 6; kac1++; } }
      if (tur === B) { if (siyah) fil1++; else fil0++; }
      else if (tur === R) {
        const kendi = sayi[siyah ? x + 10 : x], onun = sayi[siyah ? x : x + 10];
        if (!kendi) { m += onun ? 12 : 26; e += 8; }
        if (y === (siyah ? 1 : 6)) { m += 12; e += 18; }
      }
    } else {
      // Şahın önündeki piyon kalkanı
      const onde = siyah ? -16 : 16, piyon = P + (p & 8);
      let kalkan = 0;
      for (let d = -1; d <= 1; d++) { const a = s + onde + d; if (a & 0x88) continue; if (t[a] === piyon) kalkan += 12; else if (!(a + onde & 0x88) && t[a + onde] === piyon) kalkan += 6; if (!sayi[(siyah ? 10 : 0) + (a & 7) + 1]) kalkan -= 12; }
      m += kalkan;
    }
    if (siyah) { mg -= m; eg -= e; } else { mg += m; eg += e; }
  }
  if (fil0 > 1) { mg += 26; eg += 46; }
  if (fil1 > 1) { mg -= 26; eg -= 46; }
  // Birden çok taş aynı şaha bakıyorsa saldırı katlanır
  if (kac0 > 1) mg -= (bas0 * Math.min(kac0, 5)) >> 2;
  if (kac1 > 1) mg += (bas1 * Math.min(kac1, 5)) >> 2;
  if (evre > 24) evre = 24;
  let puan = (mg * evre + eg * (24 - evre)) / 24;
  // Rakipte yalnız şah kaldıysa onu kenara sür, kendi şahını yaklaştır
  if (!malzeme1 && !piyon1 && malzeme0 >= 500) puan += 40 * kenar(s1) + 12 * (7 - uzak(s0, s1));
  else if (!malzeme0 && !piyon0 && malzeme1 >= 500) puan -= 40 * kenar(s0) + 12 * (7 - uzak(s0, s1));
  // Piyonu kalmayan taraf küçük üstünlükle kazanamaz
  if (puan > 0 ? !piyon0 && malzeme0 - malzeme1 < 400 : !piyon1 && malzeme1 - malzeme0 < 400) puan /= 8;
  puan = Math.round(k.sira ? -puan : puan) + 12;
  return puan;
}
const kenar = s => { const x = s & 7, y = s >> 4; return Math.max(3 - x, x - 4, 0) + Math.max(3 - y, y - 4, 0); };

/* ---------- arama ---------- */

const DERIN = 64, LMR = Array.from({ length: 64 }, (_, d) => Int8Array.from({ length: 128 }, (_, n) => (d < 3 || n < 3 ? 0 : Math.floor(.6 + Math.log(d) * Math.log(n) / 2.1))));
class Dur extends Error { }
const DUR = new Dur();

export class Motor {
  constructor(bit = 19) {
    const n = 1 << bit;
    this.maske = n - 1;
    this.tA = new Int32Array(n); this.tM = new Int32Array(n); this.tP = new Int16Array(n); this.tD = new Int8Array(n); this.tB = new Uint8Array(n);
    this.liste = Array.from({ length: DERIN + 40 }, () => []); this.puan = Array.from({ length: DERIN + 40 }, () => new Int32Array(256));
    this.katil = new Int32Array((DERIN + 40) * 2); this.gecmis = new Int32Array(16 * 128);
    this.pv = Array.from({ length: DERIN + 41 }, () => []);
  }
  temizle() { this.tA.fill(0); this.tM.fill(0); this.tD.fill(0); this.tB.fill(0); this.gecmis.fill(0); this.katil.fill(0); }

  /**
   * @param {Konum} k  değişmeden geri verilir
   * @param {{derinlik?: number, sure?: number, dugum?: number, coklu?: number, bilgi?: (sonuc) => void, yalniz?: number[]}} o
   * @returns {{derinlik: number, dugum: number, yollar: {puan: number, pv: number[]}[]}}
   */
  ara(k, { derinlik = DERIN - 1, sure = Infinity, dugum = Infinity, coklu = 1, bilgi, yalniz } = {}) {
    this.k = k; this.n = 0; this.nMax = dugum; this.bitis = performance.now() + sure; this.katil.fill(0);
    for (let i = 0; i < this.gecmis.length; i++) this.gecmis[i] >>= 3;
    let kok = k.hamleler(); if (yalniz) kok = kok.filter(m => yalniz.includes(m));
    const o = { derinlik: 0, dugum: 0, yollar: [] };
    if (!kok.length) return o;
    coklu = Math.min(coklu, kok.length);
    const boy = k.yigin.length;
    try {
      for (let d = 1; d <= derinlik; d++) {
        const yollar = [], disarda = new Set();
        for (let c = 0; c < coklu; c++) {
          const onceki = o.yollar[c];
          let a = -MAT, b = MAT, pencere = 30;
          if (d > 4 && onceki && !matMi(onceki.puan)) { a = onceki.puan - pencere; b = onceki.puan + pencere; }
          for (;;) {
            const v = this.kokAra(kok, disarda, d, a, b, onceki ? onceki.pv[0] : 0);
            if (v <= a && a > -MAT) { pencere *= 4; a = pencere > 600 ? -MAT : v - pencere; continue; }
            if (v >= b && b < MAT) { pencere *= 4; b = pencere > 600 ? MAT : v + pencere; continue; }
            yollar.push({ puan: v, pv: this.pv[0].slice() }); disarda.add(this.pv[0][0]);
            break;
          }
        }
        yollar.sort((x, y) => y.puan - x.puan);
        o.derinlik = d; o.dugum = this.n; o.yollar = yollar;
        if (bilgi) bilgi(o);
        if (kok.length === 1 && !yalniz && coklu === 1 && d > 5 && sure < Infinity) break;
        if (matMi(yollar[0].puan) && MAT - Math.abs(yollar[0].puan) <= d && coklu === 1) break;
        if (performance.now() > this.bitis - sure * .45 && sure < Infinity) break; // yarım kalacak derinliğe başlama
      }
    } catch (e) { if (e !== DUR) throw e; while (k.yigin.length > boy) this.geriAl(); }
    if (!o.yollar.length) o.yollar = [{ puan: 0, pv: [kok[0]] }];
    o.dugum = this.n;
    return o;
  }

  /** Bütün hamlelerin tam puanı: [[hamle, puan], ...] */
  hepsi(k, d) {
    this.k = k; this.n = 0; this.nMax = Infinity; this.bitis = Infinity; this.katil.fill(0);
    return k.hamleler().map(m => { k.yap(m); const v = -this.git(d - 1, -MAT, MAT, 1, true); k.geri(); return [m, v]; });
  }

  kokAra(kok, disarda, d, a, b, ilk) {
    const k = this.k; let en = -MAT, n = 0;
    const sirali = kok.filter(m => !disarda.has(m)).map(m => [m, m === ilk ? 1e9 : alinan(m) ? DEGER[alinan(m) & 7] * 10 - DEGER[k.t[nereden(m)] & 7] + 5000 : this.gecmis[k.t[nereden(m)] * 128 + nereye(m)] / 64]).sort((x, y) => y[1] - x[1]);
    this.pv[0].length = 0;
    for (const [m] of sirali) {
      k.yap(m);
      let v;
      if (!n) v = -this.git(d - 1, -b, -a, 1, true);
      else { v = -this.git(d - 1, -a - 1, -a, 1, true); if (v > a && v < b) v = -this.git(d - 1, -b, -a, 1, true); }
      k.geri(); n++;
      if (v > en) { en = v; if (v > a || n === 1) { this.pv[0].length = 0; this.pv[0].push(m, ...this.pv[1]); } if (v > a) a = v; if (a >= b) break; }
    }
    return en;
  }

  bosHamle() {
    const k = this.k; k.yigin.push(0, k.rok, k.ep, k.yari, k.h1, k.h2);
    if (k.ep >= 0) { const y = k.ep; k.ep = -1; const o = EP(y); k.h1 ^= o[0]; k.h2 ^= o[1]; }
    k.h1 ^= TERS[0]; k.h2 ^= TERS[1]; k.sira ^= 1; k.yari = 0;
  }
  geriAl() {
    const k = this.k, y = k.yigin;
    if (y[y.length - 6]) return k.geri();
    k.h2 = y.pop(); k.h1 = y.pop(); k.yari = y.pop(); k.ep = y.pop(); k.rok = y.pop(); y.pop(); k.sira ^= 1;
  }

  git(d, a, b, kat, bosOlur) {
    const k = this.k, pv = this.pv[kat];
    pv.length = 0;
    if ((++this.n & 1023) === 0 && (performance.now() > this.bitis || this.n > this.nMax)) throw DUR;
    if (k.yari >= 100 || k.yari > 3 && k.tekrar() > 1) return 0;
    // Daha kısa bir mat zaten bulunduysa bu dal gereksiz
    if (a < -MAT + kat) a = -MAT + kat; if (b > MAT - kat - 1) b = MAT - kat - 1; if (a >= b) return a;
    const sahta = k.saldiri(k.sah[k.sira], k.sira ^ 1);
    if (sahta) d++;
    if (d <= 0) return this.durgun(a, b, kat);
    if (kat >= DERIN) return degerlendir(k);

    const y = k.h1 & this.maske, dar = b - a === 1;
    let ilk = 0;
    if (this.tA[y] === k.h2 && this.tB[y]) {
      ilk = this.tM[y];
      if (this.tD[y] >= d && dar) {
        let v = this.tP[y]; if (v > SINIR) v -= kat; else if (v < -SINIR) v += kat;
        const f = this.tB[y];
        if (f === 1 || f === 2 && v >= b || f === 3 && v <= a) return v;
      }
    }
    const dur = sahta ? 0 : degerlendir(k);
    if (dar && !sahta && !matMi(b)) {
      if (d < 7 && dur - 85 * d >= b) return dur;
      if (bosOlur && d >= 3 && dur >= b && this.tasVar()) {
        this.bosHamle(); const v = -this.git(d - 3 - (d >> 2), -b, -b + 1, kat + 1, false); this.geriAl(); pv.length = 0;
        if (v >= b) return matMi(v) ? b : v;
      }
    }
    if (!ilk && d > 5) d--;

    const l = k.uret(this.liste[kat]), pu = this.puan[kat], w = k.sira;
    this.puanla(l, pu, ilk, kat);
    let en = -MAT, enM = 0, n = 0; const a0 = a;
    for (let i = 0; i < l.length; i++) {
      const m = this.sec(l, pu, i), sakin = !alinan(m) && !terfi(m);
      if (dar && sakin && n && !sahta && !matMi(en) && (d <= 3 && n > 4 + d * d * 2 || d <= 5 && dur + 110 + 90 * d <= a)) { continue; }
      if (!k.yap(m)) continue;
      n++;
      let v;
      if (n === 1) v = -this.git(d - 1, -b, -a, kat + 1, true);
      else {
        let r = 0;
        if (sakin && !sahta && d > 2) { r = LMR[Math.min(d, 63)][Math.min(n, 127)]; if (!dar && r) r--; if (m === this.katil[kat * 2] && r) r--; if (r > d - 2) r = d - 2; }
        v = -this.git(d - 1 - r, -a - 1, -a, kat + 1, true);
        if (v > a && r) v = -this.git(d - 1, -a - 1, -a, kat + 1, true);
        if (v > a && v < b) v = -this.git(d - 1, -b, -a, kat + 1, true);
      }
      k.geri();
      if (v > en) {
        en = v; enM = m;
        if (v > a) {
          a = v; pv.length = 0; pv.push(m); const alt = this.pv[kat + 1]; for (let j = 0; j < alt.length; j++) pv.push(alt[j]);
          if (a >= b) {
            if (sakin) { if (this.katil[kat * 2] !== m) { this.katil[kat * 2 + 1] = this.katil[kat * 2]; this.katil[kat * 2] = m; } const g = k.t[nereden(m)] * 128 + nereye(m); this.gecmis[g] += d * d; if (this.gecmis[g] > 1e6) for (let j = 0; j < this.gecmis.length; j++) this.gecmis[j] >>= 1; }
            break;
          }
        }
      }
    }
    if (!n) return sahta ? -MAT + kat : 0;
    this.tA[y] = k.h2; this.tM[y] = enM; this.tD[y] = d; this.tP[y] = en > SINIR ? en + kat : en < -SINIR ? en - kat : en; this.tB[y] = en >= b ? 2 : en > a0 ? 1 : 3;
    return en;
  }

  /** Alışlar bitene kadar bak; yarım kalan değiş tokuşa puan verilmez */
  durgun(a, b, kat) {
    const k = this.k;
    if ((++this.n & 1023) === 0 && (performance.now() > this.bitis || this.n > this.nMax)) throw DUR;
    this.pv[kat].length = 0;
    const dur = degerlendir(k);
    if (dur >= b || kat >= DERIN + 36) return dur;
    if (dur > a) a = dur;
    const l = k.uret(this.liste[kat], true), pu = this.puan[kat];
    this.puanla(l, pu, 0, kat);
    let en = dur;
    for (let i = 0; i < l.length; i++) {
      const m = this.sec(l, pu, i), al = DEGER[alinan(m) & 7];
      if (dur + al + (terfi(m) ? 800 : 0) + 180 < a) continue;
      if (al < DEGER[k.t[nereden(m)] & 7] && !terfi(m) && this.takas(m) < 0) continue;
      if (!k.yap(m)) continue;
      const v = -this.durgun(-b, -a, kat + 1);
      k.geri();
      if (v > en) { en = v; if (v > a) { a = v; if (a >= b) break; } }
    }
    return en;
  }

  /** Bir karedeki değiş tokuşun sonucu (yüzde piyon) */
  takas(m) {
    const k = this.k, t = k.t, b = nereye(m), geri = [];
    let a = nereden(m), renk = k.sira, deger = DEGER[t[a] & 7]; const kazanc = [DEGER[alinan(m) & 7]];
    for (;;) {
      geri.push(a, t[a]); t[a] = 0; renk ^= 1;
      a = this.enUcuz(b, renk); if (a < 0) break;
      kazanc.push(deger - kazanc[kazanc.length - 1]); deger = DEGER[t[a] & 7];
      if (geri.length > 40) break;
    }
    for (let i = geri.length - 2; i >= 0; i -= 2) t[geri[i]] = geri[i + 1];
    for (let i = kazanc.length - 1; i > 0; i--) kazanc[i - 1] = -Math.max(-kazanc[i - 1], kazanc[i]);
    return kazanc[0];
  }
  enUcuz(b, renk) {
    const t = this.k.t, c = renk << 3, py = renk ? 16 : -16;
    for (const x of [b + py - 1, b + py + 1]) if (!(x & 0x88) && t[x] === P + c) return x;
    for (const d of YON[N]) if (!(b + d & 0x88) && t[b + d] === N + c) return b + d;
    let fil = -1, kale = -1, vezir = -1, sah = -1;
    for (let i = 0; i < 8; i++) {
      const d = YON[Q][i], capraz = i & 1; let x = b + d, u = 0;
      while (!(x & 0x88)) { const p = t[x]; if (p) { if ((p & 8) === c) { const r = p & 7; if (r === Q) vezir = x; else if (capraz && r === B) fil = x; else if (!capraz && r === R) kale = x; else if (r === K && !u) sah = x; } break; } x += d; u++; }
    }
    return fil >= 0 ? fil : kale >= 0 ? kale : vezir >= 0 ? vezir : sah;
  }

  tasVar() { const t = this.k.t, c = this.k.sira << 3; for (let i = 0; i < 64; i++) { const p = t[KARE[i]]; if (p && (p & 8) === c && (p & 7) > P && (p & 7) < K) return true; } return false; }
  puanla(l, pu, ilk, kat) {
    const t = this.k.t, k0 = this.katil[kat * 2], k1 = this.katil[kat * 2 + 1];
    for (let i = 0; i < l.length; i++) {
      const m = l[i], al = alinan(m), p = t[m & 127];
      pu[i] = m === ilk ? 1e9 : al ? 2e6 + DEGER[al & 7] * 16 - DEGER[p & 7] + (terfi(m) << 12) : terfi(m) === Q ? 3e6 : m === k0 ? 1.5e6 : m === k1 ? 1.4e6 : this.gecmis[p * 128 + nereye(m)];
    }
  }
  sec(l, pu, i) { let e = i; for (let j = i + 1; j < l.length; j++) if (pu[j] > pu[e]) e = j; if (e !== i) { const m = l[i], p = pu[i]; l[i] = l[e]; pu[i] = pu[e]; l[e] = m; pu[e] = p; } return l[i]; }
}

// Boş hamlenin hash'i: sıra ve geçerken alma sayıları Konum'dan çıkarılır, orada ikinci kez tutulmaz
const farkBul = (f, g) => { const x = new Konum(f), y = new Konum(g); return [x.h1 ^ y.h1, x.h2 ^ y.h2]; };
const TERS = farkBul('4k3/8/8/8/8/8/8/4K3 w - - 0 1', '4k3/8/8/8/8/8/8/4K3 b - - 0 1');
const EPT = Array.from({ length: 8 }, (_, x) => { const bos = n => (n ? String(n) : ''), yan = x ? x - 1 : 1, a = Math.min(x, yan), sat = `${bos(a)}${x < yan ? 'pP' : 'Pp'}${bos(6 - a)}`; const f = `4k3/8/8/${sat}/8/8/8/4K3 w - `; return farkBul(f + 'abcdefgh'[x] + '6 0 1', f + '- 0 1'); });
const EP = s => EPT[s & 7];

/* ---------- rakip seviyeleri ---------- */

// Düşük seviyeler bütün hamleleri sığ hesaplar ve puanlara "dalgınlık" ekler; yükseklerin yalnızca hesabı derindir.
// dugum sınırlı seviyeler her bilgisayarda aynı güçtedir; yalnızca 8. seviye süreye göre oynar.
export const SEVIYELER = [
  { derinlik: 1, dalgin: 260, bos: .22 },
  { derinlik: 1, dalgin: 130, bos: .08 },
  { derinlik: 2, dalgin: 75, bos: .03 },
  { derinlik: 3, dalgin: 40, bos: 0 },
  { derinlik: 4, dalgin: 16, bos: 0 },
  { dugum: 60000 },
  { dugum: 450000 },
  { sure: 1600, dugum: 6e6 },
];
const normal = r => Math.sqrt(-2 * Math.log(1 - r() * .999999)) * Math.cos(2 * Math.PI * r());

/** Seviyeye göre hamle seç. seviye 1-8, r: 0-1 arası rastgele üreten işlev, enCok: düşünebileceği en uzun süre (ms) */
export function rakipHamlesi(motor, k, seviye, r = Math.random, enCok = Infinity) {
  const s = SEVIYELER[seviye - 1], l = k.hamleler();
  if (l.length < 2) return l[0] || 0;
  if (!s.dalgin) return motor.ara(k, enCok < 3000 ? { ...s, sure: Math.min(s.sure || 3000, enCok) } : s).yollar[0].pv[0];
  if (r() < s.bos) return l[Math.floor(r() * l.length)];
  let en = -Infinity, sec = l[0];
  for (const [m, p] of motor.hepsi(k, s.derinlik)) { const v = Math.max(-1500, Math.min(1500, p)) + normal(r) * s.dalgin; if (v > en) { en = v; sec = m; } }
  return sec;
}
export const hamleYaz = uci;
