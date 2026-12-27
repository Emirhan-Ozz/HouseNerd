// Puanlı satranç (docs/plan.md bölüm 6). Kural, sıra, saat ve sonuç burada bulunur; tarayıcının
// söylediği sonuca ya da süreye bakılmaz.
//
// İstek: { is, ... } ve Authorization: Bearer <oturum>
//   { is: 'ac', sure: '5+3', renk: 'w' | 'b' | 'r' }
//   { is: 'katil', oyun }
//   { is: 'hamle', oyun, no, uci }          no: oynanan yarım hamlenin sırası, 1'den başlar
//   { is: 'terk', oyun }
//   { is: 'teklif', oyun, v: 'teklif' | 'kabul' | 'ret' }
//   { is: 'sure', oyun }                    saati denetler ve güncel durumu döner
// Yanıt: { ok, error?, tekrar?, oyun?, rating? }
// Retler: err_uye, err_rate_limit, err_oyun, err_dolu, err_sure (katılım süresi), err_bekliyor,
// err_sira, err_kural, err_bitti, err_teklif.
import { CORS, yanit, govdeOku } from '../_shared/istek.js';
import { Konum, uci } from '../_shared/motor/chessnerd/satranc.js';

export const SURELER = ['1+0', '2+1', '3+2', '5+0', '5+3', '10+0', '10+5', '15+10', '30+0'];
export const ILK_HAMLE_MS = 60_000; // iki tarafın ilk hamlesi için; dolarsa oyun iptal
export const KATILIM_MS = 3_600_000;
const ISTEK_MS = 8000, DENEME = 4;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const UCI = /^[a-h][1-8][a-h][1-8][qrbn]?$/;

export function gecerli(v) {
  if (!v || typeof v !== 'object') return false;
  if (v.is === 'ac') return SURELER.includes(v.sure) && ['w', 'b', 'r'].includes(v.renk);
  if (typeof v.oyun !== 'string' || !UUID.test(v.oyun)) return false;
  if (v.is === 'hamle') return Number.isSafeInteger(v.no) && v.no >= 1 && typeof v.uci === 'string' && UCI.test(v.uci);
  if (v.is === 'teklif') return ['teklif', 'kabul', 'ret'].includes(v.v);
  return ['katil', 'terk', 'sure'].includes(v.is);
}

const renk = (o, uid) => (o.beyaz === uid ? 'w' : o.siyah === uid ? 'b' : null);
const diger = r => (r === 'w' ? 'b' : 'w');
const sira = o => (o.hamle_sayisi % 2 ? 'b' : 'w'); // oyunlar hep başlangıç konumundan açılır
const saat = r => (r === 'w' ? 'beyaz_ms' : 'siyah_ms');
const bitti = (o, neden, kazanan, simdi) => ({ ...o, durum: 'bitti', neden, kazanan, teklif: null, bitis: simdi });
const iptal = (o, simdi) => ({ ...o, durum: 'iptal', teklif: null, bitis: simdi });

// Süresi biteni kapatır; kapanacak bir şey yoksa null.
export function zaman(o, simdi) {
  if (o.durum === 'bekliyor') return simdi - o.olusturma >= KATILIM_MS ? iptal(o, simdi) : null;
  if (o.durum !== 'suruyor') return null;
  const gecen = simdi - o.son_hamle_at;
  if (o.hamle_sayisi < 2) return gecen >= ILK_HAMLE_MS ? iptal(o, simdi) : null;
  const r = sira(o);
  if (gecen < o[saat(r)]) return null;
  // Karşıda şahtan başka taş yoksa berabere (ekran.js sureSonucu ile aynı).
  const tasi = (r === 'w' ? /[pnbrq]/ : /[PNBRQ]/).test(o.fen.split(' ')[0]);
  return bitti({ ...o, [saat(r)]: 0 }, 'sure', tasi ? diger(r) : null, simdi);
}

// Kayıtlı hamleleri baştan oynatır: üç tekrar için geçmiş gerekir.
function konum(hamleler) {
  const k = new Konum();
  for (const u of hamleler) {
    const m = k.uciOku(u);
    if (!m) throw new Error('kayıtlı hamle oynanamıyor');
    k.yap(m);
  }
  return k;
}

function hamle(o, ben, v, simdi) {
  if (o.durum === 'bekliyor') return { error: 'err_bekliyor' };
  if (o.durum !== 'suruyor') return { error: 'err_bitti' };
  if (v.no !== o.hamle_sayisi + 1 || sira(o) !== ben) return { error: 'err_sira' };
  const k = konum(o.hamleler), m = k.uciOku(v.uci);
  if (!m) return { error: 'err_kural' };
  k.yap(m);
  const yeni = { ...o, fen: k.fen(), hamle_sayisi: v.no, hamleler: [...o.hamleler, uci(m)], son_hamle_at: simdi, teklif: null };
  // Saatler iki taraf da ilk hamlesini yaptıktan sonra işler; artış o zamandan sonra eklenir.
  if (o.hamle_sayisi >= 2) yeni[saat(ben)] = o[saat(ben)] - (simdi - o.son_hamle_at) + Number(o.sure.split('+')[1]) * 1000;
  const s = k.sonuc();
  return { yeni: s ? bitti(yeni, s.tur, s.kazanan === null ? null : s.kazanan ? 'b' : 'w', simdi) : yeni, uci: uci(m) };
}

// Süresi dolmamış oyunda isteğin yapacağı değişiklik: { error } | { tekrar } | { yeni, uci? } | {}
export function karar(o, uid, v, simdi) {
  if (v.is === 'katil') {
    if (o.kuran === uid || renk(o, uid)) return { tekrar: true };
    if (o.durum === 'iptal') return { error: 'err_sure' };
    if (o.durum !== 'bekliyor') return { error: 'err_dolu' };
    if (!o.kuran) return { error: 'err_oyun' };
    const ms = Number(o.sure.split('+')[0]) * 60_000;
    return { yeni: { ...o, [o.beyaz ? 'siyah' : 'beyaz']: uid, durum: 'suruyor', beyaz_ms: ms, siyah_ms: ms, baslama: simdi, son_hamle_at: simdi } };
  }
  const ben = renk(o, uid);
  if (!ben) return { error: 'err_oyun' };
  if (v.is === 'hamle') {
    // Yanıtı kaybolan hamle yeniden gelebilir: aynısı kayıtlıysa başarılıdır.
    const eski = o.hamleler[v.no - 1];
    if (eski && (v.no % 2 ? 'w' : 'b') === ben && (eski === v.uci || eski === v.uci + 'q')) return { tekrar: true };
    return hamle(o, ben, v, simdi);
  }
  if (v.is === 'terk') {
    if (o.durum === 'iptal' || (o.neden === 'terk' && o.kazanan === diger(ben))) return { tekrar: true };
    if (o.durum === 'bitti') return { error: 'err_bitti' };
    // İki taraf da oynamadan ayrılan oyun iptal olur, rating'e girmez.
    return { yeni: o.durum === 'bekliyor' || o.hamle_sayisi < 2 ? iptal(o, simdi) : bitti(o, 'terk', diger(ben), simdi) };
  }
  if (v.is === 'teklif') {
    if (v.v === 'kabul' && o.neden === 'anlasma') return { tekrar: true };
    if (o.durum === 'bekliyor') return { error: 'err_bekliyor' };
    if (o.durum !== 'suruyor') return { error: 'err_bitti' };
    const gelen = o.teklif === diger(ben);
    if (v.v === 'ret') return gelen ? { yeni: { ...o, teklif: null } } : { tekrar: true };
    if (v.v === 'kabul' && !gelen) return { error: 'err_teklif' };
    if (o.hamle_sayisi < 2) return { error: 'err_teklif' };
    if (gelen) return { yeni: bitti(o, 'anlasma', null, simdi) }; // karşılıklı teklif de anlaşmadır
    return o.teklif === ben ? { tekrar: true } : { yeni: { ...o, teklif: ben } };
  }
  return {}; // sure
}

function gorunum(o, uid, simdi) {
  const kalan = r => (o.durum === 'suruyor' && o.hamle_sayisi >= 2 && sira(o) === r
    ? Math.max(0, o[saat(r)] - (simdi - o.son_hamle_at)) : o[saat(r)]);
  return {
    id: o.id, sen: renk(o, uid), beyaz_ad: o.beyaz_ad, siyah_ad: o.siyah_ad, sure: o.sure, tur: o.tur, puanli: o.puanli,
    durum: o.durum, fen: o.fen, hamleler: o.hamleler, beyaz_ms: kalan('w'), siyah_ms: kalan('b'),
    teklif: o.teklif, kazanan: o.kazanan, neden: o.neden,
    // İlk hamleler için kalan süre; ekran geri sayımı bununla gösterir.
    ilk_ms: o.durum === 'suruyor' && o.hamle_sayisi < 2 ? Math.max(0, ILK_HAMLE_MS - (simdi - o.son_hamle_at)) : null,
  };
}

export function satrancSunucusu({ oturum, rpc }, { istekMs = ISTEK_MS, rastgele = () => crypto.getRandomValues(new Uint8Array(1))[0] } = {}) {
  // Bir oyunu okur, süresini denetler, isteği uygular ve biten puanlı oyunu rating'e işler.
  // v yoksa yalnızca bekleyen iş kapatılır ve hız sınırına sayılmaz.
  async function uygula(uid, id, v, signal) {
    for (let i = 0; i < DENEME; i++) {
      const k = await rpc('hn_satranc_oku', { p_sahip: uid, p_oyun: id, p_is: i ? null : v?.is ?? null }, signal);
      if (!k.ok) return k;
      let o = k.oyun;
      if (!o) return { ok: false, error: 'err_oyun' };
      const gecikmis = zaman(o, k.simdi);
      const s = v ? karar(gecikmis ?? o, uid, v, k.simdi) : {};
      // Reddedilen istekte de süresi dolan oyun kapatılır.
      const yeni = s.yeni ?? gecikmis;
      if (yeni) {
        const { id: _, surum, hamleler, beyaz_ad, siyah_ad, tur, islendi, ...alanlar } = yeni;
        if (!await rpc('hn_satranc_yaz', { p_oyun: id, p_surum: o.surum, p_yeni: alanlar, p_uci: s.uci ?? null }, signal)) continue;
        o = yeni;
        // Katılanın adı yazmadan önce bilinmiyordu.
        if (v?.is === 'katil' && s.yeni) o = (await rpc('hn_satranc_oku', { p_sahip: uid, p_oyun: id, p_is: null }, signal)).oyun;
      }
      const benim = renk(o, uid) || o.kuran === uid;
      const sonuc = s.error ? { ok: false, error: s.error } : { ok: true, ...(s.tekrar && { tekrar: true }) };
      if (!benim) return sonuc;
      sonuc.oyun = gorunum(o, uid, k.simdi);
      if (o.durum === 'bitti' && o.puanli && o.hamle_sayisi >= 2) {
        // Oyun yazıldı; rating gecikirse istek yine başarılıdır, sonraki istekte yeniden denenir.
        // Çağrı yinelenebilir ve ilk sonucu döndürür: iki oyuncu da kendi isteğinde değişimi görür.
        try {
          const r = await rpc('hn_satranc_rating', { p_oyun: id }, signal);
          if (r.ok) sonuc.rating = { beyaz: r.beyaz, siyah: r.siyah };
        } catch { /* rating_at boş kalır */ }
      }
      return sonuc;
    }
    throw new Error('oyun sürekli değişiyor');
  }

  // Terk edilen ve rating'i yarım kalan oyunlar. Asıl isteği bozmaz.
  async function bekleyenler(uid, haric, signal) {
    try {
      for (const id of await rpc('hn_satranc_bekleyen', { p_sahip: uid }, signal)) {
        if (id !== haric) await uygula(uid, id, null, signal);
      }
    } catch { /* sonraki istekte */ }
  }

  async function islem(uid, v, signal) {
    if (v.is !== 'ac') {
      const sonuc = await uygula(uid, v.oyun, v, signal);
      if (sonuc.ok && v.is === 'katil') await bekleyenler(uid, v.oyun, signal);
      return sonuc;
    }
    const izin = await rpc('hn_satranc_oku', { p_sahip: uid, p_oyun: null, p_is: 'ac' }, signal);
    if (!izin.ok) return izin;
    await bekleyenler(uid, null, signal);
    const p_renk = v.renk === 'r' ? (rastgele() & 1 ? 'w' : 'b') : v.renk;
    const id = await rpc('hn_satranc_ac', { p_sahip: uid, p_sure: v.sure, p_renk }, signal);
    return uygula(uid, id, null, signal);
  }

  return async istek => {
    if (istek.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (istek.method !== 'POST') return yanit({ ok: false }, 405);
    const kimlik = istek.headers.get('authorization');
    if (!/^Bearer [^\s]+$/i.test(kimlik ?? '')) return yanit({ ok: false }, 401);
    const signal = AbortSignal.any([istek.signal, AbortSignal.timeout(istekMs)]);
    try {
      const { veri, status } = await govdeOku(istek, signal);
      if (status) return yanit({ ok: false }, status);
      if (!gecerli(veri)) return yanit({ ok: false, error: 'err_bad_request' }, 400);
      const kullanici = await oturum(kimlik, signal);
      if (!kullanici?.id || kullanici.is_anonymous) return yanit({ ok: false }, 401);
      return yanit(await islem(kullanici.id, veri, signal));
    } catch {
      return yanit({ ok: false }, signal.aborted ? 408 : 503);
    }
  };
}
