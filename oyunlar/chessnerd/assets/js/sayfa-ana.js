// Ana sayfa: kendi kendine oynayan ünlü oyun, rakipler, süre seçimi, günün bulmacası.
import { tasSvg } from './taslar.js?v=13';
import { D, gunNo, gunlukSeri } from './kayit.js?v=13';
import { T, figur } from './dil.js?v=13';
import { $, esc, simge, bekle, sakin, tarih } from './parca.js?v=13';
import { Tahta, miniTahta } from './tahta.js?v=13';
import { Konum, uci } from './satranc.js?v=13';
import { rakipAdi } from './rakipler.js?v=13';
import { seciciHtml, seciciBagla } from './secici.js?v=13';
import { UNLU } from './unlu.js?v=13';
import { gunluk } from './gunluk.js?v=13';

export default function (ana) {
  const no = gunNo(), b = gunluk(no), g = D.gunluk[no], seri = gunlukSeri(), suren = D.oyunlar.find(o => !o.sonuc && o.tur !== 'canli' && o.hamleler.length);
  const kb = new Konum(b.fen); kb.yap(kb.uciOku(b.hamleler[0]));
  ana.innerHTML = `
  <section class="kahraman">
    <div class="kahraman-yazi">
      <h1>${T('64 kare, 32 taş, <em>bir mat.</em>', '64 squares, 32 pieces, <em>one mate.</em>')}</h1>
      <p>${T('Sekiz ayrı Nerdy’ye karşı oyna, arkadaşına bağlantı yolla, her gün yeni bir bulmaca çöz. Hesap açman gerekmez.', 'Play eight different Nerdys, send a friend a link, solve a new puzzle every day. No account needed.')}</p>
      <div class="kahraman-dugme">
        ${suren ? `<a class="btn big primary" href="#/oyna/${suren.id}">${simge('play', 22)}${T('Oyununa dön', 'Resume your game')}</a>` : `<button type="button" class="btn big primary" data-basla>${simge('play', 22)}${T('Oyna', 'Play')}</button>`}
        <a class="btn big" href="#/canli">${simge('swords', 22)}${T('Arkadaşınla oyna', 'Play a friend')}</a>
      </div>
      <a class="gunun" href="#/bulmaca/gunluk"><span class="gunun-tahta">${miniTahta(kb.fen(), { yon: kb.sira ? 'b' : 'w', son: b.hamleler[0] })}</span><span><b>${T('Günün bulmacası', 'Puzzle of the day')}</b><span>${g?.bitti ? (g.kaldi ? T('Bugünkü bitti. Yarın yenisi var.', 'Done for today. A new one tomorrow.') : T('Bugün çözdün!', 'Solved today!')) : kb.sira ? T('Siyah oynar, sence ne?', 'Black to move. What would you play?') : T('Beyaz oynar, sence ne?', 'White to move. What would you play?')}</span>${seri ? `<span class="gun-seri">${simge('flame', 16)}${T(`${seri} gün üst üste`, `${seri} day streak`)}</span>` : ''}</span></a>
    </div>
    <div class="kahraman-tahta"><div id="vitrin"></div><div class="vitrin-alt"><div><b id="vAd"></b><span id="vKim"></span></div><span id="vHamle" class="vitrin-hamle"></span><button type="button" class="icon-btn" id="vSonraki" title="${T('Başka oyun göster', 'Show another game')}" aria-label="${T('Başka oyun göster', 'Show another game')}">${simge('sonraki')}</button><a class="btn small" id="vAc">${T('İncele', 'Explore')}</a></div></div>
  </section>

  <section class="rakip-bolum"><h2>${T('Rakibini seç', 'Choose your opponent')}</h2>
    ${seciciHtml()}
  </section>

  <section class="kapilar">
    <a class="kapi k-firtina" href="#/bulmaca/firtina"><span class="kapi-tas" aria-hidden="true">${tasSvg('bQ')}${tasSvg('wN')}</span><span class="kapi-simge">${simge('yildirim', 34)}</span><b>${T('Fırtına', 'Storm')}</b><span>${T('3 dakikada kaç bulmaca?', 'How many puzzles in 3 minutes?')}</span>${D.firtina.en ? `<small>${T('Rekorun', 'Your best')}: ${D.firtina.en}</small>` : ''}</a>
    <a class="kapi k-bulmaca" href="#/bulmaca"><span class="kapi-tas" aria-hidden="true">${tasSvg('wB')}${tasSvg('bR')}</span><span class="kapi-simge">${simge('infinity', 34)}</span><b>${T('Sınırsız bulmaca', 'Unlimited puzzles')}</b><span>${T('Seviyene göre, durmadan.', 'At your level, non-stop.')}</span>${D.bulmaca.cozulen ? `<small>${T('Puanın', 'Your rating')}: ${Math.round(D.bulmaca.puan)}</small>` : ''}</a>
    <a class="kapi k-iki" href="#/oyna/ikili"><span class="kapi-tas" aria-hidden="true">${tasSvg('wK')}${tasSvg('bK')}</span><span class="kapi-simge">${simge('users', 34)}</span><b>${T('Aynı ekranda', 'Same screen')}</b><span>${T('Yanındakiyle sırayla oyna.', 'Take turns with whoever is next to you.')}</span></a>
    <a class="kapi k-analiz" href="#/analiz"><span class="kapi-tas" aria-hidden="true">${tasSvg('bN')}${tasSvg('wQ')}</span><span class="kapi-simge">${simge('chart', 34)}</span><b>${T('Analiz tahtası', 'Analysis board')}</b><span>${T('Dene, geri al, motora sor.', 'Try, take back, ask the engine.')}</span></a>
  </section>
  ${D.oyunlar.some(o => o.sonuc) ? `<section><h2>${T('Son oyunların', 'Recent games')}</h2><div class="son-oyunlar">${D.oyunlar.filter(o => o.sonuc).slice(0, 4).map(o => `<a class="son-oyun" href="#/analiz/oyun/${o.id}">${miniTahta(o.fen, { yon: o.ben || 'w', son: o.hamleler.at(-1) || '' })}<span><b>${esc(o.tur === 'bot' ? rakipAdi(o.seviye) : o.tur === 'canli' ? o.ad : T('Aynı ekranda', 'Same screen'))}</b><small class="${!o.ben ? '' : o.sonuc.kazanan === null ? 'berabere' : (o.sonuc.kazanan === 0) === (o.ben === 'w') ? 'kazandi' : 'kaybetti'}">${!o.ben ? '' : o.sonuc.kazanan === null ? T('Berabere', 'Draw') : (o.sonuc.kazanan === 0) === (o.ben === 'w') ? T('Kazandın', 'Won') : T('Kaybettin', 'Lost')}</small><small>${tarih(o.zaman)}</small></span></a>`).join('')}</div></section>` : ''}`;

  seciciBagla(ana);

  /* ---------- vitrin ---------- */
  const t = new Tahta($('#vitrin', ana)); let acik = true, tur = 0, no2 = Math.floor(Math.random() * UNLU.length);
  async function oynat() {
    const benim = ++tur, u = UNLU[no2 % UNLU.length], kim = T(u.kim.join('|'), (u.en || u.kim).join('|')).split('|');
    t.cevir(u.yon || 'w'); $('#vAd').textContent = T(...u.ad); $('#vKim').textContent = `${kim[0]} – ${kim[1]}, ${T(u.yer, u.yerEn || u.yer)}`; $('#vAc').href = '#/analiz/unlu/' + (no2 % UNLU.length); $('#vHamle').textContent = '';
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
  return () => { acik = false; t.sil(); };
}
