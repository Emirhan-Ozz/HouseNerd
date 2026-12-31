// CandyNerd'in iskeleti: tente (üst menü), ayarlar, sayfalar arası geçiş. Sayfaların kendisi sayfa-*.js dosyalarındadır.
import { D, sakla, hepsiniSil, silmeNotu, bulutBagla, bugun } from './kayit.js?v=24';
import { T, dil } from './dil.js?v=24';
import { $, $$, esc, simge, nerdy, canlandir, pencere, sor, sec, bildir, kopyala, azHareket } from './parca.js?v=24';
import { ekosistem } from '../../../ortak/js/ekosistem.js?v=32';
import { sembolSvg, seker } from './sekerler.js?v=24';
import { cal } from './ses.js?v=24';
import { YER } from './dukkan.js?v=24';

const kok = document.documentElement;
const SAYFA = { '': () => import('./sayfa-ana.js?v=24'), harita: () => import('./sayfa-harita.js?v=24'), oyna: () => import('./sayfa-oyun.js?v=24'), gunluk: () => import('./sayfa-oyun.js?v=24'), telas: () => import('./sayfa-oyun.js?v=24'), defter: () => import('./sayfa-defter.js?v=24'), siralama: () => import('./sayfa-siralama.js?v=24'), profil: () => import('./sayfa-siralama.js?v=24') };

/* ---------- ortak paket: temalar, dil düğmesi, arkadaşlar, sayfada gezen Nerdy ---------- */
const dilSec = async d => { if (kok.classList.contains('oyunda') && WN.oyun?.suruyor && !await sor(T('Oyun baştan başlasın mı?', 'Restart the game?'), T('Dil değişince süren oyun baştan başlar.', 'Changing the language restarts the game in progress.'), T('Değiştir', 'Change'))) return; D.dil = kok.lang = d; sakla(); $('.tente').replaceChildren(); git(true); };
export const eko = ekosistem({
  oyun: 'candynerd', ad: 'CandyNerd', D, sakla, bulutBagla, kayitDegisti: () => git(true), T, dil, kendi: { ad: ['Şekerci dükkânı', 'Candy shop'], simge: 'assets/img/simge.svg' }, temaYeri: YER, temaSimge: t => `assets/img/tema/${t}.svg?v=24`, azHareket, pencere, sor, bildir, kopyala, canlandir, dilSec,
  sonuc: () => { const g = D.gun[bugun()]; return g ? { p: g.p } : null; }, mesgul: () => kok.classList.contains('oyunda'), ipucu: () => LAF().slice(1),
});

/* ---------- ayarlar ---------- */
const ANAHTAR = [['ses', 'sound', 'Ses ve titreşim', 'Sound and vibration'], ['ipucu', 'ampul', 'Bekleyince ipucu göster', 'Show a hint when I pause'], ['sakin', 'eye', 'Az hareket', 'Reduce motion'], ...eko.ayarlar];
export function ayarlar() {
  const p = pencere(`<h2>${T('Ayarlar', 'Settings')}</h2><label class="alan">${T('Adın', 'Your name')}<input id="ayAd" maxlength="20" value="${esc(D.ad)}" placeholder="${T('Şekerci', 'Confectioner')}" autocomplete="nickname"></label>
    <div class="ayar-l">${eko.gorunum('ayar-s')}${ANAHTAR.map(([k, s, tr, en]) => `<div class="ayar-s">${s[0] === '<' ? s : simge(s, 20)}<span id="a-${k}">${T(tr, en)}</span><button type="button" class="anahtar" role="switch" data-a="${k}" aria-checked="${!!D.ayar[k]}" aria-labelledby="a-${k}"></button></div>`).join('')}
    <div class="ayar-s">${simge('globe', 20)}<span id="a-dil">${T('Dil', 'Language')}</span><div class="dil-sec" role="group" aria-labelledby="a-dil"><button type="button" data-dil="tr" aria-pressed="${dil() === 'tr'}">Türkçe</button><button type="button" data-dil="en" aria-pressed="${dil() === 'en'}">English</button></div></div></div>
    <button type="button" class="dug ince" id="aySil">${simge('trash', 16)}${T('İlerlememi sil', 'Erase my progress')}</button>`, { sinif: 'ayar', ad: T('Ayarlar', 'Settings') });
  p.d.addEventListener('input', e => { if (e.target.id === 'ayAd') { D.ad = e.target.value.trim().slice(0, 20); sakla(); } });
  p.d.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a) { const k = b.dataset.a; D.ayar[k] = !D.ayar[k]; b.setAttribute('aria-checked', D.ayar[k]); sakla(); if (k === 'ses') { cal('yeni'); document.dispatchEvent(new Event('candy:ses')); } if (k === 'sakin') { kok.classList.toggle('sakin', D.ayar.sakin); if (WN.oyun?.s) WN.oyun.s.sakin = azHareket(); } eko.ayar(k); }
    else if (b.dataset.dil && b.dataset.dil !== dil()) { p.kapat(); dilSec(b.dataset.dil); }
    else if (b.id === 'aySil' && await sor(T('İlerlemen silinsin mi?', 'Erase your progress?'), T('Bölümlerin, yıldızların, aletlerin ve çıkartmaların bu tarayıcıdan silinir. Geri alınamaz. Arkadaş listen bütün Nerd oyunlarında ortak olduğu için kalır.', 'Your levels, stars, helpers and stickers are removed from this browser. This cannot be undone. Your friends list stays because all Nerd games share it.') + silmeNotu(T), T('Sil', 'Erase'))) { hepsiniSil(); location.hash = '#/'; location.reload(); }
  });
}

/* ---------- tente ---------- */
const MENU = [['harita', 'Pasta', 'Cake', 'pasta'], ['gunluk', 'Günün Tepsisi', 'Daily Tray', 'yumurta'], ['telas', 'Telaş', 'Rush', 'dahi'], ['defter', 'Defter', 'Notebook', 'biskuvi2'], ['siralama', 'Sıralama', 'Ranking', 'akide']];
function tente(s) {
  const b = $('.tente'); kok.classList.toggle('oyunda', ['oyna', 'gunluk', 'telas'].includes(s));
  if (!b.firstChild) { b.innerHTML = `<a class="atla" href="#main">${T('İçeriğe geç', 'Skip to content')}</a><div class="tente-ic"><a class="marka" href="#/" aria-label="CandyNerd">${nerdy('idle', 'marka-nerdy')}<span class="marka-yazi">Candy<i>Nerd</i></span></a><nav></nav>${eko.arac()}<button type="button" class="yuv" id="ayarBtn" aria-label="${T('Ayarlar', 'Settings')}" title="${T('Ayarlar', 'Settings')}">${simge('gear', 22)}</button></div><div class="tente-sacak" aria-hidden="true"></div>`; canlandir(b); }
  $('nav', b).setAttribute('aria-label', T('Menü', 'Menu')); $('nav', b).innerHTML = MENU.map(([m, tr, en, ik]) => `<a href="#/${m}"${m === s ? ' aria-current="page"' : ''}>${seker(ik)}<span>${T(tr, en)}</span></a>`).join(''); eko.tazele();
}
const LAF = () => [T('Önlüğüme dikkat, yeni yıkandı!', 'Mind the apron, it is fresh!'), T('Beş şeker yan yana: işte benim formülüm.', 'Five in a row: that is my formula.'), T('Kazanla oklavayı yan yana koy, sonra gözünü kapat.', 'Put a cauldron next to a rolling pin and cover your eyes.'), T('Lokumun üstü bensiz pudralanmaz.', 'Nobody dusts lokum like I do.'), T('Aşağıdan eşleştir, yukarısı kendiliğinden gelir.', 'Match low and the top takes care of itself.'), T('Arılar benden daha iyi hesap yapıyor.', 'The bees are better at maths than me.'), T('Arkadaşını ekle, Telaş’ta yarışın.', 'Add a friend and race them in Rush.')];
let durtme = 0, durtS = 0;
document.addEventListener('click', e => {
  const x = s => e.target.closest?.(s); if (x('#ayarBtn')) return ayarlar(); if (x('.atla')) { e.preventDefault(); $('#main').focus(); return; }
  if (x('.dug, .yuv')) cal('dugme'); const n = x('.nerdy'); if (!n || x('a, button')) return;
  durtme = Date.now() - durtS < 900 ? durtme + 1 : 1; durtS = Date.now(); if (durtme >= 5) { durtme = 0; WN.nerdyReact(n, 'dizzy', 3200); WN.nerdySay(n, T('Başım döndü, fırın mı yandı?', 'I am dizzy. Is something burning?')); return; }
  WN.nerdyReact(n, sec(['laugh', 'love', 'spin', 'dance', 'surprise', 'juggle', 'cheer']), 2400);
  WN.nerdySay(n, sec(LAF()));
});

/* ---------- sayfalar ---------- */
let kapat = null, sira = 0;
export async function git(ayni = false) {
  const [yol] = location.hash.replace(/^#\/?/, '').split('?'), [ad, ...ek] = yol.split('/'), no = ++sira, ana = $('#main'), s = SAYFA[ad] ? ad : '';
  try { kapat?.(); } catch (e) { console.error(e); } kapat = null; $$('dialog[open]').forEach(d => d.close()); tente(s);
  let m; try { m = await SAYFA[s](); } catch (e) { console.error(e); ana.innerHTML = `<section class="hata"><h1>${T('Sayfa açılamadı', 'Could not open the page')}</h1><p>${T('Bağlantını kontrol edip yenile.', 'Check your connection and reload.')}</p><a class="dug ana" href="./">${T('Yenile', 'Reload')}</a></section>`; return; }
  if (no !== sira) return;
  const ciz = async () => { const ic = document.createElement('div'); ic.className = 'ic'; ana.replaceChildren(ic); ana.className = 's-' + (s || 'ana'); if (!ayni) scrollTo(0, 0); const baslik = b => { document.title = (b ? b + ' · ' : '') + 'CandyNerd'; }; baslik(''); const k = await m.default(ic, { yol: ad === 'profil' ? ek : ek.map(decodeURIComponent), baslik, sayfa: s, git: git2 }) || null; if (no !== sira) { k?.(); return; } kapat = k; canlandir(ana); eko.sayfa(s === '' ? { kap: $('.kakao .kesit-ic', ic), onune: $('.tarifler', ic) } : s === 'defter' ? { kap: $('.defter', ic), onune: $('.defter', ic) } : {}); };
  if (ayni || azHareket() || !document.startViewTransition || document.hidden || !ana.firstChild) return ciz();
  const t = document.startViewTransition(ciz);[t.ready, t.finished, t.updateCallbackDone].forEach(p => p.catch(() => { })); await t.updateCallbackDone.catch(() => { });
}
addEventListener('hashchange', () => git());
export const git2 = yol => { if (location.hash === '#/' + yol) git(); else location.hash = '#/' + yol; };

$('#semboller').innerHTML = sembolSvg(); git();
// Sırada bekleyen sonuçlar oyun açılınca gönderilir.
if (localStorage.getItem('wn_auth')) import('../../../ortak/js/sonuc.js?v=32').catch(() => {});
