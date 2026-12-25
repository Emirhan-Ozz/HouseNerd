// ChessNerd'ün iskeleti: üst menü, tema ve dil, ayarlar, sayfalar arası geçiş. Sayfaların kendisi sayfa-*.js dosyalarındadır.
import { D, sakla, hepsiniSil, oku } from './kayit.js?v=2';
import { T, dil } from './dil.js?v=2';
import { $, $$, esc, simge, nerdy, canlandir, bildir, pencere, sor, sec, sakin } from './parca.js?v=2';
import { sembolSvg, takimSec, tasSvg, TAKIMLAR } from './taslar.js?v=2';
import { tahtalar } from './tahta.js?v=2';
import { cal } from './ses.js?v=2';

const kok = document.documentElement, surum = new URL(import.meta.url).search;
const SAYFA = {
  '': () => import('./sayfa-ana.js?v=2'), oyna: () => import('./sayfa-oyun.js?v=2'), canli: () => import('./sayfa-canli.js?v=2'), bulmaca: () => import('./sayfa-bulmaca.js?v=2'),
  analiz: () => import('./sayfa-analiz.js?v=2'), kur: () => import('./sayfa-kur.js?v=2'), ogren: () => import('./sayfa-ogren.js?v=2'), defter: () => import('./sayfa-defter.js?v=2'),
};

/* ---------- temalar ---------- */

export const TEMALAR = [['classic', 'Klasik', 'Classic'], ['classic-dark', 'Klasik Koyu', 'Classic Dark'], ['aqua', 'Okyanus', 'Ocean'], ['neon', 'Neon', 'Neon'], ['granite', 'Granit', 'Granite'], ['chill', 'Toprak', 'Earth'], ['ruby', 'Yakut', 'Ruby'],
  ['forest', 'Orman', 'Forest'], ['retro', 'Retro Dalga', 'Retro Wave'], ['gold', 'Altın', 'Gold'], ['stardust', 'Yıldız Tozu', 'Stardust'], ['ekim29', '29 Ekim', 'Republic Day'], ['nisan23', '23 Nisan', "Children's Day"], ['xmas', 'X-mas', 'X-mas']];
const PARCA = { aqua: 13, forest: 18, gold: 16, neon: 8, chill: 8, granite: 12, ruby: 14, retro: 8, stardust: 13, xmas: 14, ekim29: 13, nisan23: 14 };
export const temaAcik = t => !(t in BAYRAM.gunler) || t === BAYRAM.ad || D.ayar.bayram;
export const temaSimge = (t, b) => `<img class="theme-ico" src="assets/img/themes/${t}.svg${surum}" width="${b}" height="${b}" alt="">`;
const sahne = t => { $('.theme-fx').innerHTML = '<i></i>'.repeat(PARCA[t] || 0); $('meta[name=theme-color]').content = getComputedStyle(kok).getPropertyValue('--bg-top').trim() || '#eaf6e4'; };
const yumusak = f => { if (sakin.matches || !document.startViewTransition || document.hidden) return f(); const t = document.startViewTransition(f);[t.ready, t.finished, t.updateCallbackDone].forEach(p => p.catch(() => { })); };
export function temaSec(t) {
  if (BAYRAM.ad) D.bayramAtla = t === BAYRAM.ad ? '' : BAYRAM.atla;
  if (t !== BAYRAM.ad) D.tema = t;
  sakla();
  yumusak(() => { kok.dataset.theme = t; sahne(t); ustMenu(); document.dispatchEvent(new Event('wn:themechange')); });
}

/* ---------- ayarlar ---------- */

const TAHTALAR = [['tema', 'Temaya uygun', 'Match theme'], ['ahsap', 'Ahşap', 'Wood'], ['yesil', 'Yeşil', 'Green'], ['mavi', 'Mavi', 'Blue'], ['gri', 'Gri', 'Grey']];
const TAKIM_AD = { canli: ['Canlı', 'Lively'], klasik: ['Klasik', 'Classic'], harf: ['Harf', 'Letters'] };
export function ayarUygula() {
  const a = D.ayar; kok.dataset.tahta = a.tahta; kok.classList.toggle('ucboyut', a.uc); kok.classList.toggle('koorsuz', !a.koor); kok.classList.toggle('noktasiz', !a.nokta);
  takimSec(a.takim); kok.dataset.takim = a.takim; tahtalar.forEach(t => t.tazele());
}
const ANAHTAR = [
  ['ses', 'sound', 'Ses ve titreşim', 'Sound and vibration'], ['uc', 'kup', '3B tahta', '3D board'], ['nokta', 'hedef', 'Gidebileceği kareleri göster', 'Show legal moves'], ['koor', 'grid', 'Kare harfleri ve sayıları', 'Board coordinates'],
  ['onsoz', 'yildirim', 'Ön hamle', 'Premoves'], ['koc', 'ampul', 'Nerdy hatalarımda uyarsın', 'Nerdy warns me about mistakes'], ['nerdy', 'spark', 'Nerdy konuşsun', 'Nerdy talks'], ['bayram', 'calendar', 'Özel gün temaları hep açık', 'Holiday themes always on'],
];
function ayarlar() {
  const satir = ([k, s, tr, en]) => `<div class="pref-row">${simge(s, 18)}<span class="pref-text" id="a-${k}">${T(tr, en)}</span><button type="button" class="switch" role="switch" data-a="${k}" aria-checked="${!!D.ayar[k]}" aria-labelledby="a-${k}"></button></div>`;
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
    if (b.dataset.a) { const k = b.dataset.a; D.ayar[k] = !D.ayar[k]; b.setAttribute('aria-checked', D.ayar[k]); if (k === 'ses') cal('hamle'); if (k === 'bayram') { if (!temaAcik(kok.dataset.theme)) temaSec('classic'); else ustMenu(); } }
    else if (b.dataset.takim) { D.ayar.takim = b.dataset.takim; $$('[data-takim]', kutu).forEach(x => x.setAttribute('aria-pressed', x === b)); }
    else if (b.dataset.tahtasec) { D.ayar.tahta = b.dataset.tahtasec; $$('[data-tahtasec]', kutu).forEach(x => x.setAttribute('aria-pressed', x === b)); }
    else if (b.id === 'aySil') { if (await sor(T('Her şey silinsin mi?', 'Erase everything?'), T('Oyunların, bulmaca puanın, başarımların ve ayarların bu tarayıcıdan silinir. Geri alınamaz.', 'Your games, puzzle rating, achievements and settings are removed from this browser. This cannot be undone.'), T('Sil', 'Erase'), { tehlike: true })) { hepsiniSil(); location.hash = '#/'; location.reload(); } return; }
    sakla(); ayarUygula(); document.dispatchEvent(new Event('cn:ayar'));
  });
}

/* ---------- üst menü ---------- */

const MENU = [['oyna', 'at', 'Oyna', 'Play'], ['bulmaca', 'hedef', 'Bulmaca', 'Puzzles'], ['ogren', 'ders', 'Öğren', 'Learn'], ['analiz', 'chart', 'Analiz', 'Analysis'], ['defter', 'book', 'Defterim', 'My games']];
const simdi = () => (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0] || '');
const BAYRAK = {
  tr: '<svg viewBox="0 0 30 20" width="22" height="15" aria-hidden="true"><rect width="30" height="20" rx="2" fill="#e30a17"/><circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.250" cy="10" r="4" fill="#e30a17"/><path fill="#fff" d="M13.700 10l1.690-.59.04-1.790 1.080 1.430 1.710-.52L17.200 10l1.020 1.470-1.710-.52-1.080 1.430-.04-1.790z"/></svg>',
  en: '<svg viewBox="0 0 60 40" width="22" height="15" aria-hidden="true"><rect width="60" height="40" rx="4" fill="#012169"/><path d="M0 0L60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0L60 40M60 0L0 40" stroke="#c8102e" stroke-width="3"/><path d="M30 0V40M0 20H60" stroke="#fff" stroke-width="12"/><path d="M30 0V40M0 20H60" stroke="#c8102e" stroke-width="7"/></svg>',
};
function ustMenu() {
  const s = simdi(), b = $('.topbar'), t = kok.dataset.theme, ilk = !b.firstChild;
  const aktif = m => (m === s || (m === 'oyna' && s === 'canli') || (m === 'analiz' && s === 'kur') ? ' class="active" aria-current="page"' : '');
  if (ilk) { b.innerHTML = `<a class="atla" href="#main">${T('İçeriğe geç', 'Skip to content')}</a><a class="brand" href="#/" aria-label="ChessNerd">${nerdy('idle', 'brand-nerdy')}<span class="brand-text">Chess<span>Nerd</span></span></a><nav class="nav"></nav><div class="tools"></div>`; canlandir(b); }
  $('.nav', b).setAttribute('aria-label', T('Menü', 'Menu'));
  $('.nav', b).innerHTML = MENU.map(([m, i, tr, en]) => `<a href="#/${m}"${aktif(m)}>${simge(i, 20)}<span>${T(tr, en)}</span></a>`).join('');
  $('.tools', b).innerHTML = `<div class="theme-picker"><button type="button" class="btn small theme-btn" id="temaBtn" aria-haspopup="listbox" aria-expanded="false" title="${T('Tema', 'Theme')}" aria-label="${T('Tema', 'Theme')}: ${T(...TEMALAR.find(x => x[0] === t).slice(1))}">${temaSimge(t, 26)}</button><div class="theme-menu" role="listbox" hidden>${TEMALAR.filter(x => temaAcik(x[0])).map(([x, tr, en]) => `<button type="button" class="theme-item${x === t ? ' active' : ''}" role="option" aria-selected="${x === t}" data-tema="${x}">${temaSimge(x, 32)}<span>${T(tr, en)}</span></button>`).join('')}</div></div>
    <button type="button" class="icon-btn view-btn" id="gozBtn" title="${T('Yalnızca temayı göster', 'Show only the theme')}" aria-label="${T('Yalnızca temayı göster', 'Show only the theme')}">${simge('eye')}${simge('eyeoff')}</button>
    <button type="button" class="btn small lang-btn" id="dilBtn" title="${dil() === 'tr' ? 'İngilizceye geç' : 'Switch to Turkish'}" aria-label="${dil() === 'tr' ? 'Dil: Türkçe. İngilizceye geç' : 'Language: English. Switch to Turkish'}">${BAYRAK[dil()]}<span>${dil().toUpperCase()}</span></button>
    <button type="button" class="icon-btn" id="ayarBtn" title="${T('Ayarlar', 'Settings')}" aria-label="${T('Ayarlar', 'Settings')}">${simge('gear')}</button>`;
  $('.alt').innerHTML = `<a href="../../web/#chessnerd">${T('Bütün oyunlar', 'All games')}</a><a href="https://emirhan-ozz.github.io/WordNerdRevolution/">WordNerd</a><span>ChessNerd · Made by Emirhan Öz</span>`;
}
const temaMenu = ac => { const m = $('.theme-menu'); if (!m) return; m.hidden = !ac; $('#temaBtn').setAttribute('aria-expanded', ac); };
const yalnizTema = ac => { kok.style.setProperty('--sb', innerWidth - kok.clientWidth + 'px'); kok.classList.toggle('only-theme', ac); temaMenu(ac); };
document.addEventListener('click', e => {
  const x = s => e.target.closest?.(s);
  if (x('#temaBtn')) return temaMenu($('.theme-menu').hidden);
  if (x('[data-tema]')) { temaSec(x('[data-tema]').dataset.tema); if (kok.classList.contains('only-theme')) temaMenu(true); return; }
  if (x('#gozBtn')) return yalnizTema(!kok.classList.contains('only-theme'));
  if (x('#ayarBtn')) return ayarlar();
  if (x('#dilBtn')) { D.dil = dil() === 'tr' ? 'en' : 'tr'; sakla(); kok.lang = D.dil; $('#semboller').innerHTML = sembolSvg(dil()); return yumusak(() => { $('.topbar').replaceChildren(); git(true); }); }
  if (x('.atla')) { e.preventDefault(); $('#main').focus(); return; }
  if (!x('.theme-picker') && !kok.classList.contains('only-theme')) temaMenu(false);
  const n = x('.nerdy'); if (n && !x('a, button')) durt(n);
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('dialog[open]')) { if (kok.classList.contains('only-theme')) yalnizTema(false); else temaMenu(false); } });

/* ---------- Nerdy'ye dokununca ---------- */

let durtme = 0, durtS = 0;
function durt(n) {
  durtme = Date.now() - durtS < 900 ? durtme + 1 : 1; durtS = Date.now();
  if (durtme >= 5) { durtme = 0; WN.nerdyReact(n, 'dizzy', 3200); WN.nerdySay(n, T('Başım döndü…', 'I feel dizzy…')); return; }
  WN.nerdyReact(n, sec(['laugh', 'love', 'spin', 'dance', 'surprise', 'juggle', 'cheer']), 2400);
  WN.nerdySay(n, sec([T('Hey, gıdıklanıyorum!', 'Hey, that tickles!'), T('Gözlüğüme dikkat!', 'Mind my glasses!'), T('Atlar L çizer, unutma.', 'Knights move in an L, remember.'), T('Şahını erken rokla, içim rahat etsin.', 'Castle early, please.'), T('Sağ tıkla sürükle: tahtaya ok çizersin.', 'Right-click and drag to draw arrows.'), T('Ayarlardan 3B tahtayı dene!', 'Try the 3D board in settings!')]));
}

/* ---------- sayfalar ---------- */

let kapat = null, sira = 0;
export async function git(ayni = false) {
  const ham = location.hash.replace(/^#\/?/, ''), [yol, sorgu = ''] = ham.split('?'), [ad, ...ek] = yol.split('/'), no = ++sira, ana = $('#main');
  try { kapat?.(); } catch (e) { console.error(e); } kapat = null; tahtalar.clear(); $$('dialog[open]').forEach(d => d.close());
  ustMenu(); temaMenu(false);
  let m; try { m = await (SAYFA[ad] || SAYFA[''])(); } catch (e) { console.error(e); ana.innerHTML = `<section class="card orta"><h2>${T('Sayfa açılamadı', 'Could not open the page')}</h2><p>${T('Bağlantını kontrol edip yenile.', 'Check your connection and reload.')}</p><a class="btn primary" href="./">${T('Yenile', 'Reload')}</a></section>`; return; }
  if (no !== sira) return;
  const ic = document.createElement('div'); ic.className = 'ic'; ana.replaceChildren(ic); ana.className = 'sayfa s-' + (SAYFA[ad] && ad || 'ana'); if (!ayni) scrollTo(0, 0);
  const baslik = b => { document.title = (b ? b + ' · ' : '') + 'ChessNerd'; }; baslik('');
  kapat = await m.default(ic, { yol: ek.map(decodeURIComponent), sorgu: new URLSearchParams(sorgu), baslik }) || null;
  if (no !== sira) { kapat?.(); return; }
  canlandir(ana);
}
addEventListener('hashchange', () => git());
export const git2 = yol => { if (location.hash === '#/' + yol) git(); else location.hash = '#/' + yol; };

$('#semboller').innerHTML = sembolSvg(dil());
ayarUygula(); sahne(kok.dataset.theme);
if (oku('wn_colorblind') || localStorage.getItem('wn_colorblind') === 'on') kok.dataset.renkkoru = 'on';
D.girisler++; sakla();
git();
