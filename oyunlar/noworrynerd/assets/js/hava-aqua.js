// Mercan atolü: oyunların arka planı. Alanların anlamı sahneler.js'te (HV) yazar.
import { dai, cok, eli, cz, acik } from './cizgi.js?v=23';
export default {
  gok: ['#6fdfe4', '#e2fcf5'], isin: '#ffffff45', bulut: '#ffffff', deniz: ['#35cfc9', '#1fb5bb', '#1597a6', '#0f7c90'], kum: '#fdf0d0', duz: ['#bff3ec', '#a5e9e4'], serit: ['#bdeee9', '#d4f7f2', '#a6e3e0'], ortu: '#12949f', tahta: '#c99a6a', cim: ['#8fdcc4', '#74c9b0', '#aeead6'], gece: ['#0a3350', '#1b7a8a', '#0c4a62', '#0f6f80', '#e07a8f'], tas: '#3f8f9c', bahce: '#1f9a94',
  gunes(x, a, b, r) { x.strokeStyle = '#ffffff70'; for (let i = 0; i < 4; i++) { x.lineWidth = 9 - i * 2; x.beginPath(); x.arc(a, b, r * (.62 + i * .17), 0, 7); x.stroke(); } dai(x, a, b, r * .52, '#fffbe0'); },
  // Halka halka resif adacıkları, küçük palmiyeler
  uzak(x, W, u) { for (const [q, w, n] of [[.1, 120, 3], [.36, 60, 1], [.74, 84, 2], [.95, 110, 3]]) { const a = W * q; eli(x, a, u + 6, w, 16, '#fff3d0'); eli(x, a, u - 2, w * .74, 17, '#5fbf8a'); for (let i = 0; i < n; i++) { const p = a + (i - (n - 1) / 2) * 38, h = 46 + (i * 17) % 22; cz(x, [[p, u - 8], [p + 7, u - h]], '#9a7050', 5); for (const z of [-2.900, -2.200, -1.300, -.5, .2]) eli(x, p + 7 + Math.cos(z) * 14, u - h + Math.sin(z) * 9, 15, 4.5, '#2f9f7c', z); } } },
  // Kıyıya vurmuş koca mercan
  agac(x) { const d = (a, b, u, z, w, c) => { const p = a + Math.cos(z) * u, q = b + Math.sin(z) * u; cz(x, [[a, b], [p, q]], c, w); if (w > 6) { d(p, q, u * .72, z - .42, w * .7, c); d(p, q, u * .74, z + .4, w * .7, c); } else dai(x, p, q, w * .8, acik(c, .4)); }; d(18, 0, 46, -1.350, 15, '#ff9a6b'); d(-4, 0, 58, -1.650, 19, '#ff7f9c'); eli(x, 0, 2, 44, 10, '#e8d2a4'); },
};
