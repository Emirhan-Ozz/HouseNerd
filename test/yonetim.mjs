// NerdHouse yönetim paneli (web/assets/js/yonetim.js).   node --test test/yonetim.mjs
// Kurulu Chrome gerekir. Sunucu test/sahte-supabase.mjs; canlıya hiç gidilmez.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { duzenek } from './tarayici.mjs';

const D = duzenek();
const YETKISIZ = { ok: false, error: 'err_forbidden' };

async function kur(t, rol, { dil = 'tr', width = 390, height = 844, mobile = true } = {}) {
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
    hn_yonetim_oyuncu_sayfa: yetkili(({ p_ad, p_oyun }) => {
      if (p_oyun === null) return { ok: true, sahip: '00000000-0000-4000-8000-000000000001',
        son_giris: p_ad === 'ali' ? '2026-12-25T12:00:00Z' : null,
        takipci: 7, takip: 3, takip_ediliyor: p_ad === 'ali' };
      const bos = { ok: true, sahip: '00000000-0000-4000-8000-000000000001', oynama: 0, en_iyi: [], sonuclar: [], maclar: [] };
      if (p_oyun === 'runnerd') return { ...bos, oynama: 42, en_iyi: [{ mod: 'kosu', puan: 2380, olcu: 'puan' }],
        sonuclar: [{ mod: 'gunluk', puan: 120, durum: 'onayli', bitis: '2026-12-27T10:00:00Z' }],
        kayit: { veri: { simit: 18, rekor: 2380, uzak: 65, kiyafet: { '<b>kosucu': 1 }, gun: {} } } };
      if (p_oyun === 'fastnerd') return { ...bos, kayit: { veri: { para: 15, skor: { sonsuz: [{ p: 900 }, { p: 870 }] } } } };
      if (p_oyun === 'wordnerd') return { ...bos, oynama: 5, en_iyi: [{ mod: 'daily', puan: 2, dil: 'tr', olcu: 'deneme' }],
        maclar: [{ mod: 'bo3', puan: 2, rakip: 'veli', durum: 'galibiyet', bitis: '2026-12-27T13:00:00Z' }],
        wordnerd: { streak: { current: 3, best: 4 }, points: 700, achievements: [{ id: 'wins', unlocked: true }],
          items: [['title', 'nerdy', 'wins'], ['title', 'locked', 'future']] } };
      return bos;
    }),
  });
  const s = await o.ac('/web/', { ekran: { width, height, mobile }, hazir: `document.readyState === 'complete' && !!document.querySelector('.ek-hesap')?.checkVisibility()` });
  await s.al(`localStorage.setItem('wn_ui_lang', '${dil}')`);
  if (await s.al('document.documentElement.lang') !== dil) await s.yenile();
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
  for (const dil of ['tr', 'en']) test('huni tablosu gün ve oyun başına üç sayıyı gösterir, telefona sığar · ' + dil, async t => {
    const { o, s } = await kur(t, 'admin', { dil, width: 320 });
    o.s.rpc.hn_yonetim_huni = () => ({ ok: true, satirlar: [{ gun: '2026-12-29', oyun: 'runnerd', acildi: 40, bitti: 25, dondu: 7 }] });
    await s.olana(`document.getElementById('yonetim').checkVisibility()`);
    await s.al(`document.querySelector('dialog[open]')?.close()`);
    await s.bas('#yonetim');
    await s.bas('[data-sekme="huni"]');
    await s.olana(`!!document.querySelector('.yn-huni tbody tr')`);
    assert.deepEqual(await s.al(`[...document.querySelectorAll('.yn-huni tbody td')].map(e => e.textContent)`), ['40', '25', '7']);
    assert.match(await s.al(`document.querySelector('.yn-huni tbody th').textContent`), /RunNerd/);
    assert.equal(await s.al(`(e => e.scrollWidth <= e.clientWidth + 1)(document.querySelector('.yn-govde'))`), true);
  });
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
    assert.equal(await s.al(`!!document.querySelector('dialog.yn')`), false, 'panelin kodu üyeye inmez');
    await s.al(`import('/web/assets/js/yonetim.js').then(() => true)`);
    await s.bas('#yonetim');
    await s.olana(`document.querySelector('.yn-hata')?.textContent.includes('yönetici değil')`);
    for (const k of ['kelimeler', 'sozluk', 'skorlar']) { await s.bas(`[data-sekme="${k}"]`); await s.olana(`document.querySelector('.yn-hata')?.textContent.includes('yönetici değil')`); }
  });

  for (const dil of ['tr', 'en']) for (const ayar of [
    { dil, width: 320 }, { dil, width: 1440, height: 900, mobile: false },
  ]) {
    test(`oyuncu sayfası · ${ayar.dil}, ${ayar.width}px`, async t => {
      const { o, s } = await kur(t, 'admin', ayar);
      const tr = ayar.dil === 'tr';
      const icerik = '#yn-oyuncu-icerik';
      const icerir = yazi => s.olana(`document.querySelector('${icerik}')?.textContent.includes(${JSON.stringify(yazi)})`);
      await s.olana(`document.getElementById('yonetim').checkVisibility()`);
      await s.bas('#yonetim');
      await s.olana(`!!document.querySelector('.yn-kisa [data-oyuncu="ali"]')`);
      if (ayar.mobile !== false) {
        await s.bas('[data-sekme="uyeler"]');
        await s.olana(`!!document.querySelector('.yn-ara input')`);
        await s.al(`{ const i = document.querySelector('.yn-ara input'); i.value = 'ali'; i.dispatchEvent(new Event('input', { bubbles: true })); }`);
      }
      await s.bas('[data-oyuncu="ali"]');
      await icerir(tr ? 'Son giriş' : 'Last sign-in');
      await icerir(await s.al(`new Date('2026-12-25T12:00:00Z').toLocaleString('${tr ? 'tr-TR' : 'en-GB'}',
        { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })`));
      await icerir(tr ? 'Takipçi' : 'Followers');
      await icerir(tr ? 'Bu üyeyi takip ediyorsun.' : 'You follow this member.');
      const oyunlar = ['chessnerd', 'candynerd', 'noworrynerd', 'ballnerd', 'runnerd', 'fastnerd', 'blocknerd', 'fightnerd', 'tennisnerd', 'wordnerd'];
      assert.deepEqual(await s.al(`Array.from(document.querySelectorAll('[data-oyun]'), b => b.dataset.oyun)`), ['genel', ...oyunlar]);
      for (const oyun of oyunlar) {
        await s.bas(`[data-oyun="${oyun}"]`);
        await icerir(tr ? 'Oynama sayısı' : 'Games played');
        if (oyun !== 'wordnerd') await s.olana(`!!document.querySelector('[data-kayit-gunluk]')`);
        assert.equal(await s.al(`document.querySelector('.yn-govde').scrollWidth <= document.querySelector('.yn-govde').clientWidth`), true, oyun);
        if (oyun === 'runnerd') {
          await icerir(tr ? 'Simit18' : 'Simits18');
          await icerir('<b>kosucu');
          assert.equal(await s.al(`document.querySelector('.yn-oyuncu-kart dd b') === null`), true, 'eşya kimliği metin olarak gösterilir');
        }
        if (oyun === 'fastnerd') {
          await icerir(tr ? '900 puan' : '900 points');
          await icerir(tr ? 'İlerleme kaydından' : 'From the progress save');
        }
        if (oyun === 'wordnerd') {
          await icerir(tr ? '2 deneme' : '2 guesses');
          await icerir(tr ? 'Galibiyet' : 'Win');
          await icerir('nerdy');
          assert.equal(await s.al(`Array.from(document.querySelectorAll('.yn-oyuncu-kart dd')).some(el => el.textContent === 'locked')`), false);
        }
      }
      await s.al(`document.querySelector('[data-oyun="wordnerd"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }))`);
      await icerir(tr ? 'Katılma' : 'Joined');
      assert.equal(await s.al(`document.activeElement.dataset.oyun`), 'genel');
      await s.bas('[data-uyelere]');
      assert.equal(await s.al(`document.activeElement.dataset.oyuncu`), 'ali');
      if (ayar.mobile !== false) assert.equal(await s.al(`document.querySelector('.yn-ara input').value`), 'ali');
      assert.ok(o.s.istekler.some(x => x.govde.p_ad === 'ali' && x.govde.p_oyun === 'wordnerd'));
    });
  }

  test('oyuncu yönetiminde ad, sonuç görünürlüğü, sıfırlama ve silme', async t => {
    const { o, s, uyeler } = await kur(t, 'admin', { width: 320 });
    const rpc = o.s.rpc.hn_yonetim_oyuncu_sayfa;
    const sahip = '00000000-0000-4000-8000-000000000001';
    const once = { sahip, oyun: 'runnerd', surum: 1, veri: { simit: 18, rekor: 2380 } };
    const sonuc = { id: 's1', mod: 'kosu', puan: 2380, bitis: '2026-12-27T10:00:00Z', durum: 'onayli' };
    const diger = { ...sonuc, id: 's2', puan: 120 };
    let kayit = once, gunluk;
    o.s.rpc.hn_yonetim_oyuncu_sayfa = (a, u) => a.p_oyun === 'runnerd' ? { ...rpc(a, u), kayit } : rpc(a, u);
    o.s.rpc.hn_yonetim_oyuncu_oku = a => {
      assert.equal(a.p_tur, 'siralama');
      return [sonuc, diger];
    };
    o.s.rpc.hn_yonetim_oyuncu_yaz = a => {
      assert.equal(a.p_sahip, sahip);
      assert.equal(a.p_oyun, 'runnerd');
      if (a.p_tur === 'sonuc') {
        assert.equal(a.p_satir, sonuc.id);
        assert.deepEqual(a.p_once, sonuc);
        Object.assign(sonuc, a.p_yama);
        return { satir: sonuc };
      }
      assert.deepEqual(a.p_once, once);
      assert.deepEqual(a.p_yama, { veri: {} });
      kayit = { ...once, surum: 2, veri: a.p_yama.veri };
      gunluk = { id: 1, tur: 'kayit', onceki: once, yeni: kayit };
      return { satir: kayit, gunluk: 1 };
    };
    o.s.rpc.hn_yonetim_gunluk_oku = () => [gunluk];
    o.s.rpc.hn_yonetim_geri_al = a => {
      assert.equal(a.p_gunluk, gunluk.id);
      kayit = { ...gunluk.onceki, surum: 3 };
      return { satir: kayit };
    };
    o.s.rpc.hn_yonetim_ad_degistir = a => {
      assert.deepEqual(a, { p_sahip: sahip, p_once: 'ali', p_yeni: 'arif' });
      uyeler().find(u => u.username === 'ali').username = 'arif';
      return { ok: true, username: 'arif' };
    };
    o.s.rpc.hn_yonetim_hesap_sil = (a, u) => {
      assert.deepEqual(a, { p_sahip: sahip, p_ad: 'arif' });
      return o.s.rpc.admin_user_delete({ username: a.p_ad }, u);
    };
    const bekle = sec => s.olana(`!!document.querySelector(${JSON.stringify(sec)})`);
    const onay = 'dialog[open] [data-kapat="evet"]';
    const vazgec = 'dialog[open]:has([data-kapat="evet"]) .ek-satir [data-kapat=""]';
    const metin = sec => s.al(`document.querySelector(${JSON.stringify(sec)}).textContent`);
    await s.olana('document.getElementById("yonetim").checkVisibility()');
    await s.bas('#yonetim');
    await bekle('[data-oyuncu="ali"]');
    await s.bas('[data-oyuncu="ali"]');
    await bekle('[data-ad-degistir]');
    await s.bas('[data-ad-degistir]');
    await s.al(`document.querySelector('[data-ad-form] input').value = 'arif'`);
    await s.bas('[data-ad-form] [data-kapat]');
    await bekle(onay);
    assert.match(await metin('dialog[open]:has([data-kapat="evet"]) h2'), /Kaydetmeden/);
    await s.bas(vazgec);
    await s.bas('[data-ad-form] [type="submit"]');
    await s.olana(`document.querySelector('.yn-oyuncu-bas h3')?.textContent.includes('arif')`);
    await s.bas('[data-oyun="runnerd"]');
    await bekle('[data-skor-yonet]');
    await s.bas('[data-skor-yonet]');
    await bekle('[data-skor-durum="s1"]');
    await s.bas('[data-skor-durum="s1"]');
    await bekle(onay);
    assert.match(await metin('dialog[open]:has([data-kapat="evet"]) .ek-kutu p'), /arif · RunNerd · Koşu · 2[.\s]380/);
    assert.equal(sonuc.durum, 'onayli');
    await s.bas(onay);
    await s.olana(`document.querySelector('[data-skor-durum="s1"]')?.textContent.includes('geri getir')`);
    assert.equal(diger.durum, 'onayli');
    await s.bas('[data-skor-durum="s1"]');
    await bekle(onay);
    await s.bas(onay);
    await s.olana(`document.querySelector('[data-siralama-durum]')?.textContent.includes('geri getirildi')`);
    assert.equal(sonuc.durum, 'onayli');
    await s.bas('dialog:has([data-siralama-liste]) > [data-kapat]');

    await bekle('[data-kayit-sifirla]');
    await s.bas('[data-kayit-sifirla]');
    await bekle(onay);
    assert.equal(await metin(onay), 'Sil');
    assert.match(await metin('dialog[open]:has([data-kapat="evet"]) .ek-kutu p'), /açılan eşyaları.*İşlem günlüğünden/);
    await s.bas(vazgec);
    assert.equal(kayit, once);
    await s.olana('!document.querySelector("[data-kayit-sifirla]").disabled');
    await s.bas('[data-kayit-sifirla]');
    await bekle(onay);
    await s.bas(onay);
    await s.olana('document.querySelector("[data-kayit-gunluk]") && !document.querySelector("[data-kayit-sifirla]")');
    assert.deepEqual(gunluk.onceki, once);
    await s.bas('[data-kayit-gunluk]');
    await bekle('[data-kayit-geri]');
    await s.bas('[data-kayit-geri]');
    await bekle(onay);
    await s.bas(onay);
    await bekle('[data-kayit-sifirla]');
    assert.deepEqual(kayit.veri, once.veri);
    await s.bas('dialog:has(.yn-gunluk-liste) > [data-kapat]');

    await s.bas('[data-oyun="genel"]');
    const sil = '#yn-oyuncu-icerik [data-sil="arif"]';
    await bekle(sil);
    await s.bas(sil);
    await bekle(onay);
    assert.equal(await metin(onay), 'Sil');
    assert.match(await metin('dialog[open]:has([data-kapat="evet"]) .ek-kutu p'), /ilerlemesi.*sonuçlar.*takip/);
    assert.ok(uyeler().some(u => u.username === 'arif'));
    await s.bas(onay);
    await s.olana('!document.querySelector(".yn-oyuncu-bas") && !!document.querySelector(".yn-uyeler")');
    assert.ok(!uyeler().some(u => u.username === 'arif'));
  });

  test('oyuncu düzenlemesi eksiye düşmez, onayla kaydedilir ve günlükten geri alınır', async t => {
    const { o, s } = await kur(t, 'admin', { width: 320 });
    const rpc = o.s.rpc.hn_yonetim_oyuncu_sayfa;
    const sahip = '00000000-0000-4000-8000-000000000001';
    let kayit = { sahip, oyun: 'runnerd', surum: 1, veri: { simit: 18, rekor: 2380 } };
    const gunluk = [];
    function yaz(veri, geri_alinan = null) {
      const yeni = { ...kayit, surum: kayit.surum + 1, veri };
      const id = gunluk.length + 1;
      gunluk.unshift({ id, tur: 'kayit', onceki: kayit, yeni, geri_alinan, zaman: new Date().toISOString() });
      kayit = yeni;
      return { satir: yeni, gunluk: id };
    }
    o.s.rpc.hn_yonetim_oyuncu_sayfa = (a, u) => a.p_oyun === 'runnerd' ? { ...rpc(a, u), kayit } : rpc(a, u);
    o.s.rpc.hn_yonetim_oyuncu_yaz = a => {
      assert.equal(a.p_sahip, sahip);
      assert.equal(a.p_tur, 'kayit');
      assert.equal(a.p_satir, null);
      return JSON.stringify(a.p_once) === JSON.stringify(kayit) ? yaz(a.p_yama.veri) : { cakisma: true };
    };
    o.s.rpc.hn_yonetim_gunluk_oku = () => gunluk;
    o.s.rpc.hn_yonetim_geri_al = a => {
      const x = gunluk.find(g => g.id === a.p_gunluk);
      return yaz(x.onceki.veri, x.id);
    };
    await s.olana(`document.getElementById('yonetim').checkVisibility()`);
    await s.bas('#yonetim');
    await s.olana(`!!document.querySelector('[data-oyuncu="ali"]')`);
    await s.bas('[data-oyuncu="ali"]');
    await s.bas('[data-oyun="runnerd"]');
    const islem = '[data-kayit-islem="simit"]', onay = 'dialog[open] [data-kapat="evet"]';
    const bekle = sec => s.olana(`!!document.querySelector(${JSON.stringify(sec)})`);
    const deger = n => s.al(`{ const i = document.querySelector('.yn-kayit-form input'); i.value = ${n}; i.dispatchEvent(new Event('input', { bubbles: true })); }`);
    await bekle(islem);
    await s.bas(islem);
    await deger(19);
    await s.bas('.yn-kayit-form [value="al"]');
    await s.olana(`document.querySelector('.yn-kayit-form [role="alert"]')?.textContent.includes('eksiye')`);
    assert.equal(gunluk.length, 0);
    await s.bas('.yn-kayit-form [data-kapat]');
    await bekle(onay);
    assert.match(await s.al(`document.querySelector('${onay}').closest('.ek-kutu').textContent`), /Kaydetmeden/);
    await s.bas('dialog[open]:has([data-kapat="evet"]) .ek-satir [data-kapat=""]');
    await s.olana(`!document.querySelector('${onay}')`);
    await deger(8);
    await s.bas('.yn-kayit-form [value="al"]');
    await bekle(onay);
    assert.match(await s.al(`document.querySelector('${onay}').closest('.ek-kutu').textContent`), /18 → 10/);
    assert.equal(gunluk.length, 0);
    await s.bas(onay);
    await s.olana(`document.querySelector('#yn-oyuncu-icerik').textContent.includes('Simit10')`);
    assert.deepEqual(kayit.veri, { simit: 10, rekor: 2380 });
    await bekle('[data-kayit-gunluk]');
    await s.bas('[data-kayit-gunluk]');
    await bekle('[data-kayit-geri="1"]');
    await s.bas('[data-kayit-geri="1"]');
    await bekle(onay);
    assert.equal(kayit.veri.simit, 10);
    await s.bas(onay);
    await bekle('[data-kayit-geri="2"]');
    assert.equal(kayit.veri.simit, 18);
    await s.bas('dialog[open]:has(.yn-gunluk) > [data-kapat]');
    await bekle(islem);
    await s.bas(islem);
    await deger(4);
    await s.bas('.yn-kayit-form [value="ver"]');
    await bekle(onay);
    kayit = { ...kayit, surum: kayit.surum + 1, veri: { ...kayit.veri, simit: 23 } };
    await s.bas(onay);
    await s.olana(`document.querySelector('#yn-oyuncu-icerik').textContent.includes('Simit23')`);
    assert.equal(gunluk.length, 2);
  });

  test('kayıtsız oyuncuya kıyafet seçimi açılan eşyayı da aynı işlemle yazar', async t => {
    const { o, s } = await kur(t, 'admin', { dil: 'en', width: 320 });
    const rpc = o.s.rpc.hn_yonetim_oyuncu_sayfa;
    let kayit = null;
    o.s.rpc.hn_yonetim_oyuncu_sayfa = (a, u) => a.p_oyun === 'tennisnerd' ? { ...rpc(a, u), kayit } : rpc(a, u);
    o.s.rpc.hn_yonetim_oyuncu_yaz = a => {
      assert.equal(a.p_once, null);
      kayit = { veri: a.p_yama.veri, surum: 1 };
      return { satir: kayit, gunluk: 1 };
    };
    await s.olana(`document.getElementById('yonetim').checkVisibility()`);
    await s.bas('#yonetim');
    await s.olana(`!!document.querySelector('[data-oyuncu="ali"]')`);
    await s.bas('[data-oyuncu="ali"]');
    await s.bas('[data-oyun="tennisnerd"]');
    await s.olana(`!!document.querySelector('[data-kayit-islem="secim"]')`);
    await s.bas('[data-kayit-islem="secim"]');
    await s.al(`{ const e = document.querySelector('.yn-kayit-form select[name="grup"]'); e.value = 'sapka'; e.dispatchEvent(new Event('input', { bubbles: true })); }`);
    await s.al(`document.querySelector('.yn-kayit-form select[name="esya"]').value = 'classic'`);
    await s.bas('.yn-kayit-form [type="submit"]');
    const onay = 'dialog[open] [data-kapat="evet"]';
    await s.olana(`!!document.querySelector('${onay}')`);
    assert.match(await s.al(`document.querySelector('${onay}').closest('.ek-kutu').textContent`), /No hat → Ralli Rana’s hat/);
    assert.equal(kayit, null);
    await s.bas(onay);
    await s.olana(`document.querySelector('#yn-oyuncu-icerik')?.textContent.includes('sapka-classic')`);
    assert.deepEqual(kayit.veri, { secim: { sapka: 'classic' }, acik: { 'sapka-classic': 1 } });
  });

  test('oyuncu isteği tekrar denenir, eski sekmenin yanıtı yeni sekmeyi değiştirmez', async t => {
    const { o, s } = await kur(t, 'admin');
    const rpc = o.s.rpc.hn_yonetim_oyuncu_sayfa;
    let tamamla;
    o.s.rpc.hn_yonetim_oyuncu_sayfa = (a, u) => {
      if (a.p_oyun === 'runnerd') return new Promise(r => { tamamla = r; });
      return rpc(a, u);
    };
    await s.olana(`document.getElementById('yonetim').checkVisibility()`);
    await s.bas('#yonetim');
    await s.olana(`!!document.querySelector('[data-oyuncu="ali"]')`);
    await s.bas('[data-oyuncu="ali"]');
    await s.bas('[data-oyun="runnerd"]');
    await s.olana(`document.querySelector('#yn-oyuncu-icerik [role="status"]') !== null`);
    await s.bas('[data-oyun="wordnerd"]');
    await s.olana(`document.querySelector('#yn-oyuncu-icerik').textContent.includes('nerdy')`);
    tamamla({ ok: false, error: 'oyuncu_verisi_yok' });
    delete o.s.rpc.hn_yonetim_oyuncu_sayfa;
    await s.bas('[data-oyun="runnerd"]');
    await s.olana(`document.querySelector('#yn-oyuncu-icerik [role="alert"]')?.textContent.includes('sunucuda henüz açılmadı')`);
    o.s.rpc.hn_yonetim_oyuncu_sayfa = rpc;
    await s.bas('[data-oyuncu-yenile="runnerd"]');
    await s.olana(`document.querySelector('#yn-oyuncu-icerik').textContent.includes('kosucu')`);
  });
});
