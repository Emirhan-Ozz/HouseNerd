// Uzun oyun turu (genel kontrole girmez, yaklaşık iki dakika):  node --test oyunlar/tennisnerd/test/tur-tarayici.js
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { ac, adresten, ana, D, git, ilkRakip, kayit, macSayisi, macta, oyun, telefon } from './ortam.js';

before(D.ac);
after(D.kapat);

/* ---------- baştan sona oyun ---------- */
/** Akışı gerçek sahneyle hızlı ilerletir; iki tarafı da bilgisayar oynar. bitti: ne zaman durulacağı (ifade). Her on karenin biri çizilir */
const ilerlet = (s, bitti, z = .75) => s.al(`${oyun('rakip')}.then(({ Beyin }) => {
  const m = A.m; for (const i of [0, 1]) if (!m.beyin[i] && !(i && A.c.serbest)) new Beyin(m, i, { z: ${z}, tohum: 3 });
  const ciz = A.s.isle.ciz, son = performance.now() + 1500; let n = 0; A.s.isle.ciz = function (dt) { if (n++ % 10 === 0) ciz.call(this, dt); };
  try { while (!(${bitti}) && performance.now() < son) A.kare(1 / 60); } finally { delete A.s.isle.ciz; } return ${bitti}; })`);

for (const spor of ['tenis', 'masa']) test(`${spor}: dört biçim baştan sona oynanır`, { timeout: 180_000 }, async t => {
  const s = await ac(t, { ek: { spor } }), id = await ilkRakip(s);
  for (const [i, bicim] of ['hizli', 'kisa', 'set', 'uzun'].entries()) {
    await kayit(s, `(D.bicim = '${bicim}', sakla(), 1)`);
    await git(s, 'mac/tur/' + id);
    await macta(s);
    for (let n = 0; !await ilerlet(s, "m.faz === 'bitti'"); n++) assert.ok(n < 60, 'maç bitmedi ' + bicim);
    await s.olana(`!!document.querySelector('.sonuc')`, 20_000);
    const r = await s.al(`({ skor: A.m.skor.ver(), bicim: A.m.skor.bicim, puan: A.m.ist.map(q => q.puan), alt: document.querySelector('.sonuc header p').textContent })`);
    assert.equal(r.bicim, bicim);
    assert.equal(r.alt.trim(), r.skor.g.map(g => g.join('–')).join('  '));
    assert.equal(await kayit(s, 'D.ist.mac'), i + 1);
    await git(s, '');
    await s.olana(ana);
  }
});

test('Kupa üç turda kazanılır, ödül ve tablo tutar', { timeout: 90_000 }, async t => {
  const s = await ac(t, { ekran: telefon });
  await git(s, 'kupa');
  await s.olana(`!!document.querySelector('#kur')`, 20_000);
  await s.al(`document.querySelector('#kur').click()`);
  const top = await kayit(s, 'D.top');
  for (let i = 0; i < 3; i++) {
    await s.olana(`!!document.querySelector('#cik')`, 20_000);
    await s.al(`window.A = null; document.querySelector('#cik').click()`);
    await macta(s);
    await macSayisi(s, 0);
    await s.olana(`!!document.querySelector('.sonuc a[href="#/kupa"]')`, 20_000);
    await s.al(`document.querySelector('.sonuc a[href="#/kupa"]').click()`);
  }
  await s.olana(`!!document.querySelector('#yeni')`, 20_000);
  assert.deepEqual(await kayit(s, '[D.kupa.bitti, D.kupa.sampiyon, D.kupalar.tenis]'), ['kupa', 'ben', 1]);
  assert.ok(await kayit(s, 'D.top') >= top + 45 + 80);
});

test('Dört antrenman iki sporda biter ve rekoru yazılır', { timeout: 180_000 }, async t => {
  const s = await ac(t, { ekran: telefon });
  for (const spor of ['tenis', 'masa']) for (const tur of ['hedef', 'servis', 'refleks', 'smac']) {
    await kayit(s, `(D.spor = '${spor}', sakla(), window.A = null, 1)`);
    await git(s, 'antrenman/' + tur);
    await s.olana('!!window.A && !A.kapandi', 30_000);
    for (let n = 0; !await ilerlet(s, 'A.bittiMi', .95); n++) assert.ok(n < 60, 'antrenman bitmedi ' + spor + ' ' + tur);
    await s.olana(`!!document.querySelector('.sonuc')`, 20_000);
    const puan = +(await s.al(`document.querySelector('.sonuc h2').textContent`)).match(/\d+/)[0];
    assert.equal(await kayit(s, `D.rekor['${tur}-${spor}'] ?? 0`), puan, spor + ' ' + tur);
    await git(s, '');
    await s.olana(ana);
  }
});

test('Dil ve tema her sayfada değişir, sayfa yerinde kalır', { timeout: 90_000 }, async t => {
  const s = await ac(t, { ekran: { width: 1280, height: 800 } }), rakip = await s.al(`${oyun('rakipler')}.then(r => r.RAKIP[2].id)`);
  let dil = 'tr', i = 0;
  for (const h of ['', 'tur/' + rakip, 'kupa', 'antrenman', 'gun', 'dolap', 'iki', 'karne', 'gecmis', 'siralama']) {
    await git(s, h);
    await s.olana(`document.documentElement.dataset.sayfa === '${h.split('/')[0] || 'ana'}' && !!document.querySelector('#main .ic > *')`, 20_000);
    dil = dil === 'tr' ? 'en' : 'tr';
    await s.al(`document.querySelector('#ayarBtn').click()`);
    await s.olana(`!!document.querySelector('dialog[open] [data-ay=dil][data-v=${dil}]')`, 5000);
    await s.al(`document.querySelector('dialog[open] [data-ay=dil][data-v=${dil}]').click()`);
    await s.olana(`document.documentElement.lang === '${dil}' && document.querySelector('.menu nav a span')?.textContent === '${dil === 'tr' ? 'Tur' : 'Tour'}' && !!document.querySelector('#main .ic > *')`, 10_000);
    await s.al(`document.querySelector('#ayarBtn').click()`);
    await s.olana(`!!document.querySelector('dialog[open] .ek-tema-d')`, 5000);
    await s.al(`document.querySelector('dialog[open] .ek-tema-d').click()`);
    await s.olana(`!!document.querySelector('.ek-menu [data-tema]')`, 5000);
    // bayram temaları mevsiminde açılır; menüdekiler sırayla
    const tema = await s.al(`(() => { const l = [...document.querySelectorAll('.ek-menu [data-tema][aria-pressed=false]')], b = l[${i++} % l.length]; b.click(); return b.dataset.tema; })()`);
    await s.olana(`document.documentElement.dataset.theme === '${tema}' && !!document.querySelector('#main .ic > *')`, 10_000);
    assert.equal(await s.al('location.hash.slice(2)'), h);
    assert.equal(await kayit(s, 'D.dil'), dil);
  }
  // Maçta menü gizli, molada da dil ve tema yok: süren maç bunlarla bozulamaz
  await s.al('window.A = null');
  await git(s, 'mac/tur/' + await ilkRakip(s));
  await macta(s);
  await s.al('A.duraklat(); 1');
  await s.olana(`!!document.querySelector('dialog[open]')`, 5000);
  assert.equal(await s.al(`[...document.querySelectorAll('#ayarBtn, .ek-dil, .ek-tema-d, [data-ay=dil]')].filter(q => q.offsetParent).length`), 0);
});

test('Bozuk kayıtla sayfalar açılır', { timeout: 90_000 }, async t => {
  const s = await ac(t, { ekran: telefon }), kapali = [];
  const kayitlar = ['{"ad":', 'null', '[]', '{"tur":null,"gun":null,"kupa":7,"ist":null,"ayar":null}', '{"kupa":{"i":0,"spor":"tenis","tur":1,"ag":[["ben"],[],[]],"s":[[],[],[]],"rakip":"yok","bitti":""}}', '{"spor":"golf","bicim":"yok","secim":{"raket":"yok","kilik":"yok","sapka":"yok"}}'];
  for (const k of kayitlar) for (const h of ['', 'kupa', 'mac/kupa', 'tur', 'canli/abcdefgh']) {
    await s.al(`localStorage.clear(); localStorage.setItem('tennisnerd-1', ${JSON.stringify(k)})`);
    await adresten(s, h);
    if (!await s.olana(`!!document.documentElement.dataset.sayfa && !!document.querySelector('#main .ic > *')`, 8000).catch(() => false)) kapali.push(k.slice(0, 40) + ' → #/' + h);
  }
  assert.deepEqual(kapali, []);
});
