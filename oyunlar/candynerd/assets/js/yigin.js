// Şeker yığını: açılışta ekranın en altına düşer, sayfa kaydıkça düşmeye devam eder, en sonda tabağın üstünde kalır.
// Tutulup fırlatılır, dokununca patlar. Kartların arkasında durur, hiçbir yazıyı örtmez.
import { resim } from './sahne.js?v=24';
import { SEKERLER, RENKLER } from './sekerler.js?v=24';
import { azHareket } from './parca.js?v=24';
import { cal } from './ses.js?v=24';
import { tatlilar } from './dukkan.js?v=24';
const EK = ['biskuvi2', 'yumurta', 'karamel', 'dahi', 'ari', 'kazan'];
export function yigin(kutu) {
  const t = document.createElement('canvas'), x = t.getContext('2d'); t.className = 'yigin'; t.setAttribute('aria-hidden', 'true'); kutu.prepend(t);
  let W = 0, H = 0, Z = 0, o = 1, top = [], im = {}, tatli = null, acik = true, tut = null, uyku = 0, say = 0, son = 0, r0 = 30, parca = [], sy = scrollY; const sakin = azHareket(), tabak = kutu.querySelector('.tabak'), alt = document.querySelector('.tente nav');
  // Zemin: ekranın altı; telefonda alt menünün üstü; sayfa sonunda tabağın üstü
  const zemin = () => { const m = alt && getComputedStyle(alt).position === 'fixed' ? alt.getBoundingClientRect().top : H; return sakin || !tabak ? m : Math.min(m, tabak.getBoundingClientRect().top + 8); };
  const yeni = (y = -r0 - Math.random() * H) => { const ad = Math.random() < .86 ? SEKERLER[Math.floor(Math.random() * 6)] : EK[Math.floor(Math.random() * EK.length)], r = r0 * (.86 + Math.random() * .34); return { x: r + Math.random() * (W - r * 2), y, vx: Math.random() * 60 - 30, vy: 0, r, a: Math.random() * 7, w: Math.random() * 2 - 1, g: 1150 + Math.random() * 700, ad, t: Math.random() < .15 ? Math.floor(Math.random() * 3) : -1 }; };
  async function boyut() {
    const eW = W; if (!t.clientWidth) return; W = t.clientWidth; H = t.clientHeight; Z = zemin(); o = Math.min(devicePixelRatio || 1, 2); t.width = W * o; t.height = H * o; r0 = W < 600 ? 21 : 33; const n = Math.round(Math.min(W < 600 ? 44 : 84, W * Math.min(H, 900) * .3 / (Math.PI * r0 * r0) * .8));
    if (Math.abs(eW - W) > 40) { top = Array.from({ length: n }, () => yeni()); im = {}; await Promise.all([...SEKERLER, ...EK].map(async a => { im[a] = await resim(a + '!', Math.round(r0 * 2.5 * o)); })); if (sakin) for (let i = 0; i < 500; i++) adim(1 / 60); } uyku = 0; don(); sus();
  }
  // Seçili dükkânın üç tatlısı yığına karışır (yaklaşık yedide biri); tema değişince yenisi gelir
  async function sus() { const g = await tatlilar(Math.round(r0 * 2.4 * o)); if (g !== tatli) { tatli = g; uyku = 0; don(); } }
  function adim(dt) {
    for (const p of top) { p.vy = Math.min(1900, p.vy + p.g * dt); p.vx *= .999; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; p.w *= .99; }
    if (tut) { const p = tut.p; p.vx = (tut.x - p.x) * 14; p.vy = (tut.y - p.y) * 14; }
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) {
        const a = top[i], b = top[j], dx = b.x - a.x, dy = b.y - a.y, R = (a.r + b.r) * .9; if (Math.abs(dx) > R || Math.abs(dy) > R) continue; const u = Math.hypot(dx, dy) || .01; if (u >= R) continue; const nx = dx / u, ny = dy / u, e = (R - u) * .5; const am = tut?.p === a ? 0 : tut?.p === b ? 2 : 1, bm = 2 - am;
        a.x -= nx * e * am; a.y -= ny * e * am; b.x += nx * e * bm; b.y += ny * e * bm; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const q = -v * .58; a.vx -= nx * q * am; a.vy -= ny * q * am; b.vx += nx * q * bm; b.vy += ny * q * bm; const te = (b.vx - a.vx) * -ny + (b.vy - a.vy) * nx; a.vx += -ny * te * .04; a.vy += nx * te * .04; b.vx -= -ny * te * .04; b.vy -= nx * te * .04; a.w += te / a.r * .03; b.w += te / b.r * .03; if (v < -340 && !sakin) cal('carp', Math.min(.16, -v / 7000)); }
      }
      for (const p of top) { const r = p.r * .9; if (p.y > Z - r) { p.y = Z - r; if (p.vy > 0) p.vy *= -.25; p.vx *= .97; p.w += (p.vx / p.r - p.w) * .2; } if (p.x < r) { p.x = r; p.vx = Math.abs(p.vx) * .5; } if (p.x > W - r) { p.x = W - r; p.vx = -Math.abs(p.vx) * .5; } }
    }
  }
  function kare(z) {
    if (!acik) return; const dt = Math.min(.033, (z - son) / 1000 || .016); son = z; adim(dt / 2); adim(dt / 2); let hiz = 0; for (const p of top) hiz = Math.max(hiz, Math.abs(p.vx) + Math.abs(p.vy)); uyku = hiz < 26 && !tut && !parca.length ? uyku + 1 : 0;
    // Üst üste duran şekerler hiç durulmadan titrer: yarım saniyede yerinden oynayan yoksa yığın uyur (telefonu ısıtmasın)
    if (tut || parca.length) say = 0; else if (++say % 30 === 0) { let u = 0; for (const p of top) { u = Math.max(u, Math.abs(p.x - (p.ox ?? 1e4)) + Math.abs(p.y - (p.oy ?? 1e4))); p.ox = p.x; p.oy = p.y; } if (u < (say > 300 ? 4 : 1.5)) uyku = 50; }
    x.setTransform(o, 0, 0, o, 0, 0); x.clearRect(0, 0, W, H); for (const p of top) { const g = im[p.ad]; if (!g || p.y < -60) continue; x.save(); x.translate(p.x, p.y); x.rotate(p.a); if (tatli && p.t >= 0) x.drawImage(tatli, p.t * tatli.height, 0, tatli.height, tatli.height, -p.r * 1.2, -p.r * 1.2, p.r * 2.4, p.r * 2.4); else x.drawImage(g, -p.r * 1.16, -p.r * 1.16, p.r * 2.32, p.r * 2.32); x.restore(); }
    parca = parca.filter(p => (p.t += dt) < .6); for (const p of parca) { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = 1 - p.t / .6; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); } x.globalAlpha = 1;
    if (uyku < 50) requestAnimationFrame(kare); else don.calis = false;
  }
  function don() { if (!don.calis && acik) { don.calis = true; say = 0; son = performance.now(); requestAnimationFrame(kare); } }
  // Aşağı kaydırınca şekerler sayfayla birlikte yukarıda kalır ve yeni zemine düşer; yukarı kaydırınca zeminle gelir.
  const kay = () => { const f = scrollY - sy; sy = scrollY; Z = zemin(); if (f > 0 && !sakin && top.length) { const k = Math.min(f, Math.max(0, Math.min(...top.map(p => p.y)) + H * .6)); for (const p of top) if (p !== tut?.p) { p.y -= k; p.vx += (Math.random() - .5) * Math.min(k, 60) * 1.6; p.w += (Math.random() - .5) * .6; } } uyku = 0; don(); };
  const KAPALI = 'a, button, .kutu, .tarif, .harita-k, .tabak';
  const bul = e => { const b = t.getBoundingClientRect(), a = e.clientX - b.left, c = e.clientY - b.top; return [top.findLast(p => Math.hypot(p.x - a, p.y - c) < p.r * 1.15), a, c]; };
  kutu.addEventListener('pointerdown', e => { if (e.target.closest(KAPALI)) return; const [p, a, c] = bul(e); if (!p) return; if (e.pointerType === 'mouse') e.preventDefault(); tut = { p, x: a, y: c, bx: a, by: c, z: performance.now() }; uyku = 0; don(); });
  const oynat = e => { if (tut) { const [, a, c] = bul(e); tut.x = a; tut.y = c; uyku = 0; don(); } else if (e.pointerType === 'mouse') { const [p] = bul(e); kutu.style.cursor = p && !e.target.closest(KAPALI) ? 'grab' : ''; } };
  const birak = e => { if (!tut) return; const { p, bx, by, z } = tut; tut = null; if (e.type === 'pointerup' && performance.now() - z < 260 && Math.hypot(e.clientX - t.getBoundingClientRect().left - bx, e.clientY - t.getBoundingClientRect().top - by) < 8) { const r = RENKLER[p.ad] || ['#ffcf3d', '#fff', '#e8700a']; for (let i = 0; i < 14; i++) { const a = Math.random() * 7, h = 120 + Math.random() * 260; parca.push({ x: p.x, y: p.y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 120, r: 2 + Math.random() * 5, c: r[i % 3], t: 0 }); } cal('patla', 1 + Math.floor(Math.random() * 5)); Object.assign(p, yeni(-60)); } uyku = 0; don(); };
  addEventListener('pointermove', oynat); addEventListener('pointerup', birak); addEventListener('pointercancel', birak);
  addEventListener('scroll', kay, { passive: true }); document.addEventListener('wn:themechange', sus); const ro = new ResizeObserver(boyut); ro.observe(t);
  return () => { acik = false; ro.disconnect(); document.removeEventListener('wn:themechange', sus); removeEventListener('scroll', kay); removeEventListener('pointermove', oynat); removeEventListener('pointerup', birak); removeEventListener('pointercancel', birak); };
}
