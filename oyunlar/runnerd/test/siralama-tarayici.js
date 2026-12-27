// Ekrandaki koşunun girdi kaydı sunucuda aynı puanı veriyor mu; sonuç ekranında sıra, sıralamada metre, profilde en iyi koşular.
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
const OYUN = '/oyunlar/runnerd/';
const ortakV = (await readFile(join(kok, 'oyunlar/ortak/js/profil.js'), 'utf8')).match(/hesap\.js\?v=(\d+)/)[1];
const KAYIT = { dil: 'tr', ogrendi: true, simit: 100000, ayar: { ses: false, muzik: false, sakin: true } };
async function goruntu(a, ad) {
  if (!process.env.GORUNTU) return;
  await mkdir(process.env.GORUNTU, { recursive: true });
  await new Promise(r => setTimeout(r, 600));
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
  for (const ad of ['hn_basla', 'hn_bitir', 'hn_siralama', 'hn_runnerd_en_iyi', 'hn_profil', 'hn_gecmis']) {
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

describe('RunNerd sıralaması', () => {
  before(D.ac);
  after(D.kapat);

  async function ac(t, giris) {
    const { s, ac } = await D.tarayici(t);
    const z = await sunucu(t, s);
    const a = await ac(OYUN + '#/', { ekran: { width: 390, height: 844, mobile: true }, hazir: `!!document.querySelector('#main .kapi')` });
    await a.al(`localStorage.setItem('runnerd-1', ${JSON.stringify(JSON.stringify(KAYIT))})`);
    if (giris) await a.al(`import('/oyunlar/ortak/js/hesap.js?v=${ortakV}').then(h => h.gir('ali', 'sifre123'))`);
    await a.yenile();
    const tikla = async q => { await a.olana(`!!document.querySelector('${q}')`, 20_000); await a.al(`document.querySelector('${q}').click()`); };
    async function kos(yol, metre) {
      await a.al(`location.hash = '${yol}'`);
      await a.olana(`!!document.querySelector('#durBtn')`, 20_000);
      await a.al(`import('./test/surucu.js').then(s => s.kur())`);
      return a.al(`window.sur(${metre})`);
    }
    return { s, z, a, tikla, kos };
  }
  const geriAl = z => z.sql("update public.hn_bilet set baslangic = baslangic - interval '1 hour' where kullanildi_at is null");

  test('üye: serbest koşu ve Günün Koşusu doğrulanır; gecikme cezasından sonrası sayılmaz', { timeout: 240_000 }, async t => {
    const { z, a, tikla, kos } = await ac(t, true);
    const [m] = await kos('#/kos', 500);
    assert.ok(m >= 500);
    const [bilet] = await z.sql("select tohum::text tohum from public.hn_bilet where mod = 'kosu'");
    assert.equal(await a.al('String(S.k.tohum)'), bilet.tohum, 'serbest koşu sunucunun tohumuyla');
    await geriAl(z);
    const ilk = await a.al("window.carp('carpti'), Math.floor(S.k.ham)");
    await tikla('#ode');
    await a.al('window.sur(800)');
    assert.ok(await a.al('Math.floor(S.k.ham)') > ilk);
    await a.al("window.carp('carpti')");
    await tikla('#odeme');
    await a.olana(`/Sıran 1\\./.test(document.querySelector('[data-sira]')?.textContent ?? '')`, 20_000);
    await goruntu(a, 'runnerd-sonuc');
    let l = await z.sonuclar();
    assert.deepEqual(l.map(x => [x.mod, x.puan, x.durum]), [['kosu', ilk, 'onayli']]);
    assert.ok(l[0].ayrinti.metre >= 500);

    await kos('#/kos/gunluk', 300);
    await geriAl(z);
    const gunluk = await a.al("window.carp('carpti'), Math.floor(S.k.ham)");
    await a.olana(`/Bugün 1\\. sıradasın/.test(document.querySelector('[data-sira]')?.textContent ?? '')`, 20_000);
    l = await z.sonuclar();
    assert.deepEqual(l.filter(x => x.mod === 'gunluk').map(x => [x.puan, x.durum]), [[gunluk, 'onayli']]);

    await a.al("location.hash = '#/siralama'");
    await a.olana(`document.querySelector('.srl-sunucu')?.dataset.hal === 'liste'`);
    assert.match(await a.al(`document.querySelector('.srl-sunucu li').textContent`), / m/);
    assert.match(await a.al(`document.querySelector('.srl').textContent`), /Günün Koşusu[\s\S]*Bugün|Bugün[\s\S]*Günün Koşusu/);
    await goruntu(a, 'runnerd-siralama');
    await a.al("location.hash = '#/profil'");
    await a.olana(`/En iyi koşular/.test(document.querySelector('.hn-profil [data-ek]')?.textContent ?? '')`);
    assert.equal(await a.al(`document.querySelectorAll('.hn-profil [data-ek] li').length`), 2);
    await a.al(`document.querySelector('.hn-profil [data-ek]').scrollIntoView()`);
    await goruntu(a, 'runnerd-profil');
  });

  test('misafir: koşu bu tarayıcıda kalır, sonuç ekranı girişe çağırır', { timeout: 120_000 }, async t => {
    const { s, a, kos } = await ac(t, false);
    await a.al("window.KOSU = 1");
    await a.al(`localStorage.setItem('runnerd-1', ${JSON.stringify(JSON.stringify({ ...KAYIT, simit: 0 }))})`);
    await a.yenile();
    await kos('#/kos', 40);
    await a.al("S.k.simit = 0, window.carp('carpti')");
    await a.olana(`/Sıralama puanı/.test(document.querySelector('[data-sira]')?.textContent ?? '')`, 20_000);
    assert.equal(await a.al(`!!document.querySelector('[data-sira] [data-hesap-pencere]')`), true);
    assert.equal(s.sayi('/rest/v1/rpc/hn_basla'), 0);
    await goruntu(a, 'runnerd-misafir');
  });
});
