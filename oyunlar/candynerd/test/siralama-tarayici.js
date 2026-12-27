// Gerçek oyun ekranında tutulan hamle kaydı sunucuda aynı sonucu veriyor mu, sıralama ve profil listesi çiziliyor mu.
// Sahte Supabase'in arkasında gerçek hn-dogrula kodu ve PGlite üstünde gerçek migration'lar çalışır.
//   node --test test/siralama-tarayici.js        (GORUNTU=klasör verilirse ekran görüntüsü de yazar)
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { dogrulayici } from '../../../supabase/functions/hn-dogrula/dogrula.js';
import { uygula, zemin } from '../../../supabase/test/zemin.mjs';
import { duzenek, kok } from '../../../test/tarayici.mjs';

const D = duzenek();
const OYUN = '/oyunlar/candynerd/';
const ortakV = (await readFile(join(kok, 'oyunlar/ortak/js/profil.js'), 'utf8')).match(/hesap\.js\?v=(\d+)/)[1];
const oyunV = (await readFile(join(kok, 'oyunlar/candynerd/assets/js/uygulama.js'), 'utf8')).match(/kayit\.js\?v=(\d+)/)[1];
const AYAR = { dil: 'tr', goren: { 1: 1, 2: 1, 8: 1 }, ayar: { ses: false, sakin: true, ipucu: true, bayram: false, gezin: false } };
async function goruntu(a, ad) {
  if (!process.env.GORUNTU) return;
  await mkdir(process.env.GORUNTU, { recursive: true });
  const { data } = await a.komut('Page.captureScreenshot', {});
  await writeFile(join(process.env.GORUNTU, ad + '.png'), Buffer.from(data, 'base64'));
}

/** Veritabanı tek bağlantılıdır: rol ve kullanıcı değiştiren çağrılar sıraya girer. */
async function sunucu(t, s) {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  let sira = Promise.resolve();
  const sirala = is => { const p = sira.then(is); sira = p.catch(() => { }); return p; };
  const cagir = (rol, uid, ad, args) => sirala(async () => {
    await db.exec('reset role');
    await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [uid ?? '']);
    await db.exec('set role ' + rol);
    const a = Object.keys(args);
    const r = await db.query(`select public.${ad}(${a.map((x, i) => `${x} => $${i + 1}`).join(', ')}) r`,
      a.map(x => (args[x] !== null && typeof args[x] === 'object' ? JSON.stringify(args[x]) : args[x])));
    return r.rows[0].r;
  });
  const sql = (q, p) => sirala(async () => { await db.exec('reset role'); return (await db.query(q, p)).rows; });
  const uyeler = {};
  for (const ad of ['ali', 'veli']) {
    uyeler[ad] = s.uye(ad, 'sifre123');
    await sql('insert into auth.users values ($1)', [uyeler[ad].id]);
    await sql('insert into public.profiles(id, username) values ($1, $2)', [uyeler[ad].id, ad]);
  }
  for (const ad of ['hn_basla', 'hn_bitir', 'hn_siralama', 'hn_candy_siralama', 'hn_candy_bolumler', 'hn_profil', 'hn_gecmis']) {
    s.rpc[ad] = (args, u) => cagir(u ? 'authenticated' : 'anon', u?.id, ad, args);
  }
  const edge = dogrulayici({ oturum: async k => ({ id: k.slice(7) }), rpc: (ad, args) => cagir('service_role', null, ad, args) });
  s.edge['hn-dogrula'] = async (govde, u) => {
    if (!u) return { hataDurumu: 401 };
    const y = await edge(new Request('https://edge.test/hn-dogrula', { method: 'POST', headers: { Authorization: 'Bearer ' + u.id }, body: JSON.stringify(govde) }));
    return { ...await y.json(), ...(y.status !== 200 && { hataDurumu: y.status }) };
  };
  const sonuclar = () => sql("select mod, puan::float puan, durum, ayrinti, bilet from public.hn_sonuc order by bitis");
  return { sql, sonuclar, uyeler };
}

describe('CandyNerd sıralaması', () => {
  before(D.ac);
  after(D.kapat);

  test('ekranda oynanan bölüm ve Telaş sunucuda doğrulanır', { timeout: 240_000 }, async t => {
    const { s, ac } = await D.tarayici(t);
    const z = await sunucu(t, s);
    const a = await ac(OYUN + '#/', { ekran: { width: 390, height: 844, mobile: true }, hazir: `!!document.querySelector('#main h1')` });
    await a.al(`localStorage.setItem('candynerd-1', ${JSON.stringify(JSON.stringify(AYAR))})`);
    await a.al(`import('/oyunlar/ortak/js/hesap.js?v=${ortakV}').then(h => h.gir('ali', 'sifre123'))`);
    await a.yenile();
    const yol = h => a.al(`location.hash = '${h}'`);
    const tikla = async q => { await a.olana(`!!document.querySelector('${q}')`, 20_000); await a.al(`document.querySelector('${q}').click()`); };
    const hazir = () => a.al(`import('./test/surucu.js').then(s => s.hazir())`);
    async function sonucBekle(n) {
      for (let i = 0; i < 400; i++) {
        const l = await z.sonuclar();
        if (l.length === n && l.every(x => x.durum !== 'bekliyor')) return l;
        await new Promise(r => setTimeout(r, 50));
      }
      assert.fail('sonuç gelmedi: ' + JSON.stringify((await z.sonuclar()).map(x => [x.mod, x.puan, x.durum])));
    }
    /** Bölümü geçene kadar oynar; ayrinti: bitiş penceresinden önce yapılacaklar */
    async function gec(n, once) {
      await yol('#/oyna/' + n);
      await a.olana(`document.querySelector('.oy-ust h1')?.textContent.startsWith('Bölüm ${n}')`);
      for (let deneme = 0; deneme < 12; deneme++) {
        assert.ok(await hazir(), 'oyun başlamadı');
        await once?.();
        const r = await a.al(`import('./test/surucu.js').then(s => s.oyna({ hiz: 8 }))`);
        if (r.durum === 'kazandi') return r;
        await tikla('dialog.son [data-kapat="ikram"], dialog.son [data-kapat="tekrar"]');
      }
      assert.fail('bölüm geçilemedi: ' + n);
    }

    await gec(1);
    let l = await sonucBekle(1);
    assert.deepEqual([l[0].mod, l[0].puan, l[0].durum], ['bolum', 1, 'onayli']);
    const kayit = await a.olana(`JSON.parse(localStorage.getItem('candynerd-1:uye:${z.uyeler.ali.id}') || 'null')?.veri?.bolum?.[1]`);
    assert.ok(kayit, 'üye kaydı'); assert.deepEqual([l[0].ayrinti.skor, l[0].ayrinti.hamle, l[0].ayrinti.kombo], [kayit.p, kayit.h, kayit.k], 'ekran ile sunucu aynı');
    const ekran = await a.al(`document.querySelector('dialog.son .son-puan b').textContent.replace(/\\D/g, '')`);
    assert.equal(Number(ekran), l[0].ayrinti.skor);

    await gec(2);
    l = await sonucBekle(2);
    assert.deepEqual([l[1].puan, l[1].durum], [2, 'onayli']);

    // Aletler ve ikram 8. bölümde: aradakiler doğrulanmış sayılsın diye satırlar doğrudan yazılır.
    for (let n = 3; n <= 7; n++) {
      const [b] = await z.sql(`insert into public.hn_bilet (sahip, oyun, mod, tohum, son_kullanim) values ($1, 'candynerd', 'bolum', 1, now() + interval '1 hour') returning id`, [z.uyeler.ali.id]);
      await z.sql(`insert into public.hn_sonuc (sahip, oyun, mod, bilet, puan, sure_ms, ayrinti, dogrulama, durum) values ($1, 'candynerd', 'bolum', $2, $3, 1, '{"yildiz":1,"skor":1}', 'tekrar', 'onayli')`, [z.uyeler.ali.id, b.id, n]);
    }
    await a.al(`import('./assets/js/kayit.js?v=${oyunV}').then(k => { Object.assign(k.D, { acik: 9, kayip: { 8: 2 } }); k.D.goren[8] = 1; k.sakla(); })`);
    let ikram = false, alet = 0;
    await gec(8, async () => {
      alet++;
      await a.al(`clearInterval(window.hizli); window.hizli = setInterval(() => { if (window.WN.oyun?.s) window.WN.oyun.s.hiz = 8; }, 20)`);
      // Üç alet de ekrandaki düğmelerle kullanılır. Hamle bitince hamle() sonuç penceresi kapanana
      // kadar dönmediği için beklenmez, sahne yoklanır.
      const bekleSahne = `const w = ms => new Promise(r => setTimeout(r, ms)), o = window.WN.oyun;
        const bos = async () => { for (let i = 0; i < 600 && !document.querySelector('dialog.son') && (i < 5 || o.s.mesgul); i++) await w(20); };`;
      await a.al(`(async () => { ${bekleSahne}
        o.aletSec('cirpici'); await bos();
        o.aletSec('masa'); const [x, y] = o.m.hamleler().find(h => h[0] !== h[1]); o.aletKullan(x, y); await bos();
        if (!o.bitti) { o.aletSec('kasik'); const c = o.m.t.findIndex((v, i) => v > 0 && v <= 6 && !o.m.e[i]); o.aletKullan(c, c); await bos(); }
      })()`);
      // Hamleler bitsin, ikram istensin (bir kez): sürücü sonraki turda kaldığı yerden oynar.
      if (!ikram) {
        await a.al(`(async () => { ${bekleSahne}
          for (let n = 0; n < 60 && !o.bitti; n++) { const h = o.m.hamleler()[0]; o.hamle(h[0], h[1]); await bos(); }
          for (let i = 0; i < 200 && !document.querySelector('dialog.son'); i++) await w(50);
        })()`);
        if (await a.al(`!!document.querySelector('dialog.son [data-kapat="ikram"]')`)) {
          ikram = true;
          await tikla('dialog.son [data-kapat="ikram"]');
          await hazir();
        }
      }
    });
    await a.al(`clearInterval(window.hizli)`);
    l = await sonucBekle(8);
    const son = l.at(-1);
    assert.deepEqual([son.puan, son.durum], [8, 'onayli'], 'aletli bölüm doğrulanmadı');
    assert.ok(alet >= 1);

    // Telaş: birkaç gerçek hamle, sonra süre doldurulur. Sunucunun ölçtüğü süre için bilet geriye alınır.
    await yol('#/telas');
    await a.olana(`document.querySelector('.oy-ust h1')?.textContent.startsWith('Telaş')`);
    assert.ok(await hazir(), 'Telaş başlamadı');
    await a.al(`(async () => {
      const w = ms => new Promise(r => setTimeout(r, ms)), o = window.WN.oyun;
      for (let n = 0; n < 6; n++) { const h = o.m.hamleler()[0]; await o.hamle(h[0], h[1]); for (let i = 0; i < 600 && o.s.mesgul; i++) { o.s.hiz = 8; await w(20); } }
    })()`);
    await z.sql(`update public.hn_bilet set baslangic = now() - interval '2 minutes' where kullanildi_at is null and mod = 'telas'`);
    await a.al(`window.WN.oyun.sure = 0`);
    l = await sonucBekle(9);
    assert.deepEqual([l.at(-1).mod, l.at(-1).durum], ['telas', 'onayli']);
    await a.olana(`!!document.querySelector('dialog.son h2')`, 30_000);
    assert.equal(Number(await a.al(`document.querySelector('dialog.son h2').textContent.replace(/\\D/g, '')`)), l.at(-1).puan);

    // Sıralama: Bölümler sekmesinde en ileri bölüm ve toplam yıldız, dönem seçimi yok.
    await yol('#/siralama');
    const liste = `document.querySelector('.srl-sunucu .srl-liste')?.textContent.replace(/\\s+/g, ' ') || ''`;
    await a.olana(`(${liste}).includes('Bölüm 8')`);
    assert.match(await a.al(liste), /ali.*toplam \d+ ★.*Bölüm 8/);
    assert.equal(await a.al(`document.querySelector('[data-grup="donem"]').checkVisibility()`), false);
    assert.ok(await a.al(`document.documentElement.scrollWidth <= 390`), 'yatay taşma');
    await goruntu(a, 'siralama-bolum');
    await a.al(`document.querySelector('[data-grup="mod"] [data-v="telas"]').click()`);
    await a.olana(`(${liste}).includes('ali')`);
    assert.equal(await a.al(`document.querySelector('[data-grup="donem"]').checkVisibility()`), true);
    await goruntu(a, 'siralama-telas');

    // Adına tıklayınca bölüm listesi: başkası (veli) sunucunun doğruladıklarını görür.
    const b = await D.tarayici(t);
    for (const ad of ['hn_candy_siralama', 'hn_candy_bolumler', 'hn_profil', 'hn_gecmis']) b.s.rpc[ad] = s.rpc[ad];
    const v = await b.ac(OYUN + '#/siralama', { ekran: { width: 1280, height: 800 }, hazir: `!!document.querySelector('.srl-ad[href]')` });
    await v.al(`document.querySelector('.srl-ad[href]').click()`);
    await v.olana(`document.querySelectorAll('.hn-profil .bl tbody tr').length === 200`);
    const satir = await v.al(`[...document.querySelector('.bl tr[data-n="1"]').cells].map(c => c.textContent.replace(/\\D/g, ''))`);
    assert.deepEqual(satir.slice(2), [l[0].ayrinti.hamle, l[0].ayrinti.kombo, l[0].ayrinti.skor].map(String));
    assert.equal(await v.al(`document.querySelector('.bl tr[data-n="9"]').classList.contains('yok')`), true);
    await goruntu(v, 'profil-baskasi');
  });
});
