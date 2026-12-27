// ortak/js/hesap.js ile WordNerd'ün kendi boot.js + auth.js dosyaları, aynı localStorage üstünde iki sekmede.   node --test test/hesap.mjs
// Kurulu Chrome gerekir. *.supabase.co istekleri kesilip test/sahte-supabase.mjs ile cevaplanır; canlıya hiç gidilmez.
// WordNerd yalnızca okunur; yeri WORDNERD ortam değişkeniyle verilebilir. Yoksa testler atlanır.
// HESAP_UZUN=1: süresi dolmuş anahtarla çevrimdışı açılış da denenir (supabase-js 30 saniye yeniden dener).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { duzenek, kok } from './tarayici.mjs';

const wn = resolve(process.env.WORDNERD ?? join(kok, '..', 'DencoreX', 'urunler', 'wordnerd'), 'web');
const atla = existsSync(join(wn, 'assets', 'js', 'auth.js')) ? false : `WordNerd bulunamadı: ${wn} (WORDNERD ile ver)`;
const DK = 60_000;

const sayfalar = {
  '/bizim.html': `<!doctype html><meta charset="utf-8"><script type="module">
    import * as H from '/oyunlar/ortak/js/hesap.js';
    window.olaylar = []; H.degisince(m => olaylar.push(m?.username ?? null)); window.H = H;
  </script>`,
  '/wn/index.html': `<!doctype html><html><head><meta charset="utf-8">
    <script src="assets/js/boot.js"></script>
    <script defer src="assets/js/config.js"></script>
    <script defer src="assets/js/vendor/supabase.js"></script>
    <script defer src="assets/js/auth.js"></script></head><body></body></html>`,
};

// konsol: false, çünkü supabase-js bozuk wn_auth'u kendisi console.error ile bildirir.
const D = duzenek({ sayfalar, dizinler: [['/wn/', wn], ['/', kok]], konsol: false });
// WordNerd sayfası kullanıcı değişince kendini bir kez yeniler; durulana kadar beklenir.
const HAZIR = yol => ({ hazir: yol.startsWith('/wn/') ? `document.readyState === 'complete' && window.WN?.ready?.then(yeniliyor => !yeniliyor)` : `!!window.H` });
async function tarayici(t, ayar) {
  const o = await D.tarayici(t, ayar);
  return { s: o.s, ac: yol => o.ac(yol, HAZIR(yol)) };
}

const depo = (sekme, anahtar) => sekme.al(`JSON.parse(localStorage.getItem('${anahtar}'))`);
const benAdi = sekme => sekme.al('H.ben()?.username ?? null');
const wnAdi = sekme => sekme.al('WN.me?.username ?? null');
const olay = (sekme, ad) => sekme.olana(`olaylar.at(-1) === ${JSON.stringify(ad)}`);

/** İki sekme, "ali" bizim sekmede girmiş, WordNerd sekmesi de onu görüyor. */
async function girmis(t, { rol = 'user', hatirla, omur } = {}) {
  const o = await tarayici(t, { omur });
  o.u = o.s.uye('ali', 'sifre123', { role: rol });
  o.s.rpc.hn_kim = (_, u) => u ? u.ad : { hataDurumu: 401, code: '42501' };
  o.biz = await o.ac('/bizim.html');
  assert.equal(await o.biz.al(`H.gir('ali', 'sifre123', ${hatirla}).then(r => r.ben?.username)`), 'ali');
  o.onlar = await o.ac('/wn/index.html');
  assert.equal(await wnAdi(o.onlar), 'ali');
  return o;
}
const eskit = (sekme, dakika) => sekme.al(`localStorage.setItem('wn_seen', Date.now() - ${dakika * DK})`);
const anahtariEskit = sekme => sekme.al(`{ const o = JSON.parse(localStorage.getItem('wn_auth')); o.expires_at = Math.floor(Date.now() / 1000) - 60;
  localStorage.setItem('wn_auth', JSON.stringify(o)); }`);

describe('ortak hesap', { skip: atla }, () => {
  before(async () => { if (!atla) await D.ac(); });
  after(D.kapat);

  test('kitaplık WordNerd\'ünkiyle aynı', async () => {
    const yazi = async y => (await readFile(y, 'utf8')).replace(/\r\n/g, '\n');
    assert.equal(await yazi(join(kok, 'oyunlar/ortak/js/vendor/supabase.js')), await yazi(join(wn, 'assets/js/vendor/supabase.js')));
  });

  test('misafir kitaplığı indirmez, sunucuya gitmez', async t => {
    const o = await tarayici(t), biz = await o.ac('/bizim.html');
    assert.equal(await biz.al('H.hazir()'), null);
    assert.equal(await biz.al('H.uyeMi()'), false);
    assert.deepEqual(biz.istekler.filter(u => /supabase/.test(u)), []);
  });

  test('giriş: bizden WordNerd\'e, WordNerd\'den bize; çıkış da öyle', async t => {
    const o = await tarayici(t);
    o.s.uye('ali', 'sifre123', { avatar: { renk: 'mavi' } });
    const biz = await o.ac('/bizim.html'), onlar = await o.ac('/wn/index.html');

    assert.deepEqual(await biz.al(`H.gir('ali', 'yanlis1')`), { hata: 'giris' });
    assert.equal(await depo(biz, 'wn_auth'), null);
    assert.equal(await biz.al(`H.gir(' Ali ', 'sifre123').then(r => r.ben.username)`), 'ali');
    assert.deepEqual(Object.keys(await depo(biz, 'wn_me')), ['id', 'username', 'role', 'is_demo', 'avatar']);
    assert.ok(Date.now() - await depo(biz, 'wn_seen') < 5000);
    assert.equal(await depo(biz, 'wn_keep'), null);
    await olay(biz, 'ali');
    await onlar.yenile();
    assert.equal(await wnAdi(onlar), 'ali');
    assert.equal(await onlar.al('WN.expired'), false);

    await biz.al('H.cik()');
    await olay(biz, null);
    for (const a of ['wn_auth', 'wn_me', 'wn_keep']) assert.equal(await depo(biz, a), null, a);
    await onlar.yenile();
    assert.equal(await wnAdi(onlar), null);

    assert.equal(await onlar.al(`WN.signIn('ali', 'sifre123', true)`), null);
    await olay(biz, 'ali');
    assert.equal(await depo(biz, 'wn_keep'), true);
    assert.equal(await biz.al(`H.rpc('hn_yok').then(r => r.hata)`), 'fonksiyon');

    await onlar.al('WN.signOut()');
    await olay(biz, null);
    assert.equal(await benAdi(biz), null);
  });

  // supabase-js 2.121 sekmeler arasında kilit kullanmaz: iki istek gidebilir, sunucunun 10 saniyelik yeniden kullanım süresi oturumu korur.
  test('yenileme: iki sekme aynı anda, oturum düşmez', async t => {
    const o = await girmis(t);
    await anahtariEskit(o.biz);
    const onceki = (await depo(o.biz, 'wn_auth')).refresh_token;
    const [biz, onlar] = await Promise.all([o.biz.al(`H.rpc('hn_kim')`), o.onlar.al(`WN.rpc('hn_kim')`)]);
    assert.deepEqual([biz, onlar], [{ veri: 'ali' }, 'ali']);
    const istek = o.s.sayi('/auth/v1/token', 'refresh_token');
    assert.ok(istek === 1 || istek === 2, `yenileme isteği: ${istek}`);
    assert.equal(await benAdi(o.biz), 'ali');
    assert.notEqual((await depo(o.biz, 'wn_auth')).refresh_token, onceki);
    await anahtariEskit(o.biz);
    assert.equal(await o.onlar.al(`WN.rpc('hn_kim')`), 'ali');
    assert.deepEqual(await o.biz.al(`H.rpc('hn_kim')`), { veri: 'ali' });
  });

  test('sunucu oturumu düşürürse iki sitede de düşer', async t => {
    const o = await girmis(t);
    o.s.dusur('ali');
    await anahtariEskit(o.biz);
    assert.deepEqual(await o.biz.al(`H.rpc('hn_kim')`), { hata: 'oturum' });
    await olay(o.biz, null);
    assert.equal(await depo(o.biz, 'wn_auth'), null);
    await o.onlar.yenile();
    assert.equal(await wnAdi(o.onlar), null);
  });

  test('süre dolması: kapalıyken geçen 30 dakika, iki yönde', async t => {
    const o = await girmis(t);
    // Bizim site açılırken
    await eskit(o.biz, 29);
    await o.biz.yenile();
    assert.equal(await benAdi(o.biz), 'ali');
    assert.ok(Date.now() - await depo(o.biz, 'wn_seen') < 5000, 'açılış da işlem sayılır');
    await eskit(o.biz, 31);
    await o.biz.yenile();
    assert.equal(await benAdi(o.biz), null);
    assert.equal(await o.biz.al('H.suresiDoldu()'), true);
    await o.biz.olana(`localStorage.getItem('wn_auth') === null`);
    await o.onlar.yenile();
    assert.equal(await wnAdi(o.onlar), null);
    // WordNerd açılırken
    await o.biz.al(`H.gir('ali', 'sifre123')`);
    await eskit(o.biz, 31);
    await o.onlar.yenile();
    assert.equal(await o.onlar.al('WN.expired'), true);
    await olay(o.biz, null);
  });

  test('süre dolması: açık sekme; beni hatırla ve yönetici', async t => {
    const o = await girmis(t);
    await eskit(o.biz, 31);
    await o.biz.al('H.dokun()'); // bilgisayar uyandı, ilk tıklama oturumu diriltmez
    await olay(o.biz, null);
    await o.biz.olana(`localStorage.getItem('wn_auth') === null`);

    await o.biz.al(`H.gir('ali', 'sifre123', true)`);
    await eskit(o.biz, 600);
    await o.biz.yenile();
    assert.equal(await benAdi(o.biz), 'ali');
    await o.onlar.yenile();
    assert.equal(await wnAdi(o.onlar), 'ali');

    o.s.uye('mudur', 'sifre123', { role: 'admin' });
    await o.biz.al(`H.gir('mudur', 'sifre123', true)`);
    await eskit(o.biz, 31);
    await o.biz.yenile();
    assert.equal(await benAdi(o.biz), null);
  });

  test('wn_me yokken süresi geçmiş oturum profil gelince kapanır', async t => {
    const o = await girmis(t);
    await o.biz.al(`localStorage.removeItem('wn_me')`);
    await eskit(o.biz, 31);
    await o.biz.yenile();
    assert.equal(await o.biz.al('H.hazir()'), null);
    await o.biz.olana(`localStorage.getItem('wn_auth') === null`);
  });

  test('çevrimdışı açılış oturumu düşürmez', { timeout: 60_000 }, async t => {
    const o = await girmis(t);
    o.s.kapali = true;
    await o.biz.yenile();
    assert.equal(await benAdi(o.biz), 'ali');
    assert.equal(await o.biz.al('H.hazir().then(m => m.username)'), 'ali');
    assert.deepEqual(await o.biz.al(`H.rpc('hn_kim')`), { hata: 'sunucu' });
    assert.deepEqual(await o.biz.al(`H.fonksiyon('register')`), { hata: 'sunucu' });
    assert.ok(await depo(o.biz, 'wn_auth'));
    o.s.kapali = false;
    assert.deepEqual(await o.biz.al(`H.rpc('hn_kim')`), { veri: 'ali' });
    await o.onlar.yenile();
    assert.equal(await wnAdi(o.onlar), 'ali');
  });

  test('çevrimdışı çıkış bu tarayıcıdan çıkarır; kitaplık inemezse sonra yeniden denenir', async t => {
    const o = await girmis(t);
    o.biz.engelli = /vendor\/supabase\.js$/;
    await o.biz.yenile();
    assert.deepEqual(await o.biz.al(`H.rpc('hn_kim')`), { hata: 'sunucu' });
    assert.equal(await benAdi(o.biz), 'ali');
    o.biz.engelli = null;
    assert.deepEqual(await o.biz.al(`H.rpc('hn_kim')`), { veri: 'ali' });
    o.s.kapali = true;
    await o.biz.al('H.cik()');
    assert.equal(await depo(o.biz, 'wn_auth'), null);
    assert.equal(await benAdi(o.biz), null);
  });

  test('süresi dolmuş anahtarla çevrimdışı açılış', { skip: !process.env.HESAP_UZUN && 'HESAP_UZUN=1 ile', timeout: 90_000 }, async t => {
    const o = await girmis(t);
    await anahtariEskit(o.biz);
    o.s.kapali = true;
    await o.biz.yenile();
    assert.equal(await benAdi(o.biz), 'ali');
    assert.deepEqual(await o.biz.al(`H.rpc('hn_kim')`), { hata: 'sunucu' });
    assert.equal(await benAdi(o.biz), 'ali');
    assert.ok(await depo(o.biz, 'wn_auth'));
    o.s.kapali = false;
    await o.biz.yenile();
    assert.deepEqual(await o.biz.al(`H.rpc('hn_kim')`), { veri: 'ali' });
  });

  for (const bozuk of ['bozuk{', '5', '"x"', '{"a":1}', 'null', '']) {
    test(`bozuk wn_auth: ${JSON.stringify(bozuk)}`, async t => {
      const o = await tarayici(t);
      o.s.uye('ali', 'sifre123');
      const biz = await o.ac('/bizim.html');
      await biz.al(`localStorage.setItem('wn_auth', ${JSON.stringify(bozuk)}); localStorage.setItem('wn_me', '{"id":"1","username":"eski","role":"user"}');
        localStorage.setItem('wn_seen', Date.now())`);
      await biz.yenile();
      assert.equal(await biz.al('H.hazir()'), null);
      assert.equal(await benAdi(biz), null);
      const onlar = await o.ac('/wn/index.html');
      assert.equal(await wnAdi(onlar), null);
      assert.equal(await biz.al(`H.gir('ali', 'sifre123').then(r => r.ben?.username)`), 'ali');
      await onlar.yenile();
      assert.equal(await wnAdi(onlar), 'ali');
    });
  }

  test('bozuk wn_me ve wn_seen', async t => {
    const o = await girmis(t);
    await o.biz.al(`localStorage.setItem('wn_me', '{bozuk')`);
    await o.biz.yenile();
    assert.equal(await o.biz.al('H.hazir().then(m => m.username)'), 'ali');
    await o.biz.al(`localStorage.setItem('wn_seen', 'bozuk')`);
    await o.biz.yenile();
    assert.equal(await benAdi(o.biz), null); // WordNerd gibi: zamanı bilinmeyen oturum dolmuş sayılır
  });

  test('kayıt: kod döner, giriş yapılır, hata anahtarları', async t => {
    const o = await tarayici(t), biz = await o.ac('/bizim.html');
    assert.deepEqual(await biz.al(`H.kaydol('veli', 'sifre123', 'baska12')`), { hata: 'err_password_match' });
    const r = await biz.al(`H.kaydol('veli', 'sifre123', 'sifre123')`);
    assert.equal(r.kod, 'ABCD-1234-EF56');
    assert.equal(r.ben.username, 'veli');
    const onlar = await o.ac('/wn/index.html');
    assert.equal(await wnAdi(onlar), 'veli');
    assert.deepEqual(await biz.al(`H.kaydol('veli', 'sifre123', 'sifre123')`), { hata: 'err_username_taken' });
  });

  test('fonksiyon err_session derse iki sitede de çıkılır', async t => {
    const o = await girmis(t);
    o.s.dusur('ali');
    assert.deepEqual(await o.biz.al(`H.fonksiyon('account', { action: 'x' })`), { hata: 'oturum' });
    assert.equal(await depo(o.biz, 'wn_auth'), null);
    await olay(o.biz, null);
  });

  test('çağrı hataları ayrılır', async t => {
    const o = await tarayici(t);
    o.s.uye('ali', 'sifre123');
    Object.assign(o.s.rpc, {
      hn_oku: () => [1], hn_uye: () => ({ hataDurumu: 401, code: '42501' }), hn_yetki: () => ({ hataDurumu: 403, code: '42501' }),
      hn_cok: () => ({ hataDurumu: 429 }), hn_boz: () => ({ hataDurumu: 500 }), hn_kural: () => ({ hataDurumu: 400, code: '23514' }),
    });
    const biz = await o.ac('/bizim.html');
    const cagir = ad => biz.al(`H.rpc('${ad}')`);
    assert.deepEqual(await cagir('hn_oku'), { veri: [1] }); // girişsiz okunur
    assert.deepEqual(await cagir('hn_uye'), { hata: 'oturum' });
    assert.deepEqual(await cagir('hn_yok'), { hata: 'fonksiyon' });
    assert.deepEqual(await biz.al(`H.fonksiyon('hn-yok')`), { hata: 'fonksiyon' });
    await biz.al(`H.gir('ali', 'sifre123')`);
    assert.deepEqual(await cagir('hn_yetki'), { hata: 'yetki', kod: '42501' });
    assert.deepEqual(await cagir('hn_cok'), { hata: 'sinir' });
    assert.deepEqual(await cagir('hn_boz'), { hata: 'sunucu' });
    assert.deepEqual(await cagir('hn_kural'), { hata: 'hata', kod: '23514' });
    assert.equal(await benAdi(biz), 'ali', 'bu hatalar oturumu kapatmaz');
  });
});
