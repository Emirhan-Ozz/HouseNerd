// Telefonun kendi klavyesi. Telefon onu yalnızca odaklanmış bir yazı alanı için ve dokunma anında açar; harfleri görünmez bir alan toplar, oyuna tek tek verir.
export const TELEFON = matchMedia('(pointer: coarse)').matches;
// İmlecin önünde hep silinecek bir şey durmalı, yoksa silme tuşu ses vermez.
const DOLGU = '........', v = window.visualViewport;
let alan = null, eski = DOLGU, dinle = null, zaman = 0;
const odakta = () => !!alan && document.activeElement === alan;
const doldur = () => { if (alan.value !== DOLGU) alan.value = DOLGU; eski = DOLGU; if (odakta()) alan.setSelectionRange(DOLGU.length, DOLGU.length); };
function kur() {
  alan = document.createElement('input'); for (const [a, d] of Object.entries({ type: 'text', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'send', tabindex: '-1', 'aria-hidden': 'true' })) alan.setAttribute(a, d);
  alan.style.cssText = 'position:fixed;top:0;left:0;z-index:-1;width:120px;height:24px;padding:0;border:0;font-size:16px;opacity:0;pointer-events:none;caret-color:transparent'; document.body.append(alan); // 16 pikselden küçük yazıda iOS sayfayı yakınlaştırır
  // Telefon klavyeleri tuş adı bildirmez: eski ve yeni metin karşılaştırılır. Kaydırarak yazılan kelime de böyle gelir.
  alan.addEventListener('input', () => {
    const y = alan.value; let a = 0, b = 0; while (a < eski.length && a < y.length && eski[a] === y[a]) a++; while (b < eski.length - a && b < y.length - a && eski.at(-1 - b) === y.at(-1 - b)) b++;
    const giden = eski.slice(a, eski.length - b), gelen = y.slice(a, y.length - b).normalize('NFC'); eski = y; if (eski.length < 4 || eski.length > 60) doldur();
    if (giden && !gelen) dinle?.('⌫'); for (const h of gelen) if (/\p{L}/u.test(h)) dinle?.(h);
  });
  alan.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
  alan.addEventListener('focus', () => { zaman = performance.now(); });
}
export const klavye = {
  /** Yalnızca bir dokunuşun içinde çağrılınca açılır. f(h): bir harf ya da '⌫' */
  ac(f, tuval) { if (!TELEFON) return; if (!alan) kur(); dinle = f || dinle; if (odakta() && this.ortulen(tuval) < 1 && performance.now() - zaman > 900) alan.blur(); alan.focus({ preventScroll: true }); doldur(); },
  kapat() { dinle = null; if (odakta()) alan.blur(); },
  /** Telefonun geri tuşuyla indirilen klavye odağı bırakmaz: örttüğü yer yeniden açılınca odak da bırakılır */
  indi() { if (odakta()) alan.blur(); },
  get odakta() { return odakta(); },
  /** Odaklanalı kaç saniye oldu */
  get sure() { return odakta() ? (performance.now() - zaman) / 1000 : 0; },
  /** Klavyenin ögenin altından örttüğü yer (css pikseli) */
  ortulen(el) { if (!v || !el || !odakta() || v.scale > 1.05) return 0; const o = el.getBoundingClientRect().bottom - v.offsetTop - v.height; return o > 100 ? o : 0; },
};
