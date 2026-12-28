// Yengeç Kavşağı: tabela yeşile dönünce bas, kaplumbağa geçsin. Yazıya değil renge bak.
import { LACI, YESIL, KIRMIZI, SARI, MOR, MAVI, dai, eli, kut, cz, yazi, yer, kis, YUM, gozluk, koyu, acik, sv, yildiz } from '../cizgi.js?v=20';
import { afis, palmiye } from '../sahneler.js?v=20';
const KAP = 12, RENK = { yesil: YESIL, kirmizi: KIRMIZI, sari: '#f5b21c', mor: MOR, mavi: MAVI };
export default function (o) {
  const { W, H, T, dik } = o, cx = W / 2, yol = H * (dik ? .76 : .78), TX = [H * (dik ? .285 : .335)][0] + (dik ? 20 : 26), R0 = dik ? 128 : 112, yazilar = { yesil: T('YEŞİL', 'GREEN'), kirmizi: T('KIRMIZI', 'RED'), sari: T('SARI', 'YELLOW'), mor: T('MOR', 'PURPLE'), mavi: T('MAVİ', 'BLUE') };
  let tur = -1, sira = [], tabela = { renk: 'sari', yazi: '', bas: 0 }, once = tabela, durum = 'bekle', bitis = 0, yesilZ = 0, sayi = 0, toplamMs = 0, enIyi = 9999, ceza = 0, kizgin = 0, yurek = 0; const kap = Array.from({ length: KAP }, () => ({ d: 'sira', x: 0, z: 0 }));
  const bilgi = () => o.bilgi([{ i: 'kap', m: `${Math.min(KAP, Math.max(1, tur + 1))}/${KAP}` }, { i: 'yildirim', m: sayi ? Math.round(toplamMs / sayi) + ' ms' : '–' }]);
  const cevir = (r, y) => { once = tabela; tabela = { renk: r, yazi: y, bas: o.t }; o.ses('tik'); };
  function yeniTur() {
    if (++tur >= KAP) { durum = 'son'; o.sonra(700, () => o.bitir({ satir: sayi ? T(`Ortalama tepkin ${Math.round(toplamMs / sayi)} ms, en hızlısı ${Math.round(enIyi)} ms`, `Average reaction ${Math.round(toplamMs / sayi)} ms, fastest ${Math.round(enIyi)} ms`) : T('Kaplumbağalar hâlâ kaldırımda bekliyor', 'The turtles are still waiting on the kerb'), ayrinti: { kaplumbaga: sayi, ortalama_ms: sayi ? Math.round(toplamMs / sayi) : 0, en_iyi_ms: sayi ? Math.round(enIyi) : 0 } })); return; }
    bilgi(); sira = []; const n = tur < 2 ? 1 + tur : 1 + o.ri(4), kotu = ['kirmizi', 'sari', 'mor', 'mavi']; let son = tabela.renk;
    for (let i = 0; i < n; i++) { let r = o.sec(kotu); while (r === son) r = o.sec(kotu); son = r; const y = tur < 2 ? '' : o.r() < .45 ? 'yesil' : o.r() < .5 ? o.sec(kotu) : 'bas'; sira.push([r, y, o.rs(.5, 1.15) - tur * .02]); }
    sira.push(['yesil', tur < 3 ? '' : o.r() < .3 ? 'kirmizi' : o.r() < .4 ? 'dur' : o.r() < .5 ? o.sec(kotu) : '', 1.25]); siradaki();
  }
  function siradaki() { const s = sira.shift(); cevir(s[0], s[1] === 'bas' ? T('BAS!', 'TAP!') : s[1] === 'dur' ? T('DUR!', 'STOP!') : yazilar[s[1]] || ''); if (s[0] === 'yesil') { durum = 'yesil'; yesilZ = o.t; } else durum = 'bekle'; bitis = o.t + s[2]; }
  function bas() {
    if (durum === 'son' || durum === 'ara' || o.t < ceza) return;
    if (durum === 'yesil') { const ms = Math.max(90, (o.simdi() - yesilZ) * 1000), p = Math.round(1000 * kis(1 - (ms - 200) / 950) ** 1.15 / 10) * 10; sayi++; toplamMs += ms; enIyi = Math.min(enIyi, ms); durum = 'ara'; kap[tur].d = 'gec'; kap[tur].z = o.t; o.ekle(p, cx, TX - R0 - 6, { renk: ms < 330 ? '#fff' : '#ffe08a', boy: 44 }); o.uc(cx, TX + R0 + 34, Math.round(ms) + ' ms', { boy: 26, yuk: 14 }); o.ses('dogru', ms < 300 ? 3 : 0); o.titre(18); o.sac(cx, TX, 16, { renk: ['#fff', SARI, YESIL], v: 380, t: 'yildiz', b: 7 }); if (ms < 300) { o.halka(cx, TX, R0 * 1.7, '#fff', 14); o.nerdy('cheer'); } bilgi(); o.sonra(620, yeniTur); }
    else { ceza = o.t + .45; kizgin = 1; o.ekle(-300, cx, TX - R0 - 6, { boy: 40 }); o.ses('yanlis'); o.titre([30, 40, 30]); o.sarsil(14); o.nerdy('no'); }
  }
  const tabelaCiz = (x, t, s) => {
    const c = RENK[t.renk], ye = t.renk === 'yesil';
    if (ye) yildiz(x, 0, 0, R0 * 1.12, koyu(c, .35), .9, 22, o.t * .25); else dai(x, 0, 6, R0, koyu(c, .4)); dai(x, 0, 0, R0 * .97, '#fffaf0'); dai(x, 0, 0, R0 * .86, c); x.globalAlpha = .28; x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.arc(0, 0, R0 * .7, Math.PI * 1.05, Math.PI * 1.45); x.stroke(); x.globalAlpha = 1;
    if (t.yazi) yazi(x, t.yazi, 0, 4, 46, '#fff', { gen: R0 * 1.42, kenar: 8, kenarRenk: koyu(c, .5) });
  };
  const kaplumbaga = (x, a, b, s, yuru, mutlu) => yer(x, a, b, x => { const z = yuru ? Math.sin(o.t * 16) * 5 : 0; eli(x, 0, 24, 36, 6, '#00000022'); [[-20, 16 + z], [16, 16 - z]].forEach(([p, q]) => eli(x, p, q, 9, 7, '#6fae5a')); eli(x, 38, -2, 14, 13, '#7fc068'); gozluk(x, 41, -7, 6.4, 6.6, { bx: .5, kapali: mutlu && !yuru }); x.fillStyle = '#2f8f4e'; x.beginPath(); x.arc(-2, 12, 31, Math.PI, 0); x.fill(); kut(x, -36, 9, 68, 8, 4, '#f3d58c'); [[-16, -2], [0, -11], [15, -2]].forEach(([p, q]) => dai(x, p, q, 6.4, '#4fb35a')); }, { s });
  return {
    kare(dt) {
      if (tur < 0) yeniTur(); kizgin = Math.max(0, kizgin - dt * 1.4); yurek = Math.max(0, yurek - dt);
      if ((durum === 'bekle' || durum === 'yesil') && o.t >= bitis) { if (durum === 'yesil') { durum = 'ara'; kap[tur].d = 'kaldi'; o.ses('duss'); o.uc(cx, TX - R0 - 6, T('Geç kaldın', 'Too late'), { renk: '#ffb3a6', boy: 36 }); o.sonra(620, yeniTur); } else siradaki(); }
    },
    bas, tus(e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) bas(); },
    bot() { if (durum === 'yesil' && o.t - yesilZ > .26 + Math.random() * .18) bas(); else if (durum === 'bekle' && Math.random() < .0008) bas(); },
    ciz(x) {
      o.zemin('a', x => { afis(x, W, H, H * .5, { gx: cx, gy: H * .42, gr: Math.max(R0 * 2.1, 230), kum: H * .6 }); palmiye(x, W * .1, H * .69, dik ? 1.1 : 1.25, 1); palmiye(x, W * .92, H * .67, dik ? .95 : 1.1, -1); kut(x, 0, yol - 34, W, 96, 0, '#5b6780'); kut(x, 0, yol - 40, W, 8, 0, '#fffaf0'); kut(x, 0, yol + 60, W, 8, 0, '#fffaf0'); for (let i = 0; i < 9; i++) kut(x, cx - 190 + i * 44, yol - 28, 25, 82, 4, '#fffaf0'); });
      const p = kis((o.t - tabela.bas) / .13), t = p < .5 ? once : tabela, w = Math.abs(Math.cos(p * Math.PI)), tut = tabela.renk === 'yesil' && durum !== 'bekle';
      const ky = TX + R0 + (dik ? 132 : 104), hop = durum === 'ara' && kap[tur]?.d === 'gec' ? Math.abs(Math.sin(o.t * 12)) * 12 : Math.sin(o.t * 3) * 2, sal = kizgin ? Math.sin(o.t * 50) * 8 * kizgin : 0;
      cz(x, [[cx, ky - 20], [cx, TX + R0 * .8]], '#7a4a2c', 12); yer(x, cx, TX, x => { x.scale(Math.max(.04, w), 1); tabelaCiz(x, t); }, { r: Math.sin(o.t * 2) * .02 + sal * .004 });
      yer(x, cx + sal, ky - hop, x => { const k = kizgin > .1; cz(x, [[-34, 14], [-60, 34]], '#c93a24', 7); cz(x, [[34, 14], [60, 34]], '#c93a24', 7); cz(x, [[-30, 24], [-48, 48]], '#c93a24', 7); cz(x, [[30, 24], [48, 48]], '#c93a24', 7); cz(x, [[34, -4], [58, -22], [52, -44]], '#ff6b4a', 11); cz(x, [[-34, -4], [-20, -30], [-6, -46]], '#ff6b4a', 11); sv(x, 'M44 -40C36 -60 50 -74 62 -70L56 -58L70 -60C74 -46 62 -34 44 -40Z', '#ff6b4a'); eli(x, 0, 8, 48, 34, k ? '#e23b3b' : '#ff6b4a'); eli(x, -12, -8, 22, 8, '#ffb09b88', -.2); gozluk(x, 0, -24, 15, 16, { by: k ? .4 : -.5 }); if (k) { cz(x, [[-30, -48], [-8, -40]], LACI, 6); cz(x, [[30, -48], [8, -40]], LACI, 6); } cz(x, k ? [[-10, 20], [0, 14], [10, 20]] : [[-12, 13], [-5, 19], [5, 19], [12, 13]], LACI, 5); sv(x, 'M-32 -44C-30 -66 30 -66 32 -44Z', '#3b5c80'); kut(x, -37, -47, 74, 9, 4, LACI); yildiz(x, 0, -54, 8, SARI); }, { s: dik ? 1.15 : 1 });
      const KS = dik ? .8 : .92, ar = dik ? 26 : 36, gecti = kap.filter(k => k.d === 'gec').length; let sol = 0, sag = 0;
      kap.forEach((k, i) => { if (k.d === 'gec') { const q = kis((o.t - k.z) / 1.1), h = W - 30 - (gecti - 1 - sag) * ar, bas0 = cx - 210; sag++; kaplumbaga(x, bas0 + (h - bas0) * YUM.ic(q), yol + 14, KS, q < 1, true); } }); for (let i = KAP - 1; i >= 0; i--) if (kap[i].d !== 'gec') { const s = i < Math.max(0, tur) ? null : i - Math.max(0, tur); if (s === null) { kaplumbaga(x, 24 + (sol++) * 18, yol - 58, KS * .6, false); } else kaplumbaga(x, Math.max(-60, cx - 226 - s * ar * 1.25), yol + 14, KS, false); }
      if (tur < 1 && durum !== 'son') yazi(x, T('Yeşilde bas!', 'Tap on green!'), cx, H - (dik ? 60 : 26), 34, LACI, { kenar: 8, kenarRenk: '#fffaf0' });
    },
  };
}
