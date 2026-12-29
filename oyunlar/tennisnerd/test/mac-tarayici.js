// Maç geçmişi gerçek sayfada: sayılar motorun puan işlevine verilir, kayıt, süzgeç, profil, arkadaş ekranı ve canlı bildirim denetlenir.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { duzenek } from '../../../test/tarayici.mjs';

const D = duzenek(), yol = '/oyunlar/tennisnerd/';
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const v = html.match(/uygulama\.js\?v=(\d+)/)[1], ortak = html.match(/basla\.js\?v=(\d+)/)[1];
const oyun = ad => `import('${yol}assets/js/${ad}.js?v=${v}')`;
const paket = ad => `import('/oyunlar/ortak/js/${ad}.js?v=${ortak}')`;
const git = (a, s) => a.al(`location.hash = '#/${s}'`);
const liste = a => a.al(`${paket('sonuc')}.then(s => s.gecmis('tennisnerd'))`);
const tikla = (a, q) => a.al(`document.querySelector(${JSON.stringify(q)}).click()`);
const metin = (a, q, y) => a.olana(`document.querySelector(${JSON.stringify(q)})?.textContent.includes(${JSON.stringify(y)})`);
const telefon = { width: 320, height: 700, mobile: true };

/** Sahnedeki maç motorunu yakalar */
const kanca = a => a.al(`${oyun('motor')}.then(({ Mac }) => { const eski = Mac.prototype.adim; Mac.prototype.adim = function () { window.M = this; return eski.call(this); }; })`);
const ac = async (sekme, ek = {}) => { const a = await sekme(yol, { hazir: `!!document.querySelector('.menu nav')`, ...ek }); await kanca(a); return a; };
/** kazananlar sırayla sayı alır; maç bitene kadar dizi yinelenir */
const oyna = async (a, kazananlar) => {
  await a.olana(`!!window.M && M.skor.n === 0 && M.skor.kazanan < 0`, 60_000);
  await a.al(`(() => { const l = ${JSON.stringify(kazananlar)}; for (let i = 0; M.skor.kazanan < 0 && i < 500; i++) { M.faz = 'ralli'; M.enRalli = Math.max(M.enRalli, 9); M.bitir('as', l[i % l.length]); } })()`);
};

before(D.ac);
after(D.kapat);

test('tur, serbest, kupa ve aynı ekran maçları kaydedilir, süzülür ve her ekranda görünür', async t => {
  const { ac: sekme } = await D.tarayici(t), a = await ac(sekme, { ekran: telefon });
  await a.al(`${oyun('kayit')}.then(k => { k.D.ad = 'Ada'; k.D.bicim = 'hizli'; k.sakla(); })`);
  const rakip = await a.al(`${oyun('rakipler')}.then(r => ({ id: r.RAKIP[0].id, ad: r.RAKIP[0].ad }))`);

  await git(a, `mac/tur/${rakip.id}`);
  await oyna(a, [0, 0, 1]);
  let l = await liste(a);
  assert.equal(l.length, 1);
  assert.deepEqual([l[0].mod, l[0].sonuc, l[0].durum, l[0].rakip.ad], ['tenis-bot', 'kazandi', 'yerel', rakip.ad]);
  assert.deepEqual([l[0].ayrinti.tur, l[0].ayrinti.spor, l[0].ayrinti.kazanan, l[0].ayrinti.ralli], ['tur', 'tenis', 0, 9]);
  assert.deepEqual(l[0].ayrinti.setler, [[7, 3]]);
  assert.equal(l[0].ayrinti.taraflar[0].as, 7);
  assert.equal(l[0].ayrinti.taraflar[1].as, 3);
  assert.ok(l[0].ayrinti.sure_ms >= 0);
  // Maç sonu kartı çıkınca ilk galibiyet turda işlenmiş olur; aynı rakiple sonraki maç serbesttir.
  await a.olana(`!!document.querySelector('.sonuc')`, 20_000);
  await a.al(`window.M = null`);
  await tikla(a, '.sonuc [data-tekrar]');
  await oyna(a, [1]);
  l = await liste(a);
  assert.equal(l.length, 2);
  assert.deepEqual([l[0].ayrinti.tur, l[0].sonuc], ['serbest', 'kaybetti']);

  await git(a, 'kupa');
  await a.olana(`!!document.querySelector('#kur')`, 20_000);
  await a.al(`window.M = null`);
  await tikla(a, '#kur');
  await tikla(a, '#cik');
  await oyna(a, [0]);
  l = await liste(a);
  assert.deepEqual([l.length, l[0].ayrinti.tur, l[0].ayrinti.kupa_tur], [3, 'kupa', 0]);

  await git(a, '');
  await a.olana(`document.documentElement.dataset.sayfa === 'ana'`);
  await a.al(`${oyun('kayit')}.then(k => { k.D.spor = 'masa'; k.sakla(); window.M = null; })`);
  await git(a, 'mac/iki?a=Ada&b=Deniz');
  await oyna(a, [1]);
  l = await liste(a);
  assert.equal(l.length, 4);
  assert.deepEqual([l[0].mod, l[0].sonuc, l[0].rakip.ad, l[0].ayrinti.tur], ['masa-mac', null, 'Deniz', 'iki']);

  // Geçmiş sayfası ve süzgeçler
  await git(a, 'gecmis');
  const adet = () => a.al(`document.querySelectorAll('[data-mac-liste] details').length`);
  await a.olana(`document.querySelectorAll('[data-mac-liste] details').length === 4`, 20_000);
  const suz = async (id, deger, beklenen) => { await tikla(a, `[data-suz="${id}"][data-v="${deger}"]`); assert.equal(await adet(), beklenen, `${id}=${deger}`); };
  await suz('spor', 'tenis', 3);
  await suz('rakip', '1v1', 0);
  await metin(a, '[data-mac-liste]', 'Bu süzgece uyan maç yok.');
  await suz('spor', 'masa', 1);
  await suz('spor', '', 1);
  await suz('rakip', 'bot', 3);
  await suz('rakip', '', 4);
  await tikla(a, '[data-mac-liste] summary');
  await metin(a, '[data-mac-liste] details[open]', 'En uzun ralli: 9 vuruş');
  await metin(a, '[data-mac-liste] details[open]', 'En hızlı vuruş (km/sa)');
  const tasma = () => a.al(`(() => { const d = document.querySelector('[data-mac-liste] details[open]'); return document.documentElement.scrollWidth <= innerWidth && d.scrollWidth <= d.clientWidth + 1; })()`);
  assert.equal(await tasma(), true, '320 genişlikte taşma');
  if (process.env.TENNIS_FOTO) {
    await a.al(`document.querySelector('[data-mac-liste] details[open]').scrollIntoView()`);
    const { data } = await a.komut('Page.captureScreenshot', { format: 'png' });
    await (await import('node:fs/promises')).writeFile(process.env.TENNIS_FOTO, Buffer.from(data, 'base64'));
  }

  // Profil ve arkadaşın "Maçlar" ekranı
  await git(a, 'profil');
  await metin(a, '[data-yerel]', `Rakip: ${rakip.ad}`);
  assert.equal(await a.al(`document.querySelectorAll('[data-yerel] details').length`), 4);
  const kanal = 'aaaaaaaaaaaaaaaaaaaaaaaa';
  await a.al(`${paket('arkadas')}.then(m => m.degis(k => { k.ark['${kanal}'] = { kanal: '${kanal}', id: 'aaaaaaaaaaaa', ad: 'Deniz', tema: 'classic', eklendi: Date.now() }; }))`);
  await tikla(a, '.ek-ark-d');
  await tikla(a, `dialog[open] [data-maclar="${kanal}"]`);
  await metin(a, 'dialog[open] [data-ark-gecmis]', 'TennisNerd · Masa Tenisi · Aynı ekranda');
  assert.equal(await a.al(`document.querySelectorAll('dialog[open] [data-ark-gecmis] details').length`), 1);
});

function sahteOda() {
  window.cikan = [];
  window.WebSocket = class {
    readyState = 1;
    constructor() { queueMicrotask(() => this.onopen()); window.giren = l => l.forEach(m => this.onmessage({ data: JSON.stringify(m) })); }
    send(ham) {
      const m = JSON.parse(ham);
      if (m.event === 'phx_join') queueMicrotask(() => this.onmessage({ data: JSON.stringify({ ...m, event: 'phx_reply', payload: { status: 'ok' } }) }));
      if (m.event === 'broadcast') window.cikan.push(m);
    }
    close() { this.readyState = 3; }
  };
}
async function aktar(a, b) {
  const iletiler = await a.al('cikan.splice(0)');
  if (iletiler.length) await b.al(`giren(${JSON.stringify(iletiler)})`);
}

test('üye bilgisayara karşı galibiyeti ve mağlubiyeti ayrı biletlerle gönderir', async t => {
  const { s, ac: sekme } = await D.tarayici(t);
  const uye = s.uye('ada', 'sifre123'), biletler = new Map(), kayitlar = [];
  s.rpc.hn_basla = p => {
    assert.equal(p.p_sahip, uye.id);
    const bilet = randomUUID();
    biletler.set(bilet, p.p_mod);
    return { ok: true, bilet, son_kullanim: new Date(Date.now() + 60000).toISOString() };
  };
  s.rpc.hn_bitir = p => {
    kayitlar.push([biletler.get(p.p_bilet), p.p_puan, p.p_ayrinti.spor]);
    return { ok: true, durum: 'onayli' };
  };
  const a = await ac(sekme, { ekran: telefon });
  await a.al(`${paket('hesap')}.then(h => h.gir('ada', 'sifre123'))`);
  const id = await a.al(`${oyun('rakipler')}.then(r => r.RAKIP[0].id)`);
  for (const [spor, taraf] of [['tenis', 0], ['masa', 1]]) {
    await a.al(`${oyun('kayit')}.then(k => { window.M = null; k.D.spor = '${spor}'; k.D.bicim = 'hizli'; k.sakla(); })`);
    await git(a, 'mac/tur/' + id);
    // Motoru tek karede bitirmeden önce gerçek oyundaki gibi bilet yanıtı gelmiş olsun.
    await a.olana(`performance.getEntriesByType('resource').filter(r => r.name.includes('/rpc/hn_basla')).length >= ${spor === 'tenis' ? 1 : 2}`, 30000);
    await oyna(a, [taraf]);
    await a.olana(`${paket('sonuc')}.then(s => s.gecmis('tennisnerd')).then(l => l[0]?.mod === '${spor}-bot' && l[0].durum === 'gonderildi')`);
    await a.olana("!!document.querySelector('.sonuc')", 30000);
    await git(a, '');
    await a.olana("document.documentElement.dataset.sayfa === 'ana'");
  }
  assert.deepEqual(kayitlar, [['tenis-bot', 1, 'tenis'], ['masa-bot', 0, 'masa']]);
});

for (const spor of ['tenis', 'masa']) test(`canlı ${spor}: iki üye aynı sonucu bildirir, yenileme kaydı çoğaltmaz`, async t => {
  const mac = randomUUID(), mod = `${spor}-mac`, bildirimler = new Map();
  let katilan;
  async function oyuncu(ad) {
    const { s, ac: sekme } = await D.tarayici(t);
    const uye = s.uye(ad, 'sifre123');
    // Rövanşta yeni bilet verilmez. İki profilde ve sıralamada yalnız ilk maç olmalı.
    s.rpc.hn_mac_ac = (p, u) => { assert.deepEqual(p, { p_oyun: 'tennisnerd', p_mod: mod, p_sahip: u.id }); return bildirimler.size === 2 ? { ok: false, error: 'err_rate_limit' } : { ok: true, mac }; };
    s.rpc.hn_mac_katil = (p, u) => { assert.deepEqual(p, { p_mac: mac, p_sahip: u.id }); katilan = u.id; return { ok: true, oyun: 'tennisnerd', mod }; };
    s.rpc.hn_mac_bildir = (p, u) => {
      if (!katilan) return { ok: false, error: 'err_rakip' };
      bildirimler.set(u.id, { kazanan: p.p_kazanan, ayrinti: p.p_ayrinti });
      return { ok: true, durum: bildirimler.size === 2 ? 'onayli' : 'bekliyor' };
    };
    const a = await ac(sekme);
    await a.al(`${paket('hesap')}.then(h => h.gir('${ad}', 'sifre123'))`);
    await a.al(`(${sahteOda})()`);
    await a.al(`${oyun('kayit')}.then(k => { k.D.ad = '${ad}'; k.sakla(); })`);
    s.rpc.hn_profil = () => ({ ok: true, ad, ben: true, oyunlar: [] });
    s.rpc.hn_gecmis = () => {
      const b = bildirimler.get(uye.id);
      const satirlar = bildirimler.size === 2 ? [{ tur: 'mac', mod, oyun: 'tennisnerd', durum: 'onayli',
        ayrinti: b.ayrinti, taraf: ad === 'ada' ? 1 : 2, t: new Date().toISOString() }] : [];
      return { ok: true, satirlar, toplam: satirlar.length };
    };
    s.rpc.hn_siralama = p => {
      const satirlar = p.p_mod === mod && bildirimler.size === 2 ? ['ada', 'deniz'].map((isim, i) => ({
        ad: isim, sira: i + 1, ben: isim === ad, puan: Number(bildirimler.get(uye.id).kazanan === i + 1),
        ayrinti: { mac_sayisi: 1 }
      })) : [];
      return { ok: true, galibiyet: true, ben: satirlar.find(r => r.ben), satirlar, toplam: satirlar.length, sayfa: 1, boyut: 50 };
    };
    return { a, uye };
  }
  const { a, uye: ev } = await oyuncu('ada'), { a: b, uye: konuk } = await oyuncu('deniz');
  const kod = `testmac${spor}`;
  await git(a, `canli/${kod}?o=${spor}&b=hizli&k=classic`);
  await a.olana('!!window.giren', 30_000);
  await git(b, `canli/${kod}`);
  await b.olana(`window.cikan?.some(m => m.payload.payload.t === 'merhaba')`, 30_000);
  await aktar(b, a);
  await a.olana(`(${oyun('kayit')}).then(k => !!k.D.canli?.${kod}?.mac || !!k.D.canli?.${kod}?.m?.mac)`);
  await aktar(a, b);
  await b.olana(`${oyun('kayit')}.then(k => k.D.canli?.${kod}?.m?.mac === '${mac}')`, 30_000);
  // İki tarayıcı aynı sayıları görür; konuğun en hızlı vuruşu bilerek farklı: sunucuya kuranınki gitmeli.
  await oyna(a, [0, 1, 0]);
  await b.olana(`!!window.M`, 30_000);
  await b.al(`M.ist[0].enHiz = 33`);
  await oyna(b, [0, 1, 0]);
  await aktar(a, b);
  await b.al(`${paket('sonuc')}.then(s => s.gonder())`);
  await a.al(`${paket('sonuc')}.then(s => s.gonder())`);
  for (const x of [a, b]) await x.olana(`${paket('sonuc')}.then(s => s.gecmis('tennisnerd')).then(l => l[0]?.durum === 'gonderildi')`, 20_000);
  assert.equal(katilan, konuk.id);
  assert.equal(bildirimler.size, 2);
  assert.deepEqual(bildirimler.get(ev.id), bildirimler.get(konuk.id));
  assert.equal(bildirimler.get(ev.id).kazanan, 1);
  const [k] = await liste(a), [j] = await liste(b);
  assert.deepEqual([k.mod, k.dogrulama, k.sonuc, k.rakip.ad], [mod, 'iki_taraf', 'kazandi', 'deniz']);
  assert.deepEqual([j.mod, j.dogrulama, j.sonuc, j.rakip.ad], [mod, 'iki_taraf', 'kaybetti', 'ada']);
  // Rövanş ayrı bir maçtır: yeni kayıt olur, sayıları sıfırdan başlar.
  for (const x of [a, b]) { await x.olana(`!!document.querySelector('#rov')`, 30_000); await x.al('window.M = null'); }
  await tikla(a, '#rov');
  await tikla(b, '#rov');
  await aktar(b, a);
  await aktar(a, b);
  await oyna(a, [1]);
  await oyna(b, [1]);
  const iki = await liste(a);
  assert.equal(iki.length, 2);
  assert.deepEqual([iki[0].sonuc, iki[0].ayrinti.taraflar[0].as, (await liste(b)).length], ['kaybetti', 0, 2]);
  // Biten maçın sayfası yenilenince kayıt çoğalmaz.
  await b.yenile();
  await b.olana(`!!document.querySelector('.sonuc')`, 30_000);
  assert.equal((await liste(b)).length, 2);

  for (const [x, rakip] of [[a, 'deniz'], [b, 'ada']]) {
    await git(x, 'profil');
    await metin(x, '[data-gecmis] .tn-mac', 'Rakip: ' + rakip);
    await metin(x, '[data-gecmis] .tn-mac', 'Kazanan: ada');
    await metin(x, '[data-gecmis] .tn-mac', 'İki taraf onayladı');
    await git(x, 'siralama');
    await x.olana("!!document.querySelector('.srl-mod')");
    await tikla(x, '.srl-mod [data-v="' + mod + '"]');
    await metin(x, '.srl-sunucu li', '1 maç · %100 galibiyet');
    await metin(x, '.srl-sunucu li:nth-child(2)', '1 maç · %0 galibiyet');
  }

  // İlerlemeyi silmek maç geçmişini de siler.
  await git(b, '');
  await b.olana(`document.documentElement.dataset.sayfa === 'ana'`);
  await tikla(b, '#ayarBtn');
  await tikla(b, '#aySil');
  await metin(b, 'dialog[open]:not(.ayar)', 'maç geçmişin');
  await b.al(`window.eski = true; [...document.querySelectorAll('dialog[open] button')].find(q => q.textContent.trim() === 'Sil').click()`);
  await b.olana(`!window.eski && !!document.querySelector('.menu nav')`, 30_000);
  assert.equal((await liste(b)).length, 0);
});
