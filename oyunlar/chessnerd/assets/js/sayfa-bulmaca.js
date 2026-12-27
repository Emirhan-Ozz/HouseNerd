// Bulmacalar: sınırsız (puanlı), günün bulmacası, Fırtına ve Seri.
import { D, sakla, gunNo, gunTarihi, gunlukSeri, yarina, kapanista } from './kayit.js?v=24';
import { T, dil } from './dil.js?v=24';
import { $, simge, nerdy, canlandir, paylas, konfeti, saatYaz, sec, adresi, pencere } from './parca.js?v=24';
import { Cozucu, KONU, konuAdi } from './cozucu.js?v=24';
import { BULMACALAR } from './bulmacalar.js?v=24';
import { gunluk } from './gunluk.js?v=24';
import { cal } from './ses.js?v=24';
import { basar } from './basarim.js?v=24';
import { analizYolu } from './baglanti.js?v=24';
import { miniTahta } from './tahta.js?v=24';

const dkSn = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
const S = D.bulmaca, sirada = c => (c.ben === 'w' ? T('Beyaz oynar', 'White to move') : T('Siyah oynar', 'Black to move'));
const cozSay = () => { S.cozulen++; if (S.cozulen >= 100) basar('yuz'); sakla(); };
const cerceve = (ana, yan, sinif = '') => { ana.innerHTML = `<div class="bulmaca ${sinif}" data-suruyor><div class="orta"><div class="tahta-yer"></div></div><section class="panel card">${yan}</section></div>`; canlandir(ana); };

export default function (ana, { yol, baslik }) {
  if (yol[0] === 'gunluk') return gunlukSayfa(ana, baslik);
  if (yol[0] === 'firtina') return firtina(ana, baslik);
  if (yol[0] === 'seri') return seri(ana, baslik);
  if (yol[0] === 'konular') return konular(ana, baslik);
  return sinirsiz(ana, baslik, yol[0] === 'konu' ? yol[1] : null, yol[0] === 'no' ? BULMACALAR.find(b => b.no === +yol[1]) : null, yol[0] === 'hatali');
}
const sekmeler = s => `<nav class="tabs" aria-label="${T('Bulmaca türleri', 'Puzzle modes')}">${[['', 'Sınırsız', 'Unlimited'], ['gunluk', 'Günlük', 'Daily'], ['firtina', 'Fırtına', 'Storm'], ['seri', 'Seri', 'Streak'], ['konular', 'Konular', 'Themes']].map(([y, tr, en]) => `<a href="#/bulmaca${y ? '/' + y : ''}"${y === s ? ' class="active" aria-current="page"' : ''}>${T(tr, en)}</a>`).join('')}</nav>`;

/* ---------- sınırsız ---------- */

function siradaki(konu, hatali) {
  const son = new Set(S.gorulen.slice(-Math.min(400, BULMACALAR.length * .7)));
  let l = hatali ? S.hatali.map(n => BULMACALAR.find(b => b.no === n)).filter(Boolean) : BULMACALAR.filter(b => !konu || b.konular.includes(konu)); if (hatali) return l[0];
  const taze = l.filter(b => !son.has(b.no)); if (taze.length) l = taze;
  for (const ar of [90, 180, 350, 9999]) { const y = l.filter(b => Math.abs(b.puan - S.puan) <= ar); if (y.length > 4 || ar === 9999) return sec(y.length ? y : l); }
}
function sinirsiz(ana, baslik, konu, tek, hatali) {
  if (konu && !KONU[konu]) konu = null;
  baslik(konu ? konuAdi(konu) : T('Bulmacalar', 'Puzzles'));
  cerceve(ana, `${sekmeler(konu ? 'konular' : '')}<div class="bul-ust">${nerdy('think')}<div><h2 id="bBas"></h2><p id="bAlt" class="muted"></p></div></div><div class="puan-satir"><span>${T('Puanın', 'Your rating')}</span><b id="bPuan"></b><i id="bFark"></i></div><div class="son-on" id="bSon" aria-label="${T('Son bulmacaların', 'Your last puzzles')}"></div><div class="bul-konu" id="bKonu"></div><div class="eylem-dugme" id="bEylem"></div>`);
  let b = null, yanildi = false, bitti = false; const sonuclar = [], n = $('.bul-ust .nerdy', ana);
  const c = new Cozucu($('.tahta-yer', ana), { yanlis: () => { if (!yanildi) { yanildi = true; say(false); } $('#bBas').textContent = T('O değil, bir daha dene', 'Not that one, try again'); $('#bAlt').textContent = T('Yeniden deneyebilir ya da çözüme bakabilirsin.', 'Try again or look at the solution.'); WN.nerdyReact(n, 'no', 1400); dugme(); }, dogru: () => { $('#bBas').textContent = T('Doğru, devam et!', 'Correct, keep going!'); WN.nerdyReact(n, 'hop', 900); }, bitti: () => { if (!yanildi) say(true); else cozumBitti(); son(true); } });
  const cozumBitti = () => { S.hatali = S.hatali.filter(x => x !== b.no); sakla(); };
  function say(dogru) {
    if (!tek && !hatali) { const E = 1 / (1 + 10 ** ((b.puan - S.puan) / 400)), K = Math.max(16, 64 - (S.cozulen + S.yanlis) * 1.6), f = K * ((dogru ? 1 : 0) - E); S.puan = Math.max(400, Math.min(3000, S.puan + f)); S.gecmis.push(Math.round(S.puan)); if (S.gecmis.length > 300) S.gecmis.shift(); $('#bFark').textContent = (f > 0 ? '+' : '−') + Math.abs(Math.round(f)); $('#bFark').className = f > 0 ? 'arti' : 'eksi'; if (S.puan >= 1400) basar('bin4'); }
    if (dogru) { cozSay(); if (hatali) S.hatali = S.hatali.filter(x => x !== b.no); } else { S.yanlis++; if (!S.hatali.includes(b.no)) S.hatali.push(b.no); if (S.hatali.length > 100) S.hatali.shift(); }
    S.gorulen = [...S.gorulen.filter(x => x !== b.no), b.no].slice(-600); sonuclar.push(dogru); sakla(); ust();
  }
  const ust = () => { $('#bPuan').textContent = Math.round(S.puan); $('#bSon').innerHTML = sonuclar.slice(-12).map(d => `<i class="${d ? 'd' : 'y'}">${simge(d ? 'plus' : 'close', 12)}</i>`).join(''); };
  function son(cozdu) { bitti = true; ana.firstChild.removeAttribute('data-suruyor'); $('#bBas').textContent = cozdu ? (yanildi ? T('Sonunda buldun', 'Got there in the end') : sec([T('Harika!', 'Excellent!'), T('Tam isabet!', 'Spot on!'), T('Nefis!', 'Lovely!')])) : T('Çözüm buydu', 'That was the solution'); $('#bAlt').textContent = T(`Zorluk: ${b.puan}`, `Difficulty: ${b.puan}`); $('#bKonu').innerHTML = b.konular.map(k => `<a class="chip" href="#/bulmaca/konu/${k}">${konuAdi(k)}</a>`).join(''); if (cozdu && !yanildi) WN.nerdyReact(n, sec(['cheer', 'dance', 'clap', 'spin']), 1800); dugme(); }
  function dugme() { const d = (is, i, tr, en, s = '') => `<button type="button" class="btn ${s}" data-is="${is}">${simge(i, 18)}<span>${T(tr, en)}</span></button>`; $('#bEylem').innerHTML = bitti ? d('sonraki', 'sonraki', 'Sıradaki', 'Next', 'primary big') + `<a class="btn small" href="#/${analizYolu(b.fen, b.hamleler, c.ben)}">${simge('chart', 18)}<span>${T('Analiz et', 'Analyse')}</span></a>` : d('ipucu', 'ampul', 'İpucu', 'Hint', 'small') + d('goster', 'eye', 'Çözümü göster', 'Show solution', 'small'); }
  function yeni(x) {
    b = x || siradaki(konu, hatali); yanildi = bitti = false; ana.firstChild.toggleAttribute('data-suruyor', !!b); $('#bFark').textContent = ''; $('#bKonu').innerHTML = konu ? `<span class="badge">${konuAdi(konu)}</span>` : '';
    if (!b) { $('#bBas').textContent = T('Kaçırdığın bulmaca kalmadı!', 'No missed puzzles left!'); $('#bAlt').textContent = ''; $('#bEylem').innerHTML = `<a class="btn primary" href="#/bulmaca">${T('Yeni bulmacalar', 'New puzzles')}</a>`; return; }
    c.yukle(b); $('#bBas').textContent = sirada(c); $('#bAlt').textContent = T('En iyi hamleyi bul.', 'Find the best move.'); ust(); dugme();
  }
  const IS = { sonraki: () => { if (tek) { location.hash = '#/bulmaca'; return; } yeni(); }, ipucu: () => { if (c.bitik) return; if (!yanildi) { yanildi = true; say(false); } c.ipucu(); }, goster: async () => { if (!yanildi) { yanildi = true; say(false); } $('#bEylem').innerHTML = ''; await c.goster(); if (c.i >= b.hamleler.length) son(false); } };
  ana.addEventListener('click', e => { const is = e.target.closest('[data-is]')?.dataset.is; if (is) IS[is](); });
  const tus = e => { if ((e.key === 'Enter' || e.key === ' ' || e.key === 'n') && bitti && !e.target.closest('button, a, input, .tahta')) { e.preventDefault(); IS.sonraki(); } }; document.addEventListener('keydown', tus);
  yeni(tek);
  return () => { document.removeEventListener('keydown', tus); c.sil(); };
}

function konular(ana, baslik) {
  baslik(T('Konular', 'Themes')); const say = {}; BULMACALAR.forEach(b => b.konular.forEach(k => { say[k] = (say[k] || 0) + 1; }));
  const ornek = k => { const b = BULMACALAR.find((x, i) => x.konular.includes(k) && i % 3 === 1) || BULMACALAR.find(x => x.konular.includes(k)); return b ? miniTahta(b.fen, { yon: b.fen.split(' ')[1] === 'w' ? 'b' : 'w' }) : ''; };
  ana.innerHTML = `${sekmeler('konular')}<h1>${T('Neyi çalışmak istersin?', 'What do you want to practise?')}</h1><div class="konu-izgara">${Object.keys(KONU).filter(k => say[k] >= 5).map(k => `<a class="konu" href="#/bulmaca/konu/${k}">${ornek(k)}<b>${konuAdi(k)}</b><small>${T(`${say[k]} bulmaca`, `${say[k]} puzzles`)}</small></a>`).join('')}${S.hatali.length ? `<a class="konu ozel" href="#/bulmaca/hatali"><span class="kapi-simge">${simge('refresh', 40)}</span><b>${T('Kaçırdıkların', 'Missed puzzles')}</b><small>${T(`${S.hatali.length} bulmaca`, `${S.hatali.length} puzzles`)}</small></a>` : ''}</div>`;
}

/* ---------- günün bulmacası ---------- */

function gunlukSayfa(ana, baslik) {
  baslik(T('Günün bulmacası', 'Daily puzzle')); const no = gunNo(), b = gunluk(no), CAN = 3; let g = D.gunluk[no] ||= { adim: [], ms: 0 }, t0 = 0, zaman = 0;
  cerceve(ana, `${sekmeler('gunluk')}<div class="bul-ust">${nerdy('idle')}<div><h2 id="gBas"></h2><p id="gAlt" class="muted"></p></div></div><div class="canlar" id="gCan"></div><div class="gun-adim" id="gAdim" aria-live="polite"></div><div class="eylem-dugme" id="gEylem"></div>`, 'gunluk');
  const n = $('.bul-ust .nerdy', ana), gun = gunTarihi(no).toLocaleDateString(dil() === 'en' ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'UTC' });
  const kare = { d: '🟩', y: '🟥', i: '🟨' }, yanlis = () => g.adim.filter(a => a === 'y').length;
  const c = new Cozucu($('.tahta-yer', ana), {
    yanlis: () => { ekle('y'); WN.nerdyReact(n, 'no', 1300); if (yanlis() >= CAN) { son(false); return true; } $('#gBas').textContent = T('O değil!', 'Not that one!'); }, dogru: () => { ekle('d'); $('#gBas').textContent = T('Evet! Devam et.', 'Yes! Keep going.'); WN.nerdyReact(n, 'hop', 900); }, bitti: () => { ekle('d'); son(true); },
  });
  const ekle = a => { g.adim.push(a); sakla(); ciz(); };
  const ciz = () => { $('#gAdim').innerHTML = g.adim.map(a => `<i class="${a}"></i>`).join('') || `<span class="muted small">${T('Üç yanlış hakkın var.', 'You have three mistakes.')}</span>`; $('#gCan').innerHTML = Array.from({ length: CAN }, (_, i) => `<span class="${i < CAN - yanlis() ? '' : 'gitti'}">${simge('life', 22)}</span>`).join(''); };
  const metin = () => `ChessNerd #${no} ${g.adim.map(a => kare[a]).join('')} ${g.kaldi ? 'X' : dkSn(g.ms)}\n${adresi('bulmaca/gunluk')}`;
  function son(cozdu) {
    g.ms += t0 ? Date.now() - t0 : 0; t0 = 0; g.bitti = true; g.kaldi = !cozdu; sakla(); if (cozdu) { cozSay(); konfeti(); cal('kazan'); WN.nerdyReact(n, 'dance', 4000); const s = gunlukSeri(no); if (s >= 3) basar('gun3'); if (s >= 7) basar('gun7'); if (s >= 30) basar('gun30'); } else { cal('kaybet'); WN.nerdyReact(n, 'sad', 3000); setTimeout(() => c.goster(), 700); } bitik();
  }
  function bitik() {
    ana.firstChild.removeAttribute('data-suruyor');
    const s = gunlukSeri(no); $('#gBas').textContent = g.kaldi ? T('Bugünkü zordu', 'A tough one today') : T('Günün bulmacası tamam!', 'Daily puzzle solved!');
    $('#gAlt').innerHTML = `${T('Süre', 'Time')}: <b>${dkSn(g.ms)}</b>${s ? ` · ${T(`${s} gün üst üste`, `${s} day streak`)}` : ''} · ${T('Zorluk', 'Difficulty')}: ${b.puan}`;
    $('#gEylem').innerHTML = `<button type="button" class="btn primary big" data-is="paylas">${simge('paylas', 20)}${T('Sonucu paylaş', 'Share result')}</button><a class="btn" href="#/${analizYolu(b.fen, b.hamleler, b.fen.split(' ')[1] === 'w' ? 'b' : 'w')}">${simge('chart', 18)}${T('Analiz et', 'Analyse')}</a><a class="btn" href="#/bulmaca">${simge('infinity', 18)}${T('Başka bulmaca', 'More puzzles')}</a><p class="muted small yarin"></p>`; yarinYaz();
  }
  const yarinYaz = () => { const y = $('.yarin', ana); if (y) y.textContent = T('Yeni bulmaca: ', 'Next puzzle in ') + saatYaz(yarina()); };
  ana.addEventListener('click', e => { const is = e.target.closest('[data-is]')?.dataset.is; if (is === 'paylas') paylas(metin()); else if (is === 'ipucu' && !c.bitik && c.tahta.izin) { if (g.adim.at(-1) !== 'i') ekle('i'); c.ipucu(); } });
  ciz();
  if (g.bitti) { c.yukle(b).then(() => c.goster()); bitik(); }
  // Bulmaca baştan oynanır (doğru adımlar silinir) ama yanlışlar ve ipucu kalır: çıkıp girmek can tazelemez.
  else { g.adim = g.adim.filter(a => a !== 'd'); ciz(); c.yukle(b).then(() => { if (!g.bitti) t0 = Date.now(); });$('#gBas').textContent = sirada(c); $('#gAlt').textContent = `#${no} · ${gun}`; $('#gEylem').innerHTML = `<button type="button" class="btn small" data-is="ipucu">${simge('ampul', 18)}${T('İpucu', 'Hint')}</button>`; }
  zaman = setInterval(yarinYaz, 1000);
  const sureYaz = () => { if (t0) { g.ms += Date.now() - t0; t0 = Date.now(); sakla(); } };
  const birak = kapanista(sureYaz); // yenileyince geçen süre silinmesin
  return () => { birak(); clearInterval(zaman); sureYaz(); t0 = 0; c.sil(); };
}

/* ---------- Fırtına ve Seri ---------- */

/** Kolaydan zora giden bir dizi: her çağrıda biraz daha zoru */
function merdiven(bas, adim) { const son = new Set(); let hedef = bas; return () => { const l = BULMACALAR.filter(b => !son.has(b.no) && Math.abs(b.puan - hedef) < 70), b = sec(l.length ? l : BULMACALAR.filter(x => !son.has(x.no) && x.puan >= hedef - 70).slice(0, 5)) || sec(BULMACALAR); son.add(b.no); hedef = Math.min(2300, hedef + adim); return b; }; }
const kacanlar = l => (l.length ? `<h3>${T('Kaçırdıkların', 'You missed')}</h3><div class="kacan">${l.map(b => `<a href="#/bulmaca/no/${b.no}" title="${T('Yeniden dene', 'Try again')}">${miniTahta(b.fen, { yon: b.fen.split(' ')[1] === 'w' ? 'b' : 'w' })}<small>${b.puan}</small></a>`).join('')}</div>` : '');

function firtina(ana, baslik) {
  baslik(T('Fırtına', 'Storm')); let kapali = false, basladi = false, bitti = false, kalan = 180000, son = 0, skor = 0, zincir = 0, enZincir = 0, b = null, sonraki = merdiven(500, 26), kacan = [], zaman = 0;
  cerceve(ana, `${sekmeler('firtina')}<div class="fir-ust"><div class="fir-saat" id="fSaat" role="timer">3:00</div><div class="fir-skor"><b id="fSkor">0</b><small>${T('bulmaca', 'puzzles')}</small></div></div><div class="kombo"><div class="kombo-dolu" id="fKombo"></div><span id="fKomboYazi"></span>${[5, 12, 20, 30].map(x => `<i style="left:${x / 30 * 100}%"></i>`).join('')}</div><div class="bul-ust">${nerdy('idle')}<div><h2 id="fBas">${T('Süre ilk hamlende başlar', 'The clock starts on your first move')}</h2><p id="fAlt" class="muted">${T('Arka arkaya doğru yaptıkça süre kazanırsın. Her yanlış 10 saniye götürür.', 'Keep a streak to win extra time. Every mistake costs 10 seconds.')}</p></div></div><div class="eylem-dugme" id="fEylem"></div><p class="muted small">${T('Rekorun', 'Your best')}: <b>${D.firtina.en}</b></p>`, 'firtina');
  const n = $('.bul-ust .nerdy', ana), c = new Cozucu($('.tahta-yer', ana), {
    hizli: true, dogru: () => { bas(); art(); }, bitti: () => { bas(); art(); skor++; cozSay(); $('#fSkor').textContent = skor; $('#fSkor').animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], 250); gec(260); },
    yanlis: () => { bas(); zincir = 0; kalan -= 10000; kacan.push(b); if (!S.hatali.includes(b.no)) S.hatali.push(b.no); ek('−10'); WN.nerdyReact(n, 'panic', 900); kombo(); gec(330); return true; },
  });
  const bas = () => { if (!basladi) { basladi = true; son = Date.now(); $('#fBas').textContent = T('Fırtına başladı!', 'The storm is on!'); $('#fAlt').textContent = ''; } };
  function art() { zincir++; enZincir = Math.max(enZincir, zincir); const e = { 5: 3, 12: 5, 20: 7, 30: 10 }[zincir] || (zincir > 30 && zincir % 10 === 0 ? 10 : 0); if (e) { kalan += e * 1000; ek('+' + e); cal('kombo'); WN.nerdyReact(n, 'spin', 1000); } kombo(); }
  const kombo = () => { $('#fKombo').style.transform = `scaleX(${Math.min(1, zincir / 30)})`; $('#fKomboYazi').textContent = zincir ? '×' + zincir : ''; };
  const ek = y => { const i = document.createElement('i'); i.className = 'ek ' + (y[0] === '+' ? 'arti' : 'eksi'); i.textContent = y + ' ' + T('sn', 's'); $('.fir-ust', ana).append(i); setTimeout(() => i.remove(), 1100); };
  const gec = ms => setTimeout(() => { if (!kapali && !bitti) c.yukle(b = sonraki(), { hizli: true }); }, ms);
  const say = () => { if (!basladi || bitti) return; const t = Date.now(); kalan -= t - son; son = t; const s = $('#fSaat'); s.textContent = saatYaz(kalan); s.classList.toggle('az', kalan < 20000); if (kalan <= 0) dur(); };
  function dur() {
    ana.firstChild.removeAttribute('data-suruyor');
    bitti = true; c.bitik = true; c.tahta.izin = null; const rekor = skor > D.firtina.en; if (rekor) D.firtina.en = skor; D.firtina.son = [{ t: Date.now(), s: skor }, ...D.firtina.son].slice(0, 30); sakla(); if (skor >= 10) basar('fir10'); if (skor >= 25) basar('fir25');
    cal(rekor && skor ? 'kazan' : 'berabere'); if (rekor && skor) konfeti();
    const p = pencere(`<div class="sonuc">${nerdy(rekor ? 'cheer' : 'clap', 'dev')}<h2>${T(`${skor} bulmaca`, `${skor} puzzles`)}</h2><p>${rekor && skor ? T('Yeni rekor!', 'New record!') : `${T('Rekorun', 'Your best')}: ${D.firtina.en}`} · ${T('En uzun zincir', 'Longest streak')}: ${enZincir}</p>${kacanlar(kacan.slice(0, 6))}<div class="sonuc-dugme"><button type="button" class="btn primary big" data-kapat="yine">${simge('refresh', 20)}${T('Bir daha', 'Again')}</button><button type="button" class="btn big" data-kapat="paylas">${simge('paylas', 20)}${T('Paylaş', 'Share')}</button></div></div>`, { sinif: 'sonuc-pencere' });
    // Pencere kapatılınca da yeniden başlanabilsin: aynı düğmeler panelde de durur
    $('#fEylem', ana).innerHTML = `<button type="button" class="btn primary big" data-is="yine">${simge('refresh', 20)}${T('Bir daha', 'Again')}</button><button type="button" class="btn" data-is="paylas">${simge('paylas', 18)}${T('Paylaş', 'Share')}</button>`;
    p.d.addEventListener('click', e => { if (e.target.closest('.kacan a')) p.d.close(); }); p.soz.then(v => { if (!kapali) sec_(v); });
  }
  function sec_(v) {
    if (v === 'paylas') paylas(T(`ChessNerd Fırtına: 3 dakikada ${skor} bulmaca ⚡`, `ChessNerd Storm: ${skor} puzzles in 3 minutes ⚡`) + '\n' + adresi('bulmaca/firtina'));
    else if (v === 'yine') { kapat(); ana.replaceChildren(); kapat = firtina(ana, baslik); }
  }
  const tikla = e => { const is = e.target.closest('[data-is]')?.dataset.is; if (is) sec_(is); };
  ana.addEventListener('click', tikla);
  zaman = setInterval(say, 100); c.yukle(b = sonraki(), { hizli: true });
  let kapat = () => { kapali = true; ana.removeEventListener('click', tikla); clearInterval(zaman); c.sil(); };
  return () => kapat();
}

function seri(ana, baslik) {
  baslik(T('Seri', 'Streak')); let kapali = false, skor = 0, atla = 1, b = null, bitti = false; const sonraki = merdiven(480, 34);
  cerceve(ana, `${sekmeler('seri')}<div class="fir-ust"><div class="fir-skor"><b id="sSkor">0</b><small>${T('üst üste', 'in a row')}</small></div></div><div class="bul-ust">${nerdy('idle')}<div><h2 id="sBas">${T('Tek yanlışta biter', 'One mistake ends it')}</h2><p id="sAlt" class="muted">${T('Süre yok. Bulmacalar gittikçe zorlaşır, bir kez pas geçebilirsin.', 'No clock. Puzzles get harder and harder. You can skip once.')}</p></div></div><div class="eylem-dugme" id="sEylem"><button type="button" class="btn" data-is="atla">${simge('sonraki', 18)}${T('Pas geç (1)', 'Skip (1)')}</button></div><p class="muted small">${T('Rekorun', 'Your best')}: <b>${D.seri.en}</b></p>`, 'seri');
  const n = $('.bul-ust .nerdy', ana), c = new Cozucu($('.tahta-yer', ana), {
    dogru: () => WN.nerdyReact(n, 'hop', 800), bitti: () => { skor++; cozSay(); $('#sSkor').textContent = skor; $('#sBas').textContent = T(`Sıradaki zorluk: ${Math.min(2300, b.puan + 34)}`, `Next difficulty: ${Math.min(2300, b.puan + 34)}`); $('#sAlt').textContent = ''; if (skor >= 15) basar('seri15'); if (skor % 5 === 0) { WN.nerdyReact(n, 'dance', 1500); cal('kombo'); } gec(600); },
    yanlis: () => { bitti = true; ana.firstChild.removeAttribute('data-suruyor'); if (!S.hatali.includes(b.no)) S.hatali.push(b.no); const rekor = skor > D.seri.en; if (rekor) D.seri.en = skor; sakla(); WN.nerdyReact(n, 'sad', 2500); setTimeout(() => !kapali && c.goster(), 700); if (rekor && skor) konfeti(); cal(rekor && skor ? 'kazan' : 'kaybet'); $('#sBas').textContent = T(`Seri bitti: ${skor}`, `Streak over: ${skor}`) + (rekor && skor ? ' · ' + T('Yeni rekor!', 'New record!') : ''); $('#sAlt').textContent = T('Doğrusu tahtada oynatılıyor.', 'The solution is playing on the board.'); $('#sEylem').innerHTML = `<button type="button" class="btn primary big" data-is="yine">${simge('refresh', 20)}${T('Bir daha', 'Again')}</button>${skor ? `<button type="button" class="btn" data-is="paylas">${simge('paylas', 18)}${T('Paylaş', 'Share')}</button>` : ''}`; return true; },
  });
  const gec = ms => setTimeout(() => { if (!kapali && !bitti) c.yukle(b = sonraki(), { hizli: true }); }, ms);
  ana.addEventListener('click', tikla); function tikla(e) { const is = e.target.closest('[data-is]')?.dataset.is; if (is === 'atla' && atla) { atla = 0; e.target.closest('button').remove(); gec(0); } else if (is === 'paylas') paylas(T(`ChessNerd Seri: üst üste ${skor} bulmaca 🔥`, `ChessNerd Streak: ${skor} puzzles in a row 🔥`) + '\n' + adresi('bulmaca/seri')); else if (is === 'yine') { kapat(); ana.replaceChildren(); kapat = seri(ana, baslik); } }
  c.yukle(b = sonraki(), { hizli: true });
  let kapat = () => { kapali = true; ana.removeEventListener('click', tikla); c.sil(); };
  return () => kapat();
}
