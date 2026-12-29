// Maç sonu kartı ve sayıların tablosu. Bütün maç türleri bunu kullanır.
import { T } from './dil.js?v=21'; import { esc, simge, nerdy, canlandir, para, yildizlar } from './parca.js?v=21';
export const kmh = v => Math.round(v * 3.6);
const SATIR = m => [[T('As', 'Aces'), 'as'], ...(m.oyun === 'tenis' ? [[T('Çift hata', 'Double faults'), 'cift']] : []), [T('Kazandıran vuruş', 'Winners'), 'kazandiran'], [T('Kendi hatası', 'Errors'), 'hata'], [T('Mükemmel vuruş', 'Perfect hits'), 'mukemmel'], [T('En hızlı vuruş (km/sa)', 'Fastest shot (km/h)'), 'enHiz']];
export const tablo = (m, ad) => `<table class="ist"><caption class="gizli">${T('Maç sayıları', 'Match stats')}</caption><thead><tr><th scope="col">${esc(ad[0])}</th><td></td><th scope="col">${esc(ad[1])}</th></tr></thead><tbody>${SATIR(m).map(([y, k]) => { const v = m.ist.map(q => (k === 'enHiz' ? kmh(q[k]) : q[k])); return `<tr><td class="${v[0] > v[1] ? 'cok' : ''}">${v[0]}</td><th scope="row">${y}</th><td class="${v[1] > v[0] ? 'cok' : ''}">${v[1]}</td></tr>`; }).join('')}<tr><td colspan="3" class="er">${T(`En uzun ralli: <b>${m.enRalli}</b> vuruş`, `Longest rally: <b>${m.enRalli}</b> shots`)}</td></tr></tbody></table>`;
export const setler = m => m.skor.gecmis.map(g => `${g[0]}–${g[1]}`).join('  ');
/** o: { baslik, alt, hal, m, ad, yildiz: [bit, [açıklama×3]], odul, dugme: html, ek } */
export function sonucKart(yer, o) {
  globalThis.dispatchEvent?.(new Event('nerd:tur'));
  yer.innerHTML = `<section class="sonuc" aria-label="${T('Sonuç', 'Result')}"><header>${nerdy(o.hal || 'cheer')}<div><h2 tabindex="-1">${o.baslik}</h2><p>${o.alt || ''}</p></div></header>${o.yildiz ? `<ul class="s-yil">${o.yildiz[1].map((y, i) => `<li class="${(o.yildiz[0] >> i) & 1 ? 'var' : ''}">${yildizlar((o.yildiz[0] >> i) & 1, 1)}<span>${y}</span></li>`).join('')}</ul>` : ''}${o.ek || ''}${o.m ? tablo(o.m, o.ad) : ''}${o.odul ? `<p class="odul">${T('Kazandın:', 'Earned:')} ${para(o.odul)}</p>` : ''}<div class="alt-dug">${o.dugme}</div></section>`; canlandir(yer); yer.querySelector('h2').focus({ preventScroll: true });
}
export { simge };
