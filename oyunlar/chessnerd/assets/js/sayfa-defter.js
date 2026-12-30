// Defterim: ortak maç geçmişi, yarım oyunlar, istatistikler ve başarımlar.
import { D, sakla, gunlukSeri } from './kayit.js?v=32';
import { T } from './dil.js?v=32';
import { kartSahne } from './arena.js?v=32';
import { $, esc, simge, nerdy, tarih, sor, bildir } from './parca.js?v=32';
import { RAKIPLER } from './rakipler.js?v=32';
import { kaydiSil } from '../../../ortak/js/sonuc.js?v=30';
import { kayittanOyun, oyunSonucu, sahipKim, satirIci, satrancGecmisi, sonucKaydi, suz, suzgec } from './gecmis.js?v=32';
import { anahtar, incelemeSil } from './inceleme-depo.js?v=32';
import { BASARIMLAR } from './basarim.js?v=32';
import { yaz } from './glicko.js?v=32';
import { oyunPgn } from './baglanti.js?v=32';

export default async function (ana, { yol, baslik }) {
  const s = ['basarim', 'sayilar'].includes(yol[0]) ? yol[0] : ''; baslik(T('Defterim', 'My games'));
  const sekme = `<h1>${T('Defterim', 'My games')}</h1><nav class="tabs">${[['', 'Oyunlar', 'Games'], ['sayilar', 'Sayılar', 'Stats'], ['basarim', 'Başarımlar', 'Achievements']].map(([y, tr, en]) => `<a href="#/defter${y ? '/' + y : ''}"${y === s ? ' class="active" aria-current="page"' : ''}>${T(tr, en)}</a>`).join('')}</nav>`;
  if (s === 'basarim') { const n = BASARIMLAR.filter(b => D.basarim[b[0]]).length; ana.innerHTML = `${sekme}<p class="muted">${n} / ${BASARIMLAR.length}</p><div class="basarimlar">${BASARIMLAR.map(([id, i, ad, an]) => `<div class="basarim${D.basarim[id] ? ' var' : ''}"><span class="madalya">${simge(i, 26)}</span><b>${T(...ad)}</b><small>${T(...an)}</small>${D.basarim[id] ? `<small class="tarih">${tarih(D.basarim[id])}</small>` : ''}</div>`).join('')}</div>`; return; }
  if (s === 'sayilar') return sayilar(ana, sekme);
  const sahip = sahipKim();
  const tamamlanan = await satrancGecmisi(sahip);
  if (!ana.isConnected) return;
  const l = [...tamamlanan, ...D.oyunlar.filter(o => !o.sonuc)
    .map(o => ({ ...sonucKaydi(o, sahip), durum: 'suruyor' }))].sort((a, b) => b.t - a.t);
  let adet = 30;
  ana.innerHTML = `${sekme}${suzgec(T)}${l.length ? `<button type="button" class="btn small" id="indir">${simge('down', 16)}${T('Hepsini PGN indir', 'Download all as PGN')}</button>` : ''}<div id="liste"></div>`;
  const ciz = () => {
    const y = suz(ana, l);
    $('#liste', ana).innerHTML = y.length ? `<div class="oyun-liste">${y.slice(0, adet).map(k => `<div class="oyun-satir">
      ${satirIci(k, T)}<button type="button" class="icon-btn" data-sil="${esc(k.id)}" aria-label="${T('Bu oyunu sil', 'Delete this game')}" title="${T('Sil', 'Delete')}">${simge('trash', 18)}</button></div>`).join('')}</div>
      ${y.length > adet ? `<button type="button" class="btn" id="daha">${T('Daha fazla', 'Show more')}</button>` : ''}`
      : `<div class="card empty-note">${kartSahne('forest', nerdy('read'))}<p>${l.length ? T('Bu süzgeçlere uyan oyun yok.', 'No games match these filters.') : T('Henüz kayıtlı oyun yok.', 'No saved games yet.')}</p>
        ${l.length ? '' : `<a class="btn primary" href="#/oyna">${T('İlk oyununu oyna', 'Play your first game')}</a>`}</div>`;
    ana.querySelectorAll('.nerdy').forEach(n => { if (!WN.nerdyKnown(n)) WN.nerdy(n, n.dataset.anim); });
  };
  ana.addEventListener('change', e => {
    if (e.target.closest('.hn-satranc-suz')) { adet = 30; ciz(); }
  });
  ana.addEventListener('click', async e => {
    const x = e.target.closest('[data-sil]');
    if (e.target.closest('#daha')) { adet += 30; ciz(); }
    else if (x) {
      const k = l.find(k => k.id === x.dataset.sil);
      if (!k || !await sor(T('Bu oyun silinsin mi?', 'Delete this game?'),
        T('Seçilen oyun bu tarayıcıdaki maç geçmişinden ve Defterim’den silinecek.',
          'The selected game will be removed from this browser’s match history and My games.'), T('Sil', 'Delete'), { tehlike: true })) return;
      if (k.sahip === sahip) {
        D.oyunlar = D.oyunlar.filter(o => o.id !== k.ayrinti.id); sakla();
      }
      await kaydiSil(k);
      const { bas, hamleler } = k.ayrinti;
      if (hamleler?.length) await incelemeSil(anahtar(k.sahip, bas, hamleler));
      l.splice(l.indexOf(k), 1); ciz();
    } else if (e.target.closest('#indir')) {
      const pgn = l.map(k => k.durum === 'suruyor' ? D.oyunlar.find(o => o.id === k.ayrinti.id) : kayittanOyun(k))
        .filter(o => o?.hamleler.length).map(o => { try { return oyunPgn(o); } catch { return ''; } }).filter(Boolean).join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([pgn], { type: 'application/x-chess-pgn' }));
      a.download = 'chessnerd-oyunlar.pgn'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      bildir(T('İndiriliyor', 'Downloading'));
    }
  });
  ciz();
}
function sayilar(ana, sekme) {
  const b = D.oyunlar.filter(o => o.tur === 'bot' && o.sonuc && !o.alistirma), say = l => ['kazandi', 'berabere', 'kaybetti'].map(d => l.filter(o => oyunSonucu(o) === d).length), S = D.bulmaca, top = say(b), isb = b.filter(o => o.isabet).map(o => o.isabet[o.ben === 'w' ? 0 : 1]);
  const cubuk = ([k, r, y]) => { const t = k + r + y || 1; return `<span class="kbk" role="img" aria-label="${T(`${k} galibiyet, ${r} beraberlik, ${y} yenilgi`, `${k} wins, ${r} draws, ${y} losses`)}"><i class="k" style="width:${k / t * 100}%"></i><i class="r" style="width:${r / t * 100}%"></i><i class="y" style="width:${y / t * 100}%"></i></span>`; };
  const cizgi = (g, birim) => { g = g.slice(-80); const en = Math.max(...g, 0) + 30, az = Math.min(...g, 9999) - 30; return g.length > 2 ? `<svg class="puan-cizgi" viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="${T('Rating’in gidişi', 'Rating over time')}"><path d="M${g.map((p, i) => `${(i / (g.length - 1) * 100).toFixed(2)} ${(40 - (p - az) / (en - az) * 40).toFixed(2)}`).join('L')}"/></svg><div class="puan-uc"><span>${az + 30}–${en - 30}</span><span>${`${g.length} ${birim}`}</span></div>` : `<p class="muted">–</p>`; };
  const kutu = (n, y) => `<div class="sayi"><b>${n}</b><span>${y}</span></div>`;
  ana.innerHTML = `${sekme}<div class="sayi-izgara">${kutu(top[0] + top[1] + top[2], T('oyun', 'games'))}${kutu(top[0], T('galibiyet', 'wins'))}${kutu(isb.length ? '%' + Math.round(isb.reduce((a, x) => a + x, 0) / isb.length) : '–', T('ortalama isabet', 'average accuracy'))}${kutu(S.cozulen, T('çözülen bulmaca', 'puzzles solved'))}${kutu(gunlukSeri(), T('günlük seri', 'daily streak'))}${kutu(D.firtina.en, T('Fırtına rekoru', 'Storm best'))}${kutu(D.seri.en, T('Seri rekoru', 'Streak best'))}</div>
    <div class="iki-kart"><section class="card"><h2>${T('Rakiplere karşı', 'Against each rival')}</h2><div class="rakip-tablo">${RAKIPLER.map((r, i) => { const x = say(b.filter(o => o.seviye === i + 1)); return `<div>${nerdy('still', '', r.tema)}<b>${T(...r.ad)}</b>${cubuk(x)}<small>${x.join(' / ')}</small></div>`; }).join('')}</div></section>
    <section class="card"><h2>${T('Bilgisayar rating’in', 'Your computer rating')}: ${D.bot.oyun ? yaz(D.bot) : '–'}</h2>${cizgi(D.bot.gecmis, T('oyun', 'games'))}</section>
    <section class="card"><h2>${T('Bulmaca rating’in', 'Your puzzle rating')}: ${yaz(S)}</h2>${cizgi(S.gecmis, T('bulmaca', 'puzzles'))}</section></div>`;
}
