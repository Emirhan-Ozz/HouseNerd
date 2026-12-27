// Dokulu tahtaları çizer: assets/img/tahta/<ad>.svg ve assets/css/tahta.css.  Çalıştır:  node test/tahta-uret.mjs
// Çizimler tohumlu rastgeleyle üretilir, her çalıştırmada aynı çıkar (test/tahta.mjs bunu denetler).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** acik/koyu: kare renkleri. koor: [açık karedeki yazı, koyu karedeki yazı]. cerceve: [iç çizgi, gövde, kenar]. son: son hamle rengi */
export const RENKLER = {
  ceviz: { acik: '#dcc095', koyu: '#80502f', koor: ['#3f2514', '#fff4e0'], cerceve: ['#c99a5b', '#4a2a17', '#24130a'], son: '236, 214, 40' },
  akcaagac: { acik: '#f4e2bd', koyu: '#bd8750', koor: ['#5a3614', '#1f1003'], cerceve: ['#f7e3b5', '#9a6631', '#55340f'], son: '110, 190, 60' },
  kiraz: { acik: '#f0d0af', koyu: '#974633', koor: ['#5c2416', '#fff0e2'], cerceve: ['#e2a57c', '#5e2418', '#2e0e08'], son: '255, 205, 50' },
  mermer: { acik: '#edeae4', koyu: '#8a929c', koor: ['#30363f', '#0d1118'], cerceve: ['#f6f4ef', '#4b515b', '#22262d'], son: '255, 190, 40' },
  arduvaz: { acik: '#d7dad6', koyu: '#627078', koor: ['#2b363c', '#ffffff'], cerceve: ['#aeb9bc', '#333f45', '#171e22'], son: '255, 200, 60' },
  kagit: { acik: '#f8f2e2', koyu: '#bcae91', koor: ['#4c4230', '#211a0c'], cerceve: ['#fbf6e9', '#8b7c5d', '#4a4029'], son: '255, 185, 0' },
  buz: { acik: '#e9f6fb', koyu: '#79adca', koor: ['#144560', '#06222f'], cerceve: ['#ffffff', '#4b83a5', '#1d4a66'], son: '90, 120, 255' },
  zumrut: { acik: '#e0f0dc', koyu: '#237a57', koor: ['#0f4730', '#ffffff'], cerceve: ['#f0d27a', '#0f4a34', '#a8842f'], son: '255, 214, 40' },
  gece: { acik: '#c6d2ea', koyu: '#4b6099', koor: ['#1a2850', '#ffffff'], cerceve: ['#8fa6dc', '#131d40', '#060a1c'], son: '255, 208, 70' },
  mercan: { acik: '#ffe5d8', koyu: '#cf6355', koor: ['#7a2a22', '#1c0503'], cerceve: ['#ffd0bd', '#a8463d', '#5c211c'], son: '40, 190, 200' },
  kum: { acik: '#f3e0b4', koyu: '#bd9557', koor: ['#57401a', '#231603'], cerceve: ['#fbeecb', '#94713a', '#54401c'], son: '60, 170, 190' },
  neon: { acik: '#c4b3f4', koyu: '#533f9b', koor: ['#2a1668', '#ffffff'], cerceve: ['#00f0d0', '#160f33', '#ff3fd0'], son: '0, 255, 200' },
};

function rastgele(tohum) {
  let a = [...tohum].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return (alt = 0, ust = 1) => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return alt + ((t ^ t >>> 14) >>> 0) / 4294967296 * (ust - alt); };
}
const n = v => +v.toFixed(1);
const cizgi = (d, renk, kalin, saydam) => `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${n(kalin)}" stroke-opacity="${+saydam.toFixed(2)}" stroke-linecap="round"/>`;
const nokta = (x, y, r, renk, saydam) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${renk}" fill-opacity="${+saydam.toFixed(2)}"/>`;
/** Kare içinde kırık çizgi: damar ve çatlak */
function kirik(r, adim, sapma) {
  let x = r(0, 100), y = 0, d = `M${n(x)} 0`;
  for (let i = 1; i <= adim; i++) { x = Math.max(-5, Math.min(105, x + r(-sapma, sapma))); y = i * 100 / adim; d += `L${n(x)} ${n(y)}`; }
  return d;
}

/** Ağaç: boydan boya dalgalı damarlar; koyu ve açık kareler çapraz yönde kesilmiş gibi */
function agac(r, koyu, sik, renkler) {
  let o = `<rect width="100" height="100" fill="${r() < .5 ? '#fff' : '#000'}" opacity="${n(r(.02, .09))}"/>`, y = r(0, 6);
  while (y < 100) {
    const g = r(1.5, 6), h = r(-6, 6);
    o += cizgi(`M-2 ${n(y)}C${n(r(20, 40))} ${n(y + h)} ${n(r(60, 80))} ${n(y - h * r(.3, 1))} 102 ${n(y + r(-4, 4))}`, renkler[r() < .72 ? 0 : 1], r(.5, sik), r(.14, .42));
    y += g;
  }
  return koyu ? `<g transform="rotate(90 50 50)">${o}</g>` : o;
}

const DOKU = {
  ceviz: (r, k) => agac(r, k, 2.6, ['#2c1608', '#e9c79a']),
  akcaagac: (r, k) => agac(r, k, 1.4, ['#8a5a24', '#fff2d2']),
  kiraz: (r, k) => agac(r, k, 2, ['#4d140a', '#f7b98e']),
  mermer: (r, k) => {
    let o = '';
    for (let i = 0; i < 3; i++) o += nokta(r(0, 100), r(0, 100), r(18, 42), k ? '#fff' : '#8d8a86', r(.04, .1));
    for (let i = 0; i < 2; i++) { const d = kirik(r, 7, 17), a = r(0, 360); o += `<g transform="rotate(${n(a)} 50 50)">${cizgi(d, k ? '#e8edf2' : '#77767c', r(3, 6), .13)}${cizgi(d, k ? '#f4f7fa' : '#5f5e66', r(.5, 1.3), r(.3, .55))}</g>`; }
    return o;
  },
  arduvaz: (r, k) => {
    let o = '';
    for (let i = 0; i < 9; i++) { const y = r(0, 100), x = r(-20, 70); o += cizgi(`M${n(x)} ${n(y)}l${n(r(15, 55))} ${n(r(-5, 5))}`, i % 2 ? '#fff' : '#1c262b', r(.8, 4), r(.07, k ? .2 : .13)); }
    for (let i = 0; i < 22; i++) o += nokta(r(2, 98), r(2, 98), r(.4, 1.3), '#20292e', r(.12, .3));
    return o;
  },
  kagit: (r, k) => {
    let o = '';
    if (k) for (let x = -90; x < 100; x += 9) o += cizgi(`M${n(x + r(-1.5, 1.5))} 100L${n(x + 100 + r(-1.5, 1.5))} 0`, '#6b5c3c', r(.7, 1.3), r(.16, .3));
    for (let i = 0; i < 26; i++) o += cizgi(`M${n(r(2, 98))} ${n(r(2, 98))}q${n(r(-4, 4))} ${n(r(-4, 4))} ${n(r(-7, 7))} ${n(r(-4, 4))}`, i % 3 ? '#8a7a56' : '#fff', r(.4, .9), r(.2, .5));
    return o;
  },
  buz: (r, k) => {
    let o = `<path d="M0 0H${n(r(35, 75))}L0 ${n(r(35, 75))}Z" fill="#fff" fill-opacity="${k ? .14 : .45}"/>`;
    for (let i = 0; i < 2; i++) { const d = kirik(r, 5, 20); o += `<g transform="rotate(${n(r(0, 360))} 50 50)">${cizgi(d, '#fff', r(.6, 1.4), r(.45, .8))}${cizgi(`M${n(r(20, 80))} ${n(r(20, 80))}l${n(r(-18, 18))} ${n(r(-18, 18))}`, '#2d6d94', .7, .25)}</g>`; }
    for (let i = 0; i < 6; i++) o += nokta(r(5, 95), r(5, 95), r(.6, 1.8), '#fff', r(.5, .9));
    return o;
  },
  zumrut: (r, k) => {
    const x = r(35, 65), y = r(35, 65), k4 = [[0, 0], [100, 0], [100, 100], [0, 100]];
    return k4.map(([a, b], i) => { const [c, d] = k4[(i + 1) % 4]; return `<path d="M${a} ${b}L${c} ${d}L${n(x)} ${n(y)}Z" fill="${i < 2 ? '#fff' : '#002a1a'}" fill-opacity="${+((k ? [.13, .05, .2, .08] : [.55, .2, .09, .03])[i] * r(.7, 1.1)).toFixed(2)}"/>`; }).join('')
      + cizgi(`M0 0L${n(x)} ${n(y)}L100 0M0 100L${n(x)} ${n(y)}L100 100`, '#fff', .8, k ? .22 : .5);
  },
  gece: (r, k) => {
    let o = nokta(r(10, 90), r(10, 90), r(25, 45), k ? '#1d2c66' : '#8ea3d6', .22);
    for (let i = 0; i < 7; i++) o += nokta(r(5, 95), r(5, 95), r(.6, 1.6), '#fff', r(.35, .85));
    if (r() < .35) { const x = r(20, 80), y = r(20, 80), s = r(4, 8); o += `<path d="M${n(x)} ${n(y - s)}Q${n(x)} ${n(y)} ${n(x + s)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + s)}Q${n(x)} ${n(y)} ${n(x - s)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y - s)}Z" fill="#fff" fill-opacity=".8"/>`; }
    return o;
  },
  mercan: (r, k) => {
    let o = '';
    const x = r(15, 85), renk = k ? '#ffd9c9' : '#e07a66';
    let d = `M${n(x)} 102`, y = 102, a = x;
    for (let i = 0; i < 4; i++) { a += r(-12, 12); y -= r(13, 19); d += `L${n(a)} ${n(y)}M${n(a)} ${n(y)}l${n((i % 2 ? 1 : -1) * r(9, 18))} ${n(-r(7, 14))}M${n(a)} ${n(y)}`; }
    o += cizgi(d, renk, r(3, 4.5), k ? .24 : .2);
    for (let i = 0; i < 5; i++) o += `<circle cx="${n(r(6, 94))}" cy="${n(r(6, 94))}" r="${n(r(2, 5))}" fill="none" stroke="${k ? '#fff' : '#c95a48'}" stroke-width="1.2" stroke-opacity="${k ? .3 : .28}"/>`;
    return o;
  },
  kum: (r, k) => {
    let o = '';
    for (let y = r(4, 12); y < 100; y += r(13, 19)) { const d = `M-2 ${n(y)}C25 ${n(y - r(3, 8))} 45 ${n(y + r(3, 8))} 70 ${n(y)}S95 ${n(y - r(2, 6))} 102 ${n(y)}`; o += cizgi(d, '#7d5a22', 2.2, k ? .22 : .14) + `<g transform="translate(0 3)">${cizgi(d, '#fff6d8', 1.6, k ? .25 : .5)}</g>`; }
    for (let i = 0; i < 34; i++) o += nokta(r(1, 99), r(1, 99), r(.5, 1.2), i % 3 ? '#6e4c17' : '#fffbe8', r(.2, .55));
    return o;
  },
  neon: (r, k) => {
    const renk = k ? '#ff3fd0' : '#00d9c0';
    return cizgi('M50 6V94M6 50H94', renk, .8, k ? .2 : .25) + `<rect x="3" y="3" width="94" height="94" rx="5" fill="none" stroke="${renk}" stroke-width="5" stroke-opacity=".18"/><rect x="3" y="3" width="94" height="94" rx="5" fill="none" stroke="${renk}" stroke-width="1.6" stroke-opacity="${k ? .75 : .9}"/>`;
  },
};

export function tahtaSvg(ad) {
  const c = RENKLER[ad], r = rastgele(ad), CESIT = 7;
  let tanim = '', o = '';
  // Her renkten yedi çeşit kare çizilip tahtaya dağıtılır; 64 ayrı çizim dosyayı dört kat büyütürdü
  for (const k of [0, 1]) for (let i = 0; i < CESIT; i++) tanim += `<symbol id="k${k}${i}" viewBox="0 0 100 100"><rect width="100" height="100" fill="${k ? c.koyu : c.acik}"/>${DOKU[ad](r, !!k)}</symbol>`;
  const sira = [0, 0];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const k = (x + y) % 2; // sol üst kare (a8) açık
    o += `<use href="#k${k}${sira[k]++ * 3 % CESIT}" x="${x * 100}" y="${y * 100}" width="100" height="100"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" preserveAspectRatio="none">${tanim}${o}</svg>\n`;
}

export function tahtaCss(v) {
  return '/* test/tahta-uret.mjs yazar, elle düzenleme. Yalnız dokulu tahtaların rengi, çizimi ve çerçevesi. */\n' + Object.entries(RENKLER).map(([ad, c]) =>
    `[data-tahta="${ad}"] { --acik: ${c.acik} !important; --koyu: ${c.koyu} !important; --son: ${c.son}; --doku: url("../img/tahta/${ad}.svg?v=${v}"); --koor-koyu: ${c.koor[0]}; --koor-acik: ${c.koor[1]}; --cerceve-ic: ${c.cerceve[0]}; --cerceve: ${c.cerceve[1]}; --cerceve-kenar: ${c.cerceve[2]}; }`).join('\n') + '\n';
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const kok = new URL('../', import.meta.url), v = readFileSync(new URL('index.html', kok), 'utf8').match(/chessnerd\.css\?v=(\d+)/)[1];
  mkdirSync(new URL('assets/img/tahta/', kok), { recursive: true });
  for (const ad of Object.keys(RENKLER)) { const s = tahtaSvg(ad); writeFileSync(new URL(`assets/img/tahta/${ad}.svg`, kok), s); console.log(ad, (s.length / 1024).toFixed(1) + ' KB'); }
  writeFileSync(new URL('assets/css/tahta.css', kok), tahtaCss(v));
}
