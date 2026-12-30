// Oyuncu arama: düğme on sitenin ana ekranında, pencere sahte Supabase ile. Çalıştır: node --test test/ara.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { duzenek, kok } from './tarayici.mjs';

const D = duzenek({ konsol: false });
const v = (await readFile(join(kok, 'oyunlar/ortak/js/ara-ekran.js'), 'utf8')).match(/hesap\.js\?v=(\d+)/)[1];
const H = `import('/oyunlar/ortak/js/hesap.js?v=${v}')`;
const genis = { width: 1440, height: 900 }, telefon = { width: 360, height: 740, mobile: true };
const tikla = (a, q) => a.al(`document.querySelector(${JSON.stringify(q)}).click()`);
const yaz = (a, y) => a.al(`(()=>{const g=document.querySelector('#ekAra'); g.value=${JSON.stringify(y)}; g.dispatchEvent(new Event('input',{bubbles:true}))})()`);
const tus = (a, key) => a.al(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'${key}',bubbles:true,cancelable:true}))`);
const adlar = a => a.al(`[...document.querySelectorAll('.ek-ara-liste .ek-bul b')].map(b=>b.textContent)`);
// Üç boyutlu oyunun ilk karesi yük altında ekranı 8 saniyeye kadar tutabiliyor; pencere o bitince açılır
const pencereAc = async a => { await a.olana(`!!document.querySelector('.ek-ara-d span')?.textContent`); await tikla(a, '.ek-ara-d'); await a.olana(`!!document.querySelector('dialog[open] #ekAra')`, 18_000); };
const gir = (a, ad) => a.al(`${H}.then(h => h.gir('${ad}', 'sifre123')).then(r => !!r.ben)`);

/** Sunucudaki search_users'ın kuralı: adın içinde geçmeli; girişsiz err_session */
function kur(s) {
  for (const ad of ['ali', 'Nehir', 'nehir_su', 'Kaan']) s.uye(ad, 'sifre123', ad === 'nehir_su' ? { avatar: { skin: 's5', bg: 'b2' } } : {});
  const takip = new Set(), istekler = [];
  s.rpc.search_users = (p, u) => {
    istekler.push(p.q); if (!u) return { ok: false, error: 'err_session' };
    return { ok: true, items: [...s.kullanicilar.values()].filter(k => k.ad.toLowerCase().includes(p.q.toLowerCase())).slice(0, p.max_rows)
      .map(k => ({ username: k.ad, avatar: k.avatar, me: k === u, followed: takip.has(k.ad), followers: takip.has(k.ad) ? 1 : 0 })) };
  };
  s.rpc.set_follow = p => { if (p.follow) takip.add(p.username); else takip.delete(p.username); return { ok: true, followed: p.follow, followers: p.follow ? 1 : 0 }; };
  return { takip, istekler };
}

describe('oyuncu arama', () => {
  before(D.ac);
  after(D.kapat);

  // Üç boyutlu oyunların açılışı uzun sürdüğü için sayfanın bitmesi değil, menünün çizilmesi beklenir
  for (const [ad, yol] of [['NerdHouse', '/web/'], ...['chessnerd', 'candynerd', 'noworrynerd', 'ballnerd', 'runnerd', 'fastnerd', 'blocknerd', 'fightnerd', 'tennisnerd'].map(o => [o, `/oyunlar/${o}/`])]) {
    test(`${ad}: ana ekrandaki düğme arama penceresini açar`, async t => {
      const { s, ac } = await D.tarayici(t); kur(s);
      const a = await ac(yol, { ekran: telefon, hazir: `!!document.querySelector('.ek-ara-d')?.offsetWidth` });
      const d = await a.al(`(()=>{const r=document.querySelector('.ek-ara-d').getBoundingClientRect(); return {en:r.width,boy:r.height,sag:r.right,ust:r.top}})()`);
      assert.ok(d.en >= 38 && d.boy >= 40 && d.sag <= 360 && d.ust >= 0, JSON.stringify(d));
      await pencereAc(a);
      assert.match(await a.al(`document.querySelector('.ek-ara-liste').textContent`), /giriş yap/i);
      assert.equal(s.sayi('/rest/v1/rpc/search_users'), 0);
      assert.ok(await a.al(`${H}.then(h => h.gir('ali', 'sifre123')).then(r => !!r.ben)`));
      await yaz(a, 'nehir'); await a.olana(`document.querySelectorAll('.ek-ara-liste [data-takip]').length === 2`);
      const beklenen = ad === 'NerdHouse' ? '/oyunlar/chessnerd/#/profil/Nehir' : `${yol}#/profil/Nehir`;
      assert.ok((await a.al(`document.querySelector('.ek-ara-liste a.ek-bul').href`)).endsWith(beklenen));
    });
  }

  test('arar, takip eder, son aramayı WordNerd ile ortak kayda yazar, profile gider', async t => {
    const { s, ac } = await D.tarayici(t), { takip } = kur(s);
    const a = await ac('/oyunlar/candynerd/', { ekran: genis }); assert.ok(await gir(a, 'ali'));
    await pencereAc(a); await yaz(a, '@NEH');
    await a.olana(`document.querySelectorAll('.ek-ara-liste .ek-bul').length === 2`);
    assert.deepEqual(await adlar(a), ['@Nehir', '@nehir_su']);
    await a.olana(`!!document.querySelector('.ek-yuz.resim > svg')`);
    await tikla(a, '[data-takip="Nehir"]'); await a.olana(`document.querySelector('[data-takip="Nehir"]').getAttribute('aria-pressed') === 'true'`);
    assert.ok(takip.has('Nehir')); assert.equal(await a.al(`document.querySelector('[data-takipci="Nehir"]').textContent`), '1 takipçi');
    // Takipten çıkmak sorulur
    await tikla(a, '[data-takip="Nehir"]'); await a.olana(`[...document.querySelectorAll('dialog[open]')].some(d => d.textContent.includes('@Nehir takipten çıkarılsın mı?'))`); assert.ok(takip.has('Nehir'));
    await a.al(`[...document.querySelectorAll('dialog[open]')].at(-1).querySelector('[data-kapat="evet"]').click()`); await a.olana(`document.querySelector('[data-takip="Nehir"]').getAttribute('aria-pressed') === 'false'`); assert.ok(!takip.has('Nehir'));
    await a.al(`document.querySelectorAll('.ek-ara-liste a.ek-bul')[1].click()`); await a.olana(`location.hash === '#/profil/nehir_su' && !document.querySelector('#ekAra')`);
    assert.deepEqual(await a.al(`JSON.parse(localStorage.getItem('wn_searches_' + JSON.parse(localStorage.wn_me).id))`), [{ q: 'nehir_su', user: true }, { q: 'Nehir', user: true }]);
    await pencereAc(a); assert.equal(await a.al(`document.querySelectorAll('.ek-son li').length`), 2);
    await tikla(a, '[data-unut="Nehir"]'); assert.equal(await a.al(`document.querySelectorAll('.ek-son li').length`), 1);
    await tikla(a, '[data-hepsi]'); assert.equal(await a.al(`document.querySelectorAll('.ek-son li').length`), 0);
  });

  test('klavye: oklar gezer, Enter tam addaki oyuncuya gider; bulunamayan ad ve kesik bağlantı söylenir', async t => {
    const { s, ac } = await D.tarayici(t); kur(s);
    const a = await ac('/oyunlar/chessnerd/', { ekran: genis }); assert.ok(await gir(a, 'ali'));
    await pencereAc(a); assert.equal(await a.al('document.activeElement.id'), 'ekAra');
    await yaz(a, 'nehir'); await a.olana(`document.querySelectorAll('.ek-ara-liste .ek-bul').length === 2`);
    const odak = () => a.al(`document.activeElement.querySelector('b')?.textContent ?? document.activeElement.id`);
    await tus(a, 'ArrowDown'); assert.equal(await odak(), '@Nehir'); await tus(a, 'ArrowDown'); await tus(a, 'ArrowDown'); assert.equal(await odak(), '@nehir_su');
    await tus(a, 'ArrowUp'); await tus(a, 'ArrowUp'); assert.equal(await odak(), 'ekAra');
    await yaz(a, 'yokboyle'); await a.olana(`document.querySelector('.ek-ara-liste').textContent.includes('“yokboyle” adında oyuncu yok')`);
    s.kapali = true; await yaz(a, 'kaan'); await a.olana(`!!document.querySelector('[data-tekrar]')`);
    s.kapali = false; await tikla(a, '[data-tekrar]'); await a.olana(`document.querySelector('.ek-ara-liste .ek-bul b')?.textContent === '@Kaan'`);
    await yaz(a, 'KAAN'); await tus(a, 'Enter'); await a.olana(`location.hash === '#/profil/Kaan'`);
  });

  test('hızlı yazarken geç gelen eski yanıt yeni sonucun üstüne yazmaz', async t => {
    const { s, ac } = await D.tarayici(t); kur(s); const asil = s.rpc.search_users;
    s.rpc.search_users = async (p, u) => { if (p.q === 'n') await new Promise(r => setTimeout(r, 900)); return asil(p, u); };
    const a = await ac('/oyunlar/candynerd/', { ekran: genis }); assert.ok(await gir(a, 'ali'));
    await pencereAc(a); await yaz(a, 'n'); await a.al('new Promise(r => setTimeout(r, 260))'); await yaz(a, 'kaan');
    await a.olana(`document.querySelector('.ek-ara-liste .ek-bul b')?.textContent === '@Kaan'`); await a.al('new Promise(r => setTimeout(r, 1000))');
    assert.deepEqual(await adlar(a), ['@Kaan']);
  });

  test('arkadaşlar girişsiz de aranır; hesabı olmayan arkadaş, arkadaş listesini açar', async t => {
    const { s, ac } = await D.tarayici(t); kur(s);
    const a = await ac('/oyunlar/chessnerd/', { ekran: telefon });
    const ark = (kanal, id, ad, ek = {}) => ({ [kanal]: { kanal, id, ad, tema: 'gold', eklendi: 1, son: 5, ...ek } });
    await a.al(`localStorage.setItem('nerd-1', ${JSON.stringify(JSON.stringify({ kimlik: 'a'.repeat(16), ad: '', ark: { ...ark('b'.repeat(24), 'c'.repeat(16), 'Işıl', { hesap: 'Nehir' }), ...ark('d'.repeat(24), 'e'.repeat(16), 'Ece<b>') } }))})`);
    await a.yenile(); await pencereAc(a);
    assert.deepEqual((await adlar(a)).sort(), ['Ece<b>', 'Işıl']);
    await yaz(a, 'IŞIL'); assert.deepEqual(await adlar(a), ['Işıl']); assert.ok((await a.al(`document.querySelector('.ek-ara-liste a.ek-bul').getAttribute('href')`)).endsWith('#/profil/Nehir'));
    await yaz(a, 'ece'); await tikla(a, '[data-arklar]'); await a.olana(`!document.querySelector('#ekAra') && !!document.querySelector('.ek-ark .ek-liste')`);
    await tikla(a, '[data-oyuncuara]'); await a.olana(`!!document.querySelector('#ekAra')`);
    assert.ok(await a.al('document.documentElement.scrollWidth <= innerWidth'));
  });
});
