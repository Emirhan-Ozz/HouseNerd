// Bütün sesler burada üretilir, ses dosyası yok. Yan daireden gelen ses o yandaki hoparlörden duyulur.
let ac = null, cikis = null, acik = true;
export const sesAyarla = v => { acik = v; };
const hazir = () => {
  if (!acik) return false;
  try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); cikis = ac.createDynamicsCompressor(); cikis.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return true; } catch { return false; }
};
/** yan: -1 sol, 1 sağ. boguk: duvar arkasından geliyormuş gibi tizleri kes */
const yol = (yan = 0, boguk = 0) => { let s = cikis; if (yan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = yan; p.connect(s); s = p; } if (boguk) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = boguk; f.connect(s); s = f; } return s; };
const ton = (f, t, sure, guc, tur = 'sine', f2 = f, hedef = cikis) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = tur; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + sure * .7); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + sure); o.connect(g).connect(hedef); o.start(t); o.stop(t + sure + .05); };
const hisirti = (t, sure, guc, f1, f2, q = .8, hedef = cikis) => { const n = Math.ceil(ac.sampleRate * sure), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; k.type = 'bandpass'; k.Q.value = q; k.frequency.setValueAtTime(f1, t); k.frequency.linearRampToValueAtTime(f2, t + sure); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc, t + sure * .25); g.gain.linearRampToValueAtTime(0, t + sure); s.connect(k).connect(g).connect(hedef); s.start(t); };
const damlat = (t, h = cikis, k = 1) => ton(900 * k, t, .13, .2, 'sine', 1900 * k, h);
const gum = (t, h = cikis, guc = .5) => { ton(130, t, .24, guc, 'sine', 48, h); ton(360, t, .11, guc * .4, 'triangle', 190, h); hisirti(t, .05, guc * .3, 900, 400, .7, h); };

const KOMSU = {
  1: t => { hisirti(t, 1, .09, 2600, 3400); [0, .16, .3].forEach((d, i) => ton([392, 494, 587][i], t + d, .5, .12, 'triangle')); },
  2: t => { hisirti(t, .7, .14, 500, 1800); [0, .14, .3].forEach((d, i) => damlat(t + d, cikis, .7 + i * .2)); [330, 392, 330, 494].forEach((f, i) => ton(f, t + .35 + i * .16, .28, .09, 'sine')); },
  3: t => { [0, .1, .18, .3, .38].forEach((d, i) => ton(260 + i * 60, t + d, .12, .14, 'sine', 620 + i * 80)); ton(150, t + .5, .7, .14, 'sawtooth', 147, yol(0, 500)); },
  4: t => [0, .22, .33, .55, .77, .88].forEach((d, i) => gum(t + d, cikis, i % 3 ? .34 : .6)),
  5: t => { for (let i = 0; i < 12; i++) { const d = i * .07 + Math.random() * .05; ton(700 + Math.random() * 900, t + d, .06, .16, 'square', 200); hisirti(t + d, .04, .2, 1800, 900); } },
  6: t => { for (let i = 0; i < 9; i++) gum(t + i * .095, cikis, .2); hisirti(t, .95, .1, 300, 900); damlat(t + .9); },
  7: t => [0, .5].forEach(d => { ton(420, t + d, .44, .13, 'sawtooth', 640, yol(0, 1700)); ton(424, t + d + .2, .3, .1, 'sawtooth', 330, yol(0, 1500)); }),
};
export const ses = {
  /** duyulan: bit 0 koku, 1 su, 2 soldan ses, 3 sağdan ses */
  dinle(d) {
    if (!hazir()) return; const t = ac.currentTime; ton(1500, t, .09, .07, 'sine', 1300); ton(2250, t, .14, .03);
    if (!d) { [.55, .62, .69, 1.1, 1.17, 1.24].forEach(x => ton(4300, t + x, .05, .06)); return; }
    if (d & 1) [.3, .5, .95].forEach(x => hisirti(t + x, .18, .34, 900, 2400, 1.6));
    if (d & 2) [.35, .75, 1.15].forEach((x, i) => damlat(t + x, cikis, .8 + i * .1));
    if (d & 4) [.3, .62, .78, 1.1].forEach(x => gum(t + x, yol(-1, 420), .8));
    if (d & 8) [.4, .72, .88, 1.2].forEach(x => gum(t + x, yol(1, 420), .8));
  },
  sec() { if (hazir()) ton(660, ac.currentTime, .08, .06, 'triangle'); },
  kapi() { if (!hazir()) return; const t = ac.currentTime; [0, .15, .3].forEach(d => { ton(210, t + d, .09, .4, 'triangle', 120); hisirti(t + d, .03, .2, 1400, 900); }); },
  bulundu(k) { if (!hazir()) return; const t = ac.currentTime; [523, 784].forEach((f, i) => ton(f, t + i * .09, .7, .12, 'triangle')); KOMSU[k](t + .22); },
  yanlis() { if (!hazir()) return; const t = ac.currentTime; ton(233, t, .3, .16, 'triangle', 196); ton(185, t + .22, .4, .16, 'triangle', 155); [.75, .9, 1.02, 1.16].forEach(d => ton(3100, t + d, .16, .06)); },
  guguk() { if (!hazir()) return; const t = ac.currentTime; ton(784, t, .22, .09); ton(622, t + .24, .34, .09); },
  kazan() { if (!hazir()) return; const t = ac.currentTime; [523, 659, 784, 1047, 1319].forEach((f, i) => { ton(f, t + i * .11, 1.2, .12, 'triangle'); ton(f / 2, t + i * .11, 1, .06); }); [0, .22, .44, .66, .88].forEach(d => gum(t + d, cikis, .3)); },
  horoz() { if (!hazir()) return; const t = ac.currentTime, h = yol(0, 2600); [[440, 620, 0, .16], [620, 700, .2, .16], [700, 880, .4, .2], [880, 520, .62, .8]].forEach(([a, b, d, s]) => ton(a, t + d, s + .1, .13, 'sawtooth', b, h)); },
};
