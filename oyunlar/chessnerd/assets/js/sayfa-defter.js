// Defterim: kayıtlı oyunlar, istatistik, başarımlar. Her şey bu tarayıcıda.
import { D, sakla, gunlukSeri } from './kayit.js?v=13';
import { T } from './dil.js?v=13';
import { kartSahne } from './arena.js?v=13';
import { $, esc, simge, nerdy, tarih, sor, bildir } from './parca.js?v=13';
import { miniTahta } from './tahta.js?v=13';
import { RAKIPLER, rakipAdi } from './rakipler.js?v=13';
import { sonucYazi } from './ekran.js?v=13';
import { acilisAdi } from './acilislar.js?v=13';
import { Konum } from './satranc.js?v=13';
import { BASARIMLAR } from './basarim.js?v=13';
import { oyunPgn } from './baglanti.js?v=13';

const durum = o => (!o.sonuc ? 'suruyor' : !o.ben ? 'yok' : o.sonuc.kazanan === null ? 'berabere' : (o.sonuc.kazanan === 0) === (o.ben === 'w') ? 'kazandi' : 'kaybetti');
const acilis = o => { if (o.ac !== undefined) return o.ac; const k = new Konum(o.bas); let a = null; for (const u of o.hamleler.slice(0, 24)) { k.yap(k.uciOku(u)); a = acilisAdi(k.fen()) || a; } return a; };
export default function (ana, { yol, baslik }) {
  const s = ['basarim', 'sayilar'].includes(yol[0]) ? yol[0] : ''; baslik(T('Defterim', 'My games'));
  const sekme = `<h1>${T('Defterim', 'My games')}</h1><nav class="tabs">${[['', 'Oyunlar', 'Games'], ['sayilar', 'Sayılar', 'Stats'], ['basarim', 'Başarımlar', 'Achievements']].map(([y, tr, en]) => `<a href="#/defter${y ? '/' + y : ''}"${y === s ? ' class="active" aria-current="page"' : ''}>${T(tr, en)}</a>`).join('')}</nav>`;
  if (s === 'basarim') { const n = BASARIMLAR.filter(b => D.basarim[b[0]]).length; ana.innerHTML = `${sekme}<p class="muted">${n} / ${BASARIMLAR.length}</p><div class="basarimlar">${BASARIMLAR.map(([id, i, ad, an]) => `<div class="basarim${D.basarim[id] ? ' var' : ''}"><span class="madalya">${simge(i, 26)}</span><b>${T(...ad)}</b><small>${T(...an)}</small>${D.basarim[id] ? `<small class="tarih">${tarih(D.basarim[id])}</small>` : ''}</div>`).join('')}</div>`; return; }
  if (s === 'sayilar') return sayilar(ana, sekme);
  const l = D.oyunlar; let suz = 'hepsi', adet = 30;
  ana.innerHTML = `${sekme}<div class="filters"><div class="seg" id="suz">${[['hepsi', 'Hepsi', 'All'], ['bot', 'Bilgisayar', 'Computer'], ['canli', 'Canlı', 'Live'], ['ikili', 'Aynı ekran', 'Same screen']].map(([k, tr, en], i) => `<button type="button" data-suz="${k}" class="${i ? '' : 'active'}">${T(tr, en)}</button>`).join('')}</div>${l.length ? `<button type="button" class="btn small" id="indir">${simge('down', 16)}${T('Hepsini PGN indir', 'Download all as PGN')}</button>` : ''}</div><div id="liste"></div>`;
  const ciz = () => {
    const y = l.filter(o => suz === 'hepsi' || o.tur === suz), D2 = { kazandi: ['Kazandın', 'Won'], kaybetti: ['Kaybettin', 'Lost'], berabere: ['Berabere', 'Draw'], suruyor: ['Sürüyor', 'In progress'], yok: ['', ''] };
    $('#liste').innerHTML = y.length ? `<div class="oyun-liste">${y.slice(0, adet).map(o => { const d = durum(o), a = acilis(o), nereye = o.sonuc ? `#/analiz/oyun/${o.id}` : o.tur === 'canli' ? `#/canli/${o.id.split('-')[1]}` : `#/oyna/${o.id}`; return `<div class="oyun-satir"><a href="${nereye}">${miniTahta(o.fen, { yon: o.ben || 'w', son: o.hamleler.at(-1) || '' })}<span class="os-ad"><b>${esc(o.tur === 'bot' ? rakipAdi(o.seviye) : o.tur === 'canli' ? o.ad : T('Aynı ekranda', 'Same screen'))}</b><small>${a ? T(...a) : ''}</small></span><span class="os-son ${d}"><b>${T(...D2[d]) || sonucYazi(o.sonuc, null)[0]}</b><small>${o.sonuc ? sonucYazi(o.sonuc, o.ben)[1] : ''}</small></span><span class="os-ek"><small>${Math.ceil(o.hamleler.length / 2)} ${T('hamle', 'moves')} · ${o.sure || '∞'}</small><small>${tarih(o.zaman)}${o.isabet && o.ben ? ` · %${o.isabet[o.ben === 'w' ? 0 : 1]} ${T('isabet', 'accuracy')}` : ''}</small></span></a><button type="button" class="icon-btn" data-sil="${o.id}" aria-label="${T('Bu oyunu sil', 'Delete this game')}" title="${T('Sil', 'Delete')}">${simge('trash', 18)}</button></div>`; }).join('')}</div>${y.length > adet ? `<button type="button" class="btn" id="daha">${T('Daha fazla', 'Show more')}</button>` : ''}` : `<div class="card empty-note">${kartSahne('forest', nerdy('read'))}<p>${T('Burada henüz oyun yok. Bitirdiğin her oyun kendiliğinden buraya yazılır.', 'No games here yet. Every game you finish is saved here by itself.')}</p><a class="btn primary" href="#/oyna">${T('İlk oyununu oyna', 'Play your first game')}</a></div>`;
    ana.querySelectorAll('.nerdy').forEach(n => { if (!WN.nerdyKnown(n)) WN.nerdy(n, n.dataset.anim); });
  };
  ana.addEventListener('click', async e => {
    const f = e.target.closest('[data-suz]'), x = e.target.closest('[data-sil]');
    if (f) { suz = f.dataset.suz; adet = 30; ana.querySelectorAll('[data-suz]').forEach(b => b.classList.toggle('active', b === f)); ciz(); } else if (e.target.closest('#daha')) { adet += 30; ciz(); }
    else if (x && await sor(T('Bu oyun silinsin mi?', 'Delete this game?'), T('Geri alınamaz.', 'This cannot be undone.'), T('Sil', 'Delete'), { tehlike: true })) { D.oyunlar.splice(D.oyunlar.findIndex(o => o.id === x.dataset.sil), 1); sakla(); ciz(); }
    else if (e.target.closest('#indir')) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([l.filter(o => o.hamleler.length).map(oyunPgn).join('\n')], { type: 'application/x-chess-pgn' })); a.download = 'chessnerd-oyunlar.pgn'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); bildir(T('İndiriliyor', 'Downloading')); }
  });
  ciz();
}
function sayilar(ana, sekme) {
  const b = D.oyunlar.filter(o => o.tur === 'bot' && o.sonuc && !o.alistirma), say = l => ['kazandi', 'berabere', 'kaybetti'].map(d => l.filter(o => durum(o) === d).length), S = D.bulmaca, top = say(b), isb = b.filter(o => o.isabet).map(o => o.isabet[o.ben === 'w' ? 0 : 1]);
  const cubuk = ([k, r, y]) => { const t = k + r + y || 1; return `<span class="kbk" role="img" aria-label="${T(`${k} galibiyet, ${r} beraberlik, ${y} yenilgi`, `${k} wins, ${r} draws, ${y} losses`)}"><i class="k" style="width:${k / t * 100}%"></i><i class="r" style="width:${r / t * 100}%"></i><i class="y" style="width:${y / t * 100}%"></i></span>`; };
  const g = S.gecmis.slice(-80), en = Math.max(...g, 0) + 30, az = Math.min(...g, 9999) - 30, cizgi = g.length > 2 ? `<svg class="puan-cizgi" viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="${T('Bulmaca puanının gidişi', 'Puzzle rating over time')}"><path d="M${g.map((p, i) => `${(i / (g.length - 1) * 100).toFixed(2)} ${(40 - (p - az) / (en - az) * 40).toFixed(2)}`).join('L')}"/></svg><div class="puan-uc"><span>${az + 30}–${en - 30}</span><span>${T(`son ${g.length} bulmaca`, `last ${g.length} puzzles`)}</span></div>` : `<p class="muted">${T('Birkaç bulmaca çözünce çizgin burada belirir.', 'Solve a few puzzles and your line appears here.')}</p>`;
  const kutu = (n, y) => `<div class="sayi"><b>${n}</b><span>${y}</span></div>`;
  ana.innerHTML = `${sekme}<div class="sayi-izgara">${kutu(top[0] + top[1] + top[2], T('oyun', 'games'))}${kutu(top[0], T('galibiyet', 'wins'))}${kutu(isb.length ? '%' + Math.round(isb.reduce((a, x) => a + x, 0) / isb.length) : '–', T('ortalama isabet', 'average accuracy'))}${kutu(S.cozulen, T('çözülen bulmaca', 'puzzles solved'))}${kutu(gunlukSeri(), T('günlük seri', 'daily streak'))}${kutu(D.firtina.en, T('Fırtına rekoru', 'Storm best'))}${kutu(D.seri.en, T('Seri rekoru', 'Streak best'))}</div>
    <div class="iki-kart"><section class="card"><h2>${T('Rakiplere karşı', 'Against each rival')}</h2><div class="rakip-tablo">${RAKIPLER.map((r, i) => { const x = say(b.filter(o => o.seviye === i + 1)); return `<div>${nerdy('still', '', r.tema)}<b>${T(...r.ad)}</b>${cubuk(x)}<small>${x.join(' / ')}</small></div>`; }).join('')}</div><p class="muted small">${T('Galibiyet / beraberlik / yenilgi', 'Wins / draws / losses')}</p></section>
    <section class="card"><h2>${T('Bulmaca puanın', 'Your puzzle rating')}: ${Math.round(S.puan)}</h2>${cizgi}</section></div>`;
}
