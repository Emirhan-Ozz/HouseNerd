// Sesler dosyadan gelmez, tarayıcıda üretilir: ahşaba vuran taş, alış, şah, zafer.
import { D } from './kayit.js?v=26';
let ac = null, ana = null, gurultu = null;
function hazirla() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    ac = new A(); ana = ac.createGain(); ana.gain.value = .5; const s = ac.createDynamicsCompressor(); ana.connect(s); s.connect(ac.destination);
    gurultu = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const v = gurultu.getChannelData(0); for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume();
  return true;
}
/** Kısa tok vuruş: süzgeçten geçmiş gürültü + alçalan ton */
function tok(t, { f = 900, q = 1.2, g = .9, sure = .07, ton = 190, tg = .7 } = {}) {
  const n = ac.createBufferSource(), b = ac.createBiquadFilter(), k = ac.createGain(); n.buffer = gurultu; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
  k.gain.setValueAtTime(g, t); k.gain.exponentialRampToValueAtTime(.001, t + sure); n.connect(b); b.connect(k); k.connect(ana); n.start(t); n.stop(t + sure + .02);
  const o = ac.createOscillator(), m = ac.createGain(); o.frequency.setValueAtTime(ton, t); o.frequency.exponentialRampToValueAtTime(ton * .55, t + sure * 1.4); m.gain.setValueAtTime(tg, t); m.gain.exponentialRampToValueAtTime(.001, t + sure * 1.6); o.connect(m); m.connect(ana); o.start(t); o.stop(t + sure * 1.7);
}
function nota(t, f, sure = .16, g = .28, tur = 'triangle') { const o = ac.createOscillator(), k = ac.createGain(); o.type = tur; o.frequency.value = f; k.gain.setValueAtTime(.0001, t); k.gain.exponentialRampToValueAtTime(g, t + .012); k.gain.exponentialRampToValueAtTime(.0001, t + sure); o.connect(k); k.connect(ana); o.start(t); o.stop(t + sure + .03); }
const CAL = {
  hamle: t => tok(t), rakip: t => tok(t, { f: 700, ton: 160 }),
  al: t => { tok(t, { f: 1500, g: 1, sure: .05, ton: 260 }); tok(t + .055, { f: 650, ton: 140, sure: .1 }); },
  sah: t => { tok(t); nota(t + .04, 740, .14, .22); nota(t + .13, 988, .2, .22); },
  rok: t => { tok(t); tok(t + .11, { f: 760, ton: 170 }); },
  terfi: t => { tok(t); [659, 831, 988, 1319].forEach((f, i) => nota(t + .05 + i * .06, f, .2, .2)); },
  basla: t => { nota(t, 392, .14); nota(t + .11, 523, .22); },
  kazan: t => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(t + i * .1, f, i > 3 ? .4 : .18, .26)),
  kaybet: t => [392, 349, 311, 262].forEach((f, i) => nota(t + i * .16, f, .28, .2, 'sine')),
  berabere: t => { nota(t, 440, .25, .2, 'sine'); nota(t + .16, 440, .3, .2, 'sine'); },
  dogru: t => { nota(t, 784, .12, .22); nota(t + .08, 1175, .22, .22); },
  yanlis: t => { nota(t, 196, .16, .3, 'sawtooth'); nota(t + .1, 156, .24, .26, 'sawtooth'); },
  tik: t => nota(t, 1200, .04, .12, 'square'), kombo: t => [880, 1109, 1319, 1760].forEach((f, i) => nota(t + i * .045, f, .14, .18)),
  gecersiz: t => nota(t, 130, .1, .2, 'square'), haber: t => { nota(t, 880, .1, .18); nota(t + .1, 1320, .22, .18); },
};
export function cal(ad) { if (!D.ayar.ses || !navigator.userActivation?.hasBeenActive && navigator.userActivation) return; try { if (hazirla()) CAL[ad](ac.currentTime + .005); } catch { /* ses çıkmasa da oyun sürer */ } }
/** Hamlenin sesini SAN yazısından seç */
export const hamleSesi = (san, rakip = false) => cal(/[+#]/.test(san) ? 'sah' : san.includes('=') ? 'terfi' : san.includes('x') ? 'al' : san[0] === 'O' ? 'rok' : rakip ? 'rakip' : 'hamle');
export const titre = ms => { if (D.ayar.ses && navigator.vibrate && matchMedia('(pointer: coarse)').matches) navigator.vibrate(ms); };
