// ortak/js/hesap.js ile WordNerd'ün kendi boot.js + auth.js dosyaları, aynı localStorage üstünde iki sekmede.   node --test test/hesap.mjs
// Kurulu Chrome gerekir. *.supabase.co istekleri kesilip test/sahte-supabase.mjs ile cevaplanır; canlıya hiç gidilmez.
// WordNerd yalnızca okunur; yeri WORDNERD ortam değişkeniyle verilebilir. Yoksa testler atlanır.
// HESAP_UZUN=1: süresi dolmuş anahtarla çevrimdışı açılış da denenir (supabase-js 30 saniye yeniden dener).
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { sahteSupabase } from './sahte-supabase.mjs';

const kok = fileURLToPath(new URL('..', import.meta.url));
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

async function sun(q, y) {
  const yol = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  const [dizin, kalan] = yol.startsWith('/wn/') ? [wn, yol.slice(4)] : [join(kok, 'oyunlar'), yol.replace(/^\/oyunlar\//, '')];
  const dosya = resolve(dizin, kalan);
  const icerik = sayfalar[yol] ?? (dosya.startsWith(dizin + sep) ? await readFile(dosya).catch(() => null) : null);
  if (icerik === null) return y.writeHead(404).end();
  const tur = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' }[extname(yol)];
  y.writeHead(200, { 'Content-Type': tur ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(icerik);
}

let sunucu, adres, chrome, profil, kimlik = 0;
const bekleyen = new Map(), dinleyen = new Map();

function gonder(method, params = {}, sessionId) {
  const id = ++kimlik;
  return new Promise((tamam, hata) => {
    bekleyen.set(id, { tamam, hata });
    chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
}

async function chromeAc() {
  const yol = [process.env.CHROME_PATH,
    ...[process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)
      .map(d => join(d, 'Google', 'Chrome', 'Application', 'chrome.exe')),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium',
  ].find(y => y && existsSync(y));
  assert.ok(yol, 'Chrome bulunamadı; CHROME_PATH verin');
  await mkdir(join(kok, '.ekip'), { recursive: true });
  profil = await mkdtemp(join(kok, '.ekip', 'hesap-'));
  chrome = spawn(yol, ['--headless', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
    '--disable-component-update', '--disable-sync', '--remote-debugging-pipe', `--user-data-dir=${profil}`, '--no-startup-window'],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true });
  let tampon = '';
  chrome.stdio[4].setEncoding('utf8').on('data', veri => {
    tampon += veri;
    for (let son; (son = tampon.indexOf('\0')) !== -1;) {
      const m = JSON.parse(tampon.slice(0, son));
      tampon = tampon.slice(son + 1);
      if (!m.id) { dinleyen.get(m.sessionId)?.(m.method, m.params); continue; }
      const b = bekleyen.get(m.id);
      bekleyen.delete(m.id);
      if (m.error) b.hata(new Error(m.error.message)); else b.tamam(m.result);
    }
  });
}

/** Bir "tarayıcı": kendi deposu, kendi sahte sunucusu; ac() ile sekme açılır. */
async function tarayici(t, ayar) {
  const s = sahteSupabase(ayar), hatalar = [];
  const { browserContextId } = await gonder('Target.createBrowserContext');
  t.after(async () => {
    await gonder('Target.disposeBrowserContext', { browserContextId });
    assert.deepEqual(hatalar, [], 'sayfada yakalanmamış hata');
  });

  async function ac(yol) {
    const { targetId } = await gonder('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await gonder('Target.attachToTarget', { targetId, flatten: true });
    const komut = (m, p) => gonder(m, p, sessionId);
    const sekme = { engelli: null, istekler: [] };
    dinleyen.set(sessionId, async (olay, p) => {
      if (olay === 'Runtime.exceptionThrown') hatalar.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
      if (olay !== 'Fetch.requestPaused') return;
      const { requestId, request } = p, url = new URL(request.url);
      sekme.istekler.push(url.href);
      try {
        if (url.origin === adres && !sekme.engelli?.test(url.pathname)) return void await komut('Fetch.continueRequest', { requestId });
        const r = url.hostname.endsWith('.supabase.co')
          ? await s.yanitla({ method: request.method, url: url.href, headers: request.headers, body: request.postData }) : null;
        if (!r) return void await komut('Fetch.failRequest', { requestId, errorReason: 'InternetDisconnected' });
        await komut('Fetch.fulfillRequest', {
          requestId, responseCode: r.status, body: Buffer.from(r.body).toString('base64'),
          responseHeaders: Object.entries(r.headers).map(([name, value]) => ({ name, value })),
        });
      } catch { /* sekme kapandı ya da sayfa yenilendi */ }
    });
    await komut('Runtime.enable');
    await komut('Page.enable');
    await komut('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
    await komut('Network.enable');
    await komut('Network.setBlockedURLs', { urls: ['ws://*', 'wss://*'] });

    sekme.al = async ifade => {
      const r = await komut('Runtime.evaluate', { expression: ifade, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    sekme.olana = async (ifade, ms = 10_000) => {
      const son = Date.now() + ms;
      for (;;) {
        const v = await sekme.al(ifade).catch(e => { if (Date.now() > son) throw e; return false; });
        if (v) return v;
        assert.ok(Date.now() < son, `beklenen olmadı: ${ifade}`);
        await bekle(30);
      }
    };
    sekme.yukle = async () => {
      await komut('Page.navigate', { url: adres + yol });
      await sekme.hazir();
    };
    // WordNerd sayfası kullanıcı değişince kendini bir kez yeniler; durulana kadar beklenir.
    sekme.hazir = () => sekme.olana(yol.startsWith('/wn/')
      ? `document.readyState === 'complete' && window.WN?.ready?.then(yeniliyor => !yeniliyor)` : `!!window.H`);
    sekme.yenile = async () => {
      await sekme.al('window.eski = true');
      await komut('Page.reload');
      await sekme.olana('!window.eski');
      await sekme.hazir();
    };
    await sekme.yukle();
    return sekme;
  }
  return { s, ac };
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
  before(async () => {
    if (atla) return;
    sunucu = createServer(sun).listen(0, '127.0.0.1');
    await once(sunucu, 'listening');
    adres = `http://127.0.0.1:${sunucu.address().port}`;
    await chromeAc();
    await gonder('Browser.getVersion');
  });
  after(async () => {
    if (chrome) {
      const kapandi = once(chrome, 'close');
      await Promise.race([gonder('Browser.close').catch(() => { }), bekle(1500)]);
      await Promise.race([kapandi, bekle(1500)]);
      if (chrome.exitCode === null) chrome.kill();
    }
    sunucu?.closeAllConnections();
    sunucu?.close();
    if (profil) await rm(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  });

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
