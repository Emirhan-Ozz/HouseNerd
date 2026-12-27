// Bölümün en iyi geçişi: eski kayıt, sipariş fişi, gerçek bir geçiş, Defter ve profil listesi.
//   node --test test/bolum-tarayici.js        (GORUNTU=klasör verilirse ekran görüntüsü de yazar)
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { duzenek } from '../../../test/tarayici.mjs';

const D = duzenek({ sayfalar: { '/bos.html': '<!doctype html><title>boş</title>' } });
const OYUN = '/oyunlar/candynerd/';
const ESKI = { bolum: { 1: { y: 2, p: 100 }, 2: { y: 3, p: 99999 } }, acik: 3, goren: { 1: 1 }, dil: 'tr', ayar: { ses: false, sakin: true, ipucu: true, bayram: false, gezin: false } };
const kayit = `JSON.parse(localStorage.getItem('candynerd-1'))`;
async function goruntu(a, ad) {
  if (!process.env.GORUNTU) return;
  await mkdir(process.env.GORUNTU, { recursive: true });
  const { data } = await a.komut('Page.captureScreenshot', {});
  await writeFile(join(process.env.GORUNTU, ad + '.png'), Buffer.from(data, 'base64'));
}

describe('bölümün en iyi geçişi', () => {
  before(D.ac);
  after(D.kapat);

  for (const [ad, ekran] of [['telefon', { width: 360, height: 700, mobile: true }], ['genis', { width: 1280, height: 800 }]]) {
    test(ad, { timeout: 120_000 }, async t => {
      const { ac } = await D.tarayici(t);
      const bos = await ac('/bos.html');
      await bos.al(`localStorage.setItem('candynerd-1', ${JSON.stringify(JSON.stringify(ESKI))})`);
      const a = await ac(OYUN + '#/harita', { ekran, hazir: `!!document.querySelector('.durak')` });
      const yol = h => a.al(`location.hash = '${h}'`);
      const metin = q => a.al(`document.querySelector('${q}')?.textContent.replace(/\\s+/g, ' ').trim()`);
      const tasma = async yer => assert.ok(await a.al(`document.documentElement.scrollWidth <= ${ekran.width}`), 'yatay taşma: ' + yer);

      // eski kayıt: fişte yıldız ve puan durur, hamle ile kombo boş
      await a.al(`document.querySelector('.durak[data-n="1"]').click()`);
      await a.olana(`!!document.querySelector('dialog[open] .fis-re')`);
      assert.match(await metin('.fis-re'), /Puan ?100 ?Hamle ?– ?Kombo ?–/);
      assert.match(await metin('dialog[open] .esik'), /bitir.*12\.000.*16\.000/);
      await goruntu(a, ad + '-fis');

      // gerçek geçiş: eşikler oyun başında fişte, bitince pencerede
      await a.al(`document.querySelector('dialog[open] [data-kapat="oyna"]').click()`);
      await a.olana(`!!document.querySelector('.fis .esik') && !!window.WN.oyun`);
      await tasma('oyun');
      await goruntu(a, ad + '-oyun');
      let sonuc;
      for (let i = 0; i < 4; i++) {
        sonuc = await a.al(`import('./test/surucu.js').then(s => s.oyna({ hiz: 8 }))`);
        if (sonuc.durum === 'kazandi') break;
        await a.al(`(document.querySelector('dialog.son [data-kapat="ikram"]') || document.querySelector('dialog.son [data-kapat="tekrar"]')).click()`);
      }
      assert.equal(sonuc.durum, 'kazandi', JSON.stringify(sonuc));
      await a.olana(`!!document.querySelector('dialog.son .son-gecis')`);
      assert.match(await metin('dialog.son .esik'), /bitir.*12\.000.*16\.000/);
      assert.match(await metin('.son-gecis'), /^\d+ hamle · \d+ kombo$/);
      await goruntu(a, ad + '-bitis');
      await a.olana(`${kayit}.bolum[1].p === ${sonuc.puan}`); // kayıt gecikmeli yazılır
      const b = await a.al(`${kayit}.bolum[1]`);
      assert.ok(b.y >= 2, 'yıldız düşmedi');
      assert.equal(b.p, sonuc.puan);
      assert.ok(b.h >= 1 && b.h <= 17, 'hamle ' + b.h);
      assert.ok(b.k >= 1, 'kombo ' + b.k);
      assert.equal(await a.al(`${kayit}.acik`), 3);
      assert.deepEqual(await a.al(`${kayit}.bolum[2]`), { y: 3, p: 99999 });

      // Defter: 200 satır, eski bölümde boş alanlar
      await yol('#/defter');
      await a.olana(`document.querySelectorAll('.defter .bl tbody tr').length === 200`);
      const satir = n => a.al(`[...document.querySelector('.bl tr[data-n="${n}"]').cells].map(c => c.querySelector('[role=img]')?.getAttribute('aria-label') ?? c.textContent)`);
      assert.deepEqual(await satir(2), ['2', '3 yıldızdan 3', '–', '–', '99.999']);
      assert.deepEqual((await satir(1)).slice(2, 4), [String(b.h), String(b.k)]);
      assert.deepEqual(await satir(200), ['200', '–', '–', '–', '–']);
      await tasma('defter');
      await a.al(`document.querySelector('.bl-kutu').scrollIntoView({ block: 'center' })`);
      await goruntu(a, ad + '-defter');

      // profil: kendi profilinde liste var, başkasınınkinde yok
      await yol('#/profil');
      await a.olana(`document.querySelectorAll('.hn-profil .bl tbody tr').length === 200`);
      await tasma('profil');
      await a.al(`document.querySelector('.bl-kutu').scrollIntoView({ block: 'center' })`);
      await goruntu(a, ad + '-profil');
      await yol('#/profil/baskasi');
      await a.olana(`document.querySelector('.hn-profil h1')?.textContent === '@baskasi' && !!document.querySelector('[data-bolumler][hidden]')`);
      assert.equal(await a.al(`document.querySelectorAll('.bl').length`), 0);
    });
  }
});
