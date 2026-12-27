// Analiz tahtası: hamle ağacı, motorun önerdiği yollar, bilgisayar incelemesi, hatalarını çözme.
import { Konum, uci, pgnOku, BASLANGIC } from './satranc.js?v=18';
import { Tahta } from './tahta.js?v=18';
import { D, sakla, oyunBul } from './kayit.js?v=18';
import { T, figur } from './dil.js?v=18';
import { $, $$, esc, simge, nerdy, canlandir, bildir, pencere, kopyala } from './parca.js?v=18';
import { Beyin, kazanma, isabet, puanYaz } from './beyin.js?v=18';
import { acilisAdi, acilisListesi } from './acilislar.js?v=18';
import { oyunPgn, analizBag, analizYolu, hamleAyir, konumKur } from './baglanti.js?v=18';
import { rakipAdi } from './rakipler.js?v=18';
import { sonucYazi } from './ekran.js?v=18';
import { oyunBaslat } from './baslat.js?v=18';
import { UNLU } from './unlu.js?v=18';
import { hamleSesi, cal } from './ses.js?v=18';
import { basar } from './basarim.js?v=18';
import { kayittanOyun, satrancGecmisi } from './gecmis.js?v=18';

const NOT = [[19, '??', 'kotu', ['Büyük hata', 'Blunder']], [11, '?', 'hata', ['Hata', 'Mistake']], [6, '?!', 'zayif', ['Zayıf hamle', 'Inaccuracy']]];

export default async function (ana, { yol, sorgu, baslik }) {
  let kapali = false, say = 0, oyun = null, bas = BASLANGIC, yon = sorgu.get('yon') === 'b' ? 'b' : 'w', hamleler = [], ad = T('Analiz tahtası', 'Analysis board'), alt = '', beyaz = '', siyah = '';
  if (yol[0] === 'oyun') {
    oyun = oyunBul(yol[1]);
    if (!oyun) {
      const satir = (await satrancGecmisi()).find(k => k.ayrinti?.id === yol[1]);
      if (!ana.isConnected) return;
      if (satir) oyun = kayittanOyun(satir);
    }
    if (oyun) {
      bas = oyun.bas || BASLANGIC; hamleler = oyun.hamleler || []; yon = oyun.ben || 'w';
      const r = oyun.tur === 'bot' ? rakipAdi(oyun.seviye) : oyun.ad || T('Siyah', 'Black');
      const b = oyun.ben ? D.ad || T('Sen', 'You') : T('Beyaz', 'White');
      [beyaz, siyah] = oyun.ben === 'b' ? [r, b] : [b, r]; ad = `${beyaz} – ${siyah}`;
      alt = oyun.sonuc ? sonucYazi(oyun.sonuc, oyun.ben).filter(Boolean).join('. ') : T('Sürüyor', 'In progress');
    } else bildir(T('Bu oyun bu tarayıcıda yok', 'This game is not in this browser'));
  }
  else if (yol[0] === 'unlu' && UNLU[yol[1]]) { const u = UNLU[yol[1]], k = new Konum(); hamleler = u.h.split(' ').map(s => { const m = k.sanOku(s); k.yap(m); return uci(m); }); ad = T(...u.ad);[beyaz, siyah] = T(u.kim, u.en || u.kim); alt = `${beyaz} – ${siyah}, ${T(u.yer, u.yerEn || u.yer)}`; yon = u.yon || 'w'; }
  else if (yol[0] === 'acilis') { const a = acilisListesi()[+yol[1]]; if (a) { const k = new Konum(); hamleler = a.hamleler.map(s => { const m = k.sanOku(s); k.yap(m); return uci(m); }); ad = T(a.ad, a.en); } }
  else { if (sorgu.get('fen')) { try { new Konum(sorgu.get('fen')); bas = sorgu.get('fen'); } catch { bildir(T('Bu konum geçerli değil', 'That position is not valid')); } } hamleler = hamleAyir(sorgu.get('h')); }
  baslik(ad);

  /* ---------- ağaç ---------- */
  const dugumler = new Map(); let kok, simdi;
  const yeniDugum = (fen, u, san, p) => { const d = { id: ++say, fen, u, san, p, c: [], yorum: '', isaret: null, ev: null }; dugumler.set(d.id, d); return d; };
  function ekle(p, u) { const var_ = p.c.find(x => x.u === u); if (var_) return var_; const k = new Konum(p.fen), m = k.uciOku(u); if (!m) return null; const san = k.san(m); k.yap(m); const d = yeniDugum(k.fen(), uci(m), san, p); p.c.push(d); return d; }
  function kurAgac(fen, liste) { dugumler.clear(); kok = simdi = yeniDugum(fen, null, '', null); let d = kok; for (const u of liste) { const y = ekle(d, u); if (!y) break; d = y; } return d; }
  const anaYol = () => { const l = [kok]; let d = kok; while (d.c[0]) l.push(d = d.c[0]); return l; };

  ana.innerHTML = `<div class="analiz"><div class="orta"><div class="tahta-satir"><div class="puan-cubuk" id="cubuk" aria-hidden="true"><i></i><b></b></div><div class="tahta-yer"></div></div><div class="grafik" id="grafik" hidden></div></div>
    <section class="panel card"><div class="an-bas"><div><h1 id="aAd"></h1><p class="muted small" id="aAlt"></p></div></div>
      <div class="motor-satir"><button type="button" class="switch" role="switch" id="motorAc" aria-checked="true" aria-label="${T('Motor', 'Engine')}"></button><b id="mPuan">–</b><span class="muted small" id="mBilgi">${T('Motor', 'Engine')}</span></div><ol class="yollar" id="yollar"></ol>
      <div id="rapor"></div><p class="acilis" id="aAcilis"></p>
      <div class="agac" id="agac" tabindex="0" aria-label="${T('Hamleler', 'Moves')}"></div>
      <div class="gezin">${[['ilk', 'İlk konum', 'First position'], ['once', 'Önceki', 'Previous'], ['sonraki', 'Sonraki', 'Next'], ['son', 'Son konum', 'Last position'], ['cevir', 'Tahtayı çevir (F)', 'Flip the board (F)']].map(([g, tr, en]) => `<button type="button" class="icon-btn" data-is="${g}" title="${T(tr, en)}" aria-label="${T(tr, en)}">${simge(g, 22)}</button>`).join('')}</div>
      <div class="eylem-dugme an-dugme">${[['incele', 'chart', 'Bilgisayar incelemesi', 'Computer review', 'primary'], ['oynaBuradan', 'at', 'Buradan oyna', 'Play from here', ''], ['kur', 'pen', 'Konumu düzenle', 'Edit position', ''], ['ac', 'enter', 'PGN / FEN aç', 'Open PGN / FEN', ''], ['ver', 'paylas', 'Paylaş', 'Share', '']].map(([is, i, tr, en, s]) => `<button type="button" class="btn small ${s}" data-is="${is}">${simge(i, 17)}<span>${T(tr, en)}</span></button>`).join('')}</div>
    </section></div>`;
  const t = new Tahta($('.tahta-yer', ana), { yon, onHamle: u => { const d = ekle(simdi, u); if (d) git(d, { ses: true }); }, onsoz: false });
  let motorAcik = D.ayar.motor !== false, beyin = new Beyin(), coz = null;

  function git(d, { ses = false, animasyon = true } = {}) {
    simdi = d; if (ses && d.san) hamleSesi(d.san); const birak = t.birakildi; t.birakildi = false;
    t.kur(d.fen, { son: d.u, animasyon, birak }); t.izin = coz ? null : 'iki'; t.oklar([]); t.isaretle(d.isaret ? [[d.u.slice(2, 4), d.isaret[2]]] : []); ciz(); dusun();
  }
  function ciz() {
    $('#aAd').textContent = ad; $('#aAlt').textContent = alt;
    const no = f => { const p = f.split(' '); return p[1] === 'w' ? `${p[5]}.` : `${p[5]}…`; };
    const dugme = (d, yaz) => `<span class="hn">${yaz || d.p.fen.split(' ')[1] === 'w' ? no(d.p.fen) : ''}</span><button type="button" data-n="${d.id}" class="${d === simdi ? 'simdi ' : ''}${d.isaret ? d.isaret[2] : ''}"${d.isaret ? ` title="${T(...d.isaret[3])}"` : ''}>${figur(esc(d.san))}${d.isaret ? `<sup>${d.isaret[1]}</sup>` : ''}</button>${d.yorum ? `<q>${esc(d.yorum)}</q>` : ''}`;
    const yaz = (d, ilk) => { let o = '', y = ilk; for (; d.c.length; d = d.c[0]) { o += dugme(d.c[0], y); y = !!d.c[0].yorum; for (const v of d.c.slice(1)) { o += `<span class="varyant">(${dugme(v, true)}${yaz(v, !!v.yorum)})</span>`; y = true; } } return o; };
    $('#agac').innerHTML = yaz(kok, true) || `<p class="bos-liste">${T('Taşları oynat, hamleler burada birikir. Geri gidip başka hamle oynarsan ayrı bir yol açılır.', 'Move the pieces and the moves collect here. Step back and play something else to open a side line.')}</p>`;
    const b = $('#agac .simdi'); if (b) { const y = $('#agac'); y.scrollTo({ top: b.offsetTop - y.clientHeight / 2 }); }
    let a = null; for (let d = simdi; d && !a; d = d.p) a = acilisAdi(d.fen); $('#aAcilis').textContent = a ? T(...a) : '';
    $$('[data-is=ilk],[data-is=once]', ana).forEach(x => { x.disabled = !simdi.p; }); $$('[data-is=sonraki],[data-is=son]', ana).forEach(x => { x.disabled = !simdi.c.length; });
    grafikCiz();
  }

  /* ---------- motor ---------- */
  const cubuk = y => { const v = kazanma(y), c = $('#cubuk'); c.firstChild.style.transform = `scaleY(${v / 100})`; c.lastChild.textContent = puanYaz(y).replace(/^[+-]/, ''); c.classList.toggle('ters', t.yon === 'b'); c.dataset.iyi = v >= 50 ? 'w' : 'b'; };
  async function dusun() {
    const d = simdi, k = new Konum(d.fen), s = k.sonuc(); $('#motorAc').setAttribute('aria-checked', motorAcik); $('#yollar').hidden = !motorAcik; $('#cubuk').classList.toggle('kapali', !motorAcik);
    if (s && s.tur !== 'tekrar') { beyin.dur(); const y = { puan: 0, mat: null }; if (s.kazanan !== null) y.puan = s.kazanan ? -3000 : 3000; cubuk(y); $('#mPuan').textContent = s.kazanan === null ? '½' : s.kazanan ? '0-1' : '1-0'; $('#mBilgi').textContent = sonucYazi(s, null)[1]; $('#yollar').innerHTML = ''; return; }
    if (!motorAcik || coz) { beyin.dur(); $('#mPuan').textContent = '–'; $('#mBilgi').textContent = T('Motor kapalı', 'Engine off'); return; }
    if (d.ev) cubuk(d.ev);
    beyin.bak(d.fen, { sure: 4000, coklu: 3 }, y => {
      if (kapali || simdi !== d || !y.yollar.length) return; const y0 = y.yollar[0]; d.ev = { puan: y0.puan, mat: y0.mat }; cubuk(y0); $('#mPuan').textContent = puanYaz(y0); $('#mBilgi').textContent = T(`Derinlik ${y.derinlik}`, `Depth ${y.derinlik}`);
      $('#yollar').innerHTML = y.yollar.map(z => { const kk = new Konum(d.fen), o = []; for (const u of z.pv.slice(0, 10)) { const m = kk.uciOku(u); if (!m) break; o.push((kk.sira === 0 ? kk.tam + '. ' : o.length ? '' : kk.tam + '… ') + figur(kk.san(m))); kk.yap(m); } return `<li><button type="button" data-yol="${z.pv[0]}"><b class="${z.puan >= 0 ? 'w' : 'b'}">${puanYaz(z)}</b><span>${o.join(' ')}</span></button></li>`; }).join('');
      if (!t.secili) t.oklar(y.yollar.slice(0, 3).map((z, i) => ({ a: z.pv[0].slice(0, 2), b: z.pv[0].slice(2, 4), renk: i ? 'iyi2' : 'iyi', kalin: i ? .6 : 1 })).reverse());
    }).catch(() => { $('#mBilgi').textContent = T('Motor açılamadı', 'The engine could not start'); });
  }

  /* ---------- bilgisayar incelemesi ---------- */
  let inceleniyor = false, rapor = null;
  async function incele() {
    const l = anaYol(); if (l.length < 2 || inceleniyor) return; inceleniyor = true; beyin.dur(); const y = $('#rapor'), n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)), isciler = Array.from({ length: n }, () => new Beyin()); let sira = 0, bitti = 0; iptal = () => isciler.forEach(b => b.sil());
    y.innerHTML = `<div class="incele-sure">${nerdy('read')}<div><b>${T('Nerdy oyununu inceliyor', 'Nerdy is reviewing the game')}</b><div class="cizgi"><i></i></div></div></div>`; canlandir(y);
    await Promise.all(isciler.map(async b => { while (sira < l.length && !kapali) { const d = l[sira++], s = new Konum(d.fen).sonuc(); if (s && s.tur !== 'tekrar') d.ev = { puan: s.kazanan === null ? 0 : s.kazanan ? -10000 : 10000, mat: null, en: null, bitis: true }; else { const r = await b.bak(d.fen, { dugum: 220000 }); if (!r || kapali) return; d.ev = { puan: r.yollar[0].puan, mat: r.yollar[0].mat, en: r.yollar[0].pv }; } bitti++; const c = $('.cizgi i', y); if (c) c.style.transform = `scaleX(${bitti / l.length})`; } }));
    isciler.forEach(b => b.sil()); inceleniyor = false; iptal = null; if (kapali) return;
    if (oyun) { oyun.ev = l.map(d => [d.ev.puan, d.ev.mat, d.ev.en ? d.ev.en.slice(0, 6) : null]); sakla(); }
    raporla(); dusun();
  }
  let iptal = null;
  function raporla() {
    const l = anaYol(), say2 = [[0, 0, 0], [0, 0, 0]], dog = [[], []]; rapor = { hata: [] };
    for (let i = 1; i < l.length; i++) { const d = l[i], o = l[i - 1]; if (!d.ev || !o.ev) return; const r = o.fen.split(' ')[1] === 'w' ? 0 : 1, c = v => (r ? 100 - v : v), a = c(kazanma(o.ev)), b = c(kazanma(d.ev)), dus = a - b; d.isaret = null; dog[r].push(o.ev.en?.[0] === d.u ? 100 : isabet(a, b)); if (o.ev.en?.[0] === d.u) continue; const j = NOT.findIndex(x => dus >= x[0]); if (j >= 0) { d.isaret = NOT[j]; say2[r][j]++; rapor.hata.push(d); if (!d.yorum && o.ev.en) { const k = new Konum(o.fen); d.yorum = T('En iyisi ', 'Best was ') + k.san(k.uciOku(o.ev.en[0])); } } }
    const ort = x => { if (!x.length) return 100; const m = x.reduce((a, b) => a + b, 0) / x.length, h = x.length / x.reduce((a, b) => a + 1 / Math.max(b, 4), 0); return (m + h) / 2; };
    rapor.isabet = dog.map(ort); if (oyun) { oyun.isabet = rapor.isabet.map(Math.round); sakla(); const ben = oyun.ben ? rapor.isabet[oyun.ben === 'w' ? 0 : 1] : 0; if (ben >= 90 && l.length >= 30) basar('isabet90'); }
    const kisi = r => `<div class="ra-kisi"><span class="renk-${r ? 'b' : 'w'}"></span><b>${esc((r ? siyah : beyaz) || T(...(r ? ['Siyah', 'Black'] : ['Beyaz', 'White'])))}</b><strong>%${Math.round(rapor.isabet[r])}</strong><small>${T('isabet', 'accuracy')}</small><ul>${[2, 1, 0].map(j => `<li class="${NOT[j][2]}"><b>${say2[r][j]}</b> ${T(...NOT[j][3])}</li>`).join('')}</ul></div>`;
    const benR = oyun?.ben ? (oyun.ben === 'w' ? 0 : 1) : -1, benim = rapor.hata.filter(d => benR < 0 || (d.p.fen.split(' ')[1] === 'w' ? 0 : 1) === benR);
    $('#rapor').innerHTML = `<div class="rapor">${kisi(0)}${kisi(1)}</div>${benim.length ? `<button type="button" class="btn small hata-coz" data-is="hatalar">${simge('hedef', 17)}${benR < 0 ? T(`Hataları çöz (${benim.length})`, `Solve the mistakes (${benim.length})`) : T(`Hatalarından öğren (${benim.length})`, `Learn from your mistakes (${benim.length})`)}</button>` : `<p class="muted small">${T('Hata bulunmadı. Tertemiz!', 'No mistakes found. Spotless!')}</p>`}`; rapor.benim = benim; ciz();
  }
  function grafikCiz() {
    const g = $('#grafik'), l = anaYol(); if (l.length < 3 || l.some(d => !d.ev) || !rapor) { g.hidden = true; return; } g.hidden = false;
    const X = i => i / (l.length - 1) * 100, Y = d => 40 - kazanma(d.ev) * .4, p = l.map((d, i) => `${X(i).toFixed(2)} ${Y(d).toFixed(2)}`), s = l.indexOf(simdi);
    g.innerHTML = `<svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="${T('Üstünlük grafiği: yukarısı beyaz', 'Advantage graph: up is White')}"><path class="gr-alan" d="M0 40L${p.join('L')}L100 40Z"/><path class="gr-orta" d="M0 20H100"/><path class="gr-cizgi" d="M${p.join('L')}"/>${s >= 0 ? `<path class="gr-simdi" d="M${X(s)} 0V40"/>` : ''}</svg>${l.map((d, i) => (d.isaret && d.isaret[2] !== 'zayif' ? `<i class="${d.isaret[2]}" style="left:${X(i)}%;top:${Y(d) / .4}%"></i>` : '')).join('')}`;
  }
  $('#grafik').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(), l = anaYol(); git(l[Math.round((e.clientX - r.left) / r.width * (l.length - 1))]); });

  /* ---------- hatalarını çöz ---------- */
  function hatalar() {
    const l = rapor.benim; let i = -1; const eski = t.onHamle; coz = true; beyin.dur(); const kutu = document.createElement('div'); kutu.className = 'coz-kutu'; $('.panel', ana).classList.add('cozuyor'); $('#rapor').after(kutu);
    const cik = () => { coz = null; t.onHamle = eski; kutu.remove(); $('.panel', ana).classList.remove('cozuyor'); if (!kapali) git(simdi); }; cozCik = cik;
    const ileri = () => { i++; if (i >= l.length) { kutu.innerHTML = `${nerdy('cheer')}<p><b>${T('Hepsini gözden geçirdin!', 'You have been through them all!')}</b></p><button type="button" class="btn small primary" data-c="cik">${T('Bitti', 'Done')}</button>`; canlandir(kutu); return; } const d = l[i]; t.cevir(d.p.fen.split(' ')[1]); simdi = d.p; t.kur(d.p.fen, { son: d.p.u }); t.oklar([{ a: d.u.slice(0, 2), b: d.u.slice(2, 4), renk: 'kotu' }]); t.isaretle([]); t.izin = d.p.fen.split(' ')[1]; yaz(T(`${figur(d.san)} oynandı. Daha iyisini bul.`, `${figur(d.san)} was played. Find something better.`), false); };
    const yaz = (y, oldu) => { kutu.innerHTML = `<p><small>${i + 1}/${l.length}</small> ${y}</p><div>${oldu ? `<button type="button" class="btn small primary" data-c="ileri">${T('Sıradaki', 'Next')}</button>` : `<button type="button" class="btn small" data-c="goster">${T('Göster', 'Show me')}</button>`}<button type="button" class="btn small ghost" data-c="cik">${T('Çık', 'Exit')}</button></div>`; };
    t.onHamle = async u => {
      const d = l[i], o = d.p, w = o.fen.split(' ')[1] === 'w', k = new Konum(o.fen), m = k.uciOku(u), san = k.san(m); if (u === d.u) { t.geriKoy(); cal('yanlis'); return yaz(T('Bu, oyunda oynanan hamle. Başka bir şey dene.', 'That is what was played. Try something else.')); }
      k.yap(m); t.kur(k, { son: u, birak: t.birakildi }); t.birakildi = false; t.izin = null; t.oklar([]); hamleSesi(san); const s = k.sonuc(); let iyi = u === o.ev.en?.[0] || s?.tur === 'mat';
      if (!iyi) { yaz(T('Bakıyorum…', 'Checking…')); const r = await beyin.bak(k.fen(), { dugum: 220000 }); if (!r || !coz) return; const c = v => (w ? v : 100 - v); iyi = c(kazanma(o.ev)) - c(kazanma(r.yollar[0])) < 5; }
      if (iyi) { cal('dogru'); t.isaretle([[u.slice(2, 4), 'dogru']]); t.patlat(u.slice(2, 4), ['#63c05f', '#ffcf3d', '#fff']); yaz(T(`<b>${figur(san)}</b> çok daha iyi!`, `<b>${figur(san)}</b> is much better!`), true); } else { cal('yanlis'); t.isaretle([[u.slice(2, 4), 'yanlis']]); yaz(T(`${figur(san)} de yetmiyor, bir daha dene.`, `${figur(san)} is not enough either. Try again.`)); setTimeout(() => { if (coz && l[i] === d) { t.kur(o.fen, { son: o.u }); t.izin = w ? 'w' : 'b'; } }, 900); }
    };
    kutu.addEventListener('click', e => { const c = e.target.closest('[data-c]')?.dataset.c; if (c === 'ileri') ileri(); else if (c === 'cik') cik(); else if (c === 'goster') { const o = l[i].p, h = o.ev.en[0], k = new Konum(o.fen); t.oklar([{ a: h.slice(0, 2), b: h.slice(2, 4), renk: 'iyi' }]); t.izin = null; yaz(T(`En iyisi <b>${figur(k.san(k.uciOku(h)))}</b> idi.`, `<b>${figur(k.san(k.uciOku(h)))}</b> was best.`), true); } });
    ileri();
  }
  let cozCik = null;

  /* ---------- aç, paylaş ---------- */
  const agacPgn = () => { const l = anaYol().slice(1); return oyunPgn({ ...(oyun || { tur: 'ikili', ben: null, sure: '', zaman: Date.now(), sonuc: null }), bas: kok.fen, hamleler: l.map(d => d.u) }); };
  function acPencere() {
    const p = pencere(`<h2>${T('Oyun ya da konum aç', 'Open a game or position')}</h2><p class="muted">${T('PGN ya da FEN yapıştır. Lichess ve Chess.com oyunları da olur.', 'Paste a PGN or FEN. Games from Lichess and Chess.com work too.')}</p><textarea class="genis" id="pgnY" rows="8" spellcheck="false" aria-label="PGN / FEN"></textarea><p class="hata-yazi" id="pgnH" role="alert"></p><div class="dialog-actions"><label class="btn">${simge('image', 17)}${T('Dosya seç', 'Choose file')}<input type="file" accept=".pgn,.txt" id="pgnD" hidden></label><button type="button" class="btn primary" id="pgnA">${T('Aç', 'Open')}</button></div>`);
    $('#pgnD', p.d).addEventListener('change', async e => { const f = e.target.files[0]; if (f) $('#pgnY', p.d).value = (await f.text()).slice(0, 2e5); });
    $('#pgnA', p.d).addEventListener('click', () => {
      const m = $('#pgnY', p.d).value.trim(); if (!m) return;
      try {
        if (/^[pnbrqkPNBRQK1-8/]+\s+[wb]/.test(m)) { new Konum(m); p.kapat(); location.hash = '#/' + analizYolu(m); return; }
        const g = pgnOku(m.split(/\n\s*\n(?=\[Event )/)[0]); if (!g.yol.length) throw new Error('bos');
        kurAgac(g.fen, []); const yurut = (d, yol2) => { for (const h of yol2) { const y = ekle(d, h.uci); y.yorum = h.yorum || y.yorum; for (const v of h.varyant) yurut(d, v); d = y; } }; yurut(kok, g.yol);
        oyun = null; rapor = null; $('#rapor').innerHTML = ''; beyaz = g.etiket.White || ''; siyah = g.etiket.Black || ''; ad = beyaz || siyah ? `${beyaz || '?'} – ${siyah || '?'}` : T('Yapıştırılan oyun', 'Pasted game'); alt = [g.etiket.Event, g.etiket.Date, g.etiket.Result].filter(x => x && !/^\?/.test(x)).join(' · '); p.kapat(); git(kok);
      } catch (x) { $('#pgnH', p.d).textContent = x.hamle ? T(`Okunamadı: ${x.hamle} hamlesi oynanamıyor.`, `Could not read it: ${x.hamle} is not a legal move.`) : T('Bu yazı bir PGN ya da FEN’e benzemiyor.', 'This does not look like a PGN or FEN.'); }
    });
  }
  function verPencere() {
    const bag = analizBag(kok.fen === BASLANGIC ? '' : kok.fen, anaYol().slice(1).map(d => d.u), t.yon), p = pencere(`<h2>${T('Paylaş', 'Share')}</h2><div class="ver"><button type="button" class="btn wide" data-v="bag">${simge('link', 18)}${T('Bağlantıyı kopyala', 'Copy link')}</button><button type="button" class="btn wide" data-v="pgn">${simge('copy', 18)}${T('PGN kopyala', 'Copy PGN')}</button><button type="button" class="btn wide" data-v="fen">${simge('grid', 18)}${T('Bu konumun FEN’i', 'FEN of this position')}</button><button type="button" class="btn wide" data-v="ind">${simge('down', 18)}${T('PGN dosyası indir', 'Download PGN file')}</button></div>`);
    p.d.addEventListener('click', e => { const v = e.target.closest('[data-v]')?.dataset.v; if (!v) return; if (v === 'ind') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([agacPgn()], { type: 'application/x-chess-pgn' })); a.download = 'chessnerd.pgn'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } else { p.kapat(); kopyala(v === 'bag' ? bag : v === 'fen' ? simdi.fen : agacPgn()); } });
  }

  const IS = {
    ilk: () => git(kok), once: () => simdi.p && git(simdi.p), sonraki: () => simdi.c[0] && git(simdi.c[0], { ses: true }), son: () => git(anaYolSonu(simdi)), cevir: () => { t.cevir(); $('#cubuk').classList.toggle('ters', t.yon === 'b'); },
    incele: () => { if (coz) return; if (anaYol().length < 2) return bildir(T('Önce birkaç hamle oyna ya da oyun aç', 'Play a few moves or open a game first')); incele(); }, ac: acPencere, ver: verPencere, kur: () => { location.hash = '#/' + konumKur(simdi.fen); }, hatalar: () => !coz && hatalar(),
    oynaBuradan: () => { const s = new Konum(simdi.fen).sonuc(); if (s) return bildir(T('Bu konumda oyun bitmiş', 'The game is already over here')); oyunBaslat({ fen: simdi.fen, renk: simdi.fen.split(' ')[1] }); },
  };
  const anaYolSonu = d => { while (d.c[0]) d = d.c[0]; return d; };
  ana.addEventListener('click', e => {
    const is = e.target.closest('[data-is]')?.dataset.is, n = e.target.closest('[data-n]')?.dataset.n, y = e.target.closest('[data-yol]')?.dataset.yol; if (coz && (n || y || ['ilk', 'once', 'sonraki', 'son'].includes(is))) return;
    if (is) IS[is]?.(); else if (n) git(dugumler.get(+n)); else if (y) { const d = ekle(simdi, y); if (d) git(d, { ses: true }); } else if (e.target.closest('#motorAc')) { motorAcik = !motorAcik; D.ayar.motor = motorAcik; sakla(); t.oklar([]); dusun(); }
  });
  const tus = e => { if (coz || e.target.closest?.('input, textarea, select, dialog, .tahta') || e.ctrlKey || e.metaKey || e.altKey) return; const is = { ArrowLeft: 'once', ArrowRight: 'sonraki', ArrowUp: 'ilk', ArrowDown: 'son', Home: 'ilk', End: 'son', f: 'cevir', F: 'cevir' }[e.key]; if (is) { e.preventDefault(); IS[is](); } }; document.addEventListener('keydown', tus);

  const son = kurAgac(bas, hamleler);
  if (oyun?.ev?.length === anaYol().length) { anaYol().forEach((d, i) => { d.ev = { puan: oyun.ev[i][0], mat: oyun.ev[i][1], en: oyun.ev[i][2] }; }); git(kok, { animasyon: false }); raporla(); } else { git(oyun || yol[0] === 'unlu' ? kok : son, { animasyon: false }); if (sorgu.get('incele') && oyun) incele(); }
  return () => { kapali = true; document.removeEventListener('keydown', tus); iptal?.(); cozCik = null; beyin.sil(); t.sil(); };
}
