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
    await metin(a, '[data-ark-gecmis]', 'BallNerd');
    assert.doesNotMatch(await a.al(`document.querySelector('[data-ark-gecmis]').textContent`), /TennisNerd/);
    assert.equal(await a.al(`!!document.querySelector('dialog[open]:last-of-type a[href*="profil"]')`), false);
    await a.al(`document.querySelector('dialog[open]:last-of-type').close()`);
    await tikla(a, '[data-maclar="bbbbbbbbbbbbbbbbbbbbbbbb"]');
    await metin(a, '[data-ark-gecmis]', 'TennisNerd');
    await tikla(a, 'dialog[open] a[href="#/profil/deniz01"]');
    await metin(a, '.hn-profil h1', '@deniz01');
    assert.equal(await a.al(`document.querySelectorAll('dialog[open]').length`), 0);
  });
});
