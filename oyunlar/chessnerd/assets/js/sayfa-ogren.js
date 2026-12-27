// Öğren: taş dersleri, kurallar, kare bulma, oyun sonu alıştırmaları, açılış listesi.
import { D, sakla } from './kayit.js?v=13';
import { T } from "./dil.js";
import { $, $$, esc, simge, nerdy, canlandir, bekle, konfeti } from './parca.js?v=13';
import { Tahta, miniTahta } from './tahta.js?v=13';
import { Konum, uci } from './satranc.js?v=13';
import { TASLAR, GOREVLER, ALISTIRMA } from './dersler.js?v=13';
import { acilisListesi } from './acilislar.js?v=13';
import { oyunBaslat } from './baslat.js?v=13';
import { tasSvg } from './taslar.js?v=13';
import { manzara } from './arena.js?v=13';
import { cal, hamleSesi } from './ses.js?v=13';
import { basar } from './basarim.js?v=13';

/** Her taş kendi dünyasında durur (arena.js) */
const YER = { R: 'ruby', B: 'forest', Q: 'stardust', K: 'gold', N: 'chill', P: 'classic' };
export default function (ana, { yol, baslik }) {
  if (yol[0] === 'tas') return yildiz(ana, baslik, TASLAR.find(t => t.id === yol[1]) || TASLAR[0], +yol[2] || 0);
  if (yol[0] === 'gorev') return gorev(ana, baslik, GOREVLER.find(g => g.id === yol[1]) || GOREVLER[0]);
  if (yol[0] === 'kare') return kareBul(ana, baslik);
  if (yol[0] === 'acilis') return acilislar(ana, baslik);
  baslik(T('Öğren', 'Learn'));
  const y = t => t.b.map((_, i) => D.ders[t.id + i] || 0);
  ana.innerHTML = `<h1>${T('Satranç öğren', 'Learn chess')}</h1><h2>${T('Taşlar', 'The pieces')}</h2><div class="ders-izgara">${TASLAR.map(t => { const p = y(t), bitti = p.filter(Boolean).length; return `<a class="ders ders-tas" href="#/ogren/tas/${t.id}/${Math.min(p.findIndex(x => !x) < 0 ? 0 : p.findIndex(x => !x), t.b.length - 1)}"><span class="ders-r">${manzara(YER[t.id])}${tasSvg('w' + t.id)}</span><b>${T(...t.ad)}</b><span class="ders-yol">${p.map(x => `<i class="${x ? 'y' + x : ''}"></i>`).join('')}</span>${bitti === t.b.length ? `<span class="tik">${simge('trophy', 15)}</span>` : ''}</a>`; }).join('')}</div>
    <h2>${T('Kurallar ve ilk numaralar', 'Rules and first tricks')}</h2><div class="ders-izgara genis">${GOREVLER.map(g => `<a class="ders yatay" href="#/ogren/gorev/${g.id}">${miniTahta(g.fen, { yon: g.fen.split(' ')[1] })}<b>${T(...g.ad)}</b>${D.ders['g-' + g.id] ? `<span class="tik">${simge('trophy', 15)}</span>` : ''}</a>`).join('')}</div>
    <h2>${T('Oyun sonu alıştırmaları', 'Endgame practice')}</h2><p class="muted">${T('Motora karşı oynarsın; o elinden geleni yapar.', 'You play against the engine, and it does its best.')}</p><div class="ders-izgara genis">${ALISTIRMA.map(a => `<button type="button" class="ders yatay" data-al="${a.id}">${miniTahta(a.fen, { yon: a.fen.split(' ')[1] })}<b>${T(...a.ad)}</b><small>${a.hedef === 'kazan' ? T('Mat et', 'Checkmate') : T('Berabere kal', 'Hold the draw')}</small><small class="muted">${T(...a.ipucu)}</small>${D.ders['a-' + a.id] ? `<span class="tik">${simge('trophy', 15)}</span>` : ''}</button>`).join('')}</div>
    <div class="kapilar iki"><a class="kapi k-iki" href="#/ogren/kare"><span class="kapi-simge">${simge('grid', 34)}</span><b>${T('Kareyi bul', 'Find the square')}</b><span>${T('30 saniyede kaç kare bulursun?', 'How many squares can you find in 30 seconds?')}</span>${D.koor.en ? `<small>${T('Rekorun', 'Your best')}: ${D.koor.en}</small>` : ''}</a><a class="kapi k-analiz" href="#/ogren/acilis"><span class="kapi-simge">${simge('book', 34)}</span><b>${T('Açılış kitabı', 'Opening book')}</b><span>${T(`${acilisListesi().length} açılış, adıyla ve hamleleriyle.`, `${acilisListesi().length} openings with names and moves.`)}</span></a></div>`;
  ana.addEventListener('click', e => { const id = e.target.closest('[data-al]')?.dataset.al; if (!id) return; const a = ALISTIRMA.find(x => x.id === id), o = oyunBaslat({ fen: a.fen, seviye: 7, sure: '', renk: a.fen.split(' ')[1] }); o.hedef = a.hedef; o.alistirma = a.id; sakla(); });
}
const dersCerceve = (ana, bas, anlat, is) => { ana.innerHTML = `<div class="bulmaca ders-sayfa"><div class="orta"><div class="tahta-yer"></div></div><section class="panel card"><a class="geri" href="#/ogren">${simge('once', 16)}${T('Bütün dersler', 'All lessons')}</a><h1>${bas}</h1><p>${anlat}</p><div class="bul-ust">${nerdy('point')}<div><h2 id="dIs">${is}</h2><p id="dAlt" class="muted"></p></div></div><div id="dYol" class="ders-yol buyuk"></div><div class="eylem-dugme" id="dEylem"></div></section></div>`; canlandir(ana); };

/* ---------- yıldız toplama ---------- */

const say = ad => [ad.charCodeAt(0) - 97, +ad[1] - 1], adi = (x, y) => 'abcdefgh'[x] + (y + 1), ici = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;
const YON = { R: [[1, 0], [-1, 0], [0, 1], [0, -1]], B: [[1, 1], [1, -1], [-1, 1], [-1, -1]], N: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] }; YON.Q = YON.K = [...YON.R, ...YON.B];
/** Tek taşın gidebileceği kareler. engel: geçilemeyen kendi taşları, al: piyonun çapraz alacağı taşlar */
export function gider(tas, kare, engel, al = []) {
  const [x, y] = say(kare), o = [];
  if (tas === 'P') { const bos = k => !engel.includes(k) && !al.includes(k); if (y < 7 && bos(adi(x, y + 1))) { o.push(adi(x, y + 1)); if (y === 1 && bos(adi(x, y + 2))) o.push(adi(x, y + 2)); } for (const d of [-1, 1]) if (ici(x + d, y + 1) && al.includes(adi(x + d, y + 1))) o.push(adi(x + d, y + 1)); return o; }
  for (const [dx, dy] of YON[tas]) for (let i = 1; i < ('NK'.includes(tas) ? 2 : 8); i++) { const a = x + dx * i, b = y + dy * i; if (!ici(a, b) || engel.includes(adi(a, b))) break; o.push(adi(a, b)); }
  return o;
}
/** En az kaç hamlede bütün yıldızlar toplanır (genişlik öncelikli arama). Olmazsa 0 */
export function enAz(tas, { k, y, e = '', al = '' }) {
  const yl = y.split(' '), eng = e ? e.split(' ') : [], alL = al ? al.split(' ') : [], tam = (1 << yl.length) - 1; let s = [[k, 0]]; const g = new Set([k + 0]);
  for (let n = 1; n < 30 && s.length; n++) { const z = []; for (const [p, m] of s) for (const h of gider(tas, p, eng, alL.filter(a => !(m >> yl.indexOf(a) & 1)))) { const i = yl.indexOf(h), m2 = i < 0 ? m : m | 1 << i; if (m2 === tam) return n; if (!g.has(h + m2)) { g.add(h + m2); z.push([h, m2]); } } s = z; }
  return 0;
}
function yildiz(ana, baslik, ders, no) {
  no = Math.min(no, ders.b.length - 1); const b = ders.b[no], az = enAz(ders.id, b), eng = b.e ? b.e.split(' ') : []; let kalan, yer, n, kapali = false, tas = ders.id; baslik(T(...ders.ad));
  dersCerceve(ana, T(...ders.ad), T(...ders.anlat), T('Bütün yıldızları topla', 'Collect every star'));
  const nerd = $('.nerdy', ana), t = new Tahta($('.tahta-yer', ana), { onsoz: false, kural: { hedefler: k => (k === yer ? gider(tas, yer, eng, (b.al || '').split(' ').filter(a => kalan.includes(a))) : []), oyna: git } });
  $('#dYol').innerHTML = ders.b.map((_, i) => `<a href="#/ogren/tas/${ders.id}/${i}" class="${D.ders[ders.id + i] ? 'y' + D.ders[ders.id + i] : ''}${i === no ? ' simdi' : ''}">${i + 1}</a>`).join('');
  function kur() {
    kalan = b.y.split(' '); yer = b.k; n = 0; tas = ders.id; t.taslar.forEach(e => e.remove()); t.taslar.clear(); t.konum.sahta = () => false; t.sonHamle = null; t.secili = null; t.tasKoy(yer, 'w' + tas); eng.forEach(k => t.tasKoy(k, 'wP')); (b.al || '').split(' ').filter(Boolean).forEach(k => t.tasKoy(k, 'bP')); t.izin = 'w'; yildizlar();
    $('#dAlt').textContent = T(`En az ${az} hamle`, `Best: ${az} ${az > 1 ? 'moves' : 'move'}`); $('#dEylem').innerHTML = `<button type="button" class="btn small" data-is="yeniden">${simge('refresh', 17)}${T('Baştan', 'Restart')}</button>`;
  }
  const yildizlar = () => t.isaretle(kalan.map(k => [k, 'yildiz']));
  async function git(a, k, birak) {
    n++; const el = t.taslar.get(a), v = t.taslar.get(k); t.taslar.delete(a); t.taslar.set(k, el); if (v) { v.remove(); } yer = k; el.style.transition = birak ? '' : 'transform .22s cubic-bezier(.2,.85,.25,1)'; el.classList.remove('elde'); t.yerlestir(el, k); t.sonHamle = a + k; cal(v ? 'al' : 'hamle');
    if (kalan.includes(k)) { kalan = kalan.filter(x => x !== k); setTimeout(() => { if (kapali) return; cal('kombo'); t.patlat(k, ['#ffcf3d', '#fff', '#ff9f1c'], 10); }, 150); WN.nerdyReact(nerd, 'hop', 800); }
    yildizlar(); if (tas === 'P' && k[1] === '8') { tas = 'Q'; el.dataset.p = 'wQ'; el.innerHTML = tasSvg('wQ'); }
    $('#dAlt').textContent = `${n} / ${az}`;
    if (!kalan.length) {
      t.izin = null; const y = n <= az ? 3 : n <= az + 2 ? 2 : 1; D.ders[ders.id + no] = Math.max(D.ders[ders.id + no] || 0, y); sakla(); await bekle(450); if (kapali) return; cal('kazan'); WN.nerdyReact(nerd, 'dance', 2600); $('#dIs').innerHTML = '★'.repeat(y) + '<span class="sonuk">' + '★'.repeat(3 - y) + '</span>'; $('#dAlt').textContent = y === 3 ? T('Kusursuz!', 'Perfect!') : T(`${n} hamlede bitti, en azı ${az}.`, `Done in ${n} moves, best is ${az}.`);
      if (TASLAR.every(d => d.b.every((_, i) => D.ders[d.id + i]))) basar('okul');
      const s = TASLAR[TASLAR.indexOf(ders) + 1], ileri = no + 1 < ders.b.length ? `#/ogren/tas/${ders.id}/${no + 1}` : s ? `#/ogren/tas/${s.id}/0` : '#/ogren'; if (no + 1 === ders.b.length) konfeti(1.8);
      $('#dEylem').innerHTML = `<a class="btn primary big" href="${ileri}">${simge('sonraki', 20)}${no + 1 < ders.b.length ? T('Sıradaki', 'Next') : s ? T(`Sırada: ${T(...s.ad)}`, `Next: ${T(...s.ad)}`) : T('Bitti!', 'Done!')}</a><button type="button" class="btn" data-is="yeniden">${simge('refresh', 17)}${T('Baştan', 'Restart')}</button>`;
    } else if (tas === 'P' && !kalan.some(y => +y[1] > +yer[1])) { $('#dAlt').textContent = T('Piyon geri dönemez. Baştan dene.', 'Pawns cannot go back. Start again.'); WN.nerdyReact(nerd, 'no', 1500); }
  }
  ana.addEventListener('click', e => { if (e.target.closest('[data-is=yeniden]')) { kur(); $('#dIs').textContent = T('Bütün yıldızları topla', 'Collect every star'); } });
  kur(); return () => { kapali = true; t.sil(); };
}

/* ---------- görevler ---------- */

function gorev(ana, baslik, g) {
  const fen = g.fen, s = fen.split(' ')[1], i = GOREVLER.indexOf(g); let kapali = false; baslik(T(...g.ad));
  dersCerceve(ana, T(...g.ad), T(...g.anlat), T(...g.is));
  const nerd = $('.nerdy', ana), t = new Tahta($('.tahta-yer', ana), { yon: s, onsoz: false, onHamle: u => { const k = new Konum(fen), m = k.uciOku(u), san = k.san(m); if (!g.olur(san)) { t.geriKoy(); t.isaretle([[u.slice(2, 4), 'yanlis']]); t.salla(); cal('yanlis'); WN.nerdyReact(nerd, 'no', 1200); $('#dAlt').textContent = T('Bu değil, bir daha dene.', 'Not that one. Try again.'); return; } k.yap(m); t.kur(k, { son: uci(m), birak: t.birakildi }); t.birakildi = false; t.izin = null; hamleSesi(san); setTimeout(() => { if (kapali) return; cal('dogru'); konfeti(1.4); if (san.endsWith('#')) t.devir(k.sira ? 'b' : 'w'); }, 250); WN.nerdyReact(nerd, 'cheer', 2500); D.ders['g-' + g.id] = 3; sakla(); $('#dIs').textContent = T('Aynen öyle!', 'Exactly!'); $('#dAlt').textContent = ''; son(); } });
  const son = () => { const x = GOREVLER[i + 1]; $('#dEylem').innerHTML = `<a class="btn primary big" href="${x ? '#/ogren/gorev/' + x.id : '#/ogren'}">${simge('sonraki', 20)}${x ? T(...x.ad) : T('Bütün dersler', 'All lessons')}</a>`; };
  $('#dYol').innerHTML = GOREVLER.map((x, j) => `<a href="#/ogren/gorev/${x.id}" class="${D.ders['g-' + x.id] ? 'y3' : ''}${j === i ? ' simdi' : ''}" title="${T(...x.ad)}">${j + 1}</a>`).join('');
  t.kur(fen, { animasyon: false, son: g.id === 'gecerken' ? 'e2e4' : null }); t.izin = s; return () => { kapali = true; t.sil(); };
}

/* ---------- kareyi bul ---------- */

function kareBul(ana, baslik) {
  baslik(T('Kareyi bul', 'Find the square')); let hedef = '', skor = 0, son = 0, oynuyor = false, yon = 'w'; const yeni = () => { let h; do h = adi(Math.floor(Math.random() * 8), Math.floor(Math.random() * 8)); while (h === hedef); hedef = h; $('#kHedef').textContent = h; $('#kHedef').animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], 160); };
  ana.innerHTML = `<div class="bulmaca kare-bul"><div class="orta"><div class="tahta-yer"></div><div class="kare-hedef" id="kHedef" aria-live="assertive"></div></div><section class="panel card"><a class="geri" href="#/ogren">${simge('once', 16)}${T('Bütün dersler', 'All lessons')}</a><h1>${T('Kareyi bul', 'Find the square')}</h1><p>${T('Adı yazan kareye bas. 30 saniyen var.', 'Tap the square that is named. You have 30 seconds.')}</p><div class="fir-ust"><div class="fir-saat" id="kSaat">0:30</div><div class="fir-skor"><b id="kSkor">0</b><small>${T('kare', 'squares')}</small></div></div><p class="muted small">${T('Rekorun', 'Your best')}: <b id="kEn">${D.koor.en}</b></p><div class="seg" id="kYon"><button type="button" data-y="w" class="active">${T('Beyazdan bak', 'As White')}</button><button type="button" data-y="b">${T('Siyahtan bak', 'As Black')}</button></div><div class="eylem-dugme"><button type="button" class="btn primary big" id="kBas">${simge('play', 20)}${T('Başla', 'Start')}</button></div></section></div>`;
  const t = new Tahta($('.tahta-yer', ana), { onsoz: false, onKare: k => { if (!oynuyor) return; if (k === hedef) { skor++; $('#kSkor').textContent = skor; cal('hamle'); t.isaretle([[k, 'dogru']]); yeni(); } else { cal('gecersiz'); t.isaretle([[k, 'yanlis']]); son -= 1000; } } });
  t.kok.classList.add('koorsuz-tahta'); t.kur('8/8/8/8/8/8/8/K6k w - - 0 1', { animasyon: false }); t.taslar.forEach(e => e.remove()); t.taslar.clear();
  const z = setInterval(() => { if (!oynuyor) return; const k = son - Date.now(), s = $('#kSaat'); s.textContent = '0:' + String(Math.max(0, Math.ceil(k / 1000))).padStart(2, '0'); s.classList.toggle('az', k < 6000); if (k <= 0) { oynuyor = false; $('#kHedef').textContent = ''; const r = skor > D.koor.en; if (r) { D.koor.en = skor; sakla(); $('#kEn').textContent = skor; konfeti(1.6); } if (skor >= 20) basar('koor20'); cal(r ? 'kazan' : 'berabere'); $('#kBas').hidden = false; t.isaretle([]); } }, 100);
  ana.addEventListener('click', e => { const y = e.target.closest('[data-y]')?.dataset.y; if (y) { yon = y; t.cevir(y); $$('[data-y]', ana).forEach(b => b.classList.toggle('active', b.dataset.y === yon)); } if (e.target.closest('#kBas')) { skor = 0; $('#kSkor').textContent = 0; son = Date.now() + 30000; oynuyor = true; $('#kBas').hidden = true; cal('basla'); yeni(); } });
  return () => { clearInterval(z); t.sil(); };
}

/* ---------- açılış kitabı ---------- */

function acilislar(ana, baslik) {
  baslik(T('Açılış kitabı', 'Opening book'));
  const l = acilisListesi().map((a, i) => { const k = new Konum(); let u = ''; a.hamleler.forEach(s => { const m = k.sanOku(s); u = uci(m); k.yap(m); }); return { ...a, i, fen: k.fen(), son: u, ara: (a.ad + ' ' + a.en + ' ' + a.hamleler.join(' ')).toLocaleLowerCase('tr') }; }).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  ana.innerHTML = `<a class="geri" href="#/ogren">${simge('once', 16)}${T('Bütün dersler', 'All lessons')}</a><h1>${T('Açılış kitabı', 'Opening book')}</h1><label class="ara-kutu">${simge('search', 18)}<input type="search" id="acAra" placeholder="${T('Ad ya da hamle ara: Sicilya, e4 e5…', 'Search a name or moves: Sicilian, e4 e5…')}" aria-label="${T('Açılış ara', 'Search openings')}"></label><div class="acilis-izgara" id="acL"></div>`;
  const no = h => h.map((s, i) => (i % 2 ? '' : i / 2 + 1 + '. ') + s).join(' ');
  const ciz = q => { const s = l.filter(a => a.ara.includes(q)); $('#acL').innerHTML = s.map(a => `<a class="acilis-kart" href="#/analiz/acilis/${a.i}">${miniTahta(a.fen, { son: a.son })}<span><b>${esc(T(a.ad, a.en))}</b><small>${no(a.hamleler)}</small></span></a>`).join('') || `<p class="muted">${T('Bulunamadı.', 'Nothing found.')}</p>`; };
  $('#acAra').addEventListener('input', e => ciz(e.target.value.trim().toLocaleLowerCase('tr'))); ciz('');
}
