// Karaoke barı: iç içe ışıklı kemerlerin önünde küçük bir sahne, ayna küreden dönen ışık benekleri, sözleri akan ekran ve neon tabelalar. Parlak zemin hepsini yansıtır.
import { salon, yol, dai, elips, kutu, gec, yaz, parca, gozluklu, PI, TAU, cos, sin } from './salon-cizim.js?v=23'; import { T } from './dil.js?v=23';
/** Neon boru: dışı renkli ve bulanık, içi beyaza yakın */
const neon = (x, d, c, w = 9) => { const p = new Path2D(d); x.lineCap = x.lineJoin = 'round'; x.save(); x.shadowColor = c; x.shadowBlur = 26; x.strokeStyle = c; x.lineWidth = w; x.stroke(p); x.stroke(p); x.restore(); x.strokeStyle = '#fff'; x.globalAlpha = .82; x.lineWidth = w * .36; x.stroke(p); x.globalAlpha = 1; };
const neonYaz = (x, t, a, b, boy, c) => { x.save(); x.font = `800 ${boy}px Unbounded, Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.shadowColor = c; x.shadowBlur = 28; x.strokeStyle = c; x.lineWidth = 9; x.strokeText(t, a, b); x.strokeText(t, a, b); x.shadowBlur = 0; x.strokeStyle = '#fff'; x.lineWidth = 2.6; x.strokeText(t, a, b); x.restore(); };
const daire = (a, b, r) => `M${a - r} ${b}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
const T_ = [1150, 0, 880, 230], GOZ = [350, 0, 520, 300], MIK = [0, 0, 340, 520], SEK = [350, 310, 300, 300], SIM = [660, 310, 210, 300], KOK = [880, 0, 260, 420];
/** Duvardaki neon: ışığı duvara eklenir */
const tabela = (x, y, z, yon, w, h, l, f) => [x, y, z, yon, w, h, l, 2.8, (q, t) => { q.o = .7; f?.(q, t); }];
export const SALON = salon({
  cuha: '#5b35d6', ah: ['#0d0a18', '#2a2148'], sedef: '#7df3ff', metal: '#ff5fc4', lam: [.92, .86, 1.12], gok: [.06, .04, .13], yer: [.07, .03, .12], serit: [1.3, .18, .95], gece: '#2a1470', kap: '#2a1a4e', yazi: 1, zemin: ['#3a1f6b', '#0a0618'],
  baslik: [[.012, .21], [.16, .2], [.172, .185], [.172, .02], [.166, 0]],
  amblem(x) { x.lineWidth = 9; x.beginPath(); x.arc(-26, -30, 44, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(-62, -4); x.lineTo(62, 92); x.moveTo(2, 4); x.lineTo(72, 80); x.moveTo(-62, -56); x.lineTo(6, 2); x.moveTo(-70, -34); x.lineTo(-22, 12); x.stroke(); },
  levha(x) {
    // tabelalar: mikrofon, gözlük, dudak yerine göz kırpan Nerd, şimşek, 8 top, yıldız, kokteyl
    parca(x, 0, 0, 340, 520, () => { neon(x, 'M108 76A74 74 0 1 1 214 178L190 196L90 98Z', '#ff3fa8', 12); neon(x, 'M96 104L70 128M84 122L186 220M70 128L168 226L190 196M168 226L64 470C58 486 74 494 82 480L190 196', '#35e8ff', 11); neon(x, 'M128 60L236 156M112 88L216 178M170 40L252 118M106 62C150 40 200 60 232 120', '#ff3fa8', 5); neon(x, 'M284 40l22 -20M300 90h30M250 24l6 -20', '#ffe14a', 9); });
    parca(x, 350, 0, 520, 300, () => { neon(x, daire(130, 160, 92) + daire(390, 160, 92) + 'M222 142Q260 112 298 142M40 130L12 104M480 130L508 104', '#35e8ff', 14); neon(x, daire(142, 166, 30), '#fff27a', 12); neon(x, 'M340 172Q390 126 440 172', '#fff27a', 14); });
    parca(x, 350, 310, 300, 300, () => { neon(x, daire(150, 150, 122), '#ff3fa8', 13); neon(x, daire(150, 150, 72), '#fff', 8); neon(x, daire(150, 124, 21) + daire(150, 172, 27), '#35e8ff', 10); });
    parca(x, 660, 310, 210, 300, () => { neon(x, 'M126 20L40 166H98L78 280L172 120H112Z', '#ffe14a', 12); });
    parca(x, 880, 0, 260, 420, () => { neon(x, 'M30 60H230L130 196ZM130 196V360M70 364H190', '#ff3fa8', 11); neon(x, 'M62 96H198', '#6dff9c', 8); neon(x, daire(198, 58, 26) + 'M160 120L236 14', '#ffe14a', 8); });
    parca(x, 1150, 0, 880, 230, () => { neonYaz(x, T('SÖZ SENDE', 'YOUR SONG'), 440, 116, 104, '#ff3fa8'); neon(x, 'M40 26H840M40 206H840', '#35e8ff', 8); });
    // ekranın sözleri; ikinci satır dolduruldukça parlar
    parca(x, 1150, 240, 880, 200, () => { yaz(x, T('Beyaz döndü, sekiz durdu', 'White went spinning, eight stood still'), 440, 54, T(50, 38), '#fff', { aile: 'Poppins, Arial, sans-serif' }); yaz(x, T('Aklım kaldı köşe cepte', 'My heart rolled down the corner hill'), 440, 144, T(50, 40), '#fff', { aile: 'Poppins, Arial, sans-serif' }); });
    // mikrofon ayağı
    parca(x, 880, 430, 150, 580, () => { yol(x, 'M75 120V552', 0, '#c9c4e8', 11); yol(x, 'M72 120V552', 0, '#fff', 3); elips(x, 75, 560, 62, 15, '#4a4270'); elips(x, 75, 555, 58, 11, '#8f86c4'); yol(x, 'M58 84L64 186H86L92 84Z', '#1d1836'); dai(x, 75, 50, 42, gec(x, 60, 34, 66, ['#fff', '#b7b2d8', '#4e477a'])); x.strokeStyle = 'rgba(30,24,60,.55)'; x.lineWidth = 2; for (let i = -3; i < 4; i++) { x.beginPath(); x.moveTo(75 + i * 12 - 20, 12); x.lineTo(75 + i * 12 + 20, 88); x.moveTo(75 + i * 12 + 20, 12); x.lineTo(75 + i * 12 - 20, 88); x.stroke(); } kutu(x, 36, 62, 78, 13, '#ff5fc4', 6); });
    // hoparlör
    parca(x, 1040, 450, 260, 420, () => { kutu(x, 0, 0, 260, 420, gec(x, 0, 0, 260, 0, ['#2a2150', '#15102c']), 18); kutu(x, 10, 10, 240, 400, '#0c0820', 12); for (const [b, r] of [[100, 62], [280, 98]]) { dai(x, 130, b, r, '#1d1740', '#ff5fc4', 6); dai(x, 130, b, r * .78, gec(x, 110, b - r * .4, r, ['#4a3f86', '#120d28'])); dai(x, 130, b, r * .28, gec(x, 122, b - 8, r * .4, ['#a79cf0', '#2a2158'])); } });
    // meyve suyu ve mikrofon duran sehpa
    parca(x, 1310, 450, 420, 330, () => { kutu(x, 20, 200, 380, 26, gec(x, 20, 0, 400, 0, ['#35e8ff', '#fff', '#ff5fc4']), 12); yol(x, 'M70 226L50 322M350 226L370 322', 0, '#8f86c4', 12); yol(x, 'M90 92H150L142 200H98Z', gec(x, 0, 92, 0, 200, ['#ff9a3c', '#ff3f7a'])); yol(x, 'M126 98L150 40L176 34', 0, '#fff', 7); dai(x, 92, 96, 20, '#ffe14a', '#ff9a3c', 5); yol(x, 'M270 110H326L320 200H276Z', gec(x, 0, 110, 0, 200, ['#6dff9c', '#1fb8a8'])); yol(x, 'M300 112L318 60', 0, '#fff', 7); yol(x, 'M176 190L232 176', 0, '#1d1836', 18); dai(x, 240, 174, 17, '#d8d4f4'); });
    // köşe koltuğu: dikişli sırt
    parca(x, 1310, 790, 720, 230, (_, W) => { kutu(x, 0, 20, W, 130, gec(x, 0, 20, 0, 150, ['#7a2bd0', '#3b1478']), 24); for (let i = 0; i < 9; i++) { kutu(x, 8 + i * 79, 28, 72, 116, gec(x, 0, 28, 0, 144, ['#a548ff', '#4d1a9c']), 20); dai(x, 44 + i * 79, 84, 5, '#ff9ae0'); } kutu(x, 0, 140, W, 62, gec(x, 0, 140, 0, 202, ['#8a35e0', '#34106a']), 18); kutu(x, 14, 202, W - 28, 10, '#ff5fc4', 5); });
  },
  kart: [
    tabela(5.36, 1.6, 0, 'X', 1.45, .38, T_), tabela(5.36, .74, 0, 'X', .62, .36, GOZ, (q, t) => { if (t * .13 % 1 > .92) q.o = .45 + .25 * sin(t * 40); }), tabela(5.36, .87, -2.26, 'X', .49, .75, MIK), tabela(5.36, .61, -1.25, 'X', .37, .37, SEK), tabela(5.36, .66, 1.26, 'X', .28, .4, SIM), tabela(5.36, .83, 2.28, 'X', .43, .7, KOK),
    tabela(-5.36, .97, -1.84, 'x', .49, .75, MIK), tabela(-5.36, 1.1, -2.95, 'x', .4, .4, SEK), tabela(-5.36, 1.4, .9, 'x', .45, .26, GOZ, (q, t) => { q.y += .03 * Math.abs(sin(t * 2.2)); }),
    tabela(-2.47, 1, -3.96, 'Z', .43, .7, KOK), tabela(0, 1.57, -3.96, 'Z', 1.45, .38, T_), tabela(2.65, 1.2, -3.96, 'Z', .45, .45, SEK),
    [-3.65, -.28, 3.6, 'z', .32, .52, [1040, 450, 260, 420], [.95, .62, 1.25]],
    [.3, -.28, 3.6, 'z', .32, .52, [1040, 450, 260, 420], [.95, .62, 1.25]],
    [-4.95, -.42, 1.4, 'x', 1.19, .38, [1310, 790, 720, 230], [1.05, .68, 1.38]],
    [2.9, -.42, 3.6, 'z', 1.19, .38, [1310, 790, 720, 230], [1.05, .68, 1.38]],
    [-3.4, -.42, -3.6, 'Z', 1.19, .38, [1310, 790, 720, 230], [1.05, .68, 1.38]],
    [-4.2, -.46, 1.5, 0, .43, .34, [1310, 450, 420, 330], 1.2],
    [2.8, -.46, 2.9, 0, .43, .34, [1310, 450, 420, 330], 1.2],
    [-1.25, .08, 3.1, 'z', .165, .64, [880, 430, 150, 580], [1.25, 1, 1.5]],
  ],
  golge: `const vec3 AY=vec3(-1.0,2.02,2.15);const vec3 PE=vec3(1.7,.10,.95),CA=vec3(.10,1.25,1.7),SA=vec3(1.7,1.15,.15);
/* Ayna küreden saçılan benekler */
/* w: beneğin sayısı, rengini verir */
vec4 benekV(vec3 p){vec3 d=normalize(p-AY);float a=atan(d.z,d.x)+uZaman*.16,b=asin(clamp(d.y,-1.,1.));float k=floor(b/.17);vec2 u=vec2(a/(.19/max(cos((k+.5)*.17),.25)),b/.17);vec2 i=floor(u),f=fract(u)-.5;f+=(hs(i)-.5)*.35;float h=hs(i+3.);return vec4(h<.45?PE:h<.8?CA:vec3(1.3,1.1,.9),1.)*(smoothstep(.20,.10,length(f))*step(.42,hs(i+7.))*(.55+.45*sin(uZaman*.7+hs(i)*20.)));}
vec3 benek(vec3 p){return benekV(p).rgb;}
vec3 led(float d,vec3 k){d=abs(d);return k*(exp(-d*d*2600.)*2.6+.20*exp(-d*7.)+.05*exp(-d*2.));}
vec3 mekan(vec3 ro,vec3 rd){const vec3 B=vec3(5.4,1.65,4.0);vec3 c0=vec3(0),kt=vec3(1),p;float tz=zemD(ro,rd,B.xz);
if(tz>0.){p=ro+rd*tz;vec2 I=yerI(p);vec2 q=abs(fract(p.xz/1.1)-.5)*1.1;float e=.55-max(q.x,q.y);c0=vec3(.020,.012,.045)*(uLam*I.x*2.2+uGok*5.*I.y);c0+=benek(p)*.16*I.y;/* masanın altından taşan ışık */float k=kut(p.xz,vec2(1.35,.72));c0+=mix(PE,CA,smoothstep(-1.4,1.4,p.x))*.20*exp(-max(k,0.)*2.6);c0*=1.-.4*al(e-.006,tz);kt=vec3(.14+.62*pow(1.-abs(rd.y),3.))*(.35+.65*I.y);TK=tz+3.;ro=p;rd.y=-rd.y;}
vec2 h=kutuI(ro-vec3(0,.85,0),rd,B);float t=h.x;p=ro+rd*t;vec3 c=vec3(0);float y=p.y,bw=0.;
if(h.y==1.){/* tavanda V biçimli ışık şeritleri */float v=p.x*.9+abs(p.z)*.75+uZaman*.10;float a=(fract(v/1.7)-.5)*1.7;vec3 k=mix(PE,CA,.5+.5*sin(p.x*.9));c=vec3(.018,.010,.04)+led(a,k)*.9; bw=.3;}
else{float u=h.y==0.?p.z*sign(p.x):-p.x*sign(p.z);/* duvar: altıgen paneller */vec2 q=vec2(u,y)*1.55,r=vec2(1.,1.7320508),a=mod(q,r)-r*.5,b=mod(q-r*.5,r)-r*.5,g=dot(a,a)<dot(b,b)?a:b;vec2 id=floor((q-g)*2.+.5);float hx=max(abs(g.x),dot(abs(g),vec2(.5,.8660254)));float ii=hs(id);c=mix(vec3(.030,.014,.075),vec3(.075,.026,.15),ii)*(.7+.7*smoothstep(.5,.1,hx));float yan=smoothstep(.72,1.,ii)*(.5+.5*sin(uZaman*.6+ii*60.));c+=yan*mix(PE,CA,step(.86,ii))*.16*smoothstep(.5,.25,hx);c*=1.-.75*al(.5-hx-.022,t);bw=.5;
c+=led(y-2.32,PE);c+=led(y+.62,CA)*.8;
if(h.y==2.&&p.z>0.){/* iç içe kemerler: pembe başlar, camgöbeğinde biter */vec2 w=vec2(p.x+1.7,y+.8);float l=w.y>1.35?length(vec2(w.x,w.y-1.35)):abs(w.x);if(l<2.25){float k=l/2.25;c=mix(vec3(.10,.01,.09),vec3(.01,.012,.05),k)*.9;for(int i=0;i<5*uBir;i++){float f=float(i),R0=2.12-f*.36;float na=.75+.25*sin(uZaman*1.6-f*1.1);float e=abs(l-R0);c+=mix(CA,PE,f/4.)*na*(exp(-e*e*2600.)*2.8+.13*exp(-e*14.));}c+=PE*.22*smoothstep(.75,.0,l);}}
if(h.y==0.&&p.x<0.){/* söz ekranı */vec2 q2=vec2(u+.9,y-.98);float d=kut(q2,vec2(1.45,.78));if(d<.09){c=vec3(.012);c+=led(d-.05,CA)*.7;if(d<0.){vec2 v=q2/vec2(1.45,.78);c=mix(vec3(.75,.10,.55),vec3(.08,.20,.75),.5+.5*sin(v.x*1.4+v.y*1.1+uZaman*.25))*(.45+.25*sin(length(v-vec2(.3,-.2))*9.-uZaman*1.2));vec2 s=vec2((q2.x+1.32)/2.64,(-.12-q2.y)/.60);vec4 k=res(vec4(1150,240,880,200),s,333.*(t+TK)*uPx);float dol=fract(uZaman*.09)*2.2;float on=s.y<.5?step(s.x,dol):step(s.x,dol-1.05);c=mix(c,mix(vec3(1.5),vec3(2.2,1.7,.25),on),k.a);}}}
/* ses çubukları: müzikle inip çıkar */if(y<.18&&!(h.y==2.&&p.z>0.&&abs(p.x+1.7)<2.25)){float n=floor(u/.17),f=abs(fract(u/.17)-.5)*.17,yk=(.18+.62*gr(vec2(n*.7,uZaman*1.3))*(.6+.4*sin(n*.5+uZaman)));float s=floor((y+.6)/.055);if(y>-.6&&(s+1.)*.055<yk&&f<.062&&fract((y+.6)/.055)>.22)c=mix(vec3(.03,.75,1.2),vec3(1.4,.08,.75),smoothstep(0.,.62,s*.055))*.55;}}
/* sahne ve önündeki ışık şeridi */
vec3 n;float sd=silD(ro,rd,vec3(-1.7,-.8,3.55),vec3(-1.7,-.56,3.55),1.55,n);if(sd<t){t=sd;p=ro+rd*t;if(n.y>.5){float l=length(p.xz-vec2(-1.7,3.55));c=vec3(.05,.02,.09)+led(l-1.47,SA)*.8+vec3(.5,.10,.45)*.35*exp(-l*1.2); bw=.5;}else c=vec3(.03,.012,.06)+led(p.y+.68,PE)*1.1;}




c+=benek(p)*bw;float T=t,ky=kureD(ro,rd,AY,.36);if(ky<t){T=ky;vec3 m=(ro+rd*ky-AY)/.36;float a=atan(m.z,m.x)+uZaman*.16,b=asin(m.y);float k=floor(b/.16);vec2 u=vec2(a/(.17/max(cos((k+.5)*.16),.2)),b/.16),i=floor(u),f=abs(fract(u)-.5);float w=hs(i);vec3 r=reflect(rd,normalize(m+(vec3(w,hs(i+3.),hs(i+5.))-.5)*.35));c=mix(vec3(.10,.08,.18),mix(PE,CA,step(.5,w)),smoothstep(.55,.9,gr(r.xy*3.+w*9.)))*(.6+1.1*smoothstep(-.3,.9,r.y));c+=vec3(2.4)*step(.93,hs(i+floor(uZaman*1.5)));c*=.35+.65*smoothstep(.5,.42,max(f.x,f.y));}
if(abs(ro.x+rd.x*((AY.z-ro.z)/rd.z)-AY.x)<.012&&ro.y+rd.y*((AY.z-ro.z)/rd.z)>AY.y+.3&&(AY.z-ro.z)/rd.z<t&&rd.z>0.)c=vec3(.5);
c+=vec3(.8,.6,1.)*.16*isin(ro,rd,AY,.6);
for(int i=0;i<AZC(4,2)*uBir;i++){float f=float(i),a=f*1.57+uZaman*.16;vec3 e=vec3(cos(a)*3.4,-2.9,sin(a)*2.6);c+=(i%2==0?PE:CA)*.075*huzme(ro,rd,AY,AY+e,.04,.42);}
return c0+kt*kartlar(c,ro,rd,T);}`,
});
