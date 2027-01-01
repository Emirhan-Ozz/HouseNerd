// Skinler: liste ve çizimler, NerdHouse'taki düzenleyici, profil ile sıralamada görünüş.   node --test test/skin.mjs
// Sunucu test/gercek-sunucu.mjs'tir: kilitleri ve kaydı gerçek SQL verir. Kilitlerin hesabı supabase/test/skin.mjs'te denenir.
// WordNerd testi yandaki WordNerdRevolution deposunu okur (yeri WORDNERD_REPO ile verilir); depo ya da skin.js yoksa atlanır.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { setTimeout as bekle } from 'node:timers/promises';
import { after, before, describe, test } from 'node:test';
import { SART, SKIN, YUVALAR } from '../oyunlar/ortak/js/skin-liste.js';
import { gercekSunucu } from './gercek-sunucu.mjs';
import { duzenek, kok } from './tarayici.mjs';

const CIZILEN = ['bg', 'outfit', 'hat', 'glasses', 'frame'];
const js = v => JSON.stringify(v);
const oku = yol => readFile(join(kok, yol), 'utf8');

describe('skin listesi', () => {
  test('her oyunda 3 ücretsiz ve 7 başarımlı skin; kimlikler tek, adlar iki dilde, renkler geçerli', () => {
    const gorulen = new Set();
    assert.equal(Object.keys(SKIN).length, 9);
    for (const [oyun, l] of Object.entries(SKIN)) {
      assert.equal(l.length, 10, oyun);
      assert.equal(l.filter(s => !s[3]).length, 3, oyun);
      assert.deepEqual(l.filter(s => s[3]).map(s => s[3]).sort(), Object.keys(SART[oyun]).sort(), `${oyun}: her başarım bir skin açar`);
      for (const [yuva, id, ad, , renk] of l) {
        assert.ok(YUVALAR.includes(yuva) && id.startsWith(oyun + '-') && !gorulen.has(yuva + id), id);
        gorulen.add(yuva + id);
        assert.ok(ad.length === 2 && ad.every(a => a && a.length <= 24 && !a.includes('—')), id);
        if (yuva === 'renk') assert.ok(renk.length >= 2 && renk.every(r => /^#[\da-f]{6}$/.test(r)), id);
      }
      for (const [k, [hedef, ad, nasil]] of Object.entries(SART[oyun])) assert.ok(hedef > 0 && ad.length === 2 && nasil.length === 2 && [...ad, ...nasil].every(Boolean), `${oyun}:${k}`);
    }
  });

  test('başarımların kimliği ve adı oyunun kendi listesindekiyle aynı', async () => {
    for (const oyun of Object.keys(SART)) {
      const dizin = join(kok, 'oyunlar', oyun, 'assets/js'), dosyalar = (await readdir(dizin, { recursive: true })).filter(d => d.endsWith('.js'));
      const hepsi = (await Promise.all(dosyalar.map(d => readFile(join(dizin, d), 'utf8')))).join('\n').replaceAll("\\'", '’').replaceAll("'", '"').replaceAll('`', '"');
      for (const [k, [, [tr, en]]] of Object.entries(SART[oyun])) {
        assert.ok(new RegExp(`(?<![\\w$])"?${k}"?(?![\\w$])`).test(hepsi), `${oyun}: ${k} kimliği oyunda yok`);
        for (const ad of [tr, en]) assert.ok(hepsi.includes(`"${ad}"`), `${oyun}: “${ad}” adı oyunda yok`);
      }
    }
  });

  test('bütün çizimler var; ikisi birlikte takılınca kimlikleri çakışmaz, dışarıdan bir şey istemez', async () => {
    // Avatar dosyası tarayıcı içindir. Sahte pencere yüklenince kalkar: veritabanı onu görürse kendini tarayıcıda sanır.
    globalThis.window = globalThis; globalThis.document = { querySelectorAll: () => [], addEventListener() { }, documentElement: { dataset: {} } };
    try { await import('../oyunlar/ortak/js/wordnerd-avatar.js'); } finally { delete globalThis.window; delete globalThis.document; }
    const { WN } = globalThis, taban = { skin: 's2', hair: 'short', hairColor: 'h1', face: 'smile', bg: 'b1', outfit: 'tshirt', hat: 'none', glasses: 'none', frame: 'none' };
    const bos = WN.avatarSVG(taban).length, parcalar = [];
    for (const [oyun, l] of Object.entries(SKIN)) {
      const cizim = (await import(`../oyunlar/ortak/js/skin/${oyun}.js`)).default(WN.avatarArac);
      const beklenen = l.filter(s => CIZILEN.includes(s[0])).map(s => s[0] + ':' + s[1]).sort();
      assert.deepEqual(Object.entries(cizim).flatMap(([y, p]) => Object.keys(p).map(id => y + ':' + id)).sort(), beklenen, oyun);
      for (const [y, p] of Object.entries(cizim)) { Object.assign(WN.avatarEk[y], p); for (const id of Object.keys(p)) parcalar.push([y, id]); }
      for (const [, id] of l.filter(s => s[0] === 'banner')) {
        const yol = `oyunlar/ortak/img/skin/${id}.svg`, svg = await oku(yol);
        assert.ok((await stat(join(kok, yol))).size <= 14.5 * 1024, `${id} büyük`);
        assert.match(svg, /^<svg[^>]*viewBox="0 0 1600 300"/, id);
        assert.doesNotMatch(svg, /<script|<foreignObject|<image|\son\w+=|(?:href|src)="(?!#)|url\((?!#)/i, id);
      }
    }
    const bak = (avatar, ad) => {
      const svg = WN.avatarSVG({ ...taban, ...avatar }), id = [...svg.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
      assert.equal(new Set(id).size, id.length, `${ad}: yinelenen kimlik`);
      assert.deepEqual([...svg.matchAll(/(?:url\(#|href="#)([^")]+)/g)].map(m => m[1]).filter(x => !id.includes(x)), [], `${ad}: tanımsız kimlik`);
      assert.doesNotMatch(svg, /NaN|undefined|<script|\son\w+=/, ad);
      return svg;
    };
    for (const [y, id] of parcalar) assert.ok(bak({ [y]: id }, id).length - bos < 4096, `${id} büyük`);
    for (const a of parcalar) for (const b of parcalar) if (a[0] < b[0]) bak({ [a[0]]: a[1], [b[0]]: b[1] }, `${a[1]} + ${b[1]}`);
  });
});

/* ---------- tarayıcı ---------- */
const PARCALAR = [['face', 'smile', null], ['face', 'love', null], ['face', 'cool', 'streak2'], ['skin', 's2', null], ['skin', 's5', null], ['hair', 'short', null], ['hair', 'none', null], ['hairColor', 'h1', null],
  ['outfit', 'tshirt', null], ['hat', 'none', null], ['glasses', 'none', null], ['bg', 'b1', null], ['frame', 'none', null], ['banner', 'none', null], ['title', 'none', null]];
const AVATAR = { face: 'smile', skin: 's2', hair: 'short', hairColor: 'h1', outfit: 'tshirt', hat: 'none', glasses: 'none', bg: 'b1', frame: 'none', banner: 'none', title: 'none' };
const TELEFON = { width: 320, height: 640, mobile: true };
const D = duzenek();
const foto = async (sekme, ad) => writeFile(join(process.env.CIKTI, ad + '.png'), Buffer.from((await sekme.komut('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
let z, no = 0;

/** Üyeli bir tarayıcı. get_profile WordNerd'indir, bu depoda yoktur: elle verilir. */
async function kur(t, { avatar } = {}) {
  const b = await D.tarayici(t);
  z.bagla(b.s);
  const u = b.s.uye('skinci' + ++no, 'sifre123');
  if (avatar) { u.avatar = { ...AVATAR, ...avatar }; await z.sql('update public.profiles set avatar = $2 where id = $1', [u.id, js(u.avatar)]); }
  b.s.rpc.get_profile = async (p, k) => (k ? { ok: true, username: k.ad, me: true, admin: false, unlock_all: false, avatar: { ...AVATAR, ...k.avatar }, followers: 0, following: 0, points: 0, streak: { current: 0 },
    achievements: [{ id: 'streak2', unlocked: false, progress: 1, target: 2 }], items: PARCALAR, season_titles: [] } : { ok: false, error: 'err_session' });
  const sekme = async (yol, ekran = { width: 1100, height: 760 }) => {
    const s = await b.ac(yol, { ekran, hazir: `document.readyState === 'complete' && !!document.querySelector('.ek-hesap')?.checkVisibility()` });
    s.tik = async q => { await s.olana(`!!document.querySelector(${js(q)})`); await s.al(`document.querySelector(${js(q)}).click()`); };
    s.metin = q => s.al(`document.querySelector(${js(q)})?.textContent ?? null`);
    s.gir = async () => {
      await s.olana(`!!document.querySelector('.ek-hp [name="ad"]')`);
      await s.al(`(() => { const f = document.querySelector('.ek-hp form'), e = f.elements; e.ad.value = ${js(u.ad)}; e.sifre.value = 'sifre123'; f.requestSubmit(); })()`);
    };
    s.acik = () => s.olana(`!!document.querySelector('.ek-skinler[open] [data-parca]')`);
    s.kapali = () => s.olana(`!document.querySelector('dialog.ek-hp') && !history.state?.ekHesap`);
    s.sorulan = async evet => {
      await s.olana(`[...document.querySelectorAll('dialog[open]:not(.ek-hp)')].some(d => d.textContent.includes('Kaydetmeden çıkılsın mı?') && d.textContent.includes('Seçtiğin skinler kaydedilmeyecek.'))`);
      await s.al(`[...document.querySelectorAll('dialog[open]:not(.ek-hp)')].at(-1).querySelector('[data-kapat="${evet ? 'evet' : ''}"]:not([aria-label])').click()`);
      await s.olana(`!document.querySelector('dialog.ek-pen')`); // kapanma olayı sonraki karede gelir
    };
    return s;
  };
  return { ...b, u, sekme, kayitli: async () => (await z.sql('select avatar from public.profiles where id = $1', [u.id]))[0].avatar };
}

describe('skin düzenleyicisi', { concurrency: 3 }, () => {
  before(async () => { [z] = await Promise.all([gercekSunucu(), D.ac()]); });
  after(async () => { await D.kapat(); await z?.kapat(); });

  test('#skinler: misafir giriş yapınca açılır; kilitli seçilmez, seçilen kaydolur ve yeniden açınca durur', async t => {
    const { u, sekme, kayitli } = await kur(t), s = await sekme('/web/#skinler', TELEFON);
    await s.gir();
    await s.acik();
    assert.equal(await s.al('location.hash'), '');
    assert.equal(await s.al(`document.querySelector('[data-kaydet]').disabled`), true);
    await s.tik('[data-parca="cool"][data-kilit]');
    assert.equal(await s.metin('.ek-hs-not'), 'WordNerd: 2 günlük seri (1/2)');
    await s.tik('[data-tur="hat"]');
    await s.tik('[data-parca="tennisnerd-topkafa"][data-kilit]');
    assert.equal(await s.metin('.ek-hs-not'), 'TennisNerd: ' + SART.tennisnerd.ralli20[2][0] + ' (0/20)');
    assert.equal(await s.al(`document.querySelector('[data-kaydet]').disabled`), true, 'kilitli skin seçilmez');
    await s.tik('[data-parca="tennisnerd-vizor"]');
    await s.tik('[data-tur="renk"]');
    await s.tik('[data-parca="blocknerd-gok"]');
    await s.tik('[data-tur="title"]');
    await s.tik('[data-parca="fastnerd-acemi"]');
    assert.equal(await s.metin('.ek-sk-kart .hn-unvan'), 'Acemi Şoför');
    assert.equal(await s.al(`document.querySelector('.ek-sk-kart').classList.contains('hn-renkli')`), true);
    // Bütün türler dar telefonda taşmadan ve adıyla görünür
    for (const tur of await s.al(`[...document.querySelectorAll('[data-tur]')].map(b => b.dataset.tur)`)) {
      await s.tik(`[data-tur="${tur}"]`);
      assert.deepEqual(await s.al(`[document.documentElement, ...document.querySelectorAll('.ek-hp, .ek-sk-liste')].filter((k, i) => k.scrollWidth > (i ? k.clientWidth + 1 : 320)).map(k => [k.className || 'sayfa', k.scrollWidth, k.clientWidth, [...k.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > k.getBoundingClientRect().right + 1).slice(0, 4).map(e => e.tagName + '.' + (e.getAttribute('class') || '') + ' ' + Math.round(e.getBoundingClientRect().right))])`), [], `${tur} taşıyor`);
      assert.deepEqual(await s.al(`[...document.querySelectorAll('[data-parca]')].filter(b => !b.getAttribute('aria-label') || !b.firstElementChild.innerHTML).map(b => b.dataset.parca)`), [], tur);
    }
    await s.tik('[data-kaydet]');
    await s.olana(`document.body.textContent.includes('Yeni görünüşün hazır.')`);
    const beklenen = { ...AVATAR, hat: 'tennisnerd-vizor', renk: 'blocknerd-gok', title: 'fastnerd-acemi' };
    assert.deepEqual(await kayitli(), beklenen);
    assert.deepEqual(await s.al(`JSON.parse(localStorage.getItem('wn_me')).avatar`), beklenen);
    await s.al('history.back()');
    await s.kapali();
    await s.tik('#skinler');
    await s.acik();
    await s.tik('[data-tur="hat"]');
    assert.equal(await s.al(`document.querySelector('[data-parca="tennisnerd-vizor"]').getAttribute('aria-pressed')`), 'true');
    assert.equal(u.avatar.hat, 'tennisnerd-vizor');
  });

  test('Oyunlar görünüşü: 3/10 açık, çıkarma, rastgele, kaydetmeden çıkma ve kayıt hatası', async t => {
    const { s: sunucu, sekme, kayitli } = await kur(t), s = await sekme('/web/');
    await s.tik('#skinler');
    await s.gir();
    await s.acik();
    await s.tik('[data-gorunus="oyun"]');
    assert.equal(await s.al(`document.querySelectorAll('[data-oyun]').length`), 10);
    for (const oyun of Object.keys(SKIN)) {
      await s.tik(`[data-oyun="${oyun}"]`);
      assert.equal(await s.metin(`[data-oyun="${oyun}"] small`), '3/10', oyun);
      assert.equal(await s.al(`document.querySelectorAll('.ek-sk-satirlar [data-kilit]').length`), 7, oyun);
    }
    await s.tik('[data-oyun="ballnerd"]');
    await s.tik('[data-parca="ballnerd-toplar"]');
    assert.equal(await s.al(`document.querySelector('[data-kaydet]').disabled`), false);
    await s.tik('[data-parca="ballnerd-toplar"]'); // ikinci basış çıkarır
    assert.equal(await s.al(`document.querySelector('[data-kaydet]').disabled`), true);
    await s.tik('[data-parca="ballnerd-istakaci"]');
    await s.al('history.back()');
    await s.sorulan(false);
    await s.acik();
    sunucu.rpc.save_avatar = () => ({ ok: false, error: 'err_rate_limit' });
    await s.tik('[data-kaydet]');
    await s.olana(`document.querySelector('.ek-hp-hata').textContent.startsWith('Çok fazla deneme')`);
    assert.equal(await s.al(`document.querySelector('[data-kaydet]').disabled`), false, 'seçim durur');
    assert.deepEqual(await kayitli() ?? {}, {});
    for (let i = 0; i < 12; i++) await s.tik('[data-zar]');
    assert.equal(await s.al(`document.querySelectorAll('[data-parca][aria-pressed="true"][data-kilit]').length`), 0, 'rastgele kilitli seçmez');
    await s.al('history.back()');
    await s.sorulan(true);
    await s.kapali();
  });

  test('oyun şeridi: oklar, fare tekeri, sürükleme ve klavye ilerletir; sürüklemek seçmez', async t => {
    const { sekme } = await kur(t), s = await sekme('/web/#skinler');
    await s.gir();
    await s.acik();
    await s.tik('[data-gorunus="oyun"]');
    const yer = `Math.round(document.querySelector('.ek-hs-turler').scrollLeft)`, son = `(e => e.scrollWidth - e.clientWidth)(document.querySelector('.ek-hs-turler'))`, ok = y => `document.querySelector('[data-kay="${y}"]')`;
    await s.olana(`${yer} === 0 && ${ok(-1)}.disabled && !${ok(1)}.disabled`);
    assert.ok(await s.al(son) > 300, 'şerit taşmıyor');
    for (let i = 0; i < 3; i++) await s.al(`${ok(1)}.click()`); // art arda basışlar eklenir
    await s.olana(`${yer} >= ${son} - 1 && ${ok(1)}.disabled && !${ok(-1)}.disabled`);
    const [x, y] = await s.al(`(r => [r.left + r.width / 2, r.top + r.height / 2])(document.querySelector('.ek-hs-turler').getBoundingClientRect())`);
    const fare = (type, ek) => s.komut('Input.dispatchMouseEvent', { type, x, y, button: 'none', ...ek });
    await fare('mouseWheel', { deltaX: 0, deltaY: -200 });
    await s.olana(`${yer} < ${son} - 100`);
    await bekle(300);
    const once = await s.al(yer), secili = () => s.al(`document.querySelector('.ek-hs-turler [aria-pressed="true"]').dataset.oyun`), ilk = await secili();
    await fare('mousePressed', { button: 'left', buttons: 1, clickCount: 1 });
    for (const k of [10, 40, 90]) await fare('mouseMoved', { x: x + k, button: 'left', buttons: 1 });
    await fare('mouseReleased', { x: x + 90, button: 'left', clickCount: 1 });
    await s.olana(`Math.abs(${yer} - ${once - 90}) < 3`);
    assert.equal(await secili(), ilk, 'sürüklemek seçmez');
    assert.equal(await s.al(`document.querySelector('.ek-hs-turler .oyun > :first-child').dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true }))`), false, 'simge resim olarak sürüklenmez');
    await s.al(`${ok(1)}.click()`);
    await fare('mouseWheel', { deltaX: -3000, deltaY: 0 });
    await bekle(900); // okun hedefi yana kaydırmayı geri almaz
    assert.equal(await s.al(yer), 0, 'yana kaydırma kalır');
    await s.tik('[data-oyun="ballnerd"]');
    await bekle(900); // kayma bitsin
    const orta = await s.al(yer);
    assert.ok(orta > 60, 'seçilen oyun ortaya gelir');
    await s.al(`void (window.dugme = document.activeElement)`);
    for (const type of ['keyDown', 'keyUp']) await s.komut('Input.dispatchKeyEvent', { type, key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
    await s.olana(`document.activeElement.matches('[data-oyun][aria-pressed="true"]') && document.activeElement === dugme.nextElementSibling`);
    await s.olana(`${yer} > ${orta} + 40`);
  });

  test('skin listesi alınamazsa yeniden denenir; İngilizce; oyundan ana sayfaya gelinir', async t => {
    const { s: sunucu, sekme } = await kur(t), s = await sekme('/web/');
    await s.al(`localStorage.setItem('wn_ui_lang', 'en')`);
    await s.yenile();
    assert.equal(await s.metin('#skinler'), 'Skins');
    sunucu.rpc.hn_skinler = () => ({ hataDurumu: 500 });
    await s.tik('#skinler');
    await s.gir();
    await s.olana(`document.querySelector('.ek-skinler .ek-dug')?.textContent === 'Try again'`);
    delete sunucu.rpc.hn_skinler;
    sunucu.rpc.hn_skinler = (p, u) => z.cagir('authenticated', u.id, 'hn_skinler', p);
    await s.tik('.ek-skinler .ek-hp-govde .ek-dug');
    await s.acik();
    await s.tik('[data-gorunus="oyun"]');
    await s.tik('[data-oyun="runnerd"]');
    assert.equal(await s.metin('.ek-sk-satirlar b'), 'Simit');
    assert.match(await s.metin('.ek-sk-satirlar [data-kilit] small'), /^Title · /);
    // Türkçe harf kalmasın (oyuncu ve oyun adları dışında)
    assert.doesNotMatch(await s.al(`document.querySelector('.ek-skinler').innerText`), /[ğışçöüİĞŞÇÖÜ]/);
    const o = await sekme('/oyunlar/runnerd/#/profil');
    await o.tik('a[href$="/web/#skinler"]');
    await o.olana(`location.pathname === '/web/' && !!document.querySelector('.ek-skinler[open] [data-parca]')`);
    const c = await sekme('/oyunlar/candynerd/');
    await c.al(`location.hash = '#/profil'`);
    await c.tik('[data-hesap-pencere]');
    await c.tik('.ek-hp [data-ayar="skinler"]');
    await c.olana(`location.pathname === '/web/' && !!document.querySelector('.ek-skinler[open] [data-parca]')`);
  });

  test('yönetici: "Hepsini aç" seçimi silmez, kayıtla aynı anda gitmez; kayıt sürerken hesap değişirse pencere kapanır', async t => {
    const { s: sunucu, sekme } = await kur(t), s = await sekme('/web/');
    let acik = false;
    const asil = sunucu.rpc.get_profile, giden = [];
    sunucu.rpc.get_profile = async (p, u) => ({ ...await asil(p, u), admin: true, unlock_all: acik });
    sunucu.rpc.set_unlock_all = p => { acik = p.enabled; giden.push('kilit'); return { ok: true }; };
    let birak;
    sunucu.rpc.save_avatar = p => { giden.push(p.avatar); return new Promise(ok => { birak = () => ok({ ok: true, avatar: p.avatar }); }); };
    await s.tik('#skinler');
    await s.gir();
    await s.acik();
    await s.tik('[data-parca="love"]');
    await s.tik('[data-hepsiac]');
    await s.olana(`document.querySelector('[data-hepsiac]')?.checked && !document.querySelector('[data-parca="cool"]').hasAttribute('data-kilit')`);
    assert.equal(await s.al(`document.querySelector('[data-parca="love"]').getAttribute('aria-pressed')`), 'true', 'seçim durur');
    await s.tik('[data-parca="cool"]');
    await s.tik('[data-hepsiac]'); // kilitler geri gelince kilitli parça seçili kalmaz
    await s.olana(`document.querySelector('[data-hepsiac]')?.checked === false && document.querySelector('[data-parca="cool"]').hasAttribute('data-kilit')`);
    assert.equal(await s.al(`document.querySelector('[data-parca="smile"]').getAttribute('aria-pressed')`), 'true');
    await s.tik('[data-parca="love"]');
    await s.tik('[data-kaydet]');
    assert.equal(await s.al(`document.querySelector('[data-hepsiac]').disabled && document.querySelector('[data-kaydet]').disabled`), true);
    for (let i = 0; i < 200 && !birak; i++) await new Promise(r => setTimeout(r, 20));
    // Başka sekmede başka hesaba geçildi: depo değişir, olay bu sekmeye gelir.
    sunucu.uye('baskasi', 'sifre123');
    const o = await sekme('/oyunlar/runnerd/');
    await o.al(`import('/oyunlar/ortak/js/hesap.js?v=${(await oku('oyunlar/ortak/js/profil.js')).match(/hesap\.js\?v=(\d+)/)[1]}').then(async m => { await m.cik(); await m.gir('baskasi', 'sifre123'); })`);
    await s.olana(`JSON.parse(localStorage.getItem('wn_me'))?.username === 'baskasi'`);
    birak();
    await s.kapali();
    assert.deepEqual(giden.map(g => g.face ?? g), ['kilit', 'kilit', 'love']);
  });

  test('FightNerd sıralaması: satırın içindeki build listesi avatarları kaydırmaz', async t => {
    const { s: sunucu, sekme } = await kur(t);
    const satir = (sira, ad, hat) => ({ sira, ad, avatar: hat && { ...AVATAR, hat }, puan: 9, t: '2026-12-27T10:00:00Z', dogrulama: 'sinir',
      ayrinti: { silah: 'kalem', guc: [], tiras: [], masa: { can: 1, hasar: 1, diril: 1 } } });
    sunucu.rpc.hn_siralama = () => ({ ok: true, olcu: 'puan', yon: 'azalan', galibiyet: false, sayfa: 1, boyut: 25, toplam: 3, ben: null,
      satirlar: [satir(1, 'ilk', null), satir(2, 'orta', 'tennisnerd-vizor'), satir(3, 'uclu', null)] });
    const s = await sekme('/oyunlar/fightnerd/#/siralama');
    await s.olana(`document.querySelectorAll('.srl-sunucu .srl-liste > li').length === 3 && document.querySelectorAll('.srl-sunucu .yapi li').length > 3`);
    await s.olana(`!!document.querySelector('.srl-sunucu .srl-liste > li:nth-child(2) .srl-harf.resim > svg')`);
    assert.deepEqual(await s.al(`[...document.querySelectorAll('.srl-sunucu .srl-liste > li')].map(l => l.querySelector('.srl-harf').classList.contains('resim'))`), [false, true, false]);
  });

  test('skin seçmemiş oyuncunun profilinde boş kapak yok; davet kartı ve yarış çubuğu ekrana sabit', async t => {
    const { ac } = await D.tarayici(t);
    const a = await ac('/oyunlar/runnerd/#/profil', { ekran: { width: 390, height: 760, mobile: true } });
    await a.olana(`!!document.querySelector('.hn-profil-yuz .nerdy')`);
    assert.equal(await a.al(`getComputedStyle(document.querySelector('.hn-kapak')).display`), 'none');
    const r = await a.al(`['ek-davet', 'ek-yaris'].map(c => { const e = document.createElement('div'); e.className = c; e.textContent = 'deneme'; e.style.animation = 'none'; document.body.append(e); const k = e.getBoundingClientRect(); return [getComputedStyle(e).position, k.top >= 0 && k.bottom <= innerHeight]; })`);
    assert.deepEqual(r, [['fixed', true], ['fixed', true]]);
  });

  test('görünüş profilde, sıralamada, aramada ve arkadaş listesinde', async t => {
    const giyinik = Object.fromEntries(SKIN.runnerd.map(([y, id]) => [y, id]));
    const { s: sunucu, u, sekme } = await kur(t, { avatar: giyinik });
    sunucu.rpc.hn_siralama = () => ({ ok: true, olcu: 'puan', yon: 'azalan', galibiyet: false, sayfa: 1, boyut: 25, toplam: 2, ben: null, satirlar: [
      { sira: 1, ad: u.ad, avatar: u.avatar, puan: 90, t: '2026-12-27T10:00:00Z', ayrinti: { metre: 9 }, dogrulama: 'sinir' }, { sira: 2, ad: 'avatarsiz', avatar: null, puan: 12, t: '2026-12-27T10:00:00Z', ayrinti: { metre: 1 }, dogrulama: 'sinir' }] });
    sunucu.rpc.search_users = () => ({ ok: true, items: [{ username: u.ad, avatar: u.avatar, me: true, followed: false, followers: 0 }] });
    const s = await sekme('/oyunlar/runnerd/#/profil/' + u.ad, TELEFON);
    await s.olana(`!!document.querySelector('.hn-profil-yuz > svg:not(.nerdy)')`);
    assert.equal(await s.metin('.hn-profil .hn-unvan'), 'Geç Kalan');
    await s.olana(`(() => { const i = document.querySelector('.hn-profil .hn-kapak img'); return i?.src.includes('runnerd-iskele.svg') && i.naturalWidth > 0; })()`);
    assert.equal(await s.al('document.documentElement.scrollWidth <= 320'), true);
    await s.al(`location.hash = '#/siralama'`);
    await s.olana(`document.querySelectorAll('.srl-harf.resim > svg').length === 1`);
    assert.equal(await s.metin('.srl-sunucu li small b'), 'Geç Kalan');
    assert.equal(await s.metin('.srl-sunucu li:nth-child(2) .srl-harf'), 'A');
    await s.al(`import('/oyunlar/ortak/js/arkadas.js?v=${(await oku('oyunlar/ortak/js/profil.js')).match(/arkadas\.js\?v=(\d+)/)[1]}').then(m => m.degis(k => { k.ark = { ${'k'.repeat(24)}: { kanal: '${'k'.repeat(24)}', id: '${'c'.repeat(16)}', ad: 'Ada', hesap: ${js(u.ad)}, tema: 'classic', eklendi: 1, son: 1 } }; }))`);
    const w = await sekme('/web/', TELEFON);
    await w.tik('#arkadaslar');
    await w.olana(`document.querySelector('.ek-ark .ek-yuz.resim > svg') && document.querySelector('.ek-ark .ek-unvan')?.textContent === 'Geç Kalan'`);
    await w.al(`document.querySelector('dialog[open] [data-kapat]').click()`);
    await w.olana(`!document.querySelector('dialog[open]')`);
    await w.tik('.ek-hesap');
    await w.gir();
    await w.kapali();
    await w.tik('#ara');
    await w.olana(`!!document.querySelector('dialog[open] input')`);
    await w.al(`(() => { const i = document.querySelector('dialog[open] input'); i.value = 'skinci'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await w.olana(`document.querySelector('.ek-bulunan .ek-yuz.resim > svg') && document.querySelector('.ek-bulunan .ek-unvan')?.textContent === 'Geç Kalan'`);
  });
});

/* ---------- WordNerd: iki site yayındaki gibi aynı adreste ---------- */
const wn = resolve(process.env.WORDNERD_REPO ?? join(kok, '..', 'WordNerdRevolution'), 'web');
describe('WordNerd', { skip: existsSync(join(wn, 'assets/js/skin.js')) ? false : `skin.js bulunamadı: ${wn}` }, () => {
  const W = duzenek({ dizinler: [['/WordNerdRevolution/', wn], ['/HouseNerd/', kok]] });
  const giyinik = { ...AVATAR, hat: 'tennisnerd-vizor', renk: 'blocknerd-gok', title: 'fastnerd-acemi', banner: 'ballnerd-salon' };
  before(async () => { [z] = await Promise.all([gercekSunucu(), W.ac()]); });
  after(async () => { await W.kapat(); await z?.kapat(); });

  test('avatar çizicisi HouseNerd’deki kopyayla aynı', async () => {
    const yazi = async yol => (await readFile(yol, 'utf8')).replaceAll('\r\n', '\n');
    assert.equal(await yazi(join(wn, 'assets/js/avatar.js')), await yazi(join(kok, 'oyunlar/ortak/js/wordnerd-avatar.js')));
  });

  test('oyun skinleri profilde ve listede görünür; düzenleme NerdHouse’ta açılır, dönünce yeni görünüş gelir', async t => {
    const b = await W.tarayici(t);
    z.bagla(b.s);
    const u = b.s.uye('kelimeci', 'sifre123', { avatar: giyinik });
    await z.sql('update public.profiles set avatar = $2 where id = $1', [u.id, js(giyinik)]);
    const kisi = { username: u.ad, get avatar() { return u.avatar; }, followers: 0, following: 0, me: true, followed: false };
    b.s.rpc.get_profile = () => ({ ...kisi, ok: true, avatar: u.avatar, admin: false, unlock_all: false, points: 12, streak: { current: 1, best: 2 }, items: PARCALAR, season_titles: [], people: { followers: [], following: [] },
      achievements: [{ id: 'streak2', level: 'easy', unlocked: false, progress: 1, target: 2 }], challenges: { played: 0, won: 0, draw: 0, lost: 0, active: 0, rounds: 0, round_wins: 0 },
      stats: { played: 0, win_rate: 0, streak: 0, best: 0, dist: [0, 0, 0, 0, 0, 0] }, recent: [] });
    b.s.rpc.follow_list = () => ({ ok: true, username: u.ad, kind: 'followers', total: 1, items: [{ ...kisi, avatar: u.avatar }] });
    b.s.rpc.notifications_list = () => ({ ok: true, items: [], unread: 0 });
    const n = await b.ac('/HouseNerd/web/', { hazir: `document.readyState === 'complete' && !!document.querySelector('.ek-hesap')?.checkVisibility()` });
    await n.al(`document.querySelector('.ek-hesap').click()`);
    await n.olana(`!!document.querySelector('.ek-hp [name="ad"]')`);
    await n.al(`(() => { const f = document.querySelector('.ek-hp form'), e = f.elements; e.ad.value = 'kelimeci'; e.sifre.value = 'sifre123'; f.requestSubmit(); })()`);
    await n.olana(`!document.querySelector('dialog.ek-hp') && !!localStorage.getItem('wn_auth')`);
    const w = await b.ac('/WordNerdRevolution/profile.html', { ekran: TELEFON, hazir: `document.readyState === 'complete' && !!document.querySelector('#profileHead')` });
    await w.olana(`document.querySelector('.profile-info > .badge')?.textContent === 'Acemi Şoför'`);
    await w.olana(`(() => { const i = document.querySelector('.profile-cover img'); return i?.src.includes('/HouseNerd/oyunlar/ortak/img/skin/ballnerd-salon.svg') && i.naturalWidth > 0; })()`);
    assert.equal(await w.al(`document.getElementById('profileHead').classList.contains('renkli')`), true);
    assert.equal(await w.al('document.documentElement.scrollWidth <= 320'), true);
    if (process.env.CIKTI) await foto(w, 'wn-profil-tel');
    // Çizimler inince avatar yeniden çizilir: vizör, şapkasız hâlinden farklıdır (kimlik numaraları sayılmaz).
    const ayni = hat => `(() => { const d = document.createElement('div'), duz = e => e.innerHTML.replace(/av\\d+/g, 'av'); d.innerHTML = WN.avatarSVG({ ...${js(giyinik)}, hat: '${hat}' }); return duz(d) === duz(document.querySelector('.profile-avatar .avatar')); })()`;
    await w.olana(`!!WN.avatarEk.hat['tennisnerd-vizor'] && ${ayni('tennisnerd-vizor')}`);
    assert.equal(await w.al(ayni('none')), false);
    assert.equal(await w.al(`!!document.querySelector('#avatarEditor, #editAvatarBtn')`), false);
    assert.equal(await w.al(`document.querySelector('.profile-actions a.primary').textContent.trim()`), 'Skinler');

    const l = await b.ac('/WordNerdRevolution/follows.html?u=kelimeci&type=followers', { hazir: `!!document.querySelector('.user-list li')` });
    await l.olana(`document.querySelector('.user-list small')?.textContent === 'Acemi Şoför'`);
    assert.equal(await l.al(`document.querySelector('.profile-pop small').textContent`), 'Acemi Şoför');
    if (process.env.CIKTI) await foto(l, 'wn-takip');

    await w.al(`document.querySelector('.profile-actions a.primary').click()`);
    await w.olana(`location.pathname === '/HouseNerd/web/' && !!document.querySelector('.ek-skinler[open] [data-parca]')`);
    await w.al(`document.querySelector('[data-tur="title"]').click()`);
    await w.olana(`!!document.querySelector('[data-parca="runnerd-kosucu"]')`);
    await w.al(`document.querySelector('[data-parca="runnerd-kosucu"]').click(); document.querySelector('[data-kaydet]').click()`);
    await w.olana(`document.body.textContent.includes('Yeni görünüşün hazır.')`);
    // Eski “Avatarı düzenle” bağlantısı da NerdHouse'a gider; İngilizce unvan
    const e = await b.ac('/WordNerdRevolution/profile.html#avatar', { hazir: `location.pathname === '/HouseNerd/web/' && !!document.querySelector('.ek-skinler[open] [data-parca]')` });
    await e.al(`localStorage.setItem('wn_ui_lang', 'en')`);
    const i = await b.ac('/WordNerdRevolution/profile.html', { hazir: `!!document.querySelector('#profileHead')` });
    await i.olana(`document.querySelector('.profile-info > .badge')?.textContent === 'Runner'`);
    assert.equal(await i.al(`document.querySelector('.profile-actions a.primary').textContent.trim()`), 'Skins');
    if (process.env.CIKTI) await foto(i, 'wn-profil-en');
    // Yönetici: “Tüm kilitleri aç” düğmesi düzenleyici olmadan da çalışır.
    const asil = b.s.rpc.get_profile, cagri = [];
    b.s.rpc.get_profile = () => ({ ...asil(), admin: true });
    b.s.rpc.set_unlock_all = p => { cagri.push(p.enabled); return { ok: true }; };
    const y = await b.ac('/WordNerdRevolution/profile.html', { hazir: `!!document.querySelector('#unlockAllBtn')` });
    await y.al(`document.getElementById('unlockAllBtn').click()`);
    await y.olana(`document.body.textContent.includes('Everything is unlocked.')`);
    assert.deepEqual(cagri, [true]);
  });
});
