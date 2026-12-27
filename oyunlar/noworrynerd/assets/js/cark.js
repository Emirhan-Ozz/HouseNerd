// Sıkıntı çarkı: "canım sıkılıyor, sen seç" diyenler için.
import { OYUNLAR } from './oyunlar.js?v=17';
import { YER, yerSvg } from './yerler.js?v=17';
import { D, sakla, madalya } from './kayit.js?v=17';
import { T } from './dil.js?v=17';
import { pencere, esc, bekle, azHareket, $ } from './parca.js?v=17';
import { ses, titre } from './ses.js?v=17';
export async function cark(git) {
  const n = OYUNLAR.length, a = 360 / n, nok = (d, r) => { const z = (d - 90) * Math.PI / 180; return `${(Math.cos(z) * r).toFixed(1)} ${(Math.sin(z) * r).toFixed(1)}`; };
  const dilim = OYUNLAR.map((o, i) => `<path d="M0 0L${nok(i * a - a / 2, 190)}A190 190 0 0 1 ${nok(i * a + a / 2, 190)}Z" fill="${['#ff6b4a', '#ffc933', '#12a59b', '#fffaf0', '#3f9be8', '#ff9fb2'][i % 6]}"/><g transform="rotate(${i * a}) translate(0 -150)"><svg x="-34" y="-32" width="68" height="60" viewBox="-100 -96 200 170">${yerSvg(o.id).replace(/<\/?svg[^>]*>/g, '')}</svg></g>`).join('');
  const p = pencere(`<h2>${T('Sıkıntı çarkı', 'The boredom wheel')}</h2><div class="cark"><svg viewBox="-200 -200 400 400" aria-hidden="true"><circle r="199" fill="#14304a"/><g class="cark-don">${dilim}</g><circle r="34" fill="#14304a"/><circle r="26" fill="#ffc933"/></svg><i class="cark-ok"></i></div><p class="cark-soz" role="status">${T('Çevir, ada seçsin.', 'Spin and let the island choose.')}</p><div class="pencere-alt"><button type="button" class="dug" data-cevir>${T('Çevir', 'Spin')}</button><button type="button" class="dug ana" data-kapat="oyna" hidden>${T('Oyna', 'Play')}</button></div>`, { sinif: 'cark-p', ad: T('Sıkıntı çarkı', 'The boredom wheel') });
  let aci = 0, secilen = null, don = false; const g = $('.cark-don', p.d), cv = $('[data-cevir]', p.d), oy = $('[data-kapat="oyna"]', p.d);
  async function cevir() {
    if (don) return; don = true; cv.disabled = true; oy.hidden = true; D.ist.sec++; sakla(); const agir = OYUNLAR.flatMap((o, i) => Array(madalya(o.id) ? 1 : 3).fill(i)); let i = agir[Math.floor(Math.random() * agir.length)]; if (OYUNLAR[i] === secilen) i = (i + 5) % n; secilen = OYUNLAR[i]; const ms = azHareket() ? 10 : 3200, son = Math.ceil(aci / 360) * 360 + 360 * 5 - i * a + (Math.random() - .5) * a * .7;
    const an = g.animate([{ transform: `rotate(${aci}deg)` }, { transform: `rotate(${son}deg)` }], { duration: ms, easing: 'cubic-bezier(.12,.7,.12,1)', fill: 'forwards' }); let onceki = 0; const bas = performance.now(); (function tik() { if (!don || !p.d.isConnected) return; const q = Math.min(1, (performance.now() - bas) / ms), y = Math.floor((1 - (1 - q) ** 4) * (son - aci) / a); if (y !== onceki) { onceki = y; ses('tik'); } requestAnimationFrame(tik); })(); await Promise.race([an.finished.catch(() => { }), bekle(ms + 200)]); aci = son; g.style.transform = `rotate(${son}deg)`; an.cancel(); don = false; if (!p.d.isConnected) return; ses('tepe'); titre(30); $('.cark-soz', p.d).innerHTML = `<b>${esc(T(...secilen.ad))}</b> ${esc(T(...secilen.alt))}`; cv.textContent = T('Bir daha', 'Again'); cv.disabled = false; oy.hidden = false; oy.focus();
  }
  cv.addEventListener('click', cevir); if (await p.soz === 'oyna' && secilen) git('oyna/' + secilen.id);
}
