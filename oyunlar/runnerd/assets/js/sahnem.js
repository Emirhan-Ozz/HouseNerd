// Bütün sayfaların paylaştığı tek 3B sahne. WebGL2 yoksa S boş kalır, uygulama.js bunu söyler.
import { Sahne } from './sahne.js?v=21'; import { D } from './kayit.js?v=21'; import { azHareket } from './parca.js?v=21'; import { temaSec } from './mekan.js?v=21';
export let S = null;
try { S = new Sahne(document.getElementById('sahne'), temaSec(D.tema)); S.giy(D.giy); S.az = azHareket(); S.vitrin(); addEventListener('pointermove', e => { if (e.pointerType !== 'touch') S.fare = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; }, { passive: true }); } catch (e) { console.error(e); }
/** Ekran dik mi: panel altta, Nerdy üstte durur */
export const dik = () => innerWidth < innerHeight * .9;
/** Nerdy'yi panelin açıkta bıraktığı yere koyar */
export function yerles(ayar = {}) { const kur = () => S.vitrin({ ...ayar, yer: dik() ? ayar.dik || [0, .42] : ayar.yatay || [.36, .02], yakin: dik() ? ayar.dikYakin || .82 : ayar.yakin || 1.02 }); kur(); addEventListener('resize', kur); return () => removeEventListener('resize', kur); }
