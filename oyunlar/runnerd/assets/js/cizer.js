// WebGL2 çizici: her örgü (mesh) bir kez yüklenir, her karede kopyaları (instance) tek çizimde gider. Yol ileride aşağı ve yana kıvrılır.
import { M, V, program, programBasla, doku, dogrusal } from './gl.js?v=25';

/** Köşedeki malzeme numaraları */
export const MAL = { mat: 0, boya: 1, parlak: 2, metal: 3, cam: 4, isik: 5, yazi: 6, yuz: 7, yaprak: 8, boyaParlak: 9, yol: 10, kaldirim: 11, zemin: 12, su: 13, cephe: 14, isikBoya: 15,
  // Yalnız şehirlerin gölgelendiricisinde (SEHIR): işlenmiş yüzeyler kopyanın boyasını alır, sonu S olanlar kendi renginde kalır. hale ve huzme toplanarak çizilen ışıktır
  tugla: 16, tas: 17, kiremit: 18, tahta: 19, siva: 20, desen: 21, yaziS: 22, hale: 23, tuglaS: 24, tasS: 25, kiremitS: 26, tahtaS: 27, sivaS: 28, desenS: 29, huzme: 30 };

const ORTAK = `precision highp float; precision highp int; precision highp sampler2DShadow;
uniform mat4 uVP, uIM; uniform vec3 uGoz, uGun, uGunR, uGok, uYer, uSis, uUst; uniform vec2 uBuk; uniform float uZ, uS, uGece, uGolgeN, uKar; uniform vec3 uLamba, uNeonA, uNeonB, uUfukR, uGokE; /* uGokE: şehrin gökyüzü parçasına mekândan giden üç sayı */
#ifdef SEHIR
uniform float uSisK; uniform vec3 uUfukK;
#endif
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*gr(p);p=p*2.03+17.1;a*=.5;}return s;}
vec3 cik(vec3 c){c=max(c,0.);c=c/(1.+max(max(c.r,c.g),c.b)*.12);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;

const VS = ORTAK + `
in vec3 aP, aN; in vec2 aU; in vec4 aC; in vec4 iA, iB, iC, iT; out vec3 vP, vN; out vec2 vU; out vec4 vG; flat out float vM; out vec3 vC; out float vA;
#ifdef SEHIR
out vec3 vL, vK;
#endif
void main(){vec4 p=vec4(aP,1.);vec3 w=vec3(dot(iA,p),dot(iB,p),dot(iC,p));int m=int(aC.w+.5);if(m==8){float q=hs(floor(aP.xz*2.));w.x+=sin(uZ*1.7+w.z*.6+q*6.)*.05*aU.y;w.y+=sin(uZ*2.3+q*9.)*.03*aU.y;}

#ifdef SEHIR
if(m==23){w.xy+=aN.xy;w.z+=.2;}vL=aP;vK=aN;
#endif
vP=w;vN=normalize(vec3(dot(iA.xyz,aN),dot(iB.xyz,aN),dot(iC.xyz,aN)));vU=aU;vM=aC.w;vC=(m==1||m==9||(m>=10&&m<23))?aC.rgb*iT.rgb:aC.rgb;vA=iT.w;vG=uIM*vec4(w+vN*.035,1.);
float d=max(0.,-w.z-3.);gl_Position=uVP*vec4(w.x+d*d*uBuk.x,w.y-d*d*uBuk.y,w.z,1.);}`;

const FS = ORTAK + `
in vec3 vP, vN; in vec2 vU; in vec4 vG; flat in float vM; in vec3 vC; in float vA; out vec4 oR; uniform sampler2D uAtlas, uYuz; uniform sampler2DShadow uGolge;
#ifdef SEHIR
in vec3 vL, vK; uniform sampler2D uTabela;
/* Yüzeydeki yer: parçanın baktığı yöne göre, metreyle */
vec2 yz(){vec3 k=abs(vK);return k.y>.7?vL.xz:k.x>k.z?vL.zy:vL.xy;}
float derz(vec2 q,float e){vec2 f=abs(fract(q)-.5),w=fwidth(q);vec2 g=smoothstep(vec2(.5-e)-w,vec2(.5-e)+w*.4,f);return max(g.x,g.y)*clamp(1.25-max(w.x,w.y)*1.9,0.,1.);}
float cizgi(float ser,float aa,float w){return smoothstep(w+aa,w-.02,ser);}
/*TANIM*/
#endif
float golge(){if(uGolgeN<.5)return 1.;vec3 q=vG.xyz*.5+.5;if(q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>1.)return 1.;float s=0.,e=1./uGolgeN;q.z-=.0012;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uGolge,vec3(q.xy+vec2(i,j)*e*1.15,q.z));s/=9.;float k=smoothstep(30.,42.,-vP.z);return mix(s,1.,k);}
/* Gece sokak lambaları: 14 metrede bir, iki yanda */
vec3 lamba(vec3 p,vec3 n,float s){if(uGece<.02)return vec3(0.);vec3 r=vec3(0.);float k=floor(s/14.);for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec3 d=vec3(j==0?-4.1:4.1,4.3,-((k+float(i))*14.+7.*float(j)-uS))-p;float u=dot(d,d);r+=uLamba*(max(dot(n,d/sqrt(u)),0.)*.8+.2)*14./(u+9.);}return r*uGece;}
float izgara(vec2 p,float e){vec2 f=abs(fract(p)-.5);float w=max(fwidth(p.x),fwidth(p.y))*1.2;return smoothstep(.5-e-w,.5-e+w*.3,max(f.x,f.y))*clamp(1.-w*1.6,0.,1.);}
void main(){int m=int(vM+.5);bool cep=m==14;if(cep)m=4;vec3 n=normalize(vN),v=normalize(uGoz-vP),c=vC;if(cep)c*=vec3(.22,.28,.36);vec3 cam=c;if(dot(n,v)<0.&&m!=8)n=-n;float s=uS-vP.z,par=0.,isi=0.,puruz=24.,yuzey=1.;float uzak=length(uGoz-vP);
#ifdef SEHIR
if(m==23||m==30){float k=m==23?max(0.,1.-length(vU)):(1.-abs(vU.x))*(1.-vU.y);k*=k;k*=exp(-pow(max(uzak-26.,0.)*.0125*uSisK*.7,1.6))*smoothstep(.6,3.,uzak);oR=vec4(pow(vC,vec3(.4545))*k,1.);return;}
if(m>=24)m-=8;
if(m>=16&&m<22){vec2 p=yz();float yak=clamp(1.35-uzak*.022,0.,1.);
if(m==16){vec2 q=p*vec2(2.3,5.6);q.x+=.5*mod(floor(q.y),2.);c*=1.+(.42*hs(floor(q))-.2)*yak;c=mix(c,c*1.3+.05,derz(q,.07)*.8);}
else if(m==17){vec2 q=p*vec2(1.05,1.9);q.x+=.37*mod(floor(q.y),3.);c*=1.+(.34*hs(floor(q)+3.)-.17)*yak;c*=.9+.2*fb(p*2.6);c*=1.-.42*derz(q,.045);}
else if(m==18){float o=abs(fract(p.x*2.6)-.5)*2.,r=fract(p.y*2.);c*=1.+((.52+.62*sqrt(max(0.,1.-o*o)))-1.)*yak;c*=1.-.34*smoothstep(.78,1.,r)*yak;c*=.9+.2*hs(floor(vec2(p.x*2.6,p.y*2.)));}
else if(m==19){float r=floor(p.y*3.1);c*=.84+.3*hs(vec2(r,floor(p.x*.3+hs(vec2(r,4.))*3.)));c*=1.-.45*smoothstep(.42,.5,abs(fract(p.y*3.1)-.5))*yak;c*=1.+(.26*gr(vec2(p.x*1.6,p.y*28.))-.13)*yak;}
else if(m==20){c*=.88+.24*fb(p*.9+vA*9.);c*=mix(.8,1.,smoothstep(0.,1.3,vL.y+.3*fb(p*2.)));}
else{/*DESEN*/}m=0;}
if(m==22){vec4 t=texture(uTabela,vU);c=t.rgb;par=.12;isi=uGece*.62;}
else
#endif
if(m==6){vec4 t=texture(uAtlas,vU);c=t.rgb;par=.12;isi=uGece*.55;}
else if(m==7){vec4 t=texture(uYuz,vU);c=mix(c,t.rgb,t.a);par=.18;}
else if(m==4){vec2 q=floor(vU);float a=hs(q+floor(vA*97.)+.5),yan=step(.42,a);vec2 f=fract(vU);float cr=step(.47,abs(f.x-.5))+step(.48,abs(f.y-.5));vec3 g=mix(uSis,uUst,.35+.5*f.y);c=mix(cam*.35+g*.35,cam*.12,uGece*.6);c+=smoothstep(.02,.0,abs(fract(f.x*.8+f.y*.5+.3)-.5)-.09)*.10*(1.-uGece);vec3 ic=mix(uLamba*vec3(1.,.95,.75),uLamba*.7+.3,hs(q+3.));
#ifdef RENKLICAM
if(hs(q+21.)>.62)ic=hs(q+33.)>.5?uNeonA:uNeonB;
#endif
c=mix(c,ic*(.75+.35*f.y),yan*uGece*.95);isi=yan*uGece;par=.35;puruz=60.;if(cep){vec2 w=fwidth(vU)*.7;vec2 k2=smoothstep(vec2(.31,.29)-w,vec2(.31,.29)+w,abs(f-.5));float d=max(k2.x,k2.y);c=mix(c,vC,d);isi*=1.-d;par*=1.-d;}}
else if(m==10){float x=vP.x;int st=int(vA+.5);float ser=min(abs(abs(x)-1.15),9.),aa=fwidth(x);
#ifdef SEHIR
if(st<0)c*=1.;
/*YOL*/
#else
if(st==0){vec2 q=vec2(x*2.6,s*2.35);q.x+=.5*mod(floor(q.y),2.);float h=hs(floor(q));c*=.86+.26*h*clamp(1.4-uzak*.02,0.,1.);c*=1.-.3*izgara(q,.075);float cz=smoothstep(.07+aa,.05,ser)*step(.42,fract(s/3.4));c=mix(c,vec3(.93,.88,.76),cz*.8);}
else if(st==1){c*=.92+.16*fb(vec2(x*3.,s*1.4));float r=min(abs(abs(x)-.55),min(abs(abs(x)-1.75),abs(abs(x)-2.85)));float ry=smoothstep(.12+aa,.09,r),ic=smoothstep(.055+aa,.035,r);c=mix(c,vec3(.10,.095,.1),ry*.75);c=mix(c,vec3(.62,.64,.68),ic);par=ic*.9;float tr=smoothstep(.0,.06,.16-abs(fract(s/1.5)-.5))*step(abs(abs(x)-1.15),.0);}
else if(st==2){vec2 q=vec2(x*.8,s*.8);float dal=sin(s*.9+sin(x*2.732)*1.15);c=mix(c,c*vec3(.62,.72,.80),smoothstep(-.08,.08,dal)*.75);c*=1.-.16*izgara(q*1.25,.04);float cz=smoothstep(.06+aa,.04,ser);c=mix(c,vec3(1.,.97,.9),cz*.65);}
else if(st==6){c*=.88+.2*fb(vec2(x*4.,s*2.));c*=1.-.45*smoothstep(.485,.495,abs(fract(s/11.)-.5));float cz=smoothstep(.075+aa,.05,ser)*step(.4,fract(s/4.2));c=mix(c,vec3(1.,.95,.8),cz*.85);c=mix(c,vec3(1.,.66,.08),smoothstep(.075+aa,.05,abs(abs(x)-3.35))*.85);}
else if(st==7){c*=.76+.45*fb(vec2(x*2.2,s*1.1));float ot=smoothstep(.34,.12,ser+.3*(gr(vec2(x*9.,s*3.))-.5))+smoothstep(2.9,3.5,abs(x)+.5*(gr(vec2(x*5.,s*2.))-.5));c=mix(c,vec3(.13,.30,.05)*(.7+.7*gr(vec2(x*14.,s*8.))),clamp(ot,0.,1.)*.92);c=mix(c,c*1.5+.05,step(.94,hs(floor(vec2(x*5.,s*5.))))*.5*clamp(1.-uzak*.03,0.,1.));}
else if(st==8){vec2 q=vec2(x*.87,s*.8);q.x+=.5*mod(floor(q.y),2.);c*=.84+.28*hs(floor(q));c*=1.-.26*izgara(q,.035);c*=.92+.16*fb(vec2(x*3.,s*3.));float cz=smoothstep(.08+aa,.05,ser)*step(.45,fract(s/3.));c=mix(c,vec3(.62,.20,.09),cz*.7);}
else if(st==9){float t=s*3.,h=hs(vec2(floor(t),floor(x*.4+hs(vec2(floor(t),3.))*2.)));c*=.78+.34*h;c*=1.-.5*smoothstep(.43,.5,abs(fract(t)-.5))*clamp(1.4-uzak*.035,0.,1.);float cz=smoothstep(.09+aa,.06,ser)*step(.35,fract(s/2.8));c=mix(c,mod(floor(s/2.8),2.)<1.?vec3(.85,.10,.12):vec3(1.,.70,.08),cz*.9);}
else{c*=.85+.3*fb(vec2(x*2.,s*1.1));float cz=smoothstep(.06+aa,.035,ser)*step(.5,fract(s/3.));vec3 ne=x>0.?uNeonA:uNeonB;c=mix(c,ne,cz);isi=cz*.9;par=.55;puruz=14.;}
#endif
float kn=smoothstep(3.62,3.5,abs(x));c*=.72+.28*kn;}
else if(m==11){vec2 q=vP.xz*vec2(1.4,1.);q.y=s*1.4;float h=hs(floor(q));
/*KALDIRIM*/
c*=.93+.12*h;c*=1.-.17*izgara(q,.045);}
else if(m==12){
/*ZEMIN*/
c*=.86+.28*fb(vec2(vP.x*.7,s*.7));}
else if(m==13){vec2 q=vec2(vP.x,s);float d=fb(q*vec2(.35,.9)+uZ*vec2(.25,.12)),e=fb(q*vec2(.9,2.2)-uZ*vec2(.3,.2));n=normalize(vec3((d-.5)*.5,1.,(e-.5)*.7));c=mix(c,c*1.7+.04,smoothstep(.52,.78,e));c+=smoothstep(.70,.74,e+d*.18)*.32;vec3 r=reflect(-v,n);c=mix(c,mix(uSis,uUst,clamp(r.y,0.,1.)),.22+.4*pow(1.-max(dot(n,v),0.),4.));par=.9;puruz=120.;}
else if(m==5||m==15){isi=1.;}
else if(m==2||m==9){par=.45;puruz=48.;}
else if(m==3){par=1.;puruz=40.;}
else if(m==8){yuzey=.75+.4*vU.y;}
if(uKar>.01&&vA>-.5&&m<10&&m!=5&&m!=6&&m!=7){float k=smoothstep(.36,.7,n.y+(gr(vec2(vP.x,s)*1.7+vP.y)-.5)*.45)*uKar;c=mix(c,vec3(.88,.93,1.),k);par*=1.-k*.7;}
float nl=dot(n,uGun),g=nl>-.15?golge():1.;float l=smoothstep(-.12,.75,nl)*g;if(m==8)l=mix(l,g,.35);vec3 cev=mix(uYer,uGok,n.y*.5+.5);float ao=mix(.72,1.,smoothstep(0.,1.1,vP.y+(m>=10?2.:0.)));
vec3 r=c*(uGunR*l+cev*ao+lamba(vP,n,s))*yuzey;vec3 h=normalize(uGun+v);r+=uGunR*par*g*pow(max(dot(n,h),0.),puruz)*.7;float fr=pow(1.-max(dot(n,v),0.),3.);if(m==3||m==4||par>.4)r+=mix(uSis,uUst,clamp(reflect(-v,n).y*.5+.5,0.,1.))*(m==3?.22+.3*fr:.10+.25*fr)*(m==3?vC*1.6:vec3(1.))*(1.-uGece*.5);
if(m<10)r+=cev*fr*.16;r=mix(r,c*1.25,isi);
#ifdef SEHIR
float sis=1.-exp(-pow(max(uzak-26.,0.)*.0125*uSisK*(vA<-1.5?.5:1.),1.6));
#else
float sis=1.-exp(-pow(max(uzak-26.,0.)*.0125,1.6));
#endif
r=mix(r,uSis,clamp(sis,0.,1.));oR=vec4(cik(r),1.);}`;

const GVS = ORTAK + `in vec3 aP; in vec4 iA, iB, iC; void main(){vec4 p=vec4(aP,1.);gl_Position=uIM*vec4(dot(iA,p),dot(iB,p),dot(iC,p),1.);}`, GFS = `precision mediump float; void main(){}`;

const SVS = `precision highp float; out vec2 vQ; void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vQ=p;gl_Position=vec4(p,.99999,1.);}`;
const SFS = ORTAK + `in vec2 vQ; out vec4 oR; uniform mat4 uTVP; uniform sampler2D uUfuk; uniform float uUfukT, uDeniz;
void main(){vec4 a=uTVP*vec4(vQ,1.,1.),b=uTVP*vec4(vQ,-1.,1.);vec3 d=normalize(a.xyz/a.w-b.xyz/b.w);float y=d.y+.115,t=clamp(y/.62,0.,1.);vec3 c=mix(uSis,uUst,pow(t,.62));float g=dot(d,uGun);
c+=uGunR*(smoothstep(.9965,.9972,g)*.9+pow(max(g,0.),24.)*.22)*(1.-uGece*.35);if(uGece>.02&&y>0.){vec2 q=vec2(atan(d.x,-d.z)*34.,d.y*38.);vec2 i=floor(q);float h=hs(i);vec2 o=vec2(hs(i+7.),hs(i+13.))-.5;float p=length(fract(q)-.5-o*.6);c+=step(.86,h)*smoothstep(.11,.0,p)*(.5+.5*sin(uZ*(1.+h*2.)+h*40.))*uGece*.9;}
if(d.y>-.02){vec2 q=d.xz/(d.y+.16)*.42+vec2(uZ*.006,0.);float f=fb(q*1.6)+.35*fb(q*4.2+3.);float k=smoothstep(.66,.73,f)*smoothstep(.0,.16,d.y);c=mix(c,mix(uSis*1.05+uGunR*.22,vec3(1.)*(1.-uGece*.86),.55),k*.86);}
float ac=atan(d.x,-d.z);
float az=ac*.62+.5+uUfukT,v=(y+.012)/.165;if(v>0.&&v<1.){vec4 u=texture(uUfuk,vec2(az,1.-v));vec3 r=mix(uSis,mix(uUst*.62,vec3(.10,.08,.22),uGece*.75),.48-.2*v);r=mix(r,uUfukR,u.g*uGece*.9);c=mix(c,r,u.a*.92);}
c=mix(c,uSis,smoothstep(.012,-.03,y));oR=vec4(cik(c),1.);}`;

/** Şehirlerin gökyüzü: güneş, ay, yıldız ve bulut şehrin kendi parçasında (GOK) çizilir. Ufuk dokusu: kırmızı = ne kadar koyu (yakın), yeşil = yanan pencere, mavi = aydınlık yüz */
const SSFS = ORTAK + `in vec2 vQ; out vec4 oR; uniform mat4 uTVP; uniform sampler2D uUfuk; uniform float uUfukT;
float disk(float g,float r){float a=acos(clamp(g,-1.,1.));return smoothstep(r+.004,r-.002,a);}
float yildiz(float ac,float y,float sik){vec2 q=vec2(ac*34.,y*38.),i=floor(q);float h=hs(i);vec2 o=vec2(hs(i+7.),hs(i+13.))-.5;return step(1.-sik,h)*smoothstep(.12,.0,length(fract(q)-.5-o*.6))*(.5+.5*sin(uZ*(1.+h*2.)+h*40.));}
float bulut(vec3 d,float hiz,float az){vec2 q=d.xz/(max(d.y,-.02)+.16)*.42+vec2(uZ*hiz,0.);float f=fb(q*1.6)+.35*fb(q*4.2+3.);return smoothstep(az,az+.09,f)*smoothstep(.0,.16,d.y);}
/*GOKTANIM*/
void main(){vec4 a=uTVP*vec4(vQ,1.,1.),b=uTVP*vec4(vQ,-1.,1.);vec3 d=normalize(a.xyz/a.w-b.xyz/b.w);float y=d.y+.115,t=clamp(y/.62,0.,1.);vec3 c=mix(uSis,uUst,pow(t,.62));float g=dot(d,uGun),ac=atan(d.x,-d.z);
{
/*GOK*/
}
float az=ac*.62+.5+uUfukT,v=(y+.012)/.165;if(v>0.&&v<1.){vec4 u=texture(uUfuk,vec2(az,1.-v));vec3 r=mix(uSis,uUfukK,clamp(.12+.85*u.r-.12*v,0.,1.));r=mix(r,uSis*.35+uGunR*.6,u.b*(1.-uGece*.7));r=mix(r,uUfukR,u.g*max(uGece,.15)*.95);c=mix(c,r,u.a*.96);}
c=mix(c,uSis,smoothstep(.012,-.03,y));oR=vec4(cik(c),1.);}`;
/** Şehrin GLSL parçalarını yerine koyar: tanim, yol (st >= 20), kaldirim, zemin, desen, gokTanim, gok; cam: pencerelerden bir kısmı neon renginde yanar */
const giydir = (p, kaynak) => `#define SEHIR 1\n${p.cam ? '#define RENKLICAM 1\n' : ''}` + [['TANIM', 'tanim'], ['YOL', 'yol'], ['KALDIRIM', 'kaldirim'], ['ZEMIN', 'zemin'], ['DESEN', 'desen'], ['GOKTANIM', 'gokTanim'], ['GOK', 'gok']].reduce((s, [a, b]) => s.replace(`/*${a}*/`, () => p[b] || ''), kaynak);

const GOLGE = 2048;
export class Cizer {
  constructor(tuval, { golge = GOLGE } = {}) {
    this.tuval = tuval; const gl = this.gl = tuval.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 yok');
    this.golgeP = program(gl, GVS, GFS, 'golge'); this.giysi = {}; this.bosV = gl.createVertexArray(); this.o = {}; this.olcek = 1; this.golgeKur(golge);
  }
  /** Temanın gölgelendiricisini derlemeye başlar; parca yoksa oyunun kendi görünümü (İstanbul). Dönen işlev derleme bitti mi diye bakar. Şehirde yalnız kendi yolları derlenir */
  derle(ad, parca) { const gl = this.gl, g = this.giysi[ad] ||= parca ? [programBasla(gl, giydir(parca, VS), giydir(parca, FS), ad), programBasla(gl, SVS, giydir(parca, SSFS), ad + ' gök')] : [programBasla(gl, VS, FS, 'ana'), programBasla(gl, SVS, SFS, 'gök')]; return () => this.giysi[ad] !== g || g.every(p => p.p || p.hazir()); }
  /** Bundan sonraki kareler bu temanın gölgelendiricisiyle çizilir; kalan: bellekte tutulacak ötekiler */
  giy(ad, parca, kalan = []) { this.derle(ad, parca); const g = this.giysi[ad]; g.forEach((p, i) => { if (!p.p) g[i] = p.bitir(); }); [this.ana, this.gokP] = g; for (const a in this.giysi) if (a !== ad && !kalan.includes(a)) { for (const p of this.giysi[a]) p.p ? this.gl.deleteProgram(p.p) : p.sil(); delete this.giysi[a]; } }
  golgeKur(b) { const gl = this.gl; this.golgeB = b; if (this.golgeD) { gl.deleteTexture(this.golgeD); gl.deleteFramebuffer(this.golgeF); } this.golgeD = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.golgeD); const n = b || 1; gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n, n); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v); this.golgeF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.golgeF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.golgeD, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  doku(kaynak, ayar) { return doku(this.gl, kaynak, ayar); }
  /** Örgüyü yükler. dinamik: köşeleri her karede değişir (Nerdy'nin kolları) */
  yukle(ad, orgu, dinamik = false) {
    const gl = this.gl; let g = this.o[ad]; if (!g) { g = this.o[ad] = { vao: gl.createVertexArray(), vb: gl.createBuffer(), ib: gl.createBuffer(), kb: gl.createBuffer(), yakin: [], uzak: [], kap: 0, golgesiz: false }; gl.bindVertexArray(g.vao); gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); [[3, 0], [3, 12], [2, 24], [4, 32]].forEach(([n, b], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, b); }); gl.bindBuffer(gl.ARRAY_BUFFER, g.kb); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(4 + i, 1); } }
    gl.bindVertexArray(g.vao); gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(orgu.v), dinamik ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(orgu.hl ? [...orgu.i, ...orgu.hl] : orgu.i), dinamik ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.bindVertexArray(null); g.n = orgu.i.length; g.hale = orgu.hl?.length || 0; return g;
  }
  /** Artık kullanılmayan örgüyü ekran kartından siler */
  sil(ad) { const g = this.o[ad], gl = this.gl; if (!g) return; gl.deleteVertexArray(g.vao); for (const b of [g.vb, g.ib, g.kb]) gl.deleteBuffer(b); delete this.o[ad]; }
  /** Bu karede örgünün bir kopyasını koyar; renk (doğrusal rgb) boya malzemelerini çarpar. ek: yolda yolun türü, pencerelerde ışık düzeni; -1 ise üstüne kar yağmaz */
  koy(ad, m, renk = BEYAZ, ek = 0) { let g = this.o[ad]; if (!g) { this.getir?.(ad); g = this.o[ad]; if (!g) throw new Error('örgü yok: ' + ad); } (m[14] > -46 ? g.yakin : g.uzak).push(m[0], m[4], m[8], m[12], m[1], m[5], m[9], m[13], m[2], m[6], m[10], m[14], renk[0], renk[1], renk[2], ek); }
  boyut(en, boy, oran) { const w = Math.max(1, Math.round(en * oran * this.olcek)), h = Math.max(1, Math.round(boy * oran * this.olcek)); if (this.tuval.width !== w || this.tuval.height !== h) { this.tuval.width = w; this.tuval.height = h; } this.en = w; this.boyu = h; }
  /** sahne: { goz, hedef, fov, yat, isik: {...}, buk, z, s, yuz, atlas, ufuk, ufukT, duz: gökyüzü yerine düz renk } */
  ciz(q) {
    const gl = this.gl, I = q.isik; for (const ad in this.o) { const g = this.o[ad], n = g.yakin.length + g.uzak.length; g.ny = g.yakin.length / 16; g.nt = n / 16; if (!n) continue; if (n > g.kap) { g.kap = Math.ceil(n * 1.5 / 64) * 64; g.dizi = new Float32Array(g.kap); } g.dizi.set(g.yakin); g.dizi.set(g.uzak, g.yakin.length); gl.bindBuffer(gl.ARRAY_BUFFER, g.kb); gl.bufferData(gl.ARRAY_BUFFER, g.dizi.subarray(0, n), gl.DYNAMIC_DRAW); }
    const oran = this.en / this.boyu, P = M.perspektif(q.fov, oran, .15, 420), yat = q.yat || 0, G = M.bak(q.goz, q.hedef, [Math.sin(yat), Math.cos(yat), 0]), VP = (P[8] -= q.kay?.[0] || 0, P[9] -= q.kay?.[1] || 0, M.carp(P, G)); this.VP = VP; this.sonQ = q;
    // güneşin gözünden derinlik
    const o = [0, 0, -14], gz = V.top(o, V.kat(I.gun, 60)), LV = M.bak(gz, o), a = 21, b = 30, LP = [1 / a, 0, 0, 0, 0, 1 / b, 0, 0, 0, 0, -2 / 110, 0, 0, 0, -120 / 110, 1], IM = M.carp(LP, LV);
    if (this.golgeB) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.golgeF); gl.viewport(0, 0, this.golgeB, this.golgeB); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); gl.useProgram(this.golgeP.p); gl.uniformMatrix4fv(this.golgeP.u.uIM, false, IM); for (const ad in this.o) { const g = this.o[ad]; if (!g.ny || g.golgesiz) continue; gl.bindVertexArray(g.vao); gl.drawElementsInstanced(gl.TRIANGLES, g.n, gl.UNSIGNED_INT, 0, g.ny); } gl.disable(gl.POLYGON_OFFSET_FILL); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.en, this.boyu); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clearColor(...(q.duz || [0, 0, 0]), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const ortak = p => { gl.useProgram(p.p); const u = p.u; gl.uniform3fv(u.uGoz, q.goz); gl.uniform3fv(u.uGun, I.gun); gl.uniform3fv(u.uGunR, I.gunR); gl.uniform3fv(u.uGok, I.gok); gl.uniform3fv(u.uYer, I.yer); gl.uniform3fv(u.uSis, I.sis); gl.uniform3fv(u.uUst, I.ust); gl.uniform1f(u.uZ, q.z); gl.uniform1f(u.uGece, I.gece); gl.uniform1f(u.uKar, I.kar); if (u.uSisK) gl.uniform1f(u.uSisK, I.sisK); if (u.uUfukK) gl.uniform3fv(u.uUfukK, I.ufukK); for (const [a, v] of [['uLamba', I.lamba], ['uNeonA', I.neonA], ['uNeonB', I.neonB], ['uUfukR', I.ufukR], ['uGokE', I.gokE]]) gl.uniform3fv(u[a] ?? null, v); }, tak = (i, t, u) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };
    ortak(this.ana); let u = this.ana.u; gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uIM, false, IM); gl.uniform2fv(u.uBuk, q.buk); gl.uniform1f(u.uS, q.s); gl.uniform1f(u.uGolgeN, this.golgeB); tak(0, q.atlas, u.uAtlas); tak(1, q.yuz, u.uYuz); tak(2, this.golgeD, u.uGolge); if (u.uTabela) tak(3, q.tabela, u.uTabela);
    for (const ad in this.o) { const g = this.o[ad]; if (!g.nt) continue; gl.bindVertexArray(g.vao); gl.drawElementsInstanced(gl.TRIANGLES, g.n, gl.UNSIGNED_INT, 0, g.nt); }
    if (!q.duz) { ortak(this.gokP); u = this.gokP.u; const D = G.slice(); D[12] = D[13] = D[14] = 0; gl.uniformMatrix4fv(u.uTVP, false, M.ters(M.carp(P, D))); gl.uniform1f(u.uUfukT, q.ufukT || 0); tak(0, q.ufuk, u.uUfuk); gl.bindVertexArray(this.bosV); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    // ışık haleleri: gökyüzünden sonra, derinlik yazmadan toplanır
    let h = false; for (const ad in this.o) { const g = this.o[ad]; if (!g.nt || !g.hale) continue; if (!h) { h = true; gl.useProgram(this.ana.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.depthMask(false); } gl.bindVertexArray(g.vao); gl.drawElementsInstanced(gl.TRIANGLES, g.hale, gl.UNSIGNED_INT, g.n * 4, g.nt); } if (h) { gl.disable(gl.BLEND); gl.depthMask(true); }
    gl.bindVertexArray(null);
    for (const ad in this.o) { const g = this.o[ad]; g.yakin.length = g.uzak.length = 0; }
  }
  /** Dünyadaki noktanın ekrandaki yeri (CSS pikseli); kıvrım dahil */
  ekran(p) { const q = this.sonQ; if (!q) return null; const d = Math.max(0, -p[2] - 3), r = M.uygula(this.VP, [p[0] + d * d * q.buk[0], p[1] - d * d * q.buk[1], p[2]]); if (r[3] <= 0) return null; const k = this.tuval.getBoundingClientRect(); return [k.left + (r[0] / r[3] * .5 + .5) * k.width, k.top + (.5 - r[1] / r[3] * .5) * k.height]; }
}
export const BEYAZ = [1, 1, 1];
export const renk = (() => { const k = new Map(); return h => { let r = k.get(h); if (!r) k.set(h, r = dogrusal(h)); return r; }; })();
