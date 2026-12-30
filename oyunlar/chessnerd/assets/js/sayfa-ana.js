// Lobi (ana sayfa): süreye basınca rakip aranır, açık ilanlar, günün bulmacası, kendi kendine oynayan ünlü oyun, rating'ler.
import { D, gunNo, gunlukSeri } from './kayit.js?v=33';
import { T, figur } from './dil.js?v=33';
import { $, $$, esc, simge, nerdy, canlandir, bekle, sakin, tarih } from './parca.js?v=33';
import { Tahta, miniTahta } from './tahta.js?v=33';
import { Konum, uci } from './satranc.js?v=33';
import { SURELER, sureAdi, rakipAdi } from './rakipler.js?v=33';
import { UNLU } from './unlu.js?v=33';
import { gunluk } from './gunluk.js?v=33';
import { oynaSekme } from './oyna-sekme.js?v=33';
import { secimHtml, kayitliUye } from './puanli-secim.js?v=33';
import { ara, birak, araniyor, izle, lobi, kabul } from './lobi.js?v=33';
import { yaz } from './glicko.js?v=33';

/** Sayfası kapanmış ama bitmemiş oyunlar */
function surenler() {
  const canli = Object.entries(D.canli).filter(([, c]) => c.oyun?.w && c.oyun.b && !c.oyun.sonuc && !c.oyun.iptal && [c.oyun.w.id, c.oyun.b.id].includes(c.kimlik) && Date.now() - Math.max(c.zaman, c.oyun.t0 || 0) < 2 * 3600e3)
    .map(([kod, c]) => ({ yol: 'canli/' + kod, ad: c.oyun[c.oyun.w.id === c.kimlik ? 'b' : 'w'].ad, alt: c.oyun.sure || '∞' }));
  const yerel = D.oyunlar.filter(o => !o.sonuc && o.tur !== 'canli' && o.hamleler.length).map(o => ({ yol: 'oyna/' + o.id, ad: o.tur === 'bot' ? rakipAdi(o.seviye) : T('Aynı ekranda', 'Same screen'), alt: T(`${Math.ceil(o.hamleler.length / 2)}. hamle`, `Move ${Math.ceil(o.hamleler.length / 2)}`) }));
  return [...canli, ...yerel].slice(0, 3);
}

export default function (ana) {
  const no = gunNo(), b = gunluk(no), g = D.gunluk[no], seri = gunlukSeri(), kb = new Konum(b.fen); kb.yap(kb.uciOku(b.hamleler[0]));
  const biten = D.oyunlar.filter(o => o.sonuc).slice(0, 5), suren = surenler();
  ana.innerHTML = `<h1 class="sr-only">ChessNerd</h1>${oynaSekme('')}
  <div class="lobi">
    <section class="card eslesme-kart"><div class="kart-bas"><h2>${T('Rakip bul', 'Find an opponent')}</h2>${secimHtml()}</div>
      <div class="hizli" role="group" aria-label="${T('Süre', 'Time')}">${SURELER.map(s => `<button type="button" data-ara="${s}"><b>${s || '∞'}</b><small>${sureAdi(s)}</small></button>`).join('')}</div>
    </section>
    <section class="card ilan-kart"><div class="kart-bas"><h2>${T('Bekleyenler', 'Waiting')}</h2><span class="canli-nokta" id="lobiDurum"></span></div><div class="ilanlar" id="ilanlar"></div></section>
    <a class="card gun-kart" href="#/bulmaca/gunluk"><div class="kart-bas"><h2>${T('Günün bulmacası', 'Daily puzzle')}</h2>${seri ? `<span class="gun-seri">${simge('flame', 17)}${seri}</span>` : ''}</div>
      ${miniTahta(kb.fen(), { yon: kb.sira ? 'b' : 'w', son: b.hamleler[0] })}<b class="gun-alt">${g?.bitti ? (g.kaldi ? T('Yarın yenisi var', 'New one tomorrow') : T('Çözdün', 'Solved')) : kb.sira ? T('Siyah oynar', 'Black to move') : T('Beyaz oynar', 'White to move')}</b></a>
    <section class="card vitrin-kart"><div class="kart-bas"><div><h2 id="vAd"></h2><span id="vKim" class="muted small"></span></div><button type="button" class="icon-btn" id="vSonraki" title="${T('Başka oyun göster', 'Show another game')}" aria-label="${T('Başka oyun göster', 'Show another game')}">${simge('sonraki')}</button></div>
      <div id="vitrin"></div><div class="vitrin-alt"><span id="vHamle" class="vitrin-hamle"></span><a class="btn small" id="vAc">${simge('chart', 17)}${T('İncele', 'Explore')}</a></div></section>
    <section class="card puan-kart"><h2>Rating</h2><ul class="puanlar" id="puanlar"></ul></section>
    ${suren.length ? `<section class="card suren-kart"><h2>${T('Süren oyunların', 'Games in progress')}</h2>${suren.map(s => `<a class="suren" href="#/${s.yol}">${simge('play', 20)}<b>${esc(s.ad)}</b><span>${s.alt}</span></a>`).join('')}</section>` : ''}
    ${biten.length ? `<section class="card son-kart"><div class="kart-bas"><h2>${T('Son oyunların', 'Recent games')}</h2><a href="#/defter">${T('Hepsi', 'All')}</a></div><div class="son-oyunlar">${biten.map(o => { const s = !o.ben ? '' : o.sonuc.kazanan === null ? 'berabere' : (o.sonuc.kazanan === 0) === (o.ben === 'w') ? 'kazandi' : 'kaybetti'; return `<a class="son-oyun" href="#/analiz/oyun/${o.id}">${miniTahta(o.fen, { yon: o.ben || 'w', son: o.hamleler.at(-1) || '' })}<b>${esc(o.tur === 'bot' ? rakipAdi(o.seviye) : o.tur === 'canli' ? o.ad : T('Aynı ekranda', 'Same screen'))}</b><small class="${s}">${{ kazandi: T('Kazandın', 'Won'), kaybetti: T('Kaybettin', 'Lost'), berabere: T('Berabere', 'Draw') }[s] || tarih(o.zaman)}</small></a>`; }).join('')}</div></section>` : ''}
  </div>`;

  /* ---------- eşleşme ---------- */
  // Misafirde puanlı kapalıdır; oturum varsa hesap modülleri o zaman iner
  let secim = null, uye = null;
  async function hesapBak() {
    const u = kayitliUye(); if (u?.username === uye?.username && uye !== null) return;
    uye = u || {};
    if (!u) {
      $$('[data-puanli]', ana).forEach(b => { b.disabled = b.dataset.puanli === '1'; b.setAttribute('aria-checked', b.dataset.puanli === '0'); });
      $('.puanli-neden', ana).textContent = T('Puanlı oyun için giriş yap.', 'Sign in to play rated games.'); return puanCiz();
    }
    const P = await import('./puanli.js?v=33'); if (!ana.isConnected) return;
    if (secim) void secim(); else secim = P.secimBagla(ana, () => ({ secili: !!D.son.puanli, sure: '5+0' }), () => { });
    const r = await P.ratingOku(); if (ana.isConnected) puanCiz(r, P.ratingYazi);
  }
  const lobiCiz = () => {
    const { durum, ilanlar } = lobi(), a = araniyor(), n = $('#lobiDurum', ana);
    $$('[data-ara]', ana).forEach(x => { x.setAttribute('aria-pressed', !!a && a.sure === x.dataset.ara); });
    n.className = 'canli-nokta ' + (durum === 'acik' ? 'iyi' : ''); n.textContent = durum === 'acik' ? '' : T('Bağlanıyor…', 'Connecting…');
    // Bekleyen yokken Nerdy bekler; her haberde yeniden çizilip hareketi baştan başlamasın
    const kutu = $('#ilanlar', ana); if (!ilanlar.length && $('.ilan-yok', kutu)) return;
    kutu.innerHTML = ilanlar.length ? ilanlar.slice(0, 12).map(i => `<button type="button" class="ilan" data-ilan="${i.k}"><b>${esc(i.ad)}${i.rating ? ` <i>${i.rating}</i>` : ''}</b><span>${i.sure || '∞'}</span><small>${i.puanli ? T('Puanlı', 'Rated') : T('Puansız', 'Casual')}</small></button>`).join('') : `<div class="ilan-yok">${nerdy('wave')}<div><p class="muted">${T('Şu an bekleyen yok', 'Nobody is waiting')}</p><a class="btn small" href="#/oyna">${simge('laptop', 17)}${T('Nerdy ile oyna', 'Play Nerdy')}</a></div></div>`;
    canlandir(kutu);
  };
  const birakIzle = izle(lobiCiz); lobiCiz();
  ana.addEventListener('click', e => {
    const s = e.target.closest('[data-ara]'), i = e.target.closest('[data-ilan]');
    if (s) { if (araniyor()?.sure === s.dataset.ara) birak(); else void ara(s.dataset.ara, !!D.son.puanli); }
    else if (i) kabul(i.dataset.ilan);
  });

  /* ---------- rating ---------- */
  const TUR = [['bullet', 'Bullet', 'Bullet'], ['blitz', 'Blitz', 'Blitz'], ['hizli', 'Hızlı', 'Rapid'], ['klasik', 'Klasik', 'Classical']];
  const puanCiz = (r, ratingYazi) => { $('#puanlar', ana).innerHTML = [
    ...TUR.map(([id, tr, en]) => [T(tr, en), r?.[id]?.oyun ? ratingYazi(r[id]) : '–', uye?.username ? '#/profil' : '#/siralama']),
    [T('Bilgisayar', 'Computer'), D.bot.oyun ? yaz(D.bot) : '–', '#/defter/sayilar'], [T('Bulmaca', 'Puzzles'), yaz(D.bulmaca), '#/defter/sayilar'],
  ].map(([a, p, y]) => `<li><a href="${y}"><span>${a}</span><b>${p}</b></a></li>`).join(''); };
  puanCiz(); void hesapBak(); const hesapS = setInterval(() => void hesapBak(), 1000);

  /* ---------- vitrin ---------- */
  const t = new Tahta($('#vitrin', ana)); let acik = true, tur = 0, no2 = Math.floor(Math.random() * UNLU.length);
  async function oynat() {
    const benim = ++tur, u = UNLU[no2 % UNLU.length], kim = T(u.kim.join('|'), (u.en || u.kim).join('|')).split('|');
    t.cevir(u.yon || 'w'); $('#vAd').textContent = T(...u.ad); $('#vKim').textContent = `${kim[0]} – ${kim[1]}`; $('#vAc').href = '#/analiz/unlu/' + (no2 % UNLU.length); $('#vHamle').textContent = '';
    const k = new Konum(); t.kur(k, { animasyon: false });
    await bekle(900);
    let i = 0;
    for (const s of u.h.split(' ')) {
      while (document.hidden || document.documentElement.classList.contains('yalniz-tema')) await bekle(500);
      if (!acik || benim !== tur) return;
      const m = k.sanOku(s), y = uci(m); k.yap(m); t.kur(k, { son: y }); $('#vHamle').innerHTML = `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'} ${figur(s)}`; i++;
      if (s.endsWith('#')) { t.devir(k.sira ? 'b' : 'w'); t.salla(); }
      await bekle(sakin.matches ? 2200 : i < 8 ? 700 : 1050);
    }
    await bekle(3800); if (acik && benim === tur) { no2++; oynat(); }
  }
  $('#vSonraki', ana).addEventListener('click', () => { no2++; oynat(); });
  oynat();
  return () => { acik = false; birakIzle(); clearInterval(hesapS); t.sil(); };
}
