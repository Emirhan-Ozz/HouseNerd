// Parlak oyuncak malzemesi: köşe renkleri, gökten yansıma, kenar ışığı, köşeden ışıma. Seyirci türü topu gözüyle izler, sayı olunca zıplar.
import * as U from 'three';
export const ORTAK = { zaman: { value: 0 }, topY: { value: new U.Vector3() }, cosku: { value: 0 }, kenarR: { value: new U.Color('#ffffff') }, kenarG: { value: .35 }, isiK: { value: 1 }, don: { value: 1 } };
/** Göğün renkleri (gok.js doldurur). Su ve öteki yüzeyler uzakta tam göğün rengine döner, ufukta dikiş kalmaz. don: konuk için dönen kortta -1 */
export const GOK = { u: null }; export const gokU = () => { const u = GOK.u; return { gUst: u.ust, gOrta: u.orta, gAlt: u.alt, gGunR: u.gunR, gGunY: u.gunY, gHale: u.hale, don: ORTAK.don, zaman: ORTAK.zaman }; };
export const GOKF = `uniform vec3 gUst, gOrta, gAlt, gGunR, gGunY; uniform float gHale, don, zaman; vec3 gokR(vec3 d){ d = normalize(d); d.xz *= don; float y = max(d.y, 0.); vec3 c = mix(gAlt, mix(gOrta, gUst, smoothstep(.02, .62, y)), smoothstep(-.06, .14, y)); float k = max(dot(d, normalize(gGunY)), 0.); return c + gGunR * gHale * (pow(k, 90.) * .55 + pow(k, 9.) * .28); }
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float gr(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); } float fb(vec2 p){ float a = 0., g = .5; for (int i = 0; i < 4; i++) { a += g * gr(p); p = p * 2.03 + 7.; g *= .5; } return a; }`;
/** o: { puruz, metal, sallan: rüzgâr payı, seyirci, saydam, cift } */
export function vinil(o = {}) {
  const m = new U.MeshStandardMaterial({ vertexColors: true, roughness: o.puruz ?? .52, metalness: o.metal ?? 0, transparent: !!o.saydam, opacity: o.saydam || 1, side: o.cift ? U.DoubleSide : U.FrontSide, envMapIntensity: o.yansi ?? .85 }); m.kendi = { parR: { value: new U.Color('#ffffff') }, parG: { value: 0 }, sol: { value: 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, ORTAK, m.kendi); s.vertexShader = 'attribute float isi, kol; varying float vIsi; uniform float zaman, cosku; uniform vec3 topY;\n' + s.vertexShader.replace('#include <color_vertex>', '#ifdef USE_INSTANCING_COLOR\nvColor.xyz = min(color.r, min(color.g, color.b)) > .98 ? color.xyz * instanceColor.xyz : color.xyz;\n#else\nvColor.xyz = color.xyz;\n#endif').replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      ${o.seyirci ? `vec3 sY = instanceMatrix[3].xyz, sF = normalize(mat3(instanceMatrix) * vec3(0., 0., 1.)), sB = normalize(topY - sY); float sA = clamp(atan(sF.z * sB.x - sF.x * sB.z, sF.x * sB.x + sF.z * sB.z), -1.05, 1.05), sP = fract(sin(sY.x * 12.9898 + sY.z * 78.233) * 43758.5453); mat2 sM = mat2(cos(sA), -sin(sA), sin(sA), cos(sA)); objectNormal.xz = sM * objectNormal.xz;` : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvIsi = isi;
      ${o.seyirci ? `float sC = clamp(cosku * 1.7 - sP * .7, 0., 1.); transformed.y += kol * (sC * (.42 + .12 * sin(zaman * 13. + sP * 40.))); transformed.x *= 1. + kol * sC * .25; transformed.xz = sM * transformed.xz; transformed.y += sC * abs(sin(zaman * (6.5 + sP * 2.) + sP * 20.)) * .34 + sin(zaman * 1.7 + sP * 30.) * .012;` : ''}
      ${o.sallan ? `
      #ifdef USE_INSTANCING
      vec2 w0 = instanceMatrix[3].xz;
      #else
      vec2 w0 = vec2(0.);
      #endif
      float ruz = sin(zaman * 1.5 + w0.x * .5 + w0.y * .35) * ${(+o.sallan).toFixed(3)} * max(0., position.y) * max(0., position.y); transformed.x += ruz; transformed.z += ruz * .6;` : ''}
      ${o.bayrak ? `transformed.z += sin(zaman * 4. + position.x * 2.4 + position.y) * .22 * kol; transformed.y += cos(zaman * 3.2 + position.x * 2.) * .05 * kol;` : ''}`);
    s.fragmentShader = 'varying float vIsi; uniform vec3 parR, kenarR; uniform float parG, kenarG, isiK, sol;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
      ${o.solar ? 'if (sol > 0. && fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25))) + .12 < sol) discard;' : ''}
      float ken = pow(clamp(1. - dot(normal, normalize(vViewPosition)), 0., 1.), 3.); outgoingLight += kenarR * ken * kenarG * (.18 + diffuseColor.rgb); outgoingLight += diffuseColor.rgb * vIsi * isiK; outgoingLight = mix(outgoingLight, parR, parG);
      #include <opaque_fragment>`);
  }; const ad = 'v' + JSON.stringify([o.sallan || 0, !!o.seyirci, !!o.bayrak, !!o.solar]); m.customProgramCacheKey = () => ad; return m;
}
export const ag = (g, m, { golge = true, al = true } = {}) => { const a = new U.Mesh(g, m); a.castShadow = golge; a.receiveShadow = al; return a; };
