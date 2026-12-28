// node --test oyunlar/fastnerd/test/siralama-tarayici.js
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { dogrulayici } from '../../../supabase/functions/hn-dogrula/dogrula.js';
import { duzenek } from '../../../test/tarayici.mjs';

const D = duzenek({ konsol: true });
before(D.ac);
after(D.kapat);

test('FastNerd bitişte sırayı, sıralama ve profilde metreyle arabayı gösterir', { timeout: 150_000 }, async t => {
  const { s, ac } = await D.tarayici(t);
  const uye = s.uye('ali', 'sifre123'), biletler = new Map(), sonuclar = [];
  s.rpc.hn_basla = ({ p_oyun, p_mod }, u) => {
    assert.equal(u?.id, uye.id);
    assert.equal(p_oyun, 'fastnerd');
    const bilet = randomUUID(), tohum = 123456;
    const gun = new Date(Date.now() + 108e5).toISOString().slice(0, 10);
    biletler.set(bilet, { oyun: p_oyun, mod: p_mod, tohum, gun });
    return { ok: true, bilet, tohum, son_kullanim: new Date(Date.now() + 864e5).toISOString() };
  };
  s.rpc.hn_bitir = ({ p_bilet, p_puan, p_ayrinti }) => {
    Object.assign(biletler.get(p_bilet), { puan: p_puan, ayrinti: p_ayrinti });
    return { ok: true, durum: 'bekliyor' };
  };
  const edge = dogrulayici({
    oturum: async () => ({ id: uye.id }),
    rpc: async (ad, { p_bilet, p_puan, p_ayrinti }) => {
      const b = biletler.get(p_bilet);
      if (ad === 'hn_tekrar_oku') return { ...b, ok: true, durum: 'bekliyor' };
      if (p_ayrinti) sonuclar.push({ mod: b.mod, puan: p_puan, ayrinti: p_ayrinti, t: new Date().toISOString() });
      return { ok: true, durum: p_ayrinti ? 'onayli' : 'reddedildi' };
    },
  });
  s.edge['hn-dogrula'] = async (govde, u) => {
    assert.equal(u?.id, uye.id);
    const y = await edge(new Request('https://edge.test/hn-dogrula', {
      method: 'POST', headers: { Authorization: 'Bearer ' + u.id }, body: JSON.stringify(govde),
    }));
    return y.json();
  };
  s.rpc.hn_siralama = ({ p_mod }) => {
    const sonuc = sonuclar.find(x => x.mod === p_mod);
    const ben = sonuc && { ...sonuc, sira: 1, ad: 'ali', ben: true, dogrulama: 'tekrar' };
    return { ok: true, toplam: ben ? 1 : 0, satirlar: ben ? [ben] : [], ben };
  };
  s.rpc.hn_profil = () => ({ ok: true, ad: 'ali', oyunlar: [] });
  s.rpc.hn_gecmis = () => ({ ok: true, toplam: 2, satirlar: sonuclar });
  s.rpc.hn_fastnerd_en_iyi = () => ({ ok: true, satirlar: sonuclar.map(x => ({ ...x, ...x.ayrinti })) });

  const a = await ac('/oyunlar/fastnerd/', { ekran: { width: 390, height: 844, mobile: true } });
  const ortakV = await a.al(`fetch('assets/js/sonuc.js').then(r => r.text()).then(s => s.match(/hesap\\.js\\?v=(\\d+)/)[1])`);
  await a.al(`import('/oyunlar/ortak/js/hesap.js?v=${ortakV}').then(h => h.gir('ali', 'sifre123'))`);
  const metin = (q, y) => a.olana(`document.querySelector(${JSON.stringify(q)})?.textContent.includes(${JSON.stringify(y)})`);
  for (const mod of ['ters', 'gunluk']) {
    await a.al(`location.hash = '#/sur/${mod}'`);
    await a.olana(`window.__fn?.hal === 'sur' && window.__fn?.m?.mod === '${mod}'`);
    if (mod === 'ters') assert.equal(await a.al('window.__fn.m.tohum'), 123456);
    await a.al(`window.__fn.git(-1); dispatchEvent(new KeyboardEvent('keydown', { key: 'h' }))`);
    await a.olana('window.__fn.m.metre > 25');
    await a.al('window.__fn.durakla()');
    await a.al(`document.querySelector('dialog[open] [data-kapat="cik"]').click()`);
    await metin('[data-sira]', mod === 'gunluk' ? 'Bugün 1. sıradasın' : 'Sıran 1.');
  }
  assert.deepEqual(sonuclar.map(x => x.mod), ['ters', 'gunluk']);
  // Çarpışmayla biten sürüş de gerçek istemcinin kaydından aynı puanla doğrulanır (sırayla şerit değiştirerek).
  await a.al(`location.hash = '#/sur/sonsuz'`);
  await a.olana(`window.__fn?.hal === 'sur' && window.__fn?.m?.mod === 'sonsuz'`);
  await a.al(`window.__yon = setInterval(() => window.__fn.git(window.__fn.m.seri < 2 ? 1 : -1), 700)`);
  await a.olana(`window.__fn.hal === 'sonuc'`, 90_000);
  await a.al('clearInterval(window.__yon)');
  await metin('[data-sira]', 'Sıran 1.');
  assert.equal(sonuclar.at(-1).mod, 'sonsuz');
  await a.al(`document.querySelector('[data-sira] a').click()`);
  await a.olana(`document.querySelector('[data-grup="mod"] [aria-checked="true"]')?.dataset.v === 'sonsuz'`);
  await metin('.srl-sunucu li', ' m');
  await a.al("location.hash = '#/profil'");
  await metin('[data-ek]', 'En iyi sürüşler');
  await metin('[data-ek]', 'Karton Kutu');
  assert.equal(await a.al("document.querySelectorAll('[data-ek] li').length"), 3);
});
