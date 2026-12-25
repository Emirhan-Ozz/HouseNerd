// Tek 3D oda: ilk sayfa istediğinde kurulur, sonra bütün sayfalar aynı odayı kullanır.
import { Sahne } from './sahne.js?v=2'; import { azHareket } from './parca.js?v=2';
export const oda = new Sahne(document.getElementById('masa')); oda.balonKok = document.getElementById('balonlar'); oda.az = azHareket();
document.fonts?.load('800 100px Unbounded').then(() => oda.c.yazitipi(), () => { });
/** Sayfaya girerken: önceki işi bırakır, ekran paylarını ve bakışı ayarlar */
export function odaya(goz, { pay = {}, agir = false, sn } = {}) { oda.temizle(); oda.az = azHareket(); oda.agir = agir; oda.dur = false; Object.assign(oda.pay, { ust: 0, alt: 0, sag: 0, sol: 0 }, pay); oda.sonraGoz = null; oda.elde = false; oda.bakan = null; if (oda.n) oda.n.istaDik = false; oda.gozEt(goz, sn ?? 1.1); return oda; }
