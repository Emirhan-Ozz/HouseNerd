import { yenidenOyna, SURUM } from '../_shared/motor/blocknerd/tekrar.js';

const BAYT_SINIRI = 1024, ISTEK_MS = 8000, TEKRAR_MS = 750;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, x-client-info, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const yanit = (veri, status = 200) => Response.json(veri, { status, headers: CORS });

async function biletOku(istek, signal) {
  if (Number(istek.headers.get('content-length')) > BAYT_SINIRI) return { status: 413 };
  if (!istek.body) return { status: 400 };
  const okur = istek.body.getReader(), baytlar = new Uint8Array(BAYT_SINIRI);
  let boy = 0;
  const iptal = () => { void okur.cancel().catch(() => {}); };
  signal.addEventListener('abort', iptal, { once: true });
  try {
    signal.throwIfAborted();
    for (;;) {
      const { done, value } = await okur.read();
      signal.throwIfAborted();
      if (done) break;
      if (boy + value.byteLength > BAYT_SINIRI) { iptal(); return { status: 413 }; }
      baytlar.set(value, boy);
      boy += value.byteLength;
    }
    const veri = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(baytlar.subarray(0, boy)));
    if (typeof veri?.bilet === 'string' && UUID.test(veri.bilet) && Object.keys(veri).length === 1) {
      return { bilet: veri.bilet };
    }
    return { status: 400 };
  } catch {
    return { status: signal.aborted ? 408 : 400 };
  } finally {
    signal.removeEventListener('abort', iptal);
    okur.releaseLock();
  }
}

export function blocknerd({ tohum, ayrinti, puan }, sonZaman = performance.now() + TEKRAR_MS) {
  if (ayrinti?.surum !== SURUM || ayrinti.tohum !== tohum || !Number.isSafeInteger(puan)) return null;
  const g = yenidenOyna(tohum, ayrinti.hamleler, sonZaman);
  if (!g?.bitti || g.puan !== puan) return null;
  return { puan: g.puan, ayrinti: { hamle: g.hamle, cizgi: g.cizgi, kombo: g.enKombo, sonuc: g.bitti } };
}

const motorlar = new Map([['blocknerd/sonsuz', blocknerd]]);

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

      const sonuc = motor(kayit);
      signal.throwIfAborted();
      return yanit(await rpc('hn_tekrar_kesinlestir', {
        ...args, p_puan: sonuc?.puan ?? null, p_ayrinti: sonuc?.ayrinti ?? null,
      }, signal));
    } catch {
      return yanit({ ok: false }, signal.aborted ? 408 : 503);
    }
  };
}

// Auth kullanıcının tokenını doğrular. RPC çağrıları ayrı Authorization başlığı kullanır.
export function supabase(adres, anahtar) {
  const headers = { apikey: anahtar };
  return {
    async oturum(authorization, signal) {
      const r = await fetch(adres + '/auth/v1/user', { headers: { ...headers, authorization }, signal });
      if (r.status === 401 || r.status === 403) return null;
      if (!r.ok) throw new Error('Auth yanıtı alınamadı');
      return r.json();
    },
    async rpc(ad, args, signal) {
      const r = await fetch(adres + '/rest/v1/rpc/' + ad, {
        method: 'POST', signal, body: JSON.stringify(args),
        headers: { ...headers, authorization: 'Bearer ' + anahtar, 'Content-Type': 'application/json' },
      });
      if (!r.ok) throw new Error('RPC yanıtı alınamadı');
      return r.json();
    },
  };
}
