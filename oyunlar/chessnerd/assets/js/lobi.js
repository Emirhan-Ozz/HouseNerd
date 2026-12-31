// Lobi: tanımadığın biriyle eşleşme. Herkes aynı anlık kanalda ne aradığını duyurur; aynı süreyi ve türü arayan iki kişiden
// kimliği küçük olan odayı açar, öteki "tamam" deyince ikisi de odaya geçer. Sunucuda kayıt tutulmaz, sekme kapanınca ilan düşer.
import { Oda, kodUret, kodGecerli, odaKur, odaKonuk } from './canli.js?v=35';
import { D, sakla } from './kayit.js?v=35';
import { T } from './dil.js?v=35';
import { $, simge, bildir, nerdy, canlandir } from './parca.js?v=35';
import { SURELER } from './rakipler.js?v=35';
import { cal } from './ses.js?v=35';
import { kayitliUye } from './puanli-secim.js?v=35';

const DUYUR = 3000, OMUR = 10_000, BEKLE = 6000;
const temiz = a => String(a ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20);
const kimlik = kodUret();
let kanal = null, durum = 'kapali', aranan = null, teklif = null, sayac = 0, birakS = 0;
const ilanlar = new Map(), dinleyen = new Set();
const haber = () => dinleyen.forEach(f => f());
const gonder = m => kanal?.gonder({ ...m, k: kimlik }, false);
const duyur = () => { if (aranan && !teklif) gonder({ t: 'ara', ad: aranan.ad, sure: aranan.sure, puanli: aranan.puanli, rating: aranan.rating }); };
/** Puanlıda fark, bekledikçe genişler */
const uygun = (a, b) => a.sure === b.sure && a.puanli === b.puanli && (!a.puanli || !a.rating || !b.rating || Math.abs(a.rating - b.rating) <= 200 + (Date.now() - aranan.bas) / 50);

function ac() {
  clearTimeout(birakS);
  if (kanal) return;
  kanal = new Oda('lobi', { mesaj, durum: d => { durum = d; if (d === 'acik') { gonder({ t: 'sor' }); duyur(); } haber(); } });
  sayac = setInterval(tik, 1000);
}
function kapat() { clearInterval(sayac); kanal?.kapat(); kanal = null; durum = 'kapali'; ilanlar.clear(); }
const gerekli = () => aranan || dinleyen.size;
const gevset = () => { clearTimeout(birakS); if (!gerekli()) birakS = setTimeout(() => { if (!gerekli()) kapat(); }, 4000); };

function tik() {
  const simdi = Date.now(); let n = ilanlar.size;
  for (const [k, i] of ilanlar) if (simdi - i.an > OMUR) ilanlar.delete(k);
  if (teklif && simdi - teklif.an > BEKLE) { ilanlar.delete(teklif.kime); teklif = null; }
  if (aranan) { if (simdi - aranan.son >= DUYUR) { aranan.son = simdi; duyur(); } esle(); ciz(); }
  if (n !== ilanlar.size) haber();
}
function esle() {
  if (!aranan || teklif) return;
  for (const [k, i] of [...ilanlar].sort((a, b) => a[1].ilk - b[1].ilk)) {
    if (kimlik < k && uygun(aranan, i)) { teklif = { kime: k, kod: kodUret(), an: Date.now() }; gonder({ t: 'eslesti', kime: k, kod: teklif.kod, sure: aranan.sure, puanli: aranan.puanli }); return; }
  }
}
function mesaj(m) {
  if (typeof m.k !== 'string' || !kodGecerli(m.k) || m.k === kimlik) return;
  if (m.t === 'sor') return void setTimeout(duyur, Math.random() * 400);
  if (m.t === 'ara') {
    if (!SURELER.includes(m.sure) || (ilanlar.size >= 60 && !ilanlar.has(m.k))) return;
    const eski = ilanlar.get(m.k), i = { k: m.k, ad: temiz(m.ad) || T('Misafir', 'Guest'), sure: m.sure, puanli: m.puanli === true && !!m.sure, rating: Number.isFinite(m.rating) ? Math.round(Math.max(100, Math.min(4000, m.rating))) : null, an: Date.now(), ilk: eski?.ilk || Date.now() };
    ilanlar.set(m.k, i); if (!eski || eski.sure !== i.sure || eski.puanli !== i.puanli) haber();
    return esle();
  }
  if (m.t === 'birak') { if (ilanlar.delete(m.k)) haber(); if (teklif?.kime === m.k) teklif = null; return; }
  if (m.kime !== kimlik || !kodGecerli(m.kod)) return;
  if (m.t === 'eslesti') {
    // Yalnızca aradığım oyun: süre ve tür tutmuyorsa ya da başka birine söz verdiysem olmaz
    if (!aranan || teklif || m.sure !== aranan.sure || (m.puanli === true) !== aranan.puanli) return;
    gonder({ t: 'tamam', kime: m.k, kod: m.kod }); odaKonuk(m.kod); return git(m.kod);
  }
  if (m.t === 'tamam' && aranan && teklif?.kime === m.k && teklif.kod === m.kod) { odaKur(m.kod, { sure: aranan.sure, renk: 'r', puanli: aranan.puanli, eslesme: true }); git(m.kod); }
}
function git(kod) { gonder({ t: 'birak' }); aranan = teklif = null; cal('haber'); ciz(); haber(); gevset(); location.hash = '#/canli/' + kod; }

/* ---------- arama ---------- */

export async function ara(sure = D.son.sure, puanli = !!D.son.puanli) {
  D.son.sure = sure; sakla();
  const uye = kayitliUye(), istek = aranan = { sure, puanli: false, ad: uye?.username || D.ad || T('Misafir', 'Guest'), rating: null, bas: Date.now(), son: Infinity };
  teklif = null; ac(); ciz(); haber();
  if (puanli && sure && uye) {
    const P = await import('./puanli.js?v=35');
    if (await P.puanliHazir()) { istek.rating = Math.round((await P.ratingOku(uye.username))?.[P.turKimligi(sure)]?.puan || 1500); istek.puanli = true; }
  }
  if (aranan !== istek) return;
  if (puanli && !istek.puanli) bildir(T('Puansız aranıyor', 'Searching for a casual game'));
  istek.son = Date.now(); duyur(); esle(); ciz(); haber();
}
export function birak() { if (!aranan) return; gonder({ t: 'birak' }); aranan = teklif = null; ciz(); haber(); gevset(); }
export const araniyor = () => aranan;
/** Lobiyi izle: f her değişiklikte çağrılır. Dönen işlev izlemeyi bırakır */
export function izle(f) { dinleyen.add(f); ac(); return () => { dinleyen.delete(f); gevset(); }; }
export const lobi = () => ({ durum, ilanlar: [...ilanlar.values()].sort((a, b) => a.ilk - b.ilk) });
/** İlana basınca aynı oyun aranır; eşleşme ötekilerle aynı yoldan olur */
export const kabul = k => { const i = ilanlar.get(k); if (i) void ara(i.sure, i.puanli); };

/* ---------- alttaki arama çubuğu: hangi sayfada olursan ol görünür ---------- */

let kutu = null;
function ciz() {
  if (!aranan) { kutu?.remove(); kutu = null; return; }
  if (!kutu) {
    kutu = document.createElement('div'); kutu.className = 'arama'; kutu.setAttribute('role', 'status');
    kutu.innerHTML = `<span class="arama-n" aria-hidden="true"><i class="arama-halka"></i>${nerdy('spy')}</span><span class="arama-yazi"><b></b><small></small></span><button type="button" class="btn small arama-bot">${simge('laptop', 17)}${T('Bilgisayarla oyna', 'Play computer')}</button><button type="button" class="btn small" data-arama-dur>${T('Vazgeç', 'Cancel')}</button>`;
    kutu.addEventListener('click', async e => {
      if (e.target.closest('[data-arama-dur]')) birak();
      else if (e.target.closest('.arama-bot')) { const sure = aranan?.sure; birak(); (await import('./baslat.js?v=35')).oyunBaslat({ sure }); }
    });
    document.body.append(kutu); canlandir(kutu);
  }
  const sn = Math.floor((Date.now() - aranan.bas) / 1000);
  $('b', kutu).textContent = `${aranan.sure || '∞'} · ${aranan.puanli ? T('Puanlı', 'Rated') : T('Puansız', 'Casual')}`;
  $('small', kutu).textContent = durum === 'acik' ? `${T('Rakip aranıyor', 'Finding an opponent')} ${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}` : T('Bağlanıyor…', 'Connecting…');
  $('.arama-bot', kutu).hidden = sn < 12;
}
// Bir oyuna girince arama biter
addEventListener('hashchange', () => { if (/^#\/(oyna\/(?!ikili)|canli\/)./.test(location.hash)) birak(); });
addEventListener('pagehide', () => { if (aranan) gonder({ t: 'birak' }); });
