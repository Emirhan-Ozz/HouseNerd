// Klasik: marangozun tezgâhı. Harfi oyulmuş boyalı küpler, rendeden çıkan talaş, pencereden giren sabah güneşi.
import { M, PI, sin, cos, B, zar, E, kut, katli, kalem, firca, kesme, kivrim, kulp, kasket, mod, yerlestir, MAT, METAL, PARLAK, AHSX, AHSY, AHSZ, KAGIT, LAKE, OZ, OZ1 } from '../kurucu.js?v=22'; import { RENK } from '../dunya-ad.js?v=22'; import { dogrusal } from '../gl.js?v=22';
const R = RENK.classic, RD = R.map(dogrusal);
export default {
  isik: { gun: [-.72, 1, .30], gunR: [1.95, 1.62, 1.16], gokR: [.40, .42, .46], yerR: [.30, .22, .14], sis: [.36, .22, .12], sisK: [15, 12], gece: 0, isima: .8, esik: 1.2, parla: .16, ton: [1.03, 1, .96], koyu: [.66, .50, .40] },
  hava: { n: 90, h1: [.10, .25, .6, .5], h2: [.05, 0, .3, .35], r1: '#ffe2ac', r2: '#fff6dc', sek: 0, top: true, guc: .55 },
  kam: { e: [.44, .54], d: [33, 68], don: .10, sal: .30 },
  kir: [16, 0, ['#f3d29c', '#e6b974', '#f9e2b6', '#d9a45e'], .46, 5], yag: [16, 0, ['#f3d29c', '#e6b974', '#f58a24', '#3d86ea', '#57a95a', '#e8453c']], koy: [19, '#e9c58e', .15, .95, 6],
  giyim: ['#4f9e4c', '#93cf7b'],
  sapka(o) { kasket(o, '#3b5f96', '#466da8', '#2c4a78'); o.iken(M.zincir(M.tasi(.335, -.02, -.02), M.dy(PI / 2 + .1), M.dz(.32)), q => kalem(q, .42, .022, '#f2b91a')); },
  glsl: {
    perde: `vec3 perde(vec3 p){vec2 w=p.xz-uGun.xz/uGun.y*p.y;w=mat2(.95,.31,-.31,.95)*(w+vec2(2.2,1.4));vec2 b=vec2(6.6,7.6),c=(.5-abs(fract(w/b)-.5))*b;float k=smoothstep(.20,.62,min(c.x,c.y))*smoothstep(1.2,-.4,max(abs(w.x)-19.8,abs(w.y)-15.2));float y=smoothstep(.40,.72,gr(w*.75+vec2(sin(uZaman*.35)*.35,uZaman*.05))*.6+gr(w*2.1+vec2(uZaman*.12,sin(uZaman*.5)*.4))*.4);return vec3(1.,.97,.92)*mix(.34,1.,k)*(1.-.34*y);}`,
    // 50 boyalı küp, 51 oyulmuş göz
    blok: `vec3 od=vec3(.80,.53,.28);
if(m==50){float kn=smoothstep(.985,.86,max(A0.x,max(A0.y,A0.z)));vec2 w=ust?q:A0.x>A0.z?p.zy:p.xy;vec3 ham=agac(vec2(w.x*.8,w.y*.8),od*1.2,h0);float da=gr(vec2(w.x*1.4,w.y*34.)+h0*20.);a=R*(.86+.20*da);float as=smoothstep(.56,.72,gr(p.xz*8.+p.y*9.+h0*30.)*.56+kn*.50);a=mix(a,ham,as);sp=.75*(1.-as*.7);ruf=.28;f0=.045;
if(ust){vec2 s=q/.72+.5;float i=vE.y,d=.014,ic=step(max(abs(s.x-.5),abs(s.y-.5)),.49);float T=simge(s,i).a*ic;vec2 g=vec2(simge(s+vec2(d,0),i).a-simge(s-vec2(d,0),i).a,simge(s+vec2(0,d),i).a-simge(s-vec2(0,d),i).a)*ic;float ce=max(abs(q.x),abs(q.y)),o=ciz(ce-.392,.010);bool ak=dot(R,vec3(.3,.6,.1))>.5;a=mix(a,(ak?vec3(.30,.13,.04):ham*1.12)*(.88+.25*gr(q*vec2(30.,6.))),T);a*=1.-.30*clamp(g.x+g.y,0.,1.)*T;a=mix(a,ham*.62,o*.85);n=normalize(n+vec3(g.x,0.,g.y)*.8);sp*=1.-T*.7;}else a*=.80+.32*p.y;}
else{a=agac(vP.xz*vec2(.7,.9),R*1.25,floor(vP.x+20.)*.13+floor(vP.z+20.)*.31);float c=max(abs(q.x),abs(q.y));a*=1.-.45*smoothstep(.38,.47,c);a+=R*vE.x*.5;sp=.2;ruf=.5;}`,
    zemin: `void zemin(vec2 s,float kt,vec3 v,inout vec3 al,inout vec3 n,inout vec3 e,inout float sp,inout float ruf,inout float f0){float g=s.y/3.3+.35,k=floor(g),u=fract(g),h=hs(vec2(k,3.));al=agac(vec2(s.x*.42+h*20.,s.y*.5),mix(vec3(.50,.27,.12),vec3(.70,.42,.20),h),h);al*=mix(.28,1.,smoothstep(.0,.035,min(u,1.-u)));
float x=s.x+h*9.,bu=ciz(length(vec2(mod(x,11.)-5.5,(u-.5)*3.3))-.0,.16);al*=1.-.6*bu;float f=fb(s*.36+5.),tz=smoothstep(.54,.78,f)*(.45+.55*gr(s*20.));tz=max(tz,step(.80,gr(s*13.+3.))*step(.62,gr(s*31.))*smoothstep(.34,.55,f));tz*=smoothstep(-.2,.7,kt);al=mix(al,vec3(.95,.74,.45)*(.70+.45*gr(s*42.)),clamp(tz,0.,.88));
vec2 c=floor(s/5.),q=fract(s/5.)-.5;float z=hs(c+8.);if(z>.80){vec2 o=(vec2(hs(c+1.),hs(c+2.))-.5)*.5;float d=length(q-o)-.028-.02*gr(q*30.);vec3 r=z>.95?vec3(.72,.05,.04):z>.90?vec3(.05,.20,.62):z>.85?vec3(.88,.48,.02):vec3(.09,.35,.08);al=mix(al,r,dol(d));}
sp=.45*(1.-clamp(tz*1.4,0.,1.));ruf=.44;}`,
  },
  simge(k, i) { if (i > 6) return; k.font = '700 156px "Rowdies","Arial Black",sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('NERDYBW'[i], 0, 8, 160); },
  blok: o => kut(o.renk(B, OZ), E, .62, .062, 2),
  kirik: o => { katli(o.renk(B, OZ), [[.30, 0], [.26, .18, .05], [.12, .34]], .22); },
  goz: o => o.renk(B, OZ1).iken(M.tasi(0, -.012, 0), q => q.kutu(.472, .03, .472, .02, 1)),
  tahta: {
    taban: ['#8a5a30', AHSX], hucre: '#7d5636',
    kenar(o, u, y, s) {
      o.renk(y ? '#c98a4b' : '#d69a5a', AHSX).k(0, .13, 0, u + .02, .42, .42, .045, 2); if (y) return;
      if (s > 0) { o.renk('#f6c52f', PARLAK).k(0, .35, .03, u - .5, .03, .26, .01, 1); o.renk('#33261a', MAT); for (let i = 0; i <= 32; i++) { const l = i % 4 ? .07 : .15; o.k(-u / 2 + .45 + (u - .9) * i / 32, .37, .16 - l / 2, .022, .008, l); } }
    },
    kose(o, x, z, i) { o.renk('#a8662f', AHSZ).k(0, .14, 0, .46, .45, .46, .04, 2); o.renk('#e2ab68', AHSX); for (const a of [-.13, 0, .13]) kesme(o, [[-.23 * x, a - .035], [.02 * x, a - .055], [.02 * x, a + .055], [-.23 * x, a + .035]], .3, .375); o.renk('#d8b04a', METAL).sil(.10 * x, .36, 0, .085, .075, .03, 14); o.renk('#6b4d1c', MAT).k(.10 * x, .392, 0, .12, .008, .022); },
  },
  dekor: {
    /** El rendesi: ağzından kıvrılan uzun talaş */
    rende(o) {
      o.renk('#a9632f', AHSX).k(0, .62, 0, 6.6, 1.24, 1.7, .10, 2); o.renk('#6e3d1b', AHSX).k(0, .06, 0, 6.5, .12, 1.62, .02, 1); o.renk('#2a1a10', MAT).k(.7, 1.25, 0, .9, .03, 1.1);
      o.renk('#aeb8c2', METAL).iken(M.zincir(M.tasi(.35, 1.15, 0), M.dz(.75)), q => q.k(0, .7, 0, .12, 2.3, 1.05, .02, 1)); o.renk('#7a431d', AHSY).iken(M.zincir(M.tasi(.62, 1.1, 0), M.dz(.75)), q => q.k(0, .5, 0, .3, 1.5, .95, .06, 2));
      o.renk('#7a431d', AHSY).iken(M.tasi(2.5, 1.2, 0), q => q.torna([[.001, 0], [.34, 0], [.24, .3], [.42, .72], [.30, 1.0], [.001, 1.05]], 18)); o.renk('#7a431d', AHSY).boru([[-1.5, 1.15, 0], [-1.75, 1.75, 0], [-2.15, 2.15, 0], [-2.7, 2.2, 0]], [.30, .24, .24, .19], 12).boru([[-2.5, 1.15, 0], [-2.6, 1.7, 0], [-2.7, 2.2, 0]], [.28, .19, .16], 12);
      o.renk('#e9b873', KAGIT).iken(M.zincir(M.tasi(1.0, 1.4, 0), M.dz(.4)), q => kivrim(q, .78, .95, 3.4, .72, .35)); },
    talas(o) { o.renk('#e9b873', KAGIT); kivrim(o, .46, .34, 3.2, .78, .75); }, talas2(o) { o.renk('#d99f58', KAGIT); kivrim(o, .27, .26, 4.2, .30, 1.7); },
    /** Testere: dişli çelik, kemik saplı */
    testere(o) { o.renk('#c3ccd4', METAL); const n = 34, p = [[-3.6, -.55], [3.4, -.95]]; for (let i = n; i >= 0; i--) { const x = -3.6 + 7 * i / n, z = .75 + .22 * i / n; p.push([x + .1, z], [x, z + .16]); } kesme(o, p, .10, .17, [0, 0]); o.renk('#b4682f', AHSX); o.iken(M.zincir(M.tasi(4.3, .2, 0), M.dx(PI / 2)), q => q.halka(.72, .26, 26, 10)); o.k(3.55, .2, 0, .9, .36, 1.5, .12, 3); o.renk('#d8b04a', METAL); for (const z of [-.4, .1, .5]) o.sil(3.5, .38, z, .1, .09, .03, 12); },
    /** Boya tenekesi: rengi örnekten gelir */
    teneke(o) { o.renk('#c9d1d8', METAL).torna([[.86, 0], [.90, .03], [.86, .08], [.86, 1.5], [.92, 1.55], [.92, 1.64], [.80, 1.64], [.78, 1.36]], 28); o.renk(B, LAKE).torna([[.0001, 1.40], [.80, 1.40]], 28).torna([[.872, .28], [.872, 1.28]], 28); o.k(.93, 1.35, .1, .06, .5, .16, .03, 2).k(.95, 1.02, .12, .05, .4, .1, .025, 2); o.renk('#fff6e2', MAT).torna([[.878, .52], [.878, 1.02]], 28); o.renk('#8a949e', METAL); o.iken(M.zincir(M.tasi(0, 1.45, 0), M.dx(1.25)), q => kulp(q, .92, 0, .95, .035)); },
    firca(o) { firca(o, 4.2, .17, B, '#e8d2a4', B); }, kalem(o) { kalem(o, 5.2, .15, '#d9402f', '#3a3a40'); },
    gonye(o) { o.renk('#7d4420', AHSZ).k(-1.7, .22, 0, .55, .44, 3.2, .05, 2); o.renk('#c3ccd4', METAL).k(.6, .2, -1.25, 4.4, .07, .7, .01, 1); o.renk('#3a4048', MAT); for (let i = 0; i < 20; i++) o.k(-1.2 + i * .2, .238, -.96 - (i % 5 ? .04 : .09), .02, .005, i % 5 ? .1 : .2); o.renk('#d8b04a', METAL); for (const z of [-1.4, -1.05]) o.sil(-1.7, .43, z, .07, .06, .03, 10); },
    metre(o) { for (let i = 0; i < 6; i++) { const a = i % 2 ? .62 : -.62; o.iken(M.zincir(M.tasi(-3.6 + i * 1.42, .08 + (i % 2) * .09, 0), M.dy(a)), q => { q.renk(i % 2 ? '#f6c52f' : '#ffd650', PARLAK).k(0, 0, 0, 1.9, .08, .3, .03, 1); q.renk('#33261a', MAT); for (let j = 0; j < 9; j++) q.k(-.76 + j * .19, .043, .09, .018, .005, j % 2 ? .08 : .13); }); o.renk('#c3ccd4', METAL).sil(-2.9 + i * 1.42, .16, i % 2 ? .52 : -.52, .07, .06, .05, 10); } },
    cekic(o) { o.renk('#c98a4b', AHSX).iken(M.zincir(M.tasi(-2.4, .36, 0), M.dz(-PI / 2)), q => q.torna([[.001, 0], [.26, .05], [.30, .7], [.18, 2.4], [.2, 4.4]], 14)); o.renk('#59636e', METAL).k(2.2, .42, 0, .72, .72, 1.5, .12, 3).iken(M.zincir(M.tasi(2.2, .42, .7), M.dx(PI / 2)), q => q.torna([[.26, 0], [.26, .3], [.42, .36], [.42, .72], [.36, .8], [.001, .8]], 18)); o.iken(M.tasi(2.2, .42, -.7), q => { for (const s of [-1, 1]) q.boru([[s * .16, 0, 0], [s * .2, .0, -.5], [s * .28, -.16, -1.0]], [.22, .17, .05], 8); }); },
    tutkal(o) { o.renk('#f7f1e2', LAKE).torna([[.001, 0], [.72, 0], [.78, .08], [.78, 1.9], [.5, 2.3], [.32, 2.4]], 26); o.renk('#e07a1f', LAKE).torna([[.36, 2.38], [.36, 2.6], [.10, 3.1], [.06, 3.4], [.001, 3.4]], 18).torna([[.79, .5], [.79, 1.5]], 26); o.renk('#fff6e2', MAT).torna([[.8, .75], [.8, 1.25]], 12, .9, 2.2); },
    ray(o) { o.renk('#c98a4b', AHSX); for (const z of [-.42, .42]) o.k(0, .08, z, 4, .12, .14, .03, 1); o.renk('#a8662f', AHSZ); for (let i = 0; i < 4; i++) o.k(-1.5 + i, .03, 0, .34, .07, 1.3, .02, 1); },
    lokomotif(o) { o.renk('#c98a4b', AHSX).k(0, .36, 0, 1.9, .22, .8, .05, 2); o.renk(R[0], LAKE).iken(M.tasi(.25, .82, 0), q => q.yat(0, 0, 0, .36, 1.2, 'x', 20)); o.renk(R[4], LAKE).k(-.62, .92, 0, .62, 1.0, .8, .06, 2); o.renk(R[2], LAKE).k(-.62, 1.48, 0, .8, .12, .98, .05, 2); o.renk('#3a2a1a', MAT).k(-.62, 1.1, 0, .36, .36, .83, .04, 1); o.renk(R[3], LAKE).iken(M.tasi(.6, 1.14, 0), q => q.torna([[.13, 0], [.12, .24], [.2, .4], [.001, .4]], 16)); o.renk('#6b3b1a', LAKE); for (const x of [-.6, .1, .7]) for (const z of [-.42, .42]) o.yat(x, .24, z, .26, .14, 'z', 18); o.renk(R[2], METAL).top(.88, .84, 0, .1, 10, 8); },
    vagon(o) { o.renk('#d69a5a', AHSX).k(0, .36, 0, 1.36, .2, .86, .05, 2); o.renk('#6b3b1a', LAKE); for (const x of [-.42, .42]) for (const z of [-.42, .42]) o.yat(x, .24, z, .22, .14, 'z', 16); o.renk('#8a949e', METAL).k(.82, .34, 0, .34, .06, .1); },
    /** Arka duvar: delikli levhada asılı takımlar, raf, kavanozlar */
    duvar(o) {
      const r = zar(5); for (let i = 0; i < 9; i++) o.renk(['#b98552', '#c49060', '#ac7845'][i % 3], AHSX).k((r() - .5) * 2, .45 + i * .96, 0, 64, .92, .3, .03, 1); o.renk('#6e4522', AHSX).k(0, 3.0, 1.0, 34, .22, 1.9, .04, 1); for (let x = -15; x <= 15; x += 6) o.renk('#5c3718', AHSY).k(x, 2.4, .7, .24, 1.1, 1.0, .03, 1);
      for (let i = 0; i < 17; i++) { const x = -15 + i * 1.9 + r() * .4; if (i % 3 === 1) { o.renk(R[i % 7], LAKE).iken(M.tasi(x, 3.12, 1.05), q => q.torna([[.001, 0], [.56, 0], [.56, 1.0], [.6, 1.03], [.6, 1.1], [.001, 1.1]], 18)); } else if (i % 3 === 2) o.renk('#e6d9bd', LAKE).iken(M.tasi(x, 3.12, 1.05), q => { q.torna([[.001, 0], [.4, 0], [.44, .8], [.34, .95]], 16); for (let j = 0; j < 5; j++) q.renk(['#d9402f', '#c98a4b', '#2f78cf', '#a8662f', '#f2b91a'][j], LAKE).boru([[(j - 2) * .1, .3, 0], [(j - 2) * .2, 1.7 + (j % 2) * .3, (j % 3 - 1) * .12]], .05, 6); }); else o.renk('#a8662f', AHSX).k(x, 3.4, 1, 1.2, .5, .9, .03, 1); }
      for (let i = 0; i < 9; i++) { const x = -13 + i * 3.2; o.renk('#8a5a30', AHSY).k(x, 1.25, .35, .28, 1.3, .2, .08, 2); o.renk('#aeb8c2', METAL).k(x, .25, .35, i % 2 ? .34 : .8, .9, .1, .03, 1); }
    },
  },
  kur(y) {
    const yt = y.yatay; y.koy('duvar', 0, -10.6, { ana: 1 });
    y.iki('rende', [-8.6, -5.6, { don: .42 }], [-1.6, -9.6, { don: .25 }]); y.iki('testere', [-10.6, 1.0, { don: 1.32 }], [-7.3, 2.5, { don: 1.5 }]); y.iki('gonye', [-9.0, 6.6, { don: -.35 }], [-2.2, 11.6, { don: .2 }]); y.iki('metre', [2.4, 7.4, { don: .06 }], [3.2, 10.8, { don: -.5 }]); y.iki('cekic', [12.6, 2.2, { don: 1.75 }], [6.9, -1.5, { don: 1.5 }]); y.iki('tutkal', [11.3, -7.6], [6.4, -8.6]);
    const T = yt ? [[-1.6, -8.4], [.5, -9.0], [2.7, -8.5], [4.8, -9.0], [6.9, -8.5], [11.9, -4.2], [12.6, 6.4]] : [[3.0, -8.2], [4.9, -9.8], [-5.2, -8.4], [-5.6, 9.8], [5.6, 12.6], [.8, -11.6], [2.8, -11.9]]; T.forEach(([x, z], i) => y.koy('teneke', x, z, { renk: R[i], don: i * 1.3 }));
    y.iki('firca', [9.4, -6.4, { don: .35, renk: R[4] }], [.6, 10.0, { don: .1, renk: R[4] }]); y.iki('firca', [-4.6, 7.0, { don: 2.9, renk: R[0] }], null); y.iki('kalem', [7.4, 6.9, { don: .22 }], [-4.0, 13.6, { don: .7 }]);
    for (let i = 0; i < (yt ? 24 : 16); i++) { const x = yt ? y.ara(-12, -5.6) : y.ara(-5, 5), z = yt ? y.ara(-8, 7) : i % 2 ? y.ara(-11, -5.8) : y.ara(9.2, 13); if (yt && x > -7.2 && z > 1.2 && z < 5) continue; y.koy(i % 2 ? 'talas' : 'talas2', x, z, { don: y.r() * 6, olc: y.ara(.55, 1.05) }); }
    // Oyuncak tren: küplere N, E, R, D binmiş, tezgâhın arkasından ağır ağır geçer
    const z = yt ? -6.35 : -6.6; for (let x = -26; x <= 26; x += 4) y.koy('ray', x, z); y.canli((ek, t, c) => { const x = mod(t * .75 + 21, 44) - 22; ek('lokomotif', x, .12 + Math.abs(sin(t * 6)) * .012, z); for (let i = 0; i < 4; i++) { const a = x - 1.9 - (3 - i) * 1.7; ek('vagon', a, .12, z); c.ekle('b-classic', M.zincir(yerlestir(a, .56, z), M.olc(.92)), RD[i], .2 * i, 0, i); } if (sin(t * 6) > .7) c.toz(x + .6, 1.9 + (t % .5), z, 3, t, .7, .7, [.95, .93, .9], .35); });
  },
};
