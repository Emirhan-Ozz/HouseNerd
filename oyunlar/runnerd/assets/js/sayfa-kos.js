// Koşu: tuşlar ve parmak, duraklatma, gecikme cezası, sonuç. Kurallar motor.js'te, görüntü sahne.js'tedir.
import { D, sakla, hemenSakla, bugun, hak, carpan } from './kayit.js?v=25'; import { T, dil } from './dil.js?v=25'; import { $, simge, cizim, sayi, simit, pencere, sor, konfeti, bekle, azHareket, bildir } from './parca.js?v=25'; import { S } from './sahnem.js?v=25'; import { ses, titre, muzik, tempo } from './ses.js?v=25'; import { Hud } from './hud.js?v=25'; import { hiz, VMIN, VMAX } from './parkur.js?v=25'; import { KELIME } from './kelime.js?v=25'; import { temaBul, temaSec, temaKimlik, karisikGec, KARISIK } from './mekan.js?v=25'; import { sehirYukle } from './sehir.js?v=25';
import { takim, canliBak, gorevYazi, ODUL } from './gorevler.js?v=25'; import { kosuYaz } from './sonuc.js?v=25'; import { gorevSatir } from './sayfa-gorev.js?v=25'; import { eko } from './uygulama.js?v=25'; import { gunTuru, yarisTuru, gunPaylas } from './sayfa-gunluk.js?v=25'; import { meydanCoz, meydanOku } from './sayfa-meydan.js?v=25'; import { CIKARTMA } from './cikartma.js?v=25'; import { esc } from './parca.js?v=25'; import { SURUM, ADIM_SINIRI, girdiYaz, kademeYaz } from './tekrar.js?v=25';
const SEBEP = { kasa: ['Sebze kasası', 'Vegetable crate'], karpuz: ['Karpuz', 'Watermelon'], koni: ['Trafik konisi', 'Traffic cone'], saksi: ['Saksı', 'Flower pot'], bariyer: ['Bariyer', 'Barrier'], bariyerUzun: ['Bariyer', 'Barrier'], camasir: ['Çamaşır ipi', 'Washing line'], camasirUzun: ['Çamaşır ipi', 'Washing line'], tente: ['Tente', 'Awning'], tabela: ['Tabela', 'Signboard'], konteyner: ['Çöp konteyneri', 'Dumpster'], bufe: ['Gazete büfesi', 'Newsstand'], dolmus: ['Dolmuş', 'Minibus'], kurye: ['Motorlu kurye', 'Courier'], tramvay: ['Tramvay', 'Tram'], rampa: ['Rampa', 'Ramp'] };
const TUSLAR = { ArrowLeft: 'sol', ArrowRight: 'sag', ArrowUp: 'zipla', ArrowDown: 'kay', KeyA: 'sol', KeyD: 'sag', KeyW: 'zipla', KeyS: 'kay', Space: 'zipla' };
export default function (ana, { yol, sayfa, baslik, git, cuzdan }) {
  baslik(T('Koşu', 'Run')); const tip = sayfa === 'yaris' ? 'yaris' : yol[0] === 'gunluk' ? 'gunluk' : yol.length >= 2 ? 'meydan' : 'serbest', cozulen = tip === 'meydan' ? meydanCoz(yol) : null; if (tip === 'gunluk' && hak() <= 0) { git('gunluk'); return null; } if (tip === 'meydan' && !cozulen) { git('kos'); return null; }
  const yaris = tip === 'yaris' ? eko.yaris(yol[0], { cikisOnayi: false, kapaninca: () => git('') }) : null; if (tip === 'yaris' && (!yaris || yaris.bittiMi)) { yaris?.kapat(); bildir(T('Bu yarış bitmiş', 'This race is over')); git(''); return null; }
  let k = null, hud = null, tur = null, durdu = false, acik = false, canli = false, egitim = false, simitN = 0, simitT = 0, adimN = 0, rekorGecti = false, sayac = 0, pen = null, no = 0, sebep = '', gorevT = 0, depo = null, el = null, lig = null; const zaman = new Set(), sonra = (f, ms) => { const z = setTimeout(() => { zaman.delete(z); f(); }, ms); zaman.add(z); };

  /* ---------- sıralama ---------- */
  /** Serbest ve Günün Koşusu geçmişe yazılır; üyeyse sunucunun bileti (serbestte tohumu da) istenir. Bilet 1,2 saniyede gelmezse koşu yerel kalır */
  async function biletAl(mod) {
    depo ||= await import('../../../ortak/js/sonuc.js?v=35').catch(() => null); if (!depo) return null; const e = depo.basla('runnerd', mod, { tekrar: true });
    let z; await Promise.race([e.bilet, new Promise(r => { z = setTimeout(r, 1200); })]); clearTimeout(z); return e;
  }
  /** Sıralamaya ilk düşüşe (ya da koşunun bırakıldığı ana) kadarki çarpansız puan gider; gecikme cezasıyla sürdürülen kısım sayılmaz */
  function ligYaz() {
    if (!el || lig || !k || k.s <= 5) return; const b = k.n <= ADIM_SINIRI ? el.biletAl() : null, girdi = b && girdiYaz(k.kayit, k.n);
    lig = depo.bitir(el, { sonuc: k.bitti, puan: Math.floor(k.ham), yerel: girdi === null, ayrinti: { metre: Math.floor(k.s), ...(typeof girdi === 'string' && { surum: SURUM, tohum: k.tohum, kademe: kademeYaz(k.kademe), adim: k.n, girdi }) } });
  }
  async function siraYaz(p, kayit, mod) {
    if (!p || !kayit) return; const puan = `${T('Sıralama puanı', 'Ranking score')} <b>${sayi(kayit.puan)}</b>`;
    const yaz = m => { if (p.isConnected) p.innerHTML = `${puan} · ${m}`; };
    if (!kayit.sahip) {
      yaz(`<button type="button" class="ince-dug" data-hesap-pencere>${T('Giriş yap, sıralamaya gir', 'Sign in to get ranked')}</button>`);
      const { degisince, ben } = await import('../../../ortak/js/hesap.js?v=35'), birak = degisince(() => { if (p.isConnected && !ben()) return; birak(); yaz(T('Bir sonraki koşun sıralamaya girer', 'Your next run will be ranked')); });
      return;
    }
    if (kayit.durum !== 'bekliyor') return yaz(T('Bu tarayıcıda kaldı', 'Kept in this browser'));
    yaz(T('Sıran hesaplanıyor…', 'Finding your rank…')); let z; await Promise.race([depo.gonder(), new Promise(r => { z = setTimeout(r, 12_000); })]); clearTimeout(z);
    const s = (await depo.gecmis('runnerd', { sahip: kayit.sahip, sinir: 20 })).find(x => x.id === kayit.id);
    if (s?.durum === 'ret') return yaz(T('Bu koşu sıralamaya kabul edilmedi', 'This run was not accepted'));
    if (s?.sunucu !== 'onayli') return yaz(s?.durum === 'bekliyor' && !s.sunucu ? T('Henüz gönderilemedi, sırada bekliyor', 'Not sent yet, still in the queue') : T('Doğrulama bekliyor', 'Awaiting verification'));
    const { rpc } = await import('../../../ortak/js/hesap.js?v=35');
    const r = await rpc('hn_siralama', { p_oyun: 'runnerd', p_mod: mod, p_donem: mod === 'gunluk' ? 'gun' : 'tum', p_kapsam: 'herkes', p_sayfa: 1, p_boyut: 1 }), ben = r.veri?.ok && r.veri.ben;
    yaz(ben ? `<a href="#/siralama?mod=${mod}">${mod === 'gunluk' ? T(`Bugün ${ben.sira}. sıradasın`, `You are #${ben.sira} today`) : T(`Sıran ${ben.sira}.`, `You are #${ben.sira}`)}</a>` : `<a href="#/siralama?mod=${mod}">${T('Sıralama', 'Ranking')}</a>`);
  }

  async function basla() {
    const n = ++no; zaman.forEach(clearTimeout); zaman.clear(); hud?.bitir(); hud = null; S.her = null; k = null; el = null; lig = null; canli = false;
    const ders_ = tip === 'serbest' && !D.ogrendi, mod = tip === 'serbest' ? 'kosu' : tip === 'gunluk' ? 'gunluk' : null, e = mod && !ders_ ? await biletAl(mod) : null; if (n !== no) return; el = e; if (tip === 'gunluk') { tur = gunTuru(); } else tur = tip === 'yaris' ? yarisTuru(yol[0]) : tip === 'meydan' ? cozulen : { tip, tohum: Math.floor(Math.random() * 2 ** 32), ilk: D.ogrendi ? Math.floor(Math.random() * 8) : 0 }; // her koşu başka mekândan başlar
    const sunucu = el?.tohumAl() ?? null; if (tip === 'serbest' && sunucu !== null) tur.tohum = sunucu; // Günün Koşusu'nun tohumu tarihten gelir, biletinki kullanılmaz
    let tm = temaSec(D.tema); if (!temaBul(tm).hazir) { await sehirYukle(tm).catch(() => { }); if (n !== no) return; if (!temaBul(tm).hazir) tm = S.temaAd; } // şehrin dosyası inemezse arkadaki şehirde koşulur
    if (tip === 'gunluk') { const g = D.gun[tur.gun] ||= { n: 0, p: 0, m: 0 }; g.n++; sakla(); } // hak, şehir indikten sonra gider
    egitim = tip === 'serbest' && !D.ogrendi; const esit = tip !== 'serbest', eski = tip === 'gunluk' ? D.gun[tur.gun].p : 0; tur.hedef = tip === 'meydan' ? cozulen.hedef : 0; hud = new Hud(ana, { hedef: tur.hedef || eski, hedefAd: tip === 'meydan' ? esc(cozulen.ad) || T('Hedef', 'Target') : T('En iyin', 'Your best') });
    k = S.basla({ tohum: tur.tohum, ilk: tur.ilk, egitim, kademe: esit ? {} : { ...D.kademe }, carpan: esit ? 1 : carpan(), sozler: KELIME[dil()], sozNo: D.soz, harf: D.harf, tema: tm }, olay); k.tema = tm = S.temaAd; k.odenen = 0; k.kelime = 0; k.gunluk = tip === 'gunluk'; k.ilk = tur.ilk; if (temaKimlik(D.tema) === KARISIK) { const s = karisikGec(tm); sehirYukle(s).then(() => { if (n === no) S.hazirla(s); }, () => { }); } hud.gectiCagir = () => { ses('rekor'); hud.haber(`${simge('trophy', 20)}<b>${tip === 'meydan' ? T('Hedefi geçtin!', 'Target beaten!') : T('Bugünkü en iyini geçtin!', 'New best today!')}</b>`); };
    canli = true; durdu = acik = false; rekorGecti = false; simitN = 0; sebep = ''; S.her = kare; muzik(true, tur.ilk || 0, k.tema); hud.kare(k); $('#durBtn', ana).addEventListener('click', () => duraklat()); if (egitim) hud.haber(`<b>${T('Kitap arkanda. Kaçmayı öğrenelim.', 'The book is behind you. Let’s learn to run.')}</b>`);
  }

  /* ---------- her kare ---------- */
  function kare(dt) {
    if (!k) return; hud.kare(k); if (!canli || !dt) return; tempo((hiz(k.s) - VMIN) / (VMAX - VMIN), k.g.marti > 0); const f = Math.floor(S.n.faz / Math.PI); if (f !== adimN) { adimN = f; if (k.yerde && k.kay <= 0) ses('adim', f % 2); }
    if (egitim) ders(); if ((gorevT += dt) > .25) { gorevT = 0; yaris?.puan(Math.floor(k.puan)); for (const g of canliBak(k)) { ses('gorev'); hud.haber(`${simge('tik', 20)}<b>${gorevYazi(g)}</b>`); } if (tip === 'serbest' && !rekorGecti && D.rekor > 0 && k.puan > D.rekor) { rekorGecti = true; ses('rekor'); hud.haber(`${simge('trophy', 20)}<b>${T('Rekorunu geçtin!', 'You beat your record!')}</b>`); } }
  }
  /** İlk koşu: hareketi yapana kadar sokak bekler */
  function ders() {
    const l = k.p.ipucu, i = l.find(q => !q.oldu && k.s > q.a && k.s < q.b); if (!i) { hud.ipucu(null); if (l.every(q => q.oldu || k.s > q.b) && !D.ogrendi) { D.ogrendi = true; sakla(); hud.haber(`<b>${T('Tamam, öğrendin. Mıknatısı kap!', 'You’ve got it. Grab the magnet!')}</b>`); } if (D.ogrendi && k.s > l.at(-1).b + 30) egitim = false; return; }
    if (i.d !== undefined && k.serit === i.d) { i.oldu = true; hud.ipucu(null); return; } const son = i.b - 1 - k.s < k.v * (i.d !== undefined ? .5 : i.is === 'zipla' ? .34 : .28); if (son) { S.dur = true; i.bekler = true; bekleyen = i; } hud.ipucu(i.is, son);
  }
  let bekleyen = null;
  function girdi(is) { if (!canli || durdu || acik) return; if (bekleyen) { if (is !== bekleyen.is) return; bekleyen.oldu = true; bekleyen = null; S.dur = false; hud.ipucu(null); } S.girdi(is); }

  function olay(e) {
    if (e.t === 'simit') { const t = performance.now(); simitN = t - simitT < 420 ? simitN + 1 : 0; simitT = t; ses('simit', simitN); hud.simitZipla(); }
    else if (e.t === 'zipla') ses('zipla', e.k); else if (e.t === 'serit') ses('serit'); else if (e.t === 'kay') ses('kay'); else if (e.t === 'indi') ses('indi'); else if (e.t === 'kenar') ses('kenar');
    else if (e.t === 'guc') { ses(e.g === 'marti' ? 'marti' : 'guc'); if (e.g === 'marti') ses('guc', 0, .2); titre(20); } else if (e.t === 'gucBitti') ses('gucBitti'); else if (e.t === 'harf') { ses(e.tam ? 'kelime' : 'harf', e.n); hud.harf(e); if (e.tam) k.kelime++; }
    else if (e.t === 'kilpayi') { ses('kilpayi'); hud.ucan(T('Kıl payı! ', 'Close call! ') + '+' + 25 * k.carpan, S.c.ekran([k.x, k.y + 2.4, 0])); } else if (e.t === 'sendele') { ses('sendele'); titre([40, 40, 60]); } else if (e.t === 'kirdi') { ses('kirdi'); titre(80); hud.ucan(T('Baret dayandı!', 'The hat held!'), S.c.ekran([k.x, k.y + 2.4, 0]), 'mavi'); } else if (e.t === 'semt') { { const t = temaBul(k.tema || S.temaAd); hud.semt(T(...t.semt[e.no].ad), T(...t.ust)); } if (k.s > 50) ses('semt'); if (canli) muzik(true, e.no, k.tema); }
    else if (e.t === 'carpti' || e.t === 'yakalandi') { ses(e.t); titre(e.t === 'carpti' ? [120, 60, 60] : [60, 50, 60, 50, 90]); ligYaz(); canli = false; bekleyen = null; hud.ipucu(null); muzik(false); sebep = e.t === 'yakalandi' ? T('Kitap', 'Book') : T(...SEBEP[e.o.t]); const n = no; sonra(() => n === no && dustu(), azHareket() ? 500 : e.t === 'yakalandi' ? 1500 : 1200); }
  }
  function dustu() {
    if (egitim && !D.ogrendi) { hud.haber(`<b>${T('Olur öyle, baştan alalım.', 'It happens. Let’s try that again.')}</b>`); k.p.ipucu.forEach(q => { if (q.b > k.s - 30) q.oldu = q.a < k.s; }); S.canlan(); k.canlanma = 0; canli = true; muzik(true); return; }
    const c = k.ceza(), var_ = D.simit + k.simit - k.odenen; if (tip !== 'serbest' || var_ < c || k.s < 60) return sonuc(); acik = true; hud.gizle(true);
    panel(`<section class="levha son ceza"><p class="ust-yazi">${cizim('kitap')}${T('Kütüphaneden', 'From the library')}</p><h1>${T('Gecikme cezası', 'Overdue fine')}</h1><p>${T(`Ödersen kitap biraz bekler, kaldığın yerden koşarsın. Cebinde ${sayi(var_)} simit var.`, `Pay up and the book waits a little. You carry on from here. You have ${sayi(var_)} simit.`)}</p><div class="dugler"><button type="button" class="dug ana buyuk" id="ode">${T('Öde', 'Pay')} ${simit(c)}</button><button type="button" class="dug" id="odeme">${T('Koşuyu bitir', 'End the run')}</button></div></section>`);
    $('#ode', ana).focus({ preventScroll: true }); $('#ode', ana).addEventListener('click', () => { k.odenen += c; D.ist.ceza++; for (const id of c >= 400 ? ['ceza', 'borc'] : ['ceza']) cikartmaVer(id); sakla(); panel(''); acik = false; hud.gizle(false); ses('para'); ses('semt', 0, .15); S.canlan(); canli = true; muzik(true); }); $('#odeme', ana).addEventListener('click', sonuc);
  }
  const cikartmaVer = id => { import('./cikartma.js?v=25').then(m => { const a = m.ver(id); if (a) hud.haber(`${simge('spark', 20)}<b>${T('Yeni çıkartma', 'New sticker')}: ${a}</b>`); }); };
  const panel = html => { let p = $('.h-panel', ana); if (!p) { p = document.createElement('div'); p.className = 'h-panel'; ana.append(p); } p.innerHTML = html; p.classList.toggle('var', !!html); return p; };

  /* ---------- sonuç ---------- */
  function sonuc() {
    ligYaz(); acik = true; canli = false; hud.gizle(true); const satir = takim().map((g, i) => [g, i]), once = D.gorev.il.slice(), o = kosuYaz(k, tur), kalan = tip === 'gunluk' ? hak() : tip === 'yaris' ? 0 : 1; muzik(false); yaris?.bitti(o.puan); const kitap = k.bitti === 'yakalandi';
    const baslik_ = tip === 'meydan' ? o.kazandi ? T('Meydanı kazandın!', 'You won the challenge!') : T('Bu sefer olmadı', 'Not this time') : o.rekor ? T('Yeni rekor!', 'New record!') : k.bitti ? `${sebep} 1, Nerdy 0` : T('Koşu bitti', 'Run over');
    const p = panel(`<section class="levha son${o.rekor || o.kazandi ? ' rekor' : ''}"><h1>${baslik_}</h1><p class="son-puan"><b>${sayi(tip === 'meydan' ? o.ham : o.puan)}</b>${tip === 'meydan' ? `<small>${T(`${esc(cozulen.ad) || 'Hedef'}: ${sayi(tur.hedef)}`, `${esc(cozulen.ad) || 'Target'}: ${sayi(tur.hedef)}`)}</small>` : o.rekor ? `<small>${T(`Eskisi ${sayi(o.eskiRekor)}`, `Previous: ${sayi(o.eskiRekor)}`)}</small>` : o.eskiRekor ? `<small>${tip === 'gunluk' ? T('Bugünkü en iyin', 'Best today') : T('Rekorun', 'Your best')} ${sayi(Math.max(o.eskiRekor, o.puan))}</small>` : ''}</p>
      <ul class="son-satir"><li>${simge('ayak', 20)}${sayi(o.metre)} m</li><li>${cizim('simit')}${sayi(o.simit)}</li>${o.carpan > 1 ? `<li><b>×${o.carpan}</b></li>` : ''}${k.ist.kilpayi ? `<li>${simge('ates', 19)}${T(`${k.ist.kilpayi} kıl payı`, `${k.ist.kilpayi} close`)}</li>` : ''}</ul>${lig ? '<p class="son-sira" role="status" data-sira></p>' : ''}
      ${o.gorev.terfi ? `<div class="terfi"><span>×${o.gorev.terfi}</span><p><b>${T('Üç görev tamam!', 'All three done!')}</b>${T(`Çarpanın ×${o.gorev.terfi} oldu, ${ODUL} simit kazandın.`, `Your multiplier is now ×${o.gorev.terfi} and you earned ${ODUL} simit.`)}</p></div>` : `<ol class="gorevler">${satir.map(([g, i]) => gorevSatir(g, i, { once: once[i] })).join('')}</ol>`}
      ${o.cikartma.length ? `<p class="son-cikart">${simge('spark', 18)}${T('Yeni çıkartma', 'New sticker')}: ${o.cikartma.map(id => `<b>${T(...CIKARTMA[id][0])}</b>`).join(', ')}</p>` : ''}
      <div class="dugler">${kalan > 0 ? `<button type="button" class="dug ana buyuk" id="tekrar">${simge('refresh', 21)}${tip === 'gunluk' ? T(`Bir daha (${kalan} hak)`, `Again (${kalan} left)`) : T('Bir daha', 'Run again')}</button>` : `<a class="dug ana buyuk" href="#/kos">${simge('play', 21)}${T('Serbest koş', 'Free run')}</a>`}${o.ham > 0 && !yaris ? `<button type="button" class="dug" id="paylas">${simge(tip === 'gunluk' ? 'paylas' : 'swords', 19)}${tip === 'gunluk' ? T('Paylaş', 'Share') : T('Meydan oku', 'Challenge')}</button>` : ''}<a class="dug" href="#/">${T('Ana sayfa', 'Home')}</a></div></section>`);
    if (o.rekor || o.kazandi || o.gorev.terfi) { ses('rekor'); konfeti(); } else if (o.cikartma.length) ses('cikart', 0, .3); requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('dolsun'))); hazir = performance.now() + 450; $('#tekrar', ana)?.focus({ preventScroll: true });
    $('#tekrar', ana)?.addEventListener('click', yeniden); $('#paylas', ana)?.addEventListener('click', () => tip === 'gunluk' ? gunPaylas() : meydanOku(o)); void siraYaz($('[data-sira]', ana), lig, tip === 'gunluk' ? 'gunluk' : 'kosu').catch(e => console.warn('sıralama', e)); cuzdan();
  }
  let hazir = 0; function yeniden() { if (performance.now() < hazir) return; if (tip === 'gunluk' && hak() <= 0) return git('gunluk'); /* giriş yapınca hak da hesabınki olur */ ses('dugme'); panel(''); void basla(); }

  /* ---------- duraklatma ---------- */
  async function duraklat() {
    if (!canli || durdu) return; p0 = null; durdu = true; const n = no, kac = ++sayac; hud.say(0); S.dur = true; muzik(false); const dgm = (id, s, on, y) => `<button type="button" class="yuv" data-a="${id}" role="switch" aria-checked="${on}" aria-label="${y}" title="${y}">${simge(s, 21)}</button>`;
    pen = pencere(`<h2>${T('Mola', 'Paused')}</h2><p>${T(`${sayi(k.puan)} puan, ${sayi(k.s)} metre. Kitap da nefesleniyor.`, `${sayi(k.puan)} points, ${sayi(k.s)} m. The book is catching its breath too.`)}</p><ol class="gorevler">${takim().map((g, i) => gorevSatir(g, i, { k })).join('')}</ol><div class="mola-alt"><button type="button" class="dug ana buyuk" data-kapat="devam" autofocus>${simge('play', 21)}${T('Devam', 'Resume')}</button><button type="button" class="dug" data-kapat="bitir">${T('Koşuyu bitir', 'End the run')}</button><span class="bosluk"></span>${dgm('ses', 'sound', D.ayar.ses, T('Ses', 'Sound'))}${dgm('muzik', 'muzik', D.ayar.muzik, T('Müzik', 'Music'))}</div>`, { sinif: 'mola', ad: T('Mola', 'Paused') });
    pen.d.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; D.ayar[b.dataset.a] = !D.ayar[b.dataset.a]; b.setAttribute('aria-checked', D.ayar[b.dataset.a]); sakla(); ses('dugme'); }); const v = await pen.soz; pen = null; if (n !== no || kac !== sayac) return; if (v === 'bitir') { durdu = false; canli = false; S.dur = true; sonuc(); return; } devam(n, kac);
  }
  async function devam(n, kac) { for (const i of [3, 2, 1]) { hud.say(i); ses('say', 0); await bekle(520); if (n !== no || kac !== sayac) return; if (document.hidden || pen) { durdu = false; canli = true; duraklat(); return; } } hud.say(0); ses('say', 1); durdu = false; if (!bekleyen) S.dur = false; muzik(true); }

  /* ---------- tuşlar ve parmak ---------- */
  const tus = e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; if ((e.code === 'KeyP' || e.code === 'Escape') && canli && !document.querySelector('dialog[open]')) { e.preventDefault(); if (!durdu) duraklat(); return; } const is = TUSLAR[e.code]; if (!is) return; if (document.querySelector('dialog[open]')) return;
    if (canli && !acik) { e.preventDefault(); if (!e.repeat) girdi(is); }
  };
  let p0 = null; const EN = 26, bas = e => { if (p0 || !canli || durdu || acik || e.button || e.target.closest('button, a, dialog')) return; p0 = { id: e.pointerId, x: e.clientX, y: e.clientY }; }, surt = e => { if (!p0 || e.pointerId !== p0.id) return; const dx = e.clientX - p0.x, dy = e.clientY - p0.y, a = Math.abs(dx), b = Math.abs(dy); if (Math.max(a, b) < EN || Math.max(a, b) < Math.min(a, b) * 1.25) return; const is = a > b ? dx > 0 ? 'sag' : 'sol' : dy < 0 ? 'zipla' : 'kay'; p0.x = e.clientX; p0.y = e.clientY; if (is === p0.son) return; /* uzun bir kaydırma iki şerit atlamasın */ p0.son = is; girdi(is); }, birak = e => { if (p0 && e.pointerId === p0.id) p0 = null; };
  const gizli = () => { if (document.hidden) duraklat(); }, odak = () => duraklat(); addEventListener('keydown', tus); addEventListener('pointerdown', bas); addEventListener('pointermove', surt); addEventListener('pointerup', birak); addEventListener('pointercancel', birak); document.addEventListener('visibilitychange', gizli); addEventListener('blur', odak);
  const kaydet = () => { if (!k || k.yazildi) return; yaris?.bitti(Math.floor(k.puan)); if (k.s > 5) { ligYaz(); kosuYaz(k, tur); } };
  // Sayfa kapanırken bekleyen kayıt zamanlayıcısı çalışmayabilir.
  const sayfaGizlendi = () => { kaydet(); hemenSakla(); };
  addEventListener('pagehide', sayfaGizlendi, true); void basla().then(() => { if (document.hidden) duraklat(); }); if (!azHareket()) S.sars = 0;
  const birakSayfa = () => { no++; kaydet(); zaman.forEach(clearTimeout); hud?.bitir(); muzik(false); S.her = null; S.dur = false; S.dinle = null; removeEventListener('keydown', tus); removeEventListener('pointerdown', bas); removeEventListener('pointermove', surt); removeEventListener('pointerup', birak); removeEventListener('pointercancel', birak); document.removeEventListener('visibilitychange', gizli); removeEventListener('blur', odak); removeEventListener('pagehide', sayfaGizlendi, true); yaris?.kapat(); };
  birakSayfa.suruyor = () => canli && !!k && !k.yazildi; birakSayfa.yazilmadi = () => !!k && !k.yazildi; birakSayfa.koptu = () => { canli = false; no++; kaydet(); };
  birakSayfa.onay = async () => { p0 = null; const n = ++sayac, d = no; pen?.kapat('x'); S.dur = true; durdu = true; muzik(false); const e = await sor(T('Koşudan çıkılsın mı?', 'Leave the run?'), T(`Koşu ${sayi(k.s)} metrede biter. Topladığın ${sayi(k.simit)} simit ve görev ilerlemen kaydedilir.`, `The run ends at ${sayi(k.s)} m. Your ${sayi(k.simit)} simit and mission progress are saved.`), T('Çık', 'Leave'), { hayir: T('Koşmaya devam', 'Keep running') }); if (e) { canli = false; return true; } if (d === no && n === sayac) devam(d, n); return false; };
  return birakSayfa;
}
