// Tepsiyi tuvale çizen ve motorun olay listesini canlandıran sahne. Kural bilmez; motor ne dediyse onu gösterir.
import { tekSvg, RENKLER, SEKERLER } from './sekerler.js?v=25';
import { RENK, YATAY, DIKEY, KAZAN, ARI, DAHI, YUMURTA, BISKUVI, KARAMEL, KASE, KAVANOZ, PAMUK, ozelMi } from './motor.js?v=25';
import { cal, titre } from './ses.js?v=25';
import { azHareket } from './parca.js?v=25';
import { tepsi, desenKur } from './dukkan.js?v=25';
import { Seyrek } from '../../../ortak/js/kare.js?v=35';

const TIK = 40, PI2 = Math.PI * 2, YON = [[0, 1], [-1, 0], [0, -1], [1, 0]], YAZI = '"Bagel Fat One", "Baloo 2", system-ui, sans-serif';
const OZEL_AD = { [YATAY]: 'oklava-yat', [DIKEY]: 'oklava-dik', [KAZAN]: 'kazan', [ARI]: 'ari', [DAHI]: 'dahi', [YUMURTA]: 'yumurta' };
const kis = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ara = (a, b, p) => a + (b - a) * p, rast = (a, b) => a + Math.random() * (b - a), sec = l => l[Math.floor(Math.random() * l.length)];
export const YUM = { duz: p => p, cik: p => 1 - (1 - p) ** 3, gir: p => p * p, ic: p => (p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2), geri: p => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2, esnek: p => (p >= 1 ? 1 : 1 - Math.cos(p * 9) * Math.exp(-p * 5)) };
/** Her katta beş şeker vardır; hangisinin yerine badem şekeri geleceği kata göre değişir */
export const katSeker = kat => { const l = SEKERLER.slice(0, 5), i = [5, 1, 4, 2, 0, 3, 5, 1, 4, 0][kat - 1] ?? 5; if (i < 5) l[i] = 'badem'; return l; };

/* ---------- resimler: her çizim bir kez, ekrandaki boyuna göre tuvale dökülür ---------- */
const havuz = new Map();
/** adın sonundaki ! gölgesiz demektir (dönen şekerler için) */
export function resim(ad, px) {
  const k = ad + '@' + px, cip = ad.endsWith('!'); if (cip) ad = ad.slice(0, -1); if (havuz.has(k)) return havuz.get(k); if (havuz.size > 260) havuz.clear();
  const g = ad.startsWith('kase') ? px * 2 : px, y = ad.startsWith('kase') ? Math.round(g * 1.06) : px;
  const s = new Promise((ok, hata) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = g; c.height = y; c.getContext('2d').drawImage(i, 0, 0, g, y); ok(c); }; i.onerror = () => hata(new Error('resim: ' + ad)); i.src = 'data:image/svg+xml,' + encodeURIComponent(cip ? tekSvg(ad, g).replace(/<ellipse[^>]*url\(#sk-golge\)[^>]*>/g, '') : tekSvg(ad, g)); });
  havuz.set(k, s); return s;
}

export class Sahne {
  /** @param kutu tepsinin kutusu  @param c geri çağrılar: kaydir(a,b), dokun(c), topla(tip,x,y,ad), olay(ad,veri) */
  constructor(kutu, c = {}) {
    this.kutu = kutu; this.c = c; this.tuval = document.createElement('canvas'); this.tuval.className = 'tuval'; this.tuval.setAttribute('aria-hidden', 'true'); kutu.prepend(this.tuval); this.x = this.tuval.getContext('2d');
    this.tas = new Map(); this.olen = new Set(); this.anim = new Set(); this.efekt = new Set(); this.parca = []; this.saat = 0; this.hiz = 1; this.sars = 0; this.mesgul = 0; this.s = 0; this.im = {}; this.sakin = azHareket();
    this.secili = -1; this.imlec = -1; this.ipucu = null; this.hedefKare = null; this.surukle = null; this.sonK = 0; this.parilti = 0; this.yonAci = 0; this.acik = true;
    this.kare = this.kare.bind(this); this.don(); this.gor = () => { if (!document.hidden) { this.sonK = 0; this.don(); } }; document.addEventListener('visibilitychange', this.gor); this.girdi(); document.addEventListener('wn:themechange', () => { if (this.s) this.tepsiCiz(); }, { signal: this.iptal.signal });
  }
  kapat() { this.acik = false; this.iptal.abort(); document.removeEventListener('visibilitychange', this.gor); }
  don() { clearTimeout(this.zs); cancelAnimationFrame(this.zr); if (!this.acik) return; if (document.hidden) this.zs = setTimeout(() => this.kare(performance.now()), 60); else this.zr = requestAnimationFrame(this.kare); }

  /** Yeni bölüm: motorun o anki hâlini al */
  async kur(m, { kat = 1, sekerler = katSeker(kat) } = {}) {
    this.m = m; this.w = m.w; this.h = m.h; this.v = m.v; this.sekerler = sekerler; this.bant = m.bant; this.donen = !!m.b.yercekimi; this.sepetler = []; for (let c = 0; c < m.n; c++) if (m.x[c]) this.sepetler.push(c);
    this.es(); this.s = 0;
  }
  ad(t) { return t <= RENK ? this.sekerler[t - 1] : OZEL_AD[t]; }
  /** Ekranı motorla eşitle (animasyonların sonunda hiçbir sapma kalmasın diye de çağrılır) */
  es() {
    const m = this.m, var_ = new Set(); let sapma = 0;
    for (let c = 0; c < m.n; c++) if (m.t[c]) { const id = m.id[c], x = c % m.w, y = c / m.w | 0; var_.add(id); let q = this.tas.get(id); if (!q) { this.tas.set(id, q = this.yeniTas(id, m.t[c], x, y)); sapma++; } if (Math.abs(q.x - x) + Math.abs(q.y - y) > .01 || q.t !== m.t[c]) sapma++; Object.assign(q, { t: m.t[c], x, y, a: 1 }); }
    for (const id of [...this.tas.keys()]) if (!var_.has(id)) { this.tas.delete(id); sapma++; }
    for (const k of ['e', 'hp', 'kr', 'p', 'j', 'ana']) { const y = m[k].slice(); if (this[k]) for (let c = 0; c < m.n; c++) if (y[c] !== this[k][c]) { sapma++; break; } this[k] = y; }
    this.yon = m.yon; this.zeminYeni = true; this.olcek ||= new Map(); return sapma;
  }
  yeniTas(id, t, x, y, a = 1) { return { id, t, x, y, a, sx: 1, sy: 1, r: 0, z: 0, faz: Math.random() * PI2 }; }

  /* ---------- boyut ---------- */
  async boyutla(gen, yuk) {
    const s = Math.floor(kis(Math.min(gen / (this.w + .72), yuk / (this.h + .72 + (this.sepetler.length ? .18 : 0))), 24, 84)), o = Math.min(devicePixelRatio || 1, 2); if (s === this.s && o === this.o) return;
    const sira = this.bs = (this.bs || 0) + 1, px = Math.round(s * o * 1.12);
    const adlar = new Set([...this.sekerler, ...Object.values(OZEL_AD)]); for (let c = 0; c < this.m.n; c++) { const e = this.m.e[c]; if (e === BISKUVI) for (let k = 1; k <= 3; k++) adlar.add('biskuvi' + k); if (e === KARAMEL) adlar.add('karamel'); if (e === PAMUK) { adlar.add('pamuk1'); adlar.add('pamuk2'); } if (e === KASE) for (let k = 1; k <= 6; k++) adlar.add('kase' + k); if (e === KAVANOZ) for (let k = 1; k <= 3; k++) adlar.add(`kavanoz${this.kavRenk(this.m.kr[c])}-${k}`); }
    const im = {}; await Promise.all([...adlar].map(async a => { im[a] = await resim(a, px); })); if (sira !== this.bs) return;
    this.im = im; this.s = s; this.o = o; this.k = s * .36; this.T = s * 1.1; const g = this.w * s + this.k * 2, y = this.h * s + this.k * 2; this.gen = g; this.yuk = y;
    this.kutu.style.width = g + 'px'; this.kutu.style.height = y + 'px'; this.W = g + this.T * 2; this.H = y + this.T * 2; Object.assign(this.tuval.style, { left: -this.T + 'px', top: -this.T + 'px', width: this.W + 'px', height: this.H + 'px' });
    this.tuval.width = Math.round(this.W * o); this.tuval.height = Math.round(this.H * o); this.ox = this.oy = this.T + this.k; this.tepsiCiz(); this.zeminYeni = true;
  }
  /** Tepsinin kenarı, hücrelerin d piksel dışından dolaşan tek çizgi (boncuk ve şerit bunun üstüne dizilir) */
  kenarYol(d) {
    const w = this.w, v = (x, y) => x >= 0 && y >= 0 && x < w && y < this.h && this.v[y * w + x], ileri = new Map(), ekle = (a, b, c, e) => { const k = a + ',' + b; ileri.set(k, [...(ileri.get(k) || []), [c, e]]); }, P = new Path2D(), s = this.s;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < w; x++) if (v(x, y)) { if (!v(x, y - 1)) ekle(x, y, x + 1, y); if (!v(x + 1, y)) ekle(x + 1, y, x + 1, y + 1); if (!v(x, y + 1)) ekle(x + 1, y + 1, x, y + 1); if (!v(x - 1, y)) ekle(x, y + 1, x, y); }
    while (ileri.size) {
      const [k0] = ileri.keys(), l = []; let [x, y] = k0.split(',').map(Number), on = null;
      for (;;) { const k = x + ',' + y, c = ileri.get(k); if (!c) break; const i = c.length > 1 && on ? Math.max(0, c.findIndex(([a, b]) => (a - x) * on[1] - (b - y) * on[0] > 0)) : 0, [n] = c.splice(i, 1); if (!c.length) ileri.delete(k); const yon = [n[0] - x, n[1] - y]; if (!on || yon[0] !== on[0] || yon[1] !== on[1]) l.push([x, y, yon]); on = yon; [x, y] = n; }
      if (l.length > 1 && l[0][2][0] === on[0] && l[0][2][1] === on[1]) l.shift();
      const q = l.map(([a, b, yon], i) => { const e = l.at(i - 1)[2]; return [this.ox + a * s + (yon[1] + e[1]) * d, this.oy + b * s - (yon[0] + e[0]) * d]; }), n = q.length, r = Math.min(d, s * .4); if (n < 3) continue;
      P.moveTo((q[0][0] + q[n - 1][0]) / 2, (q[0][1] + q[n - 1][1]) / 2); for (let i = 0; i < n; i++) P.arcTo(...q[i], ...q[(i + 1) % n], r); P.closePath();
    } return P;
  }
  kavRenk(r) { return SEKERLER.indexOf(this.sekerler[r - 1]) + 1; }
  bosTuval() { const c = document.createElement('canvas'); c.width = this.tuval.width; c.height = this.tuval.height; const x = c.getContext('2d'); x.scale(this.o, this.o); return [c, x]; }
  yolu(f, tas = 0) { const P = new Path2D(), s = this.s; for (let c = 0; c < this.m.n; c++) if (f(c)) P.rect(this.ox + c % this.w * s - tas, this.oy + (c / this.w | 0) * s - tas, s + tas * 2, s + tas * 2); return P; }
  px(x, y) { return [this.ox + (x + .5) * this.s, this.oy + (y + .5) * this.s]; }

  /** Bakır tepsi: bir kez çizilir. Bir dükkân seçiliyse çerçevesi onun malzemesindendir (dukkan.js) */
  tepsiCiz() {
    const [c, x] = this.bosTuval(), s = this.s, k = this.k, P = this.yolu(q => this.v[q]), D = tepsi(), gec = (l, a = 0, b = this.H) => { const g = x.createLinearGradient(this.W * .1, a, this.W * .5, b); l.forEach((r, i) => g.addColorStop(i / (l.length - 1), r)); return g; };
    x.lineJoin = 'round'; const kat = (en, renk, dy = 0) => { x.save(); x.translate(0, dy); x.lineWidth = en * 2; x.strokeStyle = x.fillStyle = renk; x.stroke(P); x.fill(P); x.restore(); }, G = D?.goz || '255,214,196';
    x.save(); x.shadowColor = 'rgba(45,8,34,.5)'; x.shadowBlur = s * .5 * this.o; x.shadowOffsetY = s * .2 * this.o; kat(k * .96, D?.alt || '#5f240b', s * .05); x.restore();
    if (D) { kat(k * .98, D.alt, s * .09); kat(k * .98, gec(D.dis)); kat(k * .86, D.hat); kat(k * .81, gec(D.bant)); const d = D.desen && desenKur(D.desen, k * .5); if (d) kat(k * .81, d); D.ek?.(x, this, k); kat(k * .32, D.hat); kat(k * .27, gec(D.ic)); }
    else { kat(k * .98, '#6e2c0f', s * .09); kat(k * .98, gec(['#ffe0bd', '#e8965a', '#a9511f', '#e79558', '#ffd2a3', '#b5602c'])); kat(k * .8, '#8d4016'); kat(k * .74, gec(['#c26a34', '#f7bd8b', '#d17a42', '#8f4418', '#f0aa72'])); kat(k * .4, '#6b2a0e'); kat(k * .3, gec(['#fbd0a4', '#c9713a', '#f3b27c'])); }
    kat(s * .07, D ? D.zemin[2] : '#2c1026'); x.save(); x.clip(P); x.fillStyle = gec(D?.zemin || ['#5b2550', '#43193c', '#36122f'], this.T); x.fillRect(0, 0, this.W, this.H); x.restore();
    for (let q = 0; q < this.m.n; q++) if (this.v[q]) { const X = this.ox + q % this.w * s, Y = this.oy + (q / this.w | 0) * s, cift = (q % this.w + (q / this.w | 0)) % 2; x.fillStyle = `rgba(${G},${cift ? .2 : .12})`; x.beginPath(); x.roundRect(X + s * .03, Y + s * .03, s * .94, s * .94, s * .2); x.fill(); x.fillStyle = D ? `rgba(${G},.08)` : 'rgba(255,240,230,.09)'; x.beginPath(); x.roundRect(X + s * .09, Y + s * .07, s * .82, s * .2, s * .1); x.fill(); }
    for (const b of this.bant) { x.lineCap = 'round'; const L = new Path2D(); b.forEach((q, i) => { const [X, Y] = this.px(q % this.w, q / this.w | 0); i && this.komsu(b[i - 1], q) ? L.lineTo(X, Y) : L.moveTo(X, Y); }); if (b.length > 2 && this.komsu(b[0], b.at(-1))) L.closePath(); for (const [en, r] of [[.96, '#1d0a16'], [.88, '#c57a3c'], [.8, '#3b1a12'], [.7, '#4d2418']]) { x.lineWidth = s * en; x.strokeStyle = r; x.stroke(L); } }
    for (const q of this.sepetler) { const [X, Y] = this.px(q % this.w, q / this.w | 0), g = s * .46, y0 = Y + s * .44; x.fillStyle = '#7a4416'; x.beginPath(); x.moveTo(X - g, y0); x.quadraticCurveTo(X - g * .9, y0 + s * .5, X, y0 + s * .5); x.quadraticCurveTo(X + g * .9, y0 + s * .5, X + g, y0); x.closePath(); x.fill(); x.strokeStyle = '#d99a4e'; x.lineWidth = s * .055; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(X + i * g * .36, y0 + s * .06); x.lineTo(X + i * g * .3, y0 + s * .42); x.stroke(); } x.strokeStyle = '#f2c07a'; x.lineWidth = s * .1; x.lineCap = 'round'; x.beginPath(); x.moveTo(X - g, y0 + s * .03); x.lineTo(X + g, y0 + s * .03); x.stroke(); x.strokeStyle = 'rgba(255,224,150,.8)'; x.lineWidth = s * .05; x.setLineDash([s * .1, s * .13]); x.beginPath(); x.roundRect(X - s * .44, Y - s * .44, s * .88, s * .86, s * .18); x.stroke(); x.setLineDash([]); }
    this.tepsi = c;
  }
  komsu(a, b) { return Math.abs(a % this.w - b % this.w) + Math.abs((a / this.w | 0) - (b / this.w | 0)) === 1; }
  /** Pudra şekeri ve reçel: değiştikçe yeniden çizilir */
  zeminCiz() {
    const [c, x] = this.bosTuval(), s = this.s; x.lineJoin = 'round'; this.zeminYeni = false; this.zemin = c;
    const kabart = (f, ic, en, r) => { const P = this.yolu(f, -ic * s); x.lineWidth = en * 2 * s; x.strokeStyle = x.fillStyle = r; x.stroke(P); x.fill(P); };
    if (this.j.some(Boolean)) { const f = q => this.j[q]; kabart(f, .16, .15, '#7d0b36'); x.save(); x.translate(0, -s * .035); const g = x.createLinearGradient(0, this.oy, 0, this.oy + this.h * s); g.addColorStop(0, '#ff4f86'); g.addColorStop(1, '#d3164f'); const P = this.yolu(f, 0); x.lineWidth = .02 * s; kabart(f, .16, .15, g); const B = this.yolu(q => f(q) && q % this.w < this.w - 1 && f(q + 1)); void P; void B; x.restore();
      for (let q = 0; q < this.m.n; q++) if (f(q)) { const X = this.ox + q % this.w * s, Y = this.oy + (q / this.w | 0) * s; x.fillStyle = g; if (q % this.w < this.w - 1 && f(q + 1)) x.fillRect(X + s * .7, Y + s * .1, s * .6, s * .76); if (q + this.w < this.m.n && f(q + this.w)) x.fillRect(X + s * .1, Y + s * .7, s * .8, s * .6); x.strokeStyle = 'rgba(255,255,255,.62)'; x.lineWidth = s * .055; x.lineCap = 'round'; x.beginPath(); x.moveTo(X + s * .13, Y + s * .34); x.quadraticCurveTo(X + s * .13, Y + s * .14, X + s * .34, Y + s * .12); x.stroke(); x.fillStyle = 'rgba(120,0,40,.32)'; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(X + s * (.3 + (i * 37 + q * 13) % 50 / 100), Y + s * (.36 + (i * 53 + q * 7) % 48 / 100), s * .022, s * .034, i, 0, PI2); x.fill(); } } }
    for (const kat of [1, 2]) if (this.p.some(p => p >= kat)) {
      const f = q => this.p[q] >= kat; kabart(f, .15, .13, kat === 1 ? 'rgba(236,240,255,.55)' : '#cbd6ee'); if (kat === 2) { x.save(); x.translate(0, -s * .03); kabart(f, .17, .14, '#fff'); x.restore(); }
      for (let q = 0; q < this.m.n; q++) if (f(q)) { const X = this.ox + q % this.w * s, Y = this.oy + (q / this.w | 0) * s; for (let i = 0; i < 12; i++) { x.fillStyle = i % 3 ? '#fff' : 'rgba(160,180,220,.7)'; x.beginPath(); x.arc(X + s * (.1 + (i * 37 + q * 17) % 80 / 100), Y + s * (.1 + (i * 59 + q * 29) % 80 / 100), s * (.012 + i % 3 * .009), 0, PI2); x.fill(); } }
    }
  }

  /* ---------- zaman çizgisi ---------- */
  oyn(sure, f, { bek = 0, yum = YUM.duz } = {}) { return new Promise(ok => this.anim.add({ bas: this.saat + bek, sure: Math.max(1, sure), f, yum, ok })); }
  bekle(ms) { return this.oyn(ms, () => { }); }
  sonra(ms, f) { return ms <= 0 ? f() : this.oyn(1, () => { }, { bek: ms }).then(f); }
  efk(sure, ciz, bek = 0) { this.efekt.add({ bas: this.saat + bek, sure, ciz }); }

  kare(t) {
    const gizli = document.hidden; if (!gizli && (this.seyrek ||= new Seyrek()).atla(t, !this.anim.size && !this.efekt.size && !this.parca.length && !this.surukle)) return this.don(); const dt = this.sonK ? Math.min(gizli ? 1200 : 48, t - this.sonK) : 16; this.sonK = t; this.dt = dt; this.saat += dt * this.hiz;
    for (const a of this.anim) { const p = (this.saat - a.bas) / a.sure; if (p < 0) continue; a.f(a.yum(Math.min(1, p)), Math.min(1, p)); if (p >= 1) { this.anim.delete(a); a.ok(); } }
    if (this.s && !gizli) this.ciz(); this.don();
  }
  resimCiz(im, x, y, b, bh = b) { if (im) this.x.drawImage(im, x - b / 2, y - bh / 2, b, bh); }

  ciz() {
    const { x, s, saat } = this, bos = !this.sakin; x.setTransform(this.o, 0, 0, this.o, 0, 0); x.clearRect(0, 0, this.W, this.H);
    if (this.sars > .2 && bos) { x.translate(rast(-1, 1) * this.sars, rast(-1, 1) * this.sars); this.sars *= .88 ** (this.dt / 16); } else this.sars = 0;
    x.drawImage(this.tepsi, 0, 0, this.W, this.H); if (this.zeminYeni) this.zeminCiz(); x.drawImage(this.zemin, 0, 0, this.W, this.H);
    for (const b of this.bant) this.bantCiz(b); if (this.donen) this.yonCiz();
    if (this.hedefKare) { x.fillStyle = `rgba(255,240,150,${.2 + .12 * Math.sin(saat / 160)})`; for (let c = 0; c < this.m.n; c++) if (this.hedefKare(c)) { const [X, Y] = this.px(c % this.w, c / this.w | 0); x.beginPath(); x.roundRect(X - s * .47, Y - s * .47, s * .94, s * .94, s * .2); x.fill(); } }
    const se = this.secili >= 0 ? this.m.id[this.secili] : 0; if (se) { const [X, Y] = this.px(this.secili % this.w, this.secili / this.w | 0); x.fillStyle = 'rgba(255,255,255,.34)'; x.beginPath(); x.roundRect(X - s * .47, Y - s * .47, s * .94, s * .94, s * .22); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = s * .055; x.stroke(); }
    // engeller (pamuk hariç)
    for (let c = 0; c < this.m.n; c++) { const e = this.e[c]; if (e && e !== PAMUK) this.engelCiz(c, e); }
    const l = [...this.tas.values()]; if (l.some(q => q.z)) l.sort((a, b) => a.z - b.z); const ip = this.ipucu;
    for (const q of l) {
      let X = q.x, Y = q.y, sx = q.sx, sy = q.sy, r = q.r;
      if (q.id === se) { const n = Math.sin(saat / 130) * .05; sx += .06 + n; sy += .06 - n; }
      if (ip && bos && !this.mesgul) { const c = q.y * this.w + q.x, n = Math.max(0, Math.sin(saat / 190)) * .16; if (ip[0] === ip[1] ? c === ip[0] : c === ip[0] || c === ip[1]) { if (ip[0] === ip[1]) { sx += n; sy += n; } else { const o = c === ip[0] ? ip[1] : ip[0]; X += (o % this.w - q.x) * n; Y += ((o / this.w | 0) - q.y) * n; } } }
      if (bos && q.t >= YATAY) { const z = saat / 1000 + q.faz; if (q.t === ARI) { Y += Math.sin(z * 4) * .05; r += Math.sin(z * 2.3) * .09; } else if (q.t === DAHI) { r += Math.sin(z * 1.7) * .11; const n = Math.sin(z * 3) * .035; sx += n; sy += n; } else if (q.t === KAZAN) { sx += Math.sin(z * 6) * .022; sy -= Math.sin(z * 6) * .03; if (Math.random() < .02) this.serp(q.x, q.y - .3, 1, ['#ffcf3d', '#fff3b8'], { v: .5, yuk: -.8, r: .05 }); } else if (q.t !== YUMURTA) r += Math.sin(z * 2.2) * .035; }
      if (q.t >= YATAY && q.t <= DAHI) { x.globalAlpha = q.a * (.42 + .16 * Math.sin(saat / 300 + q.faz)); this.isikCiz(X, Y, .78, q.t === DAHI ? '255,240,160' : '255,220,190'); x.globalAlpha = 1; }
      this.tasCiz(q.t, X, Y, sx, sy, r, q.a);
    }
    for (const q of this.olen) this.tasCiz(q.t, q.x, q.y, q.sx, q.sy, q.r, q.a);
    for (let c = 0; c < this.m.n; c++) if (this.e[c] === PAMUK) this.engelCiz(c, PAMUK);
    if (bos && saat > this.parilti && !this.mesgul) { this.parilti = saat + rast(350, 1100); const q = sec(l); if (q) { const dx = rast(-.25, .05), dy = rast(-.28, 0); this.efk(520, (y, p) => { const [X, Y] = this.px(q.x + dx, q.y + dy); this.yildiz(X, Y, s * .17 * Math.sin(p * Math.PI), p * 1.4); }); } }
    for (const e of this.efekt) { const p = (saat - e.bas) / e.sure; if (p < 0) continue; if (p >= 1) { this.efekt.delete(e); continue; } x.save(); e.ciz(x, p); x.restore(); }
    this.parcaCiz();
    if (this.imlec >= 0) { const [X, Y] = this.px(this.imlec % this.w, this.imlec / this.w | 0); x.strokeStyle = '#2b0b22'; x.lineWidth = s * .13; x.beginPath(); x.roundRect(X - s * .48, Y - s * .48, s * .96, s * .96, s * .22); x.stroke(); x.strokeStyle = '#ffe14d'; x.lineWidth = s * .07; x.stroke(); }
  }
  isikCiz(X, Y, r, renk) { const x = this.x, [a, b] = this.px(X, Y), g = x.createRadialGradient(a, b, 0, a, b, r * this.s); g.addColorStop(0, `rgba(${renk},.95)`); g.addColorStop(1, `rgba(${renk},0)`); x.fillStyle = g; x.fillRect(a - r * this.s, b - r * this.s, r * this.s * 2, r * this.s * 2); }
  tasCiz(t, X, Y, sx = 1, sy = 1, r = 0, a = 1) {
    if (a <= 0 || !sx || !sy) return; const x = this.x, im = this.im[this.ad(t)], [px, py] = this.px(X, Y), b = this.s * (t >= YATAY ? 1.04 : .96); if (!im) return; x.globalAlpha = a;
    if (sx === 1 && sy === 1 && !r) x.drawImage(im, px - b / 2, py - b / 2, b, b); else { x.save(); x.translate(px, py + b * .5 * (1 - sy) * (sy < 1 ? 1 : 0)); if (r) x.rotate(r); x.scale(sx, sy); x.drawImage(im, -b / 2, -b / 2, b, b); x.restore(); } x.globalAlpha = 1;
  }
  engelCiz(c, e) {
    const s = this.s, X = c % this.w, Y = c / this.w | 0, o = this.olcek.get(c), k = o?.s ?? 1, tx = (o?.x || 0) * s, x = this.x; if (e === KASE && this.ana[c] !== c) return;
    const im = this.im[e === BISKUVI ? 'biskuvi' + kis(this.hp[c], 1, 3) : e === KARAMEL ? 'karamel' : e === PAMUK ? 'pamuk' + kis(this.hp[c], 1, 2) : e === KASE ? 'kase' + kis(this.hp[c], 1, 6) : `kavanoz${this.kavRenk(this.kr[c])}-${kis(this.hp[c], 1, 3)}`];
    if (e === KASE) { const [px, py] = this.px(X + .5, Y + .5); return this.resimCiz(im, px + tx, py - s * .06, s * 1.96 * k, s * 2.08 * k); }
    const [px, py] = this.px(X, Y), n = e === KARAMEL && !this.sakin ? Math.sin(this.saat / 420 + c) * .025 : 0; if (e === PAMUK) x.globalAlpha = .93; this.resimCiz(im, px + tx, py, s * (e === KARAMEL ? 1.05 : .98) * k * (1 + n), s * (e === KARAMEL ? 1.05 : .98) * k * (1 - n)); x.globalAlpha = 1;
  }
  bantCiz(b) {
    const x = this.x, s = this.s, f = this.sakin ? .3 : this.saat / 1500 % 1; x.strokeStyle = 'rgba(255,190,110,.5)'; x.lineWidth = s * .07; x.lineCap = 'round'; x.lineJoin = 'round';
    b.forEach((c, i) => { let n = b[(i + 1) % b.length], X = c % this.w, Y = c / this.w | 0, dx, dy; if (this.komsu(c, n)) { dx = n % this.w - X; dy = (n / this.w | 0) - Y; } else { const o = b[i - 1]; dx = X - o % this.w; dy = Y - (o / this.w | 0); } const [px, py] = this.px(X + dx * (f - .5), Y + dy * (f - .5)); x.globalAlpha = Math.sin(f * Math.PI); x.beginPath(); x.moveTo(px - dx * s * .1 - dy * s * .2, py - dy * s * .1 - dx * s * .2); x.lineTo(px + dx * s * .12, py + dy * s * .12); x.lineTo(px - dx * s * .1 + dy * s * .2, py - dy * s * .1 + dx * s * .2); x.stroke(); }); x.globalAlpha = 1;
  }
  /** Yerçekiminin yönü: tepsinin o kenarında parlayan oklar */
  yonCiz() {
    const x = this.x, s = this.s, a = this.yonAci * Math.PI / 2, cx = this.W / 2, cy = this.H / 2; x.lineCap = x.lineJoin = 'round';
    x.save(); x.translate(cx, cy); x.rotate(a); const yari = (this.yonAci % 2 < .5 || this.yonAci % 2 > 1.5 ? this.yuk : this.gen) / 2; for (let i = -2; i <= 2; i++) { const n = this.sakin ? 0 : Math.sin(this.saat / 180 - Math.abs(i)) * s * .05; x.strokeStyle = '#4a1d86'; x.lineWidth = s * .2; const y = yari - this.k * .5 + n; for (const [r, w] of [['#3a0f66', .22], ['#8ff6ff', .11]]) { x.strokeStyle = r; x.lineWidth = s * w; x.beginPath(); x.moveTo(i * s * .8 - s * .2, y - s * .1); x.lineTo(i * s * .8, y + s * .1); x.lineTo(i * s * .8 + s * .2, y - s * .1); x.stroke(); } } x.restore();
  }

  /* ---------- parçacıklar ---------- */
  yildiz(X, Y, r, a = 0, renk = '#fff') { const x = this.x; if (r <= 0) return; x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = renk; x.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .24 : r, b = i * Math.PI / 4; x.lineTo(Math.cos(b) * q, Math.sin(b) * q); } x.fill(); x.restore(); }
  serp(X, Y, n, renkler, { v = 3.2, r = .085, yuk = 6, sekil = 'kirik', omur = .55, dag = .1, metin = null } = {}) {
    if (this.sakin) n = Math.ceil(n / 3); if (this.parca.length > 520) return;
    for (let i = 0; i < n; i++) { const a = Math.random() * PI2, h = v * rast(.35, 1.1); this.parca.push({ x: X + rast(-dag, dag), y: Y + rast(-dag, dag), vx: Math.cos(a) * h, vy: Math.sin(a) * h - v * .35, g: yuk, r: r * rast(.6, 1.35), a: Math.random() * PI2, va: rast(-9, 9), c: sec(renkler), o: omur * rast(.7, 1.3), t: 0, s: sekil, m: metin && sec(metin) }); }
  }
  parcaCiz() {
    const x = this.x, s = this.s, dt = Math.min(.05, this.dt * this.hiz / 1000); let k = 0;
    for (const p of this.parca) {
      p.t += dt; if (p.t >= p.o) continue; this.parca[k++] = p; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; const q = 1 - p.t / p.o, [X, Y] = this.px(p.x, p.y), r = p.r * s * (.4 + q * .6); x.globalAlpha = Math.min(1, q * 2.2); x.fillStyle = p.c;
      if (p.s === 'dai') { x.beginPath(); x.arc(X, Y, r, 0, PI2); x.fill(); } else if (p.s === 'toz') { x.globalAlpha *= .5; x.beginPath(); x.arc(X, Y, r * (2.2 - q), 0, PI2); x.fill(); } else if (p.s === 'yildiz') this.yildiz(X, Y, r * 1.5, p.a, p.c);
      else if (p.s === 'yazi') { x.save(); x.translate(X, Y); x.rotate(Math.sin(p.a) * .4); x.font = `${s * .34}px ${YAZI}`; x.textAlign = 'center'; x.fillText(p.m, 0, 0); x.restore(); } else { const c = Math.cos(p.a) * r, d = Math.sin(p.a) * r; x.beginPath(); x.moveTo(X + c * 1.2, Y + d * 1.2); x.lineTo(X - d * .8, Y + c * .8); x.lineTo(X - c, Y - d); x.lineTo(X + d * .55, Y - c * .55); x.fill(); }
    }
    this.parca.length = k; x.globalAlpha = 1;
  }
  halka(X, Y, r, renk, sure = 380, en = .16, bek = 0) { this.efk(sure, (x, p) => { const [a, b] = this.px(X, Y), q = YUM.cik(p); x.globalAlpha = 1 - p; x.strokeStyle = renk; x.lineWidth = this.s * en * (1 - p * .8); x.beginPath(); x.arc(a, b, this.s * r * q, 0, PI2); x.stroke(); }, bek); }
  yaz(X, Y, metin, renk, b = .5, sure = 850) { this.efk(sure, (x, p) => { const [a, c] = this.px(X, Y - YUM.cik(p) * .75), k = p < .2 ? YUM.geri(p / .2) : 1; x.globalAlpha = p > .65 ? (1 - p) / .35 : 1; x.translate(a, c); x.scale(k, k); x.font = `${this.s * b}px ${YAZI}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = this.s * b * .3; x.strokeStyle = '#3b0f30'; x.strokeText(metin, 0, 0); x.fillStyle = renk; x.fillText(metin, 0, 0); }); }
  sarsil(g) { this.sars = Math.max(this.sars, g * this.s / 50); }
  yer(X, Y) { const r = this.kutu.getBoundingClientRect(), [a, b] = this.px(X, Y); return [r.left + a - this.T, r.top + b - this.T]; }
  bildir(tip, c, ad) { if (this.c.topla) { const [x, y] = this.yer(c % this.w, c / this.w | 0); this.c.topla(tip, x, y, ad); } }

  /* ---------- olayları oynatma ---------- */
  async oynat(olaylar) {
    this.mesgul++; this.ipucu = null; this.secili = -1;
    try { for (const o of olaylar) await this['o_' + o.tur]?.(o); } finally { this.mesgul--; }
    if (!this.mesgul) { const s = this.es(); if (s) { this.sapma = (this.sapma || 0) + s; } }
  }
  async gecersiz(a, b) {
    const p = this.tas.get(this.m.id[a]), q = this.tas.get(this.m.id[b]); cal('gecersiz'); this.mesgul++; const ax = a % this.w, ay = a / this.w | 0, dx = b % this.w - ax, dy = (b / this.w | 0) - ay; if (p) p.z = 1;
    await this.oyn(230, z => { const n = Math.sin(z * Math.PI) * .42; if (p) { p.x = ax + dx * n; p.y = ay + dy * n; } if (q && !this.m.e[b]) { q.x = ax + dx * (1 - n); q.y = ay + dy * (1 - n); } }); if (p) { p.z = 0; p.x = ax; p.y = ay; } this.mesgul--;
  }
  async o_degis(o) {
    const p = this.tas.get(o.ia), q = this.tas.get(o.ib), [ax, ay, bx, by] = [o.a % this.w, o.a / this.w | 0, o.b % this.w, o.b / this.w | 0], px = p?.x ?? ax, py = p?.y ?? ay, qx = q?.x ?? bx, qy = q?.y ?? by; if (p) p.z = 2; cal('degis');
    await this.oyn(135, z => { if (p) { p.x = ara(px, bx, z); p.y = ara(py, by, z); p.sx = p.sy = 1 + Math.sin(z * Math.PI) * .14; } if (q) { q.x = ara(qx, ax, z); q.y = ara(qy, ay, z); q.sx = q.sy = 1 - Math.sin(z * Math.PI) * .12; } }, { yum: YUM.ic }); for (const t of [p, q]) if (t) { t.z = 0; t.sx = t.sy = 1; }
  }
  sil(q) { this.tas.delete(q.id); this.olen.add(q); return q; }
  async o_patla(o) {
    const birles = new Map(), dalga = o.zincir; for (const y of o.yeni) for (const c of y.kareler) birles.set(c, y); let sx = 0, sy = 0, n = 0; if (dalga > 1) this.c.olay?.('zincir', dalga);
    const sesli = new Set(), ses = (ad, k, x) => { const a = ad + k; if (!sesli.has(a)) { sesli.add(a); cal(ad, x); } };
    for (const v of o.vurus) {
      const X = v.c % this.w, Y = v.c / this.w | 0; sx += X; sy += Y; n++;
      this.sonra(v.k * TIK, () => {
        if (v.ne === 'seker') {
          const q = this.tas.get(v.id); if (!q) return; const ad = this.ad(v.t), y = birles.get(v.c); this.sil(q); this.bildir('r' + v.t, v.c, ad); ses('patla', v.k >> 1, dalga + (v.k >> 1));
          if (y) { const yx = y.c % this.w, yy = y.c / this.w | 0, x0 = q.x, y0 = q.y; this.oyn(150, z => { q.x = ara(x0, yx, z); q.y = ara(y0, yy, z); q.sx = q.sy = 1 - z * .45; }, { yum: YUM.gir }).then(() => this.olen.delete(q)); }
          else { this.oyn(200, (_, p) => { const k = p < .3 ? 1 + p : 1.3 * (1 - (p - .3) / .7); q.sx = q.sy = Math.max(.01, k); q.a = p < .5 ? 1 : 2 - p * 2; q.r = p * .5 * (q.faz > 3 ? 1 : -1); }).then(() => this.olen.delete(q)); this.serp(X, Y, 7, RENKLER[ad]); this.halka(X, Y, .62, RENKLER[ad][1], 260, .12); }
        } else if (v.ne === 'ozel') { const q = this.tas.get(v.id); if (q) { this.sil(q); const uzun = v.t === DAHI ? 520 : v.t === KAZAN ? 130 : 90; this.oyn(uzun, (_, p) => { q.sx = q.sy = v.t === DAHI ? 1 + Math.sin(p * Math.PI) * .7 : 1 + p * .5; q.r = v.t === DAHI ? p * 8 : 0; q.a = p > .75 ? (1 - p) * 4 : 1; }).then(() => this.olen.delete(q)); } }
        else if (v.ne === 'engel') this.engelVur(v, X, Y, ses);
        else if (v.ne === 'pudra') { this.p[v.c] = v.kalan; this.zeminYeni = true; ses('pudra', v.k >> 1); this.serp(X, Y, 9, ['#fff', '#eaf0ff', '#dbe5fb'], { sekil: 'toz', v: 1.8, yuk: -.6, r: .12, omur: .6 }); if (!v.kalan) this.bildir('pudra', v.c, 'pudra'); }
        else if (v.ne === 'recel') { this.j[v.c] = 1; this.zeminYeni = true; ses('recel', v.k >> 1); this.serp(X, Y, 6, ['#ff4f86', '#d3164f', '#ff9dbb'], { sekil: 'dai', v: 2.2, r: .08 }); this.halka(X, Y, .7, '#ff7fa6', 300, .2); this.bildir('recel', v.c, 'recel'); }
        else if (v.ne === 'donus') { const q = this.tas.get(v.id); if (q) { if (q.t <= RENK) this.bildir('r' + q.t, v.c, this.ad(q.t)); q.t = v.t; ses('donus', v.k, v.k); this.oyn(260, z => { q.sx = q.sy = z; }, { yum: YUM.geri }); this.serp(X, Y, 6, ['#fff', '#ffe14d'], { sekil: 'yildiz', r: .1 }); } }
      });
    }
    for (const z of o.ozel) this.sonra(z.k * TIK, () => this.etki(z));
    if (o.yeni.length) this.sonra(140, () => { for (const y of o.yeni) { const X = y.c % this.w, Y = y.c / this.w | 0, q = this.yeniTas(y.id, y.t, X, Y); this.tas.set(y.id, q); q.z = 1; this.oyn(340, z => { q.sx = q.sy = z; }, { yum: YUM.geri }).then(() => { q.z = 0; q.sx = q.sy = 1; }); this.halka(X, Y, 1.3, '#fff6c2', 420, .2); this.serp(X, Y, 12, ['#fff', '#ffe14d', '#ffb8d5'], { sekil: 'yildiz', r: .11, v: 4 }); this.c.olay?.('ozel', y.t); } cal('yeni'); });
    if (o.puan && n) { const X = kis(sx / n, .6, this.w - 1.6), Y = kis(sy / n, .4, this.h - 1); this.sonra(60, () => { this.yaz(X, Y, '+' + o.puan, ['#fff', '#fff3a0', '#ffd23d', '#ffb0d0', '#9ff5ff', '#c9ffb0'][Math.min(dalga - 1, 5)], Math.min(.86, .42 + dalga * .05 + o.puan / 5000)); this.c.olay?.('puan', o.puan); }); }
    await this.bekle(Math.max((o.tik - 1) * TIK + 135, o.yeni.length ? 290 : 0, 170));
  }
  engelVur(v, X, Y, ses) {
    const e = v.e; this.hp[v.c] = v.kalan; this.salla(v.c); const son = v.kalan <= 0;
    const R = { [BISKUVI]: ['#e0a052', '#f6cf94', '#b87832'], [KARAMEL]: ['#d9822b', '#ffcf8a', '#8f4511'], [KASE]: ['#ffc3da', '#fff', '#a8f0c0', '#c98d5c'], [KAVANOZ]: ['#e4f6ff', '#fff', '#ffcf3d', RENKLER[this.sekerler[v.renk - 1]]?.[0] || '#fff'], [PAMUK]: ['#ffc3e0', '#fff', '#d3b3ff'] }[e];
    const kx = e === KASE ? X + .5 : X, ky = e === KASE ? Y + .5 : Y; this.serp(kx, ky, son ? 16 : 8, R, { sekil: e === PAMUK ? 'toz' : e === KARAMEL ? 'dai' : 'kirik', v: son ? 4.4 : 3, r: e === PAMUK ? .13 : .1, dag: e === KASE ? .6 : .2, yuk: e === PAMUK ? 0 : 6 }); ses(['', 'biskuvi', 'karamel', 'kase', 'kavanoz', 'pamuk'][e], v.k >> 1);
    if (son) { if (e === KASE) for (const d of [0, 1, this.w, this.w + 1]) { this.e[v.c + d] = 0; this.hp[v.c + d] = 0; } else this.e[v.c] = 0; this.halka(kx, ky, e === KASE ? 1.6 : .8, R[1], 340, .16); const ad = ['', 'biskuvi', 'karamel', 'kase', 'kavanoz', 'pamuk'][e]; this.bildir(ad, v.c, e === KAVANOZ ? `kavanoz${this.kavRenk(v.renk)}-1` : ad); }
  }
  salla(c) { const o = this.olcek.get(c) || {}; this.olcek.set(c, o); this.oyn(260, (_, p) => { o.x = Math.sin(p * 18) * .07 * (1 - p); o.s = 1 + Math.sin(p * Math.PI) * .07; }).then(() => { if (this.olcek.get(c) === o) this.olcek.delete(c); }); }

  /** Özel taşların gösterisi */
  etki(z) {
    const X = z.c % this.w, Y = z.c / this.w | 0, s = () => this.s;
    if (z.t === YATAY || z.t === DIKEY) {
      cal('oklava'); this.sarsil(2.2); const dik = z.t === DIKEY, im = this.im[dik ? 'oklava-dik' : 'oklava-yat'], son = Math.max(dik ? Y : X, (dik ? this.h : this.w) - 1 - (dik ? Y : X)) + 1.4;
      this.efk(son * TIK + 170, (x, p) => { const u = p * (son + 4), [a, b] = this.px(X, Y), sn = u * s(), solma = kis((son + 4 - u) / 4); x.globalAlpha = solma; const g = dik ? x.createLinearGradient(a - s() * .4, 0, a + s() * .4, 0) : x.createLinearGradient(0, b - s() * .4, 0, b + s() * .4); g.addColorStop(0, 'rgba(255,244,214,0)'); g.addColorStop(.5, 'rgba(255,250,235,.95)'); g.addColorStop(1, 'rgba(255,244,214,0)'); x.fillStyle = g; const sol = Math.min(sn, ((dik ? Y : X) + .5) * s()), sag = Math.min(sn, ((dik ? this.h - Y : this.w - X) - .5) * s()), e = s() * .4 * solma + s() * .04; if (dik) x.fillRect(a - e, b - sol, e * 2, sol + sag); else x.fillRect(a - sol, b - e, sol + sag, e * 2); x.globalAlpha = kis(son + 1 - u); for (const y of [-1, 1]) { const q = Math.min(u, son) * s() * y; x.save(); x.translate(a + (dik ? 0 : q), b + (dik ? q : 0)); x.scale(dik ? 1 : 1 + Math.sin(u * 5) * .05, dik ? 1 + Math.sin(u * 5) * .05 : 1); x.drawImage(im, -s() * .58, -s() * .58, s() * 1.16, s() * 1.16); x.restore(); } });
    } else if (z.t === KAZAN) { this.sonra(TIK * 2, () => { cal('kazan'); titre(20); this.sarsil(5.5); this.patlamaIsik(X, Y, 2.6, ['255,196,84', '255,120,30']); this.serp(X, Y, 26, ['#ffb52e', '#ffe08a', '#e8700a', '#fff'], { sekil: 'dai', v: 7, r: .11 }); this.halka(X, Y, 2.7, '#ffe9b0', 420, .3); }); }
    else if (z.t === 'dev') { this.sonra(TIK, () => { cal('kazan'); titre(40); this.sarsil(11); this.patlamaIsik(X, Y, 4.8, ['255,226,140', '255,96,60']); this.serp(X, Y, 60, ['#ffb52e', '#ffe08a', '#e8700a', '#fff', '#ff86b3'], { sekil: 'dai', v: 11, r: .14, omur: .8 }); this.halka(X, Y, 5, '#fff3c4', 620, .5); this.halka(X, Y, 3.6, '#ffb52e', 520, .3, 70); }); }
    else if (z.t === 'birlesim') { cal('birlesim'); this.halka(X, Y, 1.8, '#fff', 460, .3); this.serp(X, Y, 20, ['#fff', '#ffe14d', '#ff86b3', '#9ff5ff'], { sekil: 'yildiz', v: 6, r: .12 }); if (z.x === DAHI || z.y === DAHI) { this.dahiGoster(X, Y, z.x === DAHI && z.y === DAHI); if (z.kareler) this.isinlar(X, Y, z.kareler, i => 6 + i); } this.c.olay?.('birlesim', [z.x, z.y]); }
    else if (z.t === ARI) { cal('ari'); this.serp(X, Y, 10, ['#ffcf3d', '#fff3b8'], { sekil: 'dai', r: .07 }); }
    else if (z.t === 'ucus') this.ariUc(X, Y, z.hedef, z.yuk);
    else if (z.t === DAHI) { cal('dahi'); this.dahiGoster(X, Y); if (z.kareler) this.isinlar(X, Y, z.kareler, i => 8 + (i >> 1)); }
  }
  patlamaIsik(X, Y, r, [a, b]) { this.efk(360, (x, p) => { const [cx, cy] = this.px(X, Y), R = this.s * r * (.35 + YUM.cik(p) * .75), g = x.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, `rgba(255,255,240,${1 - p})`); g.addColorStop(.45, `rgba(${a},${.85 * (1 - p)})`); g.addColorStop(1, `rgba(${b},0)`); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, PI2); x.fill(); }); }
  dahiGoster(X, Y, cift) { this.sarsil(cift ? 10 : 4); titre(cift ? 60 : 25); this.serp(X, Y, cift ? 26 : 12, ['#fff', '#ffe14d', '#9ff5ff', '#ffb8d5'], { sekil: 'yazi', v: cift ? 7 : 4, yuk: -1, omur: 1, metin: ['π', '√', '+', '=', '∞', '!', '∑', '÷'] }); if (cift) { this.halka(X, Y, 11, '#fff', 900, .8, 200); this.halka(X, Y, 11, '#ff86b3', 900, .6, 320); this.halka(X, Y, 11, '#6fe3ff', 900, .5, 440); } }
  /** Dahi'den hedef şekerlere uzanan krema çizgileri */
  isinlar(X, Y, l, ne) { l.forEach((c, i) => { const hx = c % this.w, hy = c / this.w | 0, bit = ne(i) * TIK, bas = Math.max(0, bit - 240), eg = rast(-.8, .8); this.efk(330, (x, p) => { const [a, b] = this.px(X, Y), [d, e] = this.px(hx, hy), q = kis(p / .7), mx = (a + d) / 2 + (e - b) * eg * .5, my = (b + e) / 2 - (d - a) * eg * .5, nx = ara(a, mx, q), ny = ara(b, my, q), ux = ara(nx, ara(mx, d, q), q), uy = ara(ny, ara(my, e, q), q); x.globalAlpha = p > .7 ? (1 - p) / .3 : 1; x.lineCap = 'round'; for (const [r, w] of [['rgba(255,225,77,.55)', .2], ['#fff', .08]]) { x.strokeStyle = r; x.lineWidth = this.s * w; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(nx, ny, ux, uy); x.stroke(); } this.yildiz(ux, uy, this.s * .26, p * 6); }, bas); }); }
  ariUc(X, Y, c, yuk) {
    const hx = c % this.w, hy = c / this.w | 0, u = Math.hypot(hx - X, hy - Y), y = Math.random() < .5 ? 1 : -1, k1x = X + (hy - Y) * .5 * y + rast(-1, 1), k1y = Y - 1.6 - u * .2, k2x = hx + (Y - hy) * .3 * y, k2y = hy - 1.4; let ox = X, oy = Y, iz = 0;
    this.efk(TIK * 14, (x, p) => { const q = YUM.ic(p), r = 1 - q, px = r ** 3 * X + 3 * r * r * q * k1x + 3 * r * q * q * k2x + q ** 3 * hx, py = r ** 3 * Y + 3 * r * r * q * k1y + 3 * r * q * q * k2y + q ** 3 * hy, a = kis((px - ox) * 3, -.6, .6), b = this.s * (1.1 + Math.sin(p * Math.PI) * .4), [cx, cy] = this.px(px, py); if (this.saat > iz) { iz = this.saat + 28; this.serp(px, py + .1, 1, ['#ffe14d', '#fff'], { v: .3, yuk: .8, r: .06, sekil: 'dai', omur: .5 }); } x.translate(cx, cy); x.rotate(a); if (yuk) { const im = this.im[OZEL_AD[yuk]]; x.drawImage(im, -this.s * .42, b * .2, this.s * .84, this.s * .84); } x.scale(1 + Math.sin(this.saat / 14) * .05, 1); x.drawImage(this.im.ari, -b / 2, -b / 2, b, b); ox = px; oy = py; });
    this.sonra(TIK * 14, () => { this.halka(hx, hy, .9, '#ffe14d', 300, .2); cal('kon'); });
  }

  async o_dus(o) {
    const [gx, gy] = YON[o.yon], yer = c => (c >= 0 ? [c % this.w, c / this.w | 0] : [(-1 - c) % this.w - gx, ((-1 - c) / this.w | 0) - gy]); let son = 0; const l = [];
    for (const y of o.yol) { let q = this.tas.get(y.id); const [x0, y0] = yer(y.adim[0][1]); if (!q) { q = this.yeniTas(y.id, y.t, x0, y0, 0); this.tas.set(y.id, q); } const ad = y.adim.map(([k, c]) => [k, ...yer(c)]); son = Math.max(son, ad.at(-1)[0]); l.push({ q, ad, i: 1, yeni: y.yeni }); }
    // tik -> ms: başta yavaş, sonra hızlanır (düşüyormuş gibi)
    const f = k => 41 * k + 95 * (1 - Math.exp(-k / 1.7)), ters = ms => { let k = ms / 60; for (let i = 0; i < 6; i++) k -= (f(k) - ms) / (41 + 95 / 1.7 * Math.exp(-k / 1.7)); return Math.max(0, k); }, top = f(son); let kondu = 0;
    await this.oyn(top, (_, p) => {
      const k = p >= 1 ? son : ters(p * top);
      for (const d of l) { if (!d.q) continue; while (d.i < d.ad.length && k >= d.ad[d.i][0]) d.i++; if (d.i >= d.ad.length) { const [, x, y] = d.ad.at(-1); d.q.x = x; d.q.y = y; d.q.a = 1; this.kon(d.q, d.ad.length, gx); if (kondu < 5) { kondu++; cal('dus'); } d.q = null; continue; } const [t2, x2, y2] = d.ad[d.i], [, x1, y1] = d.ad[d.i - 1], z = kis(k - (t2 - 1)); d.q.x = ara(x1, x2, z); d.q.y = ara(y1, y2, z); if (d.yeni && d.i === 1) d.q.a = z; if (z > 0) { d.q.sx = gx ? 1.07 : .95; d.q.sy = gx ? .95 : 1.07; } }
    });
    await this.bekle(45);
  }
  kon(q, n, gx) { const g = Math.min(.2, .07 + n * .02); this.oyn(230, (_, p) => { const k = Math.sin(p * Math.PI * 1.6) * (1 - p) * g; q.sx = 1 + (gx ? -k : k); q.sy = 1 + (gx ? k : -k); if (p >= 1) q.sx = q.sy = 1; }); }
  async o_bant(o) { cal('bant'); await this.oyn(260, (_, p) => { for (const [id, a, b] of o.yol) { const q = this.tas.get(id); if (!q) continue; const [ax, ay, bx, by] = [a % this.w, a / this.w | 0, b % this.w, b / this.w | 0], z = YUM.ic(p); if (this.komsu(a, b)) { q.x = ara(ax, bx, z); q.y = ara(ay, by, z); } else { q.x = p < .5 ? ax : bx; q.y = p < .5 ? ay : by; q.sx = q.sy = Math.max(.01, Math.abs(1 - p * 2)); } if (p >= 1) q.sx = q.sy = 1; } }); }
  async o_karamel(o) {
    const q = this.tas.get(o.id), X = o.c % this.w, Y = o.c / this.w | 0, dx = o.a % this.w - X, dy = (o.a / this.w | 0) - Y; cal('karamel'); if (q) this.sil(q); this.efk(300, (x, p) => { const [a, b] = this.px(X + dx, Y + dy), [c, d] = this.px(X, Y), z = YUM.cik(p); x.strokeStyle = '#c8691a'; x.lineCap = 'round'; x.lineWidth = this.s * .7 * (1 - p * .3); x.globalAlpha = p > .8 ? (1 - p) * 5 : 1; x.beginPath(); x.moveTo(a, b); x.lineTo(ara(a, c, z), ara(b, d, z)); x.stroke(); });
    await this.bekle(130); this.e[o.c] = KARAMEL; this.hp[o.c] = 1; const k = { s: .2 }; this.olcek.set(o.c, k); if (q) this.olen.delete(q); this.serp(X, Y, 8, ['#d9822b', '#ffcf8a'], { sekil: 'dai', r: .07 }); await this.oyn(260, z => { k.s = z; }, { yum: YUM.geri }); this.olcek.delete(o.c);
  }
  async o_yercekimi(o) { cal('don'); let a = this.yonAci, b = o.yon; while (b < a - .01) b += 4; const [gx, gy] = YON[o.yon], l = [...this.tas.values()].map(q => [q, q.x, q.y]); await this.oyn(330, (_, p) => { this.yonAci = ara(a, b, YUM.geri(p)); const n = Math.sin(p * Math.PI) * .1; for (const [q, x, y] of l) { q.x = x + gx * n; q.y = y + gy * n; } }); this.yonAci = o.yon; this.yon = o.yon; }
  async o_karistir(o) {
    cal('karistir'); this.c.olay?.('karistir'); const cx = (this.w - 1) / 2, cy = (this.h - 1) / 2, l = o.yer.map(([id, c, t]) => { const q = this.tas.get(id); return q && { q, t, x: q.x, y: q.y, hx: c % this.w, hy: c / this.w | 0, a: Math.atan2(q.y - cy, q.x - cx), u: Math.hypot(q.y - cy, q.x - cx) }; }).filter(Boolean);
    await this.oyn(330, (z, p) => { for (const d of l) { const a = d.a + z * 3.4, u = d.u * (1 - z * .8); d.q.x = cx + Math.cos(a) * u; d.q.y = cy + Math.sin(a) * u; d.q.r = z * 5; d.q.sx = d.q.sy = 1 - p * .35; } }, { yum: YUM.gir }); for (const d of l) { d.q.t = d.t; d.x = d.q.x; d.y = d.q.y; }
    await this.oyn(420, z => { for (const d of l) { d.q.x = ara(d.x, d.hx, z); d.q.y = ara(d.y, d.hy, z); d.q.r = 5 * (1 - z); d.q.sx = d.q.sy = .65 + z * .35; } }, { yum: YUM.geri }); for (const d of l) { d.q.r = 0; d.q.sx = d.q.sy = 1; }
  }
  async o_sepet(o) { const q = this.tas.get(o.id); if (!q) return; this.sil(q); cal('yumurta'); const y = q.y; await this.oyn(260, z => { q.y = y + z * .72; q.sx = q.sy = 1 - z * .35; }, { yum: YUM.gir }); this.olen.delete(q); this.serp(q.x, q.y, 14, ['#ffcf3d', '#fff', '#ff86b3'], { sekil: 'yildiz', r: .11, v: 4 }); this.yaz(q.x, y - .2, '+500', '#ffe14d', .55); this.bildir('yumurta', o.c, 'yumurta'); }

  /** Bölüm açılışı: şekerler sütun sütun yağar */
  async giris() {
    this.mesgul++; const l = [...this.tas.values()].map(q => ({ q, y: q.y, b: (this.h - q.y) * 26 + Math.abs(q.x - this.w / 2) * 34 + Math.random() * 40 })), kisa = this.sakin; for (const d of l) d.q.a = 0; if (!kisa) this.sonra(180, () => cal('yagmur'));
    await Promise.all(l.map(d => this.oyn(kisa ? 160 : 400, (z, p) => { d.q.a = Math.min(1, p * 3); if (!kisa) d.q.y = d.y - (1 - z) * (this.h * .5 + 1.5); if (p >= 1) { d.q.y = d.y; if (!kisa) this.kon(d.q, 5, 0); } }, { bek: kisa ? 0 : d.b, yum: YUM.gir })));
    this.mesgul--;
  }

  /* ---------- dokunma ve sürükleme ---------- */
  kareBul(e) { const r = this.kutu.getBoundingClientRect(), k = r.width / this.gen || 1, x = Math.floor(((e.clientX - r.left) / k - this.k) / this.s), y = Math.floor(((e.clientY - r.top) / k - this.k) / this.s); return x >= 0 && y >= 0 && x < this.w && y < this.h && this.v[y * this.w + x] ? y * this.w + x : -1; }
  girdi() {
    const k = this.kutu, signal = (this.iptal = new AbortController()).signal; let d = null; // tepsi baştan başlatmada aynı kalır: eski sahnenin dinleyicileri kapat() ile kalkar
    k.addEventListener('pointerdown', e => { if (e.button) return; const c = this.kareBul(e); if (c < 0) return; e.preventDefault(); k.focus({ preventScroll: true }); this.imlec = -1; d = { c, x: e.clientX, y: e.clientY, no: e.pointerId }; try { k.setPointerCapture(e.pointerId); } catch { /* yapay olay */ } this.c.bas?.(c); }, { signal });
    k.addEventListener('pointermove', e => {
      if (!d || d.no !== e.pointerId) return; const dx = e.clientX - d.x, dy = e.clientY - d.y, yat = Math.abs(dx) > Math.abs(dy), n = yat ? dx : dy, x = d.c % this.w, y = d.c / this.w | 0;
      if (Math.abs(n) > this.s * .42) { const nx = x + (yat ? Math.sign(n) : 0), ny = y + (yat ? 0 : Math.sign(n)), c = d.c; d = null; if (nx >= 0 && ny >= 0 && nx < this.w && ny < this.h && this.v[ny * this.w + nx]) this.c.kaydir?.(c, ny * this.w + nx); else this.birak(c); }
      else if (!this.mesgul && !this.e[d.c]) { const q = this.tas.get(this.m.id[d.c]); if (q) { q.x = x + (yat ? dx / this.s : 0) * .7; q.y = y + (yat ? 0 : dy / this.s) * .7; q.z = 1; } }
    }, { signal });
    const bit = e => { if (!d || d.no !== e.pointerId) return; const c = d.c; d = null; this.birak(c); if (e.type === 'pointerup') this.c.dokun?.(c); }; k.addEventListener('pointerup', bit, { signal }); k.addEventListener('pointercancel', bit, { signal });
  }
  birak(c) { if (this.mesgul) return; const q = this.tas.get(this.m.id[c]); if (!q) return; const x = q.x, y = q.y, hx = c % this.w, hy = c / this.w | 0; q.z = 0; if (x !== hx || y !== hy) this.oyn(120, z => { q.x = ara(x, hx, z); q.y = ara(y, hy, z); }, { yum: YUM.cik }); }
}
