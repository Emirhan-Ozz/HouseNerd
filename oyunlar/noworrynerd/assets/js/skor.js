// Sonuç satırının yazımı (sıralama ve profil) ile oyun sayfasının girişinde ve sonunda duran kutu: o oyunun ilk beşi ve kendi sıran.
import { T } from './dil.js?v=19';
import { OYUN } from './oyunlar.js?v=19';
import { D } from './kayit.js?v=19';
import { esc } from './parca.js?v=19';
import { kisalt } from './oyun/cay.js?v=19';
// Sonuç ayrıntısındaki sayılar, satırın altında bu sırayla yazılır.
const EK = [['kat', 'kat', 'floors'], ['kelime', 'kelime', 'words'], ['tur', 'tur', 'rounds'], ['toplam_galibiyet', 'galibiyet', 'wins'],
  ['tam', 'tam isabet', 'spot on'], ['kaplumbaga', 'kaplumbağa', 'turtles'], ['ortalama_ms', 'ms ortalama', 'ms on average'], ['parca', 'parça', 'items'], ['tezgah', 'tezgâh', 'stands'],
  ['sinek', 'sinek', 'flies'], ['zincir', 'zincir', 'chain'], ['meyve', 'meyve', 'fruits'], ['bahce', 'bahçe', 'gardens'], ['hamle', 'hamle', 'moves'], ['yanlis', 'yanlış', 'misses'],
  ['sandik', 'sandık', 'chests'], ['balon', 'balon', 'bubbles'], ['naylon', 'naylon', 'sheets'], ['basis', 'basış', 'presses'], ['dogru', 'doğru', 'right'], ['seri', 'seri', 'streak'], ['altin', 'altın', 'coins']];
const bicim = n => (Number.isFinite(n) ? n.toLocaleString(T('tr-TR', 'en-GB'), { maximumFractionDigits: 2 }) : '–');

export const yaz = ({ mod, puan, ayrinti: a }, { sayi = bicim } = {}) => ({
  // Çay sayısı çok büyür: ocaktaki gibi kısaltılır.
  deger: `${mod === 'cay' && Number.isFinite(puan) ? kisalt(puan, T(true, false)) : sayi(puan)} ${T(...(OYUN[mod]?.tablo.birim || ['puan', 'points']))}`,
  ek: EK.filter(([ad]) => Number.isFinite(a[ad])).map(([ad, tr, en]) => `${sayi(a[ad])} ${T(tr, en)}`),
});

const BOY = 5, BEKLEME = 8000;
const sureli = (soz, ms, yedek) => { let z; return Promise.race([soz, new Promise(ok => { z = setTimeout(() => ok(yedek), ms); })]).finally(() => clearTimeout(z)); };

/** Bu oyuncunun bu tarayıcıdaki en iyileri. Geçmişten önceki rekorlar D.rekor'dadır; biriken oyunlarda yalnız en iyisi anlamlıdır. */
async function yerel(id, depo) {
  const gecmis = depo ? await depo.gecmis('noworrynerd').catch(() => []) : [];
  const l = gecmis.filter(k => k.mod === id && Number.isFinite(k.puan) && k.puan > 0).sort((a, b) => b.puan - a.puan || a.t - b.t);
  const rekor = D.rekor[id]?.p || 0;
  if (rekor > (l[0]?.puan || 0)) l.unshift({ puan: rekor, ayrinti: {} });
  return l.slice(0, OYUN[id].kalici ? 1 : BOY);
}

/** alan'a çizer. once: gönderilmekte olan sonuç varsa önce o beklenir. baglanti: false → adresi değiştiren bağlantı yok (yarış).
 *  Dönen işlev dinlemeyi bırakır. */
export function skorKutusu(alan, id, depo, { once = null, baglanti = true } = {}) {
  let birak = null, kapali = false, sira = 0;
  const baslik = y => `<h2>${y}</h2>`;
  const tumu = () => (baglanti ? `<a class="ot-tumu" href="#/siralama/${id}">${T('Bütün sıralama', 'Full leaderboard')}</a>` : '');
  const satir = (n, ad, deger, ek, ben, profil) => `<li class="${ben ? 'ot-sen' : ''}"><b>${esc(n)}</b><span>${profil && baglanti ? `<a href="#/profil/${encodeURIComponent(ad)}">${esc(ad)}</a>` : esc(ad)}${ek.length ? `<small>${esc(ek.join(' · '))}</small>` : ''}</span><em>${esc(deger)}</em></li>`;
  const goster = (hal, html) => { alan.dataset.hal = hal; alan.innerHTML = html; };

  function yerelListe(hal, l, not) {
    const tarih = t => (t ? new Date(t).toLocaleDateString(T('tr-TR', 'en-GB'), { day: 'numeric', month: 'short' }) : T('Rekorun', 'Your record'));
    goster(hal, baslik(T('Bu tarayıcıda ilk beş', 'Top five in this browser'))
      + (l.length ? `<ol>${l.map((k, i) => { const a = yaz({ mod: id, puan: k.puan, ayrinti: k.ayrinti || {} }); return satir(i + 1, tarih(k.t), a.deger, a.ek, false, false); }).join('')}</ol>`
        : `<p>${T('Henüz sonucun yok.', 'No results yet.')}</p>`)
      + `<p class="ot-not">${not}</p>${tumu()}`);
  }

  async function ciz() {
    const no = ++sira, guncel = () => !kapali && no === sira && alan.isConnected;
    if (!alan.dataset.hal) goster('yukleniyor', baslik(T('İlk beş', 'Top five')) + `<p>${T('Sıralama yükleniyor…', 'Loading the leaderboard…')}</p>`);
    let H = null;
    try { H = await import('../../../ortak/js/hesap.js?v=28'); } catch { /* yalnız bu tarayıcıdakiler */ }
    if (!guncel()) return;
    birak ||= H?.degisince(ciz);
    await once;
    const bas = { p_donem: 'tum', p_kapsam: 'herkes', p_sayfa: 1, p_boyut: BOY };
    const r = H ? await sureli(H.rpc(...(id === 'zar' ? ['hn_noworry_zar', bas] : ['hn_siralama', { p_oyun: 'noworrynerd', p_mod: id, ...bas }])), BEKLEME, { hata: 'sunucu' }) : { hata: 'sunucu' };
    const l = await yerel(id, depo);
    if (!guncel()) return;
    const v = r.veri;
    if (!v?.ok || !Array.isArray(v.satirlar)) {
      const kapaliMi = r.hata === 'fonksiyon' || v?.error === 'err_bad_request';
      return yerelListe(kapaliMi ? 'kapali' : 'hata', l, kapaliMi ? T('Sıralama henüz açılmadı.', 'The leaderboard is not open yet.') : T('Sıralamaya şu an ulaşılamıyor.', 'The leaderboard cannot be reached right now.'));
    }
    const uye = H.uyeMi(), kisi = s => { const a = yaz({ mod: id, puan: Number(s.puan), ayrinti: s.ayrinti || {} }); return satir(bicim(Number(s.sira)), String(s.ad ?? '?'), a.deger, a.ek, s.ben, true); };
    const ben = uye ? v.ben : null, disarida = ben && !v.satirlar.some(s => s.ben);
    let not;
    if (ben) not = T(`Senin sıran: ${bicim(Number(ben.sira))}.`, `Your rank: ${bicim(Number(ben.sira))}.`);
    else if (uye) not = T('Bu listede henüz sonucun yok.', 'You have no result on this list yet.');
    else {
      const a = l[0] && yaz({ mod: id, puan: l[0].puan, ayrinti: {} });
      not = (a ? T(`Bu tarayıcıdaki en iyin: ${a.deger}. `, `Your best in this browser: ${a.deger}. `) : '') + T('Sıraya girmek için giriş yap.', 'Sign in to get a rank.');
    }
    goster(v.satirlar.length ? 'liste' : 'bos', baslik(T('İlk beş', 'Top five'))
      + (v.satirlar.length ? `<ol>${v.satirlar.map(kisi).join('')}${disarida ? kisi(ben) : ''}</ol>` : `<p>${T('Henüz kimse sıraya girmedi.', 'Nobody is on the list yet.')}</p>`)
      + `<p class="ot-not">${esc(not)}</p>${tumu()}`);
  }
  void ciz();
  return () => { kapali = true; birak?.(); };
}
