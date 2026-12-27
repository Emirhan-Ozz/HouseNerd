// node test/tur-olc.js · hata ve hız turunun ölçümleri (docs/hatalar.md). Telefon ekranı, CPU 4 kat yavaş, yerel Chrome, dış ağ kesik.
import { test, before, after } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from '../../../test/tarayici.mjs';

const d = duzenek();
before(d.ac);
after(d.kapat);
const yol = '/oyunlar/chessnerd/', ekran = { width: 390, height: 844, mobile: true };
const BAS = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const HAMLE = 'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4b3 d7d6 c2c3 e8g8 h2h3 c6a5 b3c2 c7c5 d2d4 d8c7 b1d2 c5d4 c3d4 a5c6 d2b3 a6a5 c1e3 a5a4 b3d2 c8d7 a1c1 c7b7 d2f1 f8e8 f1g3 h7h6 d1d2 e7f8';

async function sekme(t) {
  const { ac } = await d.tarayici(t), s = await ac(yol, { ekran });
  await s.olana("!!document.querySelector('#main .ic')");
  await s.komut('Performance.enable');
  s.olcum = async () => Object.fromEntries((await s.komut('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  /** ms boyunca ana iş parçacığının doluluğu ve bunun stil hesabı payı, yüzde */
  s.bosta = async (ms = 4000) => { const a = await s.olcum(); await bekle(ms); const b = await s.olcum(); const y = k => Math.round((b[k] - a[k]) / (b.Timestamp - a.Timestamp) * 100); return `${y('TaskDuration')} (stil ${y('RecalcStyleDuration')})`; };
  s.yavas = () => s.komut('Emulation.setCPUThrottlingRate', { rate: 4 });
  return s;
}
const orta = l => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];

test('açılış', async t => {
  const s = await sekme(t);
  await s.yavas();
  const fcp = [];
  for (let i = 0; i < 5; i++) { await s.yenile(); await s.olana("performance.getEntriesByName('first-contentful-paint').length > 0"); await bekle(1500); fcp.push(await s.al("performance.getEntriesByName('first-contentful-paint')[0].startTime")); }
  const inen = await s.al("(()=>{const l=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(e=>e.name.startsWith(location.origin));return{istek:l.length,kb:Math.round(l.reduce((a,e)=>a+e.decodedBodySize,0)/1024)}})()");
  console.log('açılış', { ...inen, ilkCizimMs: Math.round(orta(fcp)) });
});

test('200 kayıt', async t => {
  const s = await sekme(t);
  await bekle(600);
  await s.al(`(()=>{const h='${HAMLE}'.split(' '), d=JSON.parse(localStorage.getItem('chessnerd-1'));
    d.oyunlar=Array.from({length:200},(_,i)=>({id:'k'+i,tur:i%3?'bot':'ikili',seviye:1+i%8,ben:'w',sure:'5+0',ek:0,kalan:[1e5,1e5],bas:'${BAS}',fen:'r1bqrbk1/1q1b1pp1/2np1n1p/1p2p3/p2PP3/P3BNNP/1P1Q1PP1/2RBR1K1 w - - 0 21',hamleler:h,saatler:h.map(()=>1e5),sonuc:{tur:'terk',kazanan:i%2},yardim:0,zaman:Date.now()-i*60000,bitis:Date.now()-i*60000+30000,ac:['İspanyol açılışı','Ruy Lopez']}));
    localStorage.setItem('chessnerd-1',JSON.stringify(d))})()`);
  await s.yenile();
  await bekle(3000);
  await s.yavas();
  const git = (hash, hazir) => s.al(`(async()=>{const t=performance.now(); location.hash='${hash}'; while(!(${hazir})) await new Promise(r=>setTimeout(r,8)); await new Promise(r=>requestAnimationFrame(()=>setTimeout(r))); return Math.round(performance.now()-t)})()`);
  const defter = [], ana = [];
  for (let i = 0; i < 5; i++) {
    await git('#/kur', "document.querySelector('.s-kur .tahta')"); await bekle(1200);
    defter.push(await git('#/defter', "document.querySelectorAll('.oyun-satir').length>=30")); await bekle(1200);
    await git('#/kur', "document.querySelector('.s-kur .tahta')"); await bekle(1200);
    ana.push(await git('#/', "document.querySelector('.son-oyunlar')")); await bekle(1200);
  }
  console.log('200 kayıt (ortanca, ms)', { defter: orta(defter), ana: orta(ana) });
});

test('boşta ve sürüklerken', async t => {
  const s = await sekme(t);
  await s.yavas();
  const bosta = {};
  for (const y of ['', 'kur', 'defter', 'analiz']) { await s.al(`location.hash='#/${y}'`); await bekle(3000); bosta[y || 'ana'] = await s.bosta(); }
  await s.al("location.hash='#/oyna/ikili'");
  await s.olana("!!document.querySelector('#bas')");
  await s.al("document.querySelector('#bas').click()");
  await s.olana("!!document.querySelector('.oyun .tahta .tas')");
  await bekle(2000);
  bosta.oyun = await s.bosta();
  console.log('boşta ana iş parçacığı doluluğu (%)', bosta);

  const kare = await s.al("(async()=>{const S=await import('./test/surucu.js'); return [S.nokta('e2'),S.nokta('e4'),S.nokta('a5'),S.nokta('h5')]})()");
  const dokun = (type, p) => s.komut('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1], id: 1 }] : [] });
  await s.al("(()=>{window.kare=[];let o=performance.now();window.sur=1;(function f(t){if(!window.sur)return;kare.push(t-o);o=t;requestAnimationFrame(f)})(o)})()");
  await dokun('touchStart', kare[0]);
  const son = Date.now() + 5000;
  for (let i = 0; Date.now() < son; i++) { const k = (Math.sin(i / 12) + 1) / 2; await dokun('touchMove', [kare[2][0] + (kare[3][0] - kare[2][0]) * k, kare[2][1] + Math.sin(i / 7) * 40]); await bekle(8); }
  await dokun('touchEnd');
  const l = (await s.al('(()=>{const l=kare.slice(2);window.sur=0;return l})()')).sort((a, b) => b - a);
  const yuzde1 = l.slice(0, Math.max(1, Math.ceil(l.length / 100)));
  console.log('sürüklerken kare (ms)', { sayi: l.length, ortalama: +(l.reduce((a, x) => a + x, 0) / l.length).toFixed(1), enKotuYuzde1: +(yuzde1.reduce((a, x) => a + x, 0) / yuzde1.length).toFixed(1) });
});
