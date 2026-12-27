// CandyNerd'in kuralları. Ekranı bilmez: hamleyi alır, olan biteni olay listesi olarak döndürür; sahne.js bu listeyi canlandırır,
// test/ klasöründeki bilgisayar oyuncu da aynı motoru olaysız çalıştırır.
//
// Zaman birimi "tik"tir (sahne bir tiki 40 ms oynatır). Olaylar:
//   { tur:'degis', a, b, geri? }                       iki taş yer değiştirir
//   { tur:'patla', zincir, vurus:[...], ozel:[...], yeni:[...], puan }   bir dalga
//   { tur:'dus', yol:[{ id, t, adim:[[tik, kare], ...], yeni }] }        düşenler
//   { tur:'bant', yol:[[id, nereden, nereye]] }  { tur:'karamel', c }  { tur:'yercekimi', yon }  { tur:'karistir', yer:[[id, c, t]] }  { tur:'sepet', c, id }

export const RENK = 6, YATAY = 10, DIKEY = 11, KAZAN = 12, ARI = 13, DAHI = 14, YUMURTA = 20;
export const BISKUVI = 1, KARAMEL = 2, KASE = 3, KAVANOZ = 4, PAMUK = 5;
export const ozelMi = t => t >= YATAY && t <= DAHI;
const rengiVar = t => t > 0 && t <= RENK, EN = 9;
// Math.hypot değil: onun son basamağı tarayıcıya göre değişebilir, sunucudaki tekrar aynı sırayı bulmalı.
const uzak = (x, y) => Math.sqrt(x * x + y * y);

/** Harita simgeleri: her kare iki karakter. 1.: taş ya da engel, 2.: zemin */
//  .  rastgele şeker   #  boşluk (tepsi yok)   1-6 belli renk   b B C  bisküvi 1-2-3 kat   k karamel   o yumurta   g pembe.. kavanoz: G+renk ayrı listede   p P pamuk 1-2 kat   K kâse (2x2, sol üst köşesi; öteki üç kare 'q')
//  H V Z A D  özel taşlar
//  zemin:  _ düz   u U  pudra 1-2 kat   r reçelli   s  sepet (yumurta buradan çıkar)
export class Motor {
  /** @param {object} b bölüm: { w, h, harita:[satır], renk:sayı|[..], hamle, hedef:{..}, bant?:[[kare..]], kavanoz?:{kare:[renk,kat]}, yercekimi?:'don', yumurta?:sayı } */
  constructor(b, tohum = 1) {
    this.b = b; this.w = b.w; this.h = b.h; const n = this.n = b.w * b.h; this.tohum = tohum | 0 || 1; this.kayit = true;
    for (const k of ['v', 't', 'e', 'hp', 'p', 'j', 'x', 'kr']) this[k] = new Int8Array(n);
    this.id = new Int16Array(n); this.ana = new Int8Array(n).fill(-1); this.sonId = 0; this.yon = 0; this.hamle = b.hamle; this.puan = 0; this.durum = null; this.karamelVuruldu = false; this.bant = b.bant || [];
    this.renkler = Array.isArray(b.renk) ? b.renk.slice() : Array.from({ length: b.renk || 5 }, (_, i) => i + 1);
    b.harita.forEach((s, y) => { for (let x = 0; x < b.w; x++) this.kareOku(y * b.w + x, s[x * 2], s[x * 2 + 1]); });
    for (const [c, [r, kat]] of Object.entries(b.kavanoz || {})) { this.e[c] = KAVANOZ; this.kr[c] = r; this.hp[c] = kat; this.t[c] = 0; }
    this.hedef = Object.entries(b.hedef).map(([tip, say]) => ({ tip, kalan: say, ilk: say }));
    this.kalanYumurta = (b.hedef.yumurta || 0) - this.say(c => this.t[c] === YUMURTA);
    this.yollar(); this.doldur(); this.sayHedef(); this.hedef.forEach(h => { if (['karamel', 'recel', 'pudra'].includes(h.tip)) h.ilk = h.kalan; });
  }
  kareOku(c, a, z) {
    if (a === '#') return; this.v[c] = 1;
    if (z === 'u' || z === 'U') this.p[c] = z === 'u' ? 1 : 2; if (z === 'r') this.j[c] = 1; if (z === 's') this.x[c] = 1;
    const eng = (e, hp) => { this.e[c] = e; this.hp[c] = hp; };
    if (a >= '1' && a <= '6') this.t[c] = +a; else if (a === 'b') eng(BISKUVI, 1); else if (a === 'B') eng(BISKUVI, 2); else if (a === 'C') eng(BISKUVI, 3); else if (a === 'k') eng(KARAMEL, 1); else if (a === 'o') this.t[c] = YUMURTA; else if (a === 'p') eng(PAMUK, 1); else if (a === 'P') eng(PAMUK, 2);
    else if (a === 'K') { eng(KASE, 6); for (const d of [0, 1, this.w, this.w + 1]) { this.ana[c + d] = c; } } else if (a === 'q') eng(KASE, 6); else if ('HVZAD'.includes(a)) this.t[c] = YATAY + 'HVZAD'.indexOf(a);
    if (this.t[c]) this.id[c] = ++this.sonId;
  }
  rast() { let t = this.tohum = this.tohum + 0x6D2B79F5 | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  sec(d) { return d[Math.floor(this.rast() * d.length)]; }
  say(f) { let s = 0; for (let c = 0; c < this.n; c++) if (this.v[c] && f(c)) s++; return s; }
  renkUret() { return this.renkler[Math.floor(this.rast() * this.renkler.length)]; }
  /** Bilgisayar oyuncu ve ipucu için: aynı durumun olay yazmayan kopyası */
  kopya() { const m = Object.create(Motor.prototype); Object.assign(m, this); for (const k of ['v', 't', 'e', 'hp', 'p', 'j', 'x', 'kr', 'id', 'ana']) m[k] = this[k].slice(); m.hedef = this.hedef.map(h => ({ ...h })); m.kayit = false; return m; }

  /* ---------- düşme yolları: her yerçekimi yönü için "bir üstü" ve çapraz üstleri ---------- */
  yollar() {
    const { w, h, n } = this; this.ust = []; this.capraz = []; this.sira = [];
    const YON = [[0, 1], [-1, 0], [0, -1], [1, 0]]; // taşların gittiği yön: aşağı, sola, yukarı, sağa
    for (const [gx, gy] of YON) {
      const ust = new Int8Array(n).fill(-1), cap = [], sira = [];
      for (let c = 0; c < n; c++) {
        cap.push([]); if (!this.v[c]) continue; let x = c % w, y = c / w | 0;
        for (let i = x - gx, k = y - gy; i >= 0 && i < w && k >= 0 && k < h; i -= gx, k -= gy) if (this.v[k * w + i]) { ust[c] = k * w + i; break; }
        const ux = x - gx, uy = y - gy; for (const s of [-1, 1]) { const i = ux + gy * s, k = uy + gx * s; if (i >= 0 && i < w && k >= 0 && k < h && this.v[k * w + i]) cap[c].push(k * w + i); }
        sira.push(c);
      }
      sira.sort((a, b) => ((b % w) * gx + (b / w | 0) * gy) - ((a % w) * gx + (a / w | 0) * gy)); this.ust.push(ust); this.capraz.push(cap); this.sira.push(sira);
    }
    this.kom = Array.from({ length: n }, (_, c) => { const x = c % w, y = c / w | 0, o = []; if (y) o.push(c - w); if (x < w - 1) o.push(c + 1); if (y < h - 1) o.push(c + w); if (x) o.push(c - 1); return o.filter(k => this.v[k]); });
  }
  /** Boş kareleri eşleşme olmayacak ve en az bir hamle kalacak biçimde doldurur */
  doldur() {
    const bos = []; for (let c = 0; c < this.n; c++) if (this.v[c] && !this.t[c] && (!this.e[c] || this.e[c] === PAMUK)) { bos.push(c); this.id[c] = ++this.sonId; }
    for (let i = 0; i < 400; i++) {
      for (const c of bos) this.t[c] = 0;
      for (const c of bos) { let r = 0; for (let k = 0; k < 14; k++) { r = this.renkUret(); if (!this.esi(c, r)) break; } this.t[c] = r; }
      if (!this.gruplar().length && this.hamleVar()) return;
    }
  }

  /* ---------- eşleşme ---------- */
  rk(x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0; const c = y * this.w + x, t = this.t[c]; return t <= RENK && (this.e[c] === 0 || this.e[c] === PAMUK) ? t : 0; }
  /** c karesine r rengi gelse eşleşir mi: 0 hayır; büyüdükçe daha iyi (3'lü 1, kare 2, 4'lü 3, köşe 4, 5'li 6) */
  esi(c, r) {
    const x = c % this.w, y = c / this.w | 0; let s = 1, d = 1;
    for (let i = x - 1; this.rk(i, y) === r; i--) s++; for (let i = x + 1; this.rk(i, y) === r; i++) s++;
    for (let i = y - 1; this.rk(x, i) === r; i--) d++; for (let i = y + 1; this.rk(x, i) === r; i++) d++;
    if (s >= 5 || d >= 5) return 6; if (s >= 3 && d >= 3) return 4; if (s === 4 || d === 4) return 3;
    const l = this.rk(x - 1, y) === r, g = this.rk(x + 1, y) === r, u = this.rk(x, y - 1) === r, a = this.rk(x, y + 1) === r;
    if ((l && u && this.rk(x - 1, y - 1) === r) || (g && u && this.rk(x + 1, y - 1) === r) || (l && a && this.rk(x - 1, y + 1) === r) || (g && a && this.rk(x + 1, y + 1) === r)) return 2;
    return s >= 3 || d >= 3 ? 1 : 0;
  }
  /** Tahtadaki bütün eşleşmeler: [{ kare:[...], yeni: özel taş türü|0, yer }] */
  gruplar(ilgi = null) {
    const { w, h, n } = this, yat = new Int8Array(n), dik = new Int8Array(n), kare = new Uint8Array(n); let var_ = false;
    for (let y = 0; y < h; y++) for (let x = 0; x < w;) { const r = this.rk(x, y); let i = x + 1; if (r) { while (this.rk(i, y) === r) i++; if (i - x >= 3) { var_ = true; for (let k = x; k < i; k++) yat[y * w + k] = i - x; } } x = i; }
    for (let x = 0; x < w; x++) for (let y = 0; y < h;) { const r = this.rk(x, y); let i = y + 1; if (r) { while (this.rk(x, i) === r) i++; if (i - y >= 3) { var_ = true; for (let k = y; k < i; k++) dik[k * w + x] = i - y; } } y = i; }
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) { const r = this.rk(x, y); if (r && this.rk(x + 1, y) === r && this.rk(x, y + 1) === r && this.rk(x + 1, y + 1) === r) { var_ = true; const c = y * w + x; kare[c] = kare[c + 1] = kare[c + w] = kare[c + w + 1] = 1; } }
    if (!var_) return [];
    const gor = new Uint8Array(n), o = [];
    for (let c = 0; c < n; c++) {
      if (gor[c] || !(yat[c] || dik[c] || kare[c])) continue;
      const g = [c], r = this.t[c]; gor[c] = 1; for (let i = 0; i < g.length; i++) for (const k of this.kom[g[i]]) if (!gor[k] && this.t[k] === r && (yat[k] || dik[k] || kare[k]) && Math.abs(k - g[i]) !== 0) { gor[k] = 1; g.push(k); }
      let bes = 0, kose = -1, dortY = 0, dortD = 0, kr = 0; for (const k of g) { if (yat[k] >= 5 || dik[k] >= 5) bes = 1; if (yat[k] && dik[k]) kose = k; if (yat[k] === 4) dortY = 1; if (dik[k] === 4) dortD = 1; if (kare[k]) kr = 1; }
      let yeni = bes ? DAHI : kose >= 0 ? KAZAN : dortY || dortD ? (dortY ? DIKEY : YATAY) : kr ? ARI : 0, yer = -1;
      if (yeni) { const uy = g.filter(k => this.e[k] === 0); yer = uy.find(k => ilgi && ilgi.includes(k)) ?? (yeni === KAZAN && this.e[kose] === 0 ? kose : uy[uy.length >> 1] ?? -1); if (yer < 0) yeni = 0; }
      o.push({ kare: g, renk: r, yeni, yer });
    }
    return o;
  }

  /* ---------- hamleler ---------- */
  oynar(c) { return this.v[c] && this.t[c] > 0 && this.e[c] === 0; }
  /** a ile b değişirse ne olur: 0 geçersiz */
  deger(a, b) {
    if (!this.oynar(a) || !this.oynar(b)) return 0; const x = this.t[a], y = this.t[b];
    if (ozelMi(x) || ozelMi(y)) return ozelMi(x) && ozelMi(y) ? 12 : (x === DAHI && rengiVar(y)) || (y === DAHI && rengiVar(x)) ? 9 : x === DAHI || y === DAHI ? 0 : 5;
    if (x === y) return 0; this.t[a] = y; this.t[b] = x; const s = (rengiVar(y) ? this.esi(a, y) : 0) + (rengiVar(x) ? this.esi(b, x) : 0); this.t[a] = x; this.t[b] = y; return s;
  }
  hamleler() {
    const o = []; for (let c = 0; c < this.n; c++) { if (!this.oynar(c)) continue; if (ozelMi(this.t[c])) o.push([c, c, 4]); const x = c % this.w; if (x < this.w - 1) { const d = this.deger(c, c + 1); if (d) o.push([c, c + 1, d]); } if (c + this.w < this.n) { const d = this.deger(c, c + this.w); if (d) o.push([c, c + this.w, d]); } }
    return o;
  }
  hamleVar() { for (let c = 0; c < this.n; c++) { if (!this.oynar(c)) continue; if (ozelMi(this.t[c])) return true; if (c % this.w < this.w - 1 && this.deger(c, c + 1)) return true; if (c + this.w < this.n && this.deger(c, c + this.w)) return true; } return false; }

  /** Hamleyi oynar. a === b: özel taşa dokunma. Geçersizse null döner. serbest: hamle harcamaz (maşa, süreli oyun) */
  oyna(a, b = a, { serbest = false } = {}) {
    if (this.durum) return null; const dokun = a === b, d = dokun ? (this.oynar(a) && ozelMi(this.t[a]) ? 4 : 0) : (this.kom[a].includes(b) ? this.deger(a, b) : 0); if (!d) return null;
    this.olay = []; this.zincir = 0; this.karamelVuruldu = false; if (!serbest) this.hamle--;
    if (!dokun) { this.yaz({ tur: 'degis', a, b, ia: this.id[a], ib: this.id[b] }); this.takas(a, b); }
    const x = this.t[a], y = this.t[b];
    this.dalgaBasla();
    if (dokun) this.patlat(a, 0); else if (ozelMi(x) || ozelMi(y)) this.birlesim(a, b); else this.eslesmeleriVur(this.gruplar([b, a]), b);
    this.dalgaBitir(); this.surdur(); this.turSonu(); return this.olay;
  }
  takas(a, b) { [this.t[a], this.t[b]] = [this.t[b], this.t[a]];[this.id[a], this.id[b]] = [this.id[b], this.id[a]]; }
  yaz(o) { if (this.kayit) this.olay.push(o); }

  /* ---------- dalga: zaman sıralı vuruşlar ---------- */
  dalgaBasla() { this.zincir++; this.kuyruk = []; this.vurus = []; this.ozelOlay = []; this.yeniler = []; this.damga = new Map(); this.dalgaPuan = 0; this.arilar = new Set(); }
  ekle(tik, f) { (this.kuyruk[tik] ||= []).push(f); }
  dalgaBitir() {
    for (let i = 0; i < this.kuyruk.length; i++) { const q = this.kuyruk[i]; if (q) for (let k = 0; k < q.length; k++) q[k](i); }
    const kondu = []; for (const { c, t, kareler } of this.yeniler) { if (this.t[c] || this.e[c]) continue; this.t[c] = t; this.id[c] = ++this.sonId; this.dalgaPuan += 60; kondu.push({ c, t, id: this.id[c], kareler }); }
    this.puan += this.dalgaPuan; this.yaz({ tur: 'patla', zincir: this.zincir, vurus: this.vurus, ozel: this.ozelOlay, yeni: kondu, puan: this.dalgaPuan, tik: this.kuyruk.length });
  }
  eslesmeleriVur(gr) {
    gr.forEach((g, gi) => {
      const recel = g.kare.some(c => this.j[c]);
      for (const c of g.kare) { this.vur(c, 0, 'es', 0); for (const k of this.kom[c]) if (this.e[k] && this.e[k] !== PAMUK) this.vur(k, 0, 'yan', g.renk, 'g' + gi); }
      if (recel) for (const c of g.kare) this.recelSur(c, 0);
      if (g.yeni) this.yeniler.push({ c: g.yer, t: g.yeni, kareler: g.kare });
    });
  }
  iste(tip, k = 1) { const h = this.hedef.find(q => q.tip === tip); if (h && h.kalan > 0) h.kalan = Math.max(0, h.kalan - k); }
  recelSur(c, tik) { if (!this.v[c] || this.j[c] || (this.e[c] && this.e[c] !== PAMUK)) return; this.j[c] = 1; this.iste('recel'); this.dalgaPuan += 30; this.not(tik, c, 'recel'); }
  not(tik, c, ne, x) { if (this.kayit) this.vurus.push({ k: tik, c, ne, ...x }); }
  pudra(c, tik) { if (this.p[c]) { this.p[c]--; this.dalgaPuan += 30; if (!this.p[c]) this.iste('pudra'); this.not(tik, c, 'pudra', { kalan: this.p[c] }); } }
  /** Bir kareye bir vuruş. nasil: 'es' eşleşme, 'yan' komşu eşleşme, 'oz' özel taş */
  vur(c, tik, nasil, renk = 0, imza = 'x') {
    if (!this.v[c]) return; const e = this.e[c];
    if (e) {
      const m = e === KASE ? this.ana[c] : c; if (nasil === 'yan' && (e === PAMUK || (e === KAVANOZ && this.kr[c] !== renk))) return;
      const anahtar = m + imza; if (this.damga.has(anahtar)) return; this.damga.set(anahtar, 1);
      this.hp[m]--; const kalan = this.hp[m]; this.dalgaPuan += 30; if (e === KARAMEL) this.karamelVuruldu = true;
      if (kalan <= 0) { this.dalgaPuan += 50; if (e === KASE) for (const d of [0, 1, this.w, this.w + 1]) { this.e[m + d] = 0; this.hp[m + d] = 0; } else this.e[c] = 0; this.iste(['', 'biskuvi', 'karamel', 'kase', 'kavanoz', 'pamuk'][e]); }
      this.not(tik, m, 'engel', { e, kalan, renk: this.kr[m] }); return;
    }
    const t = this.t[c];
    if (!t) { if (nasil === 'oz') this.pudra(c, tik); return; }
    if (t === YUMURTA) return;
    if (ozelMi(t)) { this.pudra(c, tik); this.patlat(c, tik); return; }
    this.t[c] = 0; this.dalgaPuan += 20 * Math.min(this.zincir, 6); this.iste('r' + t); this.not(tik, c, 'seker', { t, id: this.id[c] }); this.pudra(c, tik);
  }
  /** c'deki özel taşı çalıştırır */
  patlat(c, tik, t = this.t[c], renk = 0) { const id = this.id[c]; this.t[c] = 0; this.not(tik, c, 'ozel', { t, id }); this.dalgaPuan += 40; this.etki(c, tik, t, renk); }
  etki(c, tik, t, renk = 0) {
    const { w, h } = this, x = c % w, y = c / w | 0, im = 'o' + c + '.' + tik + t, rec = this.j[c], v = (i, k, d) => { if (i >= 0 && k >= 0 && i < w && k < h && this.v[k * w + i]) this.ekle(tik + d, q => { this.vur(k * w + i, q, 'oz', 0, im); if (rec) this.recelSur(k * w + i, q); }); };
    if (this.kayit) this.ozelOlay.push({ k: tik, c, t });
    this.pudra(c, tik);
    if (t === YATAY) for (let i = 0; i < w; i++) v(i, y, Math.abs(i - x));
    else if (t === DIKEY) for (let k = 0; k < h; k++) v(x, k, Math.abs(k - y));
    else if (t === KAZAN) this.alan(x, y, 2, v, 2);
    else if (t === ARI) { for (const k of this.kom[c]) v(k % w, k / w | 0, 1); this.uc(c, tik, 0, rec); }
    else if (t === DAHI) { const r = renk || this.cokRenk(); if (!r) return; const l = []; for (let k = 0; k < this.n; k++) if (this.t[k] === r && (!this.e[k] || this.e[k] === PAMUK)) l.push(k); l.sort((a, b) => uzak(a % w - x, (a / w | 0) - y) - uzak(b % w - x, (b / w | 0) - y)); if (this.kayit) this.ozelOlay.at(-1).kareler = l; l.forEach((k, i) => v(k % w, k / w | 0, 8 + (i >> 1))); }
  }
  /** Eşkenar dörtgen alan; r yarıçap */
  alan(x, y, r, v, bek = 1) { for (let k = -r; k <= r; k++) for (let i = -r; i <= r; i++) { const d = Math.abs(i) + Math.abs(k); if (d <= r + (r > 2 ? 1 : 0)) v(x + i, y + k, bek + d); } }
  cokRenk() { const s = new Int16Array(RENK + 1); for (let c = 0; c < this.n; c++) if (rengiVar(this.t[c]) && !this.e[c]) s[this.t[c]]++; let e = 0; const ist = new Set(this.hedef.filter(h => h.kalan && h.tip[0] === 'r' && h.tip.length === 2).map(h => +h.tip[1])); for (let r = 1; r <= RENK; r++) if (s[r] && (!e || s[r] + (ist.has(r) ? 6 : 0) > s[e] + (ist.has(e) ? 6 : 0))) e = r; return e; }
  /** Arı uçar: işe en çok yarayan kareye konar */
  uc(c, tik, yuk = 0, rec = 0) {
    const hf = this.ariHedefi(c); if (hf < 0) return; this.arilar.add(hf); if (this.kayit) this.ozelOlay.push({ k: tik + 1, c, t: 'ucus', hedef: hf, yuk });
    this.ekle(tik + 15, q => { this.arilar.delete(hf); if (yuk) { this.vur(hf, q, 'oz', 0, 'a' + c + q); this.etki(hf, q, yuk); } else { this.vur(hf, q, 'oz', 0, 'a' + c + q); if (rec) this.recelSur(hf, q); } });
  }
  ariHedefi(c) {
    const ist = {}; for (const h of this.hedef) if (h.kalan > 0) ist[h.tip] = 1; let en = 0, l = [];
    const yum = ist.yumurta ? new Set(this.sira[this.yon].filter(k => this.t[k] === YUMURTA)) : null;
    for (let k = 0; k < this.n; k++) {
      if (!this.v[k] || k === c || this.arilar.has(k)) continue; const e = this.e[k], t = this.t[k]; let d = 0;
      if (e === BISKUVI) d = ist.biskuvi ? 8 : 4; else if (e === KARAMEL) d = 9; else if (e === KASE) d = ist.kase ? 8 : 4; else if (e === KAVANOZ) d = ist.kavanoz ? 8 : 4; else if (e === PAMUK) d = ist.pamuk ? 8 : 5; else if (rengiVar(t)) d = ist['r' + t] ? 6 : 1; else continue;
      if (this.p[k] && ist.pudra) d += 5; if (ist.recel && this.j[c] && !this.j[k]) d += 6;
      if (yum && yum.size) { const x = k % this.w; for (const q of yum) if (q % this.w === x && q < k) { d += e ? 9 : 6; break; } }
      if (d > en) { en = d; l = [k]; } else if (d === en) l.push(k);
    }
    return l.length ? this.sec(l) : -1;
  }
  birlesim(a, b) {
    const x = this.t[a], y = this.t[b], w = this.w, bx = b % w, by = b / w | 0, iki = ozelMi(x) && ozelMi(y);
    const v = (im, rec) => (i, k, d) => { if (i >= 0 && k >= 0 && i < w && k < this.h && this.v[k * w + i]) this.ekle(d, q => { this.vur(k * w + i, q, 'oz', 0, im); if (rec) this.recelSur(k * w + i, q); }); };
    if (!iki) { const c = ozelMi(x) ? a : b, o = c === a ? b : a; if (this.t[c] === DAHI) return this.patlat(c, 0, DAHI, this.t[o]); return this.patlat(c, 0); }
    const ok = t => t === YATAY || t === DIKEY, rec = this.j[a] || this.j[b]; this.not(0, a, 'ozel', { t: x, id: this.id[a] }); this.not(0, b, 'ozel', { t: y, id: this.id[b] }); this.t[a] = this.t[b] = 0; this.dalgaPuan += 200; if (this.kayit) this.ozelOlay.push({ k: 0, c: b, t: 'birlesim', x, y }); this.pudra(a, 0); this.pudra(b, 0);
    if (x === DAHI && y === DAHI) { for (let c = 0; c < this.n; c++) v('dd', rec)(c % w, c / w | 0, 6 + Math.round(1.6 * uzak(c % w - bx, (c / w | 0) - by))); }
    else if (x === DAHI || y === DAHI) {
      const o = x === DAHI ? y : x, r = this.cokRenk(), l = []; for (let c = 0; c < this.n; c++) if (this.t[c] === r && !this.e[c]) l.push(c);
      const don = l.map((c, i) => { const t = ok(o) ? (this.rast() < .5 ? YATAY : DIKEY) : o; this.ekle(6 + i, q => { if (this.t[c] === r) { this.t[c] = t; this.iste('r' + r); this.not(q, c, 'donus', { t, id: this.id[c] }); } }); this.ekle(10 + l.length + i * 2, q => { if (this.t[c] === t) this.patlat(c, q); }); return c; }); if (this.kayit) this.ozelOlay.at(-1).kareler = don;
    } else if (ok(x) && ok(y)) { this.etki(b, 1, YATAY); this.etki(b, 1, DIKEY); }
    else if ((ok(x) && y === KAZAN) || (ok(y) && x === KAZAN)) { const f = v('ok', rec); for (let s = -1; s <= 1; s++) { for (let i = 0; i < w; i++) f(i, by + s, 3 + Math.abs(i - bx)); for (let k = 0; k < this.h; k++) f(bx + s, k, 3 + Math.abs(k - by)); } if (this.kayit) for (let s = -1; s <= 1; s++) { if (by + s >= 0 && by + s < this.h) this.ozelOlay.push({ k: 3, c: b + s * w, t: YATAY }); if (bx + s >= 0 && bx + s < w) this.ozelOlay.push({ k: 3, c: b + s, t: DIKEY }); } }
    else if (x === KAZAN && y === KAZAN) { this.alan(bx, by, 4, v('kk', rec), 4); if (this.kayit) this.ozelOlay.push({ k: 3, c: b, t: 'dev' }); }
    else { const yuk = x === ARI ? (y === ARI ? 0 : y) : x, f = v('ar', rec); for (const k of this.kom[b]) f(k % w, k / w | 0, 1); if (!yuk) { this.uc(b, 1, 0, rec); this.uc(b, 2, 0, rec); this.uc(b, 3, 0, rec); } else this.uc(b, 2, yuk, rec); }
  }

  /* ---------- düşme ---------- */
  dus() {
    const ust = this.ust[this.yon], cap = this.capraz[this.yon], sira = this.sira[this.yon], yol = new Map(), gecti = new Int16Array(this.n).fill(-1); let oldu = false;
    const git = (k, c, q) => { const id = this.id[k]; if (this.kayit) { let y = yol.get(id); if (!y) yol.set(id, y = { id, t: this.t[k], adim: [[q, k]] }); y.adim.push([q + 1, c]); } this.t[c] = this.t[k]; this.id[c] = id; this.t[k] = 0; this.id[k] = 0; gecti[c] = q; oldu = true; };
    const bosmu = c => !this.t[c] && !this.e[c];
    for (let q = 0; q < 90; q++) {
      let hareket = false; const beslenir = new Uint8Array(this.n);
      for (let i = sira.length - 1; i >= 0; i--) { const c = sira[i], u = ust[c]; beslenir[c] = this.e[c] ? 0 : u < 0 ? 1 : beslenir[u] || (this.t[u] && !this.e[u] ? 1 : 0); }
      for (const c of sira) {
        if (!bosmu(c)) continue; const u = ust[c];
        if (u < 0) { const t = this.yeniTas(), id = this.id[c] = ++this.sonId; this.t[c] = t; gecti[c] = q; hareket = oldu = true; if (this.kayit) yol.set(id, { id, t, yeni: 1, adim: [[q, -1 - c], [q + 1, c]] }); continue; }
        if (this.t[u] && !this.e[u]) { if (gecti[u] !== q) { git(u, c, q); hareket = true; } continue; }
        if (beslenir[u]) continue;
        for (const k of (this.rast() < .5 ? cap[c] : [...cap[c]].reverse())) if (this.t[k] && !this.e[k] && gecti[k] !== q && !this.altBos(k)) { git(k, c, q); hareket = true; break; }
      }
      if (!hareket) break;
    }
    if (oldu) this.yaz({ tur: 'dus', yol: [...yol.values()], yon: this.yon }); return oldu;
  }
  /** Bu taşın düz altı boşsa çapraza kaymasın */
  altBos(k) { const s = this.sira[this.yon], u = this.ust[this.yon]; for (const c of s) if (u[c] === k) return !this.t[c] && !this.e[c]; return false; }
  yeniTas() { if (this.kalanYumurta > 0 && this.say(c => this.t[c] === YUMURTA) < 2 && this.rast() < .06) { this.kalanYumurta--; return YUMURTA; } return this.renkUret(); }
  sepet() { let v = false; for (let c = 0; c < this.n; c++) if (this.x[c] && this.t[c] === YUMURTA) { this.yaz({ tur: 'sepet', c, id: this.id[c] }); this.t[c] = 0; this.iste('yumurta'); this.puan += 500; v = true; } return v; }

  surdur() {
    for (let i = 0; i < 60; i++) {
      this.dus(); if (this.sepet()) { continue; }
      const g = this.gruplar(); if (!g.length) break; this.dalgaBasla(); this.eslesmeleriVur(g); this.dalgaBitir();
    }
  }
  tamam() { return this.hedef.every(h => h.kalan <= 0); }
  sayHedef() { for (const h of this.hedef) { if (h.tip === 'karamel') h.kalan = this.say(c => this.e[c] === KARAMEL); else if (h.tip === 'recel') h.kalan = this.say(c => !this.j[c]); else if (h.tip === 'pudra') h.kalan = this.say(c => this.p[c] > 0); } }
  turSonu() {
    this.sayHedef(); if (this.tamam() && !this.b.puanli) { this.durum = 'kazandi'; return; }
    if (this.bant.length) { this.bantYuru(); this.surdur(); this.sayHedef(); if (this.tamam() && !this.b.puanli) { this.durum = 'kazandi'; return; } }
    if (!this.karamelVuruldu) this.karamelYayil();
    if (this.b.yercekimi) { this.yon = (this.yon + 1) % 4; this.yaz({ tur: 'yercekimi', yon: this.yon }); }
    if (this.hamle <= 0) { this.durum = this.b.puanli ? 'bitti' : 'kaybetti'; return; }
    if (!this.hamleVar()) this.karistir();
  }
  karamelYayil() {
    const l = []; for (let c = 0; c < this.n; c++) if (this.e[c] === KARAMEL) for (const k of this.kom[c]) if (!this.e[k] && rengiVar(this.t[k])) l.push([c, k]); if (!l.length) return;
    const [a, c] = this.sec(l); this.yaz({ tur: 'karamel', a, c, id: this.id[c] }); this.t[c] = 0; this.e[c] = KARAMEL; this.hp[c] = 1; this.sayHedef();
  }
  bantYuru() {
    const yol = []; for (const b of this.bant) { if (b.some(c => this.e[c])) continue; const s = b.map(c => [this.t[c], this.id[c]]); b.forEach((c, i) => { const k = (i + b.length - 1) % b.length;[this.t[c], this.id[c]] = s[k]; if (s[k][0]) yol.push([s[k][1], b[k], c]); }); }
    if (yol.length) { this.zincir = 0; this.yaz({ tur: 'bant', yol }); }
  }
  /** Hamle kalmayınca ya da çırpıcıyla: şekerler yer değiştirir */
  karistir() {
    const yer = []; for (let c = 0; c < this.n; c++) if (this.oynar(c) && rengiVar(this.t[c])) yer.push(c); const tas = yer.map(c => [this.t[c], this.id[c]]); let ok = false;
    for (let i = 0; i < 200 && !ok; i++) {
      for (let k = tas.length - 1; k > 0; k--) { const q = Math.floor(this.rast() * (k + 1));[tas[k], tas[q]] = [tas[q], tas[k]]; }
      yer.forEach((c, k) => { [this.t[c], this.id[c]] = tas[k]; }); ok = !this.gruplar().length && this.hamleVar(); if (i > 60) tas.forEach(q => { if (this.rast() < .4) q[0] = this.renkUret(); });
    }
    if (!ok && yer.length) this.t[yer[yer.length >> 1]] = KAZAN; // çok dar tahtada son çare
    this.yaz({ tur: 'karistir', yer: yer.map(c => [this.id[c], c, this.t[c]]) });
  }

  /* ---------- yardımcı aletler ---------- */
  arac(tip, a, b) {
    if (this.durum) return null; this.olay = []; this.zincir = 0; this.karamelVuruldu = true;
    if (tip === 'cirpici') { this.karistir(); }
    else if (tip === 'masa') { if (!this.oynar(a) || !this.oynar(b) || !this.kom[a].includes(b) || a === b) return null; this.yaz({ tur: 'degis', a, b, ia: this.id[a], ib: this.id[b] }); this.takas(a, b); if (ozelMi(this.t[a]) || ozelMi(this.t[b])) { if (this.deger(a, b)) { this.dalgaBasla(); this.birlesim(a, b); this.dalgaBitir(); } } this.surdur(); }
    else if (tip === 'kasik') { if (!this.v[a] || this.t[a] === YUMURTA || (!this.t[a] && !this.e[a])) return null; this.dalgaBasla(); this.vur(a, 0, 'oz', 0, 'kasik'); this.dalgaBitir(); this.surdur(); }
    else return null;
    this.sayHedef(); if (this.tamam() && !this.b.puanli) this.durum = 'kazandi'; else if (!this.hamleVar()) this.karistir(); return this.olay;
  }
  /** Bölüm bitince kalan hamleler özel taşa dönüşür ve hepsi patlar */
  solen() {
    this.olay = []; const tur = [YATAY, DIKEY, KAZAN]; let n = Math.min(this.hamle, 14); this.puan += Math.max(0, this.hamle - n) * 300; this.hamle = 0; this.hedef = [];
    for (let tt = 0; tt < 12; tt++) {
      const l = []; for (let c = 0; c < this.n; c++) if (this.oynar(c) && rengiVar(this.t[c])) l.push(c); this.dalgaBasla(); this.zincir = 1; let q = 0;
      for (; n > 0 && l.length; n--) { const c = l.splice(Math.floor(this.rast() * l.length), 1)[0], t = this.sec(tur), k = q; this.ekle(k, z => { if (rengiVar(this.t[c])) { this.t[c] = t; this.dalgaPuan += 300; this.not(z, c, 'donus', { t, id: this.id[c] }); } }); q += 3; }
      const oz = []; for (let c = 0; c < this.n; c++) if (ozelMi(this.t[c])) oz.push(c); if (!q && !oz.length) break;
      this.ekle(q + 4, z => { let i = 0; for (let c = 0; c < this.n; c++) if (ozelMi(this.t[c]) && this.oynar(c)) this.ekle(z + 1 + (i++) * 3, y => { if (ozelMi(this.t[c])) this.patlat(c, y); }); });
      this.dalgaBitir(); const kr = this.zincir; this.surdur(); this.zincir = kr;
    }
    return this.olay;
  }
}

/** Bir hamlenin işe yararlığı: hedefe ilerleme + özel taş + puan. Bilgisayar oyuncu ve ipucu kullanır */
export function hamleDegeri(m, [a, b, d]) {
  const k = m.kopya(), once = m.hedef.map(h => h.kalan); k.tohum ^= 0x5bd1e995; /* gelecek taşları bilmesin */ k.oyna(a, b); if (k.durum === 'kazandi') return 1e6; let s = d * 4 + (k.puan - m.puan) / 60;
  k.hedef.forEach((h, i) => { const ag = { biskuvi: 26, karamel: 34, kase: 60, kavanoz: 40, pamuk: 30, pudra: 24, recel: 14, yumurta: 200 }[h.tip] || 9; s += (once[i] - h.kalan) * ag; });
  for (let c = 0; c < m.n; c++) { if (m.hp[c] > k.hp[c]) s += 14; if (m.p[c] > k.p[c]) s += 10; }
  if (m.hedef.some(h => h.tip === 'yumurta' && h.kalan)) for (let c = 0; c < m.n; c++) { if (k.t[c] === YUMURTA) s += (c / m.w | 0) * 9; if (m.t[c] === YUMURTA) s -= (c / m.w | 0) * 9; }
  let oz = 0; for (let c = 0; c < m.n; c++) { if (ozelMi(k.t[c])) oz++; if (ozelMi(m.t[c])) oz--; } return s + oz * 16;
}
export function enIyiHamle(m, r = Math.random, gurultu = 0) {
  const l = m.hamleler(); if (!l.length) return null; let en = null, ep = -1e9; for (const h of l) { const p = hamleDegeri(m, h) * (1 - gurultu * r()); if (p > ep) { ep = p; en = h; } } return en;
}
