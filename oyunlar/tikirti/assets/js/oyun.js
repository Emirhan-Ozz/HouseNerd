// Tıkırtı: oyun akışı ve ekran.
import { KOKU, SU, SES, EVLER, YANLIS, DINLEME, cevre, dinle, Cozucu, uret, gunNo } from './bulmaca.js?v=9';
import { TANIM, ODA, YUZ, PERDE, BOS, IZ, EV, PENCERE, SAAT, MUZEYYEN } from './cizimler.js?v=9';
import { D, sakla, gunKaydi, karne } from './kayit.js?v=9';
import { ses, sesAyarla } from './ses.js?v=9';

const $ = s => document.querySelector(s), bekle = ms => new Promise(r => setTimeout(r, ms)), sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
const laf = $('#laf'), evEl = $('#ev'), tezgah = $('#tezgah'), muz = $('#muz');
const IZLER = [KOKU, SU, SES], IZAD = { [KOKU]: 'koku', [SU]: 'su', [SES]: 'ses' };
const KOMSU = {
  1: { ad: 'Hacer', tam: 'Mantıcı Hacer', soz: '“Buyur evladım, mantı yeni kaynadı!”' },
  2: { ad: 'Kâmil', tam: 'Küvetçi Kâmil', soz: '“Kapıyı açamam, köpüklüyüm!”' },
  3: { ad: 'Barbaros', tam: 'Balıkçı Barbaros', soz: '“Akvaryum sızdırmıyor canım, terlemiş.”' },
  4: { ad: 'Duran', tam: 'Davulcu Duran', soz: '“Güm! Ne dedin, duymuyorum. Güm!”' },
  5: { ad: 'Nuri', tam: 'Mısırcı Nuri', soz: '“Eğil! Bir tane daha patlıyor!”' },
  6: { ad: 'Cemile', tam: 'Çamaşırcı Cemile', soz: '“Makine sıkmada, inemem şimdi!”' },
  7: { ad: 'Bıdık', tam: 'Bebek Bıdık', soz: '“Ingaaa!” Babası da: “Şşt, yeni uyumuştu.”' },
};
const izSvg = (b, x = '') => `<svg viewBox="0 0 24 24" class="i${b}" ${x}>${IZ[b]}</svg>`;
const saatYaz = h => `${String((h + 48) % 24).padStart(2, '0')}.00`;
let S = null, oturum = 0;

$('#tanimlar defs').innerHTML = TANIM; $('#pencere').innerHTML = PENCERE; $('#saat').innerHTML = SAAT; muz.innerHTML = MUZEYYEN;

// ---------- söz ----------
function soyle(s, sasir = false) {
  laf.textContent = s; laf.classList.remove('yeni'); void laf.offsetWidth; laf.classList.add('yeni');
  if (sasir) { muz.classList.add('zil'); clearTimeout(soyle.z); soyle.z = setTimeout(() => muz.classList.remove('zil'), 1700); }
}
const odaAdi = r => { const ev = S.p.ev, x = r % ev.en, y = Math.floor(r / ev.en); return `${ev.kat - y}. kat, ${ev.en === 3 ? ['sol', 'orta', 'sağ'][x] : ['sol', 'sağ'][x]} daire`; };

// ---------- kurallar ----------
const kalan = () => S.p.ev.kim.filter(k => ![...S.bul].some(r => S.p.dolu[r] === k));
/** Her dolu daire için bilinen izler: true var, false yok, tanımsız bilinmiyor */
function izler() {
  const o = {}, yaz = (r, b, v) => { if (r >= 0 && S.p.dolu[r]) (o[r] ||= {})[b] = !!v; };
  for (const q of S.bak) { const [a, u, s, g] = cevre(S.p.ev, q), d = dinle(S.p.ev, S.p.dolu, q); yaz(a, KOKU, d & 1); yaz(u, SU, d & 2); yaz(s, SES, d & 4); yaz(g, SES, d & 8); }
  for (const r of S.bul) IZLER.forEach(b => yaz(r, b, S.p.dolu[r] & b));
  return o;
}
/** Bilinen izlere göre bu dairede oturabilecekler. Daireler arası eleme oyuncunun işidir. */
const olabilir = (r, k, iz = izler()[r] || {}) => !(S.yanlis[r] || []).includes(k) && IZLER.every(b => iz[b] === undefined || iz[b] === !!(k & b));
/** Yeri artık kesinleşmiş ama kapısı çalınmamış daireler */
const belliler = () => S.p.odalar.filter((r, j) => !S.bul.has(r) && S.ids.every(i => S.p.cozucu.l[i][j] === S.p.cozucu.l[S.ids[0]][j]));
function isle(h) {
  S.h.push(h); const [tur, r, k] = h, c = S.p.cozucu;
  if (tur === 'd') { S.bak.add(r); S.saat += DINLEME; S.ids = c.ele(S.ids, r, dinle(S.p.ev, S.p.dolu, r)); return true; }
  const j = S.p.odalar.indexOf(r), dogru = S.p.dolu[r] === k; S.ids = S.ids.filter(i => (c.l[i][j] === k) === dogru);
  if (dogru) S.bul.add(r); else { (S.yanlis[r] ||= []).push(k); S.saat += YANLIS; }
  return dogru;
}
const kaydet = () => { if (S.mod !== 'gun') return; const g = gunKaydi(S.no); g.h = S.h; if (S.faz === 'bitti') { g.b = S.kazandi ? 1 : 0; g.s = Math.min(S.saat, S.p.gece); } sakla(); };

// ---------- başlangıç ----------
const ALISTIRMA = () => { const ev = { en: 2, kat: 3, kim: [1, 2, 4] }, dolu = [0, 2, 0, 4, 1, 0], odalar = [1, 3, 4]; return { b: 0, ev, odalar, dolu, derece: 1, gece: 6, cozucu: new Cozucu(ev, odalar) }; };
function basla(mod, b = S?.b ?? 0) {
  oturum++; const no = gunNo(); if (mod === 'gun') b = 2;
  const p = mod === 'alistirma' ? ALISTIRMA() : uret(mod === 'gun' ? no : Math.floor(Math.random() * 1e9), b);
  S = { mod, b: mod === 'sinirsiz' ? b : 0, no, p, bak: new Set(), bul: new Set(), yanlis: {}, saat: 0, h: [], ids: p.cozucu.hepsi, faz: 'oyna', sec: null, adim: 0 };
  document.body.dataset.mod = mod; document.body.classList.remove('gunagardi', 'kutlama');
  document.querySelectorAll('.ust [data-git]').forEach(q => q.dataset.git === mod ? q.setAttribute('aria-current', 'true') : q.removeAttribute('aria-current'));
  if (mod === 'gun') { const g = gunKaydi(no); for (const h of g.h) isle(h); if (g.b !== undefined) { S.faz = 'bitti'; S.kazandi = !!g.b; } }
  evKur(); tazele();
  if (S.faz === 'bitti') { bitisGorunumu(); soyle(S.kazandi ? 'Bugünkü apartman tamam, herkes evinde. Yarın yenisi var. İstersen Sınırsız\'a geçelim.' : 'Bugün gün erken ağardı. Yarın yeni bir apartman var, Sınırsız\'da kulak alıştıralım mı?'); }
  else if (mod === 'alistirma') soyle('Hoş geldin! Perdesi kapalı dairelerde biri oturuyor. İşaretli boş daireye dokun, bardağı oraya dayayalım.');
  else if (S.h.length) soyle('Kaldığımız yerden devam. ' + ipucu());
  else soyle(mod === 'gun' ? `Bu gece ${p.ev.kim.length} komşumuz var. Nereye kulak verelim?` : 'Yeni ev, yeni dedikodu. Nereye kulak verelim?');
}

// ---------- ev ----------
const yer = r => { const v = EV[S.p.b], en = S.p.ev.en; return [v.x + (r % en) * v.kw, v.y + Math.floor(r / en) * v.kh]; };
function evKur() {
  const v = EV[S.p.b], R = S.p.dolu.length; evEl.style.setProperty('--en', v.en); evEl.style.setProperty('--boy', v.boy);
  document.body.style.setProperty('--en', v.en); document.body.style.setProperty('--boy', v.boy);
  const t = S.p.ev.kim.length + S.p.dolu.reduce((a, x, i) => a + x * (i + 1), 0);
  evEl.innerHTML = `<svg viewBox="0 0 ${v.en} ${v.boy}" aria-hidden="true">${v.govde}${S.p.dolu.map((k, r) => { const [x, y] = yer(r); return `<g transform="translate(${x} ${y})"><g clip-path="url(#to-kutu)" id="o${r}">${k ? PERDE[(r * 3 + t) % PERDE.length] : BOS[(r + t) % BOS.length]}</g></g>`; }).join('')}<g id="akis"></g><g id="etki"></g></svg>`
    + `<div class="hucreler">${Array.from({ length: R }, (_, r) => { const [x, y] = yer(r); return `<button type="button" class="hucre" data-oda="${r}" style="left:${x / v.en * 100}%;top:${y / v.boy * 100}%;width:${180 / v.en * 100}%;height:${152 / v.boy * 100}%"></button>`; }).join('')}</div>`;
  for (const r of S.bul) $('#o' + r).innerHTML = ODA[S.p.dolu[r]];
}
const HEDEF = () => S.mod !== 'alistirma' || S.faz !== 'oyna' ? {} : S.adim === 0 ? { oda: 2 } : S.adim === 1 ? (S.sec === 4 ? { kim: 1 } : { oda: 4 }) : {};
/** Dairelerin üstündeki işaretler */
function hucreler() {
  const iz = izler(), hedef = HEDEF(), duyacak = {};
  if (S.sec !== null && !S.bak.has(S.sec) && S.faz === 'oyna') { const [a, u, s, g] = cevre(S.p.ev, S.sec); [[a, KOKU], [u, SU], [s, SES], [g, SES]].forEach(([r, b]) => { if (r >= 0) duyacak[r] = b; }); }
  evEl.querySelectorAll('.hucre').forEach((h, r) => {
    const k = S.p.dolu[r], bul = S.bul.has(r), i = iz[r] || {}, sec = S.sec === r;
    h.className = `hucre ${k ? bul ? 'bulundu' : 'dolu' : 'bos'}${sec ? ' secili' : ''}${S.bak.has(r) ? ' dinlendi' : ''}${hedef.oda === r ? ' hedef' : ''}${S.isaret?.includes(r) ? ' olasi' : ''}`;
    h.innerHTML = (k && !bul ? `<span class="izler">${IZLER.map(b => `<i class="${i[b] === undefined ? 'belirsiz' : i[b] ? 'var' : 'yok'}${duyacak[r] === b && i[b] === undefined ? ' duyacak' : ''}" data-b="${b}">${izSvg(b)}</i>`).join('')}</span>` : bul ? `<span class="isim">${KOMSU[k].ad}</span>` : '')
      + (S.bak.has(r) ? '<span class="halka"></span>' : '') + (sec && S.faz === 'oyna' && !S.bak.has(r) && !S.mesgul ? '<span class="dinle">Dinle</span>' : '');
    h.setAttribute('aria-label', `${odaAdi(r)}. ${bul ? KOMSU[k].tam : k ? 'Biri oturuyor. ' + IZLER.map(b => `${IZAD[b]}: ${i[b] === undefined ? 'bilinmiyor' : i[b] ? 'var' : 'yok'}`).join(', ') : 'Boş'}.${S.bak.has(r) ? ' Dinlendi.' : ''}${sec && !S.bak.has(r) ? ' Dinlemek için bir daha bas.' : ''}`);
    sec ? h.setAttribute('aria-pressed', 'true') : h.removeAttribute('aria-pressed');
  });
}

// ---------- yan bölüm ----------
const yuz = k => { const [x, y, w] = YUZ[k]; return `<svg viewBox="${x} ${y} ${w} ${w}" aria-hidden="true">${ODA[k]}</svg>`; };
function tezgahKur() {
  const boylar = S.mod === 'sinirsiz' ? `<div class="sec">${['Küçük', 'Orta', 'Büyük'].map((a, i) => `<button type="button" data-boy="${i}" aria-pressed="${S.b === i}">${a}</button>`).join('')}<button type="button" data-boy="${S.b}">Başka ev</button></div>` : '';
  if (tezgah.dataset.kim !== S.p.ev.kim.join() + S.mod + S.b) {
    tezgah.dataset.kim = S.p.ev.kim.join() + S.mod + S.b;
    tezgah.innerHTML = `${boylar}<h2 id="baslik"></h2><div class="komsular n${S.p.ev.kim.length}">${S.p.ev.kim.map(k => `<button type="button" class="komsu" data-k="${k}"><span class="yuz">${yuz(k)}</span><span class="ad">${KOMSU[k].ad}</span><span class="izi">${IZLER.filter(b => k & b).map(b => izSvg(b)).join('')}</span></button>`).join('')}</div><div class="bitis"></div>`;
  }
  const iz = izler(), kal = kalan(), hedef = HEDEF(), secDolu = S.sec !== null && S.p.dolu[S.sec] && !S.bul.has(S.sec);
  $('#baslik').textContent = S.faz === 'bitti' ? (S.kazandi ? 'Herkes evinde' : 'Gün ağardı') : secDolu ? `${odaAdi(S.sec)}: kapıyı kim açar?` : 'Komşular ve bıraktıkları izler';
  tezgah.classList.toggle('sor', !!secDolu && S.faz === 'oyna');
  tezgah.querySelectorAll('.komsu').forEach(el => {
    const k = +el.dataset.k, yok = !kal.includes(k), olmaz = !yok && secDolu && !olabilir(S.sec, k, iz[S.sec] || {});
    el.className = `komsu${yok ? ' tamam' : ''}${olmaz ? ' olmaz' : ''}${hedef.kim === k ? ' hedef' : ''}`; el.disabled = yok && S.faz === 'oyna';
    el.setAttribute('aria-label', `${KOMSU[k].tam}, izi: ${IZLER.filter(b => k & b).map(b => IZAD[b]).join(' ve ')}${yok ? ', bulundu' : olmaz ? ', bu daireye uymuyor' : ''}`);
  });
  tezgah.querySelector('.bitis').innerHTML = S.faz !== 'bitti' ? '' : S.mod === 'gun' ? '<button type="button" class="dugme" data-ac="sonuc">Sonucu göster</button><button type="button" class="dugme acik" data-git="sinirsiz">Sınırsız</button>' : S.mod === 'sinirsiz' ? `<button type="button" class="dugme" data-boy="${S.b}">Yeni ev</button>` : '<button type="button" class="dugme" data-git="gun">Bugünün apartmanı</button>';
}
function saatKur() {
  const bas = 6 - S.p.gece, h = bas + Math.min(S.saat, S.p.gece), kaldi = Math.max(0, S.p.gece - S.saat), b = document.body.style;
  b.setProperty('--v', Math.min(1, S.saat / S.p.gece)); b.setProperty('--ak', `${(h + 24) * 30}deg`); b.setProperty('--yel', `${S.saat * 360}deg`);
  $('#vakit').innerHTML = `<b>${saatYaz(h)}</b><span>${S.mod === 'gun' ? `Tıkırtı #${S.no}` : S.mod === 'sinirsiz' ? 'Sınırsız' : 'Alıştırma'}</span><span>${S.faz === 'bitti' ? (S.kazandi ? `${S.saat} saatte bulundu` : 'Süre bitti') : `Sabaha ${kaldi} saat`}</span>`;
  $('#saatcik').innerHTML = `<b>${saatYaz(h)}</b><span>${S.faz === 'bitti' ? 'bitti' : `${kaldi} saat kaldı`}</span>`;
}
function tazele() { document.body.classList.toggle('bitti', S.faz === 'bitti'); hucreler(); tezgahKur(); saatKur(); akisKur(); }

// ---------- etkiler ----------
const koku = (x, y, n = 6, c = '') => Array.from({ length: n }, (_, i) => `<circle class="e-koku ${c}" cx="${x + 24 + (i * 47) % 132}" cy="${y}" r="${11 + (i * 5) % 8}" fill="#fff" style="animation-delay:-${(i * .37).toFixed(2)}s"/>`).join('');
const su = (x, y, n = 5, c = '') => Array.from({ length: n }, (_, i) => `<path class="e-su ${c}" d="M${x + 22 + (i * 61) % 138} ${y - 13}q10 14 7 20a8.500 8.500 0 0 1 -14 0q-3 -6 7 -20z" fill="#6fd0e0" style="animation-delay:-${(i * .33).toFixed(2)}s"/>`).join('');
const dalga = (x, y, yon, c = '') => [0, 1, 2].map(i => { const q = 15 + i * 10, a = x + yon * i * 19; return `<path class="e-ses ${c}" d="M${a} ${y - q}q${yon * q * .85} ${q} 0 ${q * 2}" style="animation-delay:${i * .16}s"/>`; }).join('');
/** Bulunan komşuların izleri çevreye yayılmaya devam eder */
function akisKur() {
  const p = S.p, son = p.dolu.length; $('#akis').innerHTML = [...S.bul].map(r => { const [x, y] = yer(r), k = p.dolu[r], [a, u, s, g] = cevre(p.ev, r); return (k & KOKU && u >= 0 ? koku(x, y - 8, 4, 'surek') : '') + (k & SU && a >= 0 && a < son ? su(x, y + 178, 3, 'surek') : '') + (k & SES ? (s >= 0 ? dalga(x - 22, y + 74, -1, 'surek') : '') + (g >= 0 ? dalga(x + 202, y + 74, 1, 'surek') : '') : ''); }).join('');
}
function etkiGoster(r, d) {
  const [x, y] = yer(r);
  $('#etki').innerHTML = `<g class="e-bardak" style="transform-origin:${x + 90}px ${y + 76}px"><circle cx="${x + 90}" cy="${y + 76}" r="37" fill="#dff3ff" fill-opacity=".34" stroke="#fff" stroke-width="7"/><circle cx="${x + 90}" cy="${y + 76}" r="26" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M${x + 68} ${y + 62}q6 -12 18 -13" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`
    + (d & 1 ? koku(x, y + 146, 8) : '') + (d & 2 ? su(x, y + 26, 6) : '') + (d & 4 ? dalga(x + 8, y + 76, 1) : '') + (d & 8 ? dalga(x + 172, y + 76, -1) : '') + (d ? '' : `<text class="e-cit" x="${x + 90}" y="${y + 132}">çıt yok</text>`);
}

// ---------- hamleler ----------
function duyulan(r, d) {
  const [a, u, s, g] = cevre(S.p.ev, r), l = [];
  if (d & 1) l.push('alttan koku'); if (d & 2) l.push('tavandan damla');
  if ((d & 12) === 12) l.push('iki yandan gümbürtü'); else if (d & 4) l.push('soldan gümbürtü'); else if (d & 8) l.push('sağdan gümbürtü');
  if (!l.length) return 'Çıt yok, damla yok, koku yok.' + ([a, u, s, g].some(q => q >= 0 && S.p.dolu[q] && !S.bul.has(q)) ? ' Bu da bir bilgi.' : '');
  const m = l.join(', '); return m[0].toLocaleUpperCase('tr') + m.slice(1) + ' geliyor.';
}
function ipucu() {
  if (S.ids.length === 1) return S.bul.size ? 'Kalan herkesin yeri belli, kapıları çal!' : 'Artık herkesin yeri belli. Kapıları çal!';
  const n = belliler().length; if (S.p.gece - S.saat === 1) return 'Son saat! Bir daha dinlersek gün ağarır, artık kapıları çal.';
  return n > 1 ? `Bence ${n} dairenin sahibi belli oldu.` : n ? 'Bence bir dairenin sahibi belli oldu.' : '';
}
async function dinleOda(r) {
  const o = oturum; S.mesgul = true; const d = dinle(S.p.ev, S.p.dolu, r); etkiGoster(r, d); ses.dinle(d); hucreler();
  laf.textContent = 'Şşşt…'; await bekle(sakin ? 500 : 1500); if (o !== oturum) return;
  isle(['d', r]); S.mesgul = false; $('#etki').innerHTML = ''; guguk();
  if (S.mod === 'alistirma' && S.adim === 0) S.adim = 1;
  const bitti = S.saat >= S.p.gece && S.bul.size < S.p.odalar.length; if (bitti) S.faz = 'bitti', S.kazandi = false;
  tazele(); kaydet(); evEl.querySelectorAll('.izler i:not(.belirsiz)').forEach(i => i.classList.add('oturdu'));
  if (bitti) return kaybetti();
  soyle(S.mod === 'alistirma' ? 'Alttan koku, sağdan gümbürtü! Koku hep yukarı çıkar, demek kokutan alt katta. Alttaki daireye dokun.' : `${duyulan(r, d)} ${ipucu()}`.trim());
}
async function kapiCal(r, k) {
  const o = oturum; S.mesgul = true; const h = evEl.querySelector(`[data-oda="${r}"]`); h.classList.add('tikla'); ses.kapi(); laf.textContent = 'Tak tak tak…';
  await bekle(sakin ? 250 : 620); if (o !== oturum) return; S.mesgul = false;
  const dogru = isle(['k', r, k]);
  if (!dogru) {
    ses.yanlis(); guguk(); const bitti = S.saat >= S.p.gece; if (bitti) S.faz = 'bitti', S.kazandi = false; tazele(); kaydet(); evEl.querySelector(`[data-oda="${r}"]`).classList.add('yanlis');
    if (bitti) return kaybetti(); return soyle(`Yanlış kapı, ${KOMSU[k].ad} burada oturmuyor. Çaya buyur ettiler, 2 saat gitti.`, true);
  }
  const g = $('#o' + r), perde = g.innerHTML; g.innerHTML = `${ODA[k]}<g class="acil">${perde}</g>`; setTimeout(() => { if (o === oturum) g.querySelector('.acil')?.remove(); }, 900);
  S.sec = null; if (S.mod === 'alistirma') S.adim = Math.max(2, S.adim); const bitti = S.bul.size === S.p.odalar.length; if (bitti) S.faz = 'bitti', S.kazandi = true;
  tazele(); kaydet(); ses.bulundu(k);
  if (bitti) return kazandi();
  soyle(S.mod !== 'alistirma' ? `${KOMSU[k].tam}! ${KOMSU[k].soz}` : S.bul.size === 1 ? 'Bildin! Ses yan komşuya geçer. Sağdan gümbürtü gelmişti, demek gürültücü sağ dairede. Kapısını çal.' : 'Geriye tek kişi ve tek daire kaldı. Onu dinlemeye bile gerek yok!');
}
function guguk() { const s = $('#saat'); s.classList.remove('guk'); void s.offsetWidth; s.classList.add('guk'); setTimeout(() => ses.guguk(), 250); }
function bitisGorunumu() {
  if (S.kazandi) document.body.classList.add('kutlama');
  else { document.body.classList.add('gunagardi'); S.p.odalar.forEach(r => { if (!S.bul.has(r)) { $('#o' + r).innerHTML = ODA[S.p.dolu[r]]; evEl.querySelector(`[data-oda="${r}"]`).innerHTML = `<span class="isim kacan">${KOMSU[S.p.dolu[r]].ad}</span>`; } }); }
}
async function kazandi() {
  const o = oturum; bitisGorunumu(); soyle(S.mod === 'alistirma' ? 'İşte bu kadar! Su da hep aşağı damlar, bak Duran\'ın tavanına. Hazırsan bugünün apartmanına geçelim.' : unvan() + ' Herkes evinde!', true);
  await bekle(1100); if (o !== oturum) return; ses.kazan(); if (S.mod === 'alistirma') { D.alistirma = true; sakla(); return; }
  await bekle(1500); if (o === oturum) sonucAc();
}
async function kaybetti() { const o = oturum; S.sec = null; tazele(); bitisGorunumu(); ses.horoz(); soyle('Ü-ürü-üüü! Gün ağardı, perdeler açıldı.', true); await bekle(2600); if (o === oturum) sonucAc(); }

function odayaBas(r) {
  if (S.mesgul) return; S.isaret = null;
  if (S.faz === 'bitti') { const k = S.p.dolu[r]; return soyle(k ? `${KOMSU[k].tam}. ${KOMSU[k].soz}` : 'Burası boş. Kiralıksa ben tutarım, akustiği güzel.'); }
  const hedef = HEDEF(); if (hedef.oda !== undefined && hedef.oda !== r) return soyle('Önce işaretli daireye dokunalım.');
  if (S.sec === r && !S.bak.has(r) && !(S.mod === 'alistirma' && S.adim)) return dinleOda(r);
  S.sec = S.sec === r ? null : r; ses.sec(); hucreler(); tezgahKur(); if (S.sec === null) return;
  if (S.mod === 'alistirma') return S.adim === 0 ? soyle('Şimdi bir daha dokun, dinleyelim. Yanıp sönen izleri öğreneceğiz.') : S.adim === 1 ? soyle('Komşulara bak: yalnız biri koku çıkarıyor. Ona dokun, kapıyı çalalım.') : soyle(S.p.dolu[r] && !S.bul.has(r) ? 'Peki burada kim oturuyor? Komşuya dokun.' : 'Burada kapısı çalınacak kimse yok.');
  if (S.bul.has(r)) soyle(`${KOMSU[S.p.dolu[r]].tam} burada.${S.bak.has(r) ? '' : ' Yine de kulak verebilirsin.'}`);
  else if (S.bak.has(r)) soyle(`Burayı dinledik: ${duyulan(r, dinle(S.p.ev, S.p.dolu, r)).toLocaleLowerCase('tr')}`);
  else soyle(S.p.dolu[r] ? 'Kapıyı çalmak için komşuya, dinlemek için daireye bir daha dokun.' : 'Boş daire. Bir daha dokun, dinleyelim.');
}
function komsuyaBas(k) {
  if (S.mesgul || S.faz === 'bitti') return; const ad = KOMSU[k].tam, r = S.sec;
  if (S.mod === 'alistirma' && S.adim === 0) return soyle('Kapı çalmadan önce bir kulak verelim. İşaretli daireye dokun.');
  if (r === null || !S.p.dolu[r] || S.bul.has(r)) { // daire seçilmemiş: nerelerde oturabileceğini göster
    const iz = izler(); S.isaret = S.p.odalar.filter(q => !S.bul.has(q) && olabilir(q, k, iz[q] || {})); S.sec = null; hucreler(); tezgahKur(); const l = IZLER.filter(b => k & b).map(b => IZAD[b]);
    return soyle(`${ad}: ${l.length === 3 ? 'koku, su ve ses, hepsi birden' : l.join(' ve ') + ' çıkarır, başka iz bırakmaz'}. İşaretli dairelerden birinde olabilir.`);
  }
  if (!olabilir(r, k)) { const yanlis = (S.yanlis[r] || []).includes(k); return soyle(yanlis ? `O kapıyı çaldık, ${KOMSU[k].ad} orada değil.` : `${ad} buraya uymuyor, duyduklarımıza bak.`); }
  kapiCal(r, k);
}

// ---------- pencereler ----------
const ac = id => { const d = $('#' + id); document.querySelectorAll('dialog[open]').forEach(x => x !== d && x.close()); if (!d.open) d.showModal(); };
const unvan = () => { const f = S.saat - S.p.derece; return !S.kazandi ? 'Gün ağardı!' : f < 0 ? 'Müzeyyen\'i geçtin!' : f === 0 ? 'Müzeyyen\'le başa baş!' : f === 1 ? 'Kulağın delik!' : 'Sabaha yetiştin!'; };
const IM = h => h[0] === 'd' ? '👂' : S.p.dolu[h[1]] === h[2] ? '🚪' : '☕';
function sonucAc() {
  const bul = S.bul.size, top = S.p.odalar.length, k = karne(S.no);
  $('#sonuc').innerHTML = `<button type="button" class="kapat" data-kapat aria-label="Kapat">×</button><h2 id="sonucBaslik">${unvan()}</h2>
    <p class="buyuk">${S.kazandi ? `<b>${S.saat} saat</b> sürdü, saat ${saatYaz(6 - S.p.gece + S.saat)}.` : `Bulduğun komşu: <b>${bul}/${top}</b>.`} Müzeyyen tahmin etmeden ${S.p.derece} saatte buluyor.</p>
    <div class="iz-dizi" aria-hidden="true">${S.h.map(h => `<span class="${h[0] === 'd' ? 'd' : S.p.dolu[h[1]] === h[2] ? 'k' : 'x'}">${h[0] === 'd' ? '<svg viewBox="0 0 24 24"><path d="M7 9a5 5 0 0 1 10 0c0 4-3.500 4.500-4 8a2.600 2.600 0 0 1-5 .5M10 9.500a2 2 0 0 1 4 0c0 1.500-1.500 1.800-1.700 3"/></svg>' : yuz(h[2])}</span>`).join('')}</div>
    ${S.mod === 'gun' ? `<p class="kucuk">${k.seri > 1 ? `${k.seri} gecedir üst üste. ` : ''}Yarın yeni bir apartman var.</p>` : ''}
    <div class="dizi">${S.mod === 'gun' ? '<button type="button" class="dugme" data-paylas>Sonucu paylaş</button><button type="button" class="dugme acik" data-git="sinirsiz">Sınırsız oyna</button>' : `<button type="button" class="dugme" data-boy="${S.b}">Yeni ev</button>${S.b < 2 ? `<button type="button" class="dugme acik" data-boy="${S.b + 1}">Daha büyük ev</button>` : ''}`}</div>`; ac('sonuc');
}
async function paylas(b) {
  const m = `Tıkırtı #${S.no}: ${S.kazandi ? `herkesi ${S.saat} saatte buldum 🌙` : `${S.bul.size}/${S.p.odalar.length} komşu, gün ağardı 🐓`}\n${S.h.map(IM).join('')}\n${location.origin + location.pathname}`;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text: m }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(m); b.textContent = 'Kopyalandı'; } catch { b.textContent = 'Kopyalanamadı'; }
}
function karneAc() {
  const k = karne(gunNo()), cok = Math.max(1, ...k.dagilim);
  $('#karne').innerHTML = `<button type="button" class="kapat" data-kapat aria-label="Kapat">×</button><h2 id="karneBaslik">Karnem</h2>${k.oynanan ? `<dl><div><dt>Gece</dt><dd>${k.oynanan}</dd></div><div><dt>Sabaha yetişen</dt><dd>${k.kazanilan}</dd></div><div><dt>Üst üste</dt><dd>${k.seri}</dd></div><div><dt>En iyi</dt><dd>${k.eniyi === null ? '-' : k.eniyi + ' saat'}</dd></div></dl><h3>Kaç saatte buldun</h3><ol class="cubuk">${k.dagilim.map((n, i) => i ? `<li><span>${i}</span><i style="width:${n / cok * 100}%"></i><b>${n || ''}</b></li>` : '').join('')}</ol>` : '<p>Karnen boş. İlk apartmanını bitirince burası dolacak.</p>'}<p class="kucuk">Karne yalnızca bu tarayıcıda durur.</p>`; ac('karne');
}
$('#kurallar').innerHTML = [[KOKU, 'Koku yukarı çıkar', 'Bir üst kattan duyulur.', '↑'], [SU, 'Su aşağı damlar', 'Bir alt kattan duyulur.', '↓'], [SES, 'Ses yana geçer', 'Soldaki ve sağdaki daireden duyulur.', '↔']].map(([b, a, c, ok]) => `<li class="kural k${b}"><span class="ok">${ok}</span>${izSvg(b)}<b>${a}</b><span>${c}</span></li>`).join('');

function sesYaz() { sesAyarla(D.ses); $('[data-ses]').setAttribute('aria-pressed', D.ses); $('[data-ses-yazi]').textContent = D.ses ? 'Sesi kapat' : 'Sesi aç'; }
document.addEventListener('click', e => {
  const b = e.target.closest('button, a'); if (e.target.matches('dialog')) return e.target.close(); if (!b) return; const v = b.dataset;
  if ('oda' in v) return odayaBas(+v.oda); if ('k' in v) return komsuyaBas(+v.k);
  if ('kapat' in v) return b.closest('dialog').close();
  if ('ses' in v || 'sesYazi' in v) { D.ses = !D.ses; sakla(); sesYaz(); if (D.ses) ses.guguk(); return; }
  if ('paylas' in v) return paylas(b);
  if ('boy' in v || 'git' in v) { document.querySelectorAll('dialog[open]').forEach(d => d.close()); if (v.git !== 'alistirma' && !D.alistirma) { D.alistirma = true; sakla(); } return 'boy' in v ? basla('sinirsiz', +v.boy) : basla(v.git); }
  if (v.ac === 'sonuc') return sonucAc(); if (v.ac === 'karne') return karneAc(); if (v.ac) return ac(v.ac);
});
evEl.addEventListener('keydown', e => { const y = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -S.p.ev.en, ArrowDown: S.p.ev.en }[e.key], r = +e.target.dataset?.oda; if (!y || Number.isNaN(r)) return; e.preventDefault(); if (Math.abs(y) === 1 && Math.floor(r / S.p.ev.en) !== Math.floor((r + y) / S.p.ev.en)) return; evEl.querySelector(`[data-oda="${r + y}"]`)?.focus(); });
addEventListener('keydown', () => document.body.classList.add('klavye')); addEventListener('pointerdown', () => document.body.classList.remove('klavye'), true);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.mod === 'gun' && S.no !== gunNo()) basla('gun'); });
// Müzeyyen imleci izler
if (!sakin) addEventListener('pointermove', e => { for (const g of muz.querySelectorAll('.goz')) { const b = g.parentNode.getBoundingClientRect(), dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160) * (+g.dataset.r || 8); g.style.transform = `translate(${dx / d * k}px, ${dy / d * k}px)`; } }, { passive: true });

sesYaz(); basla(D.alistirma ? 'gun' : 'alistirma');
