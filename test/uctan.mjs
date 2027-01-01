// Bütün site, baştan sona. Dokuz oyunun her birinde bir sonuç üretilir; oyunun kendi sayfasında, profilde ve sıralamada aranır.
//   misafir   temiz tarayıcı, sunucuda SQL yok
//   eski      hesaplardan önceki sürümün kaydıyla gelen oyuncu, sonra ilk girişi
//   üye       bütün RPC'ler ve Edge kodu gerçek (test/gercek-sunucu.mjs)
//   kesinti   oyunun ortasında ağ, sonra oturum gider
// Uzun sürdüğü için kontrol.mjs'de yoktur:  node --test test/uctan.mjs
// Tek oyun: UCTAN=fastnerd   Süreleri yaz: UCTAN_SURE=1
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { setTimeout as bekle } from 'node:timers/promises';
import { gercekSunucu } from './gercek-sunucu.mjs';
import { duzenek, kok } from './tarayici.mjs';

const ADLAR = ['ballnerd', 'blocknerd', 'candynerd', 'chessnerd', 'fastnerd', 'fightnerd', 'noworrynerd', 'runnerd', 'tennisnerd'];
const V = {};
let ortakV;
for (const ad of ADLAR) {
  const html = await readFile(join(kok, 'oyunlar', ad, 'index.html'), 'utf8');
  V[ad] = (await readFile(join(kok, 'oyunlar', ad, 'assets/js/uygulama.js'), 'utf8')).match(/kayit\.js\?v=(\d+)/)[1];
  ortakV = html.match(/ortak\/js\/basla\.js\?v=(\d+)/)?.[1] ?? ortakV;
}
const paket = ad => `import('/oyunlar/ortak/js/${ad}.js?v=${ortakV}')`;
const modul = (oyun, ad) => `import('/oyunlar/${oyun}/assets/js/${ad}.js?v=${V[oyun]}')`;

const js = JSON.stringify;
const tr = n => n.toLocaleString('tr-TR');
const gun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
const dun = Date.now() - 864e5;
const telefon = { width: 390, height: 844, mobile: true }, masa = { width: 960, height: 600 };

const git = (a, hash) => a.al(`location.hash = ${js(hash)}`);
const var_ = (a, q, ms) => a.olana(`!!document.querySelector(${js(q)})`, ms);
const tikla = async (a, q) => { await var_(a, q); await a.al(`document.querySelector(${js(q)}).click()`); };
/** Adreste, seçiciye uyan öğelerden birinde metinlerin hepsi görünür. Bulunamazsa ekranda ne olduğunu söyler. */
async function gor(a, hash, q, metinler, ms = 40_000) {
  if (hash !== null) await git(a, hash);
  const son = Date.now() + ms;
  for (let l = []; ;) {
    l = await a.al(`[...document.querySelectorAll(${js(q)})].map(e => e.textContent.replace(/\\s+/g, ' ').trim())`).catch(() => l);
    if (l.some(x => metinler.every(m => x.includes(m)))) return;
    if (Date.now() > son) assert.fail(`${hash ?? ''} ${q} içinde ${js(metinler)} yok. Görünen: ${js(l.slice(0, 12))}`);
    await bekle(50);
  }
}
/** Üst menüdeki pencereden, oyuncu gibi */
async function giris(a, ad, dugme = '.ek-hesap') {
  await tikla(a, dugme);
  await var_(a, 'dialog.ek-hp[open] input[name="sifre"]');
  await a.al(`{ const f = document.querySelector('dialog.ek-hp form'); f.ad.value = ${js(ad)}; f.sifre.value = 'sifre123'; f.requestSubmit(); }`);
  await a.olana(`JSON.parse(localStorage.getItem('wn_me'))?.username === ${js(ad)} && !document.querySelector('dialog.ek-hp')`, 40_000);
}
const gecmis = (a, oyun, sahip) => a.al(`${paket('sonuc')}.then(s => s.gecmis(${js(oyun)}${sahip === undefined ? '' : `, { sahip: ${js(sahip)} }`}))`);
const depo = (a, ad) => a.al(`JSON.parse(localStorage.getItem(${js(ad)}))`);
/** Üyenin ilk sonucu bu duruma gelsin */
const durumda = (a, oyun, sahip, durum, sunucu) => a.olana(`${paket('sonuc')}.then(s => s.gecmis(${js(oyun)}, { sahip: ${js(sahip)} }))
  .then(l => l[0]?.durum === ${js(durum)} && ${js(sunucu ?? null)} === (l[0].sunucu ?? null) && l[0])`, 40_000);

/* ---------- 8BallNerd: gerçek kural, elle verilen fizik (oyunlar/ballnerd/test/mac-tarayici.js'teki gibi) ---------- */
function atislariKur(oda, D) {
  window.A = { ol: [], vur: null };
  D.gordu.k8 = D.gordu.k9 = 1;
  oda.nisan = () => new Promise(tamam => { A.vur = v => { A.vur = null; tamam(v); }; });
  oda.onHesap = () => ({ ol: A.ol, l: oda.l.map(t => ({ ...t, cep: A.ol.some(e => e.t === 'cep' && e.a === t.no) ? 1 : t.cep })) });
  oda.oynat = async (_, { on }) => { oda.l.forEach((t, i) => { t.cep = on.l[i].cep; }); return on.ol; };
  oda.vurdur = async s => ({ ...s, ol: [] });
  oda.bekle = async () => { };
}
const bilardoKur = a => a.al(`Promise.all([${modul('ballnerd', 'oda')}, ${modul('ballnerd', 'kayit')}]).then(([o, k]) => (${atislariKur})(o.oda, k.D))`);
/** Açılışta dokuz numara kurallı girer: maç tek vuruşta biter */
async function dokuzuSok(a) {
  await a.olana('!!window.A?.vur');
  await a.al(`A.ol = [{ t: 'top', a: 0, b: 1 }, { t: 'cep', a: 9, c: 1 }]; A.vur({ a: 0, g: .25, yan: 0, dik: 0 })`);
}

async function satrancHamle(a, u) {
  const tahta = `${modul('chessnerd', 'tahta')}.then(m => [...m.tahtalar].find(t => !t.kucuk))`;
  await a.olana(`${tahta}.then(t => !!t?.onHamle)`);
  await a.al(`${tahta}.then(t => t.onHamle(${js(u)}))`);
}

/* ---------- oyunlar ----------
   kayit   boş ilerlemeyle hızlı ve sessiz ayarlar          hazir   sayfa açıldı
   basla   oyunun ortasına gelir (üyede bilet de alınmıştır)
   bitir   oyunu bitirir, sunucuya giden puanı verir; null: kaybedildi, baştan oynanır (yalnız CandyNerd)
   kendi   oyunun kendi sayfası [adres, seçici, metinler]   profil, yerel, liste   satırda aranan metinler
   mod     üyede sunucuya giden mod; yoksa tek başına oynanan oyun sunucuya hiç gitmez   ekranda   sonuç ekranı
   eski    hesaplardan önceki sürümün kaydı, ekranda aranacaklar (sonda 1: yalnız yeni oyundan önce) ve artan sayaç */
const OYUN = {
  ballnerd: {
    kayit: { ayar: { ses: false, sakin: true } }, hazir: `!!document.querySelector('.menu nav')`,
    async basla(a) { await bilardoKur(a); await git(a, '#/mac/9/1'); await a.olana('!!window.A?.vur', 40_000); },
    async bitir(a) { await dokuzuSok(a); await var_(a, '.sonuc'); return { puan: null }; },
    yerelMod: '9', botPuan: 1, skin: ['ballnerd-gece', 'ballnerd-salon'], uzak: ['Rakip: Pofuduk', 'Kazanan: ballnerd_bot'], // ilk galibiyet ve beş dakikadan kısa maç
    kendi: () => ['#/gecmis', '[data-mac-liste] details', ['Rakip: Pofuduk', '9 Top']],
    profil: () => ['Rakip: Pofuduk'],
    eski: {
      kayit: { ad: 'Ada', secim: { masa: 'kahve', ista: 'akca', takim: 'klasik' }, rakip: { '8-1': { g: 2, m: 1 }, '9-2': { g: 1, m: 0 } }, okul: { ilk: { y: 3, d: 2 }, kesme: { y: 2, d: 4 } },
        gun: { [gun()]: { v: 6, iz: [[1], [2], [], [3], [4], [5]] } }, dakika: { p: 1200, n: 3 }, cikartma: { ilkgun: 1 }, gordu: { k8: 1, k9: 1 },
        // Hesaplardan önceki sürüm bilgisayara karşı yarım maçta adları null yazıyordu.
        mac: { r: 1, masa: 'kutup', ad: null, d: { oyun: 8, sira: 0, grup: [null, null], vuruslar: [], ist: [{}, {}], acilis: false, el: null, kazanan: null, neden: null, seri: 0 }, l: [[0, .5, .5, 0], [8, 1.5, .5, 0]] },
        ist: { mac: 4, galip: 3, seri: 2, enSeri: 2, sokus: 20, vurus: 40, faul: 3, enSokus: 4, paylas: 0 }, ayar: { ses: false, sakin: true, yardim: 1, bakis: 'ust', canli: false } },
      gorunur: [['#/', '.ana-menu a[data-no="8"] small', ['2 galibiyet']], ['#/', '.ana-menu a[data-no="1"] small', ['5 / ']], ['#/', '.ana-menu a[data-no="3"] small', ['1200']], ['#/', 'a[href="#/mac/devam"]', [''], 1]],
      artan: D => [D.ist.mac, 5],
    },
  },
  blocknerd: {
    kayit: { ayar: { ses: false, muzik: false, titre: false, sakin: true, ipucu: false, kalite: 0 } },
    hazir: `!!document.querySelector('.menu nav a') && !!document.querySelector('#main .ic')`, mod: 'bolum', ekranda: 'dialog[open].sonuc',
    async basla(a) { await git(a, '#/oyna/1'); await a.olana(`!!window.__bn && !window.__bn.g.bitti && !!document.querySelector('.hud')`, 40_000); },
    async bitir(a) {
      assert.equal(await a.al(`${modul('blocknerd', 'motor')}.then(({ Bot }) => { const o = window.__bn, b = new Bot(o.g, { en: 8 });
        for (let i = 0; i < 200 && !o.g.bitti; i++) { const h = b.hamle(); if (!h) break; o.oynat(h, false); } return o.g.bitti; })`), 'kazandi');
      await var_(a, 'dialog[open].sonuc', 40_000);
      return { puan: 1 };
    },
    kendi: () => ['#/skorlar/sayi', '.sk-s', ['Biten bölüm', '1 / 100']],
    profil: () => ['Bölüm 1', 'hamle'], yerel: () => ['1 resim tamam', 'Bölüm 1'], liste: () => ['Bölüm 1', 'toplam'],
    eski: {
      kayit: { dunya: 'aqua', bolum: { 1: { y: 3, p: 410, h: 16 }, 2: { y: 2, p: 380, h: 19 } }, guc: { cekic: 4, dondur: 2, yenile: 3 }, skor: [{ p: 2450, c: 31, k: 4, w: 'aqua', t: dun }], enDunya: { aqua: 2450 },
        gun: { [gun(-1)]: { n: 2, p: 900, m: 1 } }, rozet: { ilk: dun }, gordu: { gem: 1 }, yarim: null,
        ist: { oyun: 3, kazan: 2, sure: 340, hamle: 90, kare: 300, cizgi: 45, enCizgi: 2, enKombo: 4, temiz: 0, renkli: 1, buz: 0, sandik: 0, bomba: 0, hediye: 0, guc: 1, piksel: 60, paylas: 0, gem: 0 },
        ayar: { ses: false, muzik: false, titre: true, sakin: true, ipucu: false, kalite: 0 }, oto: null },
      gorunur: [['#/skorlar', '.sk-l .sk-p', ['2.450']], ['#/skorlar/sayi', '.sk-s', ['Biten bölüm', '2 / 100']], ['#/siralama', '.srl-yerel li', ['2 resim tamam', 'Bölüm 2', 'toplam 5']], ['#/profil', '.bolum-l li', ['16 hamle'], 1], ['#/profil', '.bolum-l li', ['19 hamle']]],
      artan: D => [D.ist.oyun, 4],
    },
  },
  candynerd: {
    kayit: { ayar: { ses: false, sakin: true, ipucu: false, bayram: false, gezin: false } }, ekran: telefon,
    hazir: `!!document.querySelector('.menu nav, #main > *')`, mod: 'bolum', ekranda: 'dialog[open].son',
    async basla(a) { await git(a, '#/oyna/1'); await a.olana('!!window.WN?.oyun?.s && !WN.oyun.bitti && !WN.oyun.s.mesgul', 40_000); },
    async bitir(a) {
      const r = await a.al(`import('/oyunlar/candynerd/test/surucu.js').then(s => s.oyna({ hiz: 8 }))`);
      if (r.durum !== 'kazandi') { await a.al(`document.querySelector('dialog.son')?.close()`); await git(a, '#/harita'); return null; }
      return { puan: 1, skor: r.puan };
    },
    kendi: () => ['#/defter', '.bl tr[data-n="1"]', ['1']],
    profil: r => ['Bölüm 1', tr(r.skor) + ' puan'], yerel: r => ['Bölüm 1', tr(r.skor) + ' puan'], liste: () => ['Bölüm 1', 'toplam'],
    eski: {
      kayit: { ad: 'Ada', bolum: { 1: { y: 3, p: 1725000 }, 2: { y: 2, p: 13100 } }, acik: 3, alet: { kasik: 5, masa: 3, cirpici: 2 }, kayip: { 3: 1 }, gun: { [gun(-1)]: { p: 9800, z: 4, o: { oklava: 2 }, b: 1, n: 8700 } },
        telas: { en: 18400, say: 3 }, goren: { 2: 1 }, basarim: {}, ist: { oyun: 6, kazanilan: 2, seker: 420, puan: 48000, zincir: 4, ozel: { oklava: 3 }, birlesim: 1, sure: 600, ikram: 0, topla: {} }, ayar: { ses: false, sakin: true, ipucu: false } },
      gorunur: [['#/', '.k-telas', ['18.400']], ['#/defter', '.bl tr[data-n="1"]', ['1.725.000']], ['#/defter', '.bl tr[data-n="2"]', ['13.100']], ['#/harita', '.durak.bitti[data-n="2"]', ['']], ['#/profil', '[data-bolumler] tr[data-n="2"]', ['13.100']], ['#/siralama', '.srl-yerel li', ['Bölüm 2', 'toplam 5']]],
      artan: D => [D.ist.kazanilan, 3],
    },
  },
  chessnerd: {
    kayit: { ayar: { ses: false, hareket: false } }, ekran: telefon, hazir: `!!document.querySelector('#main h1')`,
    async basla(a) {
      a.oyunId = await a.al(`${modul('chessnerd', 'baslat')}.then(m => m.oyunBaslat({ tur: 'bot', renk: 'w', sure: '10+0' }).id)`);
      await var_(a, '[data-is="terk"]');
      await satrancHamle(a, 'e2e4');
      await var_(a, '.hamleler button');
    },
    async bitir(a) { await tikla(a, '[data-is="terk"]'); await tikla(a, 'dialog[open] [data-kapat="evet"]'); await var_(a, '.oyun.bitti'); return { puan: null }; },
    yerelMod: 'bot', botPuan: 0, skin: [], uzak: ['Nerdy’ye karşı', '1 mağlubiyet'], // terk edilen oyun kilit açmaz
    kendi: () => ['#/defter', '#liste .oyun-satir', ['Nerdy', 'Kaybettin', 'Terk etti']],
    profil: () => ['Nerdy', 'Kaybettin', 'Terk etti'],
    // Sıralama yalnız puanlı oyunların rating'idir; bilgisayara karşı oyun oraya girmez.
    yerel: null,
    eski: {
      kayit: { ad: 'Emre', kiyafet: 'classic', tema: null, bayramAtla: null, ayar: { ses: false, tahta: 'tema', takim: 'canli', uc: false, nokta: true, koor: true, onsoz: true, hareket: false, nerdy: true, koc: false, bayram: false }, son: { seviye: 3, sure: '5+0', renk: 'w' },
        oyunlar: [{ id: 'm0abc12xyz', tur: 'bot', seviye: 3, ben: 'w', sure: '5+0', ek: 0, kalan: [120000, 200000], bas: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
          hamleler: ['e2e4', 'e7e5'], saatler: [], sonuc: { tur: 'terk', kazanan: 0 }, yardim: 0, zaman: dun, ad: '' }],
        bulmaca: { puan: 1040, rd: 90, cozulen: 12, yanlis: 3, gorulen: [], hatali: [], gecmis: [] }, gunluk: {}, firtina: { en: 17, son: [] }, seri: { en: 6 }, koor: { en: 9 }, ders: {}, basarim: {}, yenilen: { 1: 1, 2: 1 }, canli: {}, girisler: 4 },
      gorunur: [['#/defter', '#liste .oyun-satir', ['Kazandın', 'Terk etti', '1 hamle']], ['#/profil', '[data-yerel] a', ['Kazandın', 'Terk etti']]],
      artan: D => [D.oyunlar.length, 2],
    },
  },
  fastnerd: {
    kayit: { ayar: { ses: false, muzik: false, titre: false, sakin: true, kamera: 0, kalite: 0 } }, ekran: masa,
    hazir: `document.readyState === 'complete' && !document.querySelector('#perde') && !!document.querySelector('.ic > *')`, mod: 'sonsuz', ekranda: '.sonuc [data-sira]',
    async basla(a) { await git(a, '#/sur/sonsuz'); await a.olana(`window.__fn?.hal === 'sur' && __fn.m.mod === 'sonsuz' && __fn.m.metre > 25`, 60_000); },
    async bitir(a) {
      await a.al('__fn.durakla()');
      await tikla(a, 'dialog[open] [data-kapat="cik"]');
      await a.olana(`__fn.hal === 'sonuc' && !!document.querySelector('.sonuc [data-sira]')`, 40_000);
      return a.al(`({ puan: Math.round(__fn.m.ham), ekran: Math.round(__fn.m.puan), metre: Math.floor(__fn.m.metre) })`);
    },
    kendi: r => ['#/skorlar', '.sk-l li', [tr(r.ekran), `${tr(r.metre)} m`]],
    profil: r => [`${tr(r.metre)} m`, tr(r.puan)], yerel: r => [`${tr(r.metre)} m`, tr(r.puan)], liste: r => [`${tr(r.metre)} m`, tr(r.puan)],
    eski: {
      kayit: { para: 4321, secim: { araba: 'nerdonot', mod: 'sonsuz', dunya: 'classic', kiyafet: '' }, araba: { karton: { motor: 2, direksiyon: 1, renk: 0 }, nerdonot: { motor: 1, direksiyon: 0, renk: 0 } }, guc: { nitro: 1, miknatis: 0, kalkan: 0, yavas: 0, iki: 0, dev: 0 },
        skor: { sonsuz: [{ p: 8400, m: 1900, w: 'classic', a: 'karton', t: dun }], ters: [], tur: [], sure: [] }, dunya: { classic: 2600 }, gun: { [gun(-1)]: { n: 1, p: 3000, m: 1300 } }, gorev: { bit: 6, no: 9, l: [{ n: 6, i: 0 }, { n: 7, i: 0 }, { n: 8, i: 0 }] },
        cikartma: { ilk: dun, bin: dun }, gordu: { ders: 1 }, ist: { oyun: 12, metre: 15000, sure: 600, para: 9000, yakin: 20, jilet: 3, arasi: 1, sollama: 150, serit: 200, nitro: 9, guc: 5, nerd: 1, elmas: 2, ezik: 0, savrulan: 4, rampa: 1, polis: 0, yolver: 0, korna: 2, enHiz: 230, enKombo: 8, paylas: 0 },
        ayar: { ses: false, muzik: false, titre: true, sakin: true, kamera: 1, kalite: 0 }, oto: null },
      gorunur: [['#/', '.mod-soz', ['8.400', '1.900 m']], ['#/', '#kese', ['4.321'], 1], ['#/skorlar', '.sk-l li', ['8.400', '1.900 m']], ['#/skorlar/sayi', '.sk-s', ['Sürüş', '12'], 1]],
      artan: D => [D.ist.oyun, 13],
    },
  },
  fightnerd: {
    kayit: { ayar: { ses: false, muzik: false, sakin: true, kalite: 0 }, gordu: { ogren: 1, kapi: 1 } }, ekran: telefon,
    hazir: `!!document.querySelector('#main a[href="#/oyna"]')`, mod: 'kosu', ekranda: '#gazete:not([hidden])',
    async basla(a, { uye } = {}) {
      await git(a, '#/oyna');
      await a.olana(`!!window.__fn && !window.__fn.dur && window.__fn.o.faz !== 'bitti' && document.querySelector('#cevir').classList.contains('kapali')`, 40_000);
      if (uye) await a.olana(`${modul('fightnerd', 'kayit')}.then(k => k.D.yarim?.bilet?.bilet)`, 40_000);
    },
    async bitir(a) { await a.al('window.__fn.bitir()'); await a.olana(`!document.querySelector('#gazete').hidden`, 40_000); return { puan: 1 }; },
    kendi: () => ['#/skorlar', '.sk-t tbody tr', ['1', 'Kalem Kılıç']],
    profil: () => ['Sayfa 1', 'Kalem Kılıç'], yerel: () => ['Sayfa 1', 'Kalem Kılıç'], liste: () => ['Sayfa 1', 'Kalem Kılıç'],
    eski: {
      kayit: { silah: 'cetvel', silahlar: { kalem: 1, cetvel: 1 }, ayrac: '', murekkep: 240, masa: { can: 2, hasar: 1 }, olen: { yazim: 14, virgul: 6 }, olum: { unlem: 2 }, dost: { word: 3 }, guc: { w_vur: 1 },
        skor: [{ n: 12, p: 8450, s: 'cetvel', k: 'unlem', t: dun, sn: 412, y: 0, g: 0 }, { n: 7, p: 3100, s: 'kalem', k: '', t: dun - 864e5, sn: 205, y: 0, g: 1 }], gun: { [gun(-1)]: { n: 7, p: 3100, d: 1 } }, rozet: {}, gordu: { ogren: 1, kapi: 1, yazim: 1 }, yarim: null,
        ist: { kosu: 7, dalga: 38, enDalga: 12, enPuan: 8450, olu: 190, patron: 2, sure: 1400, murekkep: 610, kelime: 4, kritik: 30, kusursuz: 5, kapak: 3, atil: 80, gecis: 12, enVurus: 210, gunluk: 1, paylas: 0, alis: 4, seri: 1 },
        ayar: { ses: false, muzik: false, titre: true, sarsinti: false, sayilar: true, yardim: false, sakin: true, kalite: 0 }, oto: null },
      gorunur: [['#/', '#kese b', ['240']], ['#/', '#main a.rekor b', ['12']], ['#/skorlar', '.sk-t tbody tr', ['12', '8.450']], ['#/skorlar', '.sk-t tbody tr', ['7', '3.100']], ['#/siralama', '.srl-yerel li', ['Sayfa 12', 'Cetvel Mızrak']]],
      artan: D => [D.ist.kosu, 8], profil: ['Sayfa 1', 'Cetvel Mızrak'],
    },
  },
  noworrynerd: {
    kayit: { ayar: { ses: false, sakin: true, bayram: false, gezin: false } }, ekran: telefon, hazir: `!!document.querySelector('#main > *') && !!window.WN`, mod: 'kule', ekranda: '.sk-puan',
    async basla(a) {
      await a.al(`WN.oyunT = null; location.hash = '#/oyna/kule'`);
      await a.olana('!!WN.oyunT', 40_000);
      await a.al('void WN.oyunT.basla()');
      await a.olana(`WN.oyunT.hal === 'oyun'`, 40_000);
      await bekle(1700); // sunucu Kule'de 1,6 saniyeden kısa oyunu kabul etmez
    },
    async bitir(a) {
      // Bir kat koyar, sonra zamanlamadan bırakır: kule kısa sürede biter.
      await a.al(`(async () => { const s = WN.oyunT.s; s.dur = true;
        for (let n = 0; n < 7200 && !s.bittiMi; n++) { s.adim(1 / 60); if (!s.bittiMi) { if (!s.puan) s.oyun.bot(); else s.oyun.tus({ key: ' ' }); } if (n % 30 === 0) await new Promise(r => setTimeout(r)); } })()`);
      await a.olana(`WN.oyunT.hal === 'son'`, 40_000);
      const puan = await a.al('WN.oyunT.s.puan');
      assert.ok(puan > 0, 'Kule puansız bitti');
      return { puan };
    },
    kendi: r => ['#/defter', '.rek li', [tr(r.puan)]],
    profil: r => [tr(r.puan)], yerel: r => [`${tr(r.puan)} puan`], liste: r => [`${tr(r.puan)} puan`],
    siralamaYolu: '#/siralama/kule',
    eski: {
      kayit: { ad: 'Emre', rekor: { kule: { p: 90000, m: 3, n: 4 }, yengec: { p: 2400, m: 2, n: 7 }, dugme: { p: 1000, m: 1, n: 1 } }, gun: { [gun(-1)]: { kule: { p: 900, m: 1 } } },
        kalici: { cay: { c: 12, t: 500, u: [1, 2, 0, 0, 0, 0, 0, 0], el: 10, son: dun }, dugme: { n: 12, top: 52, od: 1 } }, cikartma: {}, gordu: {}, ist: { oyun: 12, sure: 900, sec: 0, paylas: 0 }, ayar: { ses: false, sakin: true } },
      gorunur: [['#/defter', '.rek li', ['90.000']], ['#/defter', '.rek li', ['2.400']], ['#/profil', '[data-eniyi] li[data-mod="kule"]', ['90.000']], ['#/siralama/kule', '.srl-yerel li', ['90.000 puan']]],
      artan: D => [D.ist.oyun, 13],
    },
  },
  runnerd: {
    // İlk koşu öğretmedir, geçmişe yazılmaz; oyuncu onu bitirmiş sayılır.
    kayit: { ogrendi: true, ayar: { ses: false, muzik: false, sakin: true } }, ekran: telefon, hazir: `!!document.querySelector('#main .kapi')`, mod: 'kosu', ekranda: '.h-panel .son',
    async basla(a) {
      await git(a, '#/kos');
      await var_(a, '#durBtn', 40_000);
      await a.al(`import('/oyunlar/runnerd/test/surucu.js').then(m => m.kur())`);
      await a.olana('S.k.s > 8', 60_000);
    },
    async bitir(a) {
      await a.al(`dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyP' }))`);
      await tikla(a, 'dialog.mola [data-kapat="bitir"]');
      const r = await a.al(`({ puan: Math.floor(S.k.ham), ekran: Math.floor(S.k.puan), metre: Math.floor(S.k.s) })`);
      await var_(a, '.h-panel .son');
      return r;
    },
    kendi: () => ['#/defter', '.defter .sayilar', ['1']],
    profil: r => [`${tr(r.metre)} m`, tr(r.puan)], yerel: r => [`${tr(r.metre)} m`, tr(r.puan)], liste: r => [`${tr(r.metre)} m`, tr(r.puan)],
    eski: {
      kayit: { ad: 'Deneme', simit: 2750, rekor: 4321, uzak: 1800, gorev: { set: 2, il: [0, 0, 0], ok: [0, 0, 0] }, harf: 1, kademe: { miknatis: 2, zipzip: 1, cift: 0, baret: 0, marti: 0 }, giy: 'kosucu', kiyafet: { kosucu: 1 }, gun: { [gun(-1)]: { n: 2, p: 1500, m: 700 } }, cikartma: { paylas: dun }, ogrendi: true,
        ist: { kosu: 17, metre: 12345, simit: 900, zipla: 80, kay: 40, kilpayi: 12, guc: 9, ucus: 30, kelime: 1, carpti: 14, yakalandi: 3, ceza: 2, paylas: 1, meydan: 0 }, ayar: { ses: false, muzik: false, sakin: true } },
      gorunur: [['#/', '.direk', ['Rekorun 4.321']], ['#/', '.cuzdan', ['2.750']], ['#/defter', '.defter .sayilar', ['4.321', '1.800']]],
      artan: D => [D.ist.kosu, 18],
    },
  },
  tennisnerd: {
    kayit: { ad: 'Ada', ayar: { ses: false, muzik: false, hakem: false, titre: false, sakin: true, kalite: 0 } }, ekran: masa,
    hazir: `!!document.querySelector('.menu nav a') && !!document.querySelector('#main .ic > *')`, mod: 'tenis-bot', ekranda: '.sonuc',
    async basla(a, { uye } = {}) {
      await a.al(`${modul('tennisnerd', 'akis')}.then(({ Akis }) => { if (Akis.uctan) return; Akis.uctan = 1; const e = Akis.prototype.kare; Akis.prototype.kare = function (dt) { window.A = this; return e.call(this, dt); }; })`);
      const once = await a.al(`performance.getEntriesByType('resource').filter(r => r.name.includes('/rpc/hn_basla')).length`);
      await git(a, '#/mac/tur/rana');
      await a.olana('!!window.A && !A.kapandi && A.m.skor.n === 0 && A.m.skor.kazanan < 0', 40_000);
      if (uye) await a.olana(`performance.getEntriesByType('resource').filter(r => r.name.includes('/rpc/hn_basla')).length > ${once}`, 40_000);
    },
    async bitir(a) {
      assert.equal(await a.al(`(() => { const m = A.m; for (let i = 0; m.skor.kazanan < 0 && i < 500; i++) { m.faz = 'ralli'; m.bitir('kazandiran', 0); } return m.skor.kazanan; })()`), 0);
      await var_(a, '.sonuc', 40_000);
      return { puan: 1 };
    },
    yerelMod: 'tenis-bot', yerelPuan: null,
    kendi: () => ['#/gecmis', '[data-mac-liste] details', ['Rakip: Ralli Rana', 'Kazanan: Ada']],
    profil: () => ['Rakip: Ralli Rana'], yerel: () => ['Kazandın', 'Ralli Rana'], liste: () => ['1 galibiyet', '1 maç'],
    eski: {
      kayit: { ad: 'Ada', spor: 'tenis', top: 241, bicim: 'kisa', secim: { raket: 'kursun', kilik: 'lacivert', sapka: '', sol: true }, acik: { mahalle: 1, beyaz: 1, kursun: 1, lacivert: 1 }, tur: { tenis: { rana: 7, zeynep: 1 }, masa: { rana: 3 } }, gun: { [gun()]: { v: 21, d: 2, iz: [3, 1, 0, 3, 3, 1, 0, 3, 3, 1, 3, 0] } },
        rekor: { 'hedef-tenis': 30 }, kupa: null, kupalar: { tenis: 1, masa: 0 }, cikartma: { ilkmac: 1, ilkgalip: 1 }, gordu: { vur: 1, servis: 6 }, ist: { mac: 12, galip: 9, seri: 3, enSeri: 5, sayi: 150, as: 14, mukemmel: 60, super: 4, enHiz: { tenis: 171.5, masa: 52 }, enRalli: { tenis: 18, masa: 11 }, arkadas: 2, dalis: 1 },
        ayar: { ses: false, muzik: false, hakem: false, titre: false, sakin: true, yardim: 1, hiz: .8, kosu: false, tekrar: false, kalite: 0, bayram: false, gezin: true } },
      gorunur: [['#/', '.m-para', ['241'], 1], ['#/karne', '#main', ['172 km/sa', '18 vuruş', '6/84']]],
      artan: D => [D.ist.mac, 13],
    },
  },
};

/** Sonuç ekranında sırasını yazan oyunlar */
const SIRALI = ['fastnerd', 'runnerd'];
const secili = ADLAR.filter(ad => !process.env.UCTAN || process.env.UCTAN.split(',').includes(ad));
const D = duzenek({ sayfalar: { '/bos.html': '<!doctype html>' } });
let z;

/** Oyunu kendi tarayıcısında açar. kayit: tarayıcıda hazır duran ilerleme · sunucu: gerçek SQL'e bağlı */
async function ac(t, ad, { kayit = OYUN[ad].kayit, sunucu = false } = {}) {
  const o = OYUN[ad], b = await D.tarayici(t);
  if (sunucu) z.bagla(b.s);
  await (await b.ac('/bos.html')).al(`localStorage.setItem('${ad}-1', ${js(js({ dil: 'tr', ...kayit }))})`);
  return { s: b.s, a: await b.ac(`/oyunlar/${ad}/`, { hazir: o.hazir, ekran: o.ekran, sure: 40_000 }), o }; // yüklü bilgisayarda 3B sahne geç açılır
}
/** ortada: oyun sürerken yapılacak iş · geri: oyun kaybedilirse onu geri alan iş */
async function oyna(a, o, { uye, ortada, geri } = {}) {
  for (let i = 0; i < 6; i++) {
    await o.basla(a, { uye });
    await ortada?.();
    const r = await o.bitir(a);
    if (r) return r;
    await geri?.();
  }
  assert.fail('oyun altı denemede kazanılamadı');
}
/** Tek bir sonuç yazılmış mı; değerleri tutuyor mu */
async function tekSonuc(a, ad, beklenen, sahip) {
  const l = await gecmis(a, ad, sahip);
  assert.equal(l.length, 1, 'geçmişteki sonuç sayısı');
  for (const [k, v] of Object.entries(beklenen)) assert.equal(l[0][k], v, `${ad} sonucu: ${k}`);
  return l[0];
}
/** Canlı kanalın sayfadaki taklidi. Yalnız oyunun odası taşınır; ortak arkadaş hattı boş kalır. */
function sahteKanal(onek) {
  window.cikan = [];
  const yerel = new Map();
  window.giren = l => l.forEach(m => yerel.get(m.topic)?.onmessage({ data: JSON.stringify(m) }));
  window.WebSocket = class {
    readyState = 1;
    constructor() { queueMicrotask(() => this.onopen?.()); }
    send(ham) {
      const m = JSON.parse(ham), yanit = payload => queueMicrotask(() => this.onmessage?.({ data: JSON.stringify({ topic: m.topic, event: 'phx_reply', ref: m.ref, payload }) }));
      if (m.event === 'heartbeat') return yanit({ status: 'ok' });
      if (!m.topic.startsWith(onek)) return;
      if (m.event === 'phx_join') { yerel.set(m.topic, this); yanit({ status: 'ok' }); } else if (m.event === 'broadcast') window.cikan.push(m);
    }
    close() { this.readyState = 3; }
  };
}
/** İki üye, iki tarayıcı ve aralarında ileti taşıyan döngü */
async function ikili(t, ad) {
  const [ev, konuk] = await Promise.all(['_ev', '_konuk'].map(async son => {
    const { s, a } = await ac(t, ad, { kayit: { ...OYUN[ad].kayit, ad: ad + son }, sunucu: true });
    const u = s.uye(ad + son, 'sifre123');
    await a.al(`(${sahteKanal})('realtime:${ad}-')`);
    await giris(a, u.ad);
    return { s, a, u };
  }));
  let bitti = false;
  const tasi = (async () => {
    while (!bitti) {
      const l = await Promise.all([ev, konuk].map(x => x.a.al('window.cikan?.splice(0) ?? []').catch(() => [])));
      await Promise.all([ev, konuk].map((x, i) => l[1 - i].length && x.a.al(`giren(${js(l[1 - i])})`).catch(() => { })));
      await bekle(25);
    }
  })();
  return { ev, konuk, durdur: async () => { bitti = true; await tasi; } };
}
const satirlar = uid => z.sql('select oyun, mod, puan::float8 puan, durum from public.hn_sonuc where sahip = $1 order by bitis', [uid]);
const sureli = (ad, f) => test(ad, { timeout: 240_000 }, async t => {
  const bas = Date.now();
  await f(t);
  if (process.env.UCTAN_SURE) console.log(`${((Date.now() - bas) / 1000).toFixed(1)} sn · ${ad}`);
});

describe('uçtan uca', { concurrency: 4 }, () => {
  before(async () => { [z] = await Promise.all([gercekSunucu(), D.ac()]); });
  after(async () => { await D.kapat(); await z?.kapat(); });

  for (const ad of secili) sureli(`misafir, SQL yok: ${ad}`, async t => {
    const { s, a, o } = await ac(t, ad);
    const r = await oyna(a, o);
    await tekSonuc(a, ad, { sahip: null, durum: 'yerel', mod: o.yerelMod ?? o.mod, puan: o.yerelPuan === undefined ? r.puan : o.yerelPuan });
    for (let tur = 0; tur < 2; tur++) {
      await gor(a, ...o.kendi(r));
      await gor(a, '#/profil', '.hn-profil h1', ['Misafir']);
      await gor(a, null, '[data-yerel] li, [data-yerel] details, [data-yerel] a', o.profil(r));
      if (ad === 'ballnerd') {
        await git(a, '#/siralama');
        await a.olana(`location.hash === '#/gecmis'`); // 8BallNerd'de sıralama yok
      } else {
        await gor(a, o.siralamaYolu ?? '#/siralama', '.srl-sunucu[data-hal="kapali"]', ['Sıralama henüz açılmadı']);
        if (o.yerel) await gor(a, null, '.srl-yerel li', o.yerel(r));
      }
      if (!tur) { await git(a, '#/'); await a.yenile(); } // sayfa kapanıp açılsa da aynısı görünür
    }
    assert.equal(s.sayi('/rest/v1/rpc/hn_basla') + s.sayi('/rest/v1/rpc/hn_bitir') + s.sayi('/rest/v1/rpc/hn_kayit_yaz'), 0, 'misafir sunucuya yazmaya çalıştı');
  });

  for (const ad of secili) sureli(`eski kayıtla gelen: ${ad}`, async t => {
    const { eski } = OYUN[ad], { s, a, o } = await ac(t, ad, { kayit: OYUN[ad].eski.kayit, sunucu: true });
    const u = s.uye(ad + '_eski', 'sifre123');
    for (const [yol, q, metinler] of eski.gorunur) await gor(a, yol, q, metinler);
    const r = await oyna(a, o);
    const eskiler = async () => { for (const [yol, q, metinler, once] of eski.gorunur) if (!once) await gor(a, yol, q, metinler); };
    await eskiler();
    await gor(a, '#/profil', '[data-yerel] li, [data-yerel] details, [data-yerel] a', eski.profil ?? o.profil(r));
    // Kayıt gecikmeli yazılır; arka plandaki sekmede zamanlayıcı daha da yavaştır.
    const yazildi = Date.now() + 40_000;
    let sayi, beklenen;
    while (([sayi, beklenen] = eski.artan(await depo(a, ad + '-1')))[0] !== beklenen && Date.now() < yazildi) await bekle(50);
    assert.equal(sayi, beklenen, 'yeni oyun eski sayaca eklenir');

    // İlk giriş: ilerleme üyeye kopyalanır ve hesaba yazılır, misafirinki yerinde kalır.
    await git(a, '#/');
    await giris(a, u.ad);
    const son = Date.now() + 40_000;
    let hesapta;
    while (!(hesapta = (await z.sql('select veri from public.hn_kayit where sahip = $1 and oyun = $2', [u.id, ad]))[0])) {
      assert.ok(Date.now() < son, 'ilerleme hesaba yazılmadı');
      await bekle(100);
    }
    assert.deepEqual(eski.artan({ oyunlar: [], ...hesapta.veri }), eski.artan((await depo(a, `${ad}-1:uye:${u.id}`)).veri), 'hesaptaki ilerleme üyeninkiyle aynı');
    assert.deepEqual(eski.artan((await depo(a, `${ad}-1:uye:${u.id}`)).veri), [beklenen, beklenen]);
    assert.deepEqual(eski.artan(await depo(a, ad + '-1')), [beklenen, beklenen]);
    await a.yenile();
    await eskiler();
    assert.deepEqual(await satirlar(u.id), [], 'misafirken oynanan oyun üyenin sonucu sayılmaz');
  });

  // Sıralaması olmayan bilgisayara karşı maç da biletle sunucuya gider; skin kilitleri oradan açılır.
  for (const ad of secili.filter(x => OYUN[x].botPuan !== undefined)) sureli(`üye, bota karşı maç skine sayılır: ${ad}`, async t => {
    const { s, a, o } = await ac(t, ad, { sunucu: true });
    const u = s.uye(ad + '_bot', 'sifre123');
    await giris(a, u.ad);
    const r = await oyna(a, o, { uye: true, ortada: async () => {
      const son = Date.now() + 20_000;
      // Deneme saniyede biter; sunucu birkaç saniyeden kısa maçı saymadığı için bilet geriye alınır.
      while (!(await z.sql(`update public.hn_bilet set baslangic = baslangic - interval '1 minute' where sahip = $1 returning id`, [u.id])).length) { assert.ok(Date.now() < son, 'bilet alınmadı'); await bekle(50); }
      if (ad !== 'chessnerd') return;
      await a.olana(`JSON.parse(localStorage.getItem('chessnerd-1:uye:${u.id}')).veri.oyunlar.some(x => x.bilet)`);
      await a.al('window.eski = true; location.reload()'); // yarım kalan oyun aynı biletle biter
      await a.olana(`!window.eski && !!document.querySelector('[data-is="terk"]')`);
    } });
    await durumda(a, ad, u.id, 'gonderildi', 'onayli');
    assert.deepEqual(await satirlar(u.id), [{ oyun: ad, mod: o.yerelMod, puan: o.botPuan, durum: 'onayli' }]);
    assert.equal((await z.sql('select count(*)::int adet from public.hn_bilet where sahip = $1', [u.id]))[0].adet, 1, 'bir maça bir bilet');
    const { skinler, sartlar } = await z.cagir('authenticated', u.id, 'hn_skinler');
    assert.deepEqual(skinler.filter(x => x[2] && sartlar[x[2]].acik).map(x => x[1]).sort(), o.skin, 'açılan skinler');
    await gor(a, '#/profil', ':is([data-gecmis], [data-yerel]) :is(li, details, a)', o.profil(r));
    // Başkası profili açınca da maç, oyuncunun hesap adıyla görünür.
    const { s: s2, a: a2 } = await ac(t, ad, { sunucu: true });
    await gor(a2, '#/profil/' + u.ad, ad === 'ballnerd' ? '[data-gecmis] details' : '[data-ozet] li', o.uzak);
    if (ad === 'chessnerd') await gor(a2, null, '[data-gecmis] .hn-satranc-satir', ['Nerdy', ' kazandı', '1 hamle']);
    assert.equal(s2.sayi('/rest/v1/rpc/hn_basla'), 0);
  });

  for (const ad of secili.filter(x => OYUN[x].mod)) sureli(`üye, gerçek sunucu: ${ad}`, async t => {
    const { s, a, o } = await ac(t, ad, { sunucu: true });
    const u = s.uye(ad + '_uye', 'sifre123');
    await giris(a, u.ad);
    const r = await oyna(a, o, { uye: true });
    await durumda(a, ad, u.id, 'gonderildi', 'onayli');
    assert.deepEqual(await satirlar(u.id), [{ oyun: ad, mod: o.mod, puan: r.puan, durum: 'onayli' }]);
    if (SIRALI.includes(ad)) {
      await gor(a, null, '[data-sira] a', ['Sıran 1.']);
      assert.equal(await a.al(`document.querySelector('[data-sira] a').getAttribute('href')`), '#/siralama?mod=' + o.mod);
    }
    await gor(a, ...o.kendi(r));
    const siralama = o.siralamaYolu ?? '#/siralama', profil = '[data-gecmis] li, [data-gecmis] details';
    await gor(a, siralama, '.srl-sunucu[data-hal="liste"] li.srl-ben', [u.ad, ...o.liste(r)]);
    if (SIRALI.includes(ad)) { // sonuç ekranındaki bağlantı Günün Koşusu'nda günlük listeyi açar
      await git(a, '#/siralama?mod=gunluk');
      await var_(a, '[data-grup="mod"] [data-v="gunluk"][aria-checked="true"]');
    }
    await gor(a, '#/profil', '.hn-profil h1', ['@' + u.ad]);
    await gor(a, null, '[data-yerel] li, [data-yerel] details', o.profil(r));
    await gor(a, null, profil, o.profil(r));
    // Başka biri, misafir olarak
    const { a: b } = await ac(t, ad, { sunucu: true });
    await gor(b, siralama, '.srl-sunucu[data-hal="liste"] li', [u.ad, ...o.liste(r)]);
    await gor(b, '#/profil/' + u.ad, '.hn-profil h1', ['@' + u.ad]);
    await gor(b, null, profil, o.profil(r));
  });

  for (const ad of secili.filter(x => OYUN[x].mod)) sureli(`oyun ortasında kesinti: ${ad}`, async t => {
    const { s, a, o } = await ac(t, ad, { sunucu: true });
    const u = s.uye(ad + '_kopuk', 'sifre123');
    await giris(a, u.ad);
    const bir = await oyna(a, o, { uye: true, ortada: () => { s.kapali = true; }, geri: () => { s.kapali = false; } });
    await durumda(a, ad, u.id, 'bekliyor');
    if (SIRALI.includes(ad)) await gor(a, null, '[data-sira]', ['Henüz gönderilemedi'], 40_000);
    assert.deepEqual(await satirlar(u.id), []);
    // Oyuncu ertesi açılışta yalnız oyunun ana sayfasına bakar: bekleyen sonuç oradan da gider. Biri portala bakar.
    if (ad === 'noworrynerd') {
      await a.komut('Page.navigate', { url: await a.al(`location.origin + '/web/index.html'`) });
      s.kapali = false;
    } else {
      await git(a, '#/');
      s.kapali = false;
      await a.yenile();
    }
    const son = Date.now() + 40_000;
    while (!(await satirlar(u.id)).some(x => x.durum === 'onayli')) { assert.ok(Date.now() < son, 'bekleyen sonuç ana sayfadan gönderilmedi'); await bekle(100); }
    assert.deepEqual((await satirlar(u.id)).map(x => x.puan), [bir.puan]);
    if (ad === 'noworrynerd') await a.yukle();

    // Oturum sunucuda düşer (şifre başka yerde değişti): sonuç bekler, misafire karışmaz, aynı kişi girince bir kez gider.
    const iki = await oyna(a, o, { uye: true, ortada: () => s.dusur(u.ad), geri: () => giris(a, u.ad) });
    await a.olana(`!localStorage.getItem('wn_me')`);
    await bekle(1500);
    assert.ok(await a.al(`!!document.querySelector(${js(o.ekranda)})`), 'oturum düşünce sonuç ekranı kayboldu');
    await durumda(a, ad, u.id, 'bekliyor');
    assert.deepEqual(await gecmis(a, ad, null), [], 'üyenin sonucu misafire yazıldı');
    await gor(a, '#/profil', '.hn-profil h1', ['Misafir']);
    await giris(a, u.ad);
    await durumda(a, ad, u.id, 'gonderildi', 'onayli');
    assert.deepEqual((await satirlar(u.id)).map(x => x.puan), [bir.puan, iki.puan]);
    assert.deepEqual((await gecmis(a, ad, u.id)).map(k => k.sunucu), ['onayli', 'onayli']);
    await gor(a, null, '.hn-profil h1', ['@' + u.ad]);
  });

  for (const ad of SIRALI.filter(x => secili.includes(x))) sureli(`misafir sonuç ekranından girer: ${ad}`, async t => {
    const { s, a, o } = await ac(t, ad, { sunucu: true });
    const u = s.uye(ad + '_giren', 'sifre123');
    // Başka cihazdan dolu bir kayıt: girişte ilerleme gerçekten değişir.
    await z.sql(`insert into public.hn_kayit (sahip, oyun, veri, surum) values ($1, $2, $3, 1)`, [u.id, ad, js({ ...OYUN[ad].eski.kayit })]);
    await oyna(a, o);
    await a.al(`window.ayniSayfa = document.querySelector(${js(o.ekranda)})`);
    await giris(a, u.ad, '[data-sira] [data-hesap-pencere]');
    await gor(a, null, '[data-sira]', ['Sıralama puanı', 'Bir sonraki']);
    await bekle(1500);
    assert.ok(await a.al(`window.ayniSayfa?.isConnected`), 'giriş yapınca sonuç ekranı kayboldu');
  });

  if (secili.includes('fightnerd')) sureli('yarım koşu bırakılıp yenisine başlanır: fightnerd', async t => {
    const { s, a, o } = await ac(t, 'fightnerd', { sunucu: true });
    const u = s.uye('fight_yarim', 'sifre123');
    await giris(a, u.ad);
    await o.basla(a, { uye: true });
    await git(a, '#/');
    await a.olana(`document.documentElement.dataset.sayfa !== 'oyna'`);
    await git(a, '#/oyna');
    await gor(a, null, 'dialog[open]', ['1. sayfada kaldın']);
    await tikla(a, 'dialog[open] [data-kapat="yeni"]');
    await durumda(a, 'fightnerd', u.id, 'gonderildi', 'onayli');
    assert.deepEqual((await satirlar(u.id)).map(x => x.puan), [1]);
    assert.deepEqual(await a.al(`${modul('fightnerd', 'kayit')}.then(k => k.D.skor.map(x => x.n))`), [1]);
  });

  if (secili.includes('ballnerd')) sureli('canlı maç, sonunda ağ ve oturum gider: ballnerd', async t => {
    const { ev, konuk, durdur } = await ikili(t, 'ballnerd');
    try {
      for (const { a } of [ev, konuk]) await bilardoKur(a);
      await git(ev.a, '#/canli/uctanmasa?o=9');
      await git(konuk.a, '#/canli/uctanmasa');
      const mac = `${modul('ballnerd', 'kayit')}.then(k => k.D.canli?.uctanmasa?.m?.mac)`;
      for (const { a } of [ev, konuk]) await a.olana(mac, 40_000);
      const son = Date.now() + 40_000;
      while ((await z.sql('select count(*)::int n from public.hn_mac_taraf'))[0].n < 2) { assert.ok(Date.now() < son, 'konuk maça katılmadı'); await bekle(50); }
      konuk.s.kapali = true;
      ev.s.dusur(ev.u.ad);
      await dokuzuSok(ev.a);
      for (const { a } of [ev, konuk]) await var_(a, '.sonuc', 40_000);
      await ev.a.olana(`!localStorage.getItem('wn_me')`);
      for (const { a, u } of [ev, konuk]) await durumda(a, 'ballnerd', u.id, 'bekliyor');
      konuk.s.kapali = false;
      await konuk.a.al(`dispatchEvent(new Event('online'))`);
      await git(ev.a, '#/'); // maç sayfasında üst menü yoktur
      await var_(ev.a, '.menu nav');
      await giris(ev.a, ev.u.ad);
      await durumda(ev.a, 'ballnerd', ev.u.id, 'gonderildi', 'onayli');
      await konuk.a.al(`dispatchEvent(new Event('online'))`);
      await durumda(konuk.a, 'ballnerd', konuk.u.id, 'gonderildi', 'onayli');
      assert.deepEqual(await z.sql(`select durum, kazanan from public.hn_mac where oyun = 'ballnerd'`), [{ durum: 'onayli', kazanan: 1 }]);
      for (const { a, u, o: rakip } of [{ ...ev, o: konuk }, { ...konuk, o: ev }]) {
        await gor(a, '#/gecmis', '[data-mac-liste] details', ['Rakip: ' + rakip.u.ad, 'İki taraf onayladı']);
        await gor(a, '#/profil', '[data-gecmis] details', ['Rakip: ' + rakip.u.ad]);
        assert.equal((await gecmis(a, 'ballnerd', u.id)).length, 1);
      }
      await gor(konuk.a, '#/profil/' + ev.u.ad, '[data-gecmis] details', ['Rakip: ' + konuk.u.ad, 'Kazanan: ' + ev.u.ad]);
    } finally { await durdur(); }
  });

  if (secili.includes('chessnerd')) sureli('puanlı maç, ortasında ağ ve oturum gider: chessnerd', async t => {
    const { ev, konuk, durdur } = await ikili(t, 'chessnerd');
    try {
      await git(ev.a, '#/canli');
      await tikla(ev.a, '[data-sure="5+0"]');
      await tikla(ev.a, '[data-renk="w"]');
      await tikla(ev.a, '[data-puanli="1"]:not([disabled])');
      await tikla(ev.a, '#olustur');
      await var_(ev.a, '.genis-kart #bag');
      await git(konuk.a, await ev.a.al('location.hash'));
      await tikla(konuk.a, '[data-davet="katil"]');
      const hamleler = ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7'], taraf = [ev, konuk];
      for (const [i, u] of hamleler.entries()) {
        const x = taraf[i % 2];
        if (i === 3) x.s.kapali = true; // konuğun ağı hamlesinde gider
        if (i === 4) x.s.dusur(x.u.ad); // kuranın oturumu hamlesinde düşer
        await satrancHamle(x.a, u);
        if (i === 3) { await gor(x.a, null, '.hakem-sorun', ['Sunucuya ulaşılamıyor']); x.s.kapali = false; await x.a.al(`dispatchEvent(new Event('online'))`); }
        if (i === 4) { await x.a.olana(`!localStorage.getItem('wn_me')`); await giris(x.a, x.u.ad); }
        for (const { a } of taraf) await a.olana(`document.querySelectorAll('.hamleler button').length === ${i + 1}`, 40_000);
      }
      await gor(ev.a, null, 'dialog[open] .puan-degisim', ['(+']);
      await gor(konuk.a, null, 'dialog[open] .puan-degisim', ['(−']);
      const puan = await z.sql(`select sahip, round(puan)::int puan, oyun_sayisi::int n from public.hn_rating where sahip = any($1)`, [[ev.u.id, konuk.u.id]]);
      assert.deepEqual(puan.map(p => p.n), [1, 1]);
      const benim = u => puan.find(p => p.sahip === u.id).puan + '?';
      for (const [{ a, u }, rakip, sonuc] of [[ev, konuk, 'Kazandın'], [konuk, ev, 'Kaybettin']]) {
        await a.al(`document.querySelectorAll('dialog[open]').forEach(d => d.close())`);
        await gor(a, '#/defter', '#liste .oyun-satir', [rakip.u.ad, sonuc]);
        await git(a, '#/siralama');
        await tikla(a, '[data-grup="mod"] [data-v="blitz"]');
        await gor(a, null, '.srl-sunucu li.srl-ben', [u.ad, benim(u)]);
        await gor(a, '#/profil', '.hn-rating li[data-tur="blitz"]', [benim(u), '1 oyun']);
        await gor(a, null, '[data-yerel] a', [rakip.u.ad, sonuc]);
      }
      // Rakibin sayfasında, sunucudaki geçmişten
      await gor(konuk.a, '#/profil/' + ev.u.ad, '[data-gecmis] a, [data-gecmis] li', [konuk.u.ad]);
    } finally { await durdur(); }
  });
});
