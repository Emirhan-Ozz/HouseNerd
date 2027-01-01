// Skin listesini ve NoWorryNerd madalya eşiklerini sunucu satırlarına çevirir.
//   node supabase/skin-uret.mjs            migration dosyasını yazar
//   node supabase/skin-uret.mjs --kontrol  dosya listeyle aynı değilse 1 ile çıkar
import { readFile, writeFile } from 'node:fs/promises';
import { SART, SKIN } from '../oyunlar/ortak/js/skin-liste.js';
import { OYUNLAR } from '../oyunlar/noworrynerd/assets/js/oyunlar.js';

const hedef = new URL('./migrations/20270101000100_hn_skin_liste.sql', import.meta.url);
const metin = v => (v === null ? 'null' : `'${String(v).replaceAll("'", "''")}'`);
const satirlar = l => l.map(s => `  (${s.map(v => (typeof v === 'number' ? v : metin(v))).join(', ')})`).join(',\n');

const sql = `-- Skin listesi. BU DOSYAYI ELLE DÜZELTME: node supabase/skin-uret.mjs
-- Kaynak: oyunlar/ortak/js/skin-liste.js; madalya eşikleri oyunlar/noworrynerd/assets/js/oyunlar.js.
begin;
delete from hn.skin;
delete from hn.skin_sart;
delete from hn.skin_ada;

insert into hn.skin_sart (id, oyun, hedef) values
${satirlar(Object.entries(SART).flatMap(([o, l]) => Object.entries(l).map(([k, [n]]) => [o + ':' + k, o, n])))};

insert into hn.skin (yuva, kimlik, oyun, sart, sira) values
${satirlar(Object.entries(SKIN).flatMap(([o, l]) => l.map(([yuva, id, , sart], i) => [yuva, id, o, sart && o + ':' + sart, i + 1])))};

insert into hn.skin_ada (mod, bronz, gumus, altin) values
${satirlar(OYUNLAR.map(o => [o.id, ...o.esik]))};
commit;
`;

if (process.argv.includes('--kontrol')) {
  const eski = (await readFile(hedef, 'utf8').catch(() => '')).replaceAll('\r\n', '\n');
  if (eski !== sql) { console.error('Skin listesi değişmiş: node supabase/skin-uret.mjs'); process.exit(1); }
} else await writeFile(hedef, sql);
