import { ben, uyeMi } from '../../../ortak/js/hesap.js?v=35';
import { gecmiseYaz } from '../../../ortak/js/sonuc.js?v=35';

export const sahipKim = () => uyeMi() ? ben().id : null;
export const hesapAdi = () => ben()?.username;
export const dogal = n => Number.isSafeInteger(n) && n >= 0;
export const macIdMi = id => typeof id === 'string' && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id);

export function sonucKaydi(d, { id, sahip, tur, adlar, taraf, bitis, sure, eksik_sure = false, sunucu, katil, bilet, seviye, hesap }) {
  if (![0, 1].includes(d.kazanan)) return null;
  // Bilgisayara karşı maçın sonucu biletle gider: skin kilitlerini sunucu buradan açar.
  const biletli = tur === 'bot' && sahip && bilet;
  // Biletli maç profilde herkese görünür: bu cihaza yazılan ad ya da "Sen" yerine hesabın adı durur.
  if (biletli) adlar = [hesap || '?', adlar[1]];
  const mod = tur === 'canli' ? `canli-${d.oyun}` : String(d.oyun);
  const ayrinti = {
    tur, oyun: d.oyun, adlar, kazanan: d.kazanan, neden: d.neden, sure_ms: sure, eksik_sure,
    taraflar: d.ist.map(s => ({
      vurus: s.vurus, faul: s.faul, sokus: s.sokus, toplar: s.toplar || [], cepler: s.cepler || [],
      eski_vurus: s.eski_vurus ?? (s.cepler ? 0 : s.vurus),
    })), ...(tur === 'bot' && seviye && { seviye }),
  };
  const bildirim = sunucu && sahip ? { id: sunucu, katil, kazanan: d.kazanan + 1, ayrinti } : null;
  return {
    id: `ballnerd:${sahip || 'misafir'}:${id}`, oyun: 'ballnerd', mod, t: bitis, sahip,
    sonuc: taraf === null ? null : d.kazanan === taraf ? 'kazandi' : 'kaybetti',
    rakip: taraf === null ? null : { ad: adlar[1 - taraf] }, puan: biletli ? Number(d.kazanan === taraf) : null, ayrinti,
    ...(biletli && { bilet: bilet.bilet, son: bilet.son, deneme: 0, dogrulama: 'sinir' }),
    durum: bildirim || biletli ? 'bekliyor' : 'yerel', ...(bildirim && { bildirim, dogrulama: 'iki_taraf' }),
  };
}

export function maciYaz(d, bilgi) {
  const k = sonucKaydi(d, bilgi);
  if (!k) return;
  globalThis.dispatchEvent?.(new Event('nerd:tur'));
  return gecmiseYaz(k, true);
}
