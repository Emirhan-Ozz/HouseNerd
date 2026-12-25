// Oyuncunun kaydı yalnızca bu tarayıcıda durur (localStorage, "ballnerd-1"). Öteki Nerd sitelerinin kayıtlarına dokunmaz.
const ANAHTAR = 'ballnerd-1';
const oku = a => { try { return JSON.parse(localStorage.getItem(a)); } catch { return null; } };
/** rakip: { '8-3': { g: galibiyet, m: mağlubiyet } }   okul: { atisId: { y: yıldız 1-3, d: deneme } }   gun: { '2026-12-25': { v: vuruş, iz } }   mac: yarım kalan maç */
const ILK = () => ({ ad: '', dil: '', secim: { masa: 'kahve', ista: 'akca', takim: 'klasik' }, rakip: {}, okul: {}, gun: {}, dakika: { p: 0, n: 0 }, cikartma: {}, gordu: {}, mac: null, ist: { mac: 0, galip: 0, seri: 0, enSeri: 0, sokus: 0, vurus: 0, faul: 0, enSokus: 0, paylas: 0 }, ayar: { ses: true, sakin: false, yardim: 2, bakis: 'vurus', canli: true, bayram: false, gezin: true } });
const birlestir = (a, b) => { for (const k in b || {}) a[k] = a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && b[k] && typeof b[k] === 'object' ? birlestir(a[k], b[k]) : b[k]; return a; };
export const D = birlestir(ILK(), oku(ANAHTAR));
let s = 0; const yaz = () => { s = 0; try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch { /* kayıt kapalıysa oyun yine oynanır */ } };
export const sakla = () => { if (!s) s = setTimeout(yaz, 120); };
if (typeof addEventListener === 'function') addEventListener('pagehide', () => { if (s > 0) { clearTimeout(s); yaz(); } });
export const hepsiniSil = () => { clearTimeout(s); s = -1; try { localStorage.removeItem(ANAHTAR); } catch { /* yok */ } };
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunSeri = () => { let i = D.gun[bugun()] ? 0 : -1, n = 0; while (D.gun[bugun(i)]) { n++; i--; } return n; };
export const yendi = (oyun, s) => (D.rakip[oyun + '-' + s]?.g || 0) > 0, yendiMi = s => yendi(8, s) || yendi(9, s);
export const okulYildiz = () => Object.values(D.okul).reduce((a, k) => a + (k.y || 0), 0);
