// Oyunun oynandığı yer: giriş kartı, geri sayım, üst çubuk, duraklatma, sonuç ve madalya.
// Arkadaşla yarış da burada (#/yaris/<kod>): kod iki tarafa da aynı oyunu ve aynı tohumu verir.
import { Sahne, karma } from './cekirdek.js?v=24';
import { OYUN, OYUNLAR } from './oyunlar.js?v=24';
import { YER, yerSvg } from './yerler.js?v=24';
import { D, sakla, madalya, bugun, gunBitti } from './kayit.js?v=24';
import { cikartmaBak } from './cikartma.js?v=24';
import { esyaSvg } from './esya.js?v=24';
import { T } from './dil.js?v=24';
import { $, $$, esc, simge, ikon, nerdy, canlandir, kisa, sayi, uclu, madalyaSvg, madalyaAd, buyukBas, bekle, azHareket, bildir, konfeti, paylas, adresi, pencere, sec, sor } from './parca.js?v=24';
import { ses, titre } from './ses.js?v=24';
import { eko } from './uygulama.js?v=24';
import { havaKur } from './sahneler.js?v=24';
import { skorKutusu } from './skor.js?v=24';
import { yarisim } from '../../../ortak/js/arkadas.js?v=35';
const YARISLIK = OYUNLAR.filter(o => !o.sonsuz && !o.kalici);
export default async function (kok, { yol, git, baslik, sayfa }) {
  const kod = sayfa === 'yaris' ? yol[0] || '-' : null, [id, mod] = kod ? [YARISLIK[karma('yaris ' + kod) % YARISLIK.length].id] : yol, og = OYUN[id], gun = mod === 'gun' ? bugun() : null;
  if (!og) { git(''); return; }
  if (gun && D.gun[gun]?.[id]) { git('gunluk'); return; }
  const davet = kod && yarisim(kod);
  if (kod && !davet) { git(''); bildir(T('Yarış daveti bulunamadı.', 'Race invitation not found.')); return; }
  baslik(T(...og.ad));
  const [m, depo] = davet?.ben?.b ? [] : await Promise.all([import(`./oyun/${id}.js?v=24`), import('../../../ortak/js/sonuc.js?v=35').catch(() => null), Promise.race([havaKur(), new Promise(r => setTimeout(r, 2500))])]); // hava yavaş inerse oyun beklemez, gelince boyanır
  if (!kok.isConnected) return;
  const yaris = kod ? eko.yaris(kod, { kapaninca: () => git('') }) : null;
  if (kod && !yaris) { git(''); return; }
  if (yaris?.bittiMi) return () => yaris.kapat();
  const geriEtiket = T('Adaya dön', 'Back to the island');
  const geri = yaris
    ? `<button type="button" class="yuv" data-geri aria-label="${geriEtiket}">${simge('ilk', 22)}</button>`
    : `<a class="yuv" href="#/${gun ? 'gunluk' : ''}" aria-label="${geriEtiket}">${simge('ilk', 22)}</a>`;
  const birim = og.kalici ? ' ' + T(...og.tablo.birim) : '', dokunmatik = matchMedia('(pointer: coarse)').matches; kok.innerHTML = `<div class="oy" style="--c:${YER[id][0]}"><div class="oy-sahne${og.dom ? ' dom' : ''}"></div><div class="oy-ust">${geri}${nerdy('idle', 'oy-nerdy')}<ul class="oy-bilgi"></ul><div class="oy-puan" aria-live="off"><b>0</b><i><u></u></i></div><button type="button" class="yuv" data-dur aria-label="${T('Duraklat', 'Pause')}">${simge('gear', 22)}</button></div><div class="oy-perde"></div></div>`; canlandir(kok);
  const kutu = $('.oy-sahne', kok), perde = $('.oy-perde', kok), pEl = $('.oy-puan b', kok), cub = $('.oy-puan u', kok), bEl = $('.oy-bilgi', kok), nEl = $('.oy-nerdy', kok), rek = () => (D.rekor[id] ||= { p: 0, m: 0, n: 0 }), derece = p => og.esik.filter(e => p >= e).length;
  let s = null, hal = 'giris', mad = 0, bas = 0, eskiP = 0, kapali = false, kayitS = 0, el = null, ilkPuan = 0, araS = 0, skorBirak = null;
  const skor = once => { skorBirak?.(); skorBirak = skorKutusu($('.ot', perde), id, depo, { once, baglanti: !yaris }); };
  const gecmiseBasla = () => { el = depo?.basla('noworrynerd', id) || null; ilkPuan = og.kalici ? Math.floor(s.oyun.ozet().puan) : 0; araS = Date.now(); };
  // Süren (birikimli) oyunun ara durumu. Yalnız bu oturumda ilerlemişse ve sunucuya en son giden değeri (D.ara) geçmişse yazılır:
  // aynı değer ikinci kez gitmez. ayriliyor: oyundan çıkılıyorsa yeni bilet istenmez.
  const araYaz = ayriliyor => {
    if (og.kalici && el && hal === 'oyun') {
      const z = s.oyun.ozet(), p = Math.floor(z.puan);
      if (p > ilkPuan && p > ((D.ara ||= {})[id] || 0)) {
        if (depo.bitir(el, { ...z, puan: p, ayrinti: { ...z.ayrinti, ara: 1 } }).durum === 'bekliyor') { D.ara[id] = p; sakla(); }
        ilkPuan = p; araS = Date.now(); el = ayriliyor ? null : depo.basla('noworrynerd', id);
      }
    }
    if (ayriliyor) el = null;
  };
  // Saniyeler WN üstünden kısaltılabilir (tarayıcı testi).
  const araGecti = (ad, sn) => Date.now() - araS >= (WN[ad] ?? sn) * 1000;
  const araErken = () => { if (araGecti('araEnAz', 30)) araYaz(); };
  const araSaati = og.kalici ? setInterval(() => { if (hal === 'oyun' && !s.dur && araGecti('araSn', 120)) araYaz(); }, 1000) : 0;
  // Günün Üçlüsü'nde bir hak var: oyun başladığı anda kayda girer, yarıda çıkılırsa o anki puanla kalır.
  const gunYaz = () => { if (gun && hal === 'oyun') (D.gun[gun] ||= {})[id] = { p: s.puan, m: derece(s.puan) }; };
  const c = {
    ustPx: 74, kalici: (D.kalici[id] ||= {}), sakla, puan(p) { pEl.textContent = kisa(p); if (hal === 'oyun') { yaris?.puan(p); gunYaz(); } const m = derece(p); cub.style.width = m >= 3 ? '100%' : `${Math.max(0, Math.min(1, (p - (m ? og.esik[m - 1] : 0)) / (og.esik[m] - (m ? og.esik[m - 1] : 0)))) * 100}%`; cub.dataset.m = m; if (m > mad && hal === 'oyun') { mad = m; ses('madalya', m); bildir(`${madalyaSvg(m)} ${buyukBas(T(`${madalyaAd(m)} madalya!`, `${madalyaAd(m)} medal!`))}`, 1500); if (og.sonsuz) { const r = rek(); if (m > r.m) { r.m = m; r.p = p; sakla(); cikartmaBak(); konfeti(1.8); } } } if (og.sonsuz && hal === 'oyun') { const r = rek(); if (p > r.p) { r.p = p; if (performance.now() - kayitS > 4000) { kayitS = performance.now(); sakla(); } } } },
    bilgi(l) { const y = l.filter(b => b.m !== ''); if (bEl.children.length !== y.length) bEl.innerHTML = y.map(b => `<li>${ikon(b.i)}<span></span></li>`).join(''); [...bEl.children].forEach((e, i) => { if (e.lastChild.textContent !== y[i].m) e.lastChild.textContent = y[i].m; e.classList.toggle('az', !!y[i].r); if (e.dataset.i !== y[i].i) { e.dataset.i = y[i].i; e.firstElementChild.outerHTML = ikon(y[i].i); } }); }, nerdy(h, soz, ms = 1800) { WN.nerdyReact(nEl, h, ms); if (soz) WN.nerdySay(nEl, soz, ms); }, bitir,
  };
  function kur() { araYaz(true); s?.kapat(); mad = og.sonsuz ? madalya(id) : 0; c.puan(0); bEl.innerHTML = ''; s = new Sahne(kutu, c, { tohum: gun ? karma(gun + id) : kod ? karma(kod + id) : undefined, sakin: azHareket(), dom: og.dom }); s.ad = D.ad; s.dur = true; s.baslat(m.default(s)); WN.sahne = s; }
  function giris() {
    hal = 'giris'; const r = D.rekor[id]; perde.className = 'oy-perde acik giris'; perde.innerHTML = `<div class="gk"><div class="gk-resim">${yerSvg(id)}</div><div class="gk-ic"><h1>${esc(T(...og.ad))}</h1><ol>${og.nasil.map(n => `<li>${esc(T(...n))}</li>`).join('')}</ol>${T(...og.tus) && !dokunmatik ? `<p class="gk-tus">${simge('laptop', 18)}${esc(T(...og.tus))}</p>` : ''}<div class="gk-esik">${og.esik.map((e, i) => `<span class="${(r?.m || 0) > i ? 'var' : ''}">${madalyaSvg((r?.m || 0) > i || !r?.m ? i + 1 : i + 1)}${kisa(e)}</span>`).join('')}${r?.p ? `<em>${T('en iyi', 'best')} ${kisa(r.p)}</em>` : ''}</div>${gun ? `<p class="gk-gun">${T('Günün Üçlüsü: bir hakkın var.', 'Daily Trio: you have one try.')}</p>` : yaris ? `<p class="gk-gun">${T(`${esc(yaris.ad)} ile yarışıyorsun: tek tur, ikinize de aynı oyun.`, `Racing ${esc(yaris.ad)}: one round, the same game for both.`)}</p>` : ''}<button type="button" class="dug ana buyuk" data-basla>${simge('play', 22)}${r?.n && og.kalici ? T('Devam et', 'Continue') : T('Başla', 'Start')}</button><div class="ot"></div></div></div>`; $('[data-basla]', perde).focus({ preventScroll: true }); skor();
  }
  async function basla() { if (hal === 'sayim') return; hal = 'sayim'; s.oyun.klavyeAc?.(); /* telefon klavyesi ancak dokunuşun içinde açılır */ skorBirak?.(); gecmiseBasla(); ses('basla'); perde.className = 'oy-perde acik sayim'; if (!og.sonsuz && !azHareket()) for (const n of [3, 2, 1]) { perde.innerHTML = `<b class="say">${n}</b>`; ses('sayac'); await bekle(430); if (kapali || hal !== 'sayim') return; } perde.className = 'oy-perde'; perde.innerHTML = ''; hal = 'oyun'; bas = Date.now(); eskiP = D.rekor[id]?.p || 0; s.dur = false; if (!s.oyun.klavyeAc) document.activeElement?.blur?.(); if (gun) { gunYaz(); sakla(); } if (document.hidden && !og.sonsuz) duraklat(); }
  const sureYaz = () => { if (bas) { D.ist.sure += Math.min(1800, (Date.now() - bas) / 1000); bas = 0; sakla(); } };
  async function bitir(son) {
    if (hal !== 'oyun') return; hal = 'son';
    // Ara durumda zaten giden değer bir daha gönderilmez. Düğme baştan başladığı için kaydı sıfırlanır.
    if (el && !(og.kalici && Math.floor(son.puan) <= (D.ara?.[id] || 0))) depo.bitir(el, { puan: son.puan, ayrinti: son.ayrinti, sonuc: son.sonuc }); el = null; if (og.kalici && !og.sonsuz) delete D.ara?.[id]; sureYaz(); const r = rek(), p = son.puan, md = derece(p), eskiM = r.m, rekor = p > eskiP && eskiP > 0; r.n++; r.p = Math.max(r.p, p); r.m = Math.max(r.m, md); D.ist.oyun++; if (gun) { (D.gun[gun] ||= {})[id] = { p, m: md }; } sakla(); const cik = cikartmaBak(), sonraki = md < 3 && og.esik[md]; WN.sonuc = { id, puan: p, md }; yaris?.bitti(p);
    await bekle(s.hiz > 1 ? 10 : 700); if (kapali) return; const oneri = sec(OYUNLAR.filter(o => o.id !== id && !madalya(o.id))) || sec(OYUNLAR.filter(o => o.id !== id && madalya(o.id) < 3)) || sec(OYUNLAR.filter(o => o.id !== id)), hallar = ['think', 'clap', 'cheer', 'dance'], lafi = [[T('Isınma turuydu.', 'That was the warm-up.'), T('Yaklaştın, bir daha!', 'Close. Again!')], [T('İşte bu, renk geldi!', 'That is it, colour is back!'), T('Bronz da parlar.', 'Bronze shines too.')], [T('Gümüş gibi iş.', 'Silver work.'), T('Altına ramak kaldı.', 'Gold is within reach.')], [T('Altın! Ada seninle gurur duyuyor.', 'Gold! The island is proud.'), T('Şapkamı çıkarıyorum. Çıkmıyor ama niyetim o.', 'Hats off. It is stuck, but I mean it.')]][md];
    perde.className = 'oy-perde acik son'; perde.innerHTML = `<div class="sk m${md}"><div>${nerdy(hallar[md], 'sk-nerdy')}<p class="sk-laf">${esc(sec(lafi))}</p><p class="sk-puan"><b>0</b>${birim ? `<small>${esc(birim)}</small>` : ''}</p>${rekor ? `<p class="sk-rekor">${T('Yeni rekor!', 'New record!')}</p>` : ''}</div><div><div class="sk-mad">${[1, 2, 3].map(i => `<span class="${md >= i ? 'var' : ''}" style="--g:${.5 + i * .28}s">${madalyaSvg(md >= i ? i : 0)}<small>${kisa(og.esik[i - 1])}</small></span>`).join('')}</div>${son.satir ? `<p class="sk-satir">${esc(son.satir)}</p>` : ''}${sonraki ? `<p class="sk-kalan">${T(`${buyukBas(madalyaAd(md + 1))} için ${kisa(Math.ceil(sonraki - p))} daha`, `${kisa(Math.ceil(sonraki - p))} more for ${madalyaAd(md + 1)}`)}</p>` : ''}${cik.map(q => `<p class="sk-cik">${esyaSvg(q[1])}<span>${T('Yeni çıkartma', 'New sticker')}: <b>${esc(T(...q[2]))}</b></span></p>`).join('')}<div class="sk-dug">${gun ? `<a class="dug ana" href="#/gunluk">${gunBitti(gun) ? T('Üçlüyü gör', 'See your trio') : T('Sıradaki oyun', 'Next game')}</a>` : yaris ? '' : `<button type="button" class="dug ana" data-tekrar>${simge('refresh', 20)}${T('Bir daha', 'Again')}</button><a class="dug" href="#/oyna/${oneri.id}">${esc(T(...oneri.ad))}</a>`}<button type="button" class="dug" data-pay>${simge('paylas', 20)}${T('Paylaş', 'Share')}</button><a class="dug" href="#/">${md > 0 && !eskiM ? T('Rengi gör', 'See the colour') : T('Ada', 'Island')}</a></div><div class="ot"></div></div></div>`; canlandir(perde); $('.dug.ana', perde)?.focus({ preventScroll: true });
    // Az önceki sonuç sunucuya gittikten sonra okunur ki sıran onu da saysın.
    skor(depo && Promise.race([depo.gonder(), bekle(6000)]));
    const h = $('.sk-puan b', perde), ms = azHareket() ? 1 : 900, t0 = performance.now(); (function sayac(t) { const q = Math.min(1, Math.max(0, t - t0) / ms); h.textContent = kisa(Math.round(p * (1 - (1 - q) ** 3))); if (q < 1 && h.isConnected) requestAnimationFrame(sayac); })(t0); for (let i = 1; i <= md; i++) setTimeout(() => { if (!kapali && h.isConnected) { ses('madalya', i); titre(20); } }, 500 + i * 280); if (!md) ses('bitti'); if (md === 3 || (rekor && md > eskiM)) setTimeout(() => !kapali && konfeti(), 1300);
    $('[data-pay]', perde).addEventListener('click', () => paylas(`NoWorryNerd · ${T(...og.ad)}\n${['▫️', '🥉', '🥈', '🥇'][md]} ${kisa(p)}${birim}\n${adresi('oyna/' + id)}`));
  }
  let pn = null; async function duraklat() { if (hal !== 'oyun' || pn) return; s.dur = true; sureYaz(); araErken(); pn = pencere(`<h2>${T('Mola', 'Break')}</h2><ol class="mola">${og.nasil.map(n => `<li>${esc(T(...n))}</li>`).join('')}</ol><div class="ayar-s">${simge('sound', 20)}<span id="ms">${T('Ses ve titreşim', 'Sound and vibration')}</span><button type="button" class="anahtar" role="switch" aria-checked="${D.ayar.ses}" aria-labelledby="ms" data-ses></button></div><div class="pencere-alt"><button type="button" class="dug" data-kapat="cik">${yaris ? T('Yarıştan çık', 'Leave the race') : T('Çık', 'Leave')}</button>${og.sonsuz || og.kalici || gun || yaris ? '' : `<button type="button" class="dug" data-kapat="bas">${T('Baştan', 'Restart')}</button>`}<button type="button" class="dug ana" data-kapat="">${T('Devam', 'Resume')}</button></div>`, { ad: T('Mola', 'Break') }); $('[data-ses]', pn.d).addEventListener('click', e => { D.ayar.ses = !D.ayar.ses; e.currentTarget.setAttribute('aria-checked', D.ayar.ses); sakla(); }); $('.ana', pn.d).focus(); { const d = pn.d; d.addEventListener('click', () => { if (!d.open && !d.returnValue) s.oyun.klavyeAc?.(); }); } const v = await pn.soz; pn = null; if (kapali) return; if (v === 'cik') { if (!og.kalici) return cikSor(); return git(''); } if (v === 'bas') { kur(); return basla(); } bas = Date.now(); s.dur = false; }
  // Süren turdan çıkış: kaydı saklanmayan oyunda önce sorulur.
  async function cikSor() {
    if (hal !== 'oyun' || pn) return; pn = true; s.dur = true; sureYaz();
    const baslik = yaris ? T('Yarıştan çıkılsın mı?', 'Leave the race?') : T('Oyundan çıkılsın mı?', 'Leave the game?');
    const evet = await sor(baslik, yaris ? T(`Puanın ${sayi(s.puan)} olarak yazılır ve tur kapanır.`, `Your score is recorded as ${sayi(s.puan)} and the round ends.`) : gun ? T(`Günün Üçlüsü'nde bir hakkın var: puanın ${sayi(s.puan)} olarak kalır.`, `You have one try in the Daily Trio: your score stays at ${sayi(s.puan)}.`) : T('Bu tur kaydedilmez.', 'This round will not be saved.'), T('Çık', 'Leave'));
    pn = null; if (kapali) return; if (evet) return git(gun ? 'gunluk' : ''); bas = Date.now(); s.dur = false;
  }
  const tus = e => { if (e.key === 'Escape' && hal === 'oyun' && !document.querySelector('dialog[open]') && id !== 'yagmur' && id !== 'sise') { e.preventDefault(); duraklat(); } }, gizli = () => { if (!document.hidden || hal !== 'oyun') return; araErken(); if (!og.sonsuz) duraklat(); };
  const yarisBitir = () => { if (yaris && hal === 'oyun') yaris.bitti(s.puan); };
  const ayril = () => { araYaz(true); yarisBitir(); if (gun) sakla(); };
  const don = e => {
    if (!e.persisted || hal !== 'oyun') return;
    if (yaris?.bittiMi) git('yaris/' + kod);
    else if (!el) gecmiseBasla();
  };
  addEventListener('pagehide', ayril); addEventListener('pageshow', don);
  document.addEventListener('keydown', tus); document.addEventListener('visibilitychange', gizli); kok.addEventListener('click', e => { if (e.target.closest('[data-geri]')) { if (hal === 'oyun') cikSor(); else git(''); } else if (e.target.closest('.oy-ust a') && hal === 'oyun' && !og.kalici) { e.preventDefault(); cikSor(); } else if (e.target.closest('[data-dur]')) duraklat(); else if (e.target.closest('[data-basla]')) basla(); else if (e.target.closest('[data-tekrar]')) { kur(); basla(); } });
  kur(); giris(); WN.oyunT = { basla, get s() { return s; }, get hal() { return hal; } };
  return () => { araYaz(true); clearInterval(araSaati); skorBirak?.(); kapali = true; removeEventListener('pagehide', ayril); removeEventListener('pageshow', don); yarisBitir(); yaris?.kapat(); sureYaz(); s?.kapat(); sakla(); document.removeEventListener('keydown', tus); document.removeEventListener('visibilitychange', gizli); };
}
