// Bir maçın akışı: sıra kimde, vuruş, yargı, toplar yerine, sıradaki. Bilgisayara, yanındakine ve bağlantıdaki arkadaşa karşı aynı akış.
import { oda } from './oda.js?v=18'; import { IPTAL } from './sahne.js?v=18'; import { hedefler, yargila, grupOf, sekizde } from './kural.js?v=18'; import { geriKoy, beyazKoy } from './fizik.js?v=18'; import { T } from './dil.js?v=18'; import { ses } from './ses.js?v=18'; import { laf } from './rakipler.js?v=18'; import { esc } from './parca.js?v=18';
export const masadakiler = () => oda.l.filter(t => !t.cep).map(t => t.no);
export const FAUL = { beyaz: () => T('Beyaz cebe girdi', 'Cue ball potted'), bos: () => T('Hiçbir topa değmedi', 'No ball hit'), yanlis: () => T('Önce yanlış topa değdi', 'Wrong ball hit first'), bant: () => T('Hiçbir top banta değmedi', 'No ball reached a cushion') };
/** kim: [{ ad, tur: 'ben'|'rakip'|'uzak', r, al }]   once/sonra: vuruş öncesi ve sonrası kancalar */
export async function macOyna({ hud, d, kim, ciz, sonra, yolla }) {
  const kritik = m => ol => { const y = yargila(d, m, ol); return y.d.kazanan === null ? null : ol.find(e => e.t === 'cep' && e.a === (d.oyun === 9 ? 9 : 8)) ? (d.oyun === 9 ? 9 : 8) : null; }; let ilk = true;
  while (d.kazanan === null) {
    const o = d.sira, k = kim[o], masa = masadakiler(), h = hedefler(d, masa); ciz(d, masa); let v, ol, yer = null;
    if (k.tur === 'ben') {
      const b0 = oda.beyaz, tek = kim[1 - o].tur !== 'ben', el = d.el, yazi = d.acilis ? T(`${tek ? 'Açılış sende' : esc(k.ad) + ' açıyor'}. Beyazı çizginin gerisinde sürükleyebilirsin.`, `${tek ? 'Your break' : esc(k.ad) + ' to break'}. You can drag the cue ball behind the line.`) : el ? T(`${tek ? 'Beyaz sende' : 'Beyaz: ' + esc(k.ad)}. Sürükleyip istediğin yere koy.`, `${tek ? 'Ball in hand' : 'Ball in hand for ' + esc(k.ad)}: drag it anywhere.`) : sekizde(d, o, masa) && d.oyun === 8 ? T('Sıra 8 numarada!', 'Only the 8 ball left!') : tek ? (ilk || kim[1 - o].son ? T('Sıra sende', 'Your turn') : '') : T(`Sıra: ${esc(k.ad)}`, `${esc(k.ad)} to play`);
      if (yazi) hud.mesaj(yazi, el ? 'el' : '', el ? 5 : 1.7); if (kim[1 - o].son) ses('sira', 0); v = await oda.nisan({ hedef: h, el, a: d.acilis ? 0 : undefined, b0 }); hud.mesaj(''); v.yol0 = [oda.beyaz.x, oda.beyaz.y]; if (el) yer = v.yol0; const on = oda.onHesap(v); yolla?.({ v, yer, on }); if (oda.n) oda.n.yap('kiz', 3); ol = await oda.oynat(v, { on, kritik: kritik(masa)(on.ol) });
      // Canlı maçta iki taraf da ağdan iletilen fizik olaylarını yargılar.
      if (yolla) {
        ol = on.ol;
        for (const [i, { x, y, cep }] of on.l.entries()) Object.assign(oda.l[i], { x, y, cep });
      }
    } else if (k.tur === 'rakip') { hud.mesaj(T(`${esc(k.ad)} düşünüyor`, `${esc(k.ad)} is thinking`), 'sus', 1.8); ({ v, ol, yer } = await oda.rakipVur(d, k.r.sev, { kritik: kritik(masa) })); }
    else { hud.mesaj(T(`${esc(k.ad)} nişan alıyor`, `${esc(k.ad)} is aiming`), 'sus', 0); const m = await k.al(kritik(masa)); hud.mesaj(''); ({ v, ol, yer } = m); }
    ilk = false; const y = yargila(d, masa, ol), once = d; for (const n of y.geri) geriKoy(oda.l, n); if (oda.beyaz.cep) { beyazKoy(oda.l, y.d.el === 'mutfak'); if (!y.d.el && y.d.kazanan === null) y.d.el = 'masa'; } d = y.d; kim.forEach((q, i) => { q.son = i === o; });
    const seri = d.kazanan === null ? d.seri : Math.max(...d.vuruslar.slice(-1).map(q => q.n), once.seri + y.iyi.length); if (y.iyi.length) ses('iyi', seri); ciz(d, masadakiler());
    if (d.kazanan === null) {
      if (y.faul) { ses('faul'); hud.mesaj(`<b>${T('Faul', 'Foul')}</b> ${FAUL[y.faul]()}${d.el ? ` · ${kim[1 - d.sira].tur === 'ben' && kim[d.sira].tur === 'ben' ? T(`beyaz: ${esc(kim[d.sira].ad)}`, `cue ball: ${esc(kim[d.sira].ad)}`) : kim[d.sira].tur === 'ben' ? T('beyaz sende', 'you get the cue ball') : T('beyaz rakibinde', 'ball in hand for your opponent')}` : ''}`, 'faul', 3); } else if (y.verilen) hud.mesaj(kim[o].tur === 'ben' && kim[1 - o].tur !== 'ben' ? (y.verilen === 'duz' ? T('Düz toplar senin (1-7)', 'You are solids (1-7)') : T('Çizgili toplar senin (9-15)', 'You are stripes (9-15)')) : `${esc(kim[o].ad)}: ${y.verilen === 'duz' ? T('düz toplar', 'solids') : T('çizgili toplar', 'stripes')}`, 'grup', 3); else if (once.acilis && y.geri.includes(8)) hud.mesaj(T('8 açılışta girdi, yerine kondu', '8 on the break: it goes back'), '', 2.6); else if (y.iyi.length > 1 || seri >= 3) hud.mesaj(y.iyi.length > 1 ? T(`Tek vuruşta ${y.iyi.length} top!`, `${y.iyi.length} balls in one shot!`) : T(`Üst üste ${seri}!`, `${seri} in a row!`), 'iyi', 1.7);
      tepki(kim, o, y, seri); await sonra?.({ d, once, y, v, ol, o, yer }); await oda.bekle(y.faul ? .8 : .2);
    } else await sonra?.({ d, once, y, v, ol, o, yer });
  } return d;
}
let sonLaf = 0;
function tepki(kim, o, y, seri) { const i = kim.findIndex(k => k.tur === 'rakip'); if (i < 0 || !oda.n) return; const r = kim[i].r, n = oda.n, s = Math.random; let ne = null; if (o === i) { if (y.faul) { n.yap('uz', 2); if (s() < .5) ne = 'kacti'; } else if (y.iyi.length) { n.yap('sevin', 1.3); if (s() < .3) ne = 'soktu'; } else { n.yap('uz', 1.6); if (s() < .35) ne = 'kacti'; } } else if (y.faul) { n.yap('sevin', 1.5); if (s() < .6) ne = 'faul'; } else if (y.iyi.length > 1 || seri >= 3) { n.yap('sas', 1.6); ne = 'sen'; } else if (y.iyi.length) { n.yap(s() < .5 ? 'alkis' : 'sas', 1.5); if (s() < .3) ne = 'sen'; } if (ne && oda.z - sonLaf > 6) { sonLaf = oda.z; oda.konus(laf(r, ne), 2.8); } }
export { IPTAL, grupOf };
