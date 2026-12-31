// 23 Nisan: kâğıt odası. Bloklar katlanmış renkli kâğıt; ipte kanat çırpan turnalar, dönen fırıldaklar, el ele kâğıt çocuklar.
import { M, V, PI, sin, cos, B, zar, katli, kesme, pano, bayrak, yaz, kalem, mod, MAT, METAL, PARLAK, KAGIT, LAKE, BAYRAK, ATL, OZ, OZ1, OZ2, OZ3 } from '../kurucu.js?v=23'; import { RENK } from '../dunya-ad.js?v=23';
const R = RENK.nisan23, SEN = ['#f0423f', '#ff9a2b', '#ffd23a', '#35b765', '#2f8df0', '#9a5fe0', '#ff7ab8'];
const yazi = pano({
  bayrak: [384, 256, bayrak],
  afis: [620, 190, (k, w, h) => { const n = 10; for (let i = 0; i < n; i++) { k.fillStyle = i % 2 ? '#f3e6cc' : '#f4f0e8'; k.fillRect(i * w / n, 0, w / n + 1, h); } SEN.forEach((c, i) => { k.fillStyle = c; k.fillRect(i * w / 7, 0, w / 7 + 1, 16); k.fillRect((6 - i) * w / 7, h - 16, w / 7 + 1, 16); }); yaz(k, '23 NİSAN 1920', w / 2, h / 2 + 4, 82, '#d3101f', { en: w - 40 }); }],
}), at = yazi.at;
/** Üçgen kâğıt yüz: iki yandan da görünür */
const uc = (o, a, b, c) => { let n = V.bir(V.cap(V.cik(b, a), V.cik(c, a))); if (n[1] < 0) n = V.kat(n, -1); const t = o.v.length / 12; for (const p of [a, b, c]) o.kose(p, n); o.i.push(t, t + 1, t + 2); return o; };
export default {
  yazi,
  isik: { gun: [-.46, 1, .30], gunR: [1.72, 1.62, 1.44], gokR: [.50, .55, .64], yerR: [.34, .36, .40], sis: [.52, .78, .95], sisK: [17, 16], gece: 0, isima: 1, esik: 2.0, parla: .08, ton: [1.01, 1, 1], koyu: [.62, .70, .80] },
  hava: { n: 46, h1: [.35, .3, .9, .8], h2: [.15, 0, 1.4, .12], r1: '#ff7ab8', r2: '#ffd23a', sek: 3, top: false, guc: .85 },
  kam: { e: [.38, .80], d: [33, 41.5], don: .05, sal: .12, dikSal: .025, yuk: -.11 }, pay: { alt: 1.25, ust: .6 },
  kir: [17, 0, null, .30, 4], yag: [17, 0, SEN], koy: [17, '#ffffff', .13, .8, 3],
  giyim: ['#2f8df0', '#7fd2ff'],
  /** Gazeteden değil, renkli kâğıttan katlanmış şapka */
  sapka(o) { const h = .46, w = .47, z = .25; o.renk('#f0423f', OZ2); for (const s of [-1, 1]) { uc(o, [-w, .02, s * .05], [0, h, 0], [0, .0, s * z]); uc(o, [w, .02, s * .05], [0, h, 0], [0, .0, s * z]); } o.renk('#ffffff', OZ2); for (const s of [-1, 1]) { o.dort([[-w * 1.04, -.01, s * .06], [0, -.04, s * (z + .025)], [0, .11, s * (z * .84 + .025)], [-w * .82, .12, s * .055]], [-.4, .4, s]); o.dort([[w * 1.04, -.01, s * .06], [0, -.04, s * (z + .025)], [0, .11, s * (z * .84 + .025)], [w * .82, .12, s * .055]], [.4, .4, s]); } o.renk('#ffd23a', KAGIT); o.iken(M.zincir(M.tasi(0, h + .02, 0), M.dx(PI / 2)), q => { for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * 2 * PI / 5; q.dort([[0, 0, 0], [cos(a - .5) * .05, 0, sin(a - .5) * .05], [cos(a) * .12, 0, sin(a) * .12], [cos(a + .5) * .05, 0, sin(a + .5) * .05]], [0, 1, 0]); } }); },
  glsl: {
    perde: `vec3 perde(vec3 p){vec2 w=p.xz-uGun.xz/uGun.y*p.y;float t=uZaman*.10;float k=fb(w*.16+vec2(t,t*.3));return vec3(mix(1.,.70,smoothstep(.50,.66,k)));}`,
    // 50 katlanmış küp, 51 karton göz, 52 iki yüzlü kâğıt, 53 çizgili kâğıt bant
    blok: `if(m==50){R*=vC.rgb;float lf=gr(p.xz*vec2(60.,9.)+p.y*31.+h0*9.);vec3 ac=mix(R,vec3(1.),.10),ko=R*.62;a=R;
if(ust){vec2 u=abs(q);float ce=max(u.x,u.y);vec2 s=q/.84+.5;vec4 T=simge(s,vE.y)*step(max(abs(s.x-.5),abs(s.y-.5)),.49);bool ak=dot(R,vec3(.3,.6,.1))>.72;vec3 ic=ak?vec3(.30,.55,.92):vec3(.98,.97,.94);float g=T.r/max(T.a,.001);float a4=atan(q.y,q.x);float yu=mod(floor((a4+3.1416)/1.5708+.5),2.);a=mix(ko*1.10,ac,yu*.85);if(T.a>.02)a=mix(a,ic*(.62+.38*g),smoothstep(.25,.75,T.a));
float cz=min(abs(q.x-q.y),abs(q.x+q.y))*.7071;a*=1.-.22*smoothstep(.012,.0,cz)*(1.-T.a);n=normalize(n+vec3(sign(q.x)*step(u.y,u.x),0.,sign(q.y)*step(u.x,u.y))*.10);a=mix(a,vec3(1.),smoothstep(.440,.455,ce)*.35);}
else{float x=A0.x>A0.z?p.z:p.x;float d=x+(p.y-.30);bool f=d>0.;a=f?ac*.96:ko*1.05;a*=1.-.35*smoothstep(.016,.0,abs(d)*.7);n=normalize(n+(A0.x>A0.z?vec3(0.,.12,.12):vec3(.12,.12,0.))*(f?1.:-1.));}
a*=.93+.11*lf;sar=.28;sp=.12;ruf=.6;}
else if(m==51){float f=gr(vP.xz*40.);a=R*(.90+.12*f);float c=max(abs(q.x),abs(q.y));a*=1.-.32*smoothstep(.37,.47,c);float d=min(abs(q.x-q.y),abs(q.x+q.y))*.7071;float ke=step(.5,fract((q.x+q.y+q.x-q.y)*7.));a+=vec3(.10,.13,.18)*smoothstep(.010,.004,d)*step(.0,ke-.5)*step(c,.36);a+=R*vE.x*1.4;sar=.2;}
else if(m==52){a*=R;float yk=dot(normalize(vN),v)<0.?1.:0.;a=mix(a,mix(a,vec3(1.),.30),yk);a*=.92+.12*gr(p.xz*30.+p.y*24.);sar=.40;}
else{a*=R;float x=abs(p.x)>abs(p.z)?p.x:p.z;a=mix(a,mix(a,vec3(1.),.65),step(.5,fract((p.x+p.z)*2.4)));a*=.94+.08*gr(p.xz*30.);sar=.25;}`,
    zemin: `float bul(vec2 p){float d=length(p)-.62;d=min(d,length(p-vec2(.66,.10))-.44);d=min(d,length(p+vec2(.68,-.12))-.40);d=min(d,max(abs(p.y-.30)-.24,abs(p.x)-.98));return d;}
void zemin(vec2 s,float kt,vec3 v,inout vec3 al,inout vec3 n,inout vec3 e,inout float sp,inout float ruf,inout float f0){vec3 g1=vec3(.12,.42,.74),g2=vec3(.17,.51,.80);vec2 k=floor(s/4.6+.5),f=(fract(s/4.6+.5)-.5)*4.6;float c1=min(abs(f.x),abs(f.y)),c2=abs(abs(f.x)-abs(f.y))*.7071;float yu=step(abs(f.x),abs(f.y));al=mix(g1,g2,.5*yu+.5*hs(k+yu*3.))*.86;al*=1.-.20*smoothstep(.05,.0,c2);al=mix(al,al*1.25,smoothstep(.05,.0,abs(c1-2.3+2.3)));al*=.93+.10*gr(s*vec2(34.,7.));
for(int i=0;i<2;i++){float o=float(i);vec2 w=s/(3.3+o*.9)+vec2(o*.5+.2,o*.37);vec2 b=floor(w),c=fract(w)-.5;float h=hs(b+o*5.);if(h>.56){vec2 q=(c+(vec2(hs(b+1.),hs(b+2.))-.5)*.20)*vec2(3.6,-3.6);float go=bul(q+vec2(-.10,.13)),d=bul(q);al*=1.-.34*smoothstep(.16,-.10,go);vec3 bz=vec3(.90,.95,.99)*(.92+.10*gr(s*22.));float ic=smoothstep(-.10,-.13,d);al=mix(al,mix(bz*.90,bz,ic),dol(d));}}
n=normalize(vec3((gr(s*22.)-.5)*.08,1.,(gr(s*22.+4.)-.5)*.08));sp=0.;}`,
  },
  simge(k, i) { // katlanmış figürler: açık ve gölgeli yüzler
    const p = (c, ...l) => { k.fillStyle = c; k.beginPath(); l.forEach(([a, b]) => k.lineTo(a, b)); k.closePath(); k.fill(); }, a = '#ffffff', b = '#bbbbbb', c = '#888888';
    [() => { p(a, [0, 72], [-70, -4], [-70, -34], [-44, -60], [-16, -60], [0, -40]); p(b, [0, 72], [70, -4], [70, -34], [44, -60], [16, -60], [0, -40]); },
    () => { for (let j = 0; j < 4; j++) { k.save(); k.rotate(j * PI / 2); p(a, [0, 0], [0, -76], [62, -76]); p(b, [0, 0], [62, -76], [38, -38]); k.restore(); } },
    () => { for (let j = 0; j < 5; j++) { const g = -PI / 2 + j * 2 * PI / 5, P = (r, s) => [cos(g + s) * r, sin(g + s) * r]; p(a, [0, 0], P(78, 0), P(34, -PI / 5)); p(b, [0, 0], P(78, 0), P(34, PI / 5)); } },
    () => { p(a, [0, -78], [0, -14], [-52, 6]); p(b, [0, -78], [0, -14], [52, 6]); p(a, [0, -34], [0, 34], [-68, 52]); p(b, [0, -34], [0, 34], [68, 52]); p(c, [-12, 38], [12, 38], [12, 76], [-12, 76]); },
    () => { p(a, [-78, 6], [78, 6], [44, 54], [-44, 54]); p(b, [-78, 6], [0, 6], [-22, 54], [-44, 54]); p(a, [0, -72], [0, 0], [-38, 0]); p(b, [0, -72], [0, 0], [38, 0]); },
    () => { p(a, [-78, -30], [6, -8], [-4, 44]); p(b, [78, -54], [6, -8], [-4, 44]); p(c, [6, -8], [34, 60], [-4, 44]); p(a, [-4, 44], [-44, 76], [-22, 34]); },
    () => { p(a, [0, -76], [76, 0], [0, 0]); p(b, [76, 0], [0, 76], [0, 0]); p(a, [0, 76], [-76, 0], [0, 0]); p(b, [-76, 0], [0, -76], [0, 0]); }][i]?.();
  },
  blok: o => katli(o.renk(B, OZ), [[.468, 0], [.468, .60]], 0),
  kirik: o => { o.renk(B, OZ2); uc(o, [-.36, .10, -.30], [.34, .06, -.22], [.02, .26, .02]); uc(o, [.34, .06, -.22], [.10, .04, .36], [.02, .26, .02]); uc(o, [.10, .04, .36], [-.36, .10, -.30], [.02, .26, .02]); },
  goz: o => o.renk(B, OZ1).iken(M.tasi(0, -.012, 0), q => q.kutu(.474, .03, .474, .012, 1)),
  tahta: {
    taban: ['#22406e', MAT], hucre: '#3b5f96', tepsi: '#2d4c7e',
    kenar(o, u, y, s) { o.renk('#e2c08a', KAGIT).k(0, .11, 0, u + .4, .36, .44, .02, 1); const n = Math.max(4, Math.round(u / 1.1)); for (let i = 0; i < n; i++) { const w = u / n; o.renk(SEN[(i + (y ? 3 : 0) + (s > 0 ? 2 : 0)) % 7], OZ3).k(-u / 2 + w * (i + .5), .30, 0, w + .03, .025, .40 + (i % 2) * .03); } },
    kose(o, x, z, i) { o.renk(SEN[i * 2], OZ2); const h = .52; for (let a = 0; a < 4; a++) { const g = a * PI / 2 + PI / 4, P = (r, s, yy) => [cos(g + s) * r, yy, sin(g + s) * r]; uc(o, P(.46, -PI / 4, .30), P(.46, PI / 4, .30), [0, h, 0]); } o.renk('#ffffff', KAGIT).k(0, .13, 0, .64, .36, .64, .01, 1); },
  },
  dekor: {
    /** Turna: gövde ve ayrı kanat */
    turna(o) { o.renk(B, OZ2); for (const s of [-1, 1]) { uc(o, [0, 0, -.55], [s * .20, .16, 0], [0, .30, .1]); uc(o, [0, 0, .55], [s * .20, .16, 0], [0, .30, -.1]); uc(o, [0, 0, -.55], [0, 0, .55], [s * .20, .16, 0]); uc(o, [0, .02, .38], [s * .06, .1, .5], [0, .92, 1.0]); uc(o, [0, .02, -.38], [s * .06, .1, -.5], [0, .78, -1.15]); uc(o, [0, .92, 1.0], [s * .05, .80, .98], [0, .66, 1.36]); } }, kanat(o) { o.renk(B, OZ2); uc(o, [.10, .18, -.42], [.10, .18, .42], [1.25, .30, -.05]); uc(o, [.10, .18, .42], [1.25, .30, -.05], [.62, .34, .34]); }, ip(o) { o.renk('#ffffff', MAT).sil(0, 0, 0, .014, .014, 1, 4); },
    /** Fırıldak: çubuk ve dönen yüz */
    cubuk(o) { o.renk('#e2c08a', LAKE).yat(0, .09, 0, .08, 4.0, 'z', 10); }, cubukDik(o) { o.renk('#e2c08a', LAKE).sil(0, 0, 0, .09, .08, 4.4, 10); }, yuz(o) { for (let i = 0; i < 4; i++) o.iken(M.dy(i * PI / 2), q => { q.renk(SEN[i * 2 % 7], OZ2); uc(q, [0, .10, 0], [0, .06, -1.35], [.92, .26, -.92]); q.renk('#ffffff', OZ2); uc(q, [0, .12, 0], [.92, .26, -.92], [.52, .42, -.40]); }); o.renk('#ffd23a', LAKE).top(0, .16, 0, .15, 12, 8); },
    /** Kâğıt tekne */
    tekne(o) { const c = '#ffffff'; o.renk(B, OZ2); for (const s of [-1, 1]) { o.dort([[-1.7, .80, s * .08], [1.7, .80, s * .08], [1.0, 0, s * .42], [-1.0, 0, s * .42]], [0, .4, s]); } o.renk(c, OZ2); for (const s of [-1, 1]) uc(o, [-.95, .55, s * .30], [.95, .55, s * .30], [0, 1.75, 0]); },
    /** El ele kâğıt çocuklar: tek şeritten kesilmiş */
    cocuklar(o) { for (let i = 0; i < 7; i++) { const x = (i - 3) * 1.22, c = SEN[i], z = (i % 2 ? .10 : -.10); o.iken(M.zincir(M.tasi(x, 0, z), M.dx(PI / 2), M.olc(1, 1, -1)), q => { q.renk(c, OZ2); const e = i % 2; kesme(q, e ? [[-.18, .62], [.18, .62], [.46, 1.35], [.22, 1.40], [.20, 1.86], [-.20, 1.86], [-.22, 1.40], [-.46, 1.35]].map(([a, b]) => [a, b - .55]) : [[-.24, .0], [-.05, .0], [0, .5], [.05, .0], [.24, .0], [.25, .95], [.22, 1.31], [-.22, 1.31], [-.25, .95]], -.02, .02); if (e) for (const s of [-1, 1]) q.k(s * .12, 0, .12, .12, .04, .34); q.k(-.40, 0, 1.16, .46, .04, .13).k(.40, 0, 1.16, .46, .04, .13); }); o.renk(['#f0b48a', '#dc9a6c', '#f4c39a'][i % 3], KAGIT).iken(M.zincir(M.tasi(x, 1.58, z), M.dx(PI / 2)), q => q.sil(0, -.02, 0, .27, .27, .05, 18)); o.renk(['#4a2c1c', '#d9902e', '#2c2230', '#8a4a22'][i % 4], KAGIT).iken(M.zincir(M.tasi(x, 1.66, z + .015), M.dx(PI / 2)), q => q.torna([[.30, -.04], [.31, .035], [.001, .035]], 14, PI, 2 * PI)); o.renk('#2a2a30', MAT); for (const s of [-1, 1]) o.top(x + s * .10, 1.55, z + .045, .032, 6, 5); o.renk('#c8443c', MAT).k(x, 1.43, z + .04, .11, .03, .02); } },
    afis(o) { const u = at('afis'), n = 10; o.renk('#fff', ATL).izgara(n, 1, (s, t) => { const i = Math.round(s * n); return [[(s - .5) * 6.2, .10 + (i % 2 ? .22 : 0), (t - .5) * 1.9], [(i % 2 ? 0 : 0), 1, .0], [u[0] + (u[2] - u[0]) * s, u[1] + (u[3] - u[1]) * t]]; }); },
    direk(o) { o.renk('#ffffff', LAKE).sil(0, 0, 0, .10, .08, 7.0, 12); o.renk('#ffd23a', LAKE).top(0, 7.1, 0, .20, 12, 9); o.renk('#e2c08a', KAGIT).k(0, .2, 0, 1.4, .4, 1.4, .04, 1); }, kumas(o) { const u = at('bayrak'); o.renk('#000000', BAYRAK).izgara(24, 12, (s, t) => [[s * 5.1, -t * 3.4, 0], [0, 0, 1], [u[0] + (u[2] - u[0]) * s, u[1] + (u[3] - u[1]) * t]]); },
    masaDirek(o) { o.renk('#ffffff', LAKE).yat(0, .12, 0, .06, 2.4, 'z', 10); }, masaBayrak(o) { const u = at('bayrak'); o.renk('#e2c08a', KAGIT).k(0, -.03, 0, 2.7, .04, 1.86, .02, 1); o.renk('#ffffff', ATL).levha(0, .0, 0, 2.55, 1.7, u); },
    makas(o) { for (const s of [-1, 1]) o.iken(M.dy(s * .24), q => { q.renk('#dfe6ec', METAL).k(1.1, .12 + s * .03, 0, 2.3, .05, .26, .02, 1); q.renk('#ff7a3c', LAKE).iken(M.zincir(M.tasi(-1.0, .14, -s * .30), M.dx(PI / 2)), w => w.halka(.42, .11, 22, 8)); q.k(-.3, .12, -s * .1, .8, .10, .18, .04, 1); }); o.renk('#dfe6ec', METAL).sil(.12, .2, 0, .09, .08, .04, 10); }, kalem1(o) { kalem(o, 4.2, .15, '#35b765', '#35b765'); }, kalem2(o) { kalem(o, 3.8, .15, '#ff7ab8', '#ff7ab8'); },
    kagitlar(o) { SEN.slice(0, 5).forEach((c, i) => { o.renk(c, OZ2).iken(M.zincir(M.tasi(i * .22, .02 + i * .035, i * .12), M.dy(i * .16 - .2)), q => q.k(0, 0, 0, 2.6, .025, 2.6)); }); }, ucak(o) { o.renk('#ffffff', OZ2); for (const s of [-1, 1]) { uc(o, [0, 0, 1.2], [s * .95, .16, -.8], [s * .06, .10, -.8]); uc(o, [0, 0, 1.2], [s * .06, .10, -.8], [0, -.34, -.7]); } },
    /** Arkada: kâğıttan tepeler, bulutlar, gökkuşağı */
    tepe(o) { const t = (r, y0, a, b, z, f) => { const l = [[-34, -1]]; for (let i = 0; i <= 40; i++) l.push([-34 + i * 1.7, y0 + a * sin(i * f + b)]); l.push([34, -1]); o.renk(r, KAGIT).iken(M.zincir(M.tasi(0, 0, z), M.dx(PI / 2), M.olc(1, 1, -1)), q => kesme(q, l, -.1, .1, [0, -1])); }; t('#57b86a', 1.5, .8, .4, 0, .34); t('#86cf6c', .7, .6, 2, 1.0, .47); }, gokkusagi(o) { SEN.slice(0, 6).forEach((c, i) => { const r = 7.2 - i * .62; o.renk(c, KAGIT).izgara(40, 1, (s, t) => { const a = PI * s, q = r - t * .62; return [[cos(a) * q, sin(a) * q, i * .02], [0, 0, 1]]; }); }); }, bulut(o) { o.renk('#ffffff', KAGIT); for (const [x, y, r] of [[0, 0, 1.0], [1.05, -.2, .72], [-1.1, -.22, .68], [.4, .35, .7]]) o.iken(M.zincir(M.tasi(x, y, r * .05), M.dx(PI / 2)), q => q.sil(0, 0, 0, r, r, .08, 26)); o.k(0, -.62, 0, 2.6, .6, .08, .02, 1); },
  },
  kur(y) {
    const yt = y.yatay; y.koy('tepe', 0, -14.6, { ana: 1 }); y.koy('gokkusagi', yt ? 7.4 : 5, -16, { ana: 1 }); y.canli((ek, t) => { for (let i = 0; i < 4; i++) ek('bulut', mod(t * .22 + i * 9, 36) - 16, 5.2 + (i % 2) * 1.6, -15.4 + i * .3, { olc: 1 + (i % 3) * .25 }); }, 'ana');
    const [dx, dz, dol] = yt ? [1.6, -9.4, .92] : [-3.45, -5.4, .70]; y.koy('direk', dx, dz, { ana: 1, olc: [dol, yt ? .82 : .43, dol] }); y.koy('kumas', dx + .08, dz, { ana: 1, y: yt ? 5.7 : 2.75, olc: dol, e0: .75, tohum: .3 });
    y.koy('cocuklar', yt ? 3.2 : 1.95, yt ? -6.7 : -6.7, { ana: 1, olc: yt ? .98 : .42 }); y.koy('afis', ...(yt ? [-2.75, -8.6] : [1.82, -5.6]), { ana: 1, olc: yt ? .84 : .47, yat: yt ? 1.1 : .75, y: yt ? 1.7 : .8 });
    // Oyunda: tarih afişi ve bayrak göstergelerin dışında, iki boyda da bütün
    if (y.sik !== 'yok') { const [a, b] = yt ? [[-.2, 5.36, .62], [-5.8, 5.2, .74]] : y.sik ? [[.82, -5.22, .48], [-1.45, -5.22, .50]] : [[-.35, -5.65, .56], [-3.3, -5.7, .72]]; y.koy('afis', a[0], a[1], { oyun: 1, olc: a[2], yat: .12, y: .16 }).koy('masaBayrak', b[0], b[1], { oyun: 1, olc: b[2], yat: .20, y: .20 }); }
    else y.koy('masaBayrak', -6.72, 5.1, { oyun: 1, olc: .78, yat: .12, y: .20 }).koy('afis', -6.72, 7.1, { oyun: 1, olc: .47, yat: .12, y: .16 });
    y.koy('cocuklar', yt ? .2 : 1.2, yt ? -5.05 : 9.9, { oyun: 1, olc: yt ? .72 : .62, yat: -.95, y: .12 });
    // İplerde kanat çırpan turnalar
    const T = yt ? [[-9.0, -6.9, 1.6, 4], [-7.2, -7.4, 1.6, 0], [6.2, -6.4, 1.2, 5], [10.4, -5.6, 1.0, 2], [12.9, -7.2, 2.3, 3]] : [[.6, -8.6, 1.2, 4], [4.9, 11.0, 1.2, 0], [-4.4, 11.4, 1.4, 2]]; y.canli((ek, t) => { T.forEach(([x, z, h, r], i) => { const a = sin(t * 2.6 + i * 1.7), hh = h + a * .14, d = sin(t * .3 + i) * .5 + .6, o = { olc: 1.05, don: d, renk: R[r] }; ek('turna', x, hh, z, o); ek('kanat', x, hh, z, { ...o, yan: a * .45 + .1 }); ek('kanat', x, hh, z, { ...o, yan: -(a * .45 + .1), olc: [-1.05, 1.05, 1.05] }); ek('ip', x, hh + .3, z, { olc: [1, 9, 1] }); }); });
    const F = yt ? [[11.7, 5.2, .5, 1], [12.7, -2.4, -.3, .8], [-11.6, -3.4, .4, .9]] : [[5.4, 2.2, .3, .7], [3.6, 13.2, .2, .9], [-5.7, -1.6, .2, .7]]; y.canli((ek, t) => F.forEach(([x, z, d, o], i) => { ek('cubuk', x + sin(d) * 2 * o, .02, z + cos(d) * 2 * o, { don: d, olc: o }); ek('yuz', x, .16, z, { don: -t * (.8 + i * .25) + i, olc: o }); }));
    y.iki('tekne', [10.2, 7.3, { don: .4, renk: R[4] }], [-3.4, 13.6, { don: .4, renk: R[4] }]); y.iki('makas', [5.2, 6.0, { don: .1, oyun: 1, olc: .7 }], [1.6, 11.8, { don: -.3, olc: .85 }]); y.iki('kalem1', [-3.0, 7.2, { don: .1, oyun: 1 }], [-5.4, 9.6, { don: 1.2, olc: .7 }]); y.iki('kalem2', [6.4, 7.0, { don: -.24, oyun: 1 }], null); y.iki('kagitlar', [10.5, -4.0, { don: .3, olc: .62 }], [-.6, 12.8, { don: .3, olc: .8 }]);
    // Arada bir kâğıt uçak geçer
    y.canli((ek, t) => { const u = mod(t, 11); if (u < 4.4) { const s = u / 4.4, x = -15 + s * 31, h = 3.4 + sin(s * PI * 2) * 1.0, z = -5.4 + sin(s * PI) * -2.2; ek('ucak', x, h, z, { don: PI / 2 + cos(s * PI) * .25, yat: -cos(s * PI * 2) * .3, yan: sin(s * 9) * .25, olc: .9 }); } });
  },
};
