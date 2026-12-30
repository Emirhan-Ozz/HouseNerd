// Sahnenin önünde ağır ağır süzülen zerreler: kar, kum, ateş böceği, kabarcık… Az harekette ve sekme gizliyken durur, oyun sürerken seyrekleşir.
const kok = document.documentElement;
// [renkler, adet, en küçük, en büyük, yatay hız, dikey hız, parıltı]
const TUR = {
  salon: [['#ffe2a8'], 34, .6, 1.8, 5, -4, 1], classic: [['#ffffff', '#9db8f2'], 26, 1, 3, 6, -7, 0], 'classic-dark': [['#ff9a52', '#ffcf9a'], 38, .6, 2, 6, -16, 1],
  aqua: [['#e8ffff'], 30, 1.2, 4, 3, -24, 0], neon: [['#ff2bd6', '#19e3ff'], 34, .7, 2, 8, -9, 1], granite: [['#ffffff'], 26, .8, 2, 26, 7, 0], chill: [['#ffd9a8'], 44, .6, 1.8, 42, 3, 0],
  ruby: [['#ff93aa', '#ffd9df'], 26, .7, 2, 4, -8, 1], forest: [['#e4ff8a', '#fff3a0'], 34, 1, 2.6, 9, -5, 1], retro: [['#ff9ccb', '#8ff4ff'], 30, .7, 2, 0, -14, 1], gold: [['#ffd971', '#fff0b8'], 46, .6, 2.2, 5, 11, 1],
  stardust: [['#ffffff', '#ffb0e0'], 50, .5, 1.9, 4, -3, 1], ekim29: [['#ffffff', '#ffcf5a', '#ff7a6a'], 34, .8, 2.4, 6, 13, 1], nisan23: [['#ff5a5f', '#ffc42e', '#3fc1ff', '#7bd64f'], 30, 1.6, 3.6, 10, 18, 0], xmas: [['#ffffff'], 80, .9, 3.2, 12, 32, 0],
};
export function zerreKur(sakin) {
  const c = document.querySelector('.zerre'), x = c.getContext('2d'); let W = 0, H = 0, l = [], once = 0, ad = '';
  const boyut = () => { W = innerWidth; H = innerHeight; c.width = W; c.height = H; ad = ''; };
  const r = (a, b) => a + Math.random() * (b - a);
  function kare(t) {
    requestAnimationFrame(kare);
    if (document.hidden || t - once < 32) return;
    const dt = Math.min(.1, (t - once) / 1000); once = t;
    const tema = kok.dataset.theme, T = TUR[tema] || TUR.salon;
    if (sakin()) { if (ad) { x.clearRect(0, 0, W, H); ad = ''; } return; }
    if (ad !== tema) { ad = tema; l = Array.from({ length: Math.round(T[1] * Math.min(1, W / 1100 + .3)) }, () => ({ x: r(0, W), y: r(0, H), b: r(T[2], T[3]), f: r(0, 7), h: r(.6, 1.4), r: T[0][Math.floor(Math.random() * T[0].length)] })); }
    x.clearRect(0, 0, W, H);
    const n = document.querySelector('#main .oyun:not(.bitti)') ? l.length / 3 : l.length;
    for (let i = 0; i < n; i++) {
      const p = l[i]; p.f += dt * p.h; p.x += (T[4] * p.h + Math.sin(p.f * 1.3) * 7) * dt; p.y += T[5] * p.h * dt;
      if (p.y < -8) p.y = H + 6; else if (p.y > H + 8) p.y = -6; if (p.x > W + 8) p.x = -6; else if (p.x < -8) p.x = W + 6;
      x.globalAlpha = T[6] ? .25 + .65 * (Math.sin(p.f * 2) * .5 + .5) : .62; x.fillStyle = p.r; x.beginPath(); x.arc(p.x, p.y, p.b, 0, 7); x.fill();
    }
  }
  boyut(); addEventListener('resize', boyut); requestAnimationFrame(kare);
}
