// BlockNerd'in NerdHouse skinleri: avatar parçaları. Tuval 120×120, sözleşme docs/skinler.md'dedir.
export default ({ P, S, C, E, R, twin, grad, each, f1, ring }) => {
  const RENK = { R: '#f0455a', Y: '#ffc91f', G: '#35bf6a', B: '#3c8dff' };
  const kare = (x, y, w, h = w) => `M${x} ${y}h${w}v${h}h${-w}z`;
  /** Kabartmalı bloklar: [x, y, renk harfi]. Her renk tek yol, ışık ve gölge bütün bloklarda ortak. */
  const bloklar = (l, s) => Object.keys(RENK).map(r => P(l.filter(b => b[2] === r).map(([x, y]) => kare(x, y, s)).join(''), RENK[r], 'stroke="#1b2a63" stroke-width=".9"')).join('') +
    S(l.map(([x, y]) => `M${f1(x + s - 1.6)} ${y + 3}v${f1(s - 4.6)}h${f1(4.6 - s)}`).join(''), '#140a3c', 2.2, 'opacity=".32"') +
    S(l.map(([x, y]) => `M${f1(x + 1.6)} ${y + s - 3}v${f1(4.6 - s)}h${f1(s - 4.6)}`).join(''), '#fff', 2, 'opacity=".55"');

  return {
    bg: {
      // Dairenin dışında kalan alt köşe blokları çizilmez.
      'blocknerd-duvar': u => {
        const duvar = ['........G.', '........GB', 'B.Y....RGB', 'BBYY..RRGB', '.BGYBBRYY.', '..GGGBYY..'];
        const l = duvar.flatMap((s, y) => [...s].map((r, x) => [x * 13 - 5, 42 + y * 13, r]).filter(b => b[2] !== '.'));
        return `<defs>${grad(u + 'bd', ['#86a2f8', '#4f65d6', '#2c3a94'])}<radialGradient id="${u}bi"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>` +
          R(0, 0, 120, 120, 0, `url(#${u}bd)`) + S(each(9, i => `M${8 + i * 13} 0V120M0 ${3 + i * 13}H120`), '#fff', .8, 'opacity=".12"') + C(60, 48, 52, `url(#${u}bi)`) +
          S('M18.5 23V15M24 23V7M29.5 21V11', '#fff', 1.8, 'opacity=".65"') + bloklar([...l, [8, 27, 'R'], [21, 27, 'R'], [8, 40, 'R']], 13);
      },
    },
    outfit: {
      'blocknerd-tulum': (u, base) => base('#f6f9ff',
        S(each(17, i => `M${12 + i * 6} 88V126`) + 'M10 98H110M10 104H110M10 110H110M10 116H110', '#cfdff8', 1) +
        S('M46 91Q60 102 74 91', '#ff8f2e', 4.6) +
        P('M10 126L28 116Q40 112 40 101.5H80Q80 112 92 116L110 126Z', '#2f74d0') + P('M40 101.5H80V105H40Z', '#6aa6f5') +
        P('M28.5 90L39 90L48 107H40ZM91.5 90L81 90L72 107H80Z', '#2f74d0') +
        S('M34 92L42 105M86 92L78 105M42 109Q41 115 33 118M78 109Q79 115 87 118', '#b5d5ff', 1, 'stroke-dasharray="2 2"')) +
        twin(R(40.5, 101, 6.5, 6.5, 1.4, '#ffc91f', 'stroke="#a86a08" stroke-width="1"') + S('M42.4 104.2v-1.3h1.6', '#fff', 1)) +
        P('M54.5 103.5h4v4h-4zM61.5 103.5h4v4h-4z', '#f0455a', 'stroke="#8f1a33" stroke-width="1" stroke-linejoin="round"') + R(52.5, 106, 15, 12, 1.4, '#f0455a', 'stroke="#8f1a33" stroke-width="1"') +
        S('M65.7 108.5V116.2H55', '#8f1a33', 1.8, 'opacity=".5"') + S('M54.5 114V108H62', '#ffb3bd', 1.7),
    },
    hat: {
      'blocknerd-baret': Object.assign(u => {
        const K = 'stroke="#a86a08" stroke-width="1.3" stroke-linejoin="round"';
        return `<defs>${grad(u + 'br', ['#ffe25c', '#ffc91f', '#f2a714'])}</defs>` +
          [47, 73].map(x => P(`M${x - 8} 6V14H${x + 8}V6Z`, '#f2a714', K) + P(`M${x - 5} 8h3v5h-3z`, '#ffe25c') + E(x, 6, 8, 2.8, '#ffeb94', K)).join('') +
          P('M29 42L30 21Q30.5 11.5 40 11.5H80Q89.5 11.5 90 21L91 42Q60 31 29 42Z', `url(#${u}br)`, K) +
          P('M82 12.2Q89 13 89.4 21L90.3 40.6L84.5 38.6L83.5 21Q83.5 15 79 12.2Z', '#c97a08', 'opacity=".38"') +
          P('M54 12.1H66L67.5 34H52.5Z', '#ffeb9e') + S('M54 12.5L52.5 34M66 12.5L67.5 34', '#c98a12', 1.2, 'opacity=".7"') +
          S('M34.5 33L35 22Q35.5 16.5 41 16.5H48.5', '#fff', 2.4, 'opacity=".8"') + S('M31 39.5Q60 28.5 89 39.5', '#a86a08', 2.4, 'opacity=".3"') +
          P('M25.5 41Q60 28 94.5 41Q99 49 91 49.5Q60 39.5 29 49.5Q21 49 25.5 41Z', '#f5ab16', K) + S('M29.5 43.5Q60 32.5 90.5 43.5', '#ffeb94', 1.6);
      }, { sac: 35 }),
    },
    // Üç birimlik piksel ızgarası: 40 piksel boyunda her piksel tam bir ekran noktasına düşer.
    glasses: {
      'blocknerd-piksel': () => {
        const iki = (d, renk) => P(d(0) + d(30), renk), k = (x, y, w = 3, h = 3) => kare(x, y, w, h);
        return P(k(30, 51, 60), '#10121c') + iki(x => `M${36 + x} 48h18v3h3v9h-3v3h-3v3h-12v-3h-3v-3h-3v-9h3z`, '#10121c') + iki(x => k(36 + x, 51, 18, 9) + k(39 + x, 60, 12), '#222b50') +
          iki(x => k(45 + x, 51, 6) + k(42 + x, 54, 6) + k(39 + x, 57, 6), '#fff') + iki(x => k(51 + x, 54) + k(48 + x, 57) + k(45 + x, 60), '#8ea2e6');
      },
    },
    frame: {
      'blocknerd-kareler': () => {
        const n = 40, halka = (renk, w, r, dash, kay, saydam = 1) => ring(renk, w, r, `pathLength="${n}" stroke-dasharray="${dash}" stroke-dashoffset="${kay}" opacity="${saydam}"`);
        return Object.values(RENK).map((renk, i) => halka(renk, 7.5, 56.25, '1.02 2.98', -i)).join('') +
          halka('#fff', 1.8, 58, '.7 .3', -.15, .65) + halka('#140a3c', 1.7, 54.1, '.84 .16', -.12, .34) + halka('#140a3c', 4, 56.2, '.13 .87', -.82, .34) +
          halka('#1b2a63', 7.5, 56.25, '.1 .9', .05) + ring('#1b2a63', 1.1, 53.05) + ring('#1b2a63', 1, 59.6);
      },
    },
  };
};
