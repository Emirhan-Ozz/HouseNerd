// Saat kulesinin içi: dev kadrana arkadan güneş vurur, gölgesi zemine düşer. Çarklar döner, sarkaç sallanır; akrep ve yelkovan gerçek saati gösterir (içeriden bakınca ters).
import { salon, yol, dai, elips, kutu, gec, yaz, zar, parca, gozluklu, PI, TAU, cos, sin } from './salon-cizim.js?v=24';
const PIR = ['#fff0b4', '#e2ac44', '#a8701e', '#f0c464', '#7a4a10'];
/** Dişli çark: n diş, k kol */
const cark = (x, a, b, r, n, k, l = PIR) => { const p = new Path2D(), d = r * .93, c = r * .81; for (let i = 0; i < n; i++) { const q = i * TAU / n, w = TAU / n; for (const [e, R] of [[-.30, c], [-.17, d], [.17, d], [.30, c]]) p.lineTo(a + cos(q + e * w) * R, b + sin(q + e * w) * R); } p.closePath(); if (k) { const y = r * .66, g = r * .28; for (let i = 0; i < k; i++) { const q = i * TAU / k, w = TAU / k; p.moveTo(a + cos(q + w * .14) * y, b + sin(q + w * .14) * y); p.arc(a, b, y, q + w * .14, q + w * .86); p.arc(a, b, g, q + w * .72, q + w * .28, true); p.closePath(); } } x.fillStyle = gec(x, a - r, b - r, a + r, b + r, l); x.fill(p, 'evenodd'); x.strokeStyle = 'rgba(60,30,6,.8)'; x.lineWidth = r * .016; x.stroke(p); for (const q of [.76, .69, .25]) dai(x, a, b, r * q, 0, 'rgba(255,244,200,.45)', r * .012); dai(x, a, b, r * .15, gec(x, a - r * .05, b - r * .05, r * .2, ['#fff4cc', '#b87a24']), 'rgba(60,30,6,.8)', r * .02); dai(x, a, b, r * .06, '#4a2a0c'); for (let i = 0; i < (k || 6); i++) { const q = (i + .0) * TAU / (k || 6); dai(x, a + cos(q) * r * .72, b + sin(q) * r * .72, r * .026, '#5a3410'); } };
const BUYUK = [700, 0, 480, 480], ORTA = [1190, 0, 320, 320], KUCUK = [1190, 330, 200, 200], BAKIR = [1400, 330, 220, 220];
const K = [-1.75, 1.18], RK = 1.95;
/** Dönen çark ve duvara düşen gölgesi */
const donen = (x, y, z, yon, r, l, hiz, fz = 0) => { const s = yon === 'X' || yon === 'x', d = .10 * (yon === 'X' || yon === 'z' ? 1 : -1); return [[x + (s ? d : -.06), y - .07, z + (s ? .05 : d), yon, r, r, l, 0, (q, t) => { q.a = t * hiz + fz; q.o = .45; }, 1], [x, y, z, yon, r, r, l, [.92, .78, .58], (q, t) => { q.a = t * hiz + fz; }]]; };
export const SALON = salon({
  cuha: '#4c8a78', ah: ['#3a1d0a', '#8a5222'], sedef: '#ffe7a4', metal: '#d79f3a', lam: [1.12, .88, .52], gok: [.17, .13, .09], yer: [.15, .10, .05], serit: [0, 0, 0], gece: '#2c6458', kap: '#c98f2e', yazi: 1, zemin: ['#a8743a', '#3a2412'],
  baslik: [[.02, .23], [.045, .225], [.045, .19], [.09, .185], [.09, .15], [.15, .14], [.16, .03], [.172, .025], [.172, 0]],
  amblem(x) { x.lineWidth = 9; x.beginPath(); for (let i = 0; i < 12; i++) { const q = i * TAU / 12, w = TAU / 12; for (const [e, R] of [[-.3, 74], [-.18, 94], [.18, 94], [.3, 74]]) x.lineTo(cos(q + e * w) * R, sin(q + e * w) * R); } x.closePath(); x.stroke(); x.beginPath(); x.arc(0, 0, 46, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -34); x.moveTo(0, 0); x.lineTo(22, 12); x.stroke(); },
  levha(x) {
    const r = zar(12);
    // kadran: siyah çizgiler saydam cam üstünde
    parca(x, 0, 0, 690, 690, () => { x.translate(345, 345); const c = '#1a0f08'; dai(x, 0, 0, 335, 0, c, 14); dai(x, 0, 0, 300, 0, c, 5); dai(x, 0, 0, 196, 0, c, 7); dai(x, 0, 0, 80, 0, c, 6); for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * TAU / 60); kutu(x, i % 5 ? -2 : -5, -330, i % 5 ? 4 : 10, 30, c); x.restore(); } ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { x.save(); x.rotate(i * TAU / 12); yaz(x, s, 0, -248, 74, c, { aile: 'Georgia, serif', kalin: 700 }); kutu(x, -3, -196, 6, 116, c); x.restore(); }); for (let i = 0; i < 12; i++) { x.save(); x.rotate((i + .5) * TAU / 12); yol(x, 'M0 -190q34 -36 0 -86q-34 50 0 86', 0, 'rgba(26,15,8,.55)', 4); x.restore(); } });
    cark(x, 940, 240, 238, 40, 6); cark(x, 1350, 160, 158, 24, 5, ['#ffe0a0', '#c98f34', '#8a5a18', '#dca84c', '#5f3a0c']); cark(x, 1290, 430, 98, 14, 4); cark(x, 1510, 440, 108, 18, 5, ['#ffc9a0', '#c8692e', '#7a3212', '#d98448', '#5a220a']);
    // sarkaç
    parca(x, 1640, 0, 200, 760, () => { kutu(x, 90, 0, 20, 620, gec(x, 90, 0, 110, 0, ['#7a4a10', '#ffe2a0', '#a8701e'])); for (const b of [120, 330]) kutu(x, 74, b, 52, 26, '#a8701e', 8); dai(x, 100, 652, 98, gec(x, 70, 616, 140, PIR), '#5a3410', 5); dai(x, 100, 652, 74, 0, 'rgba(90,52,16,.7)', 5); gozluklu(x, 100, 648, 46, '#fff6dc', '#3a2008'); });
    // çan
    parca(x, 1850, 0, 190, 230, () => { kutu(x, 0, 0, 190, 22, '#4a2a12', 4); yol(x, 'M95 22V46', 0, '#2a1a0c', 14); yol(x, 'M60 60C64 40 126 40 130 60C136 130 150 160 176 186H14C40 160 54 130 60 60Z', gec(x, 14, 0, 176, 0, ['#5a3410', '#e2ac44', '#fff0b4', '#a8701e', '#5a3410']), '#3a2008', 4); kutu(x, 8, 182, 174, 14, '#c98f2e', 7); dai(x, 95, 208, 15, '#5a3410'); yol(x, 'M52 108H138M46 128H144', 0, 'rgba(58,32,8,.6)', 4); });
    // kirişe tüneyen güvercin
    parca(x, 1850, 240, 190, 170, () => { yol(x, 'M20 118C46 130 70 150 112 146C150 142 160 110 152 78C160 74 172 74 182 70C172 62 168 58 160 54C154 26 118 24 108 52C104 78 70 86 48 100Z', gec(x, 20, 30, 170, 150, ['#c9ced8', '#8d96a8', '#6a7288']), '#3a4050', 4); yol(x, 'M60 104C84 92 112 100 126 116C104 136 80 138 60 104Z', '#7a8398', '#3a4050', 3); gozluklu(x, 134, 54, 21, '#fff', '#2a2430'); yol(x, 'M100 146v16M116 146v16', 0, '#e07a4a', 6); yol(x, 'M166 58l18 6l-18 6z', '#f0a83a'); });
    // ağırlıklar ve makine sehpası
    parca(x, 1850, 420, 190, 420, () => { for (const [a, b] of [[40, 170], [95, 60], [150, 230]]) { yol(x, `M${a} 0V${b}`, 0, '#caa66a', 6); kutu(x, a - 22, b, 44, 160, gec(x, a - 22, 0, a + 22, 0, PIR), 10); kutu(x, a - 22, b + 20, 44, 6, '#5a3410'); kutu(x, a - 22, b + 134, 44, 6, '#5a3410'); dai(x, a, b, 9, '#5a3410'); } });
    parca(x, 700, 560, 920, 300, () => { yol(x, 'M60 40H860L900 290H20Z', 0, '#3a2412', 26); yol(x, 'M60 40H860L900 290H20Z', 0, '#8a6a3a', 9); kutu(x, 30, 140, 860, 20, gec(x, 0, 140, 0, 160, ['#e2ac44', '#7a4a10'])); for (let i = 0; i < 7; i++) { const a = 120 + i * 113; kutu(x, a - 9, 40, 18, 110, gec(x, a - 9, 0, a + 9, 0, PIR)); dai(x, a, 44, 18, '#e2ac44', '#5a3410', 4); } for (const a of [230, 460, 690]) { kutu(x, a - 60, 176, 120, 90, '#2a180a', 10); dai(x, a, 221, 34, '#f6e6bc', '#a8701e', 7); yol(x, `M${a} 221l${r() * 30 - 15} -22`, 0, '#c0301a', 5); } });
    // ip kangalı ve yağdanlık, fenerli sandık
    parca(x, 0, 700, 420, 310, () => { kutu(x, 60, 130, 300, 170, '#6a4020', 8); for (let i = 0; i < 4; i++) kutu(x, 64, 136 + i * 41, 292, 34, i % 2 ? '#8a5a2c' : '#7a4c24', 4); for (const a of [70, 330]) kutu(x, a, 130, 20, 170, '#4a2a12'); yol(x, 'M100 130L112 62H168L180 130Z', gec(x, 100, 0, 180, 0, PIR), '#5a3410', 4); yol(x, 'M164 72L236 24', 0, '#c98f2e', 9); kutu(x, 250, 40, 66, 90, gec(x, 283, 90, 60, ['#fff6c8', '#ffc24a', '#d8842a']), 8); kutu(x, 244, 32, 78, 12, '#3a2412', 5); kutu(x, 244, 122, 78, 12, '#3a2412', 5); yol(x, 'M262 32q21 -34 42 0', 0, '#3a2412', 6); yol(x, 'M283 44V122', 0, '#3a2412', 5); });
  },
  isik: z => { const l = [[1.6, -.12, 3.55, .3, .5, .3, .1], [-4.1, -.12, -3.2, .3, .5, .3, .1]]; for (let i = 0; i < 16; i++) { const t = z * .05 + i * .61; l.push([-1.6 + 1.7 * sin(t * 2 + i * 2.1), -.5 + (i * .37 + z * .02) % 2.4, 1.6 + 1.3 * cos(t * 1.3 + i), .009, .5, .38, .18]); } return l; },
  kart: [
    ...donen(4.86, 1.02, -.55, 'X', .92, BUYUK, .22), ...donen(4.84, .66, .74, 'X', .60, ORTA, -.37, .06), ...donen(4.82, 1.52, 1.30, 'X', .40, KUCUK, .63), ...donen(4.82, .30, -1.60, 'X', .42, BAKIR, -.50, .2), ...donen(4.84, 1.50, -1.78, 'X', .62, ORTA, -.36, .1), ...donen(4.85, .62, 2.05, 'X', .72, BUYUK, .30, .1),
    [4.80, -.42, 0, 'X', 1.75, .57, [700, 560, 920, 300], [.62, .5, .36]],
    // kadranın iki yanındaki çarklar
    ...donen(-4.15, .55, 3.98, 'z', .66, ORTA, .30), ...donen(-3.86, 1.62, 3.96, 'z', .42, BAKIR, -.47, .1), ...donen(.80, 1.92, 3.98, 'z', .74, BUYUK, -.24), ...donen(1.05, .72, 3.96, 'z', .50, ORTA, .36, .1), ...donen(2.05, 1.26, 3.98, 'z', .82, BUYUK, -.22, .05),
    // −x duvarı: sarkaç, ağırlıklar, çark
    [-4.80, 1.0, .75, 'x', .30, 1.14, [1640, 0, 200, 760], [.95, .8, .6], (q, z) => { const a = .26 * sin(z * 1.9); q.a = a; q.z += 1.0 * sin(a); q.y += 1.0 * (1 - cos(a)); }], [-4.86, .95, 2.35, 'x', .40, .88, [1850, 420, 190, 420], [.9, .75, .55]], ...donen(-4.86, 1.45, -.75, 'x', .74, BUYUK, .26), ...donen(-4.84, .55, -1.62, 'x', .46, ORTA, -.42),
    [-3.5, 2.42, .9, 0, .40, .48, [1850, 0, 190, 230], [.95, .8, .6]], [1.05, .02, 3.35, 0, .16, .145, [1850, 240, 190, 170], [1.0, .9, .78], (q, z) => { q.y += .012 * Math.abs(sin(z * 2.2)) * (z % 5 < 2 ? 1 : 0); q.a = .05 * sin(z * .7); }],
    [1.35, -.42, 3.45, 0, .50, .37, [0, 700, 420, 310], [.85, .7, .5]], [-4.1, -.42, -3.3, 0, .50, .37, [0, 700, 420, 310], [.85, .7, .5]],
    ...donen(-2.4, 1.0, -4.0, 'Z', .92, BUYUK, .2), ...donen(-1.12, .62, -3.98, 'Z', .50, ORTA, -.36), ...donen(1.6, 1.2, -4.0, 'Z', .92, BUYUK, -.2),
  ],
  golge: `const float XA=5.,ZA=4.1;const vec2 KD=vec2(-1.75,1.18);const float RK=1.95;
/* Kadranın geçirdiği ışık: 1 cam, 0 demir. q merkezden, dışarıdan bakınca sağ = +x */
float kadran(vec2 q,float t){float l=length(q)/RK;if(l>1.)return 0.;float g=1.-res(vec4(0,0,690,690),vec2(q.x,-q.y)/(2.05*RK)+.5,172.*(t+TK)*uPx).a;float s=0.;for(int i=0;i<2*uBir;i++){float a=(i==0?uSaat.x/12.:uSaat.y/60.)*6.28318,L=i==0?1.08:1.62;vec2 u=don(-a)*q;float w=(i==0?.075:.048)*(1.-.75*smoothstep(.0,L,u.y))+.012;s=max(s,al(max(abs(u.x)-w,max(-u.y-.30,u.y-L)),t));}s=max(s,al(length(q)-.13,t));return g*(1.-s);}
vec3 mekan(vec3 ro,vec3 rd){vec3 c,p,L;vec3 gs=normalize(vec3(-.10,.40,.91));float tz=rd.y<0.?(ZY-ro.y)/rd.y:N,t1=(sign(rd.z)*ZA-ro.z)/rd.z,tx=(sign(rd.x)*XA-ro.x)/rd.x,t=min(tz,min(t1,tx));p=ro+rd*t;vec2 kq=vec2(9.),tu,ts=vec2(.42,.15);vec3 ta=vec3(.27,.135,.07),tb=vec3(.46,.24,.115),td=vec3(.115,.075,.045);float ek=1.,yer=0.;
if(t==tz){yer=1.;vec3 h=p+gs*((ZA-p.z)/gs.z);kq=h.xy-KD;c=tahta(p.xz,.21,vec3(.17,.082,.032),vec3(.40,.215,.09),t);}
else{float s=sign(t==tx?p.x:p.z);tu=t==tx?vec2(p.z*s,p.y):vec2(-p.x*s,p.y);if(t==t1&&s>0.)kq=p.xy-KD;
/* ahşap çatkı: dikmeler, kuşak ve payandalar */float a=abs(fract(tu.x/2.35+.5)-.5)*2.35;float d=min(a-.10,abs(p.y-2.35)-.13);d=min(d,abs(p.y+.62)-.10);if(length(kq)>RK+.34||length(kq)>8.){if(d<0.){c=ahsap(a<.10?tu.yx:tu,vec3(.10,.05,.022),vec3(.24,.13,.055));ek=2.;}else ek=1.-.5*smoothstep(.16,0.,d);}}
float cm=kadran(kq,yer>.5?t+4.:t),l=length(kq);
if(yer>.5){vec2 I=yerI(p);vec3 m=p+gs*(-p.y/gs.y);cm*=smoothstep(-.03,.06,kut(m.xz,vec2(1.46,.83)));c*=uLam*I.x*1.5+uGok*1.5*I.y+vec3(2.5,1.55,.62)*cm;}
else{L=uGok*1.35+uLam*(.12+.22*exp(-pow(p.y-.1,2.)))+vec3(1.,.55,.18)*.34*exp(-pow(length(p-vec3(KD.x,KD.y,ZA))*.40,2.));
if(ek<1.5)c=orgu(tu,ts,ta,tb,td,t)*ek;c*=L*(.55+.45*smoothstep(-.8,-.1,p.y));
/* demir çerçeve ve ışıyan cam */if(l<RK+.26){float e=(l-RK-.11)/.15;c=mix(vec3(.16,.09,.035),vec3(1.05,.68,.24),smoothstep(.2,1.,sqrt(max(1.-e*e,0.))*(.6+.4*kq.y/l)));float an=abs(fract(atan(kq.y,kq.x)*3.8197)-.5);c=mix(c,vec3(.10,.05,.02),al(length(vec2(an*.26*l,l-RK-.12))-.028,t));}
if(l<RK){float g=length(kq-vec2(.35,.45));vec3 is=mix(vec3(2.3,1.55,.62),vec3(1.10,.50,.13),smoothstep(0.,2.2,g))*(.90+.16*gr(kq*3.+uZaman*.04));c=mix(vec3(.05,.028,.012),is,cm);}}
/* cama vuran güneşin tozlu huzmesi */
vec3 kc=vec3(KD,ZA);float hz=huzme(ro,rd,kc+gs*.1,kc-gs*5.,1.55,1.95);c+=vec3(1.,.62,.22)*hz*.10*(.45+1.1*gr(vec2(dot(rd.xz,vec2(.8,.6))*13.+uZaman*.05,rd.y*3.)));
/* tepede kirişler ve mil */
vec3 n;for(int i=0;i<3*uBir;i++){float u=kutuD(ro,rd,vec3(0.,2.72,i==0?1.4:i==1?-1.4:3.),vec3(XA,.10,.11),n);if(u<t){vec3 q=ro+rd*u;c=ahsap(vec2(q.x,q.y+q.z),vec3(.11,.055,.024),vec3(.26,.14,.06))*(uGok*1.5+uLam*.28*max(-n.y,.3)+vec3(1.,.55,.18)*.25*max(n.z,0.));t=u;}}
c=kartlar(c,ro,rd,t)+parilti(ro,rd,t);return c;}`,
});
