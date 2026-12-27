// RunNerd'in şarkıları: her mekânın kendi parçası var. Hepsi bu oyun için yazıldı; notayı muzik.js çalar.
// Ezgi dizinin basamaklarıyla yazılır: 0-9 ve a-g yukarı, z y x w v aşağı (0 = kök), '-' uzat, '.' sus. Her sözcük bir ölçü.
// Akor: kökten kaç yarım ses yukarıda + türü (boş büyük, m küçük, 7, M büyük yedili, n küçük yedili)
// bas: r kök, f beşli, o sekizli, t üçlü, l bir alttaki beşli   vur: K davul, S trampet, C el, H zil, O açık zil, T tef, Z çıngırak, B: darbuka (D düm, T tek, k ke)
const MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], MAJ = [0, 2, 4, 5, 7, 9, 11], MIX = [0, 2, 4, 5, 7, 9, 10], HIC = [0, 1, 4, 5, 7, 8, 10];
export const SARKI = {
  mahalle: { kok: 62, dizi: MIN, bpm: 126, n: 16, salla: .08, l1: ['klarnet', 0], l2: ['trompet', 0], eslik: ['akordeon', '..x...x...x...x.'], bas: ['tuba', 'r...f...r...f.o.'], pluk: 'saz',
    A: ['0m 0m 5m 7 0m 8 5m 7', '4.45432. 2.23210. 3.34565. 4---4.4. 4.45678- 7.7654-. 3.32345. 4.z.1.4.'], B: ['10 10 3 3 5m 5m 7 7', '6-6-7876 6---8--- 9-987-6- 4---9--- 9.9a987. 7.78765. 4.5.4.3. 4---4.44'],
    vur: { K: 'x.......x.......', S: '....x.......x...', T: '..x...x...x...x.' }, ek: [[.2, 'B', 'D..kT.k.D.kkT.k.'], [.45, 'H', 'xoxoxoxoxoxoxoxo'], [.7, 'K', '....x.......x...']] },
  cadde: { kok: 57, dizi: DOR, bpm: 112, n: 18, l1: ['saz', 0], l2: ['sinth', 12], eslik: ['gitar', 'x...x...x...x.x...'], bas: ['elk', 'r.r.f.r.o.r.f.r.f.'], pluk: 'saz',
    A: ['0m 0m 10 0m 5 5 7m 0m', '4-4-5-432 3-4-3-2-. 3-3-4-321 2-1-0-0-. 7-7-8-765 6-5-4-3-. 4-5-4-321 0-z-0-0-.'], B: ['3 3 10 10 5 5 7m 0m', '9-9-a-987 6---4---. 8-8-9-876 8---6---. 7-7-8-765 5-6-7---. 8-7-6-545 4-2-0---.'],
    vur: { K: 'x.......x.....x...', S: '....x.......x...o.', H: 'x.o.x.o.x.o.x.o.o.' }, ek: [[.15, 'B', 'D.k.T.k.D.T.k.T.kk'], [.5, 'T', '..x...x...x...x.x.'], [.7, 'C', '....x.......x.....']] },
  sahil: { kok: 60, dizi: MAJ, bpm: 112, n: 16, salla: .1, l1: ['marimba', 12], l2: ['ney', 12], eslik: ['piyano', 'x..x..x...x.x...'], bas: ['elk', 'r..r..f.r..r..f.'], pluk: 'gitar',
    A: ['0M 9n 5M 7 0M 9n 5M 7', '2-4-.5-4 2---.012 3-5-.4-3 1---.234 4-7-.6-7 5---.456 7-5-.3-5 4---4-z-'], B: ['5M 7 4n 9n 5M 7 0 0', '7-7.7-89 8---.7-6 6-6.6-78 7---.6-5 5-5.5-67 6---8--- 9-8-7-8- 7-------'],
    vur: { K: 'x.....x.x.......', C: '....x.......x...', Z: 'xoxoxoxoxoxoxoxo' }, ek: [[.25, 'T', '..x..x..x..x..x.'], [.5, 'H', '..x...x...x...x.'], [.7, 'K', '....x.......x...']] },
  gececarsi: { kok: 62, dizi: HIC, bpm: 122, n: 16, pompa: .5, l1: ['zurna', 0], l2: ['kemence', 0], eslik: ['pad', 'x...............'], bas: ['sint', '..r...r...r...r.'], pluk: 'saz',
    A: ['0 0 1 0 5m 10m 1 0', '4---4-5-4-3-2--- 2-3-2-1-0------- 3---3-4-3-2-1--- 2-1-2-3-4------- 5---5-6-5-4-3--- 3-4-3-4-6---5-4- 5-4-3-4-3-2-1--- 0---2-0-0-------'], B: ['5m 5m 0 0 10m 1 0 0', '7-7-7---5-6-7--- 8---7-6-5---3--- 7-7-7---4-5-6--- 7---6-5-4---2--- 6-6-6-5-6-7-8--- 8-7-6-5-5-4-3--- 4-3-2-3-4-3-2-1- 0-------0-0-0---'],
    vur: { K: 'x...x...x...x...', C: '....x.......x...', O: '..x...x...x...x.' }, ek: [[.1, 'B', 'D.kkT.kkD.D.T.kk'], [.45, 'H', 'xoxoxoxoxoxoxoxo'], [.7, 'T', 'x.xxx.xxx.xxx.xx']] },
  kopru: { kok: 57, dizi: MAJ, bpm: 126, n: 16, pompa: .4, l1: ['sinth', 12], l2: ['super', 12], eslik: ['pad', 'x...............'], bas: ['sint', 'r.r.r.r.r.r.r.o.'], pluk: 'pizz',
    A: ['9m 5 0 7 9m 5 0 7', '5-5.5-4- 5---3--- 4-4.4-2- 1---4--- 5-5.5-67 7---5--- 9-8-7-4- 8---6---'], B: ['5 7 9m 0 5 7 0 0', 'a-a.a-9a b---8--- 9-9.9-89 7---4--- 5-7-a-9- 8---b--- 9-b---9- 7-------'],
    vur: { K: 'x...x...x...x...', S: '....x.......x...', H: '..x...x...x...x.' }, ek: [[.25, 'Z', 'xoxoxoxoxoxoxoxo'], [.45, 'O', '..x...x...x...x.'], [.65, 'C', '....x.......x.x.']] },
  yayla: { kok: 69, dizi: MIN, bpm: 152, n: 14, l1: ['kemence', 0], l2: ['tulum', 0], eslik: ['saz', 'x...x...x.x...'], bas: ['elk', 'r...r...r.f...'], pluk: 'saz',
    A: ['0m 0m 10 0m 0m 0m 10 0m', '4434321 2-1-0-- 3323210 1-z-0-- 7767654 5-4-4-- 4434321 2-1-0--'], B: ['10 10 0m 0m 8 10 0m 0m', '6.6.678 8-7-6-- 7.7.789 9-8-7-- 9.9.987 8-7-6-- 7-6-4-2 0--0-0-'],
    vur: { B: 'D...T...D.k.T.', K: 'x.......x.....', T: '..x...x...x.x.' }, ek: [[.2, 'H', 'x.o.x.o.x.o.o.'], [.4, 'S', '....x.......x.'], [.65, 'K', '....x.......x.']] },
  kapadokya: { kok: 67, dizi: MIN, bpm: 108, n: 16, l1: ['ney', 0], l2: ['kemence', 0], eslik: ['pad', 'x...............'], bas: ['elk', 'r.....r...f.....'], pluk: 'saz', arp: .1,
    A: ['0m 8 5m 7 0m 10 8 7', '4-----54 2-----34 5-----43 1---4--- 4-----67 8-----76 7---5--- 4---1---'], B: ['8 10 0m 0m 5m 7 0m 0m', '9-9-8-7- 8---6--- 7-7-8-9- b---9--- a-a-9-8- 8---6--- 7---4--- 7-------'],
    vur: { K: 'x.....x...x.....', M: '......x.x....x.x', B: 'D.k.T.kkD.k.T.k.' }, ek: [[.2, 'Z', 'xoxoxoxoxoxoxoxo'], [.4, 'S', '....x.......x...'], [.65, 'T', '..x...x...x...x.']] },
  lunapark: { kok: 60, dizi: MAJ, bpm: 138, n: 16, l1: ['org', 12], l2: ['klarnet', 12], eslik: ['akordeon', '....x.......x...'], bas: ['tuba', 'r.......f.......'], pluk: 'marimba',
    A: ['0 0 77 77 77 77 0 0', '4.4.5434 7.4.2.4. 3.3.4323 6.4.1.4. 3.3.4323 8.6.4.3. 2.4.7.6. 7.7.7...'], B: ['5 5 0 0 27 27 7 77', '5.5.7.5. a-9-8-7- 4.4.7.4. 9-8-7-4- 5.5.8.5. 7-6-5-4- 4.6.8.6. 4-4-4-4-'],
    vur: { K: 'x.......x.......', S: '....x.......x...', Z: 'x.o.x.o.x.o.x.o.' }, ek: [[.2, 'T', '..x...x...x...x.'], [.45, 'O', '....x.......x...'], [.65, 'S', '..o...o...o...oo']] },
  gunbatimi: { kok: 57, dizi: MIN, bpm: 104, n: 16, pompa: .45, l1: ['sinth', 12], l2: ['super', 12], eslik: ['pad', 'x...............'], bas: ['sint', 'rrrrrrrrrrrrrrrr'], pluk: 'cip', arp: .05,
    A: ['0m 8 3 10 0m 8 3 10', '4---..34 5---4-2- 4---..34 3---1--- 4---..67 9---8-7- 6---4--- 8---6---'], B: ['8 10 0m 3 8 10 0m 0m', '9--8--7- 8--7--6- 7--8--9- b---9--- c--b--9- b--a--8- 9-8-7--- 7-------'],
    vur: { K: 'x...x...x...x...', G: '....x.......x...', H: 'x.o.x.o.x.o.x.o.' }, ek: [[.3, 'O', '..x...x...x...x.'], [.55, 'Z', 'xoxoxoxoxoxoxoxo'], [.75, 'M', '..........x.x.xx']] },
  kaset: { kok: 52, dizi: MIN, bpm: 118, n: 16, pompa: .4, l1: ['super', 12], l2: ['can', 12], eslik: ['super', 'x..x..x...x..x..'], bas: ['sint', 'r.ro.rr.r.ro.rr.'], pluk: 'cip', arp: .2,
    A: ['0m 10 8 8 5m 0m 8 7', '7-4-7-8- 8---6--- 9-7-5-7- 9-----87 a-9-8-7- 9---7--- 5-7-9-7- 8---8-8-'], B: ['8M 8M 10 10 0m 0m 7 7', '9---b-9- 7------- 8---a-8- 6------- 7-8-9-b- b---9--- a-9-8-6- 4-------'],
    vur: { K: 'x...x...x...x...', G: '....x.......x...', H: 'xoxoxoxoxoxoxoxo' }, ek: [[.25, 'O', '..x...x...x...x.'], [.5, 'C', '....x..x....x...'], [.7, 'M', '..........x.xxxx']] },
  yagmur: { kok: 65, dizi: MIN, bpm: 126, n: 16, pompa: .55, l1: ['cip', 0], l2: ['super', 0], eslik: ['pad', 'x...............'], bas: ['sint', 'r..r..r.r..r..o.'], pluk: 'cip', arp: .3,
    A: ['0m 0m 8 10 0m 0m 8 10', '0.0.2.3.4.4.3.2. 0...0.z.0------- 0.0.2.3.5.5.4.2. 3...3.2.1------- 4.4.4.2.7.7.6.4. 4...2.3.4------- 5.5.4.2.5.5.6.7. 6...3...6---6---'], B: ['8 10 0m 0m 8 10 5m 7', '9-----7---5----- 8-----6---3----- 9-----7---4----- 4-4-6-7--------- 9-----7---9-a--- a-----8---6----- a-9-7-5-a-9-7-5- b-------8-------'],
    vur: { K: 'x...x...x...x...', C: '....x.......x...', H: '..x...x...x...x.' }, ek: [[.2, 'Z', 'xoxoxoxoxoxoxoxo'], [.45, 'O', '..x...x...x...x.'], [.7, 'S', '.......o..o....o']] },
  santral: { kok: 60, dizi: MIN, bpm: 136, n: 16, pompa: .3, l1: ['super', 0], l2: ['sinth', 12], eslik: ['pad', 'x...............'], bas: ['sint', 'r-----r---r-o---'], pluk: 'can', arp: .15,
    A: ['0m 0m 3 10 5m 5m 8 7', '7---7-6-4---2--- 4-------2-3-4--- 9---9-8-6---4--- 8-------6-7-8--- 9---7-5-9---7-5- a-------9-8-7--- 9---7---5---4--- 6---8---b-------'], B: ['8 10 0m 0m 8 10 3 3', '9-9---9-9---a-9- 8-8---8-8---9-8- 7-7---7-7---8-9- b-------9------- c-c---c-c---b-9- a-a---a-a---9-8- 9---b---9---8--- 6---------------'],
    vur: { K: 'x.........x.....', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, ek: [[.15, 'S', '.......o.o.....o'], [.4, 'Z', 'xoxoxoxoxoxoxoxo'], [.65, 'K', '......x.......x.']] },
  yilbasi: { kok: 67, dizi: MAJ, bpm: 128, n: 16, salla: .14, l1: ['can', 0], l2: ['trompet', 0], eslik: ['piyano', '..x...x...x...x.'], bas: ['tuba', 'r...f...r...f...'], pluk: 'pizz',
    A: ['0 9m 2n 7 0 0 5 7', '4.7.6.7. 5.7.6.5. 3.5.4.5. 4---1--- 4.7.8.9. 7---4--- 5.5.7.5. 8---6---'], B: ['5M 7 0 9m 2n 7 0 0', 'a-a-9-7- 8---6--- 9-9-8-7- 5---7--- 8-8-9-a- b-a-8-6- 7-9-b-9- 7---7---'],
    vur: { K: 'x.......x.......', S: '....o.......o...', Z: 'x.xxx.xxx.xxx.xx' }, ek: [[.2, 'T', '....x.......x...'], [.45, 'H', '..x...x...x...x.'], [.65, 'K', '....x.......x...']] },
  karkoyu: { kok: 65, dizi: MAJ, bpm: 116, n: 16, l1: ['pizz', 12], l2: ['can', 0], eslik: ['pizz', 'x...x...x...x...'], bas: ['tuba', 'r.....f.r.....f.'], pluk: 'can', arp: .3,
    A: ['0 4m 5 0 5 0 2m 7', '4-4.4-5-4-2-0--- 2-2.2-4-2------- 3-3.3-4-5-3-0--- 0-2-4-7-4------- 5-5.5-7-5-3-5--- 4-4.4-7-4-2-4--- 3-3.3-5-3-1-3--- 4---6---8-------'], B: ['9m 4m 5 0 2m 2m 7 77', '9---7---5---7--- 9---6---4---6--- a---7---5---7--- 9-------7-8-9--- a---8---5---8--- a-9-8-7-5------- 6-7-8-9-8---6--- 4-------4-4-4---'],
    vur: { K: 'x.......x.......', Z: 'x.o.x.o.x.o.x.o.', C: '....x.......x...' }, ek: [[.2, 'T', '..x...x...x...x.'], [.45, 'S', '....x.......x.oo'], [.65, 'H', 'xoxoxoxoxoxoxoxo']] },
  bahar: { kok: 62, dizi: MAJ, bpm: 118, n: 16, salla: .06, l1: ['ney', 12], l2: ['gitar', 12], eslik: ['gitar', 'x..x..x.x..x..x.'], bas: ['elk', 'r.....r.f.....f.'], pluk: 'marimba',
    A: ['0 5 0 7 9m 5 2m 7', '2.23432. 3---5--- 4.45424. 1---4--- 7.76543. 5---3--- 1.12345. 6---4---'], B: ['5M 7 4m 9m 5M 7 0 0', '7-5-7-9- 8---6--- 6-4-6-8- 7---5--- 5-7-9-a- 8-9-8-6- 7---9--- 7-------'],
    vur: { K: 'x.....x.x.......', C: '....x.......x...', Z: 'xoxoxoxoxoxoxoxo' }, ek: [[.25, 'T', '..x...x...x...x.'], [.5, 'S', '....x.......x...'], [.7, 'H', 'xoxoxoxoxoxoxoxo']] },
  hidirellez: { kok: 67, dizi: MIX, bpm: 128, n: 16, l1: ['akordeon', 0], l2: ['klarnet', 0], eslik: ['gitar', '..x..x..x..x..x.'], bas: ['tuba', 'r.....f.....o...'], pluk: 'saz',
    A: ['0 0 10 0 0 5 10 0', '4--2--4- 7--6--4- 3--1--3- 4------- 7-789-87 a--9--7- 6--5--3- 4--2--0-'], B: ['5 5 0 0 10 10 77 77', '7-7-a-9- 8--7--5- 9-9-8-7- 4---7--- 8-8-a-8- 8--6--3- 8-9-a-9- 8---4---'],
    vur: { K: 'x.....x.....x...', B: 'D..kk.D..kT.T.k.', C: '....x.......x...' }, ek: [[.2, 'T', '..x..x..x..x..x.'], [.45, 'H', 'xoxoxoxoxoxoxoxo'], [.7, 'S', '....x.......x.oo']] },
};
/** Temanın mekânlarının şarkıları, sırayla */
export const LISTE = { istanbul: ['mahalle', 'cadde', 'sahil', 'gececarsi', 'kopru', 'yayla', 'kapadokya', 'lunapark'], yilbasi: ['karkoyu', 'yilbasi'], retro: ['gunbatimi', 'kaset'], neon: ['yagmur', 'santral'], bahar: ['bahar', 'hidirellez'] };
const HARF = 'vwxyz0123456789abcdefg', TUR = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], M: [0, 4, 7, 11], n: [0, 3, 7, 10] }, hazir = new Map();
/** Notayı açar: { olcu: [{ akor: [yarım sesler], kok, nota: [[adım, yarım ses, uzunluk]] }] } */
export function ac(ad) {
  if (hazir.has(ad)) return hazir.get(ad); const s = SARKI[ad], bol = k => { const [ak, ez] = s[k]; const A = ak.split(' '), E = ez.split(' '); return A.map((a, i) => { const [, kk, tur] = /^(\d+?)(m|7|M|n)?$/.exec(/^(\d+)7$/.test(a) && a.length > 1 ? a : a), kok = +kk, akor = TUR[tur || ''].map(x => x + kok), sinif = new Set(akor.map(x => x % 12)), e = E[i], kat = s.n / e.length, nota = []; for (let j = 0; j < e.length; j++) { const d = HARF.indexOf(e[j]); if (d < 0) continue; let u = 1; while (e[j + u] === '-') u++; const b = d - 5, o = Math.floor(b / 7), q = ((b % 7) + 7) % 7; let ys = s.dizi[q]; /* çeken akorda yedinci basamak yarım ses tizleşir */ if (q === 6 && ys === 10 && sinif.has(11) && !sinif.has(10)) ys = 11; nota.push([j * kat, o * 12 + ys, u * kat]); } return { kok, akor, nota }; }); };
  const r = { ...s, ad, A: bol('A'), B: bol('B') }; hazir.set(ad, r); return r;
}
