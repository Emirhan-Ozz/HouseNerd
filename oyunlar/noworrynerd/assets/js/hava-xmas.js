// Kutup kıyısı: oyunların arka planı. Alanların anlamı sahneler.js'te (HV) yazar.
import { dai, cok, kut, eli, cz, gec, yildiz } from './cizgi.js?v=24';
const A = ['#ff4f5a', '#ffd36b', '#5fe08a', '#5fc8ff'];
export default {
  gok: ['#0a2246', '#3b93a0'], isin: null, bulut: null, yildiz: '#ffffff', yazi: '#ffffff', deniz: ['#3f9fb8', '#2f88a4', '#23718e', '#195b78'], kum: '#eef8fc', duz: ['#cfeaf2', '#bcdfea'], serit: ['#bcdce8', '#d2eaf2', '#a8cedd'], ortu: '#a8242c', tahta: '#7a5648', cim: ['#d3e9f2', '#bcd9e6', '#e8f5fa'], gece: ['#071830', '#1f6a7c', '#103650', '#1a5a78', '#8fd0e0'], tas: '#4a8aa6', bahce: '#3a86a0',
  // Kuzey ışıkları
  gunes(x, a, b, r, W) {
    for (const [c, y, f, h] of [['#8f7ff0', -.34, 1.7, .62], ['#4fd8d0', -.06, .6, .74], ['#5fe08a', .24, 0, .9]]) {
      const n = Math.ceil(W / 13), g = gec(x, 0, -h * r, 0, 0, [[0, c + '00'], [.55, c + '40'], [.94, c + 'b8'], [1, c + '00']]);
      for (let i = 0; i < n; i++) { const u = b + (y + Math.sin(i * .085 + f * 2) * .16 + Math.sin(i * .21 + f) * .05) * r, k = .72 + ((i * 7) % 5) * .07; x.save(); x.translate(i * 13, u); x.scale(1, k); x.fillStyle = g; x.fillRect(0, -h * r, 13.4, h * r); x.restore(); }
    }
    dai(x, a + r * .9, b - r * .84, r * .17, '#fdf6da');
  },
  // Buzdağları ve iglo
  uzak(x, W, u) { for (const [q, w, h] of [[.06, 110, 120], [.24, 70, 66], [.74, 80, 84], [.94, 120, 140]]) { const a = W * q; cok(x, [[a - w, u + 12], [a - w * .5, u - h * .6], [a - w * .1, u - h], [a + w * .3, u - h * .66], [a + w, u + 12]], '#e8f8fc'); cok(x, [[a - w * .1, u - h], [a + w * .3, u - h * .66], [a + w, u + 12], [a + w * .1, u + 12], [a - w * .06, u - h * .5]], '#93cbdd'); } const a = W * .4; x.fillStyle = '#f4fcff'; x.beginPath(); x.arc(a, u + 6, 46, Math.PI, 0); x.fill(); for (const y of [12, 26]) cz(x, [[a - 40 + y * .3, u - y + 6], [a + 40 - y * .3, u - y + 6]], '#a9d6e4', 2.5); x.fillStyle = '#ffb84a'; x.beginPath(); x.arc(a + 14, u + 6, 14, Math.PI, 0); x.fill(); },
  // Karlı, süslü çam
  agac(x) { kut(x, -8, -30, 16, 32, 3, '#6a4a3a'); [[66, -20, 64], [54, -64, 58], [41, -106, 52], [27, -144, 44]].forEach(([w, b, h], i) => { cok(x, [[-w, b], [0, b - h - 10], [w, b]], i % 2 ? '#2f8068' : '#26705a'); cok(x, [[-w * .5, b - h * .5], [0, b - h - 10], [w * .44, b - h * .52], [w * .16, b - h * .4], [-w * .14, b - h * .54]], '#f4fcff'); for (let j = 0; j < 4; j++) dai(x, -w * .72 + j * w * .48, b - 5 - (j % 2) * 7, 5.5, A[(i + j) % 4]); }); yildiz(x, 0, -200, 15, '#ffe27a'); eli(x, 0, 2, 52, 9, '#0000001c'); },
};
