// Şato mahzeni: kemerli taş galeri, titreyen meşaleler, üst üste fıçılar. Parmaklıklı pencereden ay ışığı süzülür; ıstaka tutan zırh gözlüğünün arkasından bakar.
import { salon, yol, dai, elips, kutu, gec, yaz, zar, parca, gozluklu, PI, TAU, cos, sin } from './salon-cizim.js?v=24';
/** Fıçının ön yüzü */
const fici = (x, a, b, r, damga, koyu = 0) => { dai(x, a, b, r, koyu ? '#2a1a10' : '#3a2415'); dai(x, a, b, r * .95, gec(x, a - r * .3, b - r * .5, r * 1.7, ['#b57a42', '#7a4a22', '#3f2410'])); x.save(); x.beginPath(); x.arc(a, b, r * .78, 0, TAU); x.clip(); kutu(x, a - r, b - r, r * 2, r * 2, gec(x, a - r, b - r, a + r, b + r, ['#c08c50', '#8d5a2c', '#5f3819'])); for (let i = -3; i < 4; i++) { kutu(x, a + i * r * .24 - 2, b - r, 4, r * 2, 'rgba(40,20,8,.55)'); kutu(x, a + i * r * .24 + 3, b - r, 2, r * 2, 'rgba(255,220,160,.16)'); } kutu(x, a - r, b - r * .1, r * 2, r * .2, 'rgba(60,32,14,.5)'); x.restore(); dai(x, a, b, r * .78, 0, '#241408', r * .035); dai(x, a, b, r * .955, 0, '#7d8084', r * .085); dai(x, a, b, r * .965, 0, 'rgba(230,238,245,.45)', r * .02); for (let i = 0; i < 6; i++) dai(x, a + cos(i * TAU / 6 + .3) * r * .955, b + sin(i * TAU / 6 + .3) * r * .955, r * .028, '#d5dade'); if (damga) damga(a, b, r); };
const MESALE = [[-3.6, .88, 2.66], [-1.2, .88, 2.66], [1.2, .88, 2.66], [3.6, .88, 2.66], [-3.6, .88, -2.66], [-1.2, .88, -2.66], [1.2, .88, -2.66], [3.6, .88, -2.66], [5.2, .88, 1.95], [5.2, .88, -1.95], [-5.2, .88, -1.3]];
const YIGIN = [390, 390, 660, 620], SISE = [1060, 670, 560, 350], SANDIK = [1640, 670, 400, 300], ZIRH = [0, 0, 380, 900], IC = [.86, .60, .39];
export const SALON = salon({
  cuha: '#4f6b80', ah: ['#241a14', '#6b4a32'], sedef: '#cfd6da', metal: '#a9b2b8', lam: [1.12, .88, .60], gok: [.075, .095, .13], yer: [.07, .065, .07], serit: [0, 0, 0], gece: '#33505f', kap: '#4a4f55', zemin: ['#4d4a48', '#14161b'],
  baslik: [[.015, .16], [.03, .15], [.035, .08], [.12, .07], [.155, .05], [.166, .03], [.168, 0]],
  amblem(x) { x.beginPath(); x.moveTo(-70, -72); x.quadraticCurveTo(-34, -62, 0, -86); x.quadraticCurveTo(34, -62, 70, -72); x.quadraticCurveTo(84, 40, 0, 92); x.quadraticCurveTo(-84, 40, -70, -72); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(-44, 44); x.lineTo(48, -48); x.moveTo(44, 44); x.lineTo(-48, -48); x.stroke(); },
  levha(x) {
    const r = zar(17), M = a => gec(x, a - 60, 0, a + 60, 0, ['#4a535b', '#c9d3d9', '#f5fafc', '#8a959d', '#3b434a']);
    // zırh: mızrak yerine ıstaka
    parca(x, 0, 0, 380, 900, () => {
      yol(x, 'M322 20L330 868', 0, '#1a100a', 16); yol(x, 'M322 20L326 440', 0, '#e3b878', 9); yol(x, 'M326 440L330 866', 0, '#5a1f18', 11); kutu(x, 316, 14, 12, 12, '#3f7fc0');
      for (const k of [-1, 1]) { yol(x, `M${186 + k * 34} 520L${186 + k * 44} 830`, 0, '#2b3238', 66); yol(x, `M${186 + k * 34} 520L${186 + k * 44} 830`, 0, k < 0 ? '#aab5bc' : '#7f8b93', 52); yol(x, `M${186 + k * 24} 530L${186 + k * 32} 820`, 0, 'rgba(255,255,255,.5)', 7); dai(x, 186 + k * 38, 672, 36, M(186 + k * 38), '#2b3238', 5); yol(x, `M${186 + k * 20} 846H${186 + k * 96}L${186 + k * 70} 812H${186 + k * 24}Z`, '#8a959d', '#2b3238', 5); }
      yol(x, 'M116 470L92 600L186 580L280 600L256 470Z', M(186), '#2b3238', 6); for (let i = 1; i < 4; i++) yol(x, `M${113 - i * 5} ${470 + i * 30}Q186 ${450 + i * 30} ${259 + i * 5} ${470 + i * 30}`, 0, 'rgba(43,50,56,.7)', 5);
      yol(x, 'M88 300C84 400 110 470 128 480H244C262 470 288 400 284 300C250 270 122 270 88 300Z', gec(x, 88, 280, 284, 480, ['#7f8b93', '#eef4f7', '#97a3ab', '#4b555d']), '#2b3238', 6); yol(x, 'M186 286V478', 0, 'rgba(43,50,56,.6)', 5); yol(x, 'M112 312C116 380 130 440 142 462', 0, 'rgba(255,255,255,.55)', 9);
      yol(x, 'M66 350L44 470L70 560', 0, '#2b3238', 52); yol(x, 'M66 350L44 470L70 560', 0, '#93a0a8', 40); yol(x, 'M300 350L318 440L322 500', 0, '#2b3238', 52); yol(x, 'M300 350L318 440L322 500', 0, '#7f8b93', 40); dai(x, 324, 508, 30, '#aab5bc', '#2b3238', 6); dai(x, 72, 566, 28, '#aab5bc', '#2b3238', 6);
      for (const k of [-1, 1]) { elips(x, 186 + k * 116, 318, 52, 44, '#2b3238'); elips(x, 186 + k * 116, 314, 46, 38, M(186 + k * 116)); }
      yol(x, 'M112 150C112 70 146 40 186 40C226 40 260 70 260 150V236C240 268 206 280 186 282C166 280 132 268 112 236Z', gec(x, 112, 40, 260, 280, ['#8a959d', '#f2f7fa', '#a5b0b7', '#4b555d']), '#2b3238', 6); yol(x, 'M186 44C170 -6 116 -4 84 40C120 20 150 24 186 44Z', '#b3202b', '#5a0e14', 4); kutu(x, 116, 122, 140, 62, '#0e1114', 16); gozluklu(x, 186, 154, 40, '#fff6df', '#0e1114'); for (let i = 0; i < 5; i++) kutu(x, 156 + i * 14, 208, 6, 40, '#2b3238', 3); yol(x, 'M112 194Q186 214 260 194', 0, '#2b3238', 5); });
    // tek fıçılar: 8, üzüm, taç
    const oy = (a, b, q) => { yaz(x, '8', a, b - q * .05, q * .72, '#2b1407', { aile: 'Georgia, serif', kalin: 700 }); dai(x, a, b, q * .5, 0, '#2b1407', q * .045); };
    fici(x, 580, 190, 184, oy); fici(x, 980, 190, 184, (a, b, q) => { for (const [i, j] of [[-1.5, 0], [-.5, 0], [.5, 0], [1.5, 0], [-1, 1], [0, 1], [1, 1], [-.5, 2], [.5, 2], [0, 3]]) dai(x, a + i * q * .2, b - q * .2 + j * q * .18, q * .1, '#2b1407'); yol(x, `M${a} ${b - q * .32}q${q * .05} ${-q * .16} ${q * .26} ${-q * .18}`, 0, '#2b1407', q * .06); });
    for (const a of [580, 980]) { kutu(x, a - 15, 316, 30, 44, '#c9a24a', 6); kutu(x, a - 38, 304, 76, 15, '#e8c66a', 7); yol(x, `M${a} 354v18`, 0, '#a77f2c', 15); }
    // üçlü yığın
    parca(x, 390, 390, 660, 620, () => { kutu(x, 0, 570, 660, 40, '#2c1a0e', 6); fici(x, 168, 420, 162, 0, 1); fici(x, 494, 420, 162, 0, 1); fici(x, 331, 160, 156, oy); yol(x, 'M10 578L60 540M650 578L600 540M330 578V520', 0, '#4a2d18', 26); yol(x, 'M250 14c20 -14 60 -14 80 0s40 10 70 -4', 0, 'rgba(230,238,245,.35)', 3); });
    // demirli kapı
    parca(x, 1170, 0, 430, 660, () => { yol(x, 'M10 660V200A205 200 0 0 1 420 200V660Z', '#22262b'); yol(x, 'M34 660V206A181 178 0 0 1 396 206V660Z', gec(x, 34, 0, 396, 0, ['#4a2d18', '#8a5a32', '#6a4224', '#3f2614'])); for (let i = 1; i < 6; i++) kutu(x, 34 + i * 60, 40, 5, 620, 'rgba(20,10,4,.7)'); for (const b of [250, 520]) { yol(x, `M34 ${b}H330q34 0 44 -26M330 ${b}q34 0 44 26`, 0, '#1c2024', 24); yol(x, `M34 ${b - 4}H330`, 0, '#59626a', 5); for (let i = 0; i < 5; i++) dai(x, 62 + i * 62, b, 7, '#8d979e'); } dai(x, 340, 390, 32, 0, '#1c2024', 14); dai(x, 338, 388, 32, 0, '#7f8b93', 5); kutu(x, 150, 90, 130, 100, '#0a0c0f', 10); for (let i = 0; i < 4; i++) kutu(x, 168 + i * 30, 90, 9, 100, '#59626a'); });
    // kalkan ve çapraz ıstakalar
    parca(x, 1610, 0, 430, 430, () => { for (const k of [-1, 1]) { x.save(); x.translate(215, 215); x.rotate(k * .8); kutu(x, -8, -214, 16, 428, '#1a100a', 6); kutu(x, -5, -210, 10, 250, '#e3b878', 4); kutu(x, -6, 40, 12, 168, k < 0 ? '#7a1d22' : '#1f4a6b', 5); x.restore(); } yol(x, 'M95 84Q155 98 215 66Q275 98 335 84Q352 280 215 372Q78 280 95 84Z', '#1c2024'); yol(x, 'M109 98Q160 110 215 82Q270 110 321 98Q334 270 215 354Q96 270 109 98Z', '#8b1e2a'); yol(x, 'M215 82Q270 110 321 98Q334 270 215 354Z', '#24506e'); yol(x, 'M109 98Q160 110 215 82Q270 110 321 98Q334 270 215 354Q96 270 109 98Z', 0, '#d8b45a', 9); gozluklu(x, 215, 196, 72, '#fff6df', '#16181c'); });
    // şişelik
    parca(x, 1060, 670, 560, 350, () => { kutu(x, 0, 0, 560, 350, '#2c1a0e', 8); kutu(x, 14, 14, 532, 322, '#0d0806'); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const a = 58 + i * 89, b = 54 + j * 80; x.save(); x.translate(a, b); x.rotate(PI / 4); kutu(x, -32, -32, 64, 64, '#4a2d18'); kutu(x, -26, -26, 52, 52, '#120a06'); x.restore(); if (r() < .85) { const c = ['#2f6b42', '#6b1f2c', '#8a6a2a', '#27506b'][Math.floor(r() * 4)]; dai(x, a, b, 24, c, '#050505', 3); dai(x, a, b, 11, '#e8d9b0'); dai(x, a - 8, b - 9, 4, 'rgba(255,255,255,.7)'); } } });
    // sandık
    parca(x, 1640, 670, 400, 300, () => { yol(x, 'M40 120C40 20 360 20 360 120Z', gec(x, 0, 30, 0, 120, ['#8a5a32', '#4a2d18']), '#1c2024', 9); yol(x, 'M46 124H354L340 160H60Z', '#ffcf4a'); for (let i = 0; i < 26; i++) dai(x, 66 + r() * 268, 112 + r() * 40, 13, gec(x, 60, 100, 280, ['#fff2a8', '#f2b52c']), '#a86f12', 3); dai(x, 120, 116, 15, '#e0314a'); dai(x, 280, 120, 15, '#35b0d8'); kutu(x, 36, 156, 328, 134, gec(x, 0, 156, 0, 290, ['#7a4a26', '#3f2614']), 8); for (const a of [70, 200, 330]) kutu(x, a - 13, 156, 26, 134, '#59626a'); kutu(x, 176, 150, 48, 56, '#d8b45a', 7); dai(x, 200, 172, 8, '#16181c'); });
    // fare, peynirini kaçırır
    parca(x, 1640, 440, 190, 100, () => { yol(x, 'M130 70C160 76 170 50 186 58', 0, '#c99a94', 5); elips(x, 92, 62, 50, 28, '#8b8f98'); elips(x, 50, 58, 27, 22, '#9ba0aa'); dai(x, 62, 34, 14, '#8b8f98'); dai(x, 62, 34, 8, '#d9a7a2'); dai(x, 26, 62, 5, '#3a2a2a'); gozluklu(x, 44, 54, 10, '#fff', '#16181c'); yol(x, 'M0 82L30 62V88H0Z', '#ffd34a', '#c98f1a', 3); for (const a of [62, 78, 108, 122]) kutu(x, a, 84, 6, 12, '#6b6f78'); });
    // meşale demiri
    parca(x, 1840, 440, 100, 220, () => { yol(x, 'M50 60V200M50 200L20 214M50 150H16', 0, '#16181c', 14); yol(x, 'M22 20H78L66 74H34Z', '#2b3036', '#0c0e10', 5); yol(x, 'M22 20H78', 0, '#8d979e', 7); yol(x, 'M46 74V190', 0, '#59626a', 4); });
  },
  alev: MESALE.map(m => [...m, .50]),
  kart: [
    ...MESALE.map(([a, b, c]) => [a, b - .30, c, 0, .10, .22, [1840, 440, 100, 220], [1.1, .75, .5]]),
    // kemerlerin ardı: fıçılar, şişelik, sandık
    ...[[-2.4, 1], [2.4, 1], [2.4, -1], [0, -1]].map(([a, b]) => [a, -.13, b * 4.25, b > 0 ? 'z' : 'Z', .71, .67, YIGIN, IC]), ...[[0, 1], [-2.4, -1], [4.8, 1]].map(([a, b]) => [a, -.02, b * 4.6, b > 0 ? 'z' : 'Z', .86, .54, SISE, IC]), ...[[-4.8, 1], [4.8, -1]].map(([a, b]) => [a, -.4, b * 4.1, b > 0 ? 'z' : 'Z', .53, .40, SANDIK, [1.15, .82, .53]]),
    // üç büyük fıçı ve kalkan
    ...[-1, 0, 1].map(i => [5.44, -.16, i * 1.42, 'X', .68, .68, i ? [796, 6, 368, 368] : [396, 6, 368, 368], [.62, .46, .32]]), [5.45, 1.26, 0, 'X', .66, .66, [1610, 0, 430, 430], [.72, .58, .46]],
    [-5.46, .23, -.05, 'x', .67, 1.03, [1170, 0, 430, 660], [.58, .45, .33]], [-5.45, 1.25, -2.05, 'x', .5, .5, [1610, 0, 430, 430], [.7, .56, .44]],
    // zırhlar, peynir kaçıran fare
    [-.72, .18, 2.72, 'z', .41, .97, ZIRH, [1.05, .82, .62]], [.9, .18, -2.72, 'Z', .41, .97, ZIRH, [1.05, .82, .62]],
    [0, -.71, 2.45, 'z', .17, .09, [1640, 440, 190, 100], [.8, .62, .45], (q, z) => { q.x = (z * .55 + 4) % 15 - 7; q.y += .012 * Math.abs(sin(z * 14)); if (Math.abs(q.x) > 5) q.o = 0; }],
  ],
  golge: `const float P=2.4,ZA=2.95,ZB=4.7,XA=5.5;
/* Taş örgü: bloklar, derz ve yüz pürüzü */
vec3 tas(vec2 u,vec2 s,float t){float r=floor(u.y/s.y);u.x+=(.5*mod(r,2.)+.25*hs(vec2(r,2.)))*s.x;vec2 i=vec2(floor(u.x/s.x),r),f=.5-abs(fract(u/s)-.5);f*=s;float w=.012+.012*gr(u*9.);float dz=al(w-min(f.x,f.y),t);vec3 c=mix(vec3(.17,.185,.205),vec3(.30,.30,.295),hs(i))*(.66+.62*fb(u*5.));return mix(vec3(.055,.06,.07),c,dz);}
/* Meşalelerin duvara verdiği ışık: galerinin ayaklarında ve uç duvarlarda */
vec3 ates(vec3 p){float x=abs(p.x),f=x<2.4?1.2:3.6,k=.86+.12*sin(uZaman*9.+f*sign(p.x)*4.+sign(p.z)*2.)*sin(uZaman*3.7+f);vec3 d=vec3(x-f,p.y-.82,abs(p.z)-2.62);vec3 e=vec3(x-5.2,p.y-.82,abs(p.z)-1.75);return vec3(1.65,.66,.18)*k*(.22/(.10+dot(d,d))+.24/(.12+dot(e,e)));}
/* Kemer açıklığı: d<0 iç */
float kemer(vec2 q){return q.y>.42?length(vec2(q.x,q.y-.42))-.86:abs(q.x)-.86;}
vec3 mekan(vec3 ro,vec3 rd){vec3 c0=vec3(0),kt=vec3(1),p,D0=rd;float tz=zemD(ro,rd,vec2(XA,ZB));
vec3 ay=normalize(vec3(.80,-.56,-.36)),pc=vec3(-XA,1.62,2.05);
if(tz>0.){p=ro+rd*tz;vec3 z=tas(p.xz+vec2(.3,.1),vec2(.86,.58),tz)*1.05;vec2 I=yerI(p);float ic=step(abs(p.z),ZA);c0=z*(uLam*I.x*1.7*ic+(uGok*1.7+ates(p)*.62)*I.y);/* ay ışığı parmaklıktan düşer */vec3 q=p-ay*(p.x+XA)/ay.x-pc;float pn=smoothstep(.05,-.05,kut(q.zy,vec2(.34,.36)))*smoothstep(.02,.05,abs(abs(q.z)-.12));c0+=z*vec3(.55,.80,1.25)*pn*1.5;float su=smoothstep(.60,.70,gr(p.xz*2.1+3.));kt=vec3(.03+(.10+.5*su)*pow(1.-abs(rd.y),3.))*I.y;TK=tz+4.;ro=p;rd.y=-rd.y;}
float t=N,kr=1.,ek=0.;vec3 L=uGok*1.4,c=vec3(0);vec2 tu,ts=vec2(.46,.25);int yz=0;float t1=(sign(rd.z)*ZA-ro.z)/rd.z,tx=(sign(rd.x)*XA-ro.x)/rd.x,h1=ro.y+rd.y*t1,s=sign(rd.z);
if(h1<1.5){t=t1;yz=1;}else{const float K=ZA/1.25;vec2 o=vec2((ro.y-1.5)*K,ro.z),d=vec2(rd.y*K,rd.z);float a=dot(d,d),b=dot(o,d);t=(-b+sqrt(max(b*b-a*(dot(o,o)-ZA*ZA),0.)))/a;yz=2;}
if(tx<t){t=tx;yz=3;}p=ro+rd*t;
if(yz==1){float k=floor(p.x/P+.5);vec2 q=vec2(p.x-k*P,p.y);float d=kemer(q);tu=p.xy;L+=uLam*.14*exp(-pow(p.y-.2,2.));kr=.7+.3*smoothstep(0.,.07,d);
if(d<0.&&abs(k)<2.5){/* kemerin içi, sonra arka oda */float der=(s*(ZA+.34)-ro.z)/rd.z;vec3 pd=ro+rd*der;float dd=kemer(vec2(pd.x-k*P,pd.y));if(dd>0.){t=mix(t,der,clamp(-d/(dd-d),0.,1.));p=ro+rd*t;tu=vec2(p.z*1.4,atan(p.y-.42,p.x-k*P)*.9);ts=vec2(.36,.30);kr=1.;}
else{float tb=(s*ZB-ro.z)/rd.z,ta=(k*P+sign(rd.x)*1.2-ro.x)/rd.x,tc=rd.y>0.?(1.45-ro.y)/rd.y:N;t=min(tb,min(ta,tc));p=ro+rd*t;tu=t==tb?p.xy:t==ta?p.zy:p.xz;kr=.45+.55*smoothstep(-.8,-.2,p.y);L=uGok*1.2+vec3(1.1,.5,.18)*.40*exp(-length(p-vec3(k*P,.9,s*4.2))*.9);ek=1.;}}
else if(d<.30&&q.y>.42){float l=length(vec2(q.x,q.y-.42));tu=vec2(atan(q.x,q.y-.42)*l,l-.86);tu.y=clamp(tu.y,.02,.28);ts=vec2(.262*l,.30);L*=1.2;kr*=1.12;}}
else if(yz==2){float a=atan(p.y-1.5,abs(p.z)),kb=1.2-abs(fract(p.x/P)-.5)*P,ka=step(kb,.20);tu=mix(vec2(p.x,a*2.4),vec2(a*2.4,.14),ka);ts=mix(vec2(.42,.22),vec2(.62,.30),ka);kr=mix(.45+.55*smoothstep(.2,.55,kb),1.15,ka);}
else{s=sign(p.x);tu=vec2(p.z*s,p.y)+7.;ts=vec2(.50,.28);L=uGok*1.6;if(s>0.)for(int i=0;i<3*uBir;i++){kr*=1.-.7*smoothstep(.85,.6,length(vec2(p.z-(float(i)-1.)*1.42,p.y+.16)));}}
c=tas(tu,ts,t)*(L+ates(p)*(1.-ek))*kr;
if(yz==3&&s<0.){/* parmaklıklı pencere */vec2 g=p.zy-pc.zy;float e=kut(g,vec2(.34,.36));if(e<0.){c=vec3(.30,.52,.95)*1.5+vec3(1.4,1.6,1.8)*smoothstep(.16,.14,length(g-vec2(-.10,.10)));c*=1.-max(al(abs(abs(g.x)-.12)-.022,t),al(abs(g.y)-.02,t))*.96;}else if(e<.10)c*=1.7;}
/* ay ışığı huzmesi, kartlar, meşaleler */
float hz=huzme(ro,rd,pc,pc+ay*4.3,.34,.46);c+=vec3(.34,.55,.95)*hz*.17*(.55+.9*gr(vec2(dot(D0.xz,vec2(.6,.8))*12.,D0.y*12.-uZaman*.08)));
c=kartlar(c,ro,rd,t)+alevler(ro,rd,t);return c0+kt*c;}`,
});
