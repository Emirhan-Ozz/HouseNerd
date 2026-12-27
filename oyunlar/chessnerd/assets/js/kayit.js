// Tarayıcıda saklananlar: ayarlar, oyunlar, bulmaca sonuçları, başarımlar. Hesap ve sunucu yok; veri bu tarayıcıdan çıkmaz.
// index.html'in başındaki küçük betik de aynı kaydı okur (tema ve dil, sayfa çizilmeden önce).
const AD = 'chessnerd-1';
const BOS = {
  ad: '', kiyafet: '', dil: '', tema: '', bayramAtla: '',
  ayar: { ses: true, tahta: 'tema', takim: 'canli', uc: false, nokta: true, koor: true, onsoz: true, hareket: true, nerdy: true, koc: true, bayram: false, gezin: true, renkkoru: null },
  son: { seviye: 2, sure: '10+0', renk: 'r' },
  oyunlar: [], bulmaca: { puan: 800, rd: 200, cozulen: 0, yanlis: 0, gorulen: [], hatali: [], gecmis: [] },
  gunluk: {}, firtina: { en: 0, son: [] }, seri: { en: 0 }, koor: { en: 0 }, ders: {}, basarim: {}, yenilen: {}, canli: {}, girisler: 0,
};
const kopya = o => JSON.parse(JSON.stringify(o));
const birlestir = (b, v) => { for (const k in v) b[k] = b[k] && v[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && !Array.isArray(v[k]) ? birlestir(b[k], v[k]) : v[k]; return b; };
export const oku = ad => { try { return JSON.parse(localStorage.getItem(ad)); } catch { return null; } };
export const D = birlestir(kopya(BOS), oku(AD) || {});
// Aynı adreste WordNerd'e girilmişse oradaki adı öner (yalnızca ad okunur)
if (!D.ad) D.ad = String(oku('wn_me')?.username || '').slice(0, 20);

let bekle = 0;
const yaz = () => { bekle = 0; try { localStorage.setItem(AD, JSON.stringify(D)); } catch { D.oyunlar.length = Math.min(D.oyunlar.length, 40); try { localStorage.setItem(AD, JSON.stringify(D)); } catch { /* yer yok: oyun kayıtsız sürer */ } } };
export function sakla() { if (!bekle) bekle = setTimeout(yaz, 60); }
addEventListener('pagehide', () => { if (bekle) { clearTimeout(bekle); yaz(); } });
export function hepsiniSil() { clearTimeout(bekle); bekle = 1; localStorage.removeItem(AD); }

/** Türkiye saatiyle bugünün numarası; 1 = 25 Aralık 2026 */
export const gunNo = (t = Date.now()) => Math.floor((t + 3 * 3600e3) / 864e5) - Math.floor(Date.UTC(2026, 11, 25) / 864e5) + 1;
export const gunTarihi = no => new Date(Date.UTC(2026, 11, 24 + no));
/** Yarına kalan süre, ms */
export const yarina = () => 864e5 - (Date.now() + 3 * 3600e3) % 864e5;

export const oyunEkle = o => { D.oyunlar = [o, ...D.oyunlar.filter(x => x.id !== o.id)].slice(0, 200); sakla(); };
export const oyunBul = id => D.oyunlar.find(o => o.id === id);
export const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function gunlukSeri(bugun = gunNo()) { const oldu = n => D.gunluk[n]?.bitti && !D.gunluk[n]?.kaldi; let n = oldu(bugun) ? bugun : bugun - 1, s = 0; while (oldu(n)) { s++; n--; } return s; }
