// ChessNerd'in NerdHouse skinleri: avatar parçaları. Tuval 120×120, sözleşme docs/skinler.md'dedir.
export default ({ P, S, C, E, R, twin, grad, each, f1, dust, ring }) => {
  const FILDISI = ['#fffdf5', '#f4e5c8', '#d2b483'], ALTIN = ['#fff0a8', '#ffcf3c', '#d18e1a'];
  const kontur = (c, w = 1.3) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
  // Şapkaların alnı saran taban halkası
  const HALKA = 'M26.5 45.5Q24.5 38.5 29.5 36.5Q60 26 90.5 36.5Q95.5 38.5 93.5 45.5Q60 34.5 26.5 45.5Z';
  // Satranç taşı: taban ortası (0,0), yukarı doğru
  const KALE = 'M-10 0V-4L-6.5 -8L-5 -30H-8V-42H-4.5V-38H-1.8V-42H1.8V-38H4.5V-42H8V-30H5L6.5 -8L10 -4V0Z';
  const FIL = 'M-10 0V-4L-6 -8Q-3 -16 -3 -25H-5.5V-28H-3.5C-9 -34 -5 -42 0 -46C5 -42 9 -34 3.5 -28H5.5V-25H3Q3 -16 6 -8L10 -4V0Z';
  // Pelerin yakasının iç kenarı (tokadan sivri uca) ve altın şeridi
  const YAKA = 'M58 107.5C48 104 45 97 46 89.5C41 83 35 77 26 73.5', KENAR = YAKA + 'C23 80 22.4 87 21.6 95';
  // Küçük taç: tabanı (0,0), genişliği 13, yüksekliği 10
  const TAC = 'M-5.5 0L-6.8 -7.5L-3 -4.6L0 -10L3 -4.6L6.8 -7.5L5.5 0Z';
  const tac = (yer, dolgu, tas) => `<g${yer && ` transform="${yer}"`}>` + P(TAC, dolgu, kontur('#8a560c', 1.1)) + S('M-4.4 -1.9H4.4', '#fff6cf', 1) + [[-6.8, -7.8], [0, -10.2], [6.8, -7.8]].map(([x, y]) => C(x, y, 1.3, tas, kontur('#8a560c', .7))).join('') + '</g>';

  return {
    bg: {
      'chessnerd-tahta': u => {
        // Tahta: sütun ve sıra şeritleri evenodd ile kesişince damalı olur. Kaçış noktası (60, 34).
        const x = (k, y) => f1(60 + k * (y - 34) * .5), sira = [64, 70.5, 79.5, 92, 110, 136];
        const dama = each(6, i => { const k = i * 2 - 6; return `M${x(k, 64)} 64H${x(k + 1, 64)}L${x(k + 1, 136)} 136H${x(k, 136)}Z`; }) + each(3, i => `M-200 ${sira[i * 2]}H320V${sira[i * 2 + 1]}H-200Z`);
        const tas = (yol, tx, dolgu, cizgi) => `<g transform="translate(${tx} 90)">` + E(3, 0, 14, 3, '#2a1408', 'opacity=".45"') + P(yol, dolgu, kontur(cizgi)) + '</g>';
        return `<defs>${grad(u + 'g', ['#0f2c25', '#1f5a49', '#3f8a6c'])}${grad(u + 'tf', FILDISI, 'x2="1" y2="0"')}${grad(u + 'tb', ['#4a2814', '#2a140a'], 'x2="1" y2="0"')}<radialGradient id="${u}ti"><stop offset="0" stop-color="#ffd98a"/><stop offset=".45" stop-color="#f0b45c" stop-opacity=".7"/><stop offset="1" stop-color="#f0b45c" stop-opacity="0"/></radialGradient></defs>` +
          R(0, 0, 120, 120, 0, `url(#${u}g)`) + C(94, 48, 46, `url(#${u}ti)`) + dust(8, 9, '#ffe9b8', .8) +
          R(0, 64, 120, 56, 0, '#f1dcb4') + P(dama, '#7d4f2f', 'fill-rule="evenodd"') + R(0, 60.5, 120, 4, 0, '#5b3218') + R(0, 60.5, 120, 1.2, 0, '#f0b45c') +
          tas(KALE, 18, `url(#${u}tf)`, '#7a5a30') + S('M14.5 57V80M11.5 50.5V57', '#fff', 1.6, 'opacity=".8"') + S('M12 86H24', '#a9854f', 1.2) +
          tas(FIL, 102, `url(#${u}tb)`, '#1a0b05') + S('M103 52L106 57', '#d99a5c', 1.7) + S('M98 57Q97 51 101 47.5M100 80Q101 74 101 67M95 86.5H109', '#d99a5c', 1.2);
      },
    },
    outfit: {
      'chessnerd-vezir': (u, base) => `<defs>${grad(u + 've', ALTIN)}</defs>` +
        P('M6 126Q9 92 40 87L47 88Q60 101 73 88L80 87Q111 92 114 126Z', '#35124f') +
        base('#4b1d70', P('M44 88H76L60 104L82 126H38L60 104Z', '#a468d8') + S('M60 116V126M51 118L48 126M69 118L72 126', '#7a3cae', 1.6) +
          S('M22 106Q15 115 15 126M34 105Q29 114 30 126M98 106Q105 115 105 126M86 105Q91 114 90 126', '#2b0d42', 2.4, 'opacity=".7"')) +
        S('M58 106L38.5 127M62 106L81.5 127', `url(#${u}ve)`, 3) +
        twin(P(YAKA + 'C22 82 22 92 20 102C31 108 46 110.5 58 107.5Z', '#5f2a8a') + P('M46 89.5C41 83 35 77 26 73.5C32 81 34 92 40 99C44.5 104 51 107 58 107.5C48 104 45 97 46 89.5Z', '#a05ad6') +
          S('M27 80Q26 92 25 101M31 86Q31 96 33 104', '#35124f', 1.5, 'opacity=".6"') + S(KENAR, '#8a560c', 3.4) + S(KENAR, '#ffcf3c', 2.1)) +
        tac('translate(60 115.5) scale(1.4)', `url(#${u}ve)`, '#ff5a78'),
    },
    hat: {
      'chessnerd-piyon': Object.assign(u => {
        const G = `url(#${u}pi)`, K = kontur('#97744a');
        return `<defs>${grad(u + 'pi', FILDISI, 'x2="1" y2=".8"')}</defs>` +
          P('M28 42V37C39 32 44 28 45 21H75C76 28 81 32 92 37V42Q60 30 28 42Z', G, K) + P('M68 21H75C76 28 81 32 92 37V42Q84 38 74 35Q72 28 68 21Z', '#a8834f', 'opacity=".32"') +
          S('M45 32Q49 29 50 26', '#fff', 2, 'opacity=".9"') +
          C(60, 11.6, 10.8, G, K) + P('M66.5 3.6A10.8 10.8 0 0 1 56.5 21.7Q68 18 66.5 3.6Z', '#a8834f', 'opacity=".28"') + E(55.8, 7.4, 3.2, 2.2, '#fff', 'transform="rotate(-35 55.8 7.4)"') +
          R(41, 18.8, 38, 6.6, 3.3, G, K) + S('M45 21H61', '#fff', 1.4) +
          P(HALKA, G, K) + S('M31 39.5Q60 29.5 80 35', '#fff', 1.6, 'opacity=".9"');
      }, { sac: 36 }),
      'chessnerd-at': Object.assign(u => {
        const K = kontur('#26110a');
        return `<defs>${grad(u + 'at', ['#c98c56', '#9a5c30', '#5f3319'], 'x2=".7" y2="1"')}${grad(u + 'am', ALTIN)}</defs>` +
          P('M58 6C66 0 76 2 78 7C86 6 92 13 90 19C97 22 99 30 95 34C98 37 97 41 93 43L64 36Z', '#3d1d0d', K) + P('M60 9Q62 3 68 1.5Q69 6 66 11Z', '#7a4523', K) +
          P('M29 41C30 35 37 32 43 27Q38 25 34.5 27.5Q28 30 25.5 25Q24 20 30 16Q39 9.5 49 8Q51 3 57 1Q59 4 60 7C75 9 85 24 85 41Z', `url(#${u}at)`, K) +
          S('M65 7Q75 10 81 19M72 6.5Q82 10 86.5 21M77 17Q87 22 89 33', '#b87a48', 1.7) +
          S('M43 27Q52 26 55 17', '#3a1c0d', 1.5) + S('M29 18.5Q38 12 48 10.5', '#f0bd86', 1.8) + S('M27 25Q31 25.5 34 23.5', '#3a1c0d', 1.3) + C(29, 20.5, 1.1, '#26110a') +
          P('M44 16Q48 11.5 53 14Q50 18.5 44 16Z', '#ffe2a0', kontur('#26110a', 1)) + C(48.8, 14.8, 1.3, '#26110a') +
          P(HALKA, `url(#${u}am)`, kontur('#8a560c')) + S('M31 39.5Q60 29.5 89 39.5', '#fff6cf', 1.2) + [38, 60, 82].map((x, i) => C(x, [39, 36.2, 39][i], 1.5, '#8a560c')).join('');
      }, { sac: 36 }),
    },
    frame: {
      'chessnerd-kral': (u, G = `url(#${u}kr)`, K = kontur('#7a4a08', 1.2)) => `<defs>${grad(u + 'kr', ALTIN)}<g id="${u}kt">${tac('', G, '#e2324a')}</g></defs>` + ring('#f7efdd', 8, 56) +
        [0, 1].map(i => ring('#221a26', 4, 58 - i * 4, `pathLength="56" stroke-dasharray="1 1" stroke-dashoffset="${i}"`)).join('') +
        ring('#e0a52c', 1.4, 52) + ring('#ffd75e', 1.2, 59.5) +
        [[-45, 0], [45, 0], [-135, 180], [135, 180]].map(([a, d]) => `<use href="#${u}kt" transform="rotate(${a} 60 60) translate(60 ${d ? 1.6 : 13.4}) rotate(${d}) scale(1.15)"/>`).join('') +
        P('M51.7 13.4Q60 10 68.3 13.4L67 9.4Q60 7 53 9.4Z', G, K) + P('M57.6 10.5L58.6 6.6L53.8 8.1V2.3L58.6 3.8L57.6 .6H62.4L61.4 3.8L66.2 2.3V8.1L61.4 6.6L62.4 10.5Z', G, K),
    },
  };
};
