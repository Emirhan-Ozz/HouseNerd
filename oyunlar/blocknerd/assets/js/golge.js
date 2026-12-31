// Gölgelendiriciler (GLSL). Tahta dünyanın ortasında durur. Eşya ve zemin gölgelendiricisi her atölye için ayrı derlenir:
// atölyenin kendi parçaları (g) araya girer, seçilmeyen atölyenin kodu derlenmez.
//   g.on     yardımcı işler                g.perde  vec3 perde(vec3 p): güneşin önündeki pencere, yaprak, renkli cam
//   g.blok   if(m==50){…} malzemeleri      g.zemin  void zemin(...): tezgâhın yüzü        g.arka  vec3 arka(vec2 p): zeminsiz atölyenin göğü
// fb: adım sayısı hep 4; uZaman'a bağlı yazılır ki derleyici döngüyü açıp gölgelendiriciyi şişirmesin (temaya ilk giriş üçte bir kısalır)
const GUR = `float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;int k=uZaman<-1.?5:4;for(int i=0;i<k;i++){s+=a*gr(p);p=p*2.03+17.1;a*=.5;}return s;}
float ciz(float d,float w){float f=fwidth(d)*.8+1e-4;return smoothstep(w+f,w-f,abs(d));}
float dol(float d){float f=fwidth(d)*.8+1e-4;return smoothstep(f,-f,d);}
vec3 vor(vec2 p){vec2 b=floor(p),f=fract(p);float d1=9.,d2=9.,k=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y),s=o+vec2(hs(b+o),hs(b+o+7.3))-f;float d=dot(s,s);if(d<d1){d2=d1;d1=d;k=hs(b+o+3.1);}else if(d<d2)d2=d;}return vec3(sqrt(d1),sqrt(d2)-sqrt(d1),k);}
vec3 agac(vec2 w,vec3 r,float h){w+=vec2(h*13.,h*37.);float b=gr(w*vec2(.30,1.1)),k=.5+.5*sin((w.y*3.6+b*4.4)*6.283);k=mix(k,gr(vec2(w.x*1.1,w.y*34.)),.5);return r*(.66+.44*k)*(.86+.26*gr(vec2(w.x*2.6,w.y*88.)));}
`;
const ISIK = g => `precision highp float;precision highp int;precision highp sampler2DShadow;
uniform vec3 uKam,uGun,uGunR,uGokR,uYerR,uSis;uniform vec4 uSisK;uniform mat4 uGVP;uniform sampler2DShadow uGolge;uniform vec4 uNP[8];uniform vec3 uNR[8];uniform float uZaman,uGece,uGolgeV,uIsima,uRitim;
${GUR}${g.on || ''}
${g.perde || 'vec3 perde(vec3 p){return vec3(1);}'}
float golge(vec3 p,vec3 n){if(uGolgeV<.5)return 1.;vec4 q=uGVP*vec4(p+n*.035,1.);vec3 c=q.xyz*.5+.5;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;c.z-=.0009;float s=0.,e=1.1/2048.;s+=texture(uGolge,c+vec3(-e,-e*.4,0));s+=texture(uGolge,c+vec3(e*.4,-e,0));s+=texture(uGolge,c+vec3(e,e*.4,0));s+=texture(uGolge,c+vec3(-e*.4,e,0));return s*.25;}
vec3 aydinlat(vec3 p,vec3 n,float sar,out vec3 sh){sh=golge(p,n)*perde(p);float nl=dot(n,uGun);vec3 c=uGunR*max(nl*(1.-sar)+sar,0.)*sh+mix(uYerR,uGokR,n.y*.5+.5);
for(int i=0;i<8;i++){float r=uNP[i].w;if(r<=0.)continue;vec3 d=uNP[i].xyz-p;float u=length(d);if(u<r){float k=1.-u/r;c+=uNR[i]*k*k*(max(dot(n,d/max(u,.01)),0.)*.7+.3);}}return c;}
vec3 cevre(vec3 r){float k=smoothstep(-.25,.75,r.y);vec3 c=mix(uYerR*.8,uGokR*1.7,k);c+=uGunR*.05*k;c+=(uGunR*.35+uGokR*.5)*smoothstep(.12,.0,abs(r.y-.32))*.45;vec2 q=abs(r.xz-vec2(-.32,-.42))-vec2(.17,.11);c+=(uGunR*.55+uGokR*1.6)*smoothstep(.03,.0,max(q.x,q.y))*step(.2,r.y);return c;}
vec3 sisle(vec3 c,vec3 p){float d=max(length((p.xz-uSisK.zw)*vec2(1.,1.12))-uSisK.x,0.)/uSisK.y;return mix(c,uSis,1.-exp(-d*d));}
`;
const NES_VS = `uniform mat4 uVP;in vec3 aP,aN;in vec2 aU;in vec4 aC;in vec4 aM,aM1,aM2,aM3,aT,aE;uniform float uZaman;out vec3 vP,vN,vL;out vec2 vU;out vec4 vC;flat out vec4 vT,vE;out vec3 vQ;
void main(){mat4 M=mat4(aM,aM1,aM2,aM3);int m=int(aC.a+.5);vec4 p=M*vec4(aP,1.);vec3 n=mat3(M)*aN;
if(m==13){float k=max(aP.y,0.)*.05*length(aM1.xyz);p.x+=sin(uZaman*1.3+aT.w*40.+aP.y*.6)*k;p.z+=cos(uZaman*1.1+aT.w*31.+aP.x)*k*.6;}
if(m==14){float w=sin(aU.x*7.-uZaman*2.6+aT.w*20.)*aU.x*.16*aE.x;p.xyz+=mat3(M)*aN*w;n+=mat3(M)*vec3(cos(aU.x*7.-uZaman*2.6+aT.w*20.)*.5*aE.x,0.,0.);}
vP=p.xyz;vQ=aP;vL=aN;vN=n;vU=aU;vC=aC;vT=aT;vE=aE;gl_Position=uVP*vec4(p.xyz,1.);}`;
/* vC: köşe rengi + malzeme. Örnek verisi: vT renk+tohum, vE = [özel, renk numarası, vurgu, beyaz]. Yazılan değişkenler: a renk, n normal, sp parlama, ruf pürüz, f0 yansıma, sar ışık sarması, e ışıma, al saydamlık */
const NES = g => ISIK(g) + `in vec3 vP,vN,vQ,vL;in vec2 vU;in vec4 vC;flat in vec4 vT,vE;out vec4 oC;uniform sampler2D uAtlas,uYuz,uSim,uRak;
vec4 simge(vec2 q,float i){return texture(uSim,(vec2(mod(i,4.),floor(i*.25+.01))+clamp(q,.02,.98))/vec2(4.,2.));}
void main(){int m=int(vC.a+.5);vec3 n=normalize(vN),v=normalize(uKam-vP);if(dot(n,v)<0.)n=-n;vec3 a=vC.rgb,R=vT.rgb,p=vQ,L0=normalize(vL),A0=abs(L0);float sp=0.,ruf=.4,f0=.04,sar=.1,al=1.,h0=vT.w,t=uZaman,nv=max(dot(n,v),0.);vec3 e=vec3(0);bool ust=L0.y>.5;vec2 q=p.xz;
if(m<30){
if(m==1){a*=R;sp=1.;ruf=.12;f0=.05;}else if(m==2){a=vec3(.012,.018,.026);sp=1.;ruf=.06;f0=.10;}else if(m==3){a*=R;sp=1.;ruf=.25;f0=.55;}else if(m==4){a*=R;sp=.8;ruf=.2;}
else if(m>=5&&m<=7){vec3 g=m==5?p:m==6?p.yxz:p.zyx,N=m==5?A0:m==6?A0.yxz:A0.zyx;a*=R;if(N.x>.75){float r=length(g.yz+vec2(.13,-.2))+gr(g.yz*3.)*.06;a*=.62+.22*sin(r*60.)+.12*gr(g.yz*40.);}else a=agac(vec2(g.x,N.y>N.z?g.z:g.y+g.z*.35),a,h0);sp=.45;ruf=.42;}
else if(m==8){a*=R;a*=.93+.10*gr(p.xz*24.+p.y*31.)+.05*gr(p.xy*7.);sar=.35;}
else if(m==9){a*=R;vec3 d=normalize(vec3(sin(floor(gr(p.xy*1.1+p.z)*5.)*2.1),.8,cos(floor(gr(p.zy*1.1+4.)*5.)*1.7)));float k=abs(fract(dot(p,d)*7.)-.5)*2.;n=normalize(n+d*(k-.5)*.5);a*=.55+.55*sqrt(1.-k*k*.95)+.12*gr(p.xz*30.+p.y*22.);sar=.4;e=a*pow(1.-nv,2.)*.25;}
else if(m==10){a*=R;vec2 w=A0.y>.6?p.xz:A0.x>.6?p.zy:p.xy;float f=fb(w*2.6+h0*9.),k=gr(w*17.);a*=.62+.62*f+.22*(k-.5);n=normalize(n+vec3(gr(w*9.)-.5,0.,gr(w*9.+5.)-.5)*.5);sp=.2;ruf=.6;}
else if(m==11){a*=R;e=a*uIsima;a*=.3;}
else if(m==12){a*=R;float k=pow(1.-nv,2.2);al=.10+.72*k;e=a*(.05+k*.35);sp=1.;ruf=.04;f0=.06;}
else if(m==13){a*=R;sar=.35;a*=.8+.35*gr(p.xz*3.+p.y*2.);}else if(m==14){a*=R;sar=.35;if(vC.r<.01){a=texture(uAtlas,vU).rgb;}}else if(m==16||m==17){vec4 T=texture(uAtlas,vU);if(T.a<.4)discard;a=T.rgb*vC.rgb;if(m==17){e=T.rgb*vC.rgb*uIsima;a*=.2;}else sar=.2;}
else if(m==18){a*=R;sar=.35;a*=.9+.14*gr(p.xz*9.+p.y*8.);}else if(m==20){sp=1.;ruf=.07;f0=.12;float k=pow(1.-nv,1.6);e=a*R*(uIsima*.45+.2*sin(t*.9+h0*30.))+a*R*k*1.1;a*=R;}
else if(m==22){a*=R;sp=.35;ruf=.35;sar=.2;}else if(m==23){vec4 T=texture(uYuz,vU);a=mix(a,T.rgb,T.a);sp=.35;ruf=.3;sar=.2;}else if(m==24){a*=R;e=a*uIsima*(.45+.9*uRitim);a*=.3;}
}else if(m<50){
if(m==30){a*=R;sp=1.;ruf=.14;f0=.05;sar=.15;}
else if(m==35){vec2 w=ust?q:vec2(q.x+q.y,p.y);w+=h0*37.;float f=fb(w*4.),g=fb(w*11.+3.);n=normalize(n-vec3(fb(w*8.+vec2(.09,0))-fb(w*8.),0.,fb(w*8.+vec2(0,.09))-fb(w*8.))*2.2);a=R*mix(1.08,.52,smoothstep(.32,.72,f))*(.78+.44*g);a=mix(a,R*.35+.42,smoothstep(.028,.0,abs(f-.47))*.55);if(!ust)a*=.62+.5*p.y;sp=.45;ruf=.34;sar=.12;}
else if(m==37){a*=R;vec3 r=refract(-v,n,.66);vec3 g=floor(r*3.6+p*4.2+h0*3.);float h=hs(g.xz+g.y*3.17);vec3 g2=floor(r*6.5-p*3.1);float h2=hs(g2.xy+g2.z*5.3);vec3 Q=a;a=Q*(.25+.5*h);e=Q*(.10+h*h*.75+h2*h2*.35)+(Q*.5+.5)*pow(h2,14.)*1.1*(.5+.5*sin(t*2.+h*40.));sp=1.;ruf=.03;f0=.13;sar=.25;}
else if(m==45){a*=R;a*=.86+.28*gr(vP.xz*3.1);e=R*vE.z*(.75+.25*sin(t*7.));sp=.25;ruf=.3;a+=R*vE.x*.5;}
else if(m==46){vec2 g=vec2(mod(vE.y,8.),floor(vE.y/8.+.01));vec4 T=texture(uRak,(g+vU)/vec2(8.,4.));if(T.a<.35)discard;a=vC.rgb;e=vC.rgb*.55;}
else if(m==47){float k=pow(1.-nv,1.8);vec2 w=(ust?q:vec2(q.x+q.y,p.y))*3.2+h0*20.;float c=min(smoothstep(.0,.07,vor(w).y),smoothstep(.0,.17,vor(w*1.9).y));float cat=(1.-c)*(vE.x>.5?1.:.35);a=vec3(.50,.80,1.);e=vec3(.30,.65,1.)*(k*.8+cat*.9);al=.20+.5*k+cat*.6;sp=1.;ruf=.03;f0=.10;al=min(al,.95);}
else if(m==49){a*=R;float k=pow(1.-nv,2.);al=vE.x>0.?vE.x*(.75+.5*k):.18+.6*k;e=a*(.25+k*.9);sp=1.;ruf=.05;}
}else{
${g.blok}
}
if(m>=30&&m!=45&&vE.z>0.){float k=.5+.5*sin(t*8.-(vP.x+vP.z)*.9);e+=(R*.6+.4)*vE.z*(.25+.5*k);}
vec3 sh;vec3 L=aydinlat(vP,n,sar,sh);vec3 c=a*L+e;if(sp>0.){vec3 r=reflect(-v,n);float nw=max(dot(n,v),0.),fr=f0+(1.-f0)*pow(1.-nw,5.);vec3 h=normalize(v+uGun);float nh=max(dot(n,h),0.),g=mix(420.,24.,ruf);vec3 env=cevre(r);c=mix(c,c*(1.-fr)+env*fr*(f0>.3?a*2.:vec3(1.))*(1.-ruf*.8),sp);c+=uGunR*sh*pow(nh,g)*(g+8.)/60.*mix(.09,.4,f0>.3?1.:0.)*sp;if(m==12)al=min(1.,al+dot(c,vec3(.10)));}
if(m>=30)c=mix(c,vec3(1.6,1.55,1.45),clamp(vE.w,0.,1.));oC=vec4(sisle(c,vP),al);}`;
const GOL_VS = `uniform mat4 uGVP;in vec3 aP;in vec4 aM,aM1,aM2,aM3;void main(){gl_Position=uGVP*mat4(aM,aM1,aM2,aM3)*vec4(aP,1.);}`, GOL = `precision mediump float;out vec4 oC;void main(){oC=vec4(1);}`;

/* Zemin: tek levha, tezgâhın yüzü. Atölyenin zemin() işi rengi, normali, ışımayı ve parlamayı yazar. uTah: tahtanın yarı boyu, uTep: tepsi (altlarına yumuşak gölge düşer); kt: en yakınına uzaklık */
const ZEM_VS = `uniform mat4 uVP;in vec3 aP;out vec3 vP;void main(){vP=vec3(aP.x*90.,-.1,aP.z*90.);gl_Position=uVP*vec4(vP,1.);}`;
const ZEM = g => ISIK(g) + `in vec3 vP;out vec4 oC;uniform sampler2D uAtlas;uniform vec4 uTah,uTep;
float kutu(vec2 p,vec4 k){vec2 d=abs(p-k.xy)-k.zw;return length(max(d,0.))+min(max(d.x,d.y),0.);}
${g.zemin}
void main(){vec3 v=normalize(uKam-vP),n=vec3(0,1,0),al=vec3(.5),e=vec3(0),sh;float sp=0.,ruf=.4,f0=.04;vec2 s=vP.xz;float kt=kutu(s,uTah);if(uTep.z>0.)kt=min(kt,kutu(s,uTep));
zemin(s,kt,v,al,n,e,sp,ruf,f0);vec3 L=aydinlat(vP,n,.1,sh),c=al*L+e*uIsima;
if(sp>0.){vec3 r=reflect(-v,n);float fr=f0+(1.-f0)*pow(1.-max(dot(n,v),0.),5.);c=mix(c,c*(1.-fr)+cevre(r)*fr*(1.-ruf*.8),sp);float g=mix(420.,24.,ruf);c+=uGunR*sh*pow(max(dot(n,normalize(v+uGun)),0.),g)*(g+8.)/60.*.09*sp;}
c*=mix(.34,1.,smoothstep(-.1,1.6,kt));oC=vec4(sisle(c,vP),1.);}`;

const TAM = `in vec3 aP;out vec2 vU;void main(){vU=aP.xy*.5+.5;gl_Position=vec4(aP.xy,.9999,1.);}`;
const ARKA = g => `precision highp float;in vec2 vU;out vec4 oC;uniform float uZaman;uniform vec2 uOran;
${GUR}${g.arka}
void main(){oC=vec4(arka((vU-.5)*uOran),1.);}`;

/* Yere yapışık ışıklar ve kameraya dönük parçacıklar */
const LEKE_VS = `uniform mat4 uVP;in vec3 aP;in vec4 aM,aM1,aT;out vec2 vU;out vec4 vC;flat out int vI;void main(){float c=cos(aM1.x),s=sin(aM1.x);vec2 q=aP.xz*vec2(aM1.y,aM1.z);vec3 p=aM.xyz+vec3(q.x*c+q.y*s,0.,-q.x*s+q.y*c);vU=aP.xz+.5;vC=aT;vI=int(aM.w+.5);gl_Position=uVP*vec4(p,1.);gl_Position.z-=.0004*gl_Position.w;}`;
const PAR_VS = `uniform mat4 uVP;in vec3 aP;in vec4 aM,aM1,aT;uniform vec3 uSag,uUst;out vec2 vU;out vec4 vC;flat out int vI;void main(){float c=cos(aM1.x),s=sin(aM1.x);vec2 q=aP.xz*vec2(aM1.y,aM1.z);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);vU=vec2(aP.x+.5,.5-aP.z);vC=aT;vI=int(aM.w+.5);gl_Position=uVP*vec4(aM.xyz+uSag*q.x+uUst*q.y,1.);}`;
/* şekil: 0 yumuşak daire, 1 ışın, 2 halka, 3 duman, 4 kıvılcım, 5 yıldız, 6 kare, 7 yaprak, 8 yumuşak kare, 9 dört köşe parıltı, 10 kalp, 11 buz, 12 kabarcık, 13 nota, 14 altın para, 15 taç yaprağı, 16 talaş, 17 kırık, 18 ip, 19 kırıntı, 20 damla */
const SEKIL = `precision highp float;in vec2 vU;in vec4 vC;flat in int vI;out vec4 oC;uniform float uTopla,uZaman;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
void main(){vec2 p=vU*2.-1.;float r=length(p),a=0.;vec3 R=vC.rgb;if(vI==0)a=pow(max(1.-r,0.),2.);else if(vI==1){float k=1.-abs(p.x);a=pow(k,3.)*smoothstep(1.,.75,abs(p.y))+pow(max(k,0.),14.)*1.5*smoothstep(1.,.9,abs(p.y));}else if(vI==2)a=smoothstep(.16,.0,abs(r-.8));else if(vI==3)a=smoothstep(1.,.1,r+gr(vU*5.+vC.r*9.)*.45)*.8;else if(vI==4)a=smoothstep(1.,.0,abs(p.x)*3.)*smoothstep(1.,.2,abs(p.y));else if(vI==5){float g=atan(p.x,p.y),k=.45+.4*pow(abs(cos(g*2.5)),3.);a=smoothstep(k,k-.14,r);}else if(vI==6){a=step(max(abs(p.x),abs(p.y)),.9);R*=.8+.35*p.y;}else if(vI==7){a=smoothstep(.06,.0,abs(p.x)-(1.-p.y*p.y)*.5);R*=.75+.4*step(0.,p.x);}else if(vI==8){vec2 q=max(abs(p)-.62,0.);a=smoothstep(.38,.0,length(q));}else if(vI==9){vec2 q=abs(p);a=smoothstep(.12,.0,q.x*q.y*8.+max(q.x,q.y)*.10-.02)+pow(max(1.-r,0.),4.);}else if(vI==10){vec2 q=vec2(abs(p.x),p.y*1.05+.18);float g=length(q-vec2(.36,.36))-.44;a=smoothstep(.05,.0,q.y>.36?g:max(q.x*.86-q.y*.62-.42+.0,-q.y-.72+q.x));}else if(vI==11){float g=mod(atan(p.x,p.y),1.0472)-.5236;vec2 q=r*vec2(sin(g),cos(g));a=smoothstep(.09,.0,abs(q.x))*step(q.y,.95)+smoothstep(.07,.0,abs(abs(q.x)-(.95-q.y)*.6-.02))*step(.5,q.y)*step(q.y,.8);a=min(a,1.);}else if(vI==12)a=smoothstep(.13,.0,abs(r-.78))*.8+.14*step(r,.78)+smoothstep(.2,.0,length(p-vec2(-.32,.34)));else if(vI==13){a=smoothstep(.04,.0,length((p-vec2(-.2,-.55))*vec2(.8,1.1))-.28)+step(abs(p.x-.1),.07)*step(-.5,p.y)*step(p.y,.75)+step(abs(p.x-.3),.24)*step(abs(p.y-.68+p.x*.3),.12);a=min(a,1.);}else if(vI==14){a=smoothstep(.95,.88,r);R*=r>.72?1.25:.85+.5*smoothstep(.3,.0,abs(p.x+p.y));}else if(vI==15){a=smoothstep(.06,.0,abs(p.x)-(1.-p.y*p.y)*(.55+.2*p.y));R=mix(R,vec3(1),.25+.25*p.y);}else if(vI==16){float g=atan(p.y,p.x);a=smoothstep(.05,.0,abs(r-.56-.10*g)-.13)*step(-2.6,g);R*=.72+.5*smoothstep(-2.,2.,g)+.15*sin(g*9.);}else if(vI==17){float k=max(p.x*.95+p.y*.45,max(-p.x*.8+p.y*.55,-p.y*1.1-.1*p.x));a=smoothstep(.55,.48,k);R=R*(.8+.5*smoothstep(-.4,.5,p.x+p.y))+.35*smoothstep(.10,.0,abs(k-.42));}else if(vI==18){float k=abs(p.y-sin(p.x*4.2+vC.r*7.)*.42);a=smoothstep(.17,.07,k)*smoothstep(1.,.92,abs(p.x));R*=.75+.4*step(.5,fract(p.x*6.+p.y*2.));}else if(vI==19){float k=r-.58-.5*(gr(vU*4.+vC.rg*19.)-.5);a=smoothstep(.10,.0,k);R*=.7+.55*gr(vU*6.+3.)+.25*p.y;}else if(vI==20){a=smoothstep(.62,.54,r);R=mix(R,vec3(1),.75*smoothstep(.16,.05,length(p-vec2(-.2,.22))));}
a*=vC.a;if(a<.004)discard;oC=uTopla>.5?vec4(R*a,0.):vec4(R*a,a);}`;

/* Hava: yağmur, kar, yaprak... yerleri zamandan hesaplanır */
const HAVA_VS = `uniform mat4 uVP;in vec3 aP;in vec4 aM;uniform float uZaman;uniform vec4 uH1,uH2;uniform vec3 uSag,uUst,uKutu;out vec2 vU;out float vA,vR;
void main(){float t=uZaman;vec3 b=uKutu,p=aM.xyz*b;p.y=mod(p.y-t*uH1.x*(.7+.6*aM.w),b.y);p.x=mod(p.x+t*uH1.y+sin(t*uH1.w+aM.w*40.)*uH1.z,b.x)-b.x*.5;p.z=mod(p.z+sin(t*uH1.w*.8+aM.w*70.)*uH1.z,b.z)-b.z*.55;float bo=uH2.x*(.6+.8*aM.w);vec3 q;if(uH2.y>0.){vec3 h=normalize(vec3(uH1.y*.3,-uH1.x,0.));q=uSag*aP.x*bo*.16-h*aP.z*bo*uH2.y;}else{float a=t*(1.+aM.w*2.)*uH2.z+aM.w*9.,c=cos(a),s=sin(a);vec2 k=aP.xz*bo;k=vec2(k.x*c-k.y*s,k.x*s+k.y*c);q=uSag*k.x+uUst*k.y;}
vec2 kd=max(abs(p.xz)-vec2(4.2),0.);float ic=smoothstep(.0,2.2,length(kd));vU=vec2(aP.x+.5,aP.z+.5);vR=aM.w;vA=smoothstep(b.y,b.y*.8,p.y)*smoothstep(0.,.6,p.y)*mix(uH2.w,1.,ic);gl_Position=uVP*vec4(p+q,1.);}`;
const HAVA = `precision highp float;in vec2 vU;in float vA,vR;out vec4 oC;uniform vec3 uR1,uR2;uniform float uSek,uTopla,uGuc,uZaman;void main(){vec2 p=vU*2.-1.;float r=length(p),a;if(uSek<.5)a=exp(-r*r*3.);else if(uSek<1.5)a=(1.-abs(p.x))*(1.-abs(p.y))*.7;else if(uSek<2.5)a=smoothstep(.08,.0,abs(p.x)-(1.-p.y*p.y)*.45);else if(uSek<3.5)a=step(max(abs(p.x),abs(p.y)),.8);else if(uSek<4.5)a=smoothstep(.14,.0,abs(r-.7))+.12*step(r,.7)+smoothstep(.22,.0,length(p-vec2(-.3,-.35)));else{a=exp(-r*r*4.)*(.35+.65*pow(.5+.5*sin(uZaman*3.+vR*60.),2.));}a*=vA*uGuc;if(a<.01)discard;vec3 c=mix(uR1,uR2,step(.5,fract(vR*7.)));oC=uTopla>.5?vec4(c*a,0.):vec4(c*a,a);}`;

/* Son işlem: ışık taşması, renk, kenar karartması */
const PAR = `precision highp float;in vec2 vU;out vec4 oC;uniform sampler2D uT;uniform vec2 uP;uniform float uK;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i%2==0?-1.:1.)*uP;c+=texture(uT,vU+o).rgb;}c*=.25;if(uK>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uK,uK*2.2,l);c=min(c,vec3(12.));}oC=vec4(c,1.);}`;
const BUY = `precision highp float;in vec2 vU;out vec4 oC;uniform sampler2D uT;uniform vec2 uP;void main(){vec3 c=texture(uT,vU).rgb*4.;c+=texture(uT,vU+vec2(uP.x,0)).rgb*2.+texture(uT,vU-vec2(uP.x,0)).rgb*2.+texture(uT,vU+vec2(0,uP.y)).rgb*2.+texture(uT,vU-vec2(0,uP.y)).rgb*2.;c+=texture(uT,vU+uP).rgb+texture(uT,vU-uP).rgb+texture(uT,vU+vec2(uP.x,-uP.y)).rgb+texture(uT,vU+vec2(-uP.x,uP.y)).rgb;oC=vec4(c/16.,1.);}`;
const SON = `precision highp float;in vec2 vU;out vec4 oC;uniform sampler2D uT,uI;uniform float uParla,uSars,uZaman,uBeyaz,uGri;uniform vec3 uTon,uKoyu;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 u=vU,y=u-.5;vec3 c;if(uSars>.01){vec2 o=y*uSars*.016;c=vec3(texture(uT,u+o).r,texture(uT,u).g,texture(uT,u-o).b);}else c=texture(uT,u).rgb;
c+=texture(uI,u).rgb*uParla;c*=uTon;c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*.8,uGri);c*=.98;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));float vg=smoothstep(1.02,.38,length(y*vec2(1.12,.98)));c=mix(uKoyu*c,c,mix(.45,1.,vg));c+=uBeyaz;c+=(hs(u*vec2(1231.,877.)+uZaman)-.5)*.012;oC=vec4(c,1.);}`;
export const GOLGE = { NES_VS, NES, GOL_VS, GOL, ZEM_VS, ZEM, TAM, ARKA, LEKE_VS, PAR_VS, SEKIL, HAVA_VS, HAVA, PAR, BUY, SON };
