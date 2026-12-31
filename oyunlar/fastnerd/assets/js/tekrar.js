// Tarayıcı ve hn-dogrula aynı motoru ve girdi biçimini kullanır.
import { Motor, ADIM, DUNYALAR, rastgele, tohumla } from './motor.js?v=22';
import { ARABA, GELISTIRME } from './araclar.js?v=22';
import { KELIME } from './kelime.js?v=22';

export const SURUM = 1, ADIM_SINIRI = 120 * 60 * 30, KAYIT_SINIRI = 32768;
export const MODLAR = ['sonsuz', 'ters', 'tur', 'sure', 'gunluk'];
const KOMUT = { L: m => m.git(-1), R: m => m.git(1), N: m => m.nitro(), K: m => m.korna() };
const GUCLER = Object.keys(GELISTIRME);
export const kademeYaz = g => GUCLER.map(k => g[k] || 0).join('');

export function gunAyari(gun) {
  const r = rastgele(tohumla('fastnerd-gun-' + gun)), arabalar = Object.keys(ARABA);
  return {
    tohum: tohumla('yol' + gun),
    dunya: DUNYALAR[Math.floor(r() * DUNYALAR.length)],
    araba: arabalar[2 + Math.floor(r() * (arabalar.length - 2))],
    g: Object.fromEntries(GUCLER.map(k => [k, 2])),
  };
}

export function girdiYaz(kayit, adim) {
  let once = 0, girdi = '';
  for (const [n, komut] of kayit) {
    if (n >= adim) break;
    girdi += (n - once).toString(36) + komut;
    if (girdi.length > KAYIT_SINIRI) return null;
    once = n;
  }
  return girdi;
}

export function yenidenOyna({ mod, tohum, gun, ayrinti: a }, sonZaman = Infinity) {
  if (!MODLAR.includes(mod) || a?.surum !== SURUM) return null;
  const { adim, girdi, araba, dunya, kademe, sakin, soz } = a;
  const gunluk = mod === 'gunluk';
  if (gunluk && !/^\d{4}-\d{2}-\d{2}$/.test(gun ?? '')) return null;
  const yol = gunluk ? gunAyari(gun) : null;
  const t = yol?.tohum ?? tohum;
  if (!Number.isInteger(t) || t < 0 || t > 0xffffffff || a.tohum !== t) return null;
  if (typeof araba !== 'string' || !Object.hasOwn(ARABA, araba) || !DUNYALAR.includes(dunya) || typeof sakin !== 'boolean'
    || !Number.isInteger(soz) || soz < 0 || soz >= KELIME.tr.length) return null;
  if (typeof kademe !== 'string' || !/^\d{8}$/.test(kademe)) return null;
  const g = Object.fromEntries(GUCLER.map((k, i) => [k, Number(kademe[i])]));
  if (GUCLER.some(k => g[k] > GELISTIRME[k].n)) return null;
  if (yol && (araba !== yol.araba || dunya !== yol.dunya || kademe !== kademeYaz(yol.g) || sakin || soz !== 0)) return null;
  if (!Number.isInteger(adim) || adim < 1 || adim > ADIM_SINIRI) return null;
  if (typeof girdi !== 'string' || girdi.length > KAYIT_SINIRI || !/^(?:(?:0|[1-9a-z][0-9a-z]{0,3})[LRNK])*$/.test(girdi)) return null;
  const komutlar = [];
  let an = 0;
  for (const [, fark, komut] of girdi.matchAll(/([0-9a-z]+)([LRNK])/g)) {
    an += parseInt(fark, 36);
    if (an >= adim) return null;
    komutlar.push([an, komut]);
  }

  const m = new Motor({ mod, tohum: t, araba, dunya, g, sakin, soz });
  for (let i = 0, j = 0; i < adim; i++) {
    if (m.bitti || (i % 120 === 0 && performance.now() >= sonZaman)) return null;
    while (komutlar[j]?.[0] === i) {
      if (!KOMUT[komutlar[j++][1]](m)) return null;
    }
    m.adim(ADIM);
    m.olay.length = 0;
  }
  return { puan: Math.round(m.ham), metre: Math.floor(m.metre), araba: m.arabaId, sure_ms: Math.round(adim * ADIM * 1000) };
}
