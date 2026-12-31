// Tema salonlarının ortak araçları: tuvalde resim çizen küçük işlevler ve gölgelendiricide ışın hesabı yapan parçalar (S). Yalnız bir tema salonuyla birlikte iner.
import { TELEFON } from '../../../ortak/js/kare.js?v=33';
const { PI, cos, sin } = Math, TAU = PI * 2;
export { PI, TAU, cos, sin, TELEFON };
/* ---------- tuval ---------- */
/** SVG yolu: dolgu ve/ya da çizgi. yer: [x, y, büyütme, açı] */
export const yol = (x, d, dolgu, cizgi, w = 4, yer) => { x.save(); if (yer) { x.translate(yer[0], yer[1]); x.rotate(yer[3] || 0); x.scale(yer[2] ?? 1, yer[4] ?? yer[2] ?? 1); } const p = typeof d === 'string' ? new Path2D(d) : d; x.lineJoin = x.lineCap = 'round'; if (dolgu) { x.fillStyle = dolgu; x.fill(p); } if (cizgi) { x.strokeStyle = cizgi; x.lineWidth = w; x.stroke(p); } x.restore(); };
export const dai = (x, a, b, r, dolgu, cizgi, w = 4) => { x.beginPath(); x.arc(a, b, r, 0, TAU); if (dolgu) { x.fillStyle = dolgu; x.fill(); } if (cizgi) { x.strokeStyle = cizgi; x.lineWidth = w; x.stroke(); } };
export const elips = (x, a, b, r, s, dolgu, aci = 0) => { x.beginPath(); x.ellipse(a, b, r, s, aci, 0, TAU); x.fillStyle = dolgu; x.fill(); };
export const kutu = (x, a, b, w, h, dolgu, r = 0) => { x.fillStyle = dolgu; if (!r) { x.fillRect(a, b, w, h); return; } x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
/** Geçişli renk: düz (a,b → c,d) ya da yuvarlak (a,b,r); l: renkler ya da [yer, renk] */
export const gec = (x, a, b, c, d, l) => { const g = d === undefined || Array.isArray(d) ? x.createRadialGradient(a, b, 0, a, b, c) : x.createLinearGradient(a, b, c, d), k = l || d; k.forEach((q, i) => (Array.isArray(q) ? g.addColorStop(q[0], q[1]) : g.addColorStop(i / (k.length - 1), q))); return g; };
export const yaz = (x, t, a, b, boy, renk, { kalin = 800, yer = 'center', aile = 'Unbounded, Arial, sans-serif', cizgi, w = 6 } = {}) => { x.font = `${kalin} ${boy}px ${aile}`; x.textAlign = yer; x.textBaseline = 'middle'; if (cizgi) { x.strokeStyle = cizgi; x.lineWidth = w; x.lineJoin = 'round'; x.strokeText(t, a, b); } x.fillStyle = renk; x.fillText(t, a, b); };
/** Tekrarlanabilir rastgele sayı */
export const zar = (s = 7) => () => (s = s * 16807 % 2147483647) / 2147483647;
/** Resmi kendi köşesine (a, b) taşıyıp çizer; dışına taşmaz */
export const parca = (x, a, b, w, h, f) => { x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.translate(a, b); f(x, w, h); x.restore(); };
/** Gözlüklü bir surat: salonların küçük şakası */
export const gozluklu = (x, a, b, s, cam = '#fffaf0', c = '#17181d') => { for (const k of [-1, 1]) { dai(x, a + k * s * .62, b, s * .46, cam, c, s * .17); dai(x, a + k * s * .62 + s * .07, b + s * .05, s * .2, c); dai(x, a + k * s * .62, b - s * .03, s * .07, '#fff'); } x.beginPath(); x.moveTo(a - s * .17, b - s * .04); x.quadraticCurveTo(a, b - s * .16, a + s * .17, b - s * .04); x.strokeStyle = c; x.lineWidth = s * .15; x.stroke(); };
/** Türk bayrağı, kanundaki oranlarla: boyu eninin 1,5 katı. G: en (yükseklik) */
export const bayrak = (x, a, b, G) => { const s = (q, r, c) => dai(x, a + q * G, b + G / 2, r * G, c); kutu(x, a, b, G * 1.5, G, '#e30a17'); s(.5, .25, '#fff'); s(.5625, .2, '#e30a17'); x.beginPath(); for (let i = 0; i < 10; i++) { const q = PI + i * PI / 5, r = G * (i % 2 ? .125 * .382 : .125); x.lineTo(a + .8208 * G + cos(q) * r, b + G / 2 + sin(q) * r); } x.fillStyle = '#fff'; x.fill(); };

/* ---------- gölgelendirici ---------- */
/** Kartlar, alevler ve parıltılar gölgelendiriciye küçük bir sayı dokusuyla gider (satır: sıra; sütun: 0-3 kart, 4 alev, 5-6 parıltı): kod bir kez yazılır; sayı dizisi yerine doku, derlemeyi 50 ms kısaltır */
const KN = TELEFON ? 24 : 40, AN = 12, PN = TELEFON ? 14 : 40, EN = 7, YON = { z: [-1, 0], Z: [1, 0], x: [0, -1], X: [0, 1] };
/** Salon kaydı. kart: [x, y, z, yön, yarı en, yarı boy, [levhada x, y, en, boy], ışık, hareket?, süs?] · yön: z/Z/x/X = o duvara paralel (+z, −z, −x, +x), 0 = göze döner · süs: telefonda çizilmez.
 * alev: [x, y, z, boy] · isik(zaman): [x, y, z, yarıçap, r, g, b]. Kartlar her karede uzaktan yakına sıralanır; masayla göz arasında kalan çizilmez */
export const salon = o => {
  const liste = new Float32Array(KN * EN * 4), koy = (i, n, v) => liste.set(v, (i * EN + n) * 4), kart = (o.kart || []).filter(k => !(TELEFON && k[9]));
  return { ...o, golge: S + o.golge, yukle(gl, u, { g, v, pr }, z) {
    const gu = Math.hypot(g[0], g[2]), onde = (x, y) => { const m = Math.hypot(x, y); return x * g[0] + y * g[2] > .6 * m * gu && gu > m - .9; };
    const yan = a => Math.min(1, Math.max(0, (Math.hypot(a[0] - g[0], a[1] - g[1], a[2] - g[2]) - .8) / 1.4)); /* gözün dibindeki ışık söner; yoksa hâlesi bütün kareyi kaplar */
    if (u.uKn) { const l = []; for (const k of kart) { const q = { x: k[0], y: k[1], z: k[2], w: k[4], h: k[5], a: 0, o: 1 }; k[8]?.(q, z); const X = q.x - g[0], Y = q.y - g[1], Z = q.z - g[2]; const on = -(X * v[2] + Y * v[6] + Z * v[10]), r = 1.2 * Math.hypot(q.w, q.h); if (q.o <= 0 || on < -r || Math.abs(X * v[0] + Y * v[4] + Z * v[8]) * pr[0] > on + r * (1 + pr[0]) || onde(q.x, q.z)) continue; const m = Math.hypot(X, Z) || 1, s = YON[k[3]] || [-Z / m, X / m], i = k[7].length ? k[7] : [k[7], k[7], k[7]], d = q.kay || 0; l.push([X * X + Y * Y + Z * Z, [q.x + s[0] * d * cos(q.a), q.y - d * sin(q.a), q.z + s[1] * d * cos(q.a), q.a, s[0], s[1], q.w, q.h, ...k[6], i[0] * q.o, i[1] * q.o, i[2] * q.o, q.o]]); } l.sort((a, b) => b[0] - a[0]); if (l.length > KN) l.splice(0, l.length - KN); l.forEach((k, i) => koy(i, 0, k[1])); gl.uniform1i(u.uKn, l.length); }
    if (u.uAn) { const l = o.alev.filter(a => !onde(a[0], a[2]) && yan(a) > .3).slice(0, AN); l.forEach((a, i) => koy(i, 4, a)); gl.uniform1i(u.uAn, l.length); }
    if (u.uPn) { const l = (typeof o.isik === 'function' ? o.isik(z) : o.isik).slice(0, PN); l.forEach((a, i) => { const k = yan(a); koy(i, 5, [a[0], a[1], a[2], a[3], a[4] * k, a[5] * k, a[6] * k]); }); gl.uniform1i(u.uPn, l.length); }
    if (u.uBir) gl.uniform1i(u.uBir, 1); return u.uKt && { liste, en: EN, boy: KN };
  } };
};
/** al: yumuşak kenar (d<0 iç, t: göze uzaklık) · res: levhadan resim, k = (x, y, en, boy) piksel · kartlar, alevler, parilti: yukarıdaki listeler; T: ışının duvara uzaklığı · küre, kutu, silindir: ışının girdiği yer ve yüzün yönü · isin: bir noktanın çevresindeki parıltı. uBir hep 1'dir: sabit sayılı döngüler açılmasın, derleme kısalsın diye */
const S = `#define N 1e9
#define SADE ${TELEFON ? 1 : 0}
#define AZC(a,b) ${TELEFON ? '(b)' : '(a)'}
/* TK: yansıyan ışında baştan gelen yol; büyüdükçe yansıma bulanır */
float TK=0.;
float al(float d,float t){return clamp(.5-d/((t+TK)*uPx*1.3),0.,1.);}
float cz(float d,float w,float t){return al(abs(d)-w,t);}
vec4 res(vec4 k,vec2 u,float px){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0);return textureLod(uLev,(k.xy+u*k.zw)/vec2(2048.,1024.),log2(max(px${TELEFON ? '*.5' : ''},1.)));}
vec2 sagi(vec3 m){return normalize(vec2(-m.z,m.x));}
/* Göz ile masa arasında mı */
bool onde(vec3 m,vec3 ro){return dot(m.xz,ro.xz)>.6*length(m.xz)*length(ro.xz)&&length(ro.xz)>length(m.xz)-.9;}
float kureD(vec3 ro,vec3 rd,vec3 m,float r){vec3 o=ro-m;float b=dot(o,rd),h=b*b-dot(o,o)+r*r;if(h<0.)return N;h=-b-sqrt(h);return h>0.?h:N;}
float kutuD(vec3 ro,vec3 rd,vec3 m,vec3 b,out vec3 n){vec3 q=(ro-m)/rd,w=abs(b/rd),a=-q-w,z=-q+w;float t=max(a.x,max(a.y,a.z)),s=min(z.x,min(z.y,z.z));n=vec3(0);if(t>s||t<0.)return N;n=-sign(rd)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);return t;}
/* a'dan b'ye r yarıçaplı silindir, uçları kapalı */
float silD(vec3 ro,vec3 rd,vec3 a,vec3 b,float r,out vec3 n){vec3 e=b-a,o=ro-a;n=vec3(0);float bb=dot(e,e),bd=dot(e,rd),bo=dot(e,o),k2=bb-bd*bd,k1=bb*dot(o,rd)-bo*bd,k0=bb*dot(o,o)-bo*bo-r*r*bb,h=k1*k1-k2*k0;if(h<0.)return N;h=sqrt(h);float t=(-k1-h)/k2,y=bo+t*bd;if(y>0.&&y<bb){n=(o+t*rd-e*y/bb)/r;return t>0.?t:N;}t=((y<0.?0.:bb)-bo)/bd;if(abs(k1+k2*t)<h&&t>0.){n=e*sign(y)/sqrt(bb);return t;}return N;}
/* Işının p noktasına en yakın geçişi */
mat2 don(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float yakin(vec3 ro,vec3 rd,vec3 p){vec3 o=p-ro;return length(o-rd*max(dot(o,rd),0.));}
float isin(vec3 ro,vec3 rd,vec3 p,float s){float d=yakin(ro,rd,p)/s;return exp(-d*d)+.35/(1.+d*d*3.);}
/* a'dan b'ye açılan ışık huzmesi: ışının eksene en yakın geçişi */
float huzme(vec3 ro,vec3 rd,vec3 a,vec3 b,float r0,float r1){vec3 e=b-a,o=ro-a;float L=length(e);e/=L;float k=dot(rd,e),d=dot(rd,o),f=dot(e,o),q=max(1.-k*k,.02),t=(k*f-d)/q,s=(f-k*d)/q,h=s/L;if(t<0.)return 0.;float u=length(ro+rd*t-a-e*s)/mix(r0,r1,clamp(h,0.,1.));return exp(-u*u*1.6)*smoothstep(-.02,.06,h)*smoothstep(1.05,.7,h)*min(1./sqrt(q),2.5)*mix(1.,.4,clamp(h,0.,1.));}
/* fb'nin kısası: iki katman yeter olan yerler (alev, uzak ağaçlar) */
float fk(vec2 p){return gr(p)*.60+gr(p*2.6+17.1)*.33;}
/* Alev: q.x -.5…+.5, q.y 0…1 */
vec3 alev(vec2 q,float f){if(q.y<0.||q.y>1.||abs(q.x)>.5)return vec3(0);float n=fk(vec2(q.x*3.5+f*7.,q.y*2.4-uZaman*1.9-f)),w=.40*sqrt(q.y+.03)*(1.-q.y)*1.9,h=smoothstep(w,w*.25,abs(q.x+(n-.5)*.7*q.y))*smoothstep(1.,.25,q.y+(n-.5)*.9);return mix(vec3(1.5,.22,.02),vec3(3.4,2.2,.8),h*h)*h;}
float tit(float f){return .86+.22*(gr(vec2(uZaman*3.1,f*7.))-.4)+.08*sin(uZaman*11.+f*5.);}
uniform sampler2D uKt;uniform int uKn,uAn,uPn,uBir;
#define KT(n) texelFetch(uKt,ivec2(n,i),0)
vec3 kartlar(vec3 c,vec3 ro,vec3 rd,float T){for(int i=0;i<uKn;i++){vec4 a=KT(0),b=KT(1),k=KT(2),l=KT(3);vec3 n=vec3(-b.y,0,b.x);float t=dot(a.xyz-ro,n)/dot(rd,n);if(t<.05||t>T)continue;vec3 p=ro+rd*t-a.xyz;vec2 u=(don(a.w)*vec2(dot(p.xz,b.xy),-p.y))/b.zw*.5+.5;vec4 q=res(k,u,k.z/(2.*abs(b.z))*(t+TK)*uPx);c=c*(1.-q.a*l.w)+q.rgb*l.rgb;}return c;}
vec3 alevler(vec3 ro,vec3 rd,float T){vec3 c=vec3(0);for(int i=0;i<uAn;i++){vec4 a=KT(4);vec3 o=a.xyz-ro;float b=dot(o,rd),f=float(i);if(b<.1||b>T+a.w)continue;vec3 e=rd*b-o;float d=length(e)/a.w,k=tit(f);c+=vec3(1.,.42,.12)*.30*k*(exp(-d*d*3.)+.30/(1.+d*d*8.));if(d<1.1)c+=alev(vec2(dot(e.xz,sagi(o))*1.6,e.y)/a.w+vec2(0,.28),f)*k;}return c;}
vec3 parilti(vec3 ro,vec3 rd,float T){vec3 c=vec3(0);for(int i=0;i<uPn;i++){vec4 a=KT(5);vec3 o=a.xyz-ro;float b=dot(o,rd);if(b<.1||b>T+.15)continue;float d=length(o-rd*b)/a.w;d*=d;c+=KT(6).rgb*(exp(-d)+.35/(1.+d*3.));}return c;}
/* Zemine iner mi: iner ve oda içindeyse uzaklık, değilse 0 */
float zemD(vec3 ro,vec3 rd,vec2 B){float t=(ZY-ro.y)/rd.y;vec2 p=abs(ro.xz+rd.xz*t);return rd.y<0.&&p.x<B.x&&p.y<B.y?t:0.;}
/* Ahşap: boy yönü u.x */
vec3 ahsap(vec2 u,vec3 a,vec3 b){float d=fb(vec2(u.x*.9,u.y*7.));return mix(a,b,smoothstep(.2,.75,d*.75+.25*gr(vec2(u.x*3.+d*3.,u.y*60.))));}
/* Taş ya da tuğla örgü: s boyunda bloklar, a-b renkleri arasında, d derz rengi */
vec3 orgu(vec2 u,vec2 s,vec3 a,vec3 b,vec3 d,float t){float r=floor(u.y/s.y);u.x+=(.5*mod(r,2.)+.25*hs(vec2(r,2.)))*s.x;vec2 i=vec2(floor(u.x/s.x),r),f=.5-abs(fract(u/s)-.5);f*=s;float w=s.y*.045+s.y*.045*gr(u*9.);return mix(d,mix(a,b,hs(i))*(.68+.60*fb(u*5.)),al(w-min(f.x,f.y),t));}
/* Döşeme: g genişliğinde tahtalar (x yönünde) */
vec3 tahta(vec2 p,float g,vec3 a,vec3 b,float t){float s=floor(p.y/g),x=p.x+hs(vec2(s,1.))*3.7,f=abs(fract(p.y/g)-.5)*g,e=abs(fract(x/2.3)-.5)*2.3;vec3 c=ahsap(vec2(x,p.y),a,b)*(.72+.5*hs(vec2(s,floor(x/2.3+.5))));return c*(1.-.65*max(al(g*.5-f-.008,t),al(1.15-e-.006,t)));}
/* Zeminde lambaların, masanın ve ayakların payı: x ışık, y çevre */
vec2 yerI(vec3 p){float a=ayak(p);return vec2(zeminI(p)*a,masaAo(p)*a);}
`;
