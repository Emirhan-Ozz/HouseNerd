import { T } from './dil.js?v=14';
import { esc } from './parca.js?v=14';
import { sahipKim } from './mac-gecmisi.js?v=14';
import { gecmis } from '../../../ortak/js/sonuc.js?v=22';

const TUR = { bot: ['Bilgisayara karşı', 'Against the computer'], ikili: ['Aynı ekranda', 'Same screen'], canli: ['Canlı', 'Live'] };
const NEDEN = { sekiz: ['8 numarayla bitti', 'Finished on the 8 ball'], dokuz: ['9 numarayla bitti', 'Finished on the 9 ball'],
  erken: ['8 numara erken girdi', '8 ball potted early'], sekizfaul: ['8 numara faulle girdi', 'Foul on the 8 ball'], terk: ['Terk', 'Resignation'] };
const BILDIRIM = { bekliyor: ['İki tarafın bildirimi bekleniyor', 'Waiting for both reports'], onayli: ['İki taraf onayladı', 'Confirmed by both players'],
  anlasmazlik: ['Bildirimler uyuşmadı', 'Reports disagree'], tek_tarafli: ['Tek taraf bildirdi', 'Reported by one player'], ret: ['Bildirim reddedildi', 'Report rejected'] };
const cevir = (l, id) => Object.hasOwn(l, id) ? T(...l[id]) : '';
const oyunAdi = n => T(`${n} Top`, `${n}-Ball`);
const kazananYazi = a => {
  const ad = a.adlar?.[a.kazanan];
  return ad ? T(`${ad} kazandı`, `${ad} won`) : '';
};
const sureYazi = a => {
  if (!Number.isFinite(a.sure_ms)) return '';
  const sn = Math.floor(a.sure_ms / 1000);
  const sure = `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`;
  return a.eksik_sure ? T(`${sure} (devamdan itibaren)`, `${sure} (since resuming)`) : sure;
};

function macSatiri(k) {
  const a = k.ayrinti;
  const tarih = new Date(k.t).toLocaleString(T('tr-TR', 'en-GB'), { dateStyle: 'medium', timeStyle: 'short' });
  const ozet = [oyunAdi(a.oyun), cevir(TUR, a.tur), tarih].join(' · ');
  const ayrinti = [cevir(NEDEN, a.neden), sureYazi(a), k.bildirim && cevir(BILDIRIM, k.sunucu || k.durum)].filter(Boolean).join(' · ');
  const taraflar = a.taraflar.map((s, i) => {
    const cepler = s.cepler.join(', ') || '–', toplar = s.toplar.join(', ') || '–';
    const sayilar = T(`${s.vurus} vuruş · ${s.faul} faul · sayılan ${s.sokus} top`, `${s.vurus} shots · ${s.faul} fouls · ${s.sokus} credited balls`);
    return `<div><b>${esc(a.adlar[i])}</b><p>${sayilar}</p>
      <p>${T('Cebe giren toplar', 'Balls potted')} · ${esc(cepler)}</p>${toplar === cepler ? '' : `<p>${T('Sayılan toplar', 'Credited balls')} · ${esc(toplar)}</p>`}
      ${s.eski_vurus ? `<p>${T('Önceki kayıtta topların sırası yok.', 'The older save has no ball order.')}</p>` : ''}</div>`;
  }).join('');
  return `<details class="mac-gecmis-satir"><summary><b>${esc(kazananYazi(a))}</b> <small>${esc(ozet)}</small></summary>
    <p>${esc(ayrinti)}</p><div class="mac-gecmis-taraflar">${taraflar}</div></details>`;
}

export default async (ic, k) => {
  if (k.sayfa === 'profil') {
    const { default: ac } = await import('../../../ortak/js/profil.js?v=22');
    const modlar = [8, 9].flatMap(n => [{ id: String(n), ad: [n + ' Top', n + '-Ball'] },
      { id: `canli-${n}`, ad: [`Canlı ${n} Top`, `Live ${n}-Ball`] }]);
    const yaz = ({ ayrinti: a }) => ({ deger: '', ek: [kazananYazi(a), cevir(NEDEN, a.neden), sureYazi(a)] });
    if (ic.isConnected) return ac(ic, { ...k, oyun: 'ballnerd', T, modlar, yaz, siralama: false });
    return;
  }
  const baslik = T('Maç geçmişi', 'Match history'), sahip = sahipKim();
  k.baslik(baslik);
  const listeler = await Promise.all((sahip ? [sahip, null] : [null]).map(sahip => gecmis('ballnerd', { sahip })));
  if (!ic.isConnected) return;
  const liste = listeler.flat().filter(k => Array.isArray(k.ayrinti?.taraflar)).sort((a, b) => b.t - a.t);
  ic.innerHTML = `<section class="levha dar mac-gecmis"><h1>${baslik}</h1>${liste.length ? liste.map(macSatiri).join('')
    : `<p>${T('Burada henüz kayıtlı maç yok.', 'No saved matches here yet.')}</p>`}</section>`;
};
