// Caz kulübü: loş bir bodrum. Sahnede ışık huzmesinin altında kontrbas durur, dumanın içinden notalar yükselir; karşı duvarda arkadan aydınlatılmış bar.
import { salon, yol, dai, elips, kutu, gec, yaz, zar, parca, gozluklu, PI, TAU, cos, sin } from './salon-cizim.js?v=23'; import { T } from './dil.js?v=23';
const nota = (x, a, b, s, c, cift) => { x.save(); x.translate(a, b); x.scale(s, s); x.fillStyle = x.strokeStyle = c; x.lineWidth = 5; elips(x, 0, 0, 13, 9.5, c, -.4); x.beginPath(); x.moveTo(11, -4); x.lineTo(11, -58); if (cift) { x.lineTo(51, -68); x.lineTo(51, -12); } x.stroke(); if (cift) { elips(x, 40, -8, 13, 9.5, c, -.4); yol(x, 'M11 -58L51 -68V-54L11 -44Z', c); } else yol(x, 'M11 -58C14 -44 34 -40 28 -20C28 -34 18 -38 11 -40Z', c); x.restore(); };
/** Siyah beyaz sahne fotoğrafı: gözlüklü küp ve çalgısı */
const foto = (x, a, b, w, h, renk, sapka, ad) => parca(x, a, b, w, h, () => { kutu(x, 0, 0, w, h, gec(x, 0, 0, w, h, ['#f0c878', '#8d5c22', '#e2b061'])); kutu(x, 12, 12, w - 24, h - 24, '#17100b'); kutu(x, 20, 20, w - 40, h - 40, gec(x, w * .5, h * .4, w * .8, ['#cbb391', '#6a543f', '#241a14'])); const u = w * .27, y = h * .44; kutu(x, w / 2 - u, y - u * .7, u * 2, u * 1.75, gec(x, w / 2 - u, y - u, w / 2 + u, y + u, [renk, '#3b2f26']), u * .3); gozluklu(x, w / 2, y, u * .62, '#efe3cd', '#15100c'); if (sapka) { kutu(x, w / 2 - u * 1.25, y - u * .82, u * 2.5, u * .2, '#15100c', 6); kutu(x, w / 2 - u * .75, y - u * 1.5, u * 1.5, u * .75, '#15100c', 14); kutu(x, w / 2 - u * .75, y - u, u * 1.5, u * .16, '#a5834f'); } else yol(x, `M${w / 2 - u} ${y - u * .55}q${u} ${-u * .9} ${u * 2} 0`, 0, '#15100c', u * .22); yaz(x, ad, w / 2, h - 34, 20, '#efe0c2', { aile: 'Georgia, serif', kalin: 700 }); });
const MASA = [[-4.5, 1.25], [2.1, 3.5], [-3.3, -3.3], [3.2, -3.2]];
export const SALON = salon({
  cuha: '#165a70', ah: ['#1c0a08', '#6d2a1a'], sedef: '#f2d79a', metal: '#d9a441', lam: [1.12, .84, .52], gok: [.035, .05, .06], yer: [.05, .03, .025], serit: [0, 0, 0], gece: '#0f3a4a', kap: '#7a1f24', yazi: 1, zemin: ['#4a2a1c', '#120a0c'],
  baslik: [[.015, .2], [.05, .195], [.09, .17], [.13, .12], [.155, .06], [.16, .03], [.166, 0]],
  amblem(x) { nota(x, -26, 52, 2.1, 'rgba(255,255,255,.14)', true); x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 118, 0, TAU); x.stroke(); },
  levha(x) {
    const r = zar(3);
    // kontrbas
    parca(x, 0, 0, 380, 900, () => {
      const g = gec(x, 60, 0, 330, 0, ['#5a1e0b', '#c4631f', '#f0a04a', '#b04f18', '#4a1607']); yol(x, 'M182 24C160 20 160 -2 188 6C222 10 214 44 196 40V60', 0, '#7a3412', 18); kutu(x, 180, 40, 26, 390, '#1a0e0a', 8); for (const b of [70, 100]) { kutu(x, 150, b, 26, 12, '#d9b060', 5); kutu(x, 210, b + 14, 26, 12, '#d9b060', 5); }
      yol(x, 'M193 330C150 330 142 372 118 402C84 440 82 498 112 536C126 556 122 574 100 596C40 652 46 800 130 838C166 852 220 852 256 838C340 800 346 652 286 596C264 574 260 556 274 536C304 498 302 440 268 402C244 372 236 330 193 330Z', g, '#2a0d05', 10);
      yol(x, 'M193 346C160 346 152 384 130 412C102 446 100 494 126 530C142 556 138 584 114 608C62 662 70 786 138 822', 0, 'rgba(255,214,140,.4)', 7); yol(x, 'M193 330L206 330L212 690H174L180 330Z', '#16100d'); yol(x, 'M128 566c-18 -6 -16 -26 -2 -22c8 40 -22 60 -4 98c10 10 24 -8 10 -18M258 566c18 -6 16 -26 2 -22c-8 40 22 60 4 98c-10 10 -24 -8 -10 -18', 0, '#1c0905', 8);
      kutu(x, 146, 700, 94, 14, '#e9c98b', 4); yol(x, 'M160 714V738M226 714V738', 0, '#e9c98b', 8); yol(x, 'M176 724H210L206 818H180Z', '#16100d'); x.strokeStyle = 'rgba(255,240,210,.85)'; x.lineWidth = 2; for (const k of [-10, -3.4, 3.4, 10]) { x.beginPath(); x.moveTo(193 + k * .6, 60); x.lineTo(193 + k * 1.6, 702); x.lineTo(193 + k, 730); x.stroke(); } kutu(x, 188, 844, 10, 50, '#c9c2b4'); yol(x, 'M300 470L352 860', 0, '#3a1a0d', 9); yol(x, 'M306 470L358 858', 0, '#efe3cd', 3); });
    // saksofon, ayağında
    parca(x, 390, 0, 300, 560, () => { yol(x, 'M150 520L90 552M150 520L214 552M150 300V520', 0, '#2c2622', 10); const g = gec(x, 60, 0, 260, 0, ['#8a5512', '#f4c65a', '#fff0b8', '#d99a2c', '#7d4a0e']); yol(x, 'M96 66C60 60 62 24 100 24H132', 0, '#1a1512', 14); yol(x, 'M130 26C152 24 152 40 150 60L142 360C140 440 226 446 234 366L238 268', 0, '#7d4a0e', 54); yol(x, 'M130 26C152 24 152 40 150 60L142 360C140 440 226 446 234 366L238 268', 0, g, 44); yol(x, 'M206 282C206 240 176 214 168 186C210 176 264 172 298 190C284 220 270 246 266 284Z', g, '#7d4a0e', 5); elips(x, 233, 184, 62, 15, '#5a3208'); for (let i = 0; i < 7; i++) { dai(x, 146 - i * .6, 100 + i * 38, 13, '#ffe9a6', '#7d4a0e', 5); dai(x, 174, 118 + i * 34, 6, '#fff7dc'); } });
    // kuyruklu piyano
    parca(x, 700, 0, 780, 560, () => { yol(x, 'M150 300L210 30C330 50 560 80 712 268Z', gec(x, 200, 30, 600, 300, ['#3a2f33', '#15110f', '#0b0909']), '#4d3c34', 5); yol(x, 'M172 290L222 62C330 82 520 110 660 262Z', gec(x, 220, 60, 560, 300, ['#c98a3a', '#7a3f16', '#2c130a'])); x.strokeStyle = 'rgba(255,225,160,.5)'; x.lineWidth = 2; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(190 + i * 28, 284); x.lineTo(226 + i * 18, 80 + i * 8); x.stroke(); } yol(x, 'M470 290L500 150', 0, '#2b2320', 9); kutu(x, 70, 282, 650, 92, gec(x, 0, 282, 0, 374, ['#40343a', '#120e0e', '#1f1719']), 16); kutu(x, 70, 286, 650, 5, 'rgba(255,220,160,.45)'); kutu(x, 40, 318, 150, 26, '#f4ead4', 4); for (let i = 0; i < 9; i++) kutu(x, 52 + i * 15, 318, 8, 15, '#120e0e'); yol(x, 'M110 374L118 540M420 374V540M660 374L652 540', 0, '#171212', 26); for (const a of [118, 420, 652]) dai(x, a, 544, 11, '#c08a35'); kutu(x, 84, 226, 86, 58, '#efe0c0', 4); for (let i = 0; i < 4; i++) kutu(x, 92, 238 + i * 11, 70, 2, '#5b4a3a'); dai(x, 640, 262, 18, '#ffe2a0'); });
    // küçük masa: abajur, iki bardak
    parca(x, 1490, 0, 340, 560, () => { yol(x, 'M170 260V524', 0, '#1c1412', 18); elips(x, 170, 530, 82, 20, '#120c0b'); elips(x, 170, 262, 158, 32, '#1d0f0d'); elips(x, 170, 252, 158, 32, gec(x, 170, 250, 160, ['#d9834a', '#7a2a1c', '#421310'])); kutu(x, 163, 150, 14, 96, '#caa050'); elips(x, 170, 244, 30, 9, '#caa050'); yol(x, 'M126 56H214L250 156H90Z', gec(x, 170, 110, 90, ['#fff0b0', '#ff9d45', '#d33a22'])); kutu(x, 90, 150, 160, 9, '#ffd27a', 4); for (const [a, c] of [[74, '#e8a13a'], [268, '#c43a4a']]) { yol(x, `M${a - 26} 190L${a} 222L${a + 26} 190Z`, c); yol(x, `M${a - 30} 184L${a} 222L${a + 30} 184ZM${a} 222V250M${a - 16} 252H${a + 16}`, 0, 'rgba(255,255,255,.75)', 4); } });
    // eski usul mikrofon
    parca(x, 1840, 0, 190, 780, () => { yol(x, 'M95 190V742', 0, '#b9b2a4', 12); yol(x, 'M91 190V742', 0, '#fff', 3); elips(x, 95, 752, 74, 18, '#2a2422'); elips(x, 95, 746, 70, 15, '#6f675c'); kutu(x, 34, 20, 122, 170, gec(x, 34, 0, 156, 0, ['#77716a', '#f3efe6', '#9a948a', '#5a544e']), 56); for (let i = 0; i < 5; i++) kutu(x, 52 + i * 19, 40, 9, 128, '#2a2522', 5); kutu(x, 30, 92, 130, 26, gec(x, 0, 92, 0, 118, ['#fff', '#a39c90']), 6); gozluklu(x, 95, 74, 26, '#fffaf0', '#171311'); });
    // bar rafları
    parca(x, 390, 570, 920, 450, (_, W, H) => { kutu(x, 0, 0, W, H, '#1a0b08', 30); kutu(x, 18, 18, W - 36, H - 36, gec(x, W / 2, H * .5, W * .55, ['#ffc466', '#e07a26', '#5e2410']), 18); for (const b of [148, 290, 430]) { const R = ['#1f5c3a', '#7a1420', '#e9b04c', '#244f7a', '#f3e3c0', '#5a2a6a', '#b0481a', '#0f2f2a']; for (let a = 40; a < W - 50;) { const w = 20 + r() * 22, h = 68 + r() * 40, c = R[Math.floor(r() * 8)]; if (r() < .9) { kutu(x, a, b - h, w, h, c, 7); kutu(x, a + w * .3, b - h - 26, w * .4, 34, c, 3); kutu(x, a + w * .28, b - h - 32, w * .44, 10, '#efd9a0', 2); kutu(x, a + 3, b - h * .62, w - 6, h * .32, '#f6ead0', 2); kutu(x, a + 3, b - h + 4, 4, h - 8, 'rgba(255,255,255,.45)', 2); } a += w + 9; } kutu(x, 18, b, W - 36, 12, '#3a170c'); kutu(x, 18, b, W - 36, 3, '#ffd58a'); } });
    for (const [a, c, k, ad] of [[1318, '#b9a07c', 1, T('Bay Sol', 'Mr. Sol')], [1488, '#a9b0a6', 0, 'Bayan Mi'], [1658, '#c7a48e', 1, 'La Fa']]) { x.save(); x.translate(a, 570); x.scale(.66, .66); foto(x, 0, 0, 250, 320, c, k, ad === 'Bayan Mi' ? T('Bayan Mi', 'Miss Mi') : ad); x.restore(); }
    // tabela: sekizlik nota
    parca(x, 1490, 900, 540, 120, () => { x.shadowColor = '#ff7a2c'; x.shadowBlur = 22; for (let i = 0; i < 2; i++) yaz(x, T('SEKİZLİK', 'EIGHTH NOTE'), 300, 64, T(74, 56), '#ffe9c4', { kalin: 800 }); x.shadowBlur = 0; nota(x, 40, 92, 1.15, '#8fe6ff', true); });
    nota(x, 1800, 860, 1, '#ffe2a6'); nota(x, 1880, 860, 1, '#8fe6ff', true); nota(x, 1980, 860, 1, '#ffb0a0');
  },
  kart: [
    [-3.35, .09, 3.7, 'z', .78, .56, [700, 0, 780, 560], [.44, .34, .23]],
    [-.55, .06, 3.45, 'z', .29, .54, [390, 0, 300, 560], [.79, .6, .41]],
    [-1.5, .46, 3.2, 'z', .4, .947, [0, 0, 380, 900], [1.5, 1.15, .8]],
    [-.98, .12, 2.95, 'z', .125, .52, [1840, 0, 190, 780], [1, .76, .52]],
    ...MASA.map(([a, b]) => [a, -.24, b, 0, .34, .56, [1490, 0, 340, 560], [1.05, .8, .62]]),
    // kontrbastan yükselen notalar
    ...[0, 1, 2, 3, 4].map(i => [0, 0, 0, 0, .085, .105, [[1782, 786, 72, 88], [1864, 786, 72, 88], [1962, 786, 72, 88]][i % 3], 1.6, (q, z) => { const t = (z * .055 + i * .2) % 1; q.x = -1.3 + .55 * sin(t * 7 + i * 2) + i * .12; q.y = .35 + t * 1.9; q.z = 3 - .4 * t; q.a = .3 * sin(t * 9 + i); q.o = Math.min(1, t * 7, (1 - t) * 2.5); }, i > 2]),
  ],
  isik: [...MASA.map(([a, b]) => [a, .12, b, .34, .16, .064, .026]), [-1.5, 2.5, 1.9, .07, 1.4, 1.1, .7]],
  golge: `const vec3 SP=vec3(-1.5,2.5,1.9),KB=vec3(-1.5,-.45,3.25);
vec3 sicak(float y){return uLam*(.10+.30*exp(-pow((y-.1)*.8,2.)));}
vec3 mekan(vec3 ro,vec3 rd){const vec3 B=vec3(5.4,1.65,4.3);vec3 c0=vec3(0),kt=vec3(1),R0=ro,D0=rd,p;float tz=zemD(ro,rd,B.xz);
if(tz>0.){p=ro+rd*tz;/* balıksırtı parke */vec2 q=p.xz*vec2(1.,1.);float k=floor(q.x/.42);vec2 u=vec2(q.x-k*.42,q.y+(mod(k,2.)<.5?1.:-1.)*(q.x-k*.42));float s=floor(u.y/.13);vec3 z=mix(vec3(.13,.045,.022),vec3(.24,.095,.042),hs(vec2(k,s)))*(.75+.5*fb(vec2(u.x*5.,u.y*34.)));z*=1.-.6*max(al(.065-abs(fract(u.y/.13)-.5)*.13-.004,tz),al(.21-abs(u.x-.21)-.004,tz));
vec2 I=yerI(p);float sp=exp(-dot(p.xz-vec2(-1.5,2.5),p.xz-vec2(-1.5,2.5))*.7);c0=z*(uLam*I.x*1.6+uGok*1.3*I.y+vec3(1.,.5,.22)*(.09+.5*sp)*I.y);float f=pow(1.-abs(rd.y),3.);kt=vec3(.05+.45*f)*I.y;TK=tz+6.;ro=p;rd.y=-rd.y;}
vec2 h=kutuI(ro-vec3(0,.85,0),rd,B);float t=h.x;p=ro+rd*t;vec3 c;float y=p.y;
if(h.y==1.){float a=abs(fract(p.x/1.35)-.5)*1.35;c=vec3(.028,.022,.026)*(1.+.6*al(a-.1,t))+vec3(.09,.04,.015)*exp(-pow(length(p.xz-SP.xz),2.)*.9);}
else{float u=h.y==0.?p.z*sign(p.x):-p.x*sign(p.z);vec3 s=sicak(y);
/* koyu tuğla, altında bordo deri */vec2 q=vec2(u,y)/vec2(.30,.105);q.x+=.5*mod(floor(q.y),2.);vec2 f=.5-abs(fract(q)-.5);float dz=smoothstep(.0,.045,min(f.x*.3,f.y*.105)*2.);c=mix(vec3(.05,.045,.05),mix(vec3(.06,.12,.145),vec3(.10,.085,.10),hs(floor(q)))*(.8+.5*gr(vec2(u,y)*14.)),dz)*(s*2.0+uGok*1.6);
if(y<.02){vec2 g=vec2(u,y+.4)/.21;vec2 w=vec2(g.x+g.y,g.x-g.y)*.5;vec2 e=abs(fract(w)-.5);float dg=min(.5-e.x,.5-e.y);c=vec3(.17,.016,.03)*(.35+1.5*smoothstep(0.,.28,dg))*(s*2.1+.03);c+=vec3(1.,.72,.35)*.35*smoothstep(.09,.05,length(.5-e));if(y>-.03)c=vec3(.62,.38,.12)*s*2.;if(y<-.62)c=vec3(.02,.012,.012);}
/* duvar aplikleri */float ap=abs(fract(u/2.7+.25)-.5)*2.7;c+=vec3(1.,.55,.20)*.30*exp(-ap*ap*7.)*(exp(-pow(y-1.35,2.)*3.)+.4*exp(-pow(y-.6,2.)*2.))*step(.05,y);c=mix(c,vec3(2.2,1.35,.6),al(kut(vec2(ap,y-1.),vec2(.035,.13))-.02,t));
if(h.y==2.&&p.z>0.){/* sahnenin arkası: pirinç güneş ışınları */vec2 g=vec2(p.x+1.8,y+.25);float l=length(g),an=atan(g.x,g.y);if(l<2.15){float ry=abs(fract(an/.2244+.5)-.5)*.2244*l;c=mix(vec3(.015,.075,.095),vec3(.025,.14,.17),step(.5,fract(an/.4488)))*(.5+1.4*exp(-l*.7));c=mix(c,vec3(1.1,.66,.22)*(.35+1.1*exp(-l*.75)),max(al(ry-.012,t),max(cz(l-2.12,.03,t),max(cz(l-1.5,.012,t),cz(l-.95,.012,t)))));}
vec4 k=res(vec4(1490,900,540,120),vec2((-p.x-.85)/2.7,(2.34-y)/.6),540./2.7*(t+TK)*uPx);c=c*(1.-k.a)+k.rgb*1.9;c+=vec3(1.,.42,.14)*.10*exp(-pow(length(vec2((p.x+2.2)*.7,(y-2.04)*2.2)),2.));}
if(h.y==0.&&p.x>0.){/* bar: arkadan ışıklı raflar */vec2 v=vec2((p.z+2.18)/4.36,(1.62-y)/1.8);vec4 k=res(vec4(390,570,920,450),v,920./4.36*(t+TK)*uPx);c=c*(1.-k.a)+k.rgb*(1.05+.08*sin(uZaman*.8));c+=vec3(1.,.5,.16)*.20*exp(-pow(max(abs(p.z)-2.1,0.),2.)*3.-pow(max(abs(y-.7)-.9,0.),2.)*5.)*(1.-k.a);if(y<-.05&&abs(p.z)<2.6){c=vec3(.16,.05,.022)*(.7+.6*fb(vec2(p.z*2.,y*16.)))*(s*2.4+.05);c=mix(c,vec3(.7,.42,.14)*(s*1.8),max(cz(abs(fract(p.z/.65)-.5)*.65-.27,.01,t)*step(-.6,y),cz(y+.11,.035,t)));}}
if(h.y==0.&&p.x<0.){/* fotoğraflar */for(int i=0;i<3*uBir;i++){vec2 v=vec2((u+.40+float(1-i)*1.08)/.80,(1.48-y+.10*float(i%2))/1.02);vec4 k=res(vec4(1318+i*170,570,165,211),v,165./.80*(t+TK)*uPx);c=c*(1.-k.a)+k.rgb*(vec3(.75,.55,.36)+(i==1?vec3(.12):vec3(0)));}}}
/* sahne: alçak yarım ada */
vec3 n;float sd=kutuD(ro,rd,vec3(-1.9,-.63,3.55),vec3(2.3,.17,.85),n);if(sd<t){t=sd;p=ro+rd*t;if(n.y>.5){c=tahta(p.xz,.16,vec3(.20,.085,.035),vec3(.42,.20,.08),t)*(vec3(1.,.62,.32)*(.10+1.9*exp(-dot(p.xz-KB.xz,p.xz-KB.xz)*2.4)));}else{c=vec3(.10,.03,.018)*(.8+.5*fb(p.xy*vec2(3.,22.)));float a=abs(fract(p.x/.33)-.5)*.33;c+=vec3(1.,.55,.2)*(1.2*exp(-(a*a+pow(p.y+.52,2.))*900.)+.22*exp(-(a*a+pow(p.y+.52,2.))*45.));c=mix(c,vec3(.8,.5,.18),cz(p.y+.475,.012,t));}}
/* piyano, saksofon, mikrofon, kontrbas; ışık huzmesi ve duman */


float du=fb(vec2(dot(D0.xz,vec2(.8,.6))*5.+uZaman*.05,D0.y*5.-uZaman*.07));float hz=huzme(ro,rd,SP,KB,.10,.78);c+=vec3(1.,.70,.36)*hz*(.16+.40*du*du)*1.6;


c=kartlar(c,ro,rd,t)+parilti(ro,rd,t);
/* tavan spotu ve oda dumanı */c+=vec3(.30,.16,.10)*.07*du;return c0+kt*c;}`,
});
