// Oyun ekranı. Üç kip: bölüm (#/oyna/12), Günün Tepsisi (#/gunluk), Telaş (#/telas). Arkadaşla yarış da Telaş'tır (#/telas/<kod>): kod ikisine aynı tepsiyi verir. Kural motor.js'te, görüntü sahne.js'te.
import { Motor, enIyiHamle, ozelMi, YATAY, DIKEY, KAZAN, ARI, DAHI, RENK } from './motor.js?v=25';
import { Sahne, katSeker } from './sahne.js?v=25';
import { BOLUMLER } from './bolumler.js?v=25';
import { D, sakla, bugun, gunSeri } from './kayit.js?v=25';
import { T } from './dil.js?v=25';
import { $, $$, nerdy, simge, bekle, pencere, yildizlar, sayi, sec, azHareket, konfeti, paylas, adresi, bildir, canlandir, arkaCiz } from './parca.js?v=25';
import { seker, adi } from './sekerler.js?v=25';
import { cal } from './ses.js?v=25';
import { katNo, katAd, TANITIM, KATLAR } from './katlar.js?v=25';
import { hedefAd } from './sayfa-harita.js?v=25';
import { basarimBak } from './basarim.js?v=25';
import { ayarlar, eko } from './uygulama.js?v=25';
import { esikYazi } from './bolum-listesi.js?v=25';
import { SURUM, HAMLE_SINIRI, telasTepsisi, ikramVer, tohumMu } from './tekrar.js?v=25';

const OZ = { [YATAY]: 'oklava', [DIKEY]: 'oklava', [KAZAN]: 'kazan', [ARI]: 'ari', [DAHI]: 'dahi' };
const SOZ = () => [T('Tatlı!', 'Sweet!'), T('Nefis!', 'Yummy!'), T('Enfes!', 'Delicious!'), T('Şahane!', 'Superb!'), T('Şeker gibi!', 'Sugar rush!'), T('Dahiyane!', 'Genius!')];
const karma = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/** Günün Tepsisi: tarih herkese aynı biçimi ve aynı şekerleri verir */
export function gunBolumu(gun) {
  const h = karma('candynerd ' + gun), uyg = BOLUMLER.filter(b => !b.bant && b.harita.join('').replace(/[^#]./g, '').length <= 40), s = uyg[h % uyg.length];
  return { b: { w: s.w, h: s.h, harita: s.harita.map(r => r.replace(/(.)(.)/g, (_, a) => (a === '#' ? '#_' : '._'))), renk: 5, hamle: 20, hedef: {}, puanli: true, ad: s.ad }, tohum: h, kat: 1 + (h >>> 8) % 10 };
}
const telasBolumu = kod => ({ b: telasTepsisi(), tohum: kod ? karma('telas ' + kod) & 0x7fffffff : Math.random() * 2 ** 31 | 0, kat: 1 + (kod ? karma(kod) % 10 : Math.floor(Math.random() * 10)) });
/** Nerdy aynı tepside kaç puan yapar */
async function nerdyPuani({ b, tohum }) { const m = new Motor(b, tohum); m.kayit = false; let z = tohum; const rast = () => (z = Math.imul(z ^ z >>> 15, 2246822519) + 7 | 0, (z >>> 0) / 4294967296); /* herkese aynı Nerdy */ while (!m.durum) { const h = enIyiHamle(m, rast, .45); if (!h) break; m.oyna(h[0], h[1]); await bekle(0); } m.solen(); return m.puan; }

const KAVANOZ = () => { const l = []; for (let i = 0; i < 40; i++) { const s = i / 5 | 0, k = i % 5; l.push([14 + k * 16.5 + (s % 2 ? 6 : 0) + (i * 7 % 5) - 2, 176 - s * 19 + (i * 11 % 6), 1 + i * 13 % 6, (i * 47) % 90 - 45]); } return l; };

export default async function (kok, { yol, baslik, sayfa, git }) {
  const kip = sayfa === 'oyna' ? 'bolum' : sayfa, n = kip === 'bolum' ? Math.max(1, Math.min(200, parseInt(yol[0], 10) || 1)) : 0;
  if (kip === 'bolum' && n > D.acik) { git('harita'); return; }
  if (kip === 'gunluk' && D.gun[bugun()] && yol[0] !== 'tekrar') return gunOzet(kok, git, baslik);
  const gun = bugun(), bil = kip === 'bolum' ? { b: BOLUMLER[n - 1], tohum: Math.random() * 2 ** 31 | 0, kat: katNo(n) } : kip === 'gunluk' ? gunBolumu(gun) : telasBolumu(yol[0]), yaris = kip === 'telas' && yol[0] ? eko.yaris(yol[0], { kapaninca: () => git('') }) : null;
  const { b, kat } = bil, sek = katSeker(kat), ad = kip === 'bolum' ? T(`Bölüm ${n}`, `Level ${n}`) : kip === 'gunluk' ? T('Günün Tepsisi', 'Daily Tray') : yaris ? T('Telaş yarışı', 'Rush race') : T('Telaş', 'Rush'); baslik(ad);
  const yil = b.yildiz || (kip === 'gunluk' ? [14000, 22000] : [15000, 30000]), aletli = kip === 'bolum' && n >= 8, ic = KAVANOZ();
  kok.innerHTML = `<div class="oy-arka" style="background:${KATLAR[kat - 1].k}"></div>
  <div class="oy" style="--r:${KATLAR[kat - 1].r};--k:${KATLAR[kat - 1].k}">
    <header class="oy-ust"><a class="yuv koyu" href="#/${kip === 'bolum' ? 'harita/' + kat : ''}" aria-label="${T('Geri', 'Back')}" title="${T('Geri', 'Back')}">${simge('once', 22)}</a><h1>${ad}<small>${kip === 'bolum' ? T(...b.ad) : kip === 'gunluk' ? new Date(gun).toLocaleDateString(T('tr-TR', 'en-GB'), { day: 'numeric', month: 'long' }) : katAd(kat)}</small></h1>
      <button type="button" class="yuv koyu" id="tekrarBtn" aria-label="${T('Baştan başla', 'Restart')}" title="${T('Baştan başla', 'Restart')}">${simge('refresh', 20)}</button><button type="button" class="yuv koyu" id="oyAyar" aria-label="${T('Ayarlar', 'Settings')}" title="${T('Ayarlar', 'Settings')}">${simge('gear', 20)}</button></header>
    <aside class="oy-sol"><div class="fis"><div class="mandal" aria-hidden="true"></div><h2>${kip === 'bolum' ? T('Sipariş', 'Order') + ' No ' + n : ad}</h2><ul class="hedefler"></ul>${kip === 'bolum' ? esikYazi(b) : ''}</div>${nerdy('idle', 'oy-nerdy')}</aside>
    <div class="oy-orta"><div class="tepsi" tabindex="0" role="application" aria-label="${T('Şeker tepsisi. Ok tuşlarıyla gez, Enter ile tut, okla yana kaydır.', 'Candy tray. Move with the arrow keys, press Enter to grab, then an arrow to swap.')}"></div><div class="soz" aria-hidden="true"></div></div>
    <aside class="oy-sag"><div class="saat" role="img"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="63" r="54" fill="#a80d3a"/><circle cx="60" cy="59" r="54" fill="var(--saat, #ff4f8b)"/><circle cx="60" cy="59" r="43" fill="#fff8ee"/><g stroke="#e3c9b8" stroke-width="3" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<path d="M60 20V25" transform="rotate(${i * 30} 60 59)"/>`).join('')}</g><circle class="saat-y" cx="60" cy="59" r="48.500" fill="none" stroke="#ffe14d" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100" transform="rotate(-90 60 59)"/><path d="M30 20Q38 10 48 8" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/></svg><b></b><small>${kip === 'telas' ? T('saniye', 'seconds') : T('hamle', 'moves')}</small></div>
      <div class="kav" role="img"><svg viewBox="0 0 110 214" aria-hidden="true"><defs><clipPath id="kavIc"><path d="M14 44Q8 50 8 60V186Q8 204 26 204H84Q102 204 102 186V60Q102 50 96 44Z"/></clipPath></defs><path d="M14 44Q8 50 8 60V186Q8 204 26 204H84Q102 204 102 186V60Q102 50 96 44Z" fill="rgba(255,255,255,.34)"/><g clip-path="url(#kavIc)">${ic.map(([x, y, r, a], i) => `<g class="kav-s" data-i="${i}"><svg x="${x - 2}" y="${y}" width="25" height="25" viewBox="0 0 100 100"><g transform="rotate(${a} 50 50)"><use href="#sk-${sek[r % 5]}" width="100" height="100"/></g></svg></g>`).join('')}</g><path d="M14 44Q8 50 8 60V186Q8 204 26 204H84Q102 204 102 186V60Q102 50 96 44Z" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="4"/><path d="M20 64V170" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".65"/><rect x="10" y="22" width="90" height="24" rx="8" fill="#a06810"/><rect x="10" y="18" width="90" height="24" rx="8" fill="#ffcf3d"/><path d="M18 25H78" stroke="#fff6c9" stroke-width="5" stroke-linecap="round"/></svg>${[0, 1, 2].map(i => `<span class="kav-y" data-y="${i}" style="bottom:${[10, 48, 78][i]}%">${seker('yildiz')}</span>`).join('')}</div><p class="puan"><b>0</b><small>${T('puan', 'points')}</small></p></aside>
    ${aletli ? `<div class="aletler" role="group" aria-label="${T('Yardımcı aletler', 'Helpers')}">${['kasik', 'masa', 'cirpici'].map(a => `<button type="button" class="alet" data-alet="${a}">${seker(a)}<b></b><span class="gizli">${adi(a)}</span></button>`).join('')}<p class="alet-yazi" role="status"></p></div>` : '<div class="aletler bos"></div>'}
    <p class="gizli" id="duyur" aria-live="polite"></p>
  </div>`;
  eko.cubukRengi(KATLAR[kat - 1].k); canlandir(kok); arkaCiz($('.oy-arka', kok), kat);
  const el = { tepsi: $('.tepsi', kok), hedef: $('.hedefler', kok), saat: $('.saat', kok), puan: $('.puan b', kok), kav: $('.kav', kok), soz: $('.soz', kok), nerdy: $('.oy-nerdy', kok), duyur: $('#duyur', kok), orta: $('.oy-orta', kok), alet: $('.alet-yazi', kok) };
  // Sunucu tohumu alınabildiyse kayit = { tohum, hamleler }: sonuç hn-dogrula'da yeniden oynatılır (tekrar.js).
  let depo = null, bilet = null, kayit = null;
  let m, s, bitti = true, arac = null, tutulan = -1, bekleyen = null, puanHedef = 0, puanGoster = 0, goster = {}, ipS = 0, ikramOldu = false, kapandi = false, aletKullandi = 0, sureKalan = 90, sureS = 0, ucan = 0, tur = null, son_ = null, basladi = Date.now(), sari = 0;

  /* ---------- göstergeler ---------- */
  const hedefKur = () => { goster = {}; el.hedef.innerHTML = m.hedef.map(h => { const [a, i] = hedefAd(h.tip, sek, b); goster[h.tip] = h.kalan; return `<li data-tip="${h.tip}"${h.kalan ? '' : ' class="tamam"'}>${seker(a)}<b>${h.kalan}</b><span class="gizli">${i}</span></li>`; }).join('') || `<li class="puanli">${seker('yildiz')}<span>${kip === 'gunluk' ? T('20 hamlede en çok puan', 'Most points in 20 moves') : T('Süre bitmeden en çok puan', 'Most points before time runs out')}</span></li>`; };
  const hedefYaz = tip => { const l = $(`[data-tip="${tip}"]`, el.hedef); if (!l) return; $('b', l).textContent = goster[tip]; l.classList.toggle('tamam', !goster[tip]); };
  const hamleYaz = () => { const v = kip === 'telas' ? Math.ceil(sureKalan) : m.hamle, top = kip === 'telas' ? 90 : b.hamle; $('b', el.saat).textContent = v; $('.saat-y', el.saat).setAttribute('stroke-dasharray', `${Math.max(0, Math.min(100, v / top * 100))} 100`); el.saat.classList.toggle('az', v <= (kip === 'telas' ? 10 : 5)); el.saat.setAttribute('aria-label', v + ' ' + (kip === 'telas' ? T('saniye', 'seconds') : T('hamle', 'moves'))); };
  /** Puan -> kavanoz yüksekliği: 2. yıldız yarıda, 3. yıldız dörtte üçte */
  const doluluk = p => (p < yil[0] ? p / yil[0] * .5 : p < yil[1] ? .5 + (p - yil[0]) / (yil[1] - yil[0]) * .3 : .8 + Math.min(.2, (p - yil[1]) / yil[1] * .4));
  let sonDolu = -1;
  const puanDongu = () => { if (kapandi) return; if (puanGoster !== puanHedef) { const f = puanHedef - puanGoster; puanGoster += Math.abs(f) < 12 || document.hidden ? f : f * .14; el.puan.textContent = sayi(puanGoster); const k = Math.floor(doluluk(puanGoster) * 40); if (k !== sonDolu) { sonDolu = k; $$('.kav-s', el.kav).forEach(q => q.classList.toggle('var', +q.dataset.i < k)); [1, yil[0], yil[1]].forEach((y, i) => { const e = $(`[data-y="${i}"]`, el.kav), v = puanGoster >= y && (i || puanGoster > 0); if (v && !e.classList.contains('var') && i) cal('yildiz', i); e.classList.toggle('var', !!v); }); el.kav.setAttribute('aria-label', sayi(puanHedef) + ' ' + T('puan', 'points')); } } setTimeout(puanDongu, 33); };
  const aletYaz = () => $$('.alet', kok).forEach(q => { const a = q.dataset.alet; $('b', q).textContent = D.alet[a]; q.classList.toggle('yok', !D.alet[a]); q.classList.toggle('secili', arac === a); q.setAttribute('aria-pressed', arac === a); });
  const de = (metin, ms) => WN.nerdySay(el.nerdy, metin, ms), yap = (a, ms) => WN.nerdyReact(el.nerdy, a, ms);
  function sozYaz(metin, buyuk = false) { const q = document.createElement('span'); q.textContent = metin; q.className = buyuk ? 'buyuk' : ''; q.style.setProperty('--a', (Math.random() * 10 - 5).toFixed(1) + 'deg'); el.soz.replaceChildren(q); setTimeout(() => q.remove(), buyuk ? 1700 : 1100); }
  function topla(tip, x, y, cizim) {
    D.ist.topla[cizim] = (D.ist.topla[cizim] || 0) + 1; if (tip[0] === 'r' && tip.length === 2) D.ist.seker++; if (!goster[tip]) return; goster[tip]--; const l = $(`[data-tip="${tip}"]`, el.hedef), var_ = () => { hedefYaz(tip); l?.animate?.([{ scale: 1 }, { scale: 1.28 }, { scale: 1 }], 220); };
    if (azHareket() || ucan > 16 || document.hidden || !l) return var_(); const r = $('.sk', l).getBoundingClientRect(), u = document.createElement('div'), bo = s.s; u.className = 'ucan'; u.innerHTML = seker(cizim); u.style.cssText = `left:${x - bo / 2}px;top:${y - bo / 2}px;width:${bo}px;height:${bo}px`; document.body.append(u); ucan++;
    const dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y, e = (Math.random() - .5) * 120, k = r.width / bo; u.animate([{ transform: 'translate(0,0) scale(1)', easing: 'cubic-bezier(.3,0,.6,.6)' }, { transform: `translate(${dx * .35 + e * .6}px,${dy * .35 + 40 + Math.abs(e) * .4}px) scale(1.12) rotate(${e / 3}deg)`, offset: .4, easing: 'cubic-bezier(.4,.2,.7,1)' }, { transform: `translate(${dx}px,${dy}px) scale(${k}) rotate(${e}deg)` }], { duration: 560 + Math.random() * 160 }).finished.catch(() => { }).then(() => { u.remove(); ucan--; if (!kapandi) var_(); });
  }
  function olay(ne, v) {
    if (ne === 'puan') { puanHedef += v; yaris?.puan(puanHedef); } else if (ne === 'zincir') { D.ist.zincir = Math.max(D.ist.zincir, v); if (v >= 3) { sozYaz(SOZ()[Math.min(5, v - 3)]); yap(sec(['cheer', 'clap', 'dance']), 1600); } if (kip === 'telas' && v >= 4 && !bitti) sureKalan = Math.min(120, sureKalan + 1); }
    else if (ne === 'ozel') { const a = OZ[v]; if (a) { D.ist.ozel[a] = (D.ist.ozel[a] || 0) + 1; } if (v === DAHI) { yap('surprise', 1600); de(T('Benden bir tane daha!', 'Another me!')); } if (kip === 'telas' && !bitti) { sureKalan = Math.min(120, sureKalan + 2); el.saat.animate?.([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], 260); } }
    else if (ne === 'birlesim') { D.ist.birlesim++; sozYaz(v[0] === DAHI && v[1] === DAHI ? T('Çifte Dahi!', 'Double Genius!') : T('Birleşim!', 'Combo!')); yap('surprise', 1500); } else if (ne === 'karistir') de(T('Hamle kalmadı, karıştırıyorum.', 'No moves left. Stirring!'));
  }

  /* ---------- sonuç ---------- */
  /** Turun sayıları olay listesinden, ekranda oynatılmadan önce çıkar: z en uzun zincir, o yapılan özel taşlar, b birleşimler */
  const say = ol => { for (const o of ol) if (o.tur === 'patla') { if (o.zincir > 1) tur.z = Math.max(tur.z, o.zincir); for (const y of o.yeni) if (OZ[y.t]) tur.o[OZ[y.t]] = (tur.o[OZ[y.t]] || 0) + 1; tur.b += o.ozel.filter(q => q.t === 'birlesim').length; } };
  const resmiGun = () => kip === 'gunluk' && !D.gun[gun];
  /** Hamle motorda bitince: oyun sona erdiyse kayıt hemen yazılır. Kutlama sırasında çıkılsa da kaybolmaz. */
  const isle = ol => { say(ol); if (m.durum === 'kazandi') kazanKaydet(); else if (m.durum === 'bitti') puanKaydet(); };
  const kaydet = h => { if (!kayit) return; if (kayit.hamleler.length >= HAMLE_SINIRI) kayit = null; else kayit.hamleler.push(h); };
  /** Bölüm ve Telaş için tek kullanımlık bilet. Yarışta ve Günün Tepsisi'nde tohum koddan ya da tarihten gelir. */
  async function biletAl() {
    bilet = kayit = null;
    if (kip === 'gunluk' || yaris) return null;
    depo ||= await import('../../../ortak/js/sonuc.js?v=34').catch(() => null);
    const e = depo?.basla('candynerd', kip, { tekrar: true }); if (!e) return null;
    let sure; await Promise.race([e.bilet, new Promise(ok => { sure = setTimeout(ok, 1200); })]); clearTimeout(sure);
    const t = e.tohumAl(); bilet = e; if (!tohumMu(t)) return null;
    kayit = { tohum: t, hamleler: [] }; return t;
  }
  /** ayrinti: ekranda yazan değerler; sunucu hamlelerden kendisi hesaplayıp onları kullanır. */
  const sonucYaz = (puan, ayrinti, sonuc = null) => { if (bilet) depo.bitir(bilet, { sonuc, puan, ayrinti: { ...ayrinti, ...(kayit ? { surum: SURUM, tohum: kayit.tohum, hamleler: kayit.hamleler } : {}) }, yerel: !kayit, sirali: kip === 'bolum' }); };

  /* ---------- hamle ---------- */
  const ipucuKur = () => { clearTimeout(ipS); if (s) s.ipucu = null; if (bitti || !D.ayar.ipucu) return; ipS = setTimeout(() => { if (!bitti && !s.mesgul && !$('dialog[open]')) { const h = enIyiHamle(m, Math.random, .25); if (h) s.ipucu = h; } }, kip === 'bolum' && n === 1 && m.hamle > b.hamle - 3 ? 500 : 7000); };
  const secKare = c => { s.secili = tutulan = c; if (c >= 0) cal('sec'); };
  async function hamle(x, y = x) {
    if (bitti || !s) return; if (s.mesgul) { bekleyen = [x, y]; s.hiz = Math.max(s.hiz, 1.9); return; } secKare(-1); s.ipucu = null; clearTimeout(ipS);
    if (arac) return aletKullan(x, y); const once = m.hamle, ol = m.oyna(x, y, { serbest: kip === 'telas' });
    if (!ol) { if (x !== y) { const kilitli = m.e[x] || m.e[y]; await s.gecersiz(x, y); if (kip === 'telas' && sureKalan <= 0 && !bitti) return sonra(); /* süre bu sırada doldu */ if (!kilitli && Math.random() < .12) de(T('O hamlede eşleşme çıkmıyor.', 'That swap makes no match.')); } ipucuKur(); return; }
    kaydet([x, y]); if (resmiGun()) { if (D.gunYari?.gun !== gun) D.gunYari = { gun, h: [] }; D.gunYari.h.push([x, y]); sakla(); } isle(ol); if (once !== m.hamle) hamleYaz(); s.hiz = kip === 'telas' ? 1.3 : 1; await s.oynat(ol); s.hiz = 1; await sonra();
  }
  async function sonra() {
    if (kapandi) return; puanHedef = m.puan; yaris?.puan(m.puan); for (const h of m.hedef) if (goster[h.tip] !== h.kalan) { if (h.tip === 'karamel' && h.kalan > goster[h.tip]) $(`[data-tip="karamel"]`, el.hedef)?.classList.remove('tamam'); goster[h.tip] = h.kalan; hedefYaz(h.tip); } hamleYaz(); aletYaz();
    if (m.durum === 'kazandi') return kazan(); if (m.durum === 'kaybetti') return kaybet(); if (m.durum === 'bitti' || (kip === 'telas' && sureKalan <= 0)) return puanBitti();
    if (kip !== 'telas' && m.hamle === 5) { de(T('Son beş hamle, dikkatli!', 'Five moves left, careful!')); yap('panic', 1500); } const q = bekleyen; bekleyen = null; if (q) return hamle(...q); ipucuKur();
  }

  /* ---------- yardımcı aletler ---------- */
  const ALETYAZI = { kasik: () => T('Almak istediğin kareye dokun.', 'Tap the square to remove.'), masa: () => T('Yan yana iki şekeri seç ya da kaydır.', 'Pick or swipe two neighbours.') };
  function aletSec(a) {
    if (bitti || s.mesgul) return; if (arac === a) { arac = null; } else if (!D.alet[a]) { bildir(T('Bu aletten kalmadı. Her beş bölümde bir kutu çıkar.', 'None left. Every fifth level comes with a box.')); return; } else if (a === 'cirpici') { arac = a; return aletKullan(0, 0); } else arac = a;
    s.hedefKare = arac === 'kasik' ? c => m.v[c] && (m.t[c] || m.e[c]) && m.t[c] !== 20 : arac === 'masa' ? c => m.oynar(c) : null; el.alet.textContent = arac ? ALETYAZI[arac]() : ''; secKare(-1); aletYaz(); if (arac) cal('sec');
  }
  async function aletKullan(x, y) {
    const a = arac; if (a === 'masa' && x === y) return; const ol = m.arac(a, x, y); if (!ol) return cal('gecersiz'); kaydet(a === 'kasik' ? ['k', x] : a === 'masa' ? ['m', x, y] : ['c']); arac = null; s.hedefKare = null; el.alet.textContent = ''; D.alet[a]--; aletKullandi++; sakla(); aletYaz(); isle(ol); if (a === 'kasik') cal('kon'); await s.oynat(ol); await sonra();
  }

  /* ---------- bitiş ---------- */
  const istYaz = () => { D.ist.oyun++; D.ist.puan += m.puan; D.ist.sure += Math.round((Date.now() - basladi) / 1000); basladi = Date.now(); sakla(); };
  async function solen(ol) { s.hiz = 1.45; await s.oynat(ol); s.hiz = 1; puanHedef = m.puan; await bekle(document.hidden ? 0 : 450); }
  function kazanKaydet() {
    globalThis.dispatchEvent?.(new Event('nerd:tur'));
    const kalan = m.hamle, hamleSayisi = b.hamle + (ikramOldu ? 5 : 0) - kalan, kombo = Math.max(1, tur.z); /* şölenden önce: artan hamleler sayılmaz */ const ol = m.solen(); say(ol);
    const y = m.puan >= yil[1] ? 3 : m.puan >= yil[0] ? 2 : 1, eski = D.bolum[n], ilk = !eski, rekor = eski && m.puan > eski.p, kutu = {};
    // Saklanan hamle ve kombo en yüksek puanlı geçişindir; puan eşitse az hamleli olan kalır
    const gecis = { p: m.puan, h: hamleSayisi, k: kombo }, iyi = !eski || gecis.p > eski.p || (gecis.p === eski.p && !(eski.h <= gecis.h));
    D.bolum[n] = { ...(iyi ? gecis : eski), y: Math.max(y, eski?.y || 0) }; D.acik = Math.max(D.acik, n + 1); delete D.kayip[n]; D.ist.kazanilan++; D.ist.yardimsiz = aletKullandi ? 0 : (D.ist.yardimsiz || 0) + 1;
    const ver = (a, k = 1) => { kutu[a] = (kutu[a] || 0) + k; D.alet[a] += k; }; if (ilk && n % 20 === 0) { ver('kasik', 2); ver('masa', 2); ver('cirpici', 2); } else if (ilk && n % 5 === 0) { ver(['kasik', 'masa', 'cirpici'][n / 5 % 3]); ver(['kasik', 'masa', 'cirpici'][(n / 5 + 1) % 3]); } if (y === 3 && (eski?.y || 0) < 3 && n % 5) ver(['kasik', 'masa', 'cirpici'][n % 3]); istYaz(); sonucYaz(n, { bolum: n, skor: m.puan, yildiz: y, hamle: hamleSayisi, kombo }, 'kazandi');
    son_ = { ol, kalan, hamleSayisi, kombo, y, ilk, rekor, kutu };
  }
  async function kazan() {
    bitti = true; clearTimeout(ipS); s.ipucu = null; const { ol, kalan, hamleSayisi, kombo, y, ilk, rekor, kutu } = son_; cal('kazandi'); sozYaz(T('Sipariş tamam!', 'Order complete!'), true); yap('cheer', 5000); el.duyur.textContent = T('Sipariş tamam!', 'Order complete!'); await bekle(document.hidden ? 0 : 950); if (kapandi) return; await solen(ol); if (kapandi) return;
    const son = n === 200, katBitti = ilk && n % 20 === 0 && !son; if (y === 3 || katBitti || son) konfeti(son ? 6 : 3);
    const p = pencere(`<div class="son-nerdy">${nerdy(son ? 'dance' : y === 3 ? 'cheer' : 'clap')}</div><h2>${son ? T('Pastanın tepesindesin!', 'You reached the top of the cake!') : katBitti ? T(`${katAd(kat)} tamam!`, `${katAd(kat)} done!`) : T(`Bölüm ${n} tamam`, `Level ${n} complete`)}</h2>
      <div class="son-yildiz">${[1, 2, 3].map(i => `<span class="${i <= y ? 'dolu' : ''}" style="--i:${i}">${seker(i <= y ? 'yildiz' : 'yildizBos')}</span>`).join('')}</div><p class="son-puan"><b>${sayi(m.puan)}</b> ${T('puan', 'points')}${rekor ? ` <em>${T('Yeni rekor', 'New best')}</em>` : ''}</p>
      <p class="son-alt">${y < 3 ? T(`${y + 1}. yıldıza ${sayi((y === 1 ? yil[0] : yil[1]) - m.puan)} puan kaldı.`, `${sayi((y === 1 ? yil[0] : yil[1]) - m.puan)} points short of star ${y + 1}.`) : kalan ? T(`${kalan} hamle artırdın.`, `${kalan} moves to spare.`) : T('Tam zamanında!', 'Just in time!')}</p>
      <p class="son-gecis">${T(`${hamleSayisi} hamle · ${kombo} kombo`, `${hamleSayisi} moves · ${kombo} chain`)}</p>${esikYazi(b, m.puan)}
      ${Object.keys(kutu).length ? `<div class="son-kutu"><b>${T('Kutudan çıkanlar', 'In the box')}</b>${Object.entries(kutu).map(([a, k]) => `<span>${seker(a)}×${k}</span>`).join('')}</div>` : ''}${katBitti ? `<div class="son-kat" style="background-image:url(assets/img/kat/${kat + 1}.svg?v=25)"><span>${T('Sıradaki kat', 'Next tier')}: <b>${katAd(kat + 1)}</b></span></div>` : ''}
      <div class="son-dug">${son ? `<button type="button" class="ambalaj kucuk" data-kapat="harita" autofocus><span>${T('Pastaya bak', 'See the cake')}</span></button>` : `<button type="button" class="ambalaj kucuk" data-kapat="sonraki" autofocus><span>${T(`Bölüm ${n + 1}`, `Level ${n + 1}`)}</span></button>`}<div><button type="button" class="dug" data-kapat="tekrar">${simge('refresh', 16)}${T('Tekrar', 'Replay')}</button><button type="button" class="dug" data-kapat="harita">${seker('pasta')}${T('Pasta', 'Cake')}</button></div></div>`, { sinif: 'son', ad: T('Bölüm tamam', 'Level complete'), kilit: true });
    for (let i = 1; i <= y; i++) setTimeout(() => cal('yildiz', i - 1), 250 + i * 260); if (Object.keys(kutu).length) setTimeout(() => cal('kutu'), 1500); basarimBak(); const v = await p.soz; if (kapandi) return; if (v === 'sonraki') git('oyna/' + (n + 1)); else if (v === 'tekrar') basla(false); else git('harita/' + kat);
  }
  async function kaybet() {
    globalThis.dispatchEvent?.(new Event('nerd:tur'));
    bitti = true; clearTimeout(ipS); cal('kaybetti'); yap('sad', 4000); const k = D.kayip[n] = (D.kayip[n] || 0) + 1, kalan = m.hedef.filter(h => h.kalan > 0), az = kalan.length === 1 && kalan[0].kalan <= 4, ikram = !ikramOldu && (k >= 2 || az); await bekle(document.hidden ? 0 : 500); if (kapandi) return;
    const p = pencere(`<div class="son-nerdy">${nerdy('sad')}</div><h2>${az ? T('Kıl payı!', 'So close!') : T('Hamlen bitti', 'Out of moves')}</h2><p class="son-alt">${T('Siparişte eksik kalan', 'Still missing')}</p><ul class="fis-hedef">${kalan.map(h => { const [a, i] = hedefAd(h.tip, sek, b); return `<li>${seker(a)}<span>${i}</span><b>${h.kalan}</b></li>`; }).join('')}</ul>${esikYazi(b)}
      <div class="son-dug">${ikram ? `<button type="button" class="ambalaj kucuk nane" data-kapat="ikram" autofocus><span>${T('5 hamle daha', '5 more moves')}</span></button><p class="ikram">${T("Nerdy'den ikram, ücretsiz.", 'On the house, from Nerdy.')}</p>` : ''}<button type="button" class="${ikram ? 'dug' : 'ambalaj kucuk'}" data-kapat="tekrar"><span>${T('Tekrar dene', 'Try again')}</span></button><div><button type="button" class="dug" data-kapat="harita">${seker('pasta')}${T('Pasta', 'Cake')}</button></div></div>`, { sinif: 'son', ad: T('Hamlen bitti', 'Out of moves'), kilit: true });
    const v = await p.soz; if (kapandi) return; if (v === 'ikram') { ikramOldu = true; D.ist.ikram++; const karisti = ikramVer(m); kaydet(['i']); bitti = false; sakla(); hamleYaz(); cal('kutu'); de(T('Afiyet olsun, beş hamlen var!', 'Enjoy, five more moves!')); yap('cheer', 1800); if (karisti.length) await s.oynat(karisti); ipucuKur(); return; } istYaz(); if (v === 'tekrar') basla(false); else git('harita/' + kat);
  }
  function puanKaydet() {
    globalThis.dispatchEvent?.(new Event('nerd:tur'));
    if (kip === 'telas') m.hamle = 0; /* süreli oyunda artan hamle yok: tepside kalan özel taşlar patlar, o kadar */
    const ol = m.solen(); say(ol); istYaz(); const resmi = resmiGun(), rekor = kip === 'telas' && m.puan > D.telas.en;
    if (resmi) { D.gun[gun] = { p: m.puan, z: tur.z, o: tur.o, b: tur.b }; delete D.gunYari; sakla(); }
    if (kip === 'telas') { D.telas.say++; D.telas.en = Math.max(D.telas.en, m.puan); sakla(); sonucYaz(m.puan, { kombo: Math.max(1, tur.z) }); }
    son_ = { ol, resmi, rekor };
  }
  async function puanBitti() {
    bitti = true; clearTimeout(ipS); clearInterval(sureS); if (!son_) puanKaydet(); const { ol, resmi, rekor } = son_;
    sozYaz(kip === 'telas' ? T('Süre doldu!', 'Time is up!') : T('Tepsi bitti!', 'Tray finished!'), true); cal('kazandi'); await bekle(document.hidden ? 0 : 800); if (kapandi) return; await solen(ol); if (kapandi) return;
    if (kip === 'gunluk') { if (resmi) { basarimBak(); konfeti(2.4); git('gunluk'); } else { const e = D.gun[gun].p; const p = pencere(`<div class="son-nerdy">${nerdy('clap')}</div><h2>${sayi(m.puan)} ${T('puan', 'points')}</h2><p class="son-alt">${T(`Alıştırma turu. Bugünkü asıl puanın ${sayi(e)}.`, `Practice round. Your official score today is ${sayi(e)}.`)}</p><div class="son-dug"><button type="button" class="ambalaj kucuk" data-kapat="t" autofocus><span>${T('Tekrar', 'Again')}</span></button><div><button type="button" class="dug" data-kapat="g">${T('Bugünün sonucu', 'Today’s result')}</button></div></div>`, { sinif: 'son', ad: T('Alıştırma bitti', 'Practice done'), kilit: true }); const v = await p.soz; if (kapandi) return; if (v === 't') basla(false); else git('gunluk'); } return; }
    basarimBak(); if (rekor) konfeti(2.6); if (yaris) { yaris.bitti(m.puan); el.duyur.textContent = `${sayi(m.puan)} ${T('puan', 'points')}`; return; }
    const p = pencere(`<div class="son-nerdy">${nerdy(rekor ? 'cheer' : 'clap')}</div><h2>${sayi(m.puan)} ${T('puan', 'points')}</h2><p class="son-alt">${rekor ? T('Yeni rekorun!', 'That is your new best!') : T(`Rekorun ${sayi(D.telas.en)}. En uzun zincirin ${tur.z} dalga.`, `Your best is ${sayi(D.telas.en)}. Longest chain: ${tur.z} waves.`)}</p><div class="son-dug"><button type="button" class="ambalaj kucuk" data-kapat="tekrar" autofocus><span>${T('Bir daha', 'Once more')}</span></button><div><button type="button" class="dug" id="telPay">${simge('paylas', 16)}${T('Paylaş', 'Share')}</button><button type="button" class="dug" data-kapat="ana">${T('Vitrin', 'Home')}</button></div></div>`, { sinif: 'son', ad: T('Süre doldu', 'Time is up'), kilit: true });
    $('#telPay', p.d).onclick = () => paylas(`CandyNerd · ${T('Telaş', 'Rush')}\n🍬 ${sayi(m.puan)} ${T('puan', 'points')} · 🔥 ${tur.z}\n${adresi('telas')}`); const v = await p.soz; if (kapandi) return; if (v === 'tekrar') git('telas'); else git('');
  }

  /* ---------- başlangıç ---------- */
  const olcu = () => { const r = el.orta.getBoundingClientRect(); return s.boyutla(r.width - 4, r.height - 4); };
  async function tanit() { const y = TANITIM[n]; if (kip !== 'bolum' || !y || D.goren[n]) return; D.goren[n] = 1; sakla(); await pencere(`<div class="tanit-r">${seker(y[0])}</div><h2>${T(...y[1])}</h2><p>${T(...y[2])}</p><button type="button" class="ambalaj kucuk" data-kapat="1" autofocus><span>${T('Anladım', 'Got it')}</span></button>`, { sinif: 'tanit', ad: T(...y[1]) }).soz; }
  async function basla(ilk) {
    clearTimeout(ipS); clearInterval(sureS); bitti = true; arac = null; bekleyen = null; tutulan = -1; ikramOldu = false; aletKullandi = 0; tur = { z: 0, o: {}, b: 0 }; son_ = null; sureKalan = 90; puanHedef = puanGoster = 0; sonDolu = -1; el.puan.textContent = '0'; $$('.var', el.kav).forEach(q => q.classList.remove('var')); basladi = Date.now(); const no = ++sari;
    const sunucuTohumu = await biletAl(); if (kapandi || no !== sari) return;
    m = new Motor(b, kip === 'gunluk' || yaris ? bil.tohum : sunucuTohumu ?? (Math.random() * 2 ** 31 | 0)); if (resmiGun() && D.gunYari?.gun === gun && Array.isArray(D.gunYari.h)) for (const h of D.gunYari.h) { const ol = Array.isArray(h) && h.every(c => Number.isInteger(c) && c >= 0 && c < m.n) && m.oyna(h[0], h[1]); if (!ol) break; /* bozuk kayıt */ say(ol); }
      s?.kapat(); el.tepsi.replaceChildren(); s = new Sahne(el.tepsi, { kaydir: (x, y) => { if (arac === 'kasik') return; tutulan = -1; hamle(x, y); }, dokun, topla, olay }); s.sakin = azHareket(); await s.kur(m, { kat, sekerler: sek }); if (kapandi || no !== sari) return; for (const q of s.tas.values()) q.a = 0; await olcu(); if (kapandi || no !== sari) return; hedefKur(); hamleYaz(); aletYaz(); el.tepsi.focus({ preventScroll: true }); if (m.puan) { puanHedef = m.puan; puanGoster = m.puan - 1; }
    if (ilk && kip === 'bolum' && sessionStorage.getItem('cn-gordu') !== String(n)) { sozYaz(ad, true); await bekle(azHareket() || document.hidden ? 0 : 500); } sessionStorage.removeItem('cn-gordu'); if (kapandi || no !== sari) return; await s.giris(); if (kapandi || no !== sari) return; if (ilk) await tanit(); if (kapandi || no !== sari) return;
    if (kip === 'telas') { for (const q of ['3', '2', '1', T('Başla!', 'Go!')]) { sozYaz(q); cal('tik'); await bekle(document.hidden ? 0 : 620); if (kapandi || no !== sari) return; } let z = performance.now(); sureS = setInterval(() => { const y = performance.now(), dur = document.hidden || $('dialog[open]'); if (!dur) { const e = Math.ceil(sureKalan); sureKalan -= Math.min(1, (y - z) / 1000); if (Math.ceil(sureKalan) !== e) { hamleYaz(); if (sureKalan <= 10 && sureKalan > 0) cal('tik'); } } z = y; if (sureKalan <= 0) { clearInterval(sureS); if (!s.mesgul && !bitti) sonra(); } }, 100); }
    bitti = false; if (m.durum) { puanKaydet(); return sonra(); } /* son hamlesi kayıtta kalmış Günün Tepsisi */ if (kip === 'bolum' && n === 1 && ilk) { de(T('Kıpırdayan şekeri yanındakinin üstüne kaydır!', 'Swipe the wiggling candy onto its neighbour!'), 6000); yap('point', 5000); } else if (ilk) yap('wave', 1800); ipucuKur();
  }
  function dokun(c) {
    if (bitti) return; if (arac === 'kasik') return aletKullan(c, c); if (s.mesgul) return; const oz = ozelMi(m.t[c]) && !m.e[c];
    if (tutulan >= 0 && tutulan !== c && m.kom[tutulan].includes(c)) { const x = tutulan; secKare(-1); return hamle(x, c); } if (oz && !arac && tutulan < 0) return hamle(c, c); if (tutulan === c) return secKare(-1); if (m.oynar(c)) secKare(c); else { cal('gecersiz'); s.salla(c); }
  }

  /* ---------- klavye ---------- */
  const RAD = t => (t > 0 && t <= RENK ? adi(sek[t - 1]) : t === 20 ? adi('yumurta') : OZ[t] ? adi(OZ[t] === 'oklava' ? 'oklava-yat' : OZ[t]) : ''), ENG = ['', 'biskuvi', 'karamel', 'kase', 'kavanoz', 'pamuk'];
  el.tepsi.addEventListener('keydown', e => {
    const Y = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!s || !m) return;
    if (Y) { e.preventDefault(); if (s.imlec < 0) { s.imlec = m.v.findIndex(Boolean); } else { let x = s.imlec % m.w, y = s.imlec / m.w | 0; do { x += Y[0]; y += Y[1]; } while (x >= 0 && y >= 0 && x < m.w && y < m.h && !m.v[y * m.w + x]); if (x < 0 || y < 0 || x >= m.w || y >= m.h) return; const c = y * m.w + x; if (tutulan >= 0) { const t = tutulan; tutulan = -1; s.secili = -1; if (m.kom[t].includes(c)) { s.imlec = c; hamle(t, c); return; } } s.imlec = c; } const c = s.imlec; el.duyur.textContent = [m.e[c] ? adi(ENG[m.e[c]]) : '', RAD(m.t[c])].filter(Boolean).join(', ') + ` · ${(c / m.w | 0) + 1}. ${T('sıra', 'row')}, ${c % m.w + 1}. ${T('sütun', 'column')}`; }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (s.imlec >= 0) dokun(s.imlec); } else if (e.key === 'Escape' && (tutulan >= 0 || arac)) { secKare(-1); if (arac) aletSec(arac); } else if (e.key.toLowerCase() === 'h' && !s.mesgul && !bitti) s.ipucu = enIyiHamle(m);
  });
  kok.addEventListener('click', async e => { const a = e.target.closest('[data-alet]'); if (a) return aletSec(a.dataset.alet); if (e.target.closest('#oyAyar')) return ayarlar(); if (e.target.closest('#tekrarBtn') && yaris) return bildir(T('Yarış baştan alınmaz.', 'A race cannot be restarted.')); if (e.target.closest('#tekrarBtn') && s && !s.mesgul && !bitti) { if (kip === 'gunluk' && !D.gun[gun] && m.hamle < b.hamle) { bildir(T('Günün Tepsisi baştan alınmaz. Bitirince istediğin kadar alıştırma yapabilirsin.', 'The Daily Tray cannot be restarted. You can practise as much as you like afterwards.')); return; } if (kip === 'bolum' && m.hamle < b.hamle) istYaz(); basla(false); } });
  const ro = new ResizeObserver(() => { if (s?.m) olcu(); }); ro.observe(el.orta); puanDongu(); basla(true);
  // deneme ve hata ayıklama için
  WN.oyun = { get m() { return m; }, get s() { return s; }, hamle, get bitti() { return bitti; }, /* yeniden çizilirse kaybolacak bir tur var mı */ get suruyor() { return !kapandi && !bitti && !!m && !resmiGun() && (kip === 'telas' || m.hamle < b.hamle); }, set sure(v) { sureKalan = v; }, aletSec, aletKullan, b };
  return () => { kapandi = true; clearTimeout(ipS); clearInterval(sureS); ro.disconnect(); s?.kapat(); $$('.ucan').forEach(q => q.remove()); yaris?.kapat(); eko.cubukRengi('#ff5f98'); };
}

/* ---------- Günün Tepsisi sonucu ---------- */
function gunOzet(kok, git, baslik) {
  const gun = bugun(), g = D.gun[gun], bil = gunBolumu(gun); baslik(T('Günün Tepsisi', 'Daily Tray')); document.documentElement.classList.remove('oyunda'); let acik = true;
  const OB = { oklava: '🥖', kazan: '🍲', ari: '🐝', dahi: '🎓' }, gunler = Array.from({ length: 7 }, (_, i) => bugun(i - 6));
  const yaz = () => { const fark = g.n ? g.p - g.n : 0; kok.innerHTML = `<div class="oy-arka" style="background:${KATLAR[bil.kat - 1].k}"></div><section class="gun-kart"><div class="son-nerdy">${nerdy(g.n ? (fark > 0 ? 'cheer' : 'clap') : 'think')}</div><h1>${T('Günün Tepsisi', 'Daily Tray')}</h1>
    <div class="gun-kars"><div><small>${D.ad ? D.ad.replace(/[<&]/g, '') : T('Sen', 'You')}</small><b>${sayi(g.p)}</b></div><i>${T('karşı', 'vs')}</i><div><small>Nerdy</small><b>${g.n ? sayi(g.n) : '…'}</b></div></div>
    <p class="son-alt">${!g.n ? T('Nerdy aynı tepsiyi oynuyor…', 'Nerdy is playing the same tray…') : fark > 0 ? T(`Nerdy'yi ${sayi(fark)} puanla geçtin!`, `You beat Nerdy by ${sayi(fark)}!`) : !fark ? T('Berabere! Nerdy şaşkın.', 'A tie! Nerdy is baffled.') : T(`Nerdy ${sayi(-fark)} puan önde bitirdi.`, `Nerdy finished ${sayi(-fark)} ahead.`)}</p>
    <ul class="gun-ozet"><li>${T('En uzun zincir', 'Longest chain')}<b>${g.z || 0}</b></li>${Object.entries(g.o || {}).map(([a, k]) => `<li>${seker(a === 'oklava' ? 'oklava-yat' : a)}<b>×${k}</b></li>`).join('')}</ul>
    <ol class="gun-hafta">${gunler.map(x => `<li class="${D.gun[x] ? 'var' : ''}" title="${D.gun[x] ? sayi(D.gun[x].p) : ''}">${seker(D.gun[x] ? 'yildiz' : 'yildizBos')}<small>${new Date(x).toLocaleDateString(T('tr-TR', 'en-GB'), { weekday: 'short' })}</small></li>`).join('')}</ol>
    <div class="son-dug"><button type="button" class="ambalaj kucuk" id="gunPay"><span>${T('Paylaş', 'Share')}</span></button><div><button type="button" class="dug" id="gunTek">${simge('refresh', 16)}${T('Alıştırma yap', 'Practise')}</button><a class="dug" href="#/harita">${seker('pasta')}${T('Pasta', 'Cake')}</a></div></div><p class="gun-geri">${T('Yeni tepsiye', 'Next tray in')} <b></b></p></section>`;
    canlandir(kok); arkaCiz($('.oy-arka', kok), bil.kat); $('#gunPay', kok).onclick = () => paylas(`CandyNerd · ${T('Günün Tepsisi', 'Daily Tray')} ${gun.slice(8)}.${gun.slice(5, 7)}\n🍬 ${sayi(g.p)}${g.n ? ` · Nerdy ${sayi(g.n)} ${g.p > g.n ? '😎' : '🤓'}` : ''}\n${[g.z ? '🔥' + g.z : '', ...Object.entries(g.o || {}).map(([a, k]) => OB[a] + k)].filter(Boolean).join(' ')}${gunSeri() > 1 ? `\n📅 ${T(`${gunSeri()} günlük seri`, `${gunSeri()}-day streak`)}` : ''}\n${adresi('gunluk')}`); $('#gunTek', kok).onclick = () => git('gunluk/tekrar'); geri(); };
  const geri = () => { const e = $('.gun-geri b', kok); if (!e) return; const f = 864e5 - (Date.now() + 108e5) % 864e5, z = x => String(Math.floor(x)).padStart(2, '0'); e.textContent = `${z(f / 36e5)}:${z(f / 6e4 % 60)}:${z(f / 1e3 % 60)}`; };
  yaz(); const t = setInterval(geri, 1000); if (!g.n) nerdyPuani(bil).then(async p => { await bekle(500); g.n = p; sakla(); if (acik) { yaz(); if (g.p > p) cal('kazandi'); basarimBak(); } }); return () => { acik = false; clearInterval(t); };
}
