// Oyuncunun kendi karakteri: dolap, bütün modlar, maç sonu ekranı ve canlı maç.  node --test test/karakter-tarayici.js
// Canlı maçın bağlantısı sahtedir (aynı tarayıcının iki sekmesi), canlıya gidilmez.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { duzenek } from '../../../test/tarayici.mjs';

const D = duzenek(), yol = '/oyunlar/ballnerd/', html = await readFile(new URL('../index.html', import.meta.url), 'utf8'), v = html.match(/uygulama\.js\?v=(\d+)/)[1], bek = ms => new Promise(r => setTimeout(r, ms));
before(D.ac); after(D.kapat);
const GOR = { renk: 'gok', sapka: 'kovboy', gozluk: 'kalp', yuz: 'biyik', boyun: 'atki', yelek: 'ekose', eldiven: 'kirmizi', ayak: 'bot', sirt: 'pelerin', sevinc: 'dans' }, KOD = Object.values(GOR).join('.');
const TEL = { width: 390, height: 844, mobile: true }, MASA = { width: 1280, height: 720 };
/** Sayfaya yardımcılar koyar: oda, D, ekranda mı, küçük tuval dolu mu */
async function hazir(a, gor = GOR) {
  await a.al(`(async () => { const [k, o, m, f, s] = await Promise.all(['kayit', 'oda', 'kural', 'fizik', 'sayfa-mac'].map(x => import('${yol}assets/js/' + x + '.js?v=${v}'))); Object.assign(window, { oda: o.oda, D: k.D, sakla: k.sakla, macKur: m.macKur, diz: f.diz, topYaz: s.topYaz });
    D.gordu.okul = D.gordu.guc = D.gordu.k8 = D.gordu.k9 = 1; D.karakter = ${JSON.stringify(gor)}; sakla();
    window.dolu = c => { const q = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < q.length; i += 4) if (q[i] > 200) n++; return n / (q.length / 4); };
    window.ekranda = n => { if (!n || n.sakli) return false; const e = oda.c.ekrana([n.x, .2, n.z]); return !!e && e[0] > 0 && e[0] < innerWidth && e[1] > 0 && e[1] < innerHeight; };
    window.masaBoy = () => [[-1.27, -.635], [1.27, -.635], [1.27, .635], [-1.27, .635]].flatMap(([x, z]) => oda.c.ekrana([x, 0, z]).slice(0, 2)); })()`);
}
/** Masada yalnız sekiz ve beyaz: tek vuruşluk maç */
const sonTop = (r, sira = 0) => `(() => { const l = diz(8); for (const t of l) if (t.no && t.no !== 8) t.cep = 1; Object.assign(l.find(t => t.no === 8), { x: 2.35, y: .3 }); Object.assign(l[0], { x: 1.7, y: .45 }); D.ayar.bakis = 'vurus'; D.mac = { r: ${r}, masa: 'kahve', ad: ['Sen', 'Dost'], gecmis: { id: crypto.randomUUID(), sahip: null, bas: Date.now(), eksik_sure: true }, l: topYaz(l), d: { ...macKur(8, ${sira}), acilis: false, el: null, grup: ['duz', 'ciz'] } }; sakla(); location.hash = '#/mac/devam'; })()`;
const sekizeVur = `(() => { const h = oda.l.find(t => t.no === 8), b = oda.beyaz, u = Math.hypot(2.54 - h.x, -h.y), g = [h.x - (2.54 - h.x) / u * .057, h.y + h.y / u * .057]; oda.a = Math.atan2(g[1] - b.y, g[0] - b.x); oda.g = .5; oda.at(); })()`;

for (const [ad, ekran] of [['masaüstü', MASA], ['telefon', TEL]]) test(`dolap: on bölüm, resimler, seçme, kilit ve rastgele (${ad})`, async t => {
  const { ac } = await D.tarayici(t), a = await ac(yol, { hazir: `!!document.querySelector('.menu nav')`, ekran }); await hazir(a); await a.al(`location.hash = '#/dolap'`); await a.olana(`document.querySelectorAll('[data-bolum]').length === 10`);
  for (const b of Object.keys(GOR)) {
    await a.al(`document.querySelector('[data-bolum=${b}]').click()`); await a.olana(`[...document.querySelectorAll('.parca canvas')].length >= 6 && [...document.querySelectorAll('.parca canvas')].every(c => dolu(c) > .04)`, 9000).catch(() => assert.fail(b + ' bölümünün resimleri boş'));
    assert.equal(await a.al(`document.querySelector('.parca[aria-pressed=true]').dataset.parca`), GOR[b], b);
  }
  assert.ok(await a.al(`dolu(document.querySelector('.vitrin canvas')) > .05`), 'önizleme boş'); assert.equal(await a.al(`document.documentElement.scrollWidth <= innerWidth`), true, 'yana taşıyor');
  await a.al(`document.querySelector('[data-bolum=sapka]').click()`); assert.equal(await a.al(`document.querySelector('[data-parca=tac]').disabled`), true); assert.match(await a.al(`document.querySelector('[data-parca=tac] small').innerText`), /Vezir/);
  await a.al(`document.querySelector('[data-parca=melon]').click()`); assert.deepEqual(await a.al(`[D.karakter.sapka, oda.ben.kim.sapka, document.querySelector('.parca[aria-pressed=true]').dataset.parca]`), ['melon', 'melon', 'melon']);
  await a.yenile(); await a.olana(`!!document.querySelector('.menu nav')`); assert.equal(await a.al(`import('${yol}assets/js/kayit.js?v=${v}').then(k => k.D.karakter.sapka)`), 'melon', 'yenileyince unutuldu'); await a.al(`Promise.all([import('${yol}assets/js/kayit.js?v=${v}'), import('${yol}assets/js/oda.js?v=${v}')]).then(([k, o]) => { window.D = k.D; window.oda = o.oda; location.hash = '#/dolap'; })`); await a.olana(`!!document.querySelector('[data-is=rast]')`);
  const { acik, ayni } = await a.al(`(async () => { const { acikMi } = await import('${yol}assets/js/rakipler.js?v=${v}'); let acik = true; const s = new Set(); for (let i = 0; i < 12; i++) { document.querySelector('[data-is=rast]').click(); for (const b in D.karakter) if (!acikMi(b, D.karakter[b])) acik = false; s.add(JSON.stringify(D.karakter)); } return { acik, ayni: s.size }; })()`); assert.ok(acik, 'rastgele kilitli parça verdi'); assert.ok(ayni > 8);
  await a.al(`location.hash = '#/'`); await a.olana(`!oda.vitrin`); assert.deepEqual(a.hatalar || [], []);
});

for (const [ad, ekran] of [['masaüstü', MASA], ['telefon', TEL]]) test(`her modda kendi karakterin: köşedeki ayna, eldiven, vuruştan sonra masada (${ad})`, async t => {
  const { ac } = await D.tarayici(t), a = await ac(yol, { hazir: `!!document.querySelector('.menu nav')`, ekran }); await hazir(a); await a.al(`location.hash = '#/dolap'`); await bek(200); await a.al(`location.hash = '#/'`); await a.olana(`document.documentElement.dataset.sayfa === 'ana' && oda.gec >= 1`); assert.deepEqual(await a.al(`[oda.ben.kim.kod, ekranda(oda.ben), ekranda(oda.n)]`), [KOD, true, true], 'salon');
  for (const [mod, git] of [['rakip', sonTop(3)], ['iki kişi', sonTop(0)], ['Doksan Saniye', `location.hash = '#/dakika'`], ['Günün Masası', `location.hash = '#/gunluk/oyna'`], ['Atış Okulu', `location.hash = '#/okul/ilk/1'`]]) {
    await a.al(`D.ayar.bakis = 'vurus'; ${git}`); await a.olana(`oda.mod === 'nisan' && oda.goz === 'vurus' && oda.gec >= 1 && oda.elde === oda.ben && !oda.ben.git`, 12000).catch(async () => assert.fail(mod + ' nişana gelmedi: ' + await a.al(`JSON.stringify([oda.mod, oda.goz, oda.gec, oda.elde === oda.ben, !!oda.ben?.git])`))); await bek(350);
    assert.deepEqual(await a.al(`[oda.ben.kim.kod, oda.vuran === oda.ben, !!oda.ben.ista, document.querySelector('.ayna').classList.contains('var'), dolu(document.querySelector('.ayna canvas')) > .15, !!oda.n && oda.n !== oda.ben]`), [KOD, true, true, true, true, true], mod);
    await a.al(mod === 'rakip' || mod === 'iki kişi' ? sekizeVur : `oda.g = .3; oda.at()`); if (mod !== 'Atış Okulu') { await a.olana(`ekranda(oda.ben) && !oda.ben.git && oda.goz !== 'vurus'`, 8000).catch(async () => assert.fail(mod + ': vuruştan sonra ekranda değil ' + await a.al(`JSON.stringify([oda.goz, oda.ben.x, oda.ben.z, oda.ben.sakli])`))); }
    await a.al(`D.mac = null; location.hash = '#/'`); await a.olana(`document.documentElement.dataset.sayfa === 'ana'`);
  }
  assert.deepEqual(a.hatalar || [], []);
});

for (const [ad, ekran] of [['masaüstü', MASA], ['telefon', TEL], ['yan telefon', { width: 844, height: 390, mobile: true }]]) test(`maç bitince ekran kımıldamaz, iki karakter de görünür (${ad})`, async t => {
  const { ac } = await D.tarayici(t), a = await ac(yol, { hazir: `!!document.querySelector('.menu nav')`, ekran }); await hazir(a); await a.al(sonTop(3)); await a.olana(`oda.mod === 'nisan' && oda.gec >= 1`, 9000); await bek(300); await a.al(sekizeVur); await a.olana(`oda.goz === 'kutla' && oda.gec >= 1 && document.querySelector('.sonuc') && !oda.ben.git && !oda.n.git`, 15000);
  const [oynama, ben, n, hal] = await a.al(`(async () => { const b = masaBoy(); let en = 0; const s = performance.now(); while (performance.now() - s < 4000) { await new Promise(requestAnimationFrame); masaBoy().forEach((x, i) => { en = Math.max(en, Math.abs(x - b[i])); }); } return [en, ekranda(oda.ben), ekranda(oda.n), [oda.ben.hal, oda.n.hal]]; })()`); assert.ok(oynama < .01, `masa ekranda ${oynama} piksel oynadı`); assert.ok(ben && n); assert.deepEqual(hal, ['sevin', 'uz']);
});

test('canlı maç: iki taraf da ötekinin karakterini görür', async t => {
  const { ac } = await D.tarayici(t), sahte = `(() => { window.WebSocket = class { readyState = 1; constructor() { this.k = new BroadcastChannel('sahte'); this.k.onmessage = e => this.onmessage?.({ data: e.data }); setTimeout(() => this.onopen?.(), 5); } send(h) { const m = JSON.parse(h); if (m.event === 'broadcast') this.k.postMessage(h); else setTimeout(() => this.onmessage?.({ data: JSON.stringify({ ...m, event: 'phx_reply', payload: { status: 'ok' } }) }), 5); } close() { this.readyState = 3; this.k.close(); } }; })()`;
  const IKI = { ...GOR, renk: 'mor', sapka: 'sef', sirt: 'kanat' }, a = await ac(yol, { hazir: `!!document.querySelector('.menu nav')`, ekran: MASA }), b = await ac(yol, { hazir: `!!document.querySelector('.menu nav')`, ekran: MASA });
  await hazir(a); await a.al(sahte); await a.al(`location.hash = '#/canli/denemekod1?o=8&m=kahve'`); await bek(700); await hazir(b, IKI); await b.al(sahte); await b.al(`sessionStorage.clear(); location.hash = '#/canli/denemekod1'`);
  const bak = `oda.ben && oda.n && !!document.querySelector('.hud') && JSON.stringify([oda.ben.kim.kod, oda.n.kim.kod])`; await a.olana(`!!(${bak})`, 15000).catch(() => assert.fail('birinci sekme maça girmedi')); await b.olana(`!!(${bak})`, 15000).catch(() => assert.fail('ikinci sekme maça girmedi'));
  const iki = Object.values(IKI).join('.'); assert.deepEqual(JSON.parse(await a.al(bak)), [KOD, iki]); assert.deepEqual(JSON.parse(await b.al(bak)), [iki, KOD]);
});

test('WebGL2 yokken karakter iki boyutlu yüzüyle görünür', async t => {
  const { ac } = await D.tarayici(t), a = await ac(yol, { hazir: `!!document.querySelector('.menu nav')`, ekran: TEL }); await a.komut('Page.addScriptToEvaluateOnNewDocument', { source: `const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...x) { return t === 'webgl2' ? null : g.call(this, t, ...x); };` }); await a.yenile(); await hazir(a);
  await a.al(`location.hash = '#/dolap'`); await a.olana(`document.querySelectorAll('.parca .yuz').length === 12 && !!document.querySelector('.vitrin .yuz')`); await a.al(`document.querySelector('[data-bolum=sapka]').click(); document.querySelector('[data-parca=melon]').click()`); assert.equal(await a.al('D.karakter.sapka'), 'melon'); await a.al(sonTop(3)); await a.olana(`!!document.querySelector('.ayna.var .yuz') && !!document.querySelector('.skor .yuz')`); assert.deepEqual(a.hatalar || [], []);
});
