// Sesler ve müzik dosyadan gelmez, tarayıcıda üretilir. ses('simit', sıra)   muzik(true)
import { D } from './kayit.js?v=19'; import { Muzik } from './muzik.js?v=19';
let ac = null, ana = null, muzikK = null, hisi = null, cikis = null; const son = {};
function hazirla() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); const s = ac.createDynamicsCompressor(); s.connect(ac.destination); ana = ac.createGain(); ana.gain.value = .5; ana.connect(s); muzikK = ac.createGain(); muzikK.gain.value = 0; muzikK.connect(s);
    hisi = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const v = hisi.getChannelData(0); for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume(); return true;
}
const zarf = (t, g, sure, atak = .003, nere = cikis) => { const k = ac.createGain(); k.gain.setValueAtTime(.0001, t); k.gain.exponentialRampToValueAtTime(Math.max(.0002, g), t + atak); k.gain.exponentialRampToValueAtTime(.0001, t + sure); k.connect(nere); return k; };
function ton(t, f, sure = .16, g = .25, tur = 'triangle', f2 = 0) { const o = ac.createOscillator(); o.type = tur; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure); o.connect(zarf(t, g, sure)); o.start(t); o.stop(t + sure + .03); }
function hisir(t, f, sure, g = .4, q = 1, f2 = 0, tur = 'bandpass', nere = cikis) { const n = ac.createBufferSource(), b = ac.createBiquadFilter(); n.buffer = hisi; b.type = tur; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + sure); n.connect(b); b.connect(zarf(t, g, sure, .003, nere)); n.start(t, Math.random() * .5); n.stop(t + sure + .03); }
const N = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
const CAL = {
  simit: (t, x = 0) => { const f = N[5 + Math.min(9, x)]; ton(t, f, .1, .13, 'sine'); ton(t, f * 2, .06, .07, 'triangle'); hisir(t, 5200, .025, .05, 1.2); },
  zipla: (t, k = 1) => { ton(t, 230 * k, .2, .2, 'triangle', 560 * k); hisir(t, 1200, .12, .08, 1, 2600); if (k > 1) for (let i = 0; i < 3; i++) ton(t + .05 + i * .05, 380 + i * 160, .07, .1, 'square'); },
  indi: t => { ton(t, 130, .09, .22, 'sine', 70); hisir(t, 500, .06, .13, .8); }, kay: t => hisir(t, 2600, .42, .2, .7, 700), serit: t => hisir(t, 900, .13, .15, 1.1, 2200), kenar: t => ton(t, 150, .08, .16, 'square', 110),
  adim: (t, x) => { hisir(t, x ? 1500 : 1250, .028, .05, 1.6); ton(t, 105, .035, .05, 'sine', 70); },
  guc: t => [0, 2, 4, 7, 9].forEach((n, i) => ton(t + i * .055, N[n + 3], .2, .17)), gucBitti: t => { ton(t, 523, .12, .12, 'triangle', 440); ton(t + .12, 392, .18, .12, 'triangle', 330); }, harf: (t, n = 1) => { ton(t, N[3 + n], .16, .2); ton(t + .09, N[5 + n], .26, .2); hisir(t, 6000, .16, .05, .6); },
  kelime: t => { [0, 2, 4, 5, 7, 9, 11, 12].forEach((n, i) => ton(t + i * .07, N[n], .3, .18)); hisir(t + .4, 6500, .5, .07, .5); }, kilpayi: t => { hisir(t, 3200, .16, .16, 1.4, 900); ton(t + .04, 988, .1, .12, 'square', 1319); },
  sendele: t => { ton(t, 190, .16, .3, 'sawtooth', 80); hisir(t, 700, .14, .3, .7, 240); ton(t + .16, 620, .2, .1, 'triangle', 300); }, carpti: t => { ton(t, 120, .3, .5, 'sine', 42); hisir(t, 420, .26, .5, .6, 130); hisir(t + .02, 2600, .12, .25, .8); [880, 1175, 988].forEach((f, i) => ton(t + .28 + i * .11, f, .12, .08, 'sine')); },
  yakalandi: t => { for (let i = 0; i < 3; i++) { hisir(t + i * .13, 1500, .07, .32, 1, 500); ton(t + i * .13, 170 - i * 20, .1, .28, 'square', 90); } ton(t + .5, 330, .5, .15, 'sawtooth', 110); }, kirdi: t => { hisir(t, 900, .3, .42, .5, 200); ton(t, 700, .1, .24, 'square', 260); for (let i = 0; i < 5; i++) hisir(t + .08 + i * .06, 2400 - i * 260, .05, .16, 2); },
  marti: t => { for (let i = 0; i < 3; i++) ton(t + i * .17, 1350, .13, .1, 'sawtooth', 820); }, can: t => { for (let i = 0; i < 2; i++) { ton(t + i * .2, 1568, .34, .13, 'sine'); ton(t + i * .2, 2637, .2, .07, 'sine'); } }, semt: t => { CAL.can(t); ton(t + .1, N[5], .4, .13); ton(t + .24, N[7], .5, .13); },
  dugme: t => { ton(t, 520, .05, .1, 'sine', 640); hisir(t, 2600, .02, .06); }, say: (t, x = 0) => ton(t, x ? 880 : 587, x ? .3 : .12, .2, 'triangle'), para: t => { for (let i = 0; i < 4; i++) ton(t + i * .05, N[8 + i], .09, .1, 'sine'); }, olmaz: t => { ton(t, 196, .12, .16, 'square', 170); ton(t + .12, 165, .18, .16, 'square', 140); },
  gorev: t => { [4, 7, 9].forEach((n, i) => { ton(t + i * .09, N[n], .3, .18); ton(t + i * .09, N[n] * 1.5, .2, .06, 'sine'); }); }, rekor: t => { [0, 2, 4, 7, 9, 12].forEach((n, i) => { ton(t + i * .09, N[n], .34, .2); ton(t + i * .09, N[n] / 2, .3, .1, 'sine'); }); }, cikart: t => { hisir(t, 1800, .16, .16, .8, 4200); ton(t + .12, N[9], .22, .16); ton(t + .2, N[11], .3, .14); },
};
export function ses(ad, x, bek = 0) { if (!D.ayar.ses || document.hidden) return; const s = performance.now(); if (s - (son[ad] || 0) < 22 && !bek) return; son[ad] = s; try { if (hazirla()) { cikis = ana; CAL[ad]?.(ac.currentTime + bek, x); } } catch { /* ses yoksa oyun sessiz sürer */ } }
export const titre = d => { if (D.ayar.ses && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(d); } catch { /* yok */ } };

/* ---------- müzik: çalan muzik.js, nota sarkilar.js ---------- */
let calan = 0, motor = null, istek = ['istanbul', 0];
const kur = () => { try { motor.planla(ac.currentTime + .28); } catch { /* müzik yoksa sessiz sürer */ } };
/** Koşu müziği. no: mekân, tema: temanın adı; verilmezse kaldığı şarkıdan sürer */
export function muzik(ac_, no, tema) { if (no !== undefined) istek = [tema || istek[0], no]; if (!ac_ || !D.ayar.muzik) { if (calan) { clearInterval(calan); calan = 0; motor.cal_(true); muzikK.gain.cancelScheduledValues(ac.currentTime); muzikK.gain.setTargetAtTime(0, ac.currentTime, .1); } return; } try { if (!hazirla()) return; motor ||= new Muzik(ac, muzikK); motor.basla(...istek); muzikK.gain.cancelScheduledValues(ac.currentTime); muzikK.gain.setTargetAtTime(.165, ac.currentTime, .12); if (!calan) { motor.cal_(); calan = setInterval(kur, 60); kur(); } } catch { /* müzik yoksa sessiz sürer */ } }
/** h: 0-1, koşu hızlandıkça tempo artar ve yeni çalgılar girer. uc: martıyla uçarken davul susar */
export const tempo = (h, uc = false) => { if (motor) { motor.hiz = h; motor.uc = uc; } };
