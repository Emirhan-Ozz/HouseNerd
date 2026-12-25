// Topun fiziği: yerçekimi, hava direnci, falso (Magnus), sekme, file. Tenis ve masa tenisi aynı kodla, ayrı sayılarla çalışır.
// Eksenler: x yana, y yukarı (0 = oyun yüzeyi), z boyuna; file z=0'da. Oyuncu 0 +z tarafında, oyuncu 1 -z tarafında. Birim metre, saniye, radyan.
// Ekrandan habersizdir ve aynı girdiye hep aynı sonucu verir: arkadaş maçında iki ekran topu ayrı ayrı ama aynı hesaplar.
export const ADIM = 1 / 240, G = 9.81;
export const kis = (v, a, b) => (v < a ? a : v > b ? b : v), kar = (a, b, t) => a + (b - a) * t, yum = (x, a, b) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const SAHA = {
  tenis: { ad: 'tenis', r: .0335, k: .0185, m: .00082, alfa: .62, W: 4.115, L: 11.885, servis: 6.4, agY: x => .914 + .156 * Math.min(1, Math.abs(x) / 5.03), agW: 5.03, yer: 0, duvarX: 9.2, duvarZ: 18.4, e: .74, mu: .62, ust: 260 },
  masa: { ad: 'masa', r: .02, k: .1, m: .00155, alfa: .6667, W: .7625, L: 1.37, servis: 1.37, agY: () => .1525, agW: .915, yer: -.5, duvarX: 4.4, duvarZ: 5.6, e: .885, mu: .26, ust: 620 },
};
/** Tohumlu rastgele sayı */
export const rast = t => () => { t = (t + 0x6d2b79f5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
export const gauss = r => { let s = 0; for (let i = 0; i < 6; i++) s += r(); return (s - 3) / .7071; };
export const top = (x = 0, y = 0, z = 0, vx = 0, vy = 0, vz = 0, wx = 0, wy = 0, wz = 0) => ({ x, y, z, vx, vy, vz, wx, wy, wz });
export const kop = b => ({ x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, wx: b.wx, wy: b.wy, wz: b.wz });
const S0 = { e: 1, mu: 1 };
/** Zemine çarpma: sürtünme topu ya kaydırır ya da yuvarlar; falso böylece sekmeyi değiştirir */
function sek(b, S, e, mu) {
  const vn = -b.vy; b.vy = vn * e * (S.ad === 'tenis' ? 1 - Math.min(.16, vn * .012) : 1); const sx = b.vx + S.r * b.wz, sz = b.vz - S.r * b.wx, s = Math.hypot(sx, sz); if (s < 1e-6) return;
  const j = Math.min(mu * (1 + e) * vn / s, S.alfa / (1 + S.alfa)), jx = -sx * j, jz = -sz * j; b.vx += jx; b.vz += jz; b.wx += -jz / (S.alfa * S.r); b.wz += jx / (S.alfa * S.r); b.wy *= .82;
}
/** Bir adım. Dönen: null | { t: 'sek', x, z, masa } | { t: 'ag', ust } | { t: 'duvar' }. Z: zeminin { e, mu } çarpanları */
export function adim(b, S, Z = S0) {
  const h = ADIM, v = Math.sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz), k = -S.k * v, m = S.m, ax = k * b.vx + m * (b.wy * b.vz - b.wz * b.vy), ay = k * b.vy + m * (b.wz * b.vx - b.wx * b.vz) - G, az = k * b.vz + m * (b.wx * b.vy - b.wy * b.vx);
  const x0 = b.x, y0 = b.y, z0 = b.z; b.x += (b.vx + ax * h * .5) * h; b.y += (b.vy + ay * h * .5) * h; b.z += (b.vz + az * h * .5) * h; b.vx += ax * h; b.vy += ay * h; b.vz += az * h; const sn = 1 - .12 * h; b.wx *= sn; b.wy *= sn; b.wz *= sn; let ol = null;
  if (z0 * b.z < 0 || (b.z === 0 && z0 !== 0)) { // file
    const t = z0 / (z0 - b.z), x = kar(x0, b.x, t), y = kar(y0, b.y, t), d = y - S.agY(x); if (Math.abs(x) < S.agW && d < S.r && y > (S.ad === 'masa' ? 0 : -1)) { if (d > -S.r * .9) { const q = (d + S.r) / (2 * S.r); b.vz *= .45 + q * .35; b.vx *= .8; b.vy = Math.abs(b.vy) * .25 + (.5 + q) * (S.ad === 'masa' ? .55 : 1.2); b.y = S.agY(x) + S.r; b.wx *= .4; b.wz *= .4; ol = { t: 'ag', ust: true, x, y }; } else { const g = Math.sign(z0) || 1; b.z = g * S.r; b.vz = g * Math.min(1.2, Math.abs(b.vz) * .07); b.vx *= .25; b.vy *= .3; b.wx *= .2; b.wy *= .2; b.wz *= .2; ol = { t: 'ag', ust: false, x, y }; } }
  }
  if (b.vy < 0) {
    if (S.ad === 'masa' && b.y <= S.r && y0 > S.r - .02 && Math.abs(b.x) <= S.W + S.r * .6 && Math.abs(b.z) <= S.L + S.r * .6) { const t = kis((y0 - S.r) / (y0 - b.y || 1), 0, 1), x = kar(x0, b.x, t), z = kar(z0, b.z, t), hiz = -b.vy; b.y = S.r; sek(b, S, S.e * Z.e, S.mu * Z.mu); return { t: 'sek', x, z, masa: true, hiz }; }
    const y = S.yer + S.r; if (b.y <= y) { const t = kis((y0 - y) / (y0 - b.y || 1), 0, 1), x = kar(x0, b.x, t), z = kar(z0, b.z, t), hiz = -b.vy; b.y = y; if (S.ad === 'masa') sek(b, S, .62, .5); else sek(b, S, S.e * Z.e, S.mu * Z.mu); return { t: 'sek', x, z, masa: false, hiz }; }
  }
  if (Math.abs(b.x) > S.duvarX) { b.x = Math.sign(b.x) * S.duvarX; b.vx *= -.25; b.vz *= .5; return ol || { t: 'duvar' }; } if (Math.abs(b.z) > S.duvarZ) { b.z = Math.sign(b.z) * S.duvarZ; b.vz *= -.22; b.vx *= .5; return ol || { t: 'duvar' }; } return ol;
}
/** Yöne göre falso ekseni: ust + ileri dönüş (top düşer, hızlı seker), ust - geri dönüş; yan + sola kıvrılır (vurana göre) */
export function falso(b, dx, dz, ust, yan) { const u = Math.hypot(dx, dz) || 1; b.wx = ust * dz / u; b.wz = -ust * dx / u; b.wy = yan; }
const bos = (S, v0, T) => { // çarpışmasız uçuş: hedefi tutturmak için
  const b = v0, n = Math.max(1, Math.round(T / ADIM)); let ag = 9, vyS = 0; for (let i = 0; i < n; i++) { const z0 = b.z, y0 = b.y, x0 = b.x, h = ADIM, v = Math.sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz), k = -S.k * v, m = S.m, ax = k * b.vx + m * (b.wy * b.vz - b.wz * b.vy), ay = k * b.vy + m * (b.wz * b.vx - b.wx * b.vz) - G, az = k * b.vz + m * (b.wx * b.vy - b.wy * b.vx); b.x += (b.vx + ax * h * .5) * h; b.y += (b.vy + ay * h * .5) * h; b.z += (b.vz + az * h * .5) * h; b.vx += ax * h; b.vy += ay * h; b.vz += az * h; if (z0 * b.z <= 0 && z0 !== b.z) { const t = z0 / (z0 - b.z); ag = kar(y0, b.y, t) - S.agY(kar(x0, b.x, t)) - S.r; } vyS = b.vy; } return { ag, vyS };
};
/** Topu p'den h noktasına düşüren vuruşu bulur. hiz: istenen ortalama hız; file üstünden pay kadar geçene dek yavaşlatılır.
 *  Dönen: { b: top, T: uçuş süresi, ag: fileden payı } */
export function nisanla(S, p, h, { hiz = 20, ust = 0, yan = 0, pay = .2, enaz = .12 } = {}) {
  const dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz); let T = Math.max(enaz, d / hiz), son = null;
  for (let j = 0; j < 26; j++) {
    let vx = dx / T, vy = (S.r - p.y) / T + G * T / 2, vz = dz / T, s = null;
    for (let i = 0; i < 6; i++) { const b = top(p.x, p.y, p.z, vx, vy, vz); falso(b, dx, dz, ust, yan); s = bos(S, b, T); vx += (h.x - b.x) / T; vy += (S.r - b.y) / T; vz += (h.z - b.z) / T; }
    const b = top(p.x, p.y, p.z, vx, vy, vz); falso(b, dx, dz, ust, yan); son = { b, T, ag: s.ag }; if (s.ag >= pay && s.vyS < 0) break; T *= 1.055;
  } return son;
}
/** Masa tenisi servisi: önce kendi yarına, sonra karşıya. hizli 0..1 */
export function servisMasa(S, p, h, { hizli = .5, ust = 0, yan = 0 } = {}, Z = S0) {
  let en = null; for (let j = 0; j < 12; j++) {
    const vy = -(.35 + j * .24) * (1 + hizli * .5); let vx = (h.x - p.x) / .55, vz = (h.z - p.z) / .55, q = null;
    for (let i = 0; i < 9; i++) { const b = top(p.x, p.y, p.z, vx, vy, vz); falso(b, h.x - p.x, h.z - p.z, ust, yan); q = { n: 0, ag: 9 }; for (let t = 0; t < 420; t++) { const z0 = b.z, y0 = b.y, x0 = b.x; if (z0 * (b.z + b.vz * ADIM) < 0) q.ag = b.y - S.agY(0) - S.r; const y = S.agY; const ol = adim(b, { ...S, agW: 0 }, Z); if (ol?.t === 'sek') { q.n++; if (q.n === 1) { q.x1 = ol.x; q.z1 = ol.z; if (!ol.masa) break; } else { q.x = ol.x; q.z = ol.z; q.t = t * ADIM; break; } } } if (q.n < 2) { vz *= 1.18; continue; } const kz = (h.z - p.z) / ((q.z - p.z) || 1e-3); vz *= kis(kz, .6, 1.6); vx += (h.x - q.x) / Math.max(.3, q.t); }
    if (!q || q.n < 2 || Math.abs(q.z - h.z) > .12 || q.ag < .012 || Math.abs(q.z1) < .12 || Math.abs(q.z1) > S.L - .02 || q.z1 * p.z < 0) continue; const puan = Math.abs(q.ag - kar(.14, .035, hizli)); if (!en || puan < en.puan) { const b = top(p.x, p.y, p.z, vx, vy, vz); falso(b, h.x - p.x, h.z - p.z, ust, yan); en = { b, puan, ag: q.ag, T: q.t }; }
  } return en;
}
/** Topun önündeki yolunu tarar. f(b, t, sekme sayısı, olay) true dönerse durur */
export function yolla(b0, S, Z, sn, f) { const b = kop(b0); let n = 0; const N = Math.round(sn / ADIM); for (let i = 1; i <= N; i++) { const ol = adim(b, S, Z); if (ol?.t === 'sek') n++; if (f(b, i * ADIM, n, ol)) return b; } return b; }
/** İlk sekme noktası (file çarpması dahil) */
export function dusus(b0, S, Z) { let q = null; yolla(b0, S, Z, 4, (b, t, n, ol) => { if (ol?.t === 'ag' && !ol.ust) { q = { ag: true, t, x: b.x, z: b.z }; return true; } if (n) { q = { x: ol.x, z: ol.z, t, masa: ol.masa }; return true; } return false; }); return q; }
/** Nokta oyuncu tr'nin yarısında ve çizgilerin içinde mi? kutu: tenis servisi için -1 | 1 (x işareti) */
export function icerde(S, tr, x, z, kutu = 0) { const g = tr ? -1 : 1, r = S.r * .8; if (z * g < -r * (S.ad === 'masa' ? 0 : 1)) return false; if (kutu) return Math.abs(z) <= S.servis + r && x * kutu >= -r && Math.abs(x) <= S.W + r; return Math.abs(z) <= S.L + r && Math.abs(x) <= S.W + r; }
