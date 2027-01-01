// Sıralamanın 18 oyunda görünmesi: oyun girişi ve sonu, #/siralama seçicisi, profil; süren oyunların ara durumu.
//   node --test test/tablo-tarayici.js        GORUNTU=1 ile ekran görüntüleri .ekip/tablo-goruntu/ içine yazılır.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek, kok } from '../../../test/tarayici.mjs';
import { OYUNLAR } from '../assets/js/oyunlar.js';

const v = (await readFile(join(kok, 'oyunlar/ortak/js/sonuc.js'), 'utf8')).match(/hesap\.js\?v=(\d+)/)[1];
const D = duzenek();
const KAYIT = { dil: 'tr', ayar: { ses: false, sakin: true, bayram: false, gezin: false } };
const EKRAN = { telefon: { width: 390, height: 844, mobile: true, deviceScaleFactor: 2 }, masaustu: { width: 1280, height: 800 } };
const HESAP = `import('/oyunlar/ortak/js/hesap.js?v=${v}')`;

/** hn_basla, hn_bitir, hn_siralama ve profil okumaları: yedi hazır oyuncu ile giriş yapan üyenin gönderdikleri. */
function sunucu(s) {
  const gelen = [], biletler = new Map();
  s.rpc.hn_basla = p => { const id = randomUUID(); biletler.set(id, p.p_mod); return { ok: true, bilet: id, tohum: 7, son_kullanim: new Date(Date.now() + 864e5).toISOString() }; };
  s.rpc.hn_bitir = (p, u) => {
    const mod = biletler.get(p.p_bilet);
    if (!mod) return { ok: false, error: 'err_bilet' };
    biletler.delete(p.p_bilet);
    gelen.push({ mod, puan: p.p_puan, ayrinti: p.p_ayrinti, ad: u.ad });
    return { ok: true, durum: 'onayli' };
  };
  const enIyi = (mod, ad) => gelen.filter(g => g.mod === mod && g.ad === ad).sort((a, b) => b.puan - a.puan)[0];
  const sirala = (mod, p, u) => {
    const tavan = OYUNLAR.find(o => o.id === mod).tablo.tavan;
    // Hazır oyuncular çok yüksekte: üye ilk beşin dışında kalır ve "senin sıran" ayrı satırda görünür.
    const l = Array.from({ length: 7 }, (_, i) => ({ ad: i ? 'oyuncu_' + i : 'cok_uzun_adli_oyuncu', puan: Math.min(tavan, 1e9) - i, ayrinti: { toplam_galibiyet: 9 - i, kat: 12, kelime: 30, tur: 8 } }));
    const benim = u && enIyi(mod, u.ad);
    if (benim) l.push({ ad: u.ad, puan: benim.puan, ayrinti: benim.ayrinti });
    const satirlar = l.sort((a, b) => b.puan - a.puan).map((x, i) => ({ ...x, sira: i + 1, ben: !!u && x.ad === u.ad, t: '2026-12-27T10:00:00Z', dogrulama: 'sinir' }));
    return { ok: true, olcu: 'puan', yon: 'azalan', galibiyet: false, sayfa: p.p_sayfa, boyut: p.p_boyut, toplam: satirlar.length,
      satirlar: satirlar.slice(0, p.p_boyut), ben: satirlar.find(x => x.ben) ?? null };
  };
  s.rpc.hn_siralama = (p, u) => sirala(p.p_mod, p, u);
  s.rpc.hn_noworry_zar = (p, u) => sirala('zar', p, u);
  s.rpc.hn_profil = (p, u) => ({ ok: true, ad: u.ad, avatar: null, ben: true, oyunlar: OYUNLAR.filter(o => enIyi(o.id, u.ad)).map(o =>
    ({ oyun: 'noworrynerd', mod: o.id, adet: 1, galibiyet: false, puan: enIyi(o.id, u.ad).puan, ayrinti: enIyi(o.id, u.ad).ayrinti })) });
  s.rpc.hn_gecmis = () => ({ ok: true, toplam: 0, satirlar: [] });
  return gelen;
}

async function ac(t, ekran, { uye = true } = {}) {
  const { s, ac } = await D.tarayici(t), gelen = sunucu(s);
  s.uye('ali', 'sifre123');
  const a = await ac('/oyunlar/noworrynerd/', { ekran });
  await a.al(`localStorage.setItem('noworrynerd-1', ${JSON.stringify(JSON.stringify(KAYIT))})`);
  if (uye) await a.al(`${HESAP}.then(H => H.gir('ali', 'sifre123'))`);
  await a.yenile();
  return { s, a, gelen };
}

async function goruntu(a, ad) {
  if (!process.env.GORUNTU) return;
  await mkdir(join(kok, '.ekip', 'tablo-goruntu'), { recursive: true });
  const { data } = await a.komut('Page.captureScreenshot', { format: 'png' });
  await writeFile(join(kok, '.ekip', 'tablo-goruntu', ad + '.png'), Buffer.from(data, 'base64'));
}
/** Sayfa yana taşmıyor ve kutunun hiçbir parçası kartın dışına çıkmıyor. */
const tasma = q => `(() => { const g = document.documentElement.clientWidth; return [...document.querySelectorAll('${q}, ${q} *')].filter(e => { if (e.closest('svg')) return false; const r = e.getBoundingClientRect(); return r.width && (r.right > g + 1 || r.left < -1); }).map(e => e.tagName + '.' + e.className); })()`;

// Sayfadaki oyunu botla oynatır. Açıkken: #/oyna/<id> ve giriş kartı.
const oyna = sn => `(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms)), t = WN.oyunT, s = t.s;
  const b = t.basla(); while (t.hal !== 'oyun') await w(30); await b; s.dur = true; await w(250);
  const f = 1 / 60, k = new MessageChannel(), sira = () => new Promise(r => { k.port1.onmessage = r; k.port2.postMessage(0); });
  for (let n = 0; !s.bittiMi && n < ${sn} * 60; n++) { s.adim(f); if (!s.bittiMi) s.oyun.bot(); await sira(); }
  return { puan: s.puan, bitti: s.bittiMi };
})()`;

async function git(a, yol, hazir) {
  await a.al(`(WN.oyunT = null, location.hash = '#/${yol}')`);
  await a.olana(hazir, 15_000);
}
const kutu = kap => `document.querySelector('${kap} .ot')`;
const hazirKutu = kap => `['liste', 'bos', 'kapali', 'hata'].includes(${kutu(kap)}?.dataset.hal)`;
/** Kutu satırlarında yazı ile altındaki zeminin karşıtlığı (en kötüsü). */
const karsitlik = kap => `(() => { const oku = c => { const x = document.createElement('canvas').getContext('2d'); x.canvas.width = x.canvas.height = 1; return renk => { x.fillStyle = renk; x.fillRect(0, 0, 1, 1); return x.getImageData(0, 0, 1, 1).data; }; }; const ciz = oku(); const lum = d => [0, 1, 2].reduce((t, i) => { const c = d[i] / 255; return t + [.2126, .7152, .0722][i] * (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); }, 0); return Math.min(...[...document.querySelectorAll('${kap} .ot li')].map(li => { const zincir = []; for (let e = li; e; e = e.parentElement) zincir.unshift(getComputedStyle(e).backgroundColor); ciz('#fff'); let zemin; for (const r of zincir) zemin = ciz(r); const z = lum(zemin), y = lum(ciz(getComputedStyle(li.querySelector('em')).color)); return (Math.max(z, y) + .05) / (Math.min(z, y) + .05); })); })()`;
const satirlar = kap => `[...document.querySelectorAll('${kap} .ot li')].map(e => e.textContent)`;

describe('NoWorryNerd sıralaması ekranlarda', () => {
  before(D.ac);
  after(D.kapat);

  for (const [ad, ekran] of Object.entries(EKRAN)) {
    test(`18 oyun tek tek: giriş, sonuç, sıralama ve profil (${ad})`, { timeout: 1_200_000 }, async t => {
      const { a, gelen } = await ac(t, ekran);
      for (const o of OYUNLAR) {
        const { id } = o;
        await git(a, 'oyna/' + id, `!!WN.oyunT && ${hazirKutu('.gk')}`);
        assert.equal(await a.al(`${kutu('.gk')}.dataset.hal`), 'liste', id);
        assert.equal((await a.al(satirlar('.gk'))).length, 5, id + ': ilk beş');
        assert.deepEqual(await a.al(tasma('.gk')), [], id + ': giriş taşıyor');
        assert.ok(await a.al(karsitlik('.gk')) >= 4.5, id + ': satır yazısı okunmuyor');
        // "Başla" düğmesi kaydırmadan görünür.
        assert.ok(await a.al(`document.querySelector('[data-basla]').getBoundingClientRect().bottom <= innerHeight`), id + ': Başla görünmüyor');
        await goruntu(a, `${ad}-${id}-giris`);
        const surer = id === 'cay';
        const r = await a.al(oyna(surer ? 45 : 1500));
        assert.equal(r.bitti, !surer, id + ' bitmedi');
        if (surer) {
          await git(a, 'oyunlar', `!!document.querySelector('.liste')`);
          await a.olana(`true`);
          for (let i = 0; i < 200 && !gelen.some(g => g.mod === id); i++) await bekle(30);
          await git(a, 'oyna/' + id, `!!WN.oyunT && ${hazirKutu('.gk')}`);
        }
        const kap = surer ? '.gk' : '.sk';
        await a.olana(`!!${kutu(kap)}?.querySelector('li.ot-sen')`, 20_000);
        const l = await a.al(satirlar(kap)), yazi = await a.al(`${kutu(kap)}.textContent`);
        // Mutfakta bot 54 tarifin hepsini bulur, üye ilk beşe girer; ötekilerde sekizincidir ve satırı altta ayrıca durur.
        const tepede = id === 'mutfak', sira = tepede ? 2 : 8;
        assert.equal(l.length, tepede ? 5 : 6, id + ': ilk beş ve kendi satırın');
        assert.match(l[tepede ? 1 : 5], new RegExp('^' + sira + 'ali'), id);
        assert.match(yazi, new RegExp('Senin sıran: ' + sira + '\\.'), id);
        if (id === 'zar') assert.match(l[0], /9 galibiyet/);
        assert.equal(gelen.filter(g => g.mod === id).length, 1, id + ': sunucuya bir kez');
        assert.deepEqual(await a.al(tasma(kap)), [], id + ': sonuç taşıyor');
        assert.ok(await a.al(karsitlik(kap)) >= 4.5, id + ': sonuç satırı okunmuyor');
        // Kart uzasa da sonucun düğmeleri kaydırmadan görünür.
        if (!surer) assert.ok(await a.al(`document.querySelector('.sk .dug.ana').getBoundingClientRect().bottom <= innerHeight`), id + ': "Bir daha" görünmüyor');
        await goruntu(a, `${ad}-${id}-ust`);
        await a.al(`${kutu(kap)}.scrollIntoView({ block: 'end' })`);
        await goruntu(a, `${ad}-${id}-son`);
      }

      await git(a, 'siralama', `document.querySelectorAll('.srl-izgara button').length === 18`);
      assert.deepEqual(await a.al(tasma('.srl')), [], 'sıralama taşıyor');
      for (const o of OYUNLAR) {
        await a.al(`document.querySelector('.srl-izgara [data-v="${o.id}"]').click()`);
        await a.olana(`document.querySelector('.srl-altbaslik h2')?.textContent === ${JSON.stringify(o.ad[0])} && document.querySelector('.srl-sunucu').dataset.hal === 'liste' && !!document.querySelector('.srl-sunucu li.srl-ben') && !!document.querySelector('.srl-yerel-l li')`);
        // İlk oyun zaten seçilidir, adres o zaman değişmez.
        assert.equal(await a.al('location.hash'), o === OYUNLAR[0] ? '#/siralama' : '#/siralama/' + o.id);
        assert.deepEqual(await a.al(tasma('.srl')), [], o.id + ': sıralama taşıyor');
        if (o.kalici) assert.equal(await a.al(`document.querySelectorAll('.srl-yerel-l li').length`), 1, o.id + ': yerelde yalnız en iyi');
      }
      await a.al(`scrollTo(0, 0)`);
      await goruntu(a, `${ad}-siralama`);
      // Adresle açılan oyun seçili gelir.
      await git(a, 'oyunlar', `!!document.querySelector('.liste')`);
      await git(a, 'siralama/kule', `document.querySelector('.srl-izgara [data-v="kule"]')?.getAttribute('aria-checked') === 'true'`);

      await git(a, 'profil', `document.querySelectorAll('[data-eniyi] li').length === 18 && !document.querySelector('[data-eniyi] .hn-eniyi-bos')`);
      assert.deepEqual(await a.al(tasma('.hn-profil')), [], 'profil taşıyor');
      await a.al(`document.querySelector('[data-eniyi]').scrollIntoView()`);
      await goruntu(a, `${ad}-profil`);
    });
  }

  test('misafir: kendi en iyisi; sunucu yokken bu tarayıcıdaki ilk beş; profilde oynanmayanlar', { timeout: 300_000 }, async t => {
    const { s, a, gelen } = await ac(t, EKRAN.telefon, { uye: false });
    await git(a, 'oyna/hesap', `!!WN.oyunT && ${hazirKutu('.gk')}`);
    assert.equal((await a.al(satirlar('.gk'))).length, 5);
    assert.match(await a.al(`${kutu('.gk')}.textContent`), /giriş yap/);
    await a.al(oyna(1500));
    await a.olana(`/Bu tarayıcıdaki en iyin: /.test(${kutu('.sk')}?.textContent)`, 20_000);
    assert.equal(gelen.length, 0);
    delete s.rpc.hn_siralama;
    await git(a, 'oyunlar', `!!document.querySelector('.liste')`);
    await git(a, 'oyna/hesap', `!!WN.oyunT && ${hazirKutu('.gk')}`);
    assert.equal(await a.al(`${kutu('.gk')}.dataset.hal`), 'kapali');
    assert.equal((await a.al(satirlar('.gk'))).length, 1);
    assert.match(await a.al(`${kutu('.gk')}.textContent`), /henüz açılmadı/);
    s.kapali = true;
    await git(a, 'oyna/kule', `!!WN.oyunT && ${hazirKutu('.gk')}`);
    assert.equal(await a.al(`${kutu('.gk')}.dataset.hal`), 'hata');
    assert.match(await a.al(`${kutu('.gk')}.textContent`), /Henüz sonucun yok/);
    await git(a, 'profil', `document.querySelectorAll('[data-eniyi] li').length === 18`);
    assert.equal(await a.al(`document.querySelectorAll('[data-eniyi] .hn-eniyi-bos').length`), 17);
    assert.match(await a.al(`document.querySelector('[data-eniyi] li[data-mod="hesap"]').textContent`), /bu tarayıcıda/);
  });

  for (const id of ['cay', 'dugme']) {
    test(`süren oyun ara durum gönderir, aynı değeri yinelemez (${id})`, { timeout: 180_000 }, async t => {
      const { a, gelen } = await ac(t, EKRAN.masaustu);
      await git(a, 'oyna/' + id, `!!WN.oyunT`);
      // Aralıklar kısaltılır; oyun durmuş değil, gerçek döngüsünde akar.
      await a.al(`(async () => { WN.araSn = 1; WN.araEnAz = 0; await WN.oyunT.basla(); })()`);
      await bekle(2500);
      assert.equal(gelen.length, 0, 'ilerleme yokken gönderilmez');
      const bas = () => a.al(`(async () => { for (let i = 0; i < 3; i++) { document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })); await new Promise(r => setTimeout(r, 600)); } return WN.oyunT.s.oyun.ozet().puan; })()`);
      const sayilan = async n => { for (let i = 0; i < 200 && gelen.length < n; i++) await bekle(30); await bekle(2500); return gelen.map(g => g.puan); };
      const ilk = await bas();
      assert.ok(ilk > 0);
      let l = await sayilan(1);
      assert.equal(l.at(-1), Math.floor(ilk));
      assert.equal(new Set(l).size, l.length, 'yinelenen değer ' + l);
      assert.ok(gelen.every(g => g.ayrinti.ara === 1), 'ara durum bitmiş oyun sayılmaz');
      // Değer değişmeden bekle, duraklat, sekmeyi arkaya al, çık, geri gel: hiçbiri yeni gönderim yapmaz.
      const n = l.length;
      await a.al(`document.querySelector('[data-dur]').click()`);
      await a.olana(`!!document.querySelector('dialog[open]')`);
      await a.al(`document.querySelector('dialog[open] [data-kapat=""]').click()`);
      await a.al(`(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; })()`);
      await git(a, 'oyunlar', `!!document.querySelector('.liste')`);
      await git(a, 'oyna/' + id, `!!WN.oyunT`);
      await a.al(`WN.oyunT.basla()`);
      await bekle(2500);
      await git(a, 'oyunlar', `!!document.querySelector('.liste')`);
      await bekle(500);
      assert.equal(gelen.length, n, 'aynı değer yeniden gitti: ' + gelen.map(g => g.puan));
      // Yeni ilerleme, sayfa kapanmadan çıkınca da gider.
      await git(a, 'oyna/' + id, `!!WN.oyunT`);
      await a.al(`(async () => { WN.araSn = 999; await WN.oyunT.basla(); })()`);
      await bekle(400);
      const son = await bas();
      await git(a, 'oyunlar', `!!document.querySelector('.liste')`);
      l = await sayilan(n + 1);
      assert.deepEqual(l.slice(n), [Math.floor(son)]);
    });
  }
});
