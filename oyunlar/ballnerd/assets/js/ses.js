// Sesler dosyadan gelmez, tarayıcıda üretilir. ses('top', şiddet 0-1, yön -1..1)
import { D } from './kayit.js?v=14';
let ac = null, ana = null, hisi = null, cikis = null; const son = {};
function hazirla() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); ana = ac.createGain(); ana.gain.value = .5; const s = ac.createDynamicsCompressor(); ana.connect(s); s.connect(ac.destination);
    // küçük bir oda yankısı: topların sesi boşlukta değil salonda duyulsun
    const y = ac.createConvolver(), n = Math.floor(ac.sampleRate * .7), b = ac.createBuffer(2, n, ac.sampleRate); for (let k = 0; k < 2; k++) { const v = b.getChannelData(k); for (let i = 0; i < n; i++) v[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4; } y.buffer = b; const yg = ac.createGain(); yg.gain.value = .16; ana.connect(yg); yg.connect(y); y.connect(s);
    hisi = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const v = hisi.getChannelData(0); for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume(); return true;
}
const zarf = (t, g, sure, atak = .003) => { const k = ac.createGain(); k.gain.setValueAtTime(.0001, t); k.gain.exponentialRampToValueAtTime(Math.max(.0002, g), t + atak); k.gain.exponentialRampToValueAtTime(.0001, t + sure); k.connect(cikis); return k; };
function ton(t, f, sure = .16, g = .25, tur = 'triangle', f2 = 0) { const o = ac.createOscillator(); o.type = tur; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure); o.connect(zarf(t, g, sure)); o.start(t); o.stop(t + sure + .03); }
function hisir(t, f, sure, g = .4, q = 1, f2 = 0, tur = 'bandpass') { const n = ac.createBufferSource(), b = ac.createBiquadFilter(); n.buffer = hisi; b.type = tur; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + sure); n.connect(b); b.connect(zarf(t, g, sure)); n.start(t, Math.random() * .5); n.stop(t + sure + .03); }
const N = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
const CAL = {
  // fenolik topların tok "tık"ı: birbirine uyumsuz üç kısa ton ve bir tutam hışırtı
  top: (t, x) => { const g = .06 + x * .5, k = 1 + Math.random() * .04; ton(t, 2350 * k, .035 + x * .02, g, 'sine'); ton(t, 3890 * k, .022, g * .6, 'sine'); ton(t, 1180 * k, .05, g * .45, 'sine'); hisir(t, 5200, .012, g * .7, .8); },
  vur: (t, x) => { ton(t, 880, .045, .16 + x * .3, 'sine', 420); ton(t, 210, .09, .14 + x * .34, 'triangle', 120); hisir(t, 2400, .03, .1 + x * .3, .9); },
  bant: (t, x) => { ton(t, 128, .13, .1 + x * .4, 'sine', 62); hisir(t, 420, .07, .07 + x * .28, .8, 180); },
  cep: (t, x) => { hisir(t, 900, .06, .2 + x * .2, 1.2, 400); ton(t + .02, 240, .12, .3, 'sine', 110); ton(t + .11, 1500, .03, .16, 'sine'); ton(t + .2, 1350, .03, .1, 'sine'); hisir(t + .1, 300, .42, .14, 1.4, 160); },
  tebesir: t => { for (let i = 0; i < 4; i++) hisir(t + i * .085, 3300 + i % 2 * 700, .06, .12, 2.6); }, cek: (t, x = 0) => hisir(t, 700 + x * 900, .03, .035, 3), falso: t => ton(t, 660, .03, .06, 'sine'),
  dugme: t => { ton(t, 520, .05, .1, 'sine', 640); hisir(t, 2600, .02, .06); }, koy: t => { ton(t, 330, .06, .16, 'sine', 190); hisir(t, 900, .03, .1); }, geri: t => hisir(t, 1500, .16, .1, 1, 500),
  iyi: (t, x = 0) => { const i = Math.min(8, Math.round(x)); ton(t, N[4 + i], .14, .16); ton(t + .07, N[6 + i], .24, .16); }, faul: t => { ton(t, 233, .2, .16, 'sawtooth', 175); ton(t + .14, 165, .34, .15, 'sawtooth', 116); }, sira: t => ton(t, 587, .16, .09, 'sine'), az: t => ton(t, 990, .06, .12, 'square'),
  yildiz: (t, x = 0) => { ton(t, N[7 + x * 2], .3, .2); ton(t, N[9 + x * 2], .34, .14); hisir(t, 6000, .2, .05, .6); }, kazan: t => { [0, 2, 4, 7, 9, 12].forEach((n, i) => { ton(t + i * .09, N[n], .34, .2); ton(t + i * .09, N[n] / 2, .3, .1, 'sine'); }); CAL.alkis(t + .3); }, kaybet: t => [7, 5, 3, 0].forEach((n, i) => ton(t + i * .16, N[n], .3, .16)),
  alkis: t => { for (let i = 0; i < 46; i++) hisir(t + Math.random() * 1.5, 900 + Math.random() * 1700, .035, .06 + .1 * Math.random() * (1 - i / 60), 1.4); }, ooo: t => { ton(t, 300, .5, .07, 'sawtooth', 190); hisir(t, 500, .5, .1, 2, 260); }, cikart: t => { hisir(t, 1800, .16, .16, .8, 4200); ton(t + .12, N[9], .22, .16); ton(t + .2, N[11], .3, .14); },
};
export function ses(ad, x, yon = 0, bek = 0) { if (!D.ayar.ses || document.hidden) return; const s = performance.now(); if (s - (son[ad] || 0) < 14 && !bek) return; son[ad] = s; try { if (hazirla()) { cikis = ana; if (yon && ac.createStereoPanner) { cikis = ac.createStereoPanner(); cikis.pan.value = Math.max(-1, Math.min(1, yon)); cikis.connect(ana); } CAL[ad]?.(ac.currentTime + bek, x); cikis = ana; } } catch { /* ses yoksa oyun sessiz sürer */ } }
export const titre = d => { if (D.ayar.ses && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(d); } catch { /* yok */ } };
