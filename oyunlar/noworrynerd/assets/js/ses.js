// Sesler dosyadan gelmez, tarayıcıda üretilir. ses('dogru') gibi çağrılır; ikinci sayı çoğu seste perdeyi yükseltir.
import { D } from './kayit.js?v=12';
let ac = null, ana = null, hisi = null; const son = {};
function hazirla() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); ana = ac.createGain(); ana.gain.value = .4; const s = ac.createDynamicsCompressor(); ana.connect(s); s.connect(ac.destination);
    hisi = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const v = hisi.getChannelData(0); for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume(); return true;
}
const zarf = (t, g, sure, atak = .006) => { const k = ac.createGain(); k.gain.setValueAtTime(.0001, t); k.gain.exponentialRampToValueAtTime(g, t + atak); k.gain.exponentialRampToValueAtTime(.0001, t + sure); k.connect(ana); return k; };
function ton(t, f, sure = .16, g = .25, tur = 'triangle', f2 = 0) { const o = ac.createOscillator(); o.type = tur; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure); o.connect(zarf(t, g, sure)); o.start(t); o.stop(t + sure + .03); }
function hisir(t, f, sure, g = .4, q = 1, f2 = 0, tur = 'bandpass') { const n = ac.createBufferSource(), b = ac.createBiquadFilter(); n.buffer = hisi; b.type = tur; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + sure); n.connect(b); b.connect(zarf(t, g, sure)); n.start(t, Math.random() * .5); n.stop(t + sure + .03); }
/** Beş sesli dizi: yan yana hangi iki nota çalsa kulağa hoş gelir */
const DIZI = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760], perde = i => DIZI[Math.max(0, Math.min(DIZI.length - 1, Math.round(i)))];
const CAL = {
  dugme: t => { ton(t, 520, .06, .12, 'sine', 700); hisir(t, 2600, .03, .08); }, tik: t => ton(t, 900, .04, .1, 'square'), tok: t => { ton(t, 170, .09, .3, 'sine', 90); hisir(t, 700, .04, .15); },
  dogru: (t, x = 0) => { ton(t, perde(5 + x), .12, .22); ton(t + .07, perde(7 + x), .2, .22); }, yanlis: t => { ton(t, 200, .14, .2, 'sawtooth', 130); ton(t + .1, 150, .2, .18, 'sawtooth', 95); },
  patla: (t, x = 0) => { hisir(t, 1400 + x * 120, .07, .4, 1.4, 500); ton(t, 420 + x * 40, .07, .22, 'sine', 180); }, pit: (t, x = 0) => { hisir(t, 2100 + Math.random() * 900, .035, .35, 2.4); ton(t, 760 + Math.random() * 220 + x * 20, .045, .16, 'sine', 320); },
  zip: t => ton(t, 300, .14, .16, 'sine', 900), vin: t => hisir(t, 500, .22, .22, 1.2, 2600), duss: t => ton(t, 700, .26, .16, 'sine', 160), guk: t => { ton(t, 90, .4, .5, 'sine', 40); hisir(t, 300, .3, .5, .7, 80, 'lowpass'); },
  yut: (t, x = 0) => { ton(t, 300 + x * 14, .08, .2, 'sine', 560 + x * 14); }, kaz: t => { hisir(t, 900, .12, .35, .8, 300); ton(t, 140, .08, .2, 'sine', 80); }, sandik: t => [5, 7, 9, 12].forEach((n, i) => ton(t + i * .07, perde(n), .22, .2)),
  para: t => { ton(t, 1320, .07, .14, 'square'); ton(t + .06, 1760, .18, .12, 'square'); }, zar: t => { for (let i = 0; i < 5; i++) hisir(t + i * .07, 1500 + Math.random() * 900, .03, .3, 3); }, nota: (t, x) => { ton(t, x, .42, .3, 'triangle'); ton(t, x * 2, .2, .06, 'sine'); }, vrak: (t, x) => { ton(t, x, .16, .2, 'sawtooth', x * 1.12); ton(t + .1, x * 1.05, .22, .16, 'square', x); },
  tepe: t => [0, 4, 7, 9, 12].forEach((n, i) => ton(t + i * .055, perde(n), .18, .16)), madalya: (t, x = 0) => { ton(t, perde(7 + x * 2), .3, .22); ton(t, perde(9 + x * 2), .34, .16); hisir(t, 6000, .2, .06, .6); }, bitti: t => [9, 7, 5, 2].forEach((n, i) => ton(t + i * .1, perde(n), .22, .18)), renk: t => { hisir(t, 400, .5, .25, .8, 3600); [2, 5, 7, 10, 12].forEach((n, i) => ton(t + .08 + i * .07, perde(n), .4, .14)); },
  gok: t => { hisir(t, 160, 1.1, .5, .5, 60, 'lowpass'); }, su: t => hisir(t, 700, .24, .24, 1.4, 1500), miyav: t => ton(t, 620, .3, .16, 'sawtooth', 420), klavye: t => hisir(t, 3200, .025, .22, 2), cizik: t => hisir(t, 3000, .12, .12, 4, 2200), sayac: t => { ton(t, 440, .08, .2, 'square'); }, basla: t => { ton(t, 880, .3, .22, 'square'); },
};
export function ses(ad, x, bek = 0) { if (!D.ayar.ses || document.hidden) return; const s = performance.now(); if (s - (son[ad] || 0) < 22 && !bek) return; son[ad] = s; try { if (hazirla()) CAL[ad]?.(ac.currentTime + bek, x); } catch { /* ses yoksa oyun sessiz sürer */ } }
export const titre = d => { if (D.ayar.ses) try { navigator.vibrate?.(d); } catch { /* yok */ } };
export { perde };
