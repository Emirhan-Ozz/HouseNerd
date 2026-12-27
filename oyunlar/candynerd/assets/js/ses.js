// Sesler dosyadan gelmez, tarayıcıda üretilir: patlayan şeker, yuvarlanan oklava, fokurdayan kazan, vızıldayan arı.
import { D } from './kayit.js?v=17';
let ac = null, ana = null, gurultu = null; const son = {};
function hazirla() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); ana = ac.createGain(); ana.gain.value = .42; const s = ac.createDynamicsCompressor(); ana.connect(s); s.connect(ac.destination);
    gurultu = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const v = gurultu.getChannelData(0); for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume(); return true;
}
const zarf = (t, g, sure, atak = .006) => { const k = ac.createGain(); k.gain.setValueAtTime(.0001, t); k.gain.exponentialRampToValueAtTime(g, t + atak); k.gain.exponentialRampToValueAtTime(.0001, t + sure); k.connect(ana); return k; };
function ton(t, f, sure = .16, g = .25, tur = 'triangle', f2 = 0) { const o = ac.createOscillator(); o.type = tur; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure); o.connect(zarf(t, g, sure)); o.start(t); o.stop(t + sure + .03); return o; }
function hisir(t, f, sure, g = .4, q = 1, f2 = 0, tur = 'bandpass') { const n = ac.createBufferSource(), b = ac.createBiquadFilter(); n.buffer = gurultu; b.type = tur; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + sure); n.connect(b); b.connect(zarf(t, g, sure)); n.start(t, Math.random() * .5); n.stop(t + sure + .03); }
const DIZI = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093], nota = i => DIZI[Math.min(DIZI.length - 1, Math.max(0, i))];
const CAL = {
  sec: t => ton(t, 880, .05, .12, 'sine'), degis: t => { hisir(t, 900, .1, .18, .8, 2200); ton(t, 420, .09, .1, 'sine', 640); }, gecersiz: t => { ton(t, 190, .1, .2, 'square', 140); ton(t + .09, 150, .12, .18, 'square', 110); },
  patla: (t, z = 1) => { ton(t, nota(z - 1), .16, .26, 'triangle', nota(z - 1) * 1.5); ton(t, nota(z - 1) / 2, .1, .2, 'sine'); hisir(t, 2600, .05, .25, 1.4); }, dus: t => ton(t, 210 + Math.random() * 60, .06, .13, 'sine', 120), yagmur: t => { for (let i = 0; i < 12; i++) ton(t + i * .045, 700 + Math.random() * 900, .05, .07, 'sine'); },
  yeni: t => [784, 1047, 1319, 1568].forEach((f, i) => ton(t + i * .05, f, .2, .18)), donus: (t, i = 0) => ton(t, 600 + i * 24, .12, .2, 'triangle', 900 + i * 30),
  oklava: t => { hisir(t, 500, .34, .5, .7, 2600); ton(t, 130, .3, .22, 'sawtooth', 320); }, kazan: t => { ton(t, 150, .5, .6, 'sine', 38); hisir(t, 900, .42, .6, .5, 120, 'lowpass'); for (let i = 0; i < 5; i++) ton(t + .08 + i * .05, 260 + Math.random() * 340, .06, .13, 'sine', 700); },
  ari: t => { const o = ton(t, 205, .55, .1, 'sawtooth', 270), l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = 28; g.gain.value = 26; l.connect(g); g.connect(o.frequency); l.start(t); l.stop(t + .6); }, kon: t => ton(t, 1320, .1, .18, 'triangle', 1760),
  dahi: t => { [523, 659, 784, 988, 1175, 1568, 1976].forEach((f, i) => ton(t + i * .05, f, .3, .13, 'triangle')); ton(t, 90, .5, .2, 'sine', 360); }, birlesim: t => { [392, 494, 587, 784].forEach(f => ton(t, f, .5, .13, 'triangle')); hisir(t, 400, .4, .4, .5, 4000); },
  biskuvi: t => { hisir(t, 1800, .06, .5, 2); hisir(t + .035, 1100, .08, .4, 2); }, kavanoz: t => { ton(t, 2300, .22, .14, 'sine'); ton(t, 3420, .16, .09, 'sine'); hisir(t, 5200, .05, .2, 3); }, kase: t => { ton(t, 330, .14, .25, 'sine', 180); hisir(t, 700, .12, .3, 1); }, karamel: t => ton(t, 240, .24, .3, 'sine', 90), pamuk: t => hisir(t, 3200, .2, .22, .6, 900), pudra: t => hisir(t, 6200, .09, .2, 1.2), recel: t => ton(t, 180, .16, .3, 'sine', 420), yumurta: t => [880, 1109, 1319, 1760].forEach((f, i) => ton(t + i * .07, f, .28, .18)),
  bant: t => { hisir(t, 380, .22, .3, 2, 520); ton(t, 95, .2, .16, 'square'); }, don: t => ton(t, 220, .34, .2, 'sine', 660), karistir: t => { for (let i = 0; i < 7; i++) hisir(t + i * .09, 1600 + i % 2 * 900, .08, .28, 1.4); },
  yildiz: (t, i = 0) => { [784, 988, 1319].forEach((f, k) => ton(t + k * .03, f * [1, 1.12, 1.335][i], .4, .16)); hisir(t, 7000, .2, .1, 1); }, kazandi: t => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => ton(t + i * .1, f, i > 4 ? .5 : .2, .22)), kaybetti: t => [392, 370, 330, 262].forEach((f, i) => ton(t + i * .18, f, .3, .2, 'sine')),
  dugme: t => ton(t, 620, .07, .14, 'sine', 900), tik: t => ton(t, 1300, .04, .12, 'square'), kutu: t => { hisir(t, 900, .12, .4, 1); [659, 880, 1109, 1319, 1760].forEach((f, i) => ton(t + .1 + i * .06, f, .3, .16)); }, carp: (t, g = .1) => ton(t, 300 + Math.random() * 200, .05, g, 'sine', 160),
};
const ARA = { patla: 30, dus: 35, degis: 0, carp: 45, pudra: 50, tik: 0 };
export function cal(ad, x) {
  if (!D.ayar.ses || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return; const z = performance.now(); if (z - (son[ad] || 0) < (ARA[ad] ?? 60)) return; son[ad] = z;
  try { if (hazirla()) CAL[ad](ac.currentTime + .004, x); } catch { /* ses çıkmasa da oyun sürer */ }
}
export const titre = ms => { if (D.ayar.ses && navigator.vibrate && matchMedia('(pointer: coarse)').matches) navigator.vibrate(ms); };
