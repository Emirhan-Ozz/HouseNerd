import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createReadStream } from 'node:fs';
import { access, mkdir, mkdtemp, readFile, readdir, realpath, rm, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, isAbsolute, join, relative, resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { setTimeout as bekle } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const kok = await realpath(dirname(fileURLToPath(import.meta.url)));
const oyunlar = (await readdir(join(kok, 'oyunlar'), { withFileTypes: true }))
  .filter(d => d.isDirectory() && d.name.endsWith('nerd')).map(d => d.name).sort();
const klasikDesenler = {
  ballnerd: 'bilardo-deseni.svg',
  candynerd: 'seker-deseni.svg',
  noworrynerd: 'tatil-deseni.svg',
  tennisnerd: 'tenis-deseni.svg',
};
const [secim, ...fazla] = process.argv.slice(2);
if (fazla.length || (secim && !oyunlar.includes(secim))) {
  console.error(`Kullanım: node kontrol.mjs [${oyunlar.join('|')}]`);
  process.exit(1);
}

const sorunlar = new Set();
const bildir = (yer, neden) => {
  const satir = `${yer}: ${neden}`;
  if (!sorunlar.has(satir)) console.error(satir);
  sorunlar.add(satir);
};
const hataMetni = e => e?.message ?? String(e);
const baslangic = performance.now();
const sure = new AbortController();
// Bekçi kontrole en çok 10 dakika tanır; takılan bir koşu bundan önce kendi raporunu yazıp kapansın.
const sinir = setTimeout(() => sure.abort(new Error('720 saniyelik kontrol süresi doldu')), 720_000);
for (const sinyal of ['SIGINT', 'SIGTERM']) process.on(sinyal, () => sure.abort(new Error(sinyal)));

const turler = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon', '.wasm': 'application/wasm', '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
};

function iceride(dizin, dosya) {
  const yol = relative(dizin, dosya);
  return !isAbsolute(yol) && !yol.split(/[\\/]/).includes('..');
}

async function sun(q, y) {
  try {
    if (q.url.startsWith('http://')) {
      const url = new URL(q.url);
      const yanit = !supabase(url) && ['GET', 'HEAD'].includes(q.method)
        ? await disYanit(url, q.method, q.headers) : null;
      if (yanit) {
        y.writeHead(yanit.responseCode, Object.fromEntries(yanit.responseHeaders.map(h => [h.name, h.value])));
        y.end(Buffer.from(yanit.body, 'base64'));
      } else y.writeHead(502).end();
      return;
    }
    const yol = decodeURIComponent(new URL(q.url, 'http://127.0.0.1').pathname);
    if (!['GET', 'HEAD'].includes(q.method) || !/^\/(web|oyunlar)\//.test(yol)) {
      y.writeHead(404).end();
      return;
    }
    const dosya = await realpath(resolve(kok, '.' + yol, ...(yol.endsWith('/') ? ['index.html'] : [])));
    const bilgi = await stat(dosya);
    if (!iceride(kok, dosya) || !bilgi.isFile()) {
      y.writeHead(404).end();
      return;
    }
    y.writeHead(200, {
      'Content-Type': turler[extname(dosya)] ?? 'application/octet-stream',
      'Content-Length': bilgi.size,
      'Cache-Control': extname(dosya) === '.html' ? 'no-store' : 'public, max-age=180',
    });
    if (q.method === 'HEAD') y.end();
    else await pipeline(createReadStream(dosya), y);
  } catch (e) {
    if (!y.headersSent && !y.destroyed) y.writeHead(['ENOENT', 'ENOTDIR'].includes(e.code) ? 404 : 500).end();
  }
}

async function chromeBul() {
  const yollar = [
    process.env.CHROME_PATH,
    ...[process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA]
      .filter(Boolean).map(d => join(d, 'Google', 'Chrome', 'Application', 'chrome.exe')),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ...(process.env.PATH ?? '').split(process.platform === 'win32' ? ';' : ':')
      .filter(Boolean).flatMap(d => ['chrome.exe', 'google-chrome', 'google-chrome-stable', 'chromium'].map(a => join(d, a))),
  ];
  for (const yol of yollar.filter(Boolean)) {
    if (await access(yol).then(() => true, () => false)) return yol;
  }
  throw new Error('Chrome bulunamadı. CHROME_PATH ile tarayıcının yolunu belirtin.');
}

class CDP {
  constructor(giris, cikis) {
    this.giris = giris;
    this.kimlik = 0;
    this.bekleyen = new Map();
    this.dinleyiciler = new Map();
    let tampon = '';
    cikis.setEncoding('utf8');
    cikis.on('data', veri => {
      tampon += veri;
      let son;
      while ((son = tampon.indexOf('\0')) !== -1) {
        const { id, result, error, method, params, sessionId } = JSON.parse(tampon.slice(0, son));
        tampon = tampon.slice(son + 1);
        if (id) this.bekleyen.get(id)?.(error ? new Error(error.message) : null, result);
        else this.dinleyiciler.get(sessionId)?.(method, params);
      }
    });
    const kapan = () => {
      this.kapali = true;
      for (const bitir of this.bekleyen.values()) bitir(new Error('Chrome CDP bağlantısı kapandı'));
    };
    cikis.on('close', kapan);
    giris.on('error', kapan);
  }

  gonder(method, params = {}, sessionId) {
    if (this.kapali) return Promise.reject(new Error('Chrome CDP bağlantısı kapandı'));
    const id = ++this.kimlik;
    return new Promise((ok, hata) => {
      const bitir = (e, sonuc) => {
        clearTimeout(zaman);
        this.bekleyen.delete(id);
        if (e) hata(e);
        else ok(sonuc);
      };
      const zaman = setTimeout(() => bitir(new Error(`CDP zaman aşımı · ${method}`)), 8_000);
      this.bekleyen.set(id, bitir);
      try { this.giris.write(JSON.stringify({ id, method, params, sessionId }) + '\0'); }
      catch (e) { bitir(e); }
    });
  }
}

async function sayfalar(oyun) {
  const kaynak = await readFile(join(kok, 'oyunlar', oyun, 'assets', 'js', 'uygulama.js'), 'utf8');
  const liste = kaynak.match(/\bconst\s+SAYFA\s*=\s*\{([\s\S]*?)\}\s*;/)?.[1];
  if (!liste) throw new Error(`${oyun}/uygulama.js: SAYFA listesi bulunamadı`);
  // Deponun kullandığı tembel import biçimini tanı. Bilinmeyen bir biçimi atlayıp yeşil sonuç verme.
  const kayit = /(?:'([^']*)'|"([^"]*)"|([\w-]+))\s*:\s*\(\s*\)\s*=>\s*import\(\s*(['"])[^'"]+\4\s*\)\s*(?:,|$)/g;
  const yorumYok = liste.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '').trim();
  const yollar = [...yorumYok.matchAll(kayit)].map(m => m[1] ?? m[2] ?? m[3]);
  if (yorumYok.replace(kayit, '').trim() || !yollar.includes('') || new Set(yollar).size !== yollar.length) {
    throw new Error(`${oyun}/uygulama.js: SAYFA listesi okunamadı`);
  }
  const sonucYolu = oyun === 'ballnerd' ? 'gecmis' : 'siralama';
  if (!yollar.includes(sonucYolu)) throw new Error(`${oyun}/uygulama.js: SAYFA listesinde ${sonucYolu} yok`);
  if (!yollar.includes('profil')) throw new Error(`${oyun}/uygulama.js: SAYFA listesinde profil yok`);
  return yollar;
}

const supabase = u => /(^|\.)supabase\.co$/i.test(u.hostname.replace(/\.$/, ''));
const disYanitlar = new Map();
async function disYanit(url, method, headers) {
  if (url.hostname === 'cdn.jsdelivr.net') return null;
  // Aynı yazı tipi gibi ortak dosyalar için iki denemeyi sekmeler arasında paylaş.
  const secilen = Object.fromEntries(Object.entries(headers).filter(([ad]) =>
    /^(accept|accept-language|user-agent|origin|referer)$/i.test(ad)));
  const anahtar = JSON.stringify([url.href, method, secilen]);
  if (!disYanitlar.has(anahtar)) {
    disYanitlar.set(anahtar, (async () => {
      for (let deneme = 0; deneme < 2; deneme++) {
        try {
          const yanit = await fetch(url, {
            method, headers: secilen, redirect: 'manual',
            signal: AbortSignal.any([sure.signal, AbortSignal.timeout(2200)]),
          });
          if (yanit.status >= 400 && deneme === 0) {
            await yanit.body?.cancel();
            continue;
          }
          const responseHeaders = [...yanit.headers]
            .filter(([name]) => !['content-encoding', 'content-length', 'transfer-encoding', 'set-cookie'].includes(name))
            .map(([name, value]) => ({ name, value }));
          return { responseCode: yanit.status, responseHeaders, body: Buffer.from(await yanit.arrayBuffer()).toString('base64') };
        } catch {
          if (sure.signal.aborted) break;
        }
      }
      return null;
    })());
  }
  return disYanitlar.get(anahtar);
}

function duzenOlc() {
  const genislik = document.documentElement.clientWidth;
  const tasan = Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth ?? 0);
  const ornekler = tasan <= genislik + 1 ? [] : [...document.querySelectorAll('body *')]
    .filter(e => !(e instanceof SVGElement) || e instanceof SVGSVGElement)
    .map(e => ({ e, kutu: e.getBoundingClientRect() }))
    .filter(({ kutu }) => kutu.width && kutu.right > genislik + 1)
    .sort((a, b) => b.kutu.right - a.kutu.right)
    .slice(0, 4).map(({ e }) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') +
      [...e.classList].map(s => '.' + s).join(''));
  return { genislik, tasan, ornekler };
}

// Sonuç sayfası çizildi, bekleyiş bitti ve üst menüden ona giden bağlantı ekranda.
// Supabase kesik olduğu için burada "ulaşılamadı" durumu görünür; öteki durumlar test/siralama.mjs'dedir.
function sonucSayfasiOlc(oyun) {
  const srl = document.querySelector('#main .srl');
  const yol = oyun === 'ballnerd' ? 'gecmis' : 'siralama';
  if (oyun === 'ballnerd') {
    if (!document.querySelector('#main .mac-gecmis h1')) return 'bilardo maç geçmişi çizilmedi';
    if (srl || document.querySelector('header a[href="#/siralama"]')) return 'bilardo ekranında sıralama açıldı';
  } else {
    if (!srl) return 'ortak sıralama sayfası çizilmedi';
    const sunucu = srl.querySelector('.srl-sunucu');
    if (sunucu && (!sunucu.dataset.hal || sunucu.dataset.hal === 'yukleniyor')) return 'sıralama "yükleniyor"da kaldı';
    if (!srl.querySelector('.srl-yerel h2')) return 'bu tarayıcıdaki sonuçlar çizilmedi';
  }
  const bag = [...document.querySelectorAll(`header a[href="#/${yol}"]`)].find(a => {
    const k = a.getBoundingClientRect();
    return a.checkVisibility({ visibilityProperty: true }) && k.width && k.left >= -1 && k.right <= document.documentElement.clientWidth + 1;
  });
  return bag ? '' : `menüde görünen ${yol} bağlantısı yok`;
}

function evDugmesiOlc(genislik) {
  if (!matchMedia(`(width: ${genislik}px)`).matches) return ['istenen ekran genişliği uygulanmadı'];
  const menu = document.querySelector('header:is(.menu, .topbar, .tente)');
  if (!menu) return ['üst menü bulunamadı'];
  const gorunur = e => e?.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  if (!gorunur(menu)) return [];

  const dugme = menu.querySelector('.ek-ev');
  if (!gorunur(dugme)) return ['NerdHouse düğmesi görünmüyor'];
  const kutu = dugme.getBoundingClientRect();
  const hatalar = [];
  if (!kutu.width || !kutu.height || kutu.left < 0 || kutu.left > 24) {
    hatalar.push(`NerdHouse düğmesinin sol kenarı ${kutu.left.toFixed(2)} px (beklenen 0–24 px)`);
  }
  for (const oge of menu.querySelectorAll('.marka, .brand, nav, .nav, .tools, .ek-arac, .kese, a, button')) {
    if (oge === dugme || dugme.contains(oge) || oge.contains(dugme) || !gorunur(oge)) continue;
    const diger = oge.getBoundingClientRect();
    const yatay = Math.min(kutu.right, diger.right) - Math.max(kutu.left, diger.left);
    const dikey = Math.min(kutu.bottom, diger.bottom) - Math.max(kutu.top, diger.top);
    if (yatay > 0 && dikey > 0) {
      hatalar.push(`NerdHouse düğmesi üst üste biniyor · ${oge.getAttribute('aria-label') || oge.id || oge.className || oge.localName}`);
    }
  }
  return hatalar;
}

async function tara(cdp, origin, is) {
  const { browserContextId } = await cdp.gonder('Target.createBrowserContext', {
    proxyServer: origin, proxyBypassList: '<-loopback>;127.0.0.1',
  });
  const { oyun, telefon, yollar } = is;
  let yer = `${oyun || 'portal'} ${telefon ? 'telefon' : 'masaüstü'}`;
  const oturumlar = new Set();
  const istekler = new Map();
  const yuklenenDesenler = new Set();
  const desenYolu = klasikDesenler[oyun] && `/oyunlar/${oyun}/assets/img/${klasikDesenler[oyun]}`;
  let hareket = 0;
  try {
    const { targetId } = await cdp.gonder('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await cdp.gonder('Target.attachToTarget', { targetId, flatten: true });
    const bagla = async (id, tur) => {
      oturumlar.add(id);
      const komut = (ad, veri) => cdp.gonder(ad, veri, id);
      cdp.dinleyiciler.set(id, (ad, p) => {
        if (ad === 'Runtime.exceptionThrown') {
          const e = p.exceptionDetails;
          bildir(yer, `${e.text} · ${e.exception?.description ?? e.url ?? 'JavaScript hatası'}`);
        } else if (ad === 'Runtime.consoleAPICalled' && p.type === 'error') {
          const konum = p.stackTrace?.callFrames?.[0];
          const mesaj = p.args.map(a => a.description ?? a.value ?? a.type).join(' ');
          bildir(yer, `console.error · ${mesaj}${konum?.url ? ` (${konum.url}:${konum.lineNumber + 1})` : ''}`);
        } else if (ad === 'Network.requestWillBeSent') {
          const { url } = p.request;
          if (oyun && /\/fx-letters\.svg(?:[?#]|$)/i.test(url)) bildir(yer, `eski harf deseni istendi · ${url}`);
          if (url.startsWith(origin + '/')) {
            istekler.set(id + ':' + p.requestId, { yer, url });
            hareket = performance.now();
          }
        } else if (ad === 'Network.responseReceived' && p.response.url.startsWith(origin + '/')) {
          const { status, url } = p.response;
          if (status >= 400) bildir(istekler.get(id + ':' + p.requestId)?.yer ?? yer, `yerel HTTP ${status} · ${url}`);
          if (status < 400 && new URL(url).pathname === desenYolu) yuklenenDesenler.add(url);
        } else if (ad === 'Network.loadingFinished' || ad === 'Network.loadingFailed') {
          const istek = istekler.get(id + ':' + p.requestId);
          if (istek) {
            istekler.delete(id + ':' + p.requestId);
            hareket = performance.now();
            if (ad.endsWith('Failed') && !p.canceled) bildir(istek.yer, `yerel dosya yüklenemedi · ${istek.url} · ${p.errorText}`);
          }
        } else if (ad === 'Fetch.requestPaused') {
          const url = new URL(p.request.url);
          const { requestId } = p;
          const istekYeri = yer;
          (async () => {
            if (url.origin === origin) return komut('Fetch.continueRequest', { requestId });
            const yanit = !supabase(url) && ['GET', 'HEAD'].includes(p.request.method)
              ? await disYanit(url, p.request.method, p.request.headers) : null;
            if (yanit) return komut('Fetch.fulfillRequest', { requestId, ...yanit });
            return komut('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' });
          })().catch(e => {
            if (oturumlar.has(id) && !/Invalid InterceptionId|Session with given id not found/.test(e.message)) bildir(istekYeri, hataMetni(e));
          });
        } else if (ad === 'Target.attachedToTarget') {
          const istekYeri = yer;
          bagla(p.sessionId, p.targetInfo.type).catch(e => {
            if (oturumlar.has(p.sessionId) && !/Session with given id not found|Target closed/.test(e.message)) {
              bildir(istekYeri, hataMetni(e));
            }
          });
        } else if (ad === 'Target.detachedFromTarget') {
          oturumlar.delete(p.sessionId);
          cdp.dinleyiciler.delete(p.sessionId);
          for (const anahtar of istekler.keys()) {
            if (anahtar.startsWith(p.sessionId + ':')) istekler.delete(anahtar);
          }
        }
      });
      try {
        await Promise.all([
          komut('Runtime.enable'), komut('Network.enable'),
          komut('Target.setAutoAttach', {
            autoAttach: true, waitForDebuggerOnStart: true, flatten: true,
            filter: [{ type: 'worker' }, { type: 'shared_worker' }, { type: 'service_worker' }, { type: 'iframe' }],
          }),
          ...(['page', 'iframe'].includes(tur) ? [komut('Fetch.enable', { patterns: [{ urlPattern: 'https://*' }] })] : []),
        ]);
        await komut('Network.setBlockedURLs', { urls: ['ws://*', 'wss://*', '*://supabase.co/*', '*://*.supabase.co/*'] });
      } finally {
        if (tur !== 'page') await komut('Runtime.runIfWaitingForDebugger');
      }
    };
    await bagla(sessionId, 'page');
    const komut = (ad, veri) => cdp.gonder(ad, veri, sessionId);
    const ekran = width => komut('Emulation.setDeviceMetricsOverride', {
      width, height: telefon ? 844 : 900, deviceScaleFactor: telefon ? 2 : 1, mobile: telefon,
    });
    await Promise.all([
      komut('Page.enable'),
      ekran(telefon ? 390 : 1440),
      komut('Emulation.setTouchEmulationEnabled', { enabled: telefon, maxTouchPoints: telefon ? 5 : 1 }),
    ]);

    const dizin = oyun ? `/oyunlar/${oyun}/` : '/web/';
    const olc = async (ifade, ms) => {
      const son = performance.now() + ms;
      let hazir = false;
      do {
        await bekle(90, undefined, { signal: sure.signal });
        const { result } = await komut('Runtime.evaluate', {
          expression: ifade,
          returnByValue: true,
        }).catch(e => {
          if (/context|navigat/i.test(e.message)) return {};
          throw e;
        });
        hazir = result?.value === true;
      } while ((!hazir || performance.now() - hareket < 180) && performance.now() < son);
      return hazir;
    };
    const baslat = {
      fightnerd: { dugme: '#main a[href="#/oyna"]', skor: '#hCan' },
      tennisnerd: { dugme: '#main #oyna', skor: '.tablo .servis .t-p' },
    }[oyun];
    if (baslat) {
      yer = `${oyun} ${telefon ? 'telefon' : 'masaüstü'} · CDN kapalı oyun başlangıcı`;
      const { dugme, skor } = baslat;
      const nav = await komut('Page.navigate', { url: `${origin}${dizin}?kontrol=baslat#/` });
      const dugmeIfadesi = `document.querySelector(${JSON.stringify(dugme)})`;
      if (nav.errorText || !await olc(`location.search === '?kontrol=baslat' && !!${dugmeIfadesi}`, 8000)) {
        bildir(yer, nav.errorText || 'ana menüde başlatma düğmesi bulunamadı');
        return;
      }
      await komut('Runtime.evaluate', { expression: `${dugmeIfadesi}.click()` });
      const cizildi = await olc(`(() => {
        const skor = document.querySelector(${JSON.stringify(skor)});
        const gl = skor?.textContent.trim() && document.querySelector('#saha')?.getContext('webgl2');
        return Boolean(gl && !gl.isContextLost());
      })()`, 8000);
      if (cizildi) console.log(`${yer} doğrulandı.`);
      else bildir(yer, 'WebGL sahnesi ve oyun göstergesi hazırlanmadı');
    }

    let oncekiHazir = false;
    for (const [i, sayfa] of yollar.entries()) {
      sure.signal.throwIfAborted();
      yer = `${oyun || 'portal'} ${telefon ? 'telefon' : 'masaüstü'} #/${sayfa}`;
      istekler.clear();
      const hash = '#/' + encodeURIComponent(sayfa);
      hareket = performance.now();
      let hazir = false;
      if (oncekiHazir) {
        await komut('Runtime.evaluate', {
          expression: `globalThis.__kontrolOnceki = document.querySelector('#main')?.firstElementChild; location.hash = ${JSON.stringify(hash)};`,
        });
        hazir = await olc(`(() => {
          const icerik = document.querySelector('#main')?.firstElementChild;
          return !!icerik && icerik !== globalThis.__kontrolOnceki && location.hash.split('?')[0].split('/')[1] === ${JSON.stringify(encodeURIComponent(sayfa))};
        })()`, 2800);
      }
      if (!hazir) {
        // Bir oyun açılışta veya oyun içi çıkış onayı yol değişimini durdurursa hedefi doğrudan aç.
        const url = `${origin}${dizin}?kontrol=${i}${oyun ? hash : ''}`;
        const nav = await komut('Page.navigate', { url });
        if (nav.errorText) bildir(yer, `sayfa açılamadı · ${nav.errorText}`);
        hazir = await olc(`location.search === "?kontrol=${i}" && document.readyState === 'complete' && ` +
          (oyun ? "!!document.querySelector('#main')?.firstElementChild" : '!!document.body?.firstElementChild'), 8000);
      }
      oncekiHazir = hazir;
      if (!hazir) bildir(yer, 'sayfa süresinde çizilmedi');
      if (i === 0 && hazir && desenYolu) {
        const sonuc = await komut('Runtime.evaluate', {
          expression: `(async () => {
            const kok = document.documentElement;
            const eski = kok.dataset.theme;
            const kendi = kok.classList.contains('kendi');
            const desenler = {};
            try {
              kok.classList.remove('kendi');
              for (const tema of ['classic', 'classic-dark']) {
                kok.dataset.theme = tema;
                await new Promise(requestAnimationFrame);
                await new Promise(requestAnimationFrame);
                const stil = getComputedStyle(document.body, '::before');
                desenler[tema] = stil.maskImage.match(/^url\\("([^"]+)"\\)$/)?.[1] ?? stil.maskImage;
                // Yoğun yükte iki çizim karesi SVG'nin inmesi için yetmeyebilir.
                // Tema değişip istek iptal edilmeden, CSS'in başlattığı yüklemeyi bekle.
                const son = performance.now() + 2000;
                while (performance.now() < son && !performance.getEntriesByName(desenler[tema]).length) {
                  await new Promise(ok => setTimeout(ok, 30));
                }
              }
            } finally {
              kok.dataset.theme = eski;
              kok.classList.toggle('kendi', kendi);
            }
            return desenler;
          })()`,
          awaitPromise: true, returnByValue: true,
        });
        if (sonuc.exceptionDetails) throw new Error('klasik tema desenleri ölçülemedi');
        await olc('true', 2000);
        for (const [tema, url] of Object.entries(sonuc.result.value)) {
          if (!yuklenenDesenler.has(url)) {
            bildir(`${yer} · ${tema}`, `oyunun klasik desen dosyası yüklenmedi · ${url}`);
          }
        }
      }
      if (sayfa === (oyun === 'ballnerd' ? 'gecmis' : 'siralama') && hazir) {
        await olc(oyun === 'ballnerd' ? `!!document.querySelector('#main .mac-gecmis h1') && !document.querySelector('[data-mac-liste][aria-busy]')`
          : `!!document.querySelector('#main .srl-yerel h2') && !document.querySelector('#main .srl-sunucu[aria-busy]')`, 4000);
        const { result } = await komut('Runtime.evaluate', { expression: `(${sonucSayfasiOlc})(${JSON.stringify(oyun)})`, returnByValue: true });
        if (result.value) bildir(yer, result.value);
      }
      if (sayfa === 'profil' && hazir && !await olc(`!!document.querySelector('#main .hn-profil [data-yerel] h2')`, 4000)) {
        bildir(yer, 'ortak profil ve bu tarayıcıdaki sonuçlar çizilmedi');
      }
      if (telefon && hazir) {
        const { result } = await komut('Runtime.evaluate', { expression: `(${duzenOlc})()`, returnByValue: true });
        const { genislik, tasan, ornekler } = result.value;
        if (tasan > genislik + 1 || genislik > 391) {
          bildir(yer, `yatay taşma · ${tasan} px içerik / ${genislik} px düzen / 390 px telefon${ornekler.length ? ' · ' + ornekler.join(', ') : ''}`);
        }
      }
      if (oyun && hazir) {
        for (const genislik of telefon ? [390] : [1440, 768, 1920]) {
          if (genislik === 768 || genislik === 1920) await ekran(genislik);
          const { result } = await komut('Runtime.evaluate', {
            expression: `(${evDugmesiOlc})(${genislik})`, returnByValue: true,
          });
          for (const hata of result.value) bildir(`${yer} · ${genislik} px`, hata);
        }
        if (!telefon) await ekran(1440);
      }
    }
  } catch (e) {
    bildir(yer, hataMetni(e));
  } finally {
    for (const id of oturumlar) cdp.dinleyiciler.delete(id);
    oturumlar.clear();
    await cdp.gonder('Target.disposeBrowserContext', { browserContextId });
  }
}

async function birimTestleri(oyunListesi, env) {
  const haric = /(?:-uret|^denge|^foto-al|^bolum-dene|^tablolar|^telas|^rakip)\.mjs$/;
  const dosyalar = [];
  for (const oyun of oyunListesi) {
    const dizin = join('oyunlar', oyun, 'test');
    const adlar = await readdir(join(kok, dizin)).catch(e => {
      if (e.code === 'ENOENT') return [];
      throw e;
    });
    dosyalar.push(...adlar.filter(a => a.endsWith('.mjs') && !haric.test(a)).sort().map(a => join(dizin, a)));
  }
  if (oyunListesi.length > 1) dosyalar.push(join('supabase', 'test', 'calistir.mjs'));
  // Ortak testler ayrı Chrome açar ve süreye duyarlıdır (25 sn test sınırı, oturum süreleri).
  // Sayfa taraması ve oyun testleriyle aynı anda koşunca birkaç kat yavaşlayıp düşüyorlar:
  // önce onlar biter, sonra bunlar ikişer koşar. Uzun olanlar başta: iki sıra birlikte bitsin.
  const ortak = oyunListesi.length > 1 ? ['portal', 'hesap-ekran', 'yonetim', 'skin', 'puanli', 'hesap', 'bulut', 'profil', 'ara', 'sonuc', 'huni', 'siralama', 'surum'].map(ad => join('test', `${ad}.mjs`)) : [];
  return {
    oyunlar: () => testCalistir(dosyalar, env),
    async ortaklar() {
      // Giriş ekranı testi ara sıra tek başına da düşüyor: düşen dosya en sonda, yanında başka test yokken bir kez daha denenir.
      const sira = [...ortak], dusen = [];
      await Promise.all([0, 1].map(async () => {
        while (sira.length) { const dosya = sira.shift(); if (!await testCalistir([dosya], env, true)) dusen.push(dosya); }
      }));
      for (const dosya of dusen) await testCalistir([dosya], env);
      if (!sorunlar.size) console.log(`Birim testleri: ${dosyalar.length + ortak.length} dosya geçti.`);
    },
  };
}

/** Testler geçtiyse true. sessiz: düşerse sorun yazılmaz, çağıran yeniden dener. */
async function testCalistir(dosyalar, env, sessiz = false) {
  if (!dosyalar.length) return true;
  const cocuk = spawn(process.execPath, ['--test', '--test-concurrency=1', '--test-timeout=60000', ...dosyalar], {
    cwd: kok, env, stdio: ['ignore', 'pipe', 'pipe'], signal: sure.signal,
  });
  let cikti = '';
  for (const akis of [cocuk.stdout, cocuk.stderr]) {
    akis.setEncoding('utf8');
    akis.on('data', veri => { cikti += veri; });
  }
  const [kod] = await once(cocuk, 'close').catch(e => {
    throw new Error(`${dosyalar.join(', ')}: ${sure.signal.reason?.message ?? hataMetni(e)}`, { cause: e });
  });
  if (kod !== 0 && !sessiz) bildir('Birim testleri', cikti.trim() || `çıkış kodu ${kod}`);
  return kod === 0;
}

let sunucu, chrome, cdp, profil, chromeCikis;
try {
  const oyunListesi = secim ? [secim] : oyunlar;
  const siteler = await Promise.all(oyunListesi.map(async oyun => ({ oyun, yollar: await sayfalar(oyun) })));
  // Three.js açılışlarını ilk birim testleriyle ve sondaki hesap ekranlarıyla
  // çakıştırmamak için BallNerd ile BlockNerd'den sonra, sırayla çalıştır.
  const agir = site => ['tennisnerd', 'fightnerd'].includes(site.oyun);
  const oncelik = site => ['ballnerd', 'blocknerd'].includes(site.oyun) ? 0 : agir(site) ? 1 : 2;
  siteler.sort((a, b) => oncelik(a) - oncelik(b));
  if (!secim) siteler.unshift({ oyun: null, yollar: [''] });
  const isler = siteler.flatMap(site => [true, false].map(telefon => ({ ...site, telefon })));
  const ekip = join(kok, '.ekip');
  await mkdir(ekip, { recursive: true });
  if (!iceride(kok, await realpath(ekip))) throw new Error('.ekip depo içinde olmalı');
  profil = await mkdtemp(join(ekip, 'kontrol-'));
  const env = { ...process.env, TMP: profil, TEMP: profil, TMPDIR: profil, XDG_CACHE_HOME: profil, XDG_CONFIG_HOME: profil };

  sunucu = createServer(sun);
  // Chrome'un doğrudan dış bağlantıları bu vekilde, WebSocket yükseltmeleri yerel sunucuda kapanır.
  for (const olay of ['connect', 'upgrade']) sunucu.on(olay, (_, soket) => soket.destroy());
  sunucu.listen(0, '127.0.0.1');
  await once(sunucu, 'listening');
  const origin = `http://127.0.0.1:${sunucu.address().port}`;
  const exe = await chromeBul();
  chrome = spawn(exe, [
    '--headless', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
    '--disable-breakpad', '--disable-component-update', '--disable-extensions', '--disable-sync',
    '--remote-debugging-pipe', `--user-data-dir=${profil}`, `--proxy-server=${origin}`,
    '--proxy-bypass-list=<-loopback>;127.0.0.1', '--no-startup-window',
    '--enable-unsafe-swiftshader', '--mute-audio',
  ], { cwd: kok, env, stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'], windowsHide: true });
  let chromeCikti = '';
  chrome.stderr.setEncoding('utf8');
  chrome.stderr.on('data', veri => { chromeCikti = (chromeCikti + veri).slice(-3000); });
  chromeCikis = once(chrome, 'close').catch(e => { chromeCikti += hataMetni(e); });
  cdp = new CDP(chrome.stdio[3], chrome.stdio[4]);
  await cdp.gonder('Browser.getVersion').catch(e => {
    throw new Error(`${hataMetni(e)}${chromeCikti ? '\n' + chromeCikti.trim() : ''}`);
  });

  const sayi = isler.reduce((toplam, is) => toplam + is.yollar.length, 0);
  let agirCalisiyor = false;
  const calisan = async () => {
    while (isler.length && !sure.signal.aborted) {
      const i = agirCalisiyor ? isler.findIndex(is => !agir(is)) : 0;
      if (i < 0) return; // kalanları ağır sahneyi çalıştıran işçi alır
      const [is] = isler.splice(i, 1);
      if (agir(is)) agirCalisiyor = true;
      try { await tara(cdp, origin, is); }
      catch (e) { bildir(`${is.oyun || 'portal'} ${is.telefon ? 'telefon' : 'masaüstü'}`, hataMetni(e)); }
      finally { if (agir(is)) agirCalisiyor = false; }
    }
  };
  const testler = await birimTestleri(oyunListesi, env);
  const testHatasi = e => bildir('Birim testleri', hataMetni(e));
  await Promise.all([
    ...Array.from({ length: Math.min(2, isler.length) }, calisan),
    testler.oyunlar().catch(testHatasi),
  ]);
  sure.signal.throwIfAborted();
  await testler.ortaklar().catch(testHatasi);
  sure.signal.throwIfAborted();
  console.log(`Tarayıcı: ${sayi} sayfa açılışı denetlendi.`);
} catch (e) {
  bildir('Kontrol', hataMetni(e));
} finally {
  clearTimeout(sinir);
  if (cdp) {
    // Browser.close kapanırken yanıtı göndermeden kanalı kapatabilir.
    await Promise.race([cdp.gonder('Browser.close').catch(() => {}), bekle(1500)]);
    chrome.stdio[3].destroy();
    chrome.stdio[4].destroy();
  }
  if (chrome && chrome.exitCode === null) {
    await Promise.race([chromeCikis, bekle(1500)]);
    if (chrome.exitCode === null) chrome.kill();
  }
  sunucu?.closeAllConnections();
  sunucu?.close();
  if (profil) {
    await rm(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
      .catch(e => bildir('Geçici Chrome profili', hataMetni(e)));
  }
}
console.log(`${sorunlar.size} sorun · ${((performance.now() - baslangic) / 1000).toFixed(1)} sn`);
process.exitCode = sorunlar.size ? 1 : 0;
