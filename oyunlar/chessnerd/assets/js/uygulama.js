// ChessNerd'ün iskeleti: üst menü, tema ve dil, ayarlar, sayfalar arası geçiş. Sayfaların kendisi sayfa-*.js dosyalarındadır.
import { D, sakla, hepsiniSil, silmeNotu, bulutBagla, oku, gunNo } from './kayit.js?v=36';
import { T, dil } from './dil.js?v=36';
import { $, $$, esc, simge, nerdy, canlandir, bildir, pencere, sor, kopyala, sec, sakin } from './parca.js?v=36';
import { ekosistem } from '../../../ortak/js/ekosistem.js?v=34';
import { sembolSvg, takimSec, tasSvg, TAKIMLAR } from './taslar.js?v=36';
import { Tahta, tahtalar } from './tahta.js?v=36';
import { TAHTALAR, dokulu } from './tahtalar.js?v=36';
import { cal } from './ses.js?v=36';
import { zerreKur } from './zerre.js?v=36';
import { arkaNerdyKur } from './nerdy-arka.js?v=36';

const kok = document.documentElement, UST_SAYFA = new Set(['', 'ogren', 'defter', 'siralama']);
// Sayfadaki Nerdy'nin arkasından baktığı öge
const RAF = { ogren: '.ders-izgara', defter: '#liste, .iki-kart, .basarimlar', siralama: '.card', canli: '.orta-kart' };
const SAYFA = {
  '': () => import('./sayfa-ana.js?v=36'), oyna: () => import('./sayfa-oyun.js?v=36'), canli: () => import('./sayfa-canli.js?v=36'), bulmaca: () => import('./sayfa-bulmaca.js?v=36'),
  analiz: () => import('./sayfa-analiz.js?v=36'), kur: () => import('./sayfa-kur.js?v=36'), ogren: () => import('./sayfa-ogren.js?v=36'), defter: () => import('./sayfa-defter.js?v=36'), siralama: () => import('./sayfa-siralama.js?v=36'), profil: () => import('./sayfa-siralama.js?v=36')
};

/* ---------- ortak paket: temalar, dil düğmesi, arkadaşlar, sayfada gezen Nerdy ---------- */

const gunSonuc = () => { const g = D.gunluk[gunNo()]; return g?.bitti ? { c: g.kaldi ? 0 : 1, h: g.adim.filter(a => a === 'y').length, ms: Math.min(g.ms, 864e5) } : null; };
export const eko = ekosistem({
  oyun: 'chessnerd', ad: 'ChessNerd', D, sakla, bulutBagla, kayitDegisti: () => git(true), T, dil, azHareket: () => sakin.matches, pencere, sor, bildir, kopyala, canlandir, sonuc: gunSonuc, mesgul: () => !!$('.arama, #main .oyun:not(.bitti), #main .bulmaca[data-suruyor]'), girisGerek: () => !!$('#main .hakem-sorun [data-hesap-pencere]'), ipucu: () => LAF().slice(2),
  kendi: { ad: ['Satranç salonu', 'Chess hall'], simge: 'assets/img/tema/salon-kucuk.webp?v=36' }, kendiSahne: true,
  dilSec: d => { D.dil = kok.lang = d; sakla(); $('#semboller').innerHTML = sembolSvg(d); $('.topbar').replaceChildren(); git(true); },
});

/* ---------- ayarlar ---------- */

const TAKIM_AD = { canli: ['Canlı', 'Lively'], klasik: ['Klasik', 'Classic'], turnuva: ['Turnuva', 'Tournament'], cam: ['Cam', 'Glass'], oyma: ['Ahşap oyma', 'Carved wood'], piksel: ['Piksel', 'Pixel'], harf: ['Harf', 'Letters'] };
// Kendi ayarı yoksa (null) WordNerd'deki renk körü seçimine uyulur
const renkKoru = () => D.ayar.renkkoru ?? (oku('wn_colorblind') === true || localStorage.getItem('wn_colorblind') === 'on');
// Tek "Nerdy" ayarı üç kaydı birden yönetir: konuşması, hataları söylemesi, sayfada gezmesi. Eskiden ayrı ayrı seçenin seçimi, bu düğmeye basana kadar sürer.
const NERDY = ['nerdy', 'koc', 'gezin'];
const acikMi = k => (k === 'nerdy' ? NERDY.some(x => D.ayar[x] !== false) : !!(k === 'renkkoru' ? renkKoru() : D.ayar[k]));

/** Ayarlardaki canlı örnek: iki rengin altı taşı da, son hamle (kale a1'den geldi), şah, seçili at ve gidebileceği kareler aynı anda görünür */
function onizleme(yer) {
  const t = new Tahta(yer, { onizleme: true });
  t.izin = 'iki'; t.kur('rq2k1b1/pp3ppp/8/2b5/3Q1N2/3n4/PPP2PPP/1B2R1K1 b - - 1 1', { son: 'a1e1', animasyon: false }); t.secili = 'd3'; t.boya();
  return t;
}
export function ayarUygula() {
  const a = D.ayar; kok.dataset.tahta = a.tahta; kok.toggleAttribute('data-doku', dokulu(a.tahta));
  if (renkKoru()) kok.dataset.renkkoru = 'on'; else delete kok.dataset.renkkoru; kok.classList.toggle('ucboyut', a.uc); kok.classList.toggle('koorsuz', !a.koor); kok.classList.toggle('noktasiz', !a.nokta); kok.classList.toggle('menu-sag', !!a.sag); kok.classList.toggle('nerdysiz', a.gezin === false);
  takimSec(a.takim); kok.dataset.takim = a.takim; kok.dataset.vezir = a.vezir ? 'on' : 'off'; kok.style.setProperty('--boy', (a.boy || 100) / 100); tahtalar.forEach(t => t.tazele());
}
const ANAHTAR = [
  ['sag', 'menusag', 'Menü sağda', 'Menu on the right'], ['ses', 'sound', 'Ses ve titreşim', 'Sound and vibration'], ['uc', 'kup', '3B tahta', '3D board'], ['renkkoru', 'contrast', 'Renk körü modu', 'Colour-blind mode'], ['nokta', 'hedef', 'Gidebileceği kareleri göster', 'Show legal moves'], ['koor', 'grid', 'Kare harfleri ve sayıları', 'Board coordinates'],
  ['onsoz', 'yildirim', 'Ön hamle', 'Premoves'], ['onay', 'enter', 'Hamleyi onayla', 'Confirm moves'], ['vezir', 'trophy', 'Hep vezire terfi', 'Always promote to queen'], ['nerdy', 'nerdy', 'Nerdy', 'Nerdy'], ...eko.ayarlar.filter(a => a[0] !== 'gezin'),
];
function ayarlar() {
  const satir = ([k, s, tr, en]) => `<div class="pref-row p-${k}">${s[0] === '<' ? s : simge(s, 18)}<span class="pref-text" id="a-${k}">${T(tr, en)}</span><button type="button" class="switch" role="switch" data-a="${k}" aria-checked="${acikMi(k)}" aria-labelledby="a-${k}"></button></div>`;
  const ciz = () => `<h2>${T('Ayarlar', 'Settings')}</h2>
    <div class="gorunum"><div class="onizleme-kutu"></div><button type="button" class="btn small" id="ayRastgele">${simge('spark', 16)}${T('Rastgele dene', 'Try a random look')}</button>
    <h3>${T('Taşlar', 'Pieces')}</h3><div class="secim takimlar">${TAKIMLAR.map(t => `<button type="button" data-takim="${t}" aria-pressed="${D.ayar.takim === t}"><span class="ornek">${tasSvg('wN', t)}${tasSvg('bQ', t)}</span>${T(...TAKIM_AD[t])}</button>`).join('')}</div>
    <h3>${T('Tahta', 'Board')}</h3><div class="secim tahtalar">${TAHTALAR.map(([t, tr, en]) => `<button type="button" data-tahtasec="${t}" aria-pressed="${D.ayar.tahta === t}"><span class="ornek dama" data-tahta="${t}"${t === 'tema' ? ` data-theme="${kok.dataset.theme}"` : ''}></span>${T(tr, en)}</button>`).join('')}</div></div>
    <div class="ayar-sag"><label class="alan">${T('Adın', 'Your name')}<input id="ayAd" maxlength="20" value="${esc(D.ad)}" placeholder="${T('Oyuncu', 'Player')}" autocomplete="nickname"></label>
    <div class="pref-list">${eko.gorunum('pref-row', true)}<label class="pref-row boy-satir">${simge('expand', 18)}<span class="pref-text">${T('Tahta boyu', 'Board size')}</span><input type="range" id="ayBoy" min="60" max="100" step="5" value="${D.ayar.boy || 100}"></label>${ANAHTAR.map(satir).join('')}</div>
    <button type="button" class="btn small danger" id="aySil">${simge('trash', 16)}${T('İlerlememi sil', 'Erase my progress')}</button></div>`;
  const p = pencere(`<div class="ayar">${ciz()}</div>`, { sinif: 'ayar-pencere', ad: T('Ayarlar', 'Settings') }), kutu = $('.ayar', p.d);
  const ornek = onizleme($('.onizleme-kutu', kutu)); p.soz.then(() => ornek.sil());
  kutu.addEventListener('input', e => { if (e.target.id === 'ayBoy') { D.ayar.boy = +e.target.value; sakla(); ayarUygula(); } if (e.target.id === 'ayAd') { D.ad = e.target.value.trim().slice(0, 20); sakla(); ustMenu(); } });
  kutu.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tema) $('.dama[data-theme]', kutu).dataset.theme = b.dataset.tema;
    const isaretle = () => { $$('[data-takim]', kutu).forEach(x => x.setAttribute('aria-pressed', x.dataset.takim === D.ayar.takim)); $$('[data-tahtasec]', kutu).forEach(x => x.setAttribute('aria-pressed', x.dataset.tahtasec === D.ayar.tahta)); };
    if (b.dataset.a) { const k = b.dataset.a, v = !acikMi(k); for (const x of k === 'nerdy' ? NERDY : [k]) { D.ayar[x] = v; eko.ayar(x); } b.setAttribute('aria-checked', v); if (k === 'ses') cal('hamle'); }
    else if (b.dataset.takim) { D.ayar.takim = b.dataset.takim; isaretle(); takimSec(D.ayar.takim); ustMenu(); }
    else if (b.dataset.tahtasec) { D.ayar.tahta = b.dataset.tahtasec; isaretle(); }
    else if (b.id === 'ayRastgele') { const baska = (l, simdiki) => { const k = l.filter(x => x !== simdiki); return k[Math.floor(Math.random() * k.length)]; }; D.ayar.takim = baska(TAKIMLAR, D.ayar.takim); D.ayar.tahta = baska(TAHTALAR.map(t => t[0]), D.ayar.tahta); isaretle(); takimSec(D.ayar.takim); ustMenu(); }
    else if (b.id === 'aySil') { if (await sor(T('İlerlemen silinsin mi?', 'Erase your progress?'), T('Oyunların, bulmaca puanın ve başarımların bu tarayıcıdan silinir. Geri alınamaz. Arkadaş listen bütün Nerd oyunlarında ortak olduğu için kalır.', 'Your games, puzzle rating and achievements are removed from this browser. This cannot be undone. Your friends list stays because all Nerd games share it.') + silmeNotu(T), T('Sil', 'Erase'), { tehlike: true })) {
      const { incelemeleriSil } = await import('./inceleme-depo.js?v=36');
      const { sahipKim } = await import('./gecmis.js?v=36');
      await incelemeleriSil(sahipKim());
      hepsiniSil(); location.hash = '#/'; location.reload(); } return; }
    sakla(); ayarUygula(); document.dispatchEvent(new Event('cn:ayar'));
  });
}

/* ---------- üst menü ---------- */

// Masaüstünde solda dikey, telefonda altta duran menü; her sayfanın kendi taşı vardır
const MENU = [['', 'wN', 'Oyna', 'Play'], ['bulmaca', 'wQ', 'Bulmaca', 'Puzzles'], ['ogren', 'wP', 'Öğren', 'Learn'], ['analiz', 'wB', 'Analiz', 'Analysis'], ['defter', 'wR', 'Defterim', 'My games'], ['siralama', 'wK', 'Sıralama', 'Ranking']];
const simdi = () => (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0] || '');
function ustMenu() {
  const s = simdi(), b = $('.topbar'), ilk = !b.firstChild;
  const aktif = m => (m === s || (m === '' && ['oyna', 'canli', 'kur'].includes(s)) ? ' class="active" aria-current="page"' : '');
  if (ilk) { b.innerHTML = `<a class="atla" href="#main">${T('İçeriğe geç', 'Skip to content')}</a><a class="brand" href="#/" aria-label="ChessNerd">${nerdy('idle', 'brand-nerdy')}<span class="brand-text">Chess<span>Nerd</span></span></a><nav class="nav"></nav><div class="m-nerdy">${nerdy('wave')}</div><div class="tools"></div>`; canlandir(b); }
  $('.nav', b).setAttribute('aria-label', T('Menü', 'Menu'));
  $('.nav', b).innerHTML = MENU.map(([m, i, tr, en]) => `<a href="#/${m}"${aktif(m)}><i class="m-tas" aria-hidden="true">${tasSvg(i)}</i><span>${T(tr, en)}</span></a>`).join('');
  $('.tools', b).innerHTML = `${eko.arac()}<button type="button" class="icon-btn" id="ayarBtn" title="${T('Ayarlar', 'Settings')}" aria-label="${T('Ayarlar', 'Settings')}">${simge('gear')}</button>`; eko.tazele();
  menuNerdy(s);
  $('.alt').innerHTML = `<span>Made by Emirhan Öz &amp; Deniz Acar</span>`;
}
// Menünün boş ortasında duran Nerdy: sayfaya göre okur, düşünür, sevinir; her sayfaya ilk girişte bir şey söyler
const HAL = { bulmaca: 'think', ogren: 'read', analiz: 'spy', defter: 'read', siralama: 'cheer', kur: 'think' }, soylenen = new Set();
const SOZ = () => ({ '': T('Bugün kimi yeniyoruz?', 'Who are we beating today?'), bulmaca: T('Önce şahlara, sonra alışlara bak.', 'Checks first, then captures.'), ogren: T('Ben de buradan başladım!', 'I started here too!'), analiz: T('Hatasız usta yok.', 'Even masters blunder.'), defter: T('Oyunlarını ben saklıyorum.', 'I keep your games safe.'), siralama: T('Tepede bana da yer ayır.', 'Save me a spot at the top.') });
let menuS = 0;
function menuNerdy(s) {
  const n = $('.m-nerdy .nerdy'); if (!n || n.dataset.sayfa === s) return; n.dataset.sayfa = s; WN.nerdy(n, HAL[s] || 'idle'); clearTimeout(menuS); $('.say', n)?.classList.remove('show');
  if (D.ayar.nerdy && SOZ()[s] && !soylenen.has(s)) menuS = setTimeout(() => { if (!n.offsetWidth || document.querySelector('dialog[open], #main .oyun:not(.bitti)')) return; soylenen.add(s); WN.nerdySay(n, SOZ()[s], 4200); }, 1600);
}
document.addEventListener('click', e => {
  const x = s => e.target.closest?.(s);
  if (x('#ayarBtn')) return ayarlar();
  if (x('.atla')) { e.preventDefault(); $('#main').focus(); return; }
  const n = x('.nerdy'); if (n && !x('a, button')) durt(n);
});

/* ---------- Nerdy'ye dokununca ---------- */

const LAF = () => [T('Hey, gıdıklanıyorum!', 'Hey, that tickles!'), T('Gözlüğüme dikkat!', 'Mind my glasses!'), T('Atlar L çizer, unutma.', 'Knights move in an L, remember.'), T('Şahını erken rokla, içim rahat etsin.', 'Castle early, please.'), T('Z’ye bas: yalnız tahta kalsın.', 'Press Z to see only the board.'), T('Sağ tıkla sürükle: tahtaya ok çizersin.', 'Right-click and drag to draw arrows.'), T('Ayarlardan 3B tahtayı dene!', 'Try the 3D board in settings!'), T('Arkadaşını ekle, oyuna oradan çağır.', 'Add a friend and invite them to a game.')];
let durtme = 0, durtS = 0;
function durt(n) {
  durtme = Date.now() - durtS < 900 ? durtme + 1 : 1; durtS = Date.now();
  if (durtme >= 5) { durtme = 0; WN.nerdyReact(n, 'dizzy', 3200); WN.nerdySay(n, T('Başım döndü…', 'I feel dizzy…')); return; }
  WN.nerdyReact(n, sec(['laugh', 'love', 'spin', 'dance', 'surprise', 'juggle', 'cheer']), 2400);
  WN.nerdySay(n, sec(LAF()));
}

/* ---------- sayfalar ---------- */

let kapat = null, sira = 0;
// Bozuk bir adres (%E0 gibi) sayfayı boş bırakmasın
const coz = s => { try { return decodeURIComponent(s); } catch { return s; } };
export async function git(ayni = false) {
  const ham = location.hash.replace(/^#\/?/, ''), [yol, sorgu = ''] = ham.split('?'), [ad, ...ek] = yol.split('/'), no = ++sira, ana = $('#main');
  try { kapat?.(); } catch (e) { console.error(e); } kapat = null; tahtalar.clear(); $$('dialog[open]').forEach(d => d.close());
  ustMenu();
  let m; try { m = await (SAYFA[ad] || SAYFA[''])(); } catch (e) { console.error(e); ana.innerHTML = `<section class="card orta hata-kart">${nerdy('sad')}<h2>${T('Sayfa açılamadı', 'Could not open the page')}</h2><p>${T('Bağlantını kontrol edip yenile.', 'Check your connection and reload.')}</p><a class="btn primary" href="./">${T('Yenile', 'Reload')}</a></section>`; canlandir(ana); return; }
  if (no !== sira) return;
  const ic = document.createElement('div'); ic.className = 'ic'; ana.replaceChildren(ic); ana.className = 'sayfa s-' + (SAYFA[ad] && ad || 'ana'); if (!ayni) scrollTo(0, 0);
  const baslik = b => { document.title = (b ? b + ' · ' : '') + 'ChessNerd'; }; baslik('');
  const k = await m.default(ic, { yol: ad === 'profil' ? ek : ek.map(coz), sorgu: new URLSearchParams(sorgu), baslik, sayfa: ad }) || null;
  if (no !== sira) { k?.(); return; } kapat = k;
  // Dar ekranda kayan sekmelerde seçili olan görünsün
  for (const s of $$('.oyna-sekme .active, .tabs .active', ana)) { const k = s.parentNode; if (k.scrollWidth > k.clientWidth) k.scrollLeft = s.offsetLeft - k.offsetLeft - (k.clientWidth - s.offsetWidth) / 2; }
  canlandir(ana); eko.sayfa(!ek.length || ad === 'defter' ? { kap: UST_SAYFA.has(ad) ? ic : null, onune: RAF[ad] ? $(RAF[ad], ic) : null } : {});
}
addEventListener('hashchange', () => git());
export const git2 = yol => { if (location.hash === '#/' + yol) git(); else location.hash = '#/' + yol; };

// Taşlar arada bir göz kırpar: her biri ortalama 9 saniyede bir
setInterval(() => {
  if (document.hidden || sakin.matches) return;
  for (const u of $$('use[href^="#canli-"]:not(.mini-tahta use)'))
    if (Math.random() < (document.documentElement.classList.contains('dinlen') ? .012 : .045)) { const s = u.parentNode; s.classList.add('kirpiyor'); setTimeout(() => s.classList.remove('kirpiyor'), 220); }
}, 400);

$('#semboller').innerHTML = sembolSvg(dil());
ayarUygula();
zerreKur(() => sakin.matches || kok.classList.contains('sakin'));
void arkaNerdyKur({ acik: () => D.ayar.gezin !== false, sakin: () => sakin.matches || kok.classList.contains('sakin'), mesgul: () => !!$('.arama, #main .oyun:not(.bitti), #main .bulmaca[data-suruyor]'), laf: () => sec(LAF()), durt });
D.girisler++; sakla();
git();
