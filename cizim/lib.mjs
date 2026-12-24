// Daire çizimlerinin ortak kitaplığı. Her daire bir betiktir: node cizim/<ad>.mjs  ->  web/assets/img/daireler/<ad>.svg
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const W = 1600, H = 1000;
const OUT = fileURLToPath(new URL('../web/assets/img/', import.meta.url));

/** Sayıyı kısalt (dosya küçük kalsın) */
export const n = v => +(+v).toFixed(1);
/** Tohumlu rastgele: her çalıştırmada aynı çizim çıkar */
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const many = (count, f) => Array.from({ length: count }, (_, i) => f(i)).join('');

// ---- şekiller (x = ek öznitelikler) ----
export const rect = (x, y, w, h, r, fill, x2 = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r ? ` rx="${n(r)}"` : ''} fill="${fill}" ${x2}/>`;
export const circ = (x, y, r, fill, x2 = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${x2}/>`;
export const ell = (x, y, rx, ry, fill, x2 = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${x2}/>`;
export const path = (d, fill, x2 = '') => `<path d="${d}" fill="${fill}" ${x2}/>`;
export const line = (d, color, w, x2 = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" ${x2}/>`;
export const text = (x, y, size, fill, s, x2 = '') => `<text x="${n(x)}" y="${n(y)}" font-size="${n(size)}" fill="${fill}" text-anchor="middle" font-weight="800" font-family="Rubik, 'Segoe UI', system-ui, sans-serif" ${x2}>${s}</text>`;
export const g = (body, x2 = '') => `<g ${x2}>${body}</g>`;
/** Yerleştir: iç çizim (0,0) çevresinde yapılır */
export const at = (x, y, body, { s = 1, r = 0, x2 = '' } = {}) => `<g transform="translate(${n(x)} ${n(y)})${r ? ` rotate(${n(r)})` : ''}${s !== 1 ? ` scale(${Array.isArray(s) ? s.join(' ') : s})` : ''}" ${x2}>${body}</g>`;
export const poly = a => 'M' + a.map(p => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z';
export const star = (x, y, r, k = .45, p = 5, rot = -90) => poly(Array.from({ length: p * 2 }, (_, i) => { const a = (rot + i * 180 / p) * Math.PI / 180, q = i % 2 ? r * k : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));

// ---- tanımlar (id'ler dairenin önekiyle başlar) ----
const stops = list => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');
/** Doğrusal geçiş. yön: 'v' yukarıdan aşağı, 'h' soldan sağa, 'd' çapraz */
export const lin = (id, list, yon = 'v') => `<linearGradient id="${id}" x1="0" y1="0" x2="${yon === 'v' ? 0 : 1}" y2="${yon === 'h' ? 0 : 1}">${stops(list)}</linearGradient>`;
/** Dairesel geçiş; cx, cy, r 0-1 arası */
export const rad = (id, list, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`;
export const clip = (id, shape) => `<clipPath id="${id}">${shape}</clipPath>`;

/** Yumuşak ışık halesi: rad() ile tanımlanmış, kenarı saydam bir geçiş ister */
export const glow = (x, y, r, id, x2 = '') => circ(x, y, r, `url(#${id})`, x2);
/** Yere düşen gölge */
export const shadow = (x, y, rx, ry = rx * .14, a = .28) => ell(x, y, rx, ry, '#000', `opacity="${a}"`);

/** İki rengi karıştır: mix('#ff0000', '#000000', .2) */
export function mix(a, b, t) {
  const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
export const dark = (c, t = .2) => mix(c, '#10081f', t);
export const lite = (c, t = .2) => mix(c, '#ffffff', t);

/** Hacimli kutu: ön yüz, alt gölge, üst ışık */
export const slab = (x, y, w, h, r, c, x2 = '') => g(rect(x, y, w, h, r, dark(c, .28)) + rect(x, y, w, h - Math.min(h * .14, 10), r, c) + rect(x + r * .6, y + 2, w - r * 1.2, 3, 1.5, lite(c, .45), 'opacity=".7"'), x2);

/**
 * Daireyi yaz.
 * @param {string} name dosya adı
 * @param {{defs: string, css: string, body: string, ortu: string, w?: number, h?: number, dir?: string}} o
 *   css: yalnızca dairenin önekiyle başlayan sınıflar ve @keyframes
 *   ortu: ışık kapanınca görünen katman (karanlık + parlayan sır)
 */
export function save(name, { defs = '', css = '', body = '', ortu = '', w = W, h = H, dir = 'daireler' }) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><style>${css}</style><defs>${defs}</defs>${body}${ortu ? `<g class="ortu" opacity="0">${ortu}</g>` : ''}</svg>`
    .replace(/\n\s*/g, '').replace(/ {2,}/g, ' ').replace(/ \/>/g, '/>').replace(/ >/g, '>');
  mkdirSync(OUT + dir, { recursive: true });
  writeFileSync(`${OUT}${dir}/${name}.svg`, s);
  console.log(`${dir}/${name}.svg  ${(s.length / 1024).toFixed(1)} KB`);
}
