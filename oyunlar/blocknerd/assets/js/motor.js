// BlockNerd'in kuralları: 8x8 tahta, üçlü tepsi, dolan sıra ve sütun kırılır. Ekrana dokunmaz; testler ve bilgisayar oyuncu da bunu kullanır.
// Tahta ayrıca iki 32 bitlik sayı (alt: 0-3. satır, üst: 4-7. satır) olarak tutulur; arama bu sayılarla yapılır.
export const N = 8, KARE = 64;
export const rastgele = t => { let s = t >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }; };
export const tohumla = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/* ---------- parçalar ---------- */
// ad: [şekil, sıklık, zorluk]  Zorluk büyüdükçe parça geç bölümlerde daha sık gelir.
const S = { nokta: ['1', 2, 0], ikiY: ['11', 5, 0], ikiD: ['1/1', 5, 0], ucY: ['111', 8, 0], ucD: ['1/1/1', 8, 0], dortY: ['1111', 7, 1], dortD: ['1/1/1/1', 7, 1], besY: ['11111', 4, 2], besD: ['1/1/1/1/1', 4, 2], kare: ['11/11', 9, 0], altiY: ['111/111', 5, 1], altiD: ['11/11/11', 5, 1], dokuz: ['111/111/111', 4, 3],
  kose1: ['11/10', 4, 0], kose2: ['11/01', 4, 0], kose3: ['10/11', 4, 0], kose4: ['01/11', 4, 0], l1: ['10/10/11', 3, 1], l2: ['111/100', 3, 1], l3: ['11/01/01', 3, 1], l4: ['001/111', 3, 1], j1: ['01/01/11', 3, 1], j2: ['100/111', 3, 1], j3: ['11/10/10', 3, 1], j4: ['111/001', 3, 1], t1: ['111/010', 3, 1], t2: ['010/111', 3, 1], t3: ['10/11/10', 3, 1], t4: ['01/11/01', 3, 1], s1: ['011/110', 2.5, 2], s2: ['10/11/01', 2.5, 2], z1: ['110/011', 2.5, 2], z2: ['01/11/10', 2.5, 2], b1: ['111/100/100', 2.5, 2], b2: ['111/001/001', 2.5, 2], b3: ['100/100/111', 2.5, 2], b4: ['001/001/111', 2.5, 2], c1: ['10/01', 1, 2], c2: ['01/10', 1, 2], c3: ['100/010/001', .8, 3], c4: ['001/010/100', .8, 3] };
export const PARCA = Object.entries(S).map(([ad, [s, sik, zor]], no) => { const l = s.split('/'), k = []; l.forEach((q, y) => [...q].forEach((c, x) => c === '1' && k.push([x, y]))); return { no, ad, w: l[0].length, h: l.length, k, sik, zor }; });
export const PNO = Object.fromEntries(PARCA.map(p => [p.ad, p.no]));
const bit = i => i < 32 ? [1 << i >>> 0, 0] : [0, 1 << i - 32 >>> 0];
/** Her parçanın tahtadaki her yeri: [x, y, alt, üst] */
export const YERLER = PARCA.map(p => { const o = []; for (let y = 0; y + p.h <= N; y++) for (let x = 0; x + p.w <= N; x++) { let a = 0, u = 0; for (const [i, j] of p.k) { const [q, w] = bit((y + j) * N + x + i); a |= q; u |= w; } o.push([x, y, a >>> 0, u >>> 0]); } return o; });
/** Saat yönünde çevrilmiş parçanın numarası */
export const DONUK = PARCA.map(p => { const k = p.k.map(([x, y]) => [p.h - 1 - y, x]), i = q => q.map(a => a.join()).sort().join(' '), z = i(k); return PARCA.findIndex(q => q.w === p.h && q.h === p.w && i(q.k) === z); });
export const SATIR = [], SUTUN = []; for (let i = 0; i < N; i++) { SATIR.push(i < 4 ? [255 << i * 8 >>> 0, 0] : [0, 255 << (i - 4) * 8 >>> 0]); const c = 0x01010101 << i >>> 0; SUTUN.push([c, c]); } const CZ = Uint32Array.from([...SATIR, ...SUTUN].flat()), YM = YERLER.map(l => Uint32Array.from(l.flatMap(y => [y[2], y[3]])));
export const say = v => { v -= v >>> 1 & 0x55555555; v = (v & 0x33333333) + (v >>> 2 & 0x33333333); return Math.imul(v + (v >>> 4) & 0x0f0f0f0f, 0x01010101) >>> 24; };

/* ---------- arama tahtası ---------- */
/** t: { a, u: dolu · sa, su: kırılmaz (taş, boşluk) · ka, ku: kapalı kapı · h2a.. h3u: iki ve üç vuruşluk } */
export function sade(kare, yok) { const t = { a: 0, u: 0, sa: 0, su: 0, ka: 0, ku: 0, h2a: 0, h2u: 0, h3a: 0, h3u: 0 }; for (let i = 0; i < KARE; i++) { const [p, q] = bit(i), c = kare[i]; if (yok?.[i]) { t.a |= p; t.u |= q; t.sa |= p; t.su |= q; continue; } if (!c) continue; t.a |= p; t.u |= q; if (c.tas) { t.sa |= p; t.su |= q; } if (c.kapi) { t.ka |= p; t.ku |= q; } if (c.h > 1) { t.h2a |= p; t.h2u |= q; } if (c.h > 2) { t.h3a |= p; t.h3u |= q; } } return t; }
/** Parça konmuş tahtada kırılan çizgiler: yeni tahta ve [kırılan alt, üst, çizgi sayısı] */
export function koy(t, pa, pu) {
  const a = (t.a | pa) >>> 0, u = (t.u | pu) >>> 0; let ca = 0, cu = 0, n = 0; for (let i = 0; i < 32; i += 2) { const x = CZ[i], y = CZ[i + 1]; if ((a & x) >>> 0 === x && (u & y) >>> 0 === y && !(t.ka & x) && !(t.ku & y) && ((x & ~t.sa) || (y & ~t.su))) { ca |= x; cu |= y; n++; } }
  if (!n) return { a, u, sa: t.sa, su: t.su, ka: t.ka, ku: t.ku, h2a: t.h2a, h2u: t.h2u, h3a: t.h3a, h3u: t.h3u, ca: 0, cu: 0, n: 0 };
  return { a: (a & ~(ca & ~t.sa & ~t.h2a)) >>> 0, u: (u & ~(cu & ~t.su & ~t.h2u)) >>> 0, sa: t.sa, su: t.su, ka: t.ka, ku: t.ku, h2a: t.h2a & ~ca | t.h3a & ca, h2u: t.h2u & ~cu | t.h3u & cu, h3a: t.h3a & ~ca, h3u: t.h3u & ~cu, ca: ca >>> 0, cu: cu >>> 0, n };
}
export const sigar = (t, no) => { const y = YM[no]; for (let i = 0; i < y.length; i += 2) if (!(t.a & y[i]) && !(t.u & y[i + 1])) return true; return false; };
const SOL = 0x7f7f7f7f;
/** Tahta ne kadar rahat? Büyük değer iyidir */
export function rahat(t) {
  const a = t.a, u = t.u; let p = -say(a) - say(u); const yan = say((a ^ a >>> 1) & SOL) + say((u ^ u >>> 1) & SOL), dik = say((a ^ (a >>> 8 | u << 24)) >>> 0) + say((u ^ u >>> 8) & 0xffffff); p -= (yan + dik) * .62;
  for (let b = 0; b < 4; b++) { const y = YM[BUYUK[b][0]], k = BUYUK[b][1]; let n = 0; for (let i = 0; i < y.length; i += 2) if (!(a & y[i]) && !(u & y[i + 1])) { if (++n > 3) break; } p += n ? k * (.6 + .16 * n) : -k * 1.4; } return p;
}
const BUYUK = [[PNO.dokuz, 5.5], [PNO.besY, 3.4], [PNO.besD, 3.4], [PNO.kare, 4]];
const enIyi = (l, n) => { if (l.length <= n) return l.sort((a, b) => b.s - a.s); const o = []; for (const e of l) { if (o.length < n || e.s > o[o.length - 1].s) { let i = o.length; while (i && o[i - 1].s < e.s) i--; o.splice(i, 0, e); if (o.length > n) o.pop(); } } return o; };
const SIRA = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
/** Üç parça bir sırayla sığıyor mu? (ilk bulduğunda durur) */
export function hepsiSigar(t, l) { const gor = new Set(), dene = (q, kal) => { if (!kal.length) return true; const an = q.a + ':' + q.u + ':' + kal.join(); if (gor.has(an)) return false; gor.add(an); if (gor.size > 2600) return false; for (let i = 0; i < kal.length; i++) { if (i && kal.indexOf(kal[i]) < i) continue; const y = kal.filter((_, j) => j !== i); const p = YM[kal[i]]; for (let j = 0; j < p.length; j += 2) if (!(q.a & p[j]) && !(q.u & p[j + 1]) && dene(koy(q, p[j], p[j + 1]), y)) return true; } return false; }; return dene(t, [...l].sort((a, b) => PARCA[b].k.length - PARCA[a].k.length)); }
/** Tepsi için en iyi dizilişi arar. deger(eski, yeni) hedefe katkıyı verir. Döner: { p: puan, d: [[tepsi sırası, x, y], ...] } */
export function ara(t, tepsi, { en = 8, deger = null, gur = 0, r = Math.random } = {}) {
  const var_ = tepsi.map((p, i) => [p, i]).filter(q => q[0] != null), dizi = var_.length === 3 ? SIRA : var_.length === 2 ? [[0, 1], [1, 0]] : var_.length ? [[0]] : []; let iyi = null; const gorulen = new Set();
  for (const s of dizi) { const im = s.map(i => var_[i][0]).join(); if (gorulen.has(im)) continue; gorulen.add(im); let l = [{ t, p: 0, d: [] }]; for (const i of s) { const [no, sr] = var_[i], y = []; const Y = YERLER[no], m = YM[no]; for (const e of l) for (let j = 0; j < Y.length; j++) { const pa = m[j * 2], pu = m[j * 2 + 1]; if (e.t.a & pa || e.t.u & pu) continue; const k = koy(e.t, pa, pu), g = e.p + (k.n ? k.n * 5.5 + (k.n - 1) * 4 : 0) + (deger ? deger(e.t, k) : 0); y.push({ t: k, p: g, s: g + rahat(k) + (gur ? r() * gur : 0), e, j }); } if (!y.length) { for (const e of l) if (e.d.length && (!iyi || e.d.length > iyi.d.length)) iyi = { p: -1e4 + e.d.length * 100 + rahat(e.t), d: e.d }; l = []; break; } l = enIyi(y, en); for (const e of l) e.d = [...e.e.d, [sr, Y[e.j][0], Y[e.j][1]]]; } if (l.length && (!iyi || iyi.d.length < l[0].d.length || l[0].s > iyi.p)) iyi = { p: l[0].s, d: l[0].d, t: l[0].t }; }
  return iyi;
}

/* ---------- parça üreteci ---------- */
/** Tepsi üretir. zor 0: yardımsever, 1: acımasız. Hep oynanabilir bir üçlü arar. */
export function tepsiUret(t, r, zor = .3, { buyuk = 1 } = {}) {
  const ag = PARCA.map(p => p.sik * (p.zor === 0 ? 1.25 - zor * .6 : p.zor === 1 ? 1 : p.zor === 2 ? .35 + zor * .95 : (.25 + zor * .9) * buyuk)), top = ag.reduce((a, b) => a + b), cek = () => { let k = r() * top; for (let i = 0; i < ag.length; i++) if ((k -= ag[i]) <= 0) return i; return 0; };
  const dolu = (say(t.a) + say(t.u)) / 64, aday = []; const kac = zor < .35 ? 7 : zor < .7 ? 5 : 4; for (let i = 0; i < 46 && aday.length < kac; i++) { let l = [cek(), cek(), cek()]; if (l[0] === l[1] && l[1] === l[2]) continue; if (i > 24 || dolu > .62) l = l.map(p => PARCA[p].k.length > 5 && r() < .6 ? cek() : p); if (hepsiSigar(t, l)) aday.push(l); }
  if (!aday.length) { const k = [PNO.nokta, PNO.ikiY, PNO.ikiD, PNO.ucY, PNO.ucD, PNO.kose1, PNO.kose4, PNO.kare].filter(p => sigar(t, p)); return k.length ? [0, 1, 2].map(() => k[Math.floor(r() * k.length)]) : [cek(), cek(), cek()]; }
  const p = aday.map(l => { const s = ara(t, l, { en: 3 }); return [l, s ? s.p : -999]; }).sort((a, b) => b[1] - a[1]); const i = zor < .5 ? Math.floor(r() ** (1 + (0.5 - zor) * 5) * p.length) : Math.floor((1 - r() ** (1 + (zor - .5) * 3)) * p.length); return p[Math.min(p.length - 1, i)][0];
}

/* ---------- oyun ---------- */
export const GUC = ['cekic', 'dondur', 'yenile'], RENK_SAY = 7;
let kimlik = 1; const hucre = (r, o) => ({ id: kimlik++, r, h: 1, ...o });
/** Bölüm haritasını kareye çevirir. Resimdeki harf renktir, ek haritasındaki harf özelliktir. */
const RH = 'roygbpw', SAKLA = ['mod', 'puan', 'hamle', 'tepsiNo', 'kombo', 'komboH', 'enKombo', 'cizgi', 'coklu', 'temiz', 'devam', 'tepsi', 'guc', 'ist'];
export const EK = { '#': c => ({ ...c, tas: 1, p: 0 }), 2: c => ({ ...c, h: 2 }), 3: c => ({ ...c, h: 3, sandik: 1 }), '*': c => ({ ...c, g: 0 }), o: c => ({ ...c, g: 1 }), '+': c => ({ ...c, g: 2 }), v: c => ({ ...c, sar: 1, p: 0 }), h: c => ({ ...c, hed: 1 }), '^': c => ({ ...c, g: c.g ?? 0, yol: 'y' }), '>': c => ({ ...c, g: c.g ?? 0, yol: 'x', yon: 1 }) };
export class Oyun {
  /** o: { tohum, mod: 'sonsuz'|'bolum'|'gun', b: bölüm, dizi: hazır tepsiler, guc: {cekic, dondur, yenile}, zor } */
  constructor(o = {}) {
    Object.assign(this, { mod: o.mod || 'sonsuz', b: o.b || null, dizi: o.dizi || null, guc: { cekic: 0, dondur: 0, yenile: 0, ...o.guc }, zor: o.zor ?? o.b?.zor ?? null }); this.r = rastgele(o.tohum ?? 1); this.kare = new Array(KARE).fill(null); this.yok = new Array(KARE).fill(0);
    this.puan = 0; this.hamle = 0; this.tepsiNo = 0; this.kombo = 0; this.komboH = 0; this.enKombo = 0; this.cizgi = 0; this.coklu = 0; this.temiz = 0; this.gem = [0, 0, 0]; this.gemUr = [0, 0, 0]; this.bitti = null; this.devam = 0; this.sarBek = 0; this.ist = { kare: 0, enCizgi: 0, renkli: 0, bomba: 0, buz: 0, sandik: 0, hediye: 0, guc: 0 };
    if (o.b) this.kur(o.b); else if (o.dolu) this.serp(o.dolu); this.hedefKur(); this.tepsi = [null, null, null]; this.tepsiDoldur();
  }
  serp(n) { for (let i = 0; i < n; i++) { const k = Math.floor(this.r() * KARE); this.kare[k] = hucre(Math.floor(this.r() * 6)); } }
  kur(b) {
    const R = b.resim.split('/'), E = (b.ek || '').split('/'); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, c = R[y][x], e = E[y]?.[x] || '.'; if (e === 'x') { this.yok[i] = 1; continue; } if (e === 'k') { this.kare[i] = hucre(6, { kapi: 1 }); continue; } if (c === '.' && (e === '.' || e === ' ')) continue; let q = hucre(c === '.' ? (e === 'v' ? 3 : Math.floor(this.r() * 6)) : RH.indexOf(c), { p: c === '.' ? 0 : 1 }); if (e >= '4' && e <= '9') q.b = +e * 2; else if (EK[e]) q = EK[e](q); if (e === '>') q.yon = x < 4 ? 1 : -1; if (q.g != null) q.g = b.gem ? q.g : 0; this.kare[i] = q; }
  }
  hedefKur() { const h = this.b?.hedef || {}; this.hedef = {}; if (h.resim) this.hedef.resim = this.kare.filter(c => c?.p).length; if (h.gem) this.hedef.gem = [...h.gem]; if (h.puan) this.hedef.puan = h.puan; if (h.sar) this.hedef.sar = 1; if (h.coklu) this.hedef.coklu = h.coklu; if (h.kombo) this.hedef.kombo = h.kombo; if (h.sandik) this.hedef.sandik = this.kare.filter(c => c?.sandik).length; }
  /** Hedeflerin durumu: [{ tur, var, tam, no? }] */
  durum() { const h = this.hedef, o = []; if (h.resim) o.push({ tur: 'resim', tam: h.resim, var: h.resim - this.kare.filter(c => c?.p).length }); if (h.gem) h.gem.forEach((n, i) => n && o.push({ tur: 'gem', no: i, tam: n, var: Math.min(n, this.gem[i]) })); if (h.sandik) o.push({ tur: 'sandik', tam: h.sandik, var: h.sandik - this.kare.filter(c => c?.sandik).length }); if (h.sar) { const k = this.kare.filter(c => c?.sar).length; this.sarTam = Math.max(this.sarTam || 0, k); o.push({ tur: 'sar', tam: this.sarTam, var: this.sarTam - k }); } if (h.coklu) o.push({ tur: 'coklu', tam: h.coklu, var: Math.min(h.coklu, this.coklu) }); if (h.kombo) o.push({ tur: 'kombo', tam: h.kombo, var: Math.min(h.kombo, this.enKombo) }); if (h.puan) o.push({ tur: 'puan', tam: h.puan, var: Math.min(h.puan, this.puan) }); return o; }
  oldu() { const d = this.durum(); return d.length > 0 && d.every(q => q.var >= q.tam); }
  get kalan() { return this.b?.hamle ? Math.max(0, this.b.hamle + (this.ekHamle || 0) - this.hamle) : null; }
  zorluk() { if (this.zor != null) return this.zor; return Math.min(.86, .12 + this.tepsiNo * .011); }
  tepsiDoldur() {
    const t = sade(this.kare, this.yok), l = this.dizi ? this.dizi[this.tepsiNo % this.dizi.length] : tepsiUret(t, this.r, this.zorluk(), { buyuk: this.b?.buyuk ?? 1 }); this.tepsiNo++; const gorunen = [];
    this.tepsi = l.map(no => { let c; do c = Math.floor(this.r() * 6); while (gorunen.includes(c)); gorunen.push(c); const p = { no, r: c, g: {} }; this.gemKoy(p); return p; });
  }
  /** Toplanacak taş eksikse parçaların üstünde gelir */
  gemKoy(p) { const h = this.hedef?.gem; if (!h) return; const k = PARCA[p.no].k; h.forEach((n, i) => { const tahtada = this.kare.filter(c => c?.g === i).length + (this.tepsi || []).reduce((a, q) => a + (q ? Object.values(q.g).filter(v => v === i).length : 0), 0), eksik = n - this.gem[i] - tahtada; if (eksik > 0 && this.r() < .46) { const j = Math.floor(this.r() * k.length); if (p.g[j] == null) p.g[j] = i; } }); }
  uyar(i, x, y) { const p = this.tepsi[i]; if (!p || this.bitti) return false; const q = PARCA[p.no]; if (x < 0 || y < 0 || x + q.w > N || y + q.h > N) return false; return q.k.every(([a, b]) => { const j = (y + b) * N + x + a; return !this.kare[j] && !this.yok[j]; }); }
  /** Bu hamleyle kırılacak çizgiler: [{ tur: 'x'|'y', no }] */
  onizle(i, x, y) { const p = PARCA[this.tepsi[i].no], ek = new Set(p.k.map(([a, b]) => (y + b) * N + x + a)); return this.dolular(j => ek.has(j)); }
  dolular(ek = () => false) { const o = []; for (const tur of ['y', 'x']) for (let n = 0; n < N; n++) { let tam = true, kir = false; for (let k = 0; k < N && tam; k++) { const j = tur === 'y' ? n * N + k : k * N + n, c = this.kare[j]; if (this.yok[j]) continue; if (c?.kapi || !c && !ek(j)) tam = false; else if (!c?.tas) kir = true; } if (tam && kir) o.push({ tur, no: n }); } return o; }
  sigarMi(i) { const p = this.tepsi[i]; return p ? sigar(sade(this.kare, this.yok), p.no) : false; }
  sikisti() { const t = sade(this.kare, this.yok); return !this.tepsi.some(p => p && sigar(t, p.no)); }
  /** Parçayı koyar. Döner: olan biten (çizim bunu oynatır) */
  oyna(i, x, y) {
    if (!this.uyar(i, x, y)) return null; const p = this.tepsi[i], q = PARCA[p.no], o = { tur: 'koy', i, x, y, no: p.no, r: p.r, yeni: [], cizgi: [], sil: [], catla: [], topla: [], puan: 0, kombo: 0 }; this.tepsi[i] = null; this.hamle++; this.ist.kare += q.k.length;
    q.k.forEach(([a, b], k) => { const j = (y + b) * N + x + a; this.kare[j] = hucre(p.r, p.g[k] != null ? { g: p.g[k] } : null); o.yeni.push(j); }); o.puan += q.k.length; this.kir(o, this.dolular(), true); this.sonra(o); return o;
  }
  kir(o, l, hamle = false) {
    o.cizgi = l; if (l.length) {
      const k = new Set(); for (const c of l) for (let a = 0; a < N; a++) k.add(c.tur === 'y' ? c.no * N + a : a * N + c.no); for (const c of l) { const h = []; for (let a = 0; a < N; a++) { const q = this.kare[c.tur === 'y' ? c.no * N + a : a * N + c.no]; if (q && !q.tas) h.push(q.r); } if (h.length > 4 && h.every(r => r === h[0])) { o.renkli = (o.renkli || 0) + 1; this.ist.renkli++; } }
      this.vur(o, k); const n = l.length; this.cizgi += n; this.ist.enCizgi = Math.max(this.ist.enCizgi, n); if (n > 1) this.coklu++; if (hamle) { this.kombo++; this.komboH = 3; this.enKombo = Math.max(this.enKombo, this.kombo); } o.kombo = this.kombo; let ek = 10 * n * (n + 1) / 2 * Math.max(1, Math.min(12, this.kombo)); if (o.renkli) ek += 60 * o.renkli; o.puan += ek; if (!this.kare.some(c => c && !c.tas && !c.kapi)) { o.temiz = true; this.temiz++; o.puan += 300; }
    } else if (hamle && this.kombo && --this.komboH <= 0) { this.kombo = 0; o.komboBitti = true; }
  }
  /** Verilen kareleri bir kez vurur */
  vur(o, k) { const sira = [...k]; for (let s = 0; s < sira.length; s++) { const j = sira[s], c = this.kare[j]; if (!c || c.tas || c.kapi) continue; if (c.h > 1) { c.h--; c.cat = 1; o.catla.push(j); this.ist.buz++; continue; } if (c.g != null) { this.gem[c.g]++; o.topla.push([j, c.g]); } if (c.b) { this.ist.bomba++; o.sondu = (o.sondu || 0) + 1; } if (c.sandik) this.ist.sandik++; if (c.sar) o.budandi = true; o.sil.push([j, c]); this.kare[j] = null; if (c.hed) { this.ist.hediye++; (o.hediye ||= []).push(j); const x = j % N, y = j / N | 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = x + a, Y = y + b, w = Y * N + X; if (X >= 0 && Y >= 0 && X < N && Y < N && !sira.includes(w)) sira.push(w); } } } }
  /** Hamleden sonra olanlar: kapılar, bombalar, sarmaşık, uçanlar, yeni tepsi, sonuç */
  sonra(o) {
    this.puan += o.puan; const kapi = this.b?.kapi; if (kapi && !this.kapiAcik && this.cizgi >= kapi) { this.kapiAcik = true; o.kapi = []; this.kare.forEach((c, j) => { if (c?.kapi) { this.kare[j] = null; o.kapi.push(j); } }); }
    if (!this.oldu()) { this.kare.forEach((c, j) => { if (c?.b && o.tur === 'koy' && !o.yeni.includes(j)) { c.b--; if (c.b <= 0) (o.patla ||= []).push(j); } }); if (o.patla) { this.bitti = 'bomba'; o.bitti = 'bomba'; return; } }
    if (this.kare.some(c => c?.sar) && o.tur === 'koy') { if (o.budandi) this.sarBek = 0; else if (++this.sarBek >= (this.b?.sarHiz || 3)) { this.sarBek = 0; const l = []; this.kare.forEach((c, j) => { if (!c?.sar) return; const x = j % N, y = j / N | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, w = Y * N + X; if (X >= 0 && Y >= 0 && X < N && Y < N && !this.kare[w] && !this.yok[w]) l.push([j, w]); } }); if (l.length) { const [d, w] = l[Math.floor(this.r() * l.length)]; this.kare[w] = hucre(3, { sar: 1 }); o.sar = [d, w]; } } }
    if (this.tepsi.every(p => !p)) { if (!this.oldu()) this.uc(o); this.tepsiDoldur(); o.tepsi = true; }
    if (this.b && this.oldu()) { this.bitti = 'kazandi'; o.bitti = 'kazandi'; return; } if (this.b?.hamle && this.kalan <= 0) { this.bitti = 'hamle'; o.bitti = 'hamle'; return; } if (this.sikisti()) { o.sikisti = true; if (!this.gucVar()) { this.bitti = 'sikisti'; o.bitti = 'sikisti'; } }
  }
  /** Kabarcık yukarı, uçurtma yana: önü boşsa bir kare gider */
  uc(o) { const l = []; for (let j = 0; j < KARE; j++) { const c = this.kare[j]; if (c?.yol === 'y' && j >= N && !this.kare[j - N] && !this.yok[j - N]) { this.kare[j - N] = c; this.kare[j] = null; l.push([j, j - N]); } } for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const j = y * N + x, c = this.kare[j]; if (c?.yol !== 'x' || c.gt === this.tepsiNo) continue; c.gt = this.tepsiNo; let q = x + c.yon; if (q < 0 || q >= N || this.kare[y * N + q] || this.yok[y * N + q]) { c.yon *= -1; q = x + c.yon; } if (q < 0 || q >= N || this.kare[y * N + q] || this.yok[y * N + q]) continue; this.kare[y * N + q] = c; this.kare[j] = null; l.push([j, y * N + q]); } if (l.length) { o.uc = l; const d = this.dolular(); if (d.length) { const e = { sil: [], catla: [], topla: [], puan: 0 }; this.kir(e, d); this.puan += e.puan; o.ek = e; } } }
  gucVar() { if (this.mod === 'gun') return false; if (this.guc.cekic || this.guc.yenile) return true; if (this.guc.dondur) { const t = sade(this.kare, this.yok); return this.tepsi.some(p => { if (!p) return false; let n = p.no; for (let i = 0; i < 3; i++) { n = DONUK[n]; if (n < 0) return false; if (sigar(t, n)) return true; } return false; }); } return false; }
  sonrasi(o) { if (this.sikisti() && !this.gucVar() && !this.bitti) { this.bitti = 'sikisti'; o.bitti = 'sikisti'; } else o.sikisti = this.sikisti(); return o; }
  /** Çekiç: seçilen kareyi ve dört komşusunu kırar */
  cekic(j) { if (!this.guc.cekic || this.bitti) return null; const c = this.kare[j]; if (!c || c.kapi) return null; this.guc.cekic--; this.ist.guc++; const o = { tur: 'cekic', j, sil: [], catla: [], topla: [], cizgi: [], puan: 0 }, x = j % N, y = j / N | 0, k = [j]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < N && Y < N) k.push(Y * N + X); } if (c.tas) { o.sil.push([j, c]); this.kare[j] = null; } this.vur(o, k); o.puan = o.sil.length * 2; this.puan += o.puan; if (this.b && this.oldu()) { this.bitti = 'kazandi'; o.bitti = 'kazandi'; } return this.sonrasi(o); }
  dondur(i) { const p = this.tepsi[i]; if (!p || !this.guc.dondur || this.bitti || DONUK[p.no] < 0) return null; if (DONUK[p.no] === p.no) return null; this.guc.dondur--; this.ist.guc++; const e = PARCA[p.no], y = DONUK[p.no], g = {}; for (const k in p.g) { const [a, b] = e.k[k], X = e.h - 1 - b, Y = a; g[PARCA[y].k.findIndex(q => q[0] === X && q[1] === Y)] = p.g[k]; } p.no = y; p.g = g; return this.sonrasi({ tur: 'dondur', i }); }
  yenile() { if (!this.guc.yenile || this.bitti) return null; this.guc.yenile--; this.ist.guc++; const eski = this.zor; this.zor = Math.min(.1, eski ?? .1); this.tepsi = [null, null, null]; this.tepsiDoldur(); this.zor = eski; return this.sonrasi({ tur: 'yenile', tepsi: true }); }
  /** Yarım kalan sonsuz oyunu saklanacak düz nesneye çevirir; Oyun.oku geri açar */
  yaz() { const o = {}; for (const k of SAKLA) o[k] = this[k]; o.kare = this.kare.map(c => { if (!c) return 0; const { id, ...q } = c; return q; }); o.tepsi = this.tepsi.map(p => p && { ...p, g: { ...p.g } }); o.guc = { ...this.guc }; o.ist = { ...this.ist }; return o; }
  static oku(k, tohum) { const o = new Oyun({ tohum, mod: k.mod }); for (const a of SAKLA) if (k[a] !== undefined) o[a] = k[a]; o.kare = k.kare.map(c => c ? { ...c, id: kimlik++ } : null); o.bitti = null; return o; }
  /** Kaybedince bir kez: orta alanı açar, hamle ekler, yeni tepsi verir */
  devamEt() {
    this.bitti = null;
    this.devam++;
    const o = { tur: 'devam', sil: [], catla: [], topla: [], cizgi: [], puan: 0 };
    this.kare.forEach((c, j) => {
      if (c?.b) c.b += 8;
      const x = j % N, y = j / N | 0;
      if (c && !c.tas && !c.kapi && x > 1 && x < 6 && y > 1 && y < 6 && c.g == null && !c.sandik && !c.p) {
        o.sil.push([j, c]);
        this.kare[j] = null;
      }
    });
    if (o.sil.length < 8) {
      const adaylar = this.kare.map((c, j) => [c, j]).filter(([c]) =>
        c && !c.tas && !c.kapi && c.g == null && !c.sandik && !c.b);
      const adet = Math.min(adaylar.length, 12 - o.sil.length);
      for (let i = 0; i < adet; i++) {
        const j = i + Math.floor(this.r() * (adaylar.length - i));
        [adaylar[i], adaylar[j]] = [adaylar[j], adaylar[i]];
        const [konum, kare] = adaylar[i];
        o.sil.push([konum, kare]);
        this.kare[konum] = null;
      }
    }
    if (this.b?.hamle) this.ekHamle = (this.ekHamle || 0) + Math.max(6, 6 - this.kalan);
    const eskiZorluk = this.zor;
    this.zor = 0;
    this.tepsi = [null, null, null];
    this.tepsiDoldur();
    this.zor = eskiZorluk;
    o.tepsi = true;
    if (this.b && this.oldu()) { this.bitti = 'kazandi'; o.bitti = 'kazandi'; }
    return o;
  }
}

/* ---------- bilgisayar oyuncu ---------- */
/** en: arama genişliği, gur: karar gürültüsü, on: kaç parça ilerisine bakar (3 tam tepsi, 1 yalnız sıradaki) */
export class Bot {
  constructor(o, { en = 8, gur = 0, on = 3, tohum = 7 } = {}) { this.o = o; this.en = en; this.gur = gur; this.on = on; this.r = rastgele(tohum); this.plan = []; this.pn = -1; }
  /** Hedef kareleri kırmanın değeri */
  deger() { const o = this.o, A = [0, 0], ag = []; for (let j = 0; j < KARE; j++) { const c = o.kare[j]; if (!c || c.tas || c.kapi) continue; let w = 0; if (o.hedef.resim && c.p) w += 3.2; if (c.g != null && o.hedef.gem?.[c.g] > o.gem[c.g]) w += 6; if (c.sandik) w += 5; if (c.sar) w += 6; if (c.b) w += 8 + 60 / c.b; if (c.hed) w += 3; if (w) { const [p, q] = bit(j); ag.push([p, q, w]); A[0] |= p; A[1] |= q; } } if (!ag.length) return null; return (e, k) => { if (!k.n || !(k.ca & A[0]) && !(k.cu & A[1])) return 0; let p = 0; for (const [a, u, w] of ag) if (a & k.ca || u & k.cu) p += w; return p; }; }
  hamle() { const o = this.o; if (o.bitti) return null; if (this.on < 3 || !this.plan.length || this.pn !== o.tepsiNo) { const t = sade(o.kare, o.yok), d = this.deger(), l = o.tepsi.map(p => p ? p.no : null); let s; if (this.on >= 3) s = ara(t, l, { en: this.en, deger: d, gur: this.gur, r: this.r }); else { for (let i = 0; i < 3; i++) if (l[i] != null) { const q = ara(t, l.map((v, j) => j === i ? v : null), { en: this.en, deger: d, gur: this.gur, r: this.r }); if (q && (!s || q.p > s.p)) s = q; } } this.plan = s ? s.d : []; this.pn = o.tepsiNo; } const h = this.plan.shift(); if (!h) return null; if (!o.uyar(...h)) { this.plan = []; return this.hamle2(); } return h; }
  hamle2() { const o = this.o, l = []; o.tepsi.forEach((p, i) => { if (p) for (const y of YERLER[p.no]) if (o.uyar(i, y[0], y[1])) l.push([i, y[0], y[1]]); }); return l.length ? l[Math.floor(this.r() * l.length)] : null; }
  /** Oyunu sonuna kadar oynar */
  bitir(en = 400) { const o = this.o; while (!o.bitti && o.hamle < en) { const h = this.hamle(); if (!h) break; o.oyna(...h); } return o; }
}
/** Günün oyunu: herkese aynı tepsiler. Bilgisayar oyuncunun gerçekten oynadığı bir oyundan alınır. */
export function gunDizisi(tohum, b, adet = 40) { const o = new Oyun({ tohum, b, mod: 'gun', zor: .45 }), d = [o.tepsi.map(p => p.no)], bot = new Bot(o, { en: 4, tohum }); let n = o.tepsiNo; const eski = o.hedef; o.hedef = {}; while (d.length < adet) { const h = bot.hamle(); if (!h) { o.kare.fill(null); o.bitti = null; bot.plan = []; if (!bot.hamle()) break; bot.plan = []; continue; } o.oyna(...h); if (o.bitti) { o.bitti = null; o.kare.fill(null); } if (o.tepsiNo !== n) { n = o.tepsiNo; d.push(o.tepsi.map(p => p.no)); } } o.hedef = eski; return d; }
