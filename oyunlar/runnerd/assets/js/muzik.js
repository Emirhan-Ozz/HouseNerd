// Müzik motoru: sarkilar.js'teki notayı çalar. Dosya yok; vurmalılar ve teller bir kez hesaplanıp saklanır, öteki çalgılar osilatörle üretilir.
// Koşu hızlandıkça tempo artar ve yeni katmanlar girer; mekân değişince ölçü sonunda öteki şarkıya geçilir. Şarkı geri gelince kaldığı yerin ardından sürer.
import { SARKI, LISTE, ac as notaAc } from './sarkilar.js?v=25';
const f = m => 440 * 2 ** ((m - 69) / 12), { sin, exp, PI, random: R, min, max, floor } = Math;
/** Bölümler: [kısım, doluluk]. mola: davul çekilir, dört ölçü sonra yükselip geri gelir */
const SIRA = [['A', 0], ['A', 1], ['B', 1], ['mola', 0], ['B', 2], ['A', 2], ['mola', 1], ['A', 1], ['B', 2]];

/** Çalgıların gürlüğü eşitlensin diye çarpan (aynı notalar çaldırılıp ölçüldü) */
const DENK = { klarnet: .8, trompet: 1.4, zurna: 1.55, tulum: 1.25, kemence: 1.35, ney: .62, sinth: 1.3, super: 1.8, cip: .95, org: 1.2, akordeon: 1.4, can: .85, marimba: .9, piyano: 1, pad: 1.7, saz: 1.6, gitar: 1.3, pizz: 1.6, tuba: .95, elk: .75, sint: .78 };

/* ---------- hazır sesler ---------- */
export const VURMA = {
  K: [.34, (t, n) => sin(2 * PI * (46 * t + 24 * (1 - exp(-t * 34)) / 3.4)) * exp(-t * 9.5) * 1.05 + n * exp(-t * 420) * .22],
  S: [.24, (t, n, h) => (sin(2 * PI * 196 * t) * .5 + sin(2 * PI * 331 * t) * .25) * exp(-t * 26) + h * exp(-t * 17) * .62], G: [.52, (t, n, h) => (sin(2 * PI * 178 * t) * .55) * exp(-t * 22) + h * (t < .3 ? .55 * (1 - t * .9) : .4 * exp(-(t - .3) * 38)) + n * exp(-t * 60) * .3],
  C: [.26, (t, n, h) => h * (exp(-(t % .011) * 260) * (t < .033 ? 1 : 0) + (t >= .033 ? exp(-(t - .033) * 22) : 0)) * .8], H: [.055, (t, n, h, hh) => hh * exp(-t * 95) * .7], O: [.3, (t, n, h, hh) => hh * exp(-t * 13) * .62], Z: [.075, (t, n, h, hh) => hh * min(1, t * 90) * exp(-t * 48) * .55],
  T: [.17, (t, n, h, hh) => (hh * .5 + (sin(2 * PI * 6120 * t) + sin(2 * PI * 7411 * t) + sin(2 * PI * 8903 * t)) * .1) * exp(-t * 24)], M: [.36, (t, n) => sin(2 * PI * (92 * t + 38 * (1 - exp(-t * 20)) / 5)) * exp(-t * 9) + n * exp(-t * 180) * .12],
  D: [.3, (t, n) => sin(2 * PI * (78 * t + 40 * (1 - exp(-t * 40)) / 8)) * exp(-t * 11) * 1.05 + sin(2 * PI * 171 * t) * exp(-t * 26) * .3 + n * exp(-t * 300) * .15], t: [.11, (t, n, h, hh) => (sin(2 * PI * 545 * t) * .42 + sin(2 * PI * 1130 * t) * .3 + sin(2 * PI * 2210 * t) * .16) * exp(-t * 46) + hh * exp(-t * 110) * .42], k: [.07, (t, n, h, hh) => (sin(2 * PI * 720 * t) * .3 + sin(2 * PI * 1530 * t) * .24) * exp(-t * 74) + hh * exp(-t * 150) * .36],
  X: [1.7, (t, n, h, hh) => hh * exp(-t * 2.9) * .5 + h * exp(-t * 7) * .22], Y: [1.6, (t, n, h, hh) => (h * .4 + hh * .4) * (t / 1.6) ** 2.4],
};
export function vurmaCiz(sr, sure, fn) { const n = floor(sr * sure), v = new Float32Array(n); let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { const x = R() * 2 - 1; a += (x - a) * .28; const h = x - a; b += (h - b) * .5; c = h - b; v[i] = fn(i / sr, x, h, c * 1.8) * min(1, (n - i) / 200); } return v; }
/** Tel (Karplus-Strong): parlak = mızrabın sertliği, son = ne kadar çınladığı */
export function telCiz(sr, frk, sure, parlak, son) { const n = floor(sr * sure), v = new Float32Array(n), P = sr / frk, /* tiz teller çabuk sönmesin diye süzgeç yukarıda hafifler */ hf = min(.5, max(.12, .5 - Math.log2(frk / 330) * .2)), L = floor(P - hf - .3), d = new Float32Array(L + 2); let lp = 0, ort = 0; for (let i = 0; i < L; i++) { lp += (R() * 2 - 1 - lp) * parlak; d[i] = lp; ort += lp; } ort /= L; const vur = max(2, floor(L * .19)), e = d.slice(); for (let i = 0; i < L; i++) d[i] = e[i] - ort - (e[(i + vur) % L] - ort) * .7; const kes = P - hf - L, C = (1 - kes) / (1 + kes); /* C: kesirli gecikme, akort tam otursun diye */ let ob = 0, og = 0, once = 0, tepe = 0; for (let i = 0, j = 0; i < n; i++) { const x = d[j]; let y = (x * (1 - hf) + once * hf) * son; once = x; const g = y; y = C * g + og - C * ob; og = g; ob = y; v[i] = x; d[j] = y; tepe = max(tepe, Math.abs(x)); if (++j >= L) j = 0; } for (let i = 0; i < n; i++) v[i] = v[i] / tepe * min(1, (n - i) / (sr * .05)); return v; }

export class Muzik {
  constructor(ac, nere) {
    this.ac = ac; const k = (g, h) => { const n = ac.createGain(); n.gain.value = g; if (h) n.connect(h); return n; }; this.suz = ac.createBiquadFilter(); this.suz.type = 'lowpass'; this.suz.frequency.value = 18000; this.suz.Q.value = .4; this.suz.connect(nere);
    this.davul = k(.58, nere); this.solo = k(1.05, this.suz); this.pompa = k(1, this.suz); this.es = k(.42, this.pompa); this.bas = k(.66, this.pompa); this.pl = k(.95, this.suz);
    // yankı odası ve tempoya bağlı tekrar
    const n = floor(ac.sampleRate * 1.25), b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const v = b.getChannelData(c); let q = 0; for (let i = 0; i < n; i++) { q += (R() * 2 - 1 - q) * (.75 - .5 * i / n); v[i] = q * exp(-i / n * 5.4) * min(1, i / 300); } } const oda = ac.createConvolver(); oda.buffer = b; this.oda = k(1, oda); const od = k(.62, nere); oda.connect(od); this.tek = ac.createDelay(1.2); this.tek.delayTime.value = .3; const gb = k(.34, this.tek), tl = ac.createBiquadFilter(); tl.type = 'lowpass'; tl.frequency.value = 2600; this.tek.connect(tl); tl.connect(gb); tl.connect(k(.55, nere)); this.tk = k(1, this.tek);
    this.solo.connect(k(.3, this.oda)); this.solo.connect(k(.2, this.tk)); this.es.connect(k(.26, this.oda)); this.pl.connect(k(.3, this.oda)); this.pl.connect(k(.22, this.tk)); this.davul.connect(k(.07, this.oda));
    this.hz = new Map(); const dal = (...l) => { const r = new Float32Array(l.length + 1); l.forEach((x, i) => { r[i + 1] = x; }); return ac.createPeriodicWave(new Float32Array(l.length + 1), r); };
    this.dalga = { klarnet: dal(1, .06, .62, .08, .4, .06, .22, .05, .12, .03, .06), org: dal(1, .75, .5, .55, .06, .32, .02, .28), akor: dal(1, .7, .55, .42, .3, .26, .2, .14, .12, .08), tulum: dal(.8, .9, 1, .72, .6, .5, .38, .3, .2, .16, .1), ney: dal(1, .22, .1, .03) };
    this.hal = {}; this.hiz = 0; this.uc = false; this.sarki = null; this.bekle = null;
  }
  buf(ad, ciz) { let b = this.hz.get(ad); if (!b) { const v = ciz(); b = this.ac.createBuffer(1, v.length, this.ac.sampleRate); b.copyToChannel(v, 0); this.hz.set(ad, b); } return b; }
  /** Hazır sesi çalar */
  cal(b, t, g, nere, oran = 1, pan = 0, sure = 0) { const a = this.ac, s = a.createBufferSource(), k = a.createGain(); s.buffer = b; s.playbackRate.value = oran; k.gain.setValueAtTime(g, t); if (sure) k.gain.setTargetAtTime(.0001, t + sure, .035); s.connect(k); let u = k; if (pan && a.createStereoPanner) { u = a.createStereoPanner(); u.pan.value = pan; k.connect(u); } u.connect(nere); s.start(t); if (sure) s.stop(t + sure + .25); }
  vur(h, t, g = 1) { const x = VURMA[h]; this.cal(this.buf(h, () => vurmaCiz(this.ac.sampleRate, ...x)), t, g * ({ H: .34, O: .3, Z: .3, T: .3, C: .62, S: .72, G: .78, K: 1, M: .8, D: .78, t: .42, k: .3, X: .5, Y: .6 })[h], this.davul, h === 'K' || h === 'D' ? 1 : .97 + R() * .06, ({ H: .22, Z: -.3, T: -.18, O: .2, t: .12, k: .16, X: -.1 })[h] || 0); }
  tel(t, m, s, g, nere, tur) { const [parlak, son, sure, sus] = { saz: [.92, .9965, 1.3, 1.1], gitar: [.46, .9955, 1.5, 1.2], pizz: [.32, .985, .5, .9] }[tur], q = Math.round(m / 3) * 3; this.cal(this.buf(tur + q, () => telCiz(this.ac.sampleRate, f(q), sure, parlak, son)), t, g, nere, 2 ** ((m - q) / 12), 0, s * sus); }
  /** Osilatör + süzgeç + zarf. e: [atak, tutma oranı, sönme]; süzgeç: [baş, tepe, son, Q] */
  osc(t, m, s, g, nere, tur, { ayar = 0, e = [.01, .8, .06], suz, kay = 0, tit = 0, tHiz = 5.6 } = {}) {
    const a = this.ac, o = a.createOscillator(), k = a.createGain(), F = f(m); if (typeof tur === 'string') o.type = tur; else o.setPeriodicWave(tur); o.frequency.setValueAtTime(kay ? F * kay : F, t); if (kay) o.frequency.exponentialRampToValueAtTime(F, t + .04); o.detune.value = ayar; const b = t + max(e[0] + .01, s * e[1]), son = b + e[2]; k.gain.setValueAtTime(.0001, t); k.gain.linearRampToValueAtTime(g, t + e[0]); k.gain.setTargetAtTime(g * .72, t + e[0], .09); k.gain.setTargetAtTime(.0001, b, e[2] / 3); let u = o; if (suz) { const q = a.createBiquadFilter(); q.type = 'lowpass'; q.Q.value = suz[3] || .7; q.frequency.setValueAtTime(suz[0], t); q.frequency.exponentialRampToValueAtTime(suz[1], t + max(.012, e[0] * 1.4)); q.frequency.exponentialRampToValueAtTime(suz[2], t + max(.06, s * .8)); o.connect(q); u = q; } u.connect(k); k.connect(nere);
    if (tit && s > .22) { const v = a.createOscillator(), vg = a.createGain(); v.frequency.value = tHiz; vg.gain.setValueAtTime(0, t); vg.gain.setValueAtTime(0, t + .13); vg.gain.linearRampToValueAtTime(tit, t + min(s, .42)); v.connect(vg); vg.connect(o.detune); v.start(t); v.stop(son + .1); } o.start(t); o.stop(son + .1);
  }
  fm(t, m, s, g, nere, oran, der, sonme) { const a = this.ac, c = a.createOscillator(), d = a.createOscillator(), dg = a.createGain(), k = a.createGain(), F = f(m); c.frequency.value = F; d.frequency.value = F * oran; dg.gain.setValueAtTime(F * der, t); dg.gain.exponentialRampToValueAtTime(F * der * .04 + .01, t + sonme * .6); d.connect(dg); dg.connect(c.frequency); k.gain.setValueAtTime(.0001, t); k.gain.linearRampToValueAtTime(g, t + .004); k.gain.setTargetAtTime(.0001, t + .004, sonme / 3.2); c.connect(k); k.connect(nere); for (const o of [c, d]) { o.start(t); o.stop(t + sonme * 1.6); } }
  /** Bir çalgıyla tek nota */
  nota(ad, t, m, s, g, nere = this.solo) {
    g *= DENK[ad] || 1; const o = (...x) => this.osc(...x), W = this.dalga;
    switch (ad) {
      case 'klarnet': return o(t, m, s, g * .4, nere, W.klarnet, { e: [.022, .86, .06], suz: [900, 2900, 2000], kay: s > .15 ? .965 : 0, tit: 16 });
      case 'trompet': o(t, m, s, g * .2, nere, 'sawtooth', { e: [.024, .8, .07], suz: [500, 3300, 1500, .9], tit: 12, ayar: -4 }); return o(t, m, s, g * .2, nere, 'sawtooth', { e: [.03, .8, .07], suz: [500, 3000, 1400, .9], tit: 10, ayar: 6 });
      case 'zurna': o(t, m, s, g * .2, nere, W.tulum, { e: [.012, .86, .04], suz: [1400, 4200, 2900, 1.4], kay: .97, tit: 20, tHiz: 6.2 }); return o(t, m, s, g * .15, nere, 'sawtooth', { e: [.02, .86, .05], suz: [900, 2600, 1800], ayar: 9 });
      case 'tulum': o(t, m, s, g * .3, nere, W.tulum, { e: [.012, .92, .03], suz: [2000, 3600, 3000], tit: 9, tHiz: 7 }); return o(t, m - 12, s, g * .1, nere, W.tulum, { e: [.012, .92, .03], suz: [1200, 1900, 1500] });
      case 'kemence': o(t, m, s, g * .26, nere, 'sawtooth', { e: [.016, .9, .045], suz: [1300, 3400, 2300, 1.1], tit: 18, tHiz: 6.4 }); return o(t, m - 5, s, g * .06, nere, 'sawtooth', { e: [.02, .9, .045], suz: [900, 1900, 1500] });
      case 'ney': o(t, m, s, g * .5, nere, W.ney, { e: [.045, .84, .1], tit: 15, tHiz: 5, kay: s > .3 ? .985 : 0 }); return this.cal(this.buf('nefes', () => vurmaCiz(this.ac.sampleRate, .5, (q, n, h) => (n - h) * exp(-q * 9) * min(1, q * 60))), t, g * .1, nere, 1.4, 0, s);
      case 'sinth': o(t, m, s, g * .17, nere, 'sawtooth', { ayar: -7, e: [.012, .84, .09], suz: [900, 3800, 1700, 1.6], tit: 12, kay: .985 }); o(t, m, s, g * .17, nere, 'sawtooth', { ayar: 7, e: [.012, .84, .09], suz: [900, 3800, 1700, 1.6], tit: 12, kay: .985 }); return o(t, m - 12, s, g * .1, nere, 'square', { e: [.012, .8, .08], suz: [500, 1500, 800] });
      case 'super': for (const d of [-16, -5, 6, 15]) o(t, m, s, g * .1, nere, 'sawtooth', { ayar: d, e: [.01, .82, .12], suz: [1500, 5200, 2800] }); return;
      case 'cip': o(t, m + 12, min(s, .03), g * .12, nere, 'square', { e: [.003, .5, .02] }); return o(t, m, s, g * .24, nere, 'square', { e: [.004, .6, .06], suz: [4200, 3600, 1300, 2] });
      case 'org': o(t, m, s, g * .3, nere, W.org, { e: [.008, .86, .035], tit: 13, tHiz: 6.8 }); return;
      case 'akordeon': o(t, m, s, g * .2, nere, W.akor, { ayar: -9, e: [.018, .84, .05], suz: [1500, 3200, 2400] }); return o(t, m, s, g * .2, nere, W.akor, { ayar: 9, e: [.018, .84, .05], suz: [1500, 3200, 2400] });
      case 'can': this.fm(t, m, s, g * .34, nere, 3.5, 1.6, 1.1); return this.fm(t, m + 12, s, g * .1, nere, 1, .3, .5);
      case 'marimba': this.fm(t, m, s, g * .62, nere, 4, .9, .42); return;
      case 'piyano': return this.fm(t, m, s, g * .4, nere, 1, 1.4, .9);
      case 'pad': o(t, m, s, g * .15, nere, 'sawtooth', { ayar: -8, e: [min(.25, s * .2), .92, .3], suz: [500, 1500, 900] }); return o(t, m, s, g * .15, nere, 'sawtooth', { ayar: 8, e: [min(.25, s * .2), .92, .3], suz: [500, 1500, 900] });
      case 'tuba': return o(t, m, min(s, .24), g * .85, nere, 'triangle', { e: [.012, .7, .08], suz: [500, 900, 260] });
      case 'elk': o(t, m, s, g * .3, nere, 'sawtooth', { e: [.007, .78, .06], suz: [1500, 1300, 320, 1.4] }); return o(t, m, s, g * .5, nere, 'sine', { e: [.007, .8, .06] });
      case 'sint': o(t, m, s, g * .3, nere, 'sawtooth', { e: [.005, .7, .05], suz: [2000, 1700, 300, 4] }); return o(t, m, s, g * .42, nere, 'square', { e: [.005, .7, .05], suz: [260, 300, 200] });
      default: return this.tel(t, m, s, g * .62, nere, ad);
    }
  }
  /* ---------- akış ---------- */
  basla(tema, no) { const l = LISTE[tema] || LISTE.istanbul, ad = l[(no || 0) % l.length]; if (this.sarki?.ad === ad) { this.bekle = null; return; } if (this.sarki && this.calan) { this.bekle = ad; return; } this.gec(ad); }
  gec(ad) { const h = this.hal[ad] ||= { b: 0 }; this.sarki = notaAc(ad); this.h = h; this.olcu = 0; this.i = 0; this.bekle = null; this.yeni = true; }
  /** Durunca ölçü başına döner; sürünce oradan çalar */
  cal_(dur) { this.calan = !dur; this.i = 0; this.son = this.ac.currentTime + .06; }
  bpm() { return this.sarki.bpm * (1 + .32 * this.hiz); }
  /** ufuk saniyesine kadar olan adımları sıraya koyar */
  planla(ufuk) { if (!this.calan || !this.sarki) return; if (this.son < this.ac.currentTime) this.son = this.ac.currentTime + .04; while (this.son < ufuk) { const uz = 15 / this.bpm(); this.adim(this.son + (this.i % 2 ? uz * (this.sarki.salla || 0) * 2 : 0), uz); this.son += uz; if (++this.i >= this.sarki.n) { this.i = 0; this.olcuBitti(); } } }
  olcuBitti() { this.olcu++; if (this.bekle && this.olcu % 4 === 0) { const s = this.h; s.b = (s.b + 1) % SIRA.length; if (SIRA[s.b][0] === 'mola') s.b = (s.b + 1) % SIRA.length; this.gec(this.bekle); return; } if (this.olcu >= 8) { this.olcu = 0; this.h.b = (this.h.b + 1) % SIRA.length; } }
  adim(t, uz) {
    const S = this.sarki, i = this.i, [kisim, dol] = SIRA[this.h.b], mola = kisim === 'mola', O = this.olcu, cikis = mola && O >= 4, hiz = this.hiz, uc = this.uc, bolum = S[mola ? (dol ? 'B' : 'A') : kisim], o = bolum[O], bos = (mola && !cikis) || uc, sonOlcu = O % 4 === 3, gec = this.bekle && sonOlcu, yari = i >= S.n / 2, dolgu = sonOlcu && yari && !uc && (gec || O === 7 || R() < 2), c = i + O * S.n, son8 = O === 7;
    if (i === 0) { this.tek.delayTime.setTargetAtTime(min(1.1, uz * 3), t, .05); this.suz.frequency.setTargetAtTime(uc ? 5200 : mola ? (cikis ? 1400 + O * 1500 : 1500) : 18000, t, mola ? .5 : .06); if (O === 0 && !bos) { this.vur('X', t, this.yeni || !mola ? .9 : .5); this.yeni = false; } if (gec || (cikis && son8)) this.vur('Y', t + uz * S.n - 1.6 > this.ac.currentTime ? t + uz * S.n - 1.6 : t, .5); }
    // vurmalılar
    const vurus = (h, d, g) => { const x = d[i]; if (x === '.' || x === undefined) return; if (h === 'B') { this.vur(x === 'T' ? 't' : x, t, g * (.85 + R() * .2)); return; } this.vur(h, t, g * (x === 'o' ? .5 : 1) * (.9 + R() * .15)); if (h === 'K' && S.pompa) { const p = this.pompa.gain; p.cancelScheduledValues(t); p.setValueAtTime(1 - S.pompa, t); p.linearRampToValueAtTime(1, t + uz * 3.2); } };
    if (!bos) { for (const h in S.vur) { if (mola && 'KGS'.includes(h)) continue; if (dolgu && i >= S.n * .75 && 'SCG'.includes(h)) continue; vurus(h, S.vur[h], 1); } if (!mola) for (const [es, h, d] of S.ek) if (hiz + dol * .16 >= es) vurus(h, d, .85); } else for (const [, h, d] of S.ek) if ('ZT'.includes(h)) vurus(h, d, .55);
    if (dolgu) { if (this.dolgu === undefined || i === Math.ceil(S.n / 2)) this.dolgu = floor(R() * 4); const k = S.n - i, bas = i >= S.n * .75, B = !!(S.vur.B || S.ek.some(e => e[1] === 'B')); if (gec || son8 ? true : bas) { const d = this.dolgu; if (d === 0) this.vur(S.vur.G ? 'M' : 'S', t, .45 + .5 * (1 - k / S.n * 2)); else if (d === 1) { if (i % 2 === 0 || k < 4) this.vur('M', t, .8, 1); } else if (d === 2 && B) this.vur(k % 3 === 0 ? 'D' : k % 3 === 1 ? 't' : 'k', t, .9); else if (i % 2 === 0) this.vur('C', t, .5 + .4 * (1 - k / S.n * 2)); } }
    if (cikis && !uc) { const y = (O - 4 + i / S.n) / 4; if (i % (y < .5 ? 4 : y < .8 ? 2 : 1) === 0) this.vur('S', t, .16 + .5 * y); if (i % 4 === 0) this.vur('K', t, .4 + .4 * y); }
    // bas
    const b0 = S.kok + o.kok, kb = b0 - 12 * Math.ceil((b0 - 45) / 12), bd = S.bas[1][i]; if (bd !== '.' && bd !== '-' && !(mola && !cikis)) { let u = 1; while (i + u < S.n && (S.bas[1][i + u] === '-' || (u < 2 && S.bas[1][i + u] === '.'))) u++; const m = kb + ({ r: 0, f: 7, o: 12, t: o.akor[1] - o.kok, l: -5 })[bd]; this.nota(S.bas[0], t, m < 30 ? m + 12 : m, uz * u * .92, (i % 4 ? .8 : 1) * (uc ? .6 : 1), this.bas); }
    // eşlik: akor orta bölgede, en yakın dizilişle
    const ort = o.akor.map(x => { let m = S.kok + x; while (m > 67) m -= 12; while (m < 55) m += 12; return m; }).sort((a, b) => a - b), [ec, ed] = S.eslik; if (mola || uc) { if (i === 0) ort.forEach(m => this.nota('pad', t, m, uz * S.n, .85, this.es)); } else if (ed[i] === 'x') { let u = 1; while (i + u < S.n && ed[i + u] === '.') u++; const uzun = ec === 'pad' || ec === 'piyano' ? uz * u * .96 : ec === 'super' ? uz * 1.4 : uz * 1.7; ort.forEach((m, q) => this.nota(ec, t + (ec === 'gitar' || ec === 'saz' ? q * .011 : 0), m, uzun, ({ akordeon: .62, gitar: .62, saz: .5, piyano: .7, super: .6, pizz: .7 })[ec] || 1, this.es)); }
    // arpej: hızlandıkça ve molada
    const arp = S.arp ?? .55; if (mola || uc || hiz + dol * .12 >= arp) { const dz = [...ort, ort[0] + 12], ds = [0, 2, 1, 3, 2, 1, 3, 2][c % 8], sik = hiz > .5 || mola ? 1 : 2; if (i % sik === 0 && !(S.n !== 16 && i % 2)) this.nota(S.pluk, t, dz[ds % dz.length] + 12, uz * (sik + .6), (i % 4 ? .5 : .72) * (mola || uc ? .95 : .55), this.pl); }
    // ezgi: 0 yalın; 1 ikinci ses; 2 iki çalgı söyleşir, sekizli ve ikinci ses
    if (mola && !cikis && dol === 0) return; const cg = mola ? S.l2 : dol === 2 && floor(O / 2) % 2 === 1 ? S.l2 : kisim === 'B' && dol === 1 ? S.l2 : S.l1;
    for (const [j, y, u] of o.nota) if (j === i) {
      let m = S.kok + y + cg[1]; while (m > 88) m -= 12; const s = uz * u * .95, g = (mola ? .7 : 1) * (i % 4 ? .88 : 1); this.nota(cg[0], t, m, s, g); if (R() < .16 && u >= 4 && !mola && ['klarnet', 'zurna', 'kemence', 'saz', 'ney'].includes(cg[0])) this.nota(cg[0], t - .05 > this.ac.currentTime ? t - .05 : t, m + (S.dizi === undefined ? 2 : 2), .05, g * .45);
      if (dol >= 1 && !mola && u >= 2) { let k = -99; for (const a of o.akor) for (const q of [-24, -12, 0, 12, 24]) { const x = S.kok + a + q; if (x <= m - 3 && x > k) k = x; } if (k > m - 13) this.nota(dol === 2 ? S.l2[0] : cg[0], t + .008, k, s, g * .42); } if (dol === 2 && hiz > .45 && m < 77) this.nota(cg[0], t, m + 12, s, g * .26);
    }
  }
}
export { SARKI };
