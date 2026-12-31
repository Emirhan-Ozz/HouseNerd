// Bütün sayfaların paylaştığı tek 3B sahne. WebGL2 yoksa S boş kalır, uygulama.js bunu söyler.
import { Sahne } from './sahne.js?v=25'; import { D } from './kayit.js?v=25'; import { azHareket } from './parca.js?v=25'; import { TEMA, temaSec, temaKimlik } from './mekan.js?v=25'; import { sehirYukle } from './sehir.js?v=25';
export let S = null;
const ilk = temaSec(D.tema); if (!TEMA[ilk].hazir) await Promise.race([sehirYukle(ilk), new Promise((_, r) => setTimeout(r, 4000, new Error('şehir gecikti')))]).catch(e => console.warn('şehir inmedi, İstanbul açılıyor', e));
try { S = new Sahne(document.getElementById('sahne'), TEMA[ilk].hazir ? ilk : 'istanbul'); S.giy(D.giy); S.az = azHareket(); S.vitrin(); addEventListener('pointermove', e => { if (e.pointerType !== 'touch') S.fare = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; }, { passive: true }); } catch (e) { console.error(e); }
let istenen = '';
/** Menünün arkasındaki şehri değiştirir; dosyası inene kadar eskisi durur, sonradan başka tema seçilirse o geçerlidir. Seçilen şehir açılamazsa false döner */
export async function temaGoster(id) { istenen = id; try { await sehirYukle(id); } catch { return istenen !== id; } if (istenen === id) await S.derlensin(id); if (istenen !== id) return true; S.temaKur(id); dispatchEvent(new Event('rn:sehir')); return S.mod === 'kosu' || S.temaAd === temaKimlik(id); }
if (S && !TEMA[ilk].hazir) void temaGoster(ilk); // açılışta gecikti: menü İstanbul'la açıldı, şehir inince değişir
/** Ekran dik mi: panel altta, Nerdy üstte durur */
export const dik = () => innerWidth < innerHeight * .9;
/** Nerdy'yi panelin açıkta bıraktığı yere koyar */
export function yerles(ayar = {}) { const kur = () => S.vitrin({ ...ayar, yer: dik() ? ayar.dik || [0, .42] : ayar.yatay || [.36, .02], yakin: dik() ? ayar.dikYakin || .82 : ayar.yakin || 1.02 }); kur(); addEventListener('resize', kur); return () => removeEventListener('resize', kur); }
