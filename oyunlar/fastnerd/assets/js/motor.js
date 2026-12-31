// Sürüş motoru: yol, trafik, çarpışma, puan, güçler ve yol olayları. Ekrandan habersizdir; adım süresi sabittir, aynı tohum aynı yolu verir.
import { TRAFIK, ARABA, METRE, KMS } from './araclar.js?v=22'; import { uzunluk } from './kelime.js?v=22';
export const SER = 3.5, SAYI = 4, GOR = 104, ARKA = 26, ADIM = 1 / 120;
export const seritX = i => (i - (SAYI - 1) / 2) * SER;
const { abs, min, max, sign, PI } = Math, kis = (v, a, b) => min(b, max(a, v)), ara = (a, b, t) => a + (b - a) * t;
// Math.exp/sin/cos tarayıcıdan tarayıcıya son basamakta ayrılabilir; sürüş Edge'de birebir oynasın diye dört işlemle hesaplanır.
export const us = x => { const n = Math.floor(x / Math.LN2), r = x - n * Math.LN2; let terim = 1, t = 1; for (let i = 1; i < 18; i++) { terim *= r / i; t += terim; } let k = 1; for (let i = 0; i < Math.abs(n); i++) k *= 2; return n < 0 ? t / k : t * k; };
export const sinus = x => { const r = x - Math.round(x / (2 * PI)) * 2 * PI; let terim = r, t = r; for (let i = 1; i < 14; i++) { terim *= -r * r / (2 * i * (2 * i + 1)); t += terim; } return t; };
const kosinus = x => sinus(x + PI / 2);
/** Tekrarlanabilir rastgele sayı */
export const rastgele = t => { let a = t >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
export const tohumla = y => { let h = 2166136261; for (const c of String(y)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
// Rastgele karşılaştırıcıyla sort, tarayıcı ve Edge'de farklı sayıda tohum adımı tüketebilir.
function karistir(liste, r) {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste;
}
export const DUNYALAR = ['classic', 'classic-dark', 'aqua', 'neon', 'granite', 'chill', 'ruby', 'forest', 'retro', 'gold', 'stardust', 'ekim29', 'nisan23', 'xmas'];
/** HIZLI: arabalar tavan hızına, yazılan sürenin bu katında yaklaşır · TASMA: tavandan sonra saniyede kazanılan hız */
export const TURBOY = 1500, HIZLI = .86, TASMA = .06;
const GUC = { kalkan: 10, miknatis: 12, yavas: 9, iki: 11, dev: 8, yakit: 9 };
export const SURE = { miknatis: 7, yavas: 4.5, iki: 9, dev: 6 };

/** Mıknatısın çektiği paranın yolu: önce kendi hızıyla akar, sonra havada kavis çizip arabanın burnuna savrulur. u 0-1 · döner [x, yükseklik, arabaya göre uzaklık] */
export function cekYer(e, u, m) { const c = e.cek, k = u * u * (3 - 2 * u), t = c.sn * u, son = m.a.b * .32, yan = sinus(PI * u), don = c.don * PI * 2 * u; return [c.x + (m.x - c.x) * k + kosinus(don) * yan * .5 * sign(c.don), c.h + (m.y - .1 - c.h) * k + yan * (1.1 + .16 * abs(c.x - m.x)) + sinus(don) * yan * .32, c.g - c.v * t + (c.v * c.sn - c.g + son) * u * u * u]; }

export class Motor {
  /** mod: sonsuz | ters | tur | sure | gunluk · araba: ARABA kimliği · g: geliştirme seviyeleri · carpan: görev seviyesinden gelen puan çarpanı · soz: toplanacak kaçıncı kelime (kelime.js) */
  constructor({ tohum = 1, mod = 'sonsuz', araba = 'karton', dunya = 'classic', g = {}, carpan = 1, rekor = 0, sakin = false, soz = 0 } = {}) {
    Object.assign(this, { mod, arabaId: araba, a: ARABA[araba], g, taban: carpan, rekor, sakin, soz, tohum, ham: 0 }); this.r = rastgele(tohum); this.ters = mod === 'ters';
    this.donus = this.a.donus * (1 - .045 * (g.direksiyon || 0)); this.ust = this.a.ust + 1.5 * (g.motor || 0); this.bas = this.a.bas + .5 * (g.motor || 0);
    this.t = 0; this.s = 0; this.gaz = 0; this.v = this.bas * .4; this.seri = this.ters ? 2 : 1; this.onceki = this.seri; this.x = seritX(this.seri); this.vx = 0; this.y = 0; this.hava = 0; this.havaT = 0; this.puan = 0; this.para = 0; this.kombo = 0; this.komboT = 0; this.enKombo = 0;
    this.nitroD = .2; this.nitroT = 0; this.guc = { miknatis: 0, yavas: 0, iki: 0, dev: 0 }; this.kalkan = this.a.huy === 'kalkan' ? 1 : 0; this.koruma = 0; this.harf = 0; this.nerdT = 0; this.cizik = 0; this.bitti = false; this.neden = '';
    this.arac = []; this.esya = []; this.olay = []; this.no = 0; this.sonModel = []; this.birik = 0; this.aralik = 20; this.engel = null; this.uyari = null; this.polis = null; this.kornaT = 0; this.havadaMi = 0; this.sonGecen = { t: -9, x: 0 }; this.zekaT = 0; this.bakT = 0; this.devam = 0;
    this.paraS = 60; this.gucS = 170 + this.r() * 90; this.harfS = 110 + this.r() * 80; this.rampaS = 330 + this.r() * 200; this.olayS = 420 + this.r() * 160; this.radarS = 620; this.tunelS = 760 + this.r() * 500; this.tunel = null; this.sonGuc = ''; this.sonOlay = '';
    this.dunyalar = [{ s: 0, id: dunya }]; if (mod === 'tur') { this.sirada = karistir(DUNYALAR.filter(d => d !== dunya), this.r); this.kapiEkle(); } this.dNo = 0;
    this.kalan = mod === 'sure' ? 32 : Infinity; this.kapi = mod === 'sure' ? { s: 420, n: 1 } : null;
    this.ist = { yakin: 0, jilet: 0, arasi: 0, sollama: 0, serit: 0, rampa: 0, ezik: 0, savrulan: 0, nitro: 0, guc: 0, nerd: 0, enHiz: 0, polis: 0, yolver: 0, koni: 0, korna: 0, tersM: 0, elmas: 0, havada: 0, kapi: 0, temizM: 0 }; this.temizS = 0;
    for (let i = 0; i < 5; i++) this.dogur(38 + this.bas * .7 + i * 15);
  }
  bildir(ad, o = {}) { this.olay.push({ ad, ...o }); }
  get dunya() { return this.dunyalar[this.dNo].id; }
  get dokunulmaz() { return this.nitroT > 0 || this.nerdT > 0 || this.guc.dev > 0; }
  get zor() { return 1 - us(-this.s / 2300); }
  get metre() { return this.s * METRE; }
  get kms() { return KMS(this.v); }
  get anlikCarpan() { return (this.guc.iki > 0 ? 2 : 1) * (this.nerdT > 0 ? 3 : 1) * (this.ters && this.x < 0 ? 2 : 1); }
  get komboEki() { return min(20, this.kombo) * .1; }
  get carpan() { return (this.taban + this.komboEki) * this.a.carp * this.anlikCarpan; }
  get hamCarpan() { return (1 + this.komboEki) * this.anlikCarpan; }
  temelHiz() { const u = this.ust; return u - (u - this.bas) * us(-this.gaz / (this.a.sure * HIZLI)) + this.gaz * TASMA; }
  dunyaAt(s) { let d = this.dunyalar[0]; for (const x of this.dunyalar) if (x.s <= s) d = x; return d.id; }
  kapiEkle() { const n = this.dunyalar.length; if (!this.sirada.length) this.sirada = karistir(DUNYALAR.filter(d => d !== this.dunyalar[n - 1].id), this.r); this.dunyalar.push({ s: n * TURBOY, id: this.sirada.shift() }); }

  /* ---------- oyuncunun komutları ---------- */
  git(yon) { if (this.bitti) return false; const y = kis(this.seri + yon, 0, SAYI - 1); if (y === this.seri) { this.bildir('kenar', { yon }); return false; } if (abs(this.x - seritX(this.seri)) < SER * .5) this.onceki = this.seri; this.seri = y; this.ist.serit++; this.bildir('serit', { yon }); return true; }
  nitro() { if (this.bitti || this.nitroT > 0 || this.nitroD < .33) return false; this.nitroT = this.nitroD * (4 + .5 * (this.g.nitro || 0)); this.nitroTam = this.nitroT; this.nitroBas = this.nitroD; this.ist.nitro++; this.bildir('nitro'); return true; }
  korna() {
    if (this.bitti || this.kornaT > 0) return false; this.kornaT = 1.4; this.ist.korna++; this.bildir('korna'); let y = null; for (const v of this.arac) if (!v.sabit && !v.rol && v.s > this.s && v.s - this.s < 58 && abs(v.x - this.x) < 2 && (!y || v.s < y.s)) y = v;
    if (y && !y.sin && y.v > 0) { y.ist = max(y.ist, 6) * 1.3; if (this.r() < .75) for (const k of this.r() < .5 ? [1, -1] : [-1, 1]) if (this.seritDegistir(y, k, .28)) { this.bildir('yolverdi', { v: y }); break; } } return true;
  }

  /* ---------- trafiğin doğuşu ---------- */
  model(olur = () => true) { const d = this.dunyaAt(this.s + GOR); let l = [], u = 0; for (const id in TRAFIK) { const m = TRAFIK[id]; if (!m.k || m.d && !m.d.includes(d) || this.sonModel.includes(id) || !olur(m)) continue; u += m.k; l.push([u, id]); } const z = this.r() * u, id = l.find(q => q[0] >= z)?.[1] || 'sedan'; this.sonModel.push(id); if (this.sonModel.length > 9) this.sonModel.shift(); return id; }
  seritHiz(i) { const u = max(0, this.v - 16); if (this.ters && i < 2) return -(8.5 + i * 2 + u * .1); return 7.6 + (SAYI - 1 - i) * 1.35 + u * .13; }
  arac0(seri, s, id, o = {}) { const m = TRAFIK[id], h = this.seritHiz(seri), v = h * (1 + (m.v - 1) * (h < 0 ? .5 : 1)) * ara(.93, 1.07, this.r()); return { no: ++this.no, id, s, seri, x: seritX(seri), v, ist: v, b: m.b, e: m.e, renk: Math.floor(this.r() * 97), sin: 0, sinT: 0, hx: seritX(seri), fren: 0, makas: m.makas || 0, ttc: 9, gecti: false, boyda: false, yalpa: 0, ...o }; }
  bosMu(seri, s, b, pay = 3.5) { for (const v of this.arac) if ((v.seri === seri || abs(v.x - seritX(seri)) < 2.4) && abs(v.s - s) < (v.b + b) / 2 + pay) return false; return !this.kapaliMi(seri, s, 40); }
  kapaliMi(seri, s, pay = 0) { const e = this.engel; return !!e && e.seri.includes(seri) && s > e.s0 - pay && s < e.s1 + 6; }
  dogur(uzak = GOR) {
    const z = this.zor, r = this.r, s = this.s + uzak + r() * 6, kume = [], ek = (i, k, id) => { const m = id || this.model(), v = this.arac0(i, s + k, m); if (v.v < 0) v.s += 34; if (this.bosMu(i, v.s, v.b) && kume.every(q => q.seri !== i || abs(q.s - v.s) > (q.b + v.b) / 2 + 3)) kume.push(v); };
    const q = r(), sr = karistir([0, 1, 2, 3], r);
    if (q < .5 - z * .3) ek(sr[0], 0); else if (q < .82 - z * .22) { ek(sr[0], 0); ek(sr[1], r() * 9 - 2); } else if (q < .93 - z * .08) { const bos = sr[3]; for (let i = 0; i < 4; i++) if (i !== bos) ek(i, r() * 5); } else { let i = r() < .5 ? 0 : 3; const yon = i ? -1 : 1; for (let k = 0; k < 4; k++, i += yon) ek(i, k * (9 + this.v * .28)); }
    for (let n = kume.length; n > 0; n--) { if (this.ulas(kume)) { this.arac.push(...kume); return kume.length; } kume.splice(Math.floor(r() * kume.length), 1); } return 0;
  }

  /* ---------- her zaman bir çıkış yolu olsun ---------- */
  /** Şeritlerin ileride hangi anlarda dolu olacağı: [adım][şerit] */
  harita(ek, dt, K, pay = .35) {
    const h = new Uint8Array(K * SAYI), vp = this.v + .4, eb = this.a.e / 2, bb = this.a.b / 2;
    const isle = v => { if (v.t1 !== undefined) { for (let k = max(0, Math.floor(v.t0 / dt)); k <= min(K - 1, v.t1 / dt); k++) h[k * SAYI + v.seri] = 1; return; } const c = vp - v.v, d = v.s - this.s, H = v.b / 2 + bb + pay + (v.v < 0 ? .5 : 0); let t0, t1; if (abs(c) < .05) { if (abs(d) >= H) return; t0 = 0; t1 = 1e9; } else { t0 = (d - H) / c; t1 = (d + H) / c; if (t0 > t1) [t0, t1] = [t1, t0]; } if (t1 < 0) return; const a = max(0, Math.floor(t0 / dt)), b = min(K - 1, Math.ceil(t1 / dt)); for (let i = 0; i < SAYI; i++) { const X = seritX(i), g = v.e / 2 + eb - .1; if (abs(v.x - X) < g || abs(v.hx - X) < g) for (let k = a; k <= b; k++) h[k * SAYI + i] = 1; } };
    for (const v of this.arac) if (!v.ezik && v.rol !== 'ambulans') isle(v); if (ek) for (const v of ek) isle(v); const e = this.engel, p = this.polis; if (e && !(e.seri.includes(this.seri) && this.s > e.s0 - 2)) for (const seri of e.seri) isle({ seri, t0: (e.s0 - 2 - this.s) / vp, t1: (e.s1 + 1 - this.s) / vp }); if (p?.atak > 0) isle({ seri: p.seri, t0: p.atak - .55, t1: p.atak + .1 }); return h;
  }
  /** Oyuncu bugünkü hızıyla sürerse sonuna kadar gidebileceği bir yol var mı? */
  ulas(ek = null) {
    const c = max(4, this.v - 7), dt = kis((GOR + 40) / c / 60, .05, .22), K = 64, h = this.harita(ek, dt, K), m = max(1, Math.ceil(this.donus * 1.12 / dt)), R = new Uint8Array((K + m + 1) * SAYI); R[this.seri] = 1; if (this.havaT > 0) for (let i = 0; i < SAYI; i++) R[i] = 1;
    const bek = Math.ceil(.14 / dt); // insan payı: karar vermek de zaman alır
    for (let k = 0; k < K - 1; k++) { let var_ = false; for (let i = 0; i < SAYI; i++) { if (!R[k * SAYI + i]) continue; if (h[k * SAYI + i] && k > 0) continue; var_ = true; if (!h[(k + 1) * SAYI + i]) R[(k + 1) * SAYI + i] = 1; if (k >= bek) for (const j of [i - 1, i + 1]) { if (j < 0 || j >= SAYI) continue; let ok = true; for (let q = k; q <= k + m && q < K; q++) if (h[q * SAYI + j] || q < k + m * .6 && h[q * SAYI + i]) { ok = false; break; } if (ok) R[min(K - 1, k + m) * SAYI + j] = 1; } } if (!var_ && k > 0) { let sonra = false; for (let q = k; q <= k + m; q++) for (let i = 0; i < SAYI; i++) if (R[q * SAYI + i]) sonra = true; if (!sonra) { this.tikanT = k * dt; return false; } } } return true;
  }
  /** Araçlar birbirine takılıp duvar olduysa açar: görünmeyeni kaldırır, görüneni hızlandırır, yavaşlatır ya da yana alır */
  aciklik() {
    if (this.dokunulmaz || this.havaT > 0 || this.ulas()) return; const l = this.arac.filter(v => !v.sabit && !v.rol && !v.ezik && v.s > this.s + 5).sort((a, b) => b.s - a.s); for (const v of l) if (v.s - this.s > 80) { this.arac.splice(this.arac.indexOf(v), 1); if (this.ulas()) return; }
    for (const [kat, sd] of [[.55, 0], [1.6, 0], [1, 1], [1, -1]]) for (const v of l) { if (v.s - this.s > 80 || v.sin) continue; if (sd) { if (this.seritDegistir(v, sd, .3)) return; continue; } const yon = v.v < 0 ? -1 : 1; if (this.arac.some(q => q !== v && abs(q.x - v.x) < 2.4 && (kat > 1 ? (q.s - v.s) * yon > 0 && (q.s - v.s) * yon < 26 : (v.s - q.s) * yon > 0 && (v.s - q.s) * yon < 14))) continue; const h = v.v; v.v = h * kat; const ok = this.ulas(); v.v = h; if (ok) { v.ist = h * kat; v.kac = kat > 1 ? 1 : 0; return; } }
  }

  /* ---------- yapay sürücüler ---------- */
  seritDegistir(v, yon, sinS = .95) {
    const y = v.seri + yon; if (y < 0 || y >= SAYI || v.sin || v.sabit || this.ters && (y < 2) !== (v.seri < 2)) return false; const X = seritX(y);
    for (const q of this.arac) if (q !== v && (abs(q.x - X) < 2.4 || abs(q.hx - X) < 2.4) && abs(q.s - v.s) < (q.b + v.b) / 2 + 4.5 + abs(q.v - v.v) * .8) return false; if (this.kapaliMi(y, v.s + 14, 30)) return false;
    const d = v.s - this.s, c = this.v - v.v; if (d > -ARKA && d < c * (sinS + 1.05) + v.b / 2 + 9 && !(d < -10)) return false; const hx = v.hx; v.hx = X; const ok = d < 0 || this.ulas(); if (!ok) { v.hx = hx; return false; } v.sin = yon; v.sinT = sinS; v.seri = y; return true;
  }
  zeka(dt) {
    const z = this.zor; for (const v of this.arac) {
      if (v.sabit || v.ezik || v.rol === 'ambulans') continue; const yon = v.v < 0 ? -1 : 1; let g = 99, on = null; for (const q of this.arac) { if (q === v || q.ezik || abs(q.x - v.x) > 2.6 && abs(q.hx - v.hx) > 2.6 && abs(q.x - v.hx) > 2.6) continue; const d = (q.s - v.s) * yon - (q.b + v.b) / 2; if (d > -2 && d < g) { g = d; on = q; } }
      const ist = 2.5 + abs(v.v) * .55; let h = v.ist; if (on && g < ist && !v.kac) h = on.v * yon < abs(v.v) ? on.v * kis(g / ist, 0, 1) : v.ist; const f = h - v.v; v.v += kis(f, -13 * dt, 5 * dt); v.fren = f * yon < -1.2 ? .35 : max(0, v.fren - dt);
      if (v.sin || v.kac) continue; const kap = this.engel?.seri.includes(v.seri) && this.engel.s0 - v.s < 70 && this.engel.s0 > v.s; const ist2 = kap ? 9 : on && g < ist * 1.1 && v.ist > on.v + 1 ? .7 : (.012 + .05 * z) * (v.makas ? 5 : 1); if (v.b < 9.5 && this.r() < ist2 * dt) { const k = this.r() < .5 ? 1 : -1; this.seritDegistir(v, k, v.makas ? .62 : .95) || kap && this.seritDegistir(v, -k); }
    }
  }

  /* ---------- eşyalar ---------- */
  esyaKoy(tur, seri, s, o = {}) { if (!this.kapaliMi(seri, s, 3)) this.esya.push({ no: ++this.no, tur, s, x: seritX(seri), h: 0, ...o }); }
  paraDiz(s) {
    const r = this.r, q = r(), n = 6 + Math.floor(r() * 5); let i = Math.floor(r() * SAYI); if (q < .5) for (let k = 0; k < n; k++) this.esyaKoy('para', i, s + k * 3.1);
    else if (q < .85) { const y = i === 0 ? 1 : i === SAYI - 1 ? -1 : r() < .5 ? 1 : -1; for (let k = 0; k < 4; k++) this.esyaKoy('para', i, s + k * 3.1); for (let k = 1; k < 4; k++) this.esya.push({ no: ++this.no, tur: 'para', s: s + (3 + k) * 3.1, x: ara(seritX(i), seritX(i + y), k / 4), h: 0 }); for (let k = 0; k < 4; k++) this.esyaKoy('para', i + y, s + (7 + k) * 3.1); } else { this.esyaKoy('elmas', i, s + 6); for (const k of [0, 12]) this.esyaKoy('para', i, s + k); } return s + n * 3.1;
  }
  doldur() {
    const u = this.s + GOR, r = this.r, bosS = () => { const l = [0, 1, 2, 3].filter(i => !this.kapaliMi(i, u, 6)); return l[Math.floor(r() * l.length)]; };
    if (this.nerdT > 0) { while (this.paraS < u) { for (let i = 0; i < SAYI; i++) this.esyaKoy('para', i, this.paraS); this.paraS += 3.6; } } else while (this.paraS < u) this.paraS = this.paraDiz(this.paraS) + 26 + r() * 70;
    if (this.gucS < u) { let u2 = 0; const l = Object.entries(GUC).filter(([k]) => k !== this.sonGuc && !(k === 'kalkan' && this.kalkan)).map(([k, w]) => [u2 += w, k]), z = r() * u2, tur = l.find(q => q[0] >= z)[1]; this.sonGuc = tur; this.esyaKoy('guc', bosS(), this.gucS, { guc: tur }); this.gucS += 210 + r() * 170; }
    if (this.harfS < u) { if (!this.nerdT && this.esya.some(e => e.tur === 'harf' && e.s > this.s - 3)) this.harfS = u + 6; else { if (!this.nerdT) this.esyaKoy('harf', bosS(), this.harfS, { harf: this.harf, soz: this.soz }); this.harfS += (120 + r() * 120) * min(1, 4 / uzunluk(this.soz)); } }
    if (this.rampaS < u) { const i = bosS(); if (!this.arac.some(v => abs(v.x - seritX(i)) < 2 && abs(v.s - this.rampaS) < v.b / 2 + 5)) { this.esyaKoy('rampa', i, this.rampaS); const L = max(24, this.v * 1.02) * (this.a.huy === 'yay' ? 1.3 : 1); for (let k = 1; k < 7; k++) { const t = k / 7; this.esyaKoy('para', i, this.rampaS + 1.8 + L * t, { h: 4 * 3.7 * t * (1 - t) }); } } this.rampaS += 430 + r() * 420; }
    if (this.olayS < u) this.olayCikar();
    if (this.tunelS < u && this.mod !== 'tur') { this.tunel = { s0: this.tunelS, s1: this.tunelS + 150 + r() * 130 }; this.tunelS += 1100 + r() * 900; }
    if (this.radarS < this.s) { this.radarS += 480 + r() * 260; if (this.kms > 95) { const p = Math.round(this.kms * 2); this.puan += p; this.ham += p; this.bildir('radar', { kms: this.kms, puan: p }); } }
  }

  /* ---------- yol olayları ---------- */
  /** Oyuncuya haber verilecek tehlikeler. yon 1: önde, -1: arkadan geliyor · seri: tehlikeli şeritler · x: yoldaki yeri · uzak: arabayla arası · sicak: hemen şimdi kaç */
  tehlike() {
    const l = [], n = this.engel, s = this.s, bb = this.a.b / 2; if (n && n.s0 - s > bb) l.push({ tur: 'insaat', yon: 1, seri: n.seri, x: n.seri.reduce((a, i) => a + seritX(i), 0) / n.seri.length, uzak: n.s0 - s - bb, sicak: n.seri.includes(this.seri) && n.s0 - s < this.v * 1.6 });
    let k = null; for (const v of this.arac) if (v.konvoy && !v.ezik && v.s - s > (v.b + this.a.b) / 2 && (!k || v.s < k.s)) k = v; if (k) l.push({ tur: 'konvoy', yon: 1, seri: [k.seri], x: k.x, uzak: k.s - s - (k.b + this.a.b) / 2, sicak: k.seri === this.seri && k.ttc < 1.4 });
    if (this.uyari) l.push({ tur: 'ambulans', yon: -1, seri: [this.uyari.seri], x: seritX(this.uyari.seri), uzak: 99, sn: this.uyari.t, sicak: this.uyari.seri === this.seri }); for (const v of this.arac) if (v.rol === 'ambulans' && !v.ezik && v.s < s - bb) l.push({ tur: 'ambulans', yon: -1, seri: [v.seri], x: v.x, uzak: s - v.s - (v.b + this.a.b) / 2, sicak: v.seri === this.seri });
    const p = this.polis; if (p && !p.gidis) { const a = p.atak > 0; l.push({ tur: 'polis', yon: -1, seri: a ? [p.seri] : [], x: a ? seritX(p.seri) : p.x, uzak: max(0, -p.d - 4.6), sicak: a && p.seri === this.seri, atak: a }); } return l;
  }
  olayCikar() {
    const r = this.r, z = this.zor, l = ['insaat', 'konvoy', ...(this.ters ? [] : ['ambulans']), ...(this.s > 1500 && !this.polis ? ['polis'] : [])].filter(o => o !== this.sonOlay && !(o === 'insaat' && this.engel)), o = l[Math.floor(r() * l.length)], s = this.olayS; this.olayS += 340 + r() * 300; this.sonOlay = o; this[o + 'Kur']?.(s, z);
  }
  insaatKur(s, z) {
    const r = this.r, sag = this.ters || r() < .5, iki = !this.ters && z > .45 && r() < .5, seri = sag ? iki ? [2, 3] : [3] : iki ? [0, 1] : [0], boy = 70 + r() * 70, s0 = s + 24; this.engel = { s0, s1: s0 + boy, seri, sag }; const koy = [];
    for (const i of seri) { koy.push(this.sabit('bariyer', i, s0)); let k = 13, n = Math.floor(r() * 3); while (k < boy - 9) { koy.push(this.sabit(['silindir', 'kumyigin', 'kazi'][n++ % 3], i, s0 + k)); k += 17 + r() * 10; } }
    this.arac = this.arac.filter(v => v.sabit || !(seri.includes(v.seri) && v.s > s0 - 26)); this.arac.push(...koy); const X = sag ? seritX(seri[0]) - SER / 2 : seritX(seri.at(-1)) + SER / 2; for (let k = 0; k <= boy; k += 5.2) this.esya.push({ no: ++this.no, tur: 'koni', s: s0 + k, x: X, h: 0 }); for (let k = 1; k < 5; k++) this.esya.push({ no: ++this.no, tur: 'koni', s: s0 - k * 4.4, x: X + (sag ? 1 : -1) * k * (seri.length * SER / 5), h: 0 }); this.esya = this.esya.filter(e => e.tur === 'koni' || !this.kapaliMi(seri.find(i => abs(seritX(i) - e.x) < 1.5) ?? -1, e.s, 3)); this.bildir('uyari', { tur: 'insaat', seri });
  }
  sabit(id, i, s) { return this.arac0(i, s, id, { v: 0, ist: 0, sabit: true, s }); }
  konvoyKur(s) { const r = this.r, i = this.ters ? 2 + Math.floor(r() * 2) : 1 + Math.floor(r() * 3), id = ['tir', 'kamyon', 'tanker', 'otobus', 'damper'][Math.floor(r() * 5)], h = this.seritHiz(i) * .82; let k = 0; const l = []; for (let n = 0; n < 4; n++) { const b = TRAFIK[id].b; if (this.bosMu(i, s + k + b / 2, b, 2)) l.push(this.arac0(i, s + k + b / 2, id, { v: h, ist: h, renk: 7, konvoy: 1 })); k += b + 4.2; } if (l.length > 2 && this.ulas(l)) { this.arac.push(...l); this.bildir('uyari', { tur: 'konvoy', seri: [i] }); const j = i > (this.ters ? 2 : 0) ? i - 1 : i + 1; for (let q = 0; q < k; q += 3.4) this.esyaKoy('para', j, s + q); this.paraS = max(this.paraS, s + k + 20); } }
  ambulansKur() { this.uyari = { t: 2.6, seri: this.seri }; this.bildir('uyari', { tur: 'ambulans', seri: [this.seri] }); }
  polisKur() { this.polis = { t: 0, x: this.x, d: -30, can: 2, atak: 0, bek: 3.2, n: 0, seri: this.seri }; this.bildir('uyari', { tur: 'polis', seri: [] }); }
  ambulansAdim(dt) {
    const u = this.uyari; if (u) { u.t -= dt; if (u.t <= 0) { this.uyari = null; const v = this.arac0(u.seri, this.s - ARKA + 4, 'ambulans', { rol: 'ambulans', v: this.v + 16, ilk: u.seri }); this.arac.push(v); } }
    for (const v of this.arac) if (v.rol === 'ambulans' && !v.ezik) {
      v.v = ara(v.v, this.v + 17, min(1, dt * 3)); const bos = i => { const X = seritX(i); if (this.kapaliMi(i, v.s + 10, 20)) return false; for (const q of this.arac) if (q !== v && !q.ezik && (abs(q.x - X) < 2.3 || abs(q.hx - X) < 2.3) && q.s - v.s > -8 && q.s - v.s < 22) return false; return !(abs(this.x - X) < 2.4 && this.s - v.s > -8 && this.s - v.s < 24); };
      if (abs(v.x - v.hx) < .4 && !bos(v.seri)) { const l = [v.seri - 1, v.seri + 1].filter(i => i >= 0 && i < SAYI && bos(i)); if (l.length) { v.seri = l[0]; v.hx = seritX(l[0]); } else { let g = 30; for (const q of [...this.arac, { x: this.x, s: this.s, v: this.v, b: this.a.b }]) if (q !== v && abs(q.x - v.x) < 2.2 && q.s > v.s) { const d = q.s - v.s - (q.b + v.b) / 2; if (d < g) { g = d; v.v = min(v.v, q.v + max(0, d - 2.5) * 1.5); } } } }
      if (!v.verdi && v.s > this.s + 3) { v.verdi = 1; if (abs(this.x - seritX(v.ilk)) > 2 && v.seri === v.ilk) { this.ist.yolver++; this.puanla(300, 'yolver', v); } }
    }
  }
  polisAdim(dt) {
    const p = this.polis; if (!p) return; p.t += dt; if (p.gidis) { p.d -= dt * 26; if (p.d < -40) this.polis = null; return; } const hed = p.atak > 0 && p.atak < .5 ? 1.2 : -9.5; p.d += kis(hed - p.d, -30 * dt, (p.atak > 0 && p.atak < .5 ? 46 : 16) * dt);
    const X = p.atak > 0 ? seritX(p.seri) : this.x, yh = SER / this.donus * .62; p.x += kis(X - p.x, -yh * dt, yh * dt); if (p.atak > 0) { p.atak -= dt; if (p.atak < .5 && !p.vurdu && p.d > -4.2 && abs(p.x - this.x) < 1.75 && this.y < 1.4) { p.vurdu = 1; this.carp({ polis: p, x: p.x, s: this.s - 4, id: 'polis', b: 4.6, e: 2, v: this.v }, 'polis'); } if (p.atak <= 0) { p.vurdu = 0; p.n++; p.bek = ara(2.4, 1.5, this.zor); if (p.n >= 5) this.polisBit(true); } }
    else if ((p.bek -= dt) <= 0 && p.d > -11 && this.ulas([{ seri: this.seri, t0: .8, t1: 1.45 }])) { p.seri = this.seri; p.atak = 1.35; this.bildir('atak', { seri: p.seri }); }
    if (this.polis && p.t > 2.5) for (const v of this.arac) if (!v.ezik && !v.rol && v.v >= 0 && v.s < this.s - 2 && abs(v.s - this.s - p.d) < (v.b + 4.6) / 2 && abs(v.x - p.x) < 1.85) { v.ezik = 1; this.bildir('savrul', { v, x: p.x, guc: .8 }); p.can--; p.d -= 7; if (p.can <= 0) { this.polisBit(false); break; } }
  }
  polisBit(sure) { this.polis.gidis = 1; this.ist.polis++; this.bildir('polisbitti', { sure }); this.puanla(sure ? 1000 : 1500, 'ektin', this); }

  /* ---------- puan ---------- */
  puanla(n, ad, v) { const p = Math.round(n * this.carpan); this.puan += p; this.ham += Math.round(n * this.hamCarpan); this.bildir('puan', { neden: ad, puan: p, v, kombo: this.kombo }); return p; }
  komboArt() { this.kombo++; this.komboT = 5; this.enKombo = max(this.enKombo, this.kombo); if (this.mod === 'sure') this.kalan += .4; }
  gecis(v) {
    v.gecti = true; if (v.sabit) return; this.ist.sollama++; const dolgu = (this.a.huy === 'nitro' ? 1.4 : 1); if (this.havaT > 0) return;
    if (v.ttc < .8) { this.komboArt(); const j = v.ttc < .38; this.ist[j ? 'jilet' : 'yakin']++; if (j) this.ist.yakin++; this.nitroD = min(1, this.nitroD + (j ? .16 : .1) * dolgu); this.puanla(j ? 180 : 90, j ? 'jilet' : 'yakin', v); }
    const g = this.sonGecen; if (abs(v.x - this.x) < SER * 1.4 && this.t - g.t < .3 && sign(g.x - this.x) !== sign(v.x - this.x) && abs(g.x - v.x) > SER * 1.6 && abs(g.x - v.x) < SER * 2.4) { this.komboArt(); this.ist.arasi++; this.nitroD = min(1, this.nitroD + .08 * dolgu); this.puanla(120, 'arasi', v); } if (abs(v.x - this.x) < SER * 1.4) this.sonGecen = { t: this.t, x: v.x };
  }
  topla(e) {
    if (e.tur === 'para') { const k = this.a.huy === 'kumbara' ? 1.25 : 1; this.para += k; this.nitroD = min(1, this.nitroD + .004); this.bildir('para', { e }); } else if (e.tur === 'elmas') { this.para += 15; this.ist.elmas++; this.puanla(100, 'elmas', e); this.bildir('elmas', { e }); }
    else if (e.tur === 'guc') { this.ist.guc++; const s = SURE[e.guc]; if (e.guc === 'kalkan') this.kalkan = 1; else if (e.guc === 'yakit') this.nitroD = 1; else this.guc[e.guc] = s * (1 + .14 * (this.g[e.guc] || 0)); this.bildir('guc', { guc: e.guc, e }); }
    else if (e.tur === 'harf') { this.harf++; this.bildir('harf', { harf: e.harf, soz: this.soz, e }); const uz = uzunluk(this.soz); if (this.harf >= uz) { this.harf = 0; this.nerdT = 7 + uz * .25; this.ist.nerd++; this.paraS = this.s + 14; this.supur = true; this.bildir('nerd', { soz: this.soz }); this.soz++; } }
    else if (e.tur === 'rampa') { this.havaT = this.havaTam = 1.02 * (this.a.huy === 'yay' ? 1.3 : 1); this.ist.rampa++; this.bildir('rampa'); }
  }
  /** Bir araca değildi: kalkan, dev hâl ya da nitro varsa o uçar, yoksa sürüş biter */
  carp(v, neden) {
    if (this.koruma > 0 && neden !== 'polis') { this.savur(v, 0); return; } if (this.koruma > 0) return; if (this.guc.dev > 0 && !v.polis) { v.ezik = 2; this.ist.ezik++; this.puanla(150, 'ezik', v); this.bildir('ez', { v }); return; } if (this.dokunulmaz) { this.savur(v, 120); return; }
    if (this.kalkan) { this.kalkan = 0; this.koruma = 1.6 + .35 * (this.g.kalkan || 0); this.savur(v, 0); this.kombo = 0; this.bildir('kalkankirik', { v }); return; } this.bitti = true; this.neden = neden || 'carpma'; this.bildir('carpis', { v, neden: this.neden });
  }
  savur(v, p) { if (v.polis) { this.polis.can = 0; this.polisBit(false); return; } v.ezik = 1; this.ist.savrulan++; if (p) this.puanla(p, 'savrulan', v); this.bildir('savrul', { v, x: this.x, guc: 1 }); }
  surt(v) {
    if (this.koruma > 0 || this.dokunulmaz) return this.carp(v); if (this.cizik > 0 || v.sabit) return this.carp(v, 'yan'); this.cizik = this.a.huy === 'tampon' ? 2.4 : 5; if (this.a.huy !== 'tampon') this.gaz *= .84; this.kombo = 0; const y = v.x > this.x ? -1 : 1; v.yalpa = .6; const eski = kis(Math.round((this.x - y * .0 - seritX(0)) / SER), 0, SAYI - 1); this.seri = abs(seritX(eski) - v.x) < 2.2 ? kis(eski + y, 0, SAYI - 1) : eski; this.x += y * .35; this.vx = y * 6; this.temizS = this.s; this.bildir('surt', { v, yon: y });
  }
  devamEt() { this.bitti = false; this.devam++; this.koruma = 2.6; this.gaz *= .72; this.v = max(9, this.v * .5); this.kombo = 0; this.cizik = 0; this.y = 0; this.havaT = 0; this.polis = null; this.uyari = null; if (this.mod === 'sure') this.kalan = max(this.kalan, 14); this.arac = this.arac.filter(v => v.s < this.s - 6 || v.s > this.s + 46); this.bildir('devam'); }

  /* ---------- bir adım ---------- */
  adim(dt = ADIM) {
    if (this.bitti) return; const huyYavas = this.a.huy === 'yavas' && this.kms > 88 && this.enYakin < .3 && !this.dokunulmaz && !this.havaT ? .62 : 1, zk = (this.guc.yavas > 0 ? .52 : 1) * huyYavas; this.zaman = ara(this.zaman ?? 1, zk, min(1, dt * 14)); const d = dt * this.zaman, ist = this.ist;
    this.t += dt; this.gaz += d; for (const k in this.guc) if (this.guc[k] > 0) { this.guc[k] = max(0, this.guc[k] - dt); if (!this.guc[k]) { if (k === 'dev') this.koruma = max(this.koruma, .7); this.bildir('gucbitti', { guc: k }); } }
    for (const k of ['koruma', 'cizik', 'kornaT']) if (this[k] > 0) this[k] = max(0, this[k] - dt); if (this.komboT > 0 && (this.komboT -= dt) <= 0) { this.komboT = 0; if (this.kombo) { this.bildir('kombobitti', { n: this.kombo }); this.kombo = 0; } } if (this.nerdT > 0 && (this.nerdT -= dt) <= 0) { this.nerdT = 0; this.koruma = max(this.koruma, 1); this.bildir('nerdbitti'); }
    if (this.nitroT > 0) { this.nitroT -= dt; this.nitroD = max(0, this.nitroBas * this.nitroT / this.nitroTam); if (this.nitroT <= 0) { this.nitroT = 0; this.nitroD = 0; this.koruma = max(this.koruma, 1); this.bildir('nitrobitti'); } } else this.nitroD = min(1, this.nitroD + d * .005);
    const hv = this.temelHiz() * (this.nitroT > 0 ? 1.55 : this.nerdT > 0 ? 1.2 : 1); this.v += kis(hv - this.v, -30 * d, (this.nitroT > 0 ? 40 : 11) * d); const ds = this.v * d; this.s += ds; ist.enHiz = max(ist.enHiz, this.kms);
    const hx = seritX(this.seri), fx = hx - this.x, yh = SER / this.donus, vx = sign(fx) * min(yh * 1.25, abs(fx) * 4.4 / this.donus + .4); this.vx += (vx - this.vx) * min(1, dt * 30); if (abs(this.vx * dt) >= abs(fx) && abs(fx) < .05) { this.x = hx; this.vx = 0; } else this.x += this.vx * dt;
    if (this.havaT > 0) { this.havaT = max(0, this.havaT - d); const t = 1 - this.havaT / this.havaTam; this.y = 4 * 3.7 * t * (1 - t); ist.havada += d; if (!this.havaT) { this.y = 0; this.bildir('indi'); for (const v of this.arac) if (!v.ezik && abs(v.x - this.x) < 2.2 && abs(v.s - this.s) < (v.b + this.a.b) / 2 + 1) { v.ezik = 2; ist.ezik++; this.puanla(250, 'ustune', v); this.bildir('ez', { v }); } this.koruma = max(this.koruma, .45); } }
    const yolPuani = ds * METRE * (this.v / 26); this.puan += yolPuani * this.carpan; this.ham += yolPuani * this.hamCarpan; if (this.ters && this.x < 0) ist.tersM += ds * METRE; ist.temizM = max(ist.temizM, (this.s - this.temizS) * METRE);
    // trafik
    this.zekaT += d; if (this.zekaT > .05) { this.zeka(this.zekaT); this.zekaT = 0; } this.enYakin = 9; const bb = this.a.b / 2, eb = this.a.e / 2;
    for (let i = this.arac.length - 1; i >= 0; i--) {
      const v = this.arac[i]; if (!v.ezik) v.s += v.v * d; if (v.sin) { v.sinT -= d; if (v.sinT <= 0) { const f = v.hx - v.x, h = SER / .85 * d; if (abs(f) <= h) { v.x = v.hx; v.sin = 0; } else v.x += sign(f) * h; } } else if (v.rol === 'ambulans') { const f = v.hx - v.x; v.x += kis(f, -9 * d, 9 * d); } if (v.yalpa > 0) v.yalpa -= d;
      const g = v.s - this.s; if (g < -ARKA - v.b / 2 || g > GOR + 90) { this.arac.splice(i, 1); continue; } if (v.ezik) continue; const L = v.b / 2 + bb, E = (v.e / 2 + eb) * .86, px = abs(v.x - this.x), yer = this.y < 1.5;
      if (px < E && g > 0) { const t = (g - L) / max(.5, this.v - v.v); if (t > -.05) { v.ttc = min(v.ttc, max(0, t)); this.enYakin = min(this.enYakin, t); } } if (abs(g) < L * .95 && yer && !(v.rol === 'ambulans' && g < 0)) { if (px < E) { if (v.boyda) this.surt(v); else this.carp(v); if (this.bitti) return; } else v.boyda = true; } else if (abs(g) >= L) v.boyda = false;
      if (!v.gecti && !v.rol && g < -L * .8) this.gecis(v);
    }
    this.ambulansAdim(d); this.polisAdim(d); if (this.bitti) return; if (this.engel && this.engel.s1 < this.s - ARKA) this.engel = null; if (this.tunel && this.tunel.s1 < this.s - 60) this.tunel = null;
    // eşyalar
    const mk = this.guc.miknatis > 0 || this.nerdT > 0, mR = mk ? 19 + 3 * (this.g.miknatis || 0) : this.a.huy === 'miknatis' ? 8 : 0; for (let i = this.esya.length - 1; i >= 0; i--) {
      const e = this.esya[i], g = e.s - this.s; if (g < -ARKA) { this.esya.splice(i, 1); continue; } if (g > 30) continue; if (e.cek) { const c = e.cek; if ((c.u += d / c.sn) >= 1) { this.esya.splice(i, 1); this.topla(e); continue; } const y = cekYer(e, c.u, this); e.x = y[0]; e.h = y[1]; e.s = this.s + y[2]; } else if (mR && (e.tur === 'para' || e.tur === 'elmas') && g < mR && g > -4) e.cek = { u: 0, sn: kis(max(0, g) / max(8, this.v) * .82, .24, .6), x: e.x, h: e.h, g, v: this.v, don: (e.no % 2 ? 1 : -1) * (1 + (e.no * .37) % .5) };
      const g2 = e.s - this.s, px = abs(e.x - this.x); if (e.tur === 'koni') { if (px < eb + .3 && abs(g) < bb + .2 && this.y < 1) { this.esya.splice(i, 1); ist.koni++; this.puan += 10; this.ham += 10; this.bildir('koni', { e }); } continue; } if (e.tur === 'rampa') { if (g < bb * .6 && g > -1.5 && px < 1.5 && !this.havaT) this.topla(e); continue; }
      if (e.cek ? e.cek.u > .8 && abs(g2) < bb + .5 : abs(g) < bb + .9 && px < eb + .75 && abs(e.h - this.y) < 1.9) { this.esya.splice(i, 1); this.topla(e); }
    }
    if (this.supur) { this.supur = false; this.esya = this.esya.filter(q => q.tur !== 'para' || q.s < this.paraS); }
    // yeni trafik ve eşya
    const z = this.zor, kapan = this.ters ? this.v : this.v - 9; this.birik += max(2, kapan) * d; if (this.birik > this.aralik) { this.birik = 0; this.aralik = max(ara(27, 13.5, z), kapan * ara(1, .56, z)) * ara(.65, 1.4, this.r()) * (this.sakin ? 1.35 : 1); if (this.nerdT <= 1) this.dogur(); } this.doldur(); this.bakT += d; if (this.bakT > .16) { this.bakT = 0; this.aciklik(); }
    // dünya kapısı, süre kapısı, rekor
    if (this.mod === 'tur' && this.dunyalar[this.dNo + 1]?.s <= this.s) { this.dNo++; this.kapiEkle(); this.bildir('dunya', { id: this.dunya, n: this.dNo }); if (this.dNo > 1) this.puanla(500, 'dunya', this); }
    if (this.kapi) { this.kalan -= dt; if (this.s >= this.kapi.s) { const n = this.kapi.n, ek = 20 * max(.7, 1 - n * .03); this.kalan = min(60, this.kalan + ek); ist.kapi++; this.kapi = { s: this.s + max(300, this.temelHiz() * 19.5), n: n + 1 }; this.puanla(400, 'kapi', this); this.bildir('kapi', { ek, n }); } if (this.kalan <= 0) { this.kalan = 0; this.bitti = true; this.neden = 'sure'; this.bildir('carpis', { neden: 'sure' }); } }
    if (this.rekor > 200 && !this.rekorGecti && this.metre > this.rekor) { this.rekorGecti = true; this.bildir('rekor'); }
  }
}

/** Bilgisayar sürücü: ana sayfada arabayı sürer, testte dengeyi ölçer. gecik: karar ile hareket arasındaki süre (sn), hata: saniyede dalma olasılığı */
export class Bot {
  constructor(m, { gecik = 0, hata = 0, tohum = 5, nitro = true } = {}) { this.m = m; this.gecik = gecik; this.hata = hata; this.r = rastgele(tohum); this.bek = 0; this.sira = []; this.nit = nitro; }
  karar() {
    const m = this.m, dt = .09, K = 40, h = m.harita(null, dt, K, .7 + max(4, m.v - 8) * this.gecik * 1.7), n = max(1, Math.ceil(m.donus * 1.15 / dt)), INF = 1e6, V = new Float64Array((K + 1) * SAYI), od = new Float32Array(SAYI * K); if (m.uyari) for (let k = Math.floor(m.uyari.t / dt); k < K; k++) od[k * SAYI + m.uyari.seri] -= .5;
    for (const e of m.esya) { const k = Math.round((e.s - m.s) / m.v / dt); if (k < 0 || k >= K || e.tur === 'koni') continue; const i = Math.round((e.x - seritX(0)) / SER); if (i >= 0 && i < SAYI && abs(e.x - seritX(i)) < 1) od[k * SAYI + i] += { para: 1, elmas: 7, guc: 9, harf: 12, rampa: 3 }[e.tur] || 0; }
    for (let k = K - 1; k >= 0; k--) for (let i = 0; i < SAYI; i++) { if (h[k * SAYI + i]) { V[k * SAYI + i] = -INF + k; continue; } let e = V[(k + 1) * SAYI + i]; for (const j of [i - 1, i + 1]) { if (j < 0 || j >= SAYI) continue; let ok = 1; for (let q = k; q <= k + n && q < K; q++) if (h[q * SAYI + j] || q < k + n * .6 && h[q * SAYI + i]) { ok = 0; break; } if (ok) e = max(e, V[min(K, k + n) * SAYI + j] - .8); } V[k * SAYI + i] = e + od[k * SAYI + i]; }
    const i = m.seri; let y = 0, en = h[i] ? -INF : V[SAYI + i] + .01; for (const d of [-1, 1]) { const j = i + d; if (j < 0 || j >= SAYI) continue; let ok = 1; for (let q = 0; q <= n && q < K; q++) if (h[q * SAYI + j]) ok = 0; const p = (ok ? 0 : -INF) + V[min(K, n) * SAYI + j] - .8; if (p > en) { en = p; y = d; } } return y;
  }
  /** Yan şerit şu an gerçekten boş mu? İnsan da son anda bakar */
  bos(y) { const m = this.m, X = seritX(m.seri + y); return !m.arac.some(v => !v.ezik && (abs(v.x - X) < 2.3 || abs(v.hx - X) < 2.3) && (v.s - m.s) - (m.v - v.v) * (v.s > m.s ? m.donus * 1.2 : 0) < (v.b + m.a.b) / 2 + .6 && v.s - m.s > -(v.b + m.a.b) / 2 - .4); }
  adim(dt) {
    const m = this.m; if (m.bitti) return; this.bek -= dt; if (this.is && (this.is.t -= dt) <= 0) { if (this.bos(this.is.y)) m.git(this.is.y); this.is = null; }
    if (this.dalgin > 0) { this.dalgin -= dt; return; } if (this.hata && this.r() < this.hata * dt) { this.dalgin = .7; return; } if (this.bek > 0 || this.is || abs(m.x - seritX(m.seri)) > SER * .3) return;
    this.bek = this.gecik ? .07 : .045; const y = this.karar(); if (y) { this.is = { t: this.gecik, y }; this.bek = this.gecik * 1.6; } if (this.nit && m.nitroD >= .95) m.nitro();
  }
}
