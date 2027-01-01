// Portal ve ortak paketin hata ve hız turu: her deneme docs/hatalar.md'deki bir hatayı ya da ölçülen bir kazancı korur.   node --test test/portal.mjs
// Kurulu Chrome gerekir. Anlık hat sayfadaki sahte WebSocket'tir; canlıya hiç gidilmez.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from './tarayici.mjs';

// Sahte WordNerd: köprünün (ortak/js/wordnerd.js) dayandığı üst menü ve WN alanları
const WORDNERD = `<!doctype html><html lang="tr" data-theme="classic"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<script>window.WN = { uiLang: () => document.documentElement.lang, isMember: () => true, me: { username: 'deniz' }, leave() { } };</script><script src="/oyunlar/ortak/js/nerdy.js"></script></head>
<body><header class="topbar"><a class="brand" href="#">WordNerd</a><nav class="nav"></nav><div class="tools"><div class="tool-menu"><button class="icon-btn gear-btn">A</button></div></div></header>
<div id="modeSeg"><button class="active" data-value="daily"></button></div><div id="board"></div><script type="module" src="/oyunlar/ortak/js/wordnerd.js"></script></body></html>`;
const D = duzenek({ sayfalar: { '/WordNerdRevolution/index.html': WORDNERD } });
const MASA = { width: 1280, height: 800 }, PEN = `document.querySelector('dialog[open]')`, BOS = '/web/assets/img/bina/simge.svg';
const HAZIR = `!!document.querySelector('#liste .kat') && !document.querySelector('#arkadaslar').hidden`;

const kisi = n => ({ kanal: ('kanal' + n + 'abcdefghjkmnpqrstuv').slice(0, 24), id: ('kimlik' + n + 'abcdefghjk').slice(0, 16), ad: 'Arkadaş ' + n, tema: 'classic', oyun: 'candynerd', eklendi: Date.now() - 1e6, son: Date.now() - 1e6 });
const KISILER = [1, 2, 3].map(kisi);
const nerd = (ek = {}) => JSON.stringify({ kimlik: 'benimkimligim234', ad: 'Ada', gorun: true, ark: Object.fromEntries(KISILER.map(f => [f.kanal, f])), davet: {}, ...ek });
// wsOlu: sunucu susar · wsRed: ilk n kanal girişi reddedilir · wsKapali: bağlantı kurulamaz. 25 saniyelik nabız 0,3 saniyede atar.
const SAHTE_WS = `window.wsler = []; const eskiAralik = setInterval; window.setInterval = (f, ms, ...a) => eskiAralik(f, ms === 25000 ? 300 : ms, ...a);
  window.WebSocket = class {
    constructor() { this.readyState = 0; this.giden = []; wsler.push(this); setTimeout(() => { if (window.wsKapali) { this.readyState = 3; this.onclose?.(); return; } this.readyState = 1; this.onopen?.(); }, 5); }
    yanit(m, status) { setTimeout(() => this.onmessage?.({ data: JSON.stringify({ topic: m.topic, event: 'phx_reply', payload: { status }, ref: m.ref }) }), 5); }
    send(h) { const m = JSON.parse(h); this.giden.push(m); if (window.wsOlu) return; if (m.event === 'phx_join') this.yanit(m, window.wsRed > 0 && window.wsRed-- ? 'error' : 'ok'); if (m.event === 'heartbeat') this.yanit(m, 'ok'); }
    close() { if (this.readyState === 3) return; this.readyState = 3; if (!window.wsOlu) setTimeout(() => this.onclose?.(), 0); }
  };`;

async function ac(t, { yol = '/web/', ekran = MASA, depo = {}, kod = '', hazir = HAZIR } = {}) {
  const o = await D.tarayici(t), s = await o.ac(BOS, { ekran });
  await s.al(`(() => { for (const [k, v] of Object.entries(${JSON.stringify({ wn_ui_lang: 'tr', ...depo })})) localStorage.setItem(k, v); })()`);
  await s.komut('Page.addScriptToEvaluateOnNewDocument', { source: SAHTE_WS + kod });
  await s.komut('Page.navigate', { url: await s.al('location.origin') + yol });
  await s.olana(hazir);
  s.pencere = async () => { await s.al(`document.querySelector('.ek-ark-d').click()`); await s.olana(`!!${PEN}`); };
  s.fare = (type, x, y) => s.komut('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  return s;
}
const hatli = s => s.olana(`window.wsler.length === 1 && wsler[0].giden.filter(m => m.event === 'phx_join').length === 3`);

describe('portal ve ortak paket', () => {
  before(D.ac);
  after(D.kapat);

  describe('portal', () => {
    test('zil yeniden çalınınca balon süresini baştan alır', async t => {
      const s = await ac(t), zil = `document.querySelector('[data-zil="0"]').click()`;
      await s.al(`document.querySelector('#wordnerd').scrollIntoView({ block: 'center', behavior: 'instant' })`);
      await s.al(zil);
      await bekle(3100);
      await s.al(zil);
      await bekle(2000);
      assert.equal(await s.al(`document.querySelector('#wordnerd .balon').classList.contains('acik')`), true);
      await s.olana(`!document.querySelector('#wordnerd .balon').classList.contains('acik')`);
    });

    test('asansöre art arda basınca her basış bir kat sayılır', async t => {
      const s = await ac(t), kat = `+document.querySelector('#gosterge b').textContent`;
      await s.al(`document.querySelectorAll('.kat')[1].scrollIntoView({ block: 'center', behavior: 'instant' })`);
      await s.olana(`${kat} === 9`);
      for (const [id, sonra] of [['asagi', 6], ['yukari', 8]]) {
        for (let i = 0; i < Math.abs(sonra - (id === 'asagi' ? 9 : 6)); i++) { await s.al(`document.getElementById('${id}').click()`); await bekle(100); }
        await s.olana(`${kat} === ${sonra}`);
        await bekle(600);
        assert.equal(await s.al(kat), sonra);
      }
    });

    test('yönetim paneli yalnız yöneticide iner', async t => {
      const inen = s => s.al(`performance.getEntriesByType('resource').filter(r => r.name.includes('/yonetim')).length`);
      const s = await ac(t);
      await bekle(2300);
      assert.equal(await inen(s), 0, 'misafir');
      await s.al(`localStorage.setItem('wn_me', JSON.stringify({ username: 'ali', role: 'user' })); localStorage.setItem('wn_auth', 'bozuk')`);
      await bekle(2300);
      assert.equal(await inen(s), 0, 'üye');
      await s.al(`localStorage.setItem('wn_me', JSON.stringify({ username: 'mudur', role: 'admin' }))`);
      await s.olana(`document.querySelector('#yonetim').checkVisibility()`);
      assert.equal(await inen(s), 3, 'yönetici: yonetim.css, yonetim.js, yonetim-kayit.js');
      await s.al(`document.querySelector('#yonetim').click()`);
      await s.olana(`${PEN}?.classList.contains('yn')`);
    });

    test('ekranda olmayan süsler durur, parıltı yerleşim hesaplatmaz', async t => {
      const s = await ac(t), sus = `document.getAnimations().filter(a => a.effect.getComputedTiming().iterations === Infinity)`;
      await s.olana(`!!document.querySelector('.sokak svg')`);
      assert.deepEqual(await s.al(`${sus}.filter(a => a.animationName === 'gz-parilti').flatMap(a => a.effect.getKeyframes()).filter(k => 'left' in k).length`), 0);
      // gerçekten ilerleyenler sayılır: çizimlerin içini guzel.js 33 ms'de bir ilerletir, tarayıcının gözünde duruyor görünürler
      const yurur = secici => `(await (async () => { const l = ${sus}.filter(a => a.effect.target.closest(${JSON.stringify(secici)})).map(a => [a, a.currentTime]); await new Promise(r => setTimeout(r, 250)); return l.filter(([a, t]) => a.currentTime !== t).length; })())`, olur = ifade => s.olana(`(async () => ${ifade})()`);
      await olur(`${yurur('.sokak')} === 0 && ${yurur('.sahanlik, .oda')} === 0`); // bu ekranda ilk kat 80 piksel aşağıdadır
      await s.al(`document.querySelectorAll('.kat')[4].scrollIntoView({ block: 'center', behavior: 'instant' })`);
      await olur(`${yurur('#liste .kat:nth-child(5) .sahanlik')} > 0`);
      await s.al(`document.querySelector('.sokak').scrollIntoView({ behavior: 'instant' })`);
      await olur(`${yurur('.sokak')} > 0`);
      await olur(`${yurur('.sokak svg')} > 0 && ${sus}.filter(a => a.playState === 'running' && a.effect.target.closest('.sokak svg')).length === 0`); // saniyede 30 kare
    });
  });

  describe('pencereler', () => {
    test('liste yenilenince odak basılan düğmede kalır', async t => {
      const s = await ac(t, { depo: { 'nerd-1': nerd({ davet: { davetkodudavetkodu22: Date.now() } }) } });
      await hatli(s).catch(() => { }); // dördüncü kanal davetin kendisidir
      await s.al(`wsler[0].onmessage({ data: ${JSON.stringify(JSON.stringify({ topic: 'realtime:nerd-' + KISILER[0].kanal, event: 'broadcast', payload: { event: 'm', payload: { t: 'burada', id: KISILER[0].id, ad: 'Zeynep', oyun: 'candynerd' } } }))} })`);
      await s.pencere();
      await s.olana(`!!document.querySelector('[data-ac]')`);
      await s.al(`document.querySelector('[data-ac]').click()`);
      for (const q of ['[data-gorun]', '[data-kodac]', '[data-kopya]', '[data-iptal]', '[data-ac]', '[data-cagir="tennisnerd"][data-tur="masa"]']) {
        await s.al(`(() => { window.eskiDugme = ${PEN}.querySelector('${q}'); eskiDugme.focus(); dispatchEvent(new StorageEvent('storage', { key: 'nerd-1' })); })()`);
        await s.olana(`!eskiDugme.isConnected`);
        assert.equal(await s.al(`document.activeElement.matches('${q}')`), true, q);
      }
      await s.al(`${PEN}.querySelector('[data-iptal]').focus(); ${PEN}.querySelector('[data-iptal]').click()`);
      await s.olana(`document.querySelectorAll('dialog[open]').length === 2`);
      await s.al(`[...document.querySelectorAll('dialog[open]')].at(-1).querySelector('[data-kapat="evet"]').click()`);
      await s.olana(`document.activeElement.matches('[data-ekle]')`);
    });

    for (const [yer, yol, hazir] of [['portal', '/web/', HAZIR], ['ChessNerd', '/oyunlar/chessnerd/', `!!document.querySelector('.ek-ark-d')`]]) {
      test(`${yer}: ad seçilirken fare dışarıda bırakılınca pencere kapanmaz, dışına basınca kapanır`, async t => {
        const s = await ac(t, { yol, hazir });
        await s.pencere();
        await bekle(400); // açılış hareketi
        const [x, y, sol] = await s.al(`(() => { const r = document.querySelector('#ekAd').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, ${PEN}.getBoundingClientRect().left - 40]; })()`);
        await s.fare('mousePressed', x, y);
        await s.fare('mouseMoved', sol, y);
        await s.fare('mouseReleased', sol, y);
        await bekle(200);
        assert.equal(await s.al(`!!${PEN}`), true, 'yazı seçildi');
        await s.fare('mousePressed', sol, y);
        await s.fare('mouseReleased', sol, y);
        await s.olana(`!${PEN}`);
      });
    }

    test('geri tuşu sayfayı değiştirince pencere üstünde kalmaz', async t => {
      const s = await ac(t);
      await s.al(`location.hash = '#wordnerd'`);
      await s.pencere();
      await s.al('history.back()');
      await s.olana(`!${PEN} && location.hash === ''`);
    });
  });

  describe('arkadaş kaydı ve hattı', () => {
    test('kayıttaki bozuk satır düğmeleri düşürmez, sağlam arkadaşlar kalır', async t => {
      for (const [yol, hazir] of [['/web/', `!document.querySelector('#hesap').hidden`], ['/oyunlar/chessnerd/', `!!document.querySelector('.ek-hesap')`]]) {
        const s = await ac(t, { yol, hazir, depo: { 'nerd-1': nerd({ ark: { [KISILER[0].kanal]: KISILER[0], kanal9abcdefghjkmnpqrstuv: null, a: 'x' }, davet: { 'KÖTÜ': 'x' } }) } });
        await s.pencere();
        assert.deepEqual(await s.al(`[...document.querySelectorAll('.ek-kisi b')].map(b => b.textContent)`), ['Arkadaş 1']);
        assert.equal(await s.al(`!!document.querySelector('#ekBag')`), false, 'bozuk davet');
      }
    });

    test('sunucu susunca yeni bağlantı kurulur, yanıt gelirken kurulmaz', async t => {
      const s = await ac(t, { depo: { 'nerd-1': nerd() } });
      await hatli(s);
      await s.olana(`wsler[0].giden.filter(m => m.event === 'heartbeat').length > 4`);
      assert.equal(await s.al('wsler.length'), 1);
      await s.al('window.wsOlu = true');
      await s.olana('wsler.length > 1');
      await s.al('window.wsOlu = false');
      await s.olana(`wsler.at(-1).giden.filter(m => m.event === 'phx_join').length === 3`);
    });

    test('reddedilen kanal girişi yeniden denenir', async t => {
      const s = await ac(t, { depo: { 'nerd-1': nerd() }, kod: 'window.wsRed = 1;' });
      await hatli(s);
      await s.olana(`wsler[0].giden.filter(m => m.event === 'phx_join').length === 4`);
      await bekle(300);
      assert.equal(await s.al(`new Set(wsler[0].giden.filter(m => m.event === 'presence').map(m => m.topic)).size`), 3);
    });

    test('ağ geri gelince sıradaki deneme beklenmez', async t => {
      const s = await ac(t, { depo: { 'nerd-1': nerd() } });
      await hatli(s);
      await s.al(`window.wsKapali = true; wsler[0].close()`);
      await s.olana('wsler[3]?.readyState === 3'); // 0,8 + 1,6 + 3,2 saniye; sıradaki 6,4 saniye sonra
      await s.al(`window.wsKapali = false; dispatchEvent(new Event('online'))`);
      await s.olana('wsler.length === 5 && wsler[4].readyState === 1', 3000);
    });
  });

  test('WordNerd köprüsü: düğmeler gelir, yeni hesap modülü inmez', async t => {
    const s = await ac(t, { yol: '/WordNerdRevolution/', depo: { wn_auth: 'x', wn_me: JSON.stringify({ username: 'deniz', role: 'player' }), 'nerd-1': nerd() }, hazir: `!!document.querySelector('.ek-ark-d') && !!document.querySelector('.ek-ev.wn')` });
    await s.pencere();
    await bekle(1500);
    const inen = await s.al(`performance.getEntriesByType('resource').map(r => new URL(r.name).pathname.split('/').pop())`);
    assert.ok(inen.includes('hat.js'), 'arkadaş hattı indi');
    assert.deepEqual(inen.filter(ad => /^(hesap(-ekran|-ayar)?|supabase)\.js$/.test(ad)), []);
    assert.equal(await s.al(`!!document.querySelector('.ek-hesap')`), false);
    assert.deepEqual(await s.al(`[document.querySelector('#ekAd').value, document.querySelector('#ekAd').readOnly]`), ['deniz', true]);
  });

  test('Nerdy: bilgisayarda duran 30, hareket eden en çok 90 kare çizilir', async t => {
    const s = await ac(t);
    const say = hal => s.al(`(async () => { document.querySelectorAll('.sayan').forEach(e => e.remove()); const el = document.createElement('span'); el.className = 'nerdy sayan'; el.style.cssText = 'position:fixed;left:0;top:0;width:90px;height:90px'; document.body.append(el); WN.nerdy(el, '${hal}'); await new Promise(r => setTimeout(r, 900));
      let n = 0; const g = new MutationObserver(() => { n++; }); g.observe(el, { subtree: true, attributes: true }); await new Promise(r => setTimeout(r, 1000)); g.disconnect(); return n; })()`);
    const duran = await say('idle'), oynayan = await say('dance');
    assert.ok(duran >= 10 && duran <= 36, `duran ${duran}`);
    assert.ok(oynayan > duran && oynayan <= 95, `oynayan ${oynayan}`);
  });
});
