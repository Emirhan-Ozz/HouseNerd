// ortak/js/siralama.js: gerçek hesap istemcisi ve IndexedDB, sahte sunucu.   node --test test/siralama.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { duzenek, kok } from './tarayici.mjs';

const v = (await readFile(join(kok, 'oyunlar/ortak/js/siralama.js'), 'utf8')).match(/hesap\.js\?v=(\d+)/)[1];
const sayfa = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>body { margin: 0; --surface: #fff; --surface-2: #eee; --text: #111; --muted: #555; --border: #ccc; --accent: #246; --on-accent: #fff; --accent-ink: #246; }</style>
<header><button type="button" class="ek-hesap">Giriş</button></header><main id="main"></main>
<script type="module">
  import * as H from '/oyunlar/ortak/js/hesap.js?v=${v}';
  import * as S from '/oyunlar/ortak/js/sonuc.js?v=${v}';
  import siralama from '/oyunlar/ortak/js/siralama.js?v=${v}';
  let dil = 'tr', kapat = null;
  const T = (tr, en) => (dil === 'en' ? en : tr);
  const modlar = [{ id: 'kosu', ad: ['Koşu', 'Run'] }, { id: 'gunluk', ad: ['Günlük', 'Daily'] }];
  const yaz = ({ puan, ayrinti }, { sayi }) => ({ deger: sayi(puan), ek: [ayrinti.metre !== undefined && sayi(ayrinti.metre) + ' m'] });
  document.querySelector('.ek-hesap').onclick = () => { window.girisAcildi = true; };
  window.H = H; window.S = S;
  window.ac = async (ek = {}) => {
    kapat?.();
    if (ek.dil) dil = ek.dil;
    kapat = await siralama(document.querySelector('#main'), { oyun: 'runnerd', T, modlar, yaz, ...ek });
  };
  ac();
</script>`;
const D = duzenek({ sayfalar: { '/s.html': sayfa } });

const hal = beklenen => `document.querySelector('.srl-sunucu')?.dataset.hal === '${beklenen}'`;
const metin = (b, q = '.srl') => b.al(`document.querySelector('${q}')?.textContent ?? ''`);
const tikla = (b, q) => b.al(`document.querySelector('${q}').click()`);

async function kur(t, ekran) {
  const { s, ac } = await D.tarayici(t);
  s.uye('ali', 'sifre123');
  const a = await ac('/s.html', { hazir: '!!document.querySelector(".srl-yerel h2")', ekran });
  return { s, a };
}

/** 60 oyunculuk liste; çağrıların parametreleri saklanır. */
function liste(s, { satir = {}, toplam = 60 } = {}) {
  const cagrilar = [];
  s.rpc.hn_siralama = (p, u) => {
    cagrilar.push(p);
    const n = Math.max(0, Math.min(p.p_boyut, toplam - (p.p_sayfa - 1) * p.p_boyut));
    const satirlar = Array.from({ length: n }, (_, i) => {
      const sira = (p.p_sayfa - 1) * p.p_boyut + i + 1;
      return { sira, ad: 'oyuncu' + sira, avatar: null, puan: 1000 - sira, t: '2026-12-27T10:00:00Z', ayrinti: { metre: 5 }, dogrulama: 'sinir', ben: false, ...satir };
    });
    return { ok: true, olcu: 'puan', yon: 'azalan', galibiyet: false, sayfa: p.p_sayfa, boyut: p.p_boyut, toplam, satirlar,
      ben: u ? { sira: 57, ad: 'ali', puan: 12, t: '2026-12-27T10:00:00Z', ayrinti: {}, dogrulama: 'sinir', ben: true } : null };
  };
  return cagrilar;
}

describe('ortak sıralama sayfası', { concurrency: 3 }, () => {
  before(D.ac);
  after(D.kapat);

  test('SQL yokken "henüz açılmadı", bu tarayıcıdaki sonuçlar; sunucu yokken hata ve yeniden dene', async t => {
    const { s, a } = await kur(t);
    await a.olana(hal('kapali'));
    assert.match(await metin(a), /Sıralama henüz açılmadı/);
    await a.al(`(() => { for (const [mod, puan] of [['kosu', 40], ['kosu', 90], ['gunluk', 7]]) S.bitir(S.basla('runnerd', mod), { puan, ayrinti: { metre: 3 } }); return ac(); })()`);
    await a.olana(`document.querySelectorAll('.srl-yerel li').length === 2`);
    assert.deepEqual(await a.al(`[...document.querySelectorAll('.srl-yerel .srl-deger')].map(e => e.textContent)`), ['90', '40']);
    // Modu henüz eklenmemiş sunucu da "açılmadı" sayılır.
    s.rpc.hn_siralama = () => ({ ok: false, error: 'err_bad_request' });
    await a.al('ac()');
    await a.olana(hal('kapali'));
    s.kapali = true;
    await a.al('ac()');
    await a.olana(hal('hata'));
    assert.match(await metin(a), /Sunucuya ulaşılamadı/);
    assert.equal(await a.al(`document.querySelectorAll('.srl-yerel li').length`), 2);
    s.kapali = false;
    liste(s, { toplam: 0 });
    await tikla(a, '[data-yeniden]');
    await a.olana(hal('bos'));
    assert.match(await metin(a), /Henüz sonuç yok/);
  });

  test('liste, sayfalama, dönem ve mod; misafir takip listesi istemez, üye kendi sırasını görür', async t => {
    const { s, a } = await kur(t);
    const cagrilar = liste(s);
    await a.al('ac()');
    await a.olana(hal('liste'));
    assert.equal(await a.al(`document.querySelectorAll('.srl-sunucu li').length`), 25);
    assert.equal(await a.al(`document.querySelectorAll('.srl-not [data-giris]').length`), 1);
    assert.match(await a.al(`document.querySelector('.srl-bilgi')?.getAttribute('aria-label') || ''`), /yalnızca süre ve üst sınır/);
    await tikla(a, '[data-giris]');
    assert.equal(await a.al('window.girisAcildi'), true);
    await tikla(a, '[data-sayfa="1"]');
    await a.olana(`document.querySelector('.srl-sayfa span')?.textContent === '2 / 3'`);
    await tikla(a, '[data-grup="donem"] [data-v="hafta"]');
    await a.olana(`document.querySelector('.srl-sayfa span')?.textContent === '1 / 3'`);
    assert.equal(cagrilar.at(-1).p_donem, 'hafta');
    const once = cagrilar.length;
    await tikla(a, '[data-grup="kapsam"] [data-v="takip"]');
    await a.olana(hal('giris'));
    assert.equal(cagrilar.length, once);
    // Girişle liste kendiliğinden yenilenir.
    await a.al(`H.gir('ali', 'sifre123')`);
    await a.olana(hal('liste'));
    assert.equal(cagrilar.at(-1).p_kapsam, 'takip');
    await a.olana(`!!document.querySelector('.srl-kendi li.srl-ben')`);
    assert.match(await metin(a, '.srl-kendi'), /Senin sıran.*57.*ali \(sen\)/s);
  });

  test('klavye: ok tuşları seçer, odak seçende kalır; İngilizce', async t => {
    const { s, a } = await kur(t);
    const cagrilar = liste(s);
    await a.al('ac()');
    await a.olana(hal('liste'));
    await a.al(`document.querySelector('[data-grup="mod"] [tabindex="0"]').focus()`);
    for (const type of ['keyDown', 'keyUp']) await a.komut('Input.dispatchKeyEvent', { type, key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
    await a.olana(`document.activeElement.dataset.v === 'gunluk' && document.activeElement.getAttribute('aria-checked') === 'true'`);
    await a.olana(hal('liste'));
    assert.equal(cagrilar.at(-1).p_mod, 'gunluk');
    assert.equal(await a.al(`document.querySelectorAll('[data-grup="mod"] [tabindex="0"]').length`), 1);
    await a.al(`ac({ dil: 'en' })`);
    await a.olana(hal('liste'));
    assert.match(await metin(a), /Leaderboard.*Everyone.*Following.*All time.*In this browser/s);
    assert.equal(await a.al(`document.querySelector('[data-grup="mod"] [aria-checked="true"]').textContent`), 'Daily');
  });

  test('telefonda uzun ad ve dev sayı taşmaz, ad HTML sayılmaz; yalnız geçmiş sayfası sunucuya sormaz', async t => {
    const { s, a } = await kur(t, { width: 320, height: 640, mobile: true });
    const cagrilar = liste(s, { satir: { ad: '<img src=x>' + 'W'.repeat(60), puan: 123456789012345680000, ayrinti: { metre: 987654321987 } } });
    await a.al('ac()');
    await a.olana(hal('liste'));
    await a.olana(`getComputedStyle(document.querySelector('.srl')).display === 'grid'`);
    assert.equal(await a.al(`document.querySelectorAll('.srl img').length`), 0);
    assert.ok(await a.al('document.documentElement.scrollWidth') <= 320, 'yatay taşma');
    assert.ok(await a.al(`[...document.querySelectorAll('.srl li, .srl button')].every(e => e.getBoundingClientRect().right <= 320)`));
    assert.match(await metin(a, '.srl-deger'), /E20/);
    const once = cagrilar.length;
    await a.al(`(async () => { S.bitir(S.basla('runnerd', 'kosu'), { sonuc: 'kazandi', rakip: 'Zeynep' }); await ac({ siralama: false }); })()`);
    await a.olana(`!!document.querySelector('.srl-yerel li')`);
    assert.match(await metin(a), /Maç geçmişi.*1 galibiyet.*Kazandın · Zeynep/s);
    assert.equal(await a.al(`!!document.querySelector('.srl-sunucu')`), false);
    assert.equal(cagrilar.length, once);
  });
});
