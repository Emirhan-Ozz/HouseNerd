// Nerdy'nin sayfadaki hayatı (WordNerd'deki gibi): kartın arkasından bakar, sayfanın altında gezer, ipucu fısıldar, uzun süre dokunulmazsa uyur.
// Oyun oynanırken hiçbiri olmaz. "Nerdy sayfada gezinsin" ayarından kapatılır (D.ayar.gezin).
const rnd = (a, b) => a + Math.random() * (b - a), sec = l => l[Math.floor(Math.random() * l.length)], bekle = ms => new Promise(r => setTimeout(r, ms));
let C = null, uyku = false, uykuS = 0, ipucu = 0, sayfaNo = 0, son = null;
const gezer = () => C.D.ayar.gezin !== false, hepsi = () => [...document.querySelectorAll('.nerdy')].filter(e => WN.nerdyKnown(e) && e.offsetWidth && !e.closest('.ek-yaris, dialog'));
const mesgul = () => document.hidden || document.querySelector('dialog[open]') || document.documentElement.classList.contains('yalniz-tema');
const uyut = e => WN.nerdyReact(e, 'sleep', Infinity), poz = (e, h) => { WN.nerdy(e, h); if (uyku) uyut(e); };
const fisilda = e => { if (ipucu < 3 && !uyku && C.ipucu) { ipucu++; WN.nerdySay(e, sec(C.ipucu()), 5200); } };
function uyan() {
  clearTimeout(uykuS); uykuS = setTimeout(() => { if (C.mesgul?.()) return; uyku = true; hepsi().filter(e => e.dataset.anim !== 'walk').forEach(uyut); }, 75000);
  if (!uyku) return; uyku = false; hepsi().forEach(e => WN.nerdyReact(e, 'surprise', 1100));
}
async function raf(once, no) {
  const r = document.createElement('div'); r.className = 'ek-raf'; r.innerHTML = '<i><span class="nerdy" data-anim="peek" aria-hidden="true"></span></i>'; once.before(r); const e = r.querySelector('.nerdy'), yer = () => r.style.setProperty('--at', rnd(.5, .9).toFixed(3)), var_ = () => no === sayfaNo && r.isConnected && gezer(); yer(); C.canlandir(r); await bekle(500); r.classList.add('up');
  const tasi = async () => { r.classList.remove('up'); await bekle(rnd(700, 1700)); yer(); await bekle(60); poz(e, Math.random() < .3 ? 'wave' : 'peek'); r.classList.add('up'); }; let kac = 0; e.addEventListener('click', () => { clearTimeout(kac); kac = setTimeout(tasi, 2300); });
  if (C.azHareket()) return; for (let n = 1; var_(); n++) { await bekle(rnd(9000, 15000)); if (!var_()) return; if (mesgul() || uyku || e.matches(':hover') || r.querySelector('.say.show')) continue; if (n % 3 === 1) fisilda(e); else await tasi(); }
}
async function yol(kap, no) {
  const y = document.createElement('div'); y.className = 'ek-yol'; y.innerHTML = '<span class="nerdy ek-gezer" data-anim="idle" aria-hidden="true"></span>'; kap.append(y); C.canlandir(y); const e = y.firstElementChild, var_ = () => no === sayfaNo && e.isConnected && gezer(), alan = () => Math.max(0, y.clientWidth - e.offsetWidth - 16); let x = rnd(.3, .7) * alan(), varis = null;
  const git = (n, sn) => { e.style.transition = `transform ${sn}s linear`; e.style.transform = `translateX(${Math.round(n)}px)`; }; git(x, 0); e.addEventListener('pointerenter', () => { if (!varis) return; x = new DOMMatrix(getComputedStyle(e).transform).m41; git(x, 0); varis(); });
  while (var_()) {
    await bekle(rnd(3500, 8000)); if (!var_()) return; if (mesgul() || uyku || e.matches(':hover')) continue; const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue;
    if (Math.random() < .62) { const n = rnd(.12, .88) * alan(), sn = Math.abs(n - x) / 62; if (sn < 1) continue; WN.nerdyFace(e, n > x ? 1 : -1); WN.nerdy(e, 'walk'); git(n, sn); x = n; await new Promise(ok => { varis = ok; setTimeout(ok, sn * 1000); }); varis = null; WN.nerdyFace(e, 1); poz(e, 'idle'); }
    else { WN.nerdy(e, sec(['idle', 'idle', 'wave', 'read', 'juggle', 'dance', 'think', 'flick'])); if (Math.random() < .35) fisilda(e); }
  }
}
/** Her sayfa çizildikten sonra çağrılır. onune: arkasından bakacağı öge (yoksa bakmaz)   kap: altında gezeceği kutu (yoksa gezmez) */
export function hayatSayfa(o = {}) { sayfaNo++; son = o; document.querySelectorAll('.ek-raf, .ek-yol').forEach(e => e.remove()); if (!gezer()) return; const no = sayfaNo; if (o.onune) raf(o.onune, no); if (o.kap && !C.azHareket()) yol(o.kap, no); }
export const hayatAyari = () => { if (son) hayatSayfa(son); };
export function hayatKur(c) { C = c; if (!C.azHareket()) { for (const t of ['pointerdown', 'pointermove', 'keydown', 'scroll']) addEventListener(t, uyan, { passive: true }); uyan(); } document.addEventListener('input', e => { if (!e.target.matches?.('input, textarea')) return; const r = e.target.getBoundingClientRect(); WN.nerdyLook?.(r.left + Math.min(r.width - 10, 14 + (e.target.value || '').length * 9), r.top + r.height / 2); }); }
