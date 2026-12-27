// ChessNerd'ün iskeleti: üst menü, tema ve dil, ayarlar, sayfalar arası geçiş. Sayfaların kendisi sayfa-*.js dosyalarındadır.
import { D, sakla, hepsiniSil, oku, gunNo } from './kayit.js?v=10';
import { T, dil } from './dil.js?v=10';
import { $, $$, esc, simge, nerdy, canlandir, bildir, pencere, sor, kopyala, sec, sakin } from './parca.js?v=10';
import { ekosistem } from '../../../ortak/js/ekosistem.js?v=9';
import { sembolSvg, takimSec, tasSvg, TAKIMLAR } from './taslar.js?v=10';
import { tahtalar } from './tahta.js?v=10';
import { cal } from './ses.js?v=10';

const kok = document.documentElement, UST_SAYFA = new Set(['', 'ogren', 'defter']);
const SAYFA = {
  '': () => import('./sayfa-ana.js?v=10'), oyna: () => import('./sayfa-oyun.js?v=10'), canli: () => import('./sayfa-canli.js?v=10'), bulmaca: () => import('./sayfa-bulmaca.js?v=10'),
  analiz: () => import('./sayfa-analiz.js?v=10'), kur: () => import('./sayfa-kur.js?v=10'), ogren: () => import('./sayfa-ogren.js?v=10'), defter: () => import('./sayfa-defter.js?v=10'),
};

/* ---------- ortak paket: temalar, dil düğmesi, arkadaşlar, sayfada gezen Nerdy ---------- */

const gunSonuc = () => { const g = D.gunluk[gunNo()]; return g?.bitti ? { c: g.kaldi ? 0 : 1, h: g.adim.filter(a => a === 'y').length, ms: Math.min(g.ms, 864e5) } : null; };
export const eko = ekosistem({
  oyun: 'chessnerd', ad: 'ChessNerd', D, sakla, T, dil, azHareket: () => sakin.matches, pencere, sor, bildir, kopyala, canlandir, sonuc: gunSonuc, mesgul: () => !!$('#main .oyun'), ipucu: () => LAF().slice(2),
  kendi: { ad: ['Satranç salonu', 'Chess hall'], simge: 'assets/img/salon-simge.svg?v=9' }, kendiSahne: true,
  dilSec: d => { D.dil = kok.lang = d; sakla(); $('#semboller').innerHTML = sembolSvg(d); $('.topbar').replaceChildren(); git(true); },
});

/* ---------- ayarlar ---------- */

const TAHTALAR = [['tema', 'Temaya uygun', 'Match theme'], ['ahsap', 'Ahşap', 'Wood'], ['yesil', 'Yeşil', 'Green'], ['mavi', 'Mavi', 'Blue'], ['gri', 'Gri', 'Grey']];
const TAKIM_AD = { canli: ['Canlı', 'Lively'], klasik: ['Klasik', 'Classic'], harf: ['Harf', 'Letters'] };
export function ayarUygula() {
  const a = D.ayar; kok.dataset.tahta = a.tahta; kok.classList.toggle('ucboyut', a.uc); kok.classList.toggle('koorsuz', !a.koor); kok.classList.toggle('noktasiz', !a.nokta);
  takimSec(a.takim); kok.dataset.takim = a.takim; tahtalar.forEach(t => t.tazele());
}
const ANAHTAR = [
  ['ses', 'sound', 'Ses ve titreşim', 'Sound and vibration'], ['uc', 'kup', '3B tahta', '3D board'], ['nokta', 'hedef', 'Gidebileceği kareleri göster', 'Show legal moves'], ['koor', 'grid', 'Kare harfleri ve sayıları', 'Board coordinates'],
  ['onsoz', 'yildirim', 'Ön hamle', 'Premoves'], ['koc', 'ampul', 'Nerdy hatalarımda uyarsın', 'Nerdy warns me about mistakes'], ['nerdy', 'spark', 'Nerdy konuşsun', 'Nerdy talks'], ...eko.ayarlar,
];
function ayarlar() {
  const satir = ([k, s, tr, en]) => `<div class="pref-row">${s[0] === '<' ? s : simge(s, 18)}<span class="pref-text" id="a-${k}">${T(tr, en)}</span><button type="button" class="switch" role="switch" data-a="${k}" aria-checked="${!!D.ayar[k]}" aria-labelledby="a-${k}"></button></div>`;
  const ciz = () => `<h2>${T('Ayarlar', 'Settings')}</h2>
    <label class="alan">${T('Adın', 'Your name')}<input id="ayAd" maxlength="20" value="${esc(D.ad)}" placeholder="${T('Oyuncu', 'Player')}" autocomplete="nickname"></label>
    <h3>${T('Taşlar', 'Pieces')}</h3><div class="secim takimlar">${TAKIMLAR.map(t => `<button type="button" data-takim="${t}" aria-pressed="${D.ayar.takim === t}"><span class="ornek">${tasSvg('wN', t)}${tasSvg('bQ', t)}</span>${T(...TAKIM_AD[t])}</button>`).join('')}</div>
    <h3>${T('Tahta', 'Board')}</h3><div class="secim tahtalar">${TAHTALAR.map(([t, tr, en]) => `<button type="button" data-tahtasec="${t}" aria-pressed="${D.ayar.tahta === t}"><span class="ornek dama" data-tahta="${t}"></span>${T(tr, en)}</button>`).join('')}</div>
    <div class="pref-list">${ANAHTAR.map(satir).join('')}</div>
    <button type="button" class="btn small danger" id="aySil">${simge('trash', 16)}${T('Bu tarayıcıdaki her şeyi sil', 'Erase everything in this browser')}</button>`;
  const p = pencere(`<div class="ayar">${ciz()}</div>`, { sinif: 'ayar-pencere', ad: T('Ayarlar', 'Settings') }), kutu = $('.ayar', p.d);
  kutu.addEventListener('input', e => { if (e.target.id === 'ayAd') { D.ad = e.target.value.trim().slice(0, 20); sakla(); ustMenu(); } });
  kutu.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a) { const k = b.dataset.a; D.ayar[k] = !D.ayar[k]; b.setAttribute('aria-checked', D.ayar[k]); if (k === 'ses') cal('hamle'); eko.ayar(k); }
    else if (b.dataset.takim) { D.ayar.takim = b.dataset.takim; $$('[data-takim]', kutu).forEach(x => x.setAttribute('aria-pressed', x === b)); }
    else if (b.dataset.tahtasec) { D.ayar.tahta = b.dataset.tahtasec; $$('[data-tahtasec]', kutu).forEach(x => x.setAttribute('aria-pressed', x === b)); }
    else if (b.id === 'aySil') { if (await sor(T('Her şey silinsin mi?', 'Erase everything?'), T('Oyunların, bulmaca puanın, başarımların ve ayarların bu tarayıcıdan silinir. Geri alınamaz. Arkadaş listen bütün Nerd oyunlarında ortak olduğu için kalır.', 'Your games, puzzle rating, achievements and settings are removed from this browser. This cannot be undone. Your friends list stays because all Nerd games share it.'), T('Sil', 'Erase'), { tehlike: true })) { hepsiniSil(); location.hash = '#/'; location.reload(); } return; }
    sakla(); ayarUygula(); document.dispatchEvent(new Event('cn:ayar'));
  });
}

/* ---------- üst menü ---------- */

const MENU = [['oyna', 'at', 'Oyna', 'Play'], ['bulmaca', 'hedef', 'Bulmaca', 'Puzzles'], ['ogren', 'ders', 'Öğren', 'Learn'], ['analiz', 'chart', 'Analiz', 'Analysis'], ['defter', 'book', 'Defterim', 'My games']];
const simdi = () => (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0] || '');
function ustMenu() {
  const s = simdi(), b = $('.topbar'), ilk = !b.firstChild;
  const aktif = m => (m === s || (m === 'oyna' && s === 'canli') || (m === 'analiz' && s === 'kur') ? ' class="active" aria-current="page"' : '');
  if (ilk) { b.innerHTML = `<a class="atla" href="#main">${T('İçeriğe geç', 'Skip to content')}</a><a class="brand" href="#/" aria-label="ChessNerd">${nerdy('idle', 'brand-nerdy')}<span class="brand-text">Chess<span>Nerd</span></span></a><nav class="nav"></nav><div class="tools"></div>`; canlandir(b); }
  $('.nav', b).setAttribute('aria-label', T('Menü', 'Menu'));
  $('.nav', b).innerHTML = MENU.map(([m, i, tr, en]) => `<a href="#/${m}"${aktif(m)}>${simge(i, 20)}<span>${T(tr, en)}</span></a>`).join('');
  $('.tools', b).innerHTML = `${eko.arac()}<button type="button" class="icon-btn" id="ayarBtn" title="${T('Ayarlar', 'Settings')}" aria-label="${T('Ayarlar', 'Settings')}">${simge('gear')}</button>`; eko.tazele();
  $('.alt').innerHTML = `<a href="../../web/#chessnerd">${T('Bütün oyunlar', 'All games')}</a><a href="https://emirhan-ozz.github.io/WordNerdRevolution/">WordNerd</a><span>ChessNerd · Made by Emirhan Öz</span>`;
}
document.addEventListener('click', e => {
  const x = s => e.target.closest?.(s);
  if (x('#ayarBtn')) return ayarlar();
  if (x('.atla')) { e.preventDefault(); $('#main').focus(); return; }
  const n = x('.nerdy'); if (n && !x('a, button')) durt(n);
});

/* ---------- Nerdy'ye dokununca ---------- */

const LAF = () => [T('Hey, gıdıklanıyorum!', 'Hey, that tickles!'), T('Gözlüğüme dikkat!', 'Mind my glasses!'), T('Atlar L çizer, unutma.', 'Knights move in an L, remember.'), T('Şahını erken rokla, içim rahat etsin.', 'Castle early, please.'), T('Sağ tıkla sürükle: tahtaya ok çizersin.', 'Right-click and drag to draw arrows.'), T('Ayarlardan 3B tahtayı dene!', 'Try the 3D board in settings!'), T('Arkadaşını ekle, oyuna oradan çağır.', 'Add a friend and invite them to a game.')];
let durtme = 0, durtS = 0;
function durt(n) {
  durtme = Date.now() - durtS < 900 ? durtme + 1 : 1; durtS = Date.now();
  if (durtme >= 5) { durtme = 0; WN.nerdyReact(n, 'dizzy', 3200); WN.nerdySay(n, T('Başım döndü…', 'I feel dizzy…')); return; }
  WN.nerdyReact(n, sec(['laugh', 'love', 'spin', 'dance', 'surprise', 'juggle', 'cheer']), 2400);
  WN.nerdySay(n, sec(LAF()));
}

/* ---------- sayfalar ---------- */

let kapat = null, sira = 0;
export async function git(ayni = false) {
  const ham = location.hash.replace(/^#\/?/, ''), [yol, sorgu = ''] = ham.split('?'), [ad, ...ek] = yol.split('/'), no = ++sira, ana = $('#main');
  try { kapat?.(); } catch (e) { console.error(e); } kapat = null; tahtalar.clear(); $$('dialog[open]').forEach(d => d.close());
  ustMenu();
  let m; try { m = await (SAYFA[ad] || SAYFA[''])(); } catch (e) { console.error(e); ana.innerHTML = `<section class="card orta"><h2>${T('Sayfa açılamadı', 'Could not open the page')}</h2><p>${T('Bağlantını kontrol edip yenile.', 'Check your connection and reload.')}</p><a class="btn primary" href="./">${T('Yenile', 'Reload')}</a></section>`; return; }
  if (no !== sira) return;
  const ic = document.createElement('div'); ic.className = 'ic'; ana.replaceChildren(ic); ana.className = 'sayfa s-' + (SAYFA[ad] && ad || 'ana'); if (!ayni) scrollTo(0, 0);
  const baslik = b => { document.title = (b ? b + ' · ' : '') + 'ChessNerd'; }; baslik('');
  kapat = await m.default(ic, { yol: ek.map(decodeURIComponent), sorgu: new URLSearchParams(sorgu), baslik }) || null;
  if (no !== sira) { kapat?.(); return; }
  canlandir(ana); eko.sayfa(UST_SAYFA.has(ad) && !ek.length ? { kap: ic, onune: ad ? $('.card', ic) : null } : {});
}
addEventListener('hashchange', () => git());
export const git2 = yol => { if (location.hash === '#/' + yol) git(); else location.hash = '#/' + yol; };

$('#semboller').innerHTML = sembolSvg(dil());
ayarUygula();
if (oku('wn_colorblind') || localStorage.getItem('wn_colorblind') === 'on') kok.dataset.renkkoru = 'on';
D.girisler++; sakla();
git();
