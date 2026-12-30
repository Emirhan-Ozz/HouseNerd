// Zemin boyası: 14 dünyanın her biri tuvale çizilir, uçları birleşir. Ölçüler 40 birimlik karoya göredir.
import { rastgele } from './motor.js?v=20';
export const GB = 40; const PI = Math.PI;
class Boya {
  constructor(w, h, en, boy, ox, tohum, sar) { this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.k = this.c.getContext('2d', { willReadFrequently: true }); this.k.scale(w / en, h / boy); this.k.translate(ox, 0); this.E = en; this.B = boy; this.ox = ox; this.r = rastgele(tohum * 7919); this.sarX = sar; this.k.lineCap = this.k.lineJoin = 'round'; }
  dol(r) { this.k.fillStyle = r; this.k.fillRect(-this.ox, 0, this.E, this.B); return this; }
  /** Uçlardan taşanı öbür uçta da çiz */
  nok(x, y, R, f) { const k = this.k, X = [0], Y = [0]; if (y - R < 0) Y.push(this.B); if (y + R > this.B) Y.push(-this.B); if (this.sarX) { if (x + this.ox - R < 0) X.push(this.E); if (x + this.ox + R > this.E) X.push(-this.E); } for (const a of X) for (const b of Y) { k.save(); k.translate(x + a, y + b); f(k); k.restore(); } return this; }
  sac(n, f, R = 1) { for (let i = 0; i < n; i++) { const x = this.r() * this.E - this.ox, y = this.r() * this.B; this.nok(x, y, R, k => f(k, i, x, y)); } return this; }
  leke(n, r0, r1, renk, a) { const R = this.r; return this.sac(n, (k, i) => { const r = r0 + (i * 7919 % 97) / 97 * (r1 - r0), g = k.createRadialGradient(0, 0, 0, 0, 0, r); const c = Array.isArray(renk) ? renk[i % renk.length] : renk; g.addColorStop(0, c + a); g.addColorStop(1, c + '00'); k.fillStyle = g; k.fillRect(-r, -r, 2 * r, 2 * r); }, r1); }
  kare(x, y, w, h, r, q = 0) { const k = this.k; k.fillStyle = r; k.beginPath(); q ? k.roundRect(x, y, w, h, q) : k.rect(x, y, w, h); k.fill(); return this; }
  daire(x, y, r, c) { const k = this.k; k.fillStyle = c; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); return this; }
  yol(p, c, w) { const k = this.k; k.strokeStyle = c; k.lineWidth = w; k.beginPath(); p.forEach(([x, y], i) => i ? k.lineTo(x, y) : k.moveTo(x, y)); k.stroke(); return this; }
  /** İnce kum: her piksele küçük parlaklık farkı */
  gren(a) { const { width: w, height: h } = this.c, x = this.c.getContext('2d'), d = x.getImageData(0, 0, w, h), v = d.data; let s = 12345; for (let i = 0; i < v.length; i += 4) { s = (s * 1103515245 + 12345) & 0x7fffffff; const q = ((s >> 8 & 255) / 255 - .5) * a; v[i] += q; v[i + 1] += q; v[i + 2] += q; } x.putImageData(d, 0, 0); return this; }
  yaz(s, x, y, b, r, aci = 0) { const k = this.k; k.save(); k.translate(x, y); k.rotate(aci); k.scale(b / 100, b / 100); k.font = '850 100px "Rowdies","Arial Black",sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = r; k.fillText(s, 0, 4); k.restore(); return this; }
  yildiz(x, y, r, c, n = 5, ic = .45, a = -PI / 2) { const k = this.k; k.fillStyle = c; k.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i % 2 ? r * ic : r; k.lineTo(x + Math.cos(a + i * PI / n) * q, y + Math.sin(a + i * PI / n) * q); } k.closePath(); k.fill(); return this; }
}
const parke = (b, x0, x1, w, h, renkler, bosluk = .04) => { const ny = Math.round(b.B / h), H = b.B / ny; for (let j = 0; j < ny; j++) for (let x = x0 - (j % 2) * w / 2, i = 0; x < x1; x += w, i++) { const a = Math.max(x, x0), z = Math.min(x + w, x1); if (z - a < .05) continue; b.kare(a + bosluk / 2, j * H + bosluk / 2, z - a - bosluk, H - bosluk, renkler[Math.floor(b.r() * renkler.length)], .06); } return b; };
/* ---------- dünyalar: yol(b), isi(b) yolun ışığı, yer(b), yerIsi(b) ---------- */
export const YUZEY = {
  classic: {
    yer(b) { b.dol('#7fb35a'); for (let i = 0; i < 10; i++) if (i % 2) b.kare(-20 + i * 4, 0, 4, 40, 'rgba(255,255,190,.10)'); b.leke(60, 1, 4, ['#4f8f3f', '#a5cf6a'], '30'); b.sac(5200, (k, i) => { k.strokeStyle = ['#5f9a45', '#93c668', '#6fa850'][i % 3]; k.lineWidth = .05; k.beginPath(); k.moveTo(0, 0); k.lineTo((i % 7 - 3) * .03, -.24); k.stroke(); }); b.sac(260, (k, i) => { const c = ['#ffffff', '#ffd84d', '#ff8fb3', '#ffffff'][i % 4]; k.fillStyle = c; for (let j = 0; j < 5; j++) { k.beginPath(); k.arc(Math.cos(j * 1.257) * .11, Math.sin(j * 1.257) * .11, .07, 0, 7); k.fill(); } k.fillStyle = '#f2a81d'; k.beginPath(); k.arc(0, 0, .05, 0, 7); k.fill(); }); } },
  'classic-dark': {
    yer(b) { b.dol('#2f4a38'); for (let i = 0; i < 10; i++) if (i % 2) b.kare(-20 + i * 4, 0, 4, 40, 'rgba(160,200,255,.05)'); b.leke(60, 1, 4, ['#1c3326', '#3f6a4a'], '40'); b.sac(4200, (k, i) => { k.strokeStyle = ['#24402f', '#47735a', '#35593f'][i % 3]; k.lineWidth = .05; k.beginPath(); k.moveTo(0, 0); k.lineTo((i % 7 - 3) * .03, -.22); k.stroke(); }); b.sac(120, (k, i) => { k.fillStyle = i % 2 ? '#8fa0d8' : '#c9b8ff'; k.beginPath(); k.arc(0, 0, .09, 0, 7); k.fill(); }); } },
  aqua: {
    yer(b) { b.dol('#ecd6a2'); b.leke(50, 1, 4, ['#d9b87a', '#fff0c8'], '40'); b.sac(2200, (k, i) => { k.fillStyle = ['#c9a766', '#fff3d0', '#b98f56'][i % 3]; k.fillRect(0, 0, .07, .07); }); b.sac(40, (k, i) => { k.fillStyle = ['#ff9a7a', '#ffffff', '#ffd1b0'][i % 3]; k.beginPath(); k.arc(0, 0, .16, PI, 0); k.fill(); }); } },
  neon: {
    yer(b) { b.dol('#17161f'); const q = 2; for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) b.kare(-20 + i * q + .04, j * q + .04, q - .08, q - .08, ['#1d1c28', '#201f2d', '#191823', '#23222f'][(i * 7 + j * 13) % 4], .08); b.leke(30, 1, 3, '#000000', '50'); },
    yerIsi(b) { const R = ['#0b5a70', '#6a0f58', '#0b5a70', '#5a4308']; for (let i = 0; i < 26; i++) { let x = -20 + Math.floor(b.r() * 20) * 2, y = Math.floor(b.r() * 20) * 2; const p = [[0, 0]]; let u = 0, w = 0; for (let j = 0; j < 4; j++) { if (b.r() < .5) u += (b.r() < .5 ? -2 : 2); else w += (b.r() < .5 ? -2 : 2); p.push([u, w]); } b.nok(x, y, 9, () => { b.yol(p, R[i % 4], .07); b.daire(0, 0, .16, R[i % 4]).daire(u, w, .16, R[i % 4]); }); } } },
  granite: {
    yer(b) { b.dol('#5f6b58'); b.leke(80, 1, 5, ['#3f4a40', '#84906f', '#6f7780'], '50'); b.sac(1500, (k, i) => { k.fillStyle = ['#8a929a', '#6d757d', '#4c545b', '#a4acb3'][i % 4]; const r = .05 + (i % 9) * .025; k.beginPath(); k.ellipse(0, 0, r, r * .7, i, 0, 7); k.fill(); }); b.sac(2400, (k, i) => { k.strokeStyle = ['#53634a', '#7c8a62'][i % 2]; k.lineWidth = .05; k.beginPath(); k.moveTo(0, 0); k.lineTo(.03 * (i % 5 - 2), -.22); k.stroke(); }); } },
  chill: {
    yer(b) { b.dol('#d07d4a'); b.leke(70, 1, 5, ['#b9612f', '#eaa468', '#c46f3e'], '50'); for (let i = 0; i < 90; i++) b.nok(-20 + b.r() * 40, b.r() * 40, 4, () => { const p = []; for (let j = 0; j < 12; j++) p.push([j * .3 - 1.6, Math.sin(j * .8 + i) * .12]); b.yol(p, i % 2 ? 'rgba(255,205,150,.35)' : 'rgba(120,50,20,.25)', .09); }); b.sac(700, (k, i) => { k.fillStyle = ['#9c5230', '#f0b880', '#7e3f26'][i % 3]; const r = .04 + (i % 6) * .025; k.beginPath(); k.ellipse(0, 0, r, r * .7, 0, 0, 7); k.fill(); }); } },
  ruby: {
    yer(b) { b.dol('#33222c'); b.leke(90, 1, 4, ['#1c1017', '#5a3040', '#3f2834'], '60'); b.sac(1300, (k, i) => { k.fillStyle = ['#4a323e', '#241620', '#634452'][i % 3]; const r = .08 + (i % 8) * .05; k.rotate(i); k.beginPath(); k.moveTo(-r, 0); k.lineTo(0, -r * .7); k.lineTo(r, r * .2); k.lineTo(r * .2, r * .8); k.fill(); }); },
    yerIsi(b) { for (let i = 0; i < 24; i++) { let a = b.r() * 6.3; const p = [[0, 0]]; for (let j = 0; j < 9; j++) { a += (b.r() - .5) * 1.5; const q = p[p.length - 1]; p.push([q[0] + Math.cos(a) * .9, q[1] + Math.sin(a) * .9]); } b.nok(-20 + b.r() * 40, b.r() * 40, 8, () => { b.yol(p, 'rgba(150,8,34,.22)', .5).yol(p, '#8a0c26', .09); }); } } },
  forest: {
    yer(b) { b.dol('#3a5535'); b.leke(90, 1, 4, ['#253a24', '#587a42', '#4a4028'], '58'); b.sac(3600, (k, i) => { k.strokeStyle = ['#2f4a2c', '#63884a', '#4a6b3a'][i % 3]; k.lineWidth = .055; k.beginPath(); k.moveTo(0, 0); k.lineTo((i % 7 - 3) * .05, -.3); k.stroke(); }); b.sac(260, (k, i) => { k.rotate(i * 2.4); k.fillStyle = ['#a8702e', '#8a4a26', '#b89a3c'][i % 3]; k.beginPath(); k.ellipse(0, 0, .16, .08, 0, 0, 7); k.fill(); }); },
    yerIsi(b) { b.sac(70, (k, i) => { const c = i % 3 ? '#1f7a5a' : '#2a6a9a', g = k.createRadialGradient(0, 0, 0, 0, 0, .5); g.addColorStop(0, c); g.addColorStop(1, c + '00'); k.fillStyle = g; k.fillRect(-.5, -.5, 1, 1); }); } },
  retro: {
    yer(b) { b.dol('#140b2e'); b.leke(40, 2, 6, ['#2c1458', '#08041a'], '60'); },
    yerIsi(b) { for (let i = 0; i < 20; i++) { b.kare(-20 + i * 2 - .1, 0, .2, 40, 'rgba(255,60,160,.10)').kare(-20 + i * 2 - .03, 0, .06, 40, '#c22a80').kare(-20, i * 2 - .1, 40, .2, 'rgba(255,60,160,.10)').kare(-20, i * 2 - .03, 40, .06, '#c22a80'); } for (let i = 0; i < 34; i++) b.kare(-20 + Math.floor(b.r() * 20) * 2 + .1, Math.floor(b.r() * 20) * 2 + .1, 1.8, 1.8, i % 2 ? 'rgba(20,150,180,.16)' : 'rgba(255,90,160,.13)'); } },
  gold: {
    yer(b) { b.dol('#c98f1f'); b.sac(3400, (k, i) => { const r = .26 + (i % 5) * .02; k.fillStyle = 'rgba(90,50,0,.35)'; k.beginPath(); k.ellipse(.03, .06, r, r * .82, 0, 0, 7); k.fill(); k.fillStyle = ['#ffd34d', '#f2b827', '#ffe07a', '#e3a31c'][i % 4]; k.beginPath(); k.ellipse(0, 0, r, r * .82, 0, 0, 7); k.fill(); k.strokeStyle = 'rgba(140,90,0,.5)'; k.lineWidth = .03; k.beginPath(); k.ellipse(0, 0, r * .72, r * .58, 0, 0, 7); k.stroke(); }, .5); b.sac(60, (k, i) => { k.fillStyle = ['#e0123f', '#1fd1bd', '#4c8dff', '#b26bff'][i % 4]; k.rotate(i); k.fillRect(-.16, -.16, .32, .32); k.fillStyle = '#ffffff80'; k.fillRect(-.16, -.16, .16, .16); }); },
    yerIsi(b) { b.sac(80, (k, i) => { b.yildiz(0, 0, .2 + (i % 4) * .08, '#8a6a20', 4, .18, 0); }); } },
  stardust: {
    yer(b) { b.dol('#2a1a4a'); } },
  ekim29: {
    yer(b) { b.dol('#cfc8bf'); parke(b, -20, 20, 2, 2, ['#d6cfc6', '#c9c1b7', '#ded8d0', '#c2bab0'], .06); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) { const x = -16 + i * 8, y = 4 + j * 8; b.daire(x, y, 1.5, '#b23a3a').daire(x, y, 1.2, '#efe9e2').yildiz(x, y, 1.05, '#c9a24a', 8, .5); } b.leke(30, 1, 4, ['#8a7f74', '#ffffff'], '22'); } },
  nisan23: {
    yer(b) { b.dol('#86cf62'); for (let i = 0; i < 10; i++) if (i % 2) b.kare(-20 + i * 4, 0, 4, 40, 'rgba(255,255,170,.14)'); b.leke(40, 1, 4, ['#5fae48', '#b8ec86'], '35'); b.sac(3600, (k, i) => { k.strokeStyle = ['#66b04a', '#a5df78'][i % 2]; k.lineWidth = .05; k.beginPath(); k.moveTo(0, 0); k.lineTo((i % 7 - 3) * .03, -.24); k.stroke(); }); b.sac(620, (k, i) => { k.rotate(i); k.fillStyle = ['#ff5a7a', '#ffd84d', '#4fb0ff', '#ffffff', '#b27bff'][i % 5]; k.fillRect(-.09, -.05, .18, .1); }); } },
  xmas: {
    yer(b) { b.dol('#e6effa'); b.leke(90, 1, 5, ['#c2d3ec', '#ffffff', '#d3def5'], '60'); b.sac(1400, (k, i) => { k.fillStyle = i % 2 ? '#ffffff' : '#c9d8f0'; k.beginPath(); k.arc(0, 0, .04 + (i % 4) * .02, 0, 7); k.fill(); }); for (let i = 0; i < 8; i++) b.nok(-20 + b.r() * 40, b.r() * 40, 5, k => { k.rotate(b.r() * 6); for (let j = 0; j < 9; j++) { k.fillStyle = 'rgba(130,155,195,.5)'; k.beginPath(); k.ellipse((j % 2) * .24, j * .5 - 2, .09, .15, 0, 0, 7); k.fill(); } }); } },
};
/** Bir dünyanın zemin tuvalleri: renk ve ışıma */
export function yuzeyKur(id, q = 1024) { const y = YUZEY[id], yer = f => { const b = new Boya(q, q, GB, GB, GB / 2, 11, true); f(b); return b; }; return { yer: yer(y.yer).gren(10).c, yerI: y.yerIsi ? yer(b => { b.dol('#000'); y.yerIsi(b); }).c : null }; }
