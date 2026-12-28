// Tek 3D sahne bütün sayfaların arkasında durur. Kort, sitenin temasıdır: tema değişince arena değişir. Sayfa oda.kare'ye kendi işini koyar.
import { Seyrek } from '../../../ortak/js/kare.js?v=29';
import { D, sakla } from './kayit.js?v=19'; import { DUNYA } from './dunya-ad.js?v=19'; import { giyim, rakipGiyim } from './esya.js?v=19'; import { RAKIP } from './rakipler.js?v=19'; import { azHareket } from './parca.js?v=19';
export const oda = { sahne: null, kare: null, hata: null, dunya: '', spor: '', kilit: false, sakin: false }; const seyrek = new Seyrek(); // sakin: maç durduruldu, telefonda kareler seyrelsin
let soz = null, once = 0; const yaziTipi = () => Promise.race([Promise.all(['italic 900 40px Anybody', '600 20px "Albert Sans"'].map(f => document.fonts.load(f, 'NĞŞİnerd0123').catch(() => 0))), new Promise(r => setTimeout(r, 1800))]);
const dokunma = () => matchMedia('(pointer: coarse)').matches; const sev = () => (D.ayar.kalite === 'oto' ? D.oto?.d ?? (dokunma() ? 1 : 2) : +D.ayar.kalite);
export const tema = () => { const t = document.documentElement.dataset.theme; return DUNYA[t] ? t : 'classic'; };
export function kaliteKur() { const s = oda.sahne; if (!s) return; s.otomatik = D.ayar.kalite === 'oto'; if (s.d !== sev()) s.derece(sev()); s.olcer = null; }
export const ayarKur = () => { const s = oda.sahne; if (!s) return; s.yardim = D.ayar.yardim; s.sarsG = azHareket() ? 0 : 1; };
export function odaAc() {
  return soz ||= (async () => {
    const [{ Sahne }] = await Promise.all([import('./sahne.js?v=19'), yaziTipi()]), t = document.getElementById('saha'), s = oda.sahne = new Sahne(t, { derece: sev(), otomatik: D.ayar.kalite === 'oto' }); ayarKur(); s.azaldi = d => { D.oto = { d }; sakla(); };
    new ResizeObserver(() => { s.boyut(); try { oda.kare?.(.001); } catch { } }).observe(t); /* boyu değişen tuval boşalır; aynı karede yeniden çizilmezse ekran bir an kararır */ t.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 500); }); requestAnimationFrame(dongu); return s;
  })();
}
function dongu(t) { requestAnimationFrame(dongu); const menu = !document.documentElement.classList.contains('oyunda'), sakin = menu || oda.sakin; if (seyrek.atla(t, sakin, menu)) return; if (oda.sahne) oda.sahne.sakin = sakin; const g = t - once; once = t; if (document.hidden || g > 500) return; const dt = Math.min(.05, Math.max(.001, g / 1000)); if (!oda.kare) return; const T = oda.sahne.tuval, en = T.width; try { oda.kare(dt); if (T.width !== en) oda.kare(.001); } catch (e) { if (!oda.hata) { oda.hata = e; console.error(e); } } }
/** Kortu kurar (aynıysa dokunmaz). Dönen: değişti mi */
export function kort(d = tema(), spor = D.spor) { const s = oda.sahne; if (!s) return false; const v = oda.dunya !== d || oda.spor !== spor; document.documentElement.dataset.kort = d; if (v) { s.dunyaKur(d, spor); oda.dunya = d; oda.spor = spor; } return v; }
/** Sayfaların arkasındaki sakin sahne. mod: ana | dolap. rakip: karşıda duran */
export function vitrin(mod = 'ana', { d = tema(), spor = D.spor, rakip = RAKIP.find(r => r.dunya === d) || RAKIP[0], tabela = null } = {}) {
  const s = oda.sahne; if (!s) return; kort(d, spor); const tn = spor === 'tenis'; s.macBagla(null); s.nisan = null; s.mod = mod; s.kutK = 0; const b = giyim(D.secim); s.oyuncular([b, rakipGiyim(rakip)]); s.tabelaCiz(tabela || {});
  const V = (x, z) => { const v = s.k.position.clone(); v.set(x, 0, z); return v; }, [n, r] = s.o; if (mod === 'dolap') { n.yer = V(tn ? 0 : .2, tn ? 8.6 : 3.2); n.yon = 0; n.bak = null; r.yer = V(0, tn ? -14 : -9); r.kok.visible = false; } else if (mod === 'tanit') { r.yer = V(0, tn ? -8.6 : -2.3); r.yon = 0; r.bak = null; n.kok.visible = false; n.yer = V(0, 30); s.duran = [{ x: 0, z: 30 }, { x: 0, z: (tn ? -8.6 : -2.3 / 1.5) }]; s.kutK = 1; s.kutT = 0; } else { n.yer = tn ? V(2.6, 13.4) : V(2.05, 1.7); n.yon = tn ? 0.15 : .1; n.bak = null; r.yer = tn ? V(-1.4, -10.6) : V(-.5, -3); r.yon = 0; r.bak = n.kok.position; }
  s.kamKes = !oda.kare || oda.mod !== mod; oda.mod = mod; let k = 2.4 + Math.random() * 2; oda.kare = dt => { if ((k -= dt) < 0) { k = 5 + Math.random() * 5; const q = s.o[mod === 'tanit' ? 1 : 0]; if (q && !document.hidden) q.hisset(['selam', 'sevin', 'selam'][Math.floor(Math.random() * 3)], 1.6); } s.kare(dt, 1); };
}
