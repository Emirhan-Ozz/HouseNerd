// Yeni oyun kaydı açar ve oyun sayfasına gider.
import { D, sakla, yeniId, oyunEkle } from './kayit.js?v=33';
import { BASLANGIC } from './satranc.js?v=33';
import { eskiGecmisiAktar } from './gecmis.js?v=33';
export function oyunBaslat({ tur = 'bot', fen = BASLANGIC, seviye = D.son.seviye, sure = D.son.sure, renk = D.son.renk } = {}) {
  void eskiGecmisiAktar();
  if (tur === 'bot') Object.assign(D.son, { seviye, sure });
  const [dk, ek] = sure ? sure.split('+').map(Number) : [0, 0], ms = dk * 60000;
  const o = { id: yeniId(), tur, seviye: tur === 'bot' ? seviye : 0, ben: tur === 'bot' ? (renk === 'r' ? (Math.random() < .5 ? 'w' : 'b') : renk) : null, sure, ek: ek * 1000, kalan: sure ? [ms, ms] : null, bas: fen, fen, hamleler: [], saatler: [], sonuc: null, yardim: 0, zaman: Date.now(), ad: '' };
  oyunEkle(o); sakla();
  location.hash = '#/oyna/' + o.id;
  return o;
}
