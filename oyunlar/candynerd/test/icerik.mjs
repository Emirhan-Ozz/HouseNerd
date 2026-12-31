// On dört dükkânın denetimi: yer adı, simge, renkler, sahne, tepsi, boyut.   node --test test/icerik.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const K = join(dirname(fileURLToPath(import.meta.url)), '..'), oku = f => readFileSync(join(K, f), 'utf8');
const css = oku('assets/css/dukkan.css').replace(/\/\*[\s\S]*?\*\//g, ''), renkler = oku('assets/css/tema.css').replace(/\/\*[\s\S]*?\*\//g, ''), html = oku('index.html');
const S = html.match(/uygulama\.js\?v=(\d+)/)[1];
const TEMALAR = [...oku('../ortak/js/tema.js').match(/export const TEMALAR = ([\s\S]*?\]\]);/)[1].matchAll(/\[+'([\w-]+)', '/g)].map(m => m[1]);
globalThis.document = { documentElement: { dataset: {} } };
const { YER, TEPSI } = await import(`../assets/js/dukkan.js?v=${S}`), { SEKERLER, RENKLER } = await import(`../assets/js/sekerler.js?v=${S}`);
const cizimler = readdirSync(join(K, 'assets/img/dukkan')), sahibi = f => TEMALAR.filter(t => f.startsWith(t + '-')).sort((a, b) => b.length - a.length)[0];

const rgb = c => { c = c.slice(1); if (c.length === 3) c = [...c].map(q => q + q).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
const isik = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const kontrast = (a, b) => { const [p, q] = [isik(a), isik(b)].sort((m, n) => n - m); return (p + .05) / (q + .05); };
/** Temanın tema.css'teki bütün değişkenleri (birkaç kuralda olabilir) */
const palet = t => Object.fromEntries([...renkler.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, sec]) => sec.trim().split(',').some(q => q.trim() === `[data-theme="${t}"]` || q.trim() === `html[data-theme="${t}"]`)).flatMap(([, , ic]) => [...ic.matchAll(/(--[\w-]+):\s*([^;]+)/g)].map(m => [m[1], m[2].trim()])));

test('on dört temanın yer adı iki dilde', () => {
  assert.equal(TEMALAR.length, 14);
  assert.deepEqual(Object.keys(YER).sort(), [...TEMALAR].sort());
  assert.deepEqual(Object.keys(TEPSI).sort(), [...TEMALAR].sort());
  for (const [t, [tr, en]] of Object.entries(YER)) { assert.ok(tr && en && tr !== en, t); assert.doesNotMatch(en, /[çğışÇĞİŞ]/, t); assert.doesNotMatch(tr + en, /[—–]/, t); }
  assert.equal(new Set(Object.values(YER).flat()).size, 28, 'aynı yer iki temada');
});

test('her temanın simgesi var, küçük ve kendi başına', () => {
  assert.deepEqual(readdirSync(join(K, 'assets/img/tema')).sort(), TEMALAR.map(t => t + '.svg').sort());
  assert.match(oku('assets/js/uygulama.js'), new RegExp(`temaYeri: YER, temaSimge: t => \`assets/img/tema/\\$\\{t\\}\\.svg\\?v=${S}\``));
  for (const t of TEMALAR) { const s = oku(`assets/img/tema/${t}.svg`); assert.ok(s.length < 1600, `${t} ${s.length}`); assert.match(s, /^<svg [^>]*viewBox="0 0 64 64"/, t); }
});

test('renkler dolu ve okunur: yazı en az 4,5, logo kendi konturunda en az 3', () => {
  for (const t of TEMALAR) {
    const p = palet(t);
    for (const ad of ['--bg-top', '--bg', '--bg-bottom', '--surface', '--text', '--muted', '--accent', '--on-accent', '--accent-ink', '--l1', '--l3', '--n1', '--n3', '--d1', '--d2', '--d3', '--dy']) assert.match(p[ad] ?? '', /^#[\da-f]{3,8}$/i, `${t} ${ad}`);
    const en = (a, b, k) => { const v = kontrast(rgb(p[a]), rgb(p[b])); assert.ok(v >= k, `${t} ${a} / ${b} ${v.toFixed(2)}`); };
    en('--text', '--surface', 4.5); en('--text', '--bg', 4.5); en('--muted', '--surface', 4.5); en('--on-accent', '--accent', 4.5); en('--accent-ink', '--surface', 4.5);
    en('--dy', '--d1', 4.5); en('--dy', '--d2', 4.5);
    en('--l1', p['--lk'] ? '--lk' : '--l3', 3); en('--n1', p['--nk'] ? '--nk' : '--n3', 3);
  }
});

test('tepsinin gözleri altı şekerden, bakır tepsideki kadar ayrılır', () => {
  const enAz = ({ zemin, goz }) => Math.min(...zemin.flatMap(z => [.12, .2].flatMap(a => { const g = goz.split(',').map(Number), c = rgb(z).map((v, i) => v * (1 - a) + g[i] * a); return SEKERLER.slice(0, 6).map(s => kontrast(rgb(RENKLER[s][0]), c)); })));
  const bakir = enAz({ zemin: ['#5b2550', '#43193c', '#36122f'], goz: '255,214,196' });
  for (const t of TEMALAR) { const k = enAz(TEPSI[t]); assert.ok(k >= bakir, `${t} ${k.toFixed(2)} < ${bakir.toFixed(2)}`); }
});

test('her temanın sahnesi katmanlı, hareketli ve yalnız kendi seçicisinde', () => {
  const kurallar = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  for (const t of TEMALAR) {
    const benim = kurallar.filter(([, sec]) => sec.includes(`[data-theme="${t}"]`)), resim = new Set(benim.flatMap(([, , ic]) => [...ic.matchAll(/img\/dukkan\/([\w-]+)\.svg/g)].map(m => m[1])));
    assert.ok(resim.size >= 6, `${t} ${resim.size} katman`);
    for (const ad of ['uzak', 'on', 'sacak']) assert.ok(resim.has(`${t}-${ad}`), `${t} ${ad}`);
    assert.ok(benim.some(([, , ic]) => /animation: d-/.test(ic)), `${t} hareketsiz`);
  }
  for (const [, sec, ic] of kurallar) for (const [, ad] of ic.matchAll(/img\/dukkan\/([\w-]+)\.svg/g)) for (const q of sec.trim().split(/,(?![^(]*\))/)) assert.ok(q.includes(`[data-theme="${sahibi(ad + '.')}"]`), `${ad} başka temada: ${q.trim()}`);
  assert.match(css, /\.sakin \.dukkan i \{ animation: none/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test('sahne dosyaları: boşta kalan yok, tema başına en çok 120 KB, içinde animasyon ve dış bağlantı yok', () => {
  for (const f of cizimler) assert.ok(css.includes(`img/dukkan/${f}?v=${S}`) || f.endsWith('-tatli.svg'), f + ' kullanılmıyor');
  for (const [, ad] of css.matchAll(/img\/dukkan\/([\w-]+\.svg)/g)) assert.ok(cizimler.includes(ad), ad + ' yok');
  for (const t of TEMALAR) {
    const l = [...cizimler.filter(f => sahibi(f) === t).map(f => 'assets/img/dukkan/' + f), `assets/img/tema/${t}.svg`], boy = l.reduce((n, f) => n + readFileSync(join(K, f)).length, 0);
    assert.ok(l.length >= 8, `${t} ${l.length} dosya`); assert.ok(l.some(f => f.endsWith(t + '-tatli.svg')), t + ' tatlısız'); assert.ok(boy <= 120 * 1024, `${t} ${(boy / 1024).toFixed(1)} KB`);
    for (const f of l) { const s = oku(f); assert.doesNotMatch(s, /<(?:animate|set|script|style|image|foreignObject|text)\b|NaN|undefined/, f); assert.doesNotMatch(s.replaceAll('http://www.w3.org/', ''), /https?:|data:/, f); }
  }
});

test('sayfa: ortak manzara kalktı, dükkân bağlandı', () => {
  assert.doesNotMatch(html, /scenery\.css|holidays\.css|themefx\.js|theme-fx/);
  assert.match(html, /<div class="dukkan oyun-manzara ek-kalir" aria-hidden="true">/);
  assert.ok(html.indexOf('css/dukkan.css') > html.indexOf('css/tema.css'));
});
