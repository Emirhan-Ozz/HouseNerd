// Miami 86: oyunların arka planı. Alanların anlamı sahneler.js'te (HV) yazar.
import { dai, cok, kut, eli, cz, svc, gec } from './cizgi.js?v=23';
export default {
  gok: ['#ff8fc4', '#ffe6bc'], isin: null, bulut: '#fff2f6', deniz: ['#4fd3d3', '#35bcc4', '#28a2b2', '#1f869c'], kum: '#ffe2e6', duz: ['#ffd9ea', '#ffc6df'], serit: ['#ffd0e4', '#ffe2ee', '#bdeeea'], ortu: '#c23a8a', tahta: '#d583ad', cim: ['#a5e3d6', '#8bd2c4', '#c2f0e6'], gece: ['#241650', '#a03f94', '#3a2070', '#1f7a94', '#ff7fb8'], tas: '#a05a9c', bahce: '#c9589a',
  // Şeritli afiş güneşi
  gunes(x, a, b, r) { x.save(); x.beginPath(); for (let i = 0; i < 9; i++) x.rect(a - r, b - r + (i < 1 ? 0 : r * (.7 + (i - 1) * .17)), r * 2, i < 1 ? r * .66 : r * (.13 - i * .009)); x.clip(); dai(x, a, b, r * .94, gec(x, 0, b - r, 0, b + r, [[0, '#ffe25a'], [.55, '#ff8f6a'], [1, '#ff4fa8']])); x.restore(); },
  // Art deco sahil otelleri
  uzak(x, W, u) { const c = ['#fff2d8', '#a9ece2', '#ffb6d2', '#d6c6ff', '#fff2d8', '#ffd59a']; for (let i = 0; i < W / 92 + 1; i++) { const h = 70 + (i * 53) % 66, a = i * 92 - 20; kut(x, a, u - h, 82, h + 16, 8, c[i % 6]); kut(x, a + 30, u - h - 22, 22, h + 30, 5, c[(i + 2) % 6]); for (let j = 0; j < 3; j++) { kut(x, a, u - h + 16 + j * 22, 82, 4, 0, '#ffffffb0'); for (const p of [7, 58]) kut(x, a + p, u - h + 24 + j * 22, 16, 9, 2, '#4f7fa8'); } } },
  // Pembe flamingo
  agac(x) { cz(x, [[-6, 2], [-4, -70]], '#e0507f', 5); cz(x, [[12, -70], [26, -40], [8, -32]], '#e0507f', 5); eli(x, 2, -92, 48, 28, '#ff7fae', -.12); eli(x, -14, -94, 34, 18, '#ff9fc4', -.16); cok(x, [[-40, -98], [-70, -84], [-38, -78]], '#e0507f'); svc(x, 'M38 -100Q70 -124 44 -154Q24 -178 46 -196', '#ff7fae', 15); dai(x, 50, -196, 13, '#ff8fb8'); cok(x, [[58, -204], [82, -186], [74, -180], [58, -190]], '#fff2d8'); cok(x, [[82, -186], [74, -180], [78, -174]], '#2a2440'); dai(x, 52, -199, 3, '#2a2440'); eli(x, 2, 2, 34, 7, '#0000001c'); },
};
