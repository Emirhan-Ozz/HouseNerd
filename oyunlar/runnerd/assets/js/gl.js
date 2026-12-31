// WebGL2 için küçük yardımcılar: matris, gölgelendirici, örgü (mesh) kurucu. Hazır 3D kütüphanesi kullanılmıyor.
export const V = { top: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], cik: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], kat: (a, k) => [a[0] * k, a[1] * k, a[2] * k], ic: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cap: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], boy: a => Math.hypot(...a), bir: a => { const b = Math.hypot(...a) || 1; return [a[0] / b, a[1] / b, a[2] / b]; }, ara: (a, b, t) => a.map((x, i) => x + (b[i] - x) * t) };
export const M = {
  bir: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  carp(a, b) { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = b[i * 4] * a[j] + b[i * 4 + 1] * a[4 + j] + b[i * 4 + 2] * a[8 + j] + b[i * 4 + 3] * a[12 + j]; return o; },
  tasi: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], olc: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  dx: a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }, dy: a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }, dz: a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  zincir: (...l) => l.reduce(M.carp), eksen: (x, y, z, p) => [...x, 0, ...y, 0, ...z, 0, ...p, 1],
  bak(g, h, u = [0, 1, 0]) { const z = V.bir(V.cik(g, h)), x = V.bir(V.cap(u, z)), y = V.cap(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.ic(x, g), -V.ic(y, g), -V.ic(z, g), 1]; },
  perspektif(f, o, n, u) { const t = 1 / Math.tan(f / 2); return [t / o, 0, 0, 0, 0, t, 0, 0, 0, 0, (u + n) / (n - u), -1, 0, 0, 2 * u * n / (n - u), 0]; },
  ters(m) { const [a, b, c, d, e, f, g, h, i, j, k, l, p, q, r, s] = m, A = a * f - b * e, B = a * g - c * e, C = a * h - d * e, D = b * g - c * f, E = b * h - d * f, F = c * h - d * g, G = i * q - j * p, H = i * r - k * p, I = i * s - l * p, J = j * r - k * q, K = j * s - l * q, L = k * s - l * r, t = 1 / (A * L - B * K + C * J + D * I - E * H + F * G); return [(f * L - g * K + h * J) * t, (c * K - b * L - d * J) * t, (q * F - r * E + s * D) * t, (k * E - j * F - l * D) * t, (g * I - e * L - h * H) * t, (a * L - c * I + d * H) * t, (r * C - p * F - s * B) * t, (i * F - k * C + l * B) * t, (e * K - f * I + h * G) * t, (b * I - a * K - d * G) * t, (p * E - q * C + s * A) * t, (j * C - i * E - l * A) * t, (f * H - e * J - g * G) * t, (a * J - b * H + c * G) * t, (q * B - p * D - r * A) * t, (i * D - j * B + k * A) * t]; },
  uygula: (m, p, w = 1) => { const [x, y, z] = p; return [m[0] * x + m[4] * y + m[8] * z + m[12] * w, m[1] * x + m[5] * y + m[9] * z + m[13] * w, m[2] * x + m[6] * y + m[10] * z + m[14] * w, m[3] * x + m[7] * y + m[11] * z + m[15] * w]; },
};
/** '#rrggbb' → doğrusal ışık değeri */
export const dogrusal = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });

/** Derlemeyi başlatır. hazir(): sürücü bitirdi mi (soramıyorsa evet)   bitir(): bekler, adresleri toplar */
export function programBasla(gl, vs, fs, ad) {
  const p = gl.createProgram(), ek = gl.getExtension('KHR_parallel_shader_compile'), g = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, k]) => { const s = gl.createShader(t); gl.shaderSource(s, '#version 300 es\n' + k); gl.compileShader(s); gl.attachShader(p, s); return s; });
  ['aP', 'aN', 'aU', 'aC', 'iA', 'iB', 'iC', 'iT'].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
  return { hazir: () => !ek || gl.getProgramParameter(p, ek.COMPLETION_STATUS_KHR), sil: () => gl.deleteProgram(p), bitir() {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`gölgelendirici ${ad}: ${g.map(s => gl.getShaderInfoLog(s)).join('\n') || gl.getProgramInfoLog(p)}`); for (const s of g) gl.deleteShader(s);
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const { name } = gl.getActiveUniform(p, i); u[name.replace('[0]', '')] = gl.getUniformLocation(p, name); } return { p, u };
  } };
}
export const program = (...a) => programBasla(...a).bitir();

/** Örgü kurucu: parçalar tek listede birikir, renk ve malzeme köşelerde taşınır, hepsi tek çizimde gider */
export class Orgu {
  constructor() { this.v = []; this.i = []; this.m = M.bir(); this.rk = [1, 1, 1, 0]; }
  renk(h, mal = 0) { this.rk = [...(typeof h === 'string' ? dogrusal(h) : h), mal]; return this; }
  yer(m = M.bir()) { this.m = m; return this; }
  kose(p, n, u = [0, 0], c = this.rk) { const a = M.uygula(this.m, p), b = V.bir(M.uygula(this.m, n, 0)); this.v.push(a[0], a[1], a[2], b[0], b[1], b[2], u[0], u[1], ...c); return this.v.length / 12 - 1; }
  /** a x b köşelik ızgara: f(s, t) → [nokta, normal, uv?, renk?] */
  izgara(a, b, f) { const t0 = this.v.length / 12; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) this.kose(...f(i / a, j / b)); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const k = t0 + i * (b + 1) + j; this.i.push(k, k + 1, k + b + 1, k + 1, k + b + 2, k + b + 1); } return this; }
  dort(p, n) { const t = p.map((q, i) => this.kose(q, n, [i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0])); this.i.push(t[0], t[1], t[2], t[0], t[2], t[3]); return this; }
  /** Döndürme cismi: profil [[yarıçap, y, renk?], ...] y ekseni çevresinde */
  torna(pr, n = 24, a0 = 0, a1 = Math.PI * 2) { const nr = pr.map((p, i) => { const a = pr[Math.max(0, i - 1)], b = pr[Math.min(pr.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], u = Math.hypot(dx, dy) || 1; return [dy / u, -dx / u]; }); return this.izgara(pr.length - 1, n, (s, t) => { const i = Math.round(s * (pr.length - 1)), a = a0 + (a1 - a0) * t, c = Math.cos(a), d = Math.sin(a), [r, y, k] = pr[i]; return [[r * c, y, r * d], [nr[i][0] * c, nr[i][1], nr[i][0] * d], [t, s], k ? [...(typeof k === 'string' ? dogrusal(k) : k), this.rk[3]] : this.rk]; }); }
  kure(r = 1, a = 24, b = 16) { return this.izgara(b, a, (s, t) => { const f = s * Math.PI, g = t * Math.PI * 2, n = [Math.sin(f) * Math.cos(g), Math.cos(f), Math.sin(f) * Math.sin(g)]; return [V.kat(n, r), n, [t, s]]; }); }
  /** Köşeleri yuvarlak kutu; yarı boylar ve köşe yarıçapı */
  kutu(x, y, z, r = 0, n = 5) { const h = [x, y, z], k = r ? n * 2 + 1 : 1; for (let e = 0; e < 3; e++) for (const s of [1, -1]) { const a = (e + 1) % 3, b = (e + 2) % 3, yy = (t, q) => { if (!r) return [t * 2 - 1 > 0 ? h[q] : -h[q], 0]; const i = Math.round(t * k), sag = i > n, aci = (sag ? i - n - 1 : i - n) / n * Math.PI / 4; return [(sag ? 1 : -1) * (h[q] - r), Math.tan(aci)]; }; this.izgara(k, k, (u, w) => { const [pa, na] = yy(u, a), [pb, nb] = yy(s > 0 ? w : 1 - w, b), nn = [0, 0, 0], p = [0, 0, 0]; nn[e] = s; nn[a] = na; nn[b] = nb; const m = V.bir(nn); p[e] = s * (h[e] - r); p[a] = pa; p[b] = pb; return [V.top(p, V.kat(m, r)), m, [e === 0 ? .5 + p[2] / z / 2 : .5 + (p[0] + m[0] * r) / x / 2, .5 - (p[1] + m[1] * r) / y / 2]]; }); } return this; }
  halka(R, r, a = 28, b = 10, a0 = 0, a1 = Math.PI * 2) { return this.izgara(a, b, (s, t) => { const f = a0 + (a1 - a0) * s, g = t * Math.PI * 2, n = [Math.cos(f) * Math.cos(g), Math.sin(f) * Math.cos(g), Math.sin(g)]; return [[Math.cos(f) * R + n[0] * r, Math.sin(f) * R + n[1] * r, n[2] * r], n, [s, t]]; }); }
  /** Bir yol boyunca boru: noktalar ve yarıçaplar */
  boru(yol, r, b = 8) { const n = yol.length - 1; let yan = null; const ek = yol.map((p, i) => { const y = V.bir(V.cik(yol[Math.min(n, i + 1)], yol[Math.max(0, i - 1)])); yan = V.bir(V.cap(yan ? V.cap(y, yan) : Math.abs(y[1]) > .9 ? [1, 0, 0] : [0, 1, 0], y)); const us = V.cap(y, yan); return [yan, us]; }); return this.izgara(n, b, (s, t) => { const i = Math.round(s * n), g = t * Math.PI * 2, m = V.top(V.kat(ek[i][0], Math.cos(g)), V.kat(ek[i][1], Math.sin(g))), q = Array.isArray(r) ? r[i] : r; return [V.top(yol[i], V.kat(m, q)), m, [s, t]]; }); }
}
export function yukle(gl, o, dinamik = false, eski = null) {
  const g = eski || { vao: gl.createVertexArray(), vb: gl.createBuffer(), ib: gl.createBuffer() }; gl.bindVertexArray(g.vao); gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o.v), dinamik ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(o.i), dinamik ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
  if (!eski) [[3, 0], [3, 12], [2, 24], [4, 32]].forEach(([n, b], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, b); }); gl.bindVertexArray(null); g.n = o.i.length; return g;
}
export function doku(gl, kaynak, { tekrar = false, eski = null, mip = true } = {}) { const t = eski || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, kaynak); const s = tekrar ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, s); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, s); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a && mip) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; }
