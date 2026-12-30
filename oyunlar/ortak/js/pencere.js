// Kendi penceresi olmayan sayfalar (apartmanın ana sayfası, WordNerd) için pencere, soru, bildirim ve kopyalama. Görünüşü css/pencere.css'tedir.
// Oyunlar kendi pencerelerini kullanır; adlar ve dönen değerler onlarınkiyle aynıdır.
import { ikon } from './ikon.js?v=33';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let bEl = null, bS = 0;
/** T: (tr, en) => sayfanın dilindeki yazı */
export function pencereKur(T) {
  function bildir(yazi, ms = 2600) {
    if (!bEl) { bEl = document.createElement('div'); bEl.className = 'ek-bil'; bEl.setAttribute('role', 'status'); if (bEl.showPopover) bEl.popover = 'manual'; document.body.append(bEl); }
    if (bEl.showPopover) { if (bEl.matches(':popover-open')) bEl.hidePopover(); bEl.showPopover(); } bEl.innerHTML = yazi; void bEl.offsetWidth; bEl.classList.add('var'); clearTimeout(bS);
    bS = setTimeout(() => { bEl.classList.remove('var'); bS = setTimeout(() => { if (bEl.showPopover && bEl.matches(':popover-open')) bEl.hidePopover(); }, 280); }, ms);
  }
  /** data-kapat taşıyan düğme pencereyi kapatır, değeri söz olarak döner */
  function pencere(html, { sinif = '', ad = '' } = {}) {
    const d = document.createElement('dialog'); d.className = 'ek-pen ' + sinif; if (ad) d.setAttribute('aria-label', ad); d.innerHTML = `<button type="button" class="ek-pen-x" data-kapat="" aria-label="${T('Kapat', 'Close')}">${ikon('close', 18)}</button>${html}`; document.body.append(d); d.showModal();
    // Telefonda klavye açılınca pencere görünen alana sığar, yazılan alan görünür kalır.
    const v = window.visualViewport, sigdir = () => {
      if (v.scale > 1.01) return;
      d.style.setProperty('--ek-vh', v.height + 'px'); d.style.setProperty('--ek-vt', v.offsetTop + 'px');
      d.classList.toggle('klavye', v.height < innerHeight - 80); d.classList.toggle('kisa', v.height < 320);
      const a = document.activeElement; if (d.contains(a) && a.matches('input, textarea')) a.scrollIntoView({ block: 'nearest' });
    };
    if (v) { sigdir(); v.addEventListener('resize', sigdir); v.addEventListener('scroll', sigdir); }
    const adres = location.href, geri = () => { if (location.href !== adres) d.close(); }; addEventListener('popstate', geri); // geri tuşu sayfayı değiştirdiyse pencere üstünde kalmaz
    const soz = new Promise(ok => {
      d.addEventListener('click', e => { const b = e.target.closest('[data-kapat]'); if (b) { d.returnValue = b.dataset.kapat; d.close(); } else if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } });
      d.addEventListener('close', () => { removeEventListener('popstate', geri); v?.removeEventListener('resize', sigdir); v?.removeEventListener('scroll', sigdir); ok(d.returnValue || ''); d.remove(); });
    });
    return { d, soz, kapat: v => { d.returnValue = v || ''; d.close(); } };
  }
  const sor = async (baslik, yazi, evet, { hayir = T('Vazgeç', 'Cancel') } = {}) => await pencere(`<div class="ek-kutu"><h2>${esc(baslik)}</h2>${yazi ? `<p>${esc(yazi)}</p>` : ''}<div class="ek-satir"><button type="button" class="ek-dug" data-kapat="">${esc(hayir)}</button><button type="button" class="ek-dug ana" data-kapat="evet">${esc(evet)}</button></div></div>`, { ad: baslik }).soz === 'evet';
  const kopyala = async (yazi, oldu = T('Kopyalandı', 'Copied')) => { try { await navigator.clipboard.writeText(yazi); bildir(oldu); } catch { pencere(`<div class="ek-kutu"><h2>${T('Kopyala', 'Copy')}</h2><label class="ek-alan">${T('Bu satırı seç ve kopyala', 'Select and copy this line')}<input readonly value="${esc(yazi)}"></label></div>`).d.querySelector('input').select(); } };
  return { pencere, sor, bildir, kopyala };
}
