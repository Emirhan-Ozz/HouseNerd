// ortak/js/sonuc.js: gerçek IndexedDB ve hesap istemcisi, sahte sunucu.   node --test test/sonuc.mjs
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek, kok } from './tarayici.mjs';
import { blocknerd } from '../supabase/functions/hn-dogrula/dogrula.js';

// Sayfa modülleri sonuc.js'in istediği sürümle almalı, yoksa hesap.js iki kez yüklenir.
const v = (await readFile(join(kok, 'oyunlar/ortak/js/sonuc.js'), 'utf8')).match(/hesap\.js\?v=(\d+)/)[1];

const modul = `<script type="module">
  import * as H from '/oyunlar/ortak/js/hesap.js?v=${v}';
  import * as S from '/oyunlar/ortak/js/sonuc.js?v=${v}';
  window.H = H; window.S = S;
</script>`;
const D = duzenek({ sayfalar: {
  '/s.html': '<!doctype html><meta charset="utf-8">' + modul,
  '/kapali.html': '<!doctype html><meta charset="utf-8"><script>Object.defineProperty(window, "indexedDB", { get() { throw new Error("kapalı"); } })</script>' + modul,
  '/bos.html': '<!doctype html>',
} });
const HAZIR = { hazir: '!!window.S' };

/** Sunucu taklidi: biletler tek kullanımlık, sonuçlar sayılır. */
async function kur(t, { sql = true, yol = '/s.html' } = {}) {
  const { s, ac } = await D.tarayici(t);
  s.uye('ali', 'sifre123');
  const biletler = new Map(), sonuclar = [];
  const sunucu = () => {
    s.rpc.hn_basla = ({ p_sahip }, u) => {
      if (p_sahip !== u?.id) return { hataDurumu: 403, code: '42501' };
      const bilet = randomUUID();
      biletler.set(bilet, u.id);
      return { ok: true, bilet, tohum: 42, son_kullanim: new Date(Date.now() + 86_400_000).toISOString() };
    };
    s.rpc.hn_bitir = ({ p_bilet, p_puan }, u) => {
      if (biletler.get(p_bilet) !== u?.id) return { ok: false, error: 'err_bilet' };
      biletler.delete(p_bilet);
      sonuclar.push(p_puan);
      return { ok: true, durum: 'onayli' };
    };
  };
  if (sql) sunucu();
  const sekme = () => ac(yol, HAZIR);
  const a = await sekme();
  return { s, ac, a, sekme, sunucu, sonuclar, biletler };
}
const gir = b => b.al(`H.gir('ali', 'sifre123').then(r => r.ben.username)`);
// Bileti bekleyip bitirir.
const oyna = (b, puan, oyun = 'runnerd') => b.al(`(async () => { const el = S.basla('${oyun}', 'kosu'); await el.bilet; return S.bitir(el, { puan: ${puan} }).id; })()`);
const liste = (b, oyun = 'runnerd', ayar = '') => b.al(`S.gecmis('${oyun}'${ayar && ', ' + ayar})`);
const durumlar = (b, beklenen, oyun = 'runnerd') =>
  b.olana(`S.gecmis('${oyun}').then(l => l.map(k => k.durum).sort().join() === '${beklenen}')`);

describe('yerel geçmiş ve gönderme kuyruğu', { concurrency: 3 }, () => {
  before(D.ac);
  after(D.kapat);

  test('misafir: yalnız yerel, girişten sonra da gönderilmez, kitaplık inmez', async t => {
    const { s, a, sonuclar } = await kur(t);
    await oyna(a, 10);
    const [k] = await liste(a);
    assert.equal(k.durum, 'yerel');
    assert.equal(k.sahip, null);
    assert.equal(k.puan, 10);
    assert.deepEqual(a.istekler.filter(u => /supabase/.test(u)), []);
    await gir(a);
    await a.al('S.gonder()');
    assert.equal(sonuclar.length, 0);
    assert.equal(s.sayi('/rest/v1/rpc/hn_bitir'), 0);
    assert.equal((await liste(a)).length, 0); // üyenin geçmişi ayrı
    assert.equal((await liste(a, 'runnerd', '{ sahip: null }')).length, 1);
  });

  test('üye: basla ve bitir beklemez, iki sekme sonucu bir kez yollar', async t => {
    const { s, a, sekme, sunucu, sonuclar } = await kur(t);
    await gir(a);
    const b = await sekme();
    // Yanıt vermeyen sunucu oyunu bekletmez; bitişten sonra gelen bilet kullanılmaz.
    const gec = Promise.withResolvers();
    const asil = s.rpc.hn_basla;
    s.rpc.hn_basla = async (p, u) => { await gec.promise; return asil(p, u); };
    assert.equal(await a.al(`(() => { window.el = S.basla('runnerd', 'kosu'); return S.bitir(el, { puan: 1 }).durum; })()`), 'yerel');
    gec.resolve();
    assert.equal(await a.al('el.bilet'), null);
    sunucu();
    s.kapali = true;
    await a.al(`window.ags = S.basla('runnerd', 'kosu'); ags.bilet`);
    assert.equal(await a.al('S.bitir(ags, { puan: 2 }).durum'), 'yerel'); // bilet alınamadı
    s.kapali = false;

    // Biletli oyun; ağ kesikken biter, sonra iki sekme birden gönderir.
    await a.al(`window.el = S.basla('runnerd', 'kosu'); el.bilet`);
    assert.equal(await a.al('el.tohumAl()'), 42);
    s.kapali = true;
    assert.equal(await a.al('S.bitir(el, { puan: 3.14159 }).durum'), 'bekliyor');
    assert.equal(await a.al('S.bitir(el, { puan: 99 }).puan'), 3.142);
    await a.al('S.gonder()');
    assert.equal(sonuclar.length, 0);
    s.kapali = false;
    await Promise.all([a.al('Promise.all([S.gonder(), S.gonder()])'), b.al('Promise.all([S.gonder(), S.gonder()])')]);
    await durumlar(b, 'gonderildi,yerel,yerel');
    assert.deepEqual(sonuclar, [3.142]);
    assert.equal(s.sayi('/rest/v1/rpc/hn_bitir'), 1);
  });

  test('sunucunun aldığı ama reddettiği sonuç kabul edilmiş görünmez', async t => {
    const { s, a } = await kur(t);
    await gir(a);
    s.rpc.hn_bitir = () => ({ ok: true, durum: 'reddedildi' }); // FightNerd'in denetimi yazarken reddeder
    await oyna(a, 40, 'fightnerd');
    await durumlar(a, 'ret', 'fightnerd');
    assert.equal((await liste(a, 'fightnerd'))[0].sunucu, 'reddedildi');
  });

  test('tohum gelmeden kurulan oyun yerel kalır', async t => {
    const { a } = await kur(t);
    await gir(a);
    assert.deepEqual(await a.al(`(async () => { const el = S.basla('blocknerd', 'bolum'), tohum = el.tohumAl(); await el.bilet; return [tohum, S.bitir(el, { puan: 5 }).durum]; })()`), [null, 'yerel']);
  });

  test('RPC 404: hata yok, yerelde kalır, sunucu açılınca gider; kayıp yanıt ikinci sonuç üretmez', async t => {
    const { s, a, sunucu, sonuclar, biletler } = await kur(t, { sql: false });
    await gir(a);
    await oyna(a, 7);
    await durumlar(a, 'yerel');
    await oyna(a, 8);
    assert.equal(s.sayi('/rest/v1/rpc/hn_basla'), 1); // yok olan fonksiyon tekrar tekrar sorulmaz
    await a.yenile();
    sunucu();
    delete s.rpc.hn_bitir;
    await oyna(a, 9);
    await a.al('S.gonder()');
    await durumlar(a, 'bekliyor,yerel,yerel');
    // Sunucu aldı ama yanıt kayboldu: ikinci deneme "bilet harcanmış" görür.
    sunucu();
    const asil = s.rpc.hn_bitir;
    s.rpc.hn_bitir = (p, u) => { s.rpc.hn_bitir = asil; asil(p, u); return { hataDurumu: 503 }; };
    await a.al('S.gonder()');
    await a.al('S.gonder()');
    await durumlar(a, 'gonderildi,yerel,yerel');
    assert.deepEqual(sonuclar, [9]);
    assert.equal(biletler.size, 0);
  });

  test('sayfa kapanırken biten oyun kaybolmaz ve bir kez gider', async t => {
    const { a, sonuclar } = await kur(t);
    await gir(a);
    await a.al(`(async () => { const el = S.basla('runnerd', 'kosu'); await el.bilet; addEventListener('pagehide', () => S.bitir(el, { puan: 11 })); })()`);
    await a.yenile();
    await durumlar(a, 'gonderildi');
    assert.deepEqual(sonuclar, [11]);
    // IndexedDB'ye hiç ulaşamamış sonuç yedekten döner.
    await a.al(`localStorage.setItem('nerd-sonuc-yedek:x', JSON.stringify({ id: 'x', oyun: 'runnerd', mod: 'kosu', t: Date.now(), sahip: H.ben().id, puan: 1, durum: 'yerel' }))`);
    await a.yenile();
    await durumlar(a, 'gonderildi,yerel');
    assert.equal(await a.al(`localStorage.getItem('nerd-sonuc-yedek:x')`), null);
  });

  test('2000 kayıt, her şeyi sil yalnız o oyunu ve o oyuncuyu siler', async t => {
    const { a } = await kur(t);
    const sure = await a.al(`(async () => {
      const bas = performance.now();
      for (let i = 0; i < 2000; i++) S.bitir(S.basla('runnerd', 'kosu'), { puan: i, ayrinti: { metre: i } });
      const oyun = performance.now() - bas;
      S.bitir(S.basla('fastnerd', 'yaris'), { puan: 1 });
      const l = await S.gecmis('runnerd');
      const son = await S.gecmis('runnerd', { sinir: 20 });
      return { oyun, adet: l.length, son: son.length, sirali: l.every((k, i) => !i || l[i - 1].t >= k.t),
        yedek: Object.keys(localStorage).filter(a => a.startsWith('nerd-sonuc-yedek:')).length };
    })()`);
    assert.equal(sure.adet, 2000);
    assert.equal(sure.son, 20);
    assert.ok(sure.sirali);
    assert.equal(sure.yedek, 0);
    assert.ok(sure.oyun < 2000, `2000 bitiş ${sure.oyun} ms`);
    await bekle(5);
    // Oyunun kendi düğmesi gibi (bulut.js): yazar ve sayfayı hemen yeniler.
    await a.al(`import('/oyunlar/ortak/js/bulut.js?v=${v}').then(m => { m.kayitKur('runnerd-1', () => ({})).hepsiniSil(); })`);
    await a.yenile();
    assert.equal((await liste(a)).length, 0);
    assert.equal((await liste(a, 'fastnerd')).length, 1);
    await a.olana(`new Promise(ok => { const i = indexedDB.open('nerd-sonuc'); i.onsuccess = () => {
      const s = i.result.transaction('sonuc').objectStore('sonuc').count(); s.onsuccess = () => { i.result.close(); ok(s.result === 1); }; }; })`);
    await oyna(a, 2);
    assert.equal((await liste(a)).length, 1);
    await gir(a);
    await oyna(a, 3);
    await a.al(`S.sil('runnerd')`);
    assert.equal((await liste(a)).length, 0);
    assert.equal((await liste(a, 'runnerd', '{ sahip: null }')).length, 1);
  });

  test('IndexedDB kapalı: bellekte tutulur ve gönderilir', async t => {
    const { a, sonuclar } = await kur(t, { yol: '/kapali.html' });
    await oyna(a, 4);
    assert.equal((await liste(a)).length, 1);
    await gir(a);
    await oyna(a, 5);
    await durumlar(a, 'gonderildi');
    assert.deepEqual(sonuclar, [5]);
    assert.equal(await a.al(`Object.keys(localStorage).filter(a => a.startsWith('nerd-sonuc-yedek:')).length`), 0);
    await bekle(5);
    await a.al(`S.sil('runnerd')`);
    assert.equal((await liste(a)).length, 0);
  });
});

describe('BlockNerd tekrar kaydı', () => {
  before(D.ac);
  after(D.kapat);
  test('BlockNerd Sonsuz: sunucu tohumu, yarım oyuna dönüş ve bekleyen sonucun yeniden gönderimi', async t => {
    const { s, ac, a, biletler } = await kur(t);
    await gir(a);
    const kayitlar = new Map();
    s.rpc.hn_bitir = ({ p_bilet, p_puan, p_ayrinti }, u) => {
      if (biletler.get(p_bilet) !== u?.id) return { ok: false, error: 'err_bilet' };
      biletler.delete(p_bilet);
      kayitlar.set(p_bilet, { puan: p_puan, ayrinti: p_ayrinti, tohum: 42 });
      return { ok: true, durum: 'bekliyor' };
    };
    const oyun = '/oyunlar/blocknerd/';
    const b = await ac(oyun);
    await b.al(`import('/oyunlar/ortak/js/hesap.js?v=${v}').then(m => m.hazir())`);
    await b.al("location.hash = '#/oyna/sonsuz'; true");
    await b.olana('!!window.__bn');
    const hamle = `async (n) => {
      const sayfa = await (await fetch('${oyun}assets/js/sayfa-oyun.js')).text();
      const surum = sayfa.match(/motor\\.js\\?v=(\\d+)/)[1];
      const { Bot } = await import('${oyun}assets/js/motor.js?v=' + surum);
      const { g, oynat } = window.__bn;
      const bot = new Bot(g);
      for (let i = 0; i < n && !g.bitti; i++) {
        const h = n <= 5 ? bot.hamle() : bot.hamle2();
        if (!h) break;
        oynat(h, false);
      }
      return g.yaz();
    }`;
    const yarim = await b.al(`(${hamle})(5)`);
    assert.equal(await b.al('__bn.D.yarim?.tekrar?.tohum'), 42);
    assert.equal(yarim.hamle, 5);
    await b.al("location.hash = '#/oyna/sonsuz/devam'; true");
    await b.yenile();
    await b.olana('!!window.__bn');
    assert.deepEqual(await b.al('__bn.g.yaz()'), yarim);
    assert.equal(s.sayi('/rest/v1/rpc/hn_basla'), 1);

    // Fonksiyon geçici olarak erişilemezken SQL sonucu beklemede saklar.
    s.edge['hn-dogrula'] = () => ({ ok: false, kod: 'err_motor' });
    await b.al(`(${hamle})(300)`);
    await b.olana('!!document.querySelector("[data-pes]") || __bn.bitti');
    await b.al('document.querySelector("[data-pes]")?.click()');
    await b.olana('!!document.querySelector("dialog [data-kapat=son]")');
    await b.al('document.querySelector("dialog [data-kapat=son]").click()');
    await durumlar(a, 'bekliyor', 'blocknerd');
    await b.olana(`import('/oyunlar/ortak/js/sonuc.js?v=${v}').then(async m => (await m.gecmis('blocknerd'))[0]?.sunucu === 'bekliyor')`);
    assert.equal(kayitlar.size, 1);
    s.edge['hn-dogrula'] = ({ bilet }) => {
      assert.ok(blocknerd(kayitlar.get(bilet)), 'tarayıcıdaki hamleler Edge motorunda aynı skoru vermeli');
      return { ok: true, durum: 'onayli' };
    };
    await a.al('S.gonder()');
    await durumlar(a, 'gonderildi', 'blocknerd');
    assert.equal(s.sayi('/rest/v1/rpc/hn_bitir'), 1);
  });

  test('BlockNerd bölümü: eski kayıtla açılış, sunucu tohumuyla oynanan bölüm doğrulanır, sıralama ve profil', async t => {
    const { s, ac, a, biletler } = await kur(t);
    const kayitlar = [];
    s.rpc.hn_bitir = ({ p_bilet, p_puan, p_ayrinti }, u) => {
      if (biletler.get(p_bilet) !== u?.id) return { ok: false, error: 'err_bilet' };
      biletler.delete(p_bilet);
      kayitlar.push({ mod: 'bolum', puan: p_puan, ayrinti: p_ayrinti, tohum: 42 });
      return { ok: true, durum: 'bekliyor' };
    };
    s.edge['hn-dogrula'] = () => {
      const k = kayitlar.at(-1), r = blocknerd(k);
      assert.ok(r, 'tarayıcıdaki bölüm Edge motorunda da geçilmeli');
      k.sonuc = r;
      return { ok: true, durum: 'onayli' };
    };
    const cagrilar = [];
    s.rpc.hn_blocknerd_siralama = p => {
      cagrilar.push(p);
      const ayrinti = p.p_bolum ? { bolumde: true, yildiz: 3, hamle: 11, guc: 0 } : { toplam: 8 };
      const satir = { sira: 1, ad: 'veli', avatar: null, puan: p.p_bolum ? 11 : 3, t: '2026-12-27T10:00:00Z', ayrinti, dogrulama: 'tekrar', ben: false };
      return { ok: true, olcu: 'bolum', yon: 'azalan', galibiyet: false, sayfa: 1, boyut: 25, toplam: 1, satirlar: [satir], ben: null };
    };
    s.rpc.hn_blocknerd_bolumler = () => ({ ok: true, ad: 'veli', satirlar: [{ n: 7, yildiz: 2, hamle: 30 }] });
    s.rpc.hn_profil = ({ p_ad }) => ({ ok: true, ad: p_ad || 'ali', avatar: null, ben: !p_ad, oyunlar: [] });
    s.rpc.hn_gecmis = () => ({ ok: true, toplam: 0, satirlar: [] });
    const oyun = '/oyunlar/blocknerd/';
    const b = await ac(oyun);
    const yazi = q => b.al(`document.querySelector('${q}')?.textContent ?? ''`);
    // Yeni alanları olmayan eski kayıt: hamlesiz bölüm, güçsüz envanter.
    await b.al(`localStorage.clear(); localStorage.setItem('blocknerd-1', JSON.stringify({ dil: 'tr', bolum: { 1: { y: 2 }, 2: { y: 3, p: 700, h: 14 } } })); true`);
    await b.al("location.hash = '#/siralama'; true");
    await b.yenile();
    await b.olana(`document.querySelectorAll('.srl-yerel li').length === 1`);
    assert.match(await yazi('.srl-yerel'), /Bölüm 2.*|2 resim tamam/);
    await b.olana(`document.querySelectorAll('.srl-sunucu li').length === 1`);
    assert.equal(cagrilar.at(-1).p_bolum, null);
    assert.match(await yazi('.srl-sunucu li'), /Bölüm 3.*/);
    await b.al(`(() => { const e = document.querySelector('select[data-alt]'); e.value = '2'; e.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    await b.olana(`document.querySelector('.srl-sunucu li .srl-deger')?.textContent === '11 hamle'`);
    assert.equal(cagrilar.at(-1).p_bolum, 2);
    assert.match(await yazi('.srl-yerel li'), /14 hamle/);
    await b.al("location.hash = '#/profil'; true");
    await b.olana(`document.querySelectorAll('.bolum-l li').length === 100`);
    assert.match(await yazi('.bolum-l li:nth-child(1)'), /★★☆–/);
    assert.match(await yazi('.bolum-l li:nth-child(2)'), /★★★14 hamle/);
    await b.al("location.hash = '#/profil/veli'; true");
    await b.olana(`document.querySelector('.bolum-l li:nth-child(7)')?.textContent.includes('30 hamle')`);

    // Üye olunca bölüm sunucunun tohumuyla oynanır.
    await gir(a);
    await b.yenile();
    await b.al(`import('/oyunlar/ortak/js/hesap.js?v=${v}').then(m => m.hazir())`);
    await b.al("location.hash = '#/oyna/3'; true");
    await b.olana('!!window.__bn');
    await b.al(`(async () => {
      const sayfa = await (await fetch('${oyun}assets/js/sayfa-oyun.js')).text();
      const { Bot } = await import('${oyun}assets/js/motor.js?v=' + sayfa.match(/motor\\.js\\?v=(\\d+)/)[1]);
      document.querySelector('dialog [data-kapat]')?.click();
      const { g, oynat } = window.__bn, bot = new Bot(g, { en: 8 });
      for (let i = 0; i < 200 && !g.bitti; i++) { const h = bot.hamle(); if (!h) break; oynat(h, false); }
      return g.bitti;
    })()`);
    assert.equal(await b.al('__bn.g.bitti'), 'kazandi');
    await b.olana('!!document.querySelector("dialog.sonuc")', 20_000);
    await a.olana(`S.gecmis('blocknerd').then(l => l.some(k => k.durum === 'gonderildi'))`, 20_000);
    assert.equal(kayitlar.length, 1);
    assert.equal(kayitlar[0].puan, 3);
    assert.equal(kayitlar[0].sonuc.ayrinti.hamle, await b.al('__bn.g.hamle'));
    // Eski kayıttaki bölümler duruyor, yenisi eklendi.
    assert.deepEqual(await b.al('Object.keys(__bn.D.bolum)'), ['1', '2', '3']);
  });
});
