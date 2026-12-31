// Tek 3D oda: ilk sayfa istediğinde kurulur, sonra bütün sayfalar aynı odayı kullanır.
import { Sahne } from './sahne.js?v=24'; import { azHareket } from './parca.js?v=24'; import { DOSYA, temada } from './salonlar.js?v=24'; import { dil } from './dil.js?v=24';
const kok = document.documentElement;
export const oda = new Sahne(document.getElementById('masa'), !!temada()); oda.balonKok = document.getElementById('balonlar'); oda.az = azHareket();
/** Tema seçiliyse masa temanın salonundadır (salon-*.js); dosya inmezse oyuncunun seçtiği salonda oynanır */
let dilS; async function temaOda() { const ad = temada(); try { const s = ad && (await DOSYA[ad]()).SALON; if (ad === temada()) { const yeni = dilS !== dil(); dilS = dil(); oda.salon(ad, s, yeni); } } catch (e) { console.error('Tema salonu kurulamadı:', e); oda.salon(null); } }
export const salonHazir = temaOda(); document.addEventListener('wn:themechange', temaOda);
new MutationObserver(() => { oda.gez(!!temada() && kok.classList.contains('yalniz-tema')); if (dilS && dilS !== dil()) temaOda(); /* duvardaki yazılar yeni dilde yeniden çizilir */ }).observe(kok, { attributes: true, attributeFilter: ['class', 'lang'] });
document.fonts?.load('800 100px Unbounded').then(() => oda.c.yazitipi(), () => { });
/** Sayfaya girerken: önceki işi bırakır, ekran paylarını ve bakışı ayarlar */
export function odaya(goz, { pay = {}, agir = false, sn } = {}) { oda.temizle(); oda.az = azHareket(); oda.agir = agir; oda.dur = false; Object.assign(oda.pay, { ust: 0, alt: 0, sag: 0, sol: 0 }, pay); oda.sonraGoz = null; oda.bakan = null; if (goz === 'panel' && oda.ben) oda.yuru([1.35, 1.2], oda.ben); oda.gozEt(goz, sn ?? 1.1); return oda; }
