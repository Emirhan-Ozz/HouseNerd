// İçerik denemesi:  node test/icerik.mjs   Katalog, sözlükler, tarifler ve günün üçlüsü tutarlı mı?
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
globalThis.addEventListener ??= () => {}; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.document ??= { documentElement: { classList: { toggle() {} } }, addEventListener() {} };
const { OYUNLAR, GRUP, gunluk } = await import('../assets/js/oyunlar.js'), { YAGMUR, SISE } = await import('../assets/js/kelimeler.js'), { TARIF, YEMEK, TARIFSAY } = await import('../assets/js/yemekler.js'), { tohumla, karma } = await import('../assets/js/cekirdek.js');
let n = 0, h = 0; const bak = (ad, k) => { n++; if (!k) { h++; console.log('HATA', ad); } }, cift = a => Array.isArray(a) && a.length === 2 && a.every(x => typeof x === 'string' && x.trim());
bak('on sekiz oyun', OYUNLAR.length === 18 && new Set(OYUNLAR.map(o => o.id)).size === 18);
for (const o of OYUNLAR) { bak(o.id + ' dosyası', existsSync(new URL(`../assets/js/oyun/${o.id}.js`, import.meta.url))); bak(o.id + ' iki dilli', cift(o.ad) && cift(o.alt) && o.nasil.length === 3 && o.nasil.every(cift)); bak(o.id + ' eşikleri artıyor', o.esik.length === 3 && o.esik[0] < o.esik[1] && o.esik[1] < o.esik[2]); bak(o.id + ' grubu', GRUP[o.grup]); }
const TR = /^[A-ZÇĞİÖŞÜ]+$/, EN = /^[A-Z]+$/, duz = (v, f = []) => { if (typeof v === 'string') f.push(v); else if (v) for (const x of Object.values(v)) duz(x, f); return f; };
for (const [d, k] of [['tr', TR], ['en', EN]]) { const l = duz(YAGMUR[d]).flatMap(s => s.split(/\s+/)).filter(Boolean); bak(`yağmur ${d}: ${l.length} kelime`, l.length > 120); for (const w of l) bak(`yağmur ${d} "${w}"`, k.test(w.toLocaleUpperCase(d))); bak('şişe ' + d, duz(SISE[d]).length > 0); }
bak('54 tarif', TARIFSAY === 54 && TARIF.size === 54); const var_ = new Set(Object.keys(YEMEK).filter(k => YEMEK[k].temel)); for (let d = 1; d;) { d = 0; for (const [k, v] of TARIF) if (!var_.has(v) && k.split('+').every(x => var_.has(x))) { var_.add(v); d = 1; } } bak('her yemeğe ulaşılıyor', var_.size === Object.keys(YEMEK).length);
const r = k => tohumla(karma('noworry' + k)), say = {}; for (let i = 0; i < 400; i++) { const g = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), a = gunluk(g, r), b = gunluk(g, r); bak('üçlü ' + g, a.length === 3 && new Set(a).size === 3 && a.join() === b.join()); a.forEach(x => say[x] = (say[x] || 0) + 1); } bak('günlükte her uygun oyun çıkıyor', Object.keys(say).length === OYUNLAR.filter(o => !o.sonsuz && !o.kalici).length);
// Sıralama ölçüleri: kelime uzunluğuna dayanan tavanlar tutuyor, sunucu satırları listeyle aynı.
const uzun = l => Math.max(...l.map(w => [...w].length)), tavan = id => OYUNLAR.find(o => o.id === id).tablo.tavan;
for (const d of ['tr', 'en']) { bak('yağmur tavanı ' + d, tavan('yagmur') >= 1000 * (uzun(YAGMUR[d].flat()) * 30 + 30)); bak('şişe tavanı ' + d, tavan('sise') >= 300 * (uzun(SISE[d].flatMap(x => x[1].split(' '))) * 20 + 110)); }
for (const { id, tablo: t } of OYUNLAR) bak(id + ' tablosu', ['puan', 'tarif', 'cay'].includes(t.olcu) && t.yon === 'azalan' && cift(t.birim) && t.tavan > 0 && Number.isInteger(t.azSure) && t.azSure >= 0 && Array.isArray(t.goster));
bak('hn_oyun satırları oyunlar.js ile aynı', spawnSync(process.execPath, [fileURLToPath(new URL('../../../supabase/noworry-uret.mjs', import.meta.url)), '--kontrol']).status === 0);
console.log(`${n - h}/${n} doğru`); process.exit(h ? 1 : 0);
