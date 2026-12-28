// Tek 3D sahne bütün sayfaların arkasında durur. Sayfa oda.kare'ye kendi işini koyar; oda çizim sırasını, boyutu ve kaliteyi yönetir.
import { TELEFON, Seyrek } from '../../../ortak/js/kare.js?v=29';
import { D, sakla } from './kayit.js?v=19'; const seyrek = new Seyrek(); import { azHareket } from './parca.js?v=19';
export const oda = { sahne: null, kare: null, boyut: null, sure: 0 };
const SEV = [[2, 1], [2, .8], [1, .85], [1, .68], [0, .8], [0, .6]], sev0 = () => { const k = D.ayar.kalite; if (k !== 'oto') return [0, 2, 4][2 - k]; return D.oto ?? (matchMedia('(pointer: coarse)').matches ? 2 : 0); }; const olc = new Float64Array(60); let tek = 0, sev = 0, soz = null, once = 0, n = 0, yavas = 0, iyi = 0, tavan = 0, bosa = 0, onceki = 0, bekle = 1.5, sonKare = null;
export const kaliteKur = () => { const s = oda.sahne; if (!s) return; sev = sev0(); uygula(); }; const uygula = () => { const s = oda.sahne; s.c.kalite = SEV[sev][0]; s.c.boyut(SEV[sev][1]); ciz(); n = 0; bekle = .5; };
const ciz = () => { try { oda.kare?.(.001); } catch { /* döngü yazar */ } }; // boyu değişen tuval boşalır; aynı karede yeniden çizilmezse ekran bir an kararır
export function odaAc() {
  return soz ||= (async () => {
    await Promise.race([Promise.all(['700 40px Rowdies', '800 40px Gabarito'].map(f => document.fonts.load(f, 'NĞŞİnerd0123').catch(() => 0))), new Promise(r => setTimeout(r, 2500))]); const [{ Cizer }, { Sahne }] = await Promise.all([import('./cizer.js?v=19'), import('./sahne.js?v=19')]), tuval = document.getElementById('tahta'); sev = sev0(); const c = new Cizer(tuval, { kalite: SEV[sev][0] }), s = oda.sahne = new Sahne(c); s.sakin = azHareket(); c.boyut(SEV[sev][1]); new ResizeObserver(() => { c.boyut(); s.kamO = null; oda.boyut?.(); ciz(); }).observe(tuval);
    tuval.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 400); }); requestAnimationFrame(dongu); return s;
  })();
}
function dongu(t) {
  requestAnimationFrame(dongu); const menu = !document.documentElement.classList.contains('oyunda'); if (seyrek.atla(t, menu, menu)) return; const g = t - once; once = t; if (document.hidden || g > 400) { n = 0; bekle = 1; return; } const dt = Math.min(.05, Math.max(.001, g / 1000)) + tek; oda.sure += dt; const s = oda.sahne;
  // Kimse oynamıyorsa saniyede 30 kare yeter: telefon ısınmaz
  if (!tek && s?.kip === 'oyun' && s.hareket > 3) tek = dt; else { tek = 0; try { oda.kare?.(Math.min(.06, dt)); } catch (e) { if (!oda.hata) { oda.hata = e; console.error(e); } } }
  // Kendi ölçümü: 60 karenin ortancası üst üste üç kez yavaşsa bir kademe iner, uzun süre rahatsa geri çıkar. Sayfa yüklenirken ölçmez.
  if (sonKare !== oda.kare) { sonKare = oda.kare; bekle = 1.5; n = 0; } if (TELEFON && menu || D.ayar.kalite !== 'oto' || !oda.kare || bosa >= 2 || (bekle -= dt) > 0) return; olc[n++] = g; if (n < 60) return; n = 0; const o = olc.slice().sort()[30], gec = s => { sev = s; yavas = iyi = 0; uygula(); D.oto = sev; sakla(); };
  if (o > 21.5) { iyi = 0; if (++yavas >= 3 && sev < SEV.length - 1) { bosa = onceki && o > onceki * .93 ? bosa + 1 : 0; onceki = o; if (bosa >= 2) gec(Math.max(0, sev - 2)); else { tavan = Math.max(tavan, sev + 1); gec(sev + 1); } } } // inmek işe yaramıyorsa ekran yavaştır, kaliteyi boşuna düşürme
  else { yavas = 0; onceki = 0; if (o < 17.6 && sev > tavan) { if (++iyi >= 6) gec(sev - 1); } else iyi = 0; }
}
