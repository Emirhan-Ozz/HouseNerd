// Çizgi roman malzemesi: üç tonlu gölge, kenar ışığı, köşeden ışıma, vurulunca beyaz parlama; ayrıca mürekkep çizgisi (dışarı itilmiş arka yüz).
import * as U from 'three';
const rampa = (() => { const n = 64, d = new Uint8Array(n * 4), y = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; for (let i = 0; i < n; i++) { const x = i / (n - 1), v = .34 + .34 * y(x, .40, .46) + .32 * y(x, .66, .72); d.set([v * 255, v * 255, v * 255, 255], i * 4); } const t = new U.DataTexture(d, n, 1, U.RGBAFormat); t.minFilter = t.magFilter = U.LinearFilter; t.needsUpdate = true; return t; })();
export const ORTAK = { zaman: { value: 0 }, kenarR: { value: new U.Color('#ffffff') }, kenarG: { value: .5 }, murekkep: { value: new U.Color('#12101c') }, kalin: { value: 1 }, golgeR: { value: new U.Color('#3a2f6b') }, isikG: { value: 1 } };
/** o: { parla: tek nesnenin kendi parlaması, sallan: rüzgâr, saydam } */
export function cizgiMalzeme(o = {}) {
  const m = new U.MeshToonMaterial({ vertexColors: true, gradientMap: rampa, transparent: !!o.saydam, side: o.cift ? U.DoubleSide : U.FrontSide }); m.kendi = { parR: { value: new U.Color('#ffffff') }, parG: { value: 0 }, eri: { value: 0 }, isiK: { value: 1 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, ORTAK, m.kendi); s.vertexShader = 'attribute float isi; varying float vIsi; varying vec3 vYer; uniform float zaman;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvIsi = isi; vYer = position;${o.sallan ? `
      #ifdef USE_INSTANCING
      vec2 w0 = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
      #else
      vec2 w0 = vec2(0.);
      #endif
      float ruz = sin(zaman * 1.6 + w0.x * .5 + w0.y * .35) * ${(o.sallan * 1).toFixed(3)} * max(0., position.y) * max(0., position.y); transformed.x += ruz; transformed.z += ruz * .6;` : ''}`);
    s.fragmentShader = 'varying float vIsi; varying vec3 vYer; uniform vec3 parR, kenarR, golgeR; uniform float parG, kenarG, eri, isiK, zaman;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      float gr = fract(sin(dot(floor(vYer * 9.), vec3(12.9898, 78.233, 37.719))) * 43758.5453); if (eri > 0. && gr < eri) discard;`).replace('#include <opaque_fragment>', `
      vec3 V = normalize(vViewPosition); float ken = pow(clamp(1. - dot(normal, V), 0., 1.), 2.6); ken = smoothstep(.34, .46, ken) * smoothstep(-.2, .55, normal.y); outgoingLight += kenarR * ken * kenarG * (.25 + diffuseColor.rgb);
      float lum = dot(outgoingLight, vec3(.3, .59, .11)); outgoingLight = mix(outgoingLight, outgoingLight * (golgeR * 1.6 + .35), smoothstep(.34, .02, lum) * .55);
      outgoingLight += diffuseColor.rgb * vIsi * isiK; if (eri > 0. && gr < eri + .09) outgoingLight = parR * 2.4; outgoingLight = mix(outgoingLight, parR, parG);
      #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'cizgi' + (o.sallan || 0) + (o.saydam ? 's' : ''); return m;
}
/** Mürekkep çizgisi. kalin: piksel cinsinden kalınlık çarpanı */
export function murekkep({ kalin = 1, sallan = 0 } = {}) {
  const m = new U.ShaderMaterial({ side: U.BackSide, uniforms: { ...U.UniformsUtils.clone(U.UniformsLib.fog), ...ORTAK, kendiK: { value: kalin }, eri: { value: 0 } }, fog: true, vertexShader: `attribute vec3 dis; uniform float kalin, kendiK, zaman; varying vec3 vYer;
    #include <fog_pars_vertex>
    void main() { vYer = position; vec3 transformed = position; vec4 q = vec4(transformed, 1.); vec3 n = dis;
    #ifdef USE_INSTANCING
      ${sallan ? `float ruz = sin(zaman * 1.6 + instanceMatrix[3][0] * .5 + instanceMatrix[3][2] * .35) * ${sallan.toFixed(3)} * max(0., position.y) * max(0., position.y); q.x += ruz; q.z += ruz * .6;` : ''}
      q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
    #endif
      vec4 mvPosition = modelViewMatrix * q; vec3 N = normalize(normalMatrix * n); mvPosition.xyz += N * kalin * kendiK * .00165 * -mvPosition.z * clamp(26. / -mvPosition.z, .35, 1.25); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`, fragmentShader: `uniform vec3 murekkep; uniform float eri; varying vec3 vYer;
    #include <fog_pars_fragment>
    void main() { if (eri > 0. && fract(sin(dot(floor(vYer * 9.), vec3(12.9898, 78.233, 37.719))) * 43758.5453) < eri) discard; gl_FragColor = vec4(murekkep, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
    }` }); m.uniforms.zaman = ORTAK.zaman; m.uniforms.murekkep = ORTAK.murekkep; m.uniforms.kalin = ORTAK.kalin; return m;
}
const MUR = murekkep();
/** Bir geometriden çizgili ağ: içinde asıl model, arkasında mürekkebi */
export function ciz(g, m, { golge = true, cizgi = MUR } = {}) { const a = new U.Mesh(g, m); a.castShadow = golge; a.receiveShadow = true; if (cizgi) { const b = new U.Mesh(g, cizgi); b.castShadow = false; b.renderOrder = -1; a.add(b); a.cizgisi = b; } return a; }
