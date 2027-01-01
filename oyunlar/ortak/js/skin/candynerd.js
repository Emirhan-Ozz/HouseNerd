// CandyNerd'in NerdHouse skinleri: avatar parçaları. Tuval 120×120, sözleşme docs/skinler.md'dedir.
// Lolipop sarmalı: yarıçapı p/2 artan yarım daireler
const sarmal = (x, y, p, n) => `M${x} ${y}` + Array.from({ length: n }, (_, i) => { const r = +(p * (i + 1) / 2).toFixed(2); return `a${r} ${r} 0 0 1 ${i % 2 ? -2 * r : 2 * r} 0`; }).join('');

export default ({ P, S, C, E, R, twin, grad, heart, each, f1, ring }) => ({
  bg: {
    'candynerd-dukkan': u => {
      const cam = 'fill-opacity=".75" stroke="#4f9f92" stroke-width=".9"';
      // Kavanozdaki şekerlerin rengi <use> öğesinin stroke değerinden gelir.
      const kav = (y, ilk, renkler) => renkler.map((c, i) => `<use href="#${u}k${(i + ilk) % 2}" x="${3 + i * 20}" y="${y}" stroke="${c}"/>`).join('');
      const raf = (y, h, renk, more) => P(`M0 ${60 + y}H120v${h}H0ZM0 ${94 + y}H120v${h}H0Z`, renk, more);
      const dilim = (i, y) => `M${12 + i * 12} 0h12L${i * 15 + 15} ${y}a7.5 7.5 0 0 1 -15 0Z`;
      return `<defs>${grad(u + 'dg', ['#d5f5ea', '#8fd9c8'])}
        <g id="${u}k0">${R(0, 3, 16, 20, 4, '#f2fffb', cam)}<path d="M3.2 20.4H15M5.3 16.5H12M3.2 12.6H15M5.3 8.7H12" fill="none" stroke-width="4.2" stroke-linecap="round" stroke-dasharray=".1 4.7"/>${S('M2.8 7V17', '#fff', 1.5)}${R(1.5, 0, 13, 4.4, 1.6, '#e8437f', 'stroke="none"')}</g>
        <g id="${u}k1">${C(8, 13.5, 9.5, '#f2fffb', cam)}<path d="M5 20.6H12M1.9 16.8H15M4 13H13M1.9 9.2H15" fill="none" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 4.3"/>${S('M1.2 13Q1.5 9.5 4 7.5', '#fff', 1.5)}<path d="M4 2h8q1.5 2 0 4h-8q-1.5 -2 0 -4ZM6 1.5a2 2 0 0 1 4 0Z" fill="#ffcf3d" stroke="none"/></g></defs>` +
        R(0, 0, 120, 120, 0, `url(#${u}dg)`) + P('M0 100H120V120H0Z', '#e8437f') + S('M0 105H120', '#ffb3cd', 1.4) +
        raf(0, 7.5, '#2f8f80', 'opacity=".25"') + raf(0, 4.5, '#c98a5a') + raf(0, 1.5, '#efc193') +
        kav(37, 0, ['#ff5f98', '#7a5cf0', '#ffb31f', '#2fa0f2', '#e3323f', '#ff8a2a']) + kav(71, 1, ['#ffb31f', '#e3323f', '#2fa0f2', '#ff5f98', '#35b36a', '#7a5cf0']) +
        P(each(8, i => dilim(i, 21)), '#0d4a40', 'opacity=".18"') + each(8, i => P(dilim(i, 17), i % 2 ? '#fffaf2' : '#f0427f')) + S('M0 15.5H120', '#8e0f45', 1.2, 'opacity=".28"');
    },
  },
  outfit: {
    'candynerd-onluk': (u, base) => base('#fffaf4', S(each(13, i => `M${8 + i * 8} 88V126`), '#3fb9c8', 3.6) +
      P('M36 92L44 90L48 104H40Z', '#e8437f') + P('M84 92L76 90L72 104H80Z', '#e8437f') +
      P('M38 101Q60 106 82 101L90 126H30Z', '#ff6fa3') + S('M38 103.5Q60 108.5 82 103.5', '#fff', 3.6, 'stroke-dasharray=".1 4.1"') + S('M38 101Q60 106 82 101', '#fff', 3)) +
      twin(P('M48 89Q52 94.5 60 97.5L53.5 102.2Q45.5 99.5 42 93.5Q44 90.5 48 89Z', '#fff', 'stroke="#a9d6dc" stroke-width="1.1" stroke-linejoin="round"')) + C(60, 97.8, 1.7, '#ffcf3d', 'stroke="#c77a00" stroke-width=".8"') +
      P(heart(48.5, 112.5, 3.8), '#fff') +
      S('M73 104V114', '#fffaf2', 2.4) + C(73, 101.5, 5.8, '#ffd84f', 'stroke="#c77a00" stroke-width="1.2"') + S(sarmal(73, 101.5, 2.8, 3), '#f0427f', 1.7) +
      P('M64 110H82L80.5 119.5Q73 122.5 65.5 119.5Z', '#e8437f', 'stroke="#b3174f" stroke-width="1"') + S('M65.5 112.5H80.5', '#ffc3d9', 1, 'stroke-dasharray="1.8 1.6"'),
  },
  hat: {
    'candynerd-kek': Object.assign(u => {
      const n = 11, alt = t => 46 - 22 * t * (1 - t), ust = t => f1(24 + 72 * t), ax = t => 29.5 + 61 * t, k = 'stroke="#c2487e" stroke-width="1.3" stroke-linejoin="round"';
      const uc = (t, e = 0) => `${f1(ax(t))} ${f1(alt(t) + e)}`;
      return `<defs>${grad(u + 'kk', ['#ffc6dc', '#ff8fb8'])}</defs><g transform="translate(0 .8)">` +
        P('M24 28H96L90.5 46' + each(n, i => `Q${uc(1 - (i + .5) / n, 1.6)} ${uc(1 - (i + 1) / n)}`) + 'Z', '#ffd95c', 'stroke="#b8791a" stroke-width="1.3" stroke-linejoin="round"') +
        P(each(n, i => `M${ust((i + .5) / n)} 28H${ust((i + 1) / n)}L${uc((i + 1) / n)}L${uc((i + .5) / n, .7)}Z`), '#f0a52a') + P('M24.5 30H95.5L95 33Q60 37 25 33Z', '#a8590c', 'opacity=".28"') +
        P('M24 30C16 26 20 18 31 19H89C100 18 104 26 96 30q-6 7 -12 1.5q-6 7 -12 1q-6 7 -12 .5q-6 6 -12 -.5q-6 6 -12 -1q-6 5 -12 -1.5Z', `url(#${u}kk)`, k) +
        P('M35 23C28 19 32 11.5 41 12L80 10C90 10 92 18 85 22Q60 28 35 23Z', `url(#${u}kk)`, k) +
        P('M46 14.5C41 11 45 5.5 52 6L69 5C77 5 78 11 73 14Q59 18 46 14.5Z', `url(#${u}kk)`, k) +
        S('M27 23.6Q28.6 21.7 32.6 21.7M37.6 16.2Q39.4 14.3 43.6 14.4M49 9Q51 8 54 8.2', '#fff', 1.8, 'opacity=".85"') +
        S('M42 27l2.2 1.2M66 19l2 -1.4M80 14.5l1.5 1.8', '#fff6a8', 2) + S('M55 28.5l2.4 -.8M46 18.5l1.2 1.8M88 24l2 1', '#1fa6b8', 2) + S('M69 27l1.6 1.6M57 19.5l2.3 .4M31 27l1.8 -1.2', '#7a4fe0', 2) + S('M79 26l2.2 -1M73.5 20.5l1.8 1M65 11.5l2 .8', '#fff', 2) +
        S('M61.5 2Q64 -.2 68.5 1.2', '#4f8a2a', 1.6) + C(60, 5, 4.7, '#e3263c', 'stroke="#97111f" stroke-width="1.1"') + C(58.3, 3.5, 1.4, '#fff', 'opacity=".9"') + '</g>';
    }, { sac: 36 }),
  },
  glasses: {
    'candynerd-lolipop': u => S('M31 53L39 55M89 53L81 55', '#c9a7b4', 3.8) + S('M31 53L39 55M89 53L81 55', '#fffaf2', 2.4) +
      twin(C(48, 57, 10.2, '#ff5f98', 'fill-opacity=".82"') + S(sarmal(48, 57, 4.4, 4), '#fff', 2.3, 'opacity=".92"') + C(48, 57, 10.2, 'none', 'stroke="#c81e5f" stroke-width="1.8"') + S('M41 54.5Q42 51 45 49.8', '#fff', 1.6)) +
      S('M55 50.5Q60 45.5 65 50.5', '#a81e3a', 4.6) + S('M55 50.5Q60 45.5 65 50.5', '#fff', 3.2) + S('M56.5 48.2l1.2 2M59.6 46.7l.8 2.4M62.6 47.1l.4 2.3', '#e3263c', 1.5),
  },
  frame: {
    'candynerd-bonbon': u => {
      const renk = ['#ff5f98', '#ffcf3d', '#2fc4b0', '#7a5cf0', '#ff8a2a', '#3f9bf0'];
      const don = (id, a, c) => `<use href="#${u}${id}" fill="${c}" transform="rotate(${f1(a)} 60 60)"/>`;
      return `<defs><g id="${u}bb"><circle cx="60" cy="4.1" r="3.7"/>${E(58.9, 2.8, 1.3, .9, '#fff', 'opacity=".85"')}</g>
        <g id="${u}bk" transform="rotate(-10.5 60 60) translate(60 5.6)"><path d="M10 .2Q1.5 1.5 -1.5 -5.4Q-4.5 -4.5 -5.5 -5.5Q-3.5 0 -5.5 5.5Q-4.5 4.5 -1.5 5.4Q1.5 -1 10 .2Z"/>${S('M4 0L-3.5 -2.6M4 0L-3.5 2.6', '#4a0c2c', .8, 'opacity=".35"')}</g>
        <g id="${u}ba"><use href="#${u}bk"/><use href="#${u}bk" transform="matrix(-1 0 0 1 120 0)"/><ellipse cx="60" cy="6" rx="8.2" ry="5.4"/>${S('M56 1.8Q59 6 56 10.2M62 1Q65 6 62 10.9', '#fff', 1.9, 'opacity=".8"')}${S('M53.8 4.4Q54.8 2.8 57 2.2', '#fff', 1.3)}</g></defs>` +
        ring('#8e1f55', 7.8, 56.3) + ring('#ffd3e2', 1.1, 52.2) +
        each(6, i => each(4, k => don('bb', i * 60 - 12.6 + k * 8.4, renk[(i + k * 2 + 1) % 6])) + don('ba', i * 60 + 30, renk[i]));
    },
  },
});
