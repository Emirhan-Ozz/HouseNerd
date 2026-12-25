// Nerdy: WordNerd'in maskotu. Çizim, WordNerdRevolution/web/assets/js/nerdy.js içindeki kuklanın "classic" kıyafetli duruşudur.
import { path, line, circ, ell, rect, mix, g } from './lib.mjs';

const A = '#5fae58', B = '#93cf7b';

export const nerdyDefs = `
  <linearGradient id="wn-nb" x1=".2" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="${mix(B, '#ffffff', .3)}"/><stop offset=".4" stop-color="${B}"/><stop offset="1" stop-color="${A}"/></linearGradient>
  <linearGradient id="wn-ns" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(A, '#000000', .2)}"/><stop offset="1" stop-color="${mix(A, '#000000', .45)}"/></linearGradient>
  <radialGradient id="wn-nr" cx=".5" cy="1.05" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="wn-nw" cx=".5" cy=".62" r=".6"><stop offset=".6" stop-color="#b9cbe0" stop-opacity="0"/><stop offset="1" stop-color="#8ea6c4" stop-opacity=".55"/></radialGradient>
  <clipPath id="wn-ne"><circle r="16"/></clipPath>
  <clipPath id="wn-nm"><path d="M66 100Q80 104 94 100Q93 117 80 117Q67 117 66 100Z"/></clipPath>`;

const limb = d => line(d, '#22262e', 5.5);
const glove = `<rect x="-6.5" y="10.5" width="13" height="6.5" rx="3.2" fill="#cfdae6"/><ellipse cx="8" cy="20" rx="3.3" ry="5" transform="rotate(-32 8 20)" fill="#fff" stroke="#cfdae6"/>
  <path d="M-8 20C-8 14 8 14 8 20C8.5 24 8 29 5.5 30.5C4 31.5 2.6 31 1.8 30C.8 31.6 -1.2 31.6 -2.2 30C-3.2 31 -5 31 -6 29.5C-7.8 27 -8.3 23.5 -8 20Z" fill="#fff" stroke="#cfdae6" stroke-width="1.2"/><path d="M-2.4 26V29.5M2 26V29.5" stroke="#cfdae6" stroke-width="1.2" stroke-linecap="round"/>`;
const shoe = path('M-8.5 -4C-8 -9 5 -9.5 6.5 -5L8 5H-13C-14.5 0 -12 -3 -8.5 -4Z', '#e5484d') + path('M-13.3 2C-13.5 .5 -13 -1 -12 -2C-9 -1.5 -7 0 -6.5 2.5Z', '#fff', 'opacity=".85"')
  + rect(-14, 2.8, 23, 4.4, 2.2, '#fff') + line('M-5 -5.5L-1.5 -3.5M-2.5 -7L.5 -5', '#fff', 1.5, 'opacity=".9"');

const eye = x => `<g transform="translate(${x} 76)">${circ(0, 0, 17.5, '#fff')}${circ(0, 0, 17.5, 'url(#wn-nw)')}
  <g clip-path="url(#wn-ne)"><g class="goz" data-r="5">${circ(0, 0, 10.5, '#41713f')}${circ(0, 0, 6.2, '#0d1117')}${circ(-3.6, -4, 3.3, '#fff')}${circ(3.6, 3.6, 1.7, '#fff', 'opacity=".9"')}</g>
  <g class="wn-kapak"><path d="M-20 -58H20V-20Q0 -13 -20 -20Z" fill="${mix(B, '#ffffff', .12)}" stroke="${mix(A, '#000000', .4)}" stroke-width="1.4"/></g></g>
  ${line('M-11 -6A13 13 0 0 1 -2 -13', '#fff', 3, 'opacity=".85"')}<circle r="18" fill="none" stroke="#22262e" stroke-width="4.6"/>${line('M-13.5 -11.6A18 18 0 0 1 3 -17.7', '#fff', 1.3, 'opacity=".5"')}</g>`;

const PERVANE = path('M50 42C50 22 62 13 80 13C98 13 110 22 110 42Z', '#ffcf3d') + path('M50 42C50 22 62 13 80 13C70 20 66 30 66 42Z', '#f0533f') + path('M110 42C110 22 98 13 80 13C90 20 94 30 94 42Z', '#3f8df0')
    + path('M47 43Q80 34 113 43Q114 48 111 49Q80 41 49 49Q46 48 47 43Z', '#2b56b8') + line('M58 28Q62 20 70 17', '#fff', 3, 'opacity=".5"') + line('M80 13V6', '#6b7480', 2.6)
    + g(path('M80 6C72 -1 60 0 58 5C62 10 73 10 80 6Z', '#f0533f') + path('M80 6C88 -1 100 0 102 5C98 10 87 10 80 6Z', '#3f8df0'), 'class="wn-pervane"') + circ(80, 6, 2.8, '#ffcf3d');

/** 160x154'lük kutuda çizilir; ayaklar y=146'da. sapka: kafasındaki (yazılmazsa pervaneli şapka) */
export const nerdy = (sapka = PERVANE) => ell(80, 149, 36, 4.5, '#000', 'opacity=".28"') + g(
  limb('M64 124Q60 131 58 135') + limb('M96 124Q100 131 102 135') + g(shoe, 'transform="translate(58 139)"') + g(shoe, 'transform="translate(102 139) scale(-1 1)"')
  + g(rect(36, 42, 88, 86, 27, 'url(#wn-ns)') + rect(36, 36, 88, 86, 26, 'url(#wn-nb)') + rect(36, 36, 88, 86, 26, 'url(#wn-nr)')
    + '<rect x="38.4" y="38.4" width="83.2" height="81.2" rx="23.8" fill="none" stroke="#fff" stroke-width="1.8" opacity=".3"/>' + line('M45 60C45.500 51 51 45.500 60 45', '#fff', 4.5, 'opacity=".6"') + circ(67.5, 45.2, 2.2, '#fff', 'opacity=".6"')
    + path('M80 117C73 108 65 107 63 110C61 114 61 121 63 125C65 128 73 126 80 118C87 126 95 128 97 125C99 121 99 114 97 110C95 107 87 108 80 117Z', '#f0533f', 'transform="translate(0 7)"') + line('M66 120L74 124L66 129M94 120L86 124L94 129', '#c22f22', 1.6, 'opacity=".6"') + rect(75.5, 119, 9, 11, 3.5, '#c22f22')
    + ell(49, 98, 7.5, 5, '#ff5f86', 'opacity=".42"') + ell(111, 98, 7.5, 5, '#ff5f86', 'opacity=".42"')
    + path('M66 100Q80 104 94 100Q93 117 80 117Q67 117 66 100Z', '#7a1f35', 'stroke="#3a1420" stroke-width="3" stroke-linejoin="round"') + g(ell(80, 116, 9, 6, '#ff7d92') + rect(73, 98, 14, 7, 2, '#fff') + line('M80 101V104.500', '#c9d3df', 1), 'clip-path="url(#wn-nm)"')
    + eye(61) + eye(99) + line('M78.500 73Q80 70.500 81.500 73', '#22262e', 4.6) + line('M43 72L37 69M117 72L123 69', '#22262e', 4)
    + line('M52 55Q61 49 70 55M90 55Q99 49 108 55', '#33502f', 3.4)
    + sapka
    + g(limb('M0 0V18') + g(limb('M0 0V13') + glove, 'transform="translate(0 18) rotate(-50)"'), 'transform="translate(39 94) rotate(48)"')
    + `<g transform="translate(121 92)"><g class="wn-kol"><g transform="scale(-1 1) rotate(146)">${limb('M0 0V18')}<g transform="translate(0 18) rotate(-28)">${limb('M0 0V13')}${glove}</g></g></g></g>`)
, 'class="wn-nefes"');
