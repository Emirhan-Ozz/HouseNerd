// Parkur üreticisi: tohumdan aynı yolu kurar. Ekranı ve oyuncuyu bilmez.
// Her bölümde en az bir geçilebilir yol bırakılır ve "rota"ya yazılır; test/parkur.mjs o rotayı gerçek fizikle koşar.
export const SERIT = 2.3, X = i => (i - 1) * SERIT, CATI = 2.65;
/** Tohumlu rastgele (mulberry32) */
export const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const karma = yazi => { let h = 2166136261; for (const c of String(yazi)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
/** e^x (x ≤ 0), yalnız dört işlemle: Math.exp'in son basamağı tarayıcıdan tarayıcıya değişebilir,
 *  sunucu ise koşuyu aynı sayılarla yeniden oynatmak zorundadır */
export const us = x => { const n = Math.floor(x / Math.LN2), r = x - n * Math.LN2; let terim = 1, t = 1; for (let i = 1; i < 18; i++) { terim *= r / i; t += terim; } for (let i = 0; i > n; i--) t /= 2; return t; };
/** Hız yalnızca gidilen yola bağlıdır; böylece aynı parkur herkese aynı hızda gelir (m/sn) */
export const VMIN = 12, VMAX = 30, hiz = s => VMIN + (VMAX - VMIN) * (1 - us(-Math.max(0, s) / 1900));
export const zorluk = s => 1 - us(-Math.max(0, s) / 1000);
/** Mekânlar bu aralıkla değişir, sınırda yüksek bir kapı (su kemeri) durur. Martı inişini ona göre ayarlar */
export const SEMT_BOY = 550;
/** Zıplama: tepe 1,95 m, havada 0,66 sn */
export const ZIP = { tepe: 1.95, sure: .66 }, YER = 8 * ZIP.tepe / (ZIP.sure * ZIP.sure), V0 = 4 * ZIP.tepe / ZIP.sure, KAYMA = .62;

/** en: yarı genişlik   y0-y1: kapladığı yükseklik   boy: ileri doğru uzunluk   gec: nasıl geçilir   ust: tepesinde koşulur */
export const TUR = {
  kasa: { en: .92, y0: 0, y1: .8, boy: 1, gec: 'zipla' }, karpuz: { en: .95, y0: 0, y1: .8, boy: 1.1, gec: 'zipla' }, koni: { en: .95, y0: 0, y1: .7, boy: .6, gec: 'zipla' }, saksi: { en: .95, y0: 0, y1: .8, boy: .8, gec: 'zipla' },
  bariyer: { en: .98, y0: .92, y1: 1.24, boy: .3, gec: 'ikisi' },
  camasir: { en: 1.02, y0: 1, y1: 3, boy: .3, gec: 'kay' }, tente: { en: 1.02, y0: 1.02, y1: 3, boy: 1.2, gec: 'kay' }, tabela: { en: 1.02, y0: 1, y1: 3.1, boy: .3, gec: 'kay' },
  camasirUzun: { en: 3.5, y0: 1, y1: 3, boy: .3, gec: 'kay', genis: true }, bariyerUzun: { en: 3.5, y0: .92, y1: 1.24, boy: .3, gec: 'ikisi', genis: true },
  konteyner: { en: .95, y0: 0, y1: 1.75, boy: 1.5, ust: true }, bufe: { en: .98, y0: 0, y1: 2.5, boy: 1.7, ust: true }, dolmus: { en: .95, y0: 0, y1: 2.05, boy: 4.7, ust: true },
  kurye: { en: .62, y0: 0, y1: 1.7, boy: 1.9 },
  tramvay: { en: 1, y0: 0, y1: CATI, boy: 11, ust: true }, rampa: { en: .98, y0: 0, y1: CATI, boy: 5, ust: true, egik: true },
};
const ALCAK = ['kasa', 'karpuz', 'koni', 'saksi'], USTTEN = ['camasir', 'tente', 'tabela'], TAM = ['konteyner', 'bufe', 'dolmus'];
export const GUCLER = ['miknatis', 'zipzip', 'cift', 'baret', 'marti'];
/** Karşıdan gelen araç: oyuncu yaklaştıkça üstüne gelir, tam s noktasında karşılaşırlar */
export const KARSI = { k: .55, d: 42 };
/** Kurye: önünde yavaşça gider, sen yaklaşınca eski şeridinden son şeridine kırar. Karşılaşmadan 0,75 sn önce yerine oturmuş olur */
export const KURYE = { k: .25, d: 36, bas: 1.75, son: .75 };
export const nesneYeri = (o, s) => s >= o.s ? o.s : o.karsi ? o.s + Math.min(KARSI.d, o.s - s) * KARSI.k : o.kir === undefined ? o.s : o.s - Math.min(KURYE.d, o.s - s) * KURYE.k;
export const nesneX = (o, s) => { if (TUR[o.t].genis) return 0; if (o.kir === undefined) return X(o.serit); const v = hiz(o.s), u = Math.min(1, Math.max(0, (v * KURYE.bas - o.s + s) / (v * (KURYE.bas - KURYE.son)))); return X(o.kir) + (X(o.serit) - X(o.kir)) * u * u * (3 - 2 * u); };

export class Parkur {
  constructor(tohum, { egitim = false } = {}) {
    this.r = rng(tohum); this.s = 42; this.yol = 1; this.no = 0; this.nesne = []; this.simit = []; this.guc = []; this.rota = []; this.sonGuc = 60; this.sonHarf = 120; this.son = ''; this.bos = []; if (egitim) this.egitim();
  }
  sec(l) { return l[Math.floor(this.r() * l.length)]; }
  agirlik(l) { let t = l.reduce((a, [, w]) => a + Math.max(0, w), 0) * this.r(); for (const [v, w] of l) if ((t -= Math.max(0, w)) < 0) return v; return l[0][0]; }
  /** Yolun s noktasına kadarını kurar; listeler hep yol sırasındadır */
  uret(kadar) { if (this.s >= kadar) return; while (this.s < kadar) this.bolum(); for (const l of [this.nesne, this.simit, this.guc]) l.sort((a, b) => a.s - b.s); }
  koy(t, serit, s, ek) { const o = { no: ++this.no, t, serit, s, boy: TUR[t].boy, ...ek }; if (!this.bos.some(([a, b]) => s + o.boy > a && s < b)) this.nesne.push(o); return o; }
  para(serit, s, y = 0) { this.simit.push({ no: ++this.no, x: X(serit), s, y }); }
  dizi(serit, a, b, y = 0, ara = 1.9) { for (let s = a; s <= b; s += ara) this.para(serit, s, y); }
  /** Zıplama yayı boyunca simit: tepesi s noktasında */
  yay(serit, s, v, ek = 0) { const yarim = v * ZIP.sure / 2, n = Math.max(5, Math.round(yarim * 2 * .72 / 1.9)); for (let i = 0; i < n; i++) { const d = (i / (n - 1) - .5) * yarim * 1.44, t = d / v; this.para(serit, s + d, ek + ZIP.tepe - .5 * YER * t * t); } }
  git(serit, s, is) { this.rota.push({ serit, s, is }); this.yol = serit; }
  /** Güvenli yolun üstüne geçilebilir bir engel ve ona uygun simit koyar */
  gecit(serit, s, v, t) { const o = this.koy(t, serit, s), orta = s + o.boy / 2, g = TUR[t].gec; if (g === 'kay') { this.git(serit, orta, 'kay'); this.dizi(serit, orta - v * .22, orta + v * .22, -.32); } else { this.git(serit, orta, 'zipla'); this.yay(serit, orta, v); } }
  komsu(p = .6) { const y = this.yol; if (this.r() > p) return y; return y === 1 ? this.sec([0, 2]) : 1; }

  bolum() {
    const s = this.s, v = hiz(s), z = zorluk(s), ara = v * (1.08 - .34 * z);
    if (s - this.sonGuc > 190 + this.r() * 120) { this.sonGuc = s; const l = this.yol; this.guc.push({ no: ++this.no, t: this.agirlik([['miknatis', 3], ['zipzip', 2], ['cift', 2.4], ['baret', 2], ['marti', s > 250 && s % SEMT_BOY < SEMT_BOY - 50 ? 1.7 : 0]]), x: X(l), s, y: 0 }); this.git(l, s); this.s += ara * .75; return; }
    if (s - this.sonHarf > 230 + this.r() * 120) { this.sonHarf = s; const l = this.komsu(.8); this.guc.push({ no: ++this.no, t: 'harf', x: X(l), s, y: 0 }); this.git(l, s); this.s += ara * .7; return; }
    const ad = this.agirlik([['sira', 4.2], ['araclar', 2.6 + z], ['rampa', s > 120 ? 1.8 : 0], ['karsi', s > 160 ? 1 + z * 1.8 : 0], ['boydan', 1.3], ['simitYolu', 1.3 - z], ['kurye', s > 220 ? .7 + z * 2 : 0], ['kombo', s > 300 ? .4 + z * 2.4 : 0], ['pespese', s > 300 ? .3 + z * 2.6 : 0], ['dar', s > 250 ? .3 + z * 2.2 : 0], ['cifte', s > 600 ? z * 1.7 : 0]].map(([a, w]) => [a, a === this.son ? w * .3 : w]));
    this.son = ad; this[ad](s, v, z, ara);
  }
  /** Tek sıra engel: güvenli şeritte geçilebilir bir şey, öbürlerinde rastgele */
  sira(s, v, z, ara) {
    const h = this.komsu(.62 + z * .16), t = this.agirlik([['', 1.7 - z * 1.3], ['alcak', 2.6], ['kay', 1.8], ['bariyer', 1.2]]); let boy = 1;
    for (const i of [0, 1, 2]) if (i !== h) { const k = this.agirlik([['tam', 2.6 + z * 2.6], ['alcak', 1.3], ['kay', 1], ['bariyer', .8], ['', 1.2 - z * 1.1]]); if (k) boy = Math.max(boy, this.koy(k === 'tam' ? this.sec(TAM) : k === 'alcak' ? this.sec(ALCAK) : k === 'kay' ? this.sec(USTTEN) : k, i, s).boy); }
    if (t) this.gecit(h, s, v, t === 'alcak' ? this.sec(ALCAK) : t === 'kay' ? this.sec(USTTEN) : t); else { this.git(h, s); this.dizi(h, s - 3, s + 5); } this.s = s + boy + ara;
  }
  /** Bir ya da iki şeridi uzun araçlar kapatır; boş şeritten geçilir */
  araclar(s, v, z, ara) {
    const h = this.komsu(.75), o = [0, 1, 2].filter(i => i !== h); let son = s; const cift = this.r() < .45 + z * .4, l = cift ? o : [this.sec(o)];
    for (const i of l) { let b = s + (cift && this.r() < .5 ? this.r() * 5 : 0); for (let k = this.r() < .35 + z * .3 ? 2 : 1; k--;) { const n = this.koy(this.r() < .62 ? 'tramvay' : 'dolmus', i, b); b += n.boy + .5; } son = Math.max(son, b); }
    this.git(h, s - 1); const orta = (s + son) / 2; if (son - s > v * .95 && this.r() < .35 + z * .4) { const t = this.sec([...ALCAK, 'bariyer', ...USTTEN]); this.gecit(h, orta, v, t); } else this.dizi(h, s, son - 1); this.git(h, son); this.s = son + ara * .82;
  }
  /** Rampadan tramvayın tepesine: simidin çoğu yukarıdadır, aşağıdan geçen de geçer */
  rampa(s, v, z, ara) {
    if (this.bos.some(([a, b]) => s + 90 > a && s < b)) return this.sira(s, v, z, ara); // parçası eksik rampa kurulmasın
    const n0 = this.nesne.length, c0 = this.simit.length, h = this.komsu(.7), R = TUR.rampa.boy, L = TUR.tramvay.boy; this.git(h, s - 1.5); this.koy('rampa', h, s); for (let k = 0; k < 3; k++) this.para(h, s + 1 + k * 1.6, CATI * (1 + k * 1.6) / R); let b = s + R; const n = 1 + (this.r() < .6) + (this.r() < z);
    let bosluk = 0; for (let k = 0; k < n; k++) { bosluk = k && !bosluk && this.r() < .62 ? v * .3 : 0; /* arka arkaya iki boşluğa yetişilmez */ if (k) { if (bosluk) { this.git(h, b + bosluk / 2, 'zipla'); this.yay(h, b + bosluk / 2, v, CATI); } b += bosluk || .3; } this.koy('tramvay', h, b); this.dizi(h, b + (bosluk ? v * .28 : .6), b + L - 1.4, CATI); b += L; }
    const o = [0, 1, 2].filter(i => i !== h), a = this.sec(o); this.koy(this.r() < .5 ? 'tramvay' : 'dolmus', a, s + R); const c = o.find(i => i !== a); if (this.r() < .6) this.koy(this.sec([...ALCAK, ...USTTEN, 'bariyer']), c, s + R + 5);
    if (this.r() < .3) { const g = this.guc.length && s - this.guc.at(-1).s < 90; if (!g) { this.sonGuc = s; this.guc.push({ no: ++this.no, t: this.sec(['miknatis', 'cift', 'baret']), x: X(h), s: b - 1, y: CATI }); } } this.git(h, b); this.s = b + v * .42 + ara * .8; const grup = ++this.no; for (const q of [...this.nesne.slice(n0), ...this.simit.slice(c0)]) q.grup = grup;
  }
  /** Karşıdan gelen dolmuş */
  karsi(s, v, z, ara) {
    const h = this.komsu(.8), o = [0, 1, 2].filter(i => i !== h), l = this.r() < .25 + z * .5 ? o : [this.sec(o)]; s += 8; l.forEach((i, k) => this.koy('dolmus', i, s + k * this.r() * 4, { karsi: 1 })); this.git(h, s - 2); this.dizi(h, s - 5, s + 8); this.git(h, s + 5); this.s = s + 9 + Math.max(KARSI.d * KARSI.k, ara * .8);
  }
  /** Sokağı boydan boya kesen engel: şerit değiştirmek kurtarmaz */
  boydan(s, v, z, ara) {
    const h = this.yol, t = this.sec(['camasirUzun', 'bariyerUzun', 'kasalar']), kay = t === 'camasirUzun'; if (t === 'kasalar') { const k = this.sec(ALCAK); for (const i of [0, 1, 2]) this.koy(k, i, s); } else this.koy(t, 1, s); const orta = s + (t === 'kasalar' ? .5 : .15);
    this.git(h, orta, kay ? 'kay' : 'zipla'); if (kay) this.dizi(h, orta - v * .22, orta + v * .22, -.32); else this.yay(h, orta, v); this.s = s + 1 + ara;
  }
  /** Boydan boya iki engel arka arkaya: biri üstten, biri alttan */
  cifte(s, v, z, ara) { const once = this.r() < .5; this.boydanKoy(s, v, once); s += v * (.98 - .14 * z) + 1; this.boydanKoy(s, v, !once); this.s = s + 1 + ara; }
  boydanKoy(s, v, kay) { const h = this.yol, t = kay ? 'camasirUzun' : this.r() < .4 ? 'bariyerUzun' : this.sec(ALCAK); if (TUR[t].genis) this.koy(t, 1, s); else for (const i of [0, 1, 2]) this.koy(t, i, s); const orta = s + TUR[t].boy / 2; this.git(h, orta, kay ? 'kay' : 'zipla'); if (kay) this.dizi(h, orta - v * .22, orta + v * .22, -.32); else this.yay(h, orta, v); }
  /** İki yan kapalı, ortadaki şeritte zıpla-kay ya da kay-zıpla */
  kombo(s, v, z, ara) { const h = this.komsu(.7), once = this.r() < .5, ilk = s + v * .5, iki = ilk + v * (.94 - .16 * z) + .6, son = iki + 2, sec = kay => kay ? this.sec(USTTEN) : this.sec([...ALCAK, 'bariyer']); for (const i of [0, 1, 2]) if (i !== h) for (let b = s + this.r() * 3; b < son;) b += this.koy(son - b > 9 ? 'tramvay' : 'dolmus', i, b).boy + .5; this.git(h, s - 1); this.gecit(h, ilk, v, sec(once)); this.gecit(h, iki, v, sec(!once)); this.git(h, son + 3); this.s = son + 3 + ara * .8; }
  /** Motorlu kurye bir şeritten öbürüne kırar; bıraktığı ya da hiç uğramadığı şerit güvenlidir */
  kurye(s, v, z, ara) { s += KURYE.d * KURYE.k + 1; const p = this.yol, b = this.r() < .72 ? p : this.sec([0, 1, 2]), h = b === 1 ? p === 1 ? this.sec([0, 2]) : p : b === p ? 1 : p === 1 ? 1 : this.sec([1, p]), kir = b === 1 ? this.sec([0, 2]) : 1; this.koy('kurye', b, s, { kir }); const c = 3 - b - h; if (this.r() < .35 + z * .5) this.koy(this.r() < .5 ? 'konteyner' : this.sec([...ALCAK, ...USTTEN]), c, s); this.git(h, s - 1); this.dizi(h, s - 4, s + 5); this.git(h, s + 2.4); this.s = s + 2.4 + ara * .9; }
  /** Engelsiz, şeritten şeride kıvrılan simit yolu */
  simitYolu(s, v, z, ara) { let h = this.yol; const n = 2 + (this.r() < .5); for (let k = 0; k < n; k++) { const y = this.komsu(1); if (y !== h) { const d = v * .3; for (let i = 1; i < 3; i++) this.simit.push({ no: ++this.no, x: X(h) + (X(y) - X(h)) * i / 3, s: s + d * i / 3, y: 0 }); s += d; } h = y; this.git(h, s); this.dizi(h, s, s + 8); s += 9.5; } this.s = s + ara * .4; }
  /** Sık aralıklı üç dört sıra */
  pespese(s, v, z, ara) { const n = 3 + (this.r() < z); for (let k = 0; k < n; k++) { const h = this.komsu(.5), t = this.sec(k % 2 ? [...ALCAK, 'bariyer'] : [...USTTEN, 'bariyer', ...ALCAK]); for (const i of [0, 1, 2]) if (i !== h && this.r() < .75) this.koy(this.r() < .45 ? 'konteyner' : this.sec([...ALCAK, ...USTTEN]), i, s); this.gecit(h, s, v, t); s += v * .92 + 1.5; } this.s = s - v * .92 + ara; }
  /** Sağdan soldan daralan geçit: araçlar arasında yılan gibi */
  dar(s, v, z, ara) { let h = this.yol; const n = 2 + (this.r() < z); for (let k = 0; k < n; k++) { const y = h === 1 ? this.sec([0, 2]) : 1; for (const i of [0, 1, 2]) if (i !== y) this.koy(this.sec(['dolmus', 'dolmus', 'bufe']), i, s); this.git(y, s - 1); this.dizi(y, s - 2, s + 4); this.git(y, s + 4.7); h = y; s += 4.7 + v * .72; } this.s = s - v * .72 + ara; }
  /** İlk koşu: hareketleri tek tek öğretir */
  egitim() {
    const v = hiz(0); let s = 46; this.ipucu = []; const e = (is, d) => this.ipucu.push({ a: s - v * 1.9, b: s + 1, is, d });
    this.koy('dolmus', 1, s); this.koy('konteyner', 0, s + 2); e('sag', 2); this.git(2, s - 1); this.dizi(2, s - 2, s + 5); this.git(2, s + 5); s += 28; this.koy('dolmus', 2, s); e('sol', 1); this.git(1, s - 1); this.dizi(1, s - 2, s + 5); this.git(1, s + 5); s += 28;
    for (const i of [0, 1, 2]) this.koy('kasa', i, s); e('zipla'); this.git(1, s + .5, 'zipla'); this.yay(1, s + .5, v); s += 26; this.koy('camasirUzun', 1, s); e('kay'); this.git(1, s + .15, 'kay'); this.dizi(1, s - 2.5, s + 2.7, -.32); s += 26; this.guc.push({ no: ++this.no, t: 'miknatis', x: 0, s, y: 0 }); this.git(1, s); this.sonGuc = s; s += 14; for (const i of [0, 1, 2]) this.dizi(i, s, s + 22); this.s = s + 36;
  }
}
