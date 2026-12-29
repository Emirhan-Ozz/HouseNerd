// Bütün oyunların altındaki sahne: tuval, zaman, dokunma, klavye, parçacık, ses. Oyunlar yalnızca kurallarını ve çizimini yazar.
//
// Bir oyun dosyası (assets/js/oyun/<id>.js) şunu dışa verir:  export default function (o) { ...; return { kare(dt), ciz(x), bas(p), surukle(p), birak(p), tus(e), bot() } }
//   o.W, o.H   mantıksal ölçü (yatayda 600 yüksek, dikeyde 600 geniş)     o.ust   üstteki çubuğun altı; önemli hiçbir şey bunun üstüne çizilmez
//   o.el       sayfa ögesiyle kurulan oyunların kutusu                    o.r()   tohumlu rastgele (Günün Üçlüsü herkese aynı gelsin diye)
//   bot()      denemeler için: oyunu bir adım kendi kendine oynar
import { Seyrek } from '../../../ortak/js/kare.js?v=31';
import { YUM, kis, PI2, yazi, yildiz, LACI } from './cizgi.js?v=20';
import { ses, titre } from './ses.js?v=20';
import { T } from './dil.js?v=20';

export const tohumla = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const karma = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

export class Sahne {
  /** c: { puan(n), bilgi(liste), bitir(sonuc), nerdy(hal, soz), kalici: nesne, sakla() } */
  constructor(kutu, c, { tohum = Math.random() * 2 ** 31, sakin = false, dom = false } = {}) {
    this.kutu = kutu; this.c = c; this.sakin = sakin; this.r = tohumla(tohum); this.t = 0; this.hiz = 1; this.dur = false; this.bittiMi = false; this._puan = 0; this.isler = []; this.oynalar = []; this.par = []; this.yazilar = []; this.halkalar = []; this.sars = 0; this.dom = dom; this.T = T; this.titre = titre; this.basili = false; this.imlec = { x: -999, y: -999 };
    kutu.replaceChildren(); this.tuval = document.createElement('canvas'); this.tuval.className = 'tuval' + (dom ? ' ustte' : ''); this.x = this.tuval.getContext('2d'); if (dom) { this.el = document.createElement('div'); this.el.className = 'dm'; kutu.append(this.el); } kutu.append(this.tuval);
    const r = kutu.getBoundingClientRect(), or = r.width / Math.max(1, r.height); this.dik = or < .95; if (this.dik) { this.W = 600; this.H = Math.round(kis(600 / or, 720, 1300)); } else { this.H = 600; this.W = Math.round(kis(600 * or, 760, 1400)); }
    this.olc(); this.ust = Math.round((c.ustPx || 72) / this.k) + 6; this.cop = new AbortController(); this.girdi(); this.ro = new ResizeObserver(() => this.olc()); this.ro.observe(kutu);
  }
  olc() { const r = this.kutu.getBoundingClientRect(), o = Math.min(devicePixelRatio || 1, 2); this.k = Math.min(r.width / this.W, r.height / this.H) || 1; const w = this.W * this.k, h = this.H * this.k; this.tuval.style.cssText = `width:${w}px;height:${h}px;left:${(r.width - w) / 2}px;top:${(r.height - h) / 2}px`; this.tuval.width = Math.round(w * o); this.tuval.height = Math.round(h * o); this.o = o; this.kirli = true; this.temiz = false; }
  /** Durağan çizimi bir kez yapıp saklar; her karede yalnızca resmi basar */
  zemin(ad, f) { this.zeminler ??= new Map(); const q = this.k * this.o; let z = this.zeminler.get(ad); if (!z || z.q !== q) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(this.W * q)); c.height = Math.max(1, Math.round(this.H * q)); const x = c.getContext('2d'); x.setTransform(q, 0, 0, q, 0, 0); f(x); z = { c, q }; this.zeminler.set(ad, z); } this.x.drawImage(z.c, 0, 0, this.W, this.H); }
  /** Oyun saati, son kareden bu yana geçeni de sayar (tepki süresi ölçmek için) */
  simdi() { return this.t + (this.dur ? 0 : Math.min(.05, Math.max(0, (performance.now() - (this.kareZ || 0)) / 1000))); }
  baslat(oyun) { this.oyun = oyun; let once = performance.now(); const seyrek = new Seyrek(); const kare = z => { if (this.kapali) return; this.raf = requestAnimationFrame(kare); if (seyrek.atla(z)) return; this.kareZ = performance.now(); const dt = Math.min(.05, Math.max(0, (z - once) / 1000)); once = z; if (!this.dur) for (let i = 0; i < this.hiz; i++) this.adim(dt); if (!this.dur || this.kirli) this.ciz(); }; this.raf = requestAnimationFrame(kare); }
  adim(dt) {
    this.t += dt; this.kirli = true; const ms = dt * 1000;
    if (this.isler.length) { for (const i of this.isler) i.k -= ms; const l = this.isler.filter(i => i.k <= 0); if (l.length) { this.isler = this.isler.filter(i => i.k > 0); for (const i of l) i.f(); } }
    for (const a of this.oynalar) { a.g += ms; if (a.g < 0) continue; const p = kis(a.g / a.ms); a.f(a.yum(p), p); if (p >= 1) { a.bitti = true; a.ok(); } } if (this.oynalar.some(a => a.bitti)) this.oynalar = this.oynalar.filter(a => !a.bitti);
    if (!this.bittiMi) this.oyun?.kare?.(dt);
    for (const p of this.par) { p.o -= dt / p.s; p.vy += p.g * dt; p.vx *= 1 - p.d * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; } if (this.par.length) this.par = this.par.filter(p => p.o > 0);
    for (const y of this.yazilar) y.o -= dt / y.s; if (this.yazilar.length) this.yazilar = this.yazilar.filter(y => y.o > 0); for (const h of this.halkalar) h.o -= dt / h.s; if (this.halkalar.length) this.halkalar = this.halkalar.filter(h => h.o > 0); this.sars *= Math.max(0, 1 - dt * 9);
  }
  ciz() {
    // Donuk sahne (giriş kartı, mola) yalnız bir şey değişince yeniden çizilir: adım, boyut, yazı tipi.
    this.kirli = false; const x = this.x, q = this.k * this.o; x.setTransform(1, 0, 0, 1, 0, 0); if (this.dom) { if (!this.par.length && !this.yazilar.length && !this.halkalar.length && this.temiz) return; x.clearRect(0, 0, this.tuval.width, this.tuval.height); this.temiz = true; } const s = this.sakin ? 0 : this.sars; x.setTransform(q, 0, 0, q, (Math.random() - .5) * s * q, (Math.random() - .5) * s * q);
    this.oyun?.ciz?.(x, this.t); if (this.par.length || this.yazilar.length || this.halkalar.length) this.temiz = false;
    for (const h of this.halkalar) { x.globalAlpha = kis(h.o); x.strokeStyle = h.c; x.lineWidth = h.w * h.o; x.beginPath(); x.arc(h.x, h.y, h.r * YUM.cik(1 - h.o), 0, PI2); x.stroke(); }
    for (const p of this.par) { x.save(); x.globalAlpha = kis(p.o * 2); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; const b = p.b; if (p.t === 'kare') x.fillRect(-b, -b * .6, b * 2, b * 1.2); else if (p.t === 'yildiz') yildiz(x, 0, 0, b * 1.5, p.c); else { x.beginPath(); x.arc(0, 0, b * (p.t === 'duman' ? 1 + (1 - p.o) * 1.4 : .4 + p.o * .6), 0, PI2); x.fill(); } x.restore(); }
    for (const y of this.yazilar) { const p = 1 - y.o, b = p < .15 ? YUM.geri(p / .15) : 1; x.save(); x.globalAlpha = kis(y.o * 3); x.translate(y.x, y.y - YUM.cik(p) * y.yuk); x.scale(b, b); yazi(x, y.m, 0, 0, y.b, y.c, { kenar: y.b * .24, kenarRenk: y.k }); x.restore(); } x.globalAlpha = 1;
  }
  /* ---------- girdi ---------- */
  nokta(e) { const r = this.tuval.getBoundingClientRect(); return { x: (e.clientX - r.left) / this.k, y: (e.clientY - r.top) / this.k, no: e.pointerId, e }; }
  girdi() {
    const s = { signal: this.cop.signal }, f = ad => e => { if (this.dur || this.bittiMi) return; const p = this.nokta(e); this.imlec = p; this.oyun?.[ad]?.(p); };
    if (!this.dom) { this.tuval.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); try { this.tuval.setPointerCapture(e.pointerId); } catch { /* yapay olay */ } this.basili = true; f('bas')(e); }, s); this.tuval.addEventListener('pointermove', e => (this.basili ? f('surukle') : f('gez'))(e), s); // Duraklamışken kalkan parmak da oyuna bildirilir, yoksa oyun tuşu basılı sanır.
 const b = e => { if (!this.basili) return; this.basili = false; if (!this.bittiMi) this.oyun?.birak?.(this.nokta(e)); }; this.tuval.addEventListener('pointerup', b, s); this.tuval.addEventListener('pointercancel', b, s); }
    document.fonts?.addEventListener('loadingdone', () => { this.kirli = true; this.zeminler?.clear(); }, s);
    document.addEventListener('keydown', e => { if (this.dur || this.bittiMi || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const yaziMi = /INPUT|TEXTAREA/.test(e.target.tagName); if (!yaziMi && /^(Arrow|\s$)/.test(e.key) && !(e.key === ' ' && e.target.tagName === 'BUTTON')) e.preventDefault(); this.oyun?.tus?.(e, yaziMi); }, s);
  }
  /* ---------- oyunların kullandıkları ---------- */
  ri(n) { return Math.floor(this.r() * n); } sec(l) { return l[this.ri(l.length)]; } rs(a, b) { return a + this.r() * (b - a); }
  karistir(l) { const d = l.slice(); for (let i = d.length - 1; i > 0; i--) { const j = this.ri(i + 1);[d[i], d[j]] = [d[j], d[i]]; } return d; }
  sonra(ms, f) { const i = { k: ms, f }; this.isler.push(i); return () => { this.isler = this.isler.filter(q => q !== i); }; }
  bekle(ms) { return new Promise(ok => this.sonra(ms, ok)); }
  oyn(ms, f, { yum = 'cik', bek = 0 } = {}) { return new Promise(ok => this.oynalar.push({ ms: Math.max(1, ms), f, g: -bek, yum: typeof yum === 'function' ? yum : YUM[yum], ok })); }
  get puan() { return this._puan; }
  puanYaz(n) { this._puan = Math.max(0, Math.round(n)); this.c.puan(this._puan); }
  /** Puan ekler ve yerinde uçan sayı gösterir */
  ekle(n, x, y, { renk, boy = 34, ek = '' } = {}) { this.puanYaz(this._puan + n); if (x !== undefined) this.uc(x, y, (n > 0 ? '+' : '−') + Math.abs(Math.round(n)) + ek, { renk: renk || (n > 0 ? '#fff' : '#ffb3a6'), boy }); }
  uc(x, y, m, { renk = '#fff', boy = 34, sn = .9, yuk = 60, kenar = LACI } = {}) { this.yazilar.push({ x, y, m, c: renk, b: boy, o: 1, s: sn, yuk, k: kenar }); if (this.yazilar.length > 14) this.yazilar.shift(); this.temiz = false; }
  sac(x, y, n, { renk = ['#fff'], v = 260, b = 6, g = 620, sn = .7, t = 'dai', d = .8, yon = null, aci = PI2 } = {}) { if (this.sakin) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = yon === null ? Math.random() * PI2 : yon + (Math.random() - .5) * aci, h = v * (.35 + Math.random() * .8); this.par.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h, g, d, a: Math.random() * 6, va: (Math.random() - .5) * 14, b: b * (.6 + Math.random() * .7), c: renk[Math.floor(Math.random() * renk.length)], o: 1, s: sn * (.7 + Math.random() * .6), t }); } if (this.par.length > 420) this.par.splice(0, this.par.length - 420); this.temiz = false; }
  halka(x, y, r, c = '#fff', w = 10, sn = .45) { this.halkalar.push({ x, y, r, c, w, o: 1, s: sn }); this.temiz = false; }
  sarsil(g) { if (!this.sakin) this.sars = Math.max(this.sars, g); }
  ses(...a) { ses(...a); }
  bilgi(l) { this.c.bilgi(l); } nerdy(h, soz, ms) { this.c.nerdy?.(h, soz, ms); }
  /** Sayfa ögesinin ortası, mantıksal ölçüde (dom oyunlarında parçacık için) */
  orta(el) { const a = el.getBoundingClientRect(), r = this.tuval.getBoundingClientRect(); return [(a.left + a.width / 2 - r.left) / this.k, (a.top + a.height / 2 - r.top) / this.k]; }
  bitir(son = {}) { if (this.bittiMi) return; this.bittiMi = true; globalThis.dispatchEvent?.(new Event('nerd:tur')); this.c.bitir({ puan: this._puan, ...son }); }
  kapat() { this.kapali = true; cancelAnimationFrame(this.raf); this.cop.abort(); this.ro.disconnect(); try { this.oyun?.kapat?.(); } catch (e) { console.error(e); } }
}
