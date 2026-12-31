// Kazma Kürek: kazdığın yer en yakın sandığa kaç adım olduğunu söyler. Üç ada, her adada üç sandık.
import { LACI, SARI, MERCAN, DENIZ, PI2, dai, eli, kut, cz, yazi, yer, kis, YUM, karis, koyu, acik } from '../cizgi.js?v=24';
import { esya } from '../esya.js?v=24';
import { HV, deniz, palmiye } from '../sahneler.js?v=24';
const ADA = [[7, 3, 20], [8, 3, 21], [9, 4, 26]], ISI = ['#ff3f3f', '#ff7a2e', '#ffb52e', '#ffe08a', '#bfe6e0', '#8fc7e6', '#7a9fd6'];
export default function (o) {
  const { W, H, T, dik, ust } = o; let ada = -1, N, B, X0, Y0, k = [], sandik = [], kurek = 0, bul = 0, kilit = true, im = null, giris = 0, toplam = 0, son = null;
  const bilgi = () => o.bilgi([{ i: 'kurek', m: kurek + '', r: kurek < 5 }, { i: 'sandik', m: `${bul}/${sandik.length}` }, { i: 'ada', m: `${ada + 1}/3` }]), uz = (a, b) => Math.min(...sandik.filter(s => !s.bul).map(s => Math.abs(s.a - a) + Math.abs(s.b - b)));
  function kur() {
    if (++ada >= 3) { o.nerdy('dance'); o.bitir({ satir: T('Üç adanın da altını üstüne getirdin', 'You turned all three islands upside down'), ayrinti: { ada: 3, sandik: toplam, kurek } }); return; } const [n, s, kr] = ADA[ada]; N = n; const en = Math.min(W - 40, dik ? 560 : H - ust - 40, H - ust - (dik ? 110 : 34)); B = Math.floor(en / N); X0 = (W - N * B) / 2; Y0 = ust + (H - ust - N * B) / 2 + (dik ? -10 : 4); k = Array.from({ length: N * N }, (_, i) => ({ a: i % N, b: Math.floor(i / N), kaz: 0, d: 0, ot: o.r() })); sandik = []; bul = 0;
    while (sandik.length < s) { const a = o.ri(N), b = o.ri(N); if (sandik.every(q => Math.abs(q.a - a) + Math.abs(q.b - b) > 2)) sandik.push({ a, b, bul: 0 }); } kurek += kr; giris = o.t; kilit = false; im = [N >> 1, N >> 1]; bilgi(); if (ada) { o.uc(W / 2, H / 2, T(`${ada + 1}. ada!`, `Island ${ada + 1}!`), { boy: 64, sn: 1.3 }); o.ses('zip'); }
  }
  function kaz(a, b) {
    const h = k[b * N + a]; if (kilit || !h || h.kaz) return; const px = X0 + (a + .5) * B, py = Y0 + (b + .5) * B, s = sandik.find(q => q.a === a && q.b === b); h.kaz = o.t; kurek--; son = h; o.ses('kaz'); o.titre(12); o.sac(px, py, 12, { renk: ['#f0cb84', '#d9a85c', '#fff0c4'], v: 260, yon: -Math.PI / 2, aci: 2 });
    if (s) { s.bul = o.t; bul++; toplam++; kurek += 2; o.ekle(200 + ada * 100 + kurek * 5, px, py - 20, { renk: SARI, boy: 44 }); o.ses('sandik'); o.sac(px, py, 30, { renk: [SARI, '#fff0b0', '#ff9fb2', '#8fe0cf'], v: 420, t: 'yildiz', b: 7 }); o.halka(px, py, B * 2.4, SARI, 14); o.nerdy(bul === sandik.length ? 'cheer' : 'love'); for (const q of k) if (q.kaz && !sandik.some(s => s.a === q.a && s.b === q.b)) { const y = sandik.every(s => s.bul) ? 0 : uz(q.a, q.b); if (y !== q.d) { q.d = y; q.yeni = o.t; } } bilgi(); if (bul === sandik.length) { kilit = true; o.sonra(700, () => { if (kurek) { o.ekle(kurek * 15, W / 2, H / 2, { boy: 56 }); o.uc(W / 2, H / 2 + 50, T(`${kurek} kürek arttı`, `${kurek} digs to spare`), { boy: 26, sn: 1.2 }); } }); o.sonra(1700, kur); } return; }
    h.d = uz(a, b); bilgi(); if (h.d <= 1) o.nerdy('surprise'); if (kurek <= 0) { kilit = true; o.ses('duss'); o.nerdy('sad'); k.forEach(q => { if (!q.kaz && sandik.some(s => s.a === q.a && s.b === q.b)) q.goster = o.t; }); o.sonra(1900, () => o.bitir({ satir: T(`Kürekler bitti. Toplam ${toplam} sandık çıkardın`, `Out of digs. You found ${toplam} chests`), ayrinti: { ada: ada + 1, sandik: toplam, kurek: 0 } })); }
  }
  const kare = p => [Math.floor((p.x - X0) / B), Math.floor((p.y - Y0) / B)], ic = ([a, b]) => a >= 0 && b >= 0 && a < N && b < N;
  return {
    kare() { if (ada < 0) kur(); }, bas(p) { const q = kare(p); if (ic(q)) { im = q; kaz(...q); } }, gez(p) { const q = kare(p); if (ic(q)) { im = q; o.tuval.style.cursor = k[q[1] * N + q[0]].kaz ? '' : 'pointer'; } else o.tuval.style.cursor = ''; },
    tus(e) { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) im = [kis(im[0] + d[0], 0, N - 1), kis(im[1] + d[1], 0, N - 1)]; else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) kaz(...im); },
    bot() { if (kilit || (son && o.t - son.kaz < .15)) return; const ac = k.filter(q => q.kaz && !sandik.some(s => s.a === q.a && s.b === q.b)), ol = k.filter(q => !q.kaz && ac.every(c => Math.abs(c.a - q.a) + Math.abs(c.b - q.b) >= c.d)); if (!ol.length) return kaz(...(q => [q.a, q.b])(k.find(q => !q.kaz))); let en = null, ep = -1; for (const q of ol) { let p = Math.random() * .5; for (const c of ac) if (Math.abs(c.a - q.a) + Math.abs(c.b - q.b) === c.d) p += 1 / Math.max(1, c.d); if (p > ep) { ep = p; en = q; } } kaz(en.a, en.b); },
    ciz(x) {
      o.zemin('a', x => { deniz(x, W, -30, H + 60, ['#5fd0c4', '#3fbdb4', '#26a9a4', '#169a98', '#0f8a8c', '#0b757c']); esya(x, 'yelken', W * (dik ? .84 : .1), ust + (dik ? 26 : 90), .7); esya(x, 'balik', W * .07, H * .9, .6); esya(x, 'balik', W * .94, H * .72, .5); }); if (ada < 0) return; const s = N * B, g = YUM.geri(kis((o.t - giris) / .5));
      yer(x, W / 2, Y0 + s / 2, x => {
        x.translate(-W / 2, -Y0 - s / 2); kut(x, X0 - 30, Y0 - 24, s + 60, s + 62, 60, '#ffffff66'); kut(x, X0 - 18, Y0 - 14, s + 36, s + 40, 46, HV.kum ? koyu(HV.kum, .2) : '#d9a85c'); kut(x, X0 - 18, Y0 - 18, s + 36, s + 36, 46, HV.kum || '#f7d795'); if (!dik) { palmiye(x, X0 - 46, Y0 + s * .5, .9, -1); palmiye(x, X0 + s + 50, Y0 + s * .96, 1, 1); esya(x, 'yengec', X0 + s + 76, Y0 + s * .2 + Math.sin(o.t * 2) * 4, .7); }
        for (const h of k) {
          const a = X0 + h.a * B, b = Y0 + h.b * B, sn = sandik.find(q => q.a === h.a && q.b === h.b), uzr = im && im[0] === h.a && im[1] === h.b && !kilit;
          if (h.kaz) { const p = kis((o.t - h.kaz) / .25), r = 10; kut(x, a + 3, b + 3, B - 6, B - 6, r, '#b9823f'); kut(x, a + 3, b + 9, B - 6, B - 12, r, '#c99550'); if (sn) { yer(x, a + B / 2, b + B / 2 - 4 * Math.sin(kis((o.t - sn.bul) / .4) * Math.PI) * 4, x => esya(x, 'sandik', 0, 0, B / 100), { s: YUM.geri(p) }); } else if (h.d) { const c = ISI[Math.min(6, h.d - 1)], z = h.yeni ? 1 + Math.sin(kis((o.t - h.yeni) / .4) * Math.PI) * .25 : 1; yer(x, a + B / 2, b + B / 2 + 2, x => { dai(x, 0, 0, B * .33, koyu(c, .25)); dai(x, 0, -2, B * .32, c); yazi(x, h.d + '', 0, 0, B * .42, LACI); }, { s: YUM.geri(p) * z }); } else dai(x, a + B / 2, b + B / 2, 5, '#8a5a34'); }
          else { kut(x, a + 3, b + 5, B - 6, B - 6, 11, '#e0b466'); kut(x, a + 3, b + 2, B - 6, B - 8, 11, uzr ? '#fff3cf' : (h.a + h.b) % 2 ? '#fbe2ab' : '#f9dc9d'); if (h.ot < .1) esya(x, 'kabuk', a + B * .66, b + B * .66, B / 330); else if (h.ot < .18) esya(x, 'yildizi', a + B * .34, b + B * .34, B / 330); else if (h.ot < .5) { dai(x, a + B * .3, b + B * .6, 2, '#e0b466'); dai(x, a + B * .66, b + B * .3, 2.4, '#e0b466'); } if (h.goster) esya(x, 'sandik', a + B / 2, b + B / 2, B / 110 * YUM.geri(kis((o.t - h.goster) / .4))); }
        }
        if (im && !kilit) { x.strokeStyle = LACI; x.lineWidth = 4; x.beginPath(); x.roundRect(X0 + im[0] * B + 3, Y0 + im[1] * B + 2, B - 6, B - 6, 11); x.stroke(); }
      }, { s: g });
      if (dik) { const y = H - 34; yazi(x, T('yakın', 'near'), W / 2 - 160, y, 22, '#fff', { kenar: 5 }); yazi(x, T('uzak', 'far'), W / 2 + 160, y, 22, '#fff', { kenar: 5 }); ISI.forEach((c, i) => dai(x, W / 2 - 96 + i * 32, y, 13, c)); }
    },
  };
}
