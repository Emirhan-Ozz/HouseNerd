// Koşu bitince olanlar: simitler cebe girer, rekorlar, görevler ve çıkartmalar yazılır. Bir koşu yalnızca bir kez yazılır.
import { D, sakla, bugun } from './kayit.js?v=25'; import { gorevYaz } from './gorevler.js?v=25'; import { kosuBak } from './cikartma.js?v=25';
/** k: biten koşu   tur: { tip: 'serbest' | 'gunluk' | 'meydan' | 'yaris', hedef } */
export function kosuYaz(k, tur) {
  if (k.yazildi) return k.yazildi; globalThis.dispatchEvent?.(new Event('nerd:tur')); const puan = Math.floor(k.puan), ham = Math.floor(k.puan / k.carpan), metre = Math.floor(k.s), I = D.ist; k.gunluk = tur.tip === 'gunluk'; k.ilk = tur.ilk || 0; const o = { puan, ham, metre, simit: k.simit, neden: k.bitti, tur, carpan: k.carpan };
  I.kosu++; I.metre += metre; I.simit += k.simit; I.zipla += k.ist.zipla; I.kay += k.ist.kay; I.kilpayi += k.ist.kilpayi; I.guc += Object.values(k.ist.guc).reduce((a, b) => a + b, 0); I.ucus += Math.floor(k.ist.ucus); I.kelime += k.kelime || 0; if (k.bitti) I[k.bitti]++; D.simit += k.simit - (k.odenen || 0); D.harf = k.harf; D.soz = k.sozNo;
  if (tur.tip === 'serbest') { o.eskiRekor = D.rekor; o.rekor = puan > D.rekor && D.rekor > 0; o.uzak = metre > D.uzak && D.uzak > 0; D.rekor = Math.max(D.rekor, puan); }
  else if (tur.tip === 'gunluk') { const g = D.gun[tur.gun] ||= { n: 1, p: 0, m: 0 }; o.eskiRekor = g.p; o.rekor = puan > g.p && g.p > 0; if (puan > g.p) { g.p = puan; g.m = metre; } } else if (tur.tip === 'meydan') { o.kazandi = ham > tur.hedef; if (o.kazandi) I.meydan++; }
  D.uzak = Math.max(D.uzak, metre); o.gorev = gorevYaz(k); o.cikartma = kosuBak(k, o); sakla(); return k.yazildi = o;
}
/** Eski günlerin kaydı 60 günden sonra silinir */
export const gunTemizle = () => { const e = bugun(-60); for (const g in D.gun) if (g < e) delete D.gun[g]; };
