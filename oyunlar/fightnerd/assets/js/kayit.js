// Oyuncunun kaydı yalnızca bu tarayıcıda durur (localStorage, "fightnerd-1"). Öteki Nerd sitelerinin kayıtlarına dokunmaz.
import { MASA, MASALAR } from './masa.js?v=3'; import { SILAH, SILAHLAR } from './silahlar.js?v=3'; import { KUTUK } from './dusmanlar.js?v=3';
const ANAHTAR = 'fightnerd-1';
const oku = a => { try { return JSON.parse(localStorage.getItem(a)); } catch { return null; } };
/** masa: { can: 2 } · olen: { yazim: 14 } yenilen düşmanlar · dost: { word: 3 } konuklardan alınan güçler · skor: en iyi on koşu [{ n, p, s, k, w, t }] · gun: { '2026-12-25': { n, p, d } } · yarim: yarım kalan koşu */
const ILK = () => ({ dil: '', silah: 'kalem', silahlar: { kalem: 1 }, ayrac: '', murekkep: 0, masa: {}, olen: {}, olum: {}, dost: {}, guc: {}, skor: [], gun: {}, rozet: {}, gordu: {}, yarim: null,
  ist: { kosu: 0, dalga: 0, enDalga: 0, enPuan: 0, olu: 0, patron: 0, sure: 0, murekkep: 0, kelime: 0, kritik: 0, kusursuz: 0, kapak: 0, atil: 0, gecis: 0, enVurus: 0, gunluk: 0, paylas: 0, alis: 0, seri: 0 }, ayar: { ses: true, muzik: true, titre: true, sarsinti: true, sayilar: true, yardim: false, sakin: false, kalite: 'oto' }, oto: null });
const birlestir = (a, b) => { for (const k in b || {}) a[k] = a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && b[k] && typeof b[k] === 'object' ? birlestir(a[k], b[k]) : b[k]; return a; };
export const D = birlestir(ILK(), oku(ANAHTAR));
let s = 0; const yaz = () => { s = 0; try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch { /* kayıt kapalıysa oyun yine oynanır */ } };
export const sakla = () => { if (!s) s = setTimeout(yaz, 120); };
if (typeof addEventListener === 'function') addEventListener('pagehide', () => { if (s > 0) { clearTimeout(s); yaz(); } });
export const hepsiniSil = () => { clearTimeout(s); s = -1; try { localStorage.removeItem(ANAHTAR); } catch { /* yok */ } };
/** Günler Türkiye saatine göre değişir */
export const bugun = (kay = 0) => new Date(Date.now() + 108e5 + kay * 864e5).toISOString().slice(0, 10);
export const gunSeri = () => { let i = D.gun[bugun()]?.n ? 0 : -1, n = 0; while (D.gun[bugun(i)]?.n) { n++; i--; } return n; };

/* ---------- çalışma masası ---------- */
export const basamak = k => D.masa[k] || 0;
/** Sıradaki basamağın fiyatı; bittiyse null */
export const fiyat = k => MASA[k].u[basamak(k)] ?? null;
export function masaAl(k) { const f = fiyat(k); if (f == null || D.murekkep < f) return false; D.murekkep -= f; D.masa[k] = basamak(k) + 1; sakla(); return true; }
export const alinir = () => MASALAR.filter(k => fiyat(k) != null && fiyat(k) <= D.murekkep).length;
export function silahAl(id) { if (D.silahlar[id] || D.murekkep < SILAH[id].ucret) return false; D.murekkep -= SILAH[id].ucret; D.silahlar[id] = 1; sakla(); return true; }
export const silahSay = () => SILAHLAR.filter(k => D.silahlar[k]).length, kotuSay = () => KUTUK.filter(k => D.olen[k]).length;
/** Bir konuğun ayracı, ondan beş güç alınca açılır */
export const DOSTLUK = 5, ayracAcik = k => (D.dost[k] || 0) >= DOSTLUK;

/* ---------- koşunun sonu ---------- */
/** Biten koşuyu kayda işler; kazanılanları ve kırılan rekorları döner */
export function kosuYaz(o, { terk = false } = {}) {
  const i = o.ist, I = D.ist, mur = Math.floor(o.murekkep), enN = I.enDalga, enP = I.enPuan, gunluk = o.mod === 'gunluk'; if (o.mod !== 'yaris') D.yarim = null; /* yarış, yarım kalan koşuya dokunmaz */ D.murekkep += mur; I.murekkep += mur; I.kosu++; I.dalga += Math.max(0, o.dalga - 1); I.enDalga = Math.max(enN, o.dalga); I.enPuan = Math.max(enP, o.puan); for (const [a, b] of [['olu', 'olu'], ['patron', 'patron'], ['sure', 'sure'], ['kelime', 'kelime'], ['kritik', 'kritik'], ['kusursuz', 'kusursuz'], ['kapak', 'kapak'], ['atil', 'atil'], ['gecis', 'gecis'], ['alis', 'alis']]) I[a] += Math.round(i[b] || 0); I.enVurus = Math.max(I.enVurus, Math.round(i.enVurus || 0));
  const yeni = Object.keys(i.oldu).filter(k => !D.olen[k] && KUTUK.includes(k)); for (const k in i.oldu) D.olen[k] = (D.olen[k] || 0) + i.oldu[k]; if (!terk && o.katil) D.olum[o.katil] = (D.olum[o.katil] || 0) + 1;
  const k = { n: o.dalga, p: Math.round(o.puan), s: o.sid, k: terk ? '' : o.katil || '', t: Date.now(), sn: Math.round(i.sure), y: o.kolay < 1 ? 1 : 0, g: gunluk ? 1 : 0 }; D.skor.push(k); D.skor.sort((a, b) => b.p - a.p); D.skor.length = Math.min(D.skor.length, 10); const sira = D.skor.indexOf(k); let gunRekor = false;
  if (gunluk) { const g = D.gun[o.gun || bugun()], b = o.gun || bugun(); if (!g) I.gunluk++; gunRekor = !g || k.p > g.p; D.gun[b] = { n: Math.max(k.n, g?.n || 0), p: Math.max(k.p, g?.p || 0), d: (g?.d || 0) + 1 }; I.seri = Math.max(I.seri, gunSeri()); }
  sakla(); return { mur, yeni, sira, dalgaRekor: o.dalga > enN && I.kosu > 1, puanRekor: o.puan > enP && I.kosu > 1, gunRekor };
}
