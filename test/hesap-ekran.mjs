// Giriş ekranı (ortak/js/hesap-ekran.js) portalda ve 9 oyunda, telefon boyutunda.   node --test test/hesap-ekran.mjs
// Kurulu Chrome gerekir. Sunucu test/sahte-supabase.mjs; canlıya hiç gidilmez.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { duzenek } from './tarayici.mjs';

const SITELER = ['/web/', ...['ballnerd', 'blocknerd', 'candynerd', 'chessnerd', 'fastnerd', 'fightnerd', 'noworrynerd', 'runnerd', 'tennisnerd'].map(o => `/oyunlar/${o}/`)];
const TELEFON = { width: 390, height: 844, mobile: true };
const D = duzenek();
const soz = v => JSON.stringify(v);

async function tarayici(t) {
  const o = await D.tarayici(t);
  o.sekme = async (yol, ekran = TELEFON) => {
    const s = await o.ac(yol, { ekran, hazir: `document.readyState === 'complete' && !!document.querySelector('.ek-hesap')?.checkVisibility()` });
    s.dugme = () => s.al(`document.querySelector('.ek-hesap').getAttribute('aria-label')`);
    s.pencere = () => s.al(`!!document.querySelector('dialog.ek-hp[open]')`);
    s.hata = () => s.al(`document.querySelector('.ek-hp-hata')?.textContent ?? ''`);
    // Gerçek dokunuş: düğmenin üstünde başka bir şey duruyorsa test düşer.
    s.tikla = async secici => {
      const n = await s.olana(`(() => { const e = document.querySelector(${soz(secici)}); if (!e?.checkVisibility()) return null; e.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, u = document.elementFromPoint(x, y); return e.contains(u) ? { x, y } : null; })()`);
      for (const type of ['mousePressed', 'mouseReleased']) await s.komut('Input.dispatchMouseEvent', { type, ...n, button: 'left', clickCount: 1 });
    };
    s.tus = async (key, code = key, kod = 0, text) => {
      await s.komut('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key, code, windowsVirtualKeyCode: kod, ...(text && { text }) });
      await s.komut('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: kod });
    };
    s.esc = () => s.tus('Escape', 'Escape', 27);
    s.enter = () => s.tus('Enter', 'Enter', 13, '\r');
    s.yaz = (ad, deger) => s.al(`{ const i = document.querySelector('.ek-hp input[name="${ad}"]'); i.value = ${soz(deger)}; i.dispatchEvent(new Event('input', { bubbles: true })); }`);
    s.ac = async () => { await s.tikla('.ek-hesap'); await s.olana(`!!document.querySelector('dialog.ek-hp[open]')`); };
    s.kapali = () => s.olana(`!document.querySelector('dialog.ek-hp')`);
    // Üstteki onay penceresi: oyunun kendi sor() penceresi
    s.onay = async (baslik, evet) => {
      await s.olana(`[...document.querySelectorAll('dialog[open]:not(.ek-hp)')].some(d => d.textContent.includes(${soz(baslik)}))`);
      await s.al(`[...document.querySelectorAll('dialog[open]:not(.ek-hp)')].at(-1).querySelector('[data-kapat="${evet ? 'evet' : ''}"]:not([aria-label])').click()`);
      await s.olana(`!document.querySelector('dialog[open]:not(.ek-hp)')`);
    };
    s.gir = async (ad, sifre) => { await s.yaz('ad', ad); await s.yaz('sifre', sifre); await s.tikla('.ek-hp [type="submit"]'); };
    s.cik = async () => {
      await s.ac();
      await s.tikla('.ek-hp [data-cik]');
      await s.onay('Çıkış yapılsın mı?', true);
      await s.kapali();
      await s.olana(`document.querySelector('.ek-hesap').getAttribute('aria-label') === 'Giriş yap'`);
    };
    return s;
  };
  return o;
}
const sunucuIstegi = s => s.istekler.filter(u => u.includes('supabase'));

describe('giriş ekranı', { concurrency: 3 }, () => {
  before(D.ac);
  after(D.kapat);

  for (const yol of SITELER) {
    test(`${yol}: misafir, yanlış şifre, giriş, çıkış, kayıt`, async t => {
      const o = await tarayici(t);
      o.s.uye('ali', 'sifre123');
      const s = await o.sekme(yol);

      // Misafir: açılışta pencere yok, sunucuya ve kitaplığa gidilmez.
      assert.equal(await s.pencere(), false);
      assert.equal(await s.dugme(), 'Giriş yap');
      await s.ac();
      await s.tikla('.ek-hp [data-kapat="misafir"]');
      await s.kapali();
      assert.equal(await s.dugme(), 'Giriş yap');
      assert.deepEqual(sunucuIstegi(s), []);

      // Yanlış şifre, sonra doğrusu (Enter ile)
      await s.ac();
      await s.gir('ali', 'yanlis1');
      await s.olana(`document.querySelector('.ek-hp-hata').textContent === 'Kullanıcı adı veya şifre yanlış.'`);
      assert.equal(await s.al(`document.activeElement.name + ' ' + document.activeElement.getAttribute('aria-invalid')`), 'sifre true');
      await s.yaz('sifre', 'sifre123');
      await s.enter();
      await s.kapali();
      await s.olana(`document.querySelector('.ek-hesap').getAttribute('aria-label') === 'Hesabın: ali'`);
      await s.cik();
      assert.equal(await s.al(`localStorage.getItem('wn_auth')`), null);

      // Kayıt: kod bir kez görünür, "Kaydettim" denmeden kapanmaz.
      await s.ac();
      await s.tikla('.ek-hp [data-sek="kayit"]');
      for (const [a, d] of [['ad', 'veli'], ['sifre', 'sifre123'], ['sifre2', 'baska12']]) await s.yaz(a, d);
      await s.tikla('.ek-hp [type="submit"]');
      assert.equal(await s.hata(), 'Şifreler aynı değil.');
      await s.yaz('sifre2', 'sifre123');
      await s.tikla('.ek-hp [type="submit"]');
      await s.olana(`document.querySelector('.ek-hp-kod')?.textContent === 'ABCD-1234-EF56'`);
      for (let i = 0; i < 3; i++) await s.esc();
      await s.tikla('.ek-hp-x');
      await s.al('history.back()');
      await s.olana(`history.state?.ekHesap === 1`);
      assert.equal(await s.al(`document.querySelector('dialog.ek-hp[open] .ek-hp-kod')?.textContent`), 'ABCD-1234-EF56');
      await s.tikla('.ek-hp [data-kaydettim]');
      await s.kapali();
      await s.olana(`document.querySelector('.ek-hesap').getAttribute('aria-label') === 'Hesabın: veli'`);
      await s.cik();
    });
  }

  test('yarım form: Esc, kapat ve geri tuşu sorar; sayfa değişmez', async t => {
    const o = await tarayici(t), s = await o.sekme('/oyunlar/blocknerd/');
    const adres = await s.al('location.href');
    await s.ac();
    await s.esc(); // boş form sormadan kapanır
    await s.kapali();
    await s.ac();
    await s.al('history.back()'); // boş formda geri: yalnızca pencere kapanır
    await s.kapali();
    assert.equal(await s.al('location.href'), adres);

    await s.ac();
    await s.yaz('ad', 'al');
    for (const kapat of [() => s.esc(), () => s.tikla('.ek-hp-x'), () => s.al('history.back()'), () => s.tikla('.ek-hp [data-kapat="misafir"]')]) {
      await kapat();
      await s.onay('Kaydetmeden çıkılsın mı?', false);
      assert.equal(await s.al(`document.querySelector('.ek-hp input[name="ad"]').value`), 'al');
      assert.equal(await s.pencere(), true);
    }
    // Oyunun sayfa değişince yaptığı "bütün pencereleri kapat" da formu sessizce atmaz.
    await s.al(`document.querySelectorAll('dialog[open]').forEach(d => d.close())`);
    await s.onay('Kaydetmeden çıkılsın mı?', false);
    assert.equal(await s.pencere(), true);
    await s.al('history.back()');
    await s.onay('Kaydetmeden çıkılsın mı?', true);
    await s.kapali();
    assert.equal(await s.al('location.href'), adres);
    assert.equal(await s.al('history.state?.ekHesap ?? null'), null);
  });

  test('oyun sürerken açılmaz', async t => {
    const o = await tarayici(t), s = await o.sekme('/oyunlar/candynerd/');
    await s.al(`document.documentElement.classList.add('oyunda'); document.querySelector('.ek-hesap').click()`);
    await s.olana(`document.body.textContent.includes('Oyun sürüyor.')`);
    assert.equal(await s.al(`!!document.querySelector('dialog.ek-hp')`), false);
  });

  test('bir sitede girince öbürü de girili, çıkınca o da çıkar', async t => {
    const o = await tarayici(t);
    o.s.uye('ali', 'sifre123');
    const satranc = await o.sekme('/oyunlar/chessnerd/'), portal = await o.sekme('/web/');
    await satranc.ac();
    await satranc.gir('ali', 'sifre123');
    await satranc.kapali();
    await portal.olana(`document.querySelector('.ek-hesap').getAttribute('aria-label') === 'Hesabın: ali'`);
    const blok = await o.sekme('/oyunlar/blocknerd/'); // sonradan açılan da
    assert.equal(await blok.dugme(), 'Hesabın: ali');
    await blok.cik();
    for (const s of [satranc, portal]) await s.olana(`document.querySelector('.ek-hesap').getAttribute('aria-label') === 'Giriş yap'`);
  });

  test('İngilizce metinler ve alan denetimi', async t => {
    const o = await tarayici(t);
    o.s.uye('ali', 'sifre123');
    const s = await o.sekme('/oyunlar/noworrynerd/');
    await s.al(`localStorage.setItem('wn_ui_lang', 'en')`);
    await s.yenile();
    assert.equal(await s.dugme(), 'Sign in');
    await s.ac();
    await s.tikla('.ek-hp [type="submit"]');
    assert.equal(await s.hata(), 'Enter your username.');
    await s.gir('ali', 'wrong12');
    await s.olana(`document.querySelector('.ek-hp-hata').textContent === 'Wrong username or password.'`);
    await s.tikla('.ek-hp [data-sek="kayit"]');
    await s.yaz('ad', 'ş'); await s.tikla('.ek-hp [type="submit"]');
    assert.match(await s.hata(), /^Username must be 3-20/);
    await s.yaz('ad', 'Ali'); await s.yaz('sifre', '123'); await s.tikla('.ek-hp [type="submit"]');
    assert.equal(await s.hata(), 'Password must be at least 6 characters.');
    await s.yaz('sifre', 'sifre123'); await s.yaz('sifre2', 'sifre123'); await s.tikla('.ek-hp [type="submit"]');
    await s.olana(`document.querySelector('.ek-hp-hata').textContent === 'That username is taken.'`);
    o.s.kapali = true;
    await s.tikla('.ek-hp [type="submit"]');
    await s.olana(`document.querySelector('.ek-hp-hata').textContent.startsWith('Could not reach the server.')`);
  });

  test('klavye açıkken düğmeler görünür; klavyeyle gezilir', async t => {
    const o = await tarayici(t), s = await o.sekme('/oyunlar/ballnerd/');
    await s.ac();
    const gorunur = () => s.al(`[...document.querySelectorAll('.ek-hp-alt button')].every(b => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= visualViewport.height + 0.5 && b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); })`);
    assert.equal(await gorunur(), true);
    // Android Chrome klavye açılınca yalnızca görünen alanı küçültür; dvh değişmez.
    await s.al(`Object.defineProperty(visualViewport, 'height', { configurable: true, get: () => 430 }); visualViewport.dispatchEvent(new Event('resize'))`);
    for (const sek of ['giris', 'kayit']) {
      await s.al(`document.querySelector('.ek-hp [data-sek="${sek}"]').click()`);
      await s.olana(`document.querySelector('.ek-hp').getBoundingClientRect().bottom <= 430`);
      assert.equal(await gorunur(), true, sek);
    }
    // Sekme tuşu pencerenin içinde kalır ve her alana ulaşır.
    await s.al(`document.querySelector('.ek-hp input[name="ad"]').focus()`);
    const gezilen = [];
    for (let i = 0; i < 14; i++) {
      await s.tus('Tab', 'Tab', 9);
      gezilen.push(await s.al(`(() => { const a = document.activeElement; return a === document.body ? '' : !a.closest('.ek-hp') ? 'DIŞARIDA' : a.name || a.dataset.kapat || a.dataset.sek || a.type; })()`));
    }
    for (const ad of ['sifre', 'sifre2', 'hatirla', 'submit', 'misafir', 'ad']) assert.ok(gezilen.includes(ad), `${ad}: ${gezilen}`);
    assert.ok(!gezilen.includes('DIŞARIDA'), String(gezilen));
  });

  test('ağ kapalıyken bütün siteler hatasız açılır, oturum durur', { timeout: 60_000 }, async t => {
    const o = await tarayici(t);
    o.s.uye('ali', 'sifre123');
    const ilk = await o.sekme('/web/');
    await ilk.ac();
    await ilk.gir('ali', 'sifre123');
    await ilk.kapali();
    o.s.kapali = true;
    for (const yol of SITELER) {
      const s = await o.sekme(yol);
      await s.olana(`!!document.querySelector('#main, #daireler')?.firstElementChild`);
      assert.equal(await s.dugme(), 'Hesabın: ali', yol);
    }
    assert.ok(await ilk.al(`localStorage.getItem('wn_auth')`));
  });
});
