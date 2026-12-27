import { kayitKur } from '../../../ortak/js/bulut.js?v=17';
const ANAHTAR = 'ballnerd-1';
/** rakip: { '8-3': { g: galibiyet, m: mağlubiyet } }   okul: { atisId: { y: yıldız 1-3, d: deneme } }   gun: { '2026-12-25': { v: vuruş, iz } }   mac: yarım kalan maç */
const ILK = () => ({ ad: '', dil: '', secim: { masa: 'kahve', ista: 'akca', takim: 'klasik' }, rakip: {}, okul: {}, gun: {}, dakika: { p: 0, n: 0 }, cikartma: {}, gordu: {}, mac: null, ist: { mac: 0, galip: 0, seri: 0, enSeri: 0, sokus: 0, vurus: 0, faul: 0, enSokus: 0, paylas: 0 }, ayar: { ses: true, sakin: false, yardim: 2, bakis: 'vurus', canli: true, bayram: false, gezin: true } });
export const { D, sakla, hepsiniSil, silmeNotu, bulutBagla } = kayitKur(ANAHTAR, ILK);
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunSeri = () => { let i = D.gun[bugun()] ? 0 : -1, n = 0; while (D.gun[bugun(i)]) { n++; i--; } return n; };
export const yendi = (oyun, s) => (D.rakip[oyun + '-' + s]?.g || 0) > 0, yendiMi = s => yendi(8, s) || yendi(9, s);
export const okulYildiz = () => Object.values(D.okul).reduce((a, k) => a + (k.y || 0), 0);
