// Maç: bilgisayara karşı ya da aynı cihazda iki kişi. Her vuruştan sonra kaydedilir, yarım kalan maç sürdürülür.
import { oda, odaya } from './oda.js?v=24'; import { IPTAL } from './sahne.js?v=24'; import { T } from './dil.js?v=24'; import { $, esc, topSvg, yuzSvg, nerdy, canlandir, simge, bildir, konfeti } from './parca.js?v=24'; import { D, sakla } from './kayit.js?v=24'; import { RAKIPLER, rakipAdi, laf, acikMi, benGor } from './rakipler.js?v=24'; import { Hud } from './hud.js?v=24'; import { macOyna } from './akis.js?v=24'; import { macKur } from './kural.js?v=24'; import { diz, topKur, dondur } from './fizik.js?v=24'; import { ses } from './ses.js?v=24'; import { vurusBak, macBak } from './cikartma.js?v=24'; import { kurallar } from './kurallar.js?v=24'; import { MEKAN } from './mekan.js?v=24';
import { hesapAdi, maciYaz, sahipKim } from './mac-gecmisi.js?v=24';
import { basla as sonucBasla } from '../../../ortak/js/sonuc.js?v=35';
/** Yanındaki arkadaşın karakteri; seninki dolaptan gelir */
export const BEN2 = { sev: 11, kod: 'arkadas', acik: '#8fe08a', renk: '#1f8f4d', yelek: '#1d2333', papyon: '#dd1f1f', sapka: 'kep', sapkaRenk: '#14522e', serit: '#ffe07a' };
const BEN3 = { ...BEN2, kod: 'arkadas2', acik: '#ffa27c', renk: '#e2542f' };
/** Sen de yeşilsen arkadaşın mercan rengi olur */
export const arkadas = () => (D.karakter.renk === 'cimen' ? BEN3 : BEN2);
const GR = { duz: [1, 2, 3, 4, 5, 6, 7], ciz: [9, 10, 11, 12, 13, 14, 15] };
/** Üstteki iki oyuncu levhası */
export function skorHtml(d, masa, kim) {
  const oy = (k, i) => { const g = d.grup[i], bitti = g && !GR[g].some(n => masa.includes(n)), l = d.oyun === 9 ? `${d.ist[i].sokus} ${T('top', 'balls')}` : g ? (bitti ? topSvg(8) + `<span>${T('Sıra sekizde', 'On the eight')}</span>` : GR[g].map(n => topSvg(n, masa.includes(n) ? '' : 'giden')).join('')) : `<span>${T('Açık masa', 'Open table')}</span>`; return `<div class="oyuncu ${i ? 'sag' : ''} ${d.sira === i && d.kazanan === null ? 'sira' : ''}">${yuzSvg(k.yuz)}<div><b>${esc(k.ad)}</b><div class="kalan">${l}</div></div></div>`; };
  return `<div class="skor">${oy(kim[0], 0)}${d.oyun === 9 ? `<div class="dokuz">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => topSvg(n, !masa.includes(n) ? 'giden' : n === Math.min(...masa.filter(q => q)) ? 'siradaki' : '')).join('')}</div>` : `<div class="skor-orta">${T('8 TOP', '8-BALL')}</div>`}${oy(kim[1], 1)}</div>`;
}
/** İstatistik satırları */
export const sayiHtml = (d, kim) => { const s = [[T('Sokulan top', 'Balls potted'), i => d.ist[i].sokus], [T('En uzun seri', 'Longest run'), i => d.ist[i].seri], [T('İsabet', 'Accuracy'), i => { const v = d.vuruslar.filter(q => q.o === i); return v.length ? '%' + Math.round(v.filter(q => q.n).length / v.length * 100) : '-'; }], [T('Faul', 'Fouls'), i => d.ist[i].faul]]; return `<div class="sayilar"><b>${esc(kim[0].ad)}</b><span></span><b>${esc(kim[1].ad)}</b>${s.map(([a, f]) => `<b>${f(0)}</b><span>${a}</span><b>${f(1)}</b>`).join('')}</div>`; };
export const topYaz = l => l.map(t => [t.no, +t.x.toFixed(5), +t.y.toFixed(5), t.cep]), topOku = l => l.map(([no, x, y, cep]) => { const t = { ...topKur(no, x, y), cep }; t.wx = Math.cos(no * 2.3); t.wy = Math.sin(no * 1.7); t.wz = .4; dondur(t, no * 1.3); t.wx = t.wy = t.wz = 0; return t; });
export default function (ana, { yol, soru, baslik, git }) {
  let k = null; if (yol[0] === 'devam') { k = D.mac; if (!k) { git(''); return; } } const oyun = k ? k.d.oyun : yol[0] === '9' ? 9 : 8, r = k ? (k.r ? RAKIPLER[k.r - 1] : null) : yol[1] === 'iki' ? null : RAKIPLER[(+yol[1] || 1) - 1] || RAKIPLER[0], mq = soru.get('m'), masa = k ? k.masa : mq && MEKAN[mq] && acikMi('masa', mq) ? mq : r ? r.masa : D.secim.masa, ad1 = k?.ad?.[0] || (r ? D.ad || T('Sen', 'You') : soru.get('a')?.slice(0, 16) || D.ad || T('1. oyuncu', 'Player 1')), ad2 = r ? rakipAdi(r) : k?.ad?.[1] || soru.get('b')?.slice(0, 16) || T('2. oyuncu', 'Player 2');
  baslik(r ? rakipAdi(r) : T('İki kişi', 'Two players')); const gor = benGor(), kim = [{ ad: ad1, tur: 'ben', yuz: gor, kisi: 'ben' }, r ? { ad: ad2, tur: 'rakip', r, yuz: r } : { ad: ad2, tur: 'ben', yuz: arkadas(), kisi: 'n' }];
  odaya(D.ayar.bakis === 'ust' ? 'ust' : 'vurus', { pay: { ust: 78, alt: 90, sag: 74, sol: 12 } }); oda.giy(masa, D.secim.takim, D.secim.ista); const q = r || arkadas(); oda.rakip(q, oda.nr === q && oda.n ? [oda.n.x, oda.n.z] : [1.88, .3]); oda.benim(gor, oda.ben ? null : [-1.88, -.3]); oda.istaDur(true); oda.istaDur(true, oda.ben);
  oda.kur(k ? topOku(k.l) : diz(oyun)); let d = k ? k.d : macKur(oyun, r ? 0 : D.ikiSira), once0 = Date.now(); oda.kenardaDur(0);
  const hud = new Hud(ana, { geri: r ? `#/rakip/${oyun}/${r.sev}` : '#/ikili', ust: '<div id="skor"></div>' }), ciz = (e, m) => { $('#skor', ana).innerHTML = skorHtml(e, m, kim); };
  let kapali = false, gecmis = k?.gecmis;
  const kaydet = e => { D.mac = { r: r?.sev || 0, masa, ad: [ad1, ad2], gecmis, d: { ...e, vuruslar: e.vuruslar.slice(-80) }, l: topYaz(oda.l) }; sakla(); if (!location.hash.startsWith('#/mac/devam')) history.replaceState(history.state, '', '#/mac/devam'); /* yenileme, dil ya da tema değişimi yeni maç açmasın */ };
  let sonC = []; const sonra = async s => { const ben = r ? s.o === 0 : true; if (ben) { D.ist.vurus++; D.ist.sokus += s.y.iyi.length; if (s.y.faul) D.ist.faul++; D.ist.enSokus = Math.max(D.ist.enSokus, s.once.seri + s.y.iyi.length); const c = vurusBak(s, s.d.kazanan !== null); if (s.d.kazanan !== null) sonC = c; sakla(); } if (s.d.kazanan === null) kaydet(s.d); if (r && s.d.kazanan === null && s.d.sira === 0 && s.o === 1) oda.kenardaDur(); };
  (async () => {
    if (!k && !D.gordu['k' + oyun]) { D.gordu['k' + oyun] = 1; sakla(); await kurallar(oyun); }
    if (kapali) return;
    gecmis ||= { id: crypto.randomUUID(), sahip: sahipKim(), bas: Date.now(), eksik_sure: !!k };
    // Bilet maçla birlikte saklanır; yarım kalan maç sonra aynı biletle biter. Maç başka hesapta başladıysa bilet alınmaz.
    const el = r && gecmis.sahip && gecmis.sahip === sahipKim() ? sonucBasla('ballnerd', String(oyun), { onceki: gecmis.bilet && { ...gecmis.bilet, sahip: gecmis.sahip } }) : null;
    if (el) gecmis.hesap = hesapAdi(); // maç sürerken başka sekmede hesap değişebilir
    void el?.bilet.then(b => { if (b && !kapali) { gecmis.bilet = { bilet: b.bilet, son: b.son }; if (D.mac?.gecmis === gecmis) sakla(); } });
    if (k) kaydet(d);
    if (r && !k) oda.konus(laf(r, 'selam'), 3.2); ses('tebesir'); d = await macOyna({ hud, d, kim, ciz, sonra });
    const bitis = Date.now();
    void maciYaz(d, { ...gecmis, tur: r ? 'bot' : 'ikili', seviye: r?.sev, bilet: el?.biletAl(), adlar: [ad1, ad2], taraf: r ? 0 : null,
      bitis, sure: Math.max(0, bitis - gecmis.bas) });
    D.mac = null; const kz = d.kazanan === 0; let yeni = []; if (!r) D.ikiSira = D.ikiSira ? 0 : 1;
    if (r) { const a = D.rakip[oyun + '-' + r.sev] ||= { g: 0, m: 0 }; a[kz ? 'g' : 'm']++; D.ist.mac++; if (kz) { D.ist.galip++; D.ist.seri++; D.ist.enSeri = Math.max(D.ist.enSeri, D.ist.seri); } else D.ist.seri = 0; yeni = macBak({ d, r, oyun, kz, sure: k ? 1e9 : Date.now() - once0 }); } yeni = [...sonC, ...yeni]; sakla();
    oda.kutla({ ben: kz ? 'sevin' : 'uz', n: kz ? (r ? 'uz' : 'alkis') : 'sevin' }); if (r) { oda.konus(laf(r, kz ? 'yenildi' : 'yendi'), 6); } if (kz || !r) { oda.konfeti(); ses('kazan'); } else ses('kaybet');
    const N = { sekiz: T('Sekiz numara yerini buldu.', 'The eight found its home.'), dokuz: T('Dokuz cebe girdi.', 'The nine is in.'), erken: kz ? T('Rakibin sekizi erken soktu.', 'Your opponent potted the eight early.') : T('Sekiz erken girdi.', 'The eight went in too early.'), sekizfaul: kz && r ? T('Rakibin sekizi faulle soktu.', 'Your opponent fouled on the eight.') : T('Sekiz faulle girdi.', 'The eight dropped on a foul.') }[d.neden], sonraki = r && kz && RAKIPLER[r.sev]; await oda.bekle(1.1);
    hud.kart.innerHTML = `<section class="sonuc" aria-label="${T('Maç sonucu', 'Match result')}"><div class="sonuc-ust">${nerdy(kz || !r ? 'cheer' : 'sad')}<div><h2>${r ? (kz ? T('Kazandın!', 'You win!') : T(`${ad2} kazandı`, `${ad2} wins`)) : T(`${esc(d.kazanan ? ad2 : ad1)} kazandı!`, `${esc(d.kazanan ? ad2 : ad1)} wins!`)}</h2><p>${N}</p></div></div>${sayiHtml(d, kim)}${yeni.length ? `<div class="kazanc">${yeni.map((y, i) => `<span style="animation-delay:${.3 + i * .15}s">${esc(y)}</span>`).join('')}</div>` : ''}<div class="sonuc-alt"><button type="button" class="dug ${sonraki ? '' : 'ana'}" data-yine>${simge('refresh', 18)}${T('Rövanş', 'Rematch')}</button>${sonraki ? `<a class="dug ana" href="#/rakip/${oyun}/${sonraki.sev}">${T('Sıradaki', 'Next')}: ${esc(rakipAdi(sonraki))}</a>` : ''}<a class="dug" href="#/">${T('Salon', 'Hall')}</a></div></section>`; canlandir(hud.kart); if (kz && r) konfeti(2.2); $('[data-yine]', ana).addEventListener('click', () => { const y = `mac/${oyun}/${r ? r.sev : 'iki'}?m=${masa}${r ? '' : `&a=${encodeURIComponent(ad1)}&b=${encodeURIComponent(ad2)}`}`; git(y); });
  })().catch(e => { if (e !== IPTAL) { console.error(e); bildir(T('Bir şey ters gitti, maç kaydedildi.', 'Something went wrong. Your match is saved.')); } });
  return () => { kapali = true; hud.kapat(); oda.temizle(); };
}

