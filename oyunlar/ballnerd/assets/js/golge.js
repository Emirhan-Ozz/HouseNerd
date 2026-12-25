// Gölgelendiriciler (GLSL). Toplar ve çuha gerçek ışın hesabıyla çizilir: top yüzeyinde lambalar, çuha ve öbür topların yansıması var.
const ORTAK = `precision highp float; precision highp int; precision highp sampler2D;
#define R 0.028575
#define PI 3.14159265
const float LY=1.04, LX=.8; const vec2 YM=vec2(1.27,.635);
uniform vec4 uT[16]; uniform vec3 uTr[16]; uniform int uN; uniform vec3 uKam, uLam, uGok, uYer, uCuha, uSerit; uniform float uZaman, uLamR, uSu; uniform sampler2D uIsik;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*gr(p);p=p*2.03+17.1;a*=.5;}return s;}
float kut(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
vec3 lamba(int i){return vec3((float(i)-1.)*LX,LY,0.);}
float koni(float c){return smoothstep(.12,.7,c);}
/* Üç lambanın bir yüzeye verdiği ışık */
vec3 lambalar(vec3 p,vec3 n){float s=0.;for(int i=0;i<3;i++){vec3 d=lamba(i)-p;float u=dot(d,d);d/=sqrt(u);s+=max(dot(n,d)*.9+.1,0.)*koni(d.y)/(u+.05);}return uLam*s;}
vec3 cevre(vec3 n){return mix(uYer,uGok,n.y*.5+.5);}
/* Yansıyan ışının gördüğü oda: tavandaki lambalar ve odanın genel rengi */
vec3 ortam(vec3 ro,vec3 rd,float ruf){vec3 c=mix(uYer*.6,uGok*1.25,smoothstep(-.4,.7,rd.y));if(rd.y>.02){float t=(LY-ro.y)/rd.y;vec2 p=ro.xz+rd.xz*t;float s=.012+ruf*.45*min(t,2.);for(int i=0;i<3;i++){float d=length(p-lamba(i).xz)-uLamR;c+=uLam*(1.-smoothstep(-s,s,d))*mix(5.5,1.1,min(1.,ruf*2.2));}}return c;}
float kostik(vec2 p){float t=uZaman*.5;vec2 q=p*5.;float a=0.;for(int i=0;i<3;i++){q+=vec2(sin(q.y*1.3+t+float(i)),cos(q.x*1.2-t*1.1+float(i)*2.));a+=abs(sin(q.x+q.y));}return pow(1.-a/3.,3.)*3.2;}
vec3 cik(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec2 isikUv(vec2 p){return p/vec2(2.84,1.57)+.5;}
/* Çuhanın ışıklı rengi: gölgeler ayrı bir haritada hazır durur */
vec3 cuhaRenk(vec2 p){vec4 g=texture(uIsik,isikUv(p));float s=0.;for(int i=0;i<3;i++){vec3 d=lamba(i)-vec3(p.x,0,p.y);float u=dot(d,d);s+=g[i]*d.y*d.y/(u*u)*koni(d.y/sqrt(u));}vec3 c=uCuha*(uLam*s*1.08+uGok*g.a*.7);vec2 k=YM-abs(p);c+=uSerit*uCuha*exp(-max(min(k.x,k.y),0.)*16.)*1.6*g.a;if(uSu>.5)c*=.82+.5*kostik(p);return c;}
`;
const VS = `in vec3 aP;in vec3 aN;in vec2 aU;in vec4 aC;uniform mat4 uVP,uM;out vec3 vP,vN;out vec2 vU;out vec4 vC;void main(){vec4 p=uM*vec4(aP,1);vP=p.xyz;vN=mat3(uM)*aN;vU=aU;vC=aC;gl_Position=uVP*p;}`;
const TAM = `in vec3 aP;out vec2 vU;void main(){vU=aP.xy*.5+.5;gl_Position=vec4(aP.xy,.99999,1);}`;

/* Gölge haritası: r,g,b = üç lambanın görünürlüğü, a = köşe koyuluğu */
const ISIK = ORTAK.replace('uniform sampler2D uIsik;', '').replace(/vec3 cuhaRenk[\s\S]*$/, '') + `in vec2 vU;out vec4 oC;uniform vec3 uI0,uI1;uniform float uIv;
float topG(vec3 p,vec3 l,float d,vec3 c){vec3 o=c-p;float b=dot(o,l);if(b<=0.)return 0.;float h=sqrt(max(0.,dot(o,o)-b*b)),w=uLamR*b/d;return (1.-smoothstep(max(0.,R-w),R+w,h))*min(1.,R*R/(w*w));}
float istaG(vec3 p,vec3 L){vec2 a=L.xz+(uI0.xz-L.xz)*L.y/(L.y-uI0.y),b=L.xz+(uI1.xz-L.xz)*L.y/(L.y-uI1.y),e=b-a,q=p.xz-a;float t=clamp(dot(q,e)/dot(e,e),0.,1.),y=mix(uI0.y,uI1.y,t),r=mix(.0065,.0145,t),w=.004+uLamR*y/L.y,h=length(q-e*t);return (1.-smoothstep(max(0.,r-w),r+w,h))*min(1.,r/w*.9);}
void main(){vec3 p=vec3((vU-.5)*vec2(2.84,1.57),0.).xzy;float ao=1.;for(int i=0;i<uN;i++){vec3 o=uT[i].xyz-p;float u=dot(o,o),l=sqrt(u);if(o.y>0.)ao*=1.-clamp(o.y/l*R*R/u,0.,1.)*.92;}vec3 g=vec3(1);for(int k=0;k<3;k++){vec3 d=lamba(k)-p;float u=length(d);d/=u;for(int i=0;i<uN;i++)g[k]*=1.-topG(p,d,u,uT[i].xyz);if(uIv>.5)g[k]*=1.-istaG(p,lamba(k))*.85;
vec2 y=YM-abs(p.xz);vec2 yon=sign(p.xz)*d.xz/d.y*.037;g[k]*=mix(.25,1.,smoothstep(-.006,.012,min(y.x-(-yon.x),y.y-(-yon.y))));}vec2 k=max(YM-abs(p.xz),0.);ao*=1.-.55*exp(-min(k.x,k.y)/.02);oC=vec4(g,ao);}`;

/* Genel yüzeyler. vC.a malzeme: 0 mat, 1 cilalı ahşap, 2 çuha yatak, 3 metal, 4 parlak plastik, 5 ışıldayan, 6 bant çuhası, 7 dokulu (yüz), 8 cep içi, 9 yumuşak (Nerdy) */
const GENEL = ORTAK + `in vec3 vP,vN;in vec2 vU;in vec4 vC;out vec4 oC;uniform vec3 uCep[6];uniform vec4 uCizgi[4];uniform vec4 uCr[4];uniform vec4 uHal[3];uniform vec4 uHr[3];uniform sampler2D uDes,uYuz;uniform vec3 uAh1,uAh2,uSedef;uniform float uSoluk;
float cizgi(vec2 p,vec4 s,float w,out float t){vec2 a=s.xy,e=s.zw-a,q=p-a;float u=max(dot(e,e),1e-6);t=clamp(dot(q,e)/u,0.,1.);float d=length(q-e*t),f=max(fwidth(p.x)+fwidth(p.y),1e-4)*.6;t*=sqrt(u);return 1.-smoothstep(w-f,w+f,d);}
void main(){vec3 n=normalize(vN),v=normalize(uKam-vP);if(dot(n,v)<0.)n=-n;int m=int(vC.a+.5);vec3 a=vC.rgb;float nv=max(dot(n,v),0.);
if(m==2||m==1)for(int i=0;i<6;i++)if(vP.y>-.01&&length(vP.xz-uCep[i].xy)<uCep[i].z+(m==1?.004:0.))discard;
if(m==5){oC=vec4(cik(a*(.8+.25*nv)),1);return;}
if(m==8){float k=smoothstep(-.12,.05,vP.y);vec3 c=vC.rgb*(.05+.6*k*k)*(uLam*.5+uGok);oC=vec4(cik(c),1);return;}
if(m==2){vec2 p=vP.xz;vec3 c=cuhaRenk(p);float t,f=smoothstep(1.4,.3,length(uKam-vP));float g=gr(p*vec2(900,700))-.5+(gr(p*vec2(240,1900))-.5);c*=1.+g*.17*f+(fb(p*9.)-.5)*.1;c+=uCuha*uLam*pow(1.-nv,5.)*.3;vec4 d=texture(uDes,p/(YM*2.)+.5);c=mix(c,(uLam*.5+uGok*.4)*d.rgb,d.a*.6);
for(int i=0;i<4;i++)if(uCr[i].a>0.){float l=cizgi(p,uCizgi[i],i==0?.0019:.0026,t);if(i==0)l*=smoothstep(.3,.45,abs(fract(t*22.-uZaman*.7)-.5)*2.);c=mix(c,uCr[i].rgb,l*uCr[i].a);}
for(int i=0;i<3;i++)if(uHr[i].a>0.){float q=length(p-uHal[i].xy),w=uHal[i].w,e=fwidth(q)+.0004;float h=(1.-smoothstep(w-e,w+e,abs(q-uHal[i].z)))+(1.-smoothstep(uHal[i].z-e,uHal[i].z,q))*.16;c=mix(c,uHr[i].rgb,clamp(h,0.,1.)*uHr[i].a);}
oC=vec4(cik(c),1);return;}
float ruf=.55,f0=.04,sp=.35;
if(m==1){vec2 q=vU;float d=fb(vec2(q.x*1.6,q.y*13.)),h=fb(vec2(q.x*5.+d*2.,q.y*60.));a=mix(uAh1,uAh2,smoothstep(.12,.72,d*.7+h*.3)*.8+.2);ruf=.09;sp=1.;if(n.y>.9){vec2 w=abs(vP.xz);float o=1e3;for(int i=0;i<8;i++){if(i!=0&&i!=4){}float x=float(i)*.3175;if(i>0&&i<4||i==0)o=min(o,abs(abs(w.x)-x)+abs(w.y-(YM.y+.118))+(i==0?9.:0.));}for(int i=-1;i<2;i++)o=min(o,abs(vP.z-float(i)*.3175)+abs(w.x-(YM.x+.118)));float e=fwidth(o);float k=1.-smoothstep(.0125-e,.0125+e,o);a=mix(a,uSedef,k);}}
else if(m==3){ruf=.22;f0=.7;sp=1.;}else if(m==4){ruf=.07;sp=1.;}else if(m==6){a=uCuha;a*=1.+(gr(vP.xz*vec2(800))-.5)*.2;sp=.1;ruf=1.;}else if(m==7){vec4 t=texture(uYuz,vU);a=mix(a,t.rgb,t.a);ruf=.3;sp=.55;}else if(m==9){ruf=.3;sp=.55;}
vec3 L=lambalar(vP,n),C=cevre(n);if(m==6){vec2 k=abs(vP.xz)-YM;L*=.95;C*=.8;a+=uSerit*uCuha*.7;}
if(m==9||m==7||m==0){L*=.62;L+=uLam*.16*max(dot(n,normalize(vec3(.3,.5,.8)*sign(uKam))),0.);C*=1.15;}
vec3 r=reflect(-v,n);float fr=f0+(1.-f0)*pow(1.-nv,5.);vec3 e=ortam(vP,r,ruf);if(m==1&&r.y<.35){vec2 k=abs(vP.xz+r.xz*.1)-YM;}
vec3 c=m==3?a*(e*.9+C*.35+L*.25):a*(L+C)+e*fr*sp;if(m==1){c+=uSerit*.03;c+=uSerit*1.9*(1.-smoothstep(.0035,.0075,abs(vP.y+.02)))*(1.-step(.25,dot(uSerit,vec3(1))*-1.+.25));}oC=vec4(cik(c),uSoluk);}`;

const TOPVS = `in vec3 aP;uniform mat4 uVP;uniform vec3 uMer;out vec3 vP;void main(){vP=uMer+aP*R;gl_Position=uVP*vec4(vP,1);}`.replace('R;', '0.028575;');
const TOP = ORTAK + `in vec3 vP;out vec4 oC;uniform vec3 uMer,uRenk,uTaban;uniform mat3 uYon;uniform int uBen,uNo;uniform float uCiz,uParlak,uDesen;uniform sampler2D uSayi;
vec3 yansi(vec3 ro,vec3 rd){float tm=1e3;int id=-1;for(int i=0;i<uN;i++){if(i==uBen)continue;vec3 o=ro-uT[i].xyz;float b=dot(o,rd);if(b>0.)continue;float h=b*b-dot(o,o)+R*R;if(h>0.){float t=-b-sqrt(h);if(t>0.&&t<tm){tm=t;id=i;}}}
if(rd.y<0.){float t=-ro.y/rd.y;vec2 p=ro.xz+rd.xz*t;if(t<tm){if(abs(p.x)<YM.x+.02&&abs(p.y)<YM.y+.02)return cuhaRenk(p);return uCuha*.25*(uLam+uGok);}}
if(id>=0){vec3 p=ro+rd*tm,n=(p-uT[id].xyz)/R;return uTr[id]*(lambalar(p,n)*.95+mix(uCuha*uLam*.55,uGok,n.y*.5+.5))+ortam(p,reflect(rd,n),.05)*.05;}
vec2 k=(sign(rd.xz)*(YM+.01)-ro.xz)/rd.xz;float t=min(k.x,k.y),y=ro.y+rd.y*t;if(y<.036)return uCuha*(uLam*.55+uGok*.5);if(y<.05)return uTaban*(uLam*.6);return ortam(ro,rd,0.);}
void main(){vec3 n=normalize(vP-uMer),v=normalize(uKam-vP);float nv=max(dot(n,v),0.);vec3 q=vec3(n.x,n.z,n.y);vec3 l=vec3(dot(q,uYon[0]),dot(q,uYon[1]),dot(q,uYon[2]));
vec3 fil=vec3(.93,.875,.74),a=uRenk;if(uNo==0){a=fil*1.03;float d=min(min(length(l-vec3(1,0,0)),length(l+vec3(1,0,0))),min(min(length(l-vec3(0,1,0)),length(l+vec3(0,1,0))),min(length(l-vec3(0,0,1)),length(l+vec3(0,0,1)))));float e=fwidth(d);a=mix(uTaban*.9+.02,a,smoothstep(.085-e,.085+e,d));}
else{if(uDesen>.5){float g=fb(l.xy*2.6+l.z*1.7+float(uNo)*3.1);a=mix(a*.55,a*1.25+.06,smoothstep(.3,.7,g));a+=pow(1.-abs(g*2.-1.),12.)*.35;}
if(uCiz>.5){float e=fwidth(l.y);a=mix(a,fil,smoothstep(.56-e,.56+e,abs(l.y)));}float d=length(l.xy),e=fwidth(d);float c=1.-smoothstep(.40-e,.40+e,d);if(c>0.){vec2 u=vec2(l.z>0.?l.x:-l.x,l.y)/.40*.5+.5;vec2 h=vec2(float(uNo%4),float(uNo/4));vec4 s=texture(uSayi,(h+clamp(u,.02,.98))/4.);a=mix(a,mix(fil*1.04,s.rgb,s.a),c);}}
float ao=.5+.5*n.y;vec3 zem=cuhaRenk(vP.xz+n.xz*.03);float golge=1.;for(int i=0;i<uN;i++){if(i==uBen)continue;vec3 o=uT[i].xyz-vP;float u=length(o);golge*=1.-clamp(dot(n,o/u)*R*R/(u*u),0.,1.)*.8;}
vec3 c=a*(lambalar(vP,n)*.93*golge+mix(zem*1.15,uGok*1.1,smoothstep(-.7,.8,n.y))*golge*(.35+.65*ao));
vec3 r=reflect(-v,n);float fr=.045+.955*pow(1.-nv,5.);c=mix(c,yansi(vP+n*.0004,r),fr*.96);c+=a*uSerit*uParlak*.55;if(vP.y<0.)c*=smoothstep(-.09,.0,vP.y);oC=vec4(cik(c),1);}`;

const ODA_ORTAK = ORTAK + `in vec2 vU;out vec4 oC;uniform mat4 uTers;
const float ZY=-.8;
/* Zemine düşen lamba ışığı; masa kendi gölgesini bırakır */
float zeminI(vec3 p){float s=0.;for(int i=0;i<3;i++){vec3 L=lamba(i),d=L-p;vec3 q=p+d*(-p.y/d.y);float g=smoothstep(-.10,.10,kut(q.xz,vec2(1.44,.81)));float u=dot(d,d);s+=g*koni(d.y/sqrt(u))*d.y/sqrt(u)/u;}return s;}
float masaAo(vec3 p){return mix(.3,1.,smoothstep(-.7,.6,kut(p.xz,vec2(1.46,.83))));}
float ayak(vec3 p){vec2 q=abs(p.xz)-vec2(1.22,.6);return mix(.45,1.,smoothstep(.06,.2,length(q)));}
vec2 kutuI(vec3 ro,vec3 rd,vec3 h){vec3 k=(sign(rd)*h-ro)/rd;float t=min(k.x,min(k.y,k.z));return vec2(t,t==k.x?0.:t==k.y?1.:2.);}
`;
const ODA = {
  kahve: `vec3 mekan(vec3 ro,vec3 rd){vec3 m=vec3(0,1.1,0);vec2 h=kutuI(ro-m,rd,vec3(4.4,1.9,3.4));vec3 p=ro+rd*h.x;
if(h.y==1.){if(rd.y<0.){vec2 q=p.xz/.42;vec2 r=vec2(q.x+q.y,q.x-q.y)*.7071;vec2 i=floor(r),f=abs(fract(r)-.5);float k=mod(i.x+i.y,2.);vec3 c=mix(vec3(.62,.55,.42),vec3(.035,.10,.085),k)*(.85+.3*hs(i));c*=.55+.45*smoothstep(.0,.03,.5-max(f.x,f.y));vec3 s=c*(uLam*zeminI(p)*1.2+uGok*.55*masaAo(p))*ayak(p);vec3 rr=reflect(rd,vec3(0,1,0));float fr=.03+.5*pow(1.-abs(rd.y),4.);s+=vec3(1.,.62,.28)*.16*fr*smoothstep(.0,.6,rr.y);return s;}return vec3(.16,.09,.045)*(.6+.5*exp(-length(p.xz)*.5));}
float u=h.y==0.?p.z:p.x,y=p.y;float yan=h.y;vec3 c;float isik=1.5*exp(-pow((y-.35)*.75,2.))+.25;
if(y<.32){float w=abs(fract(u/.34)-.5);c=vec3(.10,.19,.13)*(.8+.35*fb(vec2(u*3.,y*20.)));c*=.6+.4*smoothstep(.40,.44,.5-w+.0)+.25*smoothstep(.44,.47,w);if(y<-.68)c*=.5;if(y>.27)c=vec3(.30,.15,.06);}
else{vec2 q=vec2(u,y)/.3;vec2 g=fract(q+vec2(.5*mod(floor(q.y),2.),0.))-.5;float d=abs(g.x)+abs(g.y);c=mix(vec3(.74,.50,.22),vec3(.60,.35,.13),smoothstep(.17,.15,d)*(1.-smoothstep(.09,.07,d)));}
float k=fract(u/2.1+.5)-.5;vec2 q=vec2(k*2.1,y-1.12);float n=floor(u/2.1+.5);
if(mod(n+yan,2.)<.5){float d=max(kut(q-vec2(0.,-.1),vec2(.42,.42)),0.);float e=q.y>.3?length(q-vec2(0,.3))-.42:kut(q+vec2(0,.1),vec2(.42,.45));if(e<.07){c=vec3(.26,.13,.05);if(e<0.){float t=smoothstep(-.6,.8,q.y);c=mix(vec3(1.7,.62,.22),vec3(.16,.22,.52),t)*1.1;float b=hs(vec2(floor(q.x*14.+n*9.),3.));if(q.y<-.32+b*.22)c=vec3(.10,.05,.10);if(length(q-vec2(.16,.02))<.075)c=vec3(3.4,2.1,.9);if(abs(q.x)<.012||abs(q.y-.02)<.012)c=vec3(.2,.1,.04);isik=1.;}}}
else{float d=kut(q-vec2(0,-.05),vec2(.30,.36));if(d<.05){c=vec3(.42,.24,.07);if(d<0.){c=vec3(.80,.72,.55);vec2 g=q-vec2(0,-.05);float s=hs(vec2(n,yan));vec3 b=s<.33?vec3(.75,.12,.06):s<.66?vec3(.05,.16,.5):vec3(.85,.5,.04);float o=length(g)-.19;if(o<0.)c=b*(1.+.5*smoothstep(.2,-.1,length(g-vec2(-.07,.08))));float z=min(abs(length(g-vec2(-.08,.03))-.06),abs(length(g-vec2(.08,.03))-.06));if(z<.013||(abs(g.x)<.02&&abs(g.y-.03)<.008))c=vec3(.03);}}}
return c*(uLam*.36*isik+uGok*.8);}`,
  cati: `vec3 mekan(vec3 ro,vec3 rd){if(rd.y<-.0){float t=(ZY-ro.y)/rd.y;vec3 p=ro+rd*t;if(abs(p.x)<5.2&&abs(p.z)<4.4){vec2 q=p.xz/.6;vec2 f=abs(fract(q)-.5);vec3 c=vec3(.055,.045,.10)*(.8+.4*hs(floor(q)));c*=.6+.4*smoothstep(0.,.025,.5-max(f.x,f.y));c=c*(uLam*zeminI(p)*1.4+uGok*1.2*masaAo(p))*ayak(p);float s=fb(p.xz*1.3);float su=smoothstep(.5,.62,s);vec3 r=vec3(rd.x,-rd.y,rd.z);c+=su*vec3(.9,.12,.55)*.16*smoothstep(.5,.0,r.y);c+=vec3(1.,.05,.6)*.5*exp(-abs(kut(p.xz,vec2(1.46,.83)))*5.)*.25;return c;}}
float a=atan(rd.z,rd.x),y=rd.y/length(rd.xz);vec3 c=mix(vec3(.62,.10,.34),vec3(.035,.02,.12),smoothstep(-.05,.42,y));c+=vec3(1.,.38,.14)*.45*exp(-max(y,0.)*13.);vec2 s=vec2(a*40.,y*60.);float st=hs(floor(s));c+=step(.985,st)*smoothstep(.45,.0,length(fract(s)-.5))*smoothstep(.12,.4,y)*(.6+.4*sin(uZaman*2.+st*90.));
vec3 ay=normalize(vec3(-.75,.42,-.6));float d=length(rd-ay);c=mix(c,vec3(1.35,1.2,.95)*(.75+.35*fb((rd-ay).xy*22.)),smoothstep(.105,.1,d));c+=vec3(.7,.4,.5)*.25*exp(-d*6.);
for(int k=0;k<3;k++){float f=float(k),n=30.-f*7.;float g=a/(2.*PI)*n+f*.37,i=floor(g),b=hs(vec2(i,f+2.));float h=.16-f*.055+b*(.20-f*.03);float x=fract(g);if(b>.75)h+=.05*step(abs(x-.5),.03);float e=step(.03,x)*step(x,.97);if(y<h*e+(1.-e)*(h-.05)){vec3 z=mix(vec3(.12,.05,.17),vec3(.02,.012,.05),f/2.);vec2 w=vec2(x*(9.-f),y*(62.-f*12.));vec2 wi=floor(w),wf=fract(w);float on=step(.52,hs(wi+i*7.+f*31.))*step(.24,wf.x)*step(wf.x,.76)*step(.2,wf.y)*step(wf.y,.8);vec3 wr=hs(vec2(wi.y,i))>.8?vec3(.35,.8,1.):vec3(1.15,.66,.26);z+=wr*on*(.35+.35*f)*step(y,h-.02);if(b<.16&&f>.5&&abs(x-.5)<.16&&y>h-.13&&y<h-.03)z=(b<.08?vec3(1.6,.1,.7):vec3(.1,1.1,1.5))*(.8+.2*sin(uZaman*5.+i));c=z;}}
if(y<-.02&&rd.y<0.){float t=5.2/max(abs(rd.x),abs(rd.z)*1.18);float py=ro.y+rd.y*t;if(py<-.12)c=vec3(.05,.03,.075)*(1.+smoothstep(-.17,-.12,py)*2.);}return c;}`,
  su: `float balik(vec2 p){float g=length(p*vec2(1.,1.9))-.5;vec2 q=p+vec2(.62,0);float k=max(abs(q.y)-(.02+max(-q.x+.12,0.)*1.1),max(q.x-.16,-q.x-.22));return min(g,k);}
vec3 mekan(vec3 ro,vec3 rd){float a=atan(rd.z,rd.x),y=rd.y;vec3 su=mix(vec3(.012,.13,.22),vec3(.10,.62,.66),smoothstep(-.35,.75,y));if(y<-.02){float t=(ZY-ro.y)/y;vec3 p=ro+rd*t;float u=length(p.xz);vec3 c=vec3(.66,.52,.32)*(.75+.4*fb(p.xz*5.)+.12*sin(p.x*14.+fb(p.xz*2.)*9.));c*=(uLam*zeminI(p)*.9+uGok*1.2*masaAo(p))*ayak(p)+.07*kostik(p.xz*.8);float tas=length(fract(p.xz*1.1)-.5-(hs(floor(p.xz*1.1))-.5)*.4)-.05-.08*hs(floor(p.xz*1.1)+7.);if(u>2.2&&tas<0.)c=mix(vec3(.75,.23,.25),vec3(.16,.42,.42),step(.5,hs(floor(p.xz*1.1)+3.)))*(.45-tas*3.)*uGok*2.;return mix(c,su,1.-exp(-u*.13));}
float r=0.;for(int i=0;i<3;i++)r+=smoothstep(.55,1.,gr(vec2(a*(5.+float(i)*4.)+y*2.*float(i-1)+uZaman*.07*float(i+1),float(i)*9.)));vec3 c=su+vec3(.35,.7,.6)*r*.22*smoothstep(-.1,.8,y);
float yo=0.;for(int k=0;k<2;k++){float f=float(k),g=a*(9.+f*6.)+f*4.,i=floor(g),h=.10+.42*hs(vec2(i,f));float x=fract(g)-.5+sin(y*13.+uZaman*.9+i)*.13*smoothstep(0.,.3,y+.1);float w=.10*(1.-smoothstep(h*.4,h,y))*(1.+.4*sin(y*70.));if(abs(x)<w&&y<h)yo=1.-f*.35;}c=mix(c,vec3(.015,.17,.15),yo*.75);
for(int i=0;i<7;i++){float f=float(i),h=hs(vec2(f,4.)),s=(.05+.05*hs(vec2(f,9.)))*(h>.5?1.:-1.);float m=mod(f*.9+uZaman*s+h*6.28,2.*PI)-PI,yy=.10+.42*hs(vec2(f,1.))+.02*sin(uZaman+f);float da=mod(a-m+PI,2.*PI)-PI;vec2 p=vec2(da*sign(s),y-yy)*(9.+7.*h);p.x+=sin(uZaman*7.+f)*.05*smoothstep(0.,-.8,p.x);float d=balik(p);if(d<0.){vec3 b=h<.3?vec3(1.3,.42,.06):h<.6?vec3(1.1,.85,.12):vec3(.95,.25,.45);b*=.75+.5*smoothstep(.3,-.3,p.y);b=mix(b,vec3(1.1),step(.6,fract(p.x*2.6+.2))*step(abs(p.x),.36));if(length(p-vec2(.27,.06))<.055)b=vec3(.01);c=mix(b,su,.25);}}
vec2 b=vec2(a*13.,y*13.-uZaman*.9);vec2 bi=floor(b),bf=fract(b)-.5;float bh=hs(bi);if(bh>.86){float d=length(bf-.2*(bh-.93)*vec2(9.,3.))-.12;c+=vec3(.6,.9,.9)*(smoothstep(.03,.0,abs(d))*.35+smoothstep(.0,-.1,d)*.05);}return c;}`,
  perde: `vec3 mekan(vec3 ro,vec3 rd){vec3 m=vec3(0,1.6,0);vec2 h=kutuI(ro-m,rd,vec3(4.6,2.4,3.5));vec3 p=ro+rd*h.x;if(h.y==1.){if(rd.y<0.){float s=floor(p.z/.19);float x=p.x+hs(vec2(s,1.))*3.;vec3 c=mix(vec3(.34,.15,.055),vec3(.50,.25,.10),fb(vec2(x*1.4,p.z*42.)))*(.8+.35*hs(vec2(s,floor(x/1.9))));c*=.5+.5*smoothstep(0.,.03,.5-abs(fract(p.z/.19)-.5));c*=(uLam*zeminI(p)*1.25+uGok*.7*masaAo(p))*ayak(p);vec2 q=p.xz;c+=vec3(1.,.8,.5)*.05*smoothstep(1.2,.0,abs(length(q-vec2(0,0))-2.5));return c;}return vec3(.03,.008,.012);}
float u=h.y==0.?p.z*1.1:p.x,y=p.y;if(h.y==2.&&p.z>0.){vec3 c=vec3(.035,.010,.016);for(int i=5;i>=0;i--){float f=float(i),yy=-.45+f*.42,x=u/.62+mod(f,2.)*.5,k=fract(x)-.5,n=hs(vec2(floor(x),f));vec2 q=vec2(k*.62,y-yy-.03*sin(uZaman*(1.+n)+n*9.)*step(.35,n));float b=.045+.03*f;if(q.y<.02&&abs(k)<.44&&q.y>-.42)c=vec3(.24,.02,.035)*(1.-f*.1)*(.7+.5*smoothstep(-.1,.02,q.y));if(n>.35){float d=kut(q-vec2(0,.16),vec2(.10,.10))-.05;if(d<0.){vec3 r=n>.8?vec3(.28,.55,.2):n>.6?vec3(.5,.3,.75):n>.5?vec3(.2,.45,.75):vec3(.85,.55,.12);c=r*(.35+b*2.);vec2 e=vec2(abs(q.x)-.062,q.y-.18);float g=length(e)-.048;if(g<0.)c=vec3(.75);if(abs(g)<.011)c=vec3(.02);if(length(e-vec2(.0,-.006))<.02)c=vec3(.01);}}}return c*1.3;}
float k=u*7.+sin(u*2.3)*1.3,s=sin(k),fo=.5+.5*s;float sag=y>1.75+.22*abs(sin(u*1.25))?1.:0.;vec3 c=vec3(.52,.022,.035)*(.18+.95*pow(fo,1.4));c+=vec3(.5,.12,.1)*pow(fo,14.)*.5;if(sag>.5)c=vec3(.42,.015,.03)*(.35+.6*pow(.5+.5*sin(u*16.),1.2));float ed=y-(1.75+.22*abs(sin(u*1.25)));if(abs(ed)<.05)c=vec3(.95,.55,.13)*(.55+.5*sin(u*90.)*.5+.3);if(y<-.62)c=vec3(.85,.48,.11)*(.4+.5*step(.5,fract(u*22.)))*(.4+.6*fo);float i=.4+1.3*exp(-pow((y-.5)*.75,2.));vec2 q=vec2(u-1.1,y-.75);i+=1.1*smoothstep(1.15,.95,length(q))+1.1*smoothstep(1.15,.95,length(q+vec2(2.6,.1)));return c*i*(uLam*.42+uGok*.6);}`,
  kutup: `vec3 mekan(vec3 ro,vec3 rd){float a=atan(rd.z,rd.x),y=rd.y;vec3 c=mix(vec3(.16,.30,.52),vec3(.012,.03,.12),smoothstep(-.02,.6,y));vec2 s=vec2(a*46.,y*64.);float st=hs(floor(s));c+=step(.98,st)*smoothstep(.42,.0,length(fract(s)-.5))*smoothstep(.1,.5,y)*.9;
for(int i=0;i<3;i++){float f=float(i),w=fb(vec2(a*1.6+f*3.+uZaman*.03,f+uZaman*.02));float o=y-(.26+f*.13+w*.32);float b=exp(-max(o,0.)*9.)*smoothstep(-.02,.03,o);b*=.45+.55*gr(vec2(a*26.+w*9.,f*5.+uZaman*.12));c+=mix(vec3(.10,1.,.55),vec3(.55,.2,.95),smoothstep(.0,.3,o)+f*.2)*b*.55;}
for(int k=0;k<3;k++){float f=float(k),h=.15-f*.055+(.13-f*.03)*(fb(vec2(a*(2.2+f)+f*7.,1.))*2.-1.)+.02*gr(vec2(a*17.,f));if(y<h){vec3 z=mix(vec3(.20,.36,.55),vec3(.62,.76,.90),f/2.);float g=fb(vec2(a*14.,y*30.)+f);c=z*(.35+.35*g+.4*smoothstep(-.12,.0,y-h))*.75;if(k==2){float g2=a*13.,i=floor(g2),b=hs(vec2(i,3.));float x=abs(fract(g2)-.5),hh=.05+.09*b,ty=(y-h+.03)/hh;if(b>.45&&ty>0.&&ty<1.&&x<(1.-fract(ty*3.)*.55-floor(ty*3.)*.22)*.24)c=mix(vec3(.02,.10,.11),vec3(.7,.82,.92),smoothstep(.45,.75,fract(ty*3.)+.2*hs(vec2(i,floor(ty*9.)))));}}}
if(y<-.03){float t=(ZY-ro.y)/y;vec3 p=ro+rd*t;float u=length(p.xz);if(u<30.){vec3 z=mix(vec3(.30,.55,.72),vec3(.80,.90,.97),smoothstep(1.9,3.4,u+fb(p.xz*1.5)*1.4));float cr=abs(fb(p.xz*1.7)-.47);z*=.8+.35*smoothstep(.0,.03,cr);z*=(uLam*zeminI(p)*1.0+uGok*1.3*masaAo(p))*ayak(p);z+=vec3(.1,.7,.5)*.07*(1.-smoothstep(1.9,3.,u));c=mix(z,c,smoothstep(5.,30.,u));}}
for(int i=0;i<4;i++){float f=float(i),q=16.+f*12.;vec2 g=vec2(a*q/1.6+sin(uZaman*.4+f)*.6,y*q+uZaman*(1.4+f*.4));vec2 gi=floor(g),gf=fract(g)-.5;float n=hs(gi+f*17.);c+=step(.8,n)*smoothstep(.17,.05,length(gf-.28*vec2(sin(n*50.),cos(n*90.))))*.5*(1.-f*.15);}return c;}`,
  ay: `vec3 mekan(vec3 ro,vec3 rd){float a=atan(rd.z,rd.x),y=rd.y;vec3 c=vec3(.004,.005,.014);for(int i=0;i<2;i++){float q=90.+float(i)*60.;vec2 s=vec2(a*q/1.4,y*q);float n=hs(floor(s)+float(i)*7.);c+=step(.972,n)*smoothstep(.3,.0,length(fract(s)-.5))*mix(vec3(1.,.8,.6),vec3(.6,.8,1.),fract(n*77.))*(.5+n*.6);}c+=vec3(.10,.05,.17)*fb(vec2(a*2.,y*4.))*smoothstep(.5,.0,abs(y-.35+a*.12));
vec3 d=normalize(vec3(-.55,.33,-.78)),q=rd-d*dot(rd,d);vec3 ux=normalize(cross(vec3(0,1,0),d)),uy=cross(d,ux);vec2 e=vec2(dot(q,ux),dot(q,uy))/.19;float r=length(e);if(dot(rd,d)>0.){if(r<1.){float z=sqrt(1.-r*r);vec2 g=vec2(e.x/(.55+.45*z)+uZaman*.006,e.y/(.6+.4*z));float k=fb(g*2.3+3.);vec3 b=mix(vec3(.03,.16,.62),vec3(.10,.38,.09),smoothstep(.50,.55,k));b=mix(b,vec3(.55,.42,.2),smoothstep(.6,.7,k));b=mix(b,vec3(1.),smoothstep(.5,.72,fb(g*vec2(2.6,4.6)+9.)));float is=max(dot(vec3(e,z),normalize(vec3(.65,.4,.6))),0.);c=b*(is*1.7+.02)+vec3(.2,.5,1.)*pow(1.-z,3.)*is*1.3;}else c+=vec3(.12,.38,1.)*exp(-(r-1.)*13.)*.6;}
float uf=-.055+.045*fb(vec2(a*3.,2.))+.012*gr(vec2(a*25.,1.));if(y<uf){float t=(ZY-ro.y)/min(y,-.004);vec3 p=ro+rd*min(t,60.);float u=length(p.xz);vec3 z=vec3(.40,.40,.43)*(.7+.5*fb(p.xz*2.7));for(int k=0;k<3;k++){float o=.55+float(k)*.9;vec2 g=p.xz*o*.6+float(k)*5.3,i=floor(g);vec2 m=fract(g)-.5-(vec2(hs(i),hs(i+3.))-.5)*.4;float w=length(m),s=.14+.17*hs(i+8.);float n=smoothstep(s,s*.75,w);z*=1.-.42*n*(.5+.5*dot(m/max(w,.01),vec2(.8,.6)));z*=1.+.45*smoothstep(.05,.0,abs(w-s))*(.5-.5*dot(m/max(w,.01),vec2(.8,.6)));}z*=(uLam*zeminI(p)*.9+vec3(.40,.38,.34)*.75*masaAo(p))*ayak(p);c=z;}return c;}`,
};
const odaKur = ad => ODA_ORTAK + ODA[ad] + `void main(){vec4 a=uTers*vec4(vU*2.-1.,1.,1.);vec3 rd=normalize(a.xyz/a.w-uKam);oC=vec4(cik(mekan(uKam,rd)),1);}`;
const NOKTAVS = `in vec3 aP;in vec3 aN;in vec4 aC;uniform mat4 uVP;uniform float uOl;out vec4 vC;void main(){gl_Position=uVP*vec4(aP,1);gl_PointSize=aN.x*uOl/gl_Position.w;vC=aC;}`, NOKTA = `precision highp float;in vec4 vC;out vec4 oC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.1,1.,d))*vC.a;oC=vec4(vC.rgb*a,a);}`;
export const GOLGE = { VS, TAM, ISIK, GENEL, TOPVS, TOP, odaKur, NOKTAVS, NOKTA };
