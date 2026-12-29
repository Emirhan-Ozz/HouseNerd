// Edge Function'ların ortak istek okuması ve Supabase çağrıları.
export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, x-client-info, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
export const yanit = (veri, status = 200) => Response.json(veri, { status, headers: CORS });

// { veri } ya da { status }: gövde sınırdan büyükse 413, bozuksa 400, süre dolduysa 408.
export async function govdeOku(istek, signal, sinir = 1024) {
  if (Number(istek.headers.get('content-length')) > sinir) return { status: 413 };
  if (!istek.body) return { status: 400 };
  const okur = istek.body.getReader(), baytlar = new Uint8Array(sinir);
  let boy = 0;
  const iptal = () => { void okur.cancel().catch(() => {}); };
  signal.addEventListener('abort', iptal, { once: true });
  try {
    signal.throwIfAborted();
    for (;;) {
      const { done, value } = await okur.read();
      signal.throwIfAborted();
      if (done) break;
      if (boy + value.byteLength > sinir) { iptal(); return { status: 413 }; }
      baytlar.set(value, boy);
      boy += value.byteLength;
    }
    return { veri: JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(baytlar.subarray(0, boy))) };
  } catch {
    return { status: signal.aborted ? 408 : 400 };
  } finally {
    signal.removeEventListener('abort', iptal);
    okur.releaseLock();
  }
}

// Auth kullanıcının tokenını doğrular. RPC çağrıları ayrı Authorization başlığı kullanır.
export function supabase(adres, anahtar) {
  const headers = { apikey: anahtar };
  return {
    async oturum(authorization, signal) {
      const r = await fetch(adres + '/auth/v1/user', { headers: { ...headers, authorization }, signal, redirect: 'error' });
      if (r.status === 401 || r.status === 403) return null;
      if (!r.ok) throw new Error('Auth yanıtı alınamadı');
      return r.json();
    },
    async rpc(ad, args, signal) {
      const r = await fetch(adres + '/rest/v1/rpc/' + ad, {
        method: 'POST', signal, redirect: 'error', body: JSON.stringify(args),
        headers: { ...headers, authorization: 'Bearer ' + anahtar, 'Content-Type': 'application/json' },
      });
      if (!r.ok) throw new Error('RPC yanıtı alınamadı');
      return r.json();
    },
  };
}
