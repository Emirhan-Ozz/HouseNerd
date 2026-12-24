// Ebruli: oyunun akışı. Matematik bulmaca.js'te, su motor.js'te.
import { EN, BOY, GOZ, uret, durum, it, gunNo } from './bulmaca.js?v=16';
import { Tekne, zeminHazirla, tekneKur, halkalar, SULAR, SERBEST, BITISLER } from './motor.js?v=16';
import { yildizSvg, minikYildiz, kavanoz, kavanozEn, firca } from './cizim.js?v=16';
import { ses, sesAyarla } from './ses.js?v=16';
import { D, sakla, gunKaydi } from './kayit.js?v=16';

const $ = s => document.querySelector(s), sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
const su = $('#su'), tuval = $('#tuval'), isaret = $('#isaret'), laf = $('#laf'), tezgah = $('#tezgah'), ctx = tuval.getContext('2d');
const bekle = ms => new Promise(r => setTimeout(r, sakin ? Math.min(ms, 60) : ms));
const sec = a => a[Math.floor(Math.random() * a.length)];
const kagitAdi = k => ['1. kâğıt', '2. kâğıt', '3. kâğıt'][k];

/** Şu anki oyun. faz: damla (oyuncu damlatıyor) | akiyor | sonuc | kagit */
const S = { mod: '', faz: 'bos', no: 0 };
let nisan = null;   // fırçanın ucu, oyun birimiyle
let oturum = 0;     // yarıda kalan canlandırmaları susturur

// ---------- Kitre ----------
let kitre = null;
fetch('assets/img/kitre.svg').then(r => r.ok ? r.text() : Promise.reject()).then(t => { $('#kitre').innerHTML = t; kitre = $('#kitre svg'); boyaRengi(); })
  .catch(() => { $('#kitre').innerHTML = '<img src="assets/img/kitre.svg" alt="" width="100%">'; });
const soyle = t => { laf.textContent = t; laf.classList.remove('yeni'); void laf.offsetWidth; laf.classList.add('yeni'); };
let sevinSure;
const sevin = ms => { if (!kitre) return; kitre.classList.remove('uzgun'); kitre.classList.add('zil'); clearTimeout(sevinSure); sevinSure = setTimeout(() => kitre.classList.remove('zil'), ms); };
const uzul = v => kitre?.classList.toggle('uzgun', v);
const boyaRengi = () => { const b = S.bulmaca?.[S.damlalar.length]; const c = S.mod === 'serbest' ? SERBEST.renk[S.boya] : b ? renkOf(b) : '#F1B434'; kitre?.style.setProperty('--boya', c); };
addEventListener('pointermove', e => {
  if (!kitre) return;
  for (const g of kitre.querySelectorAll('.goz')) { const b = g.parentNode.getBoundingClientRect(), dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160) * (+g.dataset.r || 8); g.style.transform = `translate(${dx / d * k}px, ${dy / d * k}px)`; }
}, { passive: true });

// ---------- çizim ----------
let halka = null; // damlanın düştüğü yerden yayılan ışık halkaları
function boyut() {
  const b = su.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2, 1100 / (b.width || 1)), w = Math.max(1, Math.round(b.width * k)), h = Math.max(1, Math.round(b.height * k));
  if (tuval.width !== w || tuval.height !== h) { tuval.width = w; tuval.height = h; }
  ciz();
}
function ciz() {
  if (!S.tekne) return;
  ctx.setTransform(tuval.width / EN, 0, 0, tuval.height / BOY, 0, 0);
  S.tekne.ciz(ctx, S.zemin);
  if (halka) for (let i = 0; i < 3; i++) { const t = halka.t * 1.5 - i * .2; if (t <= 0 || t >= 1) continue; ctx.beginPath(); ctx.arc(halka.x, halka.y, halka.r * .6 + t * 260, 0, 7); ctx.strokeStyle = `rgba(255,255,255,${.34 * (1 - t) ** 1.5})`; ctx.lineWidth = 5 * (1 - t) + 1; ctx.stroke(); }
}
new ResizeObserver(boyut).observe(su);

/** t'yi 0'dan 1'e sür; oturum değişirse yarıda bırak */
const surdur = (ms, f) => new Promise(bitti => {
  const o = oturum; if (sakin) ms = Math.min(ms, 220); let bas = 0;
  const kare = z => { if (o !== oturum) return bitti(false); bas ||= z; const t = Math.min(1, (z - bas) / ms); f(t); t < 1 ? requestAnimationFrame(kare) : bitti(true); };
  requestAnimationFrame(kare);
});

// ---------- işaret katmanı ----------
const renkOf = b => SULAR[S.su].renk[b.renk], adOf = b => SULAR[S.su].renkAd[b.renk];
function isaretKur() {
  isaret.innerHTML = S.mod === 'serbest' ? '<g id="onizle"></g>' : `<g id="gecen">${S.mod === 'alistirma' ? `<g transform="translate(${ALISTIRMA[0].cozum})"><g class="hedef" fill="none"><circle r="${GOZ}" fill="#0b1030" fill-opacity=".4" stroke="#fff" stroke-width="6"/><circle r="${GOZ}" stroke="${renkOf(ALISTIRMA[0])}" stroke-width="3" stroke-dasharray="9 8"/><circle r="5" fill="#fff"/></g></g>` : S.gecen.map((d, i) => `<g transform="translate(${d[0]} ${d[1]})" opacity=".8"><circle r="${GOZ * .62}" fill="#0b1030" fill-opacity=".35" stroke="${renkOf(S.bulmaca[i])}" stroke-width="3.500" stroke-dasharray="7 6"/><text y="7" fill="#fff" style="font-size:20px">${i + 1}</text></g>`).join('')}</g>
    ${S.bulmaca.map((b, i) => `<g transform="translate(${b.yildiz[0]} ${b.yildiz[1]})"><g class="y" data-i="${i}"><circle class="cap" r="${b.r}"/>${yildizSvg(i + 1, renkOf(b))}</g></g>`).join('')}<g id="fark"></g><g id="onizle"></g>`;
  isaret.insertAdjacentHTML('beforeend', `<g id="tarakSekli" opacity="0"><rect x="-70" y="-26" width="860" height="26" rx="8" fill="#A8683A" stroke="#6b3a1c" stroke-width="3"/><rect x="-60" y="-22" width="840" height="6" rx="3" fill="#E9C79A"/>${Array.from({ length: 34 }, (_, i) => `<path d="M${-60 + i * 25.500} 0v34" stroke="#F6EDDC" stroke-width="5" stroke-linecap="round"/>`).join('')}</g><g class="firca" id="firca" opacity="0">${firca}</g>`);
  yildizlariYak();
}
function yildizlariYak() {
  if (S.mod === 'serbest') return;
  const p = durum(S.damlalar, S.bulmaca), n = S.damlalar.length;
  isaret.querySelectorAll('.y').forEach((g, i) => { g.classList.toggle('simdi', i === n && S.faz !== 'sonuc'); g.classList.toggle('tam', i < n && p[i] === 2); g.querySelector('.cap').style.display = i < n ? 'none' : ''; });
}
/** Fırçayı, damlanın boyunu ve eski gözlerin nereye itileceğini göster */
function nisanCiz() {
  const f = $('#firca'), o = $('#onizle'); if (!f) return;
  const gor = nisan && S.faz === 'damla';
  f.setAttribute('opacity', gor ? 1 : 0);
  if (!gor) { o.innerHTML = ''; return; }
  const [x, y] = nisan, serbest = S.mod === 'serbest', b = serbest ? null : S.bulmaca[S.damlalar.length], c = serbest ? SERBEST.renk[S.boya] : renkOf(b);
  f.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.150)`); f.querySelector('.uc').setAttribute('fill', c);
  if (serbest) { o.innerHTML = S.alet === 'biz' ? `<circle cx="${x}" cy="${y}" r="22" fill="none" stroke="#1F2A5A" stroke-width="2.500" stroke-dasharray="5 7" opacity=".6"/>` : ''; return; }
  let s = `<g fill="none"><circle cx="${x}" cy="${y}" r="${b.r}" fill="${c}" fill-opacity=".2" stroke="#fff" stroke-width="5" opacity=".95"/><circle cx="${x}" cy="${y}" r="${b.r}" stroke="${c}" stroke-width="2.500"/><circle cx="${x}" cy="${y}" r="${GOZ}" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-width="2.500" stroke-dasharray="6 5"/>`;
  S.merkez.forEach((m, i) => {
    const p = it(m, nisan, b.r), dx = p[0] - m[0], dy = p[1] - m[1], d = Math.hypot(dx, dy); if (d < 7) return;
    const ux = dx / d, uy = dy / d, k = Math.min(13, d * .6), ok = `M${m[0]} ${m[1]}L${p[0] - ux * k * .7} ${p[1] - uy * k * .7}`, uc = `M${p[0]} ${p[1]}L${p[0] - ux * k - uy * k * .62} ${p[1] - uy * k + ux * k * .62}L${p[0] - ux * k + uy * k * .62} ${p[1] - uy * k - ux * k * .62}Z`, r = renkOf(S.bulmaca[i]);
    s += `<circle cx="${p[0]}" cy="${p[1]}" r="${GOZ * .8}" stroke="${r}" stroke-width="3.500" stroke-dasharray="6 6"/><path d="${ok}" stroke="#0b1030" stroke-width="10" stroke-linecap="round"/><path d="${uc}" fill="#0b1030" stroke="#0b1030" stroke-width="6" stroke-linejoin="round"/><path d="${ok}" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="${uc}" fill="#fff" stroke="none"/>`;
  });
  o.innerHTML = s + '</g>';
}

// ---------- kâğıda başla ----------
const zeminler = new Map();
/** Yeni bulmaca kur. kimlik: { mod, k: kâğıt (zorluk), s: tohum, u: su rengi } */
function basla(kimlik) {
  oturum++; halka = null; Object.assign(S, { gecen: [], damlalar: [], merkez: [], sonucP: null, bitis: 0, sayi: 1, basili: null }, kimlik);
  uzul(false);
  if (S.mod === 'gun') { S.no = gunNo(); S.s = S.no; S.u = S.k; S.sayi = gunKaydi(S.no)[S.k].n; }
  S.su = S.u; S.zemin = SULAR[S.u].zemin;
  S.bulmaca = S.mod === 'alistirma' ? ALISTIRMA : uret(S.s, S.k);
  const ad = `${S.s}-${S.k}-${S.u}`; if (!zeminler.has(ad)) { if (zeminler.size > 6) zeminler.clear(); zeminler.set(ad, zeminHazirla(S.s * 10 + S.k, S.u)); }
  S.temiz = zeminler.get(ad); S.tekne = S.temiz.kopya(); S.faz = 'damla';
  su.classList.remove('dur'); isaretKur(); boyut(); tezgahKur(); ipKur(); boyaRengi(); sozSirasi();
}
/** Suyu tazele: aynı yıldızlar, temiz su. Geçen seferki damlaların yeri soluk kalır. */
function tazele() {
  if (S.faz === 'damla' && !S.damlalar.length) return soyle('Su zaten temiz. Fırçayı teknenin üstünde gezdir.');
  if (S.damlalar.length) { S.gecen = S.damlalar.map(d => d.yer); if (S.mod !== 'alistirma') S.sayi++; if (S.mod === 'gun') { gunKaydi(S.no)[S.k].n = S.sayi; sakla(); } }
  oturum++; halka = null; Object.assign(S, { damlalar: [], merkez: [], sonucP: null, bitis: 0, basili: null, faz: 'damla', tekne: S.temiz.kopya() });
  ses.su(); uzul(false); su.classList.remove('dur'); isaretKur(); ciz(); tezgahKur(); boyaRengi(); nisanCiz();
  soyle(S.mod === 'alistirma' ? 'Baştan alalım. Kırmızı, yanıp sönen halkaya.' : 'Su tertemiz. Soluk halkalar, geçen seferki damlaların.');
}
function sozSirasi() {
  const n = S.damlalar.length, b = S.bulmaca[n]; if (!b) return;
  if (S.mod === 'alistirma') return soyle(n ? 'Şimdi maviyi tam kendi yıldızına. Kırmızıyı izle, itilecek!' : 'Mavi düşünce kırmızıyı itecek. O yüzden kırmızıyı yıldızına değil, yanıp sönen halkaya damlat.');
  if (!n && S.mod === 'gun' && gunKaydi(S.no)[S.k].t) return soyle(gunKaydi(S.no).every(g => g.t) ? 'Bugünün üç kâğıdı da asıldı, yarın yenileri var. İstersen menüden Sınırsız\'a geç.' : 'Bu kâğıt ipte asılı. İstersen temiz suda yeniden dene.');
  if (n === S.bulmaca.length - 1) return soyle(`Son damla: ${adOf(b)}. Onu itecek kimse kalmadı, tam yıldızına.`);
  soyle(n ? `Sıra ${adOf(b)} boyada. Arkasından ${S.bulmaca.length - n - 1} damla daha gelecek.` : `Önce ${adOf(b)}. Sonrakiler onu dışarı itecek, yıldızının biraz içerisine damlat.`);
}
/** İki damlalık ders: mavi, kırmızıyı yıldızına iter */
const ALISTIRMA = (() => { const mavi = [400, 500], kirmizi = [252, 430], d = Math.hypot(148, 70), k = Math.sqrt(1 - 118 * 118 / (d * d)); return [{ yildiz: kirmizi, r: 66, renk: 0, cozum: [400 - 148 * k, 500 - 70 * k] }, { yildiz: mavi, r: 118, renk: 4, cozum: mavi }]; })();

// ---------- damla ----------
async function birak(x, y) {
  if (S.faz !== 'damla') return;
  x = Math.round(Math.max(0, Math.min(EN, x))); y = Math.round(Math.max(0, Math.min(BOY, y)));
  const n = S.damlalar.length, b = S.bulmaca[n], o = oturum; S.faz = 'akiyor';
  $('#firca').classList.add('bas'); $('#onizle').innerHTML = ''; if (S.mod === 'alistirma') $('#gecen').innerHTML = ''; ses.damla(n, b.r);
  const d = S.tekne.damlaBaslat(x, y, b.r, halkalar(renkOf(b), b.r)); halka = { x, y, r: b.r, t: 0 };
  S.damlalar.push({ yer: [x, y], r: b.r }); S.merkez = S.merkez.map(m => it(m, [x, y], b.r)); S.merkez.push([x, y]); rafYenile();
  setTimeout(() => $('#firca')?.classList.remove('bas'), 160);
  if (!await surdur(1150, t => { d.kare(1 - (1 - Math.min(1, t * 1.15)) ** 3); halka.t = t; ciz(); })) return;
  d.bitir(); halka = null; ciz();
  const onceki = isaret.querySelectorAll('.y.tam').length; yildizlariYak(); if (isaret.querySelectorAll('.y.tam').length > onceki) ses.goz(n);
  if (S.damlalar.length < S.bulmaca.length) { S.faz = 'damla'; yildizlariYak(); boyaRengi(); sozSirasi(); nisanCiz(); return; }
  await bekle(350); if (o === oturum) degerlendir();
}
async function degerlendir() {
  const o = oturum, p = S.sonucP = durum(S.damlalar, S.bulmaca), tam = p.filter(v => v === 2).length, hepsi = tam === p.length;
  S.faz = 'sonuc'; S.sonTekne = S.tekne.kopya(); su.classList.add('dur'); nisanCiz(); yildizlariYak();
  const y = [...isaret.querySelectorAll('.y')];
  // kaçanlarda yıldızdan göze giden çizgi: ne kadar, ne yöne kaymış
  for (let i = 0; i < p.length; i++) {
    y[i].classList.add('patla', ['kacti', 'yarim', 'tam'][p[i]]); [ses.kacti, ses.yarim, () => ses.goz(i)][p[i]]();
    if (p[i] < 2) { const [a, b] = S.bulmaca[i].yildiz, [c, d] = S.merkez[i]; $('#fark').insertAdjacentHTML('beforeend', `<g fill="none" stroke-linecap="round"><path d="M${a} ${b}L${c} ${d}" stroke="#0b1030" stroke-width="10"/><path d="M${a} ${b}L${c} ${d}" stroke="#fff" stroke-width="5" stroke-dasharray="1 11"/><circle cx="${c}" cy="${d}" r="9" fill="${renkOf(S.bulmaca[i])}" stroke="#fff" stroke-width="4"/></g>`); }
    await bekle(330); if (o !== oturum) return;
  }
  if (S.mod === 'gun') { const g = gunKaydi(S.no)[S.k], puan = q => q.reduce((a, v) => a + v, 0); if (!g.p || puan(p) > puan(g.p)) { g.p = p; g.i = S.sayi; } g.n = S.sayi + 1; sakla(); ipKur(); }
  if (S.mod === 'alistirma') {
    if (hepsi) { D.alistirma = true; sakla(); sevin(1800); ses.usta(); soyle('Gördün mü? Mavi itti, kırmızı yıldızına oturdu. Bütün iş bu.'); }
    else soyle(p[1] < 2 ? 'Maviyi tam 2 numaralı yıldıza damlatmalısın. Bir daha!' : 'Kırmızı kaçtı. Onu halkanın tam ortasına damlat.');
    return tezgahKur();
  }
  if (hepsi) { sevin(2600); ses.usta(); soyle(S.sayi === 1 ? 'İlk suda! Antenlerim diken diken oldu.' : sec(['Hepsi gözünde! Bunu duvara asarım.', 'Tam isabet! Su seni dinledi.', 'Oldu! Şimdi kâğıdı yatır.'])); }
  else if (tam) soyle(`${p.length} yıldızın ${tam} tanesi gözünde. Çizgiler, ötekilerin ne kadar kaydığını gösteriyor.`);
  else { uzul(true); soyle('Su bildiğini okudu. Yine de güzel bir ebru oldu. Suyu tazeleyelim mi?'); }
  tezgahKur();
}

// ---------- son dokunuş ve kâğıt ----------
async function bitisSec(i) {
  if (S.faz !== 'sonuc' && !(S.mod === 'serbest' && S.faz === 'damla')) return;
  const donus = S.faz; if (donus === 'damla') { if (!S.o.length) return soyle('Önce biraz boya damlat, sonra tarayalım.'); if (!S.bitis) S.sonTekne = S.tekne.kopya(); }
  const o = ++oturum; S.bitis = i; S.tekne = S.sonTekne.kopya(); S.faz = 'akiyor'; nisanCiz(); ciz();
  tezgah.querySelectorAll('[data-bitis]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.bitis === i));
  isaret.querySelectorAll('.y, #fark').forEach(g => { g.style.transition = 'opacity .3s'; g.style.opacity = i ? 0 : 1; });
  const tarakS = $('#tarakSekli');
  for (const f of BITISLER[i].adimlar) {
    const d = S.tekne.bukBaslat(f); ses.tarak();
    const tamam = await surdur(1000, t => { d.kare(t); tarakS.setAttribute('opacity', Math.min(1, t * 8, (1 - t) * 8)); tarakS.setAttribute('transform', `translate(0 ${-40 + t * 1000})`); ciz(); });
    if (!tamam) return; d.bitir();
  }
  if (o !== oturum) return; tarakS.setAttribute('opacity', 0); ciz(); S.faz = donus;
}
async function yatir() {
  if (S.faz !== 'sonuc' && !(S.mod === 'serbest' && S.faz === 'damla' && S.o.length)) return;
  oturum++; S.faz = 'kagit'; nisanCiz(); tezgah.querySelectorAll('button').forEach(b => { b.disabled = true; });
  const k = { t: Date.now(), m: S.mod, b: S.bitis };
  if (S.mod === 'serbest') k.o = S.o; else Object.assign(k, { s: S.s, k: S.k, u: S.u, d: S.damlalar.flatMap(d => d.yer), p: S.sonucP, n: S.sayi });
  D.defter.push(k); S.basili = k; if (S.mod === 'gun') gunKaydi(S.no)[S.k].t = k.t; sakla();
  const kagit = $('#ortuKagit'); kagit.className = 'ortu-kagit iner'; ses.kagit(); await bekle(850);
  kagit.className = 'ortu-kagit kalkar'; ses.kagit(); await bekle(380);
  baski(k, true); kagit.className = 'ortu-kagit'; ipKur();
}

// ---------- defterdeki ebruyu çiz ----------
let gren;
function grenYap() { const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'), d = x.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 11; } x.putImageData(d, 0, 0); return c; }
function kayitCiz(c, k, w) {
  const { tekne, zemin } = tekneKur(k, k.m === 'serbest' ? null : uret(k.s, k.k)); c.width = w; c.height = Math.round(w * BOY / EN);
  const x = c.getContext('2d'); x.setTransform(w / EN, 0, 0, w / EN, 0, 0); tekne.ciz(x, zemin); x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = x.createPattern(gren ||= grenYap(), 'repeat'); x.fillRect(0, 0, w, c.height);
}
const tarih = t => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
const kayitAdi = k => k.m === 'serbest' ? 'Serbest ebru' : k.m === 'gun' ? `Ebruli #${k.s}, ${kagitAdi(k.k)}` : `Sınırsız, ${ZOR[k.k]}`;
const ZOR = ['kolay', 'orta', 'zor'];

function baski(k, yeni) {
  const d = $('#baski'), tam = k.p?.filter(v => v === 2).length, hepsi = k.p && tam === k.p.length;
  const sonraki = k.m === 'gun' && k.s === gunNo() ? [0, 1, 2].find(i => i !== k.k && !gunKaydi(k.s)[i].t) : undefined;
  const aciklama = !k.p ? 'Bu desenin başka eşi yok.' : `${hepsi ? 'Her yıldız gözünde.' : `${k.p.length} yıldızdan ${tam} tanesi gözünde.`} ${k.n}. suda.${yeni && k.m === 'gun' && sonraki === undefined ? ' Bugünün kâğıtları bitti, yarın üç yenisi var.' : ''}`;
  d.innerHTML = `<button type="button" class="kapat" data-kapat aria-label="Kapat">×</button><div class="baski"><div class="resim"><canvas role="img" aria-label="${kayitAdi(k)}"></canvas></div><div>
    <h2>${yeni && hepsi ? 'Usta işi!' : kayitAdi(k)}</h2>${k.p ? `<div class="yildizlar">${k.p.map(minikYildiz).join('')}</div>` : ''}<p>${aciklama}</p>
    <div class="dizi">${yeni && sonraki !== undefined ? `<button type="button" class="dugme" data-kagit="${sonraki}">${kagitAdi(sonraki)[0]}. kâğıda geç</button>` : ''}${yeni && k.m === 'sinirsiz' ? '<button type="button" class="dugme" data-git="sinirsiz">Yeni su</button>' : ''}${yeni && k.m === 'serbest' ? '<button type="button" class="dugme" data-git="serbest">Yeni tekne</button>' : ''}
    ${yeni && k.m === 'gun' && sonraki === undefined ? '<button type="button" class="dugme" data-git="sinirsiz">Sınırsız oyna</button>' : ''}
    <button type="button" class="dugme acik" data-paylas="${k.t}">Resmi paylaş</button>${k.m === 'gun' ? `<button type="button" class="dugme acik" data-kopya="${k.s}">Sonucu kopyala</button>` : ''}
    ${yeni ? '<button type="button" class="dugme acik" data-ac="defter">Defterime bak</button>' : `<button type="button" class="dugme acik" data-sil="${k.t}">Defterden çıkar</button>`}</div></div></div>`;
  if (!d.open) d.showModal();
  kayitCiz(d.querySelector('canvas'), k, 900);
}
// kâğıt kapanınca tekneye dön: yeni bir şey seçilmediyse aynı kâğıdın sonucu durur
$('#baski').addEventListener('close', () => { if (S.faz === 'kagit') { if (S.mod === 'serbest') serbest(); else { S.faz = 'sonuc'; tezgahKur(); } } });

let defterOturum = 0;
async function defterAc() {
  const d = $('#defter'), l = [...D.defter].reverse(), o = ++defterOturum;
  d.innerHTML = `<button type="button" class="kapat" data-kapat aria-label="Kapat">×</button><h2>Defterim</h2>${l.length ? `<div class="sergi">${l.map(k => `<button type="button" data-kayit="${k.t}"><canvas></canvas>${kayitAdi(k)}<br>${tarih(k.t)}</button>`).join('')}</div>` : '<p>Defterin boş. Yatırdığın her kâğıt buraya asılır.</p>'}`;
  if (!d.open) d.showModal();
  for (const [i, c] of [...d.querySelectorAll('canvas')].entries()) { if (o !== defterOturum || !d.open) return; kayitCiz(c, l[i], 260); await new Promise(r => setTimeout(r)); }
}

// ---------- ip: günün üç kâğıdı ----------
const asili = {};
function ipKur() {
  const no = gunNo(), g = gunKaydi(no);
  $('#ip').innerHTML = g.map((x, i) => `<li><button type="button" class="yaprak" data-kagit="${i}" ${S.mod === 'gun' && S.k === i ? 'aria-current="true"' : ''} aria-label="${kagitAdi(i)}${x.p ? `, ${x.p.filter(v => v === 2).length} yıldız gözde` : ''}"><span class="k">${i + 1}</span><span class="yildizlar">${(x.p || []).map(minikYildiz).join('')}</span></button></li>`).join('');
  g.forEach((x, i) => { const k = x.t && D.defter.find(q => q.t === x.t); if (!k) return; const h = $(`#ip [data-kagit="${i}"] .k`); if (asili[i]?.t !== k.t) { const c = document.createElement('canvas'); kayitCiz(c, k, 170); asili[i] = { t: k.t, c }; } h.append(asili[i].c); });
}

// ---------- tezgâh: raf, düğmeler ----------
const raf = () => `<ol class="raf" aria-label="Boya sırası">${S.bulmaca.map((b, i) => `<li class="kavanoz ${i < S.damlalar.length ? 'bitti' : i === S.damlalar.length ? 'simdi' : ''}" style="flex:${kavanozEn(b.r)} 1 0;max-width:calc(${kavanozEn(b.r)}px * var(--kav, 1))" aria-label="${i + 1}. ${adOf(b)}">${kavanoz(renkOf(b), b.r, i + 1, adOf(b), i < S.damlalar.length ? 'bitti' : '')}</li>`).join('')}</ol>`;
const bitisler = () => `<div><p class="etiket">Son dokunuş</p><div class="sec">${BITISLER.map((b, i) => `<button type="button" data-bitis="${i}" aria-pressed="${S.bitis === i}">${b.ad}</button>`).join('')}</div></div>`;
const TAZE = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.600-5.900M20 3v4.500h-4.500"/></svg>';
function rafYenile() { tezgah.classList.add('basladi'); const r = tezgah.querySelector('.raf'); if (r) r.outerHTML = raf(); }
function tezgahKur() {
  const b = $('#baslik'); document.body.dataset.mod = S.mod;
  document.querySelectorAll('.ust [data-git]').forEach(q => q.dataset.git === S.mod ? q.setAttribute('aria-current', 'true') : q.removeAttribute('aria-current'));
  if (S.mod === 'serbest') { b.innerHTML = 'Serbest tekne<small>Yıldız yok, kural yok.</small>'; return serbestTezgah(); }
  b.innerHTML = S.mod === 'gun' ? `${kagitAdi(S.k)}<small>Ebruli #${S.no}, ${S.sayi}. su</small>` : S.mod === 'alistirma' ? 'Alıştırma<small>İki damla</small>' : `Sınırsız<small>${S.sayi}. su</small>`;
  const zor = S.mod === 'sinirsiz' ? `<div class="sec zor">${ZOR.map((z, i) => `<button type="button" data-zor="${i}" aria-pressed="${S.k === i}">${z[0].toUpperCase() + z.slice(1)}</button>`).join('')}<button type="button" data-git="sinirsiz">Başka su</button></div>` : '';
  if (S.faz === 'sonuc') {
    const hepsi = S.sonucP.every(v => v === 2);
    if (S.mod === 'alistirma') tezgah.innerHTML = `<div class="dizi">${hepsi ? '<button type="button" class="dugme" data-git="gun">Günün kâğıdına geç</button>' : ''}<button type="button" class="dugme ${hepsi ? 'acik' : ''}" data-tazele>Bir daha</button></div>`;
    else if (S.basili) tezgah.innerHTML = `<div class="dizi"><button type="button" class="dugme" data-kayit="${S.basili.t}">Kâğıda bak</button><button type="button" class="dugme acik" data-tazele>Suyu tazele</button></div>`;
    else tezgah.innerHTML = `${bitisler()}<div class="dizi"><button type="button" class="dugme ${hepsi ? '' : 'acik'}" data-yatir>Kâğıdı yatır</button><button type="button" class="dugme ${hepsi ? 'acik' : ''}" data-tazele>Suyu tazele</button></div>`;
  } else tezgah.innerHTML = `${zor}<div class="sira">${raf()}</div>${S.mod === 'alistirma' ? '<div class="dizi"><button type="button" class="dugme acik" data-git="gun">Alıştırmayı geç</button></div>' : `<div class="dizi"><button type="button" class="dugme acik" data-tazele aria-label="Suyu tazele">${TAZE}Suyu tazele</button></div>`}`;
  tezgah.className = `tezgah ${S.faz === 'sonuc' || S.mod === 'alistirma' ? '' : 'oyna'}`;
}

// ---------- serbest tekne ----------
function serbest() {
  oturum++; halka = null; uzul(false);
  Object.assign(S, { mod: 'serbest', faz: 'damla', bulmaca: null, damlalar: [], merkez: [], gecen: [], o: [], geri: [], bitis: 0, boya: S.boya ?? 1, alet: 'damla', zemin: SERBEST.zemin, tekne: new Tekne(6), zilNo: 0 });
  su.classList.remove('dur'); isaretKur(); boyut(); tezgahKur(); ipKur(); boyaRengi(); soyle('Basılı tuttukça damla büyür. Bizle de suyu çizebilirsin.');
}
function serbestTezgah() {
  tezgah.innerHTML = `<div class="boyalar" role="group" aria-label="Boyalar">${SERBEST.renk.map((c, i) => `<button type="button" data-boya="${i}" style="--c:${c}" ${i === 7 ? 'data-su' : ''} aria-pressed="${S.boya === i}" aria-label="${SERBEST.renkAd[i]}" title="${SERBEST.renkAd[i]}"></button>`).join('')}</div>
    <div class="sec" role="group" aria-label="Alet"><button type="button" data-alet="damla" aria-pressed="${S.alet === 'damla'}">Damla</button><button type="button" data-alet="biz" aria-pressed="${S.alet === 'biz'}">Biz</button><button type="button" data-geri>Geri al</button><button type="button" data-temizle>Temizle</button></div>
    <div class="son">${bitisler()}<div class="dizi"><button type="button" class="dugme" data-yatir>Kâğıdı yatır</button></div></div>`; tezgah.className = 'tezgah';
}
/** Serbest teknede bir hareketten önce: geri almak için sakla, son dokunuş uygulanmışsa önce onu kaldır */
function serbestHazir() {
  if (S.bitis) { S.tekne = S.sonTekne.kopya(); S.bitis = 0; tezgah.querySelectorAll('[data-bitis]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bitis === '0')); ciz(); }
  if (S.o.length > 1400 || S.tekne.nokta > 120000) { soyle('Su boyaya doydu. Kâğıdı yatır, yenisini açalım.'); return false; }
  S.geri.push([S.tekne.kopya(), S.o.slice()]); if (S.geri.length > 30) S.geri.shift(); return true;
}
let buyuyen = null, bizSon = null;
function serbestBas(p) {
  if (S.faz !== 'damla' || !serbestHazir()) return;
  if (S.alet === 'biz') { bizSon = p; return; }
  const [x, y] = p.map(Math.round), o = oturum, d = S.tekne.damlaBaslat(x, y, 120, [[120, SERBEST.renk[S.boya]]]); let bas = 0; ses.damla(S.zilNo++, 60);
  $('#firca').classList.add('bas');
  const bu = buyuyen = { d, x, y, r: 14 };
  const kare = z => { if (buyuyen !== bu || o !== oturum) return; bas ||= z; buyuyen.r = Math.min(120, 14 + (z - bas) * .085); d.kare((buyuyen.r / 120) ** 2); ciz(); requestAnimationFrame(kare); };
  requestAnimationFrame(kare);
}
let cizBekler = false;
function serbestSur(p) {
  if (!bizSon) return;
  const n = Math.min(12, Math.ceil(Math.hypot(p[0] - bizSon[0], p[1] - bizSon[1]) / 12));
  for (let i = 0; i < n; i++) { const x = Math.round(bizSon[0] + (p[0] - bizSon[0]) * i / n), y = Math.round(bizSon[1] + (p[1] - bizSon[1]) * i / n), dx = Math.round((p[0] - bizSon[0]) / n * 10) / 10, dy = Math.round((p[1] - bizSon[1]) / n * 10) / 10; S.tekne.surt(x, y, dx, dy); S.o.push([1, x, y, dx, dy]); }
  bizSon = p; if (!cizBekler) { cizBekler = true; requestAnimationFrame(() => { cizBekler = false; ciz(); }); }
}
function serbestBirak() {
  bizSon = null; $('#firca')?.classList.remove('bas');
  if (!buyuyen) return; const { d, x, y, r } = buyuyen, R = Math.round(r); buyuyen = null; d.bitir((R / 120) ** 2); S.o.push([0, x, y, R, S.boya]); ciz();
}

// ---------- fırçayı tutmak ----------
const yer = e => { const b = su.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * EN, (e.clientY - b.top) / b.height * BOY]; };
/** Parmak damlayı örtmesin: dokunmatikte fırçanın ucu parmağın biraz üstündedir */
const uc = e => { const [x, y] = yer(e); if (e.pointerType !== 'touch' || (S.mod === 'serbest' && S.alet === 'biz')) return [x, y]; const k = EN / su.getBoundingClientRect().width; return [x - 26 * k, y - 46 * k]; };
const icinde = ([x, y]) => x >= -14 && x <= EN + 14 && y >= -14 && y <= BOY + 14;
let basili = null;
su.addEventListener('pointerdown', e => { if (e.button || (basili && !e.isPrimary)) return; e.preventDefault(); su.focus({ preventScroll: true }); su.setPointerCapture(e.pointerId); basili = { id: e.pointerId, t: performance.now() }; nisan = uc(e); nisanCiz(); if (S.mod === 'serbest') serbestBas(nisan); });
su.addEventListener('pointermove', e => { if (basili ? e.pointerId !== basili.id : e.pointerType === 'touch') return; const p = uc(e); nisan = icinde(p) ? p : null; if (S.mod === 'serbest' && basili) serbestSur(p); nisanCiz(); });
su.addEventListener('pointerup', e => {
  if (basili?.id !== e.pointerId) return; const sure = performance.now() - basili.t, p = uc(e); basili = null;
  if (S.mod === 'serbest') serbestBirak();
  else if (icinde(p)) { if (e.pointerType === 'touch' && sure < 170) soyle('Parmağını basılı tut, kaydır, yerini bulunca bırak.'); else birak(...p); }
  if (e.pointerType === 'touch') { nisan = null; if (S.faz === 'damla') nisanCiz(); else $('#firca').setAttribute('opacity', 0); }
});
su.addEventListener('pointercancel', () => { basili = null; serbestBirak(); nisan = null; nisanCiz(); });
su.addEventListener('pointerleave', () => { if (!basili) { nisan = null; nisanCiz(); } });
su.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', () => document.body.classList.add('klavye')); addEventListener('pointerdown', () => document.body.classList.remove('klavye'), true);
su.addEventListener('keydown', e => {
  const y = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (y) { const k = e.shiftKey ? 2 : 12, [a, b] = nisan || [EN / 2, BOY / 2]; nisan = [Math.max(0, Math.min(EN, a + y[0] * k)), Math.max(0, Math.min(BOY, b + y[1] * k))]; nisanCiz(); e.preventDefault(); }
  else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (!nisan) { nisan = [EN / 2, BOY / 2]; return nisanCiz(); } if (S.mod === 'serbest') { if (S.alet === 'damla') serbestBas(nisan); } else birak(...nisan); }
});
su.addEventListener('keyup', e => { if (S.mod === 'serbest' && (e.key === ' ' || e.key === 'Enter')) serbestBirak(); });

// ---------- paylaşma ----------
async function paylas(k, dugme) {
  const w = 1080, h = 1350, c = document.createElement('canvas'), e = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); kayitCiz(e, k, 816);
  x.fillStyle = '#FBE9C2'; x.fillRect(0, 0, w, h);
  x.save(); x.translate(w / 2, 575); x.rotate(-.018); x.shadowColor = 'rgba(90,45,15,.42)'; x.shadowBlur = 44; x.shadowOffsetY = 20; x.fillStyle = '#fff'; x.fillRect(-436, -538, 872, 1076); x.shadowColor = 'transparent'; x.drawImage(e, -408, -510); x.restore();
  x.fillStyle = '#1F2A5A'; x.textBaseline = 'middle'; x.font = '400 62px "Dela Gothic One", sans-serif'; x.fillText('Ebruli', 118, 1212); x.font = '600 34px Rubik, sans-serif'; x.fillText(k.m === 'gun' ? `#${k.s}, ${kagitAdi(k.k)}` : tarih(k.t), 118, 1272);
  (k.p || []).forEach((v, i, a) => { const X = w - 150 - (a.length - 1 - i) * 74; x.save(); x.translate(X, 1236); x.beginPath(); for (let j = 0; j < 10; j++) { const q = (-90 + j * 36) * Math.PI / 180, r = j % 2 ? 15 : 30; x.lineTo(Math.cos(q) * r, Math.sin(q) * r); } x.closePath(); x.lineJoin = 'round'; x.lineWidth = 7; x.strokeStyle = '#1F2A5A'; x.stroke(); x.fillStyle = '#fff'; x.fill(); if (v) { x.clip(); x.fillStyle = '#F1B434'; x.fillRect(-32, -32, v === 2 ? 64 : 32, 64); } x.restore(); });
  const blob = await new Promise(r => c.toBlob(r, 'image/png')), dosya = new File([blob], `ebruli-${k.m === 'gun' ? `${k.s}-${k.k + 1}` : k.t}.png`, { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [dosya] })) { try { await navigator.share({ files: [dosya], title: 'Ebruli' }); } catch { /* vazgeçti */ } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = dosya.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); dugme.textContent = 'Resim indirildi';
}
async function kopyala(no, dugme) {
  const satir = gunKaydi(no).map((g, i) => `${i + 1}. kâğıt ${g.p ? g.p.map(v => ['💧', '✨', '⭐'][v]).join('') + ` ${g.i || g.n}. suda` : '⬜'}`), adres = /^(localhost|127\.|\[)/.test(location.hostname) ? '' : '\n' + location.origin + location.pathname;
  try { await navigator.clipboard.writeText(`Ebruli #${no}\n${satir.join('\n')}${adres}`); dugme.textContent = 'Kopyalandı'; } catch { dugme.textContent = 'Kopyalanamadı'; }
}

// ---------- nasıl oynanır: canlı gösteri ----------
let gosteriNo = 0;
async function gosteri() {
  const no = ++gosteriNo, d = $('#nasil'), c = $('#gosteri'), x = c.getContext('2d'), k = Math.min(devicePixelRatio || 1, 2); c.width = 360 * k; c.height = 300 * k;
  const zemin = zeminHazirla(5, 0), kir = SULAR[0].renk[0], mav = SULAR[0].renk[4], surer = () => no === gosteriNo && d.open;
  const yildiz = (X, Y, r, n, yanik) => { x.save(); x.translate(X, Y); x.beginPath(); for (let j = 0; j < 10; j++) { const q = (-90 + j * 36) * Math.PI / 180, R = j % 2 ? 13 : 25; x.lineTo(Math.cos(q) * R, Math.sin(q) * R); } x.closePath(); x.lineJoin = 'round'; x.strokeStyle = '#fffdf6'; x.lineWidth = yanik ? 20 : 14; x.stroke(); x.fillStyle = x.strokeStyle = r; x.lineWidth = 6; x.stroke(); x.fill(); x.fillStyle = '#1a1033'; x.font = '800 25px Rubik, sans-serif'; x.textAlign = 'center'; x.fillText(n, 0, 9); x.restore(); };
  const [a, b] = ALISTIRMA;
  while (surer()) {
    let t = zemin.kopya(); const kare = yanik => { x.setTransform(k * .72, 0, 0, k * .72, -76 * k * .72, -300 * k * .72); t.ciz(x, SULAR[0].zemin); yildiz(...a.yildiz, kir, 1, yanik); yildiz(...b.yildiz, mav, 2, yanik); };
    const sur = async (D_, ms) => { const bas = performance.now(); for (;;) { const q = Math.min(1, (performance.now() - bas) / ms); D_.kare(1 - (1 - q) ** 3); kare(false); if (q === 1 || !surer()) break; await new Promise(requestAnimationFrame); } D_.bitir(); };
    kare(false); await bekle(900); if (!surer()) return;
    await sur(t.damlaBaslat(...a.cozum, a.r, halkalar(kir, a.r)), 900); await bekle(900); if (!surer()) return;
    await sur(t.damlaBaslat(...b.cozum, b.r, halkalar(mav, b.r)), 1500); kare(true); await bekle(2300);
    if (sakin) return;
  }
}

// ---------- düğmeler ----------
const kapatHepsi = () => document.querySelectorAll('dialog[open]').forEach(d => d.close());
function git(nereye) {
  if (nereye === 'gun') { const g = gunKaydi(gunNo()), i = g.findIndex(x => !x.t); return basla({ mod: 'gun', k: i < 0 ? 0 : i }); }
  if (nereye === 'sinirsiz') { const s = 100000 + Math.floor(Math.random() * 9e8); return basla({ mod: 'sinirsiz', k: S.mod === 'sinirsiz' ? S.k : 0, s, u: s % 3 }); }
  if (nereye === 'alistirma') return basla({ mod: 'alistirma', k: 0, s: 5, u: 0 });
  if (nereye === 'serbest') return serbest();
}
document.addEventListener('click', e => {
  const b = e.target.closest('button, a'); if (!b) { if (e.target.matches?.('dialog')) e.target.close(); return; }
  const v = b.dataset;
  if ('kapat' in v) return b.closest('dialog').close();
  if (v.git) { S.faz = 'gecis'; kapatHepsi(); return git(v.git); }
  if (v.kagit) { S.faz = 'gecis'; kapatHepsi(); return basla({ mod: 'gun', k: +v.kagit }); }
  if (v.zor) { S.k = +v.zor; return git('sinirsiz'); }
  if (v.ac) { if (S.faz === 'kagit') S.faz = 'bitti'; const oncekiFaz = S.faz; kapatHepsi(); if (oncekiFaz === 'bitti') { if (S.mod === 'serbest') serbest(); else { S.faz = 'sonuc'; tezgahKur(); } } if (v.ac === 'defter') return defterAc(); $('#' + v.ac).showModal(); if (v.ac === 'nasil') gosteri(); return; }
  if ('ses' in v) { D.ses = !D.ses; sesAyarla(D.ses); sakla(); document.querySelectorAll('[data-ses]').forEach(q => q.setAttribute('aria-pressed', D.ses)); if (D.ses) ses.goz(1); return; }
  if ('tazele' in v) return tazele();
  if ('yatir' in v) return yatir();
  if (v.bitis) return bitisSec(+v.bitis);
  if (v.kayit) { const k = D.defter.find(q => q.t === +v.kayit); $('#defter').close(); return baski(k, false); }
  if (v.sil && !v.emin) { v.emin = 1; b.textContent = 'Geri gelmez, çıkar'; return; }
  if (v.sil) { D.defter = D.defter.filter(q => q.t !== +v.sil); sakla(); $('#baski').close(); ipKur(); return defterAc(); }
  if (v.paylas) return paylas(D.defter.find(q => q.t === +v.paylas), b);
  if (v.kopya) return kopyala(+v.kopya, b);
  if (v.boya) { S.boya = +v.boya; S.alet = 'damla'; boyaRengi(); return serbestTezgah(); }
  if (v.alet) { S.alet = v.alet; return serbestTezgah(); }
  if ('temizle' in v) { if (!S.o.length) return soyle('Tekne zaten temiz.'); S.geri.push([(S.bitis ? S.sonTekne : S.tekne).kopya(), S.o]); S.bitis = 0; S.o = []; S.tekne = new Tekne(6); ciz(); serbestTezgah(); return soyle('Tertemiz su. Vazgeçersen "Geri al"a bas.'); }
  if ('geri' in v) { const g = S.geri.pop(); if (!g) return soyle('Geri alınacak bir şey yok.'); if (S.bitis) S.bitis = 0; S.tekne = g[0]; S.o = g[1]; ciz(); return serbestTezgah(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.mod === 'gun' && S.no !== gunNo()) basla({ mod: 'gun', k: 0 }); });

// ---------- açılış ----------
sesAyarla(D.ses); document.querySelectorAll('[data-ses]').forEach(q => q.setAttribute('aria-pressed', D.ses));
{ // adın içi de ebru: günün teklifsiz deseni
  const c = document.createElement('canvas'), t = new Tekne(8), r = [...SULAR[0].renk, '#1F2A5A', '#2F7F79']; c.width = 480; c.height = 600;
  let s = gunNo() * 97 + 13; const rs = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) t.damla(rs() * EN, rs() * BOY, 34 + rs() * 46, r[Math.floor(rs() * r.length)]);
  for (const f of BITISLER[3].adimlar) t.buk(f); const x = c.getContext('2d'); x.scale(480 / EN, 600 / BOY); t.ciz(x, '#1F2A5A'); $('#logo').style.setProperty('--desen', `url(${c.toDataURL()})`);
}
if (D.alistirma || D.defter.length) git('gun'); else git('alistirma');
