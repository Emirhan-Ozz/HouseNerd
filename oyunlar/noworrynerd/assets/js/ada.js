// Ada haritası: on sekiz yerin çevresine çizilen dairelerin birleşimi kıyıyı oluşturur. Geniş ekranda enine, telefonda boyuna.
import { YER, yerSvg, palm } from './yerler.js?v=24';
import { OYUNLAR } from './oyunlar.js?v=24';
import { esyaSvg } from './esya.js?v=24';
import { D, madalya } from './kayit.js?v=24';
import { uclu, esc, nerdy } from './parca.js?v=24';
import { T } from './dil.js?v=24';
const EN = { W: 1600, H: 900, r: 176, l: [[385, 150], [662, 128], [938, 140], [1214, 160], [1368, 342], [1092, 326], [815, 318], [540, 322], [262, 344], [246, 542], [528, 520], [808, 516], [1084, 524], [1364, 540], [1216, 730], [940, 714], [664, 712], [392, 730]], palm: [[118, 470, 1.2, -1], [1500, 480, 1.25, 1], [1080, 250, .7, 1], [410, 460, .7, -1], [950, 640, .65, 1], [520, 690, .7, -1]] };
const BOY = { W: 780, H: 1650, r: 148, l: [[150, 150], [390, 200], [632, 152], [634, 420], [392, 466], [148, 422], [150, 692], [392, 736], [632, 694], [634, 962], [390, 1006], [148, 964], [150, 1232], [392, 1276], [632, 1234], [632, 1496], [390, 1530], [148, 1498]], palm: [[270, 110, .7, 1], [520, 350, .6, -1], [270, 640, .65, 1], [516, 900, .65, 1], [262, 1180, .7, -1], [508, 1440, .65, 1]] };
const da = (l, r, f, ek = '') => `<g fill="${f}"${ek}>${l.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
/** Yeni kazanılan renkler: haritaya dönünce gözünün önünde boyansın */
export const yeniRenk = () => OYUNLAR.filter(o => madalya(o.id) && !D.gordu['r-' + o.id]).map(o => o.id);
export function ada(boyuna) {
  const A = boyuna ? BOY : EN, yeni = yeniRenk(), yol = A.l.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + (y + 34)).join('');
  return `<div class="ada ${boyuna ? 'boy' : 'en'}" style="aspect-ratio:${A.W}/${A.H}"><i class="a-zemin"></i><svg class="ada-zemin" viewBox="0 0 ${A.W} ${A.H}" aria-hidden="true" preserveAspectRatio="none"><g class="kz">
    ${da(A.l, A.r + 62, '#49c9bf', ' opacity=".55"')}<g class="kopuk">${da(A.l, A.r + 27, '#dff7f0')}</g>${da(A.l.map(([x, y]) => [x, y + 13]), A.r + 6, '#c98f45')}${da(A.l, A.r + 6, '#f7d795')}${da(A.l.map(([x, y]) => [x, y - 5]), A.r - 8, '#fbe5b4')}</g>
    ${A.l.map(([x, y], i) => { const id = OYUNLAR[i].id; return `<ellipse class="toprak${madalya(id) && !yeni.includes(id) ? ' renkli' : ''}" data-t="${id}" cx="${x}" cy="${y + 16}" rx="${A.r * .8}" ry="${A.r * .62}" style="--c:${YER[id][0]}"/>`; }).join('')}
    <path class="ada-yol" d="${yol}" fill="none" stroke="#fffaf0" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 23"/><g class="kz">${A.palm.map(([x, y, s, d]) => palm(x, y, s, d)).join('')}</g></svg>
    ${OYUNLAR.map((o, i) => { const [x, y] = A.l[i], m = madalya(o.id); return `<a class="yer${m ? '' : ' gri'}${yeni.includes(o.id) ? ' gri boyanacak' : ''}" data-y="${o.id}" data-g="${o.grup}" href="#/oyna/${o.id}" style="left:${x / A.W * 100}%;top:${y / A.H * 100}%;z-index:${20 - Math.round(y / A.H * 12)}">${yerSvg(o.id)}<span class="yer-ad">${esc(T(...o.ad))}</span>${m ? uclu(m) : ''}</a>`; }).join('')}
    ${boyuna ? '' : `<span class="ada-tekne t1">${esyaSvg('yelken')}</span><span class="ada-tekne t2">${esyaSvg('balik')}</span>`}<i class="a-ek a1"></i><i class="a-ek a2"></i><i class="a-ek a3"></i></div>`;
}
