// Ayarlardaki tahta listesi. İlk beşi yalnız renktir (chessnerd.css). Dokulu olanların renkleri ve çizimleri
// test/tahta-uret.mjs içindedir; o betik assets/css/tahta.css ile assets/img/tahta/*.svg dosyalarını yazar.
export const DUZ_TAHTALAR = [['tema', 'Temaya uygun', 'Match theme'], ['ahsap', 'Ahşap', 'Wood'], ['yesil', 'Yeşil', 'Green'], ['mavi', 'Mavi', 'Blue'], ['gri', 'Gri', 'Grey']];
export const DOKULU_TAHTALAR = [
  ['ceviz', 'Ceviz', 'Walnut'], ['akcaagac', 'Akçaağaç', 'Maple'], ['kiraz', 'Kiraz', 'Cherry'], ['mermer', 'Mermer', 'Marble'], ['arduvaz', 'Arduvaz', 'Slate'], ['kagit', 'Kâğıt', 'Paper'],
  ['buz', 'Buz', 'Ice'], ['zumrut', 'Zümrüt', 'Emerald'], ['gece', 'Gece mavisi', 'Midnight'], ['mercan', 'Mercan', 'Coral'], ['kum', 'Kum', 'Sand'], ['neon', 'Neon ızgara', 'Neon grid'],
];
export const TAHTALAR = [...DUZ_TAHTALAR, ...DOKULU_TAHTALAR];
export const dokulu = t => DOKULU_TAHTALAR.some(x => x[0] === t);
