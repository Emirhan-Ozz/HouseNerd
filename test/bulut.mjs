// Gerçek oyun, depolama ve hesap istemcisi. Dış istekler tarayici.mjs'de kesilir.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from './tarayici.mjs';

const D = duzenek({ sayfalar: { '/bos.html': '<!doctype html>' } });
const soz = JSON.stringify;
const soru = 'document.querySelector("dialog.hn-kayit[open]")';
const eski = { acik: 6, bolum: { 1: { y: 2 }, 2: { y: 3 } }, ayar: { ses: false } };

async function hazirla(t, oyun = 'candynerd', veri = eski, sql = true) {
  const { s, ac } = await D.tarayici(t);
  const ali = s.uye('ali', 'sifre123'), veli = s.uye('veli', 'sifre123');
  const kayit = new Map();
  const kur = () => {
    s.rpc.hn_kayit_oku = ({ p_sahip, p_oyun }, u) => {
      if (p_sahip !== u?.id || p_oyun !== oyun) return { hataDurumu: 403 };
      return kayit.get(u.id) || { surum: 0, veri: null };
    };
    s.rpc.hn_kayit_yaz = ({ p_sahip, p_oyun, p_veri, p_surum, p_yonetim_surum = 0 }, u) => {
      if (p_sahip !== u?.id || p_oyun !== oyun) return { hataDurumu: 403 };
      if (p_surum !== (kayit.get(u.id)?.surum || 0)) return { cakisma: true };
      if (p_yonetim_surum !== (kayit.get(u.id)?.yonetim_surum || 0)) return { cakisma: true };
      kayit.set(u.id, { surum: p_surum + 1, veri: p_veri, ...(p_yonetim_surum && { yonetim_surum: p_yonetim_surum }) });
      return { surum: p_surum + 1 };
    };
  };
  if (sql) kur();
  const anahtar = oyun + '-1', sayfa = await ac('/bos.html');
  if (veri) await sayfa.al(`localStorage.setItem('${anahtar}', ${soz(soz(veri))})`);
  const b = await ac('/oyunlar/' + oyun + '/', {
    ekran: { width: 390, height: 844, mobile: true },
    hazir: 'document.readyState === "complete" && !!document.querySelector(".ek-hesap")',
  });
  const yerel = u => `JSON.parse(localStorage.getItem('${anahtar}${u ? ':uye:' + u.id : ''}'))`;
  const bagla = () => b.al(`import(${soz(b.istekler.find(url => url.includes('/kayit.js?')))}).then(m => { window.K = m; })`);
  await bagla();
  const gir = async () => {
    await b.al('document.querySelector(".ek-hesap").click()');
    await b.olana('!!document.querySelector(".ek-hp input[name=ad]")');
    await b.al(`{ const f = document.querySelector('.ek-hp form'); f.elements.ad.value = 'ali'; f.elements.sifre.value = 'sifre123'; f.requestSubmit(); }`);
    await b.olana('!document.querySelector(".ek-hp") && !!localStorage.wn_me');
    await b.al(`import(${soz(b.istekler.find(url => url.includes('/hesap.js?')))}).then(m => { window.H = m; })`);
  };
  const online = () => b.al('dispatchEvent(new Event("online"))');
  const sec = ad => b.al(`${soru}.querySelector('[data-kapat="${ad}"]:not([aria-label])').click()`);
  return { b, s, ali, veli, kayit, yerel, gir, kur, online, sec, bagla };
}

describe('hesapta ilerleme', { concurrency: 2 }, () => {
  before(D.ac);
  after(D.kapat);

  for (const [oyun, veri, ozet] of [
    ['ballnerd', { ist: { galip: 5, mac: 7 } }, '5 galibiyet'],
    ['blocknerd', { bolum: { 1: { y: 3, p: 55, h: 8 } } }, '3 yıldız'],
    ['chessnerd', { basarim: { ilk: 1 }, bulmaca: { puan: 1200 } }, '1 başarım'],
    ['fastnerd', { para: 188 }, '188 para'],
    ['noworrynerd', { ist: { oyun: 12 } }, '12 oyun'],
    ['runnerd', { simit: 345, kiyafet: { kep: 1 } }, '345 simit'],
    ['tennisnerd', { top: 241 }, '241 top'],
  ]) {
    test(oyun + ' · eski kayıt, özet ve yükleme', async t => {
      const { b, ali, kayit, yerel, gir, sec } = await hazirla(t, oyun, veri);
      kayit.set(ali.id, { surum: 1, veri: {} });
      await gir();
      await b.olana('!!' + soru);
      assert.ok((await b.al(soru + '.innerText')).includes(ozet));
      assert.ok(await b.al(`${soru}.scrollWidth <= ${soru}.clientWidth`));
      await sec('yerel');
      await b.olana(`${yerel(ali)}.surum === 2`);
      const bulut = kayit.get(ali.id).veri;
      assert.equal(bulut.bulmaca, undefined);
      for (const [alan, deger] of Object.entries(veri)) {
        assert.partialDeepStrictEqual(await b.al(yerel() + '.' + alan), deger);
        if (alan !== 'bulmaca') assert.partialDeepStrictEqual(bulut[alan], deger);
      }
    });
  }

  test('ilk giriş, değişiklik, başka üye, geri dönüş ve misafir', async t => {
    const { b, ali, veli, kayit, yerel, gir, online } = await hazirla(t);
    assert.equal(await b.al('K.D.acik'), 6);
    await gir();
    await b.olana(`${yerel(ali)}?.surum === 1`);
    assert.deepEqual(kayit.get(ali.id).veri.bolum, eski.bolum);
    assert.equal(kayit.get(ali.id).veri.ayar, undefined);
    await b.al('K.D.acik = 12; K.sakla()');
    await online();
    await b.olana(`${yerel(ali)}.surum === 2`);
    kayit.set(veli.id, { surum: 4, veri: { acik: 20 } });
    await b.al('H.gir("veli", "sifre123")');
    await b.olana('K.D.acik === 20');
    assert.equal(await b.al(`${yerel(ali)}.ad`), 'ali');
    // Geçiş, henüz 120 ms'lik yazma sırasındaki bir kaydı da korur.
    await b.al('K.D.acik = 21; K.sakla(); H.gir("ali", "sifre123")');
    await b.olana('K.D.acik === 12');
    assert.equal(await b.al(`${yerel(veli)}.veri.acik`), 21);
    await b.al('H.cik()');
    await b.olana('K.D.acik === 6');
    assert.deepEqual(await b.al(yerel()), eski);
    assert.equal(kayit.get(ali.id).veri.acik, 12);
    assert.equal(await b.al('!!' + soru), false);
  });

  test('iki özet, vazgeçme, yenileme ve hesaptakini kullanma', async t => {
    const { b, ali, kayit, yerel, gir, sec, bagla } = await hazirla(t);
    kayit.set(ali.id, { surum: 3, veri: { acik: 9, bolum: { 1: { y: 1 } } } });
    await gir();
    await b.olana('!!' + soru);
    const metin = await b.al(soru + '.innerText');
    assert.match(metin, /2 bölüm · 5 yıldız/);
    assert.match(metin, /ali[\s\S]*1 bölüm · 1 yıldız/);
    assert.ok(await b.al(`${soru}.scrollWidth <= ${soru}.clientWidth`));
    await sec('');
    assert.equal(kayit.get(ali.id).surum, 3);
    assert.equal(await b.al('K.D.acik'), 6);
    await b.yenile(); await bagla();
    await b.olana('!!' + soru);
    await sec('hesap');
    await b.olana('K.D.acik === 9');
    assert.equal(await b.al('K.D.ayar.ses'), false);
    assert.ok(await b.al(`Object.keys(localStorage).some(a => a.includes(':yedek:') && JSON.parse(localStorage[a]).veri.acik === 6)`));
    assert.deepEqual(await b.al(yerel()), eski);
    assert.equal(kayit.get(ali.id).surum, 3);
  });

  test('boş tarayıcı hesabı açar, WordNerd misafir oturumu sunucuya kaydetmez', async t => {
    const { b, s, ali, kayit, yerel, gir } = await hazirla(t, 'candynerd', null);
    const konuk = s.uye('konuk', 'sifre123', { role: 'guest' });
    kayit.set(ali.id, { surum: 4, veri: { acik: 28 } });
    await gir();
    await b.olana('K.D.acik === 28');
    assert.equal(await b.al('!!' + soru), false);
    await b.al('H.gir("konuk", "sifre123")');
    await b.olana('K.D.acik === 1');
    await b.al('K.D.acik = 3; K.sakla()');
    await b.olana(`${yerel()}?.acik === 3`);
    assert.equal(await b.al(yerel(konuk)), null);
    assert.equal(await b.al(yerel(ali) + '.veri.acik'), 28);
    assert.equal(s.sayi('/rest/v1/rpc/hn_kayit_yaz'), 0);
  });

  test('misafir kaydını silince sayfa kapanışı onu geri yazmaz', async t => {
    const { b, yerel } = await hazirla(t);
    await b.al('K.sakla(); K.hepsiniSil()');
    await b.yenile();
    assert.equal(await b.al(yerel()), null);
  });

  test('yazarken sürüm değişirse yeni özetle tekrar sorar', async t => {
    const { b, s, ali, kayit, yerel, gir, sec } = await hazirla(t);
    kayit.set(ali.id, { surum: 1, veri: { acik: 8 } });
    await gir();
    await b.olana('!!' + soru);
    kayit.set(ali.id, { surum: 2, veri: { acik: 10 } });
    await sec('yerel');
    await b.olana(`${soru}?.textContent.includes('açık bölüm 10')`);
    assert.equal(kayit.get(ali.id).veri.acik, 10);
    await sec('yerel');
    await b.olana(`${yerel(ali)}.surum === 3`);
    assert.equal(kayit.get(ali.id).veri.acik, 6);
    assert.equal(s.sayi('/rest/v1/rpc/hn_kayit_yaz'), 2);
    assert.deepEqual(await b.al(yerel()), eski);
  });

  test('SQL yokken yerel kopya yeniden açılır, SQL gelince gönderilir', async t => {
    const { b, s, ali, kayit, yerel, gir, kur, online, bagla } = await hazirla(t, 'candynerd', eski, false);
    await gir();
    await b.olana(`!!${yerel(ali)}`);
    await b.al('K.D.acik = 13; K.sakla()');
    await b.olana(`${yerel(ali)}.veri.acik === 13`);
    assert.ok(s.sayi('/rest/v1/rpc/hn_kayit_oku'));
    await b.yenile(); await bagla();
    assert.equal(await b.al('K.D.acik'), 13);
    kur(); await online();
    await b.olana(`${yerel(ali)}.surum === 1`);
    assert.equal(kayit.get(ali.id).veri.acik, 13);
    assert.deepEqual(await b.al(yerel()), eski);
  });

  test('yönetim sürümü açık cihazdaki değişikliği yedekler ve hesabı açar', async t => {
    const { b, s, ali, kayit, yerel, gir, online } = await hazirla(t);
    await gir();
    await b.olana(`${yerel(ali)}?.surum === 1`);
    await b.al('K.D.acik = 13; K.sakla()');
    kayit.set(ali.id, { surum: 2, yonetim_surum: 2, veri: { acik: 20 } });
    await online();
    await b.olana(`${yerel(ali)}.yonetim_surum === 2 && K.D.acik === 20`);
    assert.equal(await b.al('!!' + soru), false);
    assert.ok(await b.al(`Object.keys(localStorage).some(a => a.includes(':yedek:') && JSON.parse(localStorage[a]).veri.acik === 13)`));
    assert.equal(s.sayi('/rest/v1/rpc/hn_kayit_yaz'), 1);
    await b.al('K.D.acik = 21; K.sakla()');
    await b.olana(`${yerel(ali)}.surum === 3`);
    assert.equal(kayit.get(ali.id).veri.acik, 21);
    assert.equal(kayit.get(ali.id).yonetim_surum, 2);
  });

  test('çevrimdışı kalıcı geliştirme, yeniden açılış ve ağa dönüş', async t => {
    const { b, s, ali, kayit, yerel, gir, online, bagla } = await hazirla(t, 'fightnerd', { murekkep: 50 });
    await gir();
    await b.olana(`${yerel(ali)}?.surum === 1`);
    s.kapali = true;
    await b.al('location.hash = "#/masa"');
    await b.olana('!!document.querySelector("[data-k=can] button.al")');
    await b.al('document.querySelector("[data-k=can] button.al").click()');
    await b.olana(`${yerel(ali)}.veri.murekkep === 42`);
    await bekle(1300);
    assert.equal(kayit.get(ali.id).veri.murekkep, 50);
    await b.yenile(); await bagla();
    assert.equal(await b.al('K.D.masa.can'), 1);
    s.kapali = false; await online();
    await b.olana(`${yerel(ali)}.surum === 2`);
    assert.equal(kayit.get(ali.id).veri.murekkep, 42);
    assert.equal(await b.al(`${yerel()}.murekkep`), 50);
  });

  for (const durum of [200, 401]) test('eski üyeye geciken ' + durum + ' yanıtı yeni üyenin kaydını değiştirmez', async t => {
    const { b, s, ali, veli, kayit, yerel, gir } = await hazirla(t);
    const gecikme = Promise.withResolvers(), basladi = Promise.withResolvers();
    const oku = s.rpc.hn_kayit_oku;
    s.rpc.hn_kayit_oku = async (p, u) => {
      if (u.id === ali.id) {
        basladi.resolve(); await gecikme.promise;
        if (durum === 401) return { hataDurumu: 401, code: 'PGRST301' };
      }
      return oku(p, u);
    };
    kayit.set(ali.id, { surum: 2, veri: { acik: 23 } });
    kayit.set(veli.id, { surum: 1, veri: { acik: 11 } });
    await gir();
    await basladi.promise;
    await b.al('H.gir("veli", "sifre123")');
    await b.olana('K.D.acik === 11');
    gecikme.resolve();
    await bekle(200);
    assert.equal(await b.al('H.ben()?.username'), 'veli');
    assert.equal(await b.al('K.D.acik'), 11);
    assert.equal(await b.al('!!' + soru), false);
    assert.equal(await b.al(yerel(ali) + '.veri.acik'), 6);
    assert.deepEqual(await b.al(yerel()), eski);
    assert.equal(s.sayi('/rest/v1/rpc/hn_kayit_yaz'), 0);
  });

  test('silme onayı üye adını gösterir, vazgeçme ve sıfırlama misafire dokunmaz', async t => {
    const { b, ali, kayit, yerel, gir } = await hazirla(t);
    await gir();
    await b.olana(`${yerel(ali)}?.surum === 1`);
    await b.al('document.querySelector("#ayarBtn").click(); document.querySelector("#aySil").click()');
    const onay = 'document.querySelector("dialog[open]:not(.ayar)")';
    await b.olana(`${onay}?.innerText.includes("ali hesabındaki ilerleme")`);
    await b.al(`${onay}.querySelector('[data-kapat=""]:not([aria-label])').click()`);
    await b.olana('!' + onay);
    assert.equal(await b.al('K.D.acik'), 6);
    assert.equal(kayit.get(ali.id).surum, 1);
    await b.al('document.querySelector("#aySil").click()');
    await b.al(`${onay}.querySelector('[data-kapat="evet"]').click()`);
    await b.olana(`${yerel(ali)}?.surum === 2`);
    assert.equal(kayit.get(ali.id).veri.acik, 1);
    assert.deepEqual(await b.al(yerel()), eski);
  });
});
