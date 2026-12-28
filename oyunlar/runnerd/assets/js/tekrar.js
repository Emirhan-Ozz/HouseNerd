// Koşunun girdi kaydı ve yeniden oynatılması. Sunucu (hn-dogrula) bu dosyanın kopyasını çalıştırır.
// Kayıt: her tuş "önceki tuştan bu yana geçen adım (36'lık)" + L R Z K (sol, sağ, zıpla, kay).
// Puan kalıcı çarpansızdır (motor.js "ham"). Güç yükseltmeleri koşuyu değiştirdiği için kayda yazılır, 0-6 dışı kabul edilmez.
import { Kosu, ADIM, SURE } from './motor.js?v=21';
import { karma } from './parkur.js?v=21';

/** 3: Zıpzıp Pabuç'la zıplarken alttaki simitler de toplanır. 2. sürümün kaydı eski kuralla oynatılır: önbellekteki eski sayfadan gelen skor da geçer. */
export const SURUM = 3, SURUMLER = [2, 3], ADIM_SINIRI = 120 * 60 * 30, KAYIT_SINIRI = 32768; // 30 dakika
const HARF = { sol: 'L', sag: 'R', zipla: 'Z', kay: 'K' }, IS = { L: 'sol', R: 'sag', Z: 'zipla', K: 'kay' };
const GUCLER = Object.keys(SURE);

export const gunTohumu = gun => karma('runnerd-gun-' + gun);
export const kademeYaz = kademe => GUCLER.map(g => kademe?.[g] || 0).join('');

/** n: sayılan adım sayısı. Ondan sonra basılan tuşlar sonucu değiştirmez, yazılmaz. Sığmazsa null. */
export function girdiYaz(kayit, n) {
  let once = 0, s = '';
  for (const [adim, is] of kayit) {
    if (adim >= n) break;
    s += (adim - once).toString(36) + HARF[is];
    once = adim;
  }
  return s.length <= KAYIT_SINIRI ? s : null;
}

/** { puan, metre, sureMs } ya da kayıt bozuk, kurala aykırı ya da süre dolduysa null. */
export function yenidenOyna(tohum, kademe, adim, girdi, sonZaman = Infinity, surum = SURUM) {
  if (!SURUMLER.includes(surum)) return null;
  if (!Number.isInteger(tohum) || tohum < 0 || tohum > 0xffffffff) return null;
  if (typeof kademe !== 'string' || !/^[0-6]{5}$/.test(kademe)) return null;
  if (!Number.isInteger(adim) || adim < 1 || adim > ADIM_SINIRI) return null;
  if (typeof girdi !== 'string' || girdi.length > KAYIT_SINIRI || !/^([0-9a-z]{1,4}[LRZK])*$/.test(girdi)) return null;
  const tuslar = [];
  let an = 0;
  for (const [, fark, harf] of girdi.matchAll(/([0-9a-z]+)([LRZK])/g)) {
    an += parseInt(fark, 36);
    if (an >= adim) return null;
    tuslar.push([an, IS[harf]]);
  }
  const k = new Kosu({ tohum, altTopla: surum > 2, kademe: Object.fromEntries(GUCLER.map((g, i) => [g, +kademe[i]])) });
  for (let i = 0, j = 0; i < adim; i++) {
    if (k.bitti || i % 1200 === 0 && performance.now() >= sonZaman) return null;
    while (j < tuslar.length && tuslar[j][0] === i) k.girdi(tuslar[j++][1]);
    k.adim(ADIM);
  }
  return { puan: Math.floor(k.ham), metre: Math.floor(k.s), sureMs: Math.round(adim * ADIM * 1000) };
}
