// RunNerd'in iskeleti: üst çubuk, ayarlar, sayfalar arası geçiş. Sayfalar sayfa-*.js dosyalarındadır; arkadaki 3B sokak hep aynıdır.
import { D, sakla, hepsiniSil, silmeNotu, bulutBagla } from './kayit.js?v=25'; import { T, dil } from './dil.js?v=25'; import { $, $$, esc, simge, simit, sayi, kisaSayi, pencere, sor, azHareket } from './parca.js?v=25'; import { ses } from './ses.js?v=25'; import { S } from './sahnem.js?v=25'; import { gunTemizle } from './sonuc.js?v=25'; import { bugun } from './kayit.js?v=25'; import { bildir, kopyala } from './parca.js?v=25';
import { arkadaslik } from '../../../ortak/js/arkadaslik.js?v=34';
const kok = document.documentElement;
const SAYFA = { '': () => import('./sayfa-ana.js?v=25'), kos: () => import('./sayfa-kos.js?v=25'), yaris: () => import('./sayfa-kos.js?v=25'), gunluk: () => import('./sayfa-gunluk.js?v=25'), meydan: () => import('./sayfa-meydan.js?v=25'), gorev: () => import('./sayfa-gorev.js?v=25'), dolap: () => import('./sayfa-dolap.js?v=25'), defter: () => import('./sayfa-defter.js?v=25'), siralama: () => import('./sayfa-siralama.js?v=25'), profil: () => import('./sayfa-siralama.js?v=25') };
/** Arkadaşlar ortak pakettendir; günün en iyi koşusu listelerinde görünür */
export const eko = arkadaslik({ oyun: 'runnerd', ad: 'RunNerd', D, sakla, bulutBagla, kayitDegisti: () => (kok.classList.contains('oyunda') ? cuzdan() : git(true)) /* sonuç ekranı, hesap değişti diye yeni koşuya dönmez */, T, pencere, sor, bildir, kopyala, sonuc: () => { const p = D.gun[bugun()]?.p; return p ? { p } : null; }, mesgul: () => !!kapat?.yazilmadi?.() });
const ANAHTAR = [['ses', 'sound', 'Ses ve titreşim', 'Sound and vibration'], ['muzik', 'muzik', 'Koşu müziği', 'Running music'], ['sakin', 'eye', 'Az hareket', 'Reduce motion']];
export function ayarlar() {
  const p = pencere(`<h2>${T('Ayarlar', 'Settings')}</h2><label class="alan">${T('Adın', 'Your name')}<input id="ayAd" maxlength="16" value="${esc(D.ad)}" placeholder="${T('Meydan okurken görünür', 'Shown when you challenge a friend')}" autocomplete="nickname"></label>
    <div class="ayar-l">${ANAHTAR.map(([k, s, tr, en]) => `<div class="ayar-s">${simge(s, 20)}<span id="a-${k}">${T(tr, en)}</span><button type="button" class="anahtar" role="switch" data-a="${k}" aria-checked="${!!D.ayar[k]}" aria-labelledby="a-${k}"></button></div>`).join('')}
    <div class="ayar-s">${simge('globe', 20)}<span id="a-dil">${T('Dil', 'Language')}</span><div class="sec-l" role="group" aria-labelledby="a-dil">${[['tr', 'Türkçe'], ['en', 'English']].map(([v, y]) => `<button type="button" data-dil="${v}" aria-pressed="${v === dil()}">${y}</button>`).join('')}</div></div></div>
    <details class="tuslar"><summary>${T('Tuşlar ve hareketler', 'Keys and gestures')}</summary><dl><dt>← →</dt><dd>${T('Şerit değiştir (telefonda yana kaydır)', 'Change lane (swipe sideways on a phone)')}</dd><dt>↑</dt><dd>${T('Zıpla; boşluk tuşu da olur (yukarı kaydır)', 'Jump; Space works too (swipe up)')}</dd><dt>↓</dt><dd>${T('Kay; havadaysan hızla in (aşağı kaydır)', 'Slide; in the air it drops you fast (swipe down)')}</dd><dt>P</dt><dd>${T('Duraklat', 'Pause')}</dd></dl></details>
    <div class="ayar-alt"><button type="button" class="ince-dug" id="ayDers">${simge('ders', 17)}${T('Dersi baştan al', 'Replay the lesson')}</button><button type="button" class="ince-dug" id="aySil">${simge('trash', 17)}${T('İlerlememi sil', 'Erase my progress')}</button></div>`, { sinif: 'ayar', ad: T('Ayarlar', 'Settings') });
  p.d.addEventListener('input', e => { if (e.target.id === 'ayAd') { D.ad = e.target.value.trim().slice(0, 16); sakla(); } });
  p.d.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a) { const k = b.dataset.a; D.ayar[k] = !D.ayar[k]; b.setAttribute('aria-checked', D.ayar[k]); sakla(); if (k === 'ses') ses('simit', 4); if (k === 'sakin') { kok.classList.toggle('sakin', D.ayar.sakin); if (S) S.az = azHareket(); } }
    else if (b.dataset.dil && b.dataset.dil !== dil()) { p.kapat(); D.dil = kok.lang = b.dataset.dil; sakla(); git(true); }
    else if (b.id === 'ayDers') { p.kapat(); D.ogrendi = false; sakla(); git2('kos'); }
    else if (b.id === 'aySil' && await sor(T('İlerlemen silinsin mi?', 'Erase your progress?'), T('Simitlerin, rekorların, çarpanın, kıyafetlerin ve çıkartmaların bu tarayıcıdan silinir. Geri alınamaz.', 'Your simit, records, multiplier, outfits and stickers are removed from this browser. This cannot be undone.') + silmeNotu(T), T('Sil', 'Erase'))) { hepsiniSil(); location.hash = '#/'; location.reload(); }
  });
}
/** Üst çubuk: solda marka, sağda cüzdan ve ayarlar */
export function cuzdan() { const e = $('.cuzdan'); if (e) e.innerHTML = simit(D.simit, menuSayi()); }
const menuSayi = () => (innerWidth <= 480 ? kisaSayi : sayi);
function menu(s) {
  $('.menu').innerHTML = `<a class="atla" href="#main">${T('İçeriğe geç', 'Skip to content')}</a>${s ? `<a class="marka" href="#/" aria-label="${T('RunNerd, ana sayfa', 'RunNerd, home')}">${simge('sol', 18)}<span>Run<i>Nerd</i></span></a>` : ''}<span class="bosluk"></span><a class="cuzdan" href="#/dolap" title="${T('Dolap', 'Locker')}" aria-label="${T('Simitlerin, dolaba git', 'Your simit, go to the locker')}">${simit(D.simit, menuSayi())}</a><a class="yuv" href="#/siralama"${s === 'siralama' ? ' aria-current="page"' : ''} title="${T('Sıralama', 'Ranking')}" aria-label="${T('Sıralama', 'Ranking')}">${simge('trophy', 22)}<span class="m-ad">${T('Sıralama', 'Ranking')}</span></a>${eko.dugme('yuv')}<button type="button" class="yuv" id="ayarBtn" aria-label="${T('Ayarlar', 'Settings')}" title="${T('Ayarlar', 'Settings')}">${simge('gear', 22)}<span class="m-ad">${T('Ayarlar', 'Settings')}</span></button>`; $('.menu .ek-ark-d').insertAdjacentHTML('beforeend', `<span class="m-ad">${T('Arkadaşlar', 'Friends')}</span>`); eko.tazele();
}
document.addEventListener('click', e => { const x = s => e.target.closest?.(s); if (x('#ayarBtn')) { ses('dugme'); return ayarlar(); } if (x('.atla')) { e.preventDefault(); $('#main').focus(); return; } if (x('.dug, .yuv, .ok, .marka, .cuzdan')) ses('dugme'); });

let kapat = null, sorulan = null, sira = 0, simdiki = location.hash;
export async function git(ayni = false) {
  simdiki = location.hash; const [yol, soru] = location.hash.replace(/^#\/?/, '').split('?'), [ad, ...ek] = yol.split('/'), no = ++sira, ana = $('#main'), s = SAYFA[ad] ? ad : ''; try { kapat?.(); } catch (e) { console.error(e); } kapat = null; $$('dialog[open]').forEach(d => d.close()); menu(s); kok.classList.toggle('oyunda', s === 'kos' || s === 'yaris'); const baslik = b => { document.title = (b ? b + ' · ' : '') + 'RunNerd'; }; baslik('');
  if (!S) { ana.innerHTML = `<section class="levha orta"><h1>${T('Sokak açılamadı', 'The street did not open')}</h1><p>${T('RunNerd üç boyutlu çizim (WebGL2) istiyor, bu tarayıcı onu vermedi. Tarayıcını güncelle ya da ayarlarından donanım hızlandırmayı aç.', 'RunNerd needs 3D graphics (WebGL2) and this browser did not provide it. Update your browser or turn on hardware acceleration in its settings.')}</p><a class="dug" href="../../web/index.html">NerdHouse</a></section>`; return; }
  let m; try { m = await SAYFA[s](); } catch (e) { console.error(e); ana.innerHTML = `<section class="levha orta"><h1>${T('Sayfa açılamadı', 'Could not open the page')}</h1><p>${T('Bağlantını kontrol edip yenile.', 'Check your connection and reload.')}</p><a class="dug ana" href="./">${T('Yenile', 'Reload')}</a></section>`; return; } if (no !== sira) return;
  const ic = document.createElement('div'); ic.className = 'ic'; ana.replaceChildren(ic); ana.className = 's-' + (s || 'ana'); kok.dataset.sayfa = s || 'ana'; if (!ayni) scrollTo(0, 0);
  const k = await m.default(ic, { yol: ad === 'profil' ? ek : ek.map(q => { try { return decodeURIComponent(q); } catch { return q; } }), soru: new URLSearchParams(soru || ''), baslik, sayfa: s, git: git2, cuzdan }) || null; if (no !== sira) { k?.(); return; } kapat = k;
}
/* Koşu sürerken geri tuşu ya da başka bir bağlantı: önce sorulur */
addEventListener('hashchange', async () => {
  if (location.hash === simdiki) return;
  const kosu = kapat;
  if (!kosu?.suruyor?.()) { git(); return; }
  const hedef = location.hash;
  history.pushState(null, '', simdiki);
  if (sorulan === kosu) return;
  sorulan = kosu;
  try {
    if (await kosu.onay() && kapat === kosu) location.hash = hedef;
  } finally {
    if (sorulan === kosu) sorulan = null;
  }
});
addEventListener('beforeunload', e => { if (kapat?.suruyor?.()) { e.preventDefault(); e.returnValue = ''; } });
addEventListener('rn:koptu', () => { kapat?.koptu?.(); pencere(`<h2>${T('Görüntü koptu', 'The picture dropped')}</h2><p>${T('Ekran kartı sahneyi bıraktı. Topladıkların kaydedildi, sayfayı yenilemen yeterli.', 'The graphics card let go of the scene. What you collected is saved; just reload the page.')}</p><div class="pencere-alt"><a class="dug ana" href="./" onclick="location.reload();return false">${T('Yenile', 'Reload')}</a></div>`, { kilit: true }); });
export const git2 = yol => { if (location.hash === '#/' + yol) git(); else location.hash = '#/' + yol; };
gunTemizle(); git();
