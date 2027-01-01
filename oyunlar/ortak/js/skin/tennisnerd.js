// TennisNerd'in NerdHouse skinleri: avatar parçaları. Tuval 120×120, sözleşme docs/skinler.md'dedir.
export default ({ P, S, C, R, twin, grad, each, f1, ring }) => {
  const KECE = '#dff03c', ZEYTIN = '#6f8a14', YESIL = '#17925a', KOYU = '#0b5c3a';
  /** Küçük tenis topu: iki kavisli dikişiyle */
  const top = (x, y, r) => C(x, y, r, KECE, `stroke="${ZEYTIN}" stroke-width="${f1(r * .17)}"`) +
    S([-1, 1].map(i => `M${f1(x + i * r * .62)} ${f1(y - r * .66)}Q${f1(x + i * r * .06)} ${y} ${f1(x + i * r * .62)} ${f1(y + r * .66)}`).join(''), '#fff', f1(r * .25));

  return {
    bg: {
      'tennisnerd-merkez': u => {
        // tribün: dört sıra omuz ve baş, kesik çizginin yuvarlak uçlarıyla
        const sira = dy => each(4, i => `M${-4 - i * 11} ${4 + dy + i * 8}Q60 ${11 + dy + i * 8} 124 ${4 + dy + i * 8}`), omuz = sira(4.4), bas = sira(0);
        const nokta = (yol, c, w, ara, kay) => S(yol, c, w, `stroke-dasharray="0 ${ara}" stroke-dashoffset="${kay}"`);
        return `<defs>${grad(u + 'mz', ['#e88f58', '#d2673a', '#b84e2a'])}</defs>` + R(0, 0, 120, 120, 0, '#0f3a30') +
          nokta(omuz, '#2f8f78', 6, 7, 0) + nokta(omuz, '#c9704a', 6, 21, 7) + nokta(omuz, '#d8cfae', 6, 35, 21) + nokta(bas, '#d9a988', 4, 7, 0) + nokta(bas, '#96624a', 4, 28, 7) + R(0, 0, 120, 46, 0, '#0a2e27', 'opacity=".42"') +
          P('M0 34Q60 41 120 34V48H0Z', KOYU) + S('M0 34.5Q60 41.5 120 34.5', '#5fd19a', 1.4) +
          // toprak zemin, tribünün gölgesi, çizgiler
          P('M0 46H120V120H0Z', `url(#${u}mz)`) + P('M0 46H120V51L78 60L0 82Z', '#7d2c17', 'opacity=".4"') +
          S('M24 54H96M27 54L-4 112M93 54L124 112', '#fff4e6', 2.4) +
          // file
          P('M2 72Q60 77 118 72V94Q60 98 2 94Z', '#2a1712', 'opacity=".36"') + S(each(24, i => `M${4 + i * 5} 73V94`) + 'M2 79Q60 84 118 79M2 86Q60 90.5 118 86', '#fff4e6', .8, 'opacity=".55"') +
          S('M2 72Q60 77 118 72', '#fff', 3.6) + S('M3.5 69V97M116.5 69V97', '#ffd35c', 3.4) +
          // başın üstünden aşan top ve izi
          P('M20 27Q44 3 72 6Q97 10 108 40L99 45Q90 17 70 12Q46 8 20 27Z', '#f0ff8a', 'opacity=".62"') + top(103, 46, 7);
      },
    },

    outfit: {
      'tennisnerd-polo': (u, base) => base('#fbfdfa',
        twin(P('M46 91L30 95Q12 104 12 126H20Q21 108 46 97Z', YESIL) + S('M46 99.5Q25 108 23.4 126', '#c8dc2c', 1.7)) +
        S('M38 112Q43 118 41 126', '#cfd9d6', 1.6)) +
        P('M55.8 98H64.2V115.5Q60 118 55.8 115.5Z', '#eef3f0', 'stroke="#bccac4" stroke-width="1"') + C(60, 106, 1.3, YESIL) + C(60, 112, 1.3, YESIL) +
        twin(P('M46.5 88Q51 96 60 100.5L52 108.5Q43 103 39.5 94.5Q42 90 46.5 88Z', YESIL, `stroke="${KOYU}" stroke-width="1.1" stroke-linejoin="round"`) + S('M42 95.4Q45.5 102 51.8 106', '#fff', 1.2)) +
        top(76, 110.6, 4.8),
    },

    hat: {
      // Üstü açık: saç yukarıdan görünür, o yüzden sac yok.
      'tennisnerd-vizor': u => `<defs>${grad(u + 'vz', ['#ffffff', '#dbe4e5'])}</defs>` +
        P('M29.3 43Q29.3 35 32 30Q60 19 88 30Q90.7 35 90.7 43Q60 28 29.3 43Z', '#f3f6f5', 'stroke="#aebbbb" stroke-width="1"') +
        S('M32.4 35Q60 23.6 87.6 35', YESIL, 2.8) +
        P('M27 45Q60 32 93 45Q93.8 49.4 87 49Q60 47.8 33 49Q26.2 49.4 27 45Z', YESIL) + P('M28 48Q60 43.6 92 48Q90.4 49.3 87 49Q60 47.8 33 49Q29.6 49.3 28 48Z', KOYU) +
        P('M27.5 39.6Q60 24.6 92.5 39.6Q98.5 45.4 93 46.8Q60 34.4 27 46.8Q21.5 45.4 27.5 39.6Z', `url(#${u}vz)`, 'stroke="#aebbbb" stroke-width="1" stroke-linejoin="round"') +
        S('M32 40.2Q60 29.1 88 40.2', '#fff', 1.6) + top(60, 27.2, 4.8),

      'tennisnerd-topkafa': Object.assign(u => {
        const kavis = 'M27 44C25 18 40 4.5 60 4.5C80 4.5 95 18 93 44', kubbe = kavis + 'Q60 33 27 44Z';
        const kece = (n, kay) => each(n, i => `M${f1(30 + (kay + i * .7549) % 1 * 60)} ${f1(7 + (kay + i * .5698) % 1 * 31)}l${f1(i % 3 * .7 - .7)} 1.2`);
        return `<defs><radialGradient id="${u}tk" cx=".38" cy=".25" r=".85"><stop offset="0" stop-color="#f6ff86"/><stop offset=".5" stop-color="${KECE}"/><stop offset="1" stop-color="#a5bd1c"/></radialGradient><clipPath id="${u}tp"><path d="${kubbe}"/></clipPath></defs>` +
          // keçe: kenarda kısa tüyler, yüzeyde ince kırçıl
          S(kavis, '#b4cb22', 3, 'stroke-dasharray=".1 2.9 .1 4.3 .1 2.2"') + S(kavis, '#cde031', 2.3, 'stroke-dasharray=".1 1.7 .1 2.6"') + P(kubbe, `url(#${u}tk)`) +
          `<g clip-path="url(#${u}tp)">` + S(kece(34, 0), '#93aa1d', .8, 'opacity=".6"') + S(kece(30, .4), '#fbffb8', .8, 'opacity=".85"') + S('M37 0Q57 20 35 46M83 0Q63 20 85 46', '#93a91c', 5.8, 'opacity=".6"') + S('M37 -1Q57 19 35 45M83 -1Q63 19 85 45', '#fff', 4.2) + '</g>' +
          P('M27 44Q60 33 93 44L92.4 47.4Q60 37 27.6 47.4Z', '#8ba31a') + S('M27.4 44Q60 33 92.6 44', '#f3ff9a', 1.1);
      }, { sac: 35 }),
    },

    frame: {
      'tennisnerd-raket': u => {
        // Tel örgüsü boydan boya çizilir, geçiş onu yalnız kasnağın içinde (r 45-53) gösterir.
        const tel = each(19, i => { const k = 6 + i * 6; return `M${k} 7V113M7 ${k}H113`; });
        const bant = (c, uz, bas) => ring(c, 3.6, 57, `pathLength="360" stroke-dasharray="${uz} ${360 - uz}" stroke-dashoffset="${-bas}"`);
        return `<defs>${grad(u + 'rk', ['#646d8e', '#2b3044', '#12141d'], 'gradientUnits="userSpaceOnUse" x2="120" y2="120"')}` +
          `<radialGradient id="${u}tl" gradientUnits="userSpaceOnUse" cx="60" cy="60" r="53"><stop offset=".83" stop-color="#fff" stop-opacity="0"/><stop offset=".91" stop-color="#fff"/></radialGradient></defs>` +
          S(tel, `url(#${u}tl)`, 1.1) + ring(`url(#${u}rk)`) + ring('#0c0e15', 1.2, 53) +
          bant(KECE, 48, -24) + bant(KECE, 48, 156) + bant('#fff', 7, 28) + bant('#fff', 7, -35) + bant('#fff', 7, 145) + bant('#fff', 7, 208) +
          ring('#aab4d4', 1, 58.7, 'pathLength="360" stroke-dasharray="52 308" stroke-dashoffset="-222"') + ring('#cfd6e8', 1.6, 52.8, 'stroke-linecap="round" pathLength="40" stroke-dasharray="0 1"') +
          // boyun ve sap
          P('M33 104Q46 112 52 109H68Q74 112 87 104L80 122H40Z', `url(#${u}rk)`) + P('M51 110.5H69L67.6 122H52.4Z', '#f4f6fa') + S('M52 117.6L68.6 112.8M52.6 122L68 117.4', '#9aa3ba', 1.5) + S('M50.5 109.8H69.5', KECE, 2.4);
      },
    },
  };
};
