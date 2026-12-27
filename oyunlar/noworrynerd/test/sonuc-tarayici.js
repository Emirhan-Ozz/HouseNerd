// On sekiz oyunun sonucu ortak geçmişe yazılır; puan tavanı aşmaz, hiçbir oyun en az süreden önce bitmez.
//   node --test test/sonuc-tarayici.js
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { duzenek } from '../../../test/tarayici.mjs';
import { OYUNLAR } from '../assets/js/oyunlar.js';

const D = duzenek();
const KAYIT = { dil: 'tr', ayar: { ses: false, sakin: true, bayram: false, gezin: false } };
const GECMIS = `import('/oyunlar/ortak/js/sonuc.js?v=' + new URL(document.querySelector('script[src*="basla.js"]').src).searchParams.get('v')).then(m => m.gecmis('noworrynerd'))`;

// Oyunu sayfanın içinden botla, gerçek bekleme süreleriyle (hiz = 1) oynatır; "sn": geçen oyun süresi.
const oyna = (id, sn) => `(async () => {
  const S = await import('./test/surucu.js'), t = await S.ac('${id}'), s = t.s;
  const b = t.basla(); while (t.hal !== 'oyun') await S.w(30); await b; s.dur = true;
  // Her adımda sıra bırakılır: oyunların await zinciri ilerlesin, ölçülen oyun süresi şişmesin.
  const f = 1 / 60, k = new MessageChannel(), sira = () => new Promise(r => { k.port1.onmessage = r; k.port2.postMessage(0); }); let n = 0;
  for (; !s.bittiMi && n < ${sn} * 60; n++) { s.adim(f); if (!s.bittiMi) s.oyun.bot(); await sira(); }
  return { puan: s.puan, sn: n * f, bitti: s.bittiMi };
})()`;

async function ac(t) {
  const { ac } = await D.tarayici(t);
  const s = await ac('/oyunlar/noworrynerd/', { ekran: { width: 1280, height: 800 } });
  await s.al(`localStorage.setItem('noworrynerd-1', ${JSON.stringify(JSON.stringify(KAYIT))})`);
  await s.yenile();
  return s;
}

describe('NoWorryNerd sonuçları', () => {
  before(D.ac);
  after(D.kapat);

  test('18 oyunun her biri ayrıntısıyla yazılır', { timeout: 900_000 }, async t => {
    const s = await ac(t), ozet = [];
    for (const { id, tablo } of OYUNLAR) {
      const birikimli = id === 'cay';
      const r = await s.al(oyna(id, birikimli ? 60 : 1500));
      assert.equal(r.bitti, !birikimli, id + ' bitmedi');
      if (birikimli) await s.al(`location.hash = '#/oyunlar'`);
      const l = await s.olana(`${GECMIS}.then(l => { l = l.filter(k => k.mod === '${id}'); return l.length && l; })`);
      assert.equal(l.length, 1, id + ': tek kayıt');
      const k = l[0];
      if (!birikimli) assert.equal(k.puan, r.puan, id + ' puan');
      assert.ok(k.puan <= tablo.tavan, `${id}: ${k.puan} > tavan ${tablo.tavan}`);
      if (!birikimli) assert.ok(r.sn * 1000 >= tablo.azSure, `${id}: ${r.sn} sn < ${tablo.azSure} ms`);
      for (const ad of tablo.goster) assert.ok(Number.isFinite(k.ayrinti[ad]), `${id}: ayrıntıda ${ad} yok ${JSON.stringify(k.ayrinti)}`);
      assert.equal(k.durum, 'yerel', id + ': misafirin sonucu gönderilmez');
      if (id === 'zar') assert.ok(['kazandi', 'kaybetti'].includes(k.sonuc) && [0, 1].includes(k.ayrinti.kazandi));
      ozet.push(`${id} ${k.puan} (${Math.round(r.sn)} sn)`);
    }
    t.diagnostic(ozet.join(' · '));
    await s.al(`location.hash = '#/siralama'`);
    await s.olana(`!!document.querySelector('.srl-yerel-l')`);
    assert.match(await s.al(`document.querySelector('.srl-yerel-l').textContent`), /kaplumbağa.*[0-9] puan/s);
    await s.al(`(() => { const m = document.querySelector('[data-mod]'); m.value = 'zar'; m.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await s.olana(`/galibiyet · [0-9]+ mağlubiyet/.test(document.querySelector('.srl-yerel').textContent)`);
  });

  test('birikimli oyun yarıda bırakılınca ve sayfa yenilenince yazılır; ilerleme yoksa yazılmaz', { timeout: 180_000 }, async t => {
    const s = await ac(t);
    const kayitlar = mod => s.al(`${GECMIS}.then(l => l.filter(k => k.mod === '${mod}'))`);
    await s.al(oyna('dugme', 0));
    await s.al(`location.hash = '#/oyunlar'`);
    await s.olana(`!!document.querySelector('.liste')`);
    assert.deepEqual(await kayitlar('dugme'), [], 'basmadan çıkınca');
    const bir = await s.al(oyna('dugme', 4));
    assert.equal(bir.bitti, false);
    await s.al(`location.hash = '#/oyunlar'`);
    await s.olana(`${GECMIS}.then(l => l.some(k => k.mod === 'dugme'))`);
    const [d] = await kayitlar('dugme');
    assert.equal(d.puan, bir.puan);
    assert.ok(d.ayrinti.basis > 0);
    await s.al(oyna('mutfak', 8));
    await s.yenile();
    await s.olana(`${GECMIS}.then(l => l.some(k => k.mod === 'mutfak'))`);
    const [m] = await kayitlar('mutfak');
    assert.ok(m.puan > 0 && m.ayrinti.yeni.length === m.puan && m.ayrinti.tarif === m.puan);
    // Yarıda bırakılan öteki oyun bitmiş sayılmaz.
    await s.al(oyna('hesap', 3));
    await s.al(`location.hash = '#/oyunlar'`);
    await s.olana(`!!document.querySelector('.liste')`);
    assert.deepEqual(await kayitlar('hesap'), []);
  });
});
