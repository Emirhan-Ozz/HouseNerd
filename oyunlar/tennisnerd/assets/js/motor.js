// Maçın kendisi: iki oyuncu, top, servis, ralli, sayı. Ekranı ve düğmeleri bilmez; sahne ve sayfa olay() ile haberdar olur.
// Vuruşun iyiliği (kal, 0..1) zamanlamadan, topa uzaklıktan ve gelen falsodan çıkar; kötü vuruş gerçekten sapar, fileye ya da dışarı gider.
import { ADIM, SAHA, kis, kar, yum, rast, gauss, top, kop, adim, falso, nisanla, servisMasa, yolla, dusus, icerde } from './fizik.js?v=23'; import { Skor } from './kural.js?v=23';
const OZ = { tenis: { hiz: 5.5, ivme: 24, eris: 1.2, dal: 1.65, ts: .13, yuk: 2.95 }, masa: { hiz: 2.05, ivme: 15, eris: .62, dal: .84, ts: .075, yuk: .95 } };
export const gy = i => (i ? -1 : 1); // oyuncunun yarısının z işareti
const bosO = () => ({ x: 0, z: 0, vx: 0, vz: 0, gir: { x: 0, z: 0 }, oto: true, sarj: -1, niyet: null, plan: null, dus: 0, bek: 0, hx: 0, hz: 0, cos: 0, sonKal: 0 });
export class Mac {
  /** o: [{ hiz, guc, kontrol, falso: 0..1, solak, yardim: hata çarpanı }, …]  zemin: { e, mu }  olay(ad, veri) */
  constructor({ oyun = 'tenis', bicim = 'kisa', o = [{}, {}], zemin = { e: 1, mu: 1 }, tohum = 1, ilk = 0, olay = () => { }, serbest = false, uzak = -1 } = {}) {
    this.oyun = oyun; this.S = SAHA[oyun]; this.K = OZ[oyun]; this.Z = zemin; this.r = rast(tohum); this.olay = olay; this.uzak = uzak; this.serbest = serbest; this.skor = new Skor(oyun, bicim, ilk); this.t = 0; this.top = top(); this.faz = 'bos'; this.fazT = 0; this.sonV = -1; this.sek = 0; this.vurusN = 0; this.beyin = [null, null]; this.bekliyor = null; this.agDegdi = false; this.iki = false; this.kutu = 0; this.araS = 2.3; this.superAcik = true; this.enRalli = 0;
    this.o = [0, 1].map(i => ({ ...bosO(), oz: { hiz: .5, guc: .5, kontrol: .5, falso: .5, yardim: 1, ...o[i] }, sag: gy(i) * (o[i]?.solak ? -1 : 1), z: gy(i) * (this.S.L + .8) })); this.ist = [0, 1].map(() => ({ as: 0, cift: 0, kazandiran: 0, hata: 0, mukemmel: 0, vurus: 0, enHiz: 0, super: 0, servis: 0, puan: 0 })); if (!serbest) this.hazirla(true);
  }
  get servisci() { return this.skor.servis; }
  hizi(i) { return this.K.hiz * (.82 + .36 * this.o[i].oz.hiz); }
  /** Oyuncuların servis yerleri */
  hazirla(ilk = false) {
    const s = this.skor.servis, k = 1 - s, S = this.S, a = this.o[s], b = this.o[k], tn = this.oyun === 'tenis', yan = this.skor.yan; this.faz = 'bekle'; this.fazT = 0; this.sonV = -1; this.sek = 0; this.vurusN = 0; this.agDegdi = false; this.bekliyor = null; this.kazanan = null;
    const gs = gy(s), sx = tn ? gs * yan * 1.05 : -a.sag * .42; this.kutu = tn ? -Math.sign(sx) : 0; a.hx = sx; a.hz = gs * (S.L + (tn ? .32 : .42)); b.hx = tn ? this.kutu * S.W * .8 : b.sag * -.12; b.hz = -gs * (S.L + (tn ? 1.15 : .78)); for (const q of this.o) { q.niyet = null; q.plan = null; q.sarj = -1; q.dus = 0; if (ilk) { q.x = q.hx; q.z = q.hz; q.vx = q.vz = 0; } } this.olay('hazirla', { servis: s, iki: this.iki });
  }
  /** Vuruş isteği. n: { tur: ust|kes|lob|kisa, hx: -1..1 (saha eninde), hz: 0..1 (derinlik), guc: 0..1, yan: -1..1 ek falso } */
  vur(i, n) {
    const o = this.o[i]; n = { tur: 'ust', hx: 0, hz: .75, guc: .5, yan: 0, ...n }; if (this.faz === 'servis' && i === this.servisci) { this.at(i); return 'at'; }
    if (this.faz === 'atis' && i === this.servisci) { if (!o.niyet) o.niyet = { ...n, t0: this.t, tk: this.t + this.K.ts * .55 }; return 'servis'; }
    if (this.faz !== 'ralli' || this.sonV === i || o.dus > 0) { o.sarj = -1; return null; } if (o.niyet) return null; const ts = this.K.ts, p = o.plan; o.sarj = -1; if (!p) { o.niyet = { ...n, t0: this.t, tk: this.t + ts, e: .3 }; return 'bos'; }
    const e = this.t + ts - p.t; o.niyet = { ...n, t0: this.t, tk: e < -.2 ? p.t : Math.max(this.t + ts * (e > .2 ? .5 : 1), 0), e }; return 'vur';
  }
  sarjEt(i) { if (this.o[i].sarj < 0 && !this.o[i].niyet) this.o[i].sarj = this.t; }
  /** Servis atışı: top havaya */
  at(i) { const o = this.o[i], tn = this.oyun === 'tenis', g = gy(i); this.faz = 'atis'; this.fazT = 0; o.niyet = null; o.sarj = -1; this.top = top(o.x + o.sag * (tn ? .28 : .1), tn ? 1.35 : .22, o.z - g * (tn ? .42 : .3), 0, tn ? 5.5 : 2.3, 0); this.atT = tn ? .55 : .42; this.olay('at', { i }); }
  /** Topa dokunma anı */
  vurus(i, n) {
    const S = this.S, o = this.o[i], b = this.top, tn = this.oyun === 'tenis', g = gy(i), r = this.r, servis = this.faz === 'atis', oz = o.oz, u = Math.hypot(b.x - o.x, (b.z - o.z) * .85), e = servis ? this.fazT - this.atT : n.e ?? 0, ae = Math.abs(e);
    let kal = 1 - yum(ae, servis ? .035 : .045, servis ? .16 : .24) * .6; const zor = u / this.K.eris; if (!servis) kal *= 1 - .5 * yum(zor, .78, 1.4); const dal = !servis && u > this.K.eris; if (dal) kal *= .72;
    const vole = !servis && this.sek === 0, smac = !servis && b.y > (tn ? 1.75 : .4) && n.tur !== 'kes' && n.tur !== 'kisa' && !dal, hg = Math.hypot(b.vx, b.vz) || 1, gu = (b.wx * b.vz - b.wz * b.vx) / hg / S.ust, mv = Math.hypot(o.vx, o.vz) / this.hizi(i); if (!servis) kal *= 1 - .14 * yum(mv, .5, 1);
    let dik = 0; if (!tn && !servis) { if (n.tur === 'ust' && gu < -.12) dik += gu * (1.15 - n.guc) * .75; if (n.tur === 'kes' && gu > .25) dik += (gu - .25) * .55; if (n.tur === 'kisa' && gu > .25) dik += (gu - .2) * .8; }
    let guc = n.guc, sup = false; if (!servis && this.superAcik && o.cos >= 1 && guc > .85 && kal > .7 && n.tur === 'ust') { sup = true; o.cos = 0; kal = Math.max(kal, .94); }
    const ss = (1 - kal) * (1.3 - .6 * oz.kontrol) + guc * guc * .2 * (1.2 - oz.kontrol), s = ss * oz.yardim, gK = .84 + .32 * oz.guc, fK = .65 + .7 * oz.falso; let hx = kis(n.hx, -1, 1), hz = kis(n.hz, 0, 1), h, v;
    if (servis && tn) {
      const ic = .3, q = this.kutu, x = kis(hx * S.W * q, ic, S.W - .28) * q, z = -g * kar(4.4, 6.05, hz); h = { x: x + gauss(r) * s * 1.1 + e * 3.2 * o.sag, z: z + gauss(r) * s * 1.5 * -g }; const iki = this.iki ? .82 : 1; const P = { ust: { hiz: kar(26, 41, guc) * gK * iki, ust: S.ust * .25, yan: 0, pay: .1 }, kes: { hiz: kar(23, 33, guc) * gK * iki, ust: S.ust * .25, yan: S.ust * .8 * o.sag * g * fK, pay: .12 }, lob: { hiz: kar(20, 27, guc) * gK * iki, ust: S.ust * .95 * fK, yan: S.ust * .25 * o.sag * g, pay: .5 }, kisa: { hiz: 16, ust: -S.ust * .4, yan: S.ust * .5 * o.sag * g, pay: .3 } }[n.tur]; v = nisanla(S, b, h, P); dik += (gauss(r) - .3) * s * .8;
    } else if (servis) {
      const kz = n.tur === 'kes' || n.tur === 'kisa' ? kar(.28, .62, hz) : kar(.55, .92, hz); h = { x: hx * S.W * .84 + gauss(r) * s * .2 + e * .5 * o.sag, z: -g * (kz * S.L) + gauss(r) * s * .22 }; const P = { ust: { hizli: .35 + guc * .65, ust: S.ust * .55 * fK, yan: n.yan * 250 }, kes: { hizli: .2, ust: -S.ust * .75 * fK, yan: n.yan * 250 }, lob: { hizli: .4, ust: S.ust * .15, yan: S.ust * .85 * fK * (n.yan ? Math.sign(n.yan) : hx >= 0 ? 1 : -1) }, kisa: { hizli: .15, ust: 0, yan: 0 } }[n.tur]; v = servisMasa(S, b, h, P, this.Z) || nisanla(S, b, h, { hiz: 5, pay: .06 }); dik += gauss(r) * s * .22;
    } else if (tn) {
      const lob = n.tur === 'lob', ks = n.tur === 'kisa', x = hx * (S.W - .38), z = ks ? kar(1.7, 3.1, hz) : lob ? S.L * .86 : kar(.5, .94, hz) * S.L; h = { x: x + gauss(r) * s * 1.7 - e * 6.5 * o.sag * (n.fh === false ? -1 : 1) * (.4 + ae) * oz.yardim, z: -g * (z + gauss(r) * s * 2.2) }; let H = kar(20, 35, guc) * gK * (.74 + .26 * kal) * (sup ? 1.24 : 1), P;
      if (lob) P = { hiz: Math.abs(h.z - b.z) / kar(1.95, 1.6, guc), ust: S.ust * .35, pay: 2.6 }; else if (ks) P = { hiz: 12.5, ust: -S.ust * .7 * fK, yan: 0, pay: .22 }; else if (smac) P = { hiz: kar(30, 44, guc) * gK, ust: S.ust * .1, pay: .1 }; else if (vole) P = { hiz: kar(17, 27, guc) * gK, ust: n.tur === 'kes' ? -S.ust * .4 : 0, pay: .12 }; else if (n.tur === 'kes') P = { hiz: kar(16, 23, guc) * gK, ust: -S.ust * .62 * fK, yan: n.yan * 60, pay: .14 }; else P = { hiz: H, ust: S.ust * (.55 + .45 * guc) * fK, yan: n.yan * 70, pay: .26 };
      if (dal) { P.hiz = Math.min(P.hiz, 17); P.pay = .8; } v = nisanla(S, b, h, P); dik += (gauss(r) - .55) * s * (vole ? .75 : 1.35);
    } else {
      const lob = n.tur === 'lob', ks = n.tur === 'kisa', x = hx * (S.W - .09), z = ks ? kar(.3, .5, hz) : kar(.5, .87, hz) * S.L; h = { x: x + gauss(r) * s * .2 - e * 1.1 * o.sag * (n.fh === false ? -1 : 1) * oz.yardim, z: -g * (z + gauss(r) * s * .2 + Math.max(0, dik) * .25) }; let P;
      if (lob) P = { hiz: Math.abs(h.z - b.z) / kar(1.15, .95, guc), ust: S.ust * .5 * fK, yan: n.yan * 300, pay: .7 }; else if (ks) P = { hiz: 4.4, ust: -S.ust * .25, yan: 0, pay: .035 }; else if (smac) P = { hiz: kar(11, 17.5, guc) * gK, ust: S.ust * .1, pay: .02 }; else if (n.tur === 'kes') P = { hiz: kar(4.8, 7.2, guc) * gK, ust: -S.ust * (.5 + .35 * guc) * fK, yan: n.yan * 220, pay: .03 }; else P = { hiz: (kar(6.8, 14.2, guc) + Math.max(0, gu) * .7) * gK * (.8 + .2 * kal) * (sup ? 1.28 : 1), ust: S.ust * (.45 + .55 * guc) * fK, yan: n.yan * 260, pay: .035 };
      if (dal) { P.hiz = Math.min(P.hiz, 5.5); P.pay = .12; } v = nisanla(S, b, h, P); dik = dik * 1.5 + (gauss(r) - .6) * s * .72;
    }
    this.top = v.b; this.top.vy += kis(dik, tn ? -2.2 : -1.1, tn ? 2.2 : 1.1); if (sup) this.ist[i].super++;
    const kalAd = kal > .9 && ae < .05 ? 'mukemmel' : dal ? 'dal' : kal > .74 ? 'iyi' : zor > 1 ? 'uzak' : e < 0 ? 'erken' : 'gec'; o.cos = kis(o.cos + (kalAd === 'mukemmel' ? .2 : kalAd === 'iyi' ? .07 : 0), 0, 1); if (dal) o.dus = tn ? .85 : .5; this.oldu(i, { kal, kalAd, tur: n.tur, smac, vole, dal, sup, servis, guc, p: [b.x, b.y, b.z], e });
  }
  /** Vuruştan sonraki ortak işler (yerel ve uzak vuruş için aynı) */
  oldu(i, d) {
    const o = this.o[i], b = this.top, hiz = Math.hypot(b.vx, b.vy, b.vz), q = this.ist[i]; this.faz = 'ralli'; this.sonV = i; this.sek = 0; this.vurusN++; this.agDegdi = false; this.bekliyor = null; o.niyet = null; o.plan = null; o.sarj = -1; o.sonKal = d.kal; q.vurus++; q.enHiz = Math.max(q.enHiz, hiz); if (d.kalAd === 'mukemmel') q.mukemmel++; if (d.servis) q.servis++; this.enRalli = Math.max(this.enRalli, this.vurusN); const j = 1 - i, k = this.o[j]; k.plan = null; k.niyet = null; this.toparlan(i); this.planla(j); this.olay('vur', { i, hiz, n: this.vurusN, ...d });
  }
  /** Vurduktan sonra dönülecek yer */
  toparlan(i) { const o = this.o[i], g = gy(i), S = this.S, tn = this.oyun === 'tenis', d = dusus(this.top, S, this.Z), kx = d && !d.ag ? d.x : 0; if (tn) { const on = o.file && Math.abs(o.z) < 9; o.hz = g * (on ? 3.4 : S.L + .75); o.hx = kis(on ? kx * .55 : -kx * .14, -2.4, 2.4); } else { o.hz = g * (S.L + (Math.hypot(this.top.vx, this.top.vz) > 9 ? .95 : .7)); o.hx = kis(-kx * .22 - o.sag * .12, -.5, .5); } }
  /** Gelen topla nerede, ne zaman buluşulacak */
  planla(i) {
    const o = this.o[i], S = this.S, K = this.K, g = gy(i), tn = this.oyun === 'tenis', H = this.hizi(i), servis = this.vurusN === 1, sek0 = this.sek; let en = null, k = 0; const ideal = tn ? .98 : .2, masaS = servis && !tn;
    yolla(this.top, S, this.Z, 4, (b, t, n, ol) => {
      const m = sek0 + n - (masaS ? 1 : 0); if (m >= 2 || (ol?.t === 'ag' && !ol.ust)) return true; if (k++ % 4 || b.z * g <= 0 || t < .03) return false; const zz = b.z * g; if (m <= 0) { if (!tn || servis || zz > 9 || b.y < .3 || b.y > 2.75) return false; } else if (tn ? b.y > 2.6 || b.y < .22 : b.y > .75 || b.y < -.3 || zz < S.L - .42) return false;
      const f = tn ? [.8, .72] : [.4, .14], x1 = b.x - o.sag * f[0], x2 = b.x + o.sag * f[1], fh = Math.abs(x1 - o.x) - (tn ? .5 : .16) <= Math.abs(x2 - o.x), sx = fh ? x1 : x2, sz = tn ? Math.max(1, zz + .3) : Math.max(S.L + .28, zz + .34), d = Math.hypot(sx - o.x, sz * g - o.z), ger = Math.max(0, d - (tn ? .35 : .22)) / H + (tn ? .1 : .06), gec = Math.max(0, ger - t);
      const c = gec * 14 + Math.abs(b.y - ideal) * (tn ? .9 : 2.2) + t * (tn ? .5 : 1) + (m <= 0 ? (Math.abs(o.z) < 7.5 ? -.35 : b.y > 1.9 && zz < 8 ? .2 : 2.2) : 0) + Math.max(0, zz - (tn ? 14.2 : 2.6)) * (tn ? .35 : .8); if (!en || c < en.c) en = { c, t: this.t + t, x: b.x, y: b.y, z: b.z, sx, sz: sz * g, fh, vole: m <= 0, gec }; return false;
    }); o.plan = en; if (o.niyet && en && o.niyet.e < -.2) o.niyet.tk = en.t; return en;
  }
  karar(neden, kazanan) { const j = 1 - this.sonV; if (this.uzak >= 0 && j === this.uzak) { this.bekliyor ||= { neden, kazanan, t: this.t }; return; } if (this.uzak >= 0) this.olay('yolla', { t: 'son', neden, kazanan, n: this.vurusN }); this.bitir(neden, kazanan); }
  bitir(neden, kazanan) {
    if (this.faz === 'ara' || this.faz === 'bitti') return; this.bekliyor = null; const j = kazanan, u = 1 - j; for (const q of this.o) { q.niyet = null; q.plan = null; q.sarj = -1; } if (this.serbest) { this.faz = 'bos'; this.olay('son', { neden, kazanan, n: this.vurusN }); return; }
    if (neden === 'let') { this.faz = 'ara'; this.fazT = 0; this.araS = 1.5; this.olay('let', {}); return; } if (neden === 'servisHata' && !this.iki && this.oyun === 'tenis') { this.iki = true; this.faz = 'ara'; this.fazT = 0; this.araS = 1.5; this.olay('hata', { i: u, ag: this.agN }); return; }
    const cift = neden === 'servisHata' && this.oyun === 'tenis'; this.iki = false; const q = this.ist; q[j].puan++; if (neden === 'as') q[j].as++; else if (cift) { q[u].cift++; neden = 'cift'; } else if (neden === 'kazandiran') q[j].kazandiran++; else q[u].hata++; this.o[u].cos = Math.max(0, this.o[u].cos - .08); this.o[j].cos = Math.min(1, this.o[j].cos + .05); const l = this.skor.puan(j); this.faz = 'ara'; this.fazT = 0; this.araS = l.includes('mac') ? 2.4 : l.includes('set') ? 3.4 : l.includes('oyun') ? 2.9 : 2.1; this.olay('puan', { i: j, neden, l, ralli: this.vurusN });
  }
  sekti(ol) {
    const S = this.S, i = this.sonV, j = 1 - i, tn = this.oyun === 'tenis', servis = this.vurusN === 1, g = gy(j); this.sek++; const N = this.sek; this.olay('sek', { x: ol.x, z: ol.z, masa: ol.masa, hiz: ol.hiz, n: N });
    if (this.bekliyor) return; if (tn) { if (N === 1) { const ic = icerde(S, j, ol.x, ol.z, servis ? this.kutu : 0); this.iz = { x: ol.x, z: ol.z, ic, servis }; if (!ic) { this.agN = false; return this.karar(servis ? 'servisHata' : 'disari', j); } if (servis && this.agDegdi) return this.karar('let', i); } else this.karar(servis ? 'as' : 'kazandiran', i); return; }
    if (servis) { if (N === 1) { if (!ol.masa || ol.z * g > 0) this.karar('servisHata', j); } else if (N === 2) { if (!ol.masa || ol.z * g < 0) this.karar('servisHata', j); else if (this.agDegdi) this.karar('let', i); } else this.karar('as', i); } else if (N === 1) { if (!ol.masa || ol.z * g < 0) { this.iz = { x: ol.x, z: ol.z, ic: false }; this.karar('disari', j); } } else this.karar('kazandiran', i);
  }
  /** Karşı taraftan (arkadaş maçı) gelen vuruş */
  uzakVur(m) { const i = this.uzak, o = this.o[i]; this.top = { ...m.b }; if (Number.isFinite(m.px)) { o.x = kar(o.x, m.px, .6); o.z = kar(o.z, m.pz, .6); } if (m.dal) o.dus = .6; if (m.servis) this.vurusN = 0; this.oldu(i, { kal: m.kal, kalAd: m.kalAd, tur: m.tur, smac: m.smac, vole: m.vole, dal: m.dal, sup: m.sup, servis: m.servis, guc: m.guc, p: [m.b.x, m.b.y, m.b.z], e: 0, uzak: true }); }
  /** Arkadaş maçında gelen haber. Dönen: işlendi mi (değilse sayfa durumu yeniden ister) */
  uzakAl(m) {
    const u = this.uzak; if (this.faz === 'bitti') return m.t !== 'at'; if (m.t === 'at') { if (this.servisci !== u && this.faz !== 'ara') return false; if (this.faz === 'ara') { if (this.skor.kazanan >= 0) return true; this.hazirla(); } if (this.servisci !== u || this.faz === 'ralli') return false; const o = this.o[u]; o.x = o.hx; o.z = o.hz; this.at(u); return true; }
    if (m.t === 'vur') { if (m.servis) { if (this.servisci !== u || this.faz === 'ralli') return false; if (this.faz === 'ara') this.hazirla(); if (this.servisci !== u) return false; } else if (this.faz !== 'ralli' || this.sonV === u || m.n !== this.vurusN + 1) return false; this.uzakVur(m); return true; }
    if (m.t === 'son') { if (this.faz !== 'ralli' || this.sonV === u || m.n !== this.vurusN) return this.faz === 'ara'; this.agN = m.neden === 'ag'; this.bitir(m.neden, m.kazanan); return true; } return false;
  }
  yuru(i) {
    const o = this.o[i], h = ADIM, S = this.S, tn = this.oyun === 'tenis', g = gy(i), H = this.hizi(i) * (o.sarj >= 0 && this.faz === 'ralli' ? .8 : 1); let ax = 0, az = 0; if (o.dus > 0) { o.dus -= h; o.vx *= .97; o.vz *= .97; o.x += o.vx * h; o.z += o.vz * h; return; }
    const el = Math.hypot(o.gir.x, o.gir.z), yerinde = this.faz === 'servis' || this.faz === 'atis' || this.faz === 'bekle' || this.faz === 'ara'; if (el > .12 && !(yerinde && i === this.servisci)) { ax = o.gir.x * H; az = o.gir.z * H; o.elT = this.t; } else { let hx = o.hx, hz = o.hz; if (this.faz === 'ralli' && o.plan && this.t >= o.bek) { if (o.oto || o.niyet) { hx = o.plan.sx; hz = o.plan.sz; } else { hx = o.x; hz = o.z; } } else if (this.faz === 'ralli' && !o.oto && !yerinde) { hx = o.x; hz = o.z; } else if (this.t < o.bek) { hx = o.x; hz = o.z; } const dx = hx - o.x, dz = hz - o.z, d = Math.hypot(dx, dz), v = Math.min(yerinde ? H * .72 : H, d * 9); if (d > .012) { ax = dx / d * v; az = dz / d * v; } }
    const iv = this.K.ivme * h, dx = ax - o.vx, dz = az - o.vz, d = Math.hypot(dx, dz); if (d <= iv) { o.vx = ax; o.vz = az; } else { o.vx += dx / d * iv; o.vz += dz / d * iv; } o.x = kis(o.x + o.vx * h, tn ? -7.6 : -2.1, tn ? 7.6 : 2.1); const zz = kis((o.z + o.vz * h) * g, tn ? .9 : S.L + .24, tn ? 16.8 : S.L + 3); o.z = zz * g;
  }
  adim() {
    this.t += ADIM; this.fazT += ADIM; for (let i = 0; i < 2; i++) { this.beyin[i]?.dusun(); this.yuru(i); } const f = this.faz, tn = this.oyun === 'tenis';
    if (f === 'bekle') { const s = this.o[this.servisci]; this.top = top(s.x + s.sag * (tn ? .28 : .1), tn ? 1.1 : .2, s.z - gy(this.servisci) * .35); if (this.fazT > .5 && this.o.every(q => Math.hypot(q.x - q.hx, q.z - q.hz) < .12 || this.fazT > 4)) { this.faz = 'servis'; this.fazT = 0; this.olay('servis', { i: this.servisci, iki: this.iki }); } }
    else if (f === 'servis') { const s = this.o[this.servisci]; this.top.x = s.x + s.sag * (tn ? .28 : .1); this.top.z = s.z - gy(this.servisci) * .35; }
    else if (f === 'atis') { const b = this.top, i = this.servisci, o = this.o[i]; b.vy -= 9.81 * ADIM; b.y += b.vy * ADIM; if (o.niyet && this.t >= o.niyet.tk) { this.vurus(i, o.niyet); this.kutuGor = this.kutu; } else if (b.vy < 0 && b.y < (tn ? 1.85 : .1) && i !== this.uzak) { this.faz = 'servis'; this.fazT = 0; this.olay('tut', { i }); } }
    else if (f === 'ralli') {
      if (this.bekliyor && this.t - this.bekliyor.t > 5) { this.iki = false; this.olay('yeniden', {}); this.hazirla(); return; } // karşı taraf yenilendi ya da koptu: sonucu bildirecek kimse yok
      const ol = adim(this.top, this.S, this.Z); if (ol) { if (ol.t === 'ag') { this.olay('ag', ol); if (ol.ust) this.agDegdi = true; else { this.agN = true; this.karar(this.vurusN === 1 ? 'servisHata' : 'ag', 1 - this.sonV); } } else if (ol.t === 'sek') this.sekti(ol); else if (ol.t === 'duvar' && this.sek === 0) this.karar(this.vurusN === 1 ? 'servisHata' : 'disari', 1 - this.sonV); if (this.faz === 'ralli' && this.sonV >= 0) this.planla(1 - this.sonV); } if (this.faz !== 'ralli') return;
      const i = 1 - this.sonV, o = this.o[i]; if (i !== this.uzak && o.plan && !this.bekliyor) { if (o.sarj >= 0 && !o.niyet && this.t > o.plan.t + .1) this.olay('gecVur', { i }); const n = o.niyet; if (n && this.t >= n.tk) { const b = this.top, u = Math.hypot(b.x - o.x, (b.z - o.z) * .85), yasak = (this.sek === 0 && (!tn || this.vurusN === 1)) || (!tn && this.vurusN === 1 && this.sek < 2); if (yasak) n.tk = Math.max(this.t + .01, o.plan.t); else if (u <= this.K.dal && b.y <= this.K.yuk && b.z * gy(i) > -.2) { n.fh = (b.x - o.x) * o.sag > 0; this.vurus(i, n); } else if (this.t < o.plan.t + .22 && n.e < .2 && !n.uz) n.tk = this.t + .02; else { o.niyet = null; if (!n.bos) this.olay('iska', { i }); } } }
    } else if (f === 'ara') { adim(this.top, this.S, this.Z); if (this.fazT > this.araS) { if (this.skor.kazanan >= 0) { this.faz = 'bitti'; this.olay('bitti', { i: this.skor.kazanan }); } else this.hazirla(); } } else if (f === 'bitti' || f === 'bos') adim(this.top, this.S, this.Z);
  }
  /** Alıştırma: makine top atar. b0 noktasından h noktasına */
  firlat(p, h, o = {}) { const v = nisanla(this.S, p, h, o); this.top = v.b; this.faz = 'ralli'; this.sonV = 1; this.sek = 0; this.vurusN = 2; this.agDegdi = false; this.o[0].niyet = null; this.o[0].plan = null; this.planla(0); this.olay('firlat', { p }); return v; }
}
