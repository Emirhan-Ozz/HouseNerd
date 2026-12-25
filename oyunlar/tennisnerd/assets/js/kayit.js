// Oyuncunun kaydı yalnızca bu tarayıcıda durur (localStorage, "tennisnerd-1"). Öteki Nerd sitelerinin kayıtlarına dokunmaz.
const ANAHTAR = 'tennisnerd-1';
const oku = a => { try { return JSON.parse(localStorage.getItem(a)); } catch { return null; } };
/** tur: { tenis: { rakipId: yıldız bitleri 1|2|4 }, masa: {…} } · gun: { '2026-12-25': { v: puan, d: deneme } } · kupa: süren turnuva · rekor: { çalışma: puan } */
const ILK = () => ({ ad: '', dil: '', spor: 'tenis', top: 60, bicim: 'hizli', secim: { raket: 'mahalle', kilik: 'beyaz', sapka: '', sol: false }, acik: { mahalle: 1, beyaz: 1 }, tur: { tenis: {}, masa: {} }, gun: {}, rekor: {}, kupa: null, kupalar: { tenis: 0, masa: 0 }, cikartma: {}, gordu: {}, ist: { mac: 0, galip: 0, seri: 0, enSeri: 0, sayi: 0, as: 0, mukemmel: 0, super: 0, enHiz: { tenis: 0, masa: 0 }, enRalli: { tenis: 0, masa: 0 }, arkadas: 0, dalis: 0 }, ayar: { ses: true, muzik: true, hakem: true, titre: true, sakin: false, yardim: 2, hiz: 1, kosu: true, tekrar: true, kalite: 'oto', bayram: false, gezin: true } });
const birlestir = (a, b) => { for (const k in b || {}) a[k] = a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && b[k] && typeof b[k] === 'object' ? birlestir(a[k], b[k]) : b[k]; return a; };
export const D = birlestir(ILK(), oku(ANAHTAR));
let s = 0; const yaz = () => { s = 0; try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch { /* kayıt kapalıysa oyun yine oynanır */ } };
export const sakla = () => { if (!s) s = setTimeout(yaz, 120); };
if (typeof addEventListener === 'function') addEventListener('pagehide', () => { if (s > 0) { clearTimeout(s); yaz(); } });
export const hepsiniSil = () => { clearTimeout(s); s = -1; try { localStorage.removeItem(ANAHTAR); } catch { /* yok */ } };
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunSeri = () => { let i = D.gun[bugun()] ? 0 : -1, n = 0; while (D.gun[bugun(i)]) { n++; i--; } return n; };
export const yildizSay = b => ((b || 0) & 1) + ((b >> 1) & 1) + ((b >> 2) & 1), turYildiz = o => Object.values(D.tur[o]).reduce((a, b) => a + yildizSay(b), 0);
/** Turda sıradaki rakibin numarası (hepsi yenildiyse 14) */
export const turSira = (o, l) => { const i = l.findIndex(r => !(D.tur[o][r.id] & 1)); return i < 0 ? l.length : i; };
