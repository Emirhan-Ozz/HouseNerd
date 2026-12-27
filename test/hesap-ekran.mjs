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
    s.ac = async () => {
      const profil = await s.al(`!document.querySelector('.ek-hesap').hasAttribute('aria-haspopup') && location.hash !== '#/profil'`);
      await s.tikla('.ek-hesap');
      if (profil) {
        await s.olana(`!!document.querySelector('.hn-profil [data-yerel] h2') && getComputedStyle(document.querySelector('.hn-profil')).display === 'grid'`);
        await s.tikla('.hn-profil [data-hesap-pencere]');
      }
      await s.olana(`!!document.querySelector('dialog.ek-hp[open]')`);
    };
    s.kapali = () => s.olana(`!document.querySelector('dialog.ek-hp') && !history.state?.ekHesap`);
    // Üstteki onay penceresi: oyunun kendi sor() penceresi
    s.onay = async (baslik, evet) => {
      await s.olana(`[...document.querySelectorAll('dialog[open]:not(.ek-hp)')].some(d => d.textContent.includes(${soz(baslik)}))`);
      await s.al(`[...document.querySelectorAll('dialog[open]:not(.ek-hp)')].at(-1).querySelector('[data-kapat="${evet ? 'evet' : ''}"]:not([aria-label])').click()`);
      // sor() ancak close olayı işlenip pencere DOM'dan kaldırılınca sonuçlanır.
      await s.olana(`![...document.querySelectorAll('dialog:not(.ek-hp)')].some(d => d.textContent.includes(${soz(baslik)}))`);
    };
    s.gir = async (ad, sifre) => { await s.yaz('ad', ad); await s.yaz('sifre', sifre); await s.tikla('.ek-hp [type="submit"]'); };
    s.cik = async () => {
      await s.ac();
      assert.equal(await s.al(`!!document.querySelector('.ek-hp-kod')`), false);
      await s.tikla('.ek-hp [data-cik]');
      await s.onay('Çıkış yapılsın mı?', true);
      await s.kapali();
      await s.olana(`document.querySelector('.ek-hesap').getAttribute('aria-label') === 'Giriş yap' && document.body.textContent.includes('Çıkış yapıldı.')`);
    };
    return s;
  };
  return o;
}
const sunucuIstegi = s => s.istekler.filter(u => u.includes('supabase'));

describe('giriş ekranı', { concurrency: 2 }, () => {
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
      assert.ok(!s.istekler.some(u => /\/(hesap|hesap-ekran)\.js\?/.test(u)));
      await s.ac();
      assert.equal(await s.al(`document.querySelector('.ek-hp [data-giris]').href`), 'https://emirhan-ozz.github.io/WordNerdRevolution/forgot.html');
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
      await s.tikla('.ek-hp [name="hatirla"]');
      await s.tikla('.ek-hp [type="submit"]');
      await s.olana(`document.querySelector('.ek-hp-kod')?.textContent === 'ABCD-1234-EF56'`);
      assert.equal(await s.al(`localStorage.getItem('wn_keep')`), 'true');
      assert.equal(await s.al(`JSON.stringify(localStorage).includes('ABCD-1234-EF56')`), false);
      for (let i = 0; i < 3; i++) await s.esc();
      await s.tikla('.ek-hp-x');
      await s.al(`window.geriGeldi = false; addEventListener('popstate', () => window.geriGeldi = true, { once: true })`);
      await s.al('history.back()');
      await s.olana(`window.geriGeldi && history.state?.ekHesap === 1`);
      assert.equal(await s.al(`document.querySelector('dialog.ek-hp[open] .ek-hp-kod')?.textContent`), 'ABCD-1234-EF56');
      await s.tikla('.ek-hp [data-kaydettim]');
      await s.kapali();
      await s.olana(`document.querySelector('.ek-hesap').getAttribute('aria-label') === 'Hesabın: veli'`);
      await s.cik();
      assert.equal(await s.al(`localStorage.getItem('wn_keep')`), null);
      // Menü kaydırılmadan düğmenin tamamı telefonda ve tablette ekranda kalmalı.
      for (const width of [320, 768, 862, 1440]) {
        await s.komut('Emulation.setDeviceMetricsOverride', { ...TELEFON, width, deviceScaleFactor: 1 });
        await s.olana(`(() => {
          const b = document.querySelector('.ek-hesap'), r = b.getBoundingClientRect();
          return r.left >= 0 && r.right <= ${width} && r.top >= 0 && r.bottom <= innerHeight && b.contains(document.elementFromPoint(r.left+r.width/2, r.top+r.height/2));
        })()`);
      }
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
    await s.tikla('.ek-hp [name="hatirla"]');
    await s.esc();
    await s.onay('Kaydetmeden çıkılsın mı?', false);
    await s.tikla('.ek-hp [name="hatirla"]');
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
    const satranc = await o.sekme('/oyunlar/chessnerd/#/oyna/ikili');
    await satranc.tikla('#bas');
    await satranc.olana(`!!document.querySelector('#main .oyun')`);
    await satranc.tikla('.ek-hesap');
    await satranc.olana(`document.body.textContent.includes('Oyun sürüyor.')`);
    assert.equal(await satranc.pencere(), false);
    const bulmaca = await o.sekme('/oyunlar/chessnerd/#/bulmaca/firtina');
    await bulmaca.olana(`!!document.getElementById('fSaat')`);
    await bulmaca.tikla('.ek-hesap');
    await bulmaca.olana(`document.body.textContent.includes('Oyun sürüyor.')`);
    assert.equal(await bulmaca.pencere(), false);
  });

  test('bir sitede girince öbürü de girili, çıkınca o da çıkar', async t => {
    const o = await tarayici(t);
    o.s.uye('ali', 'sifre123');
    const satranc = await o.sekme('/oyunlar/chessnerd/'), portal = await o.sekme('/web/');
    await satranc.komut('Page.bringToFront');
    await satranc.ac();
    await satranc.tikla('.ek-hp [name="hatirla"]');
    await satranc.gir('ali', 'sifre123');
    await satranc.kapali();
    await portal.komut('Page.bringToFront');
    await portal.olana(`document.querySelector('.ek-hesap').getAttribute('aria-label') === 'Hesabın: ali'`);
    assert.equal(await portal.al(`localStorage.getItem('wn_keep')`), 'true');
    const blok = await o.sekme('/oyunlar/blocknerd/'); // sonradan açılan da
    assert.equal(await blok.dugme(), 'Hesabın: ali');
    await blok.cik();
    for (const s of [satranc, portal]) {
      await s.komut('Page.bringToFront');
      await s.olana(`document.querySelector('.ek-hesap').getAttribute('aria-label') === 'Giriş yap'`);
    }
  });

  test('başka sekmede giriş taslağı silmez, çıkıştan vazgeçilebilir', async t => {
    const o = await tarayici(t);
    o.s.uye('ali', 'sifre123');
    const yarim = await o.sekme('/oyunlar/noworrynerd/');
    await yarim.ac();
    await yarim.yaz('ad', 'taslak');
    const portal = await o.sekme('/web/');
    await portal.ac();
    await portal.gir('ali', 'sifre123');
    await portal.kapali();
    await yarim.komut('Page.bringToFront');
    await yarim.olana(`document.querySelector('.ek-hp [type="submit"]')?.disabled`);
    assert.equal(await yarim.al(`document.querySelector('.ek-hp [name="ad"]').value`), 'taslak');
    await yarim.esc();
    await yarim.onay('Kaydetmeden çıkılsın mı?', true);
    await yarim.kapali();
    await portal.komut('Page.bringToFront');
    await portal.ac();
    await portal.tikla('.ek-hp [data-cik]');
    await portal.onay('Çıkış yapılsın mı?', false);
    assert.equal(await portal.dugme(), 'Hesabın: ali');
    await portal.esc();
    await portal.kapali();
    await portal.tikla('.ek-ark-d');
    assert.equal(await portal.al(`document.querySelector('#ekAd[readonly]')?.value`), 'ali');
    await portal.esc();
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
    const portal = await o.sekme('/web/');
    await portal.ac();
    await portal.tikla('.ek-hp [type="submit"]');
    assert.equal(await portal.hata(), 'Enter your username.');
  });

  test('klavye açıkken düğmeler görünür; klavyeyle gezilir', async t => {
    const o = await tarayici(t), s = await o.sekme('/oyunlar/ballnerd/');
    await s.ac();
    const { nodes } = await s.komut('Accessibility.getFullAXTree');
    for (const [rol, ad] of [['dialog', 'Giriş yap'], ['textbox', 'Kullanıcı adı'], ['textbox', 'Şifre'], ['checkbox', 'Beni hatırla'], ['button', 'Misafir olarak devam et']]) {
      assert.ok(nodes.some(n => n.role?.value === rol && n.name?.value.startsWith(ad)), ad);
    }
    const gorunur = () => s.al(`[...document.querySelectorAll('.ek-hp-alt button')].every(b => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= visualViewport.height + 0.5 && b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); })`);
    assert.equal(await gorunur(), true);
    // Android Chrome klavye açılınca yalnızca görünen alanı küçültür; dvh değişmez.
    for (const h of [430, 260, 200]) {
      await s.al(`Object.defineProperty(visualViewport, 'height', { configurable: true, get: () => ${h} }); visualViewport.dispatchEvent(new Event('resize'))`);
      for (const sek of ['giris', 'kayit']) {
        await s.al(`document.querySelector('.ek-hp [data-sek="${sek}"]').click(); document.querySelector('.ek-hp form').requestSubmit()`);
        await s.olana(`document.querySelector('.ek-hp').getBoundingClientRect().bottom <= ${h}`);
        assert.equal(await gorunur(), true, sek + ' ' + h);
      }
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
      await s.komut('Page.close');
    }
    assert.ok(await ilk.al(`localStorage.getItem('wn_auth')`));
  });
});
