// Telefonda sayfayı parmakla büyütme. Oyun alanı parmak hareketlerini kendine ayırır (touch-action: none); bu yüzden kapakta ya da bir pencerede büyütülen sayfa
// oyuna girince büyük kalır ve geri küçültülemez. Burası oyun alanı öne gelince büyütmeyi sıfırlar. Yazı okunan sayfalarda parmakla büyütme çalışmayı sürdürür.
// ekosistem.js ve arkadaslik.js bunu içe alır; oyunların ayrıca bir şey yapması gerekmez.
const vv = globalThis.visualViewport, m = document.querySelector('meta[name="viewport"]'), ilk = m?.content || ''; let is = 0;
const buyuk = () => vv && vv.scale > 1.02;
const oyunAlani = e => { for (; e?.nodeType === 1; e = e.parentElement) if (getComputedStyle(e).touchAction === 'none') return true; return false; };
/** Büyütmeyi sıfırlar: en büyük ölçek 1 yapılınca tarayıcı kendisi küçültür; küçülünce (en geç üç saniyede) eski ayar geri konur */
export function yakinlikSil() { if (!m || !buyuk()) return; clearInterval(is); m.content = ilk.replace(/,\s*(maximum-scale|user-scalable)=[^,]*/g, '') + ', maximum-scale=1, user-scalable=no'; let n = 0; is = setInterval(() => { if (n++ < 2 || (buyuk() && n < 25)) return; clearInterval(is); m.content = ilk; }, 120); }
const bak = () => { if (buyuk() && !document.querySelector('dialog[open]') && oyunAlani(document.elementFromPoint(innerWidth / 2, innerHeight / 2))) yakinlikSil(); };
if (vv && matchMedia('(pointer: coarse)').matches) {
  document.documentElement.style.touchAction = 'manipulation'; // düğmeye art arda hızlı dokununca sayfa büyümesin
  addEventListener('hashchange', () => [80, 500, 1500, 3500].forEach(t => setTimeout(bak, t))); document.addEventListener('close', () => setTimeout(bak, 60), true);
  document.addEventListener('touchstart', e => { if (e.touches.length === 1 && buyuk() && oyunAlani(e.target)) yakinlikSil(); }, { capture: true, passive: true });
}
