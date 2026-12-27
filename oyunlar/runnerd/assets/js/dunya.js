// Yolun iki yanı: binalar, ağaçlar, lambalar, deniz. Parkurdan bağımsız, tohumlu; oyuna etkisi yoktur.
import { M } from './gl.js?v=14'; import { SEMT, SEMT_BOY, semtNo } from './mekan.js?v=14'; import { renk } from './cizer.js?v=14'; import { rng } from './parkur.js?v=14';
const ILERI = 150, SOLA = M.dy(Math.PI / 2), SAGA = M.dy(-Math.PI / 2);
export class Dunya {
  constructor(c, tohum = 1, ilk = 0) { this.c = c; this.ilk = ilk; this.r = rng(tohum ^ 0x5bd1e995); this.l = []; this.uc = [-14, -14]; this.esyaS = [-10, -7]; this.uret(ILERI); }
  sec(l) { let t = l.reduce((a, q) => a + q.at(-1), 0) * this.r(); for (const q of l) if ((t -= q.at(-1)) < 0) return q; return l[0]; }
  uret(kadar) {
    for (const y of [0, 1]) while (this.uc[y] < kadar) {
      const s = this.uc[y], S = SEMT[semtNo(s + 4, this.ilk)], kalan = SEMT_BOY - (((s % SEMT_BOY) + SEMT_BOY) % SEMT_BOY); if (y && S.deniz) { this.uc[y] = s + 10; if (kalan < 14) this.uc[y] = s + kalan + 4; continue; } if (kalan < 11) { this.uc[y] = s + kalan + 4; continue; }
      let b = this.sec(S.bina); for (let i = 0; i < 5 && (b[0] === this.sonB || b[0] === 'kutuphane' && s < 60); i++) b = this.sec(S.bina); if (y && s < -10 && !S.deniz) b = S.bina.find(q => q[0] === 'kutuphane') || b; this.sonB = b[0]; // Nerdy kütüphanenin önünden kaçar
      const w = b[1] + this.r() * .5; this.l.push({ ad: b[0], s: s + w / 2, m: M.zincir(M.tasi(y ? 7.3 : -7.3, .1, 0), y ? SAGA : SOLA), renk: renk(S.boya[Math.floor(this.r() * S.boya.length)]), ek: this.r(), boy: w }); this.uc[y] = s + w;
    }
    for (const y of [0, 1]) while (this.esyaS[y] < kadar) { const s = this.esyaS[y], S = SEMT[semtNo(s, this.ilk)], yon = y ? 1 : -1; this.esyaS[y] = s + 14; this.l.push({ ad: 'lamba', s, m: M.zincir(M.tasi(yon * 4.72, .16, 0), y ? M.dy(Math.PI) : M.bir()), boy: 1 }); for (const d of [3.6, 7, 10.4]) if (this.r() < .74) { let [ad] = this.sec(S.esya); if (ad === 'elektrik' && s < 14) ad = 'agac'; const x = ad === 'elektrik' ? 4.7 : ad === 'agac' || ad === 'cam' ? 5.7 : 5.6 + this.r() * .7; const don = ad === 'kedi' ? (y ? -1 : 1) * (.4 + this.r()) : ad === 'elektrik' ? 0 : ad === 'cayMasa' ? this.r() * 3 : y ? -Math.PI / 2 : Math.PI / 2; this.l.push({ ad, s: s + d + this.r() * .8, m: M.zincir(M.tasi(yon * x, .16, 0), M.dy(don), M.olc(ad === 'kedi' ? 1.25 : 1)), boy: 2 }); if (ad.startsWith('semsiye')) this.l.push({ ad: 'cayMasa', s: this.l.at(-1).s, m: M.tasi(yon * x, .16, 0), boy: 2 }); } }
  }
  ciz(s, z) {
    const c = this.c, son = s + ILERI, bas = s - 13; this.uret(son + 20); this.l = this.l.filter(o => o.s + o.boy > bas - 4); const koy = (ad, os, m, rk, ek) => c.koy(ad, kaydir(m, s - os), rk, ek);
    for (const o of this.l) if (o.s - o.boy < son) koy(o.ad, o.s, o.m, o.renk, o.ek);
    for (let k = Math.floor(bas / 10); k * 10 < son; k++) { const o = k * 10 + 5, S = SEMT[semtNo(o, this.ilk)]; koy('yol', o, BIR, S.yol, S.yolTip / 8); koy('kaldirim', o, BIR, S.kaldirim); if (S.deniz) { koy('yanSahil', o, BIR, S.zemin); koy('rihtim', o, BIR); koy('deniz', o, BIR, DENIZ); } else koy('yan', o, BIR, S.zemin); }
    for (let k = Math.max(1, Math.floor(bas / SEMT_BOY)); k * SEMT_BOY < son; k++) if (k * SEMT_BOY > bas - 4) koy('kemer', k * SEMT_BOY, BIR);
    for (let k = Math.floor(bas / 28); k * 28 < son; k++) { const o = k * 28 + 10, S = SEMT[semtNo(o, this.ilk)], b = o % SEMT_BOY; if (S.ip && b > 12 && b < SEMT_BOY - 12) koy(S.ip, o, M.zincir(M.tasi(0, .1 + Math.sin(z * 1.3 + k) * .05, 0), M.dx(Math.sin(z * 1.7 + k * 2) * .06), M.dy(k % 2 ? .12 : -.12))); }
    // denizdekiler: semtin içinde sabit yerleri vardır
    const n = Math.floor((s + 60) / SEMT_BOY), S = SEMT[(Math.max(0, n) + this.ilk) % 4]; if (S.deniz) { const b = n * SEMT_BOY, dal = q => Math.sin(z * 1.1 + q) * .1; for (let i = 0; i < 26; i++) { const o = b + 20 + i * 24; if (o > bas && o < son) koy('kayik', o, M.zincir(M.tasi(12 + i * 7 % 13, -.85 + dal(i), 0), M.dy(i * 1.3), M.dz(dal(i * 2) * .6)), TEKNE[i % 4]); } for (const [o, x] of [[190, 58], [470, 64]]) { const q = b + o - (s - b - o) * .55; if (q > bas - 30 && q < s + 230) koy('kizkulesi', Math.min(q, s + 148), M.tasi(x, 1, 0)); } const v = b + 330 - (s - b - 330) * .7; if (v > bas - 40 && v < s + 230) koy('vapur', Math.min(v, s + 146), M.zincir(M.tasi(44, .4 + dal(0), 0), M.dy(1.25))); }
  }
}
const BIR = M.bir(), DENIZ = renk('#1f9fb8'), TEKNE = ['#e23b2e', '#ffffff', '#2f7fd6', '#ffcf3d'].map(renk), kaydir = (m, dz) => { const o = m.slice(); o[14] += dz; return o; };
