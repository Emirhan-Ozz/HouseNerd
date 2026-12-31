// Tarayıcı testlerinin ortak düzeneği: depoyu sunan yerel sunucu, CDP ile kurulu Chrome ve *.supabase.co yerine test/sahte-supabase.mjs.
// Canlıya hiç gidilmez; öteki dış adresler de kesilir.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { setTimeout as bekle } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { sahteSupabase } from './sahte-supabase.mjs';

export const kok = fileURLToPath(new URL('..', import.meta.url));
const TURLER = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json' };

/** yonlendir: { '/yol': '<html>' } hazır sayfalar · dizinler: [['/wn/', klasör], …] (ilk uyan kullanılır) */
export function duzenek({ sayfalar = {}, dizinler = [['/', kok]], konsol = true } = {}) {
  let sunucu, chrome, profil, kimlik = 0, adres;
  const bekleyen = new Map(), dinleyen = new Map();

  async function sun(q, y) {
    let yol = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (yol.endsWith('/')) yol += 'index.html';
    const [on, dizin] = dizinler.find(([o]) => yol.startsWith(o)) ?? [];
    const dosya = dizin && resolve(dizin, yol.slice(on.length));
    const icerik = sayfalar[yol] ?? (dosya?.startsWith(resolve(dizin) + sep) ? await readFile(dosya).catch(() => null) : null);
    if (icerik === null) return y.writeHead(404).end();
    y.writeHead(200, { 'Content-Type': TURLER[extname(yol)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(icerik);
  }

  function gonder(method, params = {}, sessionId) {
    if (chrome.exitCode !== null || chrome.stdio[3].destroyed) return Promise.reject(new Error('Chrome kapandı'));
    const id = ++kimlik;
    return new Promise((tamam, hata) => {
      bekleyen.set(id, { tamam, hata });
      chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
    });
  }

  async function ac() {
    sunucu = createServer(sun).listen(0, '127.0.0.1');
    for (const olay of ['connect', 'upgrade']) sunucu.on(olay, (_, soket) => soket.destroy());
    await once(sunucu, 'listening');
    adres = `http://127.0.0.1:${sunucu.address().port}`;
    const yol = [process.env.CHROME_PATH,
      ...[process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)
        .map(d => join(d, 'Google', 'Chrome', 'Application', 'chrome.exe')),
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium',
    ].find(y => y && existsSync(y));
    assert.ok(yol, 'Chrome bulunamadı; CHROME_PATH verin');
    await mkdir(join(kok, '.ekip'), { recursive: true });
    profil = await mkdtemp(join(kok, '.ekip', 'hesap-'));
    chrome = spawn(yol, ['--headless', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
      '--disable-component-update', '--disable-sync', '--mute-audio', '--enable-unsafe-swiftshader', '--remote-debugging-pipe', `--user-data-dir=${profil}`, '--no-startup-window',
      `--proxy-server=${adres}`, '--proxy-bypass-list=<-loopback>;127.0.0.1'],
      { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true, env: { ...process.env, TEMP: profil, TMP: profil, TMPDIR: profil } });
    // Chrome örneğin GPU başlatılamadığı için kapanırsa testler süresiz yanıt beklemesin.
    function kes() {
      for (const b of bekleyen.values()) b.hata(new Error('Chrome bağlantısı kesildi'));
      bekleyen.clear();
    }
    chrome.stdio[3].on('error', kes);
    chrome.stdio[4].on('close', kes);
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
    await gonder('Browser.getVersion');
  }

  async function kapat() {
    if (chrome && chrome.exitCode === null) {
      const kapandi = once(chrome, 'close');
      await Promise.race([gonder('Browser.close').catch(() => { }), bekle(1500)]);
      await Promise.race([kapandi, bekle(1500)]);
      if (chrome.exitCode === null) chrome.kill();
    }
    sunucu?.closeAllConnections();
    sunucu?.close();
    if (profil) await rm(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }

  /** Bir "tarayıcı": kendi deposu, kendi sahte sunucusu; ac() ile sekme açılır. Sayfadaki yakalanmamış hata (konsol: true ise console.error da) testi düşürür.
   *  hazir(yol): sayfanın hazır olduğunu söyleyen ifade · ekran: Emulation.setDeviceMetricsOverride değerleri · sure: beklemelerin sınırı (ms) */
  async function tarayici(t, ayar) {
    const s = sahteSupabase(ayar), hatalar = [];
    const { browserContextId } = await gonder('Target.createBrowserContext');
    t.after(async () => {
      await gonder('Target.disposeBrowserContext', { browserContextId });
      assert.deepEqual(hatalar, [], 'sayfada hata');
    });

    async function sekmeAc(yol, { hazir = `document.readyState === 'complete'`, ekran, sure = 10_000, kisaSure = false } = {}) {
      const { targetId } = await gonder('Target.createTarget', { url: 'about:blank', browserContextId });
      const { sessionId } = await gonder('Target.attachToTarget', { targetId, flatten: true });
      const komut = (m, p) => gonder(m, p, sessionId);
      const sekme = { komut, engelli: null, istekler: [] };
      dinleyen.set(sessionId, async (olay, p) => {
        // Sayfa değişirken yarıda kalan geçiş animasyonunu (gecis.css) Chrome kendisi bildirir; sitenin kodundan gelmez.
        const gecis = /Transition was (aborted|skipped)/.test(p.exceptionDetails?.exception?.description ?? '');
        if (olay === 'Runtime.exceptionThrown' && !gecis) hatalar.push(`${yol}: ${p.exceptionDetails.exception?.description ?? p.exceptionDetails.text}`);
        if (konsol && olay === 'Runtime.consoleAPICalled' && p.type === 'error') hatalar.push(`${yol}: console.error ${p.args.map(a => a.description ?? a.value).join(' ')}`);
        if (olay === 'Network.requestWillBeSent') sekme.istekler.push(p.request.url);
        if (olay !== 'Fetch.requestPaused') return;
        const { requestId, request } = p, url = new URL(request.url);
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
      // Yerel resim, stil ve modülleri tek tek bekletme. HTTP dış bağlantılarını
      // da yerel vekil durdurur. İstemci dosyası çevrimdışı testte engellenebilir.
      await komut('Fetch.enable', { patterns: [{ urlPattern: 'https://*' }, { urlPattern: '*vendor/supabase.js*' }] });
      await komut('Network.enable');
      // Dünya dosyası beklenirken konan 5 ve 8 saniyelik sınırlar onda birine iner; başka süreye dokunulmaz.
      if (kisaSure) await komut('Page.addScriptToEvaluateOnNewDocument', { source: '{ const e = window.setTimeout; window.setTimeout = (f, ms, ...a) => e(f, ms === 5000 || ms === 8000 ? ms / 10 : ms, ...a); }' });
      await komut('Network.setBlockedURLs', { urls: ['ws://*', 'wss://*'] });
      if (ekran) {
        await komut('Emulation.setDeviceMetricsOverride', { deviceScaleFactor: 1, mobile: false, ...ekran });
        if (ekran.mobile) await komut('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      }

      sekme.al = async ifade => {
        const r = await komut('Runtime.evaluate', { expression: ifade, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
        return r.result.value;
      };
      sekme.olana = async (ifade, ms = sure) => {
        const son = Date.now() + ms;
        for (;;) {
          const v = await sekme.al(ifade).catch(e => { if (Date.now() > son) throw e; return false; });
          if (v) return v;
          assert.ok(Date.now() < son, `beklenen olmadı (${yol}): ${ifade}`);
          await bekle(30);
        }
      };
      sekme.yukle = async () => {
        await komut('Page.navigate', { url: adres + yol });
        await sekme.hazir();
      };
      sekme.hazir = () => sekme.olana(hazir);
      sekme.yenile = async () => {
        await sekme.al('window.eski = true');
        await komut('Page.reload');
        await sekme.olana('!window.eski');
        await sekme.hazir();
      };
      await sekme.yukle();
      return sekme;
    }
    return { s, ac: sekmeAc };
  }

  return { ac, kapat, tarayici };
}
