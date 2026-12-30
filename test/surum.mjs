// Bir modül sayfada tek sürümle yüklenir. İki ayrı ?v= aynı dosyanın iki kopyası demektir: iki kez iner, durumu ikiye bölünür;
// eskisi ayrıca önbellekteki eski dosyayı getirir. Sürümü oyunların test/surum.sh'ı ve ortak/test/surum.sh artırır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';

const kok = join(import.meta.dirname, '..');

test('her dosya her yerde aynı ?v= ile yüklenir', async () => {
  const surumler = new Map(); // dosya → sürüm → kimler
  for (const klasor of ['oyunlar', 'web']) {
    for (const x of await readdir(join(kok, klasor), { withFileTypes: true, recursive: true })) {
      if (!x.isFile() || !/\.(js|css|html)$/.test(x.name) || /[\\/](test|vendor|node_modules)([\\/]|$)/.test(x.parentPath)) continue;
      const yol = join(x.parentPath, x.name), metin = await readFile(yol, 'utf8');
      for (const [, ad, v] of metin.matchAll(/["'(]((?:\.{1,2}\/|[a-z])[\w./-]*\.(?:js|css|svg))\?v=(\d+)/g)) {
        // JS'teki düz yollar (assets/...) sayfaya göredir, ./ ve ../ ile başlayanlar modüle göre.
        const taban = x.name.endsWith('.js') && !ad.startsWith('.') ? resolve(dirname(yol), '../..') : dirname(yol);
        const dosya = relative(kok, resolve(taban, ad)).replaceAll('\\', '/');
        const l = surumler.get(dosya) ?? surumler.set(dosya, {}).get(dosya);
        (l[v] ??= []).push(relative(kok, yol).replaceAll('\\', '/'));
      }
    }
  }
  assert.ok(surumler.size > 100, 'taranan dosya az');
  const karisik = [...surumler].filter(([, l]) => Object.keys(l).length > 1)
    .map(([dosya, l]) => `${dosya}: ${Object.entries(l).map(([v, k]) => `v${v} (${k.slice(0, 3).join(', ')})`).join(' · ')}`);
  assert.deepEqual(karisik, []);
});
