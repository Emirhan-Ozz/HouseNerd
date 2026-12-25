// Bulmaca üretir. İki adım:
//   node test/bulmaca-uret.mjs ara <tohum> <saniye> <dosya>   motoru kendi kendine oynatır, adayları dosyaya ekler (çekirdek başına bir işçi)
//   node test/bulmaca-uret.mjs mat <tohum> <saniye> <dosya>   yalnızca mat bulmacaları; matın en kısa ve tek olduğu bütün hamleler denenerek ispatlanır
//   node test/bulmaca-uret.mjs yaz <dosya>                    adayları eler, assets/js/bulmacalar.js dosyasını yazar
//
// Aday: rakip hata yaptı, sırası gelenin kazandıran TEK hamlesi var. Çözüm, her adımda tek doğru hamle kaldığı sürece uzar.
// Zorluk puanı bilgisayarın tahminidir (çözüm boyu, feda, sessiz hamle, motorun kaçıncı derinlikte gördüğü); insanla ölçülmedi.
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Konum, P, N, R, Q, K, nereden, nereye, alinan, terfi, uci, kareNo } from '../assets/js/satranc.js';
import { Motor, rakipHamlesi, matMi, matHamle, MAT, DEGER } from '../assets/js/motor.js';
import { acilisListesi } from '../assets/js/acilislar.js';

const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const malzeme = (k, w) => { let n = 0; for (let s = 0; s < 120; s++) if (!(s & 0x88) && k.t[s] && (k.t[s] & 7) !== K) n += (k.t[s] >> 3) === w ? DEGER[k.t[s] & 7] : -DEGER[k.t[s] & 7]; return n; };
const tasSayisi = k => { let n = 0; for (let s = 0; s < 120; s++) if (!(s & 0x88)) { const p = k.t[s] & 7; if (p > P && p < K) n++; } return n; };

/** Mat varken ikinci hamle ne kadar iyi olabilir: 1 hamlelik matta yalnızca ikinci bir hemen mat bozar */
const matEsik = p => [0, a1(1), 900, 600, 500, 500][matHamle(p)] || 0;
function a1(n) { return MAT - 2 * n; }

/** k: çözenin sırası. Tek doğru hamleli çözümü kurar ya da null */
function coz(m, k, derin) {
  const yol = [], boy = k.yigin.length, w = k.sira, once = malzeme(k, w);
  let mat = false, ilkPuan = 0;
  try {
    for (let i = 0; i < 6; i++) {
      const s = m.ara(k, { dugum: i ? derin : derin * 3, coklu: 2 }), [a, b] = s.yollar, son = k.hamleler();
      const am = matMi(a.puan) && a.puan > 0;
const tek = am ? !b || b.puan < matEsik(a.puan) : a.puan >= 200 && (!b || (b.puan < 90 && a.puan - b.puan >= 200)); // ikinci hamle de kazandırıyorsa bulmaca değil
      if (!i) { if (!tek || son.length < 3) return null; ilkPuan = a.puan; mat = am; }
      else if (mat && !am) return null; // mat kaçtı: motor ilk adımda yanılmış
      else if (mat && matHamle(a.puan) === 1) { yol.push(a.pv[0]); k.yap(a.pv[0]); return { yol, mat: true, w, once, puan: ilkPuan }; }
      else if (mat && b && matMi(b.puan) && b.puan > 0) return null; // iki ayrı mat yolu: tek doğru cevap yok
      else if (!tek) break;
      yol.push(a.pv[0]); k.yap(a.pv[0]);
      if (!k.hamleler().length) return mat ? { yol, mat: true, w, once, puan: ilkPuan } : null;
      const y = m.ara(k, { dugum: derin }).yollar[0].pv[0];
      yol.push(y); k.yap(y);
    }
    if (mat) return null;
    while (yol.length % 2 === 0) { yol.pop(); k.geri(); }
    return yol.length ? { yol, mat: false, w, once, puan: ilkPuan } : null;
  } finally { while (k.yigin.length > boy) k.geri(); }
}

/** Sırası gelen n hamlede zorla mat edebilir mi: eden ilk hamlelerin listesi */
function matEden(k, n, hepsi = true) {
  const o = [];
  for (const h of k.uret([])) {
    if (!k.yap(h)) continue;
    const sahta = k.sahta(); let olur = n > 1 || sahta, cevap = 0;
    if (olur) { const l = k.uret([]); l.sort((a, b) => (alinan(b) ? 1 : 0) - (alinan(a) ? 1 : 0)); for (const c of l) { if (!k.yap(c)) continue; cevap++; olur = n > 1 && matEden(k, n - 1, false).length > 0; k.geri(); if (!olur) break; } if (!cevap) olur = sahta; }
    k.geri();
    if (olur) { o.push(h); if (!hepsi) break; }
  }
  return o;
}
function matKur(k, enCok) {
  let n = 1, l = []; for (; n <= enCok; n++) if ((l = matEden(k, n)).length) break;
  if (l.length !== 1 || k.hamleler().length < 4) return null;
  const yol = [], boy = k.yigin.length, w = k.sira, once = malzeme(k, w);
  try {
    for (;;) {
      yol.push(l[0]); k.yap(l[0]); if (n === 1) return { yol, mat: true, w, once };
      n--; // savunan en uzun dayanan, eşitse taş alan hamleyi seçer
      const c = k.hamleler().map(h => { k.yap(h); let u = 1; while (u <= n && !matEden(k, u, false).length) u++; const kac = u === n ? matEden(k, u).length : 9; k.geri(); return [h, u * 100 - kac * 5 + (alinan(h) ? 2 : 0)]; }).sort((a, b) => b[1] - a[1])[0][0];
      yol.push(c); k.yap(c); l = matEden(k, n); if (l.length !== 1 && n > 1) return null;
    }
  } finally { while (k.yigin.length > boy) k.geri(); }
}

function temala(k, c, m) {
  const t = new Set(), boy = k.yigin.length, w = c.w, cozen = (c.yol.length + 1) / 2;
  if (c.mat) t.add('mat' + Math.min(cozen, 4));
  const n = tasSayisi(k); t.add(n <= 6 ? 'oyunsonu' : k.tam <= 11 ? 'acilis' : 'ortaoyun');
  c.yol.forEach((h, i) => {
    const a = nereden(h), b = nereye(h), tur = k.t[a] & 7, sakin = !alinan(h) && !terfi(h);
    if (i % 2 === 0) {
      if (terfi(h)) t.add('terfi');
      m.k = k; if (tur !== P && m.takas(h) <= -200) t.add('feda');
      k.yap(h);
      const sahta = k.sahta(), sah = k.sah[k.sira];
      if (sahta) {
        k.t[b] &= 0; const baska = k.saldiri(sah, w); k.t[b] = (terfi(h) || tur) + w * 8; if (baska) { t.add('acarak'); }
      }
      if (sakin && !sahta && k.hamleler().length) t.add('sessiz');
      // Çatal: oynanan taş aynı anda iki değerli hedefi vuruyor
      if (!(c.mat && i === c.yol.length - 1)) {
        let hedef = 0; const y = new Konum(k.fen()); y.sira ^= 1; y.ep = -1;
        for (const x of y.uret([], true)) if (nereden(x) === b) { const v = alinan(x) & 7; if (v === K || DEGER[v] > DEGER[terfi(h) || tur] + 50 || (v !== P && !k.saldiri(nereye(x), w ^ 1))) hedef++; }
        if (sahta && hedef < 2 && hedef && !y.uret([], true).some(x => nereden(x) === b && (alinan(x) & 7) === K)) hedef++;
        if (hedef > 1 && (tur === N || tur === P || tur === Q || i < c.yol.length - 1)) t.add('catal');
      }
      if (c.mat && i === c.yol.length - 1) {
        const sy = sah >> 4;
        if (tur === N && [1, -1, 16, -16, 15, 17, -15, -17].every(d => (sah + d) & 0x88 || (k.t[sah + d] && k.t[sah + d] >> 3 === k.sira))) t.add('bogma');
        else if ((tur === R || tur === Q) && b >> 4 === sy && sy === (k.sira ? 7 : 0)) t.add('sonsira');
      }
    } else k.yap(h);
  });
  if (!c.mat && c.yol.length === 1 && alinan(c.yol[0])) { while (k.yigin.length > boy) k.geri(); if (!k.saldiri(nereye(c.yol[0]), w ^ 1)) t.add('asili'); }
  while (k.yigin.length > boy) k.geri();
  return [...t];
}

function zorluk(k, c, tema, m) {
  const cozen = (c.yol.length + 1) / 2; let p = 520 + (cozen - 1) * 230;
  if (tema.includes('feda')) p += 190; if (tema.includes('sessiz')) p += 240; if (tema.includes('asili')) p -= 60; if (c.mat) p -= 60;
  if (!alinan(c.yol[0])) p += 90;
  k.yap(c.yol[0]); const sah = k.sahta(); k.geri(); if (!sah) p += 110;
  let d = 1; m.temizle(); for (; d < 9; d++) if (m.ara(k, { derinlik: d }).yollar[0].pv[0] === c.yol[0]) break;
  p += (d - 1) * 75 + Math.min(k.hamleler().length, 45) * 4;
  return Math.max(400, Math.min(2500, Math.round(p)));
}

if (!isMainThread) {
  const { tohum, bitis, mat } = workerData, r = rng(tohum), m = new Motor(17), ac = acilisListesi().filter(a => a.hamleler.length > 3 && !/#$/.test(a.hamleler.at(-1)));
  while (Date.now() < bitis) {
    const k = new Konum(); for (const s of ac[Math.floor(r() * ac.length)].hamleler) k.yap(k.sanOku(s));
    let onceki = 0; m.temizle();
    while (Date.now() < bitis && !k.sonuc() && k.yigin.length < 6 * 130) {
      // Hata bol olsun diye zayıf oynat; önce ucuz bakış, puan sıçradıysa iki yollu arama
      const f = k.fen(), h = rakipHamlesi(m, k, r() < .75 ? 3 : 4, r);
      k.yap(h); if (k.sonuc()) break;
      const bak = m.ara(k, { dugum: mat ? 5000 : 2500 }).yollar[0];
      if (mat) {
        if (!(bak.puan > 0 && matMi(bak.puan) && matHamle(bak.puan) <= 4)) continue;
        const yeni = new Konum(k.fen()), c = matKur(yeni, matHamle(bak.puan)); if (!c) { if (r() < .5) break; continue; }
        const tema = temala(yeni, c, m); parentPort.postMessage([f, [h, ...c.yol].map(uci).join(' '), zorluk(yeni, c, tema, m), tema.join(' ')].join('|')); break;
      }
      if (bak.puan < 180 || onceki < -260) { onceki = Math.max(-2000, Math.min(2000, bak.puan)); if (Math.abs(onceki) > 700 && r() < .3) break; continue; }
      const s = m.ara(k, { dugum: 14000, coklu: 2 }), [a, b] = s.yollar;
      // onceki: hata yapılmadan önce hamleyi yapanın puanı
      if (b && a.puan >= 200 && (matMi(a.puan) ? matHamle(a.puan) <= 5 && b.puan < matEsik(a.puan) : b.puan < 110)) {
        const yeni = new Konum(k.fen()), c = coz(m, yeni, 70000);
        if (c) { const tema = temala(yeni, c, m), p = zorluk(yeni, c, tema, m); parentPort.postMessage([f, [h, ...c.yol].map(uci).join(' '), p, tema.join(' ')].join('|')); onceki = -a.puan; continue; }
      }
      onceki = Math.max(-2000, Math.min(2000, a.puan)); if (Math.abs(onceki) > 900 && r() < .5) break;
    }
  }
} else if (process.argv[2] === 'ara' || process.argv[2] === 'mat') {
  const [, , , tohum = 1, sn = 50, dosya] = process.argv, isci = Math.max(1, availableParallelism() - 4), bitis = Date.now() + sn * 1000; let n = 0;
  await Promise.all(Array.from({ length: isci }, (_, i) => new Promise((ok, hata) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { tohum: tohum * 1000 + i, bitis, mat: process.argv[2] === 'mat' } }); w.on('message', s => { appendFileSync(dosya, s + '\n'); n++; }); w.on('error', hata); w.on('exit', ok); })));
  console.log(n + ' aday');
} else if (process.argv[2] === 'yaz') {
  const gorulen = new Set(), hepsi = readFileSync(process.argv[3], 'utf8').trim().split('\n').map(s => s.split('|')).filter(([f, h]) => { const k = new Konum(f); k.yap(k.uciOku(h.split(' ')[0])); const a = k.yerlesim(); if (gorulen.has(a)) return false; gorulen.add(a); return true; }).map(([f, h, p, t]) => ({ f, h, p: +p, t: t.split(' ') }));
  const r = rng(41), karis = l => l.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  // Tek hamlelik "boştaki taşı al" bulmacaları azınlıkta kalsın; her zorluk diliminden benzer sayıda alınsın
  const uygun = karis(hepsi).filter(x => !x.t.includes('asili') || r() < .22).filter(x => !x.t.includes('mat1') || r() < .5), dilim = {};
  const sec = uygun.filter(x => { const d = Math.min(Math.floor(x.p / 200), 10); dilim[d] = (dilim[d] || 0) + 1; return dilim[d] <= 120; }).sort((a, b) => a.p - b.p);
  const say = {}; sec.forEach(x => x.t.forEach(t => { say[t] = (say[t] || 0) + 1; }));
  writeFileSync(new URL('../assets/js/bulmacalar.js', import.meta.url), `// node test/bulmaca-uret.mjs yazdı, elle değiştirme. ${sec.length} bulmaca, kolaydan zora.\n// Satır: rakibin hatasından önceki konum | rakibin hatası ve çözüm | tahmini zorluk | konular\nexport const BULMACALAR = \`\n${sec.map(x => [x.f.replace(/ \d+ (\d+)$/, ' 0 $1'), x.h, x.p, x.t.join(' ')].join('|')).join('\n')}\n\`.trim().split('\\n').map((s, no) => { const [fen, h, p, t] = s.split('|'); return { no, fen, hamleler: h.split(' '), puan: +p, konular: t.split(' ') }; });\n`);
  console.log(hepsi.length, 'adaydan', sec.length, 'bulmaca', say, dilim);
}
