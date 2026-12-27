// Kural motoruna sıralı fizik olayları vererek gerçek sayfayı, depoyu ve canlı bildirim kuyruğunu dener.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { duzenek } from '../../../test/tarayici.mjs';

const D = duzenek(), yol = '/oyunlar/ballnerd/';
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const v = html.match(/uygulama\.js\?v=(\d+)/)[1], ortak = html.match(/basla\.js\?v=(\d+)/)[1];
const oyun = ad => `import('${yol}assets/js/${ad}.js?v=${v}')`;
const paket = ad => `import('/oyunlar/ortak/js/${ad}.js?v=${ortak}')`;
const ac = a => a(yol, { hazir: `!!document.querySelector('.menu nav')` });
const git = (a, s) => a.al(`location.hash = '#/${s}'`);
const liste = a => a.al(`${paket('sonuc')}.then(s => s.gecmis('ballnerd'))`);
const bitti = a => a.olana(`!!document.querySelector('.sonuc')`);
const cep = (...n) => n.map(a => ({ t: 'cep', a, c: 1 }));
const temas = n => ({ t: 'top', a: 0, b: n });
const vurusV = { a: 0, g: .25, yan: 0, dik: 0 };

function atislariKur(oda, D) {
  window.D = D;
  window.A = { ol: [], bot: [], vur: null, oda, olaylar: [] };
  D.gordu.k8 = D.gordu.k9 = 1;
  oda.nisan = () => new Promise(tamam => { A.vur = v => { A.vur = null; tamam(v); }; });
  const tahmin = ol => ({ ol, l: oda.l.map(t => ({ ...t, cep: ol.some(e => e.t === 'cep' && e.a === t.no) ? 1 : t.cep })) });
  const uygula = ({ l, ol }) => { oda.l.forEach((t, i) => { t.cep = l[i].cep; }); A.olaylar.push(ol); return ol; };
  oda.onHesap = () => tahmin(A.ol);
  oda.oynat = async (_, { on }) => uygula(on);
  oda.rakipVur = async () => ({ ol: uygula(tahmin(A.bot.shift())) });
  oda.vurdur = async s => ({ ...s, ol: [] });
  oda.bekle = async () => {};
}

async function kur(a) {
  await a.al(`Promise.all([${oyun('oda')}, ${oyun('kayit')}]).then(([o, k]) => (${atislariKur})(o.oda, k.D))`);
}
async function vur(a, ol) {
  await a.olana(`!!window.A?.vur`);
  await a.al(`A.ol = ${JSON.stringify(ol)}; A.vur(${JSON.stringify(vurusV)})`);
}

function sayilar(k, beklenen) {
  assert.deepEqual(k.ayrinti.taraflar, beklenen.map(([vurus, faul, toplar, cepler]) => ({
    vurus, faul, toplar, cepler, sokus: toplar.length, eski_vurus: 0,
  })));
  assert.ok(Number.isFinite(k.ayrinti.sure_ms) && k.ayrinti.sure_ms >= 0);
}

before(D.ac);
after(D.kapat);

const tikla = (a, q) => a.al(`document.querySelector(${JSON.stringify(q)}).click()`);
// Dil düğmesi üst menüde değil, Ayarlar penceresinde.
const dilDegis = async a => { await tikla(a, '#ayarBtn'); await tikla(a, 'dialog[open] [data-dil][aria-pressed="false"]'); };
const metin = (a, q, y) => a.olana(`document.querySelector(${JSON.stringify(q)})?.textContent.includes(${JSON.stringify(y)})`);
const telefon = { width: 320, height: 700, mobile: true };
const gecmisOrnegi = {
  id: 'bilardo-ornek', sahip: null, oyun: 'ballnerd', mod: 'canli-9', t: Date.parse('2026-12-27T10:15:00Z'),
  rakip: { ad: 'Deniz' }, sonuc: 'kaybetti', durum: 'yerel',
  ayrinti: { oyun: 9, tur: 'canli', adlar: ['Ada', 'Deniz'], kazanan: 1, neden: 'dokuz', sure_ms: 64_000,
    taraflar: [{ vurus: 5, faul: 2, cepler: [9, 1], toplar: [1] }, { vurus: 3, faul: 0, cepler: [4, 9], toplar: [4, 9] }] },
};

test('telefon: boş geçmiş, 500 maç, profil ve arkadaş kartları iki dilde', async t => {
  const { ac: sekme, s } = await D.tarayici(t);
  const a = await sekme(yol, { ekran: telefon, hazir: `!!document.querySelector('.menu nav')` });
  const gecmisBag = '.menu a[href="#/gecmis"]', gecmisAlan = '[data-mac-liste]', profilAlan = '[data-yerel]', arkadasAlan = 'dialog[open] [data-ark-gecmis]';
  const kanal = 'aaaaaaaaaaaaaaaaaaaaaaaa', arkadasDug = `dialog[open] [data-maclar="${kanal}"]`;
  const arkadasAc = async () => { await tikla(a, '.ek-ark-d'); await tikla(a, arkadasDug); };
  const arkadasKapat = async () => {
    await tikla(a, 'dialog[open]:has([data-ark-gecmis]) .pencere-x');
    await tikla(a, 'dialog[open]:has([data-maclar]) .pencere-x');
    await a.olana(`!document.querySelector('dialog.ek-ark')`);
  };
  const tasmaYok = async q => assert.equal(await a.al(`(() => {
    const alan = document.querySelector(${JSON.stringify(q)});
    return document.documentElement.scrollWidth <= innerWidth && alan.scrollWidth <= alan.clientWidth + 1;
  })()`), true);
  const ayrinti = async (q, en = false) => {
    await a.olana(`!!document.querySelector(${JSON.stringify(`${q} summary`)})`);
    await tikla(a, `${q} summary`);
    const secim = `${q} details[open]`;
    await metin(a, secim, en ? '5 shots · 2 fouls' : '5 vuruş · 2 faul');
    await metin(a, secim, en ? '3 shots · 0 fouls' : '3 vuruş · 0 faul');
    assert.deepEqual(await a.al(`Array.from(document.querySelectorAll('${secim} .mac-gecmis-taraf'), taraf =>
      Array.from(taraf.querySelectorAll('.mac-gecmis-toplar:first-of-type .mac-gecmis-top'), top => top.textContent))`), [['9', '1'], ['4', '9']]);
    const top = `${secim} .mac-gecmis-top.cizgili`;
    assert.equal(await a.al(`document.querySelector('${top}').getAttribute('aria-label')`), en ? 'Ball 9' : '9 numaralı top');
    await a.olana(`getComputedStyle(document.querySelector('${top}')).backgroundImage.includes('linear-gradient')`);
    await tasmaYok(q);
  };

  await a.al(`${paket('arkadas')}.then(m => m.degis(k => {
    k.ark['${kanal}'] = { kanal: '${kanal}', id: 'aaaaaaaaaaaa', ad: 'Deniz', tema: 'classic', eklendi: Date.now() };
  }))`);
  await arkadasAc();
  await metin(a, arkadasAlan, 'Birlikte oynanmış kayıtlı maç yok.');
  await arkadasKapat();
  await git(a, 'profil');
  await metin(a, profilAlan, 'Burada henüz kayıtlı maç yok.');
  await tikla(a, gecmisBag);
  await metin(a, gecmisAlan, 'Burada henüz kayıtlı maç yok.');
  assert.equal(await a.al(`!!document.querySelector('.menu a[href="#/siralama"]')`), false);
  await git(a, 'siralama');
  await a.olana(`location.hash === '#/gecmis'`);
  await metin(a, gecmisAlan, 'Burada henüz kayıtlı maç yok.');
  await dilDegis(a);
  await metin(a, gecmisAlan, 'No saved matches here yet.');
  await git(a, 'profil');
  await metin(a, profilAlan, 'No saved matches here yet.');
  await arkadasAc();
  await metin(a, arkadasAlan, 'No saved matches together.');
  await arkadasKapat();
  await dilDegis(a);
  await metin(a, profilAlan, 'Burada henüz kayıtlı maç yok.');
  // Profil açıkken yazılan kayıt ekranı yeniden çizmez: önce ayrıl, sonra dön.
  await git(a, '');
  await a.olana(`document.documentElement.dataset.sayfa === 'ana'`);

  await a.al(`${paket('sonuc')}.then(async s => {
    const ornek = ${JSON.stringify(gecmisOrnegi)};
    for (let i = 0; i < 500; i++) {
      const rakip = i === 499 ? 'Deniz' : 'Rakip ' + i;
      await s.gecmiseYaz({ ...ornek, id: 'bilardo-' + i, t: ornek.t + i * 60000, rakip: { ad: rakip },
        ayrinti: { ...ornek.ayrinti, adlar: ['Ada', rakip] } });
    }
  })`);
  await git(a, 'profil');
  await metin(a, profilAlan, 'Kazanan: Deniz');
  await ayrinti(profilAlan);
  await arkadasAc();
  await ayrinti(arkadasAlan);
  assert.equal(await a.al(`document.querySelectorAll('${arkadasAlan} details').length`), 1);
  await arkadasKapat();

  await git(a, 'gecmis');
  await metin(a, gecmisAlan, 'Rakip: Deniz');
  await ayrinti(gecmisAlan);
  const siralanan = await a.al(`(() => {
    const tarihler = [];
    for (let sayfa = 1; sayfa <= 20; sayfa++) {
      tarihler.push(...Array.from(document.querySelectorAll('[data-mac-liste] time'), t => t.dateTime));
      document.querySelector('[data-mac-sayfa="1"]:enabled')?.click();
    }
    return tarihler;
  })()`);
  assert.deepEqual(siralanan, Array.from({ length: 500 }, (_, i) => new Date(gecmisOrnegi.t + (499 - i) * 60000).toISOString()));
  await metin(a, gecmisAlan, '20 / 20');
  await tikla(a, '[data-mac-sayfa="-1"]');
  await metin(a, gecmisAlan, '19 / 20');
  assert.equal(await a.al(`document.querySelector('[data-mac-liste] time').dateTime`), siralanan[450]);
  await dilDegis(a);
  await metin(a, '.mac-gecmis h1', 'Match history');
  await metin(a, gecmisAlan, 'Opponent: Deniz');
  await metin(a, gecmisAlan, 'Winner: Deniz');
  await ayrinti(gecmisAlan, true);
  await git(a, 'profil');
  await metin(a, profilAlan, 'Matches in this browser');
  await ayrinti(profilAlan, true);
  await arkadasAc();
  await ayrinti(arkadasAlan, true);
  assert.equal(s.sayi('/rest/v1/rpc/hn_siralama'), 0);
});

test('hesap profili doğrulanan canlı maçın ayrıntılarını gösterir', async t => {
  const { ac: sekme, s } = await D.tarayici(t);
  s.rpc.hn_profil = ({ p_ad }) => ({ ok: true, ad: p_ad, oyunlar: [] });
  s.rpc.hn_gecmis = ({ p_oyun }) => ({ ok: true, toplam: Number(p_oyun === 'ballnerd'), satirlar: [
    { ...gecmisOrnegi, tur: 'mac', durum: 'onayli', t: new Date(gecmisOrnegi.t).toISOString() },
  ] });
  const a = await sekme(yol + '#/profil/ada');
  await metin(a, '[data-gecmis] summary', 'Kazanan: Deniz');
  await tikla(a, '[data-gecmis] summary');
  await metin(a, '[data-gecmis] details[open]', 'İki taraf onayladı');
  assert.equal(await a.al(`document.querySelectorAll('[data-gecmis] .mac-gecmis-taraf').length`), 2);
  assert.equal(s.sayi('/rest/v1/rpc/hn_siralama'), 0);
});

test('8 Top bot maçı, yarım kayıt sürdürülüp bir kez geçmişe yazılır', async t => {
  const { ac: sekme } = await D.tarayici(t), a = await ac(sekme);
  await kur(a);
  await git(a, 'mac/8/1');
  await vur(a, [temas(1), ...cep(3, 1)]);
  await a.olana(`D.mac?.d.ist[0].vurus === 1 && !!A.vur`);
  const id = await a.al('D.mac.gecmis.id');
  assert.deepEqual(await liste(a), []);
  await git(a, '');
  await a.olana(`document.documentElement.dataset.sayfa === 'ana'`);
  await a.al('A.oncekiVur = A.vur');
  await git(a, 'mac/9/iki');
  await a.olana('A.vur !== A.oncekiVur');
  assert.equal(await a.al('D.mac.gecmis.id'), id);
  await git(a, '');
  await a.olana(`document.documentElement.dataset.sayfa === 'ana'`);
  await a.yenile();
  await kur(a);
  await a.al(`A.bot = [[${JSON.stringify(temas(9))}, ...${JSON.stringify(cep(8))}]]`);
  await git(a, 'mac/devam');
  await vur(a, []);
  await bitti(a);
  const kayitlar = await liste(a);
  assert.equal(kayitlar.length, 1);
  const [k] = kayitlar;
  assert.ok(k.id.endsWith(id));
  assert.equal(k.ayrinti.tur, 'bot');
  assert.equal(k.ayrinti.neden, 'erken');
  assert.equal(k.ayrinti.kazanan, 0);
  sayilar(k, [[2, 1, [3, 1], [3, 1]], [1, 0, [], [8]]]);
  await git(a, 'siralama');
  await a.olana(`!!document.querySelector('.mac-gecmis-satir')`);
  assert.equal(await a.al('location.hash'), '#/gecmis');
  const gorunen = await a.al(`(() => {
    const d = document.querySelector('.mac-gecmis-satir');
    d.querySelector('summary').click();
    return { acik: d.open, yazi: d.textContent, toplar: [...d.querySelectorAll('.mac-gecmis-top')].map(t => t.textContent) };
  })()`);
  assert.equal(gorunen.acik, true);
  assert.deepEqual(gorunen.toplar, ['3', '1', '8']);
  assert.match(gorunen.yazi, /erken/);
  await a.yenile();
  assert.equal((await liste(a)).length, 1);
});

test('aynı ekranda 9 Top: faulle geri konan ve bitiren toplar sıralı', async t => {
  const { ac: sekme } = await D.tarayici(t), a = await ac(sekme);
  await kur(a);
  await git(a, 'mac/9/iki?a=Ada&b=Deniz');
  await vur(a, [temas(1), ...cep(9, 0)]);
  await vur(a, [temas(1), ...cep(2, 1, 9)]);
  await bitti(a);
  const [k] = await liste(a);
  assert.deepEqual(k.ayrinti.adlar, ['Ada', 'Deniz']);
  assert.equal(k.ayrinti.kazanan, 1);
  assert.equal(k.ayrinti.neden, 'dokuz');
  sayilar(k, [[1, 1, [], [9]], [1, 0, [2, 1, 9], [2, 1, 9]]]);
});

for (const [n, tur] of [[8, 'ikili'], [9, 'bot']]) test(`yerel ${n} Top ${tur}: iki tarafın sayıları`, async t => {
  const { ac: sekme } = await D.tarayici(t), a = await ac(sekme);
  await kur(a);
  if (n === 9) await a.al(`A.bot = [${JSON.stringify([temas(1), ...cep(2, 1, 9)])}]`);
  await git(a, `mac/${n}/${n === 8 ? 'iki' : '1'}`);
  await vur(a, [temas(1), ...cep(0)]);
  if (n === 8) await vur(a, [temas(9), ...cep(8, 0)]);
  await bitti(a);
  const [k] = await liste(a);
  assert.equal(k.ayrinti.tur, tur);
  assert.equal(k.ayrinti.kazanan, n === 8 ? 0 : 1);
  assert.equal(k.ayrinti.neden, n === 8 ? 'sekizfaul' : 'dokuz');
  sayilar(k, n === 8 ? [[1, 1, [], []], [1, 1, [], [8]]] : [[1, 1, [], []], [1, 0, [2, 1, 9], [2, 1, 9]]]);
});

test('fizik motorunun ürettiği vuruş ve cep olayları kayıtla eşleşir', async t => {
  const { ac: sekme } = await D.tarayici(t), a = await ac(sekme);
  await kur(a);
  await a.al(`Promise.all([${oyun('fizik')}, ${oyun('kural')}]).then(([f, k]) => {
    delete A.oda.onHesap;
    D.mac = { r: 0, ad: ['Ada', 'Deniz'], masa: 'kahve', d: k.macKur(9), l: [[0, f.UZ / 2, .8, 0], [9, f.UZ / 2, .4, 0]] };
  })`);
  await git(a, 'mac/devam');
  await a.olana('!!A.vur');
  await a.al('A.vur({ a: Math.PI / 2, g: .03, yan: 0, dik: 0 })');
  await a.olana('!!A.vur && A.olaylar.length === 1');
  await a.al(`Object.assign(A.oda.beyaz, { x: A.oda.l.find(t => t.no === 9).x, y: .8 });
    A.vur({ a: -Math.PI / 2, g: .3, yan: 0, dik: 0 })`);
  await bitti(a);
  const olaylar = await a.al('A.olaylar');
  const ilkTemas = e => e.t === 'top' && (e.a === 0 || e.b === 0);
  assert.equal(olaylar[0].some(ilkTemas), false);
  assert.equal(olaylar[1].some(ilkTemas), true);
  const cepler = olaylar.map(ol => ol.filter(e => e.t === 'cep' && e.a).map(e => e.a));
  assert.deepEqual(cepler, [[], [9]]);
  const [k] = await liste(a);
  assert.equal(k.ayrinti.kazanan, 1);
  assert.equal(k.ayrinti.eksik_sure, true);
  sayilar(k, [[1, 1, [], cepler[0]], [1, 0, [9], cepler[1]]]);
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

for (const n of [8, 9]) test(`canlı ${n} Top: iki hesap eş sonuç bildirir ve yenileme kaydı çoğaltmaz`, async t => {
  const mac = randomUUID(), mod = `canli-${n}`, bildirimler = new Map();
  let kuran, katilan;
  async function oyuncu(ad) {
    const { s, ac: sekme } = await D.tarayici(t);
    const uye = s.uye(ad, 'sifre123');
    s.rpc.hn_mac_ac = (p, u) => {
      assert.deepEqual(p, { p_oyun: 'ballnerd', p_mod: mod, p_sahip: u.id });
      kuran = u.id;
      return { ok: true, mac };
    };
    s.rpc.hn_mac_katil = (p, u) => {
      assert.deepEqual(p, { p_mac: mac, p_sahip: u.id });
      katilan = u.id;
      return { ok: true, oyun: 'ballnerd', mod };
    };
    s.rpc.hn_mac_bildir = ({ p_mac, p_sahip, p_kazanan, p_ayrinti }, u) => {
      assert.equal(p_mac, mac);
      assert.equal(p_sahip, u.id);
      if (!katilan) return { ok: false, error: 'err_rakip' };
      bildirimler.set(u.id, { p_kazanan, p_ayrinti });
      return { ok: true, durum: bildirimler.size === 2 ? 'onayli' : 'bekliyor' };
    };
    const a = await ac(sekme);
    await a.al(`${paket('hesap')}.then(h => h.gir('${ad}', 'sifre123'))`);
    await a.al(`(${sahteOda})()`);
    await kur(a);
    await a.al(`D.ad = '${ad}'`);
    return { a, uye };
  }
  const { a, uye: ev } = await oyuncu('ada'), { a: b, uye: konuk } = await oyuncu('deniz');
  await git(a, `canli/testmasa?o=${n}`);
  await git(b, 'canli/testmasa');
  await a.olana('!!window.giren');
  await b.olana(`cikan.some(m => m.payload.payload.t === 'merhaba')`);
  await aktar(b, a);
  await a.olana(`!!D.canli?.testmasa?.m?.mac`);
  await aktar(a, b);
  await b.olana(`D.canli?.testmasa?.m?.mac === '${mac}'`);
  const ilk = n === 8 ? [temas(1), ...cep(7, 3)] : [temas(1), ...cep(9, 0)];
  await vur(a, ilk);
  await aktar(a, b);
  await b.olana(`D.canli.testmasa.m.n === 1`);
  if (n === 8) {
    // Konuk maçtan ayrılıp aynı odaya döndüğünde yarım maç geçmişe yazılmaz.
    await git(b, '');
    await b.olana(`document.documentElement.dataset.sayfa === 'ana'`);
    assert.deepEqual(await liste(b), []);
    await git(b, 'canli/testmasa');
    await b.olana(`cikan.some(m => m.payload.payload.t === 'merhaba')`);
    await aktar(b, a);
    await aktar(a, b);
    await vur(a, []);
    await aktar(a, b);
  }
  const son = n === 8 ? [temas(9), ...cep(8)] : [temas(1), ...cep(2, 1, 9)];
  await vur(b, son);
  if (n === 8) await aktar(b, a);
  else {
    // Son vuruş iletisi kaybolur. Kurucu durum isteyince rakip son vuruşu durumla birlikte yollar.
    await bitti(b);
    const kayip = await b.al(`cikan.splice(0).find(m => m.payload.payload.t === 'vurus')`);
    const kimlik = await a.al('D.canli.testmasa.kimlik');
    kayip.payload.payload = { t: 'merhaba', k: kimlik, uye: true, ad: 'ada' };
    await b.al(`giren(${JSON.stringify([kayip])})`);
    await aktar(b, a);
  }
  await Promise.all([bitti(a), bitti(b)]);
  await b.al(`${paket('sonuc')}.then(s => s.gonder())`);
  await a.al(`${paket('sonuc')}.then(s => s.gonder())`);
  assert.equal(kuran, ev.id);
  assert.equal(katilan, konuk.id);
  assert.equal(bildirimler.size, 2);
  assert.deepEqual(bildirimler.get(ev.id), bildirimler.get(konuk.id));
  const [k] = await liste(a);
  assert.equal(k.dogrulama, 'iki_taraf');
  assert.equal(k.mod, mod);
  assert.equal(bildirimler.get(ev.id).p_kazanan, n === 8 ? 1 : 2);
  sayilar(k, n === 8 ? [[2, 1, [7, 3], [7, 3]], [1, 0, [], [8]]] : [[1, 1, [], [9]], [1, 0, [2, 1, 9], [2, 1, 9]]]);
  await b.yenile();
  await bitti(b);
  assert.equal((await liste(b)).length, 1);
});
