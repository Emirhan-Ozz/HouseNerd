// TennisNerd hata turu (tarayıcıda):  node --test oyunlar/tennisnerd/test/hiz-turu.mjs
// TENNISNERD_OLC=1 ile açılış, kare ve bellek ölçümü de yazılır; TENNISNERD_ONCE=<git sürümü> aynı testleri eski kodla yapar.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { readFile } from 'node:fs/promises';
import { duzenek } from '../../../test/tarayici.mjs';
import { ac, adresten, ana, AYAR, D, git, ilkRakip, kanca, kayit, macSayisi, macta, masa, oyun, sayfalar, telefon, yol } from './ortam.js';

before(D.ac);
after(D.kapat);

test('Bozuk kupa ve spor kaydı sayfayı boş bırakmaz', async t => {
  const s = await ac(t);
  for (const [k, h] of [['{"kupa":7}', 'kupa'], ['{"kupa":{"i":0,"spor":"tenis","tur":1,"ag":[["ben"],[],[]],"s":[[],[],[]],"rakip":"yok","bitti":""}}', 'mac/kupa'], ['{"spor":"golf","bicim":"yok"}', 'tur']]) {
    await s.al(`localStorage.clear(); localStorage.setItem('tennisnerd-1', ${JSON.stringify(k)})`);
    await adresten(s, h);
    await s.olana(`!!document.documentElement.dataset.sayfa && !!document.querySelector('#main .ic > *')`, 8000);
  }
});

test('Maç sayısından hemen sonra çıkılsa da galibiyet tura ve karneye yazılır', async t => {
  const s = await ac(t), id = await ilkRakip(s), top = await kayit(s, 'D.top');
  await git(s, 'mac/tur/' + id);
  await macta(s);
  assert.equal(await macSayisi(s, 0), 0);
  await git(s, '');
  await s.olana(ana);
  await bekle(300);
  assert.equal(await kayit(s, `D.tur.tenis['${id}'] & 1`), 1, 'tur yıldızı');
  assert.deepEqual(await kayit(s, '[D.ist.mac, D.ist.galip]'), [1, 1], 'karne');
  assert.ok(await kayit(s, 'D.top') > top, 'ödül');
});

test('Kupa maçı bitip kart çıkmadan sayfa yenilenirse tur atlanır, aynı maç yeniden oynanmaz', async t => {
  const s = await ac(t);
  await git(s, 'kupa');
  await s.olana(`!!document.querySelector('#kur')`, 20_000);
  await s.al(`document.querySelector('#kur').click()`);
  const rakip = await kayit(s, 'D.kupa.rakip');
  await s.al(`document.querySelector('#cik').click()`);
  await macta(s);
  await macSayisi(s, 0);
  await bekle(400);
  await adresten(s, 'kupa');
  await s.olana(`!!document.querySelector('.ag')`, 20_000);
  assert.equal(await kayit(s, 'D.kupa.tur'), 1);
  assert.notEqual(await kayit(s, 'D.kupa.rakip'), rakip);
});

test('Maç sonunda kart, yıldız ve ödül bir kez işlenir', async t => {
  const s = await ac(t), id = await ilkRakip(s);
  await git(s, 'mac/tur/' + id);
  await macta(s);
  await macSayisi(s, 0);
  await s.olana(`!!document.querySelector('.sonuc')`, 20_000);
  const kart = await s.al(`({ yildiz: document.querySelectorAll('.s-yil li.var').length, odul: +document.querySelector('.sonuc .odul').textContent.replace(/\\D/g, ''), sapka: !!document.querySelector('.sonuc .acildi') })`);
  assert.deepEqual(kart, { yildiz: 2, odul: 62, sapka: true });
  assert.deepEqual(await kayit(s, '[D.ist.mac, D.ist.galip, D.ist.seri]'), [1, 1, 1]);
  await git(s, '');
  await s.olana(ana);
  assert.deepEqual(await kayit(s, '[D.ist.mac, D.ist.galip, D.ist.seri]'), [1, 1, 1]);
});

test('Günün antrenmanı bitip kart çıkmadan çıkılırsa puan kalır', async t => {
  const s = await ac(t);
  await git(s, 'gun/oyna');
  await s.olana('!!window.A && !A.kapandi', 30_000);
  // Son topa kadar isabet yazılır, sonra antrenman kendi biter
  await s.al(`${oyun('dril')}.then(({ Alistirma }) => { const e = Alistirma.prototype.kare; Alistirma.prototype.kare = function (dt) { window.L = this; return e.call(this, dt); }; })`);
  await s.olana('!!window.L');
  await s.al('L.puan = 21; L.iz = Array(12).fill(2); L.i = 11; L.sonraki()');
  await git(s, '');
  await s.olana(ana);
  await bekle(300);
  assert.equal(await kayit(s, 'D.gun[bugun()].v'), 21);
});

test('Günlük hak bitince ve bilinmeyen antrenmanda menü gizli kalmaz', async t => {
  const s = await ac(t);
  await kayit(s, '(D.gun[bugun()] = { v: 9, d: 3, iz: [] }, sakla(), 1)');
  await bekle(200);
  for (const y of ['gun/oyna', 'antrenman/yok']) {
    await adresten(s, y);
    await s.olana(`!!document.querySelector('#main .levha h1')`, 20_000);
    await bekle(100);
    assert.equal(await s.al(`getComputedStyle(document.querySelector('.menu')).display !== 'none'`), true, y);
  }
});

test('Bozuk adres boş sayfa açmaz', async t => {
  const s = await ac(t);
  for (const y of ['tur/%', 'mac/tur/%E0%A4', 'canli/%']) {
    await adresten(s, y);
    await s.olana(`!!document.querySelector('#main .ic > *')`, 10_000);
  }
});

test('Sağlam kupa kaydı yenilemede kalır', async t => {
  const s = await ac(t);
  await git(s, 'kupa');
  await s.olana(`!!document.querySelector('#kur')`, 20_000);
  await s.al(`document.querySelector('#kur').click()`);
  const once = await kayit(s, 'JSON.stringify(D.kupa)');
  await adresten(s, 'kupa');
  await s.olana(`!!document.querySelector('#cik')`, 20_000);
  assert.equal(await kayit(s, 'JSON.stringify(D.kupa)'), once);
});

test('Dar telefonda alt sekme yazıları kutusuna sığar', async t => {
  const b = await D.tarayici(t);
  for (const width of [320, 360, 390]) {
    const s = await ac(t, { ekran: { width, height: 700, mobile: true }, tarayici: b });
    assert.deepEqual(await s.al(`[...document.querySelectorAll('.menu nav a')].filter(a => { const y = document.createRange(); y.selectNodeContents(a); const r = y.getBoundingClientRect(), q = a.getBoundingClientRect(); return r.left < q.left + 1 || r.right > q.right - 1; }).map(a => a.textContent)`), [], width + ' piksel');
  }
});

for (const spor of ['tenis', 'masa']) test(`aynı cihazda ${spor}: karşılayan oyuncu yakın köşedeyken de ekranda`, async t => {
  const s = await ac(t, { ek: { spor }, ekran: { width: 1280, height: 720 } });
  await git(s, 'mac/iki?k=classic&a=Ada&b=Efe');
  await macta(s);
  await s.olana(`A.m.faz === 'servis'`, 20_000);
  // servis atan ve karşılayan, kameraya en yakın durdukları yerde; maç donuk
  await s.al(`(() => { const m = A.m, S = m.S, tn = ${spor === 'tenis'}; m.adim = () => {}; m.o.forEach((q, i) => { q.x = tn ? -S.W * .8 : i ? -.12 : -.42; q.z = (i ? -1 : 1) * (S.L + (tn ? 1.15 : i ? .78 : .42)); }); })()`);
  for (const [width, height] of [[1280, 720], [768, 1024]]) {
    await s.komut('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await bekle(1500);
    const x = await s.al('A.m.o.map(q => Math.round(A.s.ekran(A.s.yer(q.x, 0, q.z)).x))');
    assert.ok(x.every(q => q > 0 && q < width), `${width}x${height}: ${x}`);
  }
});

test('Biten kupadan geri tuşuyla çıkılır', async t => {
  const s = await ac(t);
  await git(s, 'kupa');
  await s.olana(`!!document.querySelector('#kur')`, 20_000);
  await s.al(`document.querySelector('#kur').click()`);
  await s.al(`document.querySelector('#cik').click()`);
  await macta(s);
  await macSayisi(s, 1);
  await s.olana(`!!document.querySelector('.sonuc a[href="#/kupa"]')`, 20_000);
  await s.al(`document.querySelector('.sonuc a[href="#/kupa"]').click()`);
  await s.olana(`!!document.querySelector('.ag')`, 20_000);
  // Kupa → maç → kupa → ana sayfa: her geri basışta yönlendirme bitene kadar beklenir
  for (let i = 0; i < 3; i++) { await s.al('history.back()'); await bekle(500); }
  assert.equal(await s.al('location.hash'), '');
});

test('Mola açıkken tekrar başlamaz', async t => {
  const s = await ac(t), id = await ilkRakip(s);
  await git(s, 'mac/tur/' + id);
  await macta(s);
  await s.olana('A.s.kayit !== undefined');
  await s.al(`(() => { const m = A.m; for (let i = 0; i < 60; i++) A.s.kayit.push({ t: i / 60, b: [0, 1, 0], w: [0, 0, 0], sp: 0, o: [[0, 13], [0, -13]] }); m.vurusN = 14; m.faz = 'ralli'; m.bitir('kazandiran', 0); void A.duraklat(); })()`);
  await bekle(1000);
  assert.equal(await s.al('!!A.s.tek'), false, 'mola açıkken');
  await s.al(`document.querySelector('dialog [data-kapat=devam]').click()`);
  await s.olana('!!A.s.tek', 5000);
});

/* ---------- canlı maç ---------- */
/** Sayfa yenilense de çalışan sahte anlık yayın: çıkanlar window.cikan'da birikir, gelenler giren() ile verilir */
const sahteYayin = `window.cikan = []; window.WebSocket = class {
  readyState = 1; constructor() { queueMicrotask(() => this.onopen()); window.giren = l => l.forEach(m => this.onmessage({ data: JSON.stringify(m) })); }
  send(ham) { const m = JSON.parse(ham); if (m.event === 'phx_join') queueMicrotask(() => this.onmessage({ data: JSON.stringify({ ...m, event: 'phx_reply', payload: { status: 'ok' } }) })); if (m.event === 'broadcast') window.cikan.push(m); }
  close() { this.readyState = 3; } };`;
async function canli(t, spor = 'tenis') {
  const l = [];
  for (const ad of ['Ada', 'Deniz']) {
    const b = await D.tarayici(t), s = await ac(t, { ek: { ad }, tarayici: b });
    await s.komut('Page.addScriptToEvaluateOnNewDocument', { source: sahteYayin });
    await s.yenile();
    await kanca(s);
    l.push(s);
  }
  const tasi = async (a, b) => { const m = await a.al('window.cikan?.splice(0) ?? []').catch(() => []); if (m.length) await b.al(`window.giren?.(${JSON.stringify(m)})`).catch(() => { }); };
  let sur = true;
  void (async () => { while (sur) { await tasi(l[0], l[1]); await tasi(l[1], l[0]); await bekle(20); } })();
  t.after(() => { sur = false; }); // döngü beklenmez: kapanan sekme son soruya yanıt vermez
  await git(l[0], `canli/hizturu${spor}?o=${spor}&b=hizli&k=classic`);
  await l[0].olana('!!window.giren', 30_000);
  await git(l[1], `canli/hizturu${spor}`);
  for (const s of l) await s.olana(`!!window.A && !A.kapandi && A.m.faz === 'servis'`, 40_000);
  return l;
}
const FAZ = '({ faz: A.m.faz, bekliyor: !!A.m.bekliyor, servisci: A.m.servisci, p: A.m.skor.p })';

for (const yenileyen of [0, 1]) test(`canlı maç: ralli sürerken ${yenileyen ? 'katılan' : 'kuran'} sayfayı yenilerse maç kilitlenmez`, { timeout: 120_000 }, async t => {
  const l = await canli(t), servisci = await l[0].al('A.m.servisci');
  // Servis atılır; top karşıya giderken yenileyen gider ve sayının sonucunu hiç bildirmez
  await l[servisci].al(`A.m.vur(${servisci}, {})`);
  await l[servisci].olana(`A.m.faz === 'atis' && A.m.fazT > .4`);
  await l[servisci].al(`A.m.vur(${servisci}, {})`);
  const kalan = l[1 - yenileyen], giden = l[yenileyen];
  await kalan.olana(`A.m.faz === 'ralli'`);
  await giden.al('window.eski = true');
  await giden.komut('Page.reload', {});
  await giden.olana('!window.eski && document.readyState === "complete"', 30_000);
  await kanca(giden);
  for (const s of l) await s.olana(`!!window.A && !A.kapandi && A.m.faz === 'servis'`, 30_000).catch(async () => assert.fail('kilitlendi: ' + JSON.stringify([await l[0].al(FAZ), await l[1].al(FAZ)])));
  const [a, b] = [await l[0].al(FAZ), await l[1].al(FAZ)];
  assert.deepEqual(a, b, 'iki ekranda aynı durum');
  // Maç gerçekten sürüyor: servis atılınca öteki ekrana ulaşır
  await l[a.servisci].al(`A.m.vur(${a.servisci}, {})`);
  await l[1 - a.servisci].olana(`A.m.faz === 'atis'`, 5000);
});

test('canlı maç: biten maçın sayfası yenilenince karne ikinci kez artmaz', { timeout: 120_000 }, async t => {
  const l = await canli(t, 'masa');
  for (const s of l) await macSayisi(s, 0);
  for (const s of l) await s.olana(`!!document.querySelector('.sonuc')`, 30_000);
  const say = s => kayit(s, '[D.ist.mac, D.ist.galip, D.ist.arkadas]');
  assert.deepEqual([await say(l[0]), await say(l[1])], [[1, 1, 1], [1, 0, 1]]);
  for (const s of l) { await s.yenile(); await s.olana(`!!document.querySelector('.sonuc')`, 30_000); }
  await bekle(300);
  assert.deepEqual([await say(l[0]), await say(l[1])], [[1, 1, 1], [1, 0, 1]]);
});

/* ---------- bellek ---------- */
/** On dört kortu iki sporda kurup birer kare çizer; sonra three.js'in tuttuğu kaynakları sayar */
const kortTuru = s => s.al(`${oyun('dunya-ad')}.then(async ({ TEMALAR }) => { const { oda, vitrin } = await ${oyun('oda')}, sure = [], al = await ${oyun('kortlar')}.then(q => q.kortAl, () => null);
  if (al) await Promise.all(TEMALAR.map(d => al(d).catch(() => null)));
  for (const spor of ['tenis', 'masa']) for (const d of TEMALAR) { const t = performance.now(); vitrin('ana', { d, spor }); oda.kare(1 / 60); sure.push(performance.now() - t); }
  const b = oda.sahne.r.info.memory; return { kort: sure.length, geo: b.geometries, doku: b.textures, program: oda.sahne.r.info.programs.length, ms: Math.round(sure.reduce((a, q) => a + q) / sure.length) }; })`);

test('Kort değiştirdikçe three.js kaynakları birikmez', { timeout: 120_000 }, async t => {
  const s = await ac(t);
  const l = []; for (let i = 0; i < 3; i++) l.push(await kortTuru(s));
  if (process.env.TENNISNERD_OLC) console.log('# kortlar', JSON.stringify(l));
  assert.ok(l[2].geo - l[1].geo <= 2, `geometri birikiyor: ${l.map(q => q.geo).join(' → ')}`);
  assert.ok(l[2].doku - l[1].doku <= 2, `doku birikiyor: ${l.map(q => q.doku).join(' → ')}`);
  assert.equal(l[2].program, l[1].program, 'gölgelendirici birikiyor');
});

test('Yalnız seçili kortun dosyası iner; tema değişince yenisi gelir ve kort değişir', async t => {
  const s = await ac(t), inen = () => s.al(`performance.getEntriesByType('resource').map(q => q.name.match(/\\/js\\/kort\\/([\\w-]+)\\.js/)?.[1]).filter(q => q && q !== 'bayrak')`);
  const ilk = await s.al('document.documentElement.dataset.theme'), yeni = ilk === 'aqua' ? 'neon' : 'aqua';
  await s.olana(`document.documentElement.dataset.kort === '${ilk}'`, 20_000);
  assert.deepEqual([...new Set(await inen())], [ilk]);
  await s.al(`(document.documentElement.dataset.theme = '${yeni}', document.dispatchEvent(new CustomEvent('wn:themechange')), 1)`);
  await s.olana(`document.documentElement.dataset.kort === '${yeni}'`, 20_000);
  assert.deepEqual([...new Set(await inen())].sort(), [ilk, yeni].sort());
  assert.equal(await s.al(`${oyun('oda')}.then(({ oda }) => oda.dunya)`), yeni);
});

const KORT = id => `${yol}assets/js/kort/${id}.js`;
/** Kort dosyası testte birak() denene kadar gelmez */
async function geciken(t, id) {
  t.after(() => { delete sayfalar[KORT(id)]; delete sayfalar[KORT(id + '-asil')]; });
  sayfalar[KORT(id + '-asil')] = await readFile(new URL(`../assets/js/kort/${id}.js`, import.meta.url), 'utf8');
  sayfalar[KORT(id)] = `await new Promise(r => { globalThis.birak = r; }); const m = await import('./${id}-asil.js'); export default m.default;`;
}

test('Kortun dosyası gelmezse maç açık olan kortta başlar, inince kort yerine geçer', { timeout: 60_000 }, async t => {
  await geciken(t, 'ruby');
  const s = await ac(t, { kisaSure: true }), ilk = await s.al('document.documentElement.dataset.kort');
  await git(s, 'mac/iki?k=ruby');
  await macta(s);
  assert.deepEqual(await s.al('[document.documentElement.dataset.kort, A.c.dunya, document.documentElement.classList.contains("oyunda")]'), [ilk, 'ruby', true]);
  await s.al('birak()');
  await s.olana(`document.documentElement.dataset.kort === 'ruby'`, 10_000);
  assert.deepEqual(await s.al(`${oyun('oda')}.then(({ oda }) => [oda.dunya, String(oda.hata || ''), A.kapandi || false])`), ['ruby', '', false]);
});

test('Kort beklenirken geri çıkılırsa bırakılan maç açılan sayfanın sahnesini almaz', async t => {
  await geciken(t, 'ruby');
  const s = await ac(t);
  await git(s, 'mac/iki?k=ruby');
  await s.olana('!!globalThis.birak', 8000);
  await git(s, 'karne');
  await s.olana(`document.documentElement.dataset.sayfa === 'karne' && !!document.querySelector('.sayilar')`, 8000);
  await bekle(500);
  await s.al(`${oyun('oda')}.then(({ oda }) => { window.oncekiKare = oda.kare; window.A = null; birak(); })`);
  await bekle(1500);
  assert.deepEqual(await s.al(`${oyun('oda')}.then(({ oda }) => [oda.kare === window.oncekiKare, !!window.A, document.documentElement.classList.contains('oyunda'), document.documentElement.dataset.kort !== 'ruby'])`), [true, false, false, true]);
});

test('Hiçbir kort inmezse perde kalkar ve neden yazılır', { timeout: 60_000 }, async t => {
  const hepsi = ['classic', 'classic-dark', 'aqua', 'neon', 'granite', 'chill', 'ruby', 'forest', 'retro', 'gold', 'stardust', 'ekim29', 'nisan23', 'xmas'];
  t.after(() => { for (const id of hepsi) delete sayfalar[KORT(id)]; });
  for (const id of hepsi) sayfalar[KORT(id)] = 'await new Promise(() => {}); export default {};';
  const sessiz = duzenek({ sayfalar, konsol: false }); await sessiz.ac(); // hata ekranı nedenini konsola yazar
  const { ac: yeni } = await sessiz.tarayici(t); t.after(() => sessiz.kapat());
  const s = await yeni(yol, { kisaSure: true, ekran: masa, hazir: "!!document.querySelector('.menu nav a')" });
  await s.olana("/Sayfa açılamadı|Could not open the page/.test(document.querySelector('#main').textContent) && !document.querySelector('#perde:not(.git)')", 25_000);
});

test('Az hareket açıkken kort durur', async t => {
  const s = await ac(t), fark = () => s.al(`(async () => { const { oda } = await ${oyun('oda')}, r = oda.sahne.r, gl = r.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight >> 1, al = () => { oda.kare(1 / 60); const p = new Uint8Array(W * H * 4); gl.readPixels(0, H, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; }; for (let i = 0; i < 20; i++) oda.kare(1 / 60); const a = al(); for (let i = 0; i < 60; i++) oda.kare(1 / 60); const b = al(); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++; return n / (W * H); })()`);
  const durgun = await fark();
  await s.al(`Promise.all([${oyun('kayit')}, ${oyun('oda')}]).then(([{ D }, { ayarKur }]) => { D.ayar.sakin = false; document.documentElement.classList.remove('sakin'); ayarKur(); })`);
  const canli = await fark();
  if (process.env.TENNISNERD_OLC) console.log('# hareket', durgun, canli);
  assert.ok(durgun < .02, `durgun değil: ${durgun}`);
  assert.ok(canli > durgun * 2, `hareket açılınca kort canlanmıyor: ${canli}`);
});

test('Pencere boyu değiştikçe doku birikmez', async t => {
  const s = await ac(t);
  const boyla = async n => {
    for (let i = 0; i < n; i++) { await s.komut('Emulation.setDeviceMetricsOverride', { width: 960, height: i % 2 ? 600 : 560, deviceScaleFactor: 1, mobile: false }); await bekle(120); }
    return s.al(`${oyun('oda')}.then(({ oda }) => oda.sahne.r.info.memory.textures)`);
  };
  const ilk = await boyla(4), son = await boyla(12);
  if (process.env.TENNISNERD_OLC) console.log('# boy', ilk, son);
  assert.ok(son - ilk <= 2, `doku birikiyor: ${ilk} → ${son}`);
});

/* ---------- ölçüm ---------- */
// Açılış, on dört kortta kare süresi ve uzun oyunda bellek. İki oyuncuyu da bilgisayar oynar; kare = motor adımı + ekran yazıları + sahne + GPU'nun bitirmesi.
const kareOlc = (s, kac) => s.al(`${oyun('rakip')}.then(({ Beyin }) => {
  const m = A.m, r = A.s.r, gl = r.getContext(), px = new Uint8Array(4), sure = [], cpu = [], oku = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  for (const i of [0, 1]) if (!m.beyin[i]) new Beyin(m, i, { z: .7, tohum: 5 }); A.s.otomatik = false; r.info.autoReset = false;
  for (let i = 0; i < 30; i++) A.kare(1 / 60); oku(); r.info.reset();
  for (let i = 0; i < ${kac}; i++) { const t = performance.now(); A.kare(1 / 60); cpu.push(performance.now() - t); oku(); sure.push(performance.now() - t); }
  const n = r.info.render, ort = l => +(l.reduce((a, b) => a + b, 0) / l.length).toFixed(2), l = [...sure].sort((a, b) => b - a), son = { ort: ort(sure), kotu1: ort(l.slice(0, Math.ceil(l.length / 100))), cpu: ort(cpu), cizim: Math.round(n.calls / ${kac}), ucgen: Math.round(n.triangles / ${kac}) }; r.info.autoReset = true; return son;
})`);
for (const [ad, ekran, kalite] of [['masaüstü', masa, 2], ['telefon', telefon, 1]]) {
  test(`ölçüm: açılış ve bellek, ${ad}`, { skip: !process.env.TENNISNERD_OLC, timeout: 300_000 }, async t => {
    const s = await ac(t, { ekran, ek: { ayar: { ...AYAR, sakin: false, kalite } } });
    await s.komut('Network.setCacheDisabled', { cacheDisabled: true });
    await s.komut('Page.addScriptToEvaluateOnNewDocument', { source: "for (const ad of ['drawElements', 'drawArrays']) { const f = WebGL2RenderingContext.prototype[ad]; WebGL2RenderingContext.prototype[ad] = function (...a) { window.__ilk ??= performance.now(); return f.apply(this, a); }; }" });
    const ilk = [];
    for (let i = 0; i < 5; i++) { await s.yenile(); await s.olana('!!window.__ilk', 30_000); ilk.push(Math.round(await s.al('window.__ilk'))); }
    await bekle(1500);
    const acilis = await s.al(`(() => { const l = performance.getEntriesByType('resource').filter(q => q.name.startsWith(location.origin)), n = performance.getEntriesByType('navigation')[0]; return { istek: l.length + 1, kib: +((l.reduce((a, q) => a + q.encodedBodySize, n.encodedBodySize)) / 1024).toFixed(1) }; })()`);
    acilis.ilkCizim = ilk.sort((a, b) => a - b)[2];
    await kanca(s);
    await kayit(s, `(D.bicim = 'uzun', sakla(), 1)`);
    await git(s, 'mac/iki');
    await macta(s);
    const yig = async () => { for (let i = 0; i < 2; i++) await s.komut('HeapProfiler.collectGarbage'); return s.al(`({ mib: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1), geo: A.s.r.info.memory.geometries, doku: A.s.r.info.memory.textures, sayi: A.m.ist[0].puan + A.m.ist[1].puan })`); };
    await kareOlc(s, 300);
    const once = await yig();
    for (let i = 0; i < 4; i++) await kareOlc(s, 3000);
    console.log('# ölçüm', ad, JSON.stringify({ acilis, uzunMac: { once, sonra: await yig() } }));
  });
  for (const spor of ['tenis', 'masa']) test(`ölçüm: on dört kort, ${ad}, ${spor}`, { skip: !process.env.TENNISNERD_OLC, timeout: 300_000 }, async t => {
    const s = await ac(t, { ekran, ek: { spor, ayar: { ...AYAR, sakin: false, kalite } } });
    const kortlar = await s.al(`${oyun('dunya-ad')}.then(q => q.TEMALAR)`), l = {};
    for (const k of kortlar) {
      await git(s, 'mac/iki?k=' + k);
      await s.olana(`!!window.A && !A.kapandi && A.c.dunya === '${k}'`, 30_000);
      l[k] = await kareOlc(s, 240);
      await git(s, ''); await s.olana(ana);
    }
    const d = Object.values(l), or = a => +(d.reduce((x, q) => x + q[a], 0) / d.length).toFixed(2);
    console.log('# kare', ad, spor, JSON.stringify({ ort: or('ort'), kotu1: or('kotu1'), cpu: or('cpu') }));
    for (const [k, q] of Object.entries(l).sort((a, b) => b[1].ort - a[1].ort)) console.log('#  ', k.padEnd(13), JSON.stringify(q));
  });
}
