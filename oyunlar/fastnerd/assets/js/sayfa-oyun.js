// Sürüş sayfası: motoru sabit adımla yürütür, tuşları ve dokunmayı dinler, sahneye ve göstergelere haber verir, sonunda hesabı çıkarır.
import { D, sakla, bugun, skorYaz, yildiz, YILDIZ, enUzak, kapanis } from './kayit.js?v=23'; import { T, dil } from './dil.js?v=23'; import { $, $$, simge, sayi, bildir, paylas, adresi, konfeti, esc, nerdy, canlandir, pencere, sor } from './parca.js?v=23'; import { ses, titre, motorSes, muzik, bpm, sesHazirla } from './ses.js?v=23'; import { oda, odaAc } from './oda.js?v=23'; import { hudKur } from './hud.js?v=23'; import { MOD, YARIS, HAK, madalya, MADALYA, MADAD, motorKur, GUCAD } from './modlar.js?v=23'; import { ADIM } from './motor.js?v=23'; import { kelime } from './kelime.js?v=23'; import { RENKLER as RENK } from './araba3b.js?v=23'; import { ARABA } from './araclar.js?v=23'; import { DUNYA, yuklu, dunyaBekle } from './dunyalar.js?v=23'; import { bitenler, kapat as gorevKapat, tanim, deger, seviye, unvan, carpan } from './gorev.js?v=23'; import { cikartmaBak, cikartmaAd } from './cikartma.js?v=23'; import { KAMERA } from './sahne.js?v=23'; import { ayarlar, vurguKur, eko } from './uygulama.js?v=23';
import { biletAl, surusKaydi, siraYaz } from './sonuc.js?v=23';
const DEVAM = [200, 500, 1200];
export default async function (ic, { yol, git, baslik, sayfa }) {
  const yaris = sayfa === 'yaris' ? eko.yaris(yol[0], { ust: true, kapaninca: () => git('') }) : null; if (sayfa === 'yaris' && (!yaris || yaris.bittiMi)) { yaris?.kapat(); bildir(T('Bu yarış bitmiş', 'This race is over')); git(''); return; }
  let mod = yaris ? 'yaris' : MOD[yol[0]] ? yol[0] : D.secim.mod; if (!MOD[mod] && !yaris) mod = 'sonsuz'; const M = yaris ? YARIS : MOD[mod]; baslik(T(...M.ad)); const s = await odaAc(); if (!ic.isConnected) { yaris?.kapat(); return; } let m, h, hal = 'hazir', bir = 0, geri = 0, agir = 0, gT = 0, kazaT = 0, para0 = 0, sonuc = null, kapandi = false, duraklat = null, dersNo = 0, nitroSay = 0, odul = 0, yeniCik = [], bitenG = [], parN = 0, parT = 0, azS = 99;
  const kok = document.documentElement;
  let adim = 0, kayit = null, lig = null, gun = '';
  async function basla() {
    if (mod === 'gunluk' && D.gun[bugun()]?.n >= HAK) { git('gunluk'); return; }
    hal = 'hazir';
    const el = yaris ? null : await biletAl(mod);
    if (kapandi || !ic.isConnected) return;
    const tohum = el?.tohumAl() ?? null;
    const bilet = el?.biletAl();
    // hn_basla bileti 24 saat geçerli kılar. Gece yarısını geçerse sürüş biletin gününe aittir.
    gun = mod === 'gunluk' && bilet?.son
      ? new Date(bilet.son - 864e5 + 108e5).toISOString().slice(0, 10) : bugun();
    if (mod === 'gunluk' && D.gun[gun]?.n >= HAK) { git('gunluk'); return; }
    const yeniM = motorKur(mod, { kod: yaris ? yol[0] : '', gun, tohum });
    // Yol çizilebilir olmadan motor işlemez, günlük hak da gitmez. Dünya inmezse eldekiyle sürülür, o da yoksa sürüş başlamaz.
    if (!yuklu(yeniM.dunya)) {
      const z = setTimeout(() => bildir(T('Yol hazırlanıyor…', 'Getting the road ready…')), 700);
      const oldu = await dunyaBekle(yeniM.dunya, 8000); clearTimeout(z);
      if (kapandi || !ic.isConnected) return;
      if (!oldu && !s.son) { yaris?.kapat(); bildir(T('Yol inemedi. Bağlantını kontrol et.', 'The road could not load. Check your connection.')); git(''); return; }
    }
    if (mod === 'gunluk') { (D.gun[gun] ||= { n: 0, p: 0, m: 0 }).n++; sakla(); }
    m = yeniM;
    adim = 0; lig = null; kayit = el ? surusKaydi(el, m) : null;
    s.sifirla(m, { renk: mod === 'gunluk' || yaris ? undefined : renkOku(m.arabaId), tema: D.secim.kiyafet || undefined }); s.kamera = D.ayar.kamera; s.k.ilk = undefined; vurguKur(m.dunya); h = hudKur(ic, m, { dur: () => durakla(), nitro: nitroBas, korna: kornaBas, kamera: kameraDeg, dokun: git_ });
    hal = 'sur'; bir = 0; agir = 0; gT = 0; kazaT = 0; geri = 0; sonuc = null; nitroSay = 0; odul = 0; yeniCik = []; bitenG = []; azS = 99; parN = 0; dersNo = D.gordu.ders ? 9 : 0; kok.classList.add('surus'); ses('basla'); h.yazi(T(...M.ad), mod === 'tur' || mod === 'sonsuz' || mod === 'ters' ? T(...DUNYA[m.dunya].ad) : T(...M.soz), 1.8); s.beyaz = .5; if (document.hidden) durakla();
  }
  const renkOku = id => { const k = D.araba[id]?.renk || 0; return k ? RENK[k - 1] : undefined; };
  const git_ = y => { if (hal !== 'sur') return; if (m.git(y)) { kayit?.girdi(adim, y < 0 ? 'L' : 'R'); ses('serit', 0, y * .5); if (dersNo === 0 && m.ist.serit >= 3) dersNo = 1; } };
  const nitroBas = () => {
    if (hal !== 'sur') return;
    if (m.nitro()) kayit?.girdi(adim, 'N');
    else if (!m.nitroT) { ses('yok'); h.el.nitro.animate([{ translate: '-5px 0' }, { translate: '5px 0' }, { translate: 0 }], 160); }
  };
  const kornaBas = () => { if (hal === 'sur' && m.korna()) { kayit?.girdi(adim, 'K'); ses('korna', m.arabaId); } };
  function ligYaz() {
    if (!kayit) return;
    lig = kayit.bitir(adim);
    kayit = null;
  }
  const kameraDeg = () => { s.kamera = D.ayar.kamera = (s.kamera + 1) % 3; sakla(); ses('dugme'); h.yazi(T(...KAMERA[s.kamera]), '', 1); };
  function durakla() {
    if (hal !== 'sur' && hal !== 'geri') return; hal = 'dur'; motorSes(false); muzik(''); const g = D.gorev.l.map(k => { const t = tanim(k.n), v = Math.min(t.hedef, Math.floor(deger(k, m))); return `<li class="${k.ok ? 'ok' : ''}">${simge(k.ok ? 'takvim2' : t.ik, 22)}<span>${t.yazi}<i class="cub" style="--k:${v / t.hedef}"></i></span><b>${k.ok ? T('Tamam', 'Done') : `${sayi(v)}/${sayi(t.hedef)}`}</b></li>`; }).join('');
    duraklat = pencere(`<h2>${T('Mola', 'Pit stop')}</h2><p>${T(...M.ad)}, ${sayi(m.metre)} m, ${sayi(m.puan)} ${T('puan', 'points')}</p><ul class="gorev-l">${g}</ul><div class="pencere-alt"><button type="button" class="dug" data-kapat="cik">${T('Sürüşü bitir', 'End run')}</button><button type="button" class="dug" data-ayar aria-label="${T('Ayarlar', 'Settings')}">${simge('gear', 20)}</button><button type="button" class="dug ana" data-kapat="devam" autofocus>${simge('play', 18)}${T('Devam et', 'Resume')}</button></div>`, { sinif: 'mola', ad: T('Mola', 'Pit stop') });
    $('[data-ayar]', duraklat.d).onclick = () => ayarlar(); duraklat.soz.then(v => { duraklat = null; if (kapandi) return; if (v === 'cik') { hal = 'kaza'; m.bitti = true; m.neden = 'birak'; bitir(); } else { s.kamera = D.ayar.kamera; geri = 1.2; hal = 'geri'; h.yazi(T('Hazır ol', 'Get ready'), '', 1.1); } });
  }
  function olaylar() {
    const X = s.c.vp ? s.c.ekrana(m.x, 1.6 + m.y, -1) : [], yer = [X[0] || innerWidth / 2, X[1] || innerHeight * .7]; for (const o of m.olay) {
      s.olay(o, m); const yon = o.v ? (o.v.x - m.x) / 5 : 0; switch (o.ad) {
        case 'puan': h.puan(o, ...yer); if (o.neden === 'yakin' || o.neden === 'jilet' || o.neden === 'arasi') { ses(o.neden, Math.min(6, o.kombo), yon); if (o.neden !== 'yakin') { titre(18); h.yuz('surprise', 900); } } break; case 'para': parN = parT > 0 ? Math.min(9, parN + 1) : 0; parT = .4; ses('para', parN); break; case 'elmas': ses('elmas'); break; case 'kenar': ses('kenar', 0, o.yon * .6); titre(10); break;
        case 'nitro': ses('nitro'); titre(40); nitroSay = m.ist.savrulan; h.yuz('cheer', 1500); if (dersNo === 2) { dersNo = 9; D.gordu.ders = 1; sakla(); } break; case 'nitrobitti': ses('nitrobitti'); break; case 'guc': ses('guc'); h.uc(`${T(...GUCAD[o.guc])}`, yer[0], yer[1], 'guc', 60); break; case 'gucbitti': ses('gucbitti'); break; case 'harf': ses('harf', o.harf % 4); h.uc(`<u>${kelime(o.soz, dil())[o.harf]}</u>`, yer[0], yer[1], 'harf', 60); break; case 'nerd': ses('nerd'); titre([30, 40, 60]); if (mod !== 'gunluk' && !yaris) { D.soz = m.soz; sakla(); } h.yazi(kelime(o.soz, dil()) + '!', T('Kimse seni durduramaz, puan üç kat', 'Nothing stops you, triple points'), 2.2, 'nerd'); h.yuz('dance', 3000); break; case 'nerdbitti': ses('gucbitti'); break;
        case 'uyari': h.uyari(o.tur, o.seri); ses(o.tur === 'polis' ? 'polis' : o.tur === 'ambulans' ? 'ambulans' : 'uyari'); break; case 'atak': ses('atak'); break; case 'savrul': ses('savrul', 0, yon); titre(25); if (m.nitroT > 0) m.nitroda = Math.max(m.nitroda || 0, m.ist.savrulan - nitroSay); break; case 'ez': ses('ez'); titre(20); if (m.guc.dev <= 0) m.ustune = 1; break; case 'rampa': ses('rampa'); h.yuz('cheer', 1000); break; case 'indi': ses('indi'); titre(20); break; case 'surt': ses('surt', 0, yon); titre(50); h.uc(T('Bir daha değme!', 'Do not touch again!'), ...yer, 'kotu', 40); break; case 'koni': ses('koni', 0, 0); break; case 'kalkankirik': ses('kalkankirik'); titre(60); break;
        case 'radar': ses('radar'); h.uc(`${T('Radar', 'Radar')} ${Math.round(o.kms)}<b>+${sayi(o.puan)}</b>`, ...yer, 'iyi', 80); break; case 'dunya': ses('dunya'); h.yazi(T(...DUNYA[o.id].ad), T(...DUNYA[o.id].soz), 2.6); vurguKur(o.id); break; case 'kapi': ses('kapi'); h.uc(`+${o.ek.toFixed(0)} ${T('sn', 's')}`, yer[0], yer[1], 'buyuk', 90); break; case 'rekor': ses('rekor'); h.yazi(T('Yeni rekor!', 'New best!'), '', 2, 'rekor'); h.yuz('trophy', 2000); break; case 'yolverdi': D.ist.yolverdi = (D.ist.yolverdi || 0) + 1; break; case 'polisbitti': ses('kapi'); break; case 'carpis': kaza(o); break;
      }
    } m.olay.length = 0;
  }
  function kaza(o) { ligYaz(); hal = 'kaza'; kazaT = 0; agir = o.neden === 'sure' ? 0 : .85; ses(o.neden === 'sure' ? 'bitis' : 'carpis'); titre([80, 40, 140]); motorSes(false); muzik(''); h.gizle(true); if (duraklat) duraklat.kapat('x'); }
  function teklif() {
    const n = m.devam, f = DEVAM[n], cuzdan = D.para + Math.floor(m.para); if (mod === 'gunluk' || yaris || f === undefined || cuzdan < f || m.metre < 250) return bitir(); hal = 'teklif'; const k = document.createElement('div'); k.className = 'teklif'; k.innerHTML = `<h2>${m.neden === 'sure' ? T('Süre bitti', 'Time is up') : T('Araba toparlanır', 'It can still be fixed')}</h2><p>${T(`Nerdy ${sayi(f)} paraya kaldığın yerden sürer. Kesende ${sayi(cuzdan)} var.`, `For ${sayi(f)} coins Nerdy drives on from here. You have ${sayi(cuzdan)}.`)}</p><div><button type="button" class="dug" data-hayir>${T('Bitir', 'Finish')}</button><button type="button" class="dug ana buyuk" data-evet><i></i>${simge('para', 20)}${T('Devam et', 'Keep going')} ${sayi(f)}</button></div>`; ic.append(k); let sn = setTimeout(() => sec(false), 5200); teklif.bekle = gizli => { clearTimeout(sn); if (gizli) return; sn = setTimeout(() => sec(false), 5200); const c = $('[data-evet] i', k); c.replaceWith(c.cloneNode()); }; $('[data-evet]', k).focus({ preventScroll: true });
    const sec = e => { clearTimeout(sn); k.remove(); if (kapandi || hal !== 'teklif') return; if (!e) return bitir(); if (m.para >= f) m.para -= f; else { D.para -= f - Math.floor(m.para); m.para = 0; } sakla(); m.devamEt(); hal = 'sur'; h.gizle(false); h.yazi(T('Yola devam', 'Back on the road'), '', 1.4); ses('basla'); }; teklif.sec = sec; $('[data-evet]', k).onclick = () => sec(true); $('[data-hayir]', k).onclick = () => sec(false);
  }
  /* ---------- hesap ---------- */
  /** Sürüşün kazancını, rekorunu ve görevlerini kayda işler. Sonuç ekranı da yarıda bırakma da buradan geçer */
  function isle() {
    const p = Math.round(m.puan), mt = Math.floor(m.metre), I = D.ist, d0 = m.dunyalar[0].id, y0 = yildiz(d0), eskiR = mod === 'gunluk' ? 0 : enUzak(mod);
    const top_ = Math.round(m.para), pay = Math.round(p / 60); I.oyun++; I.metre += mt; I.sure += Math.round(m.t); for (const k of ['yakin', 'jilet', 'arasi', 'sollama', 'serit', 'nitro', 'guc', 'nerd', 'elmas', 'ezik', 'savrulan', 'rampa', 'polis', 'yolver', 'korna']) I[k] += m.ist[k]; I.enHiz = Math.max(I.enHiz, Math.round(m.ist.enHiz)); I.enKombo = Math.max(I.enKombo, m.enKombo);
    for (const { t } of bitenler(m)) { odul += t.odul; bitenG.push(t.n); } const eskiG = D.gorev.l.map(k => ({ ...k, v: Math.min(tanim(k.n).hedef, Math.floor(deger(k, m))) })), gk = gorevKapat(m); let yer = -1, gm = 0, gOdul = 0; if (mod === 'gunluk') { const g = D.gun[gun]; const once = madalya(g.m); g.p = Math.max(g.p, p); g.m = Math.max(g.m, mt); gm = madalya(g.m); gOdul = (gm - once) * 150; } else { yer = skorYaz(mod, { p, m: mt, w: d0, a: m.arabaId, t: Date.now() }); if (mod !== 'tur' && !yaris) D.dunya[d0] = Math.max(D.dunya[d0] || 0, mt); }
    const yy = yildiz(d0) - y0, yOdul = yy * 200, tum = top_ + pay + odul + gOdul + yOdul; D.para += tum; I.para += tum; yeniCik.push(...cikartmaBak(m, true)); sakla(); const rekor = yer === 0 && I.oyun > 1, uzak = mt > eskiR && eskiR > 0;
    return { p, mt, I, top_, pay, eskiG, gk, yer, gm, gOdul, yy, yOdul, tum, rekor, uzak };
  }
  /** Geri tuşu, başka sayfaya geçiş ya da yenileme: kazanılanlar kaybolmasın */
  const yarida = () => {
    if (sonuc || !['sur', 'dur', 'geri', 'kaza', 'teklif'].includes(hal)) return;
    ligYaz(); globalThis.dispatchEvent?.(new Event('nerd:tur')); hal = 'sonuc'; if (m.metre <= 5) return;
    if (!m.bitti) { m.bitti = true; m.neden = 'birak'; }
    isle();
  };
  function bitir() {
    if (sonuc) return; ligYaz(); globalThis.dispatchEvent?.(new Event('nerd:tur')); hal = 'sonuc'; motorSes(false); muzik(D.secim.dunya && mod !== 'gunluk' ? m.dunyalar[0].id : m.dunya, .25, .92, .35); h.gizle(true); yaris?.bitti(m.puan);
    const { p, mt, I, top_, pay, eskiG, gk, yer, gm, gOdul, yy, yOdul, tum, rekor, uzak } = isle();
    const siradaki = Object.entries(ARABA).filter(([id]) => !D.araba[id]).sort((a, b) => a[1].para - b[1].para)[0], neden = m.neden === 'sure' ? T('Süre bitti', 'Time is up') : m.neden === 'polis' ? T('Polis yakaladı', 'Busted') : m.neden === 'birak' ? T('Sürüş bitti', 'Run ended') : m.neden === 'yan' ? T('Boya kalmadı', 'Out of paint') : T(['Tampon hatırası', 'Yol bitti, fren yok', 'Bir kasko lütfen', 'Gözlük sağlam'][I.oyun % 4], ['A bumper souvenir', 'Road ended, brakes too', 'Insurance, please', 'Glasses intact'][I.oyun % 4]), g = D.gun[bugun()] || { n: 0 };
    const sat = (ik, ad, v, sn = '') => `<div class="${sn}"><dt>${simge(ik, 19)}${ad}</dt><dd>${v}</dd></div>`; const k = document.createElement('section'); k.className = 'sonuc'; k.setAttribute('aria-label', T('Sürüşün sonucu', 'Run result')); k.innerHTML = `<div class="sn-sol"><p class="sn-neden">${neden}</p><h1><span data-say="${p}">0</span><small>${T('puan', 'points')}</small></h1>${rekor || uzak ? `<p class="sn-rekor">${simge('trophy', 20)}${rekor ? T('En yüksek puanın', 'Your best score') : T('En uzun yolun', 'Your longest run')}</p>` : mod === 'gunluk' ? `<p class="sn-rekor md${gm}">${simge('trophy', 20)}${gm ? T(...MADAD[gm]) : T(`Bronz için ${sayi(MADALYA[0])} m`, `${sayi(MADALYA[0])} m for bronze`)}</p>` : yer > 0 ? `<p class="sn-rekor sade">${T(`Listende ${yer + 1}. sıra`, `Number ${yer + 1} on your list`)}</p>` : ''}
      <dl>${sat('yol', T('Yol', 'Distance'), sayi(mt) + ' m')}${sat('hiz', T('En yüksek hız', 'Top speed'), Math.round(m.ist.enHiz) + T(' km/sa', ' km/h'))}${sat('yakin', T('Yakın geçiş', 'Close passes'), sayi(m.ist.yakin))}${sat('kombo', T('En iyi kombo', 'Best combo'), m.enKombo)}</dl>
      ${lig ? '<p data-sira role="status"></p>' : ''}<div class="sn-alt"><button type="button" class="dug ana buyuk" data-tekrar>${simge('refresh', 22)}${mod === 'gunluk' ? T(`Tekrar (${HAK - g.n} hak)`, `Again (${HAK - g.n} left)`) : T('Tekrar', 'Again')}</button><a class="dug" href="#/garaj">${simge('araba', 20)}${T('Garaj', 'Garage')}</a><a class="dug" href="#/">${simge('ev', 20)}${T('Ana sayfa', 'Home')}</a><button type="button" class="dug" data-paylas aria-label="${T('Sonucu paylaş', 'Share result')}">${simge('paylas', 20)}<span>${T('Paylaş', 'Share')}</span></button></div></div>
      <div class="sn-sag"><div class="sn-para"><h2>${simge('para', 26)}<span data-say="${tum}" data-on="+">0</span></h2><dl>${sat('para', T('Yoldan', 'From the road'), sayi(top_))}${sat('puan', T('Puandan', 'From score'), sayi(pay))}${odul ? sat('takvim2', T('Görevlerden', 'From missions'), sayi(odul), 'iyi') : ''}${yOdul ? sat('puan', T('Dünya yıldızı', 'World star'), sayi(yOdul), 'iyi') : ''}${gOdul ? sat('trophy', T('Madalya', 'Medal'), sayi(gOdul), 'iyi') : ''}</dl>${siradaki ? `<a class="sn-araba" href="#/garaj/${siradaki[0]}"><img src="assets/img/araba/${siradaki[0]}.webp" alt="" width="92" height="60"><span><b>${T(...siradaki[1].ad)}</b><i class="cub" style="--k:${Math.min(1, D.para / siradaki[1].para)}"></i><small>${D.para >= siradaki[1].para ? T('Paran yetiyor, al!', 'You can buy it now!') : T(`${sayi(siradaki[1].para - D.para)} para kaldı`, `${sayi(siradaki[1].para - D.para)} coins to go`)}</small></span></a>` : ''}</div>
      <ul class="gorev-l">${eskiG.map(q => { const t = tanim(q.n), ok = gk.biten.some(b => b.n === q.n); return `<li class="${ok ? 'ok' : ''}">${simge(ok ? 'takvim2' : t.ik, 22)}<span>${t.yazi}<i class="cub" style="--k:${q.v / t.hedef}"></i></span><b>${ok ? '+' + sayi(t.odul) : `${sayi(q.v)}/${sayi(t.hedef)}`}</b></li>`; }).join('')}</ul>${gk.yeniSev ? `<p class="sn-sev">${simge('spark', 20)}${T(`Nerd seviyesi ${gk.yeniSev + 1}: ${unvan()}. Puanların artık ×${carpan().toLocaleString('tr-TR')}`, `Nerd level ${gk.yeniSev + 1}: ${unvan()}. Your score is now ×${carpan()}`)}</p>` : ''}${yeniCik.length ? `<p class="sn-cik">${yeniCik.map(id => `<span>${simge('spark', 16)}${cikartmaAd(id)}</span>`).join('')}</p>` : ''}</div>`;
    ic.append(k); sonuc = k; if (lig) void siraYaz($('[data-sira]', k), lig, gun).catch(e => console.warn(e)); sonuc.t = performance.now(); const kal = yaris || (mod === 'gunluk' && g.n >= HAK); if (yaris) $('[data-tekrar]', k).remove(); else if (kal) { const b = $('[data-tekrar]', k); b.innerHTML = simge('calendar', 22) + T('Yarın yeni yol', 'New road tomorrow'); b.disabled = true; } $$('[data-say]', k).forEach((e, i) => say(e, +e.dataset.say, e.dataset.on || '', i * .35)); if (rekor || gk.yeniSev || yy) { konfeti(); ses('rekor', 0, 0, .3); } else if (yeniCik.length) ses('cikart', 0, 0, .4); if (!yaris) $('[data-tekrar]', k).onclick = () => tekrar(); $('[data-paylas]', k).onclick = () => { paylas(metin(p, mt, gm)); };
    if (!kal) $('[data-tekrar]', k).focus({ preventScroll: true });
  }
  const say = (e, v, on, bek) => { const b = performance.now() + bek * 1000, S = Math.min(1100, 300 + v / 8); (function f() { if (!e.isConnected) return; const t = Math.max(0, Math.min(1, (performance.now() - b) / S)), k = 1 - (1 - t) ** 3; e.textContent = on + sayi(v * k); if (t > 0 && t < 1) ses('say', t); if (t < 1) requestAnimationFrame(f); })(); };
  const metin = (p, mt, gm) => { const n = Math.min(10, Math.floor(mt / 500)), yolc = '🟩'.repeat(n) + (n < 10 ? '💥' : '🏆'); return `FastNerd ${T(...M.ad)}${mod === 'gunluk' ? ' ' + new Date(gun).toLocaleDateString(T('tr-TR', 'en-GB'), { timeZone: 'Europe/Istanbul' }) + ' ' + ['', '🥉', '🥈', '🥇'][gm] : ''}\n${yolc}\n${sayi(mt)} m, ${sayi(p)} ${T('puan', 'points')}, ${Math.round(m.ist.enHiz)} ${T('km/sa', 'km/h')}\n${adresi(mod === 'gunluk' ? 'gunluk' : '')}`; };
  const tekrar = () => { if (yaris || hal !== 'sonuc' || sonuc && performance.now() - sonuc.t < 350) return; if (mod === 'gunluk' && D.gun[bugun()]?.n >= HAK) return; basla(); };
  /* ---------- her kare ---------- */
  const DERS = () => [T('<kbd>←</kbd> <kbd>→</kbd> ile şerit değiştir', '<kbd>←</kbd> <kbd>→</kbd> to change lanes'), T('Araçların hemen önünden kaç, nitro dolsun', 'Dodge cars at the last moment to fill nitro'), T('Nitro hazır: <kbd>Boşluk</kbd>', 'Nitro is ready: <kbd>Space</kbd>')], DERSD = () => [T('Sola ya da sağa dokun', 'Tap left or right'), T('Araçların hemen önünden kaç, nitro dolsun', 'Dodge cars at the last moment to fill nitro'), T('Nitro hazır, düğmesine bas', 'Nitro is ready, tap the button')];
  function kare(dt) {
    if (hal === 'hazir') return; let td = dt; if (hal === 'geri') { geri -= dt; td = 0; if (geri <= 0) hal = 'sur'; } if (hal === 'dur') td = 0; if (hal === 'sur') {
      bir += dt; while (bir >= ADIM) { bir -= ADIM; m.adim(ADIM); adim++; if (m.bitti) break; } olaylar(); if (hal === 'sur') {
        h.guncelle(dt); if (s.c.vp) h.isaretle(m.tehlike(), (x, y, z) => s.c.ekrana(x, y, z), dt); td = dt * (m.zaman ?? 1); const n = Math.min(1, m.v / 55), ner = m.nerdT > 0; motorSes(true, { araba: m.arabaId, v: m.v, ust: m.ust, nitro: m.nitroT > 0 ? 1 : 0, hava: m.havaT > 0 }); muzik(m.dunya, ner ? 1 : Math.min(1, .16 + n * .8 + m.kombo * .02), (1 + n * .16 + (ner ? .1 : 0)) * (m.guc.yavas > 0 ? .8 : 1), 1); if (parT > 0) parT -= dt;
        if ((gT += dt) > .3) { gT = 0; yaris?.puan(m.puan); for (const { t } of bitenler(m)) { odul += t.odul; bitenG.push(t.n); ses('gorev'); h.yazi(`${simge('takvim2', 20)} ${T('Görev tamam', 'Mission done')}`, `${t.yazi}, +${sayi(t.odul)}`, 2.4, 'gorev'); } for (const id of cikartmaBak(m)) { yeniCik.push(id); ses('cikart'); h.uc(`${simge('spark', 16)} ${cikartmaAd(id)}`, innerWidth / 2, innerHeight * .5, 'buyuk'); } if (m.mod === 'sure' && m.kalan < 6 && Math.ceil(m.kalan) !== azS) { azS = Math.ceil(m.kalan); ses('az'); } }
        if (dersNo < 9) { const l = matchMedia('(pointer: coarse)').matches ? DERSD() : DERS(); if (dersNo === 1 && m.nitroD >= .33) dersNo = 2; h.ders(l[dersNo]); if (m.t > 45) dersNo = 9; } else h.ders('');
      }
    }
    if (hal === 'kaza') { kazaT += dt; if (agir > 0) { agir -= dt; td = dt * .28; } if (kazaT > (m.neden === 'sure' ? 1 : 1.9)) teklif(); } s.kare(dt, td, hal === 'sur' ? bir : 0, { bpm: bpm(m.dunya) * 1.05, gri: hal === 'dur' || hal === 'sonuc' ? .35 : 0 });
  }
  const tus = e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), ek = document.querySelector('dialog[open]'); if (ek) { if ((k === 'p') && hal === 'dur') duraklat?.kapat('devam'); return; } if (hal === 'sonuc') { if ((k === ' ' || k === 'enter' || k === 'r') && !e.repeat && !e.target.closest?.('a, button:not([data-tekrar])')) { e.preventDefault(); tekrar(); } else if (k === 'escape') git(''); return; } if (hal === 'teklif') { if (k === 'escape') teklif.sec(false); return; }
    if (k === 'arrowleft' || k === 'a') { e.preventDefault(); if (!e.repeat) git_(-1); } else if (k === 'arrowright' || k === 'd') { e.preventDefault(); if (!e.repeat) git_(1); } else if (k === ' ' || k === 'arrowup' || k === 'w') { e.preventDefault(); if (!e.repeat) nitroBas(); } else if (k === 'h' || k === 'arrowdown' || k === 's') { e.preventDefault(); if (!e.repeat) kornaBas(); } else if (k === 'p' || k === 'escape') { e.preventDefault(); durakla(); } else if (k === 'c' && !e.repeat) kameraDeg();
  };
  const gorun = e => { if (hal === 'teklif') teklif.bekle(document.hidden); else if (document.hidden || e.type === 'blur') durakla(); }; addEventListener('keydown', tus); document.addEventListener('visibilitychange', gorun); addEventListener('blur', gorun); sesHazirla?.(); basla(); oda.kare = kare; window.__fn = { get m() { return m; }, get hal() { return hal; }, s, git: git_, nitroBas, durakla };
  kapanis.add(yarida);
  // Geri-ileri önbelleğinden dönen sayfada sürüş hesaba yazılmıştır; donuk yolda bırakma
  const geriGeldi = e => { if (e.persisted && hal === 'sonuc' && !sonuc) git(''); }; addEventListener('pageshow', geriGeldi);
  return () => { yarida(); kapandi = true; kapanis.delete(yarida); removeEventListener('pageshow', geriGeldi); yaris?.kapat(); oda.kare = null; kok.classList.remove('surus'); removeEventListener('keydown', tus); document.removeEventListener('visibilitychange', gorun); removeEventListener('blur', gorun); motorSes(false); };
}
