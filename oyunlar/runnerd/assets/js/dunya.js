// Yolun iki yanı: binalar, arka sıra, uzak manzara, ağaçlar, lambalar, deniz, hava. Parkurdan bağımsız, tohumlu; oyuna etkisi yoktur.
// Şehirlerin mekânlarında bunlar da olabilir:   sag: sağ sıranın kendi binaları   bas: [sol, sağ] başlangıçta (ana sayfada) dizilecek binalar   binaX, arkaX: sıraların yola uzaklığı
//   kenar: kaldırım örgüsü   yanO: iki yanın 10 metrelik zemin örgüsü   kaldirimTip, zeminTip: şehrin GLSL parçasına giden sayı   rihtim, su: kıyı duvarı ve suyun yüksekliği   karsi, karsiX: suyun karşı kıyısındaki sıra
//   anit: [{ ad, x, z, y, b, yon }] ufuktaki anıtlar; mekân boyunca hep ileride durur, kapıya yaklaşınca ufkun altına iner   gez(k): hareketli şeyler, her karede çağrılır   eşya ve direk satırında { x, yon, b }
import { M } from './gl.js?v=23'; import { SEMT_BOY, TEMA, semtNo } from './mekan.js?v=23'; import { renk } from './cizer.js?v=23'; import { rng } from './parkur.js?v=23';
const { sin, cos, PI, floor, max, min } = Math, ILERI = 150, SOLA = M.dy(PI / 2), SAGA = M.dy(-PI / 2), BIR = M.bir(), AYNA = M.olc(-1, 1, 1), kaydir = (m, dz) => { const o = m.slice(); o[14] += dz; return o; }, mod = (a, b) => ((a % b) + b) % b, kar_ = i => mod(sin(i * 127.1) * 43758.5453, 1);
const TEKNE = ['#e23b2e', '#ffffff', '#2f7fd6', '#ffcf3d'].map(renk), YAPRAKR = ['#ff9cc9', '#ffd0e2', '#ff7fbb', '#fff0f6'].map(renk), yum = t => t * t * (3 - 2 * t);
const AGAC = new Set(['agac', 'cam', 'koknar']), YARIM = new Set(['inek', 'pamukSeker']);
/** Dönen parçalar: eşyanın içindeki yeri */
const DONEN = { atliKarinca: ['karincaUst', z => M.zincir(M.tasi(0, 0, -4.6), M.dy(z * .5))], donmeDolap: ['dolapCark', z => M.zincir(M.tasi(0, 10.5, -10), M.dz(z * .22))] };
/** Şehrin dönen parçaları sehir.donen'dedir: { eşya: [parça, z => yeri] } */
const donen = t => t.sehir ? t.sehir.donen || {} : DONEN;
/** Bir mekânın istediği örgüler */
export const semtOrguleri = (t, S) => { const l = new Set([t.kapi, S.direk || 'lamba']), D = donen(t); for (const q of [...S.bina, ...(S.sag || []), ...(S.karsi || []), ...S.esya, ...(S.arka || []), ...(S.uzak || [])]) { l.add(q[0]); if (D[q[0]]) l.add(D[q[0]][0]); } for (const a of [...(S.bas || []).flat(), ...(S.anit || []).map(q => q.ad), ...(S.yanO || []), ...(S.gezen || []), S.ip, S.kenar, S.rihtim]) if (a) l.add(a); if (S.kopru) l.add('kopruKule'); if (S.balon) l.add('sicakBalon'); const H = havasi(S); if (H) l.add(H.ad); if (S.deniz && !t.sehir) for (const a of ['kayik', 'vapur', 'kizkulesi']) l.add(a); return [...l]; };
/** Bir temanın istediği bütün örgüler */
export const temaOrguleri = t => [...new Set([...(t.sehir ? [] : ['lamba']), ...t.semt.flatMap(S => semtOrguleri(t, S))])];
/** n: tane, h: kapladığı yükseklik, dus: düşme hızı, sav: savrulma, b: boy */
const HAVA = { kar: { ad: 'karT', n: 170, h: 13, dus: 1.5, sav: .5, b: .032 }, yagmur: { ad: 'damla', n: 150, h: 13, dus: 17, sav: 0, b: .036 }, yaprak: { ad: 'yaprakP', n: 110, h: 11, dus: .8, sav: 1.1, b: .1 }, ates: { ad: 'atesB', n: 46, h: 5, dus: .12, sav: 1.2, b: .035 } };
/** Şehir havayı kendisi de tarif edebilir: { ad, n, h, dus, sav, b, don: dönerek düşer, yanar: yanıp söner, egik: rüzgâr, r: renkler } */
const havasi = S => typeof S.hava === 'object' ? S.hava : HAVA[S.hava];

/** Ufuktaki anıtın yolda aldığı yer (kay) ve ne kadar battığı (batik 0-1). Bayrak, saat gibi anıta takılı parçalar da bununla ve yalnız kendi mekânında (burada) çizilir */
const anitKay = s => { const p = mod(max(0, s), SEMT_BOY), batik = s >= SEMT_BOY && p < 70 ? 1 - p / 70 : p > SEMT_BOY - 70 ? (p - SEMT_BOY + 70) / 70 : 0; return { kay: p * .02 - yum(batik) * 230, batik }; };
export class Dunya {
  constructor(c, tohum = 1, ilk = 0, tema = TEMA.istanbul) { this.c = c; this.ilk = ilk; this.tema = tema; this.r = rng(tohum ^ 0x5bd1e995); this.l = []; this.uc = [-14, -14, -14]; this.ilkler = (tema.semt[ilk % tema.semt.length].bas || []).map(q => q.slice()); this.arka = [-14, -14]; this.uzakS = [-10, -10]; this.esyaS = [-10, -7]; this.uret(ILERI); }
  sec(l) { let t = l.reduce((a, q) => a + q.at(-1), 0) * this.r(); for (const q of l) if ((t -= q.at(-1)) < 0) return q; return l[0]; }
  yer(s) { return this.tema.semt[semtNo(s, this.ilk, this.tema)]; }
  uret(kadar) {
    const r = this.r;
    for (const y of [0, 1]) while (this.uc[y] < kadar) {
      const s = this.uc[y], S = this.yer(s + 4), kalan = SEMT_BOY - mod(s, SEMT_BOY), L = y && S.sag || S.bina; if (y && S.deniz || !L.length) { this.uc[y] = s + 10; if (kalan < 14) this.uc[y] = s + kalan + 4; continue; } if (kalan < 11) { this.uc[y] = s + kalan + 4; continue; }
      let b = this.sec(L); for (let i = 0; i < 5 && (b[0] === this.sonB || b[0] === 'kutuphane' && s < 60); i++) b = this.sec(L); if (y && s < -10 && !S.deniz) b = L.find(q => q[0] === 'kutuphane') || b; const once = s < 90 && this.ilkler[y]?.shift(); if (once) b = L.find(q => q[0] === once) || b; this.sonB = b[0]; // Nerdy kütüphanenin önünden kaçar
      const w = b[1] + r() * .5; if (w > kalan - 2) { this.uc[y] = s + kalan + 4; continue; } this.l.push({ ad: b[0], s: s + w / 2, m: M.zincir(M.tasi((y ? 1 : -1) * (S.binaX || 7.3), .1, 0), y ? SAGA : SOLA), renk: renk(S.boya[floor(r() * S.boya.length)]), ek: r(), boy: w, don: donen(this.tema)[b[0]] }); this.uc[y] = s + w;
    }
    // suyun karşı kıyısı
    if (this.tema.sehir) while (this.uc[2] < kadar) { const s = this.uc[2], S = this.yer(s + 4), kalan = SEMT_BOY - mod(s, SEMT_BOY); if (!S.karsi || kalan < 11) { this.uc[2] = s + min(10, kalan + 5); continue; } let b = this.sec(S.karsi); if (b[0] === this.sonK) b = this.sec(S.karsi); this.sonK = b[0]; const w = b[1]; if (w > kalan - 2) { this.uc[2] = s + kalan + 4; continue; } this.l.push({ ad: b[0], s: s + w / 2, m: M.zincir(M.tasi(S.karsiX, (S.su ?? -.75) + .3, 0), SAGA), renk: renk(S.boya[floor(r() * S.boya.length)]), ek: r(), boy: w }); this.uc[2] = s + w; }
    // arka sıra: ön binaların üstünden görünen damlar
    for (const y of [0, 1]) while (this.arka[y] < kadar) { const s = this.arka[y], S = this.yer(s + 4), kalan = SEMT_BOY - mod(s, SEMT_BOY); if (!S.arka || y && S.deniz || kalan < 11) { this.arka[y] = s + min(10, kalan + 5); continue; } const [ad] = this.sec(S.arka); this.l.push({ ad, s: s + 4.6, m: M.zincir(M.tasi((y ? 1 : -1) * ((S.arkaX || 15.4) + r() * 1.6), .1, 0), y ? SAGA : SOLA), renk: renk(S.boya[floor(r() * S.boya.length)]), ek: r(), boy: 9 }); this.arka[y] = s + 9 + r() * 2.2; }
    // uzak manzara: kayalar, ağaçlar, tepeler
    for (const y of [0, 1]) while (this.uzakS[y] < kadar) { const s = this.uzakS[y], S = this.yer(s), kalan = SEMT_BOY - mod(s, SEMT_BOY); this.uzakS[y] = s + 3.4 + r() * 2.6; if (!S.uzak || y && S.deniz || kalan < 14 || SEMT_BOY - kalan < 10 && s > 20) continue; let t = S.uzak.reduce((a, q) => a + q[1], 0) * r(), b = S.uzak[0]; for (const q of S.uzak) if ((t -= q[1]) < 0) { b = q; break; } const b0 = 1 + (r() - .35) * b[4]; this.l.push({ ad: b[0], s, m: M.zincir(M.tasi((y ? 1 : -1) * (b[2] + r() * (b[3] - b[2])), .05, 0), M.dy(b[0] === 'yaylaEvi' || b[5] ? (y ? -1 : 1) * 1.2 : r() * 6.28), M.olc(b0)), renk: renk(S.boya[floor(r() * S.boya.length)]), ek: r(), boy: b[0] === 'dag' || b[3] > 45 ? 26 : 9 }); }
    for (const y of [0, 1]) while (this.esyaS[y] < kadar) {
      const s = this.esyaS[y], S = this.yer(s), yon = y ? 1 : -1; this.esyaS[y] = s + 14; this.l.push({ ad: S.direk || 'lamba', s, m: M.zincir(M.tasi(yon * (S.direkX || 4.72), .16, 0), y ? M.dy(PI) : BIR), boy: 1 });
      for (const d of [3.6, 7, 10.4]) if (r() < .74) {
        const e = this.sec(S.esya), u = this.tema.sehir && (e.length > 2 ? e[1] : {}); if (u) { if (u.orta && d !== 7) continue; this.l.push({ ad: e[0], s: s + d + r() * .8, m: M.zincir(M.tasi(yon * ((u.x || 5.6) + r() * (u.sac ?? .5)), .16, 0), M.dy(u.don ? r() * 6.28 : (y ? -1 : 1) * (u.yon ?? .75)), M.olc((u.b || 1) * (1 + (r() - .5) * (u.pay || 0)))), renk: u.r && renk(u.r[floor(r() * u.r.length)]), ek: r(), boy: u.boy || 2, don: donen(this.tema)[e[0]] }); continue; }
        let [ad] = e; if (ad === 'elektrik' && s < 14) ad = 'agac'; const x = ad === 'elektrik' ? 4.7 : AGAC.has(ad) ? 5.7 : 5.6 + r() * .7, don = ad === 'kedi' ? (y ? -1 : 1) * (.4 + r()) : ad === 'elektrik' ? 0 : ad === 'cayMasa' || ad === 'koknar' ? r() * 3 : (y ? -1 : 1) * (YARIM.has(ad) ? .85 : PI / 2);
        this.l.push({ ad, s: s + d + r() * .8, m: M.zincir(M.tasi(yon * x, .16, 0), M.dy(don), M.olc(ad === 'kedi' ? 1.25 : ad === 'koknar' ? .8 : 1)), boy: 2, don: DONEN[ad] }); if (ad.startsWith('semsiye')) this.l.push({ ad: 'cayMasa', s: this.l.at(-1).s, m: M.tasi(yon * x, .16, 0), boy: 2 });
      }
    }
  }
  /** s: koşucunun yeri, z: saat, kamY: kameranın yerden ne kadar yükseldiği, az: az hareket isteniyor */
  ciz(s, z, { kamY = 0, az = false } = {}) {
    const c = this.c, son = s + ILERI, bas = s - 13; this.uret(son + 20); this.l = this.l.filter(o => o.s + o.boy > bas - 4); const koy = (ad, os, m, rk, ek) => c.koy(ad, kaydir(m, s - os), rk, ek);
    for (const o of this.l) if (o.s - o.boy < son) { koy(o.ad, o.s, o.m, o.renk, o.ek); if (o.don) koy(o.don[0], o.s, M.carp(o.m, o.don[1](az ? 0 : z)), o.renk, o.ek); }
    for (let k = floor(bas / 10); k * 10 < son; k++) {
      const o = k * 10 + 5, S = this.yer(o), t = S.zeminTip || 0; koy('yol', o, BIR, S.yol, S.yolTip); koy(S.kenar || 'kaldirim', o, BIR, S.kaldirim, S.kaldirimTip);
      if (S.yanO) for (const [a, m] of [[S.yanO[0], AYNA], [S.yanO.at(-1), BIR]]) a && koy(a, o, m, S.zemin, t); else if (S.kopru) for (const m of [BIR, AYNA]) { koy('rihtim', o, m); koy('deniz', o, M.carp(M.tasi(0, KOPRU_Y, 0), m), S.deniz); } else if (S.deniz) { koy('yanSahil', o, BIR, S.zemin, t); koy(S.rihtim || 'rihtim', o, BIR); koy('deniz', o, S.su ? M.tasi(0, S.su + .75, 0) : BIR, S.deniz); } else koy('yan', o, BIR, S.zemin, t);
    }
    for (let k = max(1, floor(bas / SEMT_BOY)); k * SEMT_BOY < son; k++) if (k * SEMT_BOY > bas - 4) koy(this.tema.kapi, k * SEMT_BOY, BIR);
    if (this.tema.sehir) this.anit(s, z);
    for (let k = floor(bas / 28); k * 28 < son; k++) { const o = k * 28 + 10, S = this.yer(o), b = mod(o, SEMT_BOY); if (S.ip && b > 12 && b < SEMT_BOY - 12) koy(S.ip, o, S.ipDur ? BIR : M.zincir(M.tasi(0, .1 + sin(z * 1.3 + k) * .05, 0), M.dx(sin(z * 1.7 + k * 2) * .06), M.dy(k % 2 ? .12 : -.12))); }
    // mekânın içinde yeri belli olanlar: gemiler, köprü ayakları, balonlar
    for (const n of new Set([floor(max(0, bas) / SEMT_BOY), floor((s + 60) / SEMT_BOY), floor(max(0, son - 1) / SEMT_BOY)])) this.ozel(this.tema.semt[(max(0, n) + this.ilk) % this.tema.semt.length], max(0, n) * SEMT_BOY, s, z, bas, son, koy, az);
    if (!az) this.hava(s, z, kamY);
  }
  /** Ufuktaki anıtlar yola göre çok yavaş yaklaşır; mekân değişirken yuvarlak dünyanın ardına batar, yenisi oradan doğar */
  anit(s, z) {
    const n = floor(max(0, s) / SEMT_BOY), { kay } = anitKay(s);
    for (const A of this.tema.semt[(n + this.ilk) % this.tema.semt.length].anit || []) this.c.koy(A.ad, M.zincir(M.tasi(A.x || 0, A.y || 0, A.z + kay), M.dy(A.yon || 0), M.olc(A.b || 1)), A.renk, -2);
  }
  ozel(S, b, s, z, bas, son, koy, az) {
    if (this.tema.sehir) { S.gez?.({ koy, s, z: az ? 0 : z, b, bas, son, az, M, renk, kar: kar_, mod, ...anitKay(s), burada: b === floor(max(0, s) / SEMT_BOY) * SEMT_BOY }); return; }
    const dal = q => az ? 0 : sin(z * 1.1 + q) * .1;
    if (S.deniz) { const Y = S.kopru ? KOPRU_Y : 0, yan = S.kopru ? [1, -1] : [1];
      for (const q of yan) { for (let i = 0; i < 22; i++) { const o = b + 20 + i * 24 + (q < 0 ? 11 : 0); if (o > bas && o < son) koy('kayik', o, M.zincir(M.tasi(q * (12 + i * 7 % 13 + (Y ? 8 : 0)), Y - .85 + dal(i), 0), M.dy(i * 1.3), M.dz(dal(i * 2) * .6)), TEKNE[i % 4]); } const v = b + (q > 0 ? 330 : 210) - (s - b - (q > 0 ? 330 : 210)) * .7; if (v > bas - 40 && v < s + 230) koy('vapur', min(v, s + 146), M.zincir(M.tasi(q * 44, Y + .4 + dal(0), 0), M.dy(q * 1.25))); }
      for (const [o, x] of [[150, 58], [430, 64]]) { const q = b + o - (s - b - o) * .55; if (q > bas - 30 && q < s + 230) koy('kizkulesi', min(q, s + 148), M.tasi(x, Y + 1, 0)); } }
    if (S.kopru) for (const o of [142, 408]) if (b + o > bas - 130 && b + o < son + 126) koy('kopruKule', b + o, BIR);
    if (S.balon) for (let i = 0; i < 16; i++) { const o = b + 30 + i * 33, x = (i % 2 ? 1 : -1) * (17 + kar_(i + 3) * 30), y = 11 + kar_(i + 5) * 20; if (o > bas - 4 && o < son) koy('sicakBalon', o, M.zincir(M.tasi(x + dal(i) * 6, y + dal(i * 1.7) * 8, 0), M.dy((i % 2 ? -.4 : .4) + dal(i)), M.olc(1 + kar_(i) * .5))); }
  }
  /** Kar, yağmur, yaprak, ateşböceği: tanelerin dünyadaki yeri sabittir, kamera içlerinden geçer */
  hava(s, z, kamY) {
    const S = this.yer(s + 6), H = havasi(S); if (!H) return; if (H !== HAVA[S.hava]) return this.savur(H, s, z, kamY); const L = 46, taban = max(0, kamY - 4), n = this.c.golgeB > 1024 ? H.n : floor(H.n * .55);
    for (let i = 0; i < n; i++) { const a = kar_(i + 1), b = kar_(i + 301), d = kar_(i + 701), zz = mod(d * L + s, L) - 40, y = taban + mod(b * H.h - z * H.dus * (.75 + a * .5) - taban, H.h), x = (a - .5) * 26 + sin(z * (.6 + b) + i) * H.sav, u = H.b * (.7 + d * .7); this.c.koy(H.ad, S.hava === 'yagmur' ? M.zincir(M.tasi(x, y, zz), M.dz(.05), M.olc(u)) : S.hava === 'yaprak' ? M.zincir(M.tasi(x, y, zz), M.dy(z * 1.3 + i), M.dx(z * (1 + a) + i * 2), M.olc(u)) : M.zincir(M.tasi(x, y + (S.hava === 'ates' ? .4 : 0), zz), M.olc(u * (S.hava === 'ates' ? .35 + .65 * max(0, sin(z * (1.5 + a) + i * 3)) : 1))), S.hava === 'yaprak' ? YAPRAKR[i % 4] : undefined, -1); }
  }
  savur(H, s, z, kamY) {
    const L = 46, taban = max(0, kamY - 4), n = this.c.golgeB > 1024 ? H.n : floor(H.n * .55), R = H.R ||= H.r?.map(renk);
    for (let i = 0; i < n; i++) { const a = kar_(i + 1), b = kar_(i + 301), d = kar_(i + 701), zz = mod(d * L + s, L) - 40, y = taban + mod(b * H.h - z * H.dus * (.75 + a * .5) - taban, H.h) + .15, x = mod((a - .5) * 26 + z * (H.egik || 0) + 13, 26) - 13 + sin(z * (.6 + b) + i) * (H.sav || 0), u = H.b * (.7 + d * .7) * (H.yanar ? .3 + .7 * max(0, sin(z * (1.5 + a) + i * 3)) : 1); this.c.koy(H.ad, H.don ? M.zincir(M.tasi(x, y, zz), M.dy(z * 1.3 + i), M.dx(z * (1 + a) + i * 2), M.olc(u)) : M.zincir(M.tasi(x, y, zz), M.dz(H.yatik || 0), M.olc(u)), R?.[i % R.length], -1); }
  }
}
const KOPRU_Y = -8;
