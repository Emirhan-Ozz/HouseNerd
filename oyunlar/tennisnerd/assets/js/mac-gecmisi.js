// Biten maçın kaydı: ortak sonuç geçmişine (IndexedDB) yazılır. Canlı maçta iki üye de bildirirse sunucuya "iki_taraf" gider.
import { ben, uyeMi } from '../../../ortak/js/hesap.js?v=33';
import { gecmiseYaz } from '../../../ortak/js/sonuc.js?v=33';

export const sahipKim = () => (uyeMi() ? ben().id : null);
export const macIdMi = id => typeof id === 'string' && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id);

const SAYILAR = ['as', 'cift', 'kazandiran', 'hata', 'mukemmel', 'hiz'];
const dogal = n => Number.isSafeInteger(n) && n >= 0 && n < 1e6;
/** Motorun sayıları. hiz: en hızlı vuruş, km/sa */
export const ozetAl = m => ({
  taraflar: m.ist.map(q => ({ as: q.as, cift: q.cift, kazandiran: q.kazandiran, hata: q.hata, mukemmel: q.mukemmel, hiz: Math.round(q.enHiz * 3.6) })),
  ralli: m.enRalli,
});
/** Karşı taraftan gelen özet: yalnız beklenen sayılar alınır */
export function ozetOku(o) {
  if (!o || !Array.isArray(o.taraflar) || o.taraflar.length !== 2 || !dogal(o.ralli) || !dogal(o.sure_ms)) return null;
  if (!o.taraflar.every(t => t && SAYILAR.every(k => dogal(t[k])))) return null;
  return { taraflar: o.taraflar.map(t => Object.fromEntries(SAYILAR.map(k => [k, t[k]]))), ralli: o.ralli, sure_ms: o.sure_ms };
}

/**
 * tur: 'tur' | 'serbest' | 'kupa' (bilgisayara karşı) · 'iki' (aynı ekran) · 'canli'
 * taraf: bu tarayıcının sahibinin oturduğu yer. Aynı ekranda kimin kazandığı "senin" sayılmaz.
 * sunucu: hn_mac kimliği; ortak: iki tarayıcıda birebir aynı olması gereken özet (kuranınki).
 */
export function macKaydi(m, { id, sahip, tur, adlar, taraf = 0, bitis = Date.now(), sure, kort, kupa, sunucu, ortak, katil, bilet }) {
  const s = m.skor, kazanan = s.kazanan;
  if (kazanan !== 0 && kazanan !== 1) return null;
  const cekirdek = {
    tur, spor: m.oyun, bicim: s.bicim, adlar: [...adlar], kazanan,
    setler: s.gecmis.map(g => [...g]), skor: s.gecmis.map(g => `${g[0]}–${g[1]}`).join(' '),
  };
  const sure_ms = Math.max(0, Math.round(sure || 0));
  const ayrinti = { ...cekirdek, ...ozetAl(m), sure_ms, kort, ...(tur === 'kupa' && { kupa_tur: kupa }) };
  const bildirim = sunucu && sahip && ortak ? { id: sunucu, katil, kazanan: kazanan + 1, ayrinti: { ...cekirdek, ...ortak } } : null;
  const bot = tur !== 'iki' && tur !== 'canli';
  const biletli = bot && sahip && bilet;
  return {
    id: `tennisnerd:${sahip || 'misafir'}:${id}`, oyun: 'tennisnerd', mod: `${m.oyun}-${bot ? 'bot' : 'mac'}`, t: bitis, sahip,
    rakip: { ad: adlar[1 - taraf] }, sonuc: tur === 'iki' ? null : kazanan === taraf ? 'kazandi' : 'kaybetti', puan: biletli ? Number(kazanan === taraf) : null, ayrinti,
    ...(biletli && { bilet: bilet.bilet, son: bilet.son, deneme: 0, dogrulama: 'sinir' }),
    durum: bildirim || biletli ? 'bekliyor' : 'yerel', ...(bildirim && { bildirim, dogrulama: 'iki_taraf' }),
  };
}

export function maciYaz(m, bilgi) {
  const k = macKaydi(m, bilgi);
  if (k) return gecmiseYaz(k, true);
}
