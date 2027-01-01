import { TAKIM } from './mekan.js?v=24';

const TUR = { bot: ['Bilgisayara karşı', 'Against the computer'], ikili: ['Aynı ekranda', 'Same screen'], canli: ['Canlı', 'Live'] };
const NEDEN = { sekiz: ['8 numarayla bitti', 'Finished on the 8 ball'], dokuz: ['9 numarayla bitti', 'Finished on the 9 ball'],
  erken: ['8 numara erken girdi', '8 ball potted early'], sekizfaul: ['8 numara faulle girdi', 'Foul on the 8 ball'], terk: ['Terk', 'Resignation'] };
const BILDIRIM = { bekliyor: ['İki tarafın bildirimi bekleniyor', 'Waiting for both reports'], onayli: ['İki taraf onayladı', 'Confirmed by both players'],
  anlasmazlik: ['Bildirimler uyuşmadı', 'Reports disagree'], tek_tarafli: ['Tek taraf bildirdi', 'Reported by one player'], ret: ['Bildirim reddedildi', 'Report rejected'] };
const cevir = (T, l, id) => Object.hasOwn(l, id) ? T(...l[id]) : '';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const sayi = n => Number.isSafeInteger(n) && n >= 0 ? n : '–';

function sureYazi(a, T) {
  if (!Number.isFinite(a.sure_ms)) return '';
  const sn = Math.floor(a.sure_ms / 1000);
  const sure = `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`;
  return a.eksik_sure ? T(`${sure} (devamdan itibaren)`, `${sure} (since resuming)`) : sure;
}

const numaralar = l => Array.isArray(l) ? l.filter(n => Number.isInteger(n) && n >= 1 && n <= 15) : [];

function topDizisi(l, T) {
  if (!l.length) return `<span>${T('Yok', 'None')}</span>`;
  return `<span class="mac-gecmis-toplar">${l.map(n => {
    const renk = TAKIM.klasik.renk[n > 8 ? n - 9 : n - 1];
    return `<span class="mac-gecmis-top${n > 8 ? ' cizgili' : ''}" style="--top-renk:${renk}" role="img"
      aria-label="${T(`${n} numaralı top`, `Ball ${n}`)}"><span aria-hidden="true">${n}</span></span>`;
  }).join('')}</span>`;
}

function satir(k, T, { arkadas = false } = {}) {
  const a = k.ayrinti;
  const zaman = new Date(k.t), tarih = Number.isFinite(+zaman) ? `<time datetime="${zaman.toISOString()}">
    ${zaman.toLocaleString(T('tr-TR', 'en-GB'), { dateStyle: 'medium', timeStyle: 'short' })}</time>` : '';
  const digerTaraf = [1, 2].includes(k.taraf) ? a.adlar[2 - k.taraf] : '';
  const rakip = (typeof k.rakip === 'string' ? k.rakip : k.rakip?.ad) || (a.tur === 'bot' ? a.adlar[1] : digerTaraf) || a.adlar.join(' / ');
  const rakipEtiket = a.tur === 'ikili' ? T('Oyuncular', 'Players') : T('Rakip', 'Opponent');
  const mod = [arkadas && '8BallNerd', T(`${a.oyun} Top`, `${a.oyun}-Ball`), cevir(T, TUR, a.tur)].filter(Boolean).join(' · ');
  const durum = k.bildirim || k.tur === 'mac' ? cevir(T, BILDIRIM, k.sunucu || k.durum) : '';
  const bitis = [cevir(T, NEDEN, a.neden), sureYazi(a, T), durum].filter(Boolean).join(' · ');
  const taraflar = a.taraflar.map((s, i) => {
    const cepler = numaralar(s.cepler), toplar = numaralar(s.toplar);
    const vurus = sayi(s.vurus), faul = sayi(s.faul), sokus = sayi(s.sokus);
    const sayilar = [T(`${vurus} vuruş`, `${vurus} ${vurus === 1 ? 'shot' : 'shots'}`),
      T(`${faul} faul`, `${faul} ${faul === 1 ? 'foul' : 'fouls'}`)];
    if (sokus !== '–') sayilar.push(T(`sayılan ${sokus} top`, `${sokus} credited ${sokus === 1 ? 'ball' : 'balls'}`));
    return `<div class="mac-gecmis-taraf"><b>${esc(a.adlar[i])}</b><p>${sayilar.join(' · ')}</p>
      <p>${T('Cebe giren toplar', 'Balls potted')}</p>${topDizisi(cepler, T)}
      ${toplar.join() === cepler.join() ? '' : `<p>${T('Sayılan toplar', 'Credited balls')}</p>${topDizisi(toplar, T)}`}
      ${s.eski_vurus ? `<p>${T('Önceki kayıtta topların sırası yok.', 'The older save has no ball order.')}</p>` : ''}</div>`;
  }).join('');
  return `<details class="mac-gecmis-satir"><summary><span class="mac-gecmis-ozet"><b>${rakipEtiket}: ${esc(rakip)}</b>
      <span>${T('Kazanan', 'Winner')}: ${esc(a.adlar[a.kazanan])}</span><small>${tarih}${tarih ? ' · ' : ''}${esc(mod)}</small></span></summary>
    <div class="mac-gecmis-detay">${bitis ? `<p>${esc(bitis)}</p>` : ''}<div class="mac-gecmis-taraflar">${taraflar}</div></div></details>`;
}

let stil;
function stilYukle() {
  if (stil) return;
  stil = document.createElement('link');
  stil.rel = 'stylesheet';
  stil.href = new URL('../css/gecmis.css?v=24', import.meta.url).href;
  stil.onerror = () => { stil.remove(); stil = null; };
  document.head.append(stil);
}

export const macGorunumu = {
  baslik: ['Maç geçmişi', 'Match history'],
  bos: ['Burada henüz kayıtlı maç yok.', 'No saved matches here yet.'],
  macMi: ({ ayrinti: a }) => Array.isArray(a?.adlar) && a.adlar.length === 2 && [0, 1].includes(a.kazanan)
    && Array.isArray(a.taraflar) && a.taraflar.length === 2 && a.taraflar.every(s => s && typeof s === 'object'),
  satir,
  stilYukle,
};
