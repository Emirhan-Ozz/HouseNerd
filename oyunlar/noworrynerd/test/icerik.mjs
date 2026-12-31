// İçerik denemesi:  node test/icerik.mjs   Katalog, sözlükler, tarifler ve günün üçlüsü tutarlı mı?
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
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
// Temalar: 14 adanın yer adı, simgesi, renkleri, ana sayfa sahnesi ve oyun havası var; okunurluk hesabı tutuyor; her resim yalnız kendi temasının seçicisinde.
{
  const TEMALAR = ['classic', 'classic-dark', 'aqua', 'neon', 'granite', 'chill', 'ruby', 'forest', 'retro', 'gold', 'stardust', 'ekim29', 'nisan23', 'xmas'], K = fileURLToPath(new URL('..', import.meta.url)), oku = f => readFileSync(join(K, f), 'utf8');
  const uyg = oku('assets/js/uygulama.js'), renk = oku('assets/css/tema.css'), ada = oku('assets/css/adalar.css').replace(/\/\*[\s\S]*?\*\//g, ''), html = oku('index.html'), sayfa = html.match(/adalar\.css\?v=(\d+)/)?.[1], cizim = readdirSync(join(K, 'assets/img/ada')), sahibi = f => TEMALAR.filter(t => f.startsWith(t + '-')).sort((a, b) => b.length - a.length)[0];
  const isik = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b; }, oran = (a, b) => { const [p, q] = [isik(a), isik(b)].sort((m, k) => k - m); return (p + .05) / (q + .05); };
  bak('ortak manzara kalktı', !/scenery\.css|holidays\.css|themefx\.js|theme-fx/.test(html)); bak('sahne kökü', html.includes('oyun-manzara ek-kalir" aria-hidden="true"'));
  const kural = [...ada.matchAll(/([^{}]+)\{([^{}]*)\}/g)], adlar = new Set();
  for (const t of TEMALAR) {
    const yer = uyg.match(new RegExp(`(?:'${t}'|\\b${t}): \\['([^']+)', '([^']+)'\\]`)); bak(t + ' yer adı iki dilli', yer?.[1] && yer?.[2] && !adlar.has(yer[1])); adlar.add(yer?.[1]);
    const simge = oku(`assets/img/tema/${t}.svg`); bak(t + ' simgesi küçük', simge.length < 2100 && /viewBox="0 0 64 64"/.test(simge));
    const v = Object.fromEntries([...(renk.match(new RegExp(`\\[data-theme="${t}"\\] \\{([^}]*)\\}`))?.[1] || '').matchAll(/--([\w-]+): (#\w{6})\b/g)].map(m => [m[1], m[2]]));
    for (const [a, z] of [['text', 'surface'], ['text', 'surface-2'], ['text', 'bg'], ['muted', 'surface'], ['muted', 'surface-2'], ['on-accent', 'accent'], ['accent-ink', 'surface'], ['on-present', 'present'], ['on-correct', 'correct'], ['ok-ink', 'surface'], ['danger', 'surface'], ['my', 'mt'], ['mm', 'mk'], ['mi', 'mk']]) bak(`${t} ${a} / ${z}`, v[a] && v[z] && oran(v[a], v[z]) >= 4.5);
    for (const a of ['l1', 'n1']) bak(`${t} başlık ${a} / kontur`, v[a] && v.l2 && oran(v[a], v.l2) >= 3);
    const benim = kural.filter(([, s]) => s.includes(`[data-theme="${t}"]`)), resim = new Set(benim.flatMap(([, , ic]) => [...ic.matchAll(/img\/ada\/([\w-]+)\.svg/g)].map(m => m[1])));
    bak(`${t} sahnesi (${resim.size} katman)`, resim.size >= 6 && ['en', 'boy', 'yapi', 'on'].every(a => resim.has(`${t}-${a}`))); bak(t + ' hareketli', benim.some(([, , ic]) => /animation: [\w-]+ /.test(ic)));
    const boy = cizim.filter(f => sahibi(f) === t).reduce((a, f) => a + statSync(join(K, 'assets/img/ada', f)).size, 0) / 1024; bak(`${t} ${boy.toFixed(0)} KB`, boy < 165);
    const h = (await import(`../assets/js/hava-${t}.js`)).default; bak(t + ' oyun havası', ['gunes', 'uzak', 'agac'].every(a => typeof h[a] === 'function') && h.gok.length === 2 && h.deniz.length === 4 && h.gece.length === 5 && h.duz.length === 2 && h.cim.length === 3 && h.serit.length === 3 && ['kum', 'ortu', 'tahta', 'tas', 'bahce'].every(a => /^#\w{6}$/.test(h[a]))); bak(t + ' lacivert yazı düz zeminde okunur', h.duz.every(c => oran('#14304a', c) >= 4.5));
  }
  for (const f of cizim) { const s = oku('assets/img/ada/' + f); bak(f + ' kullanılıyor', ada.includes(`img/ada/${f}?v=${sayfa}`)); bak(f + ' temiz', !/<(?:animate|set|script|image|foreignObject|text)\b|NaN|undefined|data:/.test(s) && !/https?:/.test(s.replaceAll('http://www.w3.org/', ''))); }
  for (const [, sec, ic] of kural) for (const [, f] of ic.matchAll(/img\/ada\/([\w-]+)\.svg/g)) { bak(f + ' var', cizim.includes(f + '.svg')); for (const q of sec.trim().split(/,(?![^(]*\))/)) bak(`${f} yalnız kendi temasında`, q.includes(`[data-theme="${sahibi(f)}"]`)); }
}
console.log(`${n - h}/${n} doğru`); process.exit(h ? 1 : 0);
