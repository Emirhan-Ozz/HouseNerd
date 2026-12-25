// Elle yazılan ve üretilen içerik doğru mu: bulmacalar, ünlü oyunlar, dersler, açılışlar.   node test/icerik.mjs
import { Konum, uci, alinan } from '../assets/js/satranc.js';
import { BULMACALAR } from '../assets/js/bulmacalar.js';
import { UNLU } from '../assets/js/unlu.js';
import { TASLAR, GOREVLER, ALISTIRMA } from '../assets/js/dersler.js';
import { acilisListesi } from '../assets/js/acilislar.js';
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
console.log(`${ok} geçti, ${kotu.length} kaldı · ${BULMACALAR.length} bulmaca (${matSay} matın tekliği yeniden ispatlandı)`, konu); kotu.slice(0, 20).forEach(x => console.log('  ✗', x)); process.exit(kotu.length ? 1 : 0);
