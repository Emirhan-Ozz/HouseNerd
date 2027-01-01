// Oyna: rakip seçme, Nerdy'ye karşı oyun ve aynı ekranda iki kişilik oyun.
import { oynaSekme } from './oyna-sekme.js?v=36';
import { isle, yaz } from './glicko.js?v=36';
import { D, sakla, oyunBul } from './kayit.js?v=36';
import { T, figur } from './dil.js?v=36';
import { manzara, kartSahne } from './arena.js?v=36';
import { $, $$, simge, nerdy, bekle, pencere, sor, konfeti, bildir } from './parca.js?v=36';
import { Ekran, sonucYazi } from './ekran.js?v=36';
import { Beyin, kazanma } from './beyin.js?v=36';
import { RAKIPLER, rakipAdi, laf } from './rakipler.js?v=36';
import { oyunBaslat } from './baslat.js?v=36';
import { seciciHtml, seciciBagla, sureHtml, sureBagla } from './secici.js?v=36';
import { cal } from './ses.js?v=36';
import { basar } from './basarim.js?v=36';
import { pgnKopyala } from './baglanti.js?v=36';
import { basla as sonucBasla } from '../../../ortak/js/sonuc.js?v=34';

const isaretli = f => (f > 0 ? '+' + f : f < 0 ? '−' + -f : '±0');
const h01 = r => (r === 'w' ? 0 : 1);
const BAS = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export default function (ana, { yol, baslik }) {
  if (!yol[0]) return secimSayfasi(ana, baslik);
  if (yol[0] === 'ikili') return ikiliSayfasi(ana, baslik);
  const o = oyunBul(yol[0]);
  if (!o || o.tur === 'canli') { ana.innerHTML = `<section class="card orta-kart">${kartSahne('granite', nerdy('sad'))}<h2>${T('Bu oyun bu tarayıcıda yok', 'This game is not in this browser')}</h2><a class="btn primary" href="#/oyna">${T('Yeni oyun', 'New game')}</a></section>`; return; }
  return oyunSayfasi(ana, o, baslik);
}

function secimSayfasi(ana, baslik) {
  baslik(T('Oyna', 'Play'));
  ana.innerHTML = `<h1 class="sr-only">${T('Bilgisayara karşı', 'Against the computer')}</h1>${oynaSekme('oyna')}${seciciHtml()}`;
  seciciBagla(ana);
}

function ikiliSayfasi(ana, baslik) {
  baslik(T('Aynı ekranda', 'Same screen'));
  ana.innerHTML = `${oynaSekme('oyna/ikili')}<section class="card orta-kart genis-kart"><h1>${T('Aynı ekranda', 'Same screen')}</h1>${sureHtml()}<div class="pref-row"><span class="pref-text" id="cevEt">${T('Her hamlede tahtayı çevir', 'Flip the board after each move')}</span><button type="button" class="switch" role="switch" id="cev" aria-checked="${!!D.ayar.cevir}" aria-labelledby="cevEt"></button></div><button type="button" class="btn big primary" id="bas">${simge('play', 20)}${T('Başla', 'Start')}</button></section>`;
  sureBagla(ana);
  $('#cev', ana).addEventListener('click', e => { D.ayar.cevir = !D.ayar.cevir; sakla(); e.currentTarget.setAttribute('aria-checked', D.ayar.cevir); });
  $('#bas', ana).addEventListener('click', () => oyunBaslat({ tur: 'ikili', sure: D.son.sure }));
}

function oyunSayfasi(ana, o, baslik) {
  const bot = o.tur === 'bot', ben = o.ben, rk = ben === 'w' ? 'b' : 'w', r = bot ? RAKIPLER[o.seviye - 1] : null, ad = bot ? rakipAdi(o.seviye) : '';
  baslik(bot ? ad : T('Aynı ekranda', 'Same screen'));
  const kisi = bot ? { [ben]: { ad: D.ad || T('Sen', 'You'), alt: yaz(D.bot) }, [rk]: { ad, alt: String(r.elo), tema: r.tema } } : { w: { ad: T('Beyaz', 'White') }, b: { ad: T('Siyah', 'Black') } };
  let kapali = false, no = 0;
  const e = new Ekran(ana, o, {
    kisi, yon: bot ? ben : 'w', onsoz: bot && D.ayar.onsoz, benMi: x => !bot || x === ben,
    yan: '<div class="koc-yer"></div>',
    eylem: '<div class="eylem-dugme"></div>',
    onHamle: u => { if (!e.oyna(u)) return; sonra(true); },
    onSure: x => { e.bitir(e.sureSonucu(x)); bitti(); }, bilet: () => el?.biletAl(),
  });
  // Bilet oyunla birlikte saklanır; yarım kalan oyun sonra aynı biletle biter. Kurulmuş konumdan oynanan sayılmaz.
  const el = bot && !o.sonuc && o.bas === BAS && e.sahip ? sonucBasla('chessnerd', 'bot', { onceki: o.bilet }) : null;
  void el?.bilet.then(b => { if (b && !o.sonuc) { o.bilet = { bilet: b.bilet, son: b.son, sahip: el.sahip }; sakla(); } });
  const buyuk = () => { return $('.nerdy', e.serit[rk] || ana); };
  const konus = (tur, hal, sans = 1) => { if (!bot || Math.random() > sans) return; const n = buyuk(); if (!n) return; if (hal) WN.nerdyReact(n, hal, 1900); if (D.ayar.nerdy && tur) WN.nerdySay(n, tur.length > 12 || tur.includes(' ') ? tur : laf(tur), 2800); };

  /* ---------- düğmeler ---------- */
  function dugmeler() {
    const y = $('.eylem-dugme', ana), d = (is, i, tr, en, s = '') => `<button type="button" class="btn small ${s}" data-is="${is}">${simge(i, 18)}<span>${T(tr, en)}</span></button>`;
    if (o.sonuc) y.innerHTML = (bot ? d('yine', 'refresh', 'Rövanş', 'Rematch', 'primary') : d('yine', 'refresh', 'Yeniden', 'Again', 'primary')) + `<a class="btn small" href="#/analiz/oyun/${o.id}">${simge('chart', 18)}<span>${T('İncele', 'Review')}</span></a>` + d('paylas', 'copy', 'PGN', 'PGN');
    else y.innerHTML = (bot ? d('ipucu', 'ampul', 'İpucu', 'Hint') : '') + d('gerial', 'gerial', 'Geri al', 'Take back') + d('berabere', 'el', 'Beraberlik', 'Draw') + d('terk', 'flag', 'Terk et', 'Resign', 'danger') + (bot ? '' : d('cevir', 'refresh', 'Çevir: ' + (D.ayar.cevir ? 'açık' : 'kapalı'), 'Flip: ' + (D.ayar.cevir ? 'on' : 'off')));
  }
  ana.addEventListener('click', ev => { const is = ev.target.closest('[data-is]')?.dataset.is; if (is) IS[is]?.(ev); });
  const IS = {
    async terk() { const kim = bot ? ben : e.k.sira ? 'b' : 'w'; if (!(await sor(T('Oyunu bırakıyor musun?', 'Resign the game?'), bot ? '' : kim === 'w' ? T('Beyaz terk eder, siyah kazanır.', 'White resigns, Black wins.') : T('Siyah terk eder, beyaz kazanır.', 'Black resigns, White wins.'), T('Terk et', 'Resign'), { tehlike: true })) || o.sonuc || kapali) return; e.bitir({ tur: 'terk', kazanan: 1 - h01(kim) }); bitti(); },
    async berabere() {
      if (!bot) { if (await sor(T('Berabere mi?', 'Agree to a draw?'), T('İkiniz de istiyorsanız onaylayın.', 'Confirm if you both agree.'), T('Berabere', 'Draw')) && !o.sonuc && !kapali) { e.bitir({ tur: 'anlasma', kazanan: null }); bitti(); } return; }
      if (e.sanlar.length < 20) return konus(T('Daha yeni başladık!', 'We have only just started!'), 'no');
      if (o.teklif && e.sanlar.length - o.teklif < 10) return konus(T('Az önce sordun, hâlâ hayır.', 'You just asked. Still no.'), 'no');
      const say = e.sanlar.length, y = await kocSor(() => koc.bak(e.k.fen(), { sure: 500 })); if (!y || kapali || o.sonuc || e.sanlar.length !== say) return;
      const p = y.yollar[0].puan * (rk === 'w' ? 1 : -1); o.teklif = say;
      if (p < 25 && !(y.yollar[0].mat && p > 0)) { konus(T('Tamam, berabere.', 'All right, a draw.'), 'clap'); no++; beyin.dur(); e.bitir({ tur: 'anlasma', kazanan: null }); bitti(); } else konus(T('Hayır, bu oyunu alırım.', 'No, I am winning this one.'), 'no');
    },
    gerial() {
      const sirada = !bot || (e.k.sira ? 'b' : 'w') === ben, n = bot ? (sirada ? 2 : 1) : 1; if (e.sanlar.length < n || (bot && e.sanlar.length === 1 && ben === 'b')) return bildir(T('Geri alınacak hamlen yok', 'You have no move to take back'));
      no++; beyin?.dur(); if (bot) o.yardim++; ipucuAdim = 0; kocKapat(); e.gerial(n); sirala();
    },
    async ipucu() {
      if ((e.k.sira ? 'b' : 'w') !== ben) return bildir(T('Önce rakibin oynasın', 'Wait for your opponent'));
      e.goster(e.fenler.length - 1); const say = e.sanlar.length; o.yardim++;
      const y = await onceki; if (!y || kapali || e.sanlar.length !== say || o.sonuc) return;
      const pv = y.yollar[0].pv[0], a = pv.slice(0, 2), b = pv.slice(2, 4);
      if (!ipucuAdim) { ipucuAdim = 1; e.tahta.isaretle([[a, 'ipucu']]); konus(T('Şu taşa bir bak.', 'Have a look at this piece.'), 'point'); } else { e.tahta.isaretle([[a, 'ipucu'], [b, 'ipucu']]); e.tahta.oklar([{ a, b, renk: 'iyi' }]); }
    },
    cevir() { D.ayar.cevir = !D.ayar.cevir; sakla(); dugmeler(); if (D.ayar.cevir) e.cevir(e.k.sira ? 'b' : 'w'); },
    yine() { oyunBaslat(bot ? { seviye: o.seviye, sure: o.sure, renk: rk, fen: o.bas } : { tur: 'ikili', sure: o.sure, fen: o.bas }); },
    paylas() { pgnKopyala(o); },
    kocGeri() { kocKapat(); IS.gerial(); }, kocKapat: () => kocKapat(),
  };

  /* ---------- oyunun akışı ---------- */
  let beyin = bot && !o.sonuc ? new Beyin() : null, koc = bot && !o.sonuc ? new Beyin() : null, zincir = Promise.resolve(), onceki = Promise.resolve(null), ipucuAdim = 0;
  const kocSor = f => { const p = zincir.then(() => (kapali || !koc ? null : f())); zincir = p.catch(() => null); return p.catch(() => null); };

  function sirala() {
    if (o.sonuc || kapali) return;
    const s = e.k.sira ? 'b' : 'w'; ipucuAdim = 0;
    if (!bot) { e.izinVer('iki'); if (D.ayar.cevir) setTimeout(() => { if (!kapali && !o.sonuc) e.cevir(e.k.sira ? 'b' : 'w'); }, 420); return; }
    e.izinVer(ben);
    if (s === ben) { const f = e.k.fen(); onceki = kocSor(() => koc.bak(f, { sure: 450, coklu: 1 })); if (e.tahta.onsoz) setTimeout(() => { if (!kapali && !o.sonuc) e.tahta.onsozOyna(); }, 70); } else botOyna();
  }
  async function botOyna() {
    const n = ++no, t = performance.now(), kalan = o.kalan ? e.kalan(h01(rk)) : Infinity; e.dusun(rk, true);
    const c = await beyin.hamle(o.bas, o.hamleler, o.seviye, Math.max(40, Math.min(1600, kalan / 25))).catch(() => null);
    if (!c || n !== no || kapali) return;
    const dusun = Math.min(kalan / 30, o.hamleler.length < 2 ? 550 : 380 + Math.random() * 850) - (performance.now() - t); if (dusun > 0) await bekle(dusun);
    if (n !== no || kapali || o.sonuc) return;
    if (e.oyna(c.hamle, { rakip: true })) sonra(false);
  }
  function sonra(benim) {
    e.dusun(rk, false); const san = e.sanlar.at(-1), b = e.k.sonuc();
    if (b) { ozel(benim, san, b); e.bitir(b); bitti(); return; }
    if (bot) {
      ozel(benim, san, null);
      if (benim) { if (san.endsWith('+')) konus('sahta', 'panic', .7); else if (san.includes('x')) konus('verdim', 'surprise', .4); else konus('dusun', 'think', .12); if (D.ayar.koc) kocBak(); }
      else if (san.endsWith('+')) konus('sah', 'point', .7); else if (san.includes('x')) konus('aldim', 'laugh', .35);
    }
    sirala();
  }
  /** Özel hamlelerin başarımları */
  function ozel(benim, san, b) {
    if (!bot || !benim) return; const u = o.hamleler.at(-1), once = e.fenler.at(-2);
    if (u[4] && u[4] !== 'q') basar('azterfi');
    if (/^[a-h]x/.test(san) && once.split(' ')[3] === u.slice(2, 4)) basar('gecerken');
    if (b?.tur === 'mat') { if (san[0] === 'N') basar('atmat'); if (/^[a-h]/.test(san) && !u[4]) basar('piyonmat'); if (o.bas === e.fenler[0] && Math.ceil(e.sanlar.length / 2) <= 15) basar('cabuk'); }
  }

  /* ---------- Nerdy'nin hata uyarısı ---------- */
  async function kocBak() {
    const p = onceki, say = e.sanlar.length, f = e.k.fen(), san = e.sanlar.at(-1), y0 = await p; if (!y0 || kapali) return;
    const y1 = await kocSor(() => koc.bak(f, { sure: 320 })); if (!y1 || kapali || o.sonuc || e.sanlar.length < say || e.sanlar.length > say + 1 || e.sanlar[say - 1] !== san) return;
    const c = v => (ben === 'w' ? v : 100 - v), a = c(kazanma(y0.yollar[0])), b = c(kazanma(y1.yollar[0])); if (a - b < 17 || a < 12) return;
    const mat = y1.yollar[0].mat && (y1.yollar[0].mat > 0) !== (ben === 'w');
    const yer = $('.koc-yer', ana); yer.innerHTML = `<div class="koc-kutu">${simge('ampul', 20)}<p>${mat ? T(`<b>${figur(san)}</b> mata kapı açtı.`, `<b>${figur(san)}</b> lets your opponent force mate.`) : T(`<b>${figur(san)}</b> hata olabilir, daha iyisi vardı.`, `<b>${figur(san)}</b> may be a mistake. There was something better.`)}</p><div><button type="button" class="btn small primary" data-is="kocGeri">${simge('gerial', 16)}${T('Geri al', 'Take back')}</button><button type="button" class="btn small" data-is="kocKapat">${T('Devam', 'Play on')}</button></div></div>`;
    $('.orta', ana).classList.add('koclu'); if (matchMedia('(max-width: 860px)').matches) $('.orta', ana).append(yer.firstChild);
    clearTimeout(kocS); kocS = setTimeout(kocKapat, 9000);
  }
  let kocS = 0; const kocKapat = () => { clearTimeout(kocS); $$('.koc-kutu', ana).forEach(x => x.remove()); };

  /* ---------- bitiş ---------- */
  function bitti() {
    no++; e.dusun(rk, false); kocKapat(); dugmeler();
    const k = o.sonuc.kazanan, kazandi = bot && k === h01(ben), kaybetti = bot && k !== null && !kazandi;
    if (Math.ceil(e.sanlar.length / 2) > 80) basar('sabir');
    if (kazandi) { D.yenilen[o.seviye] = Date.now(); sakla(); if (o.bas === BAS) { basar('ilk'); if (o.seviye === 4) basar('dort'); if (o.seviye === 6) basar('alti'); if (o.seviye === 8) basar('sekiz'); if (o.seviye >= 4 && !o.yardim) basar('yalin'); } }
    // Bilgisayar rating'i: yalnızca başlangıç konumundan, ipucu ve geri alma olmadan oynanan oyun sayılır
    let fark = null;
    if (bot && o.bas === BAS && !o.yardim && e.sanlar.length > 1 && !o.puanlandi) {
      o.puanlandi = true; fark = isle(D.bot, r.elo, 50, k === null ? .5 : kazandi ? 1 : 0); D.bot.oyun++; D.bot.gecmis.push(Math.round(D.bot.puan)); if (D.bot.gecmis.length > 300) D.bot.gecmis.shift(); sakla();
    }
    if (o.sonuc.tur === 'pat' && bot && farkim() <= -5) basar('pat');
    setTimeout(() => {
      if (kapali) return; cal(kazandi || (!bot && k !== null) ? 'kazan' : kaybetti ? 'kaybet' : 'berabere'); if (kazandi || (!bot && k !== null)) konfeti();
      konus(kazandi ? 'kaybettim' : kaybetti ? 'kazandim' : 'berabere', kazandi ? 'clap' : kaybetti ? 'dance' : 'wave');
      const [b, n] = sonucYazi(o.sonuc, ben);
      if (fark !== null) e.kisiYaz(ben, { ...e.kisi[ben], alt: `${yaz(D.bot)} (${isaretli(fark)})` });
      const p = pencere(`<div class="sonuc"><div class="sonuc-sahne${kazandi || !bot ? ' zafer' : ''}">${manzara(r?.tema || 'ruby')}<i class="isin"></i>${nerdy(kazandi || !bot ? 'cheer' : kaybetti ? 'laugh' : 'clap', 'dev', r?.tema || '')}</div><h2>${b}</h2><p>${n}. ${T(`${Math.ceil(e.sanlar.length / 2)} hamle`, `${Math.ceil(e.sanlar.length / 2)} moves`)}${o.hedef ? `<br>${hedefSonuc()}` : ''}</p>${fark !== null ? `<p class="puan-degisim">Rating: ${yaz(D.bot)} (${isaretli(fark)})</p>` : ''}<div class="sonuc-dugme"><button type="button" class="btn primary big" data-kapat="yine">${simge('refresh', 20)}${bot ? T('Rövanş', 'Rematch') : T('Yeniden', 'Again')}</button>${e.sanlar.length > 3 ? `<button type="button" class="btn big" data-kapat="incele">${simge('chart', 20)}${T('Oyunu incele', 'Review game')}</button>` : ''}</div>${kazandi && o.seviye < 8 ? `<button type="button" class="siradaki" data-kapat="ust">${manzara(RAKIPLER[o.seviye].tema)}${nerdy('idle', '', RAKIPLER[o.seviye].tema)}<span><small>${T('Sıradaki rakip', 'Next opponent')}</small><b>${rakipAdi(o.seviye + 1)}</b></span>${simge('sonraki', 22)}</button>` : ''}</div>`, { sinif: 'sonuc-pencere', ad: b });
      p.soz.then(v => { if (kapali) return; if (v === 'yine') IS.yine(); else if (v === 'ust') oyunBaslat({ seviye: o.seviye + 1, sure: o.sure }); else if (v === 'incele') location.hash = '#/analiz/oyun/' + o.id + '?incele=1'; });
    }, o.sonuc.tur === 'mat' ? 1500 : 500);
    beyin?.sil(); koc?.sil(); beyin = koc = null;
  }
  const farkim = () => { let f = 0; for (const c of e.k.fen().split(' ')[0]) { const v = { p: 1, n: 3, b: 3, r: 5, q: 9 }[c.toLowerCase()]; if (v) f += (c === c.toUpperCase()) === (ben === 'w') ? v : -v; } return f; };
  const hedefSonuc = () => { const oldu = o.sonuc.kazanan === h01(ben) || (o.hedef === 'berabere' && o.sonuc.kazanan === null); if (oldu && o.alistirma) { D.ders['a-' + o.alistirma] = 1; sakla(); } return oldu ? T('Alıştırma tamam!', 'Practice complete!') : T('Hedefe ulaşamadın, bir daha dene.', 'Goal not reached. Try again.'); };

  dugmeler();
  if (o.sonuc) { e.izinVer(null); ana.firstChild.classList.add('bitti'); } else {
    if (o.hedef) { $('.koc-yer', ana).innerHTML = `<div class="hedef-kutu">${simge('hedef', 20)}<p>${o.hedef === 'kazan' ? T('Hedef: mat et.', 'Goal: checkmate.') : T('Hedef: berabere kal ya da kazan.', 'Goal: draw or win.')}</p></div>`; }
    e.saatBaslat(); sirala(); if (!e.sanlar.length) { cal('basla'); setTimeout(() => { if (!kapali) konus(bot ? T(...r.selam) : '', 'wave'); }, 700); }
  }
  return () => { kapali = true; no++; clearTimeout(kocS); beyin?.sil(); koc?.sil(); e.sil(); };
}
