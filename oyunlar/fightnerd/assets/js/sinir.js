// Sıralama sınırları: sayfa başına en az süre ve günün sayısının kuralı. Ekran bilmez; sunucu denetimi bunlardan üretilir.
import { tohumla } from './motor.js?v=21';
import { SILAHLAR } from './silahlar.js?v=21';

export const GUNLUK_MASA = { can: 3, hasar: 3, diril: 1, zirh: 1, fikir: 1, cizim: 1 };
/** Günün sayısı: herkese aynı tohum, silah ve masa */
export const gunluk = g => { const t = tohumla('fightnerd-gun-' + g); return { tohum: t % 1e9, silah: SILAHLAR[t % SILAHLAR.length], masa: { ...GUNLUK_MASA } }; };

// dalgalar.js ve motor.js'teki akıştan, hiç kimsenin altına inemeyeceği süreler (ms):
// ilk öbek 1,1 sn sonra doğar; sıradan sayfada en az iki öbek vardır (ikincisi en erken 0,7 sn sonra), patron sayfasında bir;
// doğan düşman .85 sn (patron 1,6 sn) boyunca vurulamaz; sayfa son düşmandan 0,5 sn sonra biter.
export const DALGA_MS = 1100 + 700 + 850 + 500, PATRON_MS = 1100 + 1600 + 500;
/** Sayfalar arası: ödül en erken 0,9 sn sonra alınır, sayfa çevirme en az 0,95 sn sürer */
export const ARA_MS = 900 + 950;
export const patronSayfasi = n => n % 5 === 0;
/** p. sayfaya varmak için geçmesi gereken en az süre: önceki p-1 sayfa */
export function enAzSure(p) {
  let ms = 0;
  for (let n = 1; n < p; n++) ms += (patronSayfasi(n) ? PATRON_MS : DALGA_MS) + ARA_MS;
  return ms;
}
