// Vızıltı: piknik örtüsüne konan sinekleri kovala. Arılar komşumuz, onlara dokunma.
import { LACI, SARI, MERCAN, PI2, dai, eli, kut, cz, yazi, yer, kis, uzak, YUM, koyu } from '../cizgi.js?v=23';
import { ESYA, parca, esya } from '../esya.js?v=23';
import { HV } from '../sahneler.js?v=23';
const SURE = 45;
export default function (o) {
  const { W, H, T, dik, ust } = o, cx = W / 2, cy = (H + ust) / 2 + 6, TW = dik ? 520 : Math.min(W - 160, 860), TH = dik ? H - ust - 120 : H - ust - 70, X0 = cx - TW / 2, Y0 = cy - TH / 2;
  const yemek = (dik ? [['karpuz', .27, .16], ['kiraz', .74, .22], ['dondurma', .3, .5], ['ananas', .74, .54], ['elma', .28, .84], ['cilek', .72, .85]] : [['karpuz', .14, .27], ['dondurma', .38, .7], ['ananas', .63, .27], ['kiraz', .87, .7], ['cilek', .14, .78], ['elma', .87, .22]]).map(([ad, a, b]) => ({ ad, x: X0 + a * TW, y: Y0 + b * TH, c: 100 }));
  let kalan = SURE, bocek = [], sonra = .5, zincir = 0, enZincir = 0, vurus = 0, bosa = 0, ari = 0, tokat = null, basladi = false; const izler = [];
  const bilgi = () => o.bilgi([{ i: 'saat', m: Math.ceil(kalan) + '', r: kalan < 10 }, { i: 'zincir', m: '×' + (1 + Math.min(4, Math.floor(zincir / 5))) }]);
  function dogur() {
    const g = SURE - kalan, z = o.r(), tur = z < .17 + g * .002 ? 'ari' : z > .955 ? 'altin' : z > .86 && g > 10 ? 'iri' : 'sinek', yan = o.ri(4), b = { tur, x: yan === 0 ? -40 : yan === 1 ? W + 40 : o.rs(0, W), y: yan === 2 ? ust - 20 : yan === 3 ? H + 40 : o.rs(ust, H), h: yemek[0], a: 0, z: o.r() * 9, can: tur === 'iri' ? 2 : 1, hal: 'uc', sure: 0, hiz: (tur === 'altin' ? 330 : tur === 'iri' ? 130 : 185) * (1 + g * .013), s: tur === 'iri' ? 1.05 : tur === 'altin' ? .62 : .74 };
    b.h = o.sec(yemek.filter(y => y.c > 0).length ? yemek.filter(y => y.c > 0) : yemek); b.kx = o.rs(-34, 34); b.ky = o.rs(-30, 26); bocek.push(b);
  }
  function vur(p) {
    tokat = { x: p.x, y: p.y, t: o.t }; let en = null, eu = 1e9; for (const b of bocek) { const u = uzak(p.x, p.y, b.x, b.y) - (b.s * 26); if (u < 30 && u < eu) { eu = u; en = b; } }
    if (!en) { bosa++; zincir = 0; o.ses('tok'); bilgi(); return; }
    if (en.tur === 'ari') { ari++; zincir = 0; en.hal = 'kac'; en.sure = 0; o.ekle(-150, en.x, en.y - 20); o.uc(en.x, en.y + 30, T('O arıydı!', 'That was a bee!'), { boy: 24, renk: '#ffe08a' }); o.ses('yanlis'); o.sarsil(12); o.titre([30, 30, 30]); o.nerdy('panic'); bilgi(); return; }
    if (--en.can > 0) { en.a = 1; en.hal = 'uc'; en.kx = o.rs(-40, 40); en.h = o.sec(yemek); en.x += o.rs(-70, 70); en.y += o.rs(-60, 60); o.ses('tok'); o.sac(en.x, en.y, 5, { renk: ['#fff'] }); return; }
    vurus++; zincir++; enZincir = Math.max(enZincir, zincir); const k = 1 + Math.min(4, Math.floor(zincir / 5)), n = { sinek: 20, iri: 60, altin: 150 }[en.tur] * k; bocek = bocek.filter(b => b !== en); o.ekle(n, en.x, en.y - 14, { renk: en.tur === 'altin' ? SARI : '#fff', boy: 28 + k * 4 }); o.sac(en.x, en.y, en.tur === 'altin' ? 22 : 9, { renk: en.tur === 'altin' ? [SARI, '#fff0b0'] : ['#3a4560', '#d8ecf6', '#e23b3b'], v: 300 }); o.halka(en.x, en.y, 56, '#ffffffcc', 8, .3); o.ses('patla', Math.min(8, zincir)); o.titre(14); if (en.tur === 'altin') { kalan = Math.min(SURE, kalan + 3); o.uc(en.x, en.y + 24, T('+3 saniye', '+3 seconds'), { boy: 22, renk: '#fff' }); o.nerdy('love'); } if (zincir % 10 === 0) o.nerdy('cheer'); izler.push({ x: en.x, y: en.y, o: 1 }); bilgi();
  }
  return {
    kare(dt) {
      if (!basladi) { basladi = true; bilgi(); } const es = Math.ceil(kalan); kalan -= dt; if (Math.ceil(kalan) !== es) { bilgi(); if (kalan < 5 && kalan > 0) o.ses('sayac'); } sonra -= dt; if (sonra <= 0) { dogur(); const g = SURE - kalan; sonra = Math.max(.24, .82 - g * .013) * o.rs(.7, 1.3); }
      for (const b of bocek) {
        b.z += dt; b.a = Math.max(0, b.a - dt * 3); if (b.hal === 'uc') { const tx = b.h.x + b.kx, ty = b.h.y + b.ky, u = uzak(b.x, b.y, tx, ty); if (u < 8) { b.hal = 'kon'; b.sure = b.tur === 'ari' ? o.rs(1, 2) : o.rs(1.6, 3); } else { const q = Math.min(u, b.hiz * dt); b.x += (tx - b.x) / u * q + Math.sin(b.z * 9) * 1.5; b.y += (ty - b.y) / u * q + Math.cos(b.z * 7) * 1.5; } }
        else if (b.hal === 'kon') { b.sure -= dt; if (b.tur !== 'ari' && b.h.c > 0) { b.h.c = Math.max(0, b.h.c - dt * (b.tur === 'iri' ? 13 : 5)); if (!b.h.c) { o.ses('duss'); o.uc(b.h.x, b.h.y, T('Yediler!', 'All gone!'), { renk: '#ffb3a6', boy: 28 }); } } if (b.sure <= 0) { b.hal = o.r() < .6 ? 'uc' : 'kac'; b.h = o.sec(yemek); b.kx = o.rs(-34, 34); b.ky = o.rs(-30, 26); } }
        else { b.y -= 420 * dt; b.x += Math.sin(b.z * 6) * 3; }
      }
      bocek = bocek.filter(b => b.y > ust - 90); for (const i of izler) i.o -= dt * .5; while (izler[0]?.o <= 0) izler.shift();
      if (kalan <= 0) { const c = Math.round(yemek.reduce((a, y) => a + y.c, 0) / yemek.length); if (c) o.ekle(c * 10, cx, cy, { boy: 60 }); o.sonra(700, () => 0); o.bitir({ satir: T(`${vurus} sinek, en uzun zincir ${enZincir}. Pikniğin %${c}'i kurtuldu`, `${vurus} flies, best streak ${enZincir}. You saved ${c}% of the picnic`), ayrinti: { sinek: vurus, zincir: enZincir, ari, piknik: c } }); }
    },
    bas: vur,
    bot() { if (Math.random() < .034) { const b = bocek.filter(b => b.tur !== 'ari' && b.hal !== 'kac')[0]; if (b) vur({ x: b.x + (Math.random() - .5) * 74, y: b.y + (Math.random() - .5) * 74 }); } },
    ciz(x) {
      o.zemin('a', x => {
        const cm = HV.cim || ['#7cc46a', '#64ad56', '#93d67f']; x.fillStyle = cm[0]; x.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { const a = (i * 229) % W, b = (i * 151) % H; cz(x, [[a - 5, b - 9], [a, b], [a + 5, b - 10]], i % 2 ? cm[1] : cm[2], 3.4); } for (let i = 0; i < 12; i++) esya(x, 'cicek', (i * 317 + 40) % W, i % 2 ? Y0 - 34 + (i % 3) * 8 : Y0 + TH + 30, .3, i);
        kut(x, X0 + 6, Y0 + 12, TW, TH, 20, HV.cim ? '#00000024' : '#3f7a3a55'); x.save(); x.beginPath(); x.roundRect(X0, Y0, TW, TH, 18); x.clip(); x.fillStyle = '#fffaf0'; x.fillRect(X0, Y0, TW, TH); const k = 46; x.fillStyle = '#ff6b4a66'; for (let a = X0; a < X0 + TW; a += k * 2) x.fillRect(a, Y0, k, TH); for (let b = Y0; b < Y0 + TH; b += k * 2) x.fillRect(X0, b, TW, k); x.restore(); x.strokeStyle = '#fffaf0'; x.lineWidth = 8; x.setLineDash([2, 13]); x.lineCap = 'round'; x.beginPath(); x.roundRect(X0 - 5, Y0 - 5, TW + 10, TH + 10, 22); x.stroke(); x.setLineDash([]);
        for (const y of yemek) { dai(x, y.x, y.y + 8, 74, '#14304a22'); dai(x, y.x, y.y, 74, '#eef3f5'); dai(x, y.x, y.y, 73, '#ffffff'); x.strokeStyle = '#9fd0d8'; x.lineWidth = 5; x.beginPath(); x.arc(y.x, y.y, 62, 0, PI2); x.stroke(); }
      });
      for (const y of yemek) { const p = y.c / 100; if (p > 0) yer(x, y.x, y.y, x => { x.save(); if (p < 1) { x.beginPath(); x.rect(-60, -60 + 120 * (1 - p) * .85, 120, 130); for (let i = 0; i < 5; i++) x.arc(-44 + i * 22, -60 + 120 * (1 - p) * .85, 12, 0, PI2); x.clip(); } parca(x, ESYA[y.ad]); x.restore(); }, { s: 1.12 }); else { [[-20, 6], [10, -14], [22, 16], [-6, 22]].forEach(([a, b]) => dai(x, y.x + a, y.y + b, 4, '#c98a4b')); } if (p < 1) { x.strokeStyle = p < .35 ? '#e23b3b' : '#4fb35a'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.arc(y.x, y.y, 70, -Math.PI / 2, -Math.PI / 2 + PI2 * p); x.stroke(); } }
      for (const i of izler) { x.globalAlpha = i.o * .35; dai(x, i.x, i.y, 13, '#5b8a3a'); dai(x, i.x + 12, i.y + 8, 5, '#5b8a3a'); x.globalAlpha = 1; }
      for (const b of bocek) { const kon = b.hal === 'kon', tit = Math.sin(o.t * 60 + b.z) * .16; eli(x, b.x + 8, b.y + (kon ? 14 : 40), 17 * b.s, 7 * b.s, '#14304a2e'); yer(x, b.x, b.y + (kon ? 0 : Math.sin(b.z * 8) * 5), x => { const l = ESYA[b.tur === 'ari' ? 'ari' : 'sinek']; x.save(); x.scale(1 + (kon ? tit * .3 : tit), 1); parca(x, l.slice(0, 1)); x.restore(); parca(x, l.slice(1)); if (b.tur === 'altin') { x.globalAlpha = .62; eli(x, 0, 12, 18, 26, SARI); x.globalAlpha = 1; for (let i = 0; i < 3; i++) dai(x, Math.cos(o.t * 4 + i * 2.1) * 44, Math.sin(o.t * 4 + i * 2.1) * 36, 4, SARI); } if (b.tur === 'iri') { kut(x, -16, -36, 32, 9, 3, LACI); kut(x, -10, -50, 20, 16, 3, LACI); kut(x, -10, -40, 20, 4, 0, MERCAN); } }, { s: b.s * (1 + b.a * .2), r: Math.sin(b.z * 5) * .12 }); }
      if (tokat) { const p = kis((o.t - tokat.t) / .3); if (p < 1) yer(x, tokat.x, tokat.y, x => { x.globalAlpha = p < .6 ? 1 : (1 - p) / .4; cz(x, [[18, 26], [74, 128]], '#7a4a2c', 11); x.save(); x.rotate(-.5); kut(x, -38, -44, 76, 80, 18, MERCAN); x.strokeStyle = '#ffd2a8'; x.lineWidth = 4; for (let i = -2; i < 3; i++) { x.beginPath(); x.moveTo(i * 14, -36); x.lineTo(i * 14, 28); x.moveTo(-30, i * 14 - 4); x.lineTo(30, i * 14 - 4); x.stroke(); } x.restore(); }, { s: 1.35 - .35 * YUM.cik(kis(p * 4)), r: (1 - kis(p * 5)) * .5 }); }
    },
  };
}
