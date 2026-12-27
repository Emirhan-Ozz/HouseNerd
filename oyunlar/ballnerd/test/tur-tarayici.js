// Hata ve hız turu (docs/hatalar.md):  node --test test/tur-tarayici.js
// Maçlar sahte fizik olaylarıyla yürür; canlı bağlantı sahte sokettir. Canlıya gidilmez.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { duzenek } from '../../../test/tarayici.mjs';

const D = duzenek(), yol = '/oyunlar/ballnerd/';
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const v = html.match(/uygulama\.js\?v=(\d+)/)[1];
const oyun = ad => `import('${yol}assets/js/${ad}.js?v=${v}')`;
const ac = (sekme, ayar = {}) => sekme(yol, { hazir: `!!document.querySelector('.menu nav')`, ...ayar });
const git = (a, s) => a.al(`location.hash = '#/${s}'`);
const salon = async a => { await git(a, ''); await a.olana(`document.documentElement.dataset.sayfa === 'ana'`); };
const cep = (...n) => n.map(a => ({ t: 'cep', a, c: 1 }));
const temas = n => ({ t: 'top', a: 0, b: n });

/** Oda çizilmeden, verilen olaylarla vurur */
function sahteAtis(oda, D) {
  window.D = D;
  window.A = { ol: [], vur: null, oda };
  D.gordu.k8 = D.gordu.k9 = 1;
  oda.nisan = () => new Promise(tamam => { A.vur = ol => { A.vur = null; A.ol = ol; tamam({ a: 0, g: .25, yan: 0, dik: 0 }); }; });
  const tahmin = ol => ({ ol, l: oda.l.map(({ m, ...t }) => ({ ...t, cep: ol.some(e => e.t === 'cep' && e.a === t.no) ? 1 : t.cep })) });
  oda.onHesap = () => tahmin(A.ol);
  oda.oynat = async (_, { on }) => { if (A.tut) await new Promise(() => { }); oda.l.forEach((t, i) => { t.cep = on.l[i].cep; }); return on.ol; };
  oda.bekle = async () => { };
}
const kur = a => a.al(`Promise.all([${oyun('oda')}, ${oyun('kayit')}]).then(([o, k]) => (${sahteAtis})(o.oda, k.D))`);
const vur = async (a, ol) => { await a.olana('!!window.A?.vur'); await a.al(`A.vur(${JSON.stringify(ol)})`); };

before(D.ac);
after(D.kapat);

test('iki kişi: açılışı sırayla oyuncular yapar', async t => {
  const { ac: sekme } = await D.tarayici(t), a = await ac(sekme);
  await kur(a);
  const acan = [];
  for (let i = 0; i < 3; i++) {
    await git(a, `mac/9/iki?a=Ada&b=Deniz&n=${i}`);
    await a.olana(`!!window.A.vur && !document.querySelector('.sonuc')`);
    acan.push(await a.al(`document.querySelector('.skor .oyuncu.sira b').textContent`));
    await vur(a, [temas(1), ...cep(9)]);
    await a.olana(`!!document.querySelector('.sonuc')`);
  }
  assert.deepEqual(acan, ['Ada', 'Deniz', 'Ada']);
});

test('maç ortasında sayfa yenilenince aynı maç sürer', async t => {
  const { ac: sekme } = await D.tarayici(t), a = await ac(sekme);
  await kur(a);
  await git(a, 'mac/8/iki?a=Ada&b=Deniz');
  await vur(a, [temas(1), ...cep(3)]);
  await a.olana(`D.mac?.d.ist[0].vurus === 1 && !!A.vur`);
  const id = await a.al('D.mac.gecmis.id');
  await a.yenile();
  await a.olana(`!!document.querySelector('.skor')`);
  assert.equal(await a.al(`${oyun('kayit')}.then(k => k.D.mac?.gecmis.id)`), id);
  assert.equal(await a.al(`${oyun('oda')}.then(o => !!o.oda.l.find(t => t.no === 3).cep)`), true);
});

test('Günün Masası: çıkıp girmek sayılan denemeyi baştan başlatmaz', async t => {
  const { ac: sekme } = await D.tarayici(t), a = await ac(sekme);
  await kur(a);
  await git(a, 'gunluk/oyna');
  const hep = await a.al(`A.oda.l.length, ${oyun('gunluk')}.then(async g => g.gunMasa((await ${oyun('kayit')}).bugun()).map(x => x[0]).filter(n => n))`);
  await vur(a, [temas(hep[0]), ...cep(hep[0])]);
  await a.olana('!!A.vur');
  // Toplar daha dönerken çıkılırsa vuruş yine sayılmış olur
  await a.al('A.tut = true');
  await vur(a, [temas(hep[1]), ...cep(0)]);
  await salon(a);
  await a.al('A.tut = false');
  await git(a, 'gunluk');
  await a.olana(`!!document.querySelector('.gun-kart')`);
  assert.match(await a.al(`document.querySelector('.gun-kart').textContent`), /Devam et/);
  await a.yenile();
  await kur(a);
  await git(a, 'gunluk/oyna');
  await a.olana('!!A.vur');
  assert.equal(await a.al(`document.querySelector('#gv .no').textContent`), '3 vuruş');
  assert.equal(await a.al(`!!A.oda.l.find(t => t.no === ${hep[0]}).cep`), true);
  assert.equal(await a.al(`!!A.oda.beyaz.cep`), false);
  await vur(a, [temas(hep[1]), ...cep(...hep.slice(1))]);
  await a.olana(`!!document.querySelector('.sonuc')`);
  assert.equal(await a.al(`${oyun('kayit')}.then(k => k.D.gun[k.bugun()].v)`), 4);
});

test('bozuk kayıtla salon ve sayfalar açılır', async t => {
  const { ac: sekme } = await D.tarayici(t), a = await ac(sekme);
  const bugun = await a.al(`${oyun('kayit')}.then(k => k.bugun())`);
  const bozuk = [
    { mac: {} }, { mac: 'x' }, { mac: { r: 99, d: { oyun: 8 }, l: 5 } },
    { secim: { masa: 'yok', takim: 5, ista: null } },
    { gun: { [bugun]: 'x' }, gunYari: { g: bugun, l: 3 } },
    { okul: { ilk1: null }, rakip: { '8-1': 'x' }, ad: 42 },
  ];
  for (const k of bozuk) {
    await a.al(`localStorage.setItem('ballnerd-1', ${JSON.stringify(JSON.stringify(k))}); location.hash = '#/'`);
    await a.yenile();
    await a.olana(`!!document.querySelector('.ana-menu')`, 5000).catch(() => assert.fail('salon açılmadı: ' + JSON.stringify(k)));
    for (const [s, q] of [['gunluk', '.gun-kart'], ['okul', '.kurslar'], ['rakip/8', '.secim'], ['ikili', '#ad1']]) {
      await git(a, s);
      await a.olana(`!!document.querySelector('${q}')`, 5000).catch(() => assert.fail(`${s} açılmadı: ${JSON.stringify(k)}`));
    }
  }
});

test('canlı maç: ağ değişince ve bağlantı sessizce ölünce yeniden bağlanır', async t => {
  const { ac: sekme } = await D.tarayici(t), a = await ac(sekme);
  await a.al(`(() => {
    window.soketler = [];
    window.WebSocket = class {
      readyState = 1;
      constructor() { soketler.push(this); queueMicrotask(() => this.onopen?.()); }
      send(ham) { const m = JSON.parse(ham); if (m.event === 'phx_join') queueMicrotask(() => this.onmessage?.({ data: JSON.stringify({ ...m, event: 'phx_reply', payload: { status: 'ok' } }) })); }
      close() { this.readyState = 3; }
    };
    // Kalp atışı saniyeler sürmesin
    const si = window.setInterval; window.setInterval = (f, ms, ...x) => si(f, ms > 10000 ? 120 : ms, ...x);
  })()`);
  await a.al(`${oyun('canli')}.then(m => { window.durumlar = []; window.hat = new m.Oda('testmasa', { mesaj() { }, durum: d => durumlar.push(d) }); })`);
  await a.olana(`durumlar.at(-1) === 'acik'`);
  await a.al(`dispatchEvent(new Event('offline')); dispatchEvent(new Event('online'))`);
  await a.olana('soketler.length >= 2', 3000).catch(() => assert.fail('online olayında yeniden bağlanmadı'));
  const n = await a.al('soketler.length');
  await a.olana(`soketler.length > ${n}`, 3000).catch(() => assert.fail('yanıtsız kalp atışında yeniden bağlanmadı'));
  await a.al('hat.kapat()');
  const son = await a.al('soketler.length');
  await a.al(`dispatchEvent(new Event('online'))`);
  assert.equal(await a.al('soketler.length'), son);
});

test('rakip elde beyazı yerleştirirken düşünme parçalara bölünür', async () => {
  const [F, K, R] = await Promise.all(['fizik', 'kural', 'rakip'].map(m => import(`../assets/js/${m}.js`)));
  let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const u = R.dusun(F.diz(8, r), { ...K.macKur(8, 0), acilis: false, el: 'masa' }, 10, r);
  // İlk yield'den önceki iş tek karede yapılır: konum taraması onun içinde kalmamalı
  const t0 = performance.now(); u.next(); const ilk = performance.now() - t0;
  assert.ok(ilk < 25, `ilk parça ${ilk.toFixed(0)} ms`);
});

test('WebGL2 yokken 2B masa: Atış Okulu atışı vurulur, telefonda taşmaz', async t => {
  const { ac: sekme } = await D.tarayici(t);
  const a = await ac(sekme, { ekran: { width: 390, height: 844, mobile: true } });
  await a.komut('Page.addScriptToEvaluateOnNewDocument', { source: `const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...x) { return t === 'webgl2' ? null : g.call(this, t, ...x); };` });
  await a.al(`location.hash = '#/okul/ilk/1'`);
  await a.yenile();
  await a.olana(`!!document.querySelector('#ipucu')`);
  assert.equal(await a.al(`${oyun('oda')}.then(o => o.oda.duz)`), true);
  await a.olana(`${oyun('oda')}.then(o => o.oda.mod === 'nisan')`);
  await a.al(`document.querySelector('#ipucu').click()`);
  await a.olana(`${oyun('oda')}.then(o => o.oda.ah === null)`);
  await a.al(`document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }))`);
  await a.olana(`!!document.querySelector('.sonuc')`, 20000);
  assert.equal(await a.al('document.documentElement.scrollWidth <= innerWidth'), true);
});
