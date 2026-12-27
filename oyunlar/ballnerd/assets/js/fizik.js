// Bilardo fiziği. CueStrike'ın (github.com/Emirhan-Ozz/CueStrike) TypeScript motorundan geldi: kayma, yuvarlanma, üst/alt/yan falso, bant ve cepler.
// Birimler metre ve saniye. Masa x: 0..UZ, y: 0..EN. Aynı vuruş aynı başlangıçtan hep aynı sonucu verir.
export const G = 9.81, R = 0.028575, UZ = 2.54, EN = 1.27, ADIM = 1 / 120;
export const KAYMA = 0.2, YUVAR = 0.015, YANSON = 40, SEKME = 0.95, BANTSEK = 0.8, BANTSUR = 0.2, BANTDON = 0.65, HIZ0 = 0.3, HIZ1 = 9, FALSO = 0.5;
const DUR = 0.002, KAY = 0.005, KUV = 5 / (2 * R);
export const AZ = (a, v, b) => Math.min(b, Math.max(a, v)), uzak = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

/* ---------- masa ---------- */
export const KOSE_AGIZ = 0.08, KOSE_DERIN = 0.05, YAN_AGIZ = 0.062, YAN_IC = 0.012, YAN_DERIN = 0.05;
/** Altı bant parçası; her biri [x, y] noktalarından oluşan açık bir çizgi: çene, burun, çene */
export const BANTLAR = (() => {
  const u = [[KOSE_AGIZ - KOSE_DERIN, -KOSE_DERIN], [KOSE_AGIZ, 0], [UZ / 2 - YAN_AGIZ, 0], [UZ / 2 - YAN_AGIZ + YAN_IC, -YAN_DERIN]], s = [[-KOSE_DERIN, KOSE_AGIZ - KOSE_DERIN], [0, KOSE_AGIZ], [0, EN - KOSE_AGIZ], [-KOSE_DERIN, EN - KOSE_AGIZ + KOSE_DERIN]];
  const x = l => l.map(([a, b]) => [UZ - a, b]), y = l => l.map(([a, b]) => [a, EN - b]); return [u, x(u), y(u), y(x(u)), s, x(s)];
})();
const PAR = BANTLAR.flatMap(l => l.slice(1).map((b, i) => { const a = l[i], dx = b[0] - a[0], dy = b[1] - a[1]; return [a[0], a[1], dx, dy, dx * dx + dy * dy]; }));
export const CEPLER = [[-.01, -.01, .05], [UZ / 2, -.035, .055], [UZ + .01, -.01, .05], [-.01, EN + .01, .05], [UZ / 2, EN + .035, .055], [UZ + .01, EN + .01, .05]].map(([x, y, r], id) => ({ id, x, y, r, yan: id === 1 || id === 4 }));
export const BASX = UZ / 4, BAS = [BASX, EN / 2], AYAK = [UZ * 3 / 4, EN / 2];
/** Bir noktanın banta ve ceplere kalan boşluğu; eksi ise top oraya sığmaz */
export function bosluk(x, y) { let c = Infinity; for (const [ax, ay, dx, dy, u] of PAR) { const t = AZ(0, ((x - ax) * dx + (y - ay) * dy) / u, 1), g = Math.hypot(x - ax - dx * t, y - ay - dy * t) - R; if (g < c) c = g; } for (const p of CEPLER) { const g = Math.hypot(x - p.x, y - p.y) - p.r; if (g < c) c = g; } return c; }
export const masada = (x, y) => x >= R && y >= R && x <= UZ - R && y <= EN - R && bosluk(x, y) >= 0;

/* ---------- toplar ---------- */
export const topKur = (no, x, y) => ({ no, x, y, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, cep: 0, m: [1, 0, 0, 0, 1, 0, 0, 0, 1] });
export const kopya = l => l.map(t => ({ ...t, m: t.m.slice() }));
/** Hesaplarda yön (m) gerekmez, daha hafif kopya */
export const hafif = l => l.map(t => ({ no: t.no, x: t.x, y: t.y, vx: t.vx, vy: t.vy, wx: t.wx, wy: t.wy, wz: t.wz, cep: t.cep }));
export const oynuyor = t => !t.cep && (t.vx * t.vx + t.vy * t.vy > DUR * DUR || Math.hypot(t.vx - R * t.wy, t.vy + R * t.wx) > KAY);
export const durdu = l => !l.some(oynuyor);

function surtun(t, dt) {
  const kx = t.vx - R * t.wy, ky = t.vy + R * t.wx, k = Math.hypot(kx, ky);
  if (k > KAY) {
    const d = KAYMA * G * dt;
    if (k <= 3.5 * d) { t.vx -= kx * 2 / 7; t.vy -= ky * 2 / 7; t.wx = -t.vy / R; t.wy = t.vx / R; }
    else { const nx = kx / k, ny = ky / k; t.vx -= d * nx; t.vy -= d * ny; t.wx -= KUV * d * ny; t.wy += KUV * d * nx; }
  } else { const h = Math.hypot(t.vx, t.vy), d = YUVAR * G * dt, f = h <= d ? 0 : (h - d) / h; t.vx *= f; t.vy *= f; t.wx = -t.vy / R; t.wy = t.vx / R; }
  if (t.wz) { const d = YANSON * dt; t.wz = Math.abs(t.wz) <= d ? 0 : t.wz - Math.sign(t.wz) * d; }
  if (!oynuyor(t)) t.vx = t.vy = t.wx = t.wy = 0;
}
/** Adımın sonunda iç içe bulunan iki cismin tam değdiği an: kaç saniye önceydi (rx, ry: aradaki fark, vx, vy: göreli hız, u: değme uzaklığı). Bu adımda değmedilerse -1 */
function degmeAni(rx, ry, vx, vy, u, dt) { const v = vx * vx + vy * vy; if (v < 1e-12) return -1; const b = rx * vx + ry * vy, q = b * b - v * (rx * rx + ry * ry - u * u), g = (b + Math.sqrt(Math.max(0, q))) / v; return g >= 0 && g <= dt * 1.001 ? g : -1; }
/** İki top: değdikleri ana dönülür, hızlar orada değişir, kalan süre yeni hızla gidilir. Böyle yapılmazsa top nişan çizgisinden 3-9 derece sapar */
function carpis(a, b, dt) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const g = Math.hypot(dx, dy); if (g >= 2 * R || g === 0) return 0;
  const vx = a.vx - b.vx, vy = a.vy - b.vy, z = degmeAni(-dx, -dy, vx, vy, 2 * R, dt); let nx = dx / g, ny = dy / g;
  if (z < 0) { const c = (2 * R - g) / 2; a.x -= nx * c; a.y -= ny * c; b.x += nx * c; b.y += ny * c; } else { nx = (dx + vx * z) / (2 * R); ny = (dy + vy * z) / (2 * R); }
  const h = vx * nx + vy * ny; if (h <= 0) return 0;
  const i = (1 + SEKME) / 2 * h; a.vx -= nx * i; a.vy -= ny * i; b.vx += nx * i; b.vy += ny * i; if (z > 0) { a.x -= nx * i * z; a.y -= ny * i * z; b.x += nx * i * z; b.y += ny * i * z; } return h;
}
function banta(t, [ax, ay, dx, dy, u], dt) {
  const s = AZ(0, ((t.x - ax) * dx + (t.y - ay) * dy) / u, 1), cx = ax + dx * s, cy = ay + dy * s, g = Math.hypot(t.x - cx, t.y - cy); if (g >= R || g === 0) return 0;
  let nx = (t.x - cx) / g, ny = (t.y - cy) / g, vn = t.vx * nx + t.vy * ny, z = 0; if (s > 0 && s < 1) { if (vn < 0) z = Math.min(dt, (R - g) / -vn); } else { const k = degmeAni(t.x - cx, t.y - cy, t.vx, t.vy, R, dt); if (k > 0) { z = k; nx = (t.x - t.vx * z - cx) / R; ny = (t.y - t.vy * z - cy) / R; vn = t.vx * nx + t.vy * ny; } }
  if (vn >= 0) { t.x = cx + nx * R; t.y = cy + ny * R; return 0; }
  t.x -= t.vx * z; t.y -= t.vy * z; const k = R - Math.hypot(t.x - cx, t.y - cy); if (k > 0) { t.x += nx * k; t.y += ny * k; }
  const tx = -ny, ty = nx, vt = t.vx * tx + t.vy * ty, kay = vt - R * t.wz, enc = BANTSUR * (1 + BANTSEK) * -vn, f = -Math.sign(kay) * Math.min(enc, 2 / 7 * Math.abs(kay));
  // Yuvarlanma da banttan döner: topun ileri dönüşü tersine çevrilir, yoksa sekme açısı masada eğrilip bambaşka yere gider
  const sn = R * (t.wy * nx - t.wx * ny), st = R * (t.wy * tx - t.wx * ty), sy = sn < 0 ? -BANTDON * sn : .6 * sn; t.wy = (sy * nx + st * tx) / R; t.wx = -(sy * ny + st * ty) / R;
  t.vx = nx * -BANTSEK * vn + tx * (vt + f); t.vy = ny * -BANTSEK * vn + ty * (vt + f); t.wz -= 5 * f / (2 * R); t.x += t.vx * z; t.y += t.vy * z; return -vn;
}
/** Birbirine değen üç ve daha çok top (diziliş, yığın). Çarpışmalar sırayla çözülürse enerjinin çoğu tek topa gider ve açılış dağılmaz;
 *  bu yüzden toplar o kısacık anda çok sert yaylar gibi hep birlikte itişir. Kümeyi verir; küme yoksa null */
const TEMAS = .0005, SONUM = -Math.log(SEKME) / Math.hypot(Math.PI, Math.log(SEKME));
function yigin(l, a, b, dt, ol) {
  const k = [a, b]; for (let i = 0; i < k.length; i++) for (const t of l) if (!k.includes(t) && uzak(k[i].x, k[i].y, t.x, t.y) < 2 * R + TEMAS) k.push(t); if (k.length < 3) return null;
  let v = 0; for (const t of k) { t.x -= t.vx * dt; t.y -= t.vy * dt; v = Math.max(v, Math.hypot(t.vx, t.vy)); }
  const sure = AZ(.0003, .0009 / (v || 1), .002), h = sure / 30, yay = .5 * (Math.PI / sure) ** 2, fren = 2 * SONUM * Math.sqrt(yay * .5), n = k.length, ic = new Uint8Array(n * n);
  for (let z = 0, dolu = true; z < dt || dolu && z < dt + .004; z += h) {
    dolu = false; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const p = k[i], q = k[j], dx = q.x - p.x, dy = q.y - p.y, u2 = dx * dx + dy * dy; if (u2 >= 4 * R * R) { ic[i * n + j] = 0; continue; }
      const u = Math.sqrt(u2) || 1e-9, nx = dx / u, ny = dy / u, y = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny, f = Math.max(0, yay * (2 * R - u) + fren * y) * h; dolu = true;
      if (!ic[i * n + j]) { ic[i * n + j] = 1; if (y > .02) { const [e, g] = p.no < q.no ? [p, q] : [q, p]; ol.push({ t: 'top', a: e.no, b: g.no, h: y, x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }); } }
      p.vx -= f * nx; p.vy -= f * ny; q.vx += f * nx; q.vy += f * ny;
    }
    for (const t of k) { t.x += t.vx * h; t.y += t.vy * h; }
  } return k;
}
function altAdim(l, dt, ol) {
  for (const t of l) if (t.vx || t.vy || t.wx || t.wy || t.wz) { surtun(t, dt); t.x += t.vx * dt; t.y += t.vy * dt; }
  let kume = null; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const X = l[i].x - l[j].x, Y = l[i].y - l[j].y; if (X * X + Y * Y >= 4 * R * R || kume && kume.includes(l[i]) && kume.includes(l[j])) continue; const y = yigin(l, l[i], l[j], dt, ol); if (y) { kume = kume ? kume.concat(y) : y; continue; } const h = carpis(l[i], l[j], dt); if (h) ol.push({ t: 'top', a: l[i].no, b: l[j].no, h, x: (l[i].x + l[j].x) / 2, y: (l[i].y + l[j].y) / 2 }); }
  for (const t of l) {
    if (t.x > .05 && t.x < UZ - .05 && t.y > .05 && t.y < EN - .05) continue;
    for (const p of PAR) { const h = banta(t, p, dt); if (h) ol.push({ t: 'bant', a: t.no, h, x: t.x, y: t.y }); }
    let c = CEPLER.find(p => Math.hypot(t.x - p.x, t.y - p.y) < p.r); if (!c && (t.x < -.15 || t.y < -.15 || t.x > UZ + .15 || t.y > EN + .15)) c = CEPLER.reduce((a, b) => uzak(a.x, a.y, t.x, t.y) < uzak(b.x, b.y, t.x, t.y) ? a : b);
    if (c) { ol.push({ t: 'cep', a: t.no, c: c.id, h: Math.hypot(t.vx, t.vy), vx: t.vx, vy: t.vy, x: t.x, y: t.y }); t.cep = c.id + 1; t.x = c.x; t.y = c.y; t.vx = t.vy = t.wx = t.wy = t.wz = 0; }
  }
}
/** Bir adım; olan biteni olay listesi olarak verir */
export function adim(l, dt = ADIM, ol = []) {
  let m = l.filter(t => !t.cep), h = 0; for (const t of m) h = Math.max(h, Math.hypot(t.vx, t.vy)); const n = Math.max(1, Math.ceil(h * dt / (R * .4)));
  for (let i = 0; i < n; i++) { const k = ol.length; altAdim(m, dt / n, ol); if (ol.length > k) m = m.filter(t => !t.cep); } return ol;
}
export function bitir(l, enCok = 60) { const ol = []; for (let t = 0; t < enCok && !durdu(l); t += ADIM) adim(l, ADIM, ol); return ol; }
/** Topun yüzünü dönüşüne göre çevirir (yalnızca çizim için). m: sütunları topun kendi eksenleri */
export function dondur(t, dt) {
  // Masa düzlemi x,y; yukarısı z. Açısal hız (wx, wy, wz) aynı eksenlerde
  const w = Math.hypot(t.wx, t.wy, t.wz); if (w < 1e-4) return; const a = w * dt, x = t.wx / w, y = t.wy / w, z = t.wz / w, c = Math.cos(a), s = Math.sin(a), k = 1 - c, m = t.m;
  for (let i = 0; i < 9; i += 3) { const p = m[i], q = m[i + 1], r = m[i + 2], b = (x * p + y * q + z * r) * k; m[i] = p * c + (y * r - z * q) * s + x * b; m[i + 1] = q * c + (z * p - x * r) * s + y * b; m[i + 2] = r * c + (x * q - y * p) * s + z * b; }
  const n = Math.hypot(m[0], m[1], m[2]); m[0] /= n; m[1] /= n; m[2] /= n; const d = m[0] * m[3] + m[1] * m[4] + m[2] * m[5]; m[3] -= d * m[0]; m[4] -= d * m[1]; m[5] -= d * m[2]; const e = Math.hypot(m[3], m[4], m[5]); m[3] /= e; m[4] /= e; m[5] /= e; m[6] = m[1] * m[5] - m[2] * m[4]; m[7] = m[2] * m[3] - m[0] * m[5]; m[8] = m[0] * m[4] - m[1] * m[3];
}

/* ---------- vuruş ---------- */
export const vurusHizi = g => HIZ0 + (HIZ1 - HIZ0) * AZ(0, g, 1);
/** v: { a: açı, g: güç 0..1, yan, dik: falso -1..1 } */
export function vur(b, v) { const h = vurusHizi(v.g), c = Math.cos(v.a), s = Math.sin(v.a), w = 5 * h / (2 * R), d = AZ(-1, v.dik || 0, 1) * FALSO, y = AZ(-1, v.yan || 0, 1) * FALSO; b.vx = c * h; b.vy = s * h; b.wx = -w * d * s; b.wy = w * d * c; b.wz = -w * y; }

/* ---------- nişan yardımı ---------- */
export function onGor(l, a, enCok = 3.2) {
  const b = l.find(t => t.no === 0 && !t.cep); if (!b) return null; const dx = Math.cos(a), dy = Math.sin(a); let h = null, u = enCok;
  for (const t of l) { if (t === b || t.cep) continue; const ox = b.x - t.x, oy = b.y - t.y, s = ox * dx + oy * dy, q = s * s - (ox * ox + oy * oy - 4 * R * R); if (q < 0) continue; const y = -s - Math.sqrt(q); if (y >= 0 && y < u) { u = y; h = t; } }
  let bo = 0, d = 0; for (;;) { d = bo + Math.max(bosluk(b.x + dx * bo, b.y + dy * bo), R / 4); if (d >= u) { d = u; break; } if (bosluk(b.x + dx * d, b.y + dy * d) < 0) { for (let i = 0; i < 12; i++) { const o = (bo + d) / 2; if (bosluk(b.x + dx * o, b.y + dy * o) < 0) d = o; else bo = o; } h = null; d = bo; break; } bo = d; }
  const gx = b.x + dx * d, gy = b.y + dy * d; if (!h) return { x: gx, y: gy, top: null };
  const tx = (h.x - gx) / (2 * R), ty = (h.y - gy) / (2 * R), k = dx * tx + dy * ty; return { x: gx, y: gy, top: h.no, tx, ty, kes: k, bx: dx - tx * k, by: dy - ty * k };
}

/* ---------- diziliş ve yerleştirme ---------- */
export const bosMu = (l, x, y, no) => l.every(t => t.no === no || t.cep || uzak(t.x, t.y, x, y) >= 2 * R);
export const konur = (l, x, y, no, mutfak) => (!mutfak || x <= BASX) && masada(x, y) && CEPLER.every(c => uzak(c.x, c.y, x, y) >= c.r + R) && bosMu(l, x, y, no);
export const alana = (x, y, mutfak) => [AZ(R, x, mutfak ? BASX : UZ - R), AZ(R, y, EN - R)];
/** (x, y)'ye en yakın, beyazın konabileceği yer */
export function enYakinYer(l, x, y, mutfak) { [x, y] = alana(x, y, mutfak); if (konur(l, x, y, 0, mutfak)) return [x, y]; for (let r = R / 5; r < .8; r += R / 5) for (let i = 0; i < 36; i++) { const q = [x + Math.cos(i * Math.PI / 18) * r, y + Math.sin(i * Math.PI / 18) * r]; if (konur(l, ...q, 0, mutfak)) return q; } return null; }
/** Bir topu ayak noktasına, doluysa çizgi üstünde en yakın boş yere koyar */
export function geriKoy(l, no) { const t = l.find(q => q.no === no); for (const s of [1, -1]) for (let x = AYAK[0]; masada(x, AYAK[1]); x += s * R / 2) if (bosMu(l, x, AYAK[1], no)) { Object.assign(t, topKur(no, x, AYAK[1])); return t; } }
/** Beyazı uygun bir yere koyar: önce baş noktası, olmazsa çevresi */
export function beyazKoy(l, mutfak) { const t = l.find(q => q.no === 0); for (let r = 0; r < 1.2; r += R) for (let i = 0; i < 12; i++) { const x = BAS[0] + Math.cos(i * Math.PI / 6) * r, y = BAS[1] + Math.sin(i * Math.PI / 6) * r; if (konur(l, x, y, 0, mutfak)) { Object.assign(t, topKur(0, x, y)); return t; } } return t; }
const karis = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DUZ = [1, 2, 3, 4, 5, 6, 7], CIZ = [9, 10, 11, 12, 13, 14, 15], AR = 2 * R + .0002, SIRA = AR * Math.sqrt(3) / 2;
/** oyun: 8 (üçgen) ya da 9 (eşkenar dörtgen) */
export function diz(oyun = 8, r = Math.random) {
  let l;
  if (oyun === 9) { const o = karis([2, 3, 4, 5, 6, 7, 8], r), s = [1, 2, 3, 2, 1], no = [1, o[0], o[1], o[2], 9, o[3], o[4], o[5], o[6]]; let k = 0; l = s.flatMap((n, i) => Array.from({ length: n }, (_, j) => topKur(no[k++], AYAK[0] + i * SIRA, AYAK[1] + (j - (n - 1) / 2) * AR))); }
  else { const [a, b] = r() < .5 ? [DUZ, CIZ] : [CIZ, DUZ], k = [karis(a, r)[0], karis(b, r)[0]], kalan = karis([...DUZ, ...CIZ].filter(n => !k.includes(n)), r); l = Array.from({ length: 15 }, (_, i) => { const s = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), j = i - s * (s + 1) / 2, no = i === 4 ? 8 : i === 10 ? k[0] : i === 14 ? k[1] : kalan.pop(); return topKur(no, AYAK[0] + s * SIRA, AYAK[1] + (j - s / 2) * AR); }); }
  for (const t of l) { const a = r() * 6.28, b = r() * 6.28; t.wx = Math.cos(a); t.wy = Math.sin(a) * Math.cos(b); t.wz = Math.sin(a) * Math.sin(b); dondur(t, r() * 3); t.wx = t.wy = t.wz = 0; /* milimetrenin yirmide biri: iki açılış aynı olmasın */ t.x += (r() - .5) * 1e-4; t.y += (r() - .5) * 1e-4; } return [topKur(0, ...BAS), ...l];
}
