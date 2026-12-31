// Kelime Yağmuru: bulutlardan kelime yağıyor, suya düşmeden yaz. Telefonda telefonun kendi klavyesi açılır, su onun üstüne çıkar.
import { LACI, SARI, MERCAN, DENIZ, MOR, yazi, yer, kis, YUM, koyu, GOVDE, bulut, gec } from '../cizgi.js?v=23';
import { HV, ton, dalga } from '../sahneler.js?v=23';
import { esya } from '../esya.js?v=23';
import { dil } from '../dil.js?v=23';
import { YAGMUR } from '../kelimeler.js?v=23';
import { klavye, TELEFON } from '../klavye.js?v=23';
const RENK = [MERCAN, DENIZ, MOR, '#e08a12', '#3a86d1', '#d1497a'];
export default function (o) {
  const { W, H, T, dik, ust } = o, d = dil(), L = YAGMUR[d], bh = m => (d === 'tr' ? m.toLocaleUpperCase('tr') : m.toUpperCase()), suYeri = () => { const k = klavye.ortulen(o.tuval) / o.k; return k ? Math.max(ust + 110, H - k - 46) : H - 74; }; let SU = suYeri(), serbest = !TELEFON, acildi = false, kel = [], sonra = .3, can = 5, yazilan = 0, hedef = null, g = 0, sev = 1, yanlis = 0, torba = [], harf = 0, bitti = false, ilk = true; const bilgi = () => o.bilgi([{ i: 'kalp', m: can + '', r: can < 2 }, { i: 'yagmur', m: yazilan + '' }]);
  const cek = () => { const b = sev < 3 ? 0 : sev < 6 ? 1 : 2; for (let i = 0; i < 40; i++) { const hav = L[o.r() < .3 ? Math.max(0, b - 1) : b], m = bh(o.sec(hav)); if (!torba.includes(m) && !kel.some(k => k.m[0] === m[0])) { torba.push(m); if (torba.length > 30) torba.shift(); return m; } } return bh(o.sec(L[0])); };
  function dogur() { const m = cek(), w = m.length * 25 + 44; kel.push({ m, n: 0, x: o.rs(w / 2 + 8, W - w / 2 - 8), y: ust + 24, w, v: (TELEFON ? (SU - ust) * 1.25 : H) / 600 * (24 + sev * 5.5) * o.rs(.85, 1.15) * (m.length > 7 ? .82 : 1), c: o.sec(RENK), t: o.t, alt: o.r() < .08 }); }
  // Türkçe harfi olmayan telefon klavyesiyle de oynanabilsin: orada harfin noktasızı, kuyruksuzu da sayılır.
  const SADE = { Ç: 'C', Ğ: 'G', İ: 'I', Ö: 'O', Ş: 'S', Ü: 'U' }, sade = h => SADE[h] || h, tutar = (h, m) => h === m || (TELEFON && sade(h) === sade(m));
  /** Su, telefonun klavyesi açılıp kapandıkça yükselip alçalır; kelimeler yoldaki yerlerini korur */
  function suAyari(dt) { const h = suYeri(); if (Math.abs(h - SU) < .5) return; const y = dt ? SU + (h - SU) * Math.min(1, dt * 14) : h, oran = (y - ust) / (SU - ust); for (const k of kel) { k.y = ust + (k.y - ust) * oran; k.v *= oran; } SU = y; }
  /** Telefonda klavye açık değilken yağmur durur; klavye ekranı örtmüyorsa (kablosuz ya da yüzen klavye) kısa bir bekleyişten sonra yağar */
  function durgun() { if (serbest) return false; const k = klavye.ortulen(o.tuval) > 0; if (acildi && !k) klavye.indi(); acildi = k; return !k && klavye.sure < 1.2; }
  function harfGir(h) {
    if (h === '⌫') { if (hedef) { hedef.n = 0; hedef = null; o.ses('tik'); } return; } h = bh(h); if (!hedef) { const l = kel.filter(k => tutar(h, k.m[0])).sort((a, b) => (b.m[0] === h) - (a.m[0] === h) || b.y - a.y); hedef = l[0] || null; if (!hedef) { yanlis++; o.ses('tok'); return; } }
    if (tutar(h, hedef.m[hedef.n])) { hedef.n++; harf++; o.ses('klavye'); if (hedef.n === hedef.m.length) { const k = hedef; hedef = null; kel = kel.filter(q => q !== k); yazilan++; const p = k.m.length * 10 * (k.alt ? 3 : 1) + Math.round(kis(1 - (k.y - ust) / (SU - ust)) * 30); o.ekle(p, k.x, k.y, { renk: k.alt ? SARI : '#fff', boy: 36 }); o.ses('dogru', Math.min(8, sev)); o.sac(k.x, k.y, 16, { renk: [k.c, '#fff', '#bfe6ff'], v: 320 }); o.halka(k.x, k.y, 90, '#fff', 8); if (k.alt && can < 5) { can++; o.uc(k.x, k.y + 30, T('+1 can', '+1 life'), { renk: '#ff9fb2', boy: 26 }); } if (yazilan % 8 === 0) { sev++; o.uc(W / 2, H * .3, T('Yağmur hızlandı!', 'Rain is picking up!'), { boy: 40, sn: 1.2 }); o.nerdy('panic'); o.ses('gok'); } else if (yazilan % 5 === 0) o.nerdy('cheer'); bilgi(); } } else { hedef.sal = o.t; yanlis++; o.ses('tok'); o.titre(15); }
  }
  const tel = h => { if (!o.dur && !o.bittiMi && !bitti) harfGir(d === 'tr' && h === 'İ' ? 'i' : h); }, klavyeAc = () => { acildi = false; klavye.ac(tel, o.tuval); };
  if (TELEFON) { const s = { signal: o.cop.signal }; o.tuval.addEventListener('click', () => { if (!o.dur && !o.bittiMi) klavyeAc(); }, s); for (const ad of ['resize', 'scroll']) window.visualViewport?.addEventListener(ad, () => { o.kirli = true; }, s); }
  return {
    kare(dt) {
      if (ilk) { ilk = false; bilgi(); } suAyari(dt); if (durgun()) return; g += dt; sonra -= dt; if ((sonra <= 0 && kel.length < 7) || (!kel.length && sonra < 1.2)) { dogur(); sonra = Math.max(.95, 2.7 - sev * .17) * o.rs(.8, 1.2) * (dik ? 1.25 : 1); }
      for (const k of kel) { k.y += k.v * dt; if (k.y > SU) { k.o = 1; can--; if (hedef === k) hedef = null; o.ses('su'); o.ses('duss'); o.sac(k.x, SU + 10, 18, { renk: ['#fff', '#8fdccb'], v: 330, yon: -Math.PI / 2, aci: 1.6 }); o.sarsil(8); o.titre(40); bilgi(); if (can <= 0 && !bitti) { bitti = true; klavye.kapat(); o.nerdy('sad'); o.bitir({ satir: T(`${yazilan} kelime yakaladın, dakikada ${Math.round(harf / Math.max(1, g) * 60)} harf`, `${yazilan} words caught, ${Math.round(harf / Math.max(1, g) * 60)} letters a minute`), ayrinti: { kelime: yazilan, hiz: Math.round(harf / Math.max(1, g) * 60), duzey: sev } }); } } } kel = kel.filter(k => !k.o);
    },
    klavyeAc: TELEFON ? klavyeAc : null, kapat() { klavye.kapat(); },
    tus(e, yaziMi) { if (yaziMi) return; serbest = true; if (e.key === 'Backspace' || e.key === 'Escape') { e.preventDefault(); harfGir('⌫'); } else if (e.key.length === 1 && /\p{L}/u.test(e.key)) { e.preventDefault(); let h = e.key; if (d === 'tr' && (h === 'i' || h === 'İ')) h = 'İ'; harfGir(h); } },
    bas(p) { const k = kel.filter(k => Math.abs(p.x - k.x) < k.w / 2 + 10 && Math.abs(p.y - k.y) < 36)[0]; if (k && hedef !== k) { if (hedef) hedef.n = 0; hedef = k; o.ses('tik'); } },
    bot() { serbest = true; if (Math.random() < .07) { const k = hedef || kel.slice().sort((a, b) => b.y - a.y)[0]; if (k) harfGir(Math.random() < .04 ? 'J' : k.m[k.n]); } },
    ciz(x) {
      if (o.dur) suAyari(0);
      x.fillStyle = gec(x, 0, 0, 0, SU, [[0, ton('#4f7fae', HV.gok?.[0], .5)], [1, ton('#a9d3df', HV.gok?.[1], .55)]]); x.fillRect(0, 0, W, H); const yn = o.sakin ? 0 : o.t; x.strokeStyle = '#ffffff44'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 60; i++) { const a = (i * 83) % W, b = ((i * 137 + yn * (420 + i % 5 * 60)) % (SU + 60)) - 30; x.moveTo(a, b); x.lineTo(a - 4, b + 20); } x.stroke(); for (let i = 0; i < 6; i++) bulut(x, (i * W / 5 + Math.sin(yn * .4 + i) * 16), ust + 2 + (i % 2) * 16, 1.25, i % 2 ? '#dfeaf2' : '#f4f8fb');
      const dz = HV.su || HV.deniz || ['#1fb3a8', '#12958f', '#0b757c']; dalga(x, W, SU + 6, H, dz[0], 7, 64, (yn * 26) % 64); esya(x, 'yelken', W * .5 + Math.sin(yn * .3) * W * .3, SU + 4 + Math.sin(yn * 2) * 4, dik ? .8 : 1, Math.sin(yn * 1.6) * .07); dalga(x, W, SU + 28, H, dz[1], 7, 78, 78 - (yn * 34) % 78); dalga(x, W, SU + 52, H, dz[2], 7, 92, (yn * 20) % 92);
      for (const k of kel) { const h = hedef === k, sal = k.sal && o.t - k.sal < .25 ? Math.sin(o.t * 70) * 7 : 0, g = YUM.geri(kis((o.t - k.t) / .25)); yer(x, k.x + sal, k.y, x => { x.fillStyle = k.alt ? '#d99a1c' : koyu(k.c, .3); x.beginPath(); x.roundRect(-k.w / 2, -20, k.w, 48, 22); x.fill(); x.fillStyle = k.alt ? SARI : h ? '#fffaf0' : k.c; x.beginPath(); x.roundRect(-k.w / 2, -25, k.w, 48, 22); x.fill(); if (h) { x.strokeStyle = k.c; x.lineWidth = 5; x.stroke(); } x.font = `800 27px ${GOVDE}`; x.textAlign = 'left'; x.textBaseline = 'middle'; let a = -x.measureText(k.m).width / 2; [...k.m].forEach((c, i) => { x.fillStyle = i < k.n ? (h ? '#b9c4d0' : '#ffffff88') : h || k.alt ? LACI : '#fff'; x.fillText(c, a, 0); a += x.measureText(c).width; }); }, { s: g * (h ? 1.08 : 1) }); }
      if (TELEFON) { if (!o.dur && !serbest && !klavye.odakta && !bitti) { const y = ust + (SU - ust) * .5; x.fillStyle = '#0b2e3fb8'; x.beginPath(); x.roundRect(W / 2 - 250, y - 42, 500, 84, 42); x.fill(); yazi(x, T('Yazmak için ekrana dokun', 'Tap the screen to type'), W / 2, y, 32, '#fff'); } } else if (yazilan < 1) yazi(x, T('Klavyeden yaz', 'Type on your keyboard'), W / 2, H - 22, 26, '#fff', { kenar: 6, kenarRenk: '#0b4a50' });
    },
  };
}
