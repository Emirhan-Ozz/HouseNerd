// Oyuncunun NerdHouse'ta seçtiği görünüş (avatar, kapak, unvan, renk) her ekranda buradan çizilir.
// Avatarı olmayan ya da çizimi inmeyen oyuncunun yerindeki Nerdy ya da harf olduğu gibi kalır.
import { rpc } from './hesap.js?v=35';
import { avatarHazir, kapakResmi } from './skin-ciz.js?v=35';
import { skinRenk } from './skin-liste.js?v=35';
import { unvanAdi } from './avatar-ad.js?v=35';

const WORDNERD = 'https://emirhan-ozz.github.io/WordNerdRevolution/';
const dolu = a => !!a && typeof a === 'object' && Object.keys(a).length > 0;

const stiller = new Map(); // adres → söz
/** Biçim dosyasını bir kez ekler; söz dosya inince ya da inemeyince biter. */
export function stil(adres) {
  if (!stiller.has(adres)) {
    stiller.set(adres, new Promise(tamam => {
      const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: adres, onload: tamam });
      l.onerror = () => { stiller.delete(adres); l.remove(); tamam(); };
      document.head.append(l);
    }));
  }
  return stiller.get(adres);
}
export const stilYukle = () => stil(new URL('../css/gorunum.css?v=35', import.meta.url).href);

/** Avatarı alanın içine çizer. Çizdiyse true. */
export async function yuzCiz(alan, avatar, gecerli = () => true) {
  if (!alan || !dolu(avatar)) return false;
  try {
    const WN = await avatarHazir(avatar);
    if (!alan.isConnected || !gecerli()) return false;
    alan.innerHTML = WN.avatarSVG(avatar);
    return true;
  } catch { return false; }
}

/** Unvanın adı; yoksa boş */
export const unvan = (avatar, T) => { const a = dolu(avatar) && unvanAdi(avatar.title); return a ? T(...a) : ''; };

/** Profil rengini alana verir (--skin: geçiş, --skin1: ilk renk). Renk seçilmemişse oyunun teması kalır. */
export function renkVer(alan, avatar) {
  const r = dolu(avatar) && skinRenk(avatar.renk);
  alan.classList.toggle('hn-renkli', !!r);
  if (r) { alan.style.setProperty('--skin', `linear-gradient(120deg, ${r.join(', ')})`); alan.style.setProperty('--skin1', r[0]); }
  else { alan.style.removeProperty('--skin'); alan.style.removeProperty('--skin1'); }
}

/** Kapağın HTML'i; kapak yoksa boş. WordNerd'in kapakları dört katmandır, biçimi ve resimleri yayındaki WordNerd'den gelir. */
export function kapakHtml(id) {
  if (typeof id !== 'string' || !/^[a-z\d-]+$/i.test(id) || id === 'none') return '';
  const resim = kapakResmi(id);
  if (resim) return `<img src="${resim}" alt="" decoding="async">`;
  stil(WORDNERD + 'assets/css/banners.css');
  return `<span class="profile-banner banner-${id}"><i></i><i></i><i></i><i></i></span>`;
}

/** Hesabın görünüşü: { yuz, unvan }. Avatarı yoksa ya da alınamazsa null. */
export async function hesapGorunusu(ad, T) {
  const { veri } = await rpc('hn_profil', { p_ad: ad });
  if (!veri?.ok || !dolu(veri.avatar)) return null;
  return { yuz: (await avatarHazir(veri.avatar)).avatarSVG(veri.avatar), unvan: unvan(veri.avatar, T) };
}
