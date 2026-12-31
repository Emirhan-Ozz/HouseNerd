// Gerçek oyun sayfaları, IndexedDB ve sahte Supabase ile profil akışları.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { duzenek, kok } from './tarayici.mjs';

const D = duzenek();
const kaynak = await readFile(join(kok, 'oyunlar/ortak/js/profil.js'), 'utf8');
const v = kaynak.match(/hesap\.js\?v=(\d+)/)[1];
const H = `import('/oyunlar/ortak/js/hesap.js?v=${v}')`;
const S = `import('/oyunlar/ortak/js/sonuc.js?v=${v}')`;
const A = `import('/oyunlar/ortak/js/arkadas.js?v=${v}')`;
const telefon = { width: 320, height: 700, mobile: true };
const metin = (a, q, y) => a.olana(`document.querySelector(${JSON.stringify(q)})?.textContent.includes(${JSON.stringify(y)})`);
const tikla = (a, q) => a.al(`document.querySelector(${JSON.stringify(q)}).click()`);
const yol = (a, hash) => a.al(`location.hash = ${JSON.stringify(hash)}`);
const chessV = (await readFile(join(kok, 'oyunlar/chessnerd/assets/js/uygulama.js'), 'utf8')).match(/kayit\.js\?v=(\d+)/)[1];
const chess = ad => `import('/oyunlar/chessnerd/assets/js/${ad}.js?v=${chessV}')`;
const baslat = (a, tur) => a.al(`${chess('baslat')}.then(m => m.oyunBaslat({ tur: '${tur}', renk: 'w', sure: '10+0' }).id)`);
const suz = (a, alan, ad, deger) => a.al(`(() => {
  const s = document.querySelector('${alan} select[name=${ad}]');
  s.value = '${deger}'; s.dispatchEvent(new Event('change', { bubbles: true }));
})()`);
const terk = async a => {
  await a.olana(`!!document.querySelector('[data-is="terk"]')`);
  await tikla(a, '[data-is="terk"]');
  await tikla(a, 'dialog[open] [data-kapat="evet"]');
  await a.olana(`!!document.querySelector('.oyun.bitti')`);
};

describe('ortak profil', () => {
  before(D.ac);
  after(D.kapat);

  test('sıralama bağlantısı, avatar, oyun özeti, sayfalama, takip durumu ve bulunamayan kullanıcı', async t => {
    const { s, ac } = await D.tarayici(t);
    s.uye('ali', 'sifre123');
    s.rpc.hn_siralama = () => ({ ok: true, toplam: 1, satirlar: [{ sira: 1, ad: 'Nehir', puan: 950 }] });
    s.rpc.hn_profil = ({ p_ad }) => p_ad === 'Nehir' ? {
      ok: true, ad: 'Nehir', avatar: { skin: 's5', hair: 'none', bg: 'b2' },
      oyunlar: [{ oyun: 'runnerd', mod: 'kosu', adet: 21, puan: 950, ayrinti: { metre: 350 } }],
    } : { ok: false, error: 'err_yok' };
    s.rpc.hn_gecmis = ({ p_oyun, p_sayfa }) => ({ ok: true, toplam: 21,
      satirlar: [{ oyun: p_oyun, t: '2026-12-27T10:00:00Z', mod: 'kosu', puan: p_sayfa === 1 ? 950 : 345 }] });
    s.rpc.get_profile = (p, u) => ({ ok: true, followed: u?.ad === 'ali' && p.username === 'Nehir' });
    const a = await ac('/oyunlar/runnerd/#/siralama', { ekran: telefon });
    await a.olana(`!!document.querySelector('.srl a[href="#/profil/Nehir"]')`);
    await tikla(a, '.srl a.srl-ad');
    await metin(a, '[data-ozet]', '350 m');
    await a.olana(`!!document.querySelector('.hn-profil-yuz > svg')`);
    await metin(a, '[data-takip]', 'giriş yap');
    assert.equal(await a.al(`document.querySelector('[data-yerel]').textContent`), '');
    assert.equal(await a.al(`document.querySelector('[data-oyunlar] a').getAttribute('href').endsWith('/chessnerd/#/profil/Nehir')`), true);
    await a.olana(`!!document.querySelector('[data-gecmis-sayfa="2"]')`);
    await tikla(a, '[data-gecmis-sayfa="2"]');
    await metin(a, '[data-gecmis]', '345');
    assert.ok(await a.al('document.documentElement.scrollWidth') <= 320);
    await a.al(`${H}.then(h => h.gir('ali', 'sifre123'))`);
    await metin(a, '[data-takip]', 'Takip ediyorsun');
    // Takipten çıkmak sorulur; vazgeçilirse sunucuya gidilmez. Yeniden takip sorulmaz.
    const istekler = [];
    s.rpc.set_follow = p => { istekler.push(p.follow); return { ok: true }; };
    const onayla = async v => { await a.olana(`[...document.querySelectorAll('dialog[open]')].some(d => d.textContent.includes('@Nehir takipten çıkarılsın mı?'))`); await a.al(`[...document.querySelectorAll('dialog[open]')].at(-1).querySelector('[data-kapat="${v}"]:not([aria-label])').click()`); await a.olana(`!document.querySelector('dialog[open]')`); };
    await tikla(a, '[data-takip-et]');
    await onayla('');
    assert.deepEqual(istekler, []);
    await tikla(a, '[data-takip-et]');
    await onayla('evet');
    await a.olana(`document.querySelector('[data-takip-et]')?.textContent === 'Takip et'`);
    await tikla(a, '[data-takip-et]');
    await a.olana(`document.querySelector('[data-takip-et]')?.textContent === 'Takip ediyorsun'`);
    assert.deepEqual(istekler, [false, true]);
    await yol(a, '#/profil/yok');
    await metin(a, '[data-profil-durum]', 'Kullanıcı bulunamadı.');
    await yol(a, '#/profil/%zz');
    await metin(a, '[data-profil-durum]', 'Kullanıcı bulunamadı.');
  });

  test('hesap menüsünden misafir ve üye profili, yerel sonuçlar ve eksik RPC', async t => {
    const { s, ac } = await D.tarayici(t);
    s.uye('ali', 'sifre123');
    const a = await ac('/oyunlar/runnerd/', { ekran: telefon, hazir: `!!document.querySelector('.ek-hesap')` });
    await a.al(`${S}.then(s => s.bitir(s.basla('runnerd', 'kosu', { bilet: false }), { puan: 715 }))`);
    await tikla(a, '.ek-hesap');
    await a.olana(`!!document.querySelector('dialog[open] [data-profilim]')`);
    await tikla(a, '[data-profilim]');
    await metin(a, '.hn-profil h1', 'Misafir');
    await metin(a, '[data-yerel]', '715');
    assert.equal(s.sayi('/rest/v1/rpc/hn_profil'), 0);
    await yol(a, '#/');
    await a.olana(`!document.querySelector('.hn-profil')`);
    await a.al(`${H}.then(h => h.gir('ali', 'sifre123'))`);
    await a.olana(`document.querySelector('.ek-hesap').title === 'Hesabın: ali'`);
    await tikla(a, '.ek-hesap');
    await metin(a, '[data-profil-durum]', 'Hesap profilleri henüz açılmadı.');
    await metin(a, '.hn-profil h1', '@ali');
    await metin(a, '[data-yerel]', '715');
    await tikla(a, '.hn-profil [data-hesap-pencere]');
    await a.olana(`!!document.querySelector('dialog[open] [data-cik]')`);
  });

  test('hesapsız arkadaşın maçları, eski satranç defteri ve hesabı bilinen arkadaşın profili', async t => {
    const { ac } = await D.tarayici(t);
    const a = await ac('/oyunlar/runnerd/#/profil', { ekran: telefon });
    await metin(a, '.hn-profil h1', 'Misafir');
    await a.al(`${A}.then(m => m.degis(k => {
      for (const [kanal, id, ad, hesap] of [
        ['aaaaaaaaaaaaaaaaaaaaaaaa', 'aaaaaaaaaaaa', 'Selin', null],
        ['bbbbbbbbbbbbbbbbbbbbbbbb', 'bbbbbbbbbbbb', 'Deniz', 'deniz01'],
      ]) k.ark[kanal] = { kanal, id, ad, hesap, tema: 'classic', eklendi: Date.now() };
    }))`);
    await a.al(`(() => {
      const d = JSON.parse(localStorage.getItem('chessnerd-1')) || {};
      d.oyunlar = [{ id: 'eski-oyun', zaman: Date.now(), tur: 'canli', ad: 'Selin', ben: 'w', sonuc: { kazanan: 0 }, hamleler: ['e2e4'] }];
      localStorage.setItem('chessnerd-1', JSON.stringify(d));
    })()`);
    await a.al(`${S}.then(s => {
      s.bitir(s.basla('ballnerd', 'ikili', { bilet: false }), { sonuc: 'berabere', rakip: 'Selin' });
      s.bitir(s.basla('tennisnerd', 'tenis-mac', { bilet: false }), { sonuc: 'kazandi', rakip: { id: 'bbbbbbbbbbbb', ad: 'Selin' } });
    })`);
    await tikla(a, '.ek-ark-d');
    await tikla(a, '[data-maclar="aaaaaaaaaaaaaaaaaaaaaaaa"]');
    await metin(a, '[data-ark-gecmis]', 'ChessNerd');
    await metin(a, '[data-ark-gecmis]', '8BallNerd');
    await a.olana(`!!document.querySelector('[data-ark-gecmis] a.hn-satranc-satir .mini-bagimsiz svg path')`);
    await suz(a, '[data-ark-gecmis]', 'tur', 'canli');
    assert.doesNotMatch(await a.al(`document.querySelector('[data-ark-gecmis]').textContent`), /8BallNerd/);
    assert.doesNotMatch(await a.al(`document.querySelector('[data-ark-gecmis]').textContent`), /TennisNerd/);
    assert.equal(await a.al(`!!document.querySelector('dialog[open]:last-of-type a[href*="profil"]')`), false);
    await a.al(`document.querySelector('dialog[open]:last-of-type').close()`);
    await tikla(a, '[data-maclar="bbbbbbbbbbbbbbbbbbbbbbbb"]');
    await metin(a, '[data-ark-gecmis]', 'TennisNerd');
    await tikla(a, 'dialog[open] a[href="#/profil/deniz01"]');
    await metin(a, '.hn-profil h1', '@deniz01');
    assert.equal(await a.al(`document.querySelectorAll('dialog[open]').length`), 0);
  });

  test('ChessNerd · Nerdy, aynı ekran, eski kayıt, süzgeç, analiz ve silme', async t => {
    const { ac } = await D.tarayici(t);
    const a = await ac('/oyunlar/chessnerd/', { ekran: telefon, hazir: `!!document.querySelector('#main h1')` });
    const bot = await baslat(a, 'bot');
    await terk(a);
    await baslat(a, 'ikili');
    await a.olana(`!!document.querySelector('.s-oyna .oyun:not(.bitti) [data-is="berabere"]')`);
    await tikla(a, '[data-is="berabere"]');
    await tikla(a, 'dialog[open] [data-kapat="evet"]');
    await a.olana(`!!document.querySelector('.oyun.bitti')`);
    await a.al(`${chess('kayit')}.then(k => {
      k.oyunEkle({ id: 'eski', tur: 'canli', zaman: Date.now() - 10000, ad: 'Selin', ben: 'w',
        sure: '10+0', sonuc: { kazanan: 0, tur: 'terk' }, hamleler: ['e2e4'] });
    })`);
    await a.olana(`JSON.parse(localStorage.getItem('chessnerd-1')).oyunlar.some(o => o.id === 'eski')`);
    await yol(a, '#/defter');
    await a.olana(`document.querySelectorAll('#liste .hn-satranc-satir').length === 3`);
    await metin(a, '#liste', '1 hamle');
    await metin(a, '#liste', 'Anlaşmayla');
    assert.ok(await a.al('document.documentElement.scrollWidth') <= 320);
    await suz(a, '.s-defter', 'sonuc', 'kazandi');
    assert.equal(await a.al(`document.querySelectorAll('#liste .hn-satranc-satir').length`), 1);
    await suz(a, '.s-defter', 'tur', 'bot');
    assert.equal(await a.al(`document.querySelectorAll('#liste .hn-satranc-satir').length`), 0);
    await yol(a, '#/profil');
    await a.olana(`document.querySelectorAll('[data-yerel] .hn-satranc-satir').length === 3`);
    await suz(a, '.hn-profil', 'sonuc', 'kaybetti');
    await metin(a, '[data-yerel]', 'Nerdy');
    assert.equal(await a.al(`document.querySelectorAll('[data-yerel] .hn-satranc-satir').length`), 1);
    await a.al(`${chess('kayit')}.then(k => { k.D.oyunlar = []; k.sakla(); })`);
    await a.olana(`JSON.parse(localStorage.getItem('chessnerd-1')).oyunlar.length === 0`);
    await tikla(a, '[data-yerel] a.hn-satranc-satir');
    await metin(a, '#aAlt', 'Kaybettin');
    assert.equal(await a.al('location.hash'), '#/analiz/oyun/' + bot);
    await yol(a, '#/defter');
    await a.olana(`document.querySelectorAll('#liste .hn-satranc-satir').length === 3`);
    await suz(a, '.s-defter', 'tur', 'canli');
    await tikla(a, '#liste [data-sil]');
    await tikla(a, 'dialog[open] [data-kapat="evet"]');
    await a.olana(`!document.querySelector('#liste .hn-satranc-satir')`);
    await a.yenile();
    await a.olana(`document.querySelectorAll('#liste .hn-satranc-satir').length === 2`);
  });

  test('ChessNerd · iki ayrı üye aynı canlı maçı kendi sonucuyla bildirir', async t => {
    const [a, b] = await Promise.all([D.tarayici(t), D.tarayici(t)]);
    a.s.uye('ali', 'sifre123'); b.s.uye('selin', 'sifre123');
    const id = '81396900-5249-4d0d-a9d2-4efd2b4edb10';
    const bildirilen = new Map();
    a.s.rpc.hn_mac_ac = ({ p_oyun, p_mod, p_sahip }, u) => {
      assert.deepEqual([p_oyun, p_mod, p_sahip], ['chessnerd', 'canli', u.id]);
      return { ok: true, mac: id, taraf: 1 };
    };
    let katildi = false;
    b.s.rpc.hn_mac_katil = ({ p_mac, p_sahip }, u) => {
      assert.deepEqual([p_mac, p_sahip], [id, u.id]);
      katildi = true;
      return { ok: true, mac: id, taraf: 2, oyun: 'chessnerd', mod: 'canli' };
    };
    for (const s of [a.s, b.s]) s.rpc.hn_mac_bildir = ({ p_mac, p_sahip, ...veri }, u) => {
      assert.deepEqual([p_mac, p_sahip], [id, u.id]);
      if (!katildi) return { ok: false, error: 'err_rakip' };
      bildirilen.set(u.ad, veri);
      return { ok: true, durum: bildirilen.size === 2 ? 'onayli' : 'bekliyor' };
    };
    const taraflar = await Promise.all([a.ac('/oyunlar/chessnerd/'), b.ac('/oyunlar/chessnerd/')]);
    const [ev, konuk] = taraflar;
    const sahteOda = () => {
      window.cikan = [];
      const yerel = new Map();
      window.giren = iletiler => iletiler.forEach(m => yerel.get(m.topic)?.onmessage({ data: JSON.stringify(m) }));
      window.WebSocket = class {
        readyState = 1;
        constructor() { queueMicrotask(() => this.onopen?.()); }
        send(ham) {
          const m = JSON.parse(ham);
          if (!m.topic.startsWith('realtime:chessnerd-')) return;
          if (m.event === 'phx_join') {
            yerel.set(m.topic, this);
            queueMicrotask(() => this.onmessage({ data: JSON.stringify({ ...m, event: 'phx_reply', payload: { status: 'ok' } }) }));
          } else if (m.event === 'broadcast') window.cikan.push(m);
        }
        close() { this.readyState = 3; }
      };
    };
    await Promise.all(taraflar.map(a => a.komut('Page.addScriptToEvaluateOnNewDocument', { source: `(${sahteOda})()` })));
    await Promise.all(taraflar.map(a => a.yenile()));
    await Promise.all(taraflar.map((a, i) => a.al(`${H}.then(h => h.gir('${i ? 'selin' : 'ali'}', 'sifre123'))`)));
    await ev.al(`${chess('kayit')}.then(k => { k.D.son.renk = 'b'; })`);
    const ilet = async () => {
      const veriler = await Promise.all(taraflar.map(a => a.al('cikan.splice(0)')));
      await Promise.all(taraflar.map((a, i) => a.al(`giren(${JSON.stringify(veriler[1 - i])})`)));
    };
    await yol(ev, '#/canli/testcanli01?ev=1');
    await metin(ev, '#main h1', 'Arkadaşın bekleniyor');
    await yol(konuk, '#/canli/testcanli01');
    for (let i = 0; i < 80 && !katildi; i++) {
      await ilet();
      await new Promise(r => setTimeout(r, 30));
    }
    assert.ok(katildi);
    await konuk.al(`${chess('tahta')}.then(m => [...m.tahtalar][0].onHamle('e2e4'))`);
    await ilet();
    await ev.olana(`document.querySelector('.hamleler').textContent.includes('e4')`);
    // İki taraf da oynadıktan sonra bırakmak yenilgidir; öncesinde oyun iptal olur
    await ev.al(`${chess('tahta')}.then(m => [...m.tahtalar][0].onHamle('e7e5'))`);
    await ilet();
    await konuk.olana(`document.querySelector('.hamleler').textContent.includes('e5')`);
    await terk(ev);
    for (let i = 0; i < 80 && bildirilen.size < 2; i++) {
      await ilet();
      await new Promise(r => setTimeout(r, 30));
    }
    assert.equal(bildirilen.size, 2);
    assert.deepEqual(bildirilen.get('ali'), bildirilen.get('selin'));
    assert.equal(bildirilen.get('ali').p_kazanan, 2);
    assert.deepEqual(bildirilen.get('ali').p_ayrinti.hamleler, ['e2e4', 'e7e5']);
    await Promise.all(taraflar.map(a => yol(a, '#/defter')));
    await metin(ev, '#liste', 'Kaybettin');
    await metin(konuk, '#liste', 'Kazandın');
    for (const a of taraflar) assert.equal(await a.al(`document.querySelectorAll('#liste .hn-satranc-satir').length`), 1);
    a.s.rpc.hn_profil = ({ p_ad }) => ({ ok: true, ad: p_ad || 'ali', ben: !p_ad });
    a.s.rpc.hn_gecmis = ({ p_ad }) => ({ ok: true, toplam: 1, satirlar: [{
      tur: 'mac', id, oyun: 'chessnerd', mod: 'canli', t: new Date().toISOString(), taraf: p_ad ? 2 : 1,
      sonuc: p_ad ? 'kazandi' : 'kaybetti', rakip: { ad: p_ad ? 'ali' : 'selin' }, ayrinti: bildirilen.get('ali').p_ayrinti,
    }] });
    await yol(ev, '#/profil');
    await metin(ev, '[data-gecmis]', 'Henüz sonuç yok');
    assert.equal(await ev.al(`document.querySelectorAll('.hn-profil .hn-satranc-satir').length`), 1);
    await yol(ev, '#/profil/selin');
    await metin(ev, '[data-gecmis]', 'Beyaz');
    await metin(ev, '[data-gecmis]', 'Kazandın');
    await suz(ev, '.hn-profil', 'sonuc', 'kaybetti');
    await metin(ev, '[data-gecmis]', 'Henüz sonuç yok');
    await suz(ev, '.hn-profil', 'sonuc', 'kazandi');
    await metin(ev, '[data-gecmis]', '1 hamle');
    await tikla(ev, '[data-gecmis] a.hn-satranc-satir');
    await metin(ev, '#agac', 'e4');
  });
});
