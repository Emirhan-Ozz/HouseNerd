// Analiz tahtası: hamle ağacı, motorun önerdiği yollar, bilgisayar incelemesi, hatalarını çözme.
import { Konum, uci, NAG, BASLANGIC } from './satranc.js?v=34';
import { Agac, anaYap, yol as dal, tehditFen } from './analiz-agaci.js?v=34';
import { Tahta } from './tahta.js?v=34';
import { D, sakla, oyunBul } from './kayit.js?v=34';
import { T, figur } from './dil.js?v=34';
import { $, $$, esc, simge, nerdy, canlandir, bildir, pencere, kopyala, sor, bekle } from './parca.js?v=34';
import { Beyin, kazanma, puanYaz } from './beyin.js?v=34';
import { acilisAdi, acilisListesi } from './acilislar.js?v=34';
import { oyunEtiket, analizBag, hamleAyir, konumKur } from './baglanti.js?v=34';
import { rakipAdi } from './rakipler.js?v=34';
import { sonucYazi } from './ekran.js?v=34';
import { oyunBaslat } from './baslat.js?v=34';
import { UNLU } from './unlu.js?v=34';
import { hamleSesi, cal } from './ses.js?v=34';
import { basar } from './basarim.js?v=34';
import { kayittanOyun, satrancGecmisi, sahipKim } from './gecmis.js?v=34';

import { TUR, DUGUM, degerlendir, kayip } from './inceleme.js?v=34';
import { anahtar, incelemeOku, incelemeYaz } from './inceleme-depo.js?v=34';

const ISARETLER = [null, ['!', 'dogru', ['İyi hamle', 'Good move']], TUR[3], ['!!', 'dogru', ['Harika hamle', 'Brilliant move']], TUR[4], ['!?', 'dogru', ['İlginç hamle', 'Interesting move']], ['?!', 'zayif', ['Zayıf hamle', 'Inaccuracy']]];

export default async function (ana, { yol, sorgu, baslik }) {
  let sahip = sahipKim();
  let kapali = false, oyun = null, bas = BASLANGIC, yon = sorgu.get('yon') === 'b' ? 'b' : 'w', hamleler = [], ad = T('Analiz tahtası', 'Analysis board'), alt = '', beyaz = '', siyah = '';
  if (yol[0] === 'oyun') {
    oyun = oyunBul(yol[1]);
    if (!oyun) {
      const satir = (await satrancGecmisi()).find(k => k.ayrinti?.id === yol[1]);
      if (!ana.isConnected) return;
      if (satir) { oyun = kayittanOyun(satir); sahip = satir.sahip; }
    }
    if (oyun) {
      bas = oyun.bas || BASLANGIC; hamleler = oyun.hamleler || []; yon = oyun.ben || 'w';
      const r = oyun.tur === 'bot' ? rakipAdi(oyun.seviye) : oyun.ad || T('Siyah', 'Black');
      const b = oyun.ben ? D.ad || T('Sen', 'You') : T('Beyaz', 'White');
      [beyaz, siyah] = oyun.ben === 'b' ? [r, b] : [b, r]; ad = `${beyaz} – ${siyah}`;
      alt = oyun.sonuc ? sonucYazi(oyun.sonuc, oyun.ben).filter(Boolean).join(' · ') : T('Sürüyor', 'In progress');
    } else bildir(T('Bu oyun bu tarayıcıda yok', 'This game is not in this browser'));
  }
  else if (yol[0] === 'unlu' && UNLU[yol[1]]) { const u = UNLU[yol[1]], k = new Konum(); hamleler = u.h.split(' ').map(s => { const m = k.sanOku(s); k.yap(m); return uci(m); }); ad = T(...u.ad);[beyaz, siyah] = T(u.kim, u.en || u.kim); alt = `${beyaz} – ${siyah}, ${T(u.yer, u.yerEn || u.yer)}`; yon = u.yon || 'w'; }
  else if (yol[0] === 'acilis') { const a = acilisListesi()[+yol[1]]; if (a) { const k = new Konum(); hamleler = a.hamleler.map(s => { const m = k.sanOku(s); k.yap(m); return uci(m); }); ad = T(a.ad, a.en); } }
  else { if (sorgu.get('fen')) { try { bas = new Konum(sorgu.get('fen')).fen(); } catch { bildir(T('Bu konum geçerli değil', 'That position is not valid')); } } hamleler = hamleAyir(sorgu.get('h')); }
  baslik(ad);

  /* ---------- ağaç ---------- */
  let agac = new Agac(bas, hamleler), kok = agac.kok, simdi = kok, etiket = {};
  const anaYol = () => dal(kok);
  let asilSon = anaYol().at(-1);
  let sonuc = yol[0] === 'unlu' ? UNLU[yol[1]]?.s : null;
  const orijinal = () => anaYol().at(-1) === asilSon;
  const no = d => {
    const f = d.p.fen.split(' ');
    return f[5] + (f[1] === 'w' ? '.' : '…');
  };
  function oyna(u) {
    const say = agac.say;
    const d = agac.ekle(simdi, u);
    if (!d) return;
    if (agac.say !== say) {
      agacDegisti = true;
      if (anaYol().includes(d)) raporSil();
    }
    git(d, { ses: true });
  }

  ana.innerHTML = `<div class="analiz"><div class="orta"><div class="tahta-satir"><div class="puan-cubuk" id="cubuk" aria-hidden="true"><i></i><b></b></div><div class="tahta-yer"></div></div><div class="grafik" id="grafik" hidden></div></div>
    <section class="panel card"><div class="an-bas"><div><h1 id="aAd"></h1><p class="muted small" id="aAlt"></p></div></div>
      <div id="rapor"></div>
      <div id="hamleNotu" class="small" aria-live="polite"></div>
      <div class="motor-satir"><button type="button" class="switch" role="switch" id="motorAc" aria-checked="true" aria-label="${T('Motor', 'Engine')}"></button><b id="mPuan">–</b><span class="muted small" id="mBilgi">${T('Motor', 'Engine')}</span></div>
      <div class="motor-sec">
        <label>${T('Yol', 'Lines')} <select id="yolAdet">${[1, 2, 3].map(i => `<option>${i}</option>`).join('')}</select></label>
        <button type="button" class="btn small" data-is="ok" aria-pressed="true">${T('Oklar', 'Arrows')}</button>
        <button type="button" class="btn small" data-is="tehdit" aria-pressed="false" title="${T('Sıra rakipte olsaydı ne oynardı? (T)', 'What if your opponent could move now? (T)')}">${T('Tehdit', 'Threat')}</button>
      </div>
      <ol class="yollar" id="yollar"></ol>
      <p class="acilis" id="aAcilis"></p>
      <div class="agac" id="agac" tabindex="0" aria-label="${T('Hamleler', 'Moves')}"></div>
      <div class="gezin">${[['ilk', 'İlk konum', 'First position'], ['once', 'Önceki', 'Previous'], ['sonraki', 'Sonraki', 'Next'], ['son', 'Son konum', 'Last position'], ['cevir', 'Tahtayı çevir (F)', 'Flip the board (F)']].map(([g, tr, en]) => `<button type="button" class="icon-btn" data-is="${g}" title="${T(tr, en)}" aria-label="${T(tr, en)}">${simge(g, 22)}</button>`).join('')}</div>
      <div class="dal-arac">
        <button type="button" class="btn small" data-is="not">${simge('pen', 15)} ${T('Yorum', 'Comment')} !?</button>
        <button type="button" class="btn small" data-is="ana">${T('Ana yol yap', 'Make main line')}</button>
        <button type="button" class="btn small" data-is="sil">${T('Dalı sil', 'Delete line')}</button>
      </div>
      <div class="eylem-dugme an-dugme">${[['incele', 'chart', 'Bilgisayar incelemesi', 'Computer review', 'primary'], ['oynaBuradan', 'at', 'Buradan oyna', 'Play from here', ''], ['kur', 'pen', 'Konumu düzenle', 'Edit position', ''], ['ac', 'enter', 'PGN / FEN aç', 'Open PGN / FEN', ''], ['ver', 'paylas', 'Paylaş', 'Share', '']].map(([is, i, tr, en, s]) => `<button type="button" class="btn small ${s}" data-is="${is}">${simge(i, 17)}<span>${T(tr, en)}</span></button>`).join('')}</div>
      <details class="an-tus small muted"><summary>${T('Klavye', 'Keyboard')}</summary>${T('← → önceki ve sonraki hamle · ↑ ↓ ilk ve son konum · F çevir · T tehdit · C yorum · Delete dalı sil. Tahtada oklar ve Enter ile oyna.', '← → previous and next move · ↑ ↓ first and last position · F flip · T threat · C comment · Delete line. On the board use arrows and Enter.')}</details>
    </section></div>`;
  const t = new Tahta($('.tahta-yer', ana), { yon, onHamle: oyna, onsoz: false });
  const beyin = new Beyin(), adet = $('#yolAdet');
  let motorAcik = D.ayar.motor !== false, okAcik = true, tehdit = false, coz = null, oklar = [];
  adet.value = '3';
  const isaret = d => d.nag ? ISARETLER[d.nag] : d.otomatik;
  function boya() {
    const i = isaret(simdi);
    t.isaretle(i ? [[simdi.u.slice(2, 4), i[1]]] : []);
    const d = simdi;
    const metin = $('#hamleNotu');
    metin.textContent = '';
    if (!d.otomatik) return;
    const h = d.p.ev.en?.[0];
    const parcalar = [no(d) + ' ' + figur(d.san), T(...d.otomatik[2]), '−' + d.kayip + ' cp'];
    if (h && h !== d.u) {
      const k = new Konum(d.p.fen);
      parcalar.push(T('En iyi ', 'Best ') + figur(k.san(k.uciOku(h))));
    }
    metin.textContent = parcalar.join(' · ');
  }
  let agacDegisti = true;
  function git(d, { ses = false, animasyon = true } = {}) {
    if (coz || !d) return;
    if (d !== simdi) {
      t.kapat?.();
      t.cizimler = [];
    }
    simdi = d;
    if (ses && d.san) hamleSesi(d.san);
    t.kur(d.fen, { son: d.u, animasyon, birak: t.birakildi });
    t.birakildi = false;
    t.izin = 'iki';
    ciz(agacDegisti);
    dusun();
  }

  function ciz(yenile = true) {
    $('#aAd').textContent = ad;
    $('#aAlt').textContent = alt;
    boya();
    const dugme = (d, yaz) => {
      const i = isaret(d), yorum = d.yorum;
      return `<span class="hn">${yaz || d.p.fen.split(' ')[1] === 'w' ? no(d) : ''}</span><button type="button" data-n="${d.id}" class="${d === simdi ? 'simdi ' : ''}${i?.[1] || ''}"${i ? ` title="${T(...i[2])}"` : ''}>${figur(d.san)}${i ? `<sup>${i[0]}</sup>` : ''}</button>${yorum ? `<q>${esc(yorum)}</q>` : ''}`;
    };
    function yaz(d, ilk) {
      let o = '';
      for (; d.c.length; d = d.c[0]) {
        o += dugme(d.c[0], ilk);
        ilk = !!(d.c[0].yorum);
        for (const v of d.c.slice(1)) {
          o += `<span class="varyant">(${dugme(v, true)}${yaz(v, !!v.yorum)})</span>`;
          ilk = true;
        }
      }
      return o;
    }
    const alan = $('#agac');
    if (yenile) {
      agacDegisti = false;
      alan.innerHTML = (kok.yorum ? `<q>${esc(kok.yorum)}</q> ` : '') + (yaz(kok, true) || ``);
    } else {
      $('.simdi', alan)?.classList.remove('simdi');
      $(`[data-n="${simdi.id}"]`, alan)?.classList.add('simdi');
    }
    const b = $('.simdi', alan);
    alan.scrollTop = b ? b.offsetTop - alan.clientHeight / 2 : 0;
    let a = null;
    for (let d = simdi; d && !a; d = d.p) a = acilisAdi(d.fen);
    $('#aAcilis').textContent = a ? T(...a) : '';
    $$('[data-is=ilk],[data-is=once],[data-is=sil]', ana).forEach(x => { x.disabled = !simdi.p; });
    $$('[data-is=sonraki],[data-is=son]', ana).forEach(x => { x.disabled = !simdi.c.length; });
    $('[data-is=ana]', ana).disabled = anaYol().includes(simdi);
    grafikCiz();
  }

  /* ---------- motor ---------- */
  function cubuk(y) {
    const c = $('#cubuk'), v = y ? kazanma(y) : 50;
    c.firstChild.style.transform = `scaleY(${v / 100})`;
    c.lastChild.textContent = y ? puanYaz(y).replace(/^[+-]/, '') : '';
    c.classList.toggle('ters', t.yon === 'b');
    c.dataset.iyi = v >= 50 ? 'w' : 'b';
  }
  function oklariCiz() {
    t.oklar(okAcik ? oklar : []);
    $('[data-is=ok]', ana).setAttribute('aria-pressed', okAcik);
  }
  function yolYaz(fen, z) {
    const k = new Konum(fen), o = [];
    for (const u of z.pv.slice(0, 10)) {
      const m = k.uciOku(u);
      if (!m) break;
      o.push((k.sira === 0 ? k.tam + '. ' : o.length ? '' : k.tam + '… ') + k.san(m));
      k.yap(m);
    }
    return `<li><button type="button" title="${o.join(' ')}" ${tehdit ? 'disabled' : `data-yol="${z.pv[0]}"`}><b class="${z.puan >= 0 ? 'w' : 'b'}">${puanYaz(z)}</b><span>${figur(o.join(' '))}</span></button></li>`;
  }
  function sonPuan(s) {
    return { puan: s.kazanan === null ? 0 : s.kazanan ? -10000 : 10000, mat: null, en: null, bitis: true };
  }
  function dusun() {
    const d = simdi, k = new Konum(d.fen), s = k.sonuc(), bilgi = $('#mBilgi'), puan = $('#mPuan');
    eksikleriTara().catch(() => { /* Önizleme yoksa canlı arama ve inceleme kullanılabilir. */ });
    const pasFen = motorAcik && !inceleniyor ? tehditFen(k, s) : null;
    if (!pasFen) tehdit = false;
    const fen = tehdit ? pasFen : d.fen;
    const tehditDugme = $('[data-is=tehdit]', ana);
    tehditDugme.disabled = !pasFen;
    tehditDugme.setAttribute('aria-pressed', tehdit);
    $('#motorAc').setAttribute('aria-checked', motorAcik);
    $('#yollar').replaceChildren();
    $('#yollar').hidden = !motorAcik || !!s || inceleniyor;
    $('#cubuk').classList.toggle('kapali', !motorAcik || tehdit);
    adet.disabled = inceleniyor || !motorAcik || !!s;
    oklar = [];
    oklariCiz();
    if (!motorAcik || inceleniyor || s) beyin.sil();
    if (s) d.ev = sonPuan(s);
    cubuk(motorAcik ? d.ev || d.canli || d.onizleme : null);
    puan.textContent = '·';
    if (s) {
      puan.textContent = s.kazanan === null ? '½' : s.kazanan ? '0-1' : '1-0';
      bilgi.textContent = sonucYazi(s, null)[1];
      grafikCiz();
      return;
    }
    if (!motorAcik || inceleniyor || coz) {
      grafikCiz();
      bilgi.textContent = inceleniyor ? T('İnceleniyor…', 'Reviewing…') : T('Motor kapalı', 'Engine off');
      return;
    }
    const on = tehdit ? T('Tehdit · ', 'Threat · ') : '';
    bilgi.textContent = on + T('Hesaplanıyor…', 'Thinking…');
    beyin.bak(fen, { sure: 4000, coklu: +adet.value }, y => {
      if (kapali || simdi !== d) return;
      // Pas varsayımı rakibi pat konumuna getirebilir.
      if (!y.yollar.length) {
        bilgi.textContent = T('Rakibin yasal hamlesi yok', 'Opponent has no legal move');
        return;
      }
      const ilk = y.yollar[0];
      if (!tehdit) {
        d.canli = ilk;
        cubuk(ilk);
        grafikCiz();
      }
      puan.textContent = puanYaz(ilk);
      bilgi.textContent = on + T(`Derinlik ${y.derinlik}`, `Depth ${y.derinlik}`);
      $('#yollar').innerHTML = y.yollar.map(z => yolYaz(fen, z)).join('');
      oklar = y.yollar.map(({ pv: [u] }, i) => ({
        a: u.slice(0, 2), b: u.slice(2, 4), renk: tehdit ? 'kotu' : i ? 'iyi2' : 'iyi', kalin: i ? .6 : 1,
      })).reverse();
      oklariCiz();
    }).catch(() => {
      if (!kapali && simdi === d) bilgi.textContent = T('Motor açılamadı', 'The engine could not start');
    });
  }

  /* ---------- bilgisayar incelemesi ---------- */
  let inceleniyor = null, rapor = null;
  const dugme = $('[data-is=incele]', ana);
  function incelemeDurdur() {
    inceleniyor?.forEach(b => b.sil());
    inceleniyor = null;
    dugme.hidden = !!rapor;
  }
  function raporSil() {
    rapor = null;
    incelemeDurdur();
    agacDegisti = true;
    $('#rapor').replaceChildren();
    for (const d of agac.dugumler.values()) {
      d.otomatik = null;
      d.kayip = null;
    }
  }
  function yukle(l, veri) {
    if (!Array.isArray(veri) || veri.length !== l.length) return false;
    // Eski oyun.ev dizisi de okunur. Eksik veya bozuk öneri alıştırmaya girmesin.
    for (let i = 0; i < l.length; i++) {
      const s = veri[i];
      if (!Array.isArray(s) || !Number.isFinite(s[0]) || !(s[1] === null || Number.isFinite(s[1]))) return false;
      const k = new Konum(l[i].fen);
      if (s[2] === null ? !k.sonuc() : !Array.isArray(s[2]) || typeof s[2][0] !== 'string' || !k.uciOku(s[2][0])) return false;
    }
    l.forEach((d, i) => {
      const [puan, mat, en] = veri[i];
      d.ev = { puan, mat, en, bitis: !en };
    });
    return true;
  }
  async function incele(ilk = false) {
    const l = anaYol();
    if (l.length < 2 || inceleniyor || rapor) return;
    const k = anahtar(sahip, kok.fen, l.slice(1).map(d => d.u));
    const y = $('#rapor'), isciler = [];
    inceleniyor = isciler;
    dugme.hidden = true;
    if (ilk) git(kok, { animasyon: false });
    else dusun();
    try {
      const veri = await incelemeOku(k);
      if (inceleniyor !== isciler) return;
      if (yukle(l, veri) || (oyun && orijinal() && hamleler.length === l.length - 1 && yukle(l, oyun.ev))) {
        await raporla(l);
        return;
      }
      y.innerHTML = `<div class="incele-sure">${nerdy('read')}<div><b>${T('Nerdy oyununu inceliyor', 'Nerdy is reviewing the game')}</b>
        <span class="small"></span><div class="cizgi"><i></i></div></div><button type="button" class="btn small" data-is="durdur">${T('Durdur', 'Stop')}</button></div>`;
      canlandir(y);
      const cubukIci = $('.cizgi i', y), sayac = $('.incele-sure .small', y);
      const n = Math.min(l.length, Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)));
      for (let i = 0; i < n; i++) isciler.push(new Beyin());
      let sira = 0, bitti = 0;
      await Promise.all(isciler.map(async b => {
        while (sira < l.length && inceleniyor === isciler) {
          const d = l[sira++], s = new Konum(d.fen).sonuc();
          if (s) d.ev = sonPuan(s);
          else {
            const r = await b.bak(d.fen, { dugum: DUGUM });
            if (!r || inceleniyor !== isciler) return;
            const z = r.yollar[0];
            d.ev = { puan: z.puan, mat: z.mat, en: z.pv.slice(0, 1) };
          }
          cubukIci.style.transform = `scaleX(${++bitti / l.length})`;
          sayac.textContent = ` ${bitti}/${l.length}`;
          if (d === simdi && motorAcik) cubuk(d.ev);
          if (performance.now() - sonCizim > 150) grafikCiz();
        }
      }));
      if (inceleniyor !== isciler) return;
      void incelemeYaz(k, l.map(d => [d.ev.puan, d.ev.mat, d.ev.en]));
      await raporla(l);
    } catch {
      if (inceleniyor === isciler) y.textContent = T('İnceleme tamamlanamadı.', 'Review failed.');
    } finally {
      if (inceleniyor === isciler) {
        incelemeDurdur();
        dusun();
      }
    }
  }
  async function raporla(l) {
    const bu = rapor = degerlendir(l);
    for (const { d, tur, puan } of rapor.hamleler) {
      d.otomatik = TUR[tur];
      d.kayip = puan;
    }
    // Arşivde satırı olmayan (sunucudaki) maçta oyuncunun rengi bağlantıdan gelir.
    const renk = oyun?.ben || (orijinal() && ['w', 'b'].find(r => r === sorgu.get('ben')));
    if (oyun && orijinal() && oyunBul(oyun.id) === oyun) {
      const isabet = rapor.ozet.map(s => s.isabet);
      if (String(oyun.isabet) !== String(isabet)) {
        oyun.isabet = isabet;
        sakla();
      }
      if (renk && isabet[renk === 'w' ? 0 : 1] >= 90 && l.length >= 30) basar('isabet90');
    }
    const benim = rapor.hatalar.filter(h => !renk || renk === (h.renk ? 'b' : 'w'));
    rapor.benim = benim.map(h => h.d);
    const kisi = (s, r) => {
      const ad = (r ? siyah : beyaz) || T(...(r ? ['Siyah', 'Black'] : ['Beyaz', 'White']));
      const yuzde = s.isabet === null ? '–' : T('%' + s.isabet, s.isabet + '%');
      return `<div class="ra-kisi"><span class="renk-${r ? 'b' : 'w'}"></span><b>${esc(ad)}</b>
        <strong>${yuzde}</strong><small>${T('Doğruluk', 'Accuracy')}</small>
        <small>${T('Ort. kayıp', 'Avg. loss')} <b>${s.ortalama ?? '–'} cp</b></small>
        <ul>${TUR.map(([im, stil, ad], i) => `<li><b>${s.adet[i]}</b> <span class="${stil}">${im}</span> ${T(...ad)}</li>`).join('')}</ul></div>`;
    };
    const acilis = l.findLast(d => acilisAdi(d.fen));
    const donum = rapor.donum.map(({ d, tur, dusus }) =>
      `<button type="button" class="btn small" data-n="${d.id}" title="${T(...TUR[tur][2])}">${no(d)} ${figur(d.san)}${TUR[tur][0]} <small>−${Math.round(dusus)} ${T('puan', 'pp')}</small></button>`).join('');
    // Hamle listesi ile rapor ayrı işlerde çizilir: ikisi birden yavaş telefonda takılıyordu
    ciz();
    await bekle(0);
    if (kapali || rapor !== bu) return;
    $('#rapor').innerHTML = `<b class="ra-acilis">${acilis ? T(...acilisAdi(acilis.fen)) : T('Açılış belirlenmedi', 'Unknown opening')}</b>
      <div class="rapor">${rapor.ozet.map(kisi).join('')}</div>
      <div class="ra-donum"><b>${T('Dönüm noktaları', 'Turning points')}</b>${donum || T('Belirgin bir düşüş yok.', 'No significant drops.')}</div>
      ${benim.length ? `<button type="button" class="btn primary small hata-coz" data-is="hatalar">${simge('hedef', 17)}${T('Hatalarından öğren', 'Learn from your mistakes')} (${benim.length})</button>`
        : `<p class="muted small">${T('Çalışılacak hata bulunmadı.', 'No mistakes to practise.')}</p>`}
      <details class="ra-bilgi muted small"><summary>${T('Puanlar ne anlama geliyor?', 'What do the scores mean?')}</summary>
      ${T('100 cp bir piyondur. Ortalama kayıp her hamledeki değerlendirme kaybıdır. Doğruluk ve dönüm noktaları, kazanma ihtimalindeki düşüşe dayanır. Eksik 6, hata 11, büyük hata 19 yüzde puanından başlar.',
      '100 cp is one pawn. Average loss measures evaluation lost per move. Accuracy and turning points use the drop in winning chances. Inaccuracy, mistake and blunder start at 6, 11 and 19 percentage points.')}</details>`;
  }
  // Grafikte seçili varyantı izle. Bakılmamış hamlelere uydurma puan verme.
  let sonCizim = 0;
  function grafikCiz() {
    sonCizim = performance.now();
    const g = $('#grafik'), l = dal(simdi);
    g.hidden = !!coz || l.length < 2 || (!motorAcik && !rapor && !inceleniyor);
    if (g.hidden) return;
    const x = i => (i * 100 / (l.length - 1)).toFixed(2);
    let alan = '', cizgi = '', noktalar = '', son = null;
    l.forEach((d, i) => {
      const ev = d.ev || d.canli || d.onizleme;
      if (!ev) { son = null; return; }
      const y = (40 - kazanma(ev) * .4).toFixed(2), p = x(i) + ' ' + y;
      if (son) {
        alan += `M${x(i - 1)} 40L${son}L${p}L${x(i)} 40Z`;
        cizgi += `M${son}L${p}`;
      }
      son = p;
      if (d === simdi || d.nag || rapor?.donum.some(h => h.d === d)) noktalar += `<i class="${isaret(d)?.[1] || ''}" style="left:${x(i)}%;top:${y / .4}%"></i>`;
    });
    g.innerHTML = `<svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="${T('Üstünlük grafiği, yukarısı beyaz', 'Advantage graph, up is White')}"><path class="gr-alan" d="${alan}"/><path class="gr-orta" d="M0 20H100"/><path class="gr-cizgi" d="${cizgi}"/><path class="gr-simdi" d="M${x(l.indexOf(simdi))} 0V40"/></svg>${noktalar}`;
  }
  const onizleme = new Beyin();
  let nesil = 0;
  async function eksikleriTara() {
    const no = ++nesil;
    if (!motorAcik || coz || inceleniyor || kapali) return onizleme.sil();
    onizleme.dur();
    const l = dal(simdi);
    for (const d of l) {
      if (d === simdi || d.ev || d.canli || d.onizleme) continue;
      const s = new Konum(d.fen).sonuc();
      if (s) d.ev = sonPuan(s);
      else {
        const r = await onizleme.bak(d.fen, { dugum: 12000 });
        if (no !== nesil || !r) return;
        d.onizleme = r.yollar[0];
      }
      // Uzun PGN'lerde her konum için SVG'yi baştan kurma.
      if (performance.now() - sonCizim > 120) grafikCiz();
    }
    grafikCiz();
  }
  function grafikte(e) {
    const r = e.currentTarget.getBoundingClientRect(), l = dal(simdi);
    return l[Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (l.length - 1))];
  }
  $('#grafik').addEventListener('click', e => git(grafikte(e)));
  $('#grafik').addEventListener('pointermove', e => {
    const d = grafikte(e), ev = d.ev || d.canli || d.onizleme;
    e.currentTarget.title = (d.p ? no(d) + ' ' + d.san : T('Başlangıç', 'Start')) + (ev ? ' · ' + puanYaz(ev) : '');
  });

  /* ---------- hatalarını çöz ---------- */
  function hatalar() {
    const liste = rapor.benim, eski = t.onHamle, oncekiYon = t.yon;
    const kutu = document.createElement('div');
    let i = 0, zaman;
    coz = kutu;
    beyin.sil();
    onizleme.sil();
    grafikCiz();
    $('#cubuk').classList.add('kapali');
    kutu.className = 'coz-kutu';
    $('.panel', ana).classList.add('cozuyor');
    $('#rapor').after(kutu);
    t.cizimler = [];
    function cik() {
      clearTimeout(zaman);
      beyin.sil();
      coz = null;
      t.kapat?.();
      t.onHamle = eski;
      t.cevir(oncekiYon);
      kutu.remove();
      $('.panel', ana).classList.remove('cozuyor');
      git(simdi, { animasyon: false });
    }
    function yaz(yazi, oldu = false, bekle = false) {
      const ileri = i + 1 === liste.length ? T('Bitti', 'Done') : T('Sıradaki', 'Next');
      kutu.innerHTML = `<p role="status"><small>${i + 1}/${liste.length}</small> ${yazi}</p>
        <div>${oldu ? `<button type="button" class="btn small primary" data-c="ileri">${ileri}</button>`
          : `<button type="button" class="btn small" data-c="goster" ${bekle ? 'disabled' : ''}>${T('Göster', 'Show me')}</button>`}
        <button type="button" class="btn small ghost" data-c="cik">${T('Çık', 'Exit')}</button></div>`;
    }
    function konum() {
      const d = liste[i], renk = d.p.fen.split(' ')[1];
      t.kapat?.();
      t.cevir(renk);
      t.kur(d.p.fen, { son: d.p.u, animasyon: false });
      t.oklar([{ a: d.u.slice(0, 2), b: d.u.slice(2, 4), renk: 'kotu' }]);
      t.isaretle([]);
      t.izin = renk;
    }
    function sor() {
      konum();
      const d = liste[i], hamle = no(d) + ' ' + figur(d.san);
      yaz(T(`${hamle} oynandı. Daha iyisini bul.`, `${hamle} was played. Find something better.`));
      $('.tahta-satir', ana).scrollIntoView({ block: 'nearest' });
    }
    t.onHamle = async u => {
      const d = liste[i], o = d.p, k = new Konum(o.fen), siyah = k.sira;
      const m = k.uciOku(u), san = k.san(m);
      if (u === d.u) {
        t.geriKoy();
        t.birakildi = false;
        cal('yanlis');
        return yaz(T('Oyunda da bunu oynadın. Başka bir hamle dene.', 'That is what was played. Try another move.'));
      }
      k.yap(m);
      t.kur(k, { son: u, birak: t.birakildi });
      t.birakildi = false;
      t.izin = null;
      t.oklar([]);
      hamleSesi(san);
      let iyi = u === o.ev.en[0];
      if (!iyi) {
        const son = k.sonuc();
        let ev;
        if (son) ev = sonPuan(son);
        else {
          yaz(T('Bakıyorum…', 'Checking…'), false, true);
          const r = await beyin.bak(k.fen(), { dugum: DUGUM }).catch(() => null);
          if (coz !== kutu || kapali) return;
          if (!r) {
            konum();
            return yaz(T('Hamle değerlendirilemedi. Tekrar dene.', 'Could not check the move. Try again.'));
          }
          ev = r.yollar[0];
        }
        iyi = kayip(o.ev, ev, siyah).dusus < 5;
      }
      const kare = u.slice(2, 4);
      cal(iyi ? 'dogru' : 'yanlis');
      t.isaretle([[kare, iyi ? 'dogru' : 'yanlis']]);
      if (iyi) {
        t.patlat(kare, ['#63c05f', '#ffcf3d', '#fff']);
        yaz(T(`<b>${figur(san)}</b> daha iyi!`, `<b>${figur(san)}</b> is better!`), true);
      } else {
        yaz(T(`${figur(san)} yetmiyor. Bir daha dene.`, `${figur(san)} is not enough. Try again.`));
        zaman = setTimeout(() => { if (!kapali && coz === kutu) konum(); }, 900);
      }
    };
    kutu.addEventListener('click', e => {
      const c = e.target.closest('[data-c]')?.dataset.c;
      if (c === 'ileri') {
        if (++i < liste.length) sor();
        else cik();
      } else if (c === 'cik') cik();
      else if (c === 'goster') {
        clearTimeout(zaman);
        konum();
        const o = liste[i].p, h = o.ev.en[0], k = new Konum(o.fen);
        const san = figur(k.san(k.uciOku(h)));
        t.oklar([{ a: h.slice(0, 2), b: h.slice(2, 4), renk: 'iyi' }]);
        t.izin = null;
        yaz(T(`En iyi hamle <b>${san}</b>.`, `The best move is <b>${san}</b>.`), true);
      }
    });
    sor();
  }
  /* ---------- yorum ve dal düzenleme ---------- */
  let kirli = null;
  const kayipsiz = () => sor(T('Kaydetmeden çıkılsın mı?', 'Leave without saving?'), T('Yazdıkların silinecek.', 'Your edits will be lost.'), T('Çık', 'Leave'));
  function form(p, degisti) {
    kirli = degisti;
    const vazgec = async e => {
      if (e.type === 'click' && !e.target.closest('[data-kapat]')) {
        if (e.target !== p.d) return;
        const r = p.d.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!degisti() || await kayipsiz()) p.kapat();
    };
    p.d.addEventListener('cancel', vazgec);
    p.d.addEventListener('click', vazgec, true);
    p.soz.then(() => { if (kirli === degisti) kirli = null; });
  }
  function notDuzenle() {
    const d = simdi;
    const p = pencere(`<h2>${d.p ? no(d) + ' ' + d.san : T('İlk konum', 'Initial position')}</h2>
      ${d.p ? `<div class="nag">${NAG.slice(1).map((s, i) => `<button type="button" class="btn small" data-nag="${i + 1}" aria-pressed="${d.nag === i + 1}" title="${T(...ISARETLER[i + 1][2])}">${s}</button>`).join('')}</div>` : ''}
      <label>${T('Yorum', 'Comment')}<textarea class="genis" id="yorum" rows="4">${esc(d.yorum)}</textarea></label>
      <div class="dialog-actions"><button class="btn" data-kapat="">${T('Vazgeç', 'Cancel')}</button><button class="btn primary" id="notKaydet">${T('Kaydet', 'Save')}</button></div>`);
    const alan = $('#yorum', p.d);
    let nag = d.nag;
    form(p, () => nag !== d.nag || alan.value !== d.yorum);
    alan.focus();
    p.d.addEventListener('click', e => {
      const b = e.target.closest('[data-nag]');
      if (!b) return;
      nag = nag === +b.dataset.nag ? 0 : +b.dataset.nag;
      $$('[data-nag]', p.d).forEach(x => x.setAttribute('aria-pressed', +x.dataset.nag === nag));
    });
    $('#notKaydet', p.d).onclick = async () => {
      const yorum = alan.value.trim();
      if (d.yorum && !yorum && !await sor(T('Yorum silinsin mi?', 'Delete comment?'), d.yorum, T('Sil', 'Delete'), { tehlike: true })) return;
      if (kapali) return;
      d.yorum = yorum;
      d.nag = nag;
      p.kapat();
      ciz();
    };
  }
  async function dalSil() {
    const d = simdi;
    if (!d.p) return;
    const l = [d];
    for (const x of l) l.push(...x.c);
    const ad = no(d) + ' ' + d.san;
    if (!await sor(T('Dal silinsin mi?', 'Delete line?'), T(`${ad} ile başlayan dal, yorumlarıyla birlikte silinecek (${l.length} hamle).`, `Delete the line starting with ${ad}, including comments (${l.length} moves).`), T('Sil', 'Delete'), { tehlike: true }) || kapali) return;
    if (anaYol().includes(d)) raporSil();
    agacDegisti = true;
    agac.sil(d);
    git(d.p);
  }

  /* ---------- aç, paylaş ---------- */
  let okuyucu = null;
  function agacPgn() {
    const oyunBilgi = oyun ? oyunEtiket(oyun) : null;
    const b = oyunBilgi?.etiket || { Event: 'ChessNerd', Site: '?', Date: '????.??.??', Round: '-', White: beyaz || '?', Black: siyah || '?', ...etiket };
    return agac.pgn(b, orijinal() ? (oyunBilgi?.sonuc || sonuc || '*') : '*');
  }
  function acPencere() {
    const p = pencere(`<h2>${T('Oyun ya da konum aç', 'Open a game or position')}</h2><p class="muted">${T('PGN ya da FEN yapıştır. Lichess ve Chess.com oyunları da olur.', 'Paste a PGN or FEN. Games from Lichess and Chess.com work too.')}</p><textarea class="genis" id="pgnY" rows="8" spellcheck="false" aria-label="PGN / FEN"></textarea><p class="hata-yazi" id="pgnH" role="alert"></p><div class="dialog-actions"><label class="btn">${simge('image', 17)}${T('Dosya seç', 'Choose file')}<input type="file" accept=".pgn,.fen,.txt" id="pgnD" hidden></label><button type="button" class="btn primary" id="pgnA">${T('Aç', 'Open')}</button></div>`);
    const alan = $('#pgnY', p.d), hata = $('#pgnH', p.d), ac = $('#pgnA', p.d);
    form(p, () => !!alan.value);
    alan.focus();
    const sinir = T('En çok 200.000 karakterlik bir oyun açabilirsin.', 'Open one game of up to 200,000 characters.');
    $('#pgnD', p.d).onchange = async e => {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > 8e5) { hata.textContent = sinir; return; }
      if (alan.value && !await kayipsiz()) return;
      try { alan.value = await f.text(); } catch { hata.textContent = T('Dosya okunamadı.', 'Cannot read file.'); }
    };
    p.soz.then(() => { okuyucu?.terminate(); okuyucu = null; });
    ac.onclick = () => {
      const m = alan.value.trim();
      if (!m) return;
      if (m.length > 2e5) { hata.textContent = sinir; return; }
      ac.disabled = true;
      hata.textContent = '';
      okuyucu = new Worker(new URL('./analiz-oku.js' + new URL(import.meta.url).search, import.meta.url), { type: 'module' });
      const bitir = async ({ g, hamle }) => {
        okuyucu?.terminate();
        okuyucu = null;
        ac.disabled = false;
        if (!p.d.open || kapali || alan.value.trim() !== m) return;
        if (!g) {
          hata.textContent = hamle ? T(`${hamle} hamlesi oynanamıyor.`, `${hamle} is not legal.`) : T('PGN ya da FEN okunamadı.', 'Could not read PGN or FEN.');
          return;
        }
        const yeni = Agac.aktar(g), n = yeni.dugumler.size - 1, eski = agac.dugumler.size - 1;
        const ozet = (n ? `PGN · ${g.etiket.White || '?'} / ${g.etiket.Black || '?'}` : 'FEN · ' + g.fen);
        if (!await sor(T('Analize aktarılsın mı?', 'Import into analysis?'), ozet + T(`. Yeni ağaç (${n} hamle) mevcut analizin (${eski} hamle) yerini alacak.`, `. The new tree (${n} moves) will replace the current analysis (${eski} moves).`), T('Aktar', 'Import')) || kapali) return;
        raporSil();
        agac = yeni;
        kok = agac.kok;
        asilSon = anaYol().at(-1);
        sonuc = g.etiket.Result;
        oyun = null;
        etiket = g.etiket;
        beyaz = etiket.White || '';
        siyah = etiket.Black || '';
        ad = beyaz || siyah ? `${beyaz || '?'} – ${siyah || '?'}` : n ? T('İçe aktarılan oyun', 'Imported game') : T('Analiz tahtası', 'Analysis board');
        alt = [etiket.Event, etiket.Date, etiket.Result].filter(x => x && !/^\?/.test(x)).join(' · ');
        baslik(ad);
        p.kapat();
        git(kok);
      };
      okuyucu.onmessage = e => bitir(e.data);
      okuyucu.onerror = () => bitir({});
      okuyucu.postMessage(m);
    };
  }
  function verPencere() {
    const bag = analizBag(simdi.fen, [], t.yon), p = pencere(`<h2>${T('Paylaş', 'Share')}</h2><div class="ver"><button type="button" class="btn wide" data-v="bag">${simge('link', 18)}${T('Konum bağlantısını kopyala', 'Copy position link')}</button><button type="button" class="btn wide" data-v="pgn">${simge('copy', 18)}${T('PGN kopyala', 'Copy PGN')}</button><button type="button" class="btn wide" data-v="fen">${simge('grid', 18)}${T('Bu konumun FEN’i', 'FEN of this position')}</button><button type="button" class="btn wide" data-v="ind">${simge('down', 18)}${T('PGN dosyası indir', 'Download PGN file')}</button></div>`);
    p.d.addEventListener('click', e => { const v = e.target.closest('[data-v]')?.dataset.v; if (!v) return; if (v === 'ind') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([agacPgn()], { type: 'application/x-chess-pgn' })); a.download = 'chessnerd.pgn'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } else { p.kapat(); kopyala(v === 'bag' ? bag : v === 'fen' ? simdi.fen : agacPgn()); } });
  }

  const IS = {
    ilk: () => git(kok), once: () => simdi.p && git(simdi.p), sonraki: () => simdi.c[0] && git(simdi.c[0], { ses: true }), son: () => git(dal(simdi).at(-1)), cevir: () => { t.cevir(); $('#cubuk').classList.toggle('ters', t.yon === 'b'); },
    incele: () => { if (coz) return; if (anaYol().length < 2) return bildir(T('Önce birkaç hamle oyna ya da oyun aç', 'Play a few moves or open a game first')); incele(); }, ac: acPencere, ver: verPencere, kur: () => { location.hash = '#/' + konumKur(simdi.fen); }, hatalar: () => !coz && hatalar(),
    oynaBuradan: () => { const s = new Konum(simdi.fen).sonuc(); if (s) return bildir(T('Bu konumda oyun bitmiş', 'The game is already over here')); oyunBaslat({ fen: simdi.fen, renk: simdi.fen.split(' ')[1] }); },
    not: notDuzenle, sil: dalSil,
    ana: () => {
      if (anaYol().includes(simdi)) return;
      anaYap(simdi);
      raporSil();
      git(simdi, { animasyon: false });
    },
    ok: () => { okAcik = !okAcik; oklariCiz(); },
    tehdit: () => {
      if ($('[data-is=tehdit]', ana).disabled) return;
      tehdit = !tehdit;
      dusun();
    },
    durdur: () => { raporSil(); ciz(); dusun(); },
  };
  adet.onchange = dusun;
  ana.addEventListener('click', e => {
    const is = e.target.closest('[data-is]')?.dataset.is, n = e.target.closest('[data-n]')?.dataset.n, y = e.target.closest('[data-yol]')?.dataset.yol;
    if (coz) return;
    if (is) IS[is]?.();
    else if (n) git(agac.dugumler.get(+n));
    else if (y && !tehdit) oyna(y);
    else if (e.target.closest('#motorAc')) {
      motorAcik = !motorAcik;
      D.ayar.motor = motorAcik;
      sakla();
      dusun();
    }
  });
  function tus(e) {
    if (coz || t.kapat || e.defaultPrevented || e.target.closest?.('input, textarea, select, dialog, [contenteditable]') || $('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
    const is = { ArrowLeft: 'once', ArrowRight: 'sonraki', ArrowUp: 'ilk', ArrowDown: 'son', Home: 'ilk', End: 'son', f: 'cevir', t: 'tehdit', c: 'not', Delete: 'sil' }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (is && (!e.repeat || is === 'once' || is === 'sonraki')) {
      e.preventDefault();
      IS[is]();
    }
  }
  function cikarken(e) {
    if (kirli?.()) { e.preventDefault(); e.returnValue = true; }
  }
  async function geri(e) {
    if (!kirli?.()) return;
    e.stopImmediatePropagation();
    history.replaceState(history.state, '', e.oldURL);
    if (await kayipsiz() && !kapali) {
      kirli = null;
      location.hash = new URL(e.newURL).hash;
    }
  }
  function geriDon(e) {
    if (e.persisted && !kapali && !coz) {
      $('#rapor .incele-sure')?.remove();
      if ($('#pgnA')) $('#pgnA').disabled = false;
      dusun();
    }
  }
  function dur() {
    beyin.sil();
    onizleme.sil();
    okuyucu?.terminate();
    incelemeDurdur();
  }
  document.addEventListener('keydown', tus);
  addEventListener('beforeunload', cikarken);
  addEventListener('hashchange', geri, true);
  addEventListener('pagehide', dur);
  addEventListener('pageshow', geriDon);
  const l = anaYol();
  const tam = oyun?.sonuc || sorgu.get('incele') === '1';
  if (tam && l.length > 1) incele(true);
  else {
    git(oyun || yol[0] === 'unlu' ? kok : asilSon, { animasyon: false });
    if (tam) $('#rapor').textContent = T('İncelenecek hamle yok.', 'No moves to review.');
  }
  return () => {
    kapali = true;
    document.removeEventListener('keydown', tus);
    removeEventListener('beforeunload', cikarken);
    removeEventListener('hashchange', geri, true);
    removeEventListener('pagehide', dur);
    removeEventListener('pageshow', geriDon);
    dur();
    t.sil();
  };
}
