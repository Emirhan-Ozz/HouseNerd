// NoWorryNerd'in iskeleti: üst menü, ayarlar, sayfalar arası geçiş. Sayfaların kendisi sayfa-*.js dosyalarındadır.
import { D, sakla, hepsiniSil, silmeNotu, bulutBagla, bugun, gunBitti } from './kayit.js?v=23';
import { T, dil } from './dil.js?v=23';
import { $, $$, esc, simge, nerdy, canlandir, pencere, sor, sec, bildir, kopyala, azHareket } from './parca.js?v=23';
import { ekosistem } from '../../../ortak/js/ekosistem.js?v=32';
import { ses } from './ses.js?v=23';
const kok = document.documentElement;
const SAYFA = { '': () => import('./sayfa-ana.js?v=23'), oyunlar: () => import('./sayfa-liste.js?v=23'), oyna: () => import('./sayfa-oyun.js?v=23'), yaris: () => import('./sayfa-oyun.js?v=23'), gunluk: () => import('./sayfa-gunluk.js?v=23'), defter: () => import('./sayfa-defter.js?v=23'), siralama: () => import('./sayfa-siralama.js?v=23'), profil: () => import('./sayfa-siralama.js?v=23') };
// Her tema başka bir ada (çizimleri cizim/adalar.mjs, yerleşimi assets/css/adalar.css)
export const ADALAR = {
  classic: ['Yelken koyu', 'Sailing cove'], 'classic-dark': ['Fener adası', 'Lighthouse island'], aqua: ['Mercan atolü', 'Coral atoll'], neon: ['Gece plajı', 'Night beach'], granite: ['Fiyort', 'Fjord'], chill: ['Çöl vahası', 'Desert oasis'], ruby: ['Yanardağ adası', 'Volcano island'],
  forest: ['Yağmur ormanı', 'Rainforest'], retro: ['Miami 86', 'Miami 86'], gold: ['Nil kıyısı', 'Banks of the Nile'], stardust: ['Ay tatil köyü', 'Moon resort'], ekim29: ['Boğaz', 'Bosphorus'], nisan23: ['Lunapark adası', 'Funfair island'], xmas: ['Kutup kıyısı', 'Polar shore'],
};
// Ortak paket: temalar, dil düğmesi, arkadaşlar, sayfada gezen Nerdy
const dilSec = d => { D.dil = kok.lang = d; sakla(); $('.menu').replaceChildren(); git(true); };
export const eko = ekosistem({
  oyun: 'noworrynerd', ad: 'NoWorryNerd', D, sakla, bulutBagla, kayitDegisti: () => git(true), T, dil, kendi: { ad: ['Tatil adası', 'Holiday island'], simge: 'assets/img/simge.svg' }, temaYeri: ADALAR, temaSimge: t => `assets/img/tema/${t}.svg?v=23`, azHareket, pencere, sor, bildir, kopyala, canlandir, dilSec,
  sonuc: () => { const g = bugun(); if (!gunBitti(g)) return null; const l = Object.values(D.gun[g]).slice(0, 3); return { m: l.map(x => x.m || 0), p: l.reduce((a, x) => a + (x.p || 0), 0) }; }, mesgul: () => kok.classList.contains('oyunda'), ipucu: () => LAF(),
});
const ANAHTAR = [['ses', 'sound', 'Ses ve titreşim', 'Sound and vibration'], ['sakin', 'eye', 'Az hareket', 'Reduce motion'], ...eko.ayarlar];
export function ayarlar() {
  const p = pencere(`<h2>${T('Ayarlar', 'Settings')}</h2><label class="alan">${T('Adın', 'Your name')}<input id="ayAd" maxlength="16" value="${esc(D.ad)}" placeholder="${T('Tatilci', 'Holidaymaker')}" autocomplete="nickname"></label>
    <div class="ayar-l">${eko.gorunum('ayar-s')}${ANAHTAR.map(([k, s, tr, en]) => `<div class="ayar-s">${s[0] === '<' ? s : simge(s, 20)}<span id="a-${k}">${T(tr, en)}</span><button type="button" class="anahtar" role="switch" data-a="${k}" aria-checked="${!!D.ayar[k]}" aria-labelledby="a-${k}"></button></div>`).join('')}
    <div class="ayar-s">${simge('globe', 20)}<span id="a-dil">${T('Dil', 'Language')}</span><div class="dil-sec" role="group" aria-labelledby="a-dil"><button type="button" data-dil="tr" aria-pressed="${dil() === 'tr'}">Türkçe</button><button type="button" data-dil="en" aria-pressed="${dil() === 'en'}">English</button></div></div></div>
    <button type="button" class="dug ince" id="aySil">${simge('trash', 16)}${T('İlerlememi sil', 'Erase my progress')}</button>`, { sinif: 'ayar', ad: T('Ayarlar', 'Settings') });
  p.d.addEventListener('input', e => { if (e.target.id === 'ayAd') { D.ad = e.target.value.trim().slice(0, 16); sakla(); } });
  p.d.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) { const k = b.dataset.a; D.ayar[k] = !D.ayar[k]; b.setAttribute('aria-checked', D.ayar[k]); sakla(); if (k === 'ses') ses('dogru'); if (k === 'sakin') kok.classList.toggle('sakin', D.ayar.sakin); eko.ayar(k); } else if (b.dataset.dil && b.dataset.dil !== dil()) { p.kapat(); dilSec(b.dataset.dil); } else if (b.id === 'aySil' && await sor(T('İlerlemen silinsin mi?', 'Erase your progress?'), T('Madalyaların, rekorların, tariflerin ve çay ocağın bu tarayıcıdan silinir. Geri alınamaz. Arkadaş listen bütün Nerd oyunlarında ortak olduğu için kalır.', 'Your medals, records, recipes and tea house are removed from this browser. This cannot be undone. Your friends list stays because all Nerd games share it.') + silmeNotu(T), T('Sil', 'Erase'))) { hepsiniSil(); location.hash = '#/'; location.reload(); } });
}
const MENU = [['', 'Ada', 'Island'], ['oyunlar', 'Oyunlar', 'Games'], ['gunluk', 'Günün Üçlüsü', 'Daily Trio'], ['defter', 'Defter', 'Notebook'], ['siralama', 'Sıralama', 'Ranking']];
function menu(s) { const b = $('.menu'); kok.classList.toggle('oyunda', s === 'oyna' || s === 'yaris'); if (!b.firstChild) { b.innerHTML = `<a class="atla" href="#main">${T('İçeriğe geç', 'Skip to content')}</a><div class="menu-ic"><a class="marka" href="#/" aria-label="NoWorryNerd">NoWorry<i>Nerd</i></a><nav></nav>${eko.arac()}<button type="button" class="yuv" id="ayarBtn" aria-label="${T('Ayarlar', 'Settings')}" title="${T('Ayarlar', 'Settings')}">${simge('gear', 22)}</button></div>`; } $('nav', b).setAttribute('aria-label', T('Menü', 'Menu')); $('nav', b).innerHTML = MENU.map(([m, tr, en]) => `<a href="#/${m}"${m === s ? ' aria-current="page"' : ''}>${T(tr, en)}</a>`).join(''); eko.tazele(); }
const LAF = () => [T('Hindistan cevizim bitmeden bir tur daha.', 'One more round before my coconut runs out.'), T('Sıkıntı mı? O buraya giremez, kapıda yengeç var.', 'Boredom? Cannot get in. There is a crab at the door.'), T('Acele yok, ada bir yere gitmiyor.', 'No rush. The island is not going anywhere.'), T('Ben güneş kremi sürdüm, sen düğmeye basma.', 'I put on sunscreen. You keep off the button.'), T('Arılara dokunma, geçen yaz kavga ettik, barıştık.', 'Leave the bees alone. We only just made up.'), T('Arkadaşını ekle, aynı oyunda yarışın.', 'Add a friend and race them in the same game.')];
let durtme = 0, durtS = 0;
document.addEventListener('click', e => {
  const x = s => e.target.closest?.(s); if (x('#ayarBtn')) return ayarlar(); if (x('.atla')) { e.preventDefault(); $('#main').focus(); return; } if (x('.dug, .yuv')) ses('dugme'); const n = x('.nerdy'); if (!n || x('a, button')) return;
  durtme = Date.now() - durtS < 900 ? durtme + 1 : 1; durtS = Date.now(); if (durtme >= 5) { durtme = 0; WN.nerdyReact(n, 'dizzy', 3200); WN.nerdySay(n, T('Başım döndü. Güneş mi çarptı, sen mi?', 'Dizzy. Was that the sun or you?')); return; }
  WN.nerdyReact(n, sec(['laugh', 'love', 'spin', 'dance', 'surprise', 'juggle', 'cheer']), 2400); WN.nerdySay(n, sec(LAF()));
});
let kapat = null, sira = 0;
export async function git(ayni = false) {
  const [yol] = location.hash.replace(/^#\/?/, '').split('?'), [ad, ...ek] = yol.split('/'), no = ++sira, ana = $('#main'), s = SAYFA[ad] ? ad : ''; try { kapat?.(); } catch (e) { console.error(e); } kapat = null; $$('dialog[open]').forEach(d => d.close()); menu(s);
  let m; try { m = await SAYFA[s](); } catch (e) { console.error(e); ana.innerHTML = `<section class="bas"><h1>${T('Sayfa açılamadı', 'Could not open the page')}</h1><p>${T('Bağlantını kontrol edip yenile.', 'Check your connection and reload.')}</p><a class="dug ana" href="./">${T('Yenile', 'Reload')}</a></section>`; return; } if (no !== sira) return;
  const ciz = async () => { const ic = document.createElement('div'); ic.className = 'ic'; ana.replaceChildren(ic); ana.className = 's-' + (s === 'yaris' ? 'oyna' : s || 'ana'); if (!ayni) scrollTo(0, 0); const baslik = b => { document.title = (b ? b + ' · ' : '') + 'NoWorryNerd'; }; baslik(''); const k = await m.default(ic, { yol: ad === 'profil' ? ek : ek.map(decodeURIComponent), baslik, sayfa: s, git: git2 }) || null; if (no !== sira) { k?.(); return; } kapat = k; canlandir(ana); const [o, a] = { '': ['', '.dip'], oyunlar: ['.liste', '.ic'], gunluk: ['', '.ic'], defter: ['.sayfa-k', '.ic'] }[s] || []; eko.sayfa({ onune: o && $(o, ic), kap: a && (a === '.ic' ? ic : $(a, ic)) }); };
  if (ayni || azHareket() || !document.startViewTransition || document.hidden || !ana.firstChild) return ciz(); const t = document.startViewTransition(ciz);[t.ready, t.finished, t.updateCallbackDone].forEach(p => p.catch(() => { })); await t.updateCallbackDone.catch(() => { });
}
addEventListener('hashchange', () => git());
export const git2 = yol => { if (location.hash === '#/' + yol) git(); else location.hash = '#/' + yol; };
git();
// Üyenin sırada kalan sonuçları oyun açılmadan da gider.
if (localStorage.getItem('wn_auth')) import('../../../ortak/js/sonuc.js?v=32').catch(() => {});
