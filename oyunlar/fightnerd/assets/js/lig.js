// Koşunun sıralama tarafı: tek kullanımlık bilet, bitişte sonuç. Ortak paket açılamazsa oyun etkilenmez.
import { yapi } from './yapi.js?v=20';
const depo = await import('../../../ortak/js/sonuc.js?v=30').catch(() => null);
const sunucuModu = o => (o.mod === 'gunluk' ? 'gunluk' : 'kosu');

/** Yeni koşuda bilet istenir. Kayıtlı koşuda yalnız o koşunun eski bileti geçer: yenisi süreyi baştan sayardı. */
export function biletAc(o, { devam = false, bilet = null } = {}) {
  if (!depo || o.mod === 'yaris') return null;
  return depo.basla('fightnerd', sunucuModu(o), { bilet: !devam, onceki: bilet ? { ...bilet, tohum: 0 } : null });
}
/** Yarım koşuyla birlikte saklanacak bilet */
export function biletKaydi(el) {
  const b = el?.biletAl();
  return b ? { bilet: b.bilet, son: b.son, sahip: el.sahip } : null;
}
/** Biten koşu: puan ulaşılan sayfadır, ayrıntı build */
export function sonucGonder(el, o) {
  if (el && o.dalga >= 1) depo.bitir(el, { puan: o.dalga, ayrinti: yapi(o) });
}
