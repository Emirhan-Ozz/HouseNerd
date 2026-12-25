// Oyuncunun kaydı yalnızca bu tarayıcıda durur (localStorage, "noworrynerd-1"). Öteki Nerd sitelerinin kayıtlarına dokunmaz.
const ANAHTAR = 'noworrynerd-1';
const oku = a => { try { return JSON.parse(localStorage.getItem(a)); } catch { return null; } };
/** rekor: { oyunId: { p: en iyi puan, m: madalya 0-3, n: kaç kez oynandı } }   gun: { '2026-12-25': { oyunId: { p, y } } }   kalici: sonsuz oyunların ilerlemesi */
const ILK = () => ({ ad: '', dil: '', rekor: {}, gun: {}, kalici: {}, cikartma: {}, gordu: {}, ist: { oyun: 0, sure: 0, sec: 0, paylas: 0 }, ayar: { ses: true, sakin: false, bayram: false, gezin: true } });
const birlestir = (a, b) => { for (const k in b || {}) a[k] = a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && b[k] && typeof b[k] === 'object' ? birlestir(a[k], b[k]) : b[k]; return a; };
export const D = birlestir(ILK(), oku(ANAHTAR));
let s = 0; const yaz = () => { s = 0; try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch { /* kayıt kapalıysa oyun yine oynanır */ } };
export const sakla = () => { if (!s) s = setTimeout(yaz, 120); };
addEventListener('pagehide', () => { if (s > 0) { clearTimeout(s); yaz(); } });
export const hepsiniSil = () => { clearTimeout(s); s = -1; try { localStorage.removeItem(ANAHTAR); } catch { /* yok */ } };
export const madalya = id => D.rekor[id]?.m || 0;
export const toplamMadalya = () => Object.values(D.rekor).reduce((a, r) => a + (r.m || 0), 0);
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunBitti = g => Object.keys(D.gun[g] || {}).length >= 3;
export const gunSeri = () => { let i = gunBitti(bugun()) ? 0 : -1, n = 0; while (gunBitti(bugun(i))) { n++; i--; } return n; };
