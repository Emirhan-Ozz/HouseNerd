import { kayitKur } from '../../../ortak/js/bulut.js?v=35';
const ANAHTAR = 'noworrynerd-1';
/** rekor: { oyunId: { p: en iyi puan, m: madalya 0-3, n: kaç kez oynandı } }   gun: { '2026-12-25': { oyunId: { p, y } } }   kalici: sonsuz oyunların ilerlemesi   ara: o oyunlarda sıralamaya en son gönderilen değer. cikartma: kazanılma zamanı veya yönetim kilidi için false. */
const ILK = () => ({ ad: '', dil: '', rekor: {}, gun: {}, kalici: {}, ara: {}, cikartma: {}, gordu: {}, ist: { oyun: 0, sure: 0, sec: 0, paylas: 0 }, ayar: { ses: true, sakin: false, bayram: false, gezin: true } });
export const { D, sakla, hepsiniSil, silmeNotu, bulutBagla } = kayitKur(ANAHTAR, ILK, d => { for (const [g, v] of Object.entries(d.gun)) if (!v || typeof v !== 'object') delete d.gun[g]; });
export const madalya = id => D.rekor[id]?.m || 0;
export const toplamMadalya = () => Object.values(D.rekor).reduce((a, r) => a + (r.m || 0), 0);
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunBitti = g => Object.keys(D.gun[g] || {}).length >= 3;
export const gunSeri = () => { let i = gunBitti(bugun()) ? 0 : -1, n = 0; while (gunBitti(bugun(i))) { n++; i--; } return n; };
