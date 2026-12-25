// Oyuncunun kaydı yalnızca bu tarayıcıda durur (localStorage, "candynerd-1"). WordNerd ve ChessNerd kayıtlarına dokunmaz; yalnızca dil ve adı oradan okur.
const ANAHTAR = 'candynerd-1';
export const oku = a => { try { return JSON.parse(localStorage.getItem(a)); } catch { return null; } };
const ILK = () => ({ ad: '', dil: '', bolum: {}, acik: 1, alet: { kasik: 3, masa: 3, cirpici: 2 }, kayip: {}, gun: {}, telas: { en: 0, say: 0 }, goren: {}, basarim: {}, ist: { oyun: 0, kazanilan: 0, seker: 0, puan: 0, zincir: 0, ozel: {}, birlesim: 0, sure: 0, ikram: 0, topla: {} }, ayar: { ses: true, sakin: false, ipucu: true, bayram: false, gezin: true } });
const birlestir = (a, b) => { for (const k in b || {}) a[k] = a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && b[k] && typeof b[k] === 'object' ? birlestir(a[k], b[k]) : b[k]; return a; };
export const D = birlestir(ILK(), oku(ANAHTAR));
let s = 0; const yaz = () => { s = 0; try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch { /* kayıt kapalıysa oyun yine oynanır */ } };
export const sakla = () => { if (!s) s = setTimeout(yaz, 120); };
addEventListener('pagehide', () => { if (s) { clearTimeout(s); yaz(); } });
export const hepsiniSil = () => { clearTimeout(s); s = -1; try { localStorage.removeItem(ANAHTAR); } catch { /* yok */ } };
export const toplamYildiz = () => Object.values(D.bolum).reduce((a, b) => a + b.y, 0);
export const katYildiz = k => { let t = 0; for (let n = k * 20 - 19; n <= k * 20; n++) t += D.bolum[n]?.y || 0; return t; };
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunSeri = () => { let i = D.gun[bugun()] ? 0 : -1, n = 0; while (D.gun[bugun(i)]) { n++; i--; } return n; };
