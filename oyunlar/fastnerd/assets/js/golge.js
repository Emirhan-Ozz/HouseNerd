// Gölgelendiriciler (GLSL). Yol düz bir şerittir; virajlar ve ufuk köşe gölgelendiricisinde bükülür, ışık ve gölge bükülmemiş yolda hesaplanır.
const BUK = `uniform mat4 uVP;uniform vec4 uB1,uB2;uniform float uDus;
float bkx(float d){return uB1.x*(sin(uB1.z+d/uB1.y)-sin(uB1.z)-d/uB1.y*cos(uB1.z))+uB2.x*(sin(uB2.z+d/uB2.y)-sin(uB2.z)-d/uB2.y*cos(uB2.z));}
vec3 bk(vec3 p){float d=-p.z;p.x+=bkx(d);if(d>0.)p.y-=d*d*uDus;return p;}
`;
const ISIK = `precision highp float;precision highp int;precision highp sampler2DShadow;
uniform vec3 uKam,uGun,uGunR,uGokR,uYerR,uSis,uFarP;uniform vec4 uSisK,uLamba,uLambaR,uFar;uniform mat4 uGVP;uniform sampler2DShadow uGolge;uniform vec4 uNP[8];uniform vec3 uNR[8];uniform float uZaman,uGece,uTunel;uniform vec4 uTunelS;uniform float uGolgeV;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*gr(p);p=p*2.03+17.1;a*=.5;}return s;}
float golge(vec3 p,vec3 n){if(uGolgeV<.5)return 1.;vec4 q=uGVP*vec4(p+n*.09,1.);vec3 c=q.xyz*.5+.5;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;c.z-=.0012;float s=0.,e=1./2048.;s+=texture(uGolge,c+vec3(-e,-e*.4,0));s+=texture(uGolge,c+vec3(e*.4,-e,0));s+=texture(uGolge,c+vec3(e,e*.4,0));s+=texture(uGolge,c+vec3(-e*.4,e,0));return s*.25;}
/* Tünelin içinde güneş söner, tavan lambaları yanar */
float tunelde(vec3 p){float d=-p.z;return smoothstep(uTunelS.x-3.,uTunelS.x+5.,d)*smoothstep(uTunelS.y+3.,uTunelS.y-5.,d)*smoothstep(10.6,9.6,abs(p.x));}
vec3 aydinlat(vec3 p,vec3 n,float sar,out float sh){float tn=tunelde(p);sh=golge(p,n)*(1.-tn);float nl=dot(n,uGun);vec3 c=uGunR*max(nl*(1.-sar)+sar,0.)*sh+mix(uYerR,uGokR,n.y*.5+.5)*(1.-tn*.72);
if(uLamba.w>0.){float s=mod(uLamba.z*.5+uLambaR.w-p.z,uLamba.z)-uLamba.z*.5;for(int i=-1;i<2;i+=2){vec3 d=vec3(float(i)*uLamba.x-p.x,uLamba.y-p.y,s);float u=dot(d,d);d/=sqrt(u);c+=uLambaR.rgb*uLamba.w*(max(dot(n,d),0.)*.85+.15)*pow(max(d.y,0.),1.5)*uLamba.y*uLamba.y/u;}}
if(tn>0.){float s=mod(5.+uTunelS.z-p.z,10.)-5.;vec3 d=vec3(-p.x*.55,5.6-p.y,s);float u=dot(d,d);d/=sqrt(u);c+=tn*uTunelS.w*vec3(1.,.72,.38)*26.*(max(dot(n,d),0.)*.8+.2)/(u+6.);}
if(uFar.x>0.){vec3 q=p-uFarP;float f=-q.z;if(f>-.5){float w=.7+max(f,0.)*uFar.z;float a=q.x/w,k=exp(-a*a*1.7)*smoothstep(-.4,3.,f)*exp(-f/uFar.y)*(1.+.35*cos(clamp(a*3.,-3.14,3.14)*2.));vec3 d=normalize(vec3(-q.x*.3,1.1,f*.35+1.));c+=vec3(1.,.93,.76)*uFar.x*k*(max(dot(n,d),0.)*.8+.25)*smoothstep(3.5,0.,p.y);}}
for(int i=0;i<8;i++){float r=uNP[i].w;if(r<=0.)continue;vec3 d=uNP[i].xyz-p;float u=length(d);if(u<r){float k=1.-u/r;c+=uNR[i]*k*k*(max(dot(n,d/max(u,.01)),0.)*.7+.3);}}return c;}
vec3 cevre(vec3 r){float k=smoothstep(-.25,.75,r.y);vec3 c=mix(uYerR*.8,uGokR*1.7,k);c+=uGunR*.05*k;c+=(uGunR*.35+uGokR*.5)*smoothstep(.12,.0,abs(r.y-.32))*.45;return c;}
vec3 sisle(vec3 c,vec3 p,float ks){float d=max(-p.z-uSisK.x,0.)/uSisK.y;float f=1.-exp(-d*d);f=max(f,uSisK.z*smoothstep(uSisK.w,uSisK.w*3.2,abs(p.x)));return mix(c,uSis,f*ks);}
`;
const NES_VS = BUK + `in vec3 aP,aN;in vec2 aU;in vec4 aC;in vec4 aM,aM1,aM2,aM3,aT,aE;uniform float uZaman;out vec3 vP,vN;out vec2 vU;out vec4 vC;flat out vec4 vT,vE;out vec3 vQ;
void main(){mat4 M=mat4(aM,aM1,aM2,aM3);vec3 l=aP;int m=int(aC.a+.5);vec4 p=M*vec4(l,1.);vec3 n=mat3(M)*aN;
if(m==13){float k=max(l.y,0.)*.035;p.x+=sin(uZaman*1.7+aT.w*40.+l.y*.6)*k;p.z+=cos(uZaman*1.3+aT.w*31.+l.x)*k*.6;}
if(m==14){float w=sin(aU.x*7.-uZaman*8.+aT.w*20.)*aU.x*.32;p.xyz+=mat3(M)*aN*w;n+=mat3(M)*vec3(cos(aU.x*7.-uZaman*8.+aT.w*20.)*.6,0.,0.);}
if(m==17){}
vP=p.xyz;vQ=l;vN=n;vU=aU;vC=aC;vT=aT;vE=aE;gl_Position=uVP*vec4(bk(p.xyz),1.);}`;
/* malzeme: 0 mat, 1 boya (örnek rengi), 2 cam, 3 metal, 4 parlak, 5 ön far, 6 stop, 7/8 sinyal, 9/10 siren, 11 ışıldar, 12 pencereli duvar, 13 yaprak, 14 bayrak, 15 mat (örnek rengi), 16 atlas, 17 ışıklı atlas, 18 kar, 19 saydam cam, 20 kristal, 21 yanıp sönen ışık, 22 kumaş/Nerdy, 23 yüz */
const NES = ISIK + `in vec3 vP,vN,vQ;in vec2 vU;in vec4 vC;flat in vec4 vT,vE;out vec4 oC;uniform sampler2D uAtlas,uYuz;uniform float uIsima,uRitim;
void main(){int m=int(vC.a+.5);vec3 n=normalize(vN),v=normalize(uKam-vP);if(dot(n,v)<0.)n=-n;vec3 a=vC.rgb;float sp=0.,ruf=.4,f0=.04,sar=.1,al=1.;vec3 e=vec3(0);
if(m==1){a*=vT.rgb;sp=1.;ruf=.12;f0=.05;}else if(m==2){a=vec3(.012,.018,.026);sp=1.;ruf=.06;f0=.10;}else if(m==3){sp=1.;ruf=.25;f0=.55;}else if(m==4){sp=.8;ruf=.2;}
else if(m==5){e=vec3(1.,.95,.82)*mix(.55,3.2,uGece);}else if(m==6){e=vec3(1.,.03,.015)*(mix(.10,.9,uGece)+vE.x*3.6);a*=vec3(.7,.05,.04);}else if(m==7||m==8){float k=m==7?vE.y:vE.z;e=vec3(1.,.42,.02)*k*3.8;a*=vec3(.9,.45,.1);}
else if(m==9||m==10){float f=step(.5,fract(uZaman*2.6+(m==9?0.:.5)));e=(m==9?vec3(1.,.03,.03):vec3(.04,.18,1.))*(f*5.+.3)*vE.w;}
else if(m==11){e=a*uIsima*(1.+vE.w*0.);a*=.3;}else if(m==12){vec2 q=vU,i=floor(q),f=fract(q);float w=step(.2,f.x)*step(f.x,.8)*step(.22,f.y)*step(f.y,.82);if(abs(n.y)<.5&&w>.5){float h=hs(i+floor(vT.w*97.));float on=step(.45,h)*uGece;vec3 r=h>.86?vec3(.45,.8,1.):h>.62?vec3(1.,.78,.42):vec3(1.,.62,.26);a=mix(vec3(.05,.07,.10),vec3(.03),uGece);e=r*on*(.5+h)*1.5;sp=.8;ruf=.08;f0=.08;}else a*=vT.rgb;}
else if(m==13){a*=vT.rgb;sar=.35;a*=.8+.35*gr(vQ.xz*3.+vQ.y*2.);}else if(m==14||m==15){a*=vT.rgb;sar=.25;}else if(m==16||m==17){vec4 t=texture(uAtlas,vU);if(t.a<.4)discard;a=t.rgb*(m==16?vC.rgb:vec3(1));if(m==17){e=t.rgb*vC.rgb*uIsima*1.15*(.9+.1*sin(uZaman*30.+vT.w*50.)*step(.8,sin(uZaman*.9+vT.w*60.)));a*=.2;}else{sp=.4;ruf=.3;}}
else if(m==18){sar=.3;float s=hs(floor(vP.xz*9.+vec2(0.,0.))+floor(vQ.y*9.));e=vec3(1.)*step(.985,s)*.0;}else if(m==20){sp=1.;ruf=.07;f0=.12;float k=pow(1.-max(dot(n,v),0.),1.6);e=a*vT.rgb*(uIsima*.55+.25*sin(uZaman*1.4+vT.w*30.))+a*vT.rgb*k*1.2;a*=vT.rgb;}
else if(m==21){e=a*uIsima*2.*(.25+.75*step(.5,fract(uZaman*1.3+vU.x)));a*=.3;}else if(m==22){sp=.35;ruf=.35;sar=.2;}else if(m==23){vec4 t=texture(uYuz,vU);a=mix(a,t.rgb,t.a);sp=.35;ruf=.3;sar=.2;}else if(m==24){e=a*uIsima*(.45+.9*uRitim);a*=.3;}
float sh;vec3 L=aydinlat(vP,n,sar,sh);vec3 c=a*L+e;if(sp>0.){vec3 r=reflect(-v,n);float nv=max(dot(n,v),0.),fr=f0+(1.-f0)*pow(1.-nv,5.);vec3 h=normalize(v+uGun);float nh=max(dot(n,h),0.),g=mix(420.,24.,ruf);vec3 env=cevre(r);c=mix(c,c*(1.-fr)+env*fr*(m==3?a*2.:vec3(1.)),sp);c+=uGunR*sh*pow(nh,g)*(g+8.)/60.*mix(.09,.4,f0>.3?1.:0.)*sp;}
c=mix(c,c*.25+vec3(1.,.95,.9)*vE.w*2.,m==9||m==10?0.:clamp(vE.w-1.,0.,1.));oC=vec4(sisle(c,vP,1.),al);}`;
const GOL_VS = `uniform mat4 uGVP;in vec3 aP;in vec4 aC;in vec4 aM,aM1,aM2,aM3;void main(){gl_Position=uGVP*mat4(aM,aM1,aM2,aM3)*vec4(aP,1.);}`, GOL = `precision mediump float;out vec4 oC;void main(){oC=vec4(1);}`;

/* Zemin: yol ve iki yanı tek ızgarada. uYuk: sol yükseklik, sağ yükseklik, taban, dikleşme */
const ZEM_VS = BUK + `in vec3 aP;uniform vec4 uYuk;uniform float uS;out vec3 vP,vN;out vec2 vS;const float P=6.2831853/480.;
float yuk(float x,float s){float ax=abs(x);if(ax<9.35)return 0.;float g=x<0.?uYuk.x:uYuk.y,t=smoothstep(10.,10.+uYuk.w,ax);float n=.62+.2*sin(P*5.*s+x*.09)+.17*sin(P*13.*s-x*.17+1.3)+.13*sin(P*29.*s+x*.31+4.);return uYuk.z+g*t*n+(sin(P*8.*s+x*.2)*.22+sin(P*21.*s-x*.33)*.16)*smoothstep(9.5,13.,ax)*step(abs(uYuk.z),.5);}
void main(){vec3 p=vec3(aP.x,0.,aP.z);float s=uS-p.z;p.y=yuk(p.x,s);float e=.6;vec3 n=vec3(yuk(p.x-e,s)-yuk(p.x+e,s),2.*e,yuk(p.x,s-e)-yuk(p.x,s+e));n.z=-n.z;if(abs(p.x)<9.4)n=vec3(0,1,0);vP=p;vN=n;vS=vec2(p.x,s);gl_Position=uVP*vec4(bk(p),1.);}`;
const ZEM = ISIK + `in vec3 vP,vN;in vec2 vS;out vec4 oC;uniform sampler2D uYol,uYolI,uYer,uYerI;uniform vec4 uTip,uSinir;uniform vec3 uSu1,uSu2,uKopuk;uniform float uIslak,uIsima,uNerd,uRitim,uTers;uniform vec4 uUyari[4];uniform vec3 uUyR;
float dal(vec2 p){return sin(p.x*.9+uZaman*1.3)*.5+sin(p.y*.7-uZaman*1.1+p.x*.4)*.5+sin((p.x+p.y)*1.7+uZaman*2.1)*.3+gr(p*1.3+vec2(uZaman*.5,-uZaman*.4))*1.1;}
void main(){float d=-vP.z;if(d<uSinir.x||d>uSinir.y)discard;float ax=abs(vP.x);vec3 n=normalize(vN),v=normalize(uKam-vP);float sh;vec3 c;vec2 s=vS;int tip=int(uTip.x+.5);
if(ax<9.2){vec2 q=vec2(vP.x/18.4+.5,-s.y*13./480.);vec4 a=texture(uYol,q);vec3 I=texture(uYolI,q).rgb;float yp=a.a;vec3 L=aydinlat(vP,vec3(0,1,0),.05,sh);float bu=fb(vec2(vP.x*.35,s.y*.05+.3));vec3 al=a.rgb*(.86+.28*bu);
float ort=0.;if(uTers>.5){float dx=abs(vP.x),e=fwidth(vP.x)*.7+.01;al=mix(al,texture(uYol,vec2(.5+.9/18.4,q.y)).rgb*(.86+.28*bu),smoothstep(.62+e,.62-e,dx));ort=smoothstep(.085+e,.085-e,abs(dx-.23));al=mix(al,vec3(.98,.60,.03),ort);}
float su=0.;if(uIslak>0.){su=smoothstep(.50,.62,fb(vec2(vP.x*.42,s.y*.105+7.)))*uIslak;al*=1.-.45*uIslak*.8;}
c=al*L;float nv=max(v.y,0.),fr=.03+.97*pow(1.-nv,5.);
if(uIslak>0.){vec2 w=vec2(gr(vec2(vP.x*3.,s.y*1.1)),gr(vec2(vP.x*1.1,s.y*.4+9.)))-.5;vec3 y=cevre(normalize(vec3(-v.x+w.x*.2,v.y,-v.z)));float k=mix(.10,.42,su);c+=y*k*.8;for(int i=-1;i<2;i+=2){float h=s.y+w.y*3.;float id=floor(h/16.),yk=abs(fract(h/16.)-.5);float hh=hs(vec2(mod(id,997.),float(i)+3.));vec3 r=.55+.45*cos(6.283*(hh+vec3(0.,.33,.67)));float dd=9.6-vP.x*float(i)+w.x*1.6;c+=r*r*uIsima*exp(-dd*.30)*smoothstep(.5,.12,yk)*mix(.16,.62,su)*step(.25,hs(vec2(mod(id,991.),float(i))));}}
if(uTers>.5)I=mix(I*smoothstep(.45,.7,abs(vP.x)),vec3(.95,.52,.02)*.5,ort);c+=I*uIsima*(uTip.y>.5?.55+.9*uRitim:1.);
if(uNerd>0.){float t=vP.x/14.+.5;vec3 r=.55+.45*cos(6.283*(t*.9+s.y*.018-uZaman*.7+vec3(0.,.33,.67)));float k=uNerd*step(ax,7.05);c=mix(c,r*r*(1.1+.35*sin(s.y*1.2-uZaman*16.)),k*.62);}
for(int i=0;i<4;i++)if(uUyari[i].z>0.){float o=abs(vP.x-uUyari[i].x);float k=smoothstep(1.75,1.5,o)*uUyari[i].z;float ok=step(.5,fract(s.y*.16+uZaman*uUyari[i].w-o*.22));c+=uUyR*k*(ok*.55+.12)*smoothstep(75.,30.,d);}
c=sisle(c,vP,1.);oC=vec4(c,1.);return;}
if(tip==2)discard;
if(tip==1&&vP.y<uTip.z){vec2 w=vec2(vP.x,s.y);float h=dal(w*.55),hx=dal((w+vec2(.35,0))*.55),hz=dal((w+vec2(0,.35))*.55);vec3 N=normalize(vec3((h-hx)*.55,1.,(hz-h)*.55));vec3 L=aydinlat(vP,N,.2,sh);float k=smoothstep(-.6,2.2,h);c=mix(uSu1,uSu2,k)*L;vec3 r=reflect(-v,N);float fr=.03+.6*pow(1.-max(dot(N,v),0.),4.);c=mix(c,cevre(r),fr);vec3 H=normalize(v+uGun);c+=uGunR*sh*pow(max(dot(N,H),0.),220.)*5.;float kp=smoothstep(1.35,1.75,h+gr(w*2.3)*.6)+smoothstep(1.6,.0,ax-9.3+h*.4)*.7;c+=uKopuk*L*kp*.75;c=sisle(c,vP,1.);oC=vec4(c,1.);return;}
vec2 q=vec2(vP.x,-s.y)/40.;vec4 a=texture(uYer,q);vec3 I=texture(uYerI,q).rgb;float b=fb(vec2(vP.x*.06+3.,s.y*.05));vec3 al=a.rgb*(.72+.56*b);if(n.y<.86&&uTip.w>.5)al=mix(al,uSu1*(.6+.8*fb(vec2(vP.x*.7+vP.y*.9,s.y*.35))),smoothstep(.88,.72,n.y));if(ax<9.45)al*=.55;vec3 L=aydinlat(vP,n,.12,sh);c=al*L+I*uIsima*(uTip.y>.5?.55+.9*uRitim:1.);if(uIslak>0.)c+=cevre(vec3(0,1,0))*.05*uIslak;c*=mix(.72,1.,smoothstep(9.2,10.4,ax));oC=vec4(sisle(c,vP,1.),1.);}`;

/* Yıldız dünyasında yolun altındaki boşluk */
const TAM = `in vec3 aP;out vec2 vU;void main(){vU=aP.xy*.5+.5;gl_Position=vec4(aP.xy,.9999,1.);}`;
const UZAY = `precision highp float;in vec2 vU;out vec4 oC;uniform float uZaman,uS;uniform vec2 uOran;uniform vec3 uA,uBr,uCr;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*gr(p);p=p*2.03+17.1;a*=.5;}return s;}
void main(){vec2 p=(vU-.5)*uOran;p.y+=uS*.0016;vec3 c=uA;float n=fb(p*1.6+3.),m=fb(p*2.3+n*1.4+9.);c+=uBr*smoothstep(.42,.86,n)*.9+uCr*smoothstep(.5,.92,m)*.8;for(int i=0;i<3;i++){float k=float(i),z=26.+k*24.;vec2 q=(vU-.5)*uOran;q.y+=uS*(.0018+.0014*k);q*=z;vec2 g=floor(q),f=fract(q)-.5;float h=hs(g+k*17.);if(h>.9){vec2 o=(vec2(hs(g+3.),hs(g+7.))-.5)*.6;float r=length(f-o),t=.5+.5*sin(uZaman*(1.+h*3.)+h*90.);c+=mix(vec3(1.,.8,.95),vec3(.7,.9,1.),fract(h*70.))*(smoothstep(.13*(2.-k*.4)*.5,0.,r)*(1.+t)+.05/(r*22.+.3)*step(.97,h));}}oC=vec4(c,1.);}`;

/* Yere yapışık ışık ve lekeler; kameraya dönük parçacıklar */
const LEKE_VS = BUK + `in vec3 aP;in vec4 aM,aM1,aT;out vec2 vU;out vec4 vC;flat out int vI;out vec3 vP;void main(){float c=cos(aM1.x),s=sin(aM1.x);vec2 q=aP.xz*vec2(aM1.y,aM1.z);vec3 p=aM.xyz+vec3(q.x*c+q.y*s,0.,-q.x*s+q.y*c);vP=p;vU=aP.xz+.5;vC=aT;vI=int(aM.w+.5);gl_Position=uVP*vec4(bk(p),1.);gl_Position.z-=.0006*gl_Position.w;}`;
const PAR_VS = BUK + `in vec3 aP;in vec4 aM,aM1,aT;uniform vec3 uSag,uUst;out vec2 vU;out vec4 vC;flat out int vI;out vec3 vP;void main(){float c=cos(aM1.x),s=sin(aM1.x);vec2 q=aP.xz*vec2(aM1.y,aM1.z);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);vec3 p=aM.xyz;vP=p;vU=vec2(aP.x+.5,.5-aP.z);vC=aT;vI=int(aM.w+.5);gl_Position=uVP*vec4(bk(p)+uSag*q.x+uUst*q.y,1.);}`;
/* şekil: 0 yumuşak daire, 1 far konisi, 2 halka, 3 duman, 4 kıvılcım çizgisi, 5 yıldız, 6 kare/konfeti, 7 yaprak, 8 dikdörtgen gölge, 9 ok, 10 kalp, 11 buz */
const SEKIL = `precision highp float;in vec2 vU;in vec4 vC;flat in int vI;in vec3 vP;out vec4 oC;uniform vec3 uSis;uniform vec4 uSisK;uniform float uTopla;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
void main(){vec2 p=vU*2.-1.;float r=length(p),a=0.;if(vI==0)a=pow(max(1.-r,0.),2.);else if(vI==1){float f=1.-vU.y,w=.10+f*.9;a=exp(-pow(p.x/w,2.)*2.6)*smoothstep(0.,.10,f)*pow(max(1.-f,0.),1.4)*1.3;}else if(vI==2)a=smoothstep(.16,.0,abs(r-.8));else if(vI==3)a=smoothstep(1.,.1,r+gr(vU*5.+vC.r*9.)*.45)*.8;else if(vI==4)a=smoothstep(1.,.0,abs(p.x)*3.)*smoothstep(1.,.2,abs(p.y));else if(vI==5){float g=atan(p.x,p.y),k=.45+.4*pow(abs(cos(g*2.5)),3.);a=smoothstep(k,k-.14,r);}else if(vI==6)a=step(max(abs(p.x),abs(p.y)),.9);else if(vI==7)a=smoothstep(.06,.0,abs(p.x)-(1.-p.y*p.y)*.5);else if(vI==8){vec2 q=max(abs(p)-vec2(.55,.72),0.);a=smoothstep(.45,.0,length(q*vec2(1.,1.5)));}else if(vI==9){float k=abs(p.x)*.9+p.y*1.;a=smoothstep(.0,.06,.5-abs(k-.1))*step(abs(p.x),.9);}else if(vI==10){vec2 q=vec2(abs(p.x),p.y+.25);float g=length(q-vec2(.38,.42))-.42;a=smoothstep(.05,.0,min(g,abs(q.x)*.9+abs(q.y-.2)*.0+max(-q.y-.55+q.x*1.1,q.y-.5)));}else if(vI==11){float g=mod(atan(p.x,p.y),1.0472)-.5236;vec2 q=r*vec2(sin(g),cos(g));a=smoothstep(.09,.0,abs(q.x))*step(q.y,.95)+smoothstep(.07,.0,abs(abs(q.x)-(.95-q.y)*.6-.02))*step(.5,q.y)*step(q.y,.8);a=min(a,1.);}
float d=max(-vP.z-uSisK.x,0.)/uSisK.y,f=1.-exp(-d*d);a*=vC.a;if(a<.004)discard;if(uTopla>.5)oC=vec4(vC.rgb*a*(1.-f),0.);else oC=vec4(mix(vC.rgb,uSis,f)*a,a);}`;

/* Hava durumu: yağmur, kar, yaprak... yerleri zamandan hesaplanır, işlemciye yük olmaz */
const HAVA_VS = BUK + `in vec3 aP;in vec4 aM;uniform float uZaman,uS,uHiz;uniform vec4 uH1,uH2;uniform vec3 uSag,uUst,uKutu;out vec2 vU;out float vA,vR;
void main(){float t=uZaman;vec3 b=uKutu;vec3 p=aM.xyz*b;p.y=mod(p.y-t*uH1.x*(.7+.6*aM.w),b.y);p.x=mod(p.x+t*uH1.y+sin(t*uH1.w+aM.w*40.)*uH1.z,b.x)-b.x*.5;p.z=mod(p.z+uS+sin(t*uH1.w*.8+aM.w*70.)*uH1.z,b.z)-20.;p.z=-(b.z-40.)+p.z;p.z+=0.;
vec3 y=uUst;float bo=uH2.x*(.6+.8*aM.w);vec3 q;if(uH2.y>0.){vec3 h=normalize(vec3(uH1.y*.3,-uH1.x,uHiz*uH2.w));q=uSag*aP.x*bo*.16-h*aP.z*bo*uH2.y;}else{float a=t*(1.+aM.w*2.)*uH2.z+aM.w*9.;float c=cos(a),s=sin(a);vec2 k=aP.xz*bo;k=vec2(k.x*c-k.y*s,k.x*s+k.y*c);q=uSag*k.x+y*k.y;}
vU=vec2(aP.x+.5,aP.z+.5);vR=aM.w;vA=smoothstep(b.y,b.y*.8,p.y)*smoothstep(0.,.6,p.y);gl_Position=uVP*vec4(bk(p)+q,1.);}`;
const HAVA = `precision highp float;in vec2 vU;in float vA,vR;out vec4 oC;uniform vec3 uR1,uR2;uniform float uSek,uTopla,uGuc,uZaman;void main(){vec2 p=vU*2.-1.;float r=length(p),a;if(uSek<.5)a=exp(-r*r*3.);else if(uSek<1.5)a=(1.-abs(p.x))*(1.-abs(p.y))*.7;else if(uSek<2.5)a=smoothstep(.08,.0,abs(p.x)-(1.-p.y*p.y)*.45);else if(uSek<3.5)a=step(max(abs(p.x),abs(p.y)),.8);else if(uSek<4.5)a=smoothstep(.14,.0,abs(r-.7))+.12*step(r,.7)+smoothstep(.22,.0,length(p-vec2(-.3,-.35)));else{a=exp(-r*r*4.)*(.35+.65*pow(.5+.5*sin(uZaman*3.+vR*60.),2.));}a*=vA*uGuc;if(a<.01)discard;vec3 c=mix(uR1,uR2,step(.5,fract(vR*7.)));oC=uTopla>.5?vec4(c*a,0.):vec4(c*a,a);}`;

/* Son işlem: ışık taşması, hız çizgileri, renk ve kenar karartması */
const PAR = `precision highp float;in vec2 vU;out vec4 oC;uniform sampler2D uT;uniform vec2 uP;uniform float uK;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i%2==0?-1.:1.)*uP;c+=texture(uT,vU+o).rgb;}c*=.25;if(uK>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uK,uK*2.2,l);c=min(c,vec3(12.));}oC=vec4(c,1.);}`;
const BUY = `precision highp float;in vec2 vU;out vec4 oC;uniform sampler2D uT;uniform vec2 uP;void main(){vec3 c=texture(uT,vU).rgb*4.;c+=texture(uT,vU+vec2(uP.x,0)).rgb*2.+texture(uT,vU-vec2(uP.x,0)).rgb*2.+texture(uT,vU+vec2(0,uP.y)).rgb*2.+texture(uT,vU-vec2(0,uP.y)).rgb*2.;c+=texture(uT,vU+uP).rgb+texture(uT,vU-uP).rgb+texture(uT,vU+vec2(uP.x,-uP.y)).rgb+texture(uT,vU+vec2(-uP.x,uP.y)).rgb;oC=vec4(c/16.,1.);}`;
const SON = `precision highp float;in vec2 vU;out vec4 oC;uniform sampler2D uT,uI;uniform float uParla,uHizK,uSars,uZaman,uBeyaz,uOlc;uniform vec3 uTon,uKoyu;uniform vec2 uMerkez;uniform vec4 uKaris;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 u=vU,y=u-uMerkez;float r=length(y);vec3 c;if(uHizK>.01){c=vec3(0);float k=uHizK*.055*smoothstep(.12,.8,r),j=hs(u*917.+uZaman);for(int i=0;i<7;i++){float f=(float(i)+j)/7.;c+=texture(uT,u-y*k*f).rgb;}c/=7.;}else if(uSars>.01){vec2 o=y*uSars*.02;c=vec3(texture(uT,u+o).r,texture(uT,u).g,texture(uT,u-o).b);}else c=texture(uT,u).rgb;
c*=uOlc;c+=texture(uI,u).rgb*uParla*uOlc;c*=uTon;c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),uKaris.x);c*=.98;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));float vg=smoothstep(1.05,.35,length((u-.5)*vec2(1.,.92)));c=mix(uKoyu*c,c,mix(.45,1.,vg));c+=uBeyaz;c+=(hs(u*vec2(1231.,877.)+uZaman)-.5)*.012;oC=vec4(c,1.);}`;
export const GOLGE = { NES_VS, NES, GOL_VS, GOL, ZEM_VS, ZEM, TAM, UZAY, LEKE_VS, PAR_VS, SEKIL, HAVA_VS, HAVA, PAR, BUY, SON };
