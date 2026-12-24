// Bütün sesler burada üretilir, ses dosyası yok.
let ac = null, cikis = null, acik = true;
export const sesAyarla = v => { acik = v; };
const hazir = () => {
  if (!acik) return null;
  try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); cikis = ac.createDynamicsCompressor(); cikis.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; } catch { return null; }
};
const ton = (f, t, sure, guc, tur = 'sine', f2 = f) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = tur; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + sure * .5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + sure); o.connect(g).connect(cikis); o.start(t); o.stop(t + sure + .05); };
const hisirti = (t, sure, guc, f1, f2) => { const n = Math.ceil(ac.sampleRate * sure), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; k.type = 'bandpass'; k.Q.value = .8; k.frequency.setValueAtTime(f1, t); k.frequency.linearRampToValueAtTime(f2, t + sure); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc, t + sure * .3); g.gain.linearRampToValueAtTime(0, t + sure); s.connect(k).connect(g).connect(cikis); s.start(t); };
/** Hicaz dizisi: her damla bir sonraki perdeyi çalar */
const PERDE = [293.7, 311.1, 370, 392, 440, 466.2, 523.3, 587.3];
export const ses = {
  damla(i, r = 90) { if (!hazir()) return; const t = ac.currentTime; ton(620 - r * 2, t, .16, .32, 'sine', 170); ton(260, t + .07, .12, .14, 'sine', 900); const f = PERDE[i % PERDE.length]; ton(f, t + .09, 1.3, .16, 'triangle'); ton(f * 2, t + .09, .7, .05); },
  goz(i) { if (!hazir()) return; const t = ac.currentTime, f = PERDE[(i * 2) % 8] * 2; ton(f, t, .9, .15, 'triangle'); ton(f * 1.5, t + .06, .8, .08); },
  yarim() { if (hazir()) ton(PERDE[0], ac.currentTime, .4, .12, 'triangle'); },
  kacti() { if (hazir()) ton(196, ac.currentTime, .35, .13, 'triangle', 150); },
  usta() { if (!hazir()) return; const t = ac.currentTime; [0, 2, 4, 7].forEach((p, i) => { ton(PERDE[p] * 2, t + i * .1, 1.4, .13, 'triangle'); ton(PERDE[p], t + i * .1, 1.2, .08); }); },
  su() { if (hazir()) hisirti(ac.currentTime, .9, .16, 500, 1700); },
  tarak() { if (hazir()) hisirti(ac.currentTime, .8, .07, 1500, 700); },
  kagit() { if (hazir()) hisirti(ac.currentTime, .45, .12, 2600, 1300); },
};
