// İçerik denetimi: node test/icerik.mjs  — dosya yolları, simgeler, iki dil, araba ve dünya kayıtları
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { dirname, join } from 'node:path';
const K = join(dirname(fileURLToPath(import.meta.url)), '..'), oku = f => readFileSync(join(K, f), 'utf8'); let iyi = 0; const kotu = [], t = (s, ad) => { s ? iyi++ : kotu.push(ad); };
const { ARABA } = await import('../assets/js/araclar.js?v=18'), { DUNYALAR } = await import('../assets/js/motor.js?v=18'), { DUNYA } = await import('../assets/js/dunyalar.js?v=18').catch(() => ({ DUNYA: null }));
const js = readdirSync(join(K, 'assets/js')).filter(f => f.endsWith('.js')), hepsi = js.map(f => [f, oku('assets/js/' + f)]), html = oku('index.html');
// dosya yolları
const yol = new Set([...html.matchAll(/(?:src|href|content)="((?:assets\/|\.\.?\/)[^"#?]+)/g)].map(m => m[1])); for (const y of yol) t(existsSync(join(K, y)), 'index.html dosyası yok: ' + y); for (const [f, s] of hepsi) for (const m of s.matchAll(/(?:from|import\()\s*'(\.\/[^'?]+)/g)) t(existsSync(join(K, 'assets/js', m[1])), `${f} dosyası yok: ${m[1]}`);
// sürümler tek olmalı
const sur = new Set([html, ...hepsi.map(h => h[1])].flatMap(s => [...s.matchAll(/([\w./-]*)\?v=(\d+)/g)].filter(m => !m[1].includes('ortak/')).map(m => m[2]))); t(sur.size === 1, 'sürüm karışık: ' + [...sur]);
// simgeler
const sm = new Set([...oku('assets/img/icons.svg').matchAll(/id="([^"]+)"/g)].map(m => m[1])); for (const [f, s] of hepsi) for (const m of s.matchAll(/simge\('([^']+)'/g)) t(sm.has(m[1]), `${f} simgesi yok: ${m[1]}`);
// resimler
for (const a in ARABA) t(existsSync(join(K, `assets/img/araba/${a}.webp`)), 'araba resmi yok: ' + a); for (const d of DUNYALAR) t(existsSync(join(K, `assets/img/dunya/${d}.webp`)), 'dünya resmi yok: ' + d); t(existsSync(join(K, 'assets/img/kapak.jpg')), 'kapak yok');
// arabalar: pahalı olan daha hızlı, daha çok puan veriyor; şerit değiştirme de genelde kısalıyor
const L = Object.entries(ARABA); for (let i = 1; i < L.length; i++) { const [a, x] = L[i - 1], [b, y] = L[i]; t(y.para > x.para, `${b} fiyatı ${a}'dan düşük`); t(y.ust > x.ust, `${b} hızı ${a}'dan düşük`); t(y.carp > x.carp, `${b} çarpanı ${a}'dan düşük`); } t(L.at(-1)[1].donus < L[0][1].donus / 2, 'son araba şeritte iki kat hızlı değil');
for (const [a, o] of L) { t(o.ad.length === 2 && o.soz.length === 2 && o.soz.every(s => s.length > 5), 'araba yazısı eksik: ' + a); } if (DUNYA) for (const d of DUNYALAR) t(DUNYA[d] && DUNYA[d].ad.length === 2 && DUNYA[d].soz.length === 2, 'dünya yazısı eksik: ' + d);
// iki dil: T( ile başlayan her yazının İngilizcesi de var, Türkçe harf taşımıyor
let say = 0; for (const [f, s] of hepsi) for (const m of s.matchAll(/\bT\('((?:[^'\\]|\\.)*)',\s*'((?:[^'\\]|\\.)*)'\)/g)) { say++; t(!/[çğışÇĞİŞ]/.test(m[2]), `${f} İngilizcesi Türkçe: ${m[2]}`); t(!/[—]/.test(m[1] + m[2]), `${f} uzun çizgi: ${m[1]}`); } t(say > 80, 'yazı sayısı az: ' + say);
// yolda toplanan kelimeler: iki dilde aynı sayıda ve aynı uzunlukta, tekrarsız, küpü ve karosu çizilen harflerden
{ const { KELIME, HARFLER, harfRenk } = await import('../assets/js/kelime.js?v=18'), { tr, en } = KELIME; t(tr[0] === 'NERD' && en[0] === 'NERD', 'ilk kelime NERD değil'); t(tr.length === en.length && tr.length >= 30, 'kelime sayısı ' + tr.length + '/' + en.length); for (const l of [tr, en]) t(new Set(l).size === l.length, 'kelime tekrar ediyor'); tr.forEach((w, n) => { t(w.length === en[n]?.length, `${w} ile ${en[n]} aynı uzunlukta değil`); t(w.length >= 4 && w.length <= 8, w + ' uzunluğu uygun değil'); t(w === w.toLocaleUpperCase('tr') && /^[A-Z]+$/.test(en[n]), 'yazım: ' + w + ' ' + en[n]); }); for (const h of [...tr, ...en].join('')) t(HARFLER.includes(h) && /^#[0-9a-f]{6}$/.test(harfRenk(h)), 'harf çizilmiyor: ' + h); }
// gizli bilgi ve başka oyunun verisi yok
for (const [f, s] of hepsi) { t(!/service_role|sb_secret/.test(s), f + ' gizli anahtar içeriyor'); t(!/setItem\('wn_/.test(s), f + ' WordNerd verisine yazıyor'); }
const bayt = d => readdirSync(d, { withFileTypes: true }).reduce((a, e) => a + (e.isDirectory() ? bayt(join(d, e.name)) : statSync(join(d, e.name)).size), 0), kb = Math.round(bayt(join(K, 'assets')) / 1024); t(kb < 1500, 'oyun çok ağır: ' + kb + ' KB');
console.log(`içerik: ${iyi} iyi, ${kotu.length} kötü (${say} çift dilli yazı, ${kb} KB)`); for (const k of kotu) console.log('  -', k); process.exit(kotu.length ? 1 : 0);
