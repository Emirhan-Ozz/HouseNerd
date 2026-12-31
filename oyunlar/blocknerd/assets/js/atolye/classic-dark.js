// Klasik Koyu: gece matbaası. Mürekkebi yaş kurşun harfler, lambanın altında dökme demir kalıp, ipte kuruyan sayfalar.
import { M, PI, sin, cos, B, zar, kut, kesme, yaprakK, pano, yaz, gel, basBant, MAT, METAL, PARLAK, AHSX, AHSY, AHSZ, KAGIT, KAYA, ISIL, ATL, LAKE, KUMAS, OZ, OZ1, OZ2, OZ3 } from '../kurucu.js?v=22'; import { RENK } from '../dunya-ad.js?v=22';
const R = RENK['classic-dark'], ISARET = '&?!@#§*', SERIF = 'Georgia,"Times New Roman",serif';
const kagit = (k, w, h, r = '#efe5cc') => { k.fillStyle = r; k.fillRect(0, 0, w, h); };
const yazi = pano({
  gazete: [260, 360, (k, w, h) => { kagit(k, w, h); yaz(k, 'NERD', w / 2, 40, 62, '#1d1a18', { font: SERIF, en: w - 30 }); k.fillStyle = '#1d1a18'; k.fillRect(14, 74, w - 28, 3); k.fillRect(14, 80, w - 28, 1); k.fillRect(14, 92, 112, 96); k.fillStyle = '#efe5cc'; for (let i = 0; i < 12; i++) for (let j = 0; j < 10; j++) { const u = Math.hypot(i - 5.5, j - 4.5); k.beginPath(); k.arc(20 + i * 9, 98 + j * 9, u < 3.4 ? 3.8 : 1.6, 0, 7); k.fill(); } k.fillStyle = '#4a443e'; for (let c = 0; c < 2; c++) for (let i = 0; i < 26; i++) if (c || i > 10) k.fillRect(14 + c * 122, 96 + i * 10, 104 + (i * 37 % 9) - (i % 6 === 5 ? 46 : 0), 4); k.fillStyle = '#b8321f'; k.fillRect(136, 270, 110, 60); yaz(k, '&', 190, 302, 58, '#efe5cc', { font: SERIF }); }],
  afis1: [200, 280, (k, w, h) => { kagit(k, w, h); k.fillStyle = '#d8402c'; k.fillRect(14, 14, w - 28, h - 80); yaz(k, '&', w / 2, 116, 220, '#efe5cc', { font: SERIF, en: 170 }); yaz(k, 'NERD', w / 2, h - 36, 42, '#1d1a18', { font: SERIF }); }],
  afis2: [200, 280, (k, w, h) => { kagit(k, w, h); k.globalCompositeOperation = 'multiply'; for (const [x, y, r] of [[78, 96, '#19a6d8'], [122, 96, '#e0357e'], [100, 134, '#f4c822']]) { k.fillStyle = r; k.beginPath(); k.arc(x, y, 50, 0, 7); k.fill(); } k.globalCompositeOperation = 'source-over'; k.fillStyle = '#1d1a18'; for (let i = 0; i < 4; i++) k.fillRect(24, 208 + i * 14, 152 - i * 26, 6); }],
  afis3: [200, 280, (k, w, h) => { kagit(k, w, h, '#1f6f63'); for (let i = 0; i < 9; i++) { k.fillStyle = i % 2 ? '#f0b63a' : '#efe5cc'; k.beginPath(); k.moveTo(w / 2, h * .62); k.arc(w / 2, h * .62, 260, PI + i * PI / 9, PI + (i + .5) * PI / 9); k.fill(); } k.fillStyle = '#efe5cc'; k.fillRect(0, h * .62, w, h); yaz(k, 'ABC', w / 2, h * .80, 74, '#1d1a18', { font: SERIF }); }],
  afis4: [200, 280, (k, w, h) => { kagit(k, w, h); [...'NERD'].forEach((c, i) => yaz(k, c, 52 + (i % 2) * 96, 76 + (i >> 1) * 128, 132, [R[0], '#1d1a18', '#1d1a18', '#2a7fd0'][i], { font: SERIF })); }],
  tahta1: [128, 128, (k, w, h) => { kagit(k, w, h, '#8a5630'); yaz(k, 'R', w / 2, h / 2 + 4, 128, '#2a1408', { font: SERIF }); }], tahta2: [128, 128, (k, w, h) => { kagit(k, w, h, '#7d4c28'); yaz(k, '§', w / 2, h / 2 + 2, 118, '#c8402c', { font: SERIF }); }],
}), at = yazi.at;
const sayfa = ad => o => { const u = at(ad); o.renk(B, ATL).izgara(6, 5, (s, t) => { const x = (s - .5) * 2.1, y = -t * 2.94; return [[x, y, sin(s * 5) * .05 * t + t * t * .16], [0, .1, 1], [u[0] + (u[2] - u[0]) * s, u[1] + (u[3] - u[1]) * t]]; }); o.renk('#c98a4b', AHSY); for (const x of [-.8, .8]) o.k(x, .03, .03, .12, .42, .14, .03, 1); };
export default {
  yazi,
  isik: { gun: [.16, 1, .22], gunR: [1.62, 1.24, .74], gokR: [.105, .135, .20], yerR: [.075, .062, .055], sis: [.018, .022, .034], sisK: [13, 11], gece: 1, isima: 1, esik: 1.0, parla: .22, ton: [1.02, 1, .98], koyu: [.42, .44, .62] },
  hava: { n: 50, h1: [.05, .12, .5, .4], h2: [.045, 0, .3, .5], r1: '#ffdf9a', r2: '#fff0c8', sek: 0, top: true, guc: .5 },
  kam: { e: [.42, .54], d: [33, 68], don: -.10, sal: .30 },
  kir: [20, 0, null, .26, 10], yag: [6, 0, ['#efe5cc', '#efe5cc', '#d8402c', '#2a7fd0', '#f4c822']], koy: [20, null, .15, .95, 9],
  giyim: ['#3f8a63', '#7cc08a'],
  sapka(o) { basBant(o, '#23262b', -.10, .0, .016); o.renk('#1fae72', LAKE).izgara(3, 14, (u, w) => { const a = PI * (.10 + .80 * w), q = .28 + u * .19; return [[cos(a) * q * 1.04, -.03 - u * .02, sin(a) * q * .95 + .02], [0, 1, .2]]; }); o.renk('#efe5cc', KAGIT).iken(M.zincir(M.tasi(-.27, .09, .10), M.dz(.25)), q => q.k(0, 0, 0, .15, .26, .02)); },
  glsl: {
    perde: `vec3 perde(vec3 p){vec2 w=p.xz-uGun.xz/uGun.y*p.y;float r=length((w-vec2(1.2,.6))*vec2(.86,1.));return vec3(mix(.10,1.,smoothstep(12.5,5.2,r+.6*gr(w*.7))));}`,
    // 50 kurşun harf (üstü mürekkepli, işaret oyuk), 51 kalıbın gözü, 52 dökme demir, 53 lambanın camı
    blok: `if(m==50){vec3 ku=vec3(.40,.42,.45)*(.72+.45*gr(vec2((q.x+q.y)*3.,p.y*26.)+h0*9.));float yas=.62+.10*sin(q.x*9.+h0*20.)*sin(q.y*7.+h0*11.);bool mu=ust||p.y>.50-.07*gr(vec2((q.x+q.y)*8.,h0*50.));
if(mu){a=R*(.90+.12*gr(q*5.+h0*9.));sp=1.;ruf=.10;f0=.06;n=normalize(n+vec3(gr(q*7.+h0*20.)-.5,0.,gr(q*7.+h0*31.)-.5)*.16);if(ust){vec2 s=q/.80+.5;float i=vE.y,d=.012,ic=step(max(abs(s.x-.5),abs(s.y-.5)),.49),T=simge(s,i).a*ic;vec2 g=vec2(simge(s+vec2(d,0),i).a-simge(s-vec2(d,0),i).a,simge(s+vec2(0,d),i).a-simge(s-vec2(0,d),i).a)*ic;a=mix(a,mix(vec3(.93,.90,.82),vec3(.12,.11,.12),step(1.9,R.r+R.g+R.b)),T);n=normalize(n+vec3(g.x,0.,g.y)*.9);ruf=mix(ruf,.45,T);float ce=max(abs(q.x),abs(q.y));a*=1.-.35*smoothstep(.40,.45,ce);}}
else{a=ku;sp=1.;ruf=.42;f0=.42;if(L0.z>.5)a*=1.-.65*ciz(p.y-.17,.035);}}
else if(m==51){a=R*(.80+.35*gr(vP.xz*6.));float c=max(abs(q.x),abs(q.y));a*=1.-.5*smoothstep(.36,.47,c);a+=R*vE.x*.5;sp=.5;ruf=.45;f0=.08;}
else if(m==53){a=vC.rgb;e=a*uIsima*(.35+.9*pow(nv,1.5));a*=.4;sp=1.;ruf=.08;f0=.06;}
else{a*=(.75+.4*fb(vP.xz*2.+p.y*3.));sp=1.;ruf=.38;f0=.24;}`,
    zemin: `void zemin(vec2 s,float kt,vec3 v,inout vec3 al,inout vec3 n,inout vec3 e,inout float sp,inout float ruf,inout float f0){float f=fb(s*.9),g=gr(s*vec2(3.,40.));al=mix(vec3(.060,.078,.082),vec3(.120,.145,.150),f)*(.80+.36*g);float c=ciz(gr(s*vec2(.8,9.))-.5,.004)+ciz(gr(s.yx*vec2(.7,8.)+4.)-.5,.004);al+=c*.035;float l=fb(s*.52+9.),mu=smoothstep(.655,.665,l+.06*gr(s*4.));vec3 mr=hs(floor(s/9.+.5))>.6?vec3(.012,.075,.24):vec3(.012,.013,.018);al=mix(al,mr,mu);sp=mix(.45,1.,mu);ruf=mix(.5,.10,mu);f0=mix(.04,.07,mu);n=normalize(vec3((g-.5)*.05*(1.-mu),1.,(gr(s*2.3+7.)-.5)*.05*(1.-mu)));sp=max(sp,.8);}`,
  },
  simge(k, i) { if (i > 6) return; k.font = `700 ${i === 6 ? 240 : 168}px ${SERIF}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(ISARET[i], 0, i === 6 ? 56 : 6, 168); },
  blok: o => { kut(o.renk(B, OZ), .452, .60, .035, 1); },
  kirik: o => o.renk(B, OZ).k(0, .28, 0, .34, .56, .34, .03, 1),
  goz: o => o.renk(B, OZ1).iken(M.tasi(0, -.012, 0), q => q.kutu(.474, .03, .474, .012, 1)),
  tahta: {
    taban: ['#14171a', OZ2], hucre: '#343c40',
    kenar(o, u, y, s) {
      o.renk('#3b4248', OZ2).k(0, .13, 0, u + .42, .40, .44, .05, 2); o.renk('#d6a944', METAL).k(0, .335, -.15, u - .4, .02, .025).k(0, .335, .15, u - .4, .02, .025);
      if (y === 0 && s > 0) for (let i = 0; i < 3; i++) o.iken(M.tasi(-u / 2 + u * (i + 1) / 4, .34, 0), q => { q.renk('#d6a944', METAL); kesme(q, [[-.42, -.02], [.42, -.13], [.42, .0], [-.42, .0]], 0, .07); kesme(q, [[-.42, .02], [.42, .02], [.42, .02 + .02], [-.42, .15]], 0, .07); });
    },
    kose(o, x, z, i) { o.renk('#2c3237', OZ2).k(0, .15, 0, .66, .50, .66, .10, 3); o.renk('#d6a944', METAL).sil(0, .40, 0, .20, .18, .07, 6); o.renk('#8a6a24', METAL).sil(0, .47, 0, .09, .07, .04, 14); },
  },
  dekor: {
    gazete(o) { yaprakK(o, 5.2, 7.2, B, .22, ATL, at('gazete')); }, sayfa1: sayfa('afis1'), sayfa2: sayfa('afis2'), sayfa3: sayfa('afis3'), sayfa4: sayfa('afis4'),
    ip(o) { o.renk('#b9a88a', MAT).boru(Array.from({ length: 25 }, (_, i) => { const s = i / 24; return [(s - .5) * 34, 3.7 - .5 * (1 - (2 * s - 1) ** 2), 0]; }), .035, 6); },
    /** Hurufat kasası: gözlerinde küçük kurşun harfler */
    kasa(o) { const r = zar(3); o.renk('#6b3f20', AHSX).k(0, .06, 0, 8.4, .12, 5.6, .02, 1); for (const z of [-2.8, 2.8]) o.k(0, .40, z, 8.6, .8, .2, .04, 1); o.renk('#5a3318', AHSZ); for (const x of [-4.2, 4.2]) o.k(x, .40, 0, .2, .8, 5.6, .04, 1); for (let i = 1; i < 7; i++) o.k(-4.2 + i * 1.2, .34, 0, .07, .6, 5.5); o.renk('#6b3f20', AHSX); for (let i = 1; i < 4; i++) o.k(0, .34, -2.8 + i * 1.4, 8.3, .6, .07); for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) { const c = r() < .12 ? R[Math.floor(r() * 6)] : '#9aa3ab'; o.renk(c, METAL).iken(M.zincir(M.tasi(-3.6 + i * 1.2 + (r() - .5) * .75, .22 + r() * .3, -2.1 + j * 1.4 + (r() - .5) * .9), M.dy(r() * 6), M.dx((r() - .5) * 1.4)), q => q.k(0, 0, 0, .20, .46, .20, .02, 1)); } o.renk('#d6a944', METAL).k(0, .45, 2.95, 1.1, .3, .1, .05, 2); },
    /** Mürekkep merdanesi: x boyunca yuvarlanır */
    silindir(o) { o.renk('#15171b', LAKE).yat(0, 0, 0, .62, 3.0, 'z', 26); o.renk('#1d62c8', LAKE).yat(0, 0, 0, .625, 2.5, 'z', 26); o.renk('#8a949e', METAL).yat(0, 0, 0, .12, 3.5, 'z', 10); },
    sap(o) { o.renk('#8a949e', METAL).boru([[0, 0, 1.72], [-.9, .35, 1.72], [-1.3, .5, 1.0], [-1.5, .55, 0], [-1.3, .5, -1.0], [-.9, .35, -1.72], [0, 0, -1.72]], .09, 8); o.renk('#7a431d', AHSX).iken(M.zincir(M.tasi(-1.5, .55, 0), M.dz(PI / 2 - .2)), q => q.torna([[.001, 0], [.16, 0], [.26, .5], [.20, 1.3], [.26, 2.0], [.001, 2.2]], 16)); },
    iz(o) { o.renk('#17499a', LAKE).k(0, .012, 0, 1, .02, 2.5); },
    kutu(o) { o.renk('#2a2f35', METAL).torna([[.95, 0], [1.0, .04], [1.0, .95], [1.06, 1.0], [1.06, 1.1], [.92, 1.1], [.90, .82]], 28); o.renk(B, LAKE).torna([[.001, .92], [.30, .84], [.62, .90], [.91, .86]], 28).torna([[1.012, .22], [1.012, .78]], 28); },
    spatula(o) { o.renk('#b8c0c8', METAL).k(1.3, .10, 0, 2.6, .04, .62, .02, 1); o.renk('#7a431d', AHSX).k(-.9, .14, 0, 2.0, .24, .44, .1, 3); o.renk('#1f8ad0', LAKE).k(2.3, .13, .04, .7, .05, .5, .02, 2); },
    /** Kumpas: dizilmiş NERD satırı */
    kumpas(o) { o.renk('#b8c0c8', METAL).k(0, .06, 0, 6.4, .10, 1.7, .02, 1).k(0, .36, -.8, 6.4, .7, .1, .02, 1).k(-3.15, .36, 0, .1, .7, 1.7, .02, 1); o.renk('#d6a944', METAL).k(1.9, .36, .1, .22, .62, 1.5, .03, 1).sil(1.9, .66, .3, .2, .2, .12, 12); for (let i = 0; i < 9; i++) o.renk(i === 4 ? R[0] : '#9aa3ab', METAL).k(-2.8 + i * .5, .42, -.25, .44, .66, .9, .03, 1); },
    hurufat1(o) { o.renk('#7d4c28', AHSX).k(0, .5, 0, 1.9, 1.0, 1.9, .05, 1); o.renk(B, ATL).levha(0, 1.006, 0, 1.75, 1.75, at('tahta1')); }, hurufat2(o) { o.renk('#6e4122', AHSX).k(0, .5, 0, 1.9, 1.0, 1.9, .05, 1); o.renk(B, ATL).levha(0, 1.006, 0, 1.75, 1.75, at('tahta2')); },
    tomar(o) { for (let i = 0; i < 9; i++) o.renk(i % 3 ? '#efe5cc' : '#ddd0b2', KAGIT).iken(M.zincir(M.tasi(0, .09 + i * .16, 0), M.dy((i * 37 % 7 - 3) * .012)), q => q.k(0, 0, 0, 4.4, .15, 3.2, .02, 1)); o.renk('#c8402c', KUMAS).k(0, .74, 0, .3, 1.5, 3.26, .02, 1); },
    /** Pirinç ayaklı yeşil camlı lamba */
    lamba(o) { o.renk('#d6a944', METAL).torna([[.001, 0], [1.25, 0], [1.3, .1], [1.1, .22], [.3, .34], [.12, .5], [.12, 3.0], [.001, 3.0]], 26); o.renk('#1fae72', OZ3).iken(M.tasi(0, 3.1, 0), q => q.iken(M.dz(PI / 2), w => w.torna([[.35, -1.5], [.62, -1.45], [.72, -1.0], [.74, 0], [.72, 1.0], [.62, 1.45], [.35, 1.5]], 22, -PI / 2, PI / 2))); o.renk('#fff0c0', ISIL).yat(0, 3.12, 0, .16, 2.2, 'x', 10); o.renk('#d6a944', METAL).boru([[.6, 2.7, .5], [.6, 2.2, .5], [.6, 2.0, .5]], .02, 5).top(.6, 1.95, .5, .07, 8, 6); },
    /** Pedallı baskı makinesi */
    makine(o) { o.renk('#1b2024', OZ2).k(0, .35, 0, 5.4, .7, 3.4, .12, 2).k(-1.7, 2.0, 0, .7, 3.2, 2.6, .15, 2).k(1.5, 1.7, 0, .7, 2.6, 2.6, .15, 2); o.renk('#2a3036', OZ2).iken(M.zincir(M.tasi(-.2, 2.6, 0), M.dz(-.5)), q => q.k(0, 0, 0, .35, 2.8, 2.9, .06, 1)); o.renk('#efe5cc', KAGIT).iken(M.zincir(M.tasi(.06, 2.7, 0), M.dz(-.5)), q => q.k(0, 0, 0, .06, 2.1, 2.2)); o.renk('#15171b', LAKE).yat(-1.1, 3.7, 0, .34, 2.7, 'z', 18).yat(-.5, 4.0, 0, .26, 2.7, 'z', 18); o.renk('#d6a944', METAL).k(0, .72, 1.45, 4.6, .05, .05).k(0, .72, -1.45, 4.6, .05, .05).sil(-1.7, 3.6, 0, .5, .5, .1, 24); },
    volan(o) { o.renk('#b8321f', LAKE).halka(1.9, .16, 44, 10); for (let i = 0; i < 6; i++) o.iken(M.dz(i * PI / 3), q => q.boru([[.2, 0, 0], [1.0, .12, 0], [1.85, 0, 0]], [.12, .08, .1], 7)); o.renk('#d6a944', METAL).iken(M.dx(PI / 2), q => q.sil(0, -.25, 0, .3, .3, .5, 18, 2)); o.boru([[1.2, 0, .0], [1.2, 0, .6]], .08, 7); },
    duvar(o) { o.renk('#3a4650', KAYA); for (let j = 0; j < 7; j++) for (let i = 0; i < 26; i++) o.k(-32.5 + i * 2.6 + (j % 2) * 1.3, .3 + j * .84, 0, 2.52, .78, .3, .05, 1); },
    kanat(o) { o.renk('#e8dcc0', KAGIT); kesme(o, [[0, -.05], [.26, -.22], [.34, -.02], [.18, .16], [0, .10]], 0, .012, [.12, -.02]); }, govde(o) { o.renk('#8a7a5e', KUMAS).iken(M.dx(PI / 2), q => q.top(0, 0, 0, .05, 8, 6, 2.6)); },
  },
  kur(y) {
    const yt = y.yatay; y.koy('duvar', 0, -11.2, { ana: 1, renk: [.8, .85, .95] });
    y.iki('gazete', [-8.9, -.8, { don: .22 }], [-2.6, -9.0, { don: .22 }]); y.iki('gazete', [11.8, 5.4, { don: -.5 }], [3.4, 12.0, { don: -.35 }]);
    y.iki('kasa', [-9.8, -7.0, { don: .16 }], [-3.6, 12.6, { don: .1 }]); y.iki('kumpas', [6.6, 7.1, { don: -.10 }], [6.8, 5.4, { don: 1.5 }]); y.iki('tomar', [-9.4, 7.4, { don: .5 }], [-7.0, 4.0, { don: 1.5 }]);
    y.iki('hurufat1', [10.6, -4.9, { don: .35 }], [2.0, -7.6, { don: .3 }]); y.iki('hurufat2', [13.0, -3.2, { don: -.2 }], [4.4, -8.6, { don: -.25 }]); y.iki('spatula', [11.6, 1.0, { don: .5 }], [1.6, 9.8, { don: .15 }]);
    const K = yt ? [[-6.4, -5.4, 0], [-5.7, 6.9, 4], [12.9, -7.2, 2], [-11.9, 3.6, 5]] : [[-4.6, -6.2, 0], [4.9, 9.9, 4], [-1.4, 14.6, 2]]; for (const [x, z, r] of K) y.koy('kutu', x, z, { renk: R[r] });
    const lx = yt ? 7.6 : 5.6, lz = yt ? -7.4 : -10.6; y.koy('lamba', lx, lz, { don: -.2 }); y.lamba(lx, 2.6, lz + .6, 7.5, [3.0, 2.3, 1.2]); y.lamba(yt ? -10 : -6, 2.4, -7, 7, [.20, .34, .60]);
    // Kâğıtlar ipte sallanır; dördü de başka baskı
    y.koy('ip', 0, -8.9, { ana: 1 }); y.canli((ek, t) => { for (let i = 0; i < 8; i++) { const x = -11.6 + i * 2.9, s = (x + 17) / 34, h = 3.72 - .5 * (1 - (2 * s - 1) ** 2); ek('sayfa' + (1 + i * 3 % 4), x, h, -8.86, { yat: sin(t * .7 + i * 1.3) * .07 + .04, yan: sin(t * .5 + i) * .02 }); } }, 'ana');
    const mx = yt ? -3.4 : -6.4; y.koy('makine', mx, -10.4, { ana: 1, don: .2, olc: .82 }); y.canli((ek, t) => ek('volan', mx + 2.7, 2.2, -9.1, { yan: -t * .45, don: .2, olc: .9 }), 'ana');
    // Merdane gider gelir, arkasında yaş iz bırakır
    const [rx, rz, en] = yt ? [-2.6, -6.9, 5.4] : [-4.6, 9.9, 4.2]; y.canli((ek, t) => { const u = gel(t, 5.5) * en, x = rx + u; ek('silindir', x, .72, rz, { yan: -u / .62 }); ek('sap', x, .72, rz); ek('iz', rx + en / 2, .02, rz, { olc: [en, 1, 1] }); });
    // Pervane: lambanın ışığına kapılmış küçük güve
    y.canli((ek, t) => { const a = t * 1.1, x = lx + cos(a) * (1.7 + sin(t * .7) * .5), z = lz + 1 + sin(a) * 1.3, h = 3.0 + sin(t * 1.7) * .5, d = -a, f = sin(t * 22) * .9; ek('govde', x, h, z, { don: d }); for (const s of [0, 1]) ek('kanat', x, h, z, { don: d, yan: s ? PI - f : f }); });
  },
};
