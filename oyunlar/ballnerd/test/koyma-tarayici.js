// Beyaz eldeyken koyma aşaması, gerçek fare, dokunma ve klavye olaylarıyla:  node --test test/koyma-tarayici.js
// FOTO=<klasör> verilirse her adımın ekran görüntüsü oraya yazılır.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { duzenek } from '../../../test/tarayici.mjs';

const D = duzenek(), yol = '/oyunlar/ballnerd/', UZ = 2.54, EN = 1.27, R = .028575;
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const v = html.match(/uygulama\.js\?v=(\d+)/)[1];
before(D.ac); after(D.kapat);

/** Faulden sonraki an: masada yedi top, beyaz bende */
async function kur(v, el) {
  const [{ D, sakla }, { macKur }, { diz }, { topYaz }, { oda }] = await Promise.all(['kayit', 'kural', 'fizik', 'sayfa-mac', 'oda'].map(f => import(`/oyunlar/ballnerd/assets/js/${f}.js?v=${v}`)));
  const yer = { 0: [.6, .63], 1: [.5, .3], 2: [1.2, .9], 3: [1.7, .4], 8: [2.1, 1], 9: [1.4, .62], 10: [.9, 1.05], 11: [1.95, .7] }, l = diz(8);
  for (const t of l) if (yer[t.no]) [t.x, t.y] = yer[t.no]; else t.cep = 1;
  D.gordu.k8 = D.gordu.guc = 1; D.ayar.bakis = 'vurus'; D.mac = { r: 3, masa: D.secim.masa, ad: ['Sen', 'X'], gecmis: [], l: topYaz(l), d: { ...macKur(8, 0), acilis: false, el, grup: ['duz', 'ciz'] } }; sakla();
  Object.assign(window, { oda, nerede: (x, y) => oda.c.ekrana([x - 1.27, .0286, y - .635]).slice(0, 2), durum: () => ({ kon: oda.kon, goz: oda.goz, mod: oda.mod, x: oda.beyaz.x, y: oda.beyaz.y, a: oda.a, g: oda.g }), uzak: () => Math.min(...oda.l.filter(t => t.no && !t.cep).map(t => Math.hypot(t.x - oda.beyaz.x, t.y - oda.beyaz.y))) });
  location.hash = '#/mac/devam';
}
async function hazirla(t, ekran, el = 'masa', duz = false) {
  const { ac } = await D.tarayici(t), a = await ac(yol, { hazir: `!!document.querySelector('.menu nav')`, ekran });
  if (duz) { await a.komut('Page.addScriptToEvaluateOnNewDocument', { source: `const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...x) { return t === 'webgl2' ? null : g.call(this, t, ...x); };` }); await a.yenile(); }
  await a.al(`(${kur})('${v}', '${el}')`); await a.olana(`oda.kon && oda.gec >= 1`);
  a.durum = () => a.al('durum()'); a.nerede = (x, y) => a.al(`nerede(${x}, ${y})`); let no = 0;
  a.foto = async ad => { if (!process.env.FOTO) return; await new Promise(r => setTimeout(r, 350)); const { data } = await a.komut('Page.captureScreenshot', { format: 'png' }); await writeFile(join(process.env.FOTO, `${ekran.width}-${++no}-${ad}.png`), Buffer.from(data, 'base64')); };
  a.fare = (type, [x, y]) => a.komut('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1, pointerType: 'mouse' });
  a.parmak = (type, n) => a.komut('Input.dispatchTouchEvent', { type, touchPoints: n ? [{ x: n[0], y: n[1] }] : [] });
  a.dugme = async s => { const p = await a.al(`(() => { const r = document.querySelector('${s}').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`); if (ekran.mobile) { await a.parmak('touchStart', p); await a.parmak('touchEnd'); } else { await a.fare('mouseMoved', p); await a.fare('mousePressed', p); await a.fare('mouseReleased', p); } };
  a.gorunur = s => a.al(`document.querySelector('${s}').checkVisibility({ visibilityProperty: true, opacityProperty: true })`);
  return a;
}
const yakin = (d, x, y, pay = .012) => assert.ok(Math.hypot(d.x - x, d.y - y) < pay, `beyaz (${d.x.toFixed(3)}, ${d.y.toFixed(3)}), beklenen (${x}, ${y})`);
const MASA = { width: 1280, height: 720 }, TEL = { width: 390, height: 844, mobile: true };

test('fare: top imleci izler, tıklayınca konur, istenirse yeniden taşınır', async t => {
  const a = await hazirla(t, MASA); assert.equal((await a.durum()).goz, 'ust'); assert.equal(await a.gorunur('#hGuc'), false); assert.equal(await a.gorunur('#hKoy'), true); await a.foto('basta');
  await a.fare('mouseMoved', await a.nerede(1.9, .3)); yakin(await a.durum(), 1.9, .3); await a.foto('izliyor');
  await a.fare('mouseMoved', await a.nerede(1.7, .42)); const ustunde = await a.durum(); assert.ok(await a.al('uzak()') >= 2 * R - 1e-6, 'başka topun içine girdi'); yakin(ustunde, 1.7, .42, .09);
  await a.fare('mouseMoved', [30, 400]); yakin(await a.durum(), .6, .63); /* masadan çıkınca eski yerine döner */
  await a.fare('mouseMoved', await a.nerede(1.3, .3)); await a.fare('mousePressed', await a.nerede(1.3, .3)); await a.fare('mouseReleased', await a.nerede(1.3, .3));
  let d = await a.durum(); assert.equal(d.kon, false); assert.equal(d.mod, 'nisan'); yakin(d, 1.3, .3); assert.ok(Math.abs(d.a - Math.atan2(.1, .4)) < .06, 'en yakın hedefe (3) bakmıyor: ' + d.a);
  await a.olana('oda.gec >= 1'); assert.equal(await a.gorunur('#hGuc'), true); assert.equal(await a.gorunur('#hTasi'), true); await a.foto('nisan');
  await a.dugme('#hTasi'); await a.olana('oda.kon && oda.gec >= 1'); await a.dugme('#hKoy'); d = await a.durum(); assert.equal(d.kon, false); yakin(d, 1.3, .3);
  await a.al(`oda.g = .3; oda.at()`); await a.olana(`oda.mod === 'vur' || oda.mod === 'bos'`); assert.equal(await a.gorunur('#hTasi'), false);
});

test('dokunma: dokunulan yere gelir, uzaktan kaydırınca aynı miktarda kayar', async t => {
  const a = await hazirla(t, TEL); await a.foto('basta'); const p = await a.nerede(1.6, .9); await a.parmak('touchStart', p); await a.parmak('touchEnd'); let d = await a.durum(); assert.equal(d.kon, true, 'dokunuş aşamayı bitirmemeli'); yakin(d, 1.6, .9); await a.foto('dokundu');
  const s = await a.nerede(.6, .4), e = await a.nerede(.8, .3); await a.parmak('touchStart', s); for (let i = 1; i <= 8; i++) await a.parmak('touchMove', [s[0] + (e[0] - s[0]) * i / 8, s[1] + (e[1] - s[1]) * i / 8]); await a.parmak('touchEnd'); d = await a.durum(); yakin(d, 1.8, .8, .02);
  const u = await a.nerede(1.95, .7); await a.parmak('touchStart', u); await a.parmak('touchEnd'); assert.ok(await a.al('uzak()') >= 2 * R - 1e-6, 'başka topun içine girdi');
  assert.equal(await a.al('document.documentElement.scrollWidth <= innerWidth'), true); await a.dugme('#hKoy'); await a.olana('!oda.kon && oda.gec >= 1'); assert.equal(await a.gorunur('#hTasi'), true); await a.foto('nisan');
  const b = await a.nerede((await a.durum()).x, (await a.durum()).y); await a.parmak('touchStart', b); await a.parmak('touchEnd'); await a.olana('oda.kon'); /* topa dokunmak da koymaya döndürür */
});

test('açılış çizgisinin gerisi ve klavye', async t => {
  const a = await hazirla(t, MASA, 'mutfak'); await a.fare('mouseMoved', await a.nerede(1.5, .8)); let d = await a.durum(); assert.ok(d.x <= UZ / 4 + 1e-9); assert.ok(Math.abs(d.y - .8) < .012); await a.foto('mutfak'); await a.fare('mouseMoved', [30, 400]);
  const tus = k => a.al(`document.dispatchEvent(new KeyboardEvent('keydown', { key: '${k}', bubbles: true }))`), b = await a.durum(); await tus('ArrowLeft'); await tus('ArrowUp'); d = await a.durum(); yakin(d, b.x - .012, b.y - .012, 1e-6);
  await tus('Enter'); assert.equal((await a.durum()).kon, false); assert.ok(d.y > 0 && d.y < EN);
});

test('3B olmayan telefonda düz masa: dokunulan yere gelir, konunca nişan açılır', async t => {
  const a = await hazirla(t, TEL, 'masa', true); assert.equal(await a.al('oda.duz'), true); const p = await a.nerede(1.6, .9); await a.parmak('touchStart', p); await a.parmak('touchEnd'); yakin(await a.durum(), 1.6, .9); await a.foto('duz'); await a.dugme('#hKoy'); assert.equal((await a.durum()).kon, false); assert.equal(await a.gorunur('#hTasi'), true);
});

test('koyma sürerken vurulursa aşama kapanır, vuruş yapılır', async t => {
  const a = await hazirla(t, MASA); await a.al(`oda.g = .3; oda.at()`); const d = await a.durum(); assert.equal(d.kon, false); assert.notEqual(d.mod, 'nisan'); assert.equal(await a.gorunur('#hKoy'), false);
});
