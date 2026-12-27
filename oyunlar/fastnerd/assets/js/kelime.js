// Yolda harf harf toplanan kelimeler. İlki hep NERD'dür; tamamlandıkça sıradaki gelir, liste bitince başa döner.
// Aynı sıradaki Türkçe ve İngilizce kelime aynı uzunluktadır: günün yolunda ve yarışta dil kimseye üstünlük vermez.
export const KELIME = {
  tr: ['NERD', 'NİTRO', 'KORNA', 'TURBO', 'LASTİK', 'ŞERİT', 'GARAJ', 'MIKNATIS', 'FREN', 'KONVOY', 'VİRAJ', 'SOLLAMA', 'RAMPA', 'TRAFİK', 'POLİS', 'KALKAN', 'FORMULA', 'JANT', 'OTOBAN', 'EHLİYET', 'TÜNEL', 'AMBULANS', 'TAMPON', 'VİTES', 'TOSBAĞA', 'ROKET', 'BENZİN', 'MOLA', 'MAKAS', 'PİSTON', 'DRİFT', 'KARTİNG', 'RADAR', 'ASFALT', 'KASKO', 'AYNA', 'SİLECEK', 'KAPUT', 'CABRIO', 'REKOR'],
  en: ['NERD', 'NITRO', 'SPEED', 'TURBO', 'ENGINE', 'WHEEL', 'DRIFT', 'OVERTAKE', 'ROAD', 'CONVOY', 'CURVE', 'TRAFFIC', 'COMBO', 'TUNNEL', 'SIREN', 'SHIELD', 'FORMULA', 'LANE', 'BUMPER', 'HIGHWAY', 'BRAKE', 'SEATBELT', 'GARAGE', 'GEARS', 'LICENCE', 'RADAR', 'PETROL', 'FUEL', 'PLATE', 'PISTON', 'RALLY', 'PITSTOP', 'MOTOR', 'ROCKET', 'TRUCK', 'HORN', 'EXHAUST', 'BUGGY', 'CABRIO', 'TYRES'],
};
const say = KELIME.tr.length;
/** Sıradaki kelime. no büyüdükçe liste başa döner */
export const kelime = (no, dil = 'tr') => KELIME[dil][no % say];
export const uzunluk = no => KELIME.tr[no % say].length;
/** Küpü ve karosu çizilen harfler; renkleri WordNerd'ün yeşili ve sarısıdır */
export const HARFLER = [...new Set([...KELIME.tr, ...KELIME.en].join(''))].sort();
export const harfRenk = h => ('AÇDGHİKLNÖPŞUVXZ'.includes(h) ? '#57a55c' : '#e0b33e');
