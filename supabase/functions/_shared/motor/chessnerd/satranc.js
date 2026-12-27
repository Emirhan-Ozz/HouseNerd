// Satrancın kuralları. Ekranla işi yok; sayfa, motor ve testler aynı dosyayı kullanır.
//
// Tahta 0x88'dir: kare = sıra * 16 + sütun, a1 = 0, h8 = 119. (kare & 0x88) doluysa tahtanın dışıdır.
// Taş: 1 piyon, 2 at, 3 fil, 4 kale, 5 vezir, 6 şah; siyahta 8 eklenir. Boş kare 0.
// Hamle tek sayıdır: nereden | nereye << 7 | alınan << 14 | terfi << 18 | özel << 21 (1 geçerken alma, 2 rok, 4 çift piyon).
export const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6, SIYAH = 8;
export const BASLANGIC = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const HARF = '.PNBRQK..pnbrqk';

export const nereden = m => m & 127, nereye = m => (m >> 7) & 127, alinan = m => (m >> 14) & 15, terfi = m => (m >> 18) & 7, ozel = m => (m >> 21) & 7;
export const kareAdi = s => 'abcdefgh'[s & 7] + ((s >> 4) + 1);
export const kareNo = ad => 'abcdefgh'.indexOf(ad[0]) + (ad.charCodeAt(1) - 49) * 16;
export const uci = m => kareAdi(nereden(m)) + kareAdi(nereye(m)) + (terfi(m) ? '.pnbrqk'[terfi(m)] : '');

const AT = [33, 31, 18, 14, -33, -31, -18, -14], SAH = [1, 15, 16, 17, -1, -15, -16, -17], CAPRAZ = [15, 17, -15, -17], DUZ = [1, 16, -1, -16];
const YON = [null, null, AT, CAPRAZ, DUZ, SAH, SAH];

// Kale ya da şah yerinden oynayınca kaybolan rok hakları
const HAK = new Uint8Array(128).fill(15);
HAK[0] = 13; HAK[7] = 14; HAK[4] = 12; HAK[112] = 7; HAK[119] = 11; HAK[116] = 3;

// Zobrist: her taş-kare için iki 32 bitlik sayı
const Z1 = new Int32Array(16 * 128), Z2 = new Int32Array(16 * 128), ZR1 = new Int32Array(16), ZR2 = new Int32Array(16), ZE1 = new Int32Array(8), ZE2 = new Int32Array(8);
{
  let s = 20261225;
  const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) | 0; };
  for (const d of [Z1, Z2, ZR1, ZR2, ZE1, ZE2]) for (let i = 0; i < d.length; i++) d[i] = r();
}
const SIRA1 = 0x5bd1e995 | 0, SIRA2 = 0x1b873593 | 0;

export class Konum {
  constructor(fen = BASLANGIC) { this.t = new Uint8Array(128); this.sah = [0, 0]; this.yigin = []; this.oku(fen); }

  oku(fen) {
    const [yer, sira = 'w', rok = '-', ep = '-', yari = '0', tam = '1'] = String(fen).trim().split(/\s+/);
    this.t.fill(0); this.sah = [-1, -1]; this.yigin = [];
    const satirlar = yer.split('/');
    if (satirlar.length !== 8) throw new Error('FEN: 8 sıra olmalı');
    satirlar.forEach((satir, i) => {
      let x = 0;
      for (const c of satir) {
        if (c >= '1' && c <= '8') { x += +c; continue; }
        const p = HARF.indexOf(c);
        if (p < 1 || c === '.' || x > 7) throw new Error('FEN: anlaşılmayan taş');
        const s = (7 - i) * 16 + x++;
        this.t[s] = p;
        if ((p & 7) === K) { if (this.sah[p >> 3] >= 0) throw new Error('FEN: iki şah'); this.sah[p >> 3] = s; }
      }
      if (x !== 8) throw new Error('FEN: sırada 8 kare olmalı');
    });
    if (this.sah[0] < 0 || this.sah[1] < 0) throw new Error('FEN: şah eksik');
    for (let x = 0; x < 8; x++) if ((this.t[x] & 7) === P || (this.t[112 + x] & 7) === P) throw new Error('FEN: piyon son sırada olamaz');
    this.sira = sira === 'b' ? 1 : 0;
    // Yalnızca gerçekten yerinde duran şah ve kale için hak ver
    this.rok = 0;
    if (rok.includes('K') && this.t[4] === K && this.t[7] === R) this.rok |= 1;
    if (rok.includes('Q') && this.t[4] === K && this.t[0] === R) this.rok |= 2;
    if (rok.includes('k') && this.t[116] === 14 && this.t[119] === 12) this.rok |= 4;
    if (rok.includes('q') && this.t[116] === 14 && this.t[112] === 12) this.rok |= 8;
    this.ep = -1;
    if (/^[a-h][36]$/.test(ep)) { const s = kareNo(ep), kurban = s + (this.sira ? 16 : -16); if (!this.t[s] && this.t[kurban] === (this.sira ? P : 9)) this.ep = this.epGecerli(s) ? s : -1; }
    this.yari = Math.max(0, parseInt(yari) || 0); this.tam = Math.max(1, parseInt(tam) || 1);
    if (this.saldiri(this.sah[this.sira ^ 1], this.sira)) throw new Error('FEN: sırası gelmeyen şah tehdit altında');
    this.h1 = this.sira ? SIRA1 : 0; this.h2 = this.sira ? SIRA2 : 0;
    for (let s = 0; s < 120; s++) if (!(s & 0x88) && this.t[s]) { this.h1 ^= Z1[this.t[s] * 128 + s]; this.h2 ^= Z2[this.t[s] * 128 + s]; }
    this.h1 ^= ZR1[this.rok]; this.h2 ^= ZR2[this.rok];
    if (this.ep >= 0) { this.h1 ^= ZE1[this.ep & 7]; this.h2 ^= ZE2[this.ep & 7]; }
    return this;
  }

  /** Geçerken alma karesi yalnızca yanında alabilecek bir piyon varsa yazılır; tekrar sayımı böyle doğru çıkar */
  epGecerli(s) { const p = P + this.sira * 8, d = this.sira ? 16 : -16, a = s + d - 1, b = s + d + 1; return (!(a & 0x88) && this.t[a] === p) || (!(b & 0x88) && this.t[b] === p); }

  yerlesim() {
    let o = '';
    for (let y = 7; y >= 0; y--) { let bos = 0; for (let x = 0; x < 8; x++) { const p = this.t[y * 16 + x]; if (!p) { bos++; continue; } if (bos) { o += bos; bos = 0; } o += HARF[p]; } if (bos) o += bos; if (y) o += '/'; }
    return o;
  }
  fen() {
    const rok = (this.rok & 1 ? 'K' : '') + (this.rok & 2 ? 'Q' : '') + (this.rok & 4 ? 'k' : '') + (this.rok & 8 ? 'q' : '');
    return `${this.yerlesim()} ${this.sira ? 'b' : 'w'} ${rok || '-'} ${this.ep >= 0 ? kareAdi(this.ep) : '-'} ${this.yari} ${this.tam}`;
  }

  /** s karesi "renk" tarafından vuruluyor mu */
  saldiri(s, renk) {
    const t = this.t, c = renk << 3, py = renk ? 16 : -16;
    let a = s + py - 1; if (!(a & 0x88) && t[a] === P + c) return true;
    a = s + py + 1; if (!(a & 0x88) && t[a] === P + c) return true;
    for (let i = 0; i < 8; i++) { a = s + AT[i]; if (!(a & 0x88) && t[a] === N + c) return true; a = s + SAH[i]; if (!(a & 0x88) && t[a] === K + c) return true; }
    for (let i = 0; i < 4; i++) {
      let d = CAPRAZ[i]; a = s + d; while (!(a & 0x88)) { const p = t[a]; if (p) { if (p === B + c || p === Q + c) return true; break; } a += d; }
      d = DUZ[i]; a = s + d; while (!(a & 0x88)) { const p = t[a]; if (p) { if (p === R + c || p === Q + c) return true; break; } a += d; }
    }
    return false;
  }
  sahta() { return this.saldiri(this.sah[this.sira], this.sira ^ 1); }

  /** Şahın açıkta kalıp kalmadığına bakmadan hamleleri üretir. yalnizAl: alışlar ve vezire terfi */
  uret(l, yalnizAl = false) {
    const t = this.t, w = this.sira, c = w << 3;
    let n = 0;
    for (let s = 0; s < 120; s++) {
      if (s & 0x88) { s += 7; continue; }
      const p = t[s];
      if (!p || (p & 8) !== c) continue;
      const tur = p & 7;
      if (tur === P) {
        const d = w ? -16 : 16, son = w ? 0 : 7, ilk = w ? 6 : 1;
        for (let y = -1; y <= 1; y += 2) {
          const a = s + d + y; if (a & 0x88) continue;
          if (t[a] ? (t[a] & 8) !== c : a === this.ep) {
            const m = s | a << 7 | (t[a] || (P + (c ^ 8))) << 14;
            if (a >> 4 === son) { l[n++] = m | Q << 18; if (!yalnizAl) { l[n++] = m | N << 18; l[n++] = m | R << 18; l[n++] = m | B << 18; } }
            else l[n++] = t[a] ? m : m | 1 << 21;
          }
        }
        const a = s + d;
        if (!t[a]) {
          const m = s | a << 7;
          if (a >> 4 === son) { l[n++] = m | Q << 18; if (!yalnizAl) { l[n++] = m | N << 18; l[n++] = m | R << 18; l[n++] = m | B << 18; } }
          else if (!yalnizAl) { l[n++] = m; if (s >> 4 === ilk && !t[a + d]) l[n++] = s | (a + d) << 7 | 4 << 21; }
        }
        continue;
      }
      const yon = YON[tur], kayar = tur >= B && tur <= Q;
      for (let i = 0; i < yon.length; i++) {
        let a = s + yon[i];
        while (!(a & 0x88)) {
          const q = t[a];
          if (q) { if ((q & 8) !== c) l[n++] = s | a << 7 | q << 14; break; }
          if (!yalnizAl) l[n++] = s | a << 7;
          if (!kayar) break;
          a += yon[i];
        }
      }
      if (tur === K && !yalnizAl) {
        const kisa = w ? 4 : 1, uzun = w ? 8 : 2, o = w ^ 1;
        if (this.rok & kisa && !t[s + 1] && !t[s + 2] && !this.saldiri(s, o) && !this.saldiri(s + 1, o)) l[n++] = s | (s + 2) << 7 | 2 << 21;
        if (this.rok & uzun && !t[s - 1] && !t[s - 2] && !t[s - 3] && !this.saldiri(s, o) && !this.saldiri(s - 1, o)) l[n++] = s | (s - 2) << 7 | 2 << 21;
      }
    }
    l.length = n;
    return l;
  }

  /** Hamleyi oynar. Kendi şahını açıkta bırakıyorsa geri alır ve false döner */
  yap(m) {
    const t = this.t, a = m & 127, b = (m >> 7) & 127, al = (m >> 14) & 15, te = (m >> 18) & 7, oz = (m >> 21) & 7, w = this.sira, p = t[a];
    this.yigin.push(m, this.rok, this.ep, this.yari, this.h1, this.h2);
    let h1 = this.h1, h2 = this.h2;
    if (this.ep >= 0) { h1 ^= ZE1[this.ep & 7]; h2 ^= ZE2[this.ep & 7]; }
    if (al) { const k = oz === 1 ? b + (w ? 16 : -16) : b; t[k] = 0; h1 ^= Z1[al * 128 + k]; h2 ^= Z2[al * 128 + k]; }
    t[a] = 0; h1 ^= Z1[p * 128 + a]; h2 ^= Z2[p * 128 + a];
    const y = te ? te + (w << 3) : p;
    t[b] = y; h1 ^= Z1[y * 128 + b]; h2 ^= Z2[y * 128 + b];
    if ((p & 7) === K) {
      this.sah[w] = b;
      if (oz === 2) { const ka = b > a ? b + 1 : b - 2, kb = b > a ? b - 1 : b + 1, k = t[ka]; t[ka] = 0; t[kb] = k; h1 ^= Z1[k * 128 + ka] ^ Z1[k * 128 + kb]; h2 ^= Z2[k * 128 + ka] ^ Z2[k * 128 + kb]; }
    }
    const rok = this.rok & HAK[a] & HAK[b];
    if (rok !== this.rok) { h1 ^= ZR1[this.rok] ^ ZR1[rok]; h2 ^= ZR2[this.rok] ^ ZR2[rok]; this.rok = rok; }
    this.sira = w ^ 1; h1 ^= SIRA1; h2 ^= SIRA2;
    this.ep = -1;
    if (oz === 4) { const e = (a + b) >> 1; if (this.epGecerli(e)) { this.ep = e; h1 ^= ZE1[e & 7]; h2 ^= ZE2[e & 7]; } }
    this.yari = (p & 7) === P || al ? 0 : this.yari + 1;
    if (w) this.tam++;
    this.h1 = h1; this.h2 = h2;
    if (this.saldiri(this.sah[w], w ^ 1)) { this.geri(); return false; }
    return true;
  }
  geri() {
    const y = this.yigin, t = this.t;
    this.h2 = y.pop(); this.h1 = y.pop(); this.yari = y.pop(); this.ep = y.pop(); this.rok = y.pop();
    const m = y.pop(), a = m & 127, b = (m >> 7) & 127, al = (m >> 14) & 15, te = (m >> 18) & 7, oz = (m >> 21) & 7, w = this.sira ^ 1;
    this.sira = w; if (w) this.tam--;
    const p = te ? P + (w << 3) : t[b];
    t[a] = p; t[b] = 0;
    if (al) t[oz === 1 ? b + (w ? 16 : -16) : b] = al;
    if ((p & 7) === K) { this.sah[w] = a; if (oz === 2) { const ka = b > a ? b + 1 : b - 2, kb = b > a ? b - 1 : b + 1; t[ka] = t[kb]; t[kb] = 0; } }
    return m;
  }

  /** Yasal hamleler */
  hamleler() { return this.uret([]).filter(m => this.yap(m) && (this.geri(), true)); }
  /** Aynı konum daha önce kaç kez oldu (şimdiki dahil) */
  tekrar() { const y = this.yigin; let n = 1; for (let i = y.length - 12, k = 2; i >= 0 && k <= this.yari; i -= 12, k += 2) if (y[i + 4] === this.h1 && y[i + 5] === this.h2) n++; return n; }
  yetersiz() {
    let hafif = 0, renk = 0;
    for (let s = 0; s < 120; s++) { if (s & 0x88) { s += 7; continue; } const p = this.t[s] & 7; if (!p || p === K) continue; if (p === P || p === R || p === Q) return false; hafif++; if (p === B) renk |= ((s >> 4) + s) & 1 ? 1 : 2; else renk = 3; }
    return hafif <= 1 || renk === 1 || renk === 2;
  }
  /** null: sürüyor. Değilse { tur: 'mat' | 'pat' | 'yetersiz' | 'tekrar' | 'elli', kazanan: 0 | 1 | null } */
  sonuc() {
    if (!this.hamleler().length) return this.sahta() ? { tur: 'mat', kazanan: this.sira ^ 1 } : { tur: 'pat', kazanan: null };
    if (this.yetersiz()) return { tur: 'yetersiz', kazanan: null };
    if (this.tekrar() >= 3) return { tur: 'tekrar', kazanan: null };
    if (this.yari >= 100) return { tur: 'elli', kazanan: null };
    return null;
  }

  /** "e2e4", "e7e8q" -> hamle ya da 0 */
  uciOku(s) { return this.hamleler().find(m => uci(m) === s || (s.length === 4 && terfi(m) === Q && uci(m).slice(0, 4) === s)) || 0; }
  san(m) {
    const a = nereden(m), b = nereye(m), tur = this.t[a] & 7;
    let o;
    if (ozel(m) === 2) o = b > a ? 'O-O' : 'O-O-O';
    else if (tur === P) o = (alinan(m) ? 'abcdefgh'[a & 7] + 'x' : '') + kareAdi(b) + (terfi(m) ? '=' + HARF[terfi(m)] : '');
    else {
      const digerleri = this.hamleler().filter(x => nereye(x) === b && nereden(x) !== a && this.t[nereden(x)] === this.t[a]).map(nereden);
      let ayir = '';
      if (digerleri.length) ayir = digerleri.every(x => (x & 7) !== (a & 7)) ? kareAdi(a)[0] : digerleri.every(x => x >> 4 !== a >> 4) ? kareAdi(a)[1] : kareAdi(a);
      o = HARF[tur] + ayir + (alinan(m) ? 'x' : '') + kareAdi(b);
    }
    this.yap(m);
    if (this.sahta()) o += this.hamleler().length ? '+' : '#';
    this.geri();
    return o;
  }
  /** "Nf3", "exd8=Q+", "0-0" ya da "g1f3" -> hamle ya da 0 */
  sanOku(s) {
    s = s.trim().replace(/[+#!?]+$/g, '').replace(/0/g, 'O').replace(/e\.p\.$/, '');
    if (/^[a-h][1-8][a-h][1-8][nbrq]?$/.test(s)) return this.uciOku(s);
    const l = this.hamleler();
    if (/^O-O(-O)?$/.test(s)) return l.find(m => ozel(m) === 2 && (nereye(m) > nereden(m)) === (s.length === 3)) || 0;
    const x = /^([NBRQK])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([NBRQ]))?$/.exec(s);
    if (!x) return 0;
    const tur = x[1] ? HARF.indexOf(x[1]) : P, b = kareNo(x[4]), te = x[5] ? HARF.indexOf(x[5]) : 0;
    const uyan = l.filter(m => nereye(m) === b && (this.t[nereden(m)] & 7) === tur && terfi(m) === te && (!x[2] || kareAdi(nereden(m))[0] === x[2]) && (!x[3] || kareAdi(nereden(m))[1] === x[3]));
    return uyan.length === 1 ? uyan[0] : 0;
  }
  /** Kare -> taş haritası: { e1: 'K', ... } */
  taslar() { const o = {}; for (let s = 0; s < 120; s++) { if (s & 0x88) { s += 7; continue; } if (this.t[s]) o[kareAdi(s)] = HARF[this.t[s]]; } return o; }
}

/** Derinliğe kadar kaç yasal hamle dizisi var; kuralların doğruluğu bununla ölçülür */
export function perft(k, d) { let n = 0; for (const m of k.uret([])) { if (!k.yap(m)) continue; n += d > 1 ? perft(k, d - 1) : 1; k.geri(); } return n; }

/* ---------- PGN ---------- */

// PGN sayısal hamle işaretleri, $1 ile $6.
export const NAG = ['', '!', '?', '!!', '??', '!?', '?!'];

/** PGN metni -> { etiket, fen, yorum, yol }. Her hamle kendi yan yollarını taşır. */
export function pgnOku(metin) {
  const etiket = {};
  const govde = metin.replace(/^\s*\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]\s*$/gm, (_, a, b) => { etiket[a] = b.replace(/\\(.)/g, '$1'); return ''; }).replace(/^%.*$/gm, '');
  const parca = govde.match(/\{[^}]*\}|;[^\n]*|[(){}]|\$\d+|[^\s(){};$]+/g) || [];
  const bas = new Konum(etiket.FEN || BASLANGIC);
  let i = 0, yorum = '';
  const oku = (k, kat) => {
    const yol = [];
    let once = '';
    while (i < parca.length) {
      const p = parca[i++], son = yol.at(-1);
      if (p === ')' && kat) return yol;
      if (p === '(' && son && kat < 64) {
        const m = k.geri(), yeni = oku(new Konum(k.fen()), kat + 1);
        k.yap(m);
        if (yeni.length) son.varyant.push(yeni);
        continue;
      }
      if (p.length > 1 && p[0] === '{' || p[0] === ';') {
        const y = (p[0] === ';' ? p.slice(1) : p.slice(1, -1)).replace(/\[%[^\]]*\]/g, '').trim();
        if (son) son.yorum = (son.yorum + ' ' + y).trim();
        else if (kat) once = (once + ' ' + y).trim();
        else yorum = (yorum + ' ' + y).trim();
        continue;
      }
      if (/^(1-0|0-1|1\/2-1\/2|\*)$/.test(p)) {
        if (!kat) etiket.Result = p;
        continue;
      }
      const s = p.replace(/^\d+\.+/, '');
      if (!s || s === '...') continue;
      if (s[0] === '$' || /^[!?]+$/.test(s)) {
        const n = s[0] === '$' ? Number(s.slice(1)) : NAG.indexOf(s);
        if (son && NAG[n]) son.nag = n;
        continue;
      }
      const m = k.sanOku(s);
      if (!m) throw Object.assign(new Error('PGN: oynanamayan hamle ' + p), { hamle: p });
      const san = k.san(m), nag = Math.max(0, NAG.indexOf(s.match(/[!?]+$/)?.[0]));
      k.yap(m);
      yol.push({ san, uci: uci(m), fen: k.fen(), yorum: once, nag, varyant: [] });
      once = '';
    }
    if (kat) throw new Error('PGN: kapanmamış varyant');
    return yol;
  };
  const fen = bas.fen(), yol = oku(bas, 0);
  return { etiket, fen, yorum, yol };
}

export function pgnBaslik(etiketler, fen, sonuc) {
  const b = { ...etiketler, Result: sonuc };
  if (fen !== BASLANGIC) { b.SetUp = '1'; b.FEN = fen; }
  else { delete b.SetUp; delete b.FEN; }
  return Object.entries(b).map(([a, v]) => `[${a} "${String(v).replace(/["\\]/g, '\\$&')}"]`).join('\n') + '\n\n';
}

/** Düz hamle listesinden PGN */
export function pgnYaz(etiketler, sanlar, fen = BASLANGIC, sonuc = '*') {
  const [, sira, , , , tam] = fen.split(' ');
  let no = +tam || 1, siyah = sira === 'b';
  const govde = sanlar.map((s, i) => { const o = siyah ? (i ? '' : no + '... ') : no + '. '; if (siyah) no++; siyah = !siyah; return o + s; });
  return pgnBaslik(etiketler, fen, sonuc) + [...govde, sonuc].join(' ').replace(/(.{1,78})(\s|$)/g, '$1\n').trim() + '\n';
}
