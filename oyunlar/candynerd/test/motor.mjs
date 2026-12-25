// Kuralların sınaması: node test/motor.mjs
import { Motor, YATAY, DIKEY, KAZAN, ARI, DAHI, YUMURTA, KARAMEL, BISKUVI, ozelMi, enIyiHamle } from '../assets/js/motor.js';
let ok = 0, kotu = 0; const de = (ad, s) => { if (s) ok++; else { kotu++; console.log('KALDI', ad); } };
const kur = (s, x = {}) => new Motor({ w: s[0].length / 2, h: s.length, harita: s, renk: 5, hamle: 20, hedef: { r1: 99 }, ...x }, x.tohum || 5);
const tut = m => { for (let c = 0; c < m.n; c++) if (m.v[c] && !m.t[c] && !m.e[c]) return false; return true; };

{ // özel taş üretimi
  const S = ['2_3_1_4_5_', '1_1_4_1_1_', '3_4_5_2_3_', '4_5_2_3_4_', '5_2_3_4_5_'], m = kur(S), o = m.oyna(2, 7); const p = o.find(x => x.tur === 'patla');
  de('5li dahi yapar', p.yeni[0]?.t === DAHI && p.yeni[0].c === 7); de('5 şeker gitti', p.vurus.filter(v => v.ne === 'seker').length === 5); de('hedef 5 azaldı ya da daha çok', m.hedef[0].kalan <= 94); de('tahta doldu', tut(m)); de('hamle 19', m.hamle === 19);
}
{ const m = kur(['2_3_1_4_5_', '1_1_4_1_2_', '3_4_5_2_3_', '4_5_2_3_4_', '5_2_3_4_5_']), p = m.oyna(2, 7).find(x => x.tur === 'patla'); de('yatay 4lü dikey oklava', p.yeni[0]?.t === DIKEY); }
{ const m = kur(['2_1_3_4_', '3_1_4_5_', '1_4_2_3_', '4_1_5_2_', '5_3_2_4_']), p = m.oyna(8, 9).find(x => x.tur === 'patla'); de('dikey 4lü yatay oklava', p.yeni[0]?.t === YATAY); }
{ const m = kur(['2_3_1_4_', '1_1_4_5_', '3_4_1_2_', '4_5_1_3_', '5_2_3_4_']), p = m.oyna(2, 6).find(x => x.tur === 'patla'); de('L kazan yapar', p.yeni[0]?.t === KAZAN); }
{ const m = kur(['1_1_3_4_', '1_2_4_5_', '3_1_5_2_', '4_5_2_3_']), p = m.oyna(5, 9).find(x => x.tur === 'patla'); de('kare arı yapar', p.yeni[0]?.t === ARI && p.vurus.filter(v => v.ne === 'seker').length === 4); }
{ const m = kur(['2_3_4_5_', '3_4_5_2_', '4_5_2_3_']); de('geçersiz hamle', m.oyna(0, 1) === null && m.hamle === 20); de('uzak hamle', m.oyna(0, 5) === null); }
// özel taşların etkisi
{ const m = kur(['2_3_4_5_2_', '3_H_5_2_3_', '4_5_2_3_4_', '5_2_3_4_5_']), p = m.oyna(6).find(x => x.tur === 'patla'); de('yatay oklava satırı siler', p.vurus.filter(v => v.ne === 'seker').map(v => v.c).sort().join() === [5, 7, 8, 9].join()); }
{ const m = kur(['2_3_4_5_2_', '3_4_5_2_3_', '4_5_Z_3_4_', '5_2_3_4_5_', '2_3_4_5_2_']), p = m.oyna(12).find(x => x.tur === 'patla'); de('kazan 12 kare', p.vurus.filter(v => v.ne === 'seker').length === 12); }
{ const m = kur(['2_3_4_5_2_', '3_4_5_2_3_', '4_5_D_3_4_', '5_2_3_4_5_', '2_3_4_5_2_']), n = m.say(c => m.t[c] === 3), p = m.oyna(12, 13).find(x => x.tur === 'patla'); de('dahi rengi siler', p.vurus.filter(v => v.ne === 'seker').length === n && p.vurus.every(v => v.ne !== 'seker' || v.t === 3)); }
{ const m = kur(['2_3_4_5_2_', '3_4_5_2_3_', '4_5_D_D_4_', '5_2_3_4_5_', '2_3_4_5_2_']), p = m.oyna(12, 13).find(x => x.tur === 'patla'); de('iki dahi her şeyi siler', p.vurus.filter(v => v.ne === 'seker').length === 23); }
{ const m = kur(['2_3_4_5_2_', '3_4_5_2_3_', '4_5_D_H_4_', '5_2_3_4_5_', '2_3_4_5_2_']), p = m.oyna(12, 13).find(x => x.tur === 'patla'); de('dahi+oklava dönüştürür', p.vurus.filter(v => v.ne === 'donus').length >= 5); }
{ const m = kur(['2_3_4_5_2_', '3_4_5_2_3_', '4_5_H_V_4_', '5_2_3_4_5_', '2_3_4_5_2_']), p = m.oyna(12, 13).find(x => x.tur === 'patla'), s = new Set(p.vurus.filter(v => v.ne === 'seker').map(v => v.c)); de('oklava+oklava artı', [10, 11, 14, 3, 8, 18, 23].every(c => s.has(c))); }
{ const m = kur(['2_3_4_5_2_', '3_4_5_2_3_', '4_5_Z_H_4_', '5_2_3_4_5_', '2_3_4_5_2_']), p = m.oyna(12, 13).find(x => x.tur === 'patla'); de('kazan+oklava üç sıra', p.vurus.filter(v => v.ne === 'seker').length >= 19); }
{ const m = kur(['2_3_4_5_2_', '3_4_5_2_3_', '4_5_A_A_4_', '5_2_3_4_5_', '2_3_4_5_2_']), p = m.oyna(12, 13).find(x => x.tur === 'patla'); de('iki arı üç arı uçurur', p.ozel.filter(v => v.t === 'ucus').length === 3); }
// engeller
{ const m = kur(['2_3_1_4_', '1_1_4_5_', '3_b_5_2_', '4_5_2_3_'], { hedef: { biskuvi: 1 } }); m.oyna(2, 6); de('bisküvi komşu eşleşmeyle kırılır', m.e[9] === 0 && m.durum === 'kazandi'); }
{ const m = kur(['2_3_1_4_', '1_1_4_5_', '3_B_5_2_', '4_5_2_3_'], { hedef: { biskuvi: 1 } }); m.oyna(2, 6); de('iki kat bisküvi', m.hp[9] === 1 && !m.durum); }
{ const m = kur(['2_3_1_4_', '1u1U4_5_', '3_4_5_2_', '4_5_2_3_'], { hedef: { pudra: 2 } }); m.oyna(2, 6); de('pudra', m.p[4] === 0 && m.p[5] <= 1); }
{ const m = kur(['2_3_1_4_', 'p_1_4_5_', '3_4_5_2_', '4_5_2_3_']); m.t[4] = 1; const id = m.id[4]; m.oyna(2, 6); de('pamuk açılır, şeker kalır', m.e[4] === 0 && id > 0); }
{ const m = kur(['2_3_1_4_', '1_1_4_5_', '3_k_5_2_', '4_5_2_3_'], { hedef: { karamel: 1 } }); m.oyna(2, 6); de('karamel gider', m.durum === 'kazandi'); }
{ const m = kur(['2_3_1_4_5_', '1_1_4_5_2_', '3_4_5_2_3_', '4_5_2_3_4_', '5_2_3_4_k_'], { hedef: { karamel: 1 } }); m.oyna(2, 7); de('karamel yayılır', m.say(c => m.e[c] === KARAMEL) === 2 && m.hedef[0].kalan === 2); }
{ const m = kur(['2_3_1_4_', '1r1_4_5_', '3_4_5_2_', '4_5_2_3_'], { hedef: { recel: 1 } }), n = m.hedef[0].kalan; m.oyna(2, 6); de('reçel yayılır', m.j[5] && m.j[6] && m.hedef[0].kalan <= n - 2); }
{ const m = kur(['2_3_1_4_', '1_1_4_5_', '3_2_5_2_', '4_5_2_3_'], { hedef: { kavanoz: 1 }, kavanoz: { 9: [1, 1] } }); m.oyna(2, 6); de('kavanoz kendi rengiyle açılır', m.durum === 'kazandi'); }
{ const m = kur(['2_3_1_4_', '1_1_4_5_', '3_2_5_2_', '4_5_2_3_'], { hedef: { kavanoz: 1 }, kavanoz: { 9: [2, 1] } }); m.oyna(2, 6); de('kavanoz başka renkle açılmaz', m.e[9] !== 0 || m.durum === null); }
{ const m = kur(['2_3_1_4_', '1_1_4_5_', 'K_q_5_2_', 'q_q_2_3_'], { hedef: { kase: 1 } }); m.oyna(2, 6); de('kâse bir dalgada bir vuruş', m.hp[8] === 5); }
{ const m = kur(['2_3_1_4_', '3_o_4_5_', '1_1_5_2_', '4s5s1s3s'], { hedef: { yumurta: 1 } }); m.t[14] = 1; m.t[2] = 3; const o = m.oyna(14, 10); de('yumurta düşer', o && m.t.indexOf(YUMURTA) >= 8); }
{ const m = kur(['2_3_1_4_', '1_1_4_5_', '3_4_5_2_', '4_5_2_3_'], { bant: [[12, 13, 14, 15]] }), o = m.oyna(2, 6); de('bant yürür', o.some(x => x.tur === 'bant')); }
{ const m = kur(['2_3_1_4_', '1_1_4_5_', '3_4_5_2_', '4_5_2_3_'], { yercekimi: 'don' }); m.oyna(2, 6); de('yerçekimi döner', m.yon === 1 && tut(m)); }
// aynı tohum aynı oyun
{ const f = () => { const m = kur(['._._._._._._', '._._._._._._', '._._._._._._', '._._._._._._', '._._._._._._', '._._._._._._'], { tohum: 77 }); for (let i = 0; i < 8; i++) { const h = m.hamleler()[0]; m.oyna(h[0], h[1]); } return m.t.join() + m.puan; }; de('tekrarlanabilir', f() === f()); }
// rastgele uzun oyunlar: tahta hep dolu kalır, kimlikler tek, olay akışı tahtayla aynı sonuca varır
{
  const H = [['._._._#_._._._', '._b_._._._B_._', '._._p_._P_._._', 'k_._._o_._._._', '._._K_q_._._._', '._._q_q_._._._', '.s.s.s.s.s.s.s'], ['#_._._._._#_', '._._C_C_._._', '._#_#_#_#_._', '._._._._._._', '._u_._._r_._', '#_._._._._#_']]; let hata = '';
  for (let i = 0; i < 240 && !hata; i++) {
    const s = H[i % 2], m = kur(s, { tohum: i + 1, hamle: 25, hedef: { r1: 900, yumurta: i % 2 ? 0 : 3 }, yercekimi: i % 5 === 4 ? 'don' : undefined, bant: i % 3 === 2 && i % 2 ? [[18, 19, 20, 21, 22, 23]] : undefined, renk: 4 + i % 3 }), yer = new Map(); for (let c = 0; c < m.n; c++) if (m.t[c]) yer.set(m.id[c], c);
    while (!m.durum && !hata) {
      const l = m.hamleler(); if (!l.length) { hata = 'hamle yok'; break; } const h = l[Math.floor(m.rast() * l.length)], o = m.oyna(h[0], h[1]); if (!o) { hata = 'oynanmadı ' + h; break; }
      for (const x of o) {
        if (x.tur === 'degis') { yer.set(x.ia, x.b); yer.set(x.ib, x.a); } if (x.tur === 'patla') { for (const v of x.vurus) if (v.ne === 'seker' || v.ne === 'ozel') { if (yer.get(v.id) !== v.c) hata = `kayık ${v.ne} ${v.id} ${yer.get(v.id)}≠${v.c}`; yer.delete(v.id); } for (const y of x.yeni) yer.set(y.id, y.c); }
        if (x.tur === 'dus') for (const y of x.yol) yer.set(y.id, y.adim.at(-1)[1]); if (x.tur === 'bant') x.yol.forEach(([id, , c]) => { if (id) yer.set(id, c); }); if (x.tur === 'karamel') yer.delete(x.id); if (x.tur === 'karistir') x.yer.forEach(([id, c]) => yer.set(id, c)); if (x.tur === 'sepet') yer.delete(x.id);
      }
      for (let c = 0; c < m.n; c++) if (m.t[c] && yer.get(m.id[c]) !== c) hata = `tahta farklı kare ${c} tohum ${i + 1}`; if (yer.size !== m.say(c => m.t[c] > 0)) hata = 'fazla taş ' + (i + 1);
      if (m.gruplar().length && !m.durum && !m.b.yercekimi) hata = hata || (m.b.bant ? '' : 'eşleşme kaldı');
    }
  }
  de('240 rastgele oyun: ' + (hata || 'temiz'), !hata);
}
{ let t = performance.now(), n = 0; const m = kur(Array(8).fill('._._._._._._._._'), { hedef: { r1: 200 }, hamle: 40 }); while (!m.durum) { const h = enIyiHamle(m); m.oyna(h[0], h[1]); n++; } console.log(`akıllı hamle ${((performance.now() - t) / n).toFixed(1)} ms`); }
console.log(`${ok} geçti, ${kotu} kaldı`); process.exit(kotu ? 1 : 0);
