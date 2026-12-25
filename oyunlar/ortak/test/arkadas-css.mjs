// css/arkadas.css dosyasını css/temalar.css'ten üretir: Nerdy'nin parçaları ve kıyafet renkleri. Sayfa temalarını kullanmayan ama arkadaş listesi olan oyunlar bunu yükler.
// Elle yazılmaz; temalar.css değişince:  node ortak/test/arkadas-css.mjs   (ortak/test/surum.sh bunu kendisi çalıştırır)
import { readFileSync, writeFileSync } from 'node:fs';
const yer = new URL('../css/', import.meta.url), t = readFileSync(new URL('temalar.css', yer), 'utf8').replace(/\r/g, ''), renk = [];
for (const [, sec, ic] of t.matchAll(/^([^\n{}]*\[data-theme="[^{}]*)\{([^{}]*)\}/gm)) { const m = /--nerdy-a: (#\w+); --nerdy-b: (#\w+)/.exec(ic); if (m) renk.push(`${sec.trim()} { --nerdy-a: ${m[1]}; --nerdy-b: ${m[2]}; }`); }
if (renk.length < 16) throw new Error(`Yalnızca ${renk.length} tema rengi bulundu`);
const nerdy = t.slice(t.indexOf('/* ---------- Nerdy ---------- */')); if (nerdy.length < 2000) throw new Error('Nerdy bölümü bulunamadı');
writeFileSync(new URL('arkadas.css', yer), `/* Bu dosyayı test/arkadas-css.mjs temalar.css'ten üretir, elle değiştirme.\n   Sayfa temalarını kullanmayan oyunlarda arkadaş listesinin Nerdy'leri: parçalar ve kıyafet renkleri. */\n${renk.join('\n')}\n\n${nerdy}`);
console.log(`arkadas.css: ${renk.length} renk`);
