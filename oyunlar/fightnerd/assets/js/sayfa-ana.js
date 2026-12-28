// Kapak: çizgi romanın ön yüzü. Arkada bilgisayar gerçek bir sayfayı oynar.
import { D, alinir, bugun, fiyat } from './kayit.js?v=18'; import { T } from './dil.js?v=18'; import { $, simge, sayi, sor, azHareket } from './parca.js?v=18'; import { oda, odaAc } from './oda.js?v=18'; import { muzik } from './ses.js?v=18'; import { resim } from './resim.js?v=18'; import { SILAH } from './silahlar.js?v=18'; import { DUSMAN, KUTUK, TEMALAR } from './dusmanlar.js?v=18'; import { dunyaNo } from './dalgalar.js?v=18';
const AY = { tr: ['OCAK', 'ŞUBAT', 'MART', 'NİSAN', 'MAYIS', 'HAZİRAN', 'TEMMUZ', 'AĞUSTOS', 'EYLÜL', 'EKİM', 'KASIM', 'ARALIK'], en: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'] };
export const tarih = (g = bugun()) => { const [, a, d] = g.split('-').map(Number); return `${d} ${T(AY.tr, AY.en)[a - 1]}`; };
/** Çentikli çizgi roman patlaması */
export const patlak = (html, sinif = '', n = 18) => `<span class="patlak ${sinif}"><svg viewBox="-100 -100 200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M${Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI, u = i % 2 ? 74 : 92 + 7 * Math.sin(i * 5.3); return (Math.cos(a) * u).toFixed(1) + ' ' + (Math.sin(a) * u).toFixed(1); }).join('L')}Z"/></svg><span>${html}</span></span>`;
export const barkod = t => { let x = 0, d = ''; for (const c of t) { const v = c.charCodeAt(0); for (const k of [1 + v % 3, 1 + (v >> 2) % 2]) { d += `M${x} 0h${k}v30h-${k}z`; x += k + 1 + (v >> 1) % 2; } } return `<svg class="barkod" viewBox="0 0 ${x} 30" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`; };
export default async function (k, { gecerli }) {
  const Y = D.yarim, en = D.ist.enDalga, dn = dunyaNo(Math.max(1, en)), hedef = KUTUK[dn * 5 + 4], M = DUSMAN[hedef], al = alinir(), son = D.gun[bugun()];
  k.innerHTML = `<section class="kapak"><h1 class="kapak-ad" aria-label="FightNerd"><span aria-hidden="true">Fight</span><span aria-hidden="true">Nerd</span></h1>
    <aside class="kunye"><b>${T('SAYI', 'ISSUE')} ${D.ist.kosu + 1}</b><span>${tarih()}</span><span>${T('0 TL', 'FREE')}</span></aside>
    <p class="kapak-soz">${en ? T(`${M.ad[0]} geri dönüyor!`, `${M.ad[1]} returns!`) : ''}</p>
    ${en ? `<a class="rekor" href="#/skorlar">${patlak(`${T('Rekor', 'Best')}<b>${en}</b>${T('sayfa', 'pages')}`, 'sari')}</a>` : ''}
    <div class="kapak-alt"><div class="kapak-dug">${Y ? `<a class="dug dev ana" href="#/oyna/devam">${T(`${Y.dalga}. sayfadan devam et`, `Continue from page ${Y.dalga}`)}</a><a class="dug" id="yeniK" href="#/oyna">${T('Yeni koşu', 'New run')}</a>` : `<a class="dug dev ana" href="#/oyna">${T('Dövüşe başla', 'Start the fight')}</a>`}</div>
      <div class="kapak-kart"><a class="kk" href="#/kalemlik">${resim('s:' + D.silah, '', 160)}<span><small>${T('Elindeki', 'In hand')}</small><b>${T(...SILAH[D.silah].ad)}</b></span></a>
        <a class="kk mur" href="#/masa">${simge('murekkep')}<span><small>${T('Çalışma masası', 'Your desk')}</small><b>${al ? T(`${al} geliştirme alabilirsin`, `${al} upgrades ready`) : T(`${sayi(D.murekkep)} mürekkep`, `${sayi(D.murekkep)} ink`)}</b></span></a>
        <a class="kk gun" href="#/gunluk">${barkod('fn' + bugun())}<span><small>${T('Günün sayısı', 'Daily issue')}</small><b>${son ? T(`Bugün ${son.n}. sayfa`, `Page ${son.n} today`) : T('Henüz oynamadın', 'Not played yet')}</b></span></a></div>
      </div></section>`;
  $('#yeniK')?.addEventListener('click', async e => { e.preventDefault(); if (await sor(T('Yeni koşu', 'New run'), T(`${Y.dalga}. sayfadaki koşun burada biter. Topladığın mürekkep senin olur.`, `Your run on page ${Y.dalga} ends here. You keep the ink you earned.`), T('Yenisine başla', 'Start fresh'))) location.hash = '#/oyna'; });
  const caldir = () => muzik(TEMALAR[dn], .42, { guc: .8 }); document.addEventListener('fn:muzik', caldir); caldir();
  const [s, { Oyun, DT }, { Bot }] = await Promise.all([odaAc(), import('./motor.js?v=18'), import('./bot.js?v=18')]); if (!gecerli()) return () => { document.removeEventListener('fn:muzik', caldir); };
  let o, b, bi = 0, t = 0; const kur = () => { o = new Oyun({ tohum: Math.floor(Math.random() * 1e6), silah: D.silah, masa: { can: 6, hasar: 4 } }); o.dalga = dn * 5 + Math.floor(Math.random() * 3); o.lutufEkle(['w_vur', 'c_vur', 's_vur', 'b_vur', 'k_vur'][Math.floor(Math.random() * 5)], 1); o.gec(); b = new Bot(o, { us: .85, tohum: 3 }); s.nerdy.silahTak(D.silah); s.kaydir(); isle(); };
  const isle = () => { for (const q of o.olaylar.splice(0)) s.olay(q, o); }; kur(); const dar = () => innerWidth < 760;
  // Kahraman kapağın boş yarısında dursun
  const yer = () => { const h = dar(); s.kaydir(h ? 0 : .2, h ? .01 : .13); }; yer(); const rz = new ResizeObserver(yer); rz.observe(document.getElementById('saha')); s.menu = { x: 0, z: 5, zom: .6, eg: .5, ya: 0 };
  oda.kare = dt => { t += dt; bi += dt * .85; while (bi >= DT) { bi -= DT; o.p.can = Math.max(o.p.can, o.p.tam * .6); s.once(o); if (o.faz === 'secim') b.sec(); else o.adim(b.adim()); if (o.faz === 'odul' || o.faz === 'bitti') { o.gruplar = o.plan.gruplar.map(g => g.slice()); if (!o.gruplar.length) o.gruplar = [[['yazim', null], ['yazim', null]]]; o.odul = null; o.faz = 'dalga'; o.grupB = 1; o.p.can = o.p.tam; s.kapat(); } isle(); } const p = o.p; s.menu = { x: p.x, z: p.z, zom: dar() ? .56 : .5, eg: .46 + Math.sin(t * .13) * .07, ya: azHareket() ? .2 : Math.sin(t * .11) * .7 }; s.ciz(o, dt, bi / DT); };
  return () => { rz.disconnect(); document.removeEventListener('fn:muzik', caldir); s.temizle(); };
}
