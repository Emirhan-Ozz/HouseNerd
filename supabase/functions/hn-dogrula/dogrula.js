import { yenidenOyna, bolumOyna, SURUM } from '../_shared/motor/blocknerd/tekrar.js';
import { yenidenOyna as candyOyna, SURUM as CANDY_SURUM } from '../_shared/motor/candynerd/tekrar.js';
import { yenidenOyna as kosuOyna, gunTohumu, SURUMLER as KOSU_SURUMLER } from '../_shared/motor/runnerd/tekrar.js';
import { yenidenOyna as surusOyna, MODLAR as SURUS_MODLARI } from '../_shared/motor/fastnerd/tekrar.js';

import { CORS, yanit, govdeOku } from '../_shared/istek.js';

export { supabase } from '../_shared/istek.js';

const ISTEK_MS = 8000, TEKRAR_MS = 750;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function biletOku(istek, signal) {
  const { veri, status } = await govdeOku(istek, signal);
  if (status) return { status };
  if (typeof veri?.bilet === 'string' && UUID.test(veri.bilet) && Object.keys(veri).length === 1) {
    return { bilet: veri.bilet };
  }
  return { status: 400 };
}

// Bölümde puan bölüm numarasıdır; bölümün kendi puanı ayrıntıdaki "skor"dur. "guc" harcanan güç sayısıdır.
export function blocknerd({ mod, tohum, ayrinti, puan }, sonZaman = performance.now() + TEKRAR_MS) {
  if (ayrinti?.surum !== SURUM || ayrinti.tohum !== tohum || !Number.isSafeInteger(puan)) return null;
  if (mod === 'bolum') {
    if (ayrinti.bolum !== puan) return null;
    const s = bolumOyna(puan, tohum, ayrinti.guc, ayrinti.hamleler, sonZaman);
    return s && { puan, ayrinti: { bolum: puan, yildiz: s.yildiz, hamle: s.g.hamle, guc: s.kullanilan, skor: s.g.puan, kombo: s.g.enKombo } };
  }
  const g = yenidenOyna(tohum, ayrinti.hamleler, sonZaman);
  if (!g?.bitti || g.puan !== puan) return null;
  return { puan: g.puan, ayrinti: { hamle: g.hamle, cizgi: g.cizgi, kombo: g.enKombo, sonuc: g.bitti } };
}

// Bölümde puan bölüm numarasıdır (sıralama "kaçıncı bölümde"), bölümün puanı ayrıntıdaki "skor"dur.
// Öncekini geçmiş olma şartı SQL'dedir (hn_tekrar_kesinlestir).
export function candynerd({ mod, tohum, ayrinti, puan }, sonZaman = performance.now() + TEKRAR_MS) {
  if (ayrinti?.surum !== CANDY_SURUM || ayrinti.tohum !== tohum || !Number.isSafeInteger(puan)) return null;
  const bolum = mod === 'bolum';
  if (bolum && ayrinti.bolum !== puan) return null;
  const s = candyOyna(mod, bolum ? puan : null, tohum, ayrinti.hamleler, sonZaman);
  if (!s || !bolum && s.puan !== puan) return null;
  return bolum
    ? { puan, ayrinti: { bolum: puan, skor: s.puan, yildiz: s.yildiz, hamle: s.hamle, kombo: s.kombo } }
    : { puan: s.puan, ayrinti: { hamle: s.hamle, kombo: s.kombo } };
}

// RunNerd: puan kalıcı çarpansız sayılır. Güç yükseltmeleri (0-6) istemcinin söylediğidir, kayıtta sınırlanır;
// Günün Koşusu'nda hiç yoktur ve tohum biletin gününden gelir.
export function runnerd({ mod, tohum, gun, ayrinti, puan }, sonZaman = performance.now() + 2 * TEKRAR_MS) {
  if (!KOSU_SURUMLER.includes(ayrinti?.surum) || !Number.isSafeInteger(puan)) return null;
  const gunluk = mod === 'gunluk';
  if (gunluk && (!gun || ayrinti.kademe !== '00000')) return null;
  const t = gunluk ? gunTohumu(gun) : tohum;
  if (ayrinti.tohum !== t) return null;
  const s = kosuOyna(t, ayrinti.kademe, ayrinti.adim, ayrinti.girdi, sonZaman, ayrinti.surum);
  if (!s || s.puan !== puan) return null;
  return { puan, ayrinti: { metre: s.metre, sure_ms: s.sureMs } };
}

export function fastnerd(kayit, sonZaman = performance.now() + 2 * TEKRAR_MS) {
  if (!Number.isSafeInteger(kayit.puan)) return null;
  const s = surusOyna(kayit, sonZaman);
  if (!s || s.puan !== kayit.puan || s.metre !== kayit.ayrinti.metre || s.metre <= 5) return null;
  return { puan: s.puan, ayrinti: { metre: s.metre, araba: s.araba, sure_ms: s.sure_ms } };
}

const motorlar = new Map([
  ['runnerd/kosu', runnerd], ['runnerd/gunluk', runnerd], ['blocknerd/sonsuz', blocknerd],
  ['blocknerd/bolum', blocknerd],
  ['candynerd/bolum', candynerd], ['candynerd/telas', candynerd],
  ...SURUS_MODLARI.map(mod => ['fastnerd/' + mod, fastnerd]),
]);

export function dogrulayici({ oturum, rpc }, istekMs = ISTEK_MS) {
  return async istek => {
    if (istek.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (istek.method !== 'POST') return yanit({ ok: false }, 405);
    const kimlik = istek.headers.get('authorization');
    if (!/^Bearer [^\s]+$/i.test(kimlik ?? '')) return yanit({ ok: false }, 401);
    const signal = AbortSignal.any([istek.signal, AbortSignal.timeout(istekMs)]);
    try {
      const { bilet, status } = await biletOku(istek, signal);
      if (!bilet) return yanit({ ok: false }, status);
      const kullanici = await oturum(kimlik, signal);
      if (!kullanici?.id || kullanici.is_anonymous) return yanit({ ok: false }, 401);

      const args = { p_sahip: kullanici.id, p_bilet: bilet };
      const kayit = await rpc('hn_tekrar_oku', args, signal);
      if (!kayit.ok || kayit.durum !== 'bekliyor') return yanit(kayit);
      const motor = motorlar.get(kayit.oyun + '/' + kayit.mod);
      if (!motor) return yanit({ ok: false, kod: 'err_motor' });

      const sonZaman = performance.now() + (motor === runnerd || motor === fastnerd ? 2 : 1) * TEKRAR_MS;
      const sonuc = motor(kayit, sonZaman);
      signal.throwIfAborted();
      // Motor süre dolunca da null döner. Bileti kalıcı olarak reddetmeden yeniden denemeye bırak.
      if (!sonuc && performance.now() >= sonZaman) return yanit({ ok: false }, 503);
      return yanit(await rpc('hn_tekrar_kesinlestir', {
        ...args, p_puan: sonuc?.puan ?? null, p_ayrinti: sonuc?.ayrinti ?? null,
      }, signal));
    } catch {
      return yanit({ ok: false }, signal.aborted ? 408 : 503);
    }
  };
}
