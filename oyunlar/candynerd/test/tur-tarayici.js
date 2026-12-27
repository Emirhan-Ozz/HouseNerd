// Hata turu (docs/hatalar.md): her senaryo düzeltmeden önceki kodda kalır.   node --test test/tur-tarayici.js
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from '../../../test/tarayici.mjs';

const D = duzenek({ sayfalar: { '/bos.html': '<!doctype html><title>boş</title>' } });
const OYUN = '/oyunlar/candynerd/';
const ESKI = { acik: 9, goren: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1 }, dil: 'tr', ayar: { ses: false, sakin: true, ipucu: false, bayram: false, gezin: false } };
const kayit = `JSON.parse(localStorage.getItem('candynerd-1'))`;
const HAZIR = `!!window.WN?.oyun?.s && !WN.oyun.bitti && !WN.oyun.s.mesgul`;

async function ac(t, hash, ekran = { width: 390, height: 800, mobile: false }) {
  const { ac } = await D.tarayici(t), bos = await ac('/bos.html');
  await bos.al(`localStorage.setItem('candynerd-1', ${JSON.stringify(JSON.stringify(ESKI))})`);
  const s = await ac(OYUN + hash, { ekran });
  s.git = h => s.al(`location.hash = '#/${h}'`);
  s.hazirOl = () => s.olana(HAZIR, 20_000);
  /** Geçerli bir hamle: [a, b] ve iki karenin ekran yeri */
  s.hamle = () => s.al(`import('./assets/js/motor.js?v=' + new URL(document.querySelector('script[type=module]').src).searchParams.get('v')).then(M => {
    const { m, s } = WN.oyun, [a, b] = M.enIyiHamle(m, () => 0), r = s.kutu.getBoundingClientRect();
    const n = c => [r.left + s.k + (c % m.w + .5) * s.s, r.top + s.k + ((c / m.w | 0) + .5) * s.s];
    return { a, b, p: n(a), q: n(b) };
  })`);
  const fare = (type, [x, y], buttons) => s.komut('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: 1 });
  s.tikla = async p => { await fare('mousePressed', p, 1); await fare('mouseReleased', p, 0); };
  s.kaydir = async (p, q) => { await fare('mousePressed', p, 1); await fare('mouseMoved', q, 1); await fare('mouseReleased', q, 0); };
  return s;
}

describe('CandyNerd hata turu', () => {
  before(D.ac);
  after(D.kapat);

  test('baştan başlatınca dokunarak değiştirme ve kaydırma tek hamle sayılır', { timeout: 60_000 }, async t => {
    const a = await ac(t, '#/oyna/1');
    await a.hazirOl();
    for (let i = 0; i < 1; i++) { // tek kez: tepsinin üstünde iki kat dinleyici kalıyordu
      const once = await a.al('window.WN.oyun.m.tohum');
      await a.al(`document.querySelector('#tekrarBtn').click()`);
      await a.olana(`WN.oyun.m.tohum !== ${once}`);
      await a.hazirOl();
    }
    let h = await a.hamle();
    assert.equal(h.a === h.b, false);
    await a.tikla(h.p);
    await a.tikla(h.q);
    await a.olana(`WN.oyun.m.hamle < WN.oyun.b.hamle`, 3000);
    await a.hazirOl();
    assert.equal(await a.al('WN.oyun.m.hamle'), await a.al('WN.oyun.b.hamle - 1'), 'dokunma');
    h = await a.hamle();
    await a.kaydir(h.p, h.q);
    await bekle(300);
    await a.hazirOl();
    await bekle(300);
    await a.hazirOl();
    assert.equal(await a.al('WN.oyun.m.hamle'), await a.al('WN.oyun.b.hamle - 2'), 'kaydırma');
  });

  test('Günün Tepsisi sayfadan çıkınca ve yenileyince kaldığı yerden sürer', { timeout: 90_000 }, async t => {
    const a = await ac(t, '#/gunluk');
    await a.hazirOl();
    for (let i = 0; i < 3; i++) { const h = await a.hamle(); await a.al(`WN.oyun.hamle(${h.a}, ${h.b})`); await a.hazirOl(); }
    const durum = `JSON.stringify([WN.oyun.m.hamle, WN.oyun.m.puan, Array.from(WN.oyun.m.t)])`;
    const once = await a.al(durum);
    assert.equal(JSON.parse(once)[0], 17);
    await a.git('');
    await a.olana(`!document.querySelector('.tepsi')`);
    await a.git('gunluk');
    await a.olana(`!!document.querySelector('.tepsi')`);
    await a.hazirOl();
    assert.equal(await a.al(durum), once, 'çıkıp girince');
    assert.equal(await a.al(`document.querySelector('.puan b').textContent.replace(/\\D/g, '')`), String(JSON.parse(once)[1]));
    await a.yenile();
    await a.hazirOl();
    assert.equal(await a.al(durum), once, 'yenileyince');
    // bitirince kayıt silinir, resmi puan yazılır
    while (!await a.al('WN.oyun.bitti')) {
      const h = await a.hamle();
      await a.al(`WN.oyun.s.hiz = 8, WN.oyun.hamle(${h.a}, ${h.b})`);
      await a.olana(`WN.oyun.bitti || !WN.oyun.s.mesgul`, 20_000);
    }
    await a.olana(`Object.keys(${kayit}.gun).length === 1`, 20_000);
    assert.equal(await a.al(`${kayit}.gunYari ?? null`), null);
  });

  test('kutlama sürerken çıkılsa da bölüm kazanılmış sayılır', { timeout: 60_000 }, async t => {
    const a = await ac(t, '#/oyna/9');
    await a.hazirOl();
    const h = await a.hamle();
    await a.al(`WN.oyun.m.hedef = [], WN.oyun.hamle(${h.a}, ${h.b}), 1`);
    await a.olana('WN.oyun.bitti', 20_000);
    await a.git('harita');
    await a.olana(`!!document.querySelector('.durak')`);
    await a.olana(`${kayit}.acik === 10 && ${kayit}.bolum[9]?.p > 0`, 3000);
  });

  test('Telaş süresi geçersiz bir hamle sırasında dolarsa oyun biter', { timeout: 60_000 }, async t => {
    const a = await ac(t, '#/telas');
    await a.hazirOl();
    // yan yana, eşleşme vermeyen iki kare
    const [x, y] = await a.al(`(() => { const m = WN.oyun.m; for (let c = 0; c < m.n - 1; c++) if (c % m.w < m.w - 1 && m.oynar(c) && m.oynar(c + 1) && !m.deger(c, c + 1)) return [c, c + 1]; })()`);
    await a.al(`WN.oyun.sure = .03, WN.oyun.hamle(${x}, ${y}), 1`);
    await a.olana(`!!document.querySelector('dialog.son')`, 5000);
  });

  test('oyun sayfasına girip çıkmak pencere dinleyicisi biriktirmez', { timeout: 60_000 }, async t => {
    const a = await ac(t, '#/oyna/1');
    const say = async () => {
      const { result } = await a.komut('Runtime.evaluate', { expression: 'window' });
      const { listeners } = await a.komut('DOMDebugger.getEventListeners', { objectId: result.objectId });
      return listeners.filter(l => l.type === 'resize').length;
    };
    const tur = async () => {
      await a.git('oyna/1');
      await a.olana(`!!document.querySelector('.tuval') && WN.oyun.s.s > 0`);
      await a.git('harita');
      await a.olana(`!!document.querySelector('.durak') && !document.querySelector('.tepsi')`);
    };
    await a.hazirOl();
    await a.git('harita');
    await a.olana(`!!document.querySelector('.durak')`);
    await tur();
    const ilk = await say();
    for (let i = 0; i < 4; i++) await tur();
    assert.equal(await say(), ilk);
  });

  test('kat arka planı yalnız görünürken çizilir', { timeout: 60_000 }, async t => {
    const a = await ac(t, '#/oyna/1');
    await a.hazirOl();
    // bayram temasında gizlidir; kendi temasına dönünce o anda çizilir
    await a.al(`document.documentElement.classList.remove('kendi')`);
    await bekle(200);
    assert.equal(await a.al(`getComputedStyle(document.querySelector('.oy-arka')).display`), 'none');
    await a.al(`document.documentElement.classList.add('kendi')`);
    await a.olana(`!!document.querySelector('.oy-arka canvas')`, 5000);
  });

  for (const width of [320, 360, 390]) test(width + ' px: saat üç hedefli sipariş kâğıdını örtmez, alt menü taşmaz', { timeout: 60_000 }, async t => {
    const a = await ac(t, '#/oyna/9', { width, height: 640, mobile: true });
    await a.hazirOl();
    const [n, sag, saat] = await a.al(`[document.querySelectorAll('.hedefler li').length, Math.max(...[...document.querySelectorAll('.hedefler li > *:not(.gizli), .fis .esik')].map(e => e.getBoundingClientRect().right)), document.querySelector('.saat').getBoundingClientRect().left]`);
    assert.equal(n, 3);
    assert.ok(sag <= saat, 'sipariş ' + sag + ' > saat ' + saat);
    await a.git('harita');
    await a.olana(`!!document.querySelector('.durak') && !document.querySelector('.tepsi')`);
    const menu = await a.al(`[...document.querySelectorAll('.tente nav a')].map(e => Math.round(e.getBoundingClientRect().right) + ':' + e.scrollWidth + '/' + e.clientWidth).join()`);
    assert.ok(menu.split(',').every(x => parseInt(x, 10) <= width), 'alt menü ' + menu);
  });

  test('süren oyunda dil değiştirmek sorulmadan oyunu baştan başlatmaz', { timeout: 60_000 }, async t => {
    const a = await ac(t, '#/oyna/1');
    await a.hazirOl();
    const h = await a.hamle();
    await a.al(`WN.oyun.hamle(${h.a}, ${h.b})`);
    await a.hazirOl();
    const degistir = async () => {
      await a.al(`document.querySelector('#oyAyar').click()`);
      await a.al(`document.querySelector('dialog[open] [data-dil="en"]').click()`);
      await a.olana(`[...document.querySelectorAll('dialog[open] h2')].some(e => /baştan/i.test(e.textContent))`, 3000);
    };
    await degistir();
    await a.al(`document.querySelector('dialog[open] [data-kapat=""].dug').click()`);
    await bekle(200);
    assert.equal(await a.al('document.documentElement.lang'), 'tr');
    assert.equal(await a.al('WN.oyun.m.hamle < WN.oyun.b.hamle'), true);
    await a.al(`document.querySelectorAll('dialog[open]').forEach(d => d.close())`);
    await degistir();
    await a.al(`document.querySelector('dialog[open] [data-kapat="evet"]').click()`);
    await a.olana(`document.documentElement.lang === 'en' && ${HAZIR} && WN.oyun.m.hamle === WN.oyun.b.hamle`);
  });
});
