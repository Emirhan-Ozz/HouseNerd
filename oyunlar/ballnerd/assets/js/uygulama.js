// 8BallNerd'in iskeleti: üst menü, ayarlar, sayfalar arası geçiş. Sayfaların kendisi sayfa-*.js dosyalarındadır; arkadaki 3D oda hep aynıdır.
import { D, sakla, hepsiniSil, silmeNotu, bulutBagla, bugun } from './kayit.js?v=20';
import { T, dil } from './dil.js?v=20';
import { $, $$, esc, simge, canlandir, pencere, sor, sec, bildir, kopyala } from './parca.js?v=20';
import { ekosistem } from '../../../ortak/js/ekosistem.js?v=28';
import { ses } from './ses.js?v=20'; import { oda } from './oda.js?v=20'; import { azHareket } from './parca.js?v=20';
const kok = document.documentElement;
if (localStorage.getItem('wn_auth')) import('../../../ortak/js/sonuc.js?v=28').catch(() => {});
const SAYFA = { '': () => import('./sayfa-ana.js?v=20'), rakip: () => import('./sayfa-rakip.js?v=20'), mac: () => import('./sayfa-mac.js?v=20'), ikili: () => import('./sayfa-ikili.js?v=20'), canli: () => import('./sayfa-canli.js?v=20'), okul: () => import('./sayfa-okul.js?v=20'), gunluk: () => import('./sayfa-gunluk.js?v=20'), dakika: () => import('./sayfa-dakika.js?v=20'), dolap: () => import('./sayfa-dolap.js?v=20'), gecmis: () => import('./sayfa-gecmis.js?v=20'), profil: () => import('./sayfa-gecmis.js?v=20') };
// Ortak paket: temalar, dil düğmesi, arkadaşlar, sayfada gezen Nerdy. Göz düğmesi kendi görünümde de çalışır: yalnız masa kalır
const dilSec = d => { D.dil = kok.lang = d; sakla(); $('.menu').replaceChildren(); git(true); };
export const eko = ekosistem({
  oyun: 'ballnerd', ad: '8BallNerd', D, sakla, bulutBagla, kayitDegisti: () => git(true), T, dil, kendi: { ad: ['Bilardo salonu', 'Pool hall'], simge: 'assets/img/simge.svg' }, kendiSahne: true, azHareket, pencere, sor, bildir, kopyala, canlandir, dilSec,
  sonuc: () => { const v = D.gun[bugun()]?.v; return v ? { v } : null; }, mesgul: () => kok.classList.contains('oyunda'), ipucu: () => LAF(),
});
const ANAHTAR = [['ses', 'sound', 'Ses ve titreşim', 'Sound and vibration'], ['sakin', 'eye', 'Az hareket', 'Reduce motion'], ...eko.ayarlar], YARDIM = [['Kapalı', 'Off'], ['Kısa', 'Short'], ['Tam', 'Full']];
export function ayarlar() {
  const sp = (ad, l, on) => `<div class="sec-l" role="group" aria-labelledby="a-${ad}">${l.map(([v, y]) => `<button type="button" data-${ad}="${v}" aria-pressed="${String(v) === String(on)}">${y}</button>`).join('')}</div>`;
  const p = pencere(`<h2>${T('Ayarlar', 'Settings')}</h2><label class="alan">${T('Adın', 'Your name')}<input id="ayAd" maxlength="16" value="${esc(D.ad)}" placeholder="${T('Oyuncu', 'Player')}" autocomplete="nickname"></label>
    <div class="ayar-l">${eko.gorunum('ayar-s')}<div class="ayar-s">${simge('hedef', 20)}<span id="a-yardim">${T('Nişan çizgisi', 'Aim line')}</span>${sp('yardim', YARDIM.map((y, i) => [i, T(...y)]), D.ayar.yardim)}</div>${ANAHTAR.map(([k, s, tr, en]) => `<div class="ayar-s">${s[0] === '<' ? s : simge(s, 20)}<span id="a-${k}">${T(tr, en)}</span><button type="button" class="anahtar" role="switch" data-a="${k}" aria-checked="${!!D.ayar[k]}" aria-labelledby="a-${k}"></button></div>`).join('')}
    <div class="ayar-s">${simge('globe', 20)}<span id="a-dil">${T('Dil', 'Language')}</span>${sp('dil', [['tr', 'Türkçe'], ['en', 'English']], dil())}</div></div>
    <details class="tuslar"><summary>${T('Klavye kısayolları', 'Keyboard shortcuts')}</summary><dl><dt>← →</dt><dd>${T('Nişan (Shift: ince)', 'Aim (Shift: fine)')}</dd><dt>${T('Fare', 'Mouse')}</dt><dd>${T('Sürükle: nişan al. Istakayı geri çek, bırak: vur. Topa tıkla: ona nişan al', 'Drag to aim. Pull the cue back and let go to shoot. Click a ball to aim at it')}</dd><dt>↓ ↑</dt><dd>${T('Güç: ↓ artırır, ↑ azaltır', 'Power: ↓ more, ↑ less')}</dd><dt>${T('Boşluk', 'Space')}</dt><dd>${T('Vur; toplar dönerken hızlandır', 'Shoot; hold to speed up rolling balls')}</dd><dt>W A S D</dt><dd>${T('Falso', 'Spin')}</dd><dt>V</dt><dd>${T('Bakışı değiştir', 'Change view')}</dd></dl></details>
    <button type="button" class="dug ince-dug" id="aySil">${simge('trash', 16)}${T('İlerlememi sil', 'Erase my progress')}</button>`, { sinif: 'ayar', ad: T('Ayarlar', 'Settings') });
  p.d.addEventListener('input', e => { if (e.target.id === 'ayAd') { D.ad = e.target.value.trim().slice(0, 16); sakla(); } });
  p.d.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) { const k = b.dataset.a; D.ayar[k] = !D.ayar[k]; b.setAttribute('aria-checked', D.ayar[k]); sakla(); if (k === 'ses') ses('iyi', 1); if (k === 'sakin') { kok.classList.toggle('sakin', D.ayar.sakin); oda.az = azHareket(); } eko.ayar(k); } else if (b.dataset.yardim) { D.ayar.yardim = +b.dataset.yardim; $$('[data-yardim]', p.d).forEach(q => q.setAttribute('aria-pressed', q === b)); sakla(); } else if (b.dataset.dil && b.dataset.dil !== dil()) { p.kapat(); dilSec(b.dataset.dil); } else if (b.id === 'aySil' && await sor(T('İlerlemen silinsin mi?', 'Erase your progress?'), T('Galibiyetlerin, yıldızların, rekorların ve açtığın eşyalar bu tarayıcıdan silinir. Geri alınamaz. Arkadaş listen bütün Nerd oyunlarında ortak olduğu için kalır.', 'Your wins, stars, records and unlocked gear are removed from this browser. This cannot be undone. Your friends list stays because all Nerd games share it.') + silmeNotu(T), T('Sil', 'Erase'))) { hepsiniSil(); location.hash = '#/'; location.reload(); } });
}
const MENU = [['', 'Salon', 'Hall'], ['okul', 'Atış Okulu', 'Shot School'], ['gunluk', 'Günün Masası', 'Daily Table'], ['dolap', 'Dolap', 'Locker'], ['gecmis', 'Maç geçmişi', 'Match history']], OYUNDA = new Set(['mac', 'dakika', 'canli']);
function menu(s, tam) { const b = $('.menu'); kok.classList.toggle('oyunda', tam); if (!b.firstChild) { b.innerHTML = `<a class="atla" href="#main">${T('İçeriğe geç', 'Skip to content')}</a><div class="menu-ic"><a class="marka" href="#/" aria-label="8BallNerd"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="assets/img/simge.svg#k"/></svg><span>8Ball<i>Nerd</i></span></a><nav></nav>${eko.arac()}<button type="button" class="yuv" id="ayarBtn" aria-label="${T('Ayarlar', 'Settings')}" title="${T('Ayarlar', 'Settings')}">${simge('gear', 22)}</button></div>`; } $('nav', b).setAttribute('aria-label', T('Menü', 'Menu')); $('nav', b).innerHTML = MENU.map(([m, tr, en]) => `<a href="#/${m}"${m === s ? ' aria-current="page"' : ''}>${T(tr, en)}</a>`).join(''); eko.tazele(); }
const LAF = () => [T('Tebeşiri yeme, denedim.', 'Do not eat the chalk. I checked.'), T('Sekiz numara en son. Hep en son.', 'The eight goes last. Always last.'), T('Beyazı cebe sokma, orası onun yeri değil.', 'Keep the white out of the pockets. It does not live there.'), T('Açı mı? Gelen açı, giden açı. Bir de şans.', 'Angles? In equals out. Plus luck.'), T('Çuhaya çay dökenin adını biliyorum.', 'I know who spilled tea on the cloth.'), T('Arkadaşını ekle, masayı ben kurarım.', 'Add a friend and I will rack the balls.')];
let durtme = 0, durtS = 0;
document.addEventListener('click', e => {
  const x = s => e.target.closest?.(s); if (x('#ayarBtn')) return ayarlar(); if (x('.atla')) { e.preventDefault(); $('#main').focus(); return; } if (x('.dug, .yuv')) ses('dugme'); const n = x('.nerdy'); if (!n || x('a, button')) return;
  durtme = Date.now() - durtS < 900 ? durtme + 1 : 1; durtS = Date.now(); if (durtme >= 5) { durtme = 0; WN.nerdyReact(n, 'dizzy', 3200); WN.nerdySay(n, T('Beni topa çevirdin, üç bant döndüm.', 'You turned me into a ball. Three cushions!')); return; }
  WN.nerdyReact(n, sec(['laugh', 'love', 'spin', 'dance', 'surprise', 'juggle', 'cheer']), 2400); WN.nerdySay(n, sec(LAF()));
});
let kapat = null, sira = 0;
export async function git(ayni = false) {
  if (location.hash === '#/siralama') history.replaceState(history.state, '', '#/gecmis');
  const [yol, soru] = location.hash.replace(/^#\/?/, '').split('?'), [ad, ...ek] = yol.split('/'), no = ++sira, ana = $('#main'), s = SAYFA[ad] ? ad : ''; try { kapat?.(); } catch (e) { console.error(e); } kapat = null; $$('dialog[open]').forEach(d => d.close()); menu(s, OYUNDA.has(s) || (s === 'okul' || s === 'gunluk') && ek.length > 0);
  let m; try { m = await SAYFA[s](); } catch (e) { console.error(e); ana.innerHTML = `<section class="levha dar"><h1>${T('Sayfa açılamadı', 'Could not open the page')}</h1><p>${T('Bağlantını kontrol edip yenile.', 'Check your connection and reload.')}</p><a class="dug ana" href="./">${T('Yenile', 'Reload')}</a></section>`; return; } if (no !== sira) return;
  const ic = document.createElement('div'); ic.className = 'ic'; ana.replaceChildren(ic); ana.className = 's-' + (s || 'ana'); kok.dataset.sayfa = s || 'ana'; if (!ayni) scrollTo(0, 0); const baslik = b => { document.title = (b ? b + ' · ' : '') + '8BallNerd'; }; baslik('');
  const k = await m.default(ic, { yol: ad === 'profil' ? ek : ek.map(decodeURIComponent), soru: new URLSearchParams(soru || ''), baslik, sayfa: s, git: git2 }) || null; if (no !== sira) { k?.(); return; } kapat = k; canlandir(ana); const lv = !kok.classList.contains('oyunda') && $('.levha', ic); eko.sayfa({ onune: lv, kap: lv });
}
addEventListener('hashchange', () => git());
export const git2 = yol => { if (location.hash === '#/' + yol) git(); else location.hash = '#/' + yol; };
git();
