// Gece plajı: oyunların arka planı. Alanların anlamı sahneler.js'te (HV) yazar.
import { dai, cok, kut, svc, cz } from './cizgi.js?v=24';
const N = ['#19f0ff', '#ff3fb4', '#ffe14d', '#8cff66'];
export default {
  gok: ['#150a38', '#6a2496'], isin: null, bulut: null, yildiz: '#ffd9ff', yazi: '#ffffff', deniz: ['#2d2c8c', '#252474', '#1c1b5c', '#141346'], kum: '#57459a', duz: ['#c9b4ff', '#b89cf8'], serit: ['#a98cf0', '#bba2f8', '#9a7ae6'], ortu: '#3a1f80', tahta: '#5b3f9e', cim: ['#a08be0', '#8a74d0', '#b8a6ee'], gece: ['#10072e', '#4a1c86', '#1c0f4c', '#1a2a7a', '#19c0d0'], tas: '#6a3fb8', bahce: '#4a2f9a',
  gunes(x, a, b, r) { [.98, .8, .62].forEach((q, i) => { for (const [w, f] of [[20, '30'], [9, '70'], [3.5, '']]) { x.strokeStyle = N[i] + f; x.lineWidth = w; x.beginPath(); x.arc(a, b, r * q, 0, 7); x.stroke(); } }); dai(x, a, b, r * .5, '#ff3fb438'); },
  // Işıklı şehir kıyısı
  uzak(x, W, u) { for (let i = 0; i < W / 46; i++) { const h = 40 + (i * 67) % 92, a = i * 46; kut(x, a, u - h, 44, h + 20, 2, i % 2 ? '#241056' : '#1b0b45'); for (let j = 0; j < h / 17 - 1; j++) for (let k = 0; k < 3; k++) if ((i * 5 + j * 3 + k * 7) % 4) kut(x, a + 7 + k * 12, u - h + 9 + j * 17, 6, 7, 1, N[(i + j + k) % 3] + 'c0'); if (i % 3 === 0) cz(x, [[a + 2, u - h], [a + 42, u - h]], N[i % 4], 4); } },
  // Neon tüpten palmiye
  agac(x) { for (const [w, f] of [[17, '30'], [9, '66'], [4, '']]) { svc(x, 'M0 0Q-4 -86 32 -164', N[1] + f, w); svc(x, 'M32 -164Q70 -206 112 -168M32 -164Q64 -178 98 -128M32 -164Q-4 -210 -46 -176M32 -164Q-8 -180 -34 -134M32 -164Q34 -204 66 -222', N[0] + f, w); } dai(x, 30, -156, 7, N[2]); dai(x, 42, -152, 7, N[2]); },
};
