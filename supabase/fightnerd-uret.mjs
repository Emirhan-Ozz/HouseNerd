// FightNerd'in listelerini (silah, kalemtıraş, güç, masa, süreler) oyunun dosyalarından migration'a yazar.
//   node supabase/fightnerd-uret.mjs            yazar
//   node supabase/fightnerd-uret.mjs --kontrol  güncel değilse 1 ile çıkar
import { readFile, writeFile } from 'node:fs/promises';
import { SILAHLAR, TIRAS } from '../oyunlar/fightnerd/assets/js/silahlar.js';
import { LUTUF, LUTUFLAR, KONUKLAR } from '../oyunlar/fightnerd/assets/js/konuklar.js';
import { MASA, MASALAR } from '../oyunlar/fightnerd/assets/js/masa.js';
import { DALGA_MS, PATRON_MS, ARA_MS, GUNLUK_MASA } from '../oyunlar/fightnerd/assets/js/sinir.js';

export const KATALOG = {
  silahlar: SILAHLAR,
  tiras: Object.fromEntries(SILAHLAR.map(s => [s, TIRAS[s].map(q => q[0])])),
  guc: Object.fromEntries(LUTUFLAR.map(id => [id, { yuva: LUTUF[id].yuva, efsane: LUTUF[id].efsane ? 1 : 0 }])),
  konuklar: KONUKLAR,
  masa: Object.fromEntries(MASALAR.map(k => [k, MASA[k].u.length])),
  gunluk_masa: GUNLUK_MASA,
  dalga_ms: DALGA_MS, patron_ms: PATRON_MS, ara_ms: ARA_MS,
};

const dosya = new URL('migrations/20261227200500_hn_fightnerd.sql', import.meta.url);
const BAS = '-- uretim:bas (node supabase/fightnerd-uret.mjs)\n', SON = '-- uretim:son\n';
const metin = (await readFile(dosya, 'utf8')).replace(/\r\n/g, '\n');
const i = metin.indexOf(BAS), j = metin.indexOf(SON);
if (i < 0 || j < i) throw new Error('Üretim işaretleri yok');
const blok = `create or replace function hn.fightnerd_katalog()
returns jsonb language sql immutable set search_path = '' as $$
  select '${JSON.stringify(KATALOG)}'::jsonb;
$$;
`;
const yeni = metin.slice(0, i + BAS.length) + blok + metin.slice(j);
if (process.argv.includes('--kontrol')) {
  if (yeni !== metin) { console.error('FightNerd kataloğu güncel değil: node supabase/fightnerd-uret.mjs'); process.exit(1); }
} else await writeFile(dosya, yeni);
