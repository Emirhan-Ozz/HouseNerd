// Pasta: on kat, her katta 20 durak. En altta liman, en tepede uzay.
import { D, katYildiz, toplamYildiz } from './kayit.js?v=19';
import { T } from './dil.js?v=19';
import { $, $$, nerdy, simge, pencere, yildizlar, sayi, damla, azHareket } from './parca.js?v=19';
import { seker, adi } from './sekerler.js?v=19';
import { BOLUMLER } from './bolumler.js?v=19';
import { KATLAR, katAd, katNo, TANITIM } from './katlar.js?v=19';
import { katSeker } from './sahne.js?v=19';
import { SEKERLER } from './sekerler.js?v=19';
import { esikYazi } from './bolum-listesi.js?v=19';

/** 20 durağın yeri: alttan yukarı kıvrılan yol (kutunun yüzdesi) */
const DURAK = Array.from({ length: 20 }, (_, i) => { const s = i / 4 | 0, k = i % 4, sag = s % 2 === 0, x = 15 + (sag ? k : 3 - k) * 23.3 + (s % 2 ? 1.5 : -1.5), y = 90 - s * 17.6 - (k === 0 || k === 3 ? 0 : 4.6) - (k === 3 ? 3.4 : 0) + (k === 0 && s ? 3.4 : 0); return [x, y]; });
const yolD = () => { const p = DURAK.map(([x, y]) => [x * 10, y * 8]); let d = `M${p[0][0]} ${p[0][1]}`; for (let i = 0; i < 19; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; d += `C${(b[0] + (c[0] - a[0]) / 5).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 5).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 5).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 5).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; } return d; };
/** Hedefin çizimi ve adı */
export function hedefAd(tip, sek, b) { if (tip[0] === 'r' && tip.length === 2) { const a = sek[tip[1] - 1]; return [a, adi(a)]; } if (tip === 'kavanoz') { const r = Object.values(b.kavanoz || {})[0]?.[0] || 1; return [`kavanoz${SEKERLER.indexOf(sek[r - 1]) + 1}-1`, adi('kavanoz')]; } return [tip, adi(tip)]; }
export const hedefSayisi = b => { const say = (f, z) => b.harita.reduce((t, s) => { for (let i = 0; i < s.length; i += 2) if (s[i] !== '#' && f(s[i], s[i + 1])) t++; return t; }, 0); return Object.entries(b.hedef).map(([t, n]) => [t, t === 'pudra' ? say((a, z) => z === 'u' || z === 'U') : t === 'recel' ? say((a, z) => z !== 'r') : t === 'karamel' ? say(a => a === 'k') : n]); };

/** Bölümün sipariş fişi */
export function bolumPencere(n, git) {
  const b = BOLUMLER[n - 1], kat = katNo(n), sek = katSeker(kat), e = D.bolum[n], y = TANITIM[n];
  const p = pencere(`<div class="fis-ust" style="background-image:url(assets/img/kat/${kat}.svg?v=19)"><span>${T('Sipariş', 'Order')} No ${n}</span></div><div class="fis-govde"><h2>${T(`Bölüm ${n}`, `Level ${n}`)}</h2><p class="fis-ad">${T(...b.ad)} · ${katAd(kat)}</p>${e ? yildizlar(e.y, 'orta') + `<dl class="fis-re" aria-label="${T('En iyi geçiş', 'Best run')}">${[[T('Puan', 'Score'), e.p], [T('Hamle', 'Moves'), e.h], [T('Kombo', 'Chain'), e.k]].map(([a, v]) => `<div><dt>${a}</dt><dd>${v ? sayi(v) : '–'}</dd></div>`).join('')}</dl>` : ''}
    <ul class="fis-hedef">${hedefSayisi(b).map(([t, k]) => { const [ad, isim] = hedefAd(t, sek, b); return `<li>${seker(ad)}<span>${isim}</span><b>${k}</b></li>`; }).join('')}<li class="fis-hamle">${simge('hedef', 26)}<span>${T('Hamle', 'Moves')}</span><b>${b.hamle}</b></li></ul>
    ${esikYazi(b, e?.p)}
    ${y ? `<div class="fis-yeni">${seker(y[0])}<p><b>${T('Yeni:', 'New:')} ${T(...y[1])}</b> ${T(...y[2])}</p></div>` : ''}
    <button type="button" class="ambalaj kucuk" data-kapat="oyna" autofocus><span>${T('Oyna', 'Play')}</span></button></div>`, { sinif: 'fis-pencere', ad: T(`Bölüm ${n}`, `Level ${n}`) });
  p.soz.then(v => { if (v === 'oyna') { sessionStorage.setItem('cn-gordu', n); git('oyna/' + n); } });
}

export default function (kok, { yol, baslik, git }) {
  baslik(T('Pasta', 'Cake')); const n0 = Math.min(D.acik, 200), hepsi = D.acik > 200, simdi = katNo(n0);
  const durak = (n, i) => { const e = D.bolum[n], ac = n <= D.acik, s = n === n0 && !hepsi, buyuk = i === 19; return `<button type="button" class="durak${e ? ' bitti' : ''}${s ? ' simdi' : ''}${ac ? '' : ' kilitli'}${buyuk ? ' patron' : ''}" data-n="${n}" style="left:${DURAK[i][0]}%;top:${DURAK[i][1]}%" ${ac ? '' : 'aria-disabled="true"'} aria-label="${T(`Bölüm ${n}`, `Level ${n}`)}${e ? T(`, ${e.y} yıldız`, `, ${e.y} stars`) : ac ? '' : T(', kilitli', ', locked')}"><span>${n}</span>${e ? yildizlar(e.y) : ''}</button>`; };
  const katHtml = k => { const K = KATLAR[k - 1], ac = D.acik > (k - 1) * 20, y = katYildiz(k), gec = Math.max(0, Math.min(19, D.acik - (k - 1) * 20 - 1)); return `<section class="kat${ac ? '' : ' kapali'}" id="kat-${k}" style="--r:${K.r};--k:${K.k};--en:${100 - (k - 1) * 4.2}%" aria-label="${katAd(k)}">
      <div class="kat-ic"><img src="assets/img/kat/${k}.svg?v=19" alt="" loading="lazy" width="1200" height="1000">
        <svg class="yol" viewBox="0 0 1000 800" preserveAspectRatio="none" aria-hidden="true"><path d="${yolD()}" class="y1"/><path d="${yolD()}" class="y2"/>${ac ? `<path d="${yolD()}" class="y3" pathLength="19" stroke-dasharray="${gec} 40"/>` : ''}</svg>
        ${DURAK.map((_, i) => durak((k - 1) * 20 + i + 1, i)).join('')}${ac && k === simdi && !hepsi ? `<div class="burada" style="left:${DURAK[(n0 - 1) % 20][0]}%;top:${DURAK[(n0 - 1) % 20][1]}%">${nerdy('wave')}</div>` : ''}
        ${ac ? '' : `<p class="kilit">${simge('lock', 20)}${T(`${(k - 1) * 20}. bölümü bitirince açılır`, `Opens after level ${(k - 1) * 20}`)}</p>`}</div>
      ${damla(K.krema, k * 5 + 2, 'kat-krema')}<h2 class="kat-ad"><span>${k}</span>${katAd(k)}<small>${seker('yildiz')}${y}/60</small></h2></section>`; };
  kok.innerHTML = `<div class="gok" aria-hidden="true">${'<i></i>'.repeat(14)}</div><h1 class="gizli">${T('Pastanın katları ve bölümler', 'Cake tiers and levels')}</h1>
    <div class="pasta">${KATLAR.map((_, i) => katHtml(i + 1)).join('')}<div class="susler" aria-hidden="true">${seker('horoz')}${hepsi ? nerdy('cheer') : seker('dahi')}${seker('nane')}</div></div><div class="ayak" aria-hidden="true"><i></i></div>
    <nav class="kat-menu" aria-label="${T('Katlar', 'Tiers')}">${KATLAR.map((K, i) => `<button type="button" data-kat="${i + 1}" style="--r:${K.r};--g:${26 + (10 - i) * 3.4}px" title="${katAd(i + 1)}" aria-label="${katAd(i + 1)}"${D.acik > i * 20 ? '' : ' class="kapali"'}>${i + 1}</button>`).reverse().join('')}</nav>
    <p class="toplam">${seker('yildiz')}<b>${toplamYildiz()}</b>/600</p>${hepsi ? '' : `<button type="button" class="dug ana devam" data-n="${n0}">${T(`Bölüm ${n0}`, `Level ${n0}`)}${simge('play', 16)}</button>`}`;
  const gitKat = (k, yum) => { const e = $('#kat-' + k, kok); e?.scrollIntoView({ block: 'center', behavior: yum && !azHareket() ? 'smooth' : 'instant' }); };
  kok.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.kat) return gitKat(+b.dataset.kat, true); if (b.dataset.n) { const n = +b.dataset.n; if (n > D.acik) { b.animate?.([{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '8deg' }, { rotate: '0deg' }], 260); return; } bolumPencere(n, git); } });
  if (yol[0]) gitKat(+yol[0]); else { const s = $('.durak.simdi', kok) || $('#kat-10', kok); s.scrollIntoView({ block: 'center', behavior: 'instant' }); }
  const io = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { $$('.kat-menu button', kok).forEach(b => b.classList.toggle('burda', 'kat-' + b.dataset.kat === x.target.id)); $('.gok', kok).dataset.k = Math.ceil(x.target.id.slice(4) / 2); } }), { rootMargin: '-48% 0px -48% 0px' }); $$('.kat', kok).forEach(k => io.observe(k));
  return () => io.disconnect();
}
