// Taşımayı canlının kopyasında dener: satırlar, bağlar, izinler ve her üyenin gördüğü yanıtlar aynı mı?
import { readFile } from 'node:fs/promises';
import { kopya, iz, yetimler, semaFarki } from './kopya.mjs';
import { yanitlar, yazmalar, izinler } from './sahne.mjs';

const ileri = (await readFile(new URL('../migrations/20261227200000_nerdhouse_bolumler.sql', import.meta.url), 'utf8')).replace(/\r/g, '');
const { db, y, tablolar } = await kopya();
const [is = 'hepsi', dilim = '0/1'] = process.argv.slice(2); // satir | yanit 0/2 | yazma: ayrı süreçlerde koşabilir
const var_ = ad => is === 'hepsi' || is === ad;
const kisa = o => JSON.stringify(o)?.slice(0, 300);
let hata = 0;
const karsilastir = (ad, a, b) => {
  const k = Object.keys({ ...a, ...b }), f = k.filter(x => JSON.stringify(a[x]) !== JSON.stringify(b[x]));
  hata += f.length;
  console.log(`${ad}: ${k.length - f.length}/${k.length} aynı`, f.slice(0, 4).map(x => `${x}\n  önce ${kisa(a[x])}\n  sonra ${kisa(b[x])}`).join('\n'));
};

const [once, yetki] = [var_('yanit') && await yanitlar(db, dilim), var_('satir') && await izinler(db)];
const t0 = performance.now(); await db.exec(ileri).catch(x => { console.log('TAŞIMA HATASI', x.message, x.where ?? ''); process.exit(1); }); console.log(`taşıma ${Math.round(performance.now() - t0)} ms`);

const { rows } = await db.query(`select n.nspname s, c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relkind in ('r', 'p') and not c.relispartition`);
const yeni = Object.fromEntries(rows.map(r => [r.t, `${r.s}.${r.t}`]));
let ayni = 0;
if (var_('satir')) for (const t of tablolar) {
  const ad = t.startsWith('auth.') ? t : yeni[t.split('.')[1]], a = await iz(db, ad), b = y.veri[t] || { n: 0, md5: null };
  if (a.n === b.n && a.m === b.md5) ayni++; else { hata++; console.log('FARK', t, '->', ad, a.n, b.n); }
}
if (var_('satir')) console.log(`satır parmak izi canlıyla aynı: ${ayni}/${tablolar.length} tablo`, await yetimler(db));
if (var_('yanit')) karsilastir('üyelerin gördüğü yanıtlar', once, await yanitlar(db, dilim));
if (var_('satir')) karsilastir('doğrudan okuma ve yetkiler', yetki, await izinler(db));

// Aynı yazma senaryosu eski ve yeni düzende aynı sonucu vermeli.
if (var_('yazma')) karsilastir('yazma senaryosu', await yazmalar((await kopya()).db), await yazmalar(db));
if (var_('geri')) {
  await db.exec((await readFile(new URL('geri.sql', import.meta.url), 'utf8')).replace(/\r/g, '')).catch(x => { console.log('GERİ DÖNÜŞ HATASI', x.message, x.where ?? ''); process.exit(1); });
  let n = 0;
  for (const t of tablolar) { const a = await iz(db, t), b = y.veri[t] || { n: 0, md5: null }; if (a.n === b.n && a.m === b.md5) n++; else { hata++; console.log('FARK', t, a.n, b.n); } }
  console.log(`geri dönüşte satırlar canlıyla aynı: ${n}/${tablolar.length} tablo`, await yetimler(db));
  hata += await semaFarki(db, y);
}
const { rows: bolum } = await db.query(`select n.nspname s, count(*)::int tablo from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relkind = 'r' and n.nspname ~ 'nerd' group by 1 order by 1`);
console.log(bolum.map(b => `${b.s} ${b.tablo}`).join(', '));
console.log(hata ? `${hata} fark var` : 'FARK YOK');
process.exitCode = hata ? 1 : 0;
