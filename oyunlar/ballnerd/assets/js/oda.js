// Tek 3D oda: ilk sayfa istediğinde kurulur, sonra bütün sayfalar aynı odayı kullanır.
import { Sahne } from './sahne.js?v=22'; import { azHareket } from './parca.js?v=22';
export const oda = new Sahne(document.getElementById('masa')); oda.balonKok = document.getElementById('balonlar'); oda.az = azHareket();
/** Tema seçiliyse salon yerine temanın manzarası: halı temanın vurgu renginin koyusu, kenarı açığı */
const temaOda = () => { const k = document.documentElement, a = getComputedStyle(k).getPropertyValue('--accent').trim(), renk = (r, n, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(r.slice(i, i + 2), 16) * (1 - t) + n * t).toString(16).padStart(2, '0')).join(''); oda.c.hali(k.classList.contains('kendi') || !/^#[0-9a-f]{6}$/i.test(a) ? null : [renk(a, 0, .35), renk(a, 255, .6)]); };
temaOda(); document.addEventListener('wn:themechange', temaOda);
document.fonts?.load('800 100px Unbounded').then(() => oda.c.yazitipi(), () => { });
/** Sayfaya girerken: önceki işi bırakır, ekran paylarını ve bakışı ayarlar */
export function odaya(goz, { pay = {}, agir = false, sn } = {}) { oda.temizle(); oda.az = azHareket(); oda.agir = agir; oda.dur = false; Object.assign(oda.pay, { ust: 0, alt: 0, sag: 0, sol: 0 }, pay); oda.sonraGoz = null; oda.bakan = null; if (goz === 'panel' && oda.ben) oda.yuru([1.35, 1.2], oda.ben); oda.gozEt(goz, sn ?? 1.1); return oda; }
