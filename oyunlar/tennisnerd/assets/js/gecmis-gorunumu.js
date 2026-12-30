// Maç kartı. Geçmiş sayfası, profil ve arkadaşın "Maçlar" ekranı aynı kartı kullanır; başka oyunlardan da açılır.
const TUR = { tur: ['Nerd Turu', 'Nerd Tour'], serbest: ['Serbest maç', 'Free match'], kupa: ['Kupa', 'Cup'], iki: ['Aynı ekranda', 'Same screen'], canli: ['Canlı 1v1', 'Live 1v1'] };
const SPOR = { tenis: ['Tenis', 'Tennis'], masa: ['Masa Tenisi', 'Table Tennis'] };
const BICIM = { hizli: ['Hızlı', 'Quick'], kisa: ['Kısa', 'Short'], set: ['Set maçı', 'Set match'], uzun: ['Uzun', 'Long'] };
const KUPA_TUR = [['Çeyrek final', 'Quarter-final'], ['Yarı final', 'Semi-final'], ['Final', 'Final']];
const BILDIRIM = { bekliyor: ['İki tarafın bildirimi bekleniyor', 'Waiting for both reports'], onayli: ['İki taraf onayladı', 'Confirmed by both players'],
  anlasmazlik: ['Bildirimler uyuşmadı', 'Reports disagree'], tek_tarafli: ['Tek taraf bildirdi', 'Reported by one player'], ret: ['Bildirim reddedildi', 'Report rejected'] };
const SATIRLAR = [['as', 'As', 'Aces'], ['cift', 'Çift hata', 'Double faults'], ['kazandiran', 'Kazandıran vuruş', 'Winners'], ['hata', 'Kendi hatası', 'Errors'], ['mukemmel', 'Mükemmel vuruş', 'Perfect hits'], ['hiz', 'En hızlı vuruş (km/sa)', 'Fastest shot (km/h)']];

const cevir = (T, l, id) => (Object.hasOwn(l, id) ? T(...l[id]) : '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const sayi = n => (Number.isSafeInteger(n) && n >= 0 ? n : '–');
const cift = g => Array.isArray(g) && g.length === 2 && g.every(n => Number.isSafeInteger(n) && n >= 0);
export const bicimGrubu = a => (a.tur === 'iki' || a.tur === 'canli' ? '1v1' : 'bot');

function sureYazi(ms) {
  if (!Number.isFinite(ms)) return '';
  const sn = Math.floor(ms / 1000);
  return `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`;
}

/** Tenis "Hızlı" tek bir eşitlik oyunudur: sayılar oyun değil sayıdır. */
const birim = (a, T) => (a.spor === 'masa' || a.bicim === 'hizli' ? T('Sayı', 'Points') : T('Oyun', 'Games'));

function satir(k, T, { arkadas = false } = {}) {
  const a = k.ayrinti, zaman = new Date(k.t);
  const tarih = Number.isFinite(+zaman) ? `<time datetime="${zaman.toISOString()}">${zaman.toLocaleString(T('tr-TR', 'en-GB'), { dateStyle: 'medium', timeStyle: 'short' })}</time>` : '';
  const digerTaraf = [1, 2].includes(k.taraf) ? a.adlar[2 - k.taraf] : '';
  const rakip = (typeof k.rakip === 'string' ? k.rakip : k.rakip?.ad) || digerTaraf || a.adlar[1]; // sunucudaki bot maçında taraf yazmaz, oyuncu ilk addır
  const tur = a.tur === 'kupa' && KUPA_TUR[a.kupa_tur] ? `${T(...TUR.kupa)} (${T(...KUPA_TUR[a.kupa_tur])})` : cevir(T, TUR, a.tur);
  const mod = [arkadas && 'TennisNerd', cevir(T, SPOR, a.spor), tur].filter(Boolean).join(' · ');
  const setS = a.setler.reduce((t, g) => { t[g[0] > g[1] ? 0 : 1]++; return t; }, [0, 0]);
  const durum = k.bildirim || k.tur === 'mac' ? cevir(T, BILDIRIM, k.sunucu || k.durum) : '';
  const bilgi = [cevir(T, BICIM, a.bicim), sureYazi(a.sure_ms) && `${T('Süre', 'Duration')} ${sureYazi(a.sure_ms)}`,
    `${T('En uzun ralli', 'Longest rally')}: ${sayi(a.ralli)} ${T('vuruş', 'shots')}`, durum].filter(Boolean).join(' · ');
  const baslar = `<tr><td></td><th scope="col">${esc(a.adlar[0])}</th><th scope="col">${esc(a.adlar[1])}</th></tr>`;
  const hucre = (x, y) => `<td${x > y ? ' class="cok"' : ''}>${sayi(x)}</td><td${y > x ? ' class="cok"' : ''}>${sayi(y)}</td>`;
  const skorlar = `<table class="tn-mac-tablo"><caption>${T('Skor', 'Score')}</caption><thead>${baslar}</thead><tbody>
    <tr><th scope="row">${T('Set', 'Sets')}</th>${hucre(...setS)}</tr>
    ${a.setler.map((g, i) => `<tr><th scope="row">${T(`${i + 1}. set`, `Set ${i + 1}`)} · ${birim(a, T)}</th>${hucre(...g)}</tr>`).join('')}</tbody></table>`;
  const sayilar = `<table class="tn-mac-tablo"><caption>${T('Maç sayıları', 'Match stats')}</caption><thead>${baslar}</thead><tbody>
    ${SATIRLAR.filter(([id]) => id !== 'cift' || a.spor === 'tenis').map(([id, tr, en]) => `<tr><th scope="row">${T(tr, en)}</th>${hucre(a.taraflar[0][id], a.taraflar[1][id])}</tr>`).join('')}</tbody></table>`;
  return `<details class="tn-mac"><summary><span class="tn-mac-ozet"><b>${a.tur === 'iki' ? T('Oyuncular', 'Players') : T('Rakip', 'Opponent')}: ${esc(a.tur === 'iki' ? a.adlar.join(' / ') : rakip)}</b>
      <span>${T('Kazanan', 'Winner')}: ${esc(a.adlar[a.kazanan])} · ${esc(a.setler.map(g => `${g[0]}–${g[1]}`).join(' '))}</span><small>${tarih}${tarih ? ' · ' : ''}${esc(mod)}</small></span></summary>
    <div class="tn-mac-detay"><p>${esc(bilgi)}</p>${skorlar}${sayilar}</div></details>`;
}

let stil;
function stilYukle() {
  if (stil) return;
  stil = document.createElement('link');
  stil.rel = 'stylesheet';
  stil.href = new URL('../css/gecmis.css?v=23', import.meta.url).href;
  stil.onerror = () => { stil.remove(); stil = null; };
  document.head.append(stil);
}

export const macGorunumu = {
  baslik: ['Maç geçmişi', 'Match history'],
  bos: ['Burada henüz kayıtlı maç yok.', 'No saved matches here yet.'],
  macMi: ({ ayrinti: a }) => !!a && Object.hasOwn(SPOR, a.spor) && Object.hasOwn(TUR, a.tur)
    && Array.isArray(a.adlar) && a.adlar.length === 2 && [0, 1].includes(a.kazanan)
    && Array.isArray(a.setler) && a.setler.length > 0 && a.setler.every(cift)
    && Array.isArray(a.taraflar) && a.taraflar.length === 2 && a.taraflar.every(t => t && typeof t === 'object'),
  satir,
  stilYukle,
};
