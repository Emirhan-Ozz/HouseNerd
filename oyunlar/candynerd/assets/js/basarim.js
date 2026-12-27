// Başarımlar: çıkartma defterindeki yapıştırmalar. Koşul sağlanınca bir kez verilir.
import { D, sakla, toplamYildiz, katYildiz, gunSeri } from './kayit.js?v=16';
import { T } from './dil.js?v=16';
import { bildir } from './parca.js?v=16';
import { seker } from './sekerler.js?v=16';
import { cal } from './ses.js?v=16';
const bol = () => Object.keys(D.bolum).length, oz = t => D.ist.ozel[t] || 0;
export const BASARIM = [
  ['ilk', 'lokum', ['İlk sipariş', 'First order'], ['Bir bölüm bitir', 'Finish a level'], () => bol() >= 1, [bol, 1]],
  ['on', 'akide', ['Çırak', 'Apprentice'], ['10 bölüm bitir', 'Finish 10 levels'], () => bol() >= 10, [bol, 10]],
  ['elli', 'horoz', ['Kalfa', 'Journeyman'], ['50 bölüm bitir', 'Finish 50 levels'], () => bol() >= 50, [bol, 50]],
  ['yuz', 'nane', ['Usta', 'Master'], ['100 bölüm bitir', 'Finish 100 levels'], () => bol() >= 100, [bol, 100]],
  ['ikiyuz', 'dahi', ['Pastanın tepesi', 'Top of the cake'], ['200 bölümün hepsini bitir', 'Finish all 200 levels'], () => bol() >= 200, [bol, 200]],
  ['yildiz30', 'yildiz', ['Parlak başlangıç', 'Bright start'], ['30 yıldız topla', 'Collect 30 stars'], () => toplamYildiz() >= 30, [toplamYildiz, 30]],
  ['yildiz300', 'yildiz', ['Yıldızlı pekiyi', 'Straight stars'], ['300 yıldız topla', 'Collect 300 stars'], () => toplamYildiz() >= 300, [toplamYildiz, 300]],
  ['tamkat', 'kupseker', ['Kusursuz kat', 'Perfect tier'], ['Bir katın 60 yıldızını da al', 'Get all 60 stars of a tier'], () => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].some(k => katYildiz(k) >= 60), [() => Math.max(...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(katYildiz)), 60]],
  ['zincir5', 'badem', ['Zincirleme', 'Chain reaction'], ['Tek hamlede 5 dalga', '5 waves in one move'], () => D.ist.zincir >= 5, [() => D.ist.zincir, 5]],
  ['zincir9', 'macun', ['Şeker fırtınası', 'Sugar storm'], ['Tek hamlede 9 dalga', '9 waves in one move'], () => D.ist.zincir >= 9, [() => D.ist.zincir, 9]],
  ['oklava', 'oklava-yat', ['Hamur işi', 'Dough work'], ['50 oklava yap', 'Make 50 rolling pins'], () => oz('oklava') >= 50, [() => oz('oklava'), 50]],
  ['ari', 'ari', ['Arıcı', 'Beekeeper'], ['50 arı uçur', 'Make 50 bees'], () => oz('ari') >= 50, [() => oz('ari'), 50]],
  ['kazan', 'kazan', ['Kazan dairesi', 'Boiler room'], ['40 kazan kaynat', 'Make 40 cauldrons'], () => oz('kazan') >= 40, [() => oz('kazan'), 40]],
  ['dahi', 'dahi', ['Dahiler kulübü', 'Genius club'], ['20 Dahi bul', 'Make 20 Geniuses'], () => oz('dahi') >= 20, [() => oz('dahi'), 20]],
  ['birlesim', 'cirpici', ['Tarif kitabı', 'Recipe book'], ['25 birleşim yap', 'Make 25 combos'], () => D.ist.birlesim >= 25, [() => D.ist.birlesim, 25]],
  ['bin', 'karamel', ['On bin şeker', 'Ten thousand sweets'], ['10.000 şeker patlat', 'Pop 10,000 candies'], () => D.ist.seker >= 10000, [() => D.ist.seker, 10000]],
  ['gun7', 'biskuvi2', ['Günlük taze', 'Freshly baked'], ['7 gün üst üste Günün Tepsisi', 'Daily Tray 7 days in a row'], () => gunSeri() >= 7, [gunSeri, 7]],
  ['gunNerdy', 'yumurta', ['Ustayı geçtin', 'Beat the chef'], ["Günün Tepsisi'nde Nerdy'yi geç", 'Beat Nerdy in the Daily Tray'], () => Object.values(D.gun).some(g => g.n && g.p > g.n), null],
  ['telas', 'kasik', ['Eli çabuk', 'Quick hands'], ["Telaş'ta 25.000 puan", '25,000 points in Rush'], () => D.telas.en >= 25000, [() => D.telas.en, 25000]],
  ['alet', 'masa', ['Aletsiz de olur', 'Bare hands'], ['Üst üste 10 bölümü yardımsız bitir', 'Win 10 levels in a row without helpers'], () => (D.ist.yardimsiz || 0) >= 10, [() => D.ist.yardimsiz || 0, 10]],
];
export function basarimBak() {
  const y = BASARIM.filter(b => !D.basarim[b[0]] && b[4]()); if (!y.length) return; y.forEach(b => { D.basarim[b[0]] = Date.now(); }); sakla();
  y.forEach((b, i) => setTimeout(() => { bildir(`${seker(b[1])}<span><b>${T(...b[2])}</b> ${T('Yeni çıkartma!', 'New sticker!')}</span>`, 3200); cal('kutu'); }, 500 + i * 3300));
}
