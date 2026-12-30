// Puanlı canlı satranç, iki ayrı tarayıcıda baştan sona. Sahte Supabase'in arkasında gerçek hn-satranc kodu ve
// PGlite üstünde gerçek migration'lar çalışır; anlık kanal sayfadaki sahte WebSocket'ten elle taşınır.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { PGlite } from '@electric-sql/pglite';
import { satrancSunucusu } from '../supabase/functions/hn-satranc/oyun.js';
import { uygula, zemin } from '../supabase/test/zemin.mjs';
import { duzenek, kok } from './tarayici.mjs';

const D = duzenek();
const chessV = (await readFile(join(kok, 'oyunlar/chessnerd/assets/js/uygulama.js'), 'utf8')).match(/kayit\.js\?v=(\d+)/)[1];
const v = (await readFile(join(kok, 'oyunlar/ortak/js/profil.js'), 'utf8')).match(/hesap\.js\?v=(\d+)/)[1];
const H = `import('/oyunlar/ortak/js/hesap.js?v=${v}')`;
const chess = ad => `import('/oyunlar/chessnerd/assets/js/${ad}.js?v=${chessV}')`;
const telefon = { width: 390, height: 844, mobile: true };
const metin = (a, q, y) => a.olana(`document.querySelector(${JSON.stringify(q)})?.textContent.includes(${JSON.stringify(y)})`);
const var_ = (a, q) => a.olana(`!!document.querySelector(${JSON.stringify(q)})`);
const tikla = async (a, q) => { await var_(a, q); await a.al(`document.querySelector(${JSON.stringify(q)}).click()`); };
const yol = (a, hash) => a.al(`location.hash = ${JSON.stringify(hash)}`);
const onayla = a => tikla(a, 'dialog[open] [data-kapat="evet"]');
const pencereleriKapat = a => a.al(`document.querySelectorAll('dialog[open]').forEach(d => d.close())`);

function sahteOda() {
  window.cikan = [];
  const yerel = new Map();
  window.giren = iletiler => iletiler.forEach(m => yerel.get(m.topic)?.onmessage({ data: JSON.stringify(m) }));
  window.WebSocket = class {
    readyState = 1;
    constructor() { queueMicrotask(() => this.onopen?.()); }
    send(ham) {
      const m = JSON.parse(ham);
      if (m.event === 'heartbeat') return void queueMicrotask(() => this.onmessage?.({ data: JSON.stringify({ topic: m.topic, event: 'phx_reply', ref: m.ref, payload: { status: 'ok' } }) }));
      if (!m.topic.startsWith('realtime:chessnerd-')) return;
      if (m.event === 'phx_join') {
        yerel.set(m.topic, this);
        queueMicrotask(() => this.onmessage({ data: JSON.stringify({ ...m, event: 'phx_reply', payload: { status: 'ok' } }) }));
      } else if (m.event === 'broadcast') window.cikan.push(m);
    }
    close() { this.readyState = 3; }
  };
}

/** Veritabanı tek bağlantılıdır: rol ve kullanıcı değiştiren çağrılar sıraya girer. */
async function sunucu(t, adlar) {
  const db = new PGlite();
  t.after(() => db.close());
  await zemin(db);
  await uygula(db);
  let sira = Promise.resolve();
  const sirala = is => { const s = sira.then(is); sira = s.catch(() => { }); return s; };
  const cagir = (rol, uid, ad, args) => sirala(async () => {
    await db.exec('reset role');
    await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [uid ?? '']);
    await db.exec('set role ' + rol);
    const a = Object.keys(args);
    const r = await db.query(`select public.${ad}(${a.map((x, i) => `${x} => $${i + 1}`).join(', ')}) r`,
      a.map(x => (x === 'p_yeni' ? JSON.stringify(args[x]) : args[x])));
    return r.rows[0].r;
  });
  const sql = (q, p) => sirala(async () => { await db.exec('reset role'); return (await db.query(q, p)).rows; });
  const edge = satrancSunucusu({ oturum: async k => ({ id: k.slice(7) }), rpc: (ad, args) => cagir('service_role', null, ad, args) });
  const uyeler = [];
  /** Bu tarayıcının sahte Supabase'ini ortak veritabanına bağlar. yayinda: false → SQL ve fonksiyon yok */
  async function bagla(s, yayinda = true) {
    for (const u of uyeler) s.kullanicilar.set(u.ad.toLowerCase(), u);
    if (!uyeler.length) {
      for (const ad of adlar) {
        const u = s.uye(ad, 'sifre123');
        uyeler.push(u);
        await sql('insert into auth.users values ($1)', [u.id]);
        await sql('insert into public.profiles(id, username) values ($1, $2)', [u.id, ad]);
      }
    }
    if (!yayinda) return;
    for (const ad of ['hn_rating_oku', 'hn_rating_seyri', 'hn_rating_siralama']) {
      s.rpc[ad] = (args, u) => cagir(u ? 'authenticated' : 'anon', u?.id, ad, args);
    }
    s.rpc.hn_profil = ({ p_ad }, u) => ({ ok: true, ad: p_ad || u.ad, ben: !p_ad, avatar: null, oyunlar: [] });
    s.rpc.hn_gecmis = () => ({ ok: true, toplam: 0, satirlar: [] });
    s.edge['hn-satranc'] = async (govde, u) => {
      if (!u) return { hataDurumu: 401 };
      const y = await edge(new Request('https://edge.test/hn-satranc', { method: 'POST', headers: { Authorization: 'Bearer ' + u.id }, body: JSON.stringify(govde) }));
      return { ...await y.json(), ...(y.status !== 200 && { hataDurumu: y.status }) };
    };
  }
  return { bagla, sql };
}

/** İki tarayıcı ve aralarındaki kanal. giris: hangileri üye olarak girecek */
async function kur(t, { giris = ['ali', 'veli'], yayinda = true } = {}) {
  const z = await sunucu(t, ['ali', 'veli']);
  const tarayicilar = [await D.tarayici(t), await D.tarayici(t)];
  const sekmeler = [];
  for (const [i, x] of tarayicilar.entries()) {
    await z.bagla(x.s, yayinda);
    const a = await x.ac('/oyunlar/chessnerd/', { ekran: telefon, hazir: `!!document.querySelector('#main h1')` });
    await a.komut('Page.addScriptToEvaluateOnNewDocument', { source: `(${sahteOda})()` });
    await a.yenile();
    if (giris[i]) await a.al(`${H}.then(h => h.gir('${giris[i]}', 'sifre123'))`);
    sekmeler.push(a);
  }
  const kanal = { acik: true };
  let bitti = false;
  const tasi = (async () => {
    while (!bitti) {
      const veriler = await Promise.all(sekmeler.map(a => a.al('window.cikan?.splice(0) ?? []').catch(() => [])));
      if (kanal.acik) await Promise.all(sekmeler.map((a, i) => veriler[1 - i].length && a.al(`window.giren?.(${JSON.stringify(veriler[1 - i])})`).catch(() => { })));
      await bekle(25);
    }
  })();
  // t.after sırayla çalışır: kanal, sekmeler kapanmadan durmalı
  const durdur = async () => { bitti = true; await tasi; };
  const [ev, konuk] = sekmeler;
  return { z, ev, konuk, kanal, durdur, s: tarayicilar.map(x => x.s) };
}

/** Kurma sayfasından oda açar; kuran beyazdır */
async function odaAc(ev, konuk, { puanli, sure = '5+0', kod }) {
  await yol(ev, '#/canli');
  await var_(ev, '#olustur');
  await tikla(ev, `[data-sure="${sure}"]`);
  await tikla(ev, '[data-renk="w"]');
  if (puanli !== undefined) {
    await var_(ev, `[data-puanli="1"]:not([disabled])`);
    await tikla(ev, `[data-puanli="${puanli ? 1 : 0}"]`);
  }
  await tikla(ev, '#olustur');
  await var_(ev, '.genis-kart #bag');
  const adres = await ev.al('location.hash');
  await yol(konuk, adres);
  return adres;
}
const hamleSayisi = (a, n) => a.olana(`document.querySelectorAll('.hamleler button').length === ${n}`);
/** Sırayla oynar ve her hamlenin iki tarafta da görünmesini bekler */
async function oyna(taraflar, hamleler, bas = 0) {
  for (const [i, u] of hamleler.entries()) {
    const n = bas + i;
    await taraflar[n % 2].al(`${chess('tahta')}.then(m => [...m.tahtalar][0].onHamle('${u}'))`);
    for (const a of taraflar) await hamleSayisi(a, n + 1);
  }
}
const COBAN = ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7'];
const ratingler = z => z.sql(`select p.username ad, round(r.puan)::int puan, r.oyun_sayisi n from public.hn_rating r
  join public.profiles p on p.id = r.sahip order by 1`);

describe('puanlı canlı satranç', () => {
  before(D.ac);
  after(D.kapat);

  test('puanlı maç: çağrı ekranı, mat, iki tarafta rating değişimi, profil ve sıralama', async t => {
    const { z, ev, konuk, durdur } = await kur(t);
    try {
      await odaAc(ev, konuk, { puanli: true });
      // Katılan, oyun başlamadan "Puanlı"yı ve iki rating'i görür
      await metin(konuk, '.davet', 'Puanlı oyun');
      await metin(konuk, '.davet-kimler', 'ali1500?');
      await metin(konuk, '.davet-kimler', 'veli1500?');
      assert.equal(await ev.al(`!!document.querySelector('.oyun')`), false);
      assert.ok(await konuk.al('document.documentElement.scrollWidth') <= 390);
      await tikla(konuk, '[data-davet="katil"]');
      for (const a of [ev, konuk]) {
        await metin(a, '.puanli-etiket', 'Puanlı · Blitz');
        await metin(a, '.serit', '1500?');
        await metin(a, '.ilk-sure', 'ilk hamle için');
        // Telefonda da ekranda: tahtanın altındaki panelde
        assert.ok(await a.al(`document.querySelector('.ilk-sure').checkVisibility() && document.querySelector('.puanli-etiket').closest('.panel') !== null`));
      }
      await oyna([ev, konuk], COBAN);
      await metin(ev, 'dialog[open] .puan-degisim', '(+');
      await metin(konuk, 'dialog[open] .puan-degisim', '(−');
      for (const a of [ev, konuk]) assert.equal(await a.al(`[...document.querySelectorAll('.serit small')].filter(x => /\\d+\\? \\([+−]\\d+\\)/.test(x.textContent)).length`), 2);
      const [ali, veli] = await ratingler(z);
      assert.ok(ali.puan > 1500 && veli.puan < 1500 && ali.n === 1);
      assert.equal((await z.sql('select count(*)::int n from public.hn_satranc_hamle'))[0].n, 7);

      await pencereleriKapat(ev);
      await yol(ev, '#/profil');
      await metin(ev, '.hn-rating [data-tur="blitz"]', `${ali.puan}?`);
      await var_(ev, '.hn-rating [data-tur="blitz"] polyline');
      await ev.al(`document.querySelector('.hn-rating svg').focus()`);
      await metin(ev, '.hn-rating output', `${ali.puan} (+`);
      await metin(ev, '.hn-rating [data-tur="bullet"]', 'Henüz puanlı oyun yok');
      assert.ok(await ev.al('document.documentElement.scrollWidth') <= 390);
      await yol(ev, '#/siralama');
      await tikla(ev, '[data-grup="mod"] [data-v="blitz"]');
      await metin(ev, '.srl-sunucu', `${ali.puan.toLocaleString('tr-TR')}?`);
      await metin(ev, '.srl-sunucu', 'veli');
      assert.equal(await ev.al(`!!document.querySelector('[data-grup="donem"]')`), false);
    } finally { await durdur(); }
  });

  test('bağlantı kopunca oyun sunucudan gelir; rövanş, ilk hamleden önce ayrılma, teklif ve terk', async t => {
    const { z, ev, konuk, kanal, durdur, s } = await kur(t);
    try {
      await odaAc(ev, konuk, { puanli: true, sure: '10+0' });
      await tikla(konuk, '[data-davet="katil"]');
      for (const a of [ev, konuk]) await var_(a, '.oyun');
      await oyna([ev, konuk], ['e2e4', 'e7e5']);
      // Kanal kopuk: hamle sunucuya gider, rakip yenileyince oradan alır
      kanal.acik = false;
      await ev.al(`${chess('tahta')}.then(m => [...m.tahtalar][0].onHamle('g1f3'))`);
      await hamleSayisi(ev, 3);
      // Sayfadan çıkılır, tarayıcıdaki kayıt bozulur ve yenilenir: oyun sunucudakiyle geri gelir
      const adres = await konuk.al('location.hash');
      await yol(konuk, '#/');
      await var_(konuk, '.sayfa.s-ana');
      await konuk.al(`${chess('kayit')}.then(k => { Object.values(k.D.canli)[0].oyun.hamleler = ['d2d4']; k.sakla(); })`);
      await konuk.yenile();
      // Oda kaydı misafirin ya da üyenin anahtarında durur (hesap ne zaman yüklendiyse)
      assert.ok(await konuk.al(`Object.keys(localStorage).some(a => a.startsWith('chessnerd-1') && localStorage.getItem(a).includes('"hamleler":["d2d4"]'))`));
      await yol(konuk, adres);
      await hamleSayisi(konuk, 3);
      await metin(konuk, '.hamleler', 'f3');
      kanal.acik = true;
      // Sunucuya ulaşılamazken oynanan hamle bağlantı gelince gider
      s[1].kapali = true;
      await konuk.al(`${chess('tahta')}.then(m => [...m.tahtalar][0].onHamle('b8c6'))`);
      await metin(konuk, '.hakem-sorun', 'Sunucuya ulaşılamıyor');
      s[1].kapali = false;
      for (const a of [ev, konuk]) await hamleSayisi(a, 4);
      assert.equal((await z.sql('select count(*)::int n from public.hn_satranc_hamle'))[0].n, 4);

      // Beraberlik: teklif sunucudan rakibe gider
      await tikla(ev, '[data-is="berabere"]');
      await tikla(konuk, '[data-is="kabul"]');
      for (const a of [ev, konuk]) await var_(a, 'dialog[open] .puan-degisim');
      await metin(ev, '.hamleler', 'Anlaşmayla');
      assert.deepEqual((await ratingler(z)).map(r => r.n), [1, 1]);

      // Rövanş yine puanlıdır, renkler değişir; ilk hamlelerden önce ayrılınca rating değişmez
      await tikla(konuk, 'dialog[open] [data-kapat="rovans"]');
      await tikla(ev, 'dialog[open] [data-kapat="rovans"]');
      for (const a of [ev, konuk]) await metin(a, '.ilk-sure', 'ilk hamle için');
      await tikla(ev, '[data-is="terk"]');
      await onayla(ev);
      for (const a of [ev, konuk]) await metin(a, 'dialog[open] .sonuc', 'Oyun iptal edildi');
      assert.deepEqual((await ratingler(z)).map(r => r.n), [1, 1]);

      await tikla(ev, 'dialog[open] [data-kapat="rovans"]');
      await tikla(konuk, 'dialog[open] [data-kapat="rovans"]');
      for (const a of [ev, konuk]) await var_(a, '.oyun:not(.bitti) [data-is="terk"]');
      await oyna([ev, konuk], ['d2d4', 'd7d5']); // üçüncü oyunda kuran yine beyaz
      await tikla(konuk, '[data-is="terk"]');
      await onayla(konuk);
      await metin(ev, 'dialog[open] .sonuc', 'Terk etti');
      await metin(ev, 'dialog[open] .puan-degisim', 'Rating:');
      assert.deepEqual((await ratingler(z)).map(r => r.n), [2, 2]);

      // Süreyi sunucu bitirir: sunucudaki saat geri alınır, tarayıcı yalnızca sorar
      await tikla(konuk, 'dialog[open] [data-kapat="rovans"]');
      await tikla(ev, 'dialog[open] [data-kapat="rovans"]');
      for (const a of [ev, konuk]) await var_(a, '.oyun:not(.bitti) [data-is="terk"]');
      await oyna([konuk, ev], ['d2d4', 'd7d5']);
      await z.sql(`update public.hn_satranc_oyun set son_hamle_at = son_hamle_at - interval '11 minutes' where durum = 'suruyor'`);
      await ev.al(`dispatchEvent(new Event('online'))`);
      await metin(ev, 'dialog[open] .sonuc', 'Süre bitti');
      await metin(konuk, 'dialog[open] .sonuc', 'Süre bitti');
      await metin(konuk, 'dialog[open] .puan-degisim', 'Rating:');
    } finally { await durdur(); }
  });

  test('puansız seçimi ve misafir: sunucuda oyun açılmaz, canlı maç eskisi gibi', async t => {
    const { z, ev, konuk, durdur } = await kur(t, { giris: ['ali', null] });
    try {
      // Misafir kurma sayfasında puanlıyı seçemez
      await yol(konuk, '#/canli');
      await metin(konuk, '.puanli-neden', 'giriş yap');
      assert.equal(await konuk.al(`document.querySelector('[data-puanli="1"]').disabled`), true);

      // Puanlı odaya gelen misafir puansız ister, kuran onaylar
      await odaAc(ev, konuk, { puanli: true });
      await metin(konuk, '.davet', 'giriş yap');
      assert.equal(await konuk.al(`!!document.querySelector('[data-davet="katil"]')`), false);
      await metin(ev, '.konuk-kutu', 'giriş yapmamış');
      await tikla(konuk, '[data-davet="puansiz"]');
      await metin(ev, '.konuk-kutu', 'puansız oynamak istiyor');
      await tikla(ev, '[data-puansiz-baslat]');
      for (const a of [ev, konuk]) await var_(a, '.oyun');
      await oyna([ev, konuk], COBAN);
      for (const a of [ev, konuk]) assert.equal(await a.al(`!!document.querySelector('.puanli-etiket, .puan-degisim')`), false);
      await pencereleriKapat(ev); await pencereleriKapat(konuk);

      // Puansız seçilmiş oda: misafir doğrudan oyuna girer
      await yol(konuk, '#/');
      await odaAc(ev, konuk, { puanli: false });
      for (const a of [ev, konuk]) await var_(a, '.oyun');
      await oyna([ev, konuk], ['e2e4', 'e7e5']);
      assert.equal((await z.sql('select count(*)::int n from public.hn_satranc_oyun'))[0].n, 0);
    } finally { await durdur(); }
  });

  test('SQL ve fonksiyon yokken puanlı kapalı, iki üye eskisi gibi oynar', async t => {
    const { ev, konuk, durdur } = await kur(t, { yayinda: false });
    try {
      await yol(ev, '#/canli');
      await metin(ev, '.puanli-neden', 'henüz açılmadı');
      // Daha önce puanlı seçilmiş olsa da oyun puansız başlar
      await ev.al(`${chess('kayit')}.then(k => { k.D.son.puanli = true; k.sakla(); })`);
      await yol(ev, '#/');
      await odaAc(ev, konuk, {});
      for (const a of [ev, konuk]) await var_(a, '.oyun');
      await oyna([ev, konuk], COBAN);
      await metin(ev, 'dialog[open] .sonuc', 'Kazandın');
      await metin(konuk, 'dialog[open] .sonuc', 'Kaybettin');
      await pencereleriKapat(ev);
      await yol(ev, '#/siralama');
      await metin(ev, '.srl-sunucu', 'henüz açılmadı');
    } finally { await durdur(); }
  });

  test('lobi: aynı süreyi arayan iki yabancı eşleşir; puansız iptal ve puanlı oyun', async t => {
    const { z, ev, konuk, durdur } = await kur(t);
    const ara = async (a, puanli, sure) => { await yol(a, '#/'); await var_(a, `[data-puanli="1"]:not([disabled])`); await tikla(a, `[data-puanli="${puanli}"]`); await tikla(a, `[data-ara="${sure}"]`); };
    try {
      // Süreleri tutmayanlar eşleşmez, birbirinin ilanını görür
      await ara(ev, 0, '3+2'); await ara(konuk, 0, '5+0');
      await metin(ev, '.ilanlar', 'veli'); await metin(konuk, '.ilanlar', 'ali');
      assert.equal(await ev.al('location.hash'), '#/');
      // İlana basınca oyun başlar
      await tikla(konuk, '.ilan');
      for (const a of [ev, konuk]) { await var_(a, '.oyun'); await metin(a, '.ilk-sure', 'ilk hamle için'); assert.equal(await a.al(`!!document.querySelector('.arama')`), false); }
      assert.equal((await z.sql('select count(*)::int n from public.hn_satranc_oyun'))[0].n, 0);
      // Kimse oynamadan ayrılınca oyun iki tarafta da iptal olur
      await tikla(ev, '[data-is="terk"]'); await onayla(ev);
      for (const a of [ev, konuk]) await metin(a, 'dialog.sonuc-pencere', 'iptal');
      for (const a of [ev, konuk]) assert.equal(await a.al(`${chess('kayit')}.then(k => k.D.oyunlar.length)`), 0);
      await pencereleriKapat(ev); await pencereleriKapat(konuk);

      // Puanlı: çağrı ekranı sorulmadan sunucudaki oyun başlar
      await ara(ev, 1, '5+0'); await ara(konuk, 1, '5+0');
      for (const a of [ev, konuk]) { await metin(a, '.puanli-etiket', 'Puanlı · Blitz'); await metin(a, '.serit', '1500?'); }
      const beyaz = await ev.al(`${chess('tahta')}.then(m => [...m.tahtalar][0].yon)`) === 'w';
      await oyna(beyaz ? [ev, konuk] : [konuk, ev], COBAN);
      for (const a of [ev, konuk]) { await metin(a, 'dialog[open] .puan-degisim', 'Rating'); await var_(a, 'dialog[open] [data-kapat="rakip"]'); }
      assert.deepEqual((await ratingler(z)).map(r => r.n), [1, 1]);
      // Vazgeçilen arama ilandan düşer
      await tikla(ev, 'dialog[open] [data-kapat="rakip"]'); await var_(ev, '.arama'); await pencereleriKapat(konuk); await yol(konuk, '#/'); await metin(konuk, '.ilanlar', 'ali');
      await tikla(ev, '[data-arama-dur]'); await metin(konuk, '.ilanlar', 'bekleyen yok');
    } finally { await durdur(); }
  });
});
