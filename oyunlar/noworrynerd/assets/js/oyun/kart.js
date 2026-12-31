// Kaypak Kartlar: eşleri bul. Üç yanlışta bir iki kapalı kart gözünün önünde yer değiştirir.
import { LACI, SARI, MERCAN, DENIZ, PI2, dai, eli, kut, yazi, yer, kis, YUM, gozluk, ara } from '../cizgi.js?v=23';
import { esya } from '../esya.js?v=23';
import { HV, tahta } from '../sahneler.js?v=23';
const RESIM = ['karpuz', 'yildizi', 'dondurma', 'yelken', 'papagan', 'capa', 'hindistan', 'semsiye', 'balik', 'fener', 'cicek', 'top', 'kabuk', 'ananas', 'yengec', 'limon'], FON = ['#ffd8dc', '#cfeef2', '#fff0b8', '#d9ebff', '#dcf3cf', '#e6dcff', '#ffe0c2', '#d3f4e6'];
export default function (o) {
  const { W, H, T, dik, ust } = o, AS = dik ? [[4, 4], [4, 5], [4, 6]] : [[6, 3], [7, 4], [8, 4]]; const EL = dik ? [[4, 3], [4, 4], [4, 5]] : [[4, 3], [6, 3], [6, 4]];
  let el = -1, kart = [], acik = [], kilit = true, yanlis = 0, tur = 0, hamle = 0, toplamY = 0, sure = 0, zincir = 0, im = -1, B = 100, tasi = false;
  const bilgi = () => o.bilgi([{ i: 'kart', m: `${el + 1}/3` }, { i: 'ruzgar', m: `${yanlis % 3}/3`, r: yanlis % 3 === 2 }]);
  const yeri = i => { const [a, b] = EL[el], g = 14, bw = Math.min((W - 40) / a, 170), bh = Math.min((H - ust - 40) / b, 200); B = Math.min(bw, bh * .82); const h = B / .82; return [W / 2 + (i % a - (a - 1) / 2) * B, ust + 6 + (H - ust - 12) / 2 + (Math.floor(i / a) - (b - 1) / 2) * h]; };
  function kur() {
    if (++el >= 3) { o.nerdy('dance'); o.bitir({ satir: T(`${hamle} hamle, ${toplamY} yanlış`, `${hamle} moves, ${toplamY} misses`), ayrinti: { el: 3, hamle, yanlis: toplamY } }); return; } const n = EL[el][0] * EL[el][1], r = o.karistir(RESIM).slice(0, n / 2); kart = o.karistir([...r, ...r]).map((ad, i) => { const [x, y] = yeri(i); return { ad, i, x, y, a: 0, bul: 0, h: 0, f: FON[r.indexOf(ad) % FON.length] }; }); acik = []; yanlis = 0; kilit = true; im = -1; tur = o.t; bilgi();
    kart.forEach((k, i) => { const y = k.y; k.y = -160; o.oyn(420, p => { k.y = ara(-160, y, p); }, { bek: i * 26, yum: 'geri' }).then(() => { k.y = y; }); }); const bas = 500 + n * 26; o.sonra(bas, () => { o.ses('vin'); kart.forEach(k => o.oyn(260, p => { k.a = p; })); }); const goster = 1000 + n * 60; o.sonra(bas + goster, () => { o.ses('vin'); kart.forEach(k => o.oyn(260, p => { k.a = 1 - p; })); o.sonra(280, () => { kilit = false; tur = o.t; }); });
  }
  async function takas() {
    const l = kart.filter(k => !k.bul); if (l.length < 4) return; kilit = true; tasi = true; const [a, b] = o.karistir(l), pa = [a.x, a.y], pb = [b.x, b.y]; a.h = b.h = 1; o.ses('vin'); o.nerdy('laugh'); o.uc((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, T('Kaydılar!', 'They slipped!'), { boy: 30, renk: SARI }); await o.oyn(620, p => { const k = Math.sin(p * Math.PI) * 46; a.x = ara(pa[0], pb[0], p); a.y = ara(pa[1], pb[1], p) - k; b.x = ara(pb[0], pa[0], p); b.y = ara(pb[1], pa[1], p) + k; }, { yum: 'ic' });[a.x, a.y] = pb;[b.x, b.y] = pa;[a.i, b.i] = [b.i, a.i]; a.h = b.h = 0; kilit = false; tasi = false;
  }
  async function ac(k) {
    if (kilit || !k || k.bul || acik.includes(k)) return; acik.push(k); o.ses('tik'); o.titre(8); o.oyn(200, p => { k.a = p; }); if (acik.length < 2) return; kilit = true; hamle++; const [a, b] = acik; await o.bekle(300);
    if (a.ad === b.ad) { zincir++; const s = Math.max(40, 200 - Math.round((o.t - tur) * 1.6)) * (1 + (zincir - 1) * .5) * (1 + el * .25); a.bul = b.bul = o.t; o.ekle(Math.round(s / 10) * 10, (a.x + b.x) / 2, (a.y + b.y) / 2, { boy: 38 }); o.ses('dogru', zincir); [a, b].forEach(k => o.sac(k.x, k.y, 12, { renk: [k.f, '#fff', SARI], v: 330 })); acik = []; if (zincir > 1) o.nerdy(zincir > 2 ? 'dance' : 'clap'); await o.bekle(200); if (kart.every(k => k.bul)) { const bonus = Math.max(0, 300 - yanlis * 30) + 100; o.ekle(bonus, W / 2, H / 2, { boy: 60, renk: SARI }); o.ses('tepe'); await o.bekle(1000); kur(); return; } kilit = false; }
    else { zincir = 0; yanlis++; toplamY++; bilgi(); await o.bekle(o.hiz > 1 ? 60 : 620); o.ses('tok'); await Promise.all([a, b].map(k => o.oyn(200, p => { k.a = 1 - p; }))); acik = []; kilit = false; if (yanlis % 3 === 0) await takas(); bilgi(); }
  }
  const bul = p => kart.find(k => Math.abs(p.x - k.x) < B * .47 && Math.abs(p.y - k.y) < B * .57), hafiza = new Map();
  return {
    kare() { if (el < 0) kur(); }, bas(p) { ac(bul(p)); }, gez(p) { o.tuval.style.cursor = !kilit && bul(p) && !bul(p).bul ? 'pointer' : ''; },
    tus(e) { const [a, b] = EL[Math.max(0, el)], d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -a, ArrowDown: a }[e.key]; if (d) { im = im < 0 ? 0 : (im + d + a * b) % (a * b); } else if ((e.key === ' ' || e.key === 'Enter') && im >= 0) ac(kart.find(k => k.i === im)); },
    bot() { if (kilit) return; if (tasi) return; const l = kart.filter(k => !k.bul && !acik.includes(k)); for (const k of acik) hafiza.set(k, k.ad); if (acik.length === 1) { const e = l.find(k => hafiza.has(k) && k.ad === acik[0].ad && Math.random() < .85); return ac(e || l[Math.floor(Math.random() * l.length)]); } const bil = l.filter(k => hafiza.has(k)), c = bil.find(k => bil.some(m => m !== k && m.ad === k.ad)); ac(c && Math.random() < .85 ? c : l.filter(k => !hafiza.has(k))[0] || l[0]); },
    ciz(x) {
      o.zemin('a', x => { x.fillStyle = HV.ortu || '#12a59b'; x.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#ffffff14' : '#00000010'; x.fillRect(i * W / 9, 0, W / 9, H); } tahta(x, 10, ust, W - 20, H - ust - 12, '#d9a066', 26); });
      const h = B / .82; for (const k of kart.slice().sort((a, b) => a.h - b.h)) {
        const w = Math.cos(kis(k.a) * Math.PI), on = w < 0, bitti = k.bul ? kis((o.t - k.bul) / .4) : 0, s = k.bul ? 1 + Math.sin(bitti * Math.PI) * .16 : k.h ? 1.08 : 1;
        yer(x, k.x, k.y, x => { x.globalAlpha = k.bul ? 1 - bitti * .5 : 1; const a = B * .9, b = h * .92; kut(x, -a / 2, -b / 2 + 7 + k.h * 10, a, b, 16, '#6e442066'); x.scale(Math.max(.03, Math.abs(w)), 1); kut(x, -a / 2, -b / 2, a, b, 16, '#fffaf0'); if (on) { kut(x, -a / 2 + 6, -b / 2 + 6, a - 12, b - 12, 11, k.f); esya(x, k.ad, 0, 0, a / 118); } else { kut(x, -a / 2 + 6, -b / 2 + 6, a - 12, b - 12, 11, MERCAN); x.save(); x.beginPath(); x.roundRect(-a / 2 + 6, -b / 2 + 6, a - 12, b - 12, 11); x.clip(); x.fillStyle = '#ff8a6d'; for (let i = -4; i < 5; i++) { x.beginPath(); x.moveTo(i * 26, -b); x.lineTo(i * 26 + 13, -b); x.lineTo(i * 26 + 13 + b, b); x.lineTo(i * 26 + b, b); x.fill(); } x.restore(); dai(x, 0, 0, a * .27, '#fffaf0'); gozluk(x, 0, -2, a * .1, a * .11, { bx: k.h ? Math.sin(o.t * 20) : Math.sin(o.t + k.i) * .7, by: .2 }); x.strokeStyle = LACI; x.lineWidth = 3; x.beginPath(); x.arc(0, a * .1, a * .06, .2, Math.PI - .2); x.stroke(); } if (im === k.i) { x.strokeStyle = LACI; x.lineWidth = 6; x.beginPath(); x.roundRect(-a / 2, -b / 2, a, b, 16); x.stroke(); } }, { s, r: k.h ? Math.sin(o.t * 24) * .05 : 0 });
      }
    },
  };
}
