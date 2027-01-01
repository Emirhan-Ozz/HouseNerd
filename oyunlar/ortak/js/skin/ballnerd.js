// BallNerd'in NerdHouse skinleri: avatar parçaları. Tuval 120×120, sözleşme docs/skinler.md'dedir.
export default ({ P, S, C, E, R, twin, both, grad, text, each, f1, ring }) => {
  const SIYAH = '#14151a', KAN = '#d8242c', KREM = '#fffaf0', PIRINC = '#e5b040';
  const isik = (id, renkler, more) => `<radialGradient id="${id}" ${more}>${renkler.map((c, i) => `<stop offset="${f1(i / (renkler.length - 1) * 100)}%" stop-color="${c}"/>`).join('')}</radialGradient>`;
  /** Sedef nişan noktası */
  const sedef = (x, y, b = 2.4) => `M${x} ${f1(y - b)}l${f1(b * .75)} ${b}l${f1(-b * .75)} ${b}l${f1(-b * .75)} ${-b}Z`;

  return {
    bg: {
      'ballnerd-masa': u => {
        // Yukarıdan bakılan top: gölge (tg) ve parlama (tp) ortaktır.
        const top = (x, y, renk, ic = '') => `<g transform="translate(${x} ${y})"><use href="#${u}tg"/>` + C(0, 0, 6.4, renk) + ic + `<use href="#${u}bp"/></g>`;
        const no = n => C(0, 0, 3.4, KREM) + text(0, 1.9, 5.4, n, SIYAH);
        return `<defs>${isik(u + 'cu', ['#62d490', '#249c62', '#0b5c3a'], 'gradientUnits="userSpaceOnUse" cx="60" cy="54" r="62"')}${grad(u + 'ah', ['#b06c34', '#6b3717'], 'x2="1" y2="1"')}` +
          `<g id="${u}tg">${E(1.8, 2.6, 6.4, 6.1, '#04291a', 'opacity=".45"')}</g><g id="${u}bp">${S('M5.2 1A5.3 5.3 0 0 1 -.4 5.3', '#000', 1.9, 'opacity=".2"') + E(-2.8, -3.3, 1.9, 1.2, '#fff', 'opacity=".9" transform="rotate(-38 -2.8 -3.3)"')}</g></defs>` +
          R(0, 0, 120, 120, 0, `url(#${u}ah)`) + S('M0 4H120M0 9H120M3 20V120M8.4 20V120M111.6 20V120M117 20V120', '#4a2410', .7, 'opacity=".45"') +
          R(11, 12, 98, 120, 5, '#3a1c0c') + R(12, 13, 96, 120, 4, '#0a5535') + R(16, 17, 88, 120, 2, `url(#${u}cu)`) + S('M16 120V17H104V120', '#7fe3a8', .9, 'opacity=".55"') +
          twin(C(21, 21, 11, PIRINC) + C(21, 21, 9.3, '#7a4a10') + C(21, 21, 8.2, '#0a0b0f') + S('M15.4 24.5A6.8 6.8 0 0 0 25.4 26', '#4d5563', 1.3)) +
          P([[42, 6.4], [60, 6.4], [78, 6.4], [5.7, 42], [5.7, 60], [5.7, 78], [114.3, 42], [114.3, 60], [114.3, 78]].map(p => sedef(...p)).join(''), '#fff6dc') +
          top(23, 43, '#ffc42e', no(1)) + top(23.5, 82, KREM, P('M-5.3 -3.6H5.3A6.4 6.4 0 0 1 5.3 3.6H-5.3A6.4 6.4 0 0 1 -5.3 -3.6Z', KAN, 'transform="rotate(-24)"')) +
          top(97, 42.5, '#2f7fd6') + top(96, 75, SIYAH, no(8)) + top(99.5, 91, KREM);
      },
    },
    outfit: {
      'ballnerd-yelek': (u, base) => base('#fbf9f4',
        S('M22 109Q24 116 23 126M98 109Q96 116 97 126', '#cfd3de', 1.3) +
        P('M32 95L45 90L60 112L75 90L88 95Q82 108 86 126H34Q38 108 32 95Z', '#8a1c33') + P('M60 112L75 90L88 95Q82 108 86 126H60Z', '#741428') +
        S('M32 95Q38 108 34 126M88 95Q82 108 86 126', '#4f0c1b', 1.2),
        S('M60 112V122', '#4f0c1b', 1) + P('M45 90L38 94.5L41.6 103L58.4 115L60 112ZM75 90L82 94.5L78.4 103L61.6 115L60 112Z', '#b52c4a') + S('M38 94.5L41.6 103L58.4 115L60 112L61.6 115L78.4 103L82 94.5', '#4f0c1b', 1) +
        P('M47.5 88.5L45.5 95L55 101L60 96.5L65 101L74.5 95L72.5 88.5Q60 99 47.5 88.5Z', '#fff', 'stroke="#c3c8d6" stroke-width="1" stroke-linejoin="round"') +
        C(60, 106.6, 1, '#c3c8d6') + P('M60 98C55 93 49 91.5 47.5 93V103C49 104.5 55 103 60 98ZM60 98C65 93 71 91.5 72.5 93V103C71 104.5 65 103 60 98Z', '#1c1d25', 'stroke="#0b0c11" stroke-width=".8" stroke-linejoin="round"') +
        S('M50 95.2Q53 95.5 55.5 97M70 95.2Q67 95.5 64.5 97', '#6d7488', 1.1) + R(57.2, 95, 5.6, 6.2, 2, '#343745') + C(63, 117.4, 1.6, PIRINC, 'stroke="#7a4a10" stroke-width=".6"') +
        // Göğüs cebinde tebeşir
        `<g transform="rotate(-9 77 109)">` + R(73.4, 102.6, 7, 9, 1, '#3587d8') + R(73.4, 102.6, 7, 2.2, 1, '#a9dbff') + R(71.4, 109, 11, 2.8, .8, '#5c1022') + S('M71.8 109H82', '#c9405c', .8) + '</g>'),
    },
    hat: {
      'ballnerd-sekiz': Object.assign(u => `<defs>${isik(u + 'sk', ['#6b758c', '#2a2d38', '#0c0d12'], 'cx=".34" cy=".22" r=".85"')}</defs>` +
        P('M27.5 44.5C24 20 40 4 60 4C80 4 96 20 92.5 44.5Q60 32 27.5 44.5Z', `url(#${u}sk)`, 'stroke="#08090d" stroke-width="1.2" stroke-linejoin="round"') +
        S('M29.3 41.4Q60 29.6 90.7 41.4', '#7f8aa3', 1.5, 'opacity=".75"') + S('M89.6 34C90 22 83 12.5 74 8.6', '#8b97b3', 1.6, 'opacity=".6"') +
        C(60, 20.5, 11, KREM) + S('M69.6 21.5A9.7 9.7 0 0 1 58 30', '#c9cdd8', 1.6) + text(60, 26.7, 17, '8', SIYAH) +
        P('M34 27C35 18 40 11.5 47 9.2C48.6 9 49 10.6 47.6 11.6C43 15 39.6 20 38 27.4C37.2 29.6 33.8 29.4 34 27Z', '#fff', 'opacity=".88"') + C(35.6, 33.2, 1.5, '#fff', 'opacity=".8"'), { sac: 35 }),
    },
    glasses: {
      'ballnerd-toplar': u => {
        // Cam, ortası açık bir toptur; göz, topun numara dairesinde durur. Kuşak yalnız halkada kalır.
        const cam = (x, renk, kusak = '') => P(`M${x - 11} 56.5a11 11 0 1 0 22 0a11 11 0 1 0 -22 0ZM${x - 6.4} 56.5a6.4 6.4 0 1 1 12.8 0a6.4 6.4 0 1 1 -12.8 0Z`, renk) + kusak;
        const kusak = P('M-9.3 -5.8A11 11 0 0 0 -9.3 5.8L-2.7 5.8A6.4 6.4 0 0 1 -2.7 -5.8ZM9.3 -5.8A11 11 0 0 1 9.3 5.8L2.7 5.8A6.4 6.4 0 0 0 2.7 -5.8Z', KAN, 'transform="translate(72 56.5) rotate(14)"');
        return `<defs>${grad(u + 'gt', ['#ffe45e', '#ffb400'])}</defs>` + S('M32 53L38 53.6M88 53L82 53.6M57 49Q60 47 63 49', '#2a2130', 2.6) +
          cam(48, `url(#${u}gt)`) + cam(72, KREM, kusak) +
          both(x => S(`M${x + 8.6} 58A8.7 8.7 0 0 1 ${x - 1} 65.1`, '#000', 3.6, 'opacity=".15"') + S(`M${x - 5.6} 49.4A9 9 0 0 1 ${x - .9} 47.6`, '#fff', 2.2) +
            C(x, 56.5, 6.4, '#fff', 'fill-opacity=".14" stroke="#2a2130" stroke-width="1.1"') + C(x, 56.5, 11, 'none', 'stroke="#2a2130" stroke-width="1.5"')) +
          C(39.8, 60.8, 3.1, KREM, 'stroke="#2a2130" stroke-width=".6"') + text(39.7, 62.6, 5, '1', SIYAH) + C(80.2, 60.8, 3.1, KREM, 'stroke="#2a2130" stroke-width=".6"') + text(80.1, 62.5, 4.6, '11', SIYAH);
      },
    },
    frame: {
      'ballnerd-bant': u => {
        // Cepler: sıfır uzunlukta, yuvarlak uçlu altı kesik çizgi
        const cep = (renk, w) => ring(renk, w, 54.6, 'pathLength="6" stroke-linecap="round" stroke-dasharray=".001 .999"');
        const nokta = each(18, i => { const a = 60 * Math.floor(i / 3) + 16 + 14 * (i % 3), n = (r, d) => { const t = (a + d) * Math.PI / 180; return `${(60 + Math.cos(t) * r).toFixed(2)} ${(60 + Math.sin(t) * r).toFixed(2)}`; }; return `M${n(58.9, 0)}L${n(56.2, 2.1)}L${n(53.5, 0)}L${n(56.2, -2.1)}Z`; });
        return `<defs>${grad(u + 'bn', ['#d08a45', '#8a4a1e', '#5f2d10', '#a55d2a'], 'x2="1" y2="1"')}</defs>` +
          ring(`url(#${u}bn)`, 7.6, 56.4) + ring('#4a2410', .7, 58, 'pathLength="60" stroke-dasharray="7 1.5 4 2.5" opacity=".6"') + ring('#eab67a', .8, 59.5, 'opacity=".8"') +
          ring('#3a1c0c', 1, 53.4) + ring('#1da368', 2.2, 52.1) + P(nokta, '#fff8e4', 'stroke="#7a4a1e" stroke-width=".5"') +
          cep(PIRINC, 13) + cep('#7a4a10', 10.4) + cep('#0a0b0f', 9);
      },
    },
  };
};
