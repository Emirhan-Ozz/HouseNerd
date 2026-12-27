// node --test test/tur-olc.js · hata ve hız turunun ölçümleri (docs/hatalar.md). Telefon ekranı (390×844, 2x), CPU 4 kat yavaş, yerel Chrome, dış ağ kesik.
import { test, before, after } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from '../../../test/tarayici.mjs';

const d = duzenek({ sayfalar: { '/bos.html': '<!doctype html><title>boş</title>' } });
before(d.ac);
after(d.kapat);
const OYUN = '/oyunlar/candynerd/', ekran = { width: 390, height: 844, deviceScaleFactor: 2, mobile: true };
const bolum = Object.fromEntries(Array.from({ length: 200 }, (_, i) => [i + 1, { y: 1 + i % 3, p: 10000 + i, h: 20, k: 3 }]));
const KAYIT = { acik: 200, bolum, goren: Object.fromEntries(Array.from({ length: 200 }, (_, i) => [i + 1, 1])), dil: 'tr', ayar: { ses: false, sakin: false, ipucu: false, bayram: false, gezin: false } };

async function sekme(t, hash = '') {
  const { ac } = await d.tarayici(t), bos = await ac('/bos.html');
  await bos.al(`localStorage.setItem('candynerd-1', ${JSON.stringify(JSON.stringify(KAYIT))})`);
  const s = await ac(OYUN + hash, { ekran });
  await s.komut('Performance.enable');
  s.olcum = async () => Object.fromEntries((await s.komut('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  s.bosta = async (ms = 4000) => { const a = await s.olcum(); await bekle(ms); const b = await s.olcum(); return Math.round((b.TaskDuration - a.TaskDuration) / (b.Timestamp - a.Timestamp) * 100); };
  s.yavas = () => s.komut('Emulation.setCPUThrottlingRate', { rate: 4 });
  return s;
}
const orta = l => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
const ozet = l => { const s = [...l].sort((a, b) => b - a), y = s.slice(0, Math.max(1, Math.ceil(s.length / 100))), o = a => +(a.reduce((t, x) => t + x, 0) / a.length).toFixed(1); return { kare: s.length, ortalama: o(s), enKotuYuzde1: o(y) }; };
// Kare aralığı (ekrana yansıyan) ve sahnenin tek kareyi çizme süresi
const SAY = `(() => { window.kare = []; window.cizim = []; window.say = 1; let o = 0; (function f(t) { if (!window.say) return; if (o) kare.push(t - o); o = t; requestAnimationFrame(f); })(0);
  const s = WN.oyun?.s; if (s && !s.olculen) { s.olculen = 1; const c = s.ciz.bind(s); s.ciz = () => { const b = performance.now(); c(); cizim.push(performance.now() - b); }; } })()`;
const HAZIR = `!!window.WN?.oyun?.s && !WN.oyun.bitti && !WN.oyun.s.mesgul`;

test('açılış', async t => {
  const s = await sekme(t);
  await s.yavas();
  const fcp = [];
  for (let i = 0; i < 5; i++) { await s.yenile(); await s.olana("performance.getEntriesByName('first-contentful-paint').length > 0"); await bekle(1500); fcp.push(await s.al("performance.getEntriesByName('first-contentful-paint')[0].startTime")); }
  const inen = await s.al("(()=>{const l=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(e=>e.name.startsWith(location.origin));return{istek:l.length,kb:Math.round(l.reduce((a,e)=>a+e.decodedBodySize,0)/1024)}})()");
  console.log('açılış', { ...inen, ilkCizimMs: Math.round(orta(fcp)) });
});

test('200 bölümlük harita', async t => {
  const s = await sekme(t);
  await bekle(1500);
  await s.yavas();
  const git = (hash, hazir) => s.al(`(async()=>{const t=performance.now(); location.hash='${hash}'; while(!(${hazir})) await new Promise(r=>setTimeout(r,8)); await new Promise(r=>requestAnimationFrame(()=>setTimeout(r))); return Math.round(performance.now()-t)})()`);
  const l = [];
  for (let i = 0; i < 5; i++) { l.push(await git('#/harita', "document.querySelectorAll('.durak').length === 200")); await bekle(1500); await git('#/defter', "document.querySelector('.defter')"); await bekle(1000); }
  await git('#/harita', "document.querySelectorAll('.durak').length === 200"); await bekle(3000);
  const bosta = await s.bosta();
  await s.al(SAY);
  await s.al(`(async()=>{const H=document.documentElement.scrollHeight; for(let y=H;y>0;y-=60){scrollTo(0,y); await new Promise(r=>requestAnimationFrame(r))}})()`);
  console.log('harita', { acilisMs: orta(l), bostaYuzde: bosta, kaydirma: ozet(await s.al('(window.say=0, kare)')) });
});

test('tepsi: boşta, uzun zincir, aletler, Telaş', { timeout: 300_000 }, async t => {
  const s = await sekme(t, '#/oyna/150');
  await s.olana(HAZIR, 30_000);
  await s.yavas();
  await bekle(1000);
  await s.al(SAY); const bosta = await s.bosta(); console.log('tepsi boşta', { bostaYuzde: bosta, cizimMs: ozet(await s.al('(window.say=0, cizim)')).ortalama });
  // Aynı başlangıç: Telaş tepsisi, sabit tohum, ortada iki Dahi (bütün tepsi gider, ardından zincir)
  const kur = tohum => s.al(`(() => { const m = WN.oyun.m, s = WN.oyun.s; m.tohum = ${tohum}; const c = 3 * m.w + 3; m.t[c] = m.t[c + 1] = 14; s.es(); return c; })()`);
  await s.al(`location.hash = '#/telas/olcum'`); await s.olana(`${HAZIR} && WN.oyun.b.puanli`, 30_000);
  const kareler = [], cizimler = [], sureler = [];
  for (let i = -1; i < 4; i++) { // ilk tur ısınmadır, sayılmaz
    await s.al('WN.oyun.sure = 90'); const c = await kur(12345 + Math.max(i, 0));
    await s.al(SAY);
    const sure = await s.al(`(async()=>{const t=performance.now(); await WN.oyun.hamle(${c}, ${c + 1}); return performance.now()-t})()`); if (i >= 0) sureler.push(sure);
    const [k, z] = await s.al('(window.say=0, [kare, cizim])'); if (i >= 0) { kareler.push(...k); cizimler.push(...z); }
    await s.olana(HAZIR, 30_000); await bekle(500);
  }
  console.log('uzun zincir (çifte Dahi ×4)', { kare: ozet(kareler), cizim: ozet(cizimler), toplamMs: Math.round(orta(sureler)) });
  await s.al('WN.oyun.sure = 90'); await s.al(SAY);
  await s.al(`(async()=>{const M=await import('./assets/js/motor.js?v=' + new URL(document.querySelector('script[type=module]').src).searchParams.get('v')); const son=performance.now()+12000; while(performance.now()<son && !WN.oyun.bitti){ const h=M.enIyiHamle(WN.oyun.m, () => 0); await WN.oyun.hamle(h[0],h[1]); }})()`);
  const [k, z] = await s.al('(window.say=0, [kare, cizim])');
  console.log('Telaş yarışı, 12 sn aralıksız', { kare: ozet(k), cizim: ozet(z) });
  await s.al(`location.hash = '#/oyna/150'`); await s.olana(`${HAZIR} && !WN.oyun.b.puanli`, 30_000); await bekle(1000);
  await s.al(SAY);
  await s.al(`(async()=>{ WN.oyun.aletSec('cirpici'); await new Promise(r=>setTimeout(r,100)); while(WN.oyun.s.mesgul) await new Promise(r=>setTimeout(r,30)); const m=WN.oyun.m; WN.oyun.aletSec('kasik'); const c=m.t.findIndex((t,i)=>t>0&&t<=6&&!m.e[i]); await WN.oyun.aletKullan(c,c); })()`);
  const [ak, az] = await s.al('(window.say=0, [kare, cizim])');
  console.log('aletler (çırpıcı, kaşık)', { kare: ozet(ak), cizim: ozet(az) });
});

test('Günün Tepsisi', { timeout: 120_000 }, async t => {
  const s = await sekme(t, '#/gunluk');
  await s.olana(HAZIR, 30_000);
  await s.yavas();
  await s.al(SAY);
  await s.al(`(async()=>{const M=await import('./assets/js/motor.js?v=' + new URL(document.querySelector('script[type=module]').src).searchParams.get('v')); for(let i=0;i<6;i++){ const h=M.enIyiHamle(WN.oyun.m, () => 0); await WN.oyun.hamle(h[0],h[1]); }})()`);
  const [k, z] = await s.al('(window.say=0, [kare, cizim])');
  console.log('Günün Tepsisi, 6 hamle', { kare: ozet(k), cizim: ozet(z) });
});
