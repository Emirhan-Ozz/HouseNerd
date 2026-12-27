// Tek 3D sahne bütün sayfaların arkasında durur. Sayfa oda.kare'ye kendi işini koyar (yoksa sahne çizilmez), oda döngüyü ve kaliteyi yönetir.
import { D, sakla } from './kayit.js?v=13';
export const oda = { sahne: null, kare: null, hata: null };
let soz = null, once = 0, dogru = 0; const yaziTipi = () => Promise.race([Promise.all(['40px "Protest Strike"', '600 20px Signika'].map(f => document.fonts.load(f, 'NĞŞİnerd0123').catch(() => 0))), new Promise(r => setTimeout(r, 1800))]);
const dokunma = () => matchMedia('(pointer: coarse)').matches; const sev = () => (D.ayar.kalite === 'oto' ? D.oto ?? (dokunma() ? 1 : 2) : +D.ayar.kalite);
export function kaliteKur() { const s = oda.sahne; if (!s) return; s.otomatik = D.ayar.kalite === 'oto'; if (s.d !== sev()) s.derece(sev()); s.ms = 15; s.olT = -1; } export const ayarKur = () => { const s = oda.sahne; if (!s) return; s.sayilar = D.ayar.sayilar; s.sarsG = D.ayar.sarsinti && !D.ayar.sakin ? 1 : 0; };
export function odaAc() {
  return soz ||= (async () => {
    const [{ Sahne }] = await Promise.all([import('./sahne.js?v=13'), yaziTipi()]), t = document.getElementById('saha'), u = document.getElementById('ust'), s = oda.sahne = new Sahne(t, u, { derece: sev(), otomatik: D.ayar.kalite === 'oto' }); ayarKur(); s.azaldi = d => { D.oto = d; sakla(); };
    new ResizeObserver(() => { s.boyut(); try { oda.kare?.(.001); } catch { } }).observe(t); /* boyu değişen tuval boşalır; aynı karede yeniden çizilmezse ekran bir an kararır */ t.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 500); }); requestAnimationFrame(dongu); return s;
  })();
}
function dongu(t) { requestAnimationFrame(dongu); const g = t - once; once = t; if (document.hidden || g > 500) return; const dt = Math.min(.05, Math.max(.001, g / 1000)); if (!oda.kare) return; const T = oda.sahne.tuval, en = T.width; try { oda.kare(dt); if (T.width !== en) oda.kare(.001); dogru++; } catch (e) { if (!oda.hata) { oda.hata = e; console.error(e); } } }
