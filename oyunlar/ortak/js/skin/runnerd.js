// RunNerd'in NerdHouse skinleri: avatar parçaları. Tuval 120×120, sözleşme docs/skinler.md'dedir.
export default ({ P, S, C, E, R, twin, grad, text, each, f1, ring }) => {
  // Tuvalin ortasından r uzaklıkta, a derecedeki nokta
  const uc = (r, a) => `${f1(60 + Math.cos(a * Math.PI / 180) * r)} ${f1(60 + Math.sin(a * Math.PI / 180) * r)}`;
  // Yan yana simitler: koyu kenar, hamur, burgu parlaması, susam
  const simitler = (xler, y) => {
    const d = xler.map(x => `M${x - 6} ${y}a6 4.3 0 1 0 12 0a6 4.3 0 1 0 -12 0Z`).join('');
    return S(d, '#6e3512', 6.7) + S(d, '#cf7d2f', 5.2) + S(d, '#f2b867', 2.4, 'stroke-dasharray="2 3.2"') + S(d, '#fff6dc', 1.1, 'stroke-dasharray=".1 3.4"');
  };
  const lamba = (x, y, renk) => C(x, y, 9, renk, 'opacity=".3"') + P(`M${x - 2} ${y - 4.5}h4q3.6 3.5 1.4 7.1q-3.4 4 -6.8 0q-2.2 -3.6 1.4 -7.1Z`, renk) + C(x - 1.4, y - .4, 1.4, '#fff', 'opacity=".85"') + R(x - 2.4, y - 6.4, 4.8, 2.3, .8, '#e0a93a');
  // Soldaki tente: duvardan sokağa inen çizgili kumaş, dalgalı etek
  const tente = (renk, koyu) => P('M-6 27L17 40L31 53L9 47Z', '#fff3dc') + P('M-6 27L-.3 30.2L14.5 48.5L9 47ZM5.5 33.5L11.2 36.7L20 50L14.5 48.5ZM17 40L31 53L25.5 51.5L14 38.3Z', renk) +
    P('M9 47L31 53V56.5Q29.2 59.6 27.3 55.8Q25.4 58.6 23.6 54.8Q21.8 57.8 20 54Q18.2 57 16.4 53Q14.6 56 12.7 52Q10.8 54.6 9 51Z', koyu);
  const SAG = 'transform="matrix(-1 0 0 1 120 9)"';
  // Tezgâhtaki meyveler: iki sıra
  const meyve = (renk, acik) => S('M-2 79.5L27 72', renk, 7.4, 'stroke-dasharray=".1 6.2"') + S('M1 75L24 69', acik, 6.4, 'stroke-dasharray=".1 6"');

  return {
    bg: {
      'runnerd-carsi': u => `<defs>${grad(u + 'cr', ['#1b4675', '#56a6ae', '#ffdca2', '#ffe9bd'])}</defs>` + R(0, 0, 120, 120, 0, `url(#${u}cr)`) +
        P('M82 80V22L83.5 13L85 22V46Q85 41 87 40Q87 29.5 94.4 28V22.5H95.6V28Q103 29.5 103 40Q105 41 105 46H106V29L107.5 21L109 29V80Z', '#2a6884') + P('M34 82V60H45V54H54V64H64V57H75V62H88V82Z', '#c98d74') +
        P('M-2 -2H15L36 42V80L18 122H-2Z', '#8f4a47') + P('M15 -2L36 42V46L9 -2Z', '#d07a58') + P('M122 32L85 57V80L103 122H122Z', '#7a4a60') + P('M122 27L83.5 54.5V58.5L122 34Z', '#d07a58') +
        P('M36 80H85L103 122H18Z', '#dcb085') + S('M30 94H91M24 108H97M55 80L49 122M67 80L73 122', '#bd8b5e', 1.1) +
        `<g id="${u}cz">${P('M-2 54L29 58V79L-2 90Z', '#ffcd7a')}${P('M-2 83L30 75V85L-2 101Z', '#5e2f38')}${S('M-2 83.5L29.5 75.5', '#d08a4e', 1.8)}</g><use href="#${u}cz" ${SAG}/>` +
        meyve('#f08a2c', '#ffb04a') + tente('#e2473c', '#b92f2c') + `<g ${SAG}>${meyve('#5da84a', '#9acb58')}${tente('#f2b22e', '#cf8a18')}</g>` +
        S('M-2 14Q60 19 122 2M20 15.3V23M74 12.3V11', '#17304a', 1) + lamba(20, 29, '#ff6a4d') + lamba(37, 20.5, '#ffc94a') + lamba(75, 17, '#4fe0cf'),
    },
    outfit: {
      'runnerd-esofman': (u, base) => base('#19b3b0', P('M13 126C14 106 26 97 40 94L30 126ZM107 126C106 106 94 97 80 94L90 126Z', '#0f8f94') + S('M43 94C30 99 23 108 21 126M77 94C90 99 97 108 99 126', '#fff', 3.4) + S('M46.5 96C35.5 101 29 110 27.5 126M73.5 96C84.5 101 91 110 92.5 126', '#fff', 1.5)) +
        twin(P('M46 97Q42.8 88 45.6 80L51.4 81Q52 92 60 98.5V109Q50.5 105 46 97Z', '#25cbc5', 'stroke="#0b6f78" stroke-width="1.1" stroke-linejoin="round"') + S('M45.6 89.5Q48.6 98.5 58 103.6', '#fff', 1.5) + S('M51.6 83Q52.6 92.5 60 98.5', '#0b5f69', 3)) +
        S('M51.6 83Q52.6 92.5 60 98.5Q67.4 92.5 68.4 83', '#f2f7f8', 1.5, 'stroke-dasharray=".1 2.1"') + S('M60 98.5V106', '#0b5f69', 3) + R(58.4, 97.4, 3.2, 6, 1.5, '#ff8a3c', 'stroke="#b8501a" stroke-width=".7"') +
        R(46.5, 104.4, 27, 13.4, 1.8, '#fff', 'stroke="#b9c9d0" stroke-width=".8"') + P('M46.9 107V106Q46.9 104.8 48.2 104.8H71.8Q73.1 104.8 73.1 106V107Z', '#ff8a3c') + text(60, 115.6, 10.4, '34', '#17304a'),
    },
    hat: {
      'runnerd-tepsi': Object.assign(u => `<defs>${grad(u + 'tp', ['#ffffff', '#aebccd'])}</defs>` +
        E(60, 32, 31.5, 8.4, '#dc443b') + S('M35 27Q40 33 37 37.8M46 28Q51 34 48 39.8M60 28Q64 34 61 40.2M73 28Q77 34 74 39.4M84 27Q88 32 85 36.8', '#fff1dc', 3.4) + S('M29.4 34Q36 40.4 60 40.4Q84 40.4 90.6 34', '#8f1f22', 1.4, 'opacity=".6"') +
        E(60, 28, 39.5, 6.4, '#66768c') + E(60, 25.6, 39.5, 6.4, `url(#${u}tp)`, 'stroke="#66768c" stroke-width="1"') + E(60, 25.4, 35, 4.6, '#93a4b9') + S('M26 27.6Q34 30.6 46 31.2', '#fff', 1.2) +
        simitler([41, 60, 79], 20.4) + simitler([50.5, 69.5], 14) + simitler([60], 7.8), { sac: 32 }),
    },
    glasses: {
      'runnerd-ruzgar': u => `<defs>${grad(u + 'rz', ['#1f5fe0', '#3fb4f2', '#ffcf86', '#ff6f24'])}</defs>` + twin(P('M36 46.5L28.6 50Q27.4 53 29 56.4L36 58Z', '#1b2342') + S('M30.5 52.6L34 51.8', '#ff8a3c', 1.6)) +
        P('M33.5 48Q46 44.6 60 46.4Q74 44.6 86.5 48Q88.5 57.5 83 63.4Q77 68.6 69.4 66.8Q64 65.4 60 60Q56 65.4 50.6 66.8Q43 68.6 37 63.4Q31.5 57.5 33.5 48Z', `url(#${u}rz)`, 'stroke="#1b2342" stroke-width="1.8" stroke-linejoin="round"') +
        P('M43 47.6H50L42.6 65.4Q39.4 64.4 37.6 62ZM52.6 47.4H54.8L47.6 66.4L45.4 66.2Z', '#fff', 'opacity=".45"') + S('M34 48Q46 44.8 60 46.6Q74 44.8 86 48', '#1b2342', 3.2) + S('M66 49.8Q76 48.8 83.6 51', '#fff', 1.2, 'opacity=".7"'),
    },
    frame: {
      'runnerd-halka': () => {
        const n = 22, b = 360 / n, i = f => each(n, k => f(k * b));
        const susam = (r, boy, ara) => ring('#fff6dc', 1.7, r, `stroke-linecap="round" pathLength="${boy}" stroke-dasharray="${ara}"`);
        return P('M.4 60a59.6 59.6 0 1 0 119.2 0a59.6 59.6 0 1 0 -119.2 0ZM' + uc(53.8, 0) + i(a => `Q${uc(49.8, a + b / 2)} ${uc(53.8, a + b)}`) + 'Z', '#d2822f', 'fill-rule="evenodd" stroke="#6e3512" stroke-width="1.3"') + ring('#a85a20', 2, 58.6) +
          S(i(a => `M${uc(53.4, a)}Q${uc(56.5, a + 1)} ${uc(59.4, a + 10)}`), '#7d3f16', 1.5) + S(i(a => `M${uc(54.4, a + 6)}Q${uc(56, a + 8)} ${uc(57.4, a + 12)}`), '#efb05c', 2.2) +
          susam(57.9, 330, '1.2 7 1 5.8 1.4 13.6') + susam(54.6, 320, '1 9 1.4 8.6');
      },
    },
  };
};
