// Oyunların skin çizimlerini gerektiğinde yükler ve avatar çizicisine (WN) ekler.
//   const WN = await avatarHazir(avatar1, avatar2);  yuz.innerHTML = WN.avatarSVG(avatar1);
// WordNerd de bu dosyayı canlı yükler (assets/js/skin.js); orada çizici zaten sayfadadır. avatarHazir, kapakResmi, skinBul ve skinRenk'in adı değişmez.
import { SKIN, skinBul, skinOyunu, skinRenk } from './skin-liste.js?v=34';
export { skinBul, skinRenk };

const yuklenen = new Map(); // oyun → söz

/** Oyunun çizimlerini ekler. Dosya gelmezse parça varsayılan görünür; sonraki istekte yeniden denenir. */
function oyunYukle(oyun) {
  if (!yuklenen.has(oyun)) {
    yuklenen.set(oyun, import(`./skin/${oyun}.js?v=34`).then(({ default: ciz }) => {
      for (const [yuva, l] of Object.entries(ciz(window.WN.avatarArac))) Object.assign(window.WN.avatarEk[yuva], l);
      return true;
    }).catch(() => { yuklenen.delete(oyun); return false; }));
  }
  return yuklenen.get(oyun);
}

const cizimi = { bg: 1, outfit: 1, hat: 1, glasses: 1, frame: 1 };
export const gereken = avatar => (avatar && typeof avatar === 'object'
  ? Object.entries(avatar).filter(([yuva]) => Object.hasOwn(cizimi, yuva)).map(([, id]) => skinOyunu(id)).filter(Boolean) : []);

/** Verilen avatarların çizilebildiği WN'yi döndürür. */
export async function avatarHazir(...avatarlar) {
  if (!window.WN?.avatarSVG) await import('./wordnerd-avatar.js?v=34');
  if (window.WN.avatarEk) await Promise.all([...new Set(avatarlar.flatMap(gereken))].map(oyunYukle));
  return window.WN;
}
/** Düzenleyici: bütün oyunların çizimleri */
export const hepsiHazir = () => avatarHazir(...Object.keys(SKIN).map(o => ({ hat: o + '-' + o })));

/** Oyun kapağının resmi; listede yoksa boş. WordNerd'in kapakları resim değildir, bkz. gorunum.js kapakHtml. */
export const kapakResmi = id => (skinBul('banner', id)
  ? new URL(`../img/skin/${id}.svg?v=34`, import.meta.url).href : '');
