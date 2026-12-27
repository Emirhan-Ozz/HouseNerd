// 8 top ve 9 top kuralları (WPA kurallarının sade hâli). 8 top yargıcı CueStrike'tan geldi.
export const grupOf = n => (n < 8 ? 'duz' : 'ciz'), oteki = o => 1 - o, tersi = g => (g === 'duz' ? 'ciz' : 'duz');
const ist = () => ({ sokus: 0, faul: 0, vurus: 0, acilis: 0, seri: 0, toplar: [], cepler: [], eski_vurus: 0 });
/** oyun: 8, 9 ya da 0 (tek kişilik, her top serbest) */
export const macKur = (oyun = 8, sira = 0) => ({ oyun, sira, grup: [null, null], acilis: true, el: 'mutfak', kazanan: null, neden: null, seri: 0, ist: [ist(), ist()], vuruslar: [] });
/** Oyuncu sekize mi kaldı? masa: masadaki top numaraları */
export const sekizde = (d, o, masa) => d.grup[o] !== null && !masa.some(n => n && n !== 8 && grupOf(n) === d.grup[o]);
/** Sıradaki oyuncunun önce değebileceği toplar */
export function hedefler(d, masa) { const l = masa.filter(n => n); if (!d.oyun) return l; if (d.oyun === 9) return [Math.min(...l)]; if (sekizde(d, d.sira, masa)) return [8]; const g = d.grup[d.sira]; return l.filter(n => n !== 8 && (!g || grupOf(n) === g)); }
/** Vuruşu yargılar: yeni durum ve ne olduğu */
export function yargila(d, masa, ol) {
  const o = d.sira, cep = [...new Set(ol.filter(e => e.t === 'cep').map(e => e.a))], top = cep.filter(n => n), i = ol.findIndex(e => e.t === 'top' && (e.a === 0 || e.b === 0)), ilk = i < 0 ? null : ol[i].a === 0 ? ol[i].b : ol[i].a;
  let faul = null; if (cep.includes(0)) faul = 'beyaz'; else if (ilk === null) faul = 'bos'; else if (d.acilis && d.oyun !== 9) faul = null; else if (!hedefler(d, masa).includes(ilk)) faul = 'yanlis'; else if (d.oyun && !d.acilis && !cep.length && !ol.slice(i + 1).some(e => e.t === 'bant')) faul = 'bant';
  let kazanan = null, neden = null, geri = [], grup = d.grup, verilen = null, iyi = [];
  if (d.oyun === 8) {
    const g8 = top.filter(n => n !== 8);
    if (top.includes(8)) { if (d.acilis) geri = [8]; else if (faul) { kazanan = oteki(o); neden = 'sekizfaul'; } else if (!sekizde(d, o, masa)) { kazanan = oteki(o); neden = 'erken'; } else { kazanan = o; neden = 'sekiz'; } }
    if (!d.acilis && !faul && !grup[o] && g8.length) { verilen = grupOf(g8[0]); grup = o ? [tersi(verilen), verilen] : [verilen, tersi(verilen)]; }
    if (!faul) iyi = top.filter(n => n === 8 ? kazanan === o : !grup[o] || grupOf(n) === grup[o]);
  } else if (d.oyun === 9) { if (top.includes(9)) { if (faul) geri = [9]; else { kazanan = o; neden = 'dokuz'; } } if (!faul) iyi = top; } else if (!faul) iyi = top;
  const surer = !faul && kazanan === null && (d.oyun === 8 && d.acilis ? top.length > 0 : iyi.length > 0), seri = d.seri + iyi.length;
  const yeni = { ...d, sira: surer || kazanan !== null || !d.oyun ? o : oteki(o), grup, acilis: false, el: faul && kazanan === null ? (d.acilis && d.oyun === 8 ? 'mutfak' : d.oyun || faul === 'beyaz' ? 'masa' : null) : null, kazanan, neden, seri: surer ? seri : 0, ist: d.ist.map((s, k) => (k !== o ? s : {
    sokus: s.sokus + iyi.length, faul: s.faul + (faul ? 1 : 0), vurus: s.vurus + 1,
    acilis: s.acilis + (d.acilis ? top.length : 0), seri: Math.max(s.seri, seri),
    toplar: [...(s.toplar || []), ...iyi], cepler: [...(s.cepler || []), ...top],
    eski_vurus: s.eski_vurus ?? (s.cepler ? 0 : s.vurus),
  })), vuruslar: [...d.vuruslar, { o, n: iyi.length, faul }] };
  return { d: yeni, o, faul, cep: top, iyi, verilen, surer, geri };
}
