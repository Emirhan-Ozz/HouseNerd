// NerdHouse yönetim paneli (web/assets/js/yonetim.js).   node --test test/yonetim.mjs
// Kurulu Chrome gerekir. Sunucu test/sahte-supabase.mjs; canlıya hiç gidilmez.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { duzenek } from './tarayici.mjs';

const D = duzenek();
const YETKISIZ = { ok: false, error: 'err_forbidden' };

async function kur(t, rol) {
  const o = await D.tarayici(t);
  let uyeler = [
    { username: 'mudur', role: 'admin', at: '2026-12-21T10:00:00Z', played: 4, fixed: true },
    { username: 'ali', role: 'user', at: new Date().toISOString(), played: 2, fixed: false },
    { username: 'veli', role: 'user', at: new Date().toISOString(), played: 0, fixed: false },
  ];
  let kelimeler = ['kalem', 'kitap', 'istek'], sozluk = [{ word: 'ızgın', lang: 'tr', at: new Date().toISOString() }, { word: 'crwth', lang: 'en', at: new Date().toISOString() }];
  let skorlar = [{ id: 11, username: 'ali', lang: 'tr', mode: 'daily', words: ['kalem'], won: true, attempts: 4, at: new Date().toISOString() }, { id: 12, username: '<b>x', lang: 'en', mode: 'timed', words: ['crane'], won: false, attempts: 6, at: new Date().toISOString() }];
  const yedek = [], yetkili = f => (a, u) => (u?.role === 'admin' ? f(a) : YETKISIZ);
  o.s.uye('mudur', 'sifre123', { role: rol });
  Object.assign(o.s.rpc, {
    admin_users: yetkili(() => ({ ok: true, items: uyeler })),
    admin_user_delete: yetkili(a => { uyeler = uyeler.filter(u => u.username !== a.username); return { ok: true }; }),
    admin_words: yetkili(a => { const l = kelimeler.filter(k => k.includes(a.q || '')); return { ok: true, items: l, found: l.length, answers: kelimeler.length, valid: 9000 }; }),
    admin_word_save: yetkili(a => { if (kelimeler.includes(a.word)) return { ok: false, error: 'err_word_exists' }; kelimeler = [...kelimeler.filter(k => k !== a.old_word), a.word]; return { ok: true }; }),
    admin_word_remove: yetkili(a => { kelimeler = kelimeler.filter(k => k !== a.word); return { ok: true }; }),
    admin_dictionary: yetkili(() => ({ ok: true, items: sozluk })),
    admin_dictionary_review: yetkili(a => { sozluk = sozluk.filter(k => k.word !== a.word); return { ok: true }; }),
    admin_scores: yetkili(() => ({ ok: true, items: skorlar })),
    admin_score_delete: yetkili(a => { skorlar = skorlar.filter(k => k.id !== a.score_id); return { ok: true }; }),
    admin_backups: yetkili(() => ({ ok: true, items: yedek })),
    admin_backup_now: yetkili(() => { yedek.unshift({ id: yedek.length + 1, at: new Date().toISOString(), size: 2048 }); return { ok: true }; }),
  });
  const s = await o.ac('/web/', { ekran: { width: 390, height: 844, mobile: true }, hazir: `document.readyState === 'complete' && !!document.querySelector('.ek-hesap')?.checkVisibility()` });
  s.gorunur = () => s.al(`document.getElementById('yonetim').checkVisibility()`);
  s.bas = secici => s.al(`document.querySelector(${JSON.stringify(secici)}).click()`);
  assert.equal(await s.gorunur(), false, 'girişsizken düğme görünmez');
  await s.bas('.ek-hesap');
  await s.olana(`!!document.querySelector('.ek-hp input[name="sifre"]')`);
  await s.al(`for (const [ad, v] of [['ad', 'mudur'], ['sifre', 'sifre123']]) { const i = document.querySelector('.ek-hp input[name="' + ad + '"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }`);
  await s.bas('.ek-hp [type="submit"]');
  await s.olana(`document.querySelector('.ek-hesap').getAttribute('aria-label').includes('mudur')`);
  return { o, s, uyeler: () => uyeler, yedek, kelimeler: () => kelimeler, sozluk: () => sozluk, skorlar: () => skorlar };
}

describe('yönetim paneli', { concurrency: 1 }, () => {
  before(D.ac);
  after(D.kapat);
  test('yönetici özeti görür, üye arar ve siler, yedek alır', async t => {
    const { s, uyeler, yedek } = await kur(t, 'admin');
    await s.olana(`document.getElementById('yonetim').checkVisibility()`);
    await s.al(`document.querySelector('dialog[open]')?.close()`);
    await s.bas('#yonetim');
    await s.olana(`document.querySelector('.yn-uye-sayi')?.textContent === '3'`);
    await s.bas('[data-sekme="uyeler"]');
    await s.olana(`document.querySelectorAll('.yn-uyeler > li').length === 3`);
    assert.equal(await s.al(`!!document.querySelector('[data-sil="mudur"]')`), false, 'yönetici silinemez');
    await s.al(`{ const i = document.querySelector('.yn-ara input'); i.value = 'ali'; i.dispatchEvent(new Event('input', { bubbles: true })); }`);
    await s.olana(`document.querySelectorAll('.yn-uyeler > li').length === 1`);
    await s.bas('[data-sil="ali"]');
    await s.olana(`!!document.querySelector('dialog:not(.yn) [data-kapat="evet"]')`);
    assert.equal(uyeler().length, 3, 'onaydan önce silinmez');
    await s.bas('dialog:not(.yn) [data-kapat="evet"]');
    await s.olana(`!document.querySelector('[data-sil="ali"]') && !!document.querySelector('.yn-bos')`);
    assert.deepEqual(uyeler().map(u => u.username), ['mudur', 'veli']);
    await s.bas('[data-sekme="yedekler"]');
    await s.olana(`!!document.querySelector('[data-yedekle]')`);
    await s.bas('[data-yedekle]');
    await s.olana(`document.querySelectorAll('[data-indir]').length === 1`);
    assert.equal(yedek.length, 1);
  });

  test('kelime ekler, değiştirir, arar ve çıkarır; sözlüğü ve skoru onayla temizler', async t => {
    const { s, kelimeler, sozluk, skorlar } = await kur(t, 'admin');
    await s.olana(`document.getElementById('yonetim').checkVisibility()`);
    await s.al(`document.querySelector('dialog[open]')?.close()`);
    await s.al(`location.hash = '#yonetim/kelimeler'`); // WordNerd'deki eski yönetim adresi buraya yollar
    await s.olana(`document.querySelectorAll('.yn-kel li').length === 3`);
    const gonder = (form, deger) => s.al(`{ const f = document.querySelector('[data-form="${form}"]'); for (const [k, v] of Object.entries(${JSON.stringify(deger)})) f.elements[k].value = v; f.requestSubmit(); }`);
    await gonder('ekle', { word: 'kalem' });
    await s.olana(`document.querySelector('.ek-bil')?.textContent.includes('zaten listede')`);
    await gonder('ekle', { word: 'şeker' });
    await s.olana(`document.querySelectorAll('.yn-kel li').length === 4`);
    await gonder('degis', { old_word: 'kitap', word: 'kitab' });
    await s.olana(`document.querySelector('.yn-kel').textContent.includes('KİTAB')`);
    await s.al(`{ const i = document.querySelector('.yn-ara input'); i.value = 'iste'; i.dispatchEvent(new Event('input', { bubbles: true })); }`);
    await s.olana(`document.querySelectorAll('.yn-kel li').length === 1`);
    await s.bas('[data-cikar="istek"]');
    await s.olana(`!!document.querySelector('dialog:not(.yn) [data-kapat="evet"]')`);
    assert.ok(kelimeler().includes('istek'), 'onaydan önce çıkmaz');
    await s.bas('dialog:not(.yn) [data-kapat="evet"]');
    await s.olana(`!!document.querySelector('.yn-liste .yn-bos')`);
    assert.deepEqual(kelimeler(), ['kalem', 'şeker', 'kitab']);

    await s.bas('[data-sekme="sozluk"]');
    await s.olana(`document.querySelectorAll('.yn-sozluk li').length === 2`);
    await s.bas('[data-kalsin="ızgın"]');
    await s.olana(`document.querySelectorAll('.yn-sozluk li').length === 1`);
    assert.deepEqual(sozluk().map(k => k.word), ['crwth']);

    await s.bas('[data-sekme="skorlar"]');
    await s.olana(`document.querySelectorAll('.yn-skorlar li').length === 2`);
    assert.equal(await s.al(`!!document.querySelector('.yn-skorlar strong b')`), false, 'ad HTML olarak işlenmez');
    await s.bas('[data-skor="11"]');
    await s.olana(`!!document.querySelector('dialog:not(.yn) [data-kapat="evet"]')`);
    assert.equal(skorlar().length, 2, 'onaydan önce silinmez');
    await s.bas('dialog:not(.yn) [data-kapat="evet"]');
    await s.olana(`document.querySelectorAll('.yn-skorlar li').length === 1`);
    assert.deepEqual(skorlar().map(k => k.id), [12]);
    await s.al(`document.querySelector('.yn').close()`);
    await s.olana(`location.hash === ''`);
  });

  test('sıradan üyede düğme yoktur; zorla açılırsa sunucu geri çevirir', async t => {
    const { s } = await kur(t, 'user');
    assert.equal(await s.gorunur(), false);
    await s.bas('#yonetim');
    await s.olana(`document.querySelector('.yn-hata')?.textContent.includes('yönetici değil')`);
    for (const k of ['kelimeler', 'sozluk', 'skorlar']) { await s.bas(`[data-sekme="${k}"]`); await s.olana(`document.querySelector('.yn-hata')?.textContent.includes('yönetici değil')`); }
  });
});
