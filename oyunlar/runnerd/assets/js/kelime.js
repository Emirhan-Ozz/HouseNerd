// Sokakta harf harf toplanan kelimeler. İlki hep NERDY'dir; tamamlandıkça sıradaki gelir, bitince başa döner.
export const KELIME = {
  tr: ['NERDY', 'SİMİT', 'MARTI', 'TRAMVAY', 'KİTAP', 'DOLMUŞ', 'KEDİ', 'GÖZLÜK', 'SOKAK', 'VAPUR', 'KURYE', 'KEMER', 'BAKKAL', 'PABUÇ', 'ÇARŞI', 'SUSAM', 'MIKNATIS', 'SAHİL', 'RAMPA', 'KARPUZ', 'LUNAPARK', 'FIRIN', 'KÖPRÜ', 'GECİKME', 'BALKON', 'YAYLA', 'KUMBARA', 'BALON', 'BARET', 'İADE', 'MAHALLE', 'ÇANTA', 'REKOR', 'İSTANBUL', 'ŞERİT', 'KÜTÜPHANE'],
  en: ['NERDY', 'SIMIT', 'SEAGULL', 'TRAM', 'BOOK', 'MINIBUS', 'CAT', 'GLASSES', 'STREET', 'FERRY', 'COURIER', 'ARCH', 'GROCER', 'SHOES', 'BAZAAR', 'SESAME', 'MAGNET', 'SEASIDE', 'RAMP', 'MELON', 'FUNFAIR', 'BAKERY', 'BRIDGE', 'OVERDUE', 'BALCONY', 'MEADOW', 'PIGGY', 'BALLOON', 'HARDHAT', 'RETURN', 'DISTRICT', 'BACKPACK', 'RECORD', 'ISTANBUL', 'LANE', 'LIBRARY'],
};
/** Karosu çizilen harfler */
export const HARFLER = [...new Set([...KELIME.tr, ...KELIME.en].join(''))].sort();
