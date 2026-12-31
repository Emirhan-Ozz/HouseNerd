// Koşunun kuralları: hareket, çarpışma, simit, güçler, puan. Ekranı bilmez; olan biteni olay listesi olarak döndürür.
import { Parkur, TUR, X, SERIT, CATI, YER, V0, KAYMA, ZIP, SEMT_BOY, hiz, nesneYeri, nesneX, rng } from './parkur.js?v=24';
/** UCUS: martının yüksekliği. Sokağı kesen her şeyin (en yükseği su kemeri, 10,6 m) üstündedir; test/orgu.mjs bakar */
export const ADIM = 1 / 120, UCUS = 13.5, TOKEZ = 6, KILPAYI = 25, KADEME = 6, HARF_ODUL = 10;
const BOY = 1.5, EGIK = .78, EN = .36, ON = .28, SAGA = SERIT / .165;
/** Güçlerin süresi (sn): başlangıç ve her yükseltmede eklenen */
export const SURE = { miknatis: [9, 2.5], zipzip: [9, 2.5], cift: [10, 3], baret: [22, 8], marti: [5, 1] };

export class Kosu {
  /** kademe: { miknatis: 0-6, ... }   sozler: sırayla toplanan kelimeler   sozNo, harf: sıradaki kelime ve harfi   altTopla: Zıpzıp Pabuç'la zıplarken alttaki simitler de toplanır (2. sürüm koşu kayıtlarında yoktu, tekrar.js) */
  constructor({ tohum = 1, egitim = false, kademe = {}, carpan = 1, harf = 0, sozler = ['NERDY'], sozNo = 0, altTopla = true } = {}) {
    this.p = new Parkur(tohum, { egitim }); this.tohum = tohum; this.kademe = kademe; this.carpan = carpan; this.sozler = sozler; this.sozNo = sozNo; this.harf = harf < this.soz.length ? harf : 0; this.t = 0; this.s = 0; this.serit = 1; this.once = 1; this.x = 0; this.y = 0; this.vy = 0; this.yerde = true; this.kay = 0; this.zemin = 0; this.v = hiz(0); this.puan = 0; this.simit = 0; this.ham = 0; this.n = 0; this.kayit = []; this.tokez = 0; this.muaf = 0; this.bitti = null; this.canlanma = 0; this.altTopla = altTopla; this.yayli = false;
    this.g = { miknatis: 0, zipzip: 0, cift: 0, baret: 0, marti: 0 }; this.ist = { zipla: 0, kay: 0, serit: 0, kilpayi: 0, cati: 0, guc: {}, gec: {}, simitsiz: 0, harf: 0, tokez: 0, kirdi: 0, ucus: 0, temiz: 0 }; this.ol = []; this.bekleyen = null; this.aday = []; this.p.uret(170);
  }
  get soz() { return this.sozler[this.sozNo % this.sozler.length]; }
  sure(g) { return SURE[g][0] + SURE[g][1] * (this.kademe[g] || 0); }
  /** Oyuncunun tuşu: kaçıncı adımdan önce basıldığıyla kayda geçer (tekrar.js yeniden oynatır) */
  bas(is) { if (this.bitti) return; this.kayit.push([this.n, is]); this.girdi(is); }
  /** 'sol' | 'sag' | 'zipla' | 'kay' */
  girdi(is) {
    if (this.bitti) return; if (is === 'sol' || is === 'sag') { const y = this.serit + (is === 'sag' ? 1 : -1); if (y < 0 || y > 2) { this.ol.push({ t: 'kenar', yon: y < 0 ? -1 : 1 }); return; } this.kacis(); this.once = this.serit; this.serit = y; this.ist.serit++; this.ol.push({ t: 'serit', yon: is === 'sag' ? 1 : -1 }); return; }
    if (this.g.marti > 0) return; if (is === 'zipla') { if (this.yerde || this.havaT < .07 && this.vy <= 0) this.zipla(); else this.bekleyen = { is, t: .16 }; } else if (this.yerde) this.kaymaya(); else { this.vy = Math.min(this.vy, -19); this.bekleyen = { is, t: .4 }; }
  }
  zipla() { const k = this.g.zipzip > 0 ? 1.34 : 1; this.vy = V0 * k; this.yayli = k > 1; this.yerde = false; this.havaT = 1; this.kay = 0; this.ist.zipla++; this.bekleyen = null; this.ol.push({ t: 'zipla', k }); }
  kaymaya() { this.kay = KAYMA; this.ist.kay++; this.bekleyen = null; this.ol.push({ t: 'kay' }); }
  /** Son anda kaçılan engel "kıl payı" sayılır; sayılması için yanından sağ geçilmesi gerekir */
  kacis() { for (const o of this.p.nesne) { const d = nesneYeri(o, this.s) - this.s; if (d > 0 && d < this.v * .3 && TUR[o.t].ust && !TUR[o.t].egik && o.serit === this.serit && this.y < TUR[o.t].y1 - .3 && !o.yok) this.aday.push(o); } }
  boy() { return this.kay > 0 ? EGIK : BOY; }
  /** Ayağın altındaki yükseklik: yol, rampa ya da bir aracın tepesi */
  yukseklik(y) { let h = 0; for (const o of this.p.nesne) { const t = TUR[o.t]; if (!t.ust || o.yok) continue; const a = nesneYeri(o, this.s); if (a > this.s + 1) { if (a > this.s + 40) break; continue; } if (this.s < a - ON || this.s > a + o.boy + ON || Math.abs(this.x - nesneX(o, this.s)) > t.en + .12) continue; const u = t.egik ? t.y1 * Math.min(1, Math.max(0, (this.s + ON - a) / o.boy)) : t.y1; if (y >= u - (t.egik ? .6 : .4) && u > h) h = u; } return h; }

  adim(dt = ADIM) {
    if (this.bitti) return this.bosalt(); this.n++; this.t += dt; const uc = this.g.marti > 0; this.v = hiz(this.s) * (uc ? 1.25 : 1); const ds = this.v * dt, onceS = this.s, onceX = this.x; this.s += ds; this.p.uret(this.s + 170);
    const hx = X(this.serit), dx = hx - this.x, ax = SAGA * dt; this.x = Math.abs(dx) <= ax ? hx : this.x + Math.sign(dx) * ax; if (this.x === hx) this.once = this.serit;
    if (this.bekleyen && (this.bekleyen.t -= dt) <= 0) this.bekleyen = null;
    if (uc) { this.yayli = false; this.y += (UCUS - this.y) * Math.min(1, dt * 4.5); this.vy = 0; this.yerde = false; this.havaT = 1; this.kay = 0; this.ist.ucus += ds; }
    else {
      const h = this.yukseklik(this.y); if (this.yerde) { if (h >= this.y - .02) this.y = h; else if (h < this.y - .02) { if (this.y - h < .5 && this.zemin > 0 && this.y < CATI - .02) this.y = h; else { this.yerde = false; this.havaT = 0; this.vy = 0; } } }
      if (!this.yerde) { this.havaT += dt; this.vy -= (this.inis ? YER * .55 : YER) * dt; this.y += this.vy * dt; const k = this.yukseklik(this.y - this.vy * dt); if (this.y <= k && this.vy <= 0) { this.y = k; this.vy = 0; this.yayli = false; this.yerde = true; this.havaT = 0; this.inis = false; this.ol.push({ t: 'indi', y: k }); if (this.bekleyen) this.girdi(this.bekleyen.is); } }
      this.zemin = h; if (this.yerde && this.y > 2) this.ist.cati += ds;
    }
    if (this.kay > 0) this.kay = Math.max(0, this.kay - dt); if (this.muaf > 0) this.muaf -= dt; if (this.tokez > 0) this.tokez -= dt;
    for (const g in this.g) if (this.g[g] > 0) { this.g[g] = Math.max(0, this.g[g] - dt); if (g === 'marti') this.g[g] = this.s >= this.ucSon ? 0 : Math.max(.001, this.g[g]); if (this.g[g]) continue; this.ol.push({ t: 'gucBitti', g }); if (g === 'marti') { this.muaf = 1.35; this.inis = true; } }
    const cift = this.g.cift > 0 ? 2 : 1, k = this.carpan * cift; this.puan += ds * k; this.ham += ds * cift; this.topla(k, cift); if (!this.simit) this.ist.simitsiz = this.s; if (!this.ist.tokez) this.ist.temiz = this.s;
    if (!uc) this.carpis(onceS, onceX); this.temizle(); return this.bosalt();
  }
  bosalt() { const l = this.ol; this.ol = []; return l; }
  /** ham: kalıcı çarpansız puan, sıralamaya giden budur */
  topla(k, cift) {
    const m = this.g.miknatis > 0, alt = this.altTopla && this.yayli, cy = this.y + (this.kay > 0 ? .3 : .7); for (const c of this.p.simit) { const d = c.s - this.s; if (d > 9) break; if (c.al || d < -1) continue; if (m && d < 7 && (c.y > 5) === (this.y > 4) || Math.abs(d) < .55 && Math.abs(c.x - this.x) < .85 && (Math.abs(c.y + .7 - cy) < 1.05 || alt && c.y < this.y)) { c.al = true; this.simit++; this.puan += 5 * k; this.ham += 5 * cift; this.ol.push({ t: 'simit', c, m: m || cy - c.y - .7 >= 1.05 }); } }
    for (const c of this.p.guc) { const d = c.s - this.s; if (d > 2) break; if (c.al || Math.abs(d) > .7 || Math.abs(c.x - this.x) > .95 || Math.abs(c.y + .7 - cy) > 1.4) continue; c.al = true; if (c.t === 'harf') { this.harf++; this.ist.harf++; const soz = this.soz, tam = this.harf >= soz.length, odul = soz.length * HARF_ODUL; this.ol.push({ t: 'harf', n: this.harf, tam, c, soz, odul }); if (tam) { this.harf = 0; this.sozNo++; this.simit += odul; } } else this.gucAl(c.t, c); }
  }
  gucAl(g, c) { this.g[g] = this.sure(g); this.ist.guc[g] = (this.ist.guc[g] || 0) + 1; this.ol.push({ t: 'guc', g, c }); if (g === 'marti') this.ucusa(); }
  /** Martı: gökyüzüne simit dizilir, inişin olacağı yer boşaltılır. İniş mekân kapısına denk gelecekse uçuş kapıyı geçene kadar uzar */
  ucusa() {
    let son = this.s; for (let t = 0; t < this.g.marti; t += .05) son += hiz(son) * 1.25 * .05; const kalan = SEMT_BOY - son % SEMT_BOY; if (kalan < hiz(son) * 1.3 + 5) son += kalan + 8; this.ucSon = son;
    const r = rng(this.tohum ^ Math.round(this.s * 7)), ek = [], koy = (x, s) => ek.push({ no: ++this.p.no, x, s, y: UCUS }); let s = this.s + 18, l = this.serit;
    while (s < son - 4) { const n = 5 + Math.floor(r() * 5), uclu = r() < .22; for (let i = 0; i < n && s < son - 4; i++, s += 1.9) for (const q of uclu ? [0, 1, 2] : [l]) koy(X(q), s); const y = l === 1 ? (r() < .5 ? 0 : 2) : 1; for (let i = 1; i < 3; i++) koy(X(l) + (X(y) - X(l)) * i / 3, s + i * 1.6 - 1.9); s += 3.2; l = y; }
    this.p.simit.push(...ek); this.p.simit.sort((a, b) => a.s - b.s); this.bosluk(son - 6, son + hiz(son) * 1.9);
  }
  bosluk(a, b) { this.p.bos.push([a, b]); const ic = o => o.s + o.boy >= a && o.s <= b, g = new Set(this.p.nesne.filter(o => o.grup && ic(o)).map(o => o.grup)); this.p.nesne = this.p.nesne.filter(o => o.grup ? !g.has(o.grup) : !ic(o)); this.p.simit = this.p.simit.filter(c => !g.has(c.grup)); }
  /** Öndeki engelle çarpışma: önden tam çarpan biter, yandan sürten sendeler */
  carpis(onceS, onceX) {
    if (this.muaf > 0) return; const boy = this.boy(); for (const o of this.p.nesne) {
      if (o.yok || o.gecti || o.muaf > this.t) continue; const t = TUR[o.t], a = nesneYeri(o, this.s); if (a > this.s + 2) { if (o.s > this.s + 60) break; continue; } const ox = nesneX(o, this.s);
      if (this.s - ON > a + o.boy) { o.gecti = true; if (!o.muaf) { this.ist.gec[o.t] = (this.ist.gec[o.t] || 0) + 1; if (this.aday.includes(o)) { this.ist.kilpayi++; this.puan += KILPAYI * this.carpan; this.ham += KILPAYI; this.ol.push({ t: 'kilpayi' }); } } continue; }
      if (this.s + ON < a) continue; const yan = Math.abs(this.x - ox) - t.en - EN; if (yan > -.06) continue; const tavan = t.egik ? t.y1 * Math.min(1, Math.max(0, (this.s + ON - a) / o.boy)) : t.y1; if (this.y >= tavan - (t.egik ? .62 : t.ust ? .42 : .2) || this.y + boy <= t.y0 + .1) continue;
      const yandan = !t.genis && (onceS + ON >= nesneYeri(o, onceS) + .02 && Math.abs(onceX - ox) - t.en - EN > -.1 || yan > -.34 && this.serit !== o.serit); if (yandan) { this.sendele(o); return; }
      if (this.g.baret > 0) { this.g.baret = 0; o.yok = true; this.muaf = .9; this.ist.kirdi++; this.ol.push({ t: 'kirdi', o }); return; }
      this.bitti = 'carpti'; this.ol.push({ t: 'carpti', o }); return;
    }
  }
  sendele(o) { o.muaf = this.t + .7; if (this.serit === o.serit) { const y = this.once === o.serit ? (this.x > X(o.serit) ? o.serit + 1 : o.serit - 1) : this.once; this.serit = Math.min(2, Math.max(0, y)); } this.ist.tokez++; if (this.tokez > 0) { this.bitti = 'yakalandi'; this.ol.push({ t: 'yakalandi', o }); } else { this.tokez = TOKEZ; this.ol.push({ t: 'sendele', o }); } }
  temizle() { const p = this.p, e = this.s - 16; while (p.simit.length && p.simit[0].s < e) p.simit.shift(); while (p.nesne.length && p.nesne[0].s + p.nesne[0].boy < e) p.nesne.shift(); while (p.guc.length && p.guc[0].s < e) p.guc.shift(); while (p.bos.length && p.bos[0][1] < this.s) p.bos.shift(); if (this.aday.length > 6) this.aday.shift(); }
  /** Gecikme cezası: 100, 200, 400... simit */
  ceza() { return 100 * 2 ** this.canlanma; }
  canlan() { this.canlanma++; this.bitti = null; this.tokez = 0; this.muaf = 1.6; this.kay = 0; this.bosluk(this.s - 30, this.s + this.v * 1.7); this.x = X(this.serit); if (this.y < .3) this.y = 0; else { this.yerde = false; this.havaT = 1; } this.ol.push({ t: 'canlandi' }); }
}
/** Rotayı izleyen sürücü: parkurun geçilebilir olduğunu denemek ve oyunu kendi kendine oynatmak için */
export class Surucu {
  constructor(k) { this.k = k; this.i = 0; }
  adim() {
    const k = this.k, R = k.p.rota; while (this.i < R.length && R[this.i].s < k.s) this.i++; if (k.g.marti > 0) { this.serit(R.find(q => q.s > k.ucSon)?.serit ?? k.serit); return; }
    const r = R[this.i]; if (!r) return; const engel = this.arada(r.serit); if (r.serit !== k.serit && !engel) this.serit(r.serit); if (!r.is || r.yapildi) return; const d = r.s - k.s; if (r.is === 'zipla' ? d <= k.v * ZIP.sure / 2 && k.yerde : d <= k.v * KAYMA * .55) { r.yapildi = true; k.bas(r.is); }
  }
  serit(h) { const k = this.k; if (h !== k.serit && k.x === X(k.serit)) k.bas(h > k.serit ? 'sag' : 'sol'); }
  /** Yandaki şeritte şu an bir araç varsa bekle */
  arada(h) { const k = this.k, y = k.serit + Math.sign(h - k.serit); return k.p.nesne.some(o => { const t = TUR[o.t], a = nesneYeri(o, k.s); return !t.genis && o.serit === y && !o.yok && a - .5 < k.s && a + o.boy + .35 > k.s && k.y < t.y1 - .5 && !(t.gec && (k.y > t.y1 || t.y0 > .5 && k.kay > 0)); }); }
}
