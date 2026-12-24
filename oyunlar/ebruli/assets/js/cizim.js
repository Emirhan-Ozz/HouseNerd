// Küçük SVG parçaları: yıldızlar, kavanozlar, fırça
import { kar } from './motor.js?v=16';

const yildizYol = (r, k = .52) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = (-90 + i * 36) * Math.PI / 180, q = i % 2 ? r * k : r; return (Math.cos(a) * q).toFixed(1) + ' ' + (Math.sin(a) * q).toFixed(1); }).join('L') + 'Z';
const Y = yildizYol(20.5), Y2 = yildizYol(10, .5);

/** Teknenin üstündeki yıldız. (0,0) merkezli */
export const yildizSvg = (no, renk) => `
  <g class="isin" stroke="#fff" stroke-width="5" stroke-linecap="round">${Array.from({ length: 10 }, (_, i) => `<path d="M0 -40V-54" transform="rotate(${i * 36})"/>`).join('')}</g>
  <g class="ic"><path d="${Y}" transform="translate(0 4)" fill="#0b1030" opacity=".4" stroke="#0b1030" stroke-width="11" stroke-linejoin="round"/>
  <path d="${Y}" fill="#fffdf6" stroke="#fffdf6" stroke-width="12" stroke-linejoin="round"/>
  <path class="govde" d="${Y}" fill="${renk}" stroke="${renk}" stroke-width="4.500" stroke-linejoin="round"/>
  <text y="8" fill="#1a1033">${no}</text></g>`;

/** Sonuç satırındaki küçük yıldız: 2 dolu, 1 yarım, 0 boş */
export const minikYildiz = v => `<svg viewBox="-13 -13 26 26" role="img" aria-label="${['kaçtı', 'renkte', 'gözde'][v]}"><path d="${Y2}" fill="${v === 2 ? '#F1B434' : '#fff'}" stroke="#1F2A5A" stroke-width="2.600" stroke-linejoin="round"/>${v === 1 ? '<path d="M0 -10L-2.900 -4L-9.500 -3.100L-4.800 1.600L-5.900 8.100L0 5Z" fill="#F1B434"/>' : ''}</svg>`;

/** Raftaki boya kavanozu. r damlanın boyu: büyük damla, büyük kavanoz */
export function kavanoz(renk, r, no, ad, durum) {
  const w = r * .62 + 10, h = r * .56 + 32, dolu = durum === 'bitti' ? .1 : .7, koyu = kar(renk, '#170a24', .3), acik = kar(renk, '#ffffff', .4);
  return `<svg viewBox="${-w / 2 - 5} ${-h - 12} ${w + 10} ${h + 13}"><ellipse cy="-1" rx="${w / 2 + 3}" ry="4" fill="#4a2410" opacity=".3"/>
    <rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="11" fill="#fff" opacity=".72"/>
    <rect x="${-w / 2 + 4}" y="${-h * dolu}" width="${w - 8}" height="${h * dolu - 4}" rx="7" fill="${renk}"/><rect x="${-w / 2 + 4}" y="${-h * dolu}" width="${w - 8}" height="7" rx="3.500" fill="${acik}"/>
    <rect x="${w / 2 - 13}" y="${-h * dolu + 7}" width="9" height="${Math.max(0, h * dolu - 13)}" rx="4.500" fill="${koyu}" opacity=".55"/>
    <rect x="${-w / 2 - 4}" y="${-h - 5}" width="${w + 8}" height="11" rx="5" fill="#fff"/><rect x="${-w / 2 - 4}" y="${-h + 1}" width="${w + 8}" height="5" rx="2.500" fill="#d9cbb0"/>
    <rect x="${-w / 2 + 7}" y="${-h + 13}" width="5" height="${h - 26}" rx="2.500" fill="#fff" opacity=".8"/>
    <circle cy="${-h * .4}" r="${Math.min(15, w * .27)}" fill="#FFFBF0" stroke="${koyu}" stroke-width="2.500"/><text y="${-h * .4 + 7}" text-anchor="middle" font-family="Rubik, sans-serif" font-weight="800" font-size="19" fill="#1F2A5A">${no}</text></svg>`;
}
/** Kavanozun ekran genişliği (raf boşluğuna göre küçülebilir) */
export const kavanozEn = r => r * .62 + 20;

/** Gül dalından at kılı fırça; ucu (0,0), sapı sağ alta uzanır */
export const firca = `<g class="el"><g transform="translate(16 22)" opacity=".28"><path d="M4 6L92 116" stroke="#050a24" stroke-width="13" stroke-linecap="round"/></g>
  <g transform="rotate(-39)"><path d="M0 62C-3 96 5 128 -2 160S4 214 0 236" stroke="#6B3D22" stroke-width="12" stroke-linecap="round"/><path d="M-2 64C-5 96 3 128 -4 160S2 214 -2 232" stroke="#B97B4B" stroke-width="3.500" stroke-linecap="round"/>
  <path d="M5 98l13 -7l-9 15zM-7 138l-13 -6l9 14zM4 184l13 -6l-10 14z" fill="#6B3D22"/>
  <path d="M-3 164C-20 156 -40 162 -48 178C-32 186 -12 180 -3 164Z" fill="#5FA257"/><path d="M-3 164C-18 166 -34 172 -48 178C-32 186 -12 180 -3 164Z" fill="#3E7A45"/>
  <path d="M-11 60C-20 40 -13 16 0 0C13 16 20 40 11 60Z" fill="#35251F"/><path class="uc" d="M-14.500 38C-13 22 -7 9 0 0C7 9 13 22 14.500 38Q7 30 0 36Q-7 41 -14.500 38Z"/><path d="M-7 27Q-6 17 -2 11" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <rect x="-12" y="55" width="24" height="15" rx="5" fill="#F6EDDC"/><path d="M-11 60H11M-11 65H11" stroke="#C9A36A" stroke-width="2"/></g></g>`;
