// Tarayıcıda deneme sürücüsü:  S = await import('./test/surucu.js');  await S.oyna('kule', 8)
// Her oyunun bot() işlevi oyunu kendi kendine oynar; hiz, bir karede kaç adım atılacağını söyler.
export const w = ms => new Promise(r => setTimeout(r, ms)), hatalar = []; addEventListener('error', e => hatalar.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', e => hatalar.push('söz: ' + (e.reason?.stack || e.reason)));
const eskiH = console.error; console.error = (...a) => { hatalar.push(a.map(x => x?.stack || x).join(' ').slice(0, 300)); eskiH(...a); };
export const git = async yol => { location.hash = '#/' + yol; await w(700); };
export async function ac(id, ek = '') { if (location.hash === '#/oyna/' + id + ek) { location.hash = '#/oyunlar'; await w(500); } WN.oyunT = null; await git('oyna/' + id + ek); for (let i = 0; i < 50 && !WN.oyunT; i++) await w(100); return WN.oyunT; }
/** Oyunu baştan sona botla oynar. sn: en çok bu kadar oyun saniyesi. Zamanı elle ilerletir, sekme arkada olsa da çalışır */
export async function oyna(id, { sn = 900, ek = '' } = {}) {
  const t = await ac(id, ek); WN.sonuc = null; const s = t.s; s.hiz = 9; const b = t.basla(); for (let i = 0; i < 60 && t.hal !== 'oyun'; i++) await w(50); await b; s.dur = true; const f = 1 / 60; let n = 0; while (!s.bittiMi && n < sn * 60) { for (let i = 0; i < 40 && !s.bittiMi; i++, n++) { s.adim(f); if (!s.bittiMi) s.oyun.bot(); } await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } await w(120); return { id, puan: s.puan, md: WN.sonuc?.md, sn: Math.round(n / 60), bitti: s.bittiMi };
}
export const tasma = () => { const g = document.documentElement.clientWidth; return [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > g + 1 || r.left < -1) && !e.closest('svg, .ada, .konfeti'); }).slice(0, 8).map(e => e.className + ' ' + Math.round(e.getBoundingClientRect().right)); };
