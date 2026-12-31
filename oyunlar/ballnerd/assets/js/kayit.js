import { kayitKur } from '../../../ortak/js/bulut.js?v=34';
import { MEKAN, ISTAKA, TAKIM } from './mekan.js?v=24';
import { ILK_KARAKTER, karakterDuzelt } from './karakter.js?v=24';
const ANAHTAR = 'ballnerd-1';
/** rakip: { '8-3': { g: galibiyet, m: mağlubiyet } }   okul: { atisId: { y: yıldız 1-3, d: deneme } }   gun: { '2026-12-25': { v: vuruş, iz } }   mac: yarım kalan maç */
const ILK = () => ({ ad: '', dil: '', secim: { masa: 'kahve', ista: 'akca', takim: 'klasik' }, karakter: ILK_KARAKTER(), acik: {}, rakip: {}, okul: {}, gun: {}, dakika: { p: 0, n: 0 }, cikartma: {}, gordu: {}, mac: null, ikiSira: 0, gunYari: null, ist: { mac: 0, galip: 0, seri: 0, enSeri: 0, sokus: 0, vurus: 0, faul: 0, enSokus: 0, paylas: 0 }, ayar: { ses: true, sakin: false, yardim: 2, bakis: 'vurus', canli: true, bayram: false, gezin: true } });
const nesne = x => x !== null && typeof x === 'object' && !Array.isArray(x), say = Number.isFinite;
const izMi = l => Array.isArray(l) && l.every(v => v === 'f' || Array.isArray(v));
const toplarMi = l => Array.isArray(l) && l.every(t => Array.isArray(t) && t.length === 4 && t.every(say)) && l.some(t => t[0] === 0);
// Eski sürüm bilgisayara karşı maçta adları null yazardı; sayfa-mac.js onları kendisi bulur.
const macMi = m => nesne(m) && (m.r === 0 || Number.isInteger(m.r) && m.r >= 1 && m.r <= 10) && (m.ad === null || Array.isArray(m.ad)) && nesne(m.d) && (m.d.oyun === 8 || m.d.oyun === 9) && (m.d.sira === 0 || m.d.sira === 1)
  && Array.isArray(m.d.grup) && Array.isArray(m.d.vuruslar) && Array.isArray(m.d.ist) && m.d.ist.length === 2 && m.d.ist.every(nesne) && toplarMi(m.l);
/** Elle bozulmuş ya da yarım yazılmış kayıt sayfayı açılmaz bırakmasın: tanınmayan parça varsayılana döner */
function duzelt(d) {
  const ilk = ILK();
  if (typeof d.ad !== 'string') d.ad = '';
  for (const [k, liste] of [['masa', MEKAN], ['ista', ISTAKA], ['takim', TAKIM]]) if (!Object.hasOwn(liste, d.secim[k])) d.secim[k] = ilk.secim[k];
  d.karakter = karakterDuzelt(d.karakter);
  if (d.mac !== null && !macMi(d.mac)) d.mac = null;
  if (d.gunYari !== null && !(nesne(d.gunYari) && typeof d.gunYari.g === 'string' && izMi(d.gunYari.iz) && toplarMi(d.gunYari.l) && say(d.gunYari.ceza))) d.gunYari = null;
  for (const [g, k] of Object.entries(d.gun)) if (!(nesne(k) && say(k.v) && izMi(k.iz))) delete d.gun[g];
  for (const ad of ['okul', 'rakip']) for (const [k, v] of Object.entries(d[ad])) if (!nesne(v)) delete d[ad][k];
  d.ikiSira = d.ikiSira === 1 ? 1 : 0;
}
export const { D, sakla, hepsiniSil, silmeNotu, bulutBagla } = kayitKur(ANAHTAR, ILK, duzelt);
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunSeri = () => { let i = D.gun[bugun()] ? 0 : -1, n = 0; while (D.gun[bugun(i)]) { n++; i--; } return n; };
export const yendi = (oyun, s) => (D.rakip[oyun + '-' + s]?.g || 0) > 0, yendiMi = s => yendi(8, s) || yendi(9, s);
export const okulYildiz = () => Object.values(D.okul).reduce((a, k) => a + (k.y || 0), 0);
