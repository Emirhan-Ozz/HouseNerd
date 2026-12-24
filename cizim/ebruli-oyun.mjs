// Ebruli oyununun çizimleri: Kitre (dairedeki çizimden alınır), tekne çerçevesi, pencere, duvar, lambri, zemin.
// Önce node cizim/ebruli.mjs, sonra node cizim/ebruli-oyun.mjs  ->  oyunlar/ebruli/assets/img/
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { rng, many, n, rect, circ, ell, path, line, g, at, lin, clip, slab, dark, lite } from './lib.mjs';

const yol = p => fileURLToPath(new URL('../' + p, import.meta.url));
const LAC = '#1F2A5A', KIR = '#C8432B', SARI = '#F1B434', PET = '#2F7F79', KREM = '#F6EDDC', WOOD = '#A8683A';
const yaz = (ad, kutu, body, { defs = '', css = '', x = '' } = {}) => {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kutu}"${x}>${css ? `<style>${css}</style>` : ''}${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`.replace(/\n\s*/g, '').replace(/ {2,}/g, ' ').replace(/ \/>/g, '/>').replace(/ >/g, '>');
  writeFileSync(yol('oyunlar/ebruli/assets/img/') + ad + '.svg', s); console.log(`${ad}.svg  ${(s.length / 1024).toFixed(1)} KB`);
};

// ---------- Kitre: dairenin çiziminden karakteri ve kullandığı tanımları ayıkla ----------
{
  const s = readFileSync(yol('web/assets/img/daireler/ebruli.svg'), 'utf8');
  /** i'de başlayan öğenin sonunu bul */
  const son = i => { const ad = /^<([a-zA-Z]+)/.exec(s.slice(i))[1], re = new RegExp(`<${ad}\\b[^>]*?(/)?>|</${ad}>`, 'g'); re.lastIndex = i; let d = 0, m; while ((m = re.exec(s))) { if (m[0][1] === '/') d--; else if (!m[1]) d++; if (d <= 0) return re.lastIndex; } };
  const bas = s.indexOf('<g class="kisi">'); let kisi = s.slice(bas, son(bas));
  // sağ antenin fırçası, sıradaki boyanın rengini alır
  const boya = (isaret, uz) => { const i = kisi.indexOf(isaret); if (i < 0) throw Error(isaret); kisi = kisi.slice(0, i) + kisi.slice(i, i + uz).replaceAll(SARI, 'var(--boya,#F1B434)') + kisi.slice(i + uz); };
  boya('class="eb-salla2"', 2600); boya('class="eb-halka"', 300); boya('class="eb-damla2"', 400);
  const dBas = s.indexOf('<defs>') + 6, dSon = s.indexOf('</defs>'), parca = [];
  for (let i = dBas; i < dSon;) { const j = son(i); parca.push(s.slice(i, j)); i = j; }
  const id = p => /id="([^"]+)"/.exec(p)[1], gerek = new Set(), tara = t => { for (const m of t.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)) { const k = m[1] || m[2], p = parca.find(q => id(q) === k); if (p && !gerek.has(k)) { gerek.add(k); tara(p); } } };
  tara(kisi);
  const css = /<style>([\s\S]*?)<\/style>/.exec(s)[1];
  yaz('kitre', '462 250 690 700', `<g stroke-linecap="round" stroke-linejoin="round">${kisi}</g>`, { defs: parca.filter(p => gerek.has(id(p))).join(''), css });
}

// ---------- tekne: içi boş ahşap çerçeve. Su alanı tam (0,0)-(720,900) ----------
{
  const W = 720, H = 900, cer = (u, c, k) => `<path d="M${-u - k} ${-u - k}H${W + u + k}V${H + u + k}H${-u - k}ZM0 0V${H}H${W}V0Z" fill="${c}" fill-rule="evenodd"/>`;
  const yuvar = (u, r, c, x = '') => `<path d="M${-u + r} ${-u}H${W + u - r}a${r} ${r} 0 0 1 ${r} ${r}V${H + u - r}a${r} ${r} 0 0 1 ${-r} ${r}H${-u + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${-u + r}a${r} ${r} 0 0 1 ${r} ${-r}ZM0 0V${H}H${W}V0Z" fill="${c}" fill-rule="evenodd" ${x}/>`;
  let b = '';
  // halatlar ve makaralar
  b += [150, 570].map(x => line(`M${x} -640V-60`, '#7A4A2C', 17) + line(`M${x} -640V-60`, '#E9C79A', 9, 'stroke-dasharray="11 13"') + rect(x - 21, -78, 42, 40, 9, dark(WOOD, .35)) + rect(x - 21, -78, 42, 32, 9, SARI) + rect(x - 14, -74, 28, 5, 2.5, '#fff', 'opacity=".6"') + circ(x, -58, 7, dark(WOOD, .4))).join('');
  b += yuvar(47, 20, '#3d1d0a', 'opacity=".28" transform="translate(9 14)"') + yuvar(46, 20, dark(WOOD, .45), 'transform="translate(0 7)"') + yuvar(46, 20, WOOD) + yuvar(40, 15, lite(WOOD, .14)) + yuvar(27, 9, WOOD) + yuvar(13, 5, dark(WOOD, .3)) + yuvar(6, 2, dark(WOOD, .6));
  // damar ve ışık
  const r = rng(8), dam = many(26, i => { const y = i % 2, u = r() * 600; return line(y ? `M${n(u)} ${n(i % 4 < 2 ? -33 + r() * 9 : H + 24 + r() * 10)}q${n(30 + r() * 40)} -4 ${n(70 + r() * 90)} 0` : `M${n(i % 4 < 2 ? -34 + r() * 9 : W + 25 + r() * 10)} ${n(u * 1.2)}q-4 ${n(30 + r() * 40)} 0 ${n(70 + r() * 90)}`, dark(WOOD, .22), 2.4, 'opacity=".55"'); });
  b += dam + line(`M-28 -43H${W + 28}`, '#fff', 4, 'opacity=".55"') + line(`M-43 -28V${H + 20}`, '#fff', 3, 'opacity=".25"') + line(`M6 ${H + 14}H${W - 6}`, lite(WOOD, .5), 3, 'opacity=".7"');
  // köşe pirinçleri
  b += [[-24, -24], [W + 24, -24], [-24, H + 24], [W + 24, H + 24]].map(([x, y]) => circ(x, y + 2, 11, dark(WOOD, .5)) + circ(x, y, 10, SARI) + circ(x, y, 4, dark(SARI, .3)) + circ(x - 3, y - 4, 2.6, '#fff', 'opacity=".8"')).join('');
  // kenardan süzülen boyalar
  b += [[56, 52, KIR], [92, 22, SARI], [604, 30, PET], [640, 66, SARI], [672, 34, '#4C78B8']].map(([x, h, c]) => path(`M${x - 21} ${H + 2}H${x + 21}Q${x + 11} ${H + 14} ${x + 11} ${H + 34}V${H + 44 + h}a11 11 0 0 1 -22 0V${H + 34}Q${x - 11} ${H + 14} ${x - 21} ${H + 2}Z`, c) + rect(x - 6, H + 26, 4.5, h + 16, 2, '#fff', 'opacity=".5"')).join('');
  yaz('tekne', '-60 -640 840 1680', b);
}

// ---------- pencere: sabah, Galata, vapur ----------
{
  const r = rng(12), defs = lin('p-gok', [[0, '#8FC6DC'], [.5, '#DDEBDD'], [.8, '#FFE1A6'], [1, '#FFC98A']]) + clip('p-cam', '<path d="M84 548V262Q84 116 210 116Q336 116 336 262V548Z"/>');
  const css = '.v{animation:v 34s linear infinite alternate}.m{animation:m 9s ease-in-out infinite alternate}@keyframes v{from{transform:translateX(-30px)}to{transform:translateX(150px)}}@keyframes m{to{transform:translate(46px,-22px)}}@media(prefers-reduced-motion:reduce){.v,.m{animation:none}}';
  let b = path('M60 574V262Q60 92 210 92Q360 92 360 262V574Z', '#D9B87E', 'transform="translate(5 5)"') + path('M60 574V262Q60 92 210 92Q360 92 360 262V574Z', '#FFF6E2') + g(rect(84, 100, 260, 460, 0, 'url(#p-gok)') + circ(272, 262, 104, '#FFF3C4', 'opacity=".4"') + circ(272, 262, 62, '#FFF6D8', 'opacity=".6"') + circ(272, 262, 34, '#FFFDF2')
    + path('M60 440q40 -22 70 -8q14 -34 40 -14q30 -20 58 4q40 -20 120 8V480H60Z', '#9FB9C4') + path('M112 470V364l5 -8v-14l14 -26l14 26v14l5 8V470Z', '#7F8FB0') + path('M117 342l14 -36l14 36Z', '#5D6C95') + rect(110, 360, 42, 7, 3, '#6A7AA0') + many(5, i => rect(115 + i * 7, 346, 4, 10, 2, '#F9E7BE')) + path('M60 474q60 -30 92 -10q40 -18 70 4q50 -16 120 6V486H60Z', '#6E9A8E')
    + rect(60, 474, 300, 90, 0, '#6FB3BE') + rect(60, 474, 300, 8, 0, '#FFF0C4', 'opacity=".7"') + many(12, i => line(`M${n(90 + r() * 230)} ${n(488 + i * 5)}h${n(14 + r() * 26)}`, '#FFF6D8', 2.6, 'opacity=".75"'))
    + g(path('M110 500h92l-9 18h-74Z', LAC) + rect(120, 486, 70, 14, 3, KREM) + rect(132, 475, 44, 12, 3, KREM) + rect(146, 456, 14, 20, 2, SARI) + rect(146, 456, 14, 6, 2, LAC) + many(6, i => rect(125 + i * 11, 490, 6, 5, 1, LAC)) + circ(140, 446, 6, '#fff', 'opacity=".7"') + circ(128, 438, 9, '#fff', 'opacity=".5"'), 'class="v"')
    + g(line('M130 214q10 -12 20 0q10 -12 20 0M196 178q8 -9 15 0q8 -9 15 0M178 252q6 -7 12 0q6 -7 12 0', '#fff', 4), 'class="m"'), 'clip-path="url(#p-cam)"')
    + line('M210 118V548M86 336H334', '#FFF6E2', 11) + line('M86 331H334', '#fff', 3, 'opacity=".8"') + line('M214 120V330M214 344V546', '#CDAF7D', 2.5, 'opacity=".7"') + path('M104 300L176 132Q120 160 106 230Z', '#fff', 'opacity=".28"') + slab(40, 548, 344, 28, 8, '#FFF6E2');
  const lale = (x, y, h, a, c) => at(x, y, line(`M0 0Q${a * .4} ${-h * .5} ${a} ${-h}`, '#4E8A4A', 5) + path(`M0 -4Q-22 ${-h * .3} -18 ${-h * .62}Q-2 ${-h * .3} 0 -4Z`, '#5FA257') + at(a, -h, path('M-17 -8C-20 -34 -12 -46 -13 -52L0 -40L13 -52C12 -46 20 -34 17 -8Q0 10 -17 -8Z', c) + path('M-7 0C-14 -22 -4 -44 0 -56C4 -44 14 -22 7 0Q0 6 -7 0Z', lite(c, .22)) + path('M5 2C12 -10 14 -36 13 -52C12 -46 20 -34 17 -8Q12 -2 5 2Z', dark(c, .22)), { r: a * .4 }));
  b += lale(292, 516, 70, -12, SARI) + lale(312, 516, 100, 4, KIR) + slab(272, 506, 60, 44, 8, LAC) + rect(268, 500, 68, 13, 6, lite(LAC, .16)) + line('M276 528H328', SARI, 4, 'stroke-dasharray="1 9"');
  yaz('pencere', '34 86 356 500', b, { defs, css });
}

// ---------- tekrar eden karolar ----------
const karo = (w, h) => ` width="${w}" height="${h}"`;
yaz('duvar', '0 0 116 132', `<g fill="none" stroke="#C98B3A" stroke-width="3" stroke-linecap="round" opacity=".2"><path d="M30 78V52M30 70q-16 0 -17 -17q15 1 17 13q2 -12 17 -13q-1 17 -17 17"/><path d="M88 144V118M88 136q-16 0 -17 -17q15 1 17 13q2 -12 17 -13q-1 17 -17 17M88 12V4"/></g><g fill="#C8432B" opacity=".13"><path d="M30 52q-13 -8 -9 -27l9 8l9 -8q4 19 -9 27Z"/><path d="M88 118q-13 -8 -9 -27l9 8l9 -8q4 19 -9 27Z"/></g>`, { x: karo(116, 132) });
yaz('lambri', '0 0 110 200', rect(0, 0, 110, 200, 0, PET) + rect(0, 14, 110, 34, 0, dark(PET, .3), 'opacity=".35"') + rect(9, 34, 92, 150, 8, dark(PET, .18)) + rect(13, 38, 84, 140, 6, lite(PET, .06)) + rect(17, 40, 76, 4, 2, lite(PET, .4), 'opacity=".6"') + rect(0, 0, 110, 16, 0, '#FFF6E2') + rect(0, 13, 110, 6, 0, '#C9AE7C') + rect(0, 192, 110, 8, 0, '#FFF6E2'), { x: karo(110, 200) });
{ const r = rng(3), renk = ['#C98548', '#D3914F', '#C27E42', '#CF8B4B']; yaz('zemin', '0 0 480 120', many(4, i => rect(i * 120, 0, 120, 120, 0, renk[i]) + rect(i * 120, 0, 3, 120, 0, '#8F5426', 'opacity=".6"') + rect(i * 120 + 3, 0, 2, 120, 0, '#F2C188', 'opacity=".5"')) + many(12, () => line(`M${n(8 + r() * 440)} ${n(8 + r() * 104)}v${n(10 + r() * 22)}`, '#9A5A2A', 2, 'opacity=".35"')), { x: karo(480, 120) + ' preserveAspectRatio="none"' }); }
