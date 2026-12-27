import { kazanma, isabet } from './beyin.js?v=22';

export const TUR = [
  ['★', 'dogru', ['En iyi', 'Best']],
  ['✓', 'dogru', ['İyi', 'Good']],
  ['?!', 'zayif', ['Eksik', 'Inaccuracy']],
  ['?', 'hata', ['Hata', 'Mistake']],
  ['??', 'kotu', ['Büyük hata', 'Blunder']],
];
export const DUGUM = 220000;

// Motor beyaz açısından konuşur. 100 cp bir piyon. Mat puanı motorun
// iç sıralama değeridir, ortalamayı bozmasın diye iki uçta da 10 piyonda
// kesiyoruz. Matta kazanma ihtimali ise tam %0 veya %100.
const cp = e => Math.max(-1000, Math.min(1000, e.puan));
const sans = e => e.bitis && e.puan ? (e.puan > 0 ? 100 : 0) : kazanma(e);
export function kayip(once, sonra, siyah) {
  const yon = siyah ? -1 : 1;
  return {
    puan: Math.max(0, yon * (cp(once) - cp(sonra))),
    dusus: Math.max(0, yon * (sans(once) - sans(sonra))),
  };
}

// Birbirini izleyen aramalar farklı derinlikte bitebilir. Önerilen ilk hamle
// oynandıysa farkı oyuncuya yükleme. Diğer hamleleri oynayanın kazanma
// ihtimalindeki düşüşe (yüzde puan) göre 6, 11, 19 eşiklerinde ayır.
// Doğruluk, beyin.js'deki üstel hamle isabetlerinin aritmetik ve harmonik
// ortalamalarının yarı yarıya karışımıdır. Harmonik terimde 4 tabanı tek
// bir sıfırın bütün maçı sıfırlamasını önler. Ortalama kayıp tüm hamlelerin
// cp kaybı toplamı / hamle sayısıdır. Hamle yapmayan tarafa puan vermeyiz.
export function degerlendir(yol) {
  const taraflar = [0, 1].map(() => ({ adet: TUR.map(() => 0), toplam: 0, ters: 0, kayip: 0, n: 0 }));
  const hamleler = [];
  for (const d of yol.slice(1)) {
    const o = d.p, renk = o.fen.split(' ')[1] === 'b' ? 1 : 0;
    const en = o.ev.en?.[0] === d.u;
    const { puan, dusus } = en ? { puan: 0, dusus: 0 } : kayip(o.ev, d.ev, renk);
    const tur = en ? 0 : dusus >= 19 ? 4 : dusus >= 11 ? 3 : dusus >= 6 ? 2 : 1;
    const taraf = taraflar[renk], dogru = isabet(dusus, 0);
    taraf.adet[tur]++;
    taraf.n++;
    taraf.kayip += puan;
    taraf.toplam += dogru;
    taraf.ters += 1 / Math.max(4, dogru);
    hamleler.push({ d, renk, tur, puan, dusus });
  }
  const ozet = taraflar.map(({ n, adet, kayip, toplam, ters }) => ({
    adet, ortalama: n ? Math.round(kayip / n) : null,
    isabet: n ? Math.round((toplam / n + n / ters) / 2) : null,
  }));
  // En çok kaybettiren üç hamleyi seçip oyun sırasıyla göster.
  const hatalar = hamleler.filter(h => h.tur >= 2);
  const kritik = hatalar.slice().sort((a, b) => b.dusus - a.dusus).slice(0, 3);
  return { ozet, hamleler, hatalar, donum: hatalar.filter(h => kritik.includes(h)) };
}
