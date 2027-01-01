// Tek 3D sahne bütün sayfaların arkasında durur. Sayfa oda.kare'ye kendi işini koyar; oda çizim sırasını, boyutu ve kaliteyi yönetir.
import { TELEFON, Seyrek } from '../../../ortak/js/kare.js?v=35';
import { D, sakla } from './kayit.js?v=23'; const seyrek = new Seyrek(); import { azHareket } from './parca.js?v=23'; import { ses } from './ses.js?v=23'; import { DUNYALAR } from './motor.js?v=23'; import { DUNYA, dunyaBekle } from './dunyalar.js?v=23';
export const oda = { sahne: null, kare: null, sure: 0 };
const SEV = [[2, 1], [2, .8], [1, .85], [1, .68], [0, .8], [0, .6]], sev0 = () => { const k = D.ayar.kalite; if (k !== 'oto') return [0, 2, 4][2 - k]; return D.oto ?? (matchMedia('(pointer: coarse)').matches ? 2 : 0); }; const olc = new Float64Array(60); let sev = 0, soz = null, once = 0, n = 0, yavas = 0, iyi = 0, tavan = 0, bosa = 0, onceki = 0, bekle = 1.5, sonKare = null;
export const kaliteKur = () => { const s = oda.sahne; if (!s) return; sev = sev0(); uygula(); }; const uygula = () => { const s = oda.sahne; s.kalite = s.c.kalite = SEV[sev][0]; s.c.boyut(SEV[sev][1]); ciz(); n = 0; bekle = .5; };
const ciz = () => { try { oda.kare?.(.001); } catch { /* döngü yazar */ } }; // boyu değişen tuval boşalır; aynı karede yeniden çizilmezse ekran bir an kararır
export function odaAc() {
  return soz ||= (async () => {
    await Promise.race([Promise.all(['900 40px Unbounded', '700 40px Unbounded', '800 40px Onest'].map(f => document.fonts.load(f, 'NĞŞİnerd').catch(() => 0))), new Promise(r => setTimeout(r, 2500))]); const [{ Sahne }] = await Promise.all([import('./sahne.js?v=23'), dunyaBekle(DUNYA[D.secim.dunya] ? D.secim.dunya : 'classic', 5000)]), tuval = document.getElementById('yol'); sev = sev0(); const s = oda.sahne = new Sahne(tuval, { kalite: SEV[sev][0], sakin: azHareket() }); s.c.boyut(SEV[sev][1]); s.simsekSes = () => ses('gok'); s.fisekSes = x => ses('fisek', 0, x / 20); new ResizeObserver(() => { s.c.boyut(); ciz(); }).observe(tuval);
    tuval.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 400); }); requestAnimationFrame(dongu); return s;
  })();
}
function dongu(t) {
  requestAnimationFrame(dongu); const menu = !document.documentElement.classList.contains('surus'); if (seyrek.atla(t, menu, menu)) return; const g = t - once; once = t; if (document.hidden || g > 400) { n = 0; bekle = 1; return; } const dt = Math.min(.05, Math.max(.001, g / 1000)); oda.sure += dt; try { oda.kare?.(dt); } catch (e) { if (!oda.hata) { oda.hata = e; console.error(e); } }
  // Kendi ölçümü: 60 karenin ortancası üst üste üç kez yavaşsa bir kademe iner, uzun süre rahatsa geri çıkar. Sayfa yüklenirken ölçmez.
  if (sonKare !== oda.kare) { sonKare = oda.kare; bekle = 1.5; n = 0; } if (TELEFON && menu || D.ayar.kalite !== 'oto' || !oda.kare || bosa >= 2 || (bekle -= dt) > 0) return; olc[n++] = g; if (n < 60) return; n = 0; const o = olc.slice().sort()[30], gec = s => { sev = s; yavas = iyi = 0; uygula(); D.oto = sev; sakla(); };
  if (o > 21.5) { iyi = 0; if (++yavas >= 3 && sev < SEV.length - 1) { bosa = onceki && o > onceki * .93 ? bosa + 1 : 0; onceki = o; if (bosa >= 2) gec(Math.max(0, sev - 2)); else { tavan = Math.max(tavan, sev + 1); gec(sev + 1); } } } // inmek işe yaramıyorsa ekran yavaştır, kaliteyi boşuna düşürme
  else { yavas = 0; onceki = 0; if (o < 17.6 && sev > tavan) { if (++iyi >= 6) gec(sev - 1); } else iyi = 0; }
}
export { DUNYALAR };
