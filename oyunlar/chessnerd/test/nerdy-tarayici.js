// node --test test/nerdy-tarayici.js · menünün yeri ve sahnede yaşayan Nerdy. Yerel Chrome; dış ağ kesik.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { duzenek } from '../../../test/tarayici.mjs';

const d = duzenek();
before(d.ac);
after(d.kapat);
const yol = '/oyunlar/chessnerd/', genis = { width: 1440, height: 900 }, telefon = { width: 390, height: 844, mobile: true };

async function sekme(t, ekran) {
  const { ac } = await d.tarayici(t), s = await ac(yol, { ekran });
  s.kur = async () => {
    await s.olana("!!document.querySelector('#main .ic > *')");
    await s.al("(async()=>{window.S=await import('./test/surucu.js'); window.N=await S.m('nerdy-arka.js'); window.B=await S.m('baslat.js')})()");
  };
  s.git = async hash => { await s.al(`location.hash='${hash}'`); await s.olana(`document.querySelector('#main').className.includes('s-${hash.split('/')[1]}')`); };
  await s.kur();
  return s;
}
const MENU = "(()=>{const r=document.querySelector('.topbar').getBoundingClientRect(), m=document.querySelector('#main .ic').getBoundingClientRect(); return {sol:r.left, sag:document.documentElement.clientWidth-r.right, tasma:document.documentElement.scrollWidth>innerWidth, ustuste:m.left<r.right&&m.right>r.left}})()";

test('menü ayardan sağa geçer, yenileyince orada kalır, geri alınır', async t => {
  const s = await sekme(t, genis);
  const bas = async () => { await s.al("document.querySelector('#ayarBtn').click()"); await s.olana("!!document.querySelector('[data-a=sag]')"); await s.al("document.querySelector('[data-a=sag]').click(); document.querySelector('dialog[open] .dialog-x').click()"); };
  assert.deepEqual(await s.al(MENU), { sol: 0, sag: (await s.al(MENU)).sag, tasma: false, ustuste: false });
  await bas();
  for (const adim of ['basınca', 'yenileyince']) {
    const m = await s.al(MENU);
    assert.ok(m.sag === 0 && m.sol > 900 && !m.tasma && !m.ustuste, adim + ': ' + JSON.stringify(m));
    if (adim === 'basınca') { await s.yenile(); await s.kur(); }
  }
  await bas();
  assert.equal((await s.al(MENU)).sol, 0);
});

test('telefonda menü altta kalır, sağda ayarı görünmez', async t => {
  const s = await sekme(t, telefon);
  await s.al("S.D.ayar.sag=true; document.documentElement.classList.add('menu-sag'); document.querySelector('#ayarBtn').click()");
  await s.olana("!!document.querySelector('[data-a=sag]')");
  assert.equal(await s.al("document.querySelector('.p-sag').offsetHeight"), 0);
  assert.deepEqual(await s.al("(()=>{const r=document.querySelector('.topbar').getBoundingClientRect(), n=document.querySelector('.nav').getBoundingClientRect(); return [r.top, r.width, n.bottom, document.documentElement.scrollWidth]})()"), [0, 390, 844, 390]);
});

test('Nerdy sahnenin boş yerinde çıkar, kartların arkasında kalır, sayfa değişince gider', async t => {
  const s = await sekme(t, genis);
  await s.git('#/canli');
  const adlar = await s.al("N.secenekler().map(x=>x[0])");
  assert.ok(['yuru', 'piyon', 'at', 'kale'].every(a => adlar.includes(a)), adlar.join());
  for (const ad of ['yuru', 'piyon', 'at', 'kale', 'balon']) {
    await s.al(`N.topla(); void N.cik('${ad}'); 1`);
    await s.olana(`!!document.querySelector('.an-${ad} .nerdy svg')`);
  }
  // Kartın ortasına basınca Nerdy'ye değil karta basılır
  assert.equal(await s.al("(()=>{const r=document.querySelector('.orta-kart').getBoundingClientRect(); return !!document.elementFromPoint(r.left+r.width/2,r.top+20).closest('.orta-kart')&&getComputedStyle(document.querySelector('.arka-n')).pointerEvents==='none'})()"), true);
  await s.git('#/siralama');
  await s.olana("!document.querySelector('.an')");
});

test('oyun sürerken ve Nerdy ayarı kapalıyken sahnede Nerdy yoktur', async t => {
  const s = await sekme(t, genis);
  await s.git('#/canli');
  await s.al("void N.cik('kale'); 1");
  await s.olana("!!document.querySelector('.an')");
  await s.al("B.oyunBaslat({ tur: 'ikili', sure: '' }); 1");
  await s.olana("!!document.querySelector('.oyun .tahta .tas') && !document.querySelector('.an')");
  await s.git('#/siralama');
  await s.al("void N.cik('kale'); 1");
  await s.olana("!!document.querySelector('.an')");
  await s.al("S.D.ayar.gezin=false; 1");
  await s.olana("!document.querySelector('.an')");
});

test('incelemede Nerdy yükleme çubuğuyla çakışmaz', async t => {
  for (const ekran of [genis, telefon]) {
    const s = await sekme(t, ekran);
    await s.al("location.hash='#/analiz?incele=1&h=e2e4e7e5g1f3b8c6f1c4f8c5c2c3g8f6d2d4e5d4c3d4c5b4'");
    await s.olana("!!document.querySelector('.incele-sure .nerdy')");
    const [n, y] = await s.al("[document.querySelector('.incele-sure .nerdy').getBoundingClientRect().right, document.querySelector('.incele-sure .cizgi').getBoundingClientRect().left]");
    assert.ok(n <= y, `${ekran.width}: Nerdy ${n}, çubuk ${y}`);
  }
});

test('özel günde bile satranç salonu açılır; Granit yoktur, onu seçmiş olan salona döner', async t => {
  const { ac } = await d.tarayici(t), s = await ac(yol, { ekran: genis });
  const yilbasi = "{const D=Date; globalThis.Date=class extends D{constructor(...a){super(...(a.length?a:[D.UTC(2026,11,30,12)]))} static now(){return D.UTC(2026,11,30,12)}}}";
  await s.komut('Page.addScriptToEvaluateOnNewDocument', { source: yilbasi });
  const tema = () => s.al('document.documentElement.dataset.theme');
  for (const kayit of [null, { tema: 'granite' }, { tema: '', bayramAtla: '' }]) {
    await s.al(kayit ? `localStorage.setItem('chessnerd-1', ${JSON.stringify(JSON.stringify(kayit))})` : 'localStorage.clear()');
    await s.yenile(); assert.equal(await tema(), 'salon', JSON.stringify(kayit));
  }
  await s.olana("!!document.querySelector('#ayarBtn')"); await s.al("document.querySelector('#ayarBtn').click()");
  await s.al("document.querySelector('dialog[open] .ek-tema-d').click()"); await s.olana("!!document.querySelector('.ek-menu')");
  const liste = await s.al("[...document.querySelectorAll('.ek-menu [data-tema]')].map(b=>b.dataset.tema)");
  assert.equal(liste[0], 'salon'); assert.ok(!liste.includes('granite') && liste.includes('xmas'), liste.join());
  // Yılbaşı teması elle seçilirse yenileyince de kalır
  await s.al("document.querySelector('.ek-menu [data-tema=xmas]').click()"); await s.yenile(); assert.equal(await tema(), 'xmas');
});

test('tek Nerdy ayarı konuşmayı, uyarıyı ve gezmeyi birlikte açıp kapatır', async t => {
  const s = await sekme(t, genis), uc = () => s.al("['nerdy','koc','gezin'].map(k=>S.D.ayar[k])");
  await s.al("document.querySelector('#ayarBtn').click()"); await s.olana("!!document.querySelector('[data-a=nerdy]')");
  assert.deepEqual(await s.al("[...document.querySelectorAll('.pref-text')].filter(e=>e.textContent.includes('Nerdy')).map(e=>e.textContent)"), ['Nerdy']);
  assert.equal(await s.al("document.querySelector('[data-a=nerdy]').getAttribute('aria-checked')"), 'true');
  await s.al("document.querySelector('[data-a=nerdy]').click()"); assert.deepEqual(await uc(), [false, false, false]);
  assert.ok(await s.al("document.documentElement.classList.contains('nerdysiz')"));
  await s.al("document.querySelector('[data-a=nerdy]').click()"); assert.deepEqual(await uc(), [true, true, true]);
});
