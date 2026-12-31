// Denizaltı: perçinli bakır gövde, pirinç çerçeveli lombozlar. Dışarıda gözlüklü bir balina yavaşça geçer; kumanda bölmesinde sonar döner.
import { salon, yol, dai, elips, kutu, gec, yaz, zar, parca, gozluklu, PI, TAU, cos, sin } from './salon-cizim.js?v=23'; import { T } from './dil.js?v=23';
const kadran = (x, a, b, r, yazi, renk = '#f6ead0') => { dai(x, a, b, r, gec(x, a - r * .3, b - r * .4, r * 1.7, ['#ffe2a0', '#c98a34', '#6d4212'])); dai(x, a, b, r * .8, renk, '#4d300f', r * .05); for (let i = 0; i <= 20; i++) { const q = PI * .75 + i / 20 * PI * 1.5, k = i % 5 ? .66 : .56; x.beginPath(); x.moveTo(a + cos(q) * r * .72, b + sin(q) * r * .72); x.lineTo(a + cos(q) * r * k, b + sin(q) * r * k); x.strokeStyle = i > 15 ? '#c4301f' : '#2b2320'; x.lineWidth = r * (i % 5 ? .025 : .05); x.stroke(); } yaz(x, yazi, a, b + r * .42, r * .2, '#2b2320'); };
export const SALON = salon({
  cuha: '#0f6fae', ah: ['#3a1a0c', '#a65a2a'], sedef: '#ffe0a0', metal: '#e3a44c', lam: [1.12, .98, .76], gok: [.10, .21, .25], yer: [.05, .10, .11], serit: [0, 0, 0], gece: '#0f7fb0', kap: '#c17a35', yazi: 1, zemin: ['#1d5563', '#06202d'],
  baslik: [[.02, .22], [.05, .215], [.075, .19], [.08, .13], [.11, .12], [.15, .07], [.17, .02], [.175, 0]],
  amblem(x) { x.beginPath(); x.moveTo(0, -78); x.lineTo(0, 74); x.moveTo(-38, -40); x.lineTo(38, -40); x.moveTo(-74, 22); x.quadraticCurveTo(-62, 74, 0, 80); x.quadraticCurveTo(62, 74, 74, 22); x.moveTo(-92, 40); x.lineTo(-74, 20); x.lineTo(-54, 38); x.moveTo(92, 40); x.lineTo(74, 20); x.lineTo(54, 38); x.stroke(); x.beginPath(); x.arc(0, -96, 18, 0, TAU); x.stroke(); },
  levha(x) {
    const r = zar(5);
    // balina: sola bakar
    parca(x, 0, 0, 1060, 460, () => {
      yol(x, 'M790 210C880 214 930 190 966 128C980 100 1010 84 1046 92C1030 128 1010 150 992 178C1018 196 1036 226 1040 262C1004 262 978 244 960 222C930 262 860 292 780 300Z', gec(x, 0, 100, 0, 290, ['#3f7fa6', '#21506f']));
      yol(x, 'M24 236C30 120 190 66 400 70C600 74 760 150 866 214C800 320 600 372 380 372C180 372 40 340 24 236Z', gec(x, 0, 70, 0, 380, ['#5fa3c6', '#3a789d', '#24587a']));
      yol(x, 'M30 262C120 286 300 288 470 262C560 250 640 254 700 280C620 350 480 372 380 372C180 372 52 340 30 262Z', gec(x, 0, 250, 0, 372, ['#e9f7f7', '#a9d3dc']));
      for (let i = 0; i < 9; i++) yol(x, `M${70 + i * 26} ${284 + i * 4}C${190 + i * 30} ${330 + i * 2} ${330 + i * 26} ${338 - i * 3} ${440 + i * 24} ${300 - i * 3}`, 0, '#7fb3c2', 3);
      yol(x, 'M330 300C360 360 430 420 520 436C520 390 480 320 430 284Z', gec(x, 330, 290, 500, 430, ['#3d7ea3', '#1d4a67'])); yol(x, 'M560 92C590 60 620 52 650 58C640 84 640 104 650 128Z', '#2f6b8f');
      yol(x, 'M34 250C120 268 200 266 262 240', 0, '#17405a', 6); for (let i = 0; i < 26; i++) elips(x, 250 + r() * 420, 90 + r() * 60, 3 + r() * 5, 2 + r() * 3, 'rgba(220,245,250,.35)'); gozluklu(x, 226, 186, 40, '#fffaf0', '#0e2230');
      dai(x, 160, 252, 13, 'rgba(255,150,150,.35)'); });
    // kadranlar
    kadran(x, 1180, 110, 104, T('BASINÇ', 'PRESSURE')); kadran(x, 1400, 110, 104, T('DERİNLİK', 'DEPTH'), '#e9f4ee'); kadran(x, 1600, 90, 84, T('HIZ', 'SPEED')); kadran(x, 1780, 90, 84, T('HAVA', 'AIR'), '#f3e6ea');
    // kapı: çarklı, yuvarlak köşeli
    parca(x, 1080, 230, 430, 700, () => { kutu(x, 6, 6, 418, 688, gec(x, 0, 0, 430, 0, ['#8a5526', '#e6a95a', '#7a4418']), 190); kutu(x, 34, 34, 362, 632, '#12343d', 164); kutu(x, 48, 48, 334, 604, gec(x, 48, 48, 382, 652, ['#4f98a0', '#2c6a75', '#1b4752']), 152); for (let i = 0; i < 26; i++) { const q = i / 26 * TAU, a = 215 + cos(q) * 176 * Math.min(1, 1 / Math.max(.001, Math.abs(cos(q)))) * (Math.abs(cos(q)) > .3 ? 1 : 3.33 * Math.abs(cos(q))), b = 350 + sin(q) * 316; dai(x, a, b, 8, '#ffd488', '#6d4212', 2); } dai(x, 215, 180, 82, gec(x, 190, 150, 120, ['#ffe2a0', '#b87528'])); dai(x, 215, 180, 60, gec(x, 190, 150, 90, ['#8fe6f0', '#1e7fa0', '#0d3f5a'])); yol(x, 'M176 160q22-26 50-26', 0, 'rgba(255,255,255,.75)', 9); yaz(x, T('SEFER 8', 'TRIP 8'), 215, 578, 34, '#ffe2a0'); });
    // kumanda masası
    parca(x, 1530, 230, 500, 330, () => { yol(x, 'M20 120H480L496 326H4Z', gec(x, 0, 120, 0, 326, ['#a4632f', '#5a2f13'])); yol(x, 'M44 26H456L486 128H14Z', gec(x, 0, 26, 0, 128, ['#356e78', '#204b55']), '#d99a48', 8); for (let i = 0; i < 24; i++) { const c = ['#ff6a4a', '#ffd35a', '#58e0a0', '#6fd6ff'][i * 7 % 4]; dai(x, 70 + (i % 12) * 33, 58 + Math.floor(i / 12) * 34, 9.5, c, '#122a30', 4); dai(x, 67 + (i % 12) * 33, 55 + Math.floor(i / 12) * 34, 3, '#fff'); } for (let i = 0; i < 5; i++) { kutu(x, 60 + i * 88, 170, 46, 100, '#2a1409', 8); kutu(x, 77 + i * 88, 178 + i * 13 % 40, 12, 60, '#ddd0b0', 5); dai(x, 83 + i * 88, 180 + i * 13 % 40, 17, gec(x, 78 + i * 88, 174 + i * 13 % 40, 24, ['#ff9a80', '#b8261a'])); } });
    // çark
    parca(x, 1530, 570, 300, 300, () => { x.translate(150, 150); for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * TAU / 6); kutu(x, -11, -128, 22, 128, gec(x, -11, 0, 11, 0, ['#b5792f', '#ffdc92', '#8f5a1c'])); x.restore(); } dai(x, 0, 0, 120, 0, '#6d4212', 38); dai(x, 0, 0, 120, 0, '#e0a045', 28); dai(x, -3, -4, 120, 0, '#ffe2a0', 7); dai(x, 0, 0, 34, gec(x, -8, -10, 44, ['#fff0c0', '#c98a34'])); });
    // yosun ve mercan şeridi
    parca(x, 0, 480, 1060, 300, (_, W, H) => { kutu(x, 0, 250, W, 60, '#0d4a5c'); for (let i = 0; i < 40; i++) { const a = i * W / 40, h = 90 + r() * 170; for (const k of [0, W, -W]) { x.beginPath(); x.moveTo(a + k - 9, H); x.bezierCurveTo(a + k - 34, H - h * .4, a + k + 30, H - h * .7, a + k + 4 * (i % 5) - 8, H - h); x.bezierCurveTo(a + k + 44, H - h * .7, a + k - 6, H - h * .4, a + k + 11, H); x.fillStyle = ['#0f5f6a', '#0c5160', '#15707a'][i % 3]; x.fill(); } } for (let i = 0; i < 16; i++) { const a = 30 + i * W / 16; dai(x, a, 272 + (i % 3) * 12, 22 + (i % 4) * 8, ['#a8436a', '#c9693f', '#7a4aa0', '#2f8f86'][i % 4]); } });
    kutu(x, 2024, 610, 8, 90, '#c4301f', 4); dai(x, 2028, 700, 8, '#2b2320');
    // küçük balık (sola bakar)
    parca(x, 1840, 570, 120, 70, () => { yol(x, 'M78 35L112 12V58Z', '#ffb14a'); elips(x, 46, 35, 42, 23, gec(x, 0, 12, 0, 58, ['#ffd98a', '#ff8f3f'])); dai(x, 26, 29, 7, '#fff', '#222', 2); dai(x, 24, 29, 3, '#111'); });
  },
  kart: [
    // dışarısı, iki yanda da: balina, iki sıra yosun, balık sürüsü
    ...[1, -1].flatMap(s => [
      [0, 1.5, s * 15, 'z', 5.2, 2.25, [0, 0, 1060, 460], [.55, .92, 1], (q, t) => { q.x = (t * .42 + (s > 0 ? 7 : 29)) % 40 - 20; q.y += .35 * sin(t * .35); q.a = .035 * sin(t * .9); q.o = .86; }],
      ...[0, 1].flatMap(w => [-1, 0, 1].map(n => [9 * (n + .5 - .37 * w), -.85 - .55 * w, s * (10.5 - 3.5 * w), 'Z', 4.5, 1.2, [0, 480, 1060, 300], .55 + .5 * w, (q, t) => { q.a = .02 * sin(t * .5 + n + w); q.o = .75 + .25 * w; }])),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const h = i * .377 % 1, r = i / 4 | 0; return [0, .55 + r * .6 + .42 * sin(i * 2.4), s * (7 + h * 3), 'z', .23, .135, [1840, 570, 120, 70], [.8, .95, 1], (q, t) => { q.x = (t * (.55 + .1 * h) + i * .42 + r * 7) % 18 - 9; q.y += .1 * sin(t * 1.4 + i); }, i > 3]; }),
    ]),
    // kumanda bölmesi: kadranlar, titreyen ibreleri, düğmeli masa
    ...[[-1.22, .98, .36, 1076, 6, 208], [1.22, .98, .36, 1296, 6, 208], [-2.12, .82, .28, 1516, 6, 168], [2.12, .82, .28, 1696, 6, 168]].flatMap(([z, y, r, a, b, w], i) => [[6.07, y, z, 'X', r, r, [a, b, w, w], [.82, .82, .72]], [6.06, y, z, 'X', r * .06, r * .72, [2020, 600, 16, 200], 1, (q, t) => { q.a = 2.2 + 1.5 * i + .35 * sin(t * (.8 + .3 * i) + i * 2); }]]),
    [6.05, -.32, 0, 'X', 1.35, .5, [1530, 230, 500, 330], [.72, .75, .67]],
    // su geçirmez kapı ve kendi kendine dönen çarkı
    [-6.07, .37, 0, 'x', .7, 1.15, [1080, 230, 430, 700], [.73, .77, .69]], [-6.05, .12, 0, 'x', .37, .37, [1530, 570, 300, 300], [.88, .9, .78], (q, t) => { q.a = sin(t * .3) * 1.4; }],
  ],
  isik: [0, 1, 2, 3].map(i => [-3.45 + i * 1.95, 1.86, i % 2 ? -2.72 : 2.72, .16, .55, .385, .21]),
  golge: `/* Lomboz mu: yan duvarda orta nokta ve yarıçap */
vec3 lomboz(float x,float yan){float k=.45+1.95*floor((x+.525)/1.95);if(yan>0.){if(x<-3.8)return vec3(-5.2,.72,.5);if(x<-.6)return vec3(-2.2,.86,1.12);return vec3(k,.72,.55);}if(abs(x-.45)<1.3)return vec3(.45,.86,1.12);return vec3(k,.72,.55);}
/* Dışarısı: derinlik ve su yüzünden süzülen ışık; canlılar kart listesinde (lomboz camında kartların sınırı uzağa çekilir) */
vec3 deniz(vec3 rd){float a=atan(rd.x,rd.z),y=rd.y;return mix(vec3(.008,.075,.16),vec3(.06,.50,.62),smoothstep(-.35,.5,y))+vec3(.25,.75,.75)*.24*smoothstep(.5,.95,gr(vec2(a*9.+y*2.5+uZaman*.07,uZaman*.05)))*smoothstep(-.25,.5,y);}
/* Metal: çevreyi yumuşak yansıtır */
vec3 metal(vec3 a,vec3 n,vec3 rd,float pr){vec3 r=reflect(rd,n);float s=.5+.5*r.y;return a*(vec3(.34,.42,.42)*s+vec3(1.,.72,.42)*pr*(pow(max(r.y,0.),6.)*1.9+.55*smoothstep(.15,.2,r.y)*smoothstep(.42,.3,r.y))+.10);}
float boruX(vec3 ro,vec3 rd,vec2 m,float r,out vec3 n){vec2 o=ro.yz-m,d=rd.yz;float a=dot(d,d),b=dot(o,d),h=b*b-a*(dot(o,o)-r*r);n=vec3(0);if(h<0.)return N;float t=(-b-sqrt(h))/a;n=vec3(0,(o+d*t)/r);return t>0.?t:N;}
vec3 mekan(vec3 ro,vec3 rd){const float K=1.81,Z=3.9,X=6.1;vec2 o=vec2((ro.y-.55)*K,ro.z),d=vec2(rd.y*K,rd.z);float a=dot(d,d),b=dot(o,d),t=(-b+sqrt(max(b*b-a*(dot(o,o)-Z*Z),0.)))/a,tx=(sign(rd.x)*X-ro.x)/rd.x,tz=rd.y<0.?(ZY-ro.y)/rd.y:N;float T=0.;vec3 c,p;
/* maden yüzey: rengi, yönü, parlaklığı, payı */vec3 mA=vec3(1.,.66,.28),mN=vec3(0,1,0);float mP=0.,mK=0.;
if(tz<min(t,tx)){t=tz;p=ro+rd*t;/* oluklu sac zemin */vec2 q=p.xz/.13;q=vec2(q.x+q.y,q.x-q.y)*.5;vec2 f=fract(q)-.5;float yon=mod(floor(q.x)+floor(q.y),2.);f=yon<.5?f:f.yx;float bu=al((length(f*vec2(1.,2.8))-.34)*.13,t);vec3 z=vec3(.085,.145,.155)*(.8+.4*gr(p.xz*4.3));z=mix(z,vec3(.21,.29,.29),bu*.75);z*=1.-.6*al(.775-abs(fract(p.x/1.55)-.5)*1.55-.012,t);z=mix(z,vec3(.45,.27,.11),cz(abs(p.z)-2.75,.05,t));vec2 I=yerI(p);c=z*(uLam*I.x*1.35+uGok*1.15*I.y);
/* lombozlardan düşen mavi ışık */float w=exp(-pow((p.x+2.6)*.62,2.))*smoothstep(.2,3.4,p.z)+.8*exp(-pow((p.x-.8)*.62,2.))*smoothstep(-.2,-3.4,p.z);c+=vec3(.05,.42,.5)*w*(.35+.9*pow(1.-abs(gr(p.xz*2.6+uZaman*.12)-gr(p.xz*3.1-uZaman*.10)),7.))*I.y*.62+vec3(.028,.105,.12)*pow(1.-abs(rd.y),4.)*I.y;}
else{bool uc=tx<t;t=min(t,tx);p=ro+rd*t;float s=uc?sign(rd.x):sign(p.z),y=p.y,x=p.x,th=atan((y-.55)*K,abs(p.z))*2.7;vec2 q=uc?vec2(p.z*s,y):vec2(x,th);float g1=fb(q*vec2(1.2,1.5));
if(uc){/* bölme duvarı */vec3 sac=vec3(.10,.27,.30)*(.75+.4*g1);float pl=abs(fract(q.x/1.3)-.5)*1.3;sac*=1.-.5*al(.65-pl-.014,t);vec2 rv=vec2(abs(pl-.56),abs(fract(q.y/.17)-.5)*.17);sac=mix(sac,vec3(.62,.44,.22),al(length(rv)-.021,t));sac=mix(sac,vec3(.50,.29,.11),al(abs(q.y+.32)-.05,t));if(q.y<-.32)sac=mix(sac,vec3(.20,.09,.04)*(.8+.5*gr(q*vec2(9.,2.))),.85);c=sac*(uLam*(.34+.5*exp(-pow(q.y-.35,2.)*1.6))+uGok*1.2);
/* +x: dönen sonar; −x: kapının iki yanında birer lomboz */vec2 g=s>0.?q-vec2(0,.92):vec2(abs(q.x)-1.75,q.y-.85);float l=length(g),R0=s>0.?.66:.52,R1=s>0.?.55:.40;if(l<R0){mK=al(R1-.012-l,t);mP=1.;mN=normalize(vec3(-.55*s,g.y,g.x*s)*vec3(1.,1.3,1.3));if(l<R1){vec3 e;if(s>0.){float an=atan(g.y,g.x),sw=fract((an-uZaman*1.1)/6.2832);e=vec3(.01,.10,.075)+vec3(.05,.85,.5)*(pow(sw,7.)*.75);e+=vec3(.1,.7,.4)*.45*(cz(l-.18,.005,t)+cz(l-.36,.005,t)+cz(g.x,.004,t)+cz(g.y,.004,t));for(int i=0;i<3*uBir;i++){float f=float(i);vec2 k=vec2(cos(f*2.3+.7),sin(f*2.3+.7))*(.2+.12*f);float yy=fract((atan(k.y,k.x)-uZaman*1.1)/6.2832);e+=vec3(.5,1.4,.8)*smoothstep(.045,.02,length(g-k))*pow(yy,2.5)*1.5;}}else e=vec3(.03,.32,.42)*(1.3+g.y);c=e;}}
c*=1.-.55*smoothstep(3.0,3.9,length(vec2(q.x,(q.y-.55)*K)));}
else{vec3 n=-normalize(vec3(0,(y-.55)*K*K,p.z));/* gövde: levhalar, kaburgalar, perçinler */
vec3 sac=mix(vec3(.11,.31,.34),vec3(.15,.40,.42),hs(vec2(floor(x/1.95+.5),floor(th/1.1)+s)))*(.72+.45*g1);float ek=abs(fract(th/1.1)-.5)*1.1;sac*=1.-.45*al(.55-ek-.012,t);sac=mix(sac,vec3(.62,.46,.24),al(length(vec2(abs(ek-.47),abs(fract(x/.16)-.5)*.16))-.017,t));
float kx=x-.45+.975,ka=abs(fract(kx/1.95)-.5)*1.95,kn=.975-ka;vec3 L=uLam*(.30+.55*exp(-pow(y-.2,2.)*1.1))+uGok*1.15;c=sac*L*(.55+.45*smoothstep(.0,.30,kn));
if(kn<.12){float e=(fract(kx/1.95+.5)-.5)*1.95/.12;mA=vec3(.78,.40,.18);mN=normalize(n+vec3(e*.9,0,0));mP=.8;mK=1.-al(length(vec2(abs(kn-.055),abs(fract(th/.19)-.5)*.19))-.02,t);c=vec3(1.,.72,.36)*.8;}
if(y>-.25){vec3 w=lomboz(x,s);vec2 g=vec2(x,y)-w.xy;float l=length(g),r0=w.z,cer=r0>1.?.17:.11;if(l<r0+cer){float e=(l-r0-cer*.5)/(cer*.5);vec2 gn=g/max(l,.01);float bn=r0>1.?20.:10.;mA=vec3(1.,.66,.28);mP=1.15;mN=normalize(n+vec3(gn.x,gn.y,0)*e*1.1);float an=atan(g.y,g.x)/6.2832*bn;mK=1.-al(length(vec2((abs(fract(an)-.5))*6.2832/bn*l,l-r0-cer*.5))-(r0>1.?.034:.024),t);c=vec3(1.,.82,.5)*.85;
if(l<r0){c=deniz(rd);T=60.;float ca=1.-l/r0;c*=.55+.6*smoothstep(0.,.22,ca);c+=vec3(.5,.85,.9)*.13*smoothstep(.06,.0,abs(l-r0*.84))*smoothstep(.2,1.,gn.y-gn.x*.4);mK=1.-al(l-r0+.012,t);if(r0>1.){float ci=min(abs(g.x),abs(g.y)),pi=max(al(ci-.032,t),cz(l-r0*.5,.022,t));if(pi>mK){mK=pi;if(pi>.5)T=0.;mN=normalize(n+vec3(step(abs(g.x),abs(g.y))*g.x,step(abs(g.y),abs(g.x))*g.y,0)*12.);}}}}}
c*=.62+.38*smoothstep(-.8,-.1,y);}}
/* tavandaki borular ve dirsek */
vec3 n;for(int i=0;i<4*uBir;i++){float f=float(i);vec2 m=i==0?vec2(2.02,2.25):i==1?vec2(2.2,1.88):i==2?vec2(2.02,-2.25):vec2(-.33,3.55);float r=i==0||i==2?.12:i==1?.075:.06;float u=boruX(ro,rd,m,r,n);if(u<t){vec3 q=ro+rd*u;if(abs(q.x)<X){float fx=fract(q.x/1.95+.25*f)-.5,fl=abs(fx)*1.95;mA=i==1?vec3(.75,.12,.07):i==3?vec3(.85,.62,.26):vec3(.86,.44,.20);mN=n;if(fl<.07){mN=normalize(n+vec3(sign(fx)*.8,0,0));mA=vec3(1.,.72,.34);}mA*=(1.05+.35*uLam)*(.8+.25*smoothstep(.07,.2,fl));mP=.8;mK=1.;t=u;T=0.;}}}
if(mK>0.)c=mix(c,metal(mA,mN,rd,mP),mK);c=kartlar(c,ro,rd,max(t,T))+parilti(ro,rd,t);
/* dışarının mavi ışığı içeri vurur */c+=vec3(.05,.34,.42)*.32*exp(-pow(yakin(ro,rd,vec3(-2.2,.86,3.7))*1.1,2.));return c;}`,
});
