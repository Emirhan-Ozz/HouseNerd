import { T } from './dil.js?v=23';
import { sayi } from './parca.js?v=23';
import { bugun } from './kayit.js?v=23';
import { ADIM_SINIRI, KAYIT_SINIRI, SURUM, kademeYaz, girdiYaz } from './tekrar.js?v=23';
import { KELIME } from './kelime.js?v=23';
import * as depo from '../../../ortak/js/sonuc.js?v=34';
import { rpc, ben, degisince } from '../../../ortak/js/hesap.js?v=34';

export async function biletAl(mod) {
  const el = depo.basla('fastnerd', mod, { tekrar: true });
  let z;
  await Promise.race([el.bilet, new Promise(r => { z = setTimeout(r, 1200); })]);
  clearTimeout(z);
  return el;
}

export function surusKaydi(el, m) {
  const tohum = el.tohumAl();
  const ilk = { surum: SURUM, tohum: m.tohum, kademe: kademeYaz(m.g), dunya: m.dunya,
    sakin: !!m.sakin, soz: m.soz % KELIME.tr.length };
  let tuslar = tohum === null ? null : [];
  return {
    girdi(adim, komut) {
      if (!tuslar) return;
      if (tuslar.length >= KAYIT_SINIRI / 2) tuslar = null;
      else tuslar.push([adim, komut]);
    },
    bitir(adim) {
      if (m.metre <= 5) return null;
      const girdi = tuslar && adim <= ADIM_SINIRI ? girdiYaz(tuslar, adim) : null;
      tuslar = null;
      return depo.bitir(el, {
        sonuc: m.neden || 'birak', puan: Math.round(m.ham), yerel: girdi === null,
        ayrinti: { metre: Math.floor(m.metre), araba: m.arabaId, ...(girdi !== null && { ...ilk, adim, girdi }) },
      });
    },
  };
}

export async function siraYaz(alan, kayit, gun) {
  if (!kayit) return;
  const puan = `${T('Sıralama puanı', 'Ranking score')} <b>${sayi(kayit.puan)}</b>`;
  const yaz = m => { if (alan.isConnected) alan.innerHTML = `${puan} · ${m}`; };
  if (!kayit.sahip) {
    yaz(`<button type="button" class="dug" data-hesap-pencere>${T('Giriş yap', 'Sign in')}</button>`);
    const birak = degisince(() => { if (alan.isConnected && !ben()) return; birak(); yaz(T('Bir sonraki sürüşün sıralamaya girer', 'Your next drive will be ranked')); });
    return;
  }
  if (kayit.durum !== 'bekliyor') return yaz(T('Bu tarayıcıda kaldı', 'Kept in this browser'));
  yaz(T('Sıran hesaplanıyor…', 'Finding your rank…'));
  let z;
  await Promise.race([depo.gonder(), new Promise(r => { z = setTimeout(r, 12_000); })]);
  clearTimeout(z);
  if (!alan.isConnected) return;
  const s = (await depo.gecmis('fastnerd', { sahip: kayit.sahip, sinir: 20 })).find(x => x.id === kayit.id);
  if (s?.durum === 'ret') return yaz(T('Bu sürüş sıralamaya kabul edilmedi', 'This drive was not accepted'));
  if (s?.sunucu !== 'onayli') return yaz(s?.durum === 'bekliyor' && !s.sunucu ? T('Henüz gönderilemedi, sırada bekliyor', 'Not sent yet, still in the queue') : T('Doğrulama bekliyor', 'Awaiting verification'));
  const gunluk = kayit.mod === 'gunluk', bag = `#/siralama?mod=${kayit.mod}`;
  const onay = () => yaz(`<a href="${bag}">${T('Doğrulandı · Sıralama', 'Verified · Ranking')}</a>`);
  if (ben()?.id !== kayit.sahip || (gunluk && gun !== bugun())) return onay();
  const { veri } = await rpc('hn_siralama', { p_oyun: 'fastnerd', p_mod: kayit.mod, p_donem: gunluk ? 'gun' : 'tum', p_kapsam: 'herkes', p_sayfa: 1, p_boyut: 1 });
  if (!veri?.ok || !Number.isSafeInteger(veri.ben?.sira) || ben()?.id !== kayit.sahip) return onay();
  const { sira } = veri.ben;
  yaz(`<a href="${bag}">${gunluk ? T(`Bugün ${sira}. sıradasın`, `You are #${sira} today`) : T(`Sıran ${sira}.`, `You are #${sira}`)}</a>`);
}
