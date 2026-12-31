// Limonluk: camlı sera. Sabah güneşi camların arkasından vurur, çıtaların gölgesi çinilere düşer. Dallarda limonlar, bankta uyuyan kedi, dolaşan kelebekler.
import { salon, yol, dai, elips, kutu, gec, zar, parca, gozluklu, PI, TAU, cos, sin } from './salon-cizim.js?v=24';
const yaprak = (x, a, b, u, w, aci, c, d) => { x.save(); x.translate(a, b); x.rotate(aci); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(u * .45, -w, u, 0); x.quadraticCurveTo(u * .45, w, 0, 0); x.fillStyle = c; x.fill(); x.beginPath(); x.moveTo(u * .08, 0); x.lineTo(u * .92, 0); x.strokeStyle = d; x.lineWidth = Math.max(1, w * .13); x.stroke(); x.restore(); };
const YES = [['#2f7d3c', '#6fbf62'], ['#3f9648', '#8ed36f'], ['#266b38', '#58a853'], ['#57ab4a', '#b2e07f']];
const saksi = (x, a, b, w, h, c = '#c96f45', k = '#8f4526', a2 = '#eba06f') => { yol(x, `M${a - w * .42} ${b}L${a - w * .3} ${b + h}H${a + w * .3}L${a + w * .42} ${b}Z`, gec(x, a - w / 2, 0, a + w / 2, 0, [k, a2, c, k])); kutu(x, a - w / 2, b - h * .12, w, h * .24, gec(x, a - w / 2, 0, a + w / 2, 0, [k, a2, c, k]), 8); };
/** Yaprak topu: arkadan öne açılan yapraklar */
const obek = (x, r, a, b, R, n, u) => { for (let i = 0; i < n; i++) { const q = i / n, e = r() * TAU, k = R * Math.sqrt(r()) * (1.05 - q * .25), [c, d] = YES[q < .4 ? 2 : q < .75 ? 0 : r() < .6 ? 1 : 3]; yaprak(x, a + cos(e) * k, b + sin(e) * k * .9, u * (.7 + r() * .6), u * .3, e + (r() - .5) * 1.6, c, d); } };
const limon = (x, a, b, s, aci = .4) => { x.save(); x.translate(a, b); x.rotate(aci); elips(x, 0, 0, s * 1.22, s * .86, gec(x, -s * .3, -s * .35, s * 1.5, ['#fff6a0', '#ffd92e', '#e2a90c'])); elips(x, s * 1.2, 0, s * .22, s * .2, '#eebb1c'); x.restore(); };
export const SALON = salon({
  cuha: '#2f9d63', ah: ['#b9a88c', '#fbf3e2'], sedef: '#c98a2b', metal: '#e0ae4a', lam: [.86, .82, .70], gok: [.52, .57, .55], yer: [.36, .33, .22], serit: [0, 0, 0], gece: '#2c8a55', kap: '#1f6b43', zemin: ['#f6efd9', '#b7cfa4'],
  baslik: [[.012, .25], [.03, .245], [.07, .225], [.12, .17], [.15, .1], [.165, .03], [.17, 0]],
  amblem(x) { for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8; x.beginPath(); x.moveTo(cos(a) * 20, sin(a) * 20); x.lineTo(cos(a - .27) * 66, sin(a - .27) * 66); x.quadraticCurveTo(cos(a) * 82, sin(a) * 82, cos(a + .27) * 66, sin(a + .27) * 66); x.closePath(); x.stroke(); } x.beginPath(); x.arc(0, 0, 96, 0, TAU); x.stroke(); },
  levha(x) {
    const r = zar(11);
    // limon ağacı
    parca(x, 0, 0, 440, 700, () => { yol(x, 'M212 590C206 500 228 440 214 330M216 430C236 380 276 350 300 300M214 380C190 340 160 330 140 290', 0, '#7b5232', 20); yol(x, 'M206 590C200 500 222 440 208 340', 0, '#a87a4c', 6); obek(x, r, 220, 205, 185, 330, 52); for (const [a, b, s, q] of [[120, 170, 20, .3], [300, 130, 22, -.5], [206, 262, 23, .8], [330, 250, 21, .2], [96, 280, 19, 1], [240, 92, 18, -.3], [270, 320, 20, .5]]) limon(x, a, b, s, q); limon(x, 168, 224, 26, .1); gozluklu(x, 170, 220, 14); saksi(x, 214, 560, 210, 130); });
    // muz ağacı
    parca(x, 450, 0, 430, 700, () => { yol(x, 'M206 600C200 470 220 400 212 300', 0, '#6d8a3e', 34); yol(x, 'M200 600C194 480 212 400 206 310', 0, '#a4bf62', 9); for (const [a, u, w] of [[-2.75, 200, 40], [-.35, 205, 40], [-2.2, 250, 46], [-.95, 255, 46], [-1.9, 270, 44], [-1.25, 280, 44], [-1.57, 292, 40]]) { yaprak(x, 212, 318, u, w, a, gec(x, 0, 0, u, 0, ['#2a7038', '#4aa04b', '#8fd063']), '#c8ec92'); } saksi(x, 206, 570, 190, 120, '#4f86a8', '#2f5b78', '#9cc9de'); });
    // bank: lavanta, kaktüs, sulama kabı, gözlüklü kedi
    parca(x, 890, 0, 780, 350, () => { for (let i = 0; i < 60; i++) { const a = 60 + r() * 120, b = 60 + r() * 60; x.strokeStyle = '#6f9a55'; x.lineWidth = 3; x.beginPath(); x.moveTo(120 + (a - 120) * .3, 178); x.quadraticCurveTo(a, 140, a, b); x.stroke(); for (let j = 0; j < 6; j++) dai(x, a + (r() - .5) * 8, b + j * 8, 5.5, j % 2 ? '#8a68cf' : '#b59aec'); } saksi(x, 120, 168, 120, 84);
      yol(x, 'M262 186V110A26 26 0 0 1 314 110V186Z', gec(x, 262, 0, 314, 0, ['#2f8052', '#6cc07c', '#2f8052'])); yol(x, 'M314 150H330V122M262 166H244V140', 0, '#4c9c62', 18); for (let i = 0; i < 9; i++) dai(x, 272 + (i % 3) * 16, 104 + Math.floor(i / 3) * 26, 2.4, '#eaffd8'); dai(x, 288, 82, 10, '#ff7ea8'); saksi(x, 288, 184, 92, 66, '#e2b13f', '#a87515', '#ffdf86');
      yol(x, 'M400 150H500L510 250H390Z', gec(x, 390, 0, 510, 0, ['#4f9f94', '#9fdccd', '#4f9f94'])); yol(x, 'M505 200L566 142L584 152M452 150C452 96 396 100 398 190', 0, '#5fb0a2', 12); elips(x, 582, 146, 9, 18, '#3f8a80', -.7); elips(x, 450, 150, 50, 11, '#2f6f68');
      // kedi
      yol(x, 'M600 250C584 190 640 164 690 172C748 180 768 214 760 250Z', gec(x, 0, 165, 0, 250, ['#ffb765', '#e8893a'])); yol(x, 'M650 176l-6 22M676 170l-4 24M702 172l0 24M728 180l4 22', 0, '#c86a24', 8); yol(x, 'M752 240C786 226 770 190 750 200', 0, '#e8893a', 17); dai(x, 632, 214, 38, '#ffbf72'); yol(x, 'M600 196L598 160L624 180ZM640 178L664 158L668 194Z', '#f3a04c'); gozluklu(x, 632, 212, 19, '#fff', '#3a2417'); yol(x, 'M628 230q4 5 8 0', 0, '#3a2417', 3);
      kutu(x, 10, 250, 760, 24, gec(x, 0, 250, 0, 274, ['#f7ecd4', '#cdb893']), 6); for (const a of [40, 700]) { kutu(x, a, 274, 26, 76, '#e3d3b0'); kutu(x, a + 18, 274, 8, 76, '#b9a37c'); } kutu(x, 40, 306, 680, 12, '#d8c6a0'); });
    // asılı sepet
    parca(x, 1680, 0, 260, 400, () => { yol(x, 'M130 0V40M130 40L60 150M130 40L200 150', 0, '#8d7a58', 5); for (let i = 0; i < 13; i++) { const a = 44 + i * 14.5, u = 70 + r() * 150; x.strokeStyle = '#4f9350'; x.lineWidth = 4; x.beginPath(); x.moveTo(a, 190); x.quadraticCurveTo(a + (r() - .5) * 40, 200 + u * .5, a + (a - 130) * .25, 200 + u); x.stroke(); for (let j = 0; j < u / 13; j++) { const [c, d] = YES[(i + j) % 4]; yaprak(x, a + (a - 130) * .25 * j * 13 / u, 195 + j * 13, 20, 7, (j % 2 ? .4 : PI - .4), c, d); } } yol(x, 'M48 146H212C212 212 170 232 130 232S48 212 48 146Z', gec(x, 48, 0, 212, 0, ['#a87a45', '#e0b87c', '#a87a45'])); yol(x, 'M54 168H206M66 192H194M88 214H172', 0, '#8a5f31', 4); obek(x, r, 130, 128, 78, 80, 40); for (const [a, b, c] of [[84, 110, '#ff8fae'], [150, 86, '#fff'], [178, 128, '#ff8fae'], [118, 140, '#fff'], [60, 140, '#ffd75e']]) { for (let i = 0; i < 5; i++) dai(x, a + cos(i * TAU / 5) * 9, b + sin(i * TAU / 5) * 9, 7.5, c); dai(x, a, b, 5, '#f2a516'); } });
    // deve tabanı
    parca(x, 890, 360, 420, 400, () => { for (const [a, b, u, q] of [[90, 150, 120, -2.6], [330, 130, 125, -.5], [150, 70, 130, -2], [280, 60, 130, -1.05], [212, 40, 126, -1.55], [120, 210, 90, 2.9], [310, 210, 90, .2]]) { x.strokeStyle = '#4c8a45'; x.lineWidth = 7; x.beginPath(); x.moveTo(210, 300); x.quadraticCurveTo(210, 200, a, b); x.stroke(); x.save(); x.translate(a, b); x.rotate(q + PI / 2); const s = u / 100; x.scale(s, s); yol(x, 'M0 50C-56 50 -66 -6 -34 -40C-20 -56 -6 -58 0 -66C6 -58 20 -56 34 -40C66 -6 56 50 0 50Z', gec(x, -50, -40, 50, 50, ['#7ac55c', '#2f8443', '#1f6334'])); yol(x, 'M0 46V-58M0 30L44 14M0 30L-44 14M0 2L42 -16M0 2L-42 -16M0 -24L24 -40M0 -24L-24 -40', 0, '#b9e88c', 3); x.globalCompositeOperation = 'destination-out'; for (const k of [-1, 1]) for (const v of [22, -6, -30]) yol(x, `M${k * 64} ${v + 6}L${k * 26} ${v}L${k * 62} ${v - 10}Z`, '#000'); x.restore(); } saksi(x, 210, 296, 150, 96, '#f0e6d2', '#b8a98a', '#ffffff'); });
    // kelebekler: kanat (sağ yarı)
    parca(x, 1320, 360, 150, 150, () => { yol(x, 'M4 74C40 6 130 -4 138 40C140 70 80 84 30 80C90 84 118 110 100 134C80 156 20 120 4 78Z', gec(x, 4, 74, 150, [[0, '#fff3c0'], [.45, '#ff9a3c'], [1, '#e2542f']]), '#3a1c12', 7); for (const [a, b, s] of [[104, 34, 9], [78, 48, 6], [84, 116, 7]]) dai(x, a, b, s, '#fff6dc'); });
    // bahçe: uzak ağaçlar, çit, top şimşirler; iki ucu birbirine uyar
    parca(x, 0, 760, 1400, 264, (_, W, H) => { for (const [n, y0, h, c] of [[13, 60, 120, ['#94c9a0', '#a9d8a2']], [11, 96, 130, ['#4f9f62', '#68b466']], [9, 140, 120, ['#2c7a41', '#3f9148']]]) { for (let i = 0; i < n; i++) for (const k of [-W, 0, W]) { const a = (i + r() * .0) * W / n + k + (i % 3) * 14, s = h * (.52 + (i * 37 % 11) / 26); dai(x, a, y0 + 60 - s * .2, s * .62, c[i % 2]); dai(x, a + s * .5, y0 + 84, s * .5, c[(i + 1) % 2]); } kutu(x, 0, y0 + 70, W, H, c[0]); } kutu(x, 0, 196, W, 70, gec(x, 0, 196, 0, 264, ['#256b38', '#1b5530'])); for (let i = 0; i < 14; i++) { dai(x, 50 + i * 100, 190, 26, gec(x, 42 + i * 100, 180, 34, ['#7cc95e', '#256f36'])); } });
    x.fillStyle = '#8b6f4a'; elips(x, 1400, 540, 5, 34, '#3a1c12');
  },
  kart: [
    [-1.5, -.44, 3.75, 'z', .92, .412, [890, 0, 780, 350], [1.07, 1.05, .97]],
    [-4.8, -.44, -.4, 'x', .92, .412, [890, 0, 780, 350], [1.02, 1, .92]],
    [4.8, -.44, .6, 'X', .92, .412, [890, 0, 780, 350], [1.02, 1, .92]],
    [-3.7, .32, 3.2, 0, .7, 1.12, [0, 0, 440, 700], [1.02, 1, .92]],
    [.55, .36, 3.5, 0, .72, 1.16, [450, 0, 430, 700], [1.02, 1, .92]],
    [2.2, -.2, 3.4, 0, .64, .6, [890, 360, 420, 400], [1.02, 1, .92]],
    [3.9, .32, 2.9, 0, .7, 1.12, [0, 0, 440, 700], [1.02, 1, .92]],
    [-4.3, .36, 1.5, 0, .72, 1.16, [450, 0, 430, 700], [1.02, 1, .92]],
    [-4.2, -.2, -2.2, 0, .64, .6, [890, 360, 420, 400], [1.02, 1, .92]],
    [-2.6, .32, -3.5, 0, .7, 1.12, [0, 0, 440, 700], [1.02, 1, .92]],
    [.4, .36, -3.6, 0, .72, 1.16, [450, 0, 430, 700], [1.02, 1, .92]],
    [3.1, .32, -3.3, 0, .7, 1.12, [0, 0, 440, 700], [1.02, 1, .92]],
    [4.4, -.2, -1.4, 0, .64, .6, [890, 360, 420, 400], [1.02, 1, .92]],
    // asılı sepetler ve kelebekler
    ...[0, 1, 2, 3, 4, 5].map(i => [cos(1.2 + i * 1.047) * 4.1, 1.45 + .12 * sin(i * 2), sin(1.2 + i * 1.047) * 3.3, 0, .42, .65, [1680, 0, 260, 400], [1.02, 1, .92], (q, z) => { q.a = sin(z * .7 + i) * .03; }]),
    ...[0, 1, 2, 3].flatMap(i => [-1, 1].map(y => [0, 0, 0, 0, .13, .13, [1320, 360, 150, 150], i % 2 ? [1.1, 1.5, 2.2] : 1.2, (q, z) => { const t = z * (.23 + .05 * i) + i * 1.9, k = .35 + .65 * Math.abs(sin(z * 8 + i * 2)); q.x = -1.4 + 1.9 * sin(t) + i * .5; q.y = .95 + .28 * sin(t * 2.3 + i); q.z = 2.5 + .55 * cos(t * 1.3 + i); q.w = y * .065 * k; q.kay = y * .065 * k; q.a = .5 * sin(t * 1.7); }, i > 1])),
  ],
  golge: `const vec3 GN=vec3(-.545,.208,.812);
/* Cam çıtaları: 1 = ahşap. u duvar boyunca, y yükseklik */
float cita(vec2 q,float t){float a=abs(fract(q.x/1.3)-.5)*1.3,o=abs(fract(q.x/.4333)-.5)*.4333,b=max(al(.65-a-.045,t),al(.2167-o-.013,t)*step(q.y,1.35));b=max(b,cz(q.y-.62,.013,t));b=max(b,cz(q.y-1.35,.035,t));b=max(b,cz(q.y+.2,.05,t));if(q.y>1.35){vec2 w=vec2(.65-a,q.y-1.37);w.x=.65-w.x;b=max(b,cz(length(vec2(a,q.y-1.37))-.56,.02,t));b=max(b,cz(length(vec2(a,q.y-1.37))-.28,.012,t));float e=atan(w.y,a);b=max(b,step(.28,length(vec2(a,w.y)))*step(length(vec2(a,w.y)),.56)*cz((abs(fract(e/.7854+.5)-.5))*.7854*length(vec2(a,w.y)),.011,t));}return b;}
vec3 bahce(vec3 rd){float y=rd.y;vec3 c=mix(vec3(1.02,.92,.62),vec3(.16,.50,.92),smoothstep(0.,.5,y));float g=max(dot(rd,GN),0.);c+=vec3(1.,.62,.25)*.34*pow(g,9.)+vec3(1.,.85,.55)*1.1*pow(g,70.)+vec3(6.,5.4,4.)*smoothstep(.9988,.9993,g);
float b=smoothstep(.45,.62,fb(vec2(atan(rd.z,rd.x)*3.+uZaman*.006,y*9.)));c=mix(c,vec3(1.35,1.28,1.15),b*.55*smoothstep(.05,.25,y));float a=atan(rd.z,rd.x)/6.2832;vec4 k=textureLod(uLev,(vec2(fract(a*2.)*1398.+1.,760.+clamp((.20-y)*820.,1.,262.))+0.)/vec2(2048.,1024.),1.2);vec3 ag=k.rgb*(.85+1.1*pow(g,6.));c=mix(c,ag+vec3(.3,.27,.14)*.10,k.a);return c;}
vec3 mekan(vec3 ro,vec3 rd){const vec3 B=vec3(5.2,1.45,4.2);vec3 m=vec3(0,.65,0);vec2 h=kutuI(ro-m,rd,B);float t=h.x;vec3 p=ro+rd*t,c;float parla=0.;
if(h.y==1.&&rd.y<0.){vec2 q=p.xz/.62,f=fract(q)-.5,a=abs(f);vec2 id=floor(q);float w=t*uPx/.62;vec3 z=mix(vec3(.80,.74,.60),vec3(.74,.66,.50),hs(id));
float d=a.x+a.y,k1=clamp(.5-(d-.2)/(w*2.),0.,1.),k2=clamp(.5-(abs(d-.31)-.022)/(w*2.),0.,1.);z=mix(z,vec3(.16,.40,.27),k1);z=mix(z,vec3(.82,.50,.20),clamp(.5-(length(f)-.075)/(w*1.5),0.,1.));z=mix(z,vec3(.16,.40,.27),k2);vec2 co=.5-a;z=mix(z,vec3(.72,.34,.18),clamp(.5-(length(co)-.13)/(w*1.5),0.,1.));z*=1.-.35*clamp(.5-(min(co.x,co.y)-.008)/w,0.,1.);
/* güneş camlardan geçip zemine düşer; çıtalar gölge bırakır */
vec3 s=normalize(vec3(-.545,.36,.812));vec2 e=(sign(s.xz)*B.xz-p.xz)/s.xz;float ts=min(e.x,e.y);vec3 qs=p+s*ts;float uu=e.x<e.y?qs.z:qs.x;float g=smoothstep(-.32,-.05,qs.y)*(1.-smoothstep(1.9,2.3,qs.y));g*=1.-cita(vec2(uu,qs.y),14.+ts*9.);vec3 mq=p+s*((.0-p.y)/s.y);g*=smoothstep(-.04,.06,kut(mq.xz,vec2(1.46,.83)));g*=.75+.35*fb(p.xz*1.4+uZaman*.05);
c=z*(uGok*.50*masaAo(p)+vec3(2.1,1.5,.82)*g*.62+uLam*zeminI(p)*.16)*ayak(p);vec3 r=vec3(rd.x,-rd.y,rd.z);c+=bahce(r)*.10*pow(1.-abs(rd.y),3.)*(.4+g);parla=g;}
else{float u=h.y==0.?p.z:p.x,y=p.y;vec3 di=bahce(rd);if(h.y==1.){/* tonoz: kaburgalar ve cam */float d1=abs(fract(p.x/1.3)-.5)*1.3,d2=abs(fract(p.z/.7)-.5)*.7;float b=max(al(.65-d1-.05,t),al(.35-d2-.016,t));c=mix(di*vec3(.94,1.,.96)+.03,vec3(.93,.93,.86)*.92,b);}
else{float b=cita(vec2(u,y),t);float ic=cita(vec2(u+.018,y-.012),t);vec3 cam=di*vec3(.93,1.,.955)+.02*smoothstep(.4,.6,fract((u+y*.7)*.35+hs(vec2(floor(u/1.3),h.y))));c=mix(cam,mix(vec3(.98,.97,.90),vec3(.55,.62,.50),ic*.8)*(.86+.4*max(dot(rd,GN),0.)),b);
if(y<-.2){vec2 q=vec2(u,y)/vec2(.42,.15);q.x+=.5*mod(floor(q.y),2.);vec2 f=.5-abs(fract(q)-.5);float yk=smoothstep(.0,.06,min(f.x*.42,f.y*.15)*2.);c=mix(vec3(.72,.70,.60),vec3(.90,.88,.79)*(.86+.18*hs(floor(q))),yk)*(uGok*.85+.08);c*=.7+.3*smoothstep(-.8,-.45,y);if(y>-.27)c=vec3(.95,.92,.80)*.78;}}}
c=kartlar(c,ro,rd,t);
/* ışık huzmesi ve toz */
float g=max(dot(rd,GN),0.);c+=vec3(1.,.78,.45)*(.10*pow(g,5.)+.16*pow(g,26.));return c;}`,
});
