// FastNerd'in NerdHouse skinleri: avatar parçaları. Tuval 120×120, sözleşme docs/skinler.md'dedir.
export default ({ P, S, C, E, R, twin, both, grad, text, each, f1, ring }) => {
  // Otoyolun kaçış noktası sağ üsttedir: x yana, h yukarı, t yakınlık.
  const yol = (x, t, h = 0) => `${f1(102 + x * t)} ${f1(46 + t * (1 - h))}`;
  const dilim = (x, w, t0, t1, renk) => P(`M${yol(x - w, t0)}L${yol(x + w, t0)}L${yol(x + w, t1)}L${yol(x - w, t1)}Z`, renk);

  // Lastiğin eğik diş bloğu: a0 dereceden başlar, en derece sürer, içe doğru kay derece kayar.
  const DIS = 32;
  const kutup = (r, a) => `${f1(60 + r * Math.sin(a * Math.PI / 180))} ${f1(60 - r * Math.cos(a * Math.PI / 180))}`;
  const blok = (i, r1, r2, a0, en, kay) => { const a = i * 360 / DIS + a0; return `M${kutup(r1, a)}L${kutup(r1, a + en)}L${kutup(r2, a + en + kay)}L${kutup(r2, a + kay)}Z`; };

  return {
    bg: {
      'fastnerd-otoyol': u => `<defs>${grad(u + 'go', ['#3a2170', '#a93a80', '#ff7350', '#ffd06a'])}${grad(u + 'ya', ['#7d5a7c', '#4a3f63', '#2c2945'])}</defs>` +
        R(0, 0, 120, 47, 0, `url(#${u}go)`) + S('M4 21H26M12 27H34M82 12H108M92 18H102', '#ffb0a0', 2.6, 'opacity=".5"') +
        C(102, 42, 21, '#fff0b0', 'opacity=".3"') + C(102, 42, 13, '#fff3c0') +
        P('M0 47V37L9 30L17 36L27 27L42 41L60 38L84 44L93 47Z', '#6b3272') + P('M0 47V42Q20 36 44 44L70 47ZM112 47L120 41V47Z', '#4b2560') +
        R(0, 46, 120, 74, 0, '#5d3a62') + P(`M${yol(-3.1, 0)}L${yol(-3.1, 90)}L${yol(.62, 90)}Z`, `url(#${u}ya)`) +
        // kenar çizgileri ve şeritler
        dilim(-2.98, .06, 1, 90, '#fff') + dilim(.5, .035, 1, 90, '#fff') +
        [[7, 11], [15, 23], [30, 42]].map(([a, b]) => dilim(-1.86, .1, a, b, '#ffe9a8') + dilim(-.66, .075, a, b, '#ffe9a8')).join('') +
        // korkuluklar
        [12, 17, 23.5, 31].map(t => P(`M${yol(-3.3, t)}L${yol(-3.18, t)}L${yol(-3.18, t, .4)}L${yol(-3.3, t, .4)}Z`, '#6d6788')).join('') +
        P(`M${yol(-3.25, 0)}L${yol(-3.25, 40, .38)}L${yol(-3.25, 40, .8)}Z`, '#c9cfe2') + P(`M${yol(-3.25, 0)}L${yol(-3.25, 40, .5)}L${yol(-3.25, 40, .64)}Z`, '#8d90b0') +
        [14, 20, 27.5].map(t => P(`M${yol(-3.35, t, .52)}L${yol(-3.1, t, .52)}L${yol(-3.1, t, .7)}L${yol(-3.35, t, .7)}Z`, '#ff5a2e')).join('') +
        P(`M${yol(.66, 0)}L${yol(.66, 40, .3)}L${yol(.66, 40, .85)}Z`, '#c9cfe2') + P(`M${yol(.66, 0)}L${yol(.66, 40, .48)}L${yol(.66, 40, .66)}Z`, '#8d90b0') +
        // uzaklaşan araba
        E(101, 62.4, 7, 1.4, '#1d1730', 'opacity=".5"') + P('M95.4 61.6V56.4L97.6 52.2H104.4L106.6 56.4V61.6Z', '#ffc81f') + P('M97.2 56L98.7 53.3H103.3L104.8 56Z', '#3a2648') + R(95.4, 60, 11.2, 1.9, .6, '#3a2648') + S('M96.9 58.2H98.6M103.4 58.2H105.1', '#e8202c', 1.7),
    },
    outfit: {
      'fastnerd-tulum': (u, base) => base('#d3222f', twin(S('M42 93Q22 100 17 128', '#fff', 8.5) + S('M42 93Q22 100 17 128', '#23315f', 1.6) + P('M31 126Q32 116 36 110L42 126Z', '#a3141f', 'opacity=".55"')) +
        R(56.2, 96, 7.6, 30, 0, '#fff') + S('M60 97V126', '#23315f', 1.8) + S('M60 98V126', '#cdd5e6', 1.1, 'stroke-dasharray=".1 2.1"')) +
        P('M45 91Q44 85 48 83Q60 92 72 83Q76 85 75 91Q60 105 45 91Z', '#fff', 'stroke="#23315f" stroke-width="1.1" stroke-linejoin="round"') + P('M45.2 90Q60 103.5 74.8 90L75 92.5Q60 106.5 45 92.5Z', '#d3222f') +
        R(58, 101, 4, 7, 1.6, '#ffc81f', 'stroke="#9a6a00" stroke-width=".8"') +
        text(75, 116.5, 18, '7', '#fff', 'stroke="#23315f" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"') +
        R(38, 105, 12, 9, 1.2, '#fff') + P('M38 105H41V108H38ZM44 105H47V108H44ZM41 108H44V111H41ZM47 108H50V111H47ZM38 111H41V114H38ZM44 111H47V114H44Z', '#23315f'),
    },
    hat: {
      'fastnerd-koni': Object.assign(u => `<defs>${grad(u + 'ko', ['#ffa04a', '#ff6a1f', '#d9430f'], 'x2="1" y2="0"')}</defs>` +
        P('M32.5 28.5Q60 34 87.5 28.5L96 35.6V41Q60 50 24 41V35.6Z', '#ff8433', 'stroke="#a8330a" stroke-width="1.8" stroke-linejoin="round"') + P('M24 35.6Q60 45 96 35.6V41Q60 50 24 41Z', '#cf4410') + S('M25 36.8Q60 46.2 95 36.8', '#ffb478', 1.1, 'opacity=".9"') +
        E(60, 34, 25, 5, '#a8330a', 'opacity=".5"') +
        P('M38.5 33L54.8 3.2Q60 -.4 65.2 3.2L81.5 33Q60 41.4 38.5 33Z', `url(#${u}ko)`, 'stroke="#a8330a" stroke-width="1.2" stroke-linejoin="round"') +
        P('M50.6 10.9Q60 14.2 69.4 10.9L73.2 17.8Q60 22.4 46.8 17.8Z', '#fff') + P('M43.5 23.8Q60 29.6 76.5 23.8L79.6 29.5Q60 36.6 40.4 29.5Z', '#fff') +
        P('M65 12.2L69.4 10.9L73.2 17.8L67.4 19.4ZM68.6 26L76.5 23.8L79.6 29.5L70.6 32.2Z', '#c9d0de') + E(60, 3.5, 4.4, 1.6, '#8a2a08') + S('M54.8 8.6L51.6 14.6M49.6 18.4L44.4 28', '#ffe6cf', 1.7, 'opacity=".6"'), { sac: 36 }),
    },
    glasses: {
      'fastnerd-surucu': u => `<defs>${grad(u + 'su', ['#ffbe3a', '#ff7f17', '#dc3a0a'])}</defs>` +
        twin(P('M29 50.4L39 48.6V63L29 60Q27.4 55.2 29 50.4Z', '#8a5230', 'stroke="#3d2012" stroke-width="1.1" stroke-linejoin="round"') + S('M30.6 52.6L37 51.4M30.6 57.9L37 59.7', '#e0ab76', .9, 'stroke-dasharray="1.6 1.5"')) +
        both(x => C(x, 56.5, 8.2, `url(#${u}su)`, 'fill-opacity=".72"') + P(`M${x - 6.6} 57Q${x - 6.6} 50.4 ${x - .4} 49.4Q${x - 4} 52.4 ${x - 4.4} 57.4Q${x - 5.6} 58.4 ${x - 6.6} 57Z`, '#fff6d8', 'opacity=".72"') + S(`M${x + 2.6} 63Q${x + 5.4} 61.6 ${x + 6.2} 58.4`, '#ffe9a0', 1.4, 'opacity=".7"') +
          C(x, 56.5, 9.6, 'none', 'stroke="#3d2012" stroke-width="3.9"') + C(x, 56.5, 9.8, 'none', 'stroke="#94592f" stroke-width="2.2"') + C(x, 56.5, 8, 'none', 'stroke="#ffd98a" stroke-width="1.1"')) +
        R(56.4, 53.2, 7.2, 5, 1.8, '#f3c766', 'stroke="#3d2012" stroke-width="1"') + S('M58.6 55.7H61.4', '#9a6a1c', 1.1),
    },
    frame: {
      'fastnerd-lastik': u => `<defs>${grad(u + 'la', ['#ffffff', '#9aa4b5', '#f1f4f8', '#7d8797'], 'x2="1" y2="1"')}</defs>` + ring('#15161a', 7.8, 56.3) +
        P(each(DIS, i => blok(i, 60.8, 57.9, 0, 6.8, 3.6)), '#4b4f5b') + P(each(DIS, i => blok(i, 57, 55.4, 5.4, 6.8, -2)), '#3a3d47') +
        ring('#ff3b2e', 1.4, 53.9) + ring(`url(#${u}la)`, 2.6, 51.9) + ring('#4c5464', .7, 50.5),
    },
  };
};
