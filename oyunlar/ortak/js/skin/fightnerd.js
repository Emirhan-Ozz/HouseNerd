// FightNerd'in NerdHouse skinleri: avatar parçaları. Tuval 120×120, sözleşme docs/skinler.md'dedir.
const K = '#14121f', KAGIT = '#fffaf0', KIRMIZI = '#e8262e', SARI = '#ffc21f', CIZGI = '#7db8ee';
const kontur = w => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round"`;
const sayi = v => +v.toFixed(1);

/** Nokta tarama: her sıra kesik bir çizgidir, nokta boyu k0'dan k1'e gider. */
const benek = (x, y, en, sira, ara, renk, k0, k1) => `<g fill="none" stroke="${renk}" stroke-linecap="round" stroke-dasharray=".01 ${ara}">`
  + Array.from({ length: sira }, (_, i) => `<path d="M${x + (i % 2) * ara / 2} ${y + i * ara / 2}h${en}" stroke-width="${sayi(k0 + (k1 - k0) * i / (sira - 1))}"/>`).join('') + '</g>';
/** Merkeze bakan sivri çizgiler, tek yol olarak. boy(i): çizginin uzunluğu */
const sivri = (n, r, boy, kalin, a0 = 0, yay = Math.PI * 2) => Array.from({ length: n }, (_, i) => {
  const a = a0 + i * yay / n, d = kalin / r, nok = (q, c) => `${sayi(60 + Math.cos(c) * q)} ${sayi(60 + Math.sin(c) * q)}`;
  return `M${nok(r, a - d)}L${nok(r - boy(i), a)}L${nok(r, a + d)}Z`;
}).join('');

const MASKE = 'M60 50Q56 42 47 41.5Q35 41 24 35Q25 43.5 29.5 48L25 51.5Q28.5 57.5 33.5 59L32 63.5Q41 70 50.5 68Q56 66.5 57.5 62Q58.5 60 60 60Q61.5 60 62.5 62Q64 66.5 69.5 68Q79 70 88 63.5L86.5 59Q91.5 57.5 95 51.5L90.5 48Q95 43.5 96 35Q85 41 73 41.5Q64 42 60 50Z';
const GOZ = 'M57 57Q55.5 65.5 48 65.5Q40.5 65.5 36 51.5Q42 47.6 48.5 47.8Q56.5 48.6 57 57ZM63 57Q64.5 65.5 72 65.5Q79.5 65.5 84 51.5Q78 47.6 71.5 47.8Q63.5 48.6 63 57Z';

export default ({ P, S, C, R, twin, grad, starPath, ring }) => ({
  bg: {
    'fightnerd-sayfa': () => R(0, 0, 120, 120, 0, '#2a3bb8') + P(sivri(14, 82, i => [40, 29, 46, 33, 37][i % 5], 1.9, -.1, 1.7), '#6f8bff')
      + P('M-2 -2H60L52.5 50L-2 62Z', '#35a4ee') + benek(-3, 1, 60, 10, 7, '#a9dcff', 4.4, 1)
      + P('M60 -2H122V46L52.5 50Z', KIRMIZI) + benek(62, 17.5, 62, 9, 7, '#a30f1d', 1, 4.6)
      + P('M-2 62L52.5 50L46 122H-2Z', SARI) + benek(-3, 79, 54, 11, 7, '#f58a1a', 1, 4.8)
      + ((d) => S(d, K, 7.6) + S(d, KAGIT, 4.4))('M60 -4L52.5 50L46 124M-4 62.4L52.5 50L124 46')
      + P(starPath(97, 25, 17, .6, 10, -80), SARI, kontur(2.4)) + P(starPath(97, 25, 9, .55, 8, -70), '#fff')
      + P('M21 19C30 19 34 24 34 30C34 34 32 37 29 38.5L32 46L23 40.5C13 41 8.5 36 8.5 30C8.5 24 13 19 21 19Z', '#fff', kontur(2.2)) + P('M18.4 22.5H24L22.8 31.5H19.8Z', KIRMIZI) + C(21.3, 35.2, 2, KIRMIZI),
  },
  outfit: {
    'fightnerd-kagit': (u, base) => base('#2b3566', benek(12, 92, 96, 10, 6, '#5068bd', 2.8, 1.2))
      + twin(P('M37 109L9 111L3 127L36 129Z', '#ece2ce', kontur(2)) + S('M7 118.5L36 117.5', CIZGI, 1.4)
        + P('M46.5 91L27 91.5L7 109L35 112L43.5 104Z', '#fffdf7', kontur(2.2)) + S('M31 97L44.5 97.5M33 103.5L42.5 103.5', CIZGI, 1.4) + P('M27 91.5L7 109L35 112Z', '#e3d8c1', kontur(1.6)))
      + P('M40 101L60 108.5L80 101L84 128H36Z', '#fffdf7', kontur(2.2)) + P('M60 108.5L80 101L84 128H60Z', '#e6dcc8')
      + S('M42 106.8L60 113.5L78 106.8M41 111.8L60 118.5L79 111.8M40 116.8L60 123.5L80 116.8', CIZGI, 1.4) + S('M45 104V126', '#f07a7f', 1.5) + S('M60 108.5V127', K, 1.6)
      + P('M46 89L60 108.5L43 107L38.5 97Z', '#fff', kontur(2.2)) + P('M74 89L60 108.5L77 107L81.5 97Z', '#efe6d4', kontur(2.2))
      + `<g transform="rotate(-16 52 114.5)">` + P('M41 110.8L43 112.6L41 114.5L43 116.4L41 118.2H62L60 116.4L62 114.5L60 112.6L62 110.8Z', SARI, 'opacity=".93" stroke="#a86c00" stroke-width="1.2" stroke-linejoin="round"') + S('M46 113H54', '#fff1b8', 1.4) + '</g>'
      + `<g transform="translate(75.5 93) rotate(16)">` + ((d) => S(d, K, 3.7) + S(d, KIRMIZI, 1.9))('M0 4.5V14a4.8 4.8 0 0 0 9.6 0V2a2.6 2.6 0 0 0 -5.2 0V12') + '</g>',
  },
  hat: {
    'fightnerd-kalem': Object.assign(u => `<defs>${grad(u + 'kw', ['#ffe9c6', '#f2c98f', '#c98f55'], 'x2="1" y2="0"')}</defs>`
      + P('M27.5 34L57 4Q60 1.4 63 4L92.5 34Q60 30 27.5 34Z', `url(#${u}kw)`) + S('M42 24L52.5 13.5M52 21L56.5 13M66.5 21L63.5 14M78 24L69.5 15', '#b87a42', 1.2, 'opacity=".6"')
      + P('M57 4Q60 1.4 63 4L71.4 12.6Q68 15.8 65.2 13Q60 16.8 54.8 13Q52 15.8 48.6 12.6Z', '#2b2838') + S('M57.4 7L54.6 9.8', '#9a96b4', 1.6)
      + P('M27.5 34Q36 19 44 31Q60 12.5 76 31Q84 19 92.5 34L93.5 47.5Q60 34 26.5 47.5Z', SARI) + P('M27.5 34Q36 19 44 31L43.5 42Q34 44 26.5 47.5Z', '#ffe07a') + P('M92.5 34Q84 19 76 31L76.5 42Q86 44 93.5 47.5Z', '#ee9412')
      + S('M44 31L43.5 41.5M76 31L76.5 41.5', '#b06a08', 1.3) + S('M50 30V37.5M50 34V34', '#fff3c4', 2.4)
      + S('M27.5 34Q36 19 44 31Q60 12.5 76 31Q84 19 92.5 34', K, 1.7) + P('M57 4Q60 1.4 63 4L92.5 34L93.5 47.5Q60 34 26.5 47.5L27.5 34Z', 'none', kontur(2.5)), { sac: 36 }),
  },
  glasses: {
    'fightnerd-maske': u => `<defs>${grad(u + 'mk', ['#ff5a52', '#e8262e', '#b3121f'])}</defs>`
      + P(MASKE + GOZ, `url(#${u}mk)`, `fill-rule="evenodd" ${kontur(2.3)}`)
      + twin(S('M31 41Q39 44.5 47 44.5Q52 45 55 48', '#ffb0a6', 1.6, 'opacity=".9"') + S('M36 64.3h.1M40 66h.1M44.5 67h.1M36 60.5h.1M34 55.5h.1M31.5 52.5h.1', '#7d0a16', 1.7)),
  },
  frame: {
    'fightnerd-tarama': () => ring(KAGIT, 5, 54.5)
      + P(sivri(60, 57.4, i => [13, 6.5, 9.5, 5, 11.5, 7, 8.5, 5.5][i % 8] * (.82 + .18 * Math.cos(i * Math.PI / 30 - .9)), 1.25), K)
      + P('M60 -.6A60.6 60.6 0 1 1 59.9 -.6ZM59 3.2A56 56 0 1 0 59.1 3.2Z', K, 'fill-rule="evenodd"')
      + ring(KAGIT, .9, 59.6) + S('M87.2 8.9A57.9 57.9 0 0 1 107.4 26.8M116.9 70A57.8 57.8 0 0 1 87.1 111M110.9 83.8A56.2 56.2 0 0 1 97.6 101.8', KAGIT, .8),
  },
});
