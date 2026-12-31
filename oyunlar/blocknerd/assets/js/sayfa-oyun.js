// Oyun sayfası: bölüm, sonsuz ve günün tahtası aynı masada oynanır. Kural motor.js'te, görüntü sahne.js'te; burası dokunuşları, göstergeleri ve sonucu yönetir.
import { D, sakla, hemenSakla, bugun, skorYaz, enPuan, acik, siradaki, SAYI, bitenSay } from './kayit.js?v=23'; import { T } from './dil.js?v=23'; import { $, $$, simge, sayi, sec, bildir, pencere, sor, yildizlar, tablo, emojiTablo, paylas, adresi, konfeti, nerdy, azHareket, bekle } from './parca.js?v=23'; import { ses, titre, muzik } from './ses.js?v=23'; import { oda, odaAc } from './oda.js?v=23'; import { Oyun, Bot, PARCA, GUC, DONUK, N } from './motor.js?v=23'; import { BOLUMLER } from './bolumler.js?v=23'; import { DUNYA, RENK, TEMALAR } from './dunya-ad.js?v=23'; import { KURAL, kurallari, hedefSimge, hedefAd } from './kurallar.js?v=23'; import { gunTahta, madalya, HAK, MADAD } from './gunluk.js?v=23'; import { dunyaKur, ayarlar, konus, balonYer, sus, kutlaRozet, eko } from './uygulama.js?v=23';
const GUCAD = { cekic: ['cekic', 'Çekiç', 'Hammer', 'Kırmak istediğin kareye dokun', 'Tap a tile to smash it'], dondur: ['refresh', 'Döndür', 'Rotate', 'Döndürmek istediğin parçaya dokun', 'Tap a piece to rotate it'], yenile: ['cevir', 'Yenile', 'Refresh', '', ''] };
const SOZ = [['Güzel!', 'Nice!'], ['Harika!', 'Great!'], ['Muhteşem!', 'Superb!'], ['İnanılmaz!', 'Unreal!']], NEDEN = { sikisti: ['Yer kalmadı', 'No room left'], hamle: ['Hamlen bitti', 'Out of moves'], bomba: ['Bomba patladı', 'The bomb went off'] };
import { SURUM, HAMLE_SINIRI, sonsuzOyun, cizgiOdulu, hamleKaydi, yenidenOyna, tohumMu, yildiz, gucKaydi } from './tekrar.js?v=23';

async function biletBekle(el) {
  let zaman;
  try {
    await Promise.race([el.bilet, new Promise(tamam => { zaman = setTimeout(tamam, 1200); })]);
  } finally {
    clearTimeout(zaman);
  }
}
// Sayfa aynı adreste baştan çizilirse (dil değişti, hesaptan kayıt geldi) süren oyun buradan geri alınır.
let askida = null;
export default async function (ic, { yol, baslik, git, sayfa }) {
  const dv = askida?.hash === location.hash ? askida : null;
  if (!dv) askida?.yaris?.kapat();
  askida = null;
  /* Arkadaşla yarış (#/yaris/<kod>): günün tahtası gibi oynanır, kod iki tarafa da aynı resmi ve aynı parçaları verir */
  const yaris = dv ? dv.yaris : sayfa === 'yaris' ? eko.yaris(yol[0], { kapaninca: () => git('') }) : null; if (sayfa === 'yaris' && (!yaris || yaris.bittiMi)) { yaris?.kapat(); bildir(T('Bu yarış bitmiş', 'This race is over')); git(''); return null; }
  const tur = yol[0], bolumMu = !yaris && /^\d+$/.test(tur || ''), no = +tur; if (bolumMu && (no < 1 || no > SAYI || !acik(no))) { git('album'); return null; }
  const mod = bolumMu ? 'bolum' : yaris || tur === 'gunluk' ? 'gun' : 'sonsuz', b = bolumMu ? BOLUMLER[no - 1] : null, gt = dv ? dv.gt : mod === 'gun' ? gunTahta(yaris ? 'yaris-' + tur : undefined) : null, gAd = yaris ? T('Blok yarışı', 'Block race') : T('Günün Tahtası', 'Daily Board'), gk = mod === 'gun' && !yaris ? (D.gun[gt.gun] ||= { n: 0, p: 0 }) : null; if (gk && gk.n >= HAK && !dv) { git('gunluk'); return null; }
  let yarim = mod === 'sonsuz' && yol[1] === 'devam' ? D.yarim : null;
  const dunya = b?.d || gt?.dunya || yarim?.w || (TEMALAR.includes(yol[1]) ? yol[1] : D.dunya);
  let tohum = gt?.tohum ?? (Math.random() * 1e9 | 0);
  const oncekiEn = dv ? dv.oncekiEn : gk?.p || 0; // bu denemeden önceki en iyi
  let g, sonucDeposu, sonucEli, tekrar = null;
  if (dv) ({ g, sonucDeposu, sonucEli, tekrar } = dv);
  if (dv) yarim = null;
  else if (mod === 'sonsuz') {
    sonucDeposu = await import('../../../ortak/js/sonuc.js?v=34').catch(() => null);
    if (!ic.isConnected) return null;
    const eski = yarim?.tekrar;
    if (eski?.surum === SURUM && tohumMu(eski.tohum)) {
      g = yenidenOyna(eski.tohum, eski.hamleler);
      if (g && !g.bitti) tekrar = { ...eski, hamleler: [...eski.hamleler] };
      else g = null;
    }
    sonucEli = sonucDeposu?.basla('blocknerd', 'sonsuz', { bilet: !yarim, tekrar: true, onceki: tekrar });
    if (!yarim && sonucEli) await biletBekle(sonucEli);
    if (!ic.isConnected) return null;
    const sunucuTohumu = sonucEli?.tohumAl();
    if (!yarim && tohumMu(sunucuTohumu)) {
      tohum = sunucuTohumu;
      tekrar = { ...sonucEli.biletAl(), sahip: sonucEli.sahip, surum: SURUM, tohum, hamleler: [] };
    }
  }
  if (mod === 'bolum' && !dv) {
    // Üyenin bölümü sunucunun tohumuyla oynanır; hamleler kaydedilir, geçince sunucu yeniden oynatır.
    sonucDeposu = await import('../../../ortak/js/sonuc.js?v=34').catch(() => null);
    if (!ic.isConnected) return null;
    sonucEli = sonucDeposu?.basla('blocknerd', 'bolum', { tekrar: true });
    if (sonucEli) await biletBekle(sonucEli);
    if (!ic.isConnected) return null;
    const sunucuTohumu = sonucEli?.tohumAl();
    if (tohumMu(sunucuTohumu)) { tohum = sunucuTohumu; tekrar = { surum: SURUM, tohum, hamleler: [] }; }
  }
  if (yarim && !g) {
    try { g = Oyun.oku(yarim.o, tohum); } catch { yarim = null; }
  }
  g ||= mod === 'sonsuz' ? sonsuzOyun(tohum) : new Oyun({ tohum, mod, b: b || gt?.b, dizi: gt?.dizi, guc: b ? D.guc : {} });
  if (b && tekrar && !dv) tekrar.guc = gucKaydi(g);
  const resim = b?.resim || gt?.resim, ad = b ? T(...b.ad) : gt ? T(...gt.ad) : T('Sonsuz', 'Endless');
  const kaydetHamle = h => {
    if (!tekrar || !h) return;
    if (tekrar.hamleler.length >= HAMLE_SINIRI) tekrar = null;
    else tekrar.hamleler.push(h);
  };
  baslik(b ? `${no}. ${ad}` : gt ? gAd : ad); dunyaKur(dunya); if (mod === 'sonsuz') { D.dunya = dunya; sakla(); }
  const pikseller = resim ? resim.split('/').flatMap((s, y) => [...s].flatMap((c, x) => c === '.' ? [] : [[y * N + x, x, y, 'roygbpw'.indexOf(c)]])) : [];
  ic.innerHTML = `<div class="hud m-${mod}"><div class="dokun"></div>
    <div class="h-sol"><div class="h-ust"><a class="yuv" href="#/${b ? 'album/' + dunya : yaris ? '' : gt ? 'gunluk' : 'sonsuz'}" aria-label="${T('Geri', 'Back')}" title="${T('Geri', 'Back')}">${simge('ok-sol', 22)}</a><button type="button" class="yuv" data-mola aria-label="${T('Mola', 'Pause')}" title="${T('Mola', 'Pause')}">${simge('dur', 22)}</button></div>
      <div class="h-kart"><div class="h-ad"><small>${b ? T(`${no}. bölüm`, `Level ${no}`) : gt ? gAd : T(...DUNYA[dunya].ad)}</small><h1>${ad}</h1></div>
        ${resim ? `<svg class="h-resim" viewBox="0 0 8 8" aria-hidden="true">${pikseller.map(([j, x, y, r]) => `<g data-j="${j}"><rect x="${x + .05}" y="${y + .05}" width=".9" height=".9" fill="var(--r${r})"/></g>`).join('')}</svg>` : ''}
        <ul class="h-hedef"></ul><div class="h-say"><div class="h-puan"><b>0</b><small></small></div>${g.b?.hamle ? `<div class="h-hamle"><b></b><small>${T('hamle', 'moves')}</small></div>` : ''}</div><div class="h-kombo"><b></b><i></i><i></i><i></i></div></div></div>
    <div class="h-guc" role="group" aria-label="${T('Güçler', 'Powers')}">${mod === 'gun' ? '' : GUC.map(k => `<button type="button" data-guc="${k}" title="${T(GUCAD[k][1], GUCAD[k][2])}"><span class="guc-k">${simge(GUCAD[k][0], 28)}</span><b></b><small>${T(GUCAD[k][1], GUCAD[k][2])}</small></button>`).join('')}</div>
    <div class="h-uyari" role="status"></div><div class="h-ucan" aria-hidden="true"></div><svg class="el" viewBox="0 0 24 24" aria-hidden="true"><use href="assets/img/icons.svg?v=23#hamle"/></svg><p class="sr" aria-live="polite"></p></div>`;
  const s = await odaAc(), bz = setTimeout(() => { const u = $('.h-uyari', ic); if (u) { $('.dokun', ic).insertAdjacentHTML('beforebegin', `<div class="h-bek" style="background-image: url(assets/img/dunya/${dunya}.webp?v=23)"></div>`); u.innerHTML = `<b>${T('Tezgâh kuruluyor', 'Setting up the bench')}</b>`; u.className = 'h-uyari bilgi var'; } }, 400); let acilan; try { acilan = await s.getir(dunya); } catch (e) { yaris?.kapat(); throw e; } finally { clearTimeout(bz); } $('.h-uyari', ic)?.classList.remove('var'); const bekR = $('.h-bek', ic); if (bekR) { bekR.classList.add('git'); setTimeout(() => bekR.remove(), 400); } if (!ic.isConnected) { yaris?.kapat(); return null; } const hud = $('.hud', ic), ucan = $('.h-ucan', ic), dk = $('.dokun', ic), I = D.ist; let bitti = false, arac = '', bos = 0, sure = 0, im = null, ders = b && no === 1 && !D.bolum[1] && !g.hamle ? 1 : 0, gor = 0, tutulan = -1, bas = null, mola = false, pk = 0, istE = { ...g.ist }, gemE = [...g.gem], kapali = false, zam = [];
  const sonraya = (f, ms) => { const z = setTimeout(() => { if (!kapali) f(); }, ms); zam.push(z); return z; };
  s.kip = 'oyun'; s.sakin = azHareket(); s.tema(acilan); if (acilan !== dunya) { dunyaKur(acilan); bildir(T('Bu atölye inemedi. Bağlantını kontrol et.', 'This workshop could not load. Check your connection.')); }

  /* ---------- göstergeler ---------- */
  const duzen = () => { const yat = innerWidth > innerHeight * 1.05, k = $('.h-sol', ic).getBoundingClientRect(), q = $('.h-guc', ic).getBoundingClientRect(); if (yat) s.duzen({ sol: k.right + 10, ust: 12, sag: q.width ? innerWidth - q.left + 12 : 20, alt: 12 }); else if (matchMedia('(max-width: 760px)').matches) s.duzen({ sol: 6, ust: Math.max(k.bottom + 6, 128), sag: 6, alt: q.height ? innerHeight - q.top + 8 : 18 }); else s.duzen({ sol: 12, ust: k.bottom + 6, sag: q.width ? innerWidth - q.left + 12 : 12, alt: 12 }); }; // dik tablette güçler sağ kenarda durur
  const hedefYaz = () => { const l = g.durum(), k = $('.h-hedef', ic), im_ = l.map(q => q.tur + (q.no ?? '')).join(); if (k.dataset.im !== im_) { k.dataset.im = im_; k.innerHTML = l.map(q => `<li data-h="${q.tur}${q.no ?? ''}" title="${hedefAd(q)}" class="t-${q.tur}${q.no ?? ''}">${simge(hedefSimge(q), 22)}<b></b></li>`).join(''); } l.forEach((q, i) => { const e = k.children[i], bit = q.var >= q.tam, kal = q.tur === 'puan' ? sayi(q.tam - q.var) : q.tur === 'kombo' ? '×' + q.tam : q.tam - q.var; if (bit && !e.classList.contains('oldu')) e.classList.add('oldu'); if (!bit) e.classList.remove('oldu'); const y = bit ? '✓' : String(kal), h = $('b', e); if (h.textContent !== y) { h.textContent = y; e.setAttribute('aria-label', `${hedefAd(q)}: ${bit ? T('tamam', 'done') : T(`${kal} kaldı`, `${kal} left`)}`); } }); };
  const gucYaz = () => $$('[data-guc]', ic).forEach(q => { const n = g.guc[q.dataset.guc]; $('b', q).textContent = n; q.disabled = !n; q.setAttribute('aria-pressed', arac === q.dataset.guc); q.setAttribute('aria-label', `${T(GUCAD[q.dataset.guc][1], GUCAD[q.dataset.guc][2])}, ${n}`); });
  const komboYaz = () => { const k = $('.h-kombo', ic), on = g.kombo > 0; k.classList.toggle('var', on); if (on) $('b', k).textContent = T(`Kombo ×${g.kombo}`, `Combo ×${g.kombo}`); $$('i', k).forEach((q, i) => q.classList.toggle('on', i < g.komboH)); };
  const yaz = () => { yaris?.puan(g.puan); hedefYaz(); gucYaz(); komboYaz(); const h = $('.h-hamle b', ic); if (h) { h.textContent = g.kalan; h.parentNode.classList.toggle('az', g.kalan <= 5); } $('.h-puan small', ic).textContent = mod === 'sonsuz' ? (g.puan > enPuan() && enPuan() ? T('Yeni rekor!', 'New best!') : enPuan() ? T(`en iyi ${sayi(enPuan())}`, `best ${sayi(enPuan())}`) : T('puan', 'points')) : gt && !yaris ? T(`puan, altın ${sayi(gt.sinir[2])}`, `points, gold ${sayi(gt.sinir[2])}`) : T('puan', 'points'); };
  const uyari = (html, sinif = '', ms = 0) => { const u = $('.h-uyari', ic); if (html && sinif !== 'sikis' && u.classList.contains('sikis') && u.classList.contains('var')) return; clearTimeout(u.z); u.className = 'h-uyari ' + sinif + (html ? ' var' : ''); if (html) u.innerHTML = html; if (ms) u.z = setTimeout(() => u.classList.remove('var'), ms); };
  const ucur = (yazi, x, y, sinif = '') => { const q = document.createElement('span'); q.className = sinif; q.innerHTML = yazi; ucan.append(q); const e = Math.max(70, q.offsetWidth / 2 * 1.15 + 8), u = Math.max(60, q.offsetHeight / 2 * 1.15 + 8); /* yazı kenardan taşmaz */ q.style.left = Math.max(e, Math.min(innerWidth - e, x)) + 'px'; q.style.top = Math.max(u, y) + 'px'; q.addEventListener('animationend', () => q.remove()); };
  const gonder = (html, sinif, [x, y], hedef, bitince, ms = 620) => { const r = hedef?.getBoundingClientRect(); if (!r || !r.width || azHareket()) { bitince?.(); return; } const q = document.createElement('em'); q.className = sinif; q.innerHTML = html; ucan.append(q); const hx = r.left + r.width / 2, hy = r.top + r.height / 2, ox = (x + hx) / 2 + (Math.random() - .5) * 120, oy = Math.min(y, hy) - 30 - Math.random() * 70; q.animate([{ transform: `translate(${x}px, ${y}px) scale(1)` }, { transform: `translate(${ox}px, ${oy}px) scale(1.150)`, offset: .45, easing: 'ease-in' }, { transform: `translate(${hx}px, ${hy}px) scale(.5)` }], { duration: ms + Math.random() * 160, easing: 'ease-out' }).finished.then(() => { q.remove(); if (!kapali) bitince?.(); }, () => 0); };
  s.olaylar = { ses: (a, x) => a === 'catla' ? ses('catla', 0, 0, x) : ses(a, x), piksel: (j, r, e) => { const q = $(`[data-j="${j}"]`, ic); if (!q) return; const k = pk++; gonder('', 'ucan-p', e, q, () => { q.classList.add('var'); ses('piksel', k); }); $('.ucan-p:last-child', ucan)?.style.setProperty('--c', `var(--r${r})`); }, tas: (w, e) => gonder(simge('gem' + w, 30), 'ucan-t t-gem' + w, e, $(`[data-h="gem${w}"]`, ic), () => { ses('tas', w); const q = $(`[data-h="gem${w}"]`, ic); q?.animate([{ scale: 1.35 }, { scale: 1 }], 260); }) };
  if (yarim || g.hamle) for (const [j] of pikseller) if (!g.kare[j]?.p) $(`[data-j="${j}"]`, ic)?.classList.add('var');

  /* ---------- hamle ---------- */
  const istYaz = () => { for (const k of ['kare', 'renkli', 'bomba', 'buz', 'sandik', 'hediye', 'guc']) { I[k] += g.ist[k] - (istE[k] || 0); } I.enCizgi = Math.max(I.enCizgi, g.ist.enCizgi); I.enKombo = Math.max(I.enKombo, g.enKombo); I.gem += g.gem.reduce((a, v, i) => a + v - gemE[i], 0); gemE = [...g.gem]; istE = { ...g.ist }; };
  const isle = (o, tasi) => {
    if (!o) return; kaydetHamle(hamleKaydi(o)); bos = 0; s.ipucu = null; s.secim = null; el(null); const sn = s.olay(o, tasi), k = s.orta || [0, 0], [x, y] = o.tur === 'koy' ? s.c.ekrana(k[0], 1, k[1]) : [innerWidth / 2, innerHeight / 2], n = o.cizgi?.length || 0;
    if (o.tur === 'koy') { ses('koy'); titre(8); I.hamle++; } if (n) { ses('kir', [n, o.kombo], 0, .05); titre(n > 1 ? [12, 30, 24] : 16); I.cizgi += n; if (n > 1 || o.kombo > 2) { const q = Math.min(3, Math.max(n - 2, Math.floor((o.kombo - 2) / 2))); sonraya(() => { ucur(T(...SOZ[Math.max(0, q)]), x, y - 46, 'soz'); ses('soz', q * 2); }, 160); if (q > 1 && Math.random() < .7) sonraya(() => konus(T(...sec([['Bunu defterime yazıyorum!', 'I am writing this one down!'], ['Kareler alkışlıyor!', 'The squares are clapping!'], ['Geometri budur!', 'Now that is geometry!']]))), 500); } if (o.renkli) sonraya(() => ucur(T('Tek renk +60', 'One colour +60'), x, y - 90, 'renkli'), 420); }
    if (o.temiz) { I.temiz++; sonraya(() => { ucur(T('Tertemiz! +300', 'Spotless! +300'), innerWidth / 2, innerHeight * .4, 'soz dev'); ses('temiz'); konus(T('Tahtayı sildin süpürdün!', 'You wiped the board clean!')); }, 460); }
    const pu = (o.puan || 0) + (o.ek?.puan || 0); if (n && pu) ucur('+' + sayi(pu), x, y, 'pu'); if (o.komboBitti) ses('kombobitti'); if (o.kapi) { sonraya(() => ses('kapi'), 340); uyari(T('Kapılar açıldı', 'The gates are open'), 'iyi', 1800); } if (o.hediye) sonraya(() => ses('hediye'), 110); if (o.sar) { ses('sar'); } if (o.uc) sonraya(() => ses('uc'), 200); if (o.ek?.cizgi?.length) { I.cizgi += o.ek.cizgi.length; ses('kir', [o.ek.cizgi.length, 1], 0, .3); }
    if (o.tepsi && o.tur !== 'yenile') sonraya(() => ses('tepsi'), n ? 280 : 90); if (o.tur === 'cekic') { ses('cekic'); titre([20, 20, 40]); } if (o.tur === 'dondur') ses('dondur'); if (o.tur === 'yenile') ses('yenile');
    const bm = g.kare.filter(c => c?.b).reduce((a, c) => Math.min(a, c.b), 99); if (o.tur === 'koy' && bm <= 5) ses('tik', bm <= 3 ? 1 : 0, 0, .12);
    istYaz(); if (mod === 'bolum') D.guc = { ...g.guc }; if (mod === 'sonsuz') { const q = cizgiOdulu(g); if (q) { g.guc[q]++; sonraya(() => { ses('guc'); uyari(`${simge(GUCAD[q][0], 24)}${T(`${g.cizgi} çizgi! Bir ${GUCAD[q][1].toLocaleLowerCase('tr')} kazandın`, `${g.cizgi} lines! You earned a ${GUCAD[q][2].toLowerCase()}`)}`, 'iyi', 2600); gucYaz(); }, 700); } D.yarim = g.bitti ? null : { w: dunya, o: g.yaz(), ...(tekrar ? { tekrar } : {}) }; } if (gk && g.puan > gk.p) { gk.p = g.puan; gk.m = madalya(gk.p, gt.sinir); } sakla();
    // Sayfa yenilenirse yeni oyun açılmasın: adres artık yarım oyunu gösterir
    if (mod === 'sonsuz' && D.yarim && location.hash !== '#/oyna/sonsuz/devam') history.replaceState(history.state, '', '#/oyna/sonsuz/devam');
    if (n) $('.sr', ic).textContent = T(`${n} çizgi kırıldı, ${pu} puan`, `${n} lines cleared, ${pu} points`); yaz(); if (g.bitti) { bitti = true; if (g.bitti === 'kazandi') kazanKaydet(); dk.classList.add('dur'); sonraya(son, g.bitti === 'kazandi' ? sn * 1000 + 250 : 700); return; }
    if (o.sikisti || g.sikisti()) { uyari(`<b>${T('Sığan parça yok', 'Nothing fits')}</b>${T('Bir güç kullan ya da oyunu bitir.', 'Use a power or finish the game.')}<button type="button" class="dug kucuk" data-pes>${T('Bitir', 'Finish')}</button>`, 'sikis'); ses('sikis'); hud.classList.add('sikis'); } else { if ($('.h-uyari', ic).classList.contains('sikis')) uyari(''); hud.classList.remove('sikis'); } if (ders) dersAdim(sn);
  };
  const oynat = (h, tasi = true) => { const o = h && g.oyna(...h); if (o) { gezBitir(); isle(o, tasi); } else { ses('geri'); } };
  const aracSec = k => { if (bitti || mola || tutulan !== -1) return; gezBitir(); s.ipucu = null; if (k === 'yenile') { arac = ''; if (g.guc.yenile) isle(g.yenile()); return; } arac = arac === k || !g.guc[k] ? '' : k; hud.dataset.arac = arac; gucYaz(); if (arac) uyari(T(GUCAD[k][3], GUCAD[k][4]), 'bilgi'); else uyari(''); }, aracBit = () => { arac = ''; hud.dataset.arac = ''; uyari(''); gucYaz(); };
  const arti = j => { const x = j % N, y = j / N | 0; return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([a, c]) => x + a < 0 || y + c < 0 || x + a > 7 || y + c > 7 ? [] : [(y + c) * N + x + a]); };

  /* ---------- dokunuş ---------- */
  const nok = e => { const r = dk.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  dk.addEventListener('pointerdown', e => {
    if (bitti || mola || e.button > 0 || tutulan !== -1) return; bos = 0; s.ipucu = null; el(null); gezBitir(); const p = nok(e);
    if (arac === 'cekic') { const j = s.karede(...p); if (j < 0) return aracBit(); const o = g.cekic(j); if (o) { aracBit(); isle(o); } else ses('olmaz'); return; }
    const i = s.tepside(...p); if (arac === 'dondur') { if (i < 0) return aracBit(); if (DONUK[g.tepsi[i].no] === g.tepsi[i].no) { bildir(T('Bu parça dönünce değişmiyor', 'This piece looks the same rotated')); return; } const o = g.dondur(i); if (o) { aracBit(); isle(o); } return; }
    if (i < 0) { if (s.secim !== null && s.secim !== undefined && g.tepsi[s.secim]) { const k = s.secim; s.tut(k, ...p, false); const h = s.birak(); s.secim = null; if (h) oynat(h); else ses('geri'); } else { const [nx, ny] = s.nerdyYeri(); if (Math.hypot(p[0] - nx, p[1] - ny - 50) < 60) { s.nerdy.yap(sec(['sevin', 'el', 'sas']), 1.4); konus(T(...sec([['Uzun çubuğu sona sakla.', 'Save the long bar for later.'], ['Dokuzluk için yer bırak.', 'Leave room for the big square.'], ['Gıdıklanıyorum!', 'That tickles!'], ['Kenarlar boş kalmasın.', 'Mind the edges.']]))); } } return; }
    dk.setPointerCapture(e.pointerId); tutulan = e.pointerId; bas = { i, p, t: performance.now(), oy: false, eski: s.secim }; s.tut(i, ...p, e.pointerType !== 'mouse'); ses('tut'); titre(5);
  });
  dk.addEventListener('pointermove', e => { const p = nok(e); if (e.pointerId === tutulan) { if (Math.hypot(p[0] - bas.p[0], p[1] - bas.p[1]) > 9) bas.oy = true; s.surukle(...p); bos = 0; return; } if (tutulan !== -1 || bitti) return; if (arac === 'cekic') { const j = s.karede(...p); s.ipucu = j >= 0 && g.kare[j] && !g.kare[j].kapi ? { kare: arti(j) } : null; s.uyan(); } else if (e.pointerType === 'mouse') { const i = s.tepside(...p); dk.style.cursor = i >= 0 ? 'grab' : ''; } });
  const birak = (e, iptal) => { if (e.pointerId !== tutulan) return; tutulan = -1; const h = s.birak(); if (!bas.oy && performance.now() - bas.t < 350) { s.secim = bas.eski === bas.i ? null : bas.i; if (s.secim !== null) ses('sec'); return; } if (iptal || bitti) return; if (h) oynat(h); else ses('geri'); }; dk.addEventListener('pointerup', e => birak(e)); dk.addEventListener('pointercancel', e => birak(e, true));

  const suruklemeBitir = () => { if (tutulan !== -1) { tutulan = -1; s.birak(); } };

  /* ---------- klavye ---------- */
  const gezBitir = () => { if (im) { im = null; s.gezdir(null); } }, gez = () => { const p = PARCA[g.tepsi[im.i].no]; im.x = Math.max(0, Math.min(N - p.w, im.x)); im.y = Math.max(0, Math.min(N - p.h, im.y)); s.gezdir(im); };
  const tus = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const k = e.key.toLowerCase();
    // Parça parmakta ya da faredeyken tuşlar oyuna karışmaz; Esc parçayı geri koyar
    if (tutulan !== -1) { if (k === 'escape') { suruklemeBitir(); e.preventDefault(); } return; } if (k === 'escape') { if (im) gezBitir(); else if (arac) aracBit(); else molaAc(); e.preventDefault(); return; } if (bitti || mola) return; const gi = { q: 'cekic', w: 'dondur', e: 'yenile' }[k];
    if (gi) { if (gi === 'dondur' && im && g.guc.dondur) { const i = im.i, o = g.dondur(i); if (o) { const { x, y } = im; isle(o); if (!bitti) { im = { i, x, y }; gez(); } } return; } if (gi === 'cekic' && im === null && arac === 'cekic') return aracBit(); return aracSec(gi); }
    if (/^([123]|arrow(left|right|up|down))$/.test(k)) document.activeElement?.closest?.('button, a')?.blur(); // yoksa Enter parçayı bırakmak yerine o düğmeye basar
    if (/^[123]$/.test(k)) { const i = +k - 1; if (!g.tepsi[i]) return ses('olmaz'); bos = 0; if (arac) aracBit(); const p = PARCA[g.tepsi[i].no]; im = { i, x: im?.x ?? Math.floor((N - p.w) / 2), y: im?.y ?? Math.floor((N - p.h) / 2) }; gez(); ses('sec'); return; }
    const yn = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k]; if (yn) { e.preventDefault(); if (!im) { const i = g.tepsi.findIndex(Boolean); if (i < 0) return; const p = PARCA[g.tepsi[i].no]; im = { i, x: Math.floor((N - p.w) / 2), y: Math.floor((N - p.h) / 2) }; } else { im.x += yn[0]; im.y += yn[1]; } gez(); ses('gez'); bos = 0; return; }
    if ((k === 'enter' || k === ' ') && im && !e.target.closest?.('button, a')) { e.preventDefault(); if (g.uyar(im.i, im.x, im.y)) { const h = [im.i, im.x, im.y]; oynat(h, false); } else ses('olmaz'); }
  }; addEventListener('keydown', tus);

  /* ---------- ders ve ipucu ---------- */
  const el = h => { const e = $('.el', ic); e.anim?.cancel(); e.classList.toggle('var', !!h); if (!h) return; const p = PARCA[g.tepsi[h[0]].no], [a, c] = s.tepYer(h[0]), A = s.c.ekrana(a, .5, c), B = s.c.ekrana(h[1] + p.w / 2 - 4, .5, h[2] + p.h / 2 - 4); e.anim = e.animate([{ transform: `translate(${A[0]}px, ${A[1]}px) scale(1.2)`, opacity: 0 }, { transform: `translate(${A[0]}px, ${A[1]}px) scale(1)`, opacity: 1, offset: .2 }, { transform: `translate(${B[0]}px, ${B[1]}px) scale(1)`, opacity: 1, offset: .75 }, { transform: `translate(${B[0]}px, ${B[1]}px) scale(1.2)`, opacity: 0 }], { duration: 1900, iterations: Infinity, easing: 'ease-in-out' }); };
  const oneri = () => { const h = new Bot(g, { en: 7, tohum: g.hamle + 1 }).hamle(); if (!h) return null; const p = PARCA[g.tepsi[h[0]].no]; s.ipucu = { kare: p.k.map(([a, q]) => (h[2] + q) * N + h[1] + a) }; s.secim = h[0]; s.uyan(); return h; };
  const DERS = [['Parçayı tut, parlayan yere sürükle.', 'Grab a piece and drag it to the glowing spot.'], ['Bir sıra ya da sütun dolunca kırılır.', 'A full row or column clears.'], ['Resmin bütün kareleri kırılınca bölüm biter.', 'Clear every tile of the picture to finish.']];
  const dersAdim = (sn = 0) => { if (ders > DERS.length) { ders = 0; uyari(''); return; } const k = ders++; sonraya(() => { if (bitti) return; uyari(`<b>${T(...DERS[k - 1])}</b>`, 'ders'); if (k < 3) { const h = oneri(); if (h) el(h); } else sonraya(() => { if (!bitti) uyari(''); }, 3600); }, sn * 1000 + 350); };

  /* ---------- başlangıç ---------- */
  const basla = () => { mola = false; if (ders) dersAdim(.8); else if (b) uyari(`<b>${ad}</b>${g.durum().map(q => `<span class="t-${q.tur}${q.no ?? ''}">${simge(hedefSimge(q), 22)}${q.tur === 'resim' ? '' : q.tur === 'kombo' ? '×' + q.tam : sayi(q.tam)}</span>`).join('')}`, 'baslik', 2400); else if (gt) uyari(`<b>${T(`${g.b.hamle} hamlede en çok puan`, `Best score in ${g.b.hamle} moves`)}</b>`, 'baslik', 2400); };
  yaz(); duzen(); s.bagla(g); if (oda.sahne.kip === 'oyun') s.uyan(); const goz = new ResizeObserver(duzen); goz.observe($('.h-sol', ic)); goz.observe($('.h-guc', ic)); oda.boyut = duzen;
  const yeniK = b ? kurallari(b).filter(k => !D.gordu[k]) : []; if (yeniK.length) { mola = true; sonraya(async () => { const p = pencere(`<div class="yeni-k"><h2>${yeniK.length > 1 ? T('Bu bölümde yeni', 'New in this level') : T('Yeni', 'New')}</h2><ul>${yeniK.slice(0, 4).map(k => `<li>${simge(KURAL[k][0], 40)}<div><b>${T(...KURAL[k][1])}</b><p>${T(...KURAL[k][2])}</p></div></li>`).join('')}</ul><button type="button" class="dug ana buyuk" data-kapat="1">${T('Anladım', 'Got it')}</button></div>`, { sinif: 'yeni', ad: T('Yeni kural', 'New rule') }); await p.soz; if (kapali) return; yeniK.forEach(k => D.gordu[k] = 1); sakla(); basla(); }, 900); } else basla();
  if (gk && !dv) { gk.n++; sakla(); }
  oda.kare = dt => {
    if (!mola && !bitti && !document.querySelector('dialog[open]')) { sure += dt; bos += dt; if (bos > 16 && !ders && D.ayar.ipucu && mod !== 'gun' && !im && !arac && !s.ipucu && tutulan === -1) { bos = -1e9; oneri(); } }
    if (gor !== g.puan) { gor += (g.puan - gor) * Math.min(1, dt * 9); if (Math.abs(g.puan - gor) < .6) gor = g.puan; const q = $('.h-puan b', ic), y = sayi(gor); if (q.textContent !== y) { q.textContent = y; q.classList.toggle('uzun', y.length > 5); } } muzik(dunya, bitti ? .1 : Math.min(.62, .22 + g.kombo * .06), .86, .36); s.guncelle(dt); s.ciz(dt); balonYer(dt);
  };

  /* ---------- mola, son ---------- */
  const molaAc = async () => { if (bitti || document.querySelector('dialog[open]')) return; suruklemeBitir(); mola = true; const p = pencere(`<h2>${T('Mola', 'Paused')}</h2>${nerdy('idle', 'mola-n')}<div class="dik"><button type="button" class="dug ana buyuk" data-kapat="">${simge('play', 20)}${T('Devam et', 'Resume')}</button><button type="button" class="dug" data-kapat="bas">${simge('refresh', 18)}${yaris ? T('Yarışı bitir', 'End the race') : gt ? T('Bu denemeyi bitir', 'End this try') : T('Baştan başla', 'Start over')}</button><button type="button" class="dug" data-kapat="ayar">${simge('gear', 18)}${T('Ayarlar', 'Settings')}</button><button type="button" class="dug" data-kapat="cik">${simge(b ? 'album' : 'ev', 18)}${b ? T('Albüme dön', 'Back to album') : T('Çık', 'Leave')}</button></div>`, { sinif: 'mola', ad: T('Mola', 'Paused') }), c = await p.soz; if (kapali) return; mola = false; if (c === 'ayar') { mola = true; await ayarlar().soz; mola = false; } else if (c === 'bas') { if (gt) { g.bitti = 'hamle'; bitti = true; son(); return; } if (mod === 'sonsuz') { if (g.hamle && !await sor(T('Yarım oyun silinsin mi?', 'Discard this game?'), T(`${sayi(g.puan)} puanlık oyun silinir, skorlara yazılmaz.`, `The game at ${sayi(g.puan)} points is erased and not added to your scores.`), T('Sil', 'Erase'))) return; if (kapali) return; D.yarim = null; sakla(); } git(b ? 'oyna/' + no : 'oyna/sonsuz/' + dunya); } else if (c === 'cik') git(b ? 'album/' + dunya : yaris ? '' : gt ? 'gunluk' : 'sonsuz'); };
  $('[data-mola]', ic).addEventListener('click', molaAc); $('.h-guc', ic).addEventListener('click', e => { const q = e.target.closest('[data-guc]'); if (q) { ses('dugme'); aracSec(q.dataset.guc); } }); ic.addEventListener('click', e => { if (e.target.closest('[data-pes]') && !bitti && g.sikisti()) { kaydetHamle(['pes']); g.bitti = 'sikisti'; bitti = true; uyari(''); son(); } });
  async function son() {
    uyari(''); hud.classList.remove('sikis'); if (g.bitti === 'kazandi') return kazandi(); s.griH = .85; ses(g.bitti === 'bomba' ? 'patla' : 'kaybetti'); titre([60, 40, 90]);
    if (mod !== 'gun' && !g.devam && g.hamle > 2) { await bekle(500); if (kapali) return; const p = pencere(`${nerdy('sad', 'teklif-n')}<h2>${T(...NEDEN[g.bitti])}</h2><p>${b ? kalanYaz() : T(`${sayi(g.puan)} puandasın.`, `You are at ${sayi(g.puan)} points.`)} ${g.bitti === 'hamle' ? T('Altı hamle ve yeni parçalarla sürdürebilirsin.', 'Go on with six moves and fresh pieces.') : T('Bir kez yer açıp yeni parçalarla sürdürebilirsin.', 'Once per game you can clear some room and get fresh pieces.')}</p><div class="pencere-alt"><button type="button" class="dug" data-kapat="son">${T('Bitir', 'Finish')}</button><button type="button" class="dug ana" data-kapat="devam">${simge('spark', 18)}${T('Bir şans daha', 'One more chance')}</button></div>`, { sinif: 'teklif', ad: T(...NEDEN[g.bitti]), kilit: true }); if (await p.soz === 'devam' && !kayitli) { if (kapali) return; bitti = false; dk.classList.remove('dur'); s.griH = 0; const o = g.devamEt(); ses('guc'); isle(o); return; } if (kapali) return; } sonuc();
  }
  const kalanYaz = () => { const l = g.durum().filter(q => q.var < q.tam), r = l.find(q => q.tur === 'resim'); return r ? T(`Resimde ${r.tam - r.var} kare kaldı.`, `${r.tam - r.var} tiles of the picture are left.`) : T('Hedefe çok az kaldı.', 'You were close.'); };
  /* Sonuç bir kez yazılır: pencere beklenmeden sayfadan çıkılsa ya da yenilense de kaybolmaz */
  let kayitli = null;
  const kazanKaydet = () => kayitli ||= (() => {
    globalThis.dispatchEvent?.(new Event('nerd:tur'));
    const y = yildiz(b, g.hamle), e = D.bolum[no], ilk = !e, l = [];
    if (sonucEli) sonucDeposu.bitir(sonucEli, { sonuc: g.bitti, puan: no, ayrinti: { bolum: no, yildiz: y, hamle: g.hamle, ...(tekrar ? { surum: tekrar.surum, tohum: tekrar.tohum, guc: tekrar.guc, hamleler: tekrar.hamleler } : {}) }, yerel: !tekrar }); if (y === 3 && (e?.y || 0) < 3) { const k = sec(GUC); D.guc[k]++; l.push([k, 1]); } D.bolum[no] = { y: Math.max(y, e?.y || 0), p: Math.max(g.puan, e?.p || 0), h: Math.min(g.hamle, e?.h ?? 1e9) }; const dl = BOLUMLER.flatMap((q, i) => q.d === dunya ? [i + 1] : []); let dunyaT = ilk && dl.every(q => D.bolum[q]); if (dunyaT) GUC.forEach(k => { D.guc[k]++; l.push([k, 1]); }); if (ilk) I.piksel += pikseller.length; I.kazan++; I.oyun++; I.sure += Math.round(sure); sure = 0; sakla();
    return { y, ilk, l, dunyaT };
  })();
  const kazandi = async () => {
    const { y, ilk, l, dunyaT } = kazanKaydet(); pikseller.forEach(([j]) => $(`[data-j="${j}"]`, ic)?.classList.add('var'));
    s.kutla(1.4); s.nerdy.yap('sevin', 4); ses('kazandi'); titre([20, 40, 20, 40, 60]); konus(T(...sec([['Albüme girdi!', 'Straight into the album!'], ['Bir resim daha bizim!', 'One more picture is ours!'], ['Kare kare hak ettin!', 'You earned it, square by square!']])), 3000); await bekle(1500); if (kapali) return; const sonr = no < SAYI ? no + 1 : 0; if (sonr) s.hazirla(BOLUMLER[sonr - 1].d).catch(() => 0); const hepsi = bitenSay() >= SAYI;
    const p = pencere(`<div class="sn-r">${tablo(resim, RENK[dunya], { sinif: 'buyuk', ad })}</div><div class="sn-y"><h2>${hepsi && ilk ? T('Albüm tamam!', 'Album complete!') : ad}</h2><p class="sn-soz">${hepsi && ilk ? T('Yüz resmin hepsi senin. Nerdy defteri çerçeveletiyor.', 'All hundred pictures are yours. Nerdy is having the notebook framed.') : dunyaT ? T(`${DUNYA[dunya].ad[0]} tamamlandı.`, `${DUNYA[dunya].ad[1]} is complete.`) : y === 3 ? T('Üç yıldız, tertemiz iş.', 'Three stars, clean work.') : T(`${b.y[y === 2 ? 0 : 1]} hamlede bitirirsen ${y + 1} yıldız.`, `Finish in ${b.y[y === 2 ? 0 : 1]} moves for ${y + 1} stars.`)}</p><div class="sn-yl">${yildizlar(y)}</div><dl class="sn-s"><div><dt>${T('Puan', 'Score')}</dt><dd>${sayi(g.puan)}</dd></div><div><dt>${T('Hamle', 'Moves')}</dt><dd>${g.hamle}</dd></div><div><dt>${T('En iyi kombo', 'Best combo')}</dt><dd>×${g.enKombo}</dd></div></dl>${l.length ? `<p class="sn-o">${l.slice(0, 4).map(([k]) => `<span>${simge(GUCAD[k][0], 20)}+1</span>`).join('')}${T('güç kazandın', l.length > 1 ? 'powers earned' : 'power earned')}</p>` : ''}
      <div class="sn-alt"><a class="dug ana buyuk" href="#/${sonr ? 'oyna/' + sonr : 'album/' + dunya}">${sonr ? T('Sıradaki resim', 'Next picture') : T('Albüme dön', 'Back to album')}${simge('ok-sag', 20)}</a><a class="dug" href="#/oyna/${no}" data-tekrar>${simge('refresh', 18)}${T('Tekrar', 'Again')}</a><a class="dug" href="#/album/${dunya}">${simge('album', 18)}${T('Albüm', 'Album')}</a><button type="button" class="dug" data-paylas>${simge('paylas', 18)}${T('Paylaş', 'Share')}</button></div></div>`, { sinif: 'sonuc kaz', ad: T('Bölüm bitti', 'Level complete'), kilit: true });
    $$('.yildizlar svg', p.d).forEach((q, i) => { if (i < y) setTimeout(() => ses('yildiz', i), 420 + i * 260); }); if (y === 3) setTimeout(() => konfeti(), 900); sonBag(p, `BlockNerd ${T(`${no}. bölüm`, `level ${no}`)}: ${ad} ${'⭐'.repeat(y)}\n${emojiTablo(resim)}\n${adresi('oyna/' + no)}`); kutlaRozet();
  };
  const sonBag = (p, metin) => p.d.addEventListener('click', e => { const q = e.target.closest('a, [data-paylas]'); if (!q) return; if (q.dataset.paylas !== undefined) { I.paylas++; paylas(metin); return; } ses('sayfa'); if (q.getAttribute('href') === location.hash) { e.preventDefault(); git(location.hash.slice(2)); } });
  const kaybetKaydet = () => kayitli ||= (() => {
    globalThis.dispatchEvent?.(new Event('nerd:tur'));
    if (sonucEli && mod === 'sonsuz') { // kaybedilen bölüm gönderilmez
      const ayrinti = { hamle: g.hamle, cizgi: g.cizgi, kombo: g.enKombo };
      if (tekrar) Object.assign(ayrinti, { surum: tekrar.surum, tohum: tekrar.tohum, hamleler: tekrar.hamleler });
      sonucDeposu.bitir(sonucEli, { sonuc: g.bitti, puan: g.puan, ayrinti, yerel: !tekrar });
    }
    I.oyun++; I.sure += Math.round(sure); sure = 0; let o = {};
    if (yaris) yaris.bitti(g.puan);
    else if (mod === 'sonsuz') { const eski = enPuan(), r = g.puan ? skorYaz({ p: g.puan, c: g.cizgi, k: g.enKombo, w: dunya, t: Date.now() }) : -1; o = { r, rek: r === 0 && g.puan > eski }; D.yarim = null; }
    sakla(); return o;
  })();
  const sonuc = async () => {
    const { r, rek } = kaybetKaydet();
    if (yaris) { uyari(`<b>${T(...NEDEN[g.bitti])}</b>${T(`${sayi(g.puan)} puan yaptın.`, `You scored ${sayi(g.puan)}.`)}`, 'baslik'); kutlaRozet(); return; } /* sonucu yarış çubuğu gösterir */ let html, metin; const yn = `<a class="dug ana buyuk" href="#/${b ? 'oyna/' + no : 'oyna/sonsuz/' + dunya}">${simge('refresh', 20)}${T('Yeniden dene', 'Try again')}</a>`;
    if (b) { html = `<div class="sn-r">${tablo(resim, RENK[dunya], { hal: 'iz', sinif: 'buyuk' })}${nerdy('sad', 'sn-n')}</div><div class="sn-y"><h2>${T(...NEDEN[g.bitti])}</h2><p class="sn-soz">${kalanYaz()}</p><dl class="sn-s"><div><dt>${T('Puan', 'Score')}</dt><dd>${sayi(g.puan)}</dd></div><div><dt>${T('Hamle', 'Moves')}</dt><dd>${g.hamle}</dd></div><div><dt>${T('En iyi kombo', 'Best combo')}</dt><dd>×${g.enKombo}</dd></div></dl><div class="sn-alt">${yn}<a class="dug" href="#/album/${dunya}">${simge('album', 18)}${T('Albüm', 'Album')}</a></div></div>`; }
    else if (gt) { const once = oncekiEn, m = madalya(g.puan, gt.sinir), kal = HAK - gk.n; metin = `BlockNerd ${T('Günün Tahtası', 'Daily Board')} ${new Date(gt.gun).toLocaleDateString(T('tr-TR', 'en-GB'), { timeZone: 'UTC' })} ${['', '🥉', '🥈', '🥇'][madalya(gk.p, gt.sinir)]}\n${emojiTablo(resim)}\n${sayi(gk.p)} ${T('puan', 'points')}\n${adresi('gunluk')}`; html = `<div class="sn-r">${tablo(resim, RENK[dunya], { sinif: 'buyuk', ad })}</div><div class="sn-y"><p class="sn-ust">${m ? T(`${MADAD[m][0]} madalya`, `${MADAD[m][1]} medal`) : T('Günün Tahtası', 'Daily Board')}</p><h2 class="sn-p">${sayi(g.puan)}</h2><p class="sn-soz">${once && g.puan <= once ? T(`Bugünkü en iyin ${sayi(once)}.`, `Your best today is ${sayi(once)}.`) : m < 3 ? T(`${sayi(gt.sinir[m])} puanda ${MADAD[m + 1][0].toLocaleLowerCase('tr')} var.`, `${MADAD[m + 1][1]} is at ${sayi(gt.sinir[m])} points.`) : T('Bugünün en yüksek madalyası sende.', 'You have the top medal of the day.')} ${kal ? T(`${kal} hakkın kaldı.`, `${kal} ${kal > 1 ? 'tries' : 'try'} left.`) : ''}</p><div class="sn-alt">${kal ? `<a class="dug ana buyuk" href="#/oyna/gunluk">${simge('refresh', 20)}${T('Bir daha', 'Once more')}</a>` : `<a class="dug ana buyuk" href="#/sonsuz">${simge('infinity', 20)}${T('Sonsuz oyna', 'Play endless')}</a>`}<a class="dug" href="#/gunluk">${simge('calendar', 18)}${T('Takvim', 'Calendar')}</a><button type="button" class="dug" data-paylas>${simge('paylas', 18)}${T('Paylaş', 'Share')}</button></div></div>`; }
    else { metin = `BlockNerd ${T('Sonsuz', 'Endless')} ${DUNYA[dunya].ad[T(0, 1)]}\n${sayi(g.puan)} ${T('puan', 'points')}, ${g.cizgi} ${T('çizgi', 'lines')}, ${T('kombo', 'combo')} ×${g.enKombo}\n${adresi('sonsuz')}`; if (rek) sonraya(() => { ses('rekor'); konfeti(); }, 500); html = `<div class="sn-y tek">${nerdy(rek ? 'cheer' : 'idle', 'sn-n')}<p class="sn-ust">${rek ? T('Yeni rekor', 'New best') : r > 0 ? T(`En iyi ${r + 1}. oyunun`, `Your number ${r + 1} game`) : T(...NEDEN[g.bitti])}</p><h2 class="sn-p">${sayi(g.puan)}</h2><dl class="sn-s"><div><dt>${T('Çizgi', 'Lines')}</dt><dd>${g.cizgi}</dd></div><div><dt>${T('En iyi kombo', 'Best combo')}</dt><dd>×${g.enKombo}</dd></div><div><dt>${T('Hamle', 'Moves')}</dt><dd>${g.hamle}</dd></div></dl><div class="sn-alt">${yn}<a class="dug" href="#/sonsuz">${simge('globe', 18)}${T('Dünya seç', 'Pick a world')}</a><button type="button" class="dug" data-paylas>${simge('paylas', 18)}${T('Paylaş', 'Share')}</button></div></div>`; }
    sakla(); const p = pencere(html, { sinif: 'sonuc' + (b || gt ? '' : ' dar-s'), ad: T('Sonuç', 'Result'), kilit: true }); sonBag(p, metin || ''); kutlaRozet();
  };
  /* Sayfadan çıkılırken bitmiş ama henüz yazılmamış sonuç (kutlama ya da "Bir şans daha" sürerken) kaybolmasın */
  const sonKaydet = () => { if (bitti) { if (g.bitti === 'kazandi') kazanKaydet(); else if (g.bitti) kaybetKaydet(); } I.sure += Math.round(sure); sure = 0; sakla(); hemenSakla(); };
  addEventListener('pagehide', sonKaydet);
  window.__bn = { g, s, isle, oynat, son, D, get bitti() { return bitti; } };
  return ayni => {
    kapali = true; removeEventListener('pagehide', sonKaydet);
    if (ayni && !bitti) askida = { hash: location.hash, g, tekrar, sonucEli, sonucDeposu, yaris, gt, oncekiEn };
    sonKaydet(); if (!askida) yaris?.kapat(); zam.forEach(clearTimeout); goz.disconnect(); removeEventListener('keydown', tus); sus(); s.tut_ = null; s.griH = s.gri = 0; s.olaylar = {}; s.ipucu = null; s.secim = null; s.imlec = null; if (window.__bn?.g === g) window.__bn = null; };
}
