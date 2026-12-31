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
const uzat = h => h.length === 4 ? '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h;
export const dogrusal = q => [1, 3, 5].map(i => { const v = parseInt(uzat(q).slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });

/** Gölgelendiriciler: hepsinin derlemesi önce başlatılır, sonuçları sonra sorulur; sürücü aynı anda derler, açılış kısalır. l: ad → [köşe, parça, görünen ad] */
export const programlar = (gl, l) => { const p = {}, o = {}; for (const k in l) p[k] = derle(gl, l[k][0], l[k][1]); for (const k in l) o[k] = bagla(gl, p[k], l[k][2]); return o; };
function derle(gl, vs, fs) {
  const p = gl.createProgram(); for (const [t, k] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, '#version 300 es\n' + k); gl.compileShader(s); gl.attachShader(p, s); p[t] = s; }
  ['aP', 'aN', 'aU', 'aC', 'aM', 'aM1', 'aM2', 'aM3', 'aT', 'aE'].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); return p;
}
function bagla(gl, p, ad) {
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) { const s = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map(t => gl.getShaderInfoLog(p[t])).join('\n'); throw new Error(`gölgelendirici ${ad}: ${s || gl.getProgramInfoLog(p)}`); }
  const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const { name } = gl.getActiveUniform(p, i); u[name.replace('[0]', '')] = gl.getUniformLocation(p, name); } return { p, u };
}

/** Örgü kurucu: parçalar tek listede birikir, renk ve malzeme köşelerde taşınır, hepsi tek çizimde gider */
export class Orgu {
  constructor() { this.v = []; this.i = []; this.m = M.bir(); this.c = [1, 1, 1, 0]; }
  renk(h, mal = 0) { this.c = [...(typeof h === 'string' ? dogrusal(h) : h), mal]; return this; }
  yer(m = M.bir()) { this.m = m; return this; }
  kose(p, n, u = [0, 0], c = this.c) { const a = M.uygula(this.m, p), b = V.bir(M.uygula(this.m, n, 0)); this.v.push(a[0], a[1], a[2], b[0], b[1], b[2], u[0], u[1], ...c); return this.v.length / 12 - 1; }
  /** a x b köşelik ızgara: f(s, t) → [nokta, normal, uv?, renk?] */
  izgara(a, b, f) { const t0 = this.v.length / 12; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) this.kose(...f(i / a, j / b)); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const k = t0 + i * (b + 1) + j; this.i.push(k, k + 1, k + b + 1, k + 1, k + b + 2, k + b + 1); } return this; }
  dort(p, n) { const t = p.map((q, i) => this.kose(q, n, [i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0])); this.i.push(t[0], t[1], t[2], t[0], t[2], t[3]); return this; }
  /** Döndürme cismi: profil [[yarıçap, y, renk?], ...] y ekseni çevresinde */
  torna(pr, n = 24, a0 = 0, a1 = Math.PI * 2) { const nr = pr.map((p, i) => { const a = pr[Math.max(0, i - 1)], b = pr[Math.min(pr.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], u = Math.hypot(dx, dy) || 1; return [dy / u, -dx / u]; }); return this.izgara(pr.length - 1, n, (s, t) => { const i = Math.round(s * (pr.length - 1)), a = a0 + (a1 - a0) * t, c = Math.cos(a), d = Math.sin(a), [r, y, k] = pr[i]; return [[r * c, y, r * d], [nr[i][0] * c, nr[i][1], nr[i][0] * d], [t, s], k ? [...(typeof k === 'string' ? dogrusal(k) : k), this.c[3]] : this.c]; }); }
  kure(r = 1, a = 24, b = 16) { return this.izgara(b, a, (s, t) => { const f = s * Math.PI, g = t * Math.PI * 2, n = [Math.sin(f) * Math.cos(g), Math.cos(f), Math.sin(f) * Math.sin(g)]; return [V.kat(n, r), n, [t, s]]; }); }
  /** Köşeleri yuvarlak kutu; yarı boylar ve köşe yarıçapı */
  kutu(x, y, z, r = 0, n = 5) { const h = [x, y, z], k = r ? n * 2 + 1 : 1; for (let e = 0; e < 3; e++) for (const s of [1, -1]) { const a = (e + 1) % 3, b = (e + 2) % 3, yy = (t, q) => { if (!r) return [t * 2 - 1 > 0 ? h[q] : -h[q], 0]; const i = Math.round(t * k), sag = i > n, aci = (sag ? i - n - 1 : i - n) / n * Math.PI / 4; return [(sag ? 1 : -1) * (h[q] - r), Math.tan(aci)]; }; this.izgara(k, k, (u, w) => { const [pa, na] = yy(u, a), [pb, nb] = yy(s > 0 ? w : 1 - w, b), nn = [0, 0, 0], p = [0, 0, 0]; nn[e] = s; nn[a] = na; nn[b] = nb; const m = V.bir(nn); p[e] = s * (h[e] - r); p[a] = pa; p[b] = pb; return [V.top(p, V.kat(m, r)), m, [e === 0 ? .5 + p[2] / z / 2 : .5 + (p[0] + m[0] * r) / x / 2, .5 - (p[1] + m[1] * r) / y / 2]]; }); } return this; }
  /** Araç gövdesi: z boyunca kesitlerden geçen yuvarlak köşeli kabuk. kesit: [z, yarıEn, yAlt, yÜst, köşe, üstYarıEn?, renk?] önden arkaya */
  loft(ks, { n = 3, kapak = true, yuv = 0 } = {}) {
    let l = ks.map(k => [k[0], k[1], k[2], k[3], k[4] ?? .12, k[5] ?? k[1], k[6]]); if (yuv) { const uc = (k, yon) => [[k[0], .55, 1], [k[0] + yon * yuv * .32, .2, 1], [k[0] + yon * yuv, 0, 0]].map(([z, q]) => [z, k[1] - yuv * q, k[2] + yuv * q * .7, k[3] - yuv * q, k[4], k[5] - yuv * q, k[6]]); l = [...uc(l[0], 1), ...l.slice(1, -1), ...uc(l.at(-1), -1).reverse()]; }
    const m = 4 * (n + 1), nok = l.map(([z, w, y0, y1, r, wt]) => { const o = [], h = y1 - y0, q = Math.min(r, h / 2, Math.min(w, wt)); for (let c = 0; c < 4; c++) for (let i = 0; i <= n; i++) { const a = (c + i / n) * Math.PI / 2, cx = c === 0 || c === 3 ? 1 : -1, cy = c < 2 ? 1 : -1, y = (cy > 0 ? y1 - q : y0 + q) + Math.sin(a) * q, g = w + (wt - w) * (h ? (y - y0) / h : 0); o.push([cx * (g - q) + Math.cos(a) * q, y, z, Math.cos(a) + 0, Math.sin(a) + (w - wt) / (h || 1) * Math.abs(Math.cos(a)) * .9]); } return o; });
    const t0 = this.v.length / 12, L = l.length; for (let i = 0; i < L; i++) for (let j = 0; j <= m; j++) { const p = nok[i][j % m], a = nok[Math.max(0, i - 1)][j % m], b = nok[Math.min(L - 1, i + 1)][j % m], dz = b[2] - a[2] || 1e-3, eg = ((b[0] - a[0]) * p[3] + (b[1] - a[1]) * p[4]) / dz; this.kose(p, [p[3], p[4], -eg], [j / m, i / (L - 1)], l[i][6] ? [...dogrusal(l[i][6]), this.c[3]] : this.c); }
    for (let i = 0; i < L - 1; i++) for (let j = 0; j < m; j++) { const k = t0 + i * (m + 1) + j; this.i.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); }
    if (kapak) for (const [i, s] of [[0, -1], [L - 1, 1]]) { const k = this.v.length / 12, q = nok[i], c = l[i][6] ? [...dogrusal(l[i][6]), this.c[3]] : this.c; for (const p of q) this.kose(p, [0, 0, s], [0, 0], c); for (let j = 1; j < m - 1; j++) s < 0 ? this.i.push(k, k + j + 1, k + j) : this.i.push(k, k + j, k + j + 1); } return this;
  }
  /** Ortası verilen kutu: x, y, z merkez; w, h, d tam boylar */
  k(x, y, z, w, h, d, r = 0, n = 2) { const m = this.m; this.m = M.carp(m, M.tasi(x, y, z)); this.kutu(w / 2, h / 2, d / 2, Math.min(r, w / 2, h / 2, d / 2), n); this.m = m; return this; }
  /** Dik silindir/koni: taban merkezi, alt ve üst yarıçap */
  sil(x, y, z, r0, r1, h, n = 12, kapak = 1) { const m = this.m; this.m = M.carp(m, M.tasi(x, y, z)); this.torna([...(kapak > 1 ? [[0, 0]] : []), [r0, 0], [r1, h], ...(kapak ? [[r1, h], [0, h]] : [])].map(q => [Math.max(q[0], .0001), q[1]]), n); this.m = m; return this; }
  /** Yatık silindir, eksen: x ya da z */
  yat(x, y, z, r, boy, eks = 'x', n = 14) { const m = this.m; this.m = M.zincir(m, M.tasi(x, y, z), eks === 'x' ? M.dz(-Math.PI / 2) : M.dx(Math.PI / 2), M.tasi(0, -boy / 2, 0)); this.torna([[.0001, 0], [r * .86, 0], [r, boy * .06], [r, boy * .94], [r * .86, boy], [.0001, boy]], n); this.m = m; return this; }
  top(x, y, z, r, a = 14, b = 10, sy = 1) { const m = this.m; this.m = M.zincir(m, M.tasi(x, y, z), M.olc(1, sy, 1)); this.kure(r, a, b); this.m = m; return this; }
  /** Geçici dönüşümle çiz */
  iken(m, f) { const e = this.m; this.m = M.carp(e, m); f(this); this.m = e; return this; }
  /** Atlas dokulu düz levha: uv dikdörtgeni [u0,v0,u1,v1], yüzü +y'ye (yat) ya da +z'ye bakar */
  levha(x, y, z, w, h, uv, dik = false) { const p = dik ? [[-w / 2, h / 2, 0], [w / 2, h / 2, 0], [w / 2, -h / 2, 0], [-w / 2, -h / 2, 0]] : [[-w / 2, 0, -h / 2], [w / 2, 0, -h / 2], [w / 2, 0, h / 2], [-w / 2, 0, h / 2]], U = [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]], n = dik ? [0, 0, 1] : [0, 1, 0], t = p.map((q, i) => this.kose([q[0] + x, q[1] + y, q[2] + z], n, U[i])); this.i.push(t[0], t[2], t[1], t[0], t[3], t[2]); return this; }
  halka(R, r, a = 28, b = 10, a0 = 0, a1 = Math.PI * 2) { return this.izgara(a, b, (s, t) => { const f = a0 + (a1 - a0) * s, g = t * Math.PI * 2, n = [Math.cos(f) * Math.cos(g), Math.sin(f) * Math.cos(g), Math.sin(g)]; return [[Math.cos(f) * R + n[0] * r, Math.sin(f) * R + n[1] * r, n[2] * r], n, [s, t]]; }); }
  /** Bir yol boyunca boru: noktalar ve yarıçaplar */
  boru(yol, r, b = 8) { const n = yol.length - 1; let yan = null; const ek = yol.map((p, i) => { const y = V.bir(V.cik(yol[Math.min(n, i + 1)], yol[Math.max(0, i - 1)])); yan = V.bir(V.cap(yan ? V.cap(y, yan) : Math.abs(y[1]) > .9 ? [1, 0, 0] : [0, 1, 0], y)); const us = V.cap(y, yan); return [yan, us]; }); return this.izgara(n, b, (s, t) => { const i = Math.round(s * n), g = t * Math.PI * 2, m = V.top(V.kat(ek[i][0], Math.cos(g)), V.kat(ek[i][1], Math.sin(g))), q = Array.isArray(r) ? r[i] : r; return [V.top(yol[i], V.kat(m, q)), m, [s, t]]; }); }
}
export function yukle(gl, o, dinamik = false, eski = null) {
  const g = eski || { vao: gl.createVertexArray(), vb: gl.createBuffer(), ib: gl.createBuffer() }; gl.bindVertexArray(g.vao); gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o.v), dinamik ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(o.i), dinamik ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
  if (!eski) [[3, 0], [3, 12], [2, 24], [4, 32]].forEach(([n, b], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, b); }); gl.bindVertexArray(null); g.n = o.i.length; return g;
}
export function doku(gl, kaynak, { tekrar = false, eski = null, mip = true } = {}) { const t = eski || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, kaynak); const s = tekrar ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, s); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, s); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a && mip) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; }
