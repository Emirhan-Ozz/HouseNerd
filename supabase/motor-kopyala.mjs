import { mkdir, readFile, writeFile } from 'node:fs/promises';

// Her doğrulayıcı için motor ve DOM gerektirmeyen bağımlılıklarını listele.
const motorlar = { blocknerd: ['motor.js', 'bolumler.js', 'tekrar.js'], candynerd: ['motor.js', 'bolumler.js', 'tekrar.js'], chessnerd: ['satranc.js'], fastnerd: ['motor.js', 'araclar.js', 'kelime.js', 'tekrar.js'], runnerd: ['motor.js', 'parkur.js', 'tekrar.js'] };
const kontrol = process.argv.includes('--kontrol');
for (const [oyun, dosyalar] of Object.entries(motorlar)) {
  const kaynak = new URL(`../oyunlar/${oyun}/assets/js/`, import.meta.url);
  const hedef = new URL(`./functions/_shared/motor/${oyun}/`, import.meta.url);
  if (!kontrol) await mkdir(hedef, { recursive: true });
  for (const ad of dosyalar) {
    const icerik = (await readFile(new URL(ad, kaynak), 'utf8'))
      .replace(/((?:from\s+|import\s*)['"][./][^'"?]*\.js)\?v=\d+(?=['"])/g, '$1');
    const yol = new URL(ad, hedef);
    if (kontrol) {
      if (await readFile(yol, 'utf8') !== icerik) throw new Error(`${oyun}/${ad} farklı. node supabase/motor-kopyala.mjs çalıştır.`);
    } else {
      await writeFile(yol, icerik);
    }
  }
}
