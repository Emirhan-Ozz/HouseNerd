// Puanlı canlı oyunun sunucu yanı (docs/plan.md bölüm 6). Hakem hn-satranc fonksiyonudur: saat, sıra, sonuç ve
// rating oradan gelir. Anlık kanal yalnızca hamleyi hızlı göstermek ve "durum değişti" demek içindir.
import { ben, uyeMi, rpc, fonksiyon } from '../../../ortak/js/hesap.js?v=29';
import { D, sakla } from './kayit.js?v=29';
import { T } from './dil.js?v=29';
import { $, $$, esc } from './parca.js?v=29';
import { sureAdi } from './rakipler.js?v=29';

const YOK = '00000000-0000-0000-0000-000000000000';
export const turAdi = sure => sureAdi(sure);
export const turKimligi = sure => { if (!sure) return null; const [d, e] = sure.split('+').map(Number), t = d * 60 + e * 40; return t < 180 ? 'bullet' : t < 480 ? 'blitz' : t < 1500 ? 'hizli' : 'klasik'; };
const sureli = (soz, ms, yedek) => { let z; return Promise.race([soz, new Promise(ok => { z = setTimeout(() => ok(yedek), ms); })]).finally(() => clearTimeout(z)); };

/* ---------- açık mı ---------- */

let son = null;
/** Üye için: fonksiyon yayında ve rating SQL'i uygulanmış mı? Misafir sunucuya hiç sormaz. Olumlu yanıt saklanır, olumsuzu 30 sn sonra yeniden sorulur. */
export function puanliHazir() {
  if (!uyeMi()) return Promise.resolve(false);
  const uye = ben().id;
  if (son && son.uye === uye && (son.evet !== false || Date.now() - son.an < 30_000)) return son.soz;
  const s = son = { uye, an: Date.now(), evet: null };
  // Var olmayan bir oyunu sormak: fonksiyon ve SQL yerindeyse "err_oyun" döner.
  s.soz = sureli(Promise.all([rpc('hn_rating_oku', {}), fonksiyon('hn-satranc', { is: 'sure', oyun: YOK })]), 9000, null)
    .then(r => (s.evet = !!r && !!r[0].veri?.ok && r[1].hata === 'err_oyun'));
  return s.soz;
}

/* ---------- rating ---------- */

/** { bullet: { puan, sapma, oyun }, … } ya da null */
export async function ratingOku(ad) {
  const r = await sureli(rpc('hn_rating_oku', ad ? { p_ad: ad } : {}), 9000, {});
  return r.veri?.ok ? r.veri.turler : null;
}
/** "1532?" : sapma 110'un üstündeyse rating henüz oturmamıştır */
export const ratingYazi = r => (r && Number.isFinite(r.puan) ? Math.round(r.puan) + (r.sapma > 110 ? '?' : '') : '');
/** Maçtan sonra: { yazi: '1662?', fark: '+162' }. r: hn_satranc_rating'in bir tarafı */
export function degisim(r) {
  const f = Math.round(r.puan) - Math.round(r.once);
  return { yazi: ratingYazi(r), fark: f > 0 ? '+' + f : f < 0 ? '−' + -f : '±0' };
}

/* ---------- Puanlı / Puansız seçimi ---------- */

export const secimHtml = () => `<div class="puanli-kutu"><div class="puanli-sec" role="radiogroup" aria-label="${T('Oyun puanlı mı', 'Rated or casual')}">${[['0', T('Puansız', 'Casual')], ['1', T('Puanlı', 'Rated')]].map(([v, a]) => `<button type="button" role="radio" data-puanli="${v}" aria-checked="false">${a}</button>`).join('')}</div><p class="muted small puanli-neden" role="status"></p></div>`;

/** secim(): şimdiki { secili, sure }; degisti(evet): oyuncu seçti. Dönen tazele() süre ya da oturum değişince çağrılır. */
export function secimBagla(kok, secim, degisti) {
  let sira = 0;
  async function tazele() {
    const kutu = $('.puanli-kutu', kok); if (!kutu) return;
    const no = ++sira, { secili, sure } = secim();
    const yaz = (acik, neden) => {
      $$('[data-puanli]', kutu).forEach(b => { const evet = b.dataset.puanli === '1'; b.disabled = evet && !acik; b.setAttribute('aria-checked', evet === (acik && secili)); });
      $('.puanli-neden', kutu).textContent = neden;
    };
    if (!uyeMi()) return yaz(false, T('Puanlı oyun için giriş yap.', 'Sign in to play rated games.'));
    if (!sure) return yaz(false, T('Süresiz oyun puansızdır.', 'Games without a clock are not rated.'));
    yaz(false, T('Puanlı oyun denetleniyor…', 'Checking rated play…'));
    const hazir = await puanliHazir();
    if (no !== sira || !kutu.isConnected) return;
    if (!hazir) return yaz(false, T('Puanlı oyun henüz açılmadı.', 'Rated play is not open yet.'));
    const acikla = r => (secili ? T('Arkadaşın da giriş yapmış olmalı.', 'Your friend needs to be signed in too.') : T('Puansız oyun rating’i değiştirmez.', 'Casual games do not change your rating.')) + (r ? ` ${turAdi(sure)}: ${ratingYazi(r)}` : '');
    yaz(true, acikla());
    if (!secili) return;
    const r = await ratingOku(ben().username);
    if (no === sira && kutu.isConnected && r) yaz(true, acikla(r[turKimligi(sure)]));
  }
  kok.addEventListener('click', e => {
    const b = e.target.closest('[data-puanli]');
    if (!b || b.disabled) return;
    D.son.puanli = b.dataset.puanli === '1'; sakla();
    degisti(D.son.puanli);
    void tazele();
  });
  void tazele();
  return tazele;
}

/** Puanlı odaya gelen arkadaşın, oyun başlamadan gördüğü ekran */
export function davetKarti({ davet, renkYazi, kurucu, benim }) {
  const uye = uyeMi(), ayni = uye && ben().username.toLowerCase() === davet.ad.toLowerCase();
  const kisi = (ad, r) => `<li><b>${esc(ad)}</b><span>${r || ''}</span></li>`;
  const acik = uye && !ayni && davet.oyun;
  return `<h1>${T('Puanlı oyun', 'Rated game')}</h1><p>${davet.sure} · ${turAdi(davet.sure)} · ${renkYazi}</p>
    <ul class="davet-kimler">${kisi(davet.ad, kurucu)}${kisi(uye ? ben().username : T('Sen', 'You'), benim)}</ul>
    <p class="muted">${!uye ? T('Puanlı oynamak için giriş yap. İstersen puansız da oynayabilirsin.', 'Sign in to play rated. You can also play casual.')
      : ayni ? T('Bu odayı kendi hesabınla kurdun. Kendine karşı puanlı oynayamazsın.', 'You created this room with this account. You cannot play rated against yourself.')
        : T('Sonuç ikinizin rating’ini de değiştirir. Saat ve sonuç sunucuda tutulur.', 'The result changes both ratings. The server keeps the clock and the result.')}</p>
    <div class="davet-dugme">${acik ? `<button type="button" class="btn big primary" data-davet="katil">${T('Puanlı oyuna katıl', 'Join rated game')}</button>` : ''}${!uye ? `<button type="button" class="btn big primary" data-davet="giris">${T('Giriş yap', 'Sign in')}</button>` : ''}<button type="button" class="btn" data-davet="puansiz">${T('Puansız oyna', 'Play casual')}</button></div>`;
}

/* ---------- sunucudaki oyun ---------- */

// Ağ, sunucu ya da hız sınırı: aynı istek yeniden gönderilebilir (hamle iki kez yazılmaz).
const GECICI = ['sunucu', 'sinir', 'fonksiyon', 'err_rate_limit'];

/**
 * Bir oyunun istekleri tek sırada gider. o: { uygula(oyun, rating, { sorulan, zorla }), sayi(), gitti(no), ret(kod), kopuk(evet) }
 * uygula sunucunun gördüğü durumu verir; gönderilmemiş hamle varken çağrılmaz.
 */
export function hakem(id, o) {
  let sira = Promise.resolve(), kapali = false, bekleyen = 0, soruda = null, zorla = false;
  const bekle = ms => new Promise(ok => setTimeout(ok, ms));
  const sirala = is => { const s = sira.then(() => (kapali ? null : is())); sira = s.catch(e => console.warn('hakem', e)); return s; };
  const sor = govde => sureli(fonksiyon('hn-satranc', { ...govde, oyun: id }), 12_000, { hata: 'sunucu' });
  const ver = (v, sorulan) => {
    if (kapali || bekleyen || !v?.oyun) return;
    const z = zorla; zorla = false;
    o.uygula(v.oyun, v.rating, { sorulan, zorla: z });
  };
  async function denetle() {
    const sorulan = o.sayi(), r = await sor({ is: 'sure' });
    if (kapali) return false;
    o.kopuk(GECICI.includes(r.hata));
    if (r.veri?.ok) ver(r.veri, sorulan);
    else if (!GECICI.includes(r.hata)) o.ret(r.hata);
    return !!r.veri?.ok;
  }
  /** Aynı anda bir tek soru bekler */
  const esitle = () => soruda || (soruda = sirala(denetle).finally(() => { soruda = null; }));
  return {
    id,
    get bekleyen() { return bekleyen; },
    esitle,
    hamle(no, uci) {
      bekleyen++;
      return sirala(async () => {
        for (let deneme = 0; !kapali; deneme++) {
          const r = await sor({ is: 'hamle', no, uci });
          if (kapali) return;
          if (GECICI.includes(r.hata)) { o.kopuk(true); await bekle(Math.min(5000, 400 * 2 ** deneme)); continue; }
          o.kopuk(false); bekleyen--;
          if (r.veri?.ok) { o.gitti(no, r.veri); ver(r.veri, no); return; }
          // Sunucu kabul etmedi (süre dolmuş, oyun bitmiş, sıra değişmiş): onun gördüğü geçerlidir.
          zorla = true; o.ret(r.hata); await denetle(); return;
        }
      });
    },
    /** terk ya da beraberlik teklifi; { ok } ya da { hata } */
    istek(govde) {
      return sirala(async () => {
        const sorulan = o.sayi();
        let r;
        for (let deneme = 0; deneme < 3 && !kapali; deneme++) {
          r = await sor(govde);
          if (!GECICI.includes(r.hata)) break;
          await bekle(600 * 2 ** deneme);
        }
        if (kapali) return { hata: 'kapali' };
        o.kopuk(GECICI.includes(r.hata));
        if (r.veri?.ok) { ver(r.veri, sorulan); return { ok: true }; }
        if (!GECICI.includes(r.hata)) { zorla = true; await denetle(); }
        return { hata: r.hata };
      });
    },
    kapat() { kapali = true; },
  };
}

/** Oda kurulurken ve katılırken: fonksiyona tek istek. { oyun } ya da { hata } */
export async function sunucuIstegi(govde) {
  const r = await sureli(fonksiyon('hn-satranc', govde), 12_000, { hata: 'sunucu' });
  return r.veri?.ok && r.veri.oyun ? { oyun: r.veri.oyun } : { hata: r.hata || r.veri?.error || 'sunucu' };
}
