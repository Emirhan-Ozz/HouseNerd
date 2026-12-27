// node --test test/tur-olc.js · hata ve hız turunun ölçümleri (docs/hatalar.md). Telefon ekranı (390×844, 2x), CPU 4 kat yavaş, yerel Chrome, dış ağ kesik.
import { test, before, after } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from '../../../test/tarayici.mjs';
import { OYUNLAR } from '../assets/js/oyunlar.js';

const d = duzenek({ sayfalar: { '/bos.html': '<!doctype html><title>boş</title>' } });
before(d.ac);
after(d.kapat);
const OYUN = '/oyunlar/noworrynerd/', ekran = { width: 390, height: 844, deviceScaleFactor: 2, mobile: true };
const KAYIT = { dil: 'tr', ayar: { ses: false, sakin: false, bayram: false, gezin: false } };
const orta = l => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
const ort = l => l.reduce((a, x) => a + x, 0) / Math.max(1, l.length);
const enKotu = l => [...l].sort((a, b) => b - a).slice(0, Math.max(1, Math.ceil(l.length / 100)));

async function sekme(t) {
  const { ac } = await d.tarayici(t), bos = await ac('/bos.html');
  await bos.al(`localStorage.setItem('noworrynerd-1', ${JSON.stringify(JSON.stringify(KAYIT))})`);
  const s = await ac(OYUN, { ekran });
  await s.komut('Performance.enable');
  const olcum = async () => Object.fromEntries((await s.komut('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  s.yuk = async (ms = 2500) => { const a = await olcum(); await bekle(ms); const b = await olcum(); return Math.round((b.TaskDuration - a.TaskDuration) / (b.Timestamp - a.Timestamp) * 100); };
  s.yavas = () => s.komut('Emulation.setCPUThrottlingRate', { rate: 4 });
  return s;
}

test('açılış', async t => {
  const s = await sekme(t);
  await s.yavas();
  for (const yol of ['', '#/oyna/yagmur']) {
    await s.al(`location.hash = '${yol}'`);
    const fcp = [];
    for (let i = 0; i < 5; i++) { await s.yenile(); await s.olana("performance.getEntriesByName('first-contentful-paint').length > 0", 20_000); await bekle(1500); fcp.push(await s.al("performance.getEntriesByName('first-contentful-paint')[0].startTime")); }
    const inen = await s.al(`(() => {
      const yerel = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
        .filter(e => new URL(e.name).origin === location.origin);
      const kib = alan => Math.round(yerel.reduce((toplam, e) => toplam + e[alan], 0) / 1024);
      return { istek: yerel.length, aktarimKiB: kib('transferSize'), govdeKiB: kib('decodedBodySize') };
    })()`);
    console.log('açılış', yol || 'ana sayfa', JSON.stringify({ ...inen, ilkCizimMs: Math.round(orta(fcp)) }));
  }
});

test('18 oyun: giriş kartı, oynanış ve mola', { timeout: 900_000 }, async t => {
  const s = await sekme(t);
  await s.yavas();
  const satirlar = [];
  for (const { id } of OYUNLAR) {
    await s.al(`(WN.oyunT = null, location.hash = '#/oyna/${id}')`);
    await s.olana('!!WN.oyunT', 20_000);
    await bekle(1200);
    const giris = await s.yuk();
    await s.al(`WN.oyunT.basla()`);
    await bekle(500);
    // Gerçek döngüde botla 5 sn: ekrana yansıyan kare aralığı ve sahnenin kareyi çizme süresi.
    const [kare, ciz] = await s.al(`(async () => { const s = WN.oyunT.s, kare = [], ciz = [], c = s.ciz.bind(s); s.ciz = () => { const b = performance.now(); c(); ciz.push(performance.now() - b); };
      const son = performance.now() + 5000; let o = 0; await new Promise(ok => (function f(t) { if (o) kare.push(t - o); o = t; if (!s.bittiMi && !s.dur) s.oyun.bot(); performance.now() < son ? requestAnimationFrame(f) : ok(); })(0)); s.ciz = c; return [kare, ciz]; })()`);
    // Mola penceresi açıkken (kalıcı oyunlar bitmiş sayılmaz; biten oyunda ölçülmez)
    const molada = await s.al(`(() => { if (WN.oyunT.hal !== 'oyun') return false; document.querySelector('[data-dur]').click(); return true; })()`);
    let mola = '-';
    if (molada) { await bekle(600); mola = await s.yuk(); await s.al(`document.querySelector('dialog[open] [data-kapat=""]')?.click()`); }
    satirlar.push({ id, girisYuk: giris, kareOrt: +ort(kare).toFixed(1), kare1: +ort(enKotu(kare)).toFixed(1), cizOrt: +ort(ciz).toFixed(1), ciz1: +ort(enKotu(ciz)).toFixed(1), molaYuk: mola });
    console.log(JSON.stringify(satirlar.at(-1)));
  }
  const say = k => satirlar.map(x => x[k]).filter(Number.isFinite);
  console.log('ortalama', JSON.stringify({ girisYuk: Math.round(ort(say('girisYuk'))), kareOrt: +ort(say('kareOrt')).toFixed(1), kare1: +ort(say('kare1')).toFixed(1), cizOrt: +ort(say('cizOrt')).toFixed(1), molaYuk: Math.round(ort(say('molaYuk'))) }));
});

// Donuk sahne (giriş kartı): saniyede kaç kez çizilir, çizime kaç ms gider. Eski davranış her karede `kirli` ile geri getirilir.
test('donuk sahnede çizim', { timeout: 300_000 }, async t => {
  const s = await sekme(t);
  await s.yavas();
  const say = eski => s.al(`(async () => { const s = WN.oyunT.s, c = s.ciz; let n = 0, ms = 0; s.ciz = () => { const b = performance.now(); c.call(s); ms += performance.now() - b; n++; };
    let surer = true; if (${eski}) (function f() { if (surer) { s.kirli = true; requestAnimationFrame(f); } })();
    await new Promise(r => setTimeout(r, 2000)); surer = false; s.ciz = c; return [Math.round(n / 2), Math.round(ms / 2)]; })()`);
  const l = [];
  for (const { id } of OYUNLAR) {
    await s.al(`(WN.oyunT = null, location.hash = '#/oyna/${id}')`);
    await s.olana('!!WN.oyunT', 20_000);
    await bekle(1000);
    const once = await say(true), sonra = await say(false);
    l.push([once, sonra]);
    console.log(id, 'önce', once[0], 'çizim/sn', once[1], 'ms/sn · sonra', sonra[0], 'çizim/sn', sonra[1], 'ms/sn');
  }
  console.log('ortalama ms/sn: önce', Math.round(ort(l.map(x => x[0][1]))), 'sonra', Math.round(ort(l.map(x => x[1][1]))));
});
