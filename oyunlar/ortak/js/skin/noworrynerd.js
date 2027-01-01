// NoWorryNerd'in NerdHouse skinleri: avatar parçaları. Tuval 120×120, sözleşme docs/skinler.md'dedir.
export default ({ P, S, C, E, R, twin, grad, starPath, ring, around }) => {
  const LACI = '#1c2f5c', ALTIN = '#ffcf3c', ALTIN_K = '#a87212';
  const bulut = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">` + P('M-17 6C-23 6 -23 -3 -15 -3C-15 -11 -5 -13 -2 -8C2 -14 12 -11 12 -4C20 -5 22 6 15 6Z', '#fff') + P('M-17 6C-20 6 -21.5 3.5 -20.5 1Q-10 4 0 2.5T18.5 2Q18 6 15 6Z', '#bfe6f2') + '</g>';
  // Palmiye yaprağı: kökten sağa uzanır, alt kenarı dilimlidir
  const yaprak = (a, ayna, renk) => P('M0 0Q11-10 25 3l-4-1-1 3-3-4-2 4-3-4-2 4-2-4-3 2Z', renk, `transform="${ayna ? 'scale(-1 1)' : ''}rotate(${a})"`);
  const capa = (x, y, s, renk) => `<g transform="translate(${x} ${y}) scale(${s})">` + C(0, -6.2, 1.7, 'none', `stroke="${renk}" stroke-width="1.5"`) + S('M0 -4.3V5.8M-3.2 -2.2H3.2M-5.6 1.2Q-5 6 0 6.2Q5 6 5.6 1.2M-7 2.8L-5.6 .8L-3.8 2.4M7 2.8L5.6 .8L3.8 2.4', renk, 1.7) + '</g>';

  return {
    bg: {
      'noworrynerd-ada': u => `<defs>${grad(u + 'ag', ['#58c4ee', '#b6ecf7', '#f2fdf2'])}${grad(u + 'ad', ['#1aa5bd', '#3fd3cd', '#8ff0dd'])}</defs>` +
        R(0, 0, 120, 70, 0, `url(#${u}ag)`) + C(27, 27, 16, '#fffbe0', 'opacity=".4"') + C(27, 27, 10.5, '#ffe27a') +
        bulut(17, 41, .78) + bulut(52, 11, .6) +
        R(0, 66, 120, 54, 0, `url(#${u}ad)`) + R(0, 65.4, 120, 1.2, 0, '#c4f4f0') +
        S('M5 75q4-3 8 0t8 0M14 85q4-3 8 0t8 0M34 74q4-3 8 0t8 0', '#fff', 1.7, 'opacity=".75"') +
        E(97, 93, 42, 13, '#b4f7e6', 'opacity=".8"') + E(98, 94, 37, 9.5, '#fff') + P('M64 94Q74 82 94 80Q114 79 130 90V101Q84 103 64 94Z', '#ffe2a0') + P('M64 94Q80 88 98 90T130 92V101Q84 103 64 94Z', '#f0c070') +
        S('M103.5 82Q107.5 60 98 36', '#7a4a2c', 5.4) + S('M102.5 82Q106 60 97.5 37', '#b07a4a', 2.6) + S('M103 74l4 -.6M103.5 65l4 -.4M102.6 56l3.8 -.8M100.6 47l3.4 -1.2', '#5f3820', 1.1, 'opacity=".7"') +
        P('M94 85Q95 77 99.5 81Q102 74 105 80.5Q111 76 112 85Q103 88 94 85Z', '#3f9a4c') +
        `<g transform="translate(98 35) scale(1.12)">` + yaprak(-48, 0, '#247a48') + yaprak(-42, 1, '#247a48') + yaprak(38, 0, '#2f8f4e') + yaprak(44, 1, '#2f8f4e') + yaprak(-14, 0, '#4fb35a') + yaprak(-10, 1, '#4fb35a') + yaprak(14, 0, '#6ccb62') + yaprak(18, 1, '#6ccb62') + '</g>' + C(96, 39, 2.6, '#6e4420') + C(101, 39.6, 2.6, '#8a5a2c'),
    },

    outfit: {
      'noworrynerd-kaptan': (u, base) => base('#f7f9fd', P('M46 88H74L60 110Z', '#fff') + S('M46 95.5Q60 101 74 95.5M48 100.8Q60 105.6 72 100.8', '#2f6fc0', 2.3) + S('M60 107L58 126', '#b9c4d8', 1.4)) +
        twin(P('M48 91.5Q45 91 43.5 93L37.5 99.5L43 101.5L41 104.7L59.5 110.4L60 106Z', LACI) + S('M43.5 93L37.5 99.5L43 101.5L41 104.7L59.5 110.4', ALTIN, 1.3)) +
        twin(`<g transform="translate(29.5 98.5) rotate(-25)">` + S('M-9.5 1V7M-7 2V8M-4.5 2V8M-2 2V7.5', '#e0a020', 1.7) + R(-11, -4, 23, 8, 3.6, LACI, `stroke="${ALTIN}" stroke-width="1.5"`) + S('M-1 -3V3M2.8 -3V3M6.6 -3V3', ALTIN, 1.5) + P(starPath(-6, 0, 2.6), ALTIN) + '</g>') +
        [[52, 112.6], [68, 112.6], [52, 118.2], [68, 118.2]].map(([x, y]) => C(x, y, 1.9, ALTIN, `stroke="${ALTIN_K}" stroke-width=".9"`)).join('') + capa(80, 112.3, .68, LACI),
    },

    hat: {
      'noworrynerd-hasir': Object.assign(u => `<defs>${grad(u + 'hs', ['#ffeeb8', '#f0c96c'])}${grad(u + 'hk', ['#ffe6a0', '#e2b04e'])}</defs>` +
        P('M29 45.5Q60 30 91 45.5Q60 40 29 45.5Z', '#1d1026', 'opacity=".2"') +
        P('M34 37C32 15 42 5 60 5C78 5 88 15 86 37Z', `url(#${u}hs)`, 'stroke="#b9822c" stroke-width="1.2"') +
        S('M44 10Q60 14 76 10M38.5 15.5Q60 21 81.5 15.5M36 21.5Q60 27 84 21.5', '#c08a34', 1.2, 'stroke-dasharray="4 2.2" opacity=".75"') + S('M43 13Q48 8 55 7.5', '#fffbe6', 2.2, 'opacity=".9"') +
        P('M34 35Q33.6 28 34.6 23.5Q60 29.5 85.4 23.5Q86.4 28 86 35Q60 24 34 35Z', '#12a5ac') + S('M35 25.5Q60 31 85 25.5', '#7eeae2', 1.2) +
        P('M7 39.8Q60 17 113 39.8Q115.5 46 105 46Q60 31.5 15 46Q4.5 46 7 39.8Z', `url(#${u}hk)`, 'stroke="#b9822c" stroke-width="1.2" stroke-linejoin="round"') +
        S('M12 41Q60 22 108 41M18 43Q60 28 102 43', '#c08a34', 1.2, 'stroke-dasharray="4 2.2" opacity=".75"') + S('M12 39.2Q35 29.8 60 29.6', '#fff8d8', 1.3, 'opacity=".9"') +
        P('M83 27L99 31L94 34.5L97 39.5L82 34Z', '#0d8790') + P('M82 28L89 41L84 40.5L80.5 44L78 31Z', '#12a5ac') + R(77.5, 25.5, 8, 7.5, 2.6, '#2fc4c4', 'stroke="#0b7078" stroke-width="1"'), { sac: 36 }),
    },

    glasses: {
      'noworrynerd-snorkel': u => {
        const cam = 'M39 46.5H81Q87 46.5 87 52.5V58.5Q87 68 77.5 68H71Q66.5 68 65 63.5Q63.5 60 60 60Q56.5 60 55 63.5Q53.5 68 49 68H42.5Q33 68 33 58.5V52.5Q33 46.5 39 46.5Z', boru = 'M97 24L95 66Q94 80 82 79.5';
        return `<defs>${grad(u + 'sn', ['#c9fbff', '#4fd0e0'])}</defs>` + S(boru, '#a83c10', 8) + S(boru, '#ff7a2b', 5.8) + S('M95.8 29L94 64', '#ffc08a', 1.5) + R(92.4, 17, 9.6, 11, 3.6, '#17344a', 'transform="rotate(3 97 22)"') + S('M95.4 21.2H98.8', '#ffd36b', 3) + P('M83 75.5L77 76Q74.5 79.5 77 83L83 83.5Z', '#17344a') +
          R(28.5, 51, 6, 7, 2, '#17344a') + S('M87 54.5H95', '#17344a', 5) + P(cam, `url(#${u}sn)`, 'fill-opacity=".24"') +
          P('M40 50H46L37 62V53Q37 50 40 50ZM83 55V59Q83 64 78 64H76Z', '#fff', 'opacity=".5"') +
          `<path d="${cam}" fill="none" stroke="#17344a" stroke-width="5.4" stroke-linejoin="round"/><path d="${cam}" fill="none" stroke="#1fb9c6" stroke-width="3" stroke-linejoin="round"/>` + S('M40 45.8H66', '#a8f4f2', 1.2) + R(90, 50, 8, 8, 2.5, '#ffd36b', 'stroke="#17344a" stroke-width="1.4"');
      },
    },

    frame: {
      'noworrynerd-simit': u => `<defs>${grad(u + 'sm', ['#ff6a55', '#d8322f'])}</defs>` + ring('#fbfcff', 7.4) + ring(`url(#${u}sm)`, 7.4, 56.5, 'pathLength="8" stroke-dasharray="1.2 .8" stroke-dashoffset=".6"') +
        ring('#0d1a36', 1.6, 53.5, 'opacity=".2"') + ring('#fff', 1.2, 57.8, 'opacity=".55"') + ring('#17344a', .8, 52.7) + ring('#a9b8cc', .7, 59.7) +
        around(4, () => S('M22.8 22.8Q60 -3 97.2 22.8', '#8a5a24', 2.6) + S('M22.8 22.8Q60 -3 97.2 22.8', '#ffe3ac', 1.5, 'stroke-dasharray="2.2 1"')) +
        around(4, () => R(54.5, -.5, 11, 9.5, 2, '#8a5a24') + S('M56.5 .5V8M59.8 .5V8M63.2 .5V8', '#ffe3ac', 2.3), 45),
    },
  };
};
