// Konum kurma: taşları tahtaya diz, oradan oyna ya da analiz et.
import { Konum, BASLANGIC } from './satranc.js?v=10';
import { Tahta } from './tahta.js?v=10';
import { tasSvg, tasKodu } from './taslar.js?v=10';
import { T, tasAdi } from './dil.js?v=10';
import { $, $$, simge, bildir, kopyala } from './parca.js?v=10';
import { analizYolu } from './baglanti.js?v=10';
import { oyunBaslat } from './baslat.js?v=10';
import { seciciHtml, seciciBagla } from './secici.js?v=10';
import { cal } from './ses.js?v=10';

export default function (ana, { sorgu, baslik }) {
  baslik(T('Konum kur', 'Set up a position'));
  let taslar = {}, sira = 'w', rok = 'KQkq', elde = null;
  ana.innerHTML = `<div class="analiz kur"><div class="orta"><div class="palet" data-r="b"></div><div class="tahta-yer"></div><div class="palet" data-r="w"></div></div>
    <section class="panel card"><h1>${T('Konum kur', 'Set up a position')}</h1><p class="muted">${T('Bir taş seç, karelere bas. Taşları sürükleyebilir, tahtanın dışına atarak silebilirsin.', 'Pick a piece and tap the squares. Drag pieces around, or drop them off the board to remove them.')}</p>
      <h3>${T('Sıra kimde?', 'Who moves?')}</h3><div class="seg" id="kSira"><button type="button" data-s="w">${T('Beyaz', 'White')}</button><button type="button" data-s="b">${T('Siyah', 'Black')}</button></div>
      <h3>${T('Rok hakkı', 'Castling')}</h3><div class="rok-satir">${[['K', 'Beyaz kısa', 'White O-O'], ['Q', 'Beyaz uzun', 'White O-O-O'], ['k', 'Siyah kısa', 'Black O-O'], ['q', 'Siyah uzun', 'Black O-O-O']].map(([k, tr, en]) => `<label><input type="checkbox" data-rok="${k}"> ${T(tr, en)}</label>`).join('')}</div>
      <label class="alan">FEN<input id="kFen" spellcheck="false" autocomplete="off"></label><p class="hata-yazi" id="kHata" role="alert"></p>
      <div class="eylem-dugme"><button type="button" class="btn small" data-is="basla">${simge('refresh', 17)}${T('Başlangıç', 'Start position')}</button><button type="button" class="btn small" data-is="bosalt">${simge('trash', 17)}${T('Boşalt', 'Clear')}</button><button type="button" class="btn small" data-is="cevir">${simge('cevir', 17)}${T('Çevir', 'Flip')}</button><button type="button" class="btn small" data-is="kopya">${simge('copy', 17)}FEN</button></div>
      <button type="button" class="btn primary wide" data-is="analiz">${simge('chart', 18)}${T('Analiz et', 'Analyse')}</button></section></div>
    <section class="kur-oyna"><h2>${T('Buradan oyna', 'Play from here')}</h2>${seciciHtml().replace('data-basla', 'data-is="oyna"')}</section>`;
  const t = new Tahta($('.tahta-yer', ana), { onsoz: false, serbest: (a, b) => { const p = taslar[a]; if (!p) return; if (b === a) { if (elde) basla(a); else t.geriKoy(); return; } delete taslar[a]; if (b) taslar[b] = p; ciz(); cal(b ? 'hamle' : 'al'); } });
  // Boş kareye basınca eldeki taşı koy
  t.kok.addEventListener('pointerdown', e => { if (e.button) return; const k = t.kare(e.clientX, e.clientY); if (elde && k) { e.stopImmediatePropagation(); basla(k); boyuyor = elde; } }, true);
  let boyuyor = null; t.kok.addEventListener('pointermove', e => { if (!boyuyor || !(e.buttons & 1)) { boyuyor = null; return; } const k = t.kare(e.clientX, e.clientY); if (k && (taslar[k] || null) !== (elde === 'sil' ? null : elde)) basla(k, true); });
  function basla(k, surukle = false) { if (elde === 'sil') delete taslar[k]; else if (taslar[k] === elde && !surukle) delete taslar[k]; else taslar[k] = elde; ciz(); cal('hamle'); }
  const yerlesim = () => { const o = []; for (let r = 8; r; r--) { let s = '', b = 0; for (const f of 'abcdefgh') { const p = taslar[f + r]; if (p) { s += (b || '') + p; b = 0; } else b++; } o.push(s + (b || '')); } return o.join('/'); };
  const gecerliRok = () => [...rok].filter(k => ({ K: taslar.e1 === 'K' && taslar.h1 === 'R', Q: taslar.e1 === 'K' && taslar.a1 === 'R', k: taslar.e8 === 'k' && taslar.h8 === 'r', q: taslar.e8 === 'k' && taslar.a8 === 'r' })[k]).join('') || '-';
  const fen = () => `${yerlesim()} ${sira} ${gecerliRok()} - 0 1`;
  function hata() { try { const k = new Konum(fen()); return k.sonuc() ? T('Bu konumda oyun zaten bitmiş.', 'The game is already over in this position.') : ''; } catch { const l = Object.values(taslar), w = l.filter(x => x === 'K').length, b = l.filter(x => x === 'k').length; return w !== 1 || b !== 1 ? T('Her iki tarafın da tam bir şahı olmalı.', 'Each side needs exactly one king.') : Object.entries(taslar).some(([k, p]) => p.toLowerCase() === 'p' && '18'.includes(k[1])) ? T('Piyon ilk ve son sırada duramaz.', 'Pawns cannot stand on the first or last rank.') : T('Sırası olmayan tarafın şahı tehdit altında olamaz.', 'The side that is not to move cannot be in check.'); } }
  function ciz(fenYaz = true) {
    // Tahta kural denetlemeden çizsin diye taşlar elle yerleştirilir
    for (const [ad, el] of t.taslar) if (!taslar[ad] || tasKodu(taslar[ad]) !== el.dataset.p) { el.remove(); t.taslar.delete(ad); }
    for (const [ad, c] of Object.entries(taslar)) if (!t.taslar.has(ad)) t.tasKoy(ad, tasKodu(c)); t.geriKoy(); t.secili = null; t.sonHamle = null; t.konum.sahta = () => false; t.boya();
    $$('[data-s]', ana).forEach(b => { b.classList.toggle('active', b.dataset.s === sira); b.setAttribute('aria-pressed', b.dataset.s === sira); }); $$('[data-rok]', ana).forEach(i => { i.checked = rok.includes(i.dataset.rok); });
    if (fenYaz) $('#kFen').value = fen(); const h = hata(); $('#kHata').textContent = h; $$('[data-is=analiz],[data-is=oyna]', ana).forEach(b => { b.disabled = !!h; });
  }
  function yukle(f) { const k = new Konum(f); taslar = { ...k.taslar() }; const p = f.split(' '); sira = p[1] === 'b' ? 'b' : 'w'; rok = p[2] && p[2] !== '-' ? p[2] : ''; }
  $$('.palet', ana).forEach(p => { p.innerHTML = [...'KQRBNP'].map(x => { const c = p.dataset.r === 'w' ? x : x.toLowerCase(); return `<button type="button" data-tas="${c}" aria-pressed="false" aria-label="${T(p.dataset.r === 'w' ? 'Beyaz' : 'Siyah', p.dataset.r === 'w' ? 'White' : 'Black')} ${tasAdi(x)}">${tasSvg(tasKodu(c))}</button>`; }).join('') + `<button type="button" data-tas="sil" aria-pressed="false" aria-label="${T('Sil', 'Erase')}">${simge('trash', 22)}</button>`; });
  ana.addEventListener('click', e => {
    const p = e.target.closest('[data-tas]')?.dataset.tas, s = e.target.closest('[data-s]')?.dataset.s, is = e.target.closest('[data-is]')?.dataset.is;
    if (p && !e.target.closest('.mini-tahta')) { elde = elde === p ? null : p; $$('.palet [data-tas]', ana).forEach(b => b.setAttribute('aria-pressed', b.dataset.tas === elde)); t.kok.classList.toggle('koyuyor', !!elde); }
    if (s) { sira = s; ciz(); }
    if (is === 'basla') { yukle(BASLANGIC); ciz(); } else if (is === 'bosalt') { taslar = {}; ciz(); } else if (is === 'cevir') t.cevir(); else if (is === 'kopya') kopyala(fen()); else if (is === 'analiz') location.hash = '#/' + analizYolu(fen(), [], t.yon); else if (is === 'oyna') oyunBaslat({ fen: fen() });
  });
  ana.addEventListener('change', e => { const k = e.target.dataset?.rok; if (k) { rok = e.target.checked ? rok + k : rok.replace(k, ''); ciz(); } });
  $('#kFen', ana).addEventListener('input', e => { try { yukle(e.target.value.trim()); ciz(false); } catch { $('#kHata').textContent = T('Bu FEN okunamadı.', 'This FEN could not be read.'); } });
  seciciBagla($('.kur-oyna', ana)); $('.kur-oyna .basla-btn', ana).dataset.is = 'oyna';
  try { yukle(sorgu.get('fen') || BASLANGIC); } catch { yukle(BASLANGIC); bildir(T('Bu konum geçerli değil', 'That position is not valid')); }
  ciz(); return () => t.sil();
}
