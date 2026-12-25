// Çalışma masası: koşudan kalan mürekkeple alınan kalıcı geliştirmeler. u: her basamağın mürekkep fiyatı, d: basamak başına değer.
export const MASA = {
  can: { ad: ['Kalın Kapak', 'Thick Cover'], simge: 'kalp', ac: d => [`En çok canın +${d}.`, `+${d} maximum health.`], d: 12, u: [8, 16, 30, 50, 80, 120] },
  hasar: { ad: ['Sivri Uç', 'Sharp Point'], simge: 'kilic', ac: d => [`Bütün hasarın +%${d}.`, `+${d}% to all damage.`], d: 5, u: [10, 20, 36, 60, 95, 140] },
  diril: { ad: ['Son Sayfa', 'Last Page'], simge: 'sayfa', ac: d => [`Yıkılınca ${d} kez yarım canla kalkarsın.`, `Get back up ${d} times at half health.`], d: 1, u: [20, 70, 180] },
  atil: { ad: ['Bağcıklı Ayakkabı', 'Tied Laces'], simge: 'hiz', ac: d => [`Atılış %${d} çabuk dolar.`, `Dash recharges ${d}% faster.`], d: 12, u: [12, 28, 55] },
  arka: { ad: ['Arkadan Yazan', 'Backstabber'], simge: 'hedef', ac: d => [`Arkadan vurunca +%${d} hasar.`, `+${d}% damage from behind.`], d: 12, u: [10, 24, 48] },
  zirh: { ad: ['Mukavva Zırh', 'Cardboard Armour'], simge: 'kalkan', ac: d => [`Aldığın hasar %${d} azalır.`, `Take ${d}% less damage.`], d: 4, u: [14, 30, 55, 90] },
  sifa: { ad: ['Yara Bandı', 'Sticking Plaster'], simge: 'bant', ac: d => [`Her dalgadan sonra +${d} can.`, `Heal ${d} after every wave.`], d: 2, u: [12, 30, 60, 100] },
  fikir: { ad: ['Yedek Ampul', 'Spare Bulb'], simge: 'fikir', ac: d => [`Fikir hakkın +${d}.`, `+${d} idea charge.`], d: 1, u: [35, 110] },
  kritik: { ad: ['Kritik Not', 'Critical Note'], simge: 'yildiz', ac: d => [`Her vuruşun %${d} ihtimalle kritik.`, `${d}% crit chance on every hit.`], d: 3, u: [15, 32, 60, 100] },
  kapak: { ad: ['Kapak Karesi', 'Splash Page'], simge: 'patla', ac: d => [`Kapak karesi göstergen %${d} hızlı dolar.`, `Your splash gauge fills ${d}% faster.`], d: 15, u: [16, 36, 70] },
  harclik: { ad: ['Cep Harçlığı', 'Pocket Money'], simge: 'jeton', ac: d => [`Koşuya ${d} jetonla başlarsın.`, `Start with ${d} tokens.`], d: 30, u: [8, 18, 34, 60] },
  parlak: { ad: ['Parlak Kâğıt', 'Glossy Paper'], simge: 'parlak', ac: d => [`Rare, epic ve legendary güçler %${d} daha sık çıkar, seviyesi yüksek gelme şansı artar.`, `Rare, epic and legendary powers show up ${d}% more often, with better odds of a higher level.`], d: 6, u: [15, 30, 52, 80, 120] },
  cizim: { ad: ['Yeniden Çiz', 'Redraw'], simge: 'yenile', ac: d => [`Koşu başına ${d} kez seçenekleri yeniler.`, `Reroll choices ${d} times per run.`], d: 1, u: [18, 40, 75, 120] },
  murekkep: { ad: ['Geniş Hokka', 'Wide Inkwell'], simge: 'murekkep', ac: d => [`Kazandığın mürekkep +%${d}.`, `+${d}% ink earned.`], d: 10, u: [15, 35, 65, 105, 160] },
  taslak: { ad: ['İlk Taslak', 'First Draft'], simge: 'tiras', ac: () => ['Koşuya silahının bir kalemtıraş geliştirmesiyle başlarsın.', 'Start with one sharpener upgrade.'], d: 1, u: [90] },
  son: { ad: ['Büyük Final', 'Grand Finale'], simge: 'bayrak', ac: d => [`Patronlara +%${d} hasar.`, `+${d}% damage to bosses.`], d: 8, u: [20, 45, 85] },
};
export const MASALAR = Object.keys(MASA);
/** Alınmış basamaklardan motorun okuduğu değerler */
export const masaDeger = al => Object.fromEntries(MASALAR.map(k => [k, (al?.[k] || 0) * MASA[k].d]));
export const masaTop = al => MASALAR.reduce((a, k) => a + (al?.[k] || 0), 0), MASA_SAY = MASALAR.reduce((a, k) => a + MASA[k].u.length, 0);
