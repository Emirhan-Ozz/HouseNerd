// Şişedeki Mektup: ıslanan mektubun harfleri karışmış. Harflere sırayla dokun, kelimeyi kur.
import { LACI, SARI, MERCAN, DENIZ, YESIL, PI2, dai, eli, kut, cz, yazi, yer, kis, YUM, koyu, acik, ara, GOVDE } from '../cizgi.js?v=15';
import { afis, dalga, dugmeCiz, icinde, kumsal } from '../sahneler.js?v=15';
import { esya } from '../esya.js?v=15';
import { dil } from '../dil.js?v=15';
import { SISE } from '../kelimeler.js?v=15';
const SURE = 90, RENK = [MERCAN, DENIZ, '#e08a12', '#7a5cd6', '#3a86d1', '#d1497a'];
export default function (o) {
  const { W, H, T, dik, ust } = o, cx = W / 2, d = dil(), bh = m => (d === 'tr' ? m.toLocaleUpperCase('tr') : m.toUpperCase()), KY = ust + (H - ust) * (dik ? .3 : .3), HY = ust + (H - ust) * (dik ? .62 : .66), BY = H - 84, BW = dik ? 170 : 180, bx = i => cx + (i - 1) * (BW + 16) - BW / 2;
  let kalan = SURE, s = null, dogru = 0, seri = 0, ilk = true, kilit = 0, torba = [], ipuc = 3, gec = 0, B = 70; const bilgi = () => o.bilgi([{ i: 'saat', m: Math.ceil(kalan) + '', r: kalan < 12 }, { i: 'sise', m: dogru + '' }]);
  const kart = (n, y) => { const g = Math.min(dik ? 82 : 86, (W - 40) / n); return i => [cx + (i - (n - 1) / 2) * g, y, g]; };
  function yeni() {
    if (!torba.length) torba = o.karistir(SISE[d].flatMap(([ip, l]) => l.split(' ').map(m => [ip, bh(m)]))); const ust8 = 4 + Math.floor(dogru / 3); let i = torba.findIndex(t => t[1].length <= ust8 + 1 && t[1].length >= Math.min(7, 3 + Math.floor(dogru / 4))); if (i < 0) i = 0; const [ip, m] = torba.splice(i, 1)[0], n = m.length; let sira; do sira = o.karistir([...m].map((_, i) => i)); while (sira.map(i => m[i]).join('') === m && n > 1); s = { m, ip, t: o.t, sec: [], h: sira.map((q, j) => ({ c: m[q], j, x: cx, y: KY - 60, sec: false, r: o.rs(-.16, .16), k: RENK[(j + dogru) % RENK.length] })) }; s.h.forEach((h, j) => { const [x, y] = kart(n, HY)(j); h.ex = x; h.ey = y + (j % 2 ? 16 : -10); h.t = -j * .04; }); B = kart(n, HY)(0)[2]; kilit = 0; o.ses('vin');
  }
  const yaz = h => { if (kilit || !h || h.sec) return; h.sec = true; s.sec.push(h); o.ses('nota', [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175][s.sec.length] || 880); o.titre(8); if (s.sec.length === s.m.length) bak(); }, geri = () => { if (kilit) return; const h = s?.sec.pop(); if (h) { h.sec = false; o.ses('tik'); } };
  function bak() {
    const m = s.sec.map(h => h.c).join(''), ok = m === s.m || (SISE[d].some(([, l]) => l.split(' ').map(bh).includes(m))); kilit = 1; if (ok) { dogru++; seri++; const p = s.m.length * 20 + Math.round(kis(1 - (o.t - s.t) / 15) * 60) + Math.min(5, seri - 1) * 10; o.ekle(p, cx, KY - 70, { renk: SARI, boy: 50 }); kalan = Math.min(SURE, kalan + Math.max(1.5, 4.2 - dogru * .12)); s.ok = o.t; o.ses('tepe'); o.nerdy(seri % 3 ? 'clap' : 'dance'); s.sec.forEach((h, i) => o.sonra(i * 40, () => o.sac(h.x, h.y, 6, { renk: [h.k, '#fff', SARI] }))); o.sonra(o.hiz > 1 ? 80 : 750, yeni); bilgi(); }
    else { s.kotu = o.t; seri = 0; o.ses('yanlis'); o.sarsil(8); o.sonra(520, () => { s.sec.forEach(h => { h.sec = false; }); s.sec = []; kilit = 0; }); }
  }
  function karis() { if (kilit) return; geri3(); const l = s.h.filter(h => !h.sec), y = o.karistir(l.map(h => [h.ex, h.ey])); l.forEach((h, i) => { [h.ex, h.ey] = y[i]; }); o.ses('vin'); }
  const geri3 = () => { while (s.sec.length) s.sec.pop().sec = false; };
  function ipucu() { if (kilit || ipuc <= 0) return; ipuc--; const dogruN = [...s.m].findIndex((c, i) => s.sec[i]?.c !== c); while (s.sec.length > dogruN) s.sec.pop().sec = false; const h = s.h.find(h => !h.sec && h.c === s.m[dogruN]); if (h) { yaz(h); o.uc(h.x, h.y - 40, T('İpucu', 'Hint'), { boy: 24, renk: SARI }); } }
  function pas() { if (kilit) return; kilit = 1; seri = 0; kalan = Math.max(.1, kalan - 5); o.uc(cx, KY - 60, s.m, { boy: 48, sn: 1.1 }); o.ses('duss'); geri3(); o.sonra(900, yeni); bilgi(); }
  const D = [[() => T('Karıştır', 'Shuffle'), karis, DENIZ], [() => T(`İpucu ${ipuc}`, `Hint ${ipuc}`), ipucu, '#e08a12'], [() => T('Geç −5', 'Skip −5'), pas, MERCAN]]; let bs = -1;
  return {
    kare(dt) { if (ilk) { ilk = false; yeni(); bilgi(); } const e = Math.ceil(kalan); kalan -= dt; if (Math.ceil(kalan) !== e) { bilgi(); if (kalan < 5 && kalan > 0) o.ses('sayac'); } const kp = s && kart(s.m.length, KY); if (s) for (const h of s.h) { h.t += dt; if (h.t < 0) continue; const i = s.sec.indexOf(h), [tx, ty] = i >= 0 ? kp(i) : [h.ex, h.ey + Math.sin(o.t * 1.6 + h.j) * 5], q = Math.min(1, dt * 15); h.x += (tx - h.x) * q; h.y += (ty - h.y) * q; } if (kalan <= 0) o.bitir({ satir: T(`${dogru} mektup okundu. Son kelime: ${s.m}`, `${dogru} letters read. The last word was ${s.m}`), ayrinti: { kelime: dogru, son: s.m } }); },
    bas(p) { for (let i = 0; i < 3; i++) if (icinde(p, bx(i), BY, BW, 60)) { bs = i; o.ses('dugme'); return D[i][1](); } const h = s?.h.find(h => Math.abs(p.x - h.x) < B * .5 && Math.abs(p.y - h.y) < B * .55); if (!h) return; if (h.sec) { if (kilit) return; const i = s.sec.indexOf(h); while (s.sec.length > i) s.sec.pop().sec = false; o.ses('tik'); } else yaz(h); }, birak() { bs = -1; },
    tus(e) { if (e.key === 'Backspace') { e.preventDefault(); return geri(); } if (e.key === 'Escape') return geri3(); if (e.key.length === 1 && /\p{L}/u.test(e.key)) { let c = bh(e.key); if (d === 'tr' && e.key === 'i') c = 'İ'; const h = s?.h.find(h => !h.sec && h.c === c); if (h) yaz(h); } },
    bot() { if (!kilit && s && o.t - s.t > 1.2 + s.m.length * .42 * (1 + Math.random()) && Math.random() < .2) { const c = s.m[s.sec.length]; yaz(s.h.find(h => !h.sec && h.c === c)); } },
    ciz(x) {
      o.zemin('a', x => { afis(x, W, H, ust + (H - ust) * .12, { gx: cx, gr: 210, kum: ust + (H - ust) * .5, gok: ['#ffb98a', '#ffe0b0'], bulutlar: false }); esya(x, 'kabuk', W * .07, H * .62, .6); esya(x, 'yildizi', W * .94, H * .76, .7); esya(x, 'kabuk', W * .9, H * .55, .4); }); if (!s) return; const n = s.m.length, kp = kart(n, KY), gg = Math.min(W - 24, n * B + 70), g = YUM.geri(kis((o.t - s.t) / .35)), sal = s.kotu && o.t - s.kotu < .4 ? Math.sin(o.t * 60) * 9 : 0;
      yer(x, cx + sal, KY - 12, x => { kut(x, -gg / 2 + 5, -86, gg, 172, 10, '#00000022'); kut(x, -gg / 2, -92, gg, 172, 10, '#fff3dc'); kut(x, -gg / 2, -92, gg, 12, 6, '#e8d3a8'); kut(x, -gg / 2, 68, gg, 12, 6, '#e8d3a8'); yazi(x, s.ip, 0, -58, 26, '#a8713f'); }, { s: .92 + .08 * g });
      for (let i = 0; i < n; i++) { const [a, b] = kp(i); kut(x, a - B * .43 + sal, b - B * .46, B * .86, B * .92, 14, '#e8d3a8'); kut(x, a - B * .38 + sal, b + B * .34, B * .76, 5, 3, '#a8713f'); }
      for (const h of s.h.slice().sort((a, b) => a.sec - b.sec)) { if (h.t < 0) continue; const r = h.sec ? 0 : h.r + Math.sin(o.t * 1.3 + h.j) * .05, k = s.ok ? YESIL : s.kotu && o.t - s.kotu < .5 && h.sec ? '#e23b3b' : h.k, z = s.ok ? Math.sin(kis((o.t - s.ok - h.j * .04) / .3) * Math.PI) * 14 : 0; yer(x, h.x + (h.sec ? sal : 0), h.y - z, x => { const q = B * .86; kut(x, -q / 2, -q / 2 + 7, q, q, 15, koyu(k, .35)); kut(x, -q / 2, -q / 2, q, q, 15, k); kut(x, -q / 2 + 9, -q / 2 + 5, q - 18, 4, 2, acik(k, .4)); yazi(x, h.c, 0, 2, B * .5, '#fff', { font: GOVDE, kalin: 800 }); }, { r }); }
      D.forEach(([ad, , c], i) => { x.globalAlpha = i === 1 && !ipuc ? .5 : 1; dugmeCiz(x, bx(i), BY, BW, 58, c, (x, a, b) => yazi(x, ad(), a, b, 25, '#fff', { gen: BW - 22 }), bs === i); x.globalAlpha = 1; });
    },
  };
}
