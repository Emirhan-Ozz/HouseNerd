// Bulmacanın matematiği ve günlük üretici. Çizim bilmez, tarayıcı istemez: test/ içinden Node ile de çalışır.
//
// Kural: r yarıçaplı bir damla c noktasına düşünce sudaki her p noktası şuraya itilir:
//   p' = c + (p - c) * sqrt(1 + r² / |p - c|²)

/** Teknenin ölçüsü (oyun birimi) */
export const EN = 720, BOY = 900;
/** Damlanın ortasındaki açık renkli göz. Yıldız bunun içinde kalırsa tam isabet. */
export const GOZ = 36;
export const BOYLAR = { kucuk: 66, orta: 90, buyuk: 118 };

/** Tohumlu rastgele: aynı tohum her cihazda aynı bulmacayı verir */
export const rasgele = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export const it = (p, c, r) => { const x = p[0] - c[0], y = p[1] - c[1], k = Math.sqrt(1 + r * r / (x * x + y * y || 1e-9)); return [c[0] + x * k, c[1] + y * k]; };
/** İtmenin tersi: şimdi p'de duran nokta, damladan önce neredeydi? Nokta damlanın içindeyse yoktur. */
export const geri = (p, c, r) => { const x = p[0] - c[0], y = p[1] - c[1], d = x * x + y * y; if (d <= r * r) return null; const k = Math.sqrt(1 - r * r / d); return [c[0] + x * k, c[1] + y * k]; };
const ara = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/**
 * Yıldızlar ne durumda?
 * Her yıldızı zamanda geri götürürüz: üstünü örten ilk damla kendi damlasıysa renk tutmuştur.
 * @returns {number[]} 2 gözde, 1 renkte, 0 dışarıda
 */
export const durum = (damlalar, bulmaca) => bulmaca.map(({ yildiz }, i) => {
  let q = yildiz;
  for (let j = damlalar.length - 1; j >= 0; j--) {
    const { yer, r } = damlalar[j], d = ara(q, yer);
    if (d < r) return j !== i ? 0 : d <= GOZ ? 2 : 1;
    q = geri(q, yer, r);
  }
  return 0;
});

/** Zorluk: yıldız sayısı, damla boyları, her damlanın (son hariç) en az ve ortalama en az itilme payı */
const ZORLUK = [
  { boylar: ['kucuk', 'orta', 'buyuk'], enAz: 26, ortalama: 38 },
  { boylar: ['kucuk', 'orta', 'orta', 'buyuk'], enAz: 24, ortalama: 46 },
  { boylar: ['kucuk', 'kucuk', 'orta', 'orta', 'buyuk'], enAz: 24, ortalama: 56 },
];

/**
 * Yıldızları rastgele dizer, damlaları sondan başa ters hesaplar. Böylece her bulmacanın kesin bir çözümü vardır.
 * @returns {{yildiz: number[], r: number, renk: number, cozum: number[]}[]} düşme sırasıyla
 */
export function uret(tohum, kagit) {
  const z = ZORLUK[kagit], r = rasgele(tohum * 7919 + kagit * 104729 + 17);
  for (let deneme = 0; ; deneme++) {
    const n = z.boylar.length, gevset = 1 - Math.min(.5, deneme / 20000);
    const sira = z.boylar.map(b => [r(), b]).sort((a, b) => a[0] - b[0]).map(a => BOYLAR[a[1]]);
    const kx = EN / 2 + (r() - .5) * 90, ky = BOY / 2 + (r() - .5) * 150;
    const yildiz = sira.map(() => [Math.round(kx + (r() - .5) * 460), Math.round(ky + (r() - .5) * 560)]);
    if (yildiz.some(([x, y]) => x < 90 || x > EN - 90 || y < 100 || y > BOY - 100)) continue;
    const q = yildiz.map(p => p), cozum = [];
    let olur = true;
    for (let j = n - 1; j >= 0 && olur; j--) {
      cozum[j] = q[j];
      for (let i = 0; i < j && olur; i++) {
        const d = ara(q[i], q[j]);
        if (d < sira[j] * 1.14 + 6 || d < 84) olur = false; // göz ezilip görünmez olmasın, yıldızlar üst üste binmesin
        else q[i] = geri(q[i], q[j], sira[j]);
      }
    }
    if (!olur) continue;
    for (let i = 0; i < n && olur; i++) for (let j = 0; j < i; j++) if (ara(yildiz[i], yildiz[j]) < 104) { olur = false; break; }
    if (!olur || cozum.some(([x, y]) => x < 50 || x > EN - 50 || y < 50 || y > BOY - 50)) continue;
    const kayma = cozum.map((p, i) => ara(p, yildiz[i])).slice(0, -1);
    // en az bir renk belirgin itilmeli ki düşünmeden yıldızın üstüne damlatmak yetmesin
    if (Math.max(...kayma) < GOZ * 1.45 || Math.min(...kayma) < z.enAz * gevset || kayma.reduce((a, b) => a + b, 0) / kayma.length < z.ortalama * gevset) continue;
    const renkler = [0, 1, 2, 3, 4].map(k => [r(), k]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
    return sira.map((R, i) => ({ yildiz: yildiz[i], r: R, renk: renkler[i], cozum: cozum[i] }));
  }
}

/** Kaçıncı gün? 24 Aralık 2026 birinci gün. Gün, oyuncunun kendi gece yarısında döner. */
export const gunNo = (t = new Date()) => Math.round((Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(2026, 11, 24)) / 864e5) + 1;
