// Oyuncunun kaydı yalnızca bu tarayıcıda durur (localStorage, "runnerd-1"). Öteki Nerd oyunlarının kayıtlarına dokunmaz.
const ANAHTAR = 'runnerd-1';
const oku = a => { try { return JSON.parse(localStorage.getItem(a)); } catch { return null; } };
/** gorev: { set, il: ilerleme, ok }   gun: { '2026-12-25': { n: deneme, p: puan, m: metre } }   kademe: güçlerin yükseltmesi 0-4 */
const ILK = () => ({ ad: '', dil: '', simit: 0, rekor: 0, uzak: 0, gorev: { set: 0, il: [0, 0, 0], ok: [0, 0, 0] }, harf: 0, kademe: { miknatis: 0, zipzip: 0, cift: 0, baret: 0, marti: 0 }, giy: 'kosucu', kiyafet: { kosucu: 1 }, gun: {}, cikartma: {}, ogrendi: false, ist: { kosu: 0, metre: 0, simit: 0, zipla: 0, kay: 0, kilpayi: 0, guc: 0, ucus: 0, kelime: 0, carpti: 0, yakalandi: 0, ceza: 0, paylas: 0, meydan: 0 }, ayar: { ses: true, muzik: true, sakin: false } });
const birlestir = (a, b) => { for (const k in b || {}) a[k] = a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && b[k] && typeof b[k] === 'object' ? birlestir(a[k], b[k]) : b[k]; return a; };
export const D = birlestir(ILK(), oku(ANAHTAR));
let s = 0; const yaz = () => { s = 0; try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch { /* kayıt kapalıysa oyun yine oynanır */ } };
export const sakla = () => { if (!s) s = setTimeout(yaz, 120); };
if (typeof addEventListener === 'function') addEventListener('pagehide', () => { if (s > 0) { clearTimeout(s); yaz(); } });
export const hepsiniSil = () => { clearTimeout(s); s = -1; try { localStorage.removeItem(ANAHTAR); } catch { /* yok */ } };
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunSeri = () => { let i = D.gun[bugun()] ? 0 : -1, n = 0; while (D.gun[bugun(i)]) { n++; i--; } return n; };
export const HAK = 3, hak = () => HAK - (D.gun[bugun()]?.n || 0);
/** Biten her görev üçlüsü çarpanı bir artırır */
export const AZAMI = 30, carpan = () => Math.min(AZAMI, 1 + D.gorev.set);
