// Elle yazılan ve üretilen içerik doğru mu: bulmacalar, ünlü oyunlar, dersler, açılışlar, taş takımları.   node test/icerik.mjs
import { Konum, uci, alinan } from '../assets/js/satranc.js';
import { BULMACALAR } from '../assets/js/bulmacalar.js';
import { UNLU } from '../assets/js/unlu.js';
import { TASLAR, GOREVLER, ALISTIRMA } from '../assets/js/dersler.js';
import { acilisListesi } from '../assets/js/acilislar.js';
import { TAKIMLAR, sembolSvg } from '../assets/js/taslar.js';
import { EK_TAKIMLAR, EK_RENK, PIKSEL } from '../assets/js/taslar-ek.js';
import { RENKLER } from './tahta-uret.mjs';
globalThis.document = { documentElement: { lang: 'tr' } };
let ok = 0; const kotu = [];
const dene = (ad, f) => { try { const r = f(); if (r === false) throw new Error('olmadı'); ok++; } catch (e) { kotu.push(ad + ': ' + e.message); } };
function matEden(k, n, hepsi = true) { const o = []; for (const h of k.uret([])) { if (!k.yap(h)) continue; const s = k.sahta(); let olur = n > 1 || s, c = 0; if (olur) { for (const x of k.uret([]).sort((a, b) => (alinan(b) ? 1 : 0) - (alinan(a) ? 1 : 0))) { if (!k.yap(x)) continue; c++; olur = n > 1 && matEden(k, n - 1, false).length > 0; k.geri(); if (!olur) break; } if (!c) olur = s; } k.geri(); if (olur) { o.push(h); if (!hepsi) break; } } return o; }
const no = new Set(), konu = {};
let matSay = 0;
for (const b of BULMACALAR) dene('bulmaca ' + b.no, () => {
  if (no.has(b.no)) throw new Error('numara iki kez'); no.add(b.no); b.konular.forEach(k => { konu[k] = (konu[k] || 0) + 1; });
  if (b.hamleler.length % 2 || b.hamleler.length < 2) throw new Error('hamle sayısı ' + b.hamleler.length);
  const k = new Konum(b.fen), mat = b.konular.find(x => /^mat\d/.test(x));
  b.hamleler.forEach((u, i) => { const m = k.uciOku(u); if (!m || uci(m) !== u) throw new Error('kural dışı ' + u);
    if (i === 1 && mat && +mat[3] <= 2) { const l = matEden(k, +mat[3]).map(uci); matSay++; if (l.length !== 1 || l[0] !== u) throw new Error('mat tek değil: ' + l); }
    k.yap(m); });
  if (mat && k.sonuc()?.tur !== 'mat') throw new Error('mat ile bitmiyor'); if (!(b.puan >= 400 && b.puan <= 3000)) throw new Error('puan ' + b.puan);
});
UNLU.forEach(u => dene('ünlü ' + u.ad[0], () => { const k = new Konum(); for (const s of u.h.split(' ')) { const m = k.sanOku(s); if (!m) throw new Error('hamle ' + s); if (k.san(m) !== s) throw new Error(`${s} yerine ${k.san(m)}`); k.yap(m); } const mat = u.h.endsWith('#'); if (mat !== (k.sonuc()?.tur === 'mat')) throw new Error('mat değil'); }));
// sayfa-ogren.js tarayıcı parçaları çeker; iki saf işlevi metinden al
import { readFileSync } from 'node:fs';
const kay = readFileSync(new URL('../assets/js/sayfa-ogren.js', import.meta.url), 'utf8'), dilim = kay.slice(kay.indexOf('const say = ad'), kay.indexOf('function yildiz(')).replace(/export /g, '');
const enAz = new Function(dilim + '; return enAz;')();
TASLAR.forEach(t => t.b.forEach((b, i) => dene(`ders ${t.id}${i + 1}`, () => { const n = enAz(t.id, b); if (!n) throw new Error('çözülemiyor'); process.stdout.write(`${t.id}${i + 1}:${n} `); })));
console.log();
GOREVLER.forEach(g => dene('görev ' + g.id, () => { const k = new Konum(g.fen), l = k.hamleler().map(m => k.san(m)).filter(g.olur); if (!l.length) throw new Error('çözüm yok'); console.log('görev', g.id, l.join(' ')); }));
ALISTIRMA.forEach(a => dene('alıştırma ' + a.id, () => { const k = new Konum(a.fen); return !k.sonuc() && k.hamleler().length > 0; }));
acilisListesi().forEach(a => dene('açılış ' + a.ad, () => { const k = new Konum(); a.hamleler.forEach(s => { const m = k.sanOku(s); if (!m) throw new Error(s); k.yap(m); }); }));
// Taş takımları: her takımda iki rengin altı taşı da çizili, birbirinden farklı ve her tahtada seçiliyor
const uygulama = readFileSync(new URL('../assets/js/uygulama.js', import.meta.url), 'utf8'), takimAdlari = uygulama.match(/const TAKIM_AD = \{(.*)\};/)[1];
dene('taş takımı listesi', () => { if (new Set(TAKIMLAR).size !== TAKIMLAR.length) throw new Error('iki kez'); for (const t of ['canli', 'klasik', 'harf', ...EK_TAKIMLAR]) if (!TAKIMLAR.includes(t)) throw new Error(t + ' listede yok'); if (EK_TAKIMLAR.length < 4) throw new Error('en az 4 ek takım'); });
for (const dil of ['tr', 'en']) {
  const svg = sembolSvg(dil), semboller = [...svg.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">(.*?)<\/symbol>/g)], harita = new Map(semboller.map(m => [m[1], m[3]])), kimlikler = [...svg.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  dene(`semboller ${dil}`, () => { if (new Set(kimlikler).size !== kimlikler.length) throw new Error('aynı kimlik iki kez'); if (/NaN|undefined|Infinity|\[object/.test(svg)) throw new Error('bozuk değer'); for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) if (!kimlikler.includes(id)) throw new Error('tanımsız geçiş ' + id); });
  for (const t of TAKIMLAR) dene(`takım ${t} ${dil}`, () => {
    if (!new RegExp(`\\b${t}: \\['[^']+', '[^']+'\\]`).test(takimAdlari)) throw new Error('ayarlarda adı yok');
    const cizimler = ['w', 'b'].flatMap(w => [...'PNBRQK'].map(p => { const c = harita.get(`${t}-${w}${p}`); if (!c || !/<(path|circle|rect|text)\b/.test(c)) throw new Error(`${w}${p} eksik`); return c; }));
    if (new Set(cizimler).size !== 12) throw new Error('iki taş aynı çizilmiş');
  });
}
dene('piksel ızgarası', () => {
  const dizi = Object.entries(PIKSEL);
  if (dizi.length !== 6) throw new Error('altı taş değil');
  for (const [t, h] of dizi) if (h.some(s => !/^[.#]{14}$/.test(s)) || h.length > 17) throw new Error(t + ' satırı bozuk');
  const dolu = h => new Set(h.flatMap((s, y) => [...s].flatMap((c, x) => c === '#' ? [x + ',' + (y + 17 - h.length)] : [])));
  dizi.forEach(([a, h], i) => dizi.slice(i + 1).forEach(([b, j]) => { const x = dolu(h), y = dolu(j), fark = [...x].filter(k => !y.has(k)).length + [...y].filter(k => !x.has(k)).length; if (fark < 16) throw new Error(`${a} ile ${b} çok benziyor: ${fark} kare`); }));
});
const isik = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((t, c, i) => t + c * [.2126, .7152, .0722][i], 0);
const kontrast = (a, b) => { const [x, y] = [isik(a), isik(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
for (const t of EK_TAKIMLAR) dene('karşıtlık ' + t, () => {
  const { w, b } = EK_RENK[t];
  if (kontrast(w.dolgu[1], b.dolgu[1]) < 7) throw new Error('açık ve koyu taş yakın');
  for (const [ad, r, ayrac] of [['açık', w, w.kenar], ['koyu', b, b.hale]]) {
    if (kontrast(r.dolgu[1], ayrac) < 7) throw new Error(ad + ' taşın dolgusu kenarından ayrılmıyor');
    for (const [tahta, k] of Object.entries(RENKLER)) for (const kare of [k.acik, k.koyu]) { const o = Math.max(kontrast(r.dolgu[1], kare), kontrast(ayrac, kare)); if (o < 3) throw new Error(`${ad} taş ${tahta} karesinde seçilmiyor ${o.toFixed(2)}`); }
  }
});
console.log(`${ok} geçti, ${kotu.length} kaldı · ${BULMACALAR.length} bulmaca (${matSay} matın tekliği yeniden ispatlandı)`, konu); kotu.slice(0, 20).forEach(x => console.log('  ✗', x)); process.exit(kotu.length ? 1 : 0);
