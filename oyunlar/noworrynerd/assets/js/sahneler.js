// Oyunların arka planları: eski tatil afişleri gibi düz renkli, güneş halkalı, şeritli deniz.
import { PI2, dai, eli, kut, cok, cz, gec, yer, bulut, koyu, acik, karis } from './cizgi.js?v=24';
/** Etkin temanın havası (hava-<tema>.js). Oyunun kendi görünümünde boştur, her şey eski afiş renkleriyle çizilir.
 *  gok: gök üstü, altı · isin: ışın rengi (null: yok) · bulut (null: yok) · yildiz · yazi: gök üstündeki yazı · deniz, su (deniz kumsa oyunun suyu) · kum
 *  duz: düz zemin, ışını · serit: çizgili duvar · ortu: örtü, tente · tahta · cim: zemin, koyu, açık · gece: üst, alt, tepe, su, saz · tas: mağara · bahce: çerçeve
 *  gunes(x, a, b, r, W): gökteki büyük şekil · uzak(x, W, ufuk): ufuk çizgisi · agac(x, yon): palmiyenin yerine geçen, tabanı (0,0), boyu 180 dolayı */
export const HV = {};
// Yalnız son istek yazılır; beklerken tema değiştiyse yenisi istenir. Açık oyunun durağan zeminleri yeni renklerle bir daha çizilir.
let havaSira = 0; const etkin = () => { const k = globalThis.document?.documentElement; return k && !k.classList.contains('kendi') && k.dataset.theme || ''; };
export async function havaKur() {
  const sira = ++havaSira, tema = etkin(), h = !tema ? {} : (await import(`./hava-${tema}.js?v=24`).catch(() => ({}))).default || {}; if (sira !== havaSira) return; if (tema !== etkin()) return havaKur();
  for (const k in HV) delete HV[k];
  Object.assign(HV, h);
  // Sayfa ögesiyle kurulan iki oyunun (Sahil Mutfağı, Yok mu İndirim?) duvarı, rafı ve tentesi de aynı renklerden
  const st = document.documentElement.style, y = (ad, d) => (h.duz ? st.setProperty('--hv-' + ad, d) : st.removeProperty('--hv-' + ad)), d = h.duz;
  y('duvar', d?.[1]); y('duvar2', d?.[0]); y('acik', d && acik(d[0], .5)); y('raf', d && odun('#a8632f')); y('tente', h.ortu);
  const s = globalThis.WN?.sahne; if (s) { s.zeminler?.clear(); s.kirli = true; }
}
/** Oyunun ahşabı temanın ahşabına (kayasına, buzuna) döner; koyusu koyu, açığı açık kalır */
export const odun = c => (HV.tahta ? karis(c, HV.tahta, .7) : c);
export const ton = (c, renk, t = .5) => (renk ? karis(c, renk, t) : c);
/** Tema oyun açıkken değişirse */
globalThis.document?.addEventListener('wn:themechange', () => { if (document.querySelector('.oy')) havaKur(); });
export function isinlar(x, a, b, r, renk, n = 16, d = 0) { x.fillStyle = renk; x.beginPath(); for (let i = 0; i < n; i++) { const z = d + i * PI2 / n; x.moveTo(a, b); x.arc(a, b, r, z, z + Math.PI / n); x.closePath(); } x.fill(); }
export function gunesHalka(x, a, b, r, l = ['#ffb25a', '#ffc65c', '#ffdc7a', '#fff0b0']) { l.forEach((c, i) => dai(x, a, b, r * (1 - i * .2), c)); }
export function dalga(x, W, y, h, renk, genlik = 7, boy = 56, kay = 0) { x.fillStyle = renk; x.beginPath(); x.moveTo(0, y + h); x.lineTo(0, y); for (let i = -kay; i < W + boy; i += boy) x.quadraticCurveTo(i + boy / 2, y - genlik, i + boy, y); x.lineTo(W, y + h); x.fill(); }
export function deniz(x, W, y, h, l = ['#1fb3a8', '#169f9b', '#0f8a8c', '#0b757c']) { (HV.deniz ? (l.length > 4 ? [acik((HV.su || HV.deniz)[0], .3), acik((HV.su || HV.deniz)[0], .14), ...(HV.su || HV.deniz)] : HV.deniz) : l).forEach((c, i, l) => dalga(x, W, y + h * i / l.length, h - h * i / l.length, c, 6 + i * 2, 60 + i * 16, i * 23)); }
export function palmiye(x, a, b, s = 1, yon = 1, govde = '#8a5a34', yap = '#2f8f4e') {
  yer(x, a, b, x => {
    x.scale(yon, 1); if (HV.agac) { if (yon < 0 && HV.agac.length > 1) x.scale(-1, 1); HV.agac(x, yon); return; } x.fillStyle = govde; x.beginPath(); x.moveTo(-13, 0); x.quadraticCurveTo(-6, -90, 34, -172); x.lineTo(48, -166); x.quadraticCurveTo(14, -86, 14, 0); x.fill(); for (let i = 0; i < 7; i++) { const t = i / 7, px = -10 + t * t * 44, py = -20 - i * 22; cz(x, [[px + 2, py], [px + 21 - i, py - 4]], koyu(govde, .3), 3); }
    const u = [[-3.05, 104], [-2.5, 96], [-1.9, 84], [-1.1, 86], [-.45, 100], [.15, 104], [.7, 84], [2.55, 80]]; u.forEach(([z, r], i) => { const e = [41 + Math.cos(z) * r, -170 + Math.sin(z) * r * .74 + 26], m = [41 + Math.cos(z) * r * .55, -170 + Math.sin(z) * r * .7 - 26]; x.fillStyle = i % 2 ? yap : acik(yap, .16); x.beginPath(); x.moveTo(41, -170); x.quadraticCurveTo(m[0], m[1] - 12, ...e); x.quadraticCurveTo(m[0], m[1] + 20, 41, -170); x.fill(); });
    [[34, -160], [48, -156], [41, -150]].forEach(([p, q]) => dai(x, p, q, 9, '#7a4a2c'));
  }, { s });
}
export function kumsal(x, W, y, H, renk = HV.kum || '#f7d795') { x.fillStyle = renk; x.beginPath(); x.moveTo(0, H); x.lineTo(0, y + 14); x.bezierCurveTo(W * .3, y - 16, W * .55, y + 26, W, y); x.lineTo(W, H); x.fill(); x.fillStyle = acik(renk, .4); x.beginPath(); x.moveTo(0, y + 14); x.bezierCurveTo(W * .3, y - 16, W * .55, y + 26, W, y); x.lineTo(W, y + 10); x.bezierCurveTo(W * .55, y + 36, W * .3, y - 4, 0, y + 26); x.fill(); for (let i = 0; i < 40; i++) eli(x, (i * 197) % W, y + 40 + (i * 131) % Math.max(1, H - y - 40), 3.4, 2, koyu(renk, .14)); }
const yildizlar = (x, W, h) => { for (let i = 0; i < 60; i++) dai(x, (i * 211) % W, (i * 97) % (h * .9), 1 + (i % 3) * .7, i % 5 ? HV.yildiz + 'b0' : '#ffe08a'); };
/** Gökteki büyük şekil: ışınlı güneş ya da temanınki (dönme dolap, yanardağ, Dünya…) */
export function gokSekli(x, W, H, a, b, r, isin = '#ffffff33', d = .09) { if (!HV.gunes) { isinlar(x, a, b, W + H, isin, 18, d); gunesHalka(x, a, b, r); return; } if (HV.isin) isinlar(x, a, b, W + H, HV.isin, 18, d); HV.gunes(x, a, b, r, W); }
/** Tatil afişi: gök, halkalı güneş, şeritli deniz, kum */
export function afis(x, W, H, ufuk, { gok = ['#ffd9a0', '#ffe9c4'], gx = W * .5, gy = ufuk, gr = Math.min(W, H) * .42, kum = ufuk + (H - ufuk) * .36, kumRenk, denizL, isin = '#ffffff55', bulutlar = true, gunes = true } = {}) {
  if (HV.gok) { gok = HV.gok; bulutlar &&= !!HV.bulut; }
  x.fillStyle = gec(x, 0, 0, 0, ufuk, [[0, gok[0]], [1, gok[1]]]); x.fillRect(0, 0, W, H); if (HV.yildiz) yildizlar(x, W, ufuk);
  if (gunes) gokSekli(x, W, H, gx, gy, gr, isin);
  if (bulutlar) { bulut(x, W * .13, ufuk * .42, .9, HV.bulut || '#fffaf0'); bulut(x, W * .9, ufuk * .3, .75, HV.bulut || '#fffaf0'); }
  HV.uzak?.(x, W, ufuk);
  deniz(x, W, ufuk, H - ufuk, denizL); for (let i = 0; i < 9; i++) kut(x, gx - 60 + ((i * 53) % 120) - 20, ufuk + 10 + i * 9, 34 + (i * 17) % 30, 3.4, 2, '#fff6cf99'); if (kum < H) kumsal(x, W, kum, H, kumRenk);
}
export function gece(x, W, H, ust = '#132a52', alt = '#2b5a8a') { x.fillStyle = gec(x, 0, 0, 0, H, [[0, ust], [1, alt]]); x.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) dai(x, (i * 211) % W, (i * 97) % (H * .8), 1 + (i % 3) * .7, i % 5 ? '#ffffffaa' : '#ffe08a'); }
/** Ahşap tabela / sepet zemini */
export function tahta(x, a, b, w, h, renk = '#c98a4b', r = 14) { renk = odun(renk); kut(x, a, b + 8, w, h, r, koyu(renk, .4)); kut(x, a, b, w, h, r, renk); x.save(); x.beginPath(); x.roundRect(a, b, w, h, r); x.clip(); const n = Math.max(2, Math.round(h / 46)); for (let i = 1; i < n; i++) kut(x, a, b + h * i / n, w, 3, 0, koyu(renk, .22)); for (let i = 0; i < n * 2; i++) { const p = (i * 173) % Math.max(1, w - 70); kut(x, a + p, b + h * ((i % n) + .3 + (i % 3) * .15) / n, 46, 2.6, 2, koyu(renk, .12)); } kut(x, a, b, w, 5, 3, acik(renk, .3)); x.restore(); }
export function dugmeCiz(x, a, b, w, h, renk, yaziF, basili = 0) { kut(x, a, b + 8, w, h, 18, koyu(renk, .35)); kut(x, a, b + basili * 6, w, h, 18, renk); kut(x, a + 14, b + 5 + basili * 6, w - 28, 4, 2, acik(renk, .35)); yaziF(x, a + w / 2, b + h / 2 + basili * 6); }
export const icinde = (p, a, b, w, h) => p.x >= a && p.x <= a + w && p.y >= b && p.y <= b + h;
export { cok };
