// Yelken koyu: oyunların arka planı. Alanların anlamı sahneler.js'te (HV) yazar.
import { dai, cok, kut, bulut, eli } from './cizgi.js?v=24';
const yelkenli = (x, a, b, s, c) => { cok(x, [[a - 30 * s, b - 8 * s], [a + 34 * s, b - 8 * s], [a + 22 * s, b + 8 * s], [a - 22 * s, b + 8 * s]], '#7a4a2c'); cok(x, [[a - 2 * s, b - 86 * s], [a - 2 * s, b - 12 * s], [a - 32 * s, b - 14 * s]], '#fffaf0'); cok(x, [[a + 3 * s, b - 74 * s], [a + 3 * s, b - 12 * s], [a + 36 * s, b - 14 * s]], c); };
export default {
  gok: ['#7cc8ee', '#e6f6fb'], isin: '#ffffff3a', bulut: '#ffffff', deniz: ['#3fa6cf', '#2f8fbe', '#2579a8', '#1d658f'], kum: '#f3e3bf', duz: ['#cfe9f5', '#b9dff0'], serit: ['#d6eaf2', '#e6f3f8', '#c4e0ec'], ortu: '#2f7fae', tahta: '#a9794c', cim: ['#8fc27a', '#77ad63', '#a9d694'], gece: ['#17304f', '#3f7290', '#1d3f55', '#1c5f7c', '#5f8a5a'], tas: '#5f7f96', bahce: '#4f8a5a',
  gunes(x, a, b, r) { dai(x, a, b, r * .86, '#ffffff40'); dai(x, a, b, r * .68, '#fff6d0'); dai(x, a, b, r * .5, '#fffbe8'); },
  // Beyaz evli koy ve yarışan yelkenliler
  uzak(x, W, u) { eli(x, W * .02, u + 20, W * .3, 92, '#8fbf8a'); eli(x, W * 1.0, u + 24, W * .26, 74, '#7fb381'); eli(x, W * .2, u + 24, W * .2, 52, '#a5cf98'); for (let i = 0; i < 7; i++) { const a = W * (.03 + i * .042), b = u - 34 + Math.abs(i - 2) * 6; kut(x, a, b, 20, 24, 2, '#fffaf0'); cok(x, [[a - 3, b], [a + 10, b - 11], [a + 23, b]], '#d9694a'); kut(x, a + 7, b + 9, 6, 8, 1, '#5f8fae'); } yelkenli(x, W * .4, u + 3, .8, '#e8528f'); yelkenli(x, W * .66, u + 3, 1, '#f0b43c'); yelkenli(x, W * .84, u + 3, .62, '#3f9be8'); },
  // Fıstık çamı
  agac(x) { cok(x, [[-9, 0], [-2, -96], [-26, -138], [-18, -142], [5, -112], [30, -146], [38, -142], [12, -96], [12, 0]], '#8a5f42'); for (const [a, b, p, q, c] of [[-34, -146, 46, 22, '#3f7f55'], [44, -150, 44, 21, '#3f7f55'], [4, -172, 62, 28, '#55986a'], [-8, -180, 40, 15, '#74b486']]) eli(x, a, b, p, q, c); },
};
