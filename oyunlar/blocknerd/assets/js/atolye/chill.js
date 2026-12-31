// Toprak: ocak başında dokuma odası. Örgü yünden küpler, boydan boya kilim, uyuyan kedi, ince belli çay.
import { M, PI, sin, cos, B, zar, E, sisman, gel, mod, MAT, METAL, PARLAK, AHSX, AHSY, AHSZ, KAGIT, KUMAS, YUN, ISIL, SEFC, LAKE, OZ, OZ1, OZ2, OZ3, OZ4 } from '../kurucu.js?v=22'; import { RENK } from '../dunya-ad.js?v=22';
const R = RENK.chill;
export default {
  isik: { gun: [.58, 1, .36], gunR: [1.95, 1.42, .92], gokR: [.34, .27, .25], yerR: [.26, .15, .10], sis: [.20, .085, .045], sisK: [14, 12], gece: .35, isima: .95, esik: 1.15, parla: .18, ton: [1.03, 1, .95], koyu: [.62, .42, .36] },
  hava: { n: 60, h1: [.08, .15, .6, .4], h2: [.045, 0, .3, .4], r1: '#ffd79a', r2: '#ffefcf', sek: 0, top: true, guc: .5 },
  kam: { e: [.42, .54], d: [33, 68], don: .02, sal: .30 },
  kir: [18, 0, null, .50, 4], yag: [18, 0, ['#c9432b', '#e08a2c', '#f0c455', '#4f8f6a', '#3f6fa8', '#f4e7cf']], koy: [3, '#f4e7cf', .30, .35, .3],
  giyim: ['#d0683f', '#efa35c'],
  /** Ponponlu örgü bere */
  sapka(o) { o.renk('#2f7f78', OZ2).iken(M.olc(1.12, 1, .92), q => { q.torna([[.300, .02], [.302, .10], [.27, .22], [.18, .31], [.001, .35]], 28); }); o.renk('#f6ead2', OZ2).iken(M.olc(1.12, 1, .92), q => q.torna([[.29, -.05], [.33, -.03], [.335, .03], [.30, .055]], 28)); o.renk('#f0b63a', YUN).top(0, .40, 0, .105, 14, 10); },
  glsl: {
    on: `vec3 ORG(vec2 w){vec2 g=w*vec2(1.,1.);float s=floor(g.x);vec2 f=vec2(fract(g.x)-.5,g.y);float k=abs(f.x);float y=fract(f.y-k*1.15);float il=1.-pow(abs(y-.5)*2.,2.2);float ke=1.-smoothstep(.36,.5,k)*.9;float or_=1.-.55*smoothstep(.09,.0,k);float te=.86+.14*sin((y*2.+k*3.)*18.);return vec3(clamp(il,0.,1.)*ke*or_*te,(y-.5)*1.4,sign(f.x)*(k-.22)*2.6);}
vec3 KIL(vec2 s,float t){float y=mod(s.y+40.,8.);float x=s.x;float b=floor(x*7.)/7.;vec3 kr=vec3(.50,.045,.028),la=vec3(.028,.055,.13),kb=vec3(.74,.60,.38),tu=vec3(.62,.21,.035),ye=vec3(.07,.17,.10);vec3 c=kr;float dx=abs(mod(b,4.)-2.);
if(y<3.6){float d=abs(y-1.8);float q=dx+floor(d*7.)/7.;c=q<.45?kb:q<.80?kr:q<1.15?la:q<1.55?kb:q<2.1?tu:kr;if(q>2.5){float r=length(vec2(mod(b+2.,4.)-2.,floor(d*7.)/7.-1.45));}}
else if(y<4.1)c=la;else if(y<4.35)c=kb;else if(y<6.9){float d=floor((y-4.35)*7.)/7.;float z=abs(mod(b,2.)-1.);c=d<z*2.2?ye:la;if(abs(d-z*2.2)<.18)c=kb;float e2=abs(mod(b+1.,2.)-1.);if(d>1.2&&e2*1.2+abs(d-1.9)<.35)c=tu;}else if(y<7.2)c=kb;else c=la;return c;}`,
    perde: `vec3 perde(vec3 p){float t=uZaman;float f=.92+.05*sin(t*7.3)+.04*sin(t*11.7+1.)+.03*sin(t*3.1);vec2 w=p.xz-uGun.xz/uGun.y*p.y;return vec3(1.,.96,.9)*f*mix(.42,1.,smoothstep(14.,3.,length(w-vec2(3.,2.))));}`,
    // 50 örgü küp, 51 keçe göz, 52 örgü kumaş, 53 kilim dokuma, 54 kedi tüyü
    blok: `if(m==50||m==52){R*=vC.rgb;vec2 w=m==52?vec2(vU.x*34.,p.y*30.):ust?vec2(q.x,q.y)*7.6:A0.x>A0.z?vec2(p.z*7.6,p.y*8.6):vec2(p.x*7.6,p.y*8.6);float hav=gr(w*7.+h0*20.),gen=.88+.22*gr(w*.5+h0*9.);vec3 k=ORG(w);vec3 C=R;if(m==50){vec2 s=q/.86+.5;float T=0.;if(p.y>.34){vec2 g=(floor(vec2(w.x,w.y-abs(fract(w.x)-.5)*1.15))+.5)/7.6;T=step(.5,simge(vec2(g.x,g.y+.03)/.90+.5,vE.y).a)*step(max(abs(g.x),abs(g.y)),.42);}bool ak=dot(R,vec3(.3,.6,.1))>.42;C=mix(R,ak?vec3(.42,.07,.03):vec3(.90,.80,.62),T);}
a=C*(.28+.95*k.x)*gen*(.86+.28*hav);vec3 tx=ust?vec3(k.z,0.,k.y):A0.x>A0.z?vec3(0.,k.y,k.z):vec3(k.z,k.y,0.);n=normalize(n+tx*.42);sar=.35;e=C*pow(1.-nv,2.)*.26*(.6+.6*hav);}
else if(m==51){float f=fb(vP.xz*9.);a=R*(.78+.40*f)*(.90+.18*gr(vP.xz*60.));float c=max(abs(q.x),abs(q.y));a*=1.-.45*smoothstep(.36,.47,c);float d=abs(fract((q.x+q.y)*9.)-.5);a=mix(a,vec3(.66,.52,.34),step(c,.425)*step(.405,c)*step(.22,d));a+=R*vE.x*1.2;sar=.3;}
else if(m==53){a=KIL(vU*vec2(1.,1.),0.);float iy=.80+.30*abs(sin(vU.y*44.))*(.7+.3*sin(vU.x*88.));a*=iy;sar=.25;}
else{a*=R;float f=gr(p.xz*vec2(60.,14.)+p.y*20.);a*=.72+.5*f;e=a*pow(1.-nv,2.5)*.5;sar=.35;}`,
    zemin: `void zemin(vec2 s,float kt,vec3 v,inout vec3 al,inout vec3 n,inout vec3 e,inout float sp,inout float ruf,inout float f0){vec2 w=vec2(s.x,s.y+2.4);al=KIL(w,0.);float a=sin(s.y*46.),b=sin(s.x*30.+step(0.,a)*3.14);al*=(.70+.30*abs(a))*(.88+.12*b)*(.82+.36*fb(s*.8));al*=.78;n=normalize(vec3(b*.10,1.,a*.22));sp=0.;}`,
  },
  simge(k, i) { // kilim motifleri, ilmek ilmek
    const kare = l => l.forEach((r, y) => [...r].forEach((c, x) => c === '#' && k.fillRect(-84 + x * 24, -84 + y * 24, 24.5, 24.5)));
    kare([['...#...', '..###..', '.##.##.', '##...##', '.##.##.', '..###..', '...#...'], ['#.....#', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '#.....#'], ['.......', '.#...#.', '###.###', '.#####.', '..###..', '...#...', '.......'], ['...#...', '..###..', '.#.#.#.', '..###..', '.#.#.#.', '...#...', '...#...'], ['#......', '##..#..', '###.##.', '#######', '.##.###', '..#..##', '......#'], ['##...##', '#.....#', '..###..', '..###..', '..###..', '#.....#', '##...##'], ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...']][i] || []);
  },
  blok: o => sisman(o.renk(B, OZ), .478, .315, 6.4),
  kirik: o => o.renk(B, OZ).top(0, .22, 0, .30, 12, 9),
  goz: o => o.renk(B, OZ1).iken(M.tasi(0, -.012, 0), q => q.kutu(.474, .03, .474, .03, 2)),
  tahta: {
    taban: ['#5b3a22', AHSX], hucre: '#4a3a34',
    kenar(o, u, y, s) { o.renk('#a8683a', AHSX).k(0, .13, 0, u + (y ? 0 : 1.3), .34, .36, .12, 3); if (!y) { for (const x of [-1, 1]) o.renk('#7c4722', AHSX).yat(x * (u / 2 + .62), .13, 0, .24, .16, 'x', 14); const r = [0, 2, 3, 4, 1, 5]; for (let i = 0; i < 6; i++) { const w = u / 6 - .08; o.renk(R[r[i]], KUMAS).iken(M.zincir(M.tasi(-u / 2 + u / 6 * (i + .5), .13, 0), M.dz(-PI / 2), M.tasi(0, -w / 2, 0)), q => { const l = []; const n = 13; for (let j = 0; j <= n * 2; j++) l.push([.222 + (j % 2 ? .035 : 0), w * j / n / 2]); q.torna(l, 14); }); } } },
    kose(o, x, z) { o.renk('#7c4722', AHSY).k(0, .16, 0, .46, .48, .46, .08, 2); o.renk('#e2ab68', AHSY).top(0, .42, 0, .13, 12, 8, .7); },
  },
  dekor: {
    /** Yün yumağı: rengi örnekten */
    yumak(o) { o.renk(B, KUMAS).top(0, .95, 0, .90, 18, 12); const r = zar(3); for (let k = 0; k < 9; k++) { const d = M.zincir(M.tasi(0, .95, 0), M.dy(r() * 6), M.dx(r() * 6), M.dz(r() * 6)); o.iken(d, q => { for (let j = -2; j <= 2; j++) { const h = j * .13; q.iken(M.tasi(0, 0, h), w => w.halka(Math.sqrt(.93 ** 2 - h * h), .062, 26, 5)); } }); } },
    kuyruk(o) { o.renk(B, KUMAS).boru([[0, .08, 0], [1.2, .06, .5], [2.0, .06, -.2], [2.9, .06, .3], [3.8, .06, 0], [4.3, .06, .6]], .055, 6); },
    /** Şişlerde yarım kalmış atkı */
    orgu(o) { o.renk('#e08a2c', OZ2).izgara(8, 26, (s, t) => { const x = (s - .5) * 2.2, z = t * 4.0; return [[x + sin(z * 1.1) * .2, .14 + sin(z * 2.) * .06 + sin(s * PI) * .05, z], [0, 1, 0], [s * .6, t], [...(Math.floor(t * 9) % 3 === 0 ? [.90, .80, .62] : Math.floor(t * 9) % 3 === 1 ? [.09, .27, .25] : [.62, .13, .05]), OZ2]]; }); for (const s of [-1, 1]) { o.renk('#d9a05c', AHSX).iken(M.zincir(M.tasi(0, .24, -.1 - s * .1), M.dy(s * .22), M.dz(s * .05)), q => { q.yat(0, 0, 0, .075, 5.4, 'x', 10); q.renk('#c9432b', PARLAK).top(s * 2.75, 0, 0, .17, 12, 8); }); } },
    /** İnce belli bardakta çay, tabağı ve şekeri */
    cay(o) { o.renk('#f4f0e6', PARLAK).torna([[.001, .02], [.8, .02], [1.25, .16], [1.3, .22], [1.2, .20], [.75, .09], [.001, .08]], 30); o.renk('#c9432b', PARLAK).torna([[1.19, .205], [1.27, .215]], 30); o.renk('#a8330c', LAKE).torna([[.001, .14], [.44, .14], [.50, .4], [.38, .95], [.50, 1.42], [.001, 1.42]], 24); for (const x of [0, .3]) o.renk('#ffffff', MAT).k(.80 + x * .1, .28 + x * .3, -.45 + x * .8, .28, .2, .2, .03, 1); o.renk('#d8dee2', METAL).iken(M.zincir(M.tasi(-.82, .26, .2), M.dy(1.1)), q => q.k(0, 0, 0, 1.5, .04, .08, .02, 1).top(.85, .02, 0, .16, 10, 6, .4)); },
    '~bardak'(o) { o.renk('#ffe2c4', SEFC).torna([[.46, .10], [.53, .4], [.41, .95], [.56, 1.55], [.62, 1.85]], 26); },
    /** Uyuyan tekir kedi */
    kedi(o) { const t = '#e0924a', k = '#a85a22'; o.renk(t, OZ4).iken(M.tasi(0, 0, 0), q => q.izgara(26, 18, (s, u) => { const a = .5 + s * 4.7, r = .62 - Math.abs(s - .42) * .30, g = u * 2 * PI, N = [cos(a) * cos(g), sin(g), sin(a) * cos(g)]; return [[cos(a) * 1.02 + N[0] * r, .56 + N[1] * r * .92, sin(a) * .82 + N[2] * r], N, [s, u], Math.floor(s * 17) % 3 === 0 && sin(g) > -.2 ? [.40, .12, .03, OZ4] : [.74, .30, .08, OZ4]]; })); o.top(cos(.5) * .98, .56, sin(.5) * .7, .56, 14, 10); const hx = 1.02, hz = .98; o.top(hx, .52, hz, .50, 16, 12, .86); for (const s of [-1, 1]) { o.renk(t, OZ4).iken(M.zincir(M.tasi(hx + s * .27, .86, hz - .04), M.dz(-s * .25)), q => q.torna([[.17, 0], [.09, .18], [.001, .30]], 8)); o.renk('#3a1c0c', MAT).boru([[hx + s * .10, .60, hz + .465], [hx + s * .18, .56, hz + .47], [hx + s * .27, .60, hz + .42]], .022, 5); } o.renk('#f6dcc0', OZ4).top(hx, .43, hz + .40, .17, 10, 8, .7); o.renk('#e2687a', PARLAK).top(hx, .52, hz + .53, .05, 8, 6); o.renk('#f6ead2', KUMAS); for (const s of [-1, 1]) for (const d of [-.05, .06]) o.boru([[hx + s * .14, .44, hz + .48], [hx + s * .62, .46 + d, hz + .44]], .009, 4); o.renk(k, OZ4).boru([[-.35, .22, -.95], [-1.15, .20, -.5], [-1.45, .20, .3], [-1.05, .22, 1.05], [-.25, .24, 1.38], [.42, .26, 1.4]], [.20, .20, .19, .18, .16, .10], 9); },
    minder(o) { o.renk('#2f5f7a', KUMAS).iken(M.olc(1, .20, .86), q => q.iken(M.tasi(0, 1.1, 0), w => w.kure(2.2, 26, 12))); o.renk('#f0c455', KUMAS).iken(M.zincir(M.tasi(0, .22, 0), M.dx(PI / 2), M.olc(1, .86, 1)), q => q.halka(2.2, .07, 36, 6)); },
    sepet(o) { for (let j = 0; j < 7; j++) o.renk(j % 2 ? '#c08a4e' : '#a06c38', KUMAS).iken(M.zincir(M.tasi(0, .14 + j * .24, 0), M.dx(PI / 2)), q => q.halka(1.2 + j * .05, .15, 32, 7)); o.renk('#7c4722', MAT).torna([[1.2, .1], [.001, .1]].reverse(), 20); o.renk('#a06c38', KUMAS).boru(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * PI; return [cos(a) * 1.5, 1.6 + sin(a) * 1.3, 0]; }), .11, 7); },
    makas(o) { o.renk('#cfd6dc', METAL); for (const s of [-1, 1]) o.iken(M.dy(s * .20), q => { q.k(1.1, .1 + s * .03, 0, 2.4, .05, .22, .02, 1); q.renk('#c9432b', LAKE).iken(M.zincir(M.tasi(-1.0, .12, -s * .28), M.dx(PI / 2)), w => w.halka(.38, .09, 20, 7)); q.renk('#cfd6dc', METAL).k(-.35, .1, -s * .1, .9, .06, .16, .02, 1); }); },
    /** Arkadaki tezgâh: çözgü ipleri, yarım kilim */
    tezgah(o) { o.renk('#7c4722', AHSY); for (const s of [-1, 1]) o.k(s * 5.1, 4.0, 0, .6, 8.0, .7, .1, 2); o.renk('#a8683a', AHSX).yat(0, 7.4, 0, .36, 10, 'x', 16).yat(0, .8, 0, .40, 10, 'x', 16); o.renk('#f0e2c4', KUMAS); for (let i = 0; i < 62; i++) o.k(-4.5 + i * .1475, 4.1, .02, .035, 6.2, .035); o.renk('#fff', OZ3).izgara(1, 1, (s, t) => [[(s - .5) * 9.1, 1.05 + t * 2.5, .10], [0, 0, 1], [s * 9.1, t * 6.4 + 2]]); }, gucu(o) { o.renk('#e2ab68', AHSX).k(0, 0, .1, 9.4, .22, .4, .06, 2); }, mekik(o) { o.renk('#e2ab68', AHSX).loft([[.9, .02, .1, .16, .02], [.4, .16, 0, .26, .06], [-.4, .16, 0, .26, .06], [-.9, .02, .1, .16, .02]]); o.renk('#c9432b', KUMAS).yat(0, .27, 0, .10, .7, 'z', 10); },
    /** Ocak ve raf */
    duvar(o) { const r = zar(4); o.renk('#a8603c', MAT).k(0, 4.5, -.6, 60, 10, .4); for (let i = 0; i < 16; i++) { const x = -15 + i * 2; if (Math.abs(x) < 6.4) continue; for (let j = 0; j < 3; j++) { const c = R[Math.floor(r() * 7)]; o.renk(c, KUMAS).yat(x, 1.1 + j * 1.0, .4, .46, 1.4, 'z', 14); } } o.renk('#7c4722', AHSX).k(-12, .5, .3, 11, .16, 1.6).k(12, .5, .3, 11, .16, 1.6).k(-12, 3.7, .3, 11, .16, 1.6).k(12, 3.7, .3, 11, .16, 1.6); },
  },
  kur(y) {
    const yt = y.yatay, tx = yt ? 3.0 : 0; y.koy('duvar', 0, -12.4, { ana: 1 }); y.koy('tezgah', tx, -10.2, { ana: 1, olc: .86, don: -.04 }); y.canli((ek, t) => { const u = gel(t, 1.9), h = 3.35; ek('mekik', tx - 3.6 + u * 7.2, h, -9.86, { don: PI / 2, olc: 1.1 }); ek('gucu', tx, 4.35 + sin(t * 3.3) * .22, -10.2, { olc: .86 }); }, 'ana');
    // Kedi uykusunda nefes alır
    const [kx, kz] = yt ? [-9.2, 6.0] : [-3.4, -6.6], ko = yt ? 1 : .72; y.koy('minder', kx, kz, { olc: ko }); y.canli((ek, t) => { const s = 1 + sin(t * 1.5) * .022; ek('kedi', kx, .34 * ko, kz, { don: .35, olc: [ko * s, ko * (1 + sin(t * 1.5) * .035), ko * s] }); });
    const [cx, cz] = yt ? [11.6, -6.6] : [-4.0, 10.4]; y.koy('cay', cx, cz, { don: .3 }); y.koy('~bardak', cx, cz); y.canli((ek, t, c) => { for (let i = 0; i < 3; i++) c.toz(cx + sin(t * .8 + i * 2) * .14, 2.0 + mod(t * .5 + i * .45, 1.4), cz, 3, t * .3 + i, .8, .8, [1, .95, .88], .20 * (1 - mod(t * .5 + i * .45, 1.4) / 1.4)); });
    const Y = yt ? [[-1.4, -7.3, 0, 1.05], [.9, -8.1, 2, .95], [3.0, -7.1, 4, 1.1], [5.2, -7.8, 3, .9], [11.9, 5.7, 1, 1.15], [13.2, 3.4, 5, .8], [-11.6, .4, 4, 1]] : [[-.6, -7.6, 0, .9], [1.2, -8.9, 2, .95], [-1.2, -9.9, 4, 1], [4.6, 11.6, 1, 1], [5.8, 2.6, 5, .8], [2.6, 13.8, 3, 1.1]]; Y.forEach(([x, z, r, o], i) => y.koy('yumak', x, z, { renk: R[r], olc: o, don: i * 2 }));
    y.iki('kuyruk', [-.6, -6.0, { don: -.05, renk: R[0], olc: .9 }], [-2.2, -5.7, { renk: R[0], olc: .7 }]); y.iki('kuyruk', [9.6, 7.2, { don: 2.9, renk: R[1], olc: .9 }], [1.2, 10.6, { don: .3, renk: R[1], olc: .8 }]);
    y.iki('orgu', [-9.6, -1.9, { don: .22, olc: .92 }], [.6, 11.4, { don: -.9, olc: .85 }]); y.iki('makas', [5.8, 7.0, { don: .2 }], [-1.4, 9.7, { don: .1, olc: .8 }]); y.iki('sepet', [-9.6, -7.2], [-5.6, 13.4]); y.iki('yumak', [-9.9, -7.3, { y: 1.0, renk: R[5], olc: .85 }], [-5.8, 13.4, { y: 1, renk: R[5], olc: .85 }]);
    y.lamba(yt ? 12 : 6, 2.6, yt ? -3 : -7, 9, [1.7, .72, .22]);
  },
};
