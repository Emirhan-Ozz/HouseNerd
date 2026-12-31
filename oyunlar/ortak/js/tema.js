// Tema seçimi. Oyunun kendi görünümü ("kendi") varsa listenin ilk sırasında durur.
import { ikon } from './ikon.js?v=34';
const kok = document.documentElement, surum = new URL(import.meta.url).search, IMG = new URL('../img/', import.meta.url).href;
export const TEMALAR = [['classic', 'Klasik', 'Classic'], ['classic-dark', 'Klasik Koyu', 'Classic Dark'], ['aqua', 'Okyanus', 'Ocean'], ['neon', 'Neon', 'Neon'], ['granite', 'Granit', 'Granite'], ['chill', 'Toprak', 'Earth'], ['ruby', 'Yakut', 'Ruby'],
  ['forest', 'Orman', 'Forest'], ['retro', 'Retro Dalga', 'Retro Wave'], ['gold', 'Altın', 'Gold'], ['stardust', 'Yıldız Tozu', 'Stardust'], ['ekim29', '29 Ekim', 'Republic Day'], ['nisan23', '23 Nisan', "Children's Day"], ['xmas', 'X-mas', 'X-mas']];
/** Manzarada kaç hareketli parça var (scenery.css ve holidays.css'teki i:nth-child kuralları kadar) */
const PARCA = { aqua: 13, forest: 18, gold: 16, neon: 8, chill: 8, granite: 12, ruby: 14, retro: 8, stardust: 13, xmas: 14, ekim29: 13, nisan23: 14 };
/** Başkasından gelen tema adı buradan geçer: tanınmayan ad klasik sayılır */
export const temaGecerli = t => (['seker', 'tatil', 'bilardo'].includes(t) || TEMALAR.some(x => x[0] === t) ? t : 'classic');

let C = null, menu = null, acan = null; // acan: listeyi açan düğme
export const tema = () => kok.dataset.theme, kendiMi = () => kok.classList.contains('kendi');
export const temaAcik = t => t === KENDI || !(t in BAYRAM.gunler) || t === BAYRAM.ad || !!C.D.ayar.bayram;
const liste = () => [...(KENDI ? [[KENDI, ...C.kendi.ad]] : []), ...TEMALAR].filter(x => temaAcik(x[0]) && !TEMASIZ.includes(x[0]));
const resim = (t, b) => `<img class="ek-tema-r" src="${t === KENDI ? C.kendi.simge : C.temaSimge?.(t) || `${IMG}themes/${t}.svg${surum}`}" width="${b}" height="${b}" alt="">`;
const adi = t => { const x = liste().find(q => q[0] === t) || TEMALAR[0]; return C.T(x[1], x[2]); };
/** Tarayıcı çubuğunun rengi: temada temanın, kendi görünümünde sayfanın verdiği renk */
export function cubukRengi(renk) { const m = document.querySelector('meta[name=theme-color]'); if (renk) C.renk = renk; if (m) m.content = kendiMi() ? C.renk : getComputedStyle(kok).getPropertyValue('--bg-top').trim() || C.renk; }
function sahne() { const t = tema(), f = document.querySelector('.theme-fx'); if (f) f.innerHTML = '<i></i>'.repeat(kendiMi() ? 0 : PARCA[t] || 0); cubukRengi(); }
const yumusak = f => { if (C.azHareket() || !document.startViewTransition || document.hidden) return f(); const t = document.startViewTransition(f);[t.ready, t.finished, t.updateCallbackDone].forEach(p => p.catch(() => { })); };
export function temaSec(t) {
  const { D } = C; if (BAYRAM.ad && !BAYRAM.sessiz) D.bayramAtla = t === BAYRAM.ad ? '' : BAYRAM.atla;
  if (t !== BAYRAM.ad || BAYRAM.sessiz) D.tema = t;
  C.sakla();
  yumusak(() => { kok.dataset.theme = t; kok.classList.toggle('kendi', t === KENDI); if (kendiMi() && !C.kendiSahne) yalniz(false); sahne(); tazele(); document.dispatchEvent(new Event('wn:themechange')); });
}
/** "Özel gün temaları hep açık" kapatılınca artık açılamayan temada kalınmaz */
export const bayramAyari = () => { if (!temaAcik(tema())) temaSec(KENDI || 'classic'); };

/* ---------- düğmeler ve liste ---------- */
// Ayarlar'daki tema satırında ve "yalnızca tema" görünümünün köşesinde durur.
const temaIc = () => `${resim(tema(), 26)}<span>${adi(tema())}</span>`;
export const temaDugmeleri = () => `<button type="button" class="ek-d ek-tema-d" aria-haspopup="true" aria-expanded="false" aria-label="${C.T('Tema', 'Theme')}: ${adi(tema())}">${temaIc()}</button><button type="button" class="ek-d ek-goz" title="${C.T('Yalnızca temayı göster', 'Show only the theme')}" aria-label="${C.T('Yalnızca temayı göster', 'Show only the theme')}"${kendiMi() && !C.kendiSahne ? ' hidden' : ''}>${ikon('eye')}${ikon('eyeoff')}</button>`;
export function tazele() {
  const { T } = C, y = kok.classList.contains('yalniz-tema'), gozAd = y ? T('Sayfayı geri getir', 'Bring the page back') : T('Yalnızca temayı göster', 'Show only the theme');
  for (const b of document.querySelectorAll('.ek-tema-d')) { b.innerHTML = temaIc(); b.title = T('Tema', 'Theme'); b.setAttribute('aria-label', `${T('Tema', 'Theme')}: ${adi(tema())}`); b.setAttribute('aria-expanded', !!menu && b === acan); }
  for (const b of document.querySelectorAll('.ek-goz')) { b.title = gozAd; b.setAttribute('aria-label', gozAd); b.hidden = kendiMi() && !C.kendiSahne; }
  if (menu) menu.querySelectorAll('[data-tema]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tema === tema()));
}
// Penceredeyken liste satırın altında açılır, köşedeyken düğmenin altında yüzer.
const yerlestir = () => { const b = acan; if (!menu || !b || b.closest('dialog')) return; const r = b.getBoundingClientRect(); menu.style.top = Math.max(8, r.bottom + 8) + 'px'; menu.style.right = Math.max(10, innerWidth - r.right - 60) + 'px'; menu.style.maxHeight = Math.max(200, innerHeight - r.bottom - 20) + 'px'; };
export function menuAc(ac = !menu, b = null) {
  if (!ac) { if (menu) { const ic = menu.contains(document.activeElement); menu.remove(); menu = null; if (ic) acan?.focus(); acan = null; } return tazele(); }
  if (menu || !b) return; acan = b; menu = document.createElement('div'); menu.className = 'ek-menu'; menu.setAttribute('role', 'group'); menu.setAttribute('aria-label', C.T('Temalar', 'Themes'));
  menu.innerHTML = liste().map(([x, tr, en]) => `<button type="button" class="ek-tema${x === KENDI ? ' genis' : ''}" data-tema="${x}">${resim(x, 32)}<span>${C.T(tr, en)}${C.temaYeri?.[x] ? `<small>${C.T(...C.temaYeri[x])}</small>` : ''}</span></button>`).join('');
  if (b.closest('dialog')) b.closest('.ek-gor').after(menu); else document.body.append(menu); yerlestir(); tazele(); menu.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
}
function yalniz(ac) {
  menuAc(false); document.querySelector('.ek-yalniz')?.remove(); kok.classList.toggle('yalniz-tema', ac); if (!ac) return;
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  const k = document.createElement('div'); k.className = 'ek-yalniz'; k.innerHTML = temaDugmeleri(); document.body.append(k); tazele(); k.querySelector('.ek-goz').focus({ preventScroll: true });
}

export function temaKur(c) {
  C = c; C.renk = document.querySelector('meta[name=theme-color]')?.content || '#ffffff'; sahne();
  document.addEventListener('click', e => {
    const x = s => e.target.closest?.(s); if (x('.ek-tema-d')) return menuAc(!menu, x('.ek-tema-d'));
    if (x('.ek-goz')) return yalniz(!kok.classList.contains('yalniz-tema'));
    if (x('.ek-menu [data-tema]')) return temaSec(x('[data-tema]').dataset.tema);
    if (menu && !x('.ek-menu')) menuAc(false);
  });
  addEventListener('keydown', e => { if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return; if (menu) menuAc(false); else if (kok.classList.contains('yalniz-tema')) yalniz(false); });
  addEventListener('resize', yerlestir); addEventListener('scroll', yerlestir, { passive: true }); addEventListener('hashchange', () => yalniz(false));
}
