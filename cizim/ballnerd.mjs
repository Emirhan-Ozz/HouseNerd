// BallNerd: bilardo masasını duvara asmış bir kıraathane. Açılış vuruşu betikte gerçekten hesaplanır: toplar çarpışır, dağılır, ikinci vuruşta 8 cebe girer. Renkler oyunun kendi takımı ve ıstakalarıdır (oyunlar/ballnerd/assets/js/mekan.js). Önek: bn-
import { save, rng, many, n, rect, circ, ell, path, line, text, g, at, star, lin, rad, clip, glow, shadow, dark, lite, slab } from './lib.mjs';
import { nerdy, nerdyDefs } from './nerdy.mjs';
import { isikDefs, isikCss, derin, gok, sehir, huzme, iz, los, lamba, kose, yansima, damar, piril } from './isik.mjs';
import { TAKIM, ISTAKA } from '../oyunlar/ballnerd/assets/js/mekan.js';

const r = rng(88), MUR = '#11141c', FIL = '#fbf4e2', TEB = '#2f7fd6', SARI = '#f6b40e', KIR = '#e23b2e', AHSAP = '#8a3b16', CUHA = '#128a4c', PIRINC = '#e0a63c', RENK = TAKIM.klasik.renk;
const boya = s => s.replaceAll('wn-', 'bn-').replaceAll('#5fae58', '#2f7fd6').replaceAll('#93cf7b', '#7fbdf5').replaceAll('#41713f', '#8a4b1c').replaceAll('#33502f', '#16335c');

/** Bilardo topu; no 0 beyazdır. yuz: dönen yüzün öznitelikleri, parıltı ve gölge yerinde kalır */
const top = (no, x, y, R, x2 = '', yuz = '') => {
  const c = no ? RENK[no < 9 ? no - 1 : no - 9] : FIL, q = R * .84, w = R * .54;
  return `<g transform="translate(${n(x)} ${n(y)})" ${x2}><g ${yuz}>${circ(0, 0, R, no > 8 ? FIL : c)}${no > 8 ? path(`M${n(-q)} ${n(-w)}A${R} ${R} 0 0 1 ${n(q)} ${n(-w)}Q${n(R * 1.02)} 0 ${n(q)} ${n(w)}A${R} ${R} 0 0 1 ${n(-q)} ${n(w)}Q${n(-R * 1.02)} 0 ${n(-q)} ${n(-w)}Z`, c) : ''}${no ? circ(R * .04, 0, R * .5, FIL) + `<text class="bn-no" x="${n(R * .04)}" y="${n(R * .25)}" font-size="${n(R * .7)}">${no}</text>` : circ(R * .3, R * .36, R * .1, KIR)}</g><use href="#bn-kure" transform="scale(${n(R) / 100})"/></g>`;
};
/** Istaka: ucu (0,0)'da, sapı aşağı doğru, u boyunda */
const ista = (ad, u, k = 1) => { const c = ISTAKA[ad], w = 5.5 * k; return path(`M${n(-w * .55)} 0H${n(w * .55)}L${n(w)} ${n(u * .6)}H${n(-w)}Z`, c.sap) + (c.cizgili ? many(6, i => rect(-w * .9, u * .06 + i * u * .09, w * 1.8, u * .04, 0, c.sus)) : '') + rect(-w * .6, 0, w * 1.2, 9 * k, 2, '#fff') + rect(-w * .6, -5 * k, w * 1.2, 7 * k, 2.5, TEB) + path(`M${n(-w)} ${n(u * .6)}H${n(w)}L${n(w * 1.45)} ${n(u)}H${n(-w * 1.45)}Z`, c.orta) + path(`M${n(-w * 1.2)} ${n(u * .78)}H${n(w * 1.2)}L${n(w * 1.3)} ${n(u * .86)}H${n(-w * 1.3)}Z`, c.sus) + rect(-w * 1.5, u - 12 * k, w * 3, 14 * k, 4, c.son) + path(`M${n(-w * .3)} 12H0L${n(-w * .1)} ${n(u - 14)}H${n(-w * .8)}Z`, '#fff', 'opacity=".28"'); };

// ---------- Nerdy: melon şapka, yelek, ıstaka ----------
const MELON = path('M24 40Q80 26 136 40Q138 48 130 48Q80 36 30 48Q22 48 24 40Z', '#0d0e13') + path('M46 40C44 12 58 3 80 3C102 3 116 12 114 40Q80 32 46 40Z', '#1b1d25') + path('M98 7C110 13 115 24 114 40L104 37.5C105 24 104 14 98 7Z', '#0d0e13') + path('M46 40Q45.5 34 46 30Q80 22 114 30Q114.5 34 114 40Q80 32 46 40Z', KIR) + line('M56 24C57 15 62 10 70 9', '#fff', 3.4, 'opacity=".35"') + path('M24 40Q80 26 136 40Q137 43 135 45Q80 30 25 45Q23 43 24 40Z', '#2a2d38');
const YELEK = path('M37 107Q80 116 123 107Q124 122 112 122Q80 128 48 122Q36 122 37 107Z', '#1d2333') + path('M65 111Q80 114 95 111L80 128Z', '#fffaf0') + line('M65 111L80 128L95 111', '#3a4560', 1.6);
export const KISI = boya(nerdy(MELON)).replace('<g class="bn-nefes">', m => m + at(20, 146, at(0, -152, ista('akca', 152, .62)), { r: -5 })).replace('<path d="M80 117C73 108', m => YELEK + m);
if (KISI.length < boya(nerdy(MELON)).length + 700) throw new Error('yelek ya da ıstaka yerine oturmadı');

export const kisiDefs = boya(nerdyDefs);

// ---------- vuruş: iki atışlık bir açılış, betikte benzetilir ----------
const TX = 420, TY = 142, TW = 760, TH = 380, B = 20, SURE = 16, V1 = 2.2, V2 = 6.8, TOPLA = 12.9;
const cepler = [[TX, TY], [TX + TW / 2, TY - 8], [TX + TW, TY], [TX, TY + TH], [TX + TW / 2, TY + TH + 8], [TX + TW, TY + TH]];
/** yerler: [no, x, y]; ilk top açı yönünde hızla gider. Her topun olayları: [an, x, y, giden hız, çıkan hız] */
function benzet(yerler, aci, hiz, suru) {
  const dt = 1 / 1500, T = yerler.map(([no, x, y]) => ({ no, x, y, vx: 0, vy: 0, ol: [], cep: -1 })), yaz = (b, t, ox, oy) => b.ol.push([t, b.x, b.y, Math.hypot(ox, oy), Math.hypot(b.vx, b.vy)]);
  T[0].vx = Math.cos(aci) * hiz; T[0].vy = Math.sin(aci) * hiz; yaz(T[0], 0, 0, 0);
  for (let k = 1, canli = 1; canli && k < 12000; k++) {
    const t = k * dt; canli = 0;
    for (const b of T) { const v = Math.hypot(b.vx, b.vy); if (!v) continue; canli = 1; const q = Math.max(0, v - suru * dt) / v, ox = b.vx, oy = b.vy; b.vx *= q; b.vy *= q; b.x += b.vx * dt; b.y += b.vy * dt; if (!q) yaz(b, t, ox, oy); }
    for (let i = 0; i < T.length; i++) {
      const b = T[i]; if (b.cep >= 0) continue;
      if (b.vx || b.vy) {
        const ox = b.vx, oy = b.vy, ca = cepler.findIndex(c => Math.hypot(b.x - c[0], b.y - c[1]) < 25), kx = Math.min(b.x - TX, TX + TW - b.x), ky = Math.min(b.y - TY, TY + TH - b.y); let c = 0;
        if (ca >= 0) { b.cep = ca; b.ol.push([t, b.x, b.y, Math.hypot(ox, oy), 0]); b.vx = b.vy = 0; continue; }
        if (!(kx < 38 && ky < 38)) { if (kx < B && (b.x < 800 ? b.vx < 0 : b.vx > 0)) { b.vx *= -.78; c = 1; } if (ky < B && Math.abs(b.x - 800) > 22 && (b.y < 300 ? b.vy < 0 : b.vy > 0)) { b.vy *= -.78; c = 1; } }
        if (c) yaz(b, t, ox, oy);
      }
      for (let j = i + 1; j < T.length; j++) {
        const d = T[j]; if (d.cep >= 0 || !(b.vx || b.vy || d.vx || d.vy)) continue;
        const ex = d.x - b.x, ey = d.y - b.y, m = ex * ex + ey * ey; if (m >= 4 * B * B) continue;
        const u = Math.sqrt(m), nx = ex / u, ny = ey / u, p = ((b.vx - d.vx) * nx + (b.vy - d.vy) * ny) * .985; if (p <= 0) continue;
        const e = [b.vx, b.vy, d.vx, d.vy]; b.vx -= p * nx; b.vy -= p * ny; d.vx += p * nx; d.vy += p * ny; yaz(b, t, e[0], e[1]); yaz(d, t, e[2], e[3]);
      }
    }
  }
  return T;
}
const DIZI = [[1], [11, 2], [3, 8, 10], [14, 5, 13, 4], [6, 12, 7, 9, 15]], BEYAZ = [569, 399], A1 = -.2021, A2 = -.4436;
const ILK = [[0, ...BEYAZ], ...DIZI.flatMap((s, i) => s.map((no, j) => [no, 950 + i * (B * 1.732 + 1), TY + TH / 2 + (j - i / 2) * (B * 2 + 1.2)]))];
const at1 = benzet(ILK, A1, 4303, 340), at2 = benzet(at1.map(b => [b.no, b.x, b.y]), A2, 760, 320), sekiz = at2.find(b => b.no === 8);
if (at1.some(b => b.cep >= 0) || sekiz.cep !== 2 || at2.some(b => b.no !== 8 && b.cep >= 0)) throw new Error('vuruş tutmadı: 8 sağ üst cebe girmeli, başkası girmemeli');
const CEP8 = cepler[2], T8 = V2 + sekiz.ol.at(-1)[0], yz = t => +(t / SURE * 100).toFixed(2) + '%';
/** Anahtar kareler: [an (sn), bildirim] listesi */
const kare = (ad, l) => `@keyframes bn-${ad}{${l.map(([t, s]) => `${yz(t)}{${s}}`).join('')}}`;
const git = (x, y, e = '') => `transform:translate(${n(x)}px,${n(y)}px)${e}`, hizla = e => `;animation-timing-function:cubic-bezier(${e})`;
/** Bir topun yolu: olaylar arası yavaşlayan düz çizgi, eğrisi tam tutar. Çok yakın olaylar birleşir */
const yol = (no, i) => {
  const [, x0, y0] = ILK[i], dug = [[0, x0, y0, 0, 0]];
  for (const [bas, T] of [[V1, at1], [V2, at2]]) for (const [t, x, y, gv, cv] of T[i].ol) { const s = dug.at(-1), a = [bas + t, x, y, gv, cv]; if (a[0] - s[0] < .06 && Math.hypot(x - s[1], y - s[2]) < 7) dug[dug.length - 1] = [...a.slice(0, 3), s[3], cv]; else { if (!s[4] && a[0] - s[0] > .06) dug.push([a[0], s[1], s[2], 0, 0]); if (Math.hypot(x - dug.at(-1)[1], y - dug.at(-1)[2]) > .8 || dug.length < 2) dug.push(a); else dug[dug.length - 1] = a; } }
  if (dug.length < 2) return null;
  const S = dug.at(-1), sira = no ? DIZI.findIndex(s => s.includes(no)) * .09 + .15 : 0, l = dug.map((a, k) => { const b = dug[k + 1]; let e = ''; if (b) { const u = Math.hypot(b[1] - a[1], b[2] - a[2]), c = u < 1 ? 1 : Math.min(2, Math.max(1, a[4] * (b[0] - a[0]) / u)); if (c > 1.03) e = hizla(`.33,${n2(c / 3)},.67,${n2((c + 1) / 3)}`); } return [a[0], git(a[1] - x0, a[2] - y0, e)]; });
  if (no === 8) l.push([T8 + .1, git(CEP8[0] - x0 + 3, CEP8[1] - y0 + 2)]);
  const B0 = TOPLA + sira, sonY = no === 8 ? [CEP8[0] - x0, CEP8[1] - y0] : [S[1] - x0, S[2] - y0];
  l.push([B0, git(...sonY, hizla('.5,0,.2,1'))], [B0 + 1, git(0, 0)], [SURE, git(0, 0)]);
  return { kf: l, uzun: dug.reduce((a, b, k) => k ? a + Math.hypot(b[1] - dug[k - 1][1], b[2] - dug[k - 1][2]) : 0, 0), dur: S[0], B0 };
};
const n2 = v => +v.toFixed(2);
const yollar = ILK.map(([no], i) => yol(no, i)), donen = ILK.map(([no], i) => [no, yollar[i]?.uzun || 0]).filter(a => a[0]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(a => a[0]);
for (const [i, b] of at2.entries()) if (b.cep < 0 && (b.x < TX + B - 3 || b.x > TX + TW - B + 3 || b.y < TY + B - 3 || b.y > TY + TH - B + 3)) throw new Error('top çuhadan çıktı: ' + ILK[i][0]);

const defs = kisiDefs + isikDefs('bn')
  + lin('bn-duvar', [[0, '#7d4414'], [.3, '#bd7a25'], [.64, '#dfa243'], [1, '#a9691f']]) + lin('bn-lam', [[0, '#2f7a57'], [1, '#123527']]) + lin('bn-zemin', [[0, '#cdb583'], [.4, '#e9d8ad'], [1, '#c9b27f']]) + lin('bn-kare', [[0, '#0f2f23'], [.5, '#1f5440'], [1, '#133a2b']])
  + rad('bn-cuha', [[0, '#2fc574'], [.55, '#169453'], [1, '#07492a']], .5, .46, .68) + rad('bn-havuz', [[0, '#d9ffc9', .34], [.5, '#a5f0b0', .13], [1, '#a5f0b0', 0]])
  + lin('bn-ahsap', [[0, '#c46a30'], [.5, AHSAP], [1, '#4d1c08']]) + lin('bn-ahsapH', [[0, '#4d1c08'], [.25, '#a9521f'], [.6, AHSAP], [1, '#3a1406']], 'h') + lin('bn-cila', [[0, '#ffd9a8', .6], [1, '#ffd9a8', 0]])
  + lin('bn-pirinc', [[0, '#fff0b4'], [.35, PIRINC], [.7, '#8c5a17'], [1, '#e9bd5a']], 'd') + rad('bn-delik', [[0, '#000'], [.7, '#07070b'], [1, '#2b1a12']], .5, .6, .55)
  + rad('bn-kg', [[0, '#fff', .42], [.34, '#fff', .06], [.6, '#000', .04], [.86, '#00040c', .36], [1, '#00040c', .6]], .4, .32, .7) + lin('bn-kalt', [[.6, '#8affc0', 0], [1, '#8affc0', .5]])
  + `<g id="bn-kure"><circle r="100" fill="url(#bn-kg)"/><path d="M-78 44A90 90 0 0 0 78 44A98 98 0 0 1 -78 44Z" fill="url(#bn-kalt)"/><ellipse cx="-34" cy="-52" rx="28" ry="15" fill="#fff" opacity=".9" transform="rotate(-32 -34 -52)"/><circle cx="2" cy="-70" r="7" fill="#fff" opacity=".75"/></g>`
  + rad('bn-isik', [[0, '#fff0bd', .8], [.45, '#ffdf94', .3], [1, '#ffdf94', 0]]) + lin('bn-koni', [[0, '#fff3c4', .52], [.5, '#ffe9a8', .15], [1, '#ffe9a8', 0]]) + lin('bn-abajur', [[0, '#2fa06b'], [.6, '#137046'], [1, '#07402a']])
  + rad('bn-kenar', [[.5, '#1c0a04', 0], [1, '#1c0a04', .62]], .5, .48, .74) + lin('bn-tahta', [[0, '#234238'], [1, '#132a24']]) + rad('bn-neon', [[0, '#6fe3ff', .9], [1, '#2f7fd6', 0]]) + rad('bn-pembe', [[0, '#ff5d86', .75], [.5, '#ff3d74', .24], [1, '#ff3d74', 0]]) + rad('bn-tur', [[0, '#ffb04a', .8], [.5, '#ff7a2a', .26], [1, '#ff7a2a', 0]])
  + lin('bn-hali', [[0, '#a81d22'], [1, '#e0403a']]) + rad('bn-onk', [[0, '#8f2f3e'], [.5, '#4a1220'], [1, '#14060c']], .36, .2, .7) + rad('bn-parla', [[0, '#ffd9dd', .5], [1, '#ffd9dd', 0]])
  + `<pattern id="bn-kagit" width="92" height="150" patternUnits="userSpaceOnUse"><path d="M46 8L60 37L46 66L32 37ZM0 83L14 112L0 141M92 83L78 112L92 141M0 83L14 112L0 141" fill="none" stroke="#ffe9b0" stroke-width="2.6"/><path d="M46 26L52 37L46 48L40 37ZM0 101L6 112L0 123M92 101L86 112L92 123" fill="#ffe9b0"/></pattern>`
  + `<pattern id="bn-lata" width="40" height="160" patternUnits="userSpaceOnUse" y="664"><path d="M0 0H3V160H0Z" fill="#0b241a" opacity=".6"/><path d="M3 0H6V160H3Z" fill="#8fd9b0" opacity=".35"/></pattern>`
  + `<pattern id="bn-kece" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 2h2M5 6h2M3 8h1M7 1h1" stroke="#eafff0" stroke-width="1" opacity=".16"/></pattern>`
  + clip('bn-cam', '<path d="M60 462V190Q60 112 114 112Q168 112 168 190V462Z"/>') + clip('bn-plak', '<path d="M-48 -122V-206Q-48 -272 0 -272Q48 -272 48 -206V-122Z"/>');

const y1 = [Math.cos(A1), Math.sin(A1)], y2 = [Math.cos(A2), Math.sin(A2)], W2 = [at1[0].x, at1[0].y], S2 = at1.find(b => b.no === 8), VUR = [at1[0].ol[1][1], at1[0].ol[1][2]];
const ite = ([dx, dy], s, o = 1) => `${git(dx * s, dy * s)};opacity:${o}`;
const css = `${isikCss('bn')}
.bn-no{font-family:Rubik,'Segoe UI',system-ui,sans-serif;font-weight:800;text-anchor:middle;fill:${MUR}}
.bn-t{animation:${SURE}s linear infinite}
.bn-e{animation:${SURE}s infinite;transform-box:fill-box;transform-origin:center}
.bn-nefes{animation:bn-nefes 3s ease-in-out infinite;transform-origin:80px 146px}
.bn-kol{animation:bn-selam 3.8s ease-in-out infinite}
.bn-kapak{animation:bn-kirp 5s infinite}
.bn-alk{transform-box:fill-box;transform-origin:50% 100%}
.bn-sal{animation:bn-sal 5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
.bn-goz{animation:bn-goz 4.4s ease-in-out infinite}
.bn-buhar{animation:bn-buhar 4s ease-in-out infinite}
.bn-plak{animation:bn-plak 2.6s linear infinite}
.bn-nota{animation:bn-nota 6s linear infinite}
.bn-titre{animation:bn-titre 7s linear infinite}
.zil .bn-kol{animation:bn-cal .42s ease-in-out infinite}
.zil .bn-nefes,.zil .bn-alk{animation:bn-zipla .5s ease-in-out infinite}
@keyframes bn-nefes{50%{transform:scale(1.015,.985)}}
@keyframes bn-selam{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(16deg)}80%{transform:rotate(-12deg)}}
@keyframes bn-cal{50%{transform:rotate(-28deg)}}
@keyframes bn-zipla{50%{transform:translateY(-14px) scale(.98,1.03)}}
@keyframes bn-kirp{0%,94%,100%{transform:translateY(0)}97%{transform:translateY(34px)}}
@keyframes bn-sal{from{transform:rotate(-.5deg)}to{transform:rotate(.5deg)}}
@keyframes bn-goz{0%,90%,100%{opacity:1}94%{opacity:0}}
@keyframes bn-buhar{0%{transform:translateY(8px);opacity:0}40%{opacity:.7}100%{transform:translateY(-30px);opacity:0}}
@keyframes bn-plak{to{transform:rotate(360deg)}}
@keyframes bn-nota{0%{transform:translate(0,0) rotate(-8deg) scale(.5);opacity:0}12%{opacity:1}55%{transform:translate(18px,-66px) rotate(12deg)}85%{opacity:.8}100%{transform:translate(-8px,-138px) rotate(-10deg);opacity:0}}
@keyframes bn-titre{0%,61%,64%,67%,100%{opacity:1}62%,65.5%{opacity:.35}}
${yollar.map((y, i) => y ? kare('b' + ILK[i][0], y.kf) : '').join('')}
${donen.map((no, k) => { const y = yollar[ILK.findIndex(a => a[0] === no)], a = n(y.uzun / B * 57.3 * .3 * (k % 2 ? -1 : 1)); return kare('d' + no, [[0, 'transform:rotate(0)'], [V1 + .08, 'transform:rotate(0)' + hizla('.1,.6,.3,1')], [y.dur, `transform:rotate(${a}deg)`], [y.B0, `transform:rotate(${a}deg)${hizla('.5,0,.2,1')}`], [y.B0 + 1, 'transform:rotate(0)'], [SURE, 'transform:rotate(0)']]); }).join('')}
${kare('sekizb', [[0, 'transform:scale(1);opacity:1'], [T8, 'transform:scale(1);opacity:1'], [T8 + .16, 'transform:scale(.5);opacity:0'], [TOPLA + .2, 'transform:scale(.4);opacity:0'], [TOPLA + .42, 'transform:scale(1.15);opacity:1'], [TOPLA + .6, 'transform:scale(1);opacity:1'], [SURE, 'transform:scale(1);opacity:1']])}
${kare('i1', [[0, ite(y1, 0)], [.7, ite(y1, 0)], [1.05, ite(y1, -26)], [1.35, ite(y1, 4)], [1.95, ite(y1, -62) + hizla('.6,0,1,.6')], [V1, ite(y1, 14)], [V1 + .3, ite(y1, 24)], [V1 + .7, ite(y1, -16, 0)], [14.7, ite(y1, -40, 0)], [15.4, ite(y1, 0)], [SURE, ite(y1, 0)]])}
${kare('i2', [[0, ite(y2, -40, 0)], [5.2, ite(y2, -40, 0)], [5.6, ite(y2, 0)], [5.95, ite(y2, -22)], [6.2, ite(y2, 3)], [6.62, ite(y2, -48) + hizla('.6,0,1,.6')], [V2, ite(y2, 14)], [V2 + .35, ite(y2, 20)], [V2 + .8, ite(y2, -20, 0)], [SURE, ite(y2, -40, 0)]])}
${kare('n1', [[0, 'opacity:0'], [.5, 'opacity:0'], [1, 'opacity:.8'], [V1 - .1, 'opacity:.8'], [V1 + .1, 'opacity:0'], [SURE, 'opacity:0']])}
${kare('n2', [[0, 'opacity:0'], [5.5, 'opacity:0'], [5.9, 'opacity:.9'], [V2 - .1, 'opacity:.9'], [V2 + .1, 'opacity:0'], [SURE, 'opacity:0']])}
${kare('pat', [[0, 'transform:scale(.2);opacity:0'], [V1 + .07, 'transform:scale(.2);opacity:0'], [V1 + .12, 'transform:scale(.9);opacity:1'], [V1 + .5, 'transform:scale(1.5);opacity:0'], [SURE, 'transform:scale(.2);opacity:0']])}
${kare('cep', [[0, 'transform:scale(.3);opacity:0'], [T8 - .02, 'transform:scale(.3);opacity:0'], [T8 + .14, 'transform:scale(1.1);opacity:1'], [T8 + .5, 'transform:scale(.9);opacity:.8'], [T8 + .8, 'transform:scale(1.05);opacity:1'], [T8 + 2.3, 'transform:scale(1);opacity:0'], [SURE, 'transform:scale(.3);opacity:0']])}
${kare('halka', [[0, 'transform:scale(.4);opacity:0'], [T8 + .02, 'transform:scale(.4);opacity:0'], [T8 + .08, 'transform:scale(.5);opacity:1'], [T8 + .85, 'transform:scale(2.5);opacity:0'], [SURE, 'transform:scale(.4);opacity:0']])}
${kare('kon', [[0, 'transform:translate(0,0);opacity:0'], [T8 + .05, 'transform:translate(0,0);opacity:0' + hizla('.1,.7,.4,1')], [T8 + .1, 'opacity:1'], [T8 + .75, 'transform:translate(var(--a),var(--b)) rotate(160deg);opacity:1' + hizla('.5,0,1,.6')], [T8 + 1.7, 'transform:translate(var(--a),calc(var(--b) + 130px)) rotate(380deg);opacity:0'], [SURE, 'transform:translate(0,0);opacity:0']])}
${kare('tak', [[0, 'transform:scale(0);opacity:0'], [T8 + .05, 'transform:scale(0);opacity:0'], [T8 + .3, 'transform:scale(1.18);opacity:1'], [T8 + .45, 'transform:scale(1);opacity:1'], [T8 + 1.9, 'transform:scale(1);opacity:1'], [T8 + 2.3, 'transform:translateY(-22px);opacity:0'], [SURE, 'transform:scale(0);opacity:0']])}
${kare('cizik', [[0, 'transform:scaleX(0);opacity:1'], [T8 + .9, 'transform:scaleX(0);opacity:1' + hizla('.5,0,.3,1')], [T8 + 1.35, 'transform:scaleX(1);opacity:1'], [14.2, 'transform:scaleX(1);opacity:1'], [14.9, 'transform:scaleX(1);opacity:0'], [SURE, 'transform:scaleX(0);opacity:0']])}
${kare('ucgen', [[0, 'transform:scale(1.3);opacity:0'], [TOPLA + 1.05, 'transform:scale(1.3);opacity:0'], [TOPLA + 1.35, 'transform:scale(1);opacity:1'], [TOPLA + 1.8, 'transform:scale(1);opacity:1'], [TOPLA + 2.2, 'transform:scale(1.3);opacity:0'], [SURE, 'transform:scale(1.3);opacity:0']])}
${kare('sevin', [[0, 'transform:translateY(0)'], [T8 + .1, 'transform:translateY(0)' + hizla('.2,.6,.4,1')], [T8 + .32, 'transform:translateY(-34px)' + hizla('.6,0,.8,.4')], [T8 + .56, 'transform:translateY(0) scale(1.04,.95)' + hizla('.2,.6,.4,1')], [T8 + .78, 'transform:translateY(-22px)' + hizla('.6,0,.8,.4')], [T8 + 1, 'transform:translateY(0)'], [SURE, 'transform:translateY(0)']])}
@media(prefers-reduced-motion:reduce){[class^=bn-]{animation:none!important}}`;
const an = (ad, ek = '') => `class="bn-e" style="animation-name:bn-${ad}${ek}"`;

/** Neon tüp: hale, renk, beyaz öz */
const neon = (d, c, w = 6) => line(d, c, w * 2.6, 'opacity=".28"') + line(d, c, w) + line(d, lite(c, .75), w * .36);
const halka = (x, y, R) => `M${n(x - R)} ${n(y)}a${R} ${R} 0 1 1 ${2 * R} 0a${R} ${R} 0 1 1 ${-2 * R} 0`;

// ---------- duvar, lambri ----------
let body = rect(0, 0, 1600, 660, 0, 'url(#bn-duvar)') + rect(0, 0, 1600, 660, 0, 'url(#bn-kagit)', 'opacity=".2"') + glow(800, 330, 640, 'bn-isik', 'opacity=".75"') + kose('bn', 838);
body += rect(0, 0, 1600, 20, 0, '#2b1006') + rect(0, 20, 1600, 7, 0, PIRINC) + rect(0, 27, 1600, 14, 0, '#000', 'opacity=".22"');
body += rect(0, 652, 1600, 190, 0, 'url(#bn-lam)') + rect(0, 664, 1600, 160, 0, 'url(#bn-lata)') + slab(-10, 636, 1620, 30, 6, AHSAP) + rect(0, 640, 1600, 5, 2, '#ffcf98', 'opacity=".5"') + rect(0, 666, 1600, 16, 0, '#04150d', 'opacity=".4"') + slab(-10, 814, 1620, 30, 4, '#5a230c');

// ---------- pencere: sokak sayfanın vaktine uyar ----------
const SOKAK = gok('bn', 60, 112, 108, 350, { gunes: [130, 226, 21], yildiz: 12, tohum: 9 }) + sehir(30, 480, 180, { tohum: 21, yuk: 164 });
body += slab(40, 92, 148, 388, 74, '#6d2d10') + g(derin(1, SOKAK) + [['M114 192L60 192Q60 150 78 128Z', '#1f9a5c'], ['M114 192L78 128Q94 112 114 112Z', SARI], ['M114 192L114 112Q134 112 150 128Z', KIR], ['M114 192L150 128Q168 150 168 192Z', TEB]].map(([d, c]) => path(d, c, 'opacity=".72"')).join('') + path('M66 440L122 200H152L96 462H66Z', '#fff', 'opacity=".13"'), 'clip-path="url(#bn-cam)"')
  + line('M114 192L78 128M114 192V112M114 192L150 128M60 192H168M114 192V462M60 326H168', '#6d2d10', 6) + line('M60 189H168M111 196V460M60 323H168', '#d98a4c', 1.6, 'opacity=".7"') + line('M60 462V190Q60 112 114 112Q168 112 168 190V462', '#38140a', 4, 'opacity=".7"') + slab(30, 474, 168, 22, 6, AHSAP);
body += slab(58, 456, 22, 19, 3, TEB) + slab(70, 438, 22, 19, 3, '#d8472f') + slab(84, 456, 22, 19, 3, '#2fa06b') + path('M138 474V446h20v28ZM142 446v-8h12v8Z', '#2b56b8') + rect(141, 450, 4, 20, 2, '#fff', 'opacity=".5"');

// ---------- skor tahtası: 8 girince Nerdy'ye bir çizik daha ----------
const cent = (x, y, k) => many(k, i => line(`M${x + i * 13} ${y}l${n(-3 + (i % 3) * 2)} 36`, '#fdf6e2', 4.6)), KX = 290;
body += g(rect(176, 108, 186, 214, 12, '#2b0f04', 'opacity=".4" transform="translate(7 12)"') + rect(176, 108, 186, 214, 12, AHSAP) + rect(178, 110, 182, 5, 3, '#ffc58c', 'opacity=".55"') + rect(190, 122, 158, 184, 5, 'url(#bn-tahta)') + path('M196 210q40 -26 74 -8t66 -14l8 30q-50 26 -84 12t-62 10Z', '#fff', 'opacity=".05"') + line('M200 164H338M266 134V296', '#fdf6e2', 2.6, 'opacity=".6"') + text(229, 155, 22, '#fdf6e2', 'Sen') + text(307, 155, 22, SARI, 'Nerdy') + cent(222, 178, 1) + text(229, 284, 48, '#fdf6e2', '?')
  + cent(KX, 178, 4) + line(`M${KX - 8} 208L${KX + 47} 184`, '#fdf6e2', 4.6) + cent(KX, 240, 4) + at(KX - 8, 270, `<g class="bn-t" style="animation-name:bn-cizik">${line('M0 0H60', SARI, 5.4)}</g>`, { r: -23.5 }) + rect(200, 306, 100, 9, 4, '#c98a4b') + rect(212, 298, 26, 9, 3, '#fff') + rect(246, 298, 20, 9, 3, TEB), 'transform="translate(43 13) scale(.88) rotate(-1.6 269 215)"');

// ---------- sağ duvar: dede portresi, ıstakalık ----------
body += rect(1254, 398, 106, 132, 10, '#2b0f04', 'opacity=".35" transform="translate(7 10)"') + rect(1254, 398, 106, 132, 10, 'url(#bn-pirinc)') + rect(1264, 408, 86, 112, 5, '#3a2413') + ell(1307, 464, 39, 52, '#d9bd88') + circ(1307, 462, 27, MUR) + ell(1297, 447, 9, 5, '#fff', 'opacity=".6" transform="rotate(-30 1297 447)"') + circ(1298, 460, 6, '#fff') + circ(1317, 460, 6, '#fff') + circ(1299, 461, 2.8, MUR) + circ(1316, 461, 2.8, MUR) + circ(1317, 460, 8.5, 'none', `stroke="${SARI}" stroke-width="2.4"`) + line('M1325 462q6 14 1 30', SARI, 1.6) + path('M1307 471q-8 -7 -18 1q-5 4 -9 1q5 11 17 7q7 -2 10 -5q3 3 10 5q12 4 17 -7q-4 3 -9 -1q-10 -8 -18 -1Z', '#f4efe4') + path('M1282 500q25 -18 50 0v20h-50Z', '#5a4326');
const adlar = ['tebesir', 'zebra', 'altin', 'neon', 'akca'];
body += rect(1386, 118, 200, 500, 12, '#2b0f04', 'opacity=".3" transform="translate(8 12)"') + rect(1386, 118, 200, 500, 12, 'url(#bn-ahsapH)') + rect(1400, 176, 172, 384, 6, '#3a1608') + damar(1404, 180, 164, 376, '#a9622f', { tohum: 12, adet: 7, a: .35 }) + rect(1390, 121, 192, 5, 2, '#ffc58c', 'opacity=".6"') + path('M1424 148H1544M1476 148a10 10 0 0 1 20 0a10 10 0 0 1 -20 0', 'url(#bn-pirinc)', `stroke="${PIRINC}" stroke-width="3"`) + slab(1390, 574, 192, 32, 7, AHSAP)
  + adlar.map((a, i) => g(rect(1419 + i * 36, 190, 12, 388, 6, '#000', 'opacity=".35"') + ell(1414 + i * 36, 584, 13, 6, '#2b0f04') + at(1414 + i * 36, 176, ista(a, 408, 1.2)) + rect(1402 + i * 36, 236, 24, 11, 5, 'url(#bn-pirinc)'))).join('');

// ---------- damalı mermer zemin: önce açık taş, üstünde yansıma, sonra koyu kareler ----------
const TABURE = (x, y, w) => line(`M${x - w * .6} ${y + 14}L${x - w * .82} 898M${x + w * .6} ${y + 14}L${x + w * .82} 898`, '#4d1c08', 14) + line(`M${x - w * .62} ${y + 14}L${x - w * .84} 898M${x + w * .58} ${y + 14}L${x + w * .8} 898`, '#a9521f', 4) + line(`M${x - w * .72} ${y + 90}H${x + w * .72}`, PIRINC, 8) + line(`M${x - w * .68} ${y + 88}H${x + w * .4}`, '#fff0b8', 2) + slab(x - w, y - 6, w * 2, 30, 14, KIR) + rect(x - w + 12, y - 2, w * 1.1, 6, 3, '#fff', 'opacity=".4"');
const PB = 53, py = [868, 777, 686], pir = [[2, 1186, 0], [10, 1292, 0], [7, 1398, 0], [13, 1239, 1], [4, 1345, 1]], PX = 1292, JX = 172, JY = 904;
const JUKE = at(JX, JY, path('M-92 0V-214Q-92 -318 0 -318Q92 -318 92 -214V0Z', 'url(#bn-ahsapH)') + path('M-92 0V-214Q-92 -318 0 -318L0 -310Q-84 -310 -84 -214V0Z', '#ffcf98', 'opacity=".3"') + path('M-54 0V-206Q-54 -280 0 -280Q54 -280 54 -206V0Z', '#2b0f04')
  + path('M-48 -122V-206Q-48 -272 0 -272Q48 -272 48 -206V-122Z', '#57143a') + slab(-52, -118, 104, 24, 5, '#f7e7bd') + line('M-46 -106H-8M-46 -101H-14M8 -106H46M8 -101H38', '#b08a4a', 2) + slab(-52, -88, 104, 72, 9, '#d98a1f') + rect(-46, -82, 92, 60, 6, '#ffcf6a') + many(8, i => rect(-44 + i * 12, -82, 5, 60, 2, '#7a3a0c')) + circ(0, -52, 17, 'url(#bn-pirinc)') + circ(0, -52, 12.5, MUR) + `<text class="bn-no" y="-45.500" font-size="19" style="fill:${FIL}">8</text>` + slab(-98, -14, 196, 16, 6, '#5a230c') + [-88, 78].map(x => rect(x, -210, 10, 10, 3, PIRINC)).join(''));
let zemin = rect(0, 840, 1600, 160, 0, 'url(#bn-zemin)') + line('M60 872q60 14 110 -4t120 12M520 900q80 -14 130 6t140 -4M980 878q70 16 120 -2t150 10M200 960q90 -18 160 2t170 -6M1180 962q90 12 150 -6t180 8', '#8a7548', 2, 'opacity=".3"');
zemin += yansima('bn', ['bn-esya'], 902, { a: .5, sonduren: '#dcc793' });
const YS = [840, 866, 902, 950, 1012]; let kd = ''; for (let j = 0; j < 4; j++) for (let i = -16; i < 16; i++) if ((i + j) & 1) { const f = (q, y) => 800 + q * (58 + (y - 840) * .52); kd += `M${n(f(i, YS[j]))} ${YS[j]}H${n(f(i + 1, YS[j]))}L${n(f(i + 1, YS[j + 1]))} ${YS[j + 1]}H${n(f(i, YS[j + 1]))}Z`; }
zemin += path(kd, 'url(#bn-kare)', 'opacity=".9"') + rect(0, 840, 1600, 46, 0, 'url(#bn-vdip)') + [[620, 300], [980, 300]].map(([x, w]) => ell(x, 964, w, 22, '#fff4cf', 'opacity=".12"')).join('');
body = g('<g id="bn-esya">' + TABURE(330, 742, 62) + JUKE + pir.slice(0, 3).map(([no, x]) => top(no, x, 851, PB)).join('') + '</g>', 'opacity="0"') + body + zemin + ell(JX, 930, 190, 44, 'url(#bn-tur)', 'opacity=".45"');
body += iz([[196, 262, 360, 268], [276, 342, 480, 388]], 846, 1000);

// ---------- loşluk, huzme, duvardaki ışık ----------
body += los() + huzme('bn', [[62, 190], [168, 128], [780, 1000], [300, 1000]], true) + lamba(800, 320, 560, 'bn-isik', 'opacity=".5"') + lamba(JX, 740, 260, 'bn-tur') + lamba(1306, 210, 210, 'bn-pembe');

// ---------- duvara asılı masa ----------
const mx = TX - 46, my = TY - 46, mw = TW + 92, mh = TH + 92;
const inci = (x, y) => `M${n(x)} ${y - 8}l6 8l-6 8l-6 -8Z`, kosebent = (x, y, sx, sy) => at(x, y, path('M-45 -14Q-45 -45 -14 -45H34Q41 -40 34 -33L8 -22Q-14 -14 -22 8L-33 34Q-40 41 -45 34Z', 'url(#bn-pirinc)') + line('M-39 30V-16Q-39 -39 -16 -39H28', '#fff6d0', 2.4, 'opacity=".8"') + circ(-31, 18, 3, '#7a4d10') + circ(18, -31, 3, '#7a4d10'), { s: [sx, sy] });
body += rect(mx + 14, my + 28, mw, mh, 40, '#2b1204', 'opacity=".45"') + rect(mx, my + 9, mw, mh, 40, '#38140a') + rect(mx, my, mw, mh, 40, 'url(#bn-ahsap)') + damar(mx + 50, my + 4, mw - 100, 30, '#4d1c08', { tohum: 3, adet: 4, a: .55 }) + damar(mx + 50, my + mh - 36, mw - 100, 28, '#2b0f04', { tohum: 8, adet: 4, a: .5 })
  + path(`M${mx + 40} ${my + 5}H${mx + mw - 40}L${mx + mw - 52} ${my + 15}H${mx + 52}Z`, 'url(#bn-cila)') + rect(mx + 8, my + 7, mw - 16, mh - 14, 34, 'none', 'stroke="#ffb878" stroke-width="2.4" opacity=".45"')
  + rect(TX - 20, TY - 20, TW + 40, TH + 40, 14, '#2b0f04') + rect(TX - 18, TY - 18, TW + 36, TH + 36, 12, '#0c7a43') + path(`M${TX - 18} ${TY - 18}H${TX + TW + 18}L${TX + TW} ${TY}H${TX}Z`, '#075a30') + path(`M${TX - 18} ${TY + TH + 18}H${TX + TW + 18}L${TX + TW} ${TY + TH}H${TX}Z`, '#1da662') + rect(TX, TY, TW, TH, 4, 'url(#bn-cuha)') + rect(TX, TY, TW, TH, 4, 'url(#bn-kece)')
  + [610, 800, 990].map(x => ell(x, 318, 200, 190, 'url(#bn-havuz)')).join('') + path(`M${TX} ${TY}H${TX + TW}V${TY + 14}H${TX + 14}V${TY + TH}H${TX}Z`, '#032615', 'opacity=".5"')
  + path([1, 2, 3, 5, 6, 7].flatMap(i => [my + 20, my + mh - 20].map(y => inci(TX + TW * i / 8, y))).join('') + [1, 2, 3].flatMap(i => [mx + 20, mx + mw - 20].map(x => inci(x, TY + TH * i / 4))).join(''), '#fffaf0', 'stroke="#c9b07a" stroke-width="1.2"')
  + line(`M${TX + TW / 4} ${TY + 14}V${TY + TH - 2}`, '#d5ffe4', 2.4, 'opacity=".4"') + g(circ(752, 336, 46, 'none', 'stroke="#d5ffe4" stroke-width="7"') + circ(862, 336, 46, 'none', 'stroke="#d5ffe4" stroke-width="7"') + line('M798 330q9 -9 18 0M706 326q-26 -20 -46 -4M908 326q26 -20 46 -4', '#d5ffe4', 7), 'opacity=".18"')
  + kosebent(TX, TY, 1, 1) + kosebent(TX + TW, TY, -1, 1) + kosebent(TX, TY + TH, 1, -1) + kosebent(TX + TW, TY + TH, -1, -1);
// üç lambanın konileri topların altında kalır, renkleri solmaz
body += [610, 800, 990].map(x => path(`M${x - 64} 92H${x + 64}L${x + 176} 640H${x - 176}Z`, 'url(#bn-koni)', `style="opacity:var(--oda-lamba,.9)"`)).join('') + cepler.map(([x, y]) => circ(x, y, 35, 'url(#bn-pirinc)') + circ(x, y, 27.5, '#3a2208') + circ(x, y + 1, 26, 'url(#bn-delik)') + line(`M${x - 22} ${y + 8}q22 14 44 0M${x - 18} ${y + 16}q18 10 36 0`, '#6b4a2a', 1.6, 'opacity=".7"')).join('');

// toplar: duruş açılış dizilişi; sonra benzetimin yolu
body += `<g class="bn-e" opacity="0" style="animation-name:bn-ucgen">${path(`M${950 - 46} ${TY + TH / 2}L${950 + 4 * 35.6 + 27} ${TY + TH / 2 - 118}V${TY + TH / 2 + 118}Z`, 'none', `stroke="#4d1c08" stroke-width="15" stroke-linejoin="round"`) + path(`M${950 - 46} ${TY + TH / 2}L${950 + 4 * 35.6 + 27} ${TY + TH / 2 - 118}V${TY + TH / 2 + 118}Z`, 'none', `stroke="#c46a30" stroke-width="8" stroke-linejoin="round"`)}</g>`;
const cizgi = (a, [dx, dy], u) => line(`M${n(a[0] + 32 * dx)} ${n(a[1] + 32 * dy)}l${n(u * dx)} ${n(u * dy)}`, '#fff', 4, 'stroke-dasharray="2 14"'), u8 = Math.hypot(CEP8[0] - S2.x, CEP8[1] - S2.y), d8 = [(CEP8[0] - S2.x) / u8, (CEP8[1] - S2.y) / u8], HAY = [S2.x - 2 * B * d8[0], S2.y - 2 * B * d8[1]];
body += g(cizgi(BEYAZ, y1, 290), `${an('n1')} opacity="0"`) + g(cizgi(W2, y2, Math.hypot(HAY[0] - W2[0], HAY[1] - W2[1]) - 62) + circ(...HAY, B - 1, 'none', 'stroke="#fff" stroke-width="3"') + line(`M${n(S2.x + 30 * d8[0])} ${n(S2.y + 30 * d8[1])}l${n((u8 - 78) * d8[0])} ${n((u8 - 78) * d8[1])}`, SARI, 4, 'stroke-dasharray="2 12"'), `${an('n2')} opacity="0"`);
const sirali = ILK.map((a, i) => [...a, i]).sort((a, b) => (a[0] === 0) - (b[0] === 0) || a[2] - b[2]);
body += sirali.map(([no, x, y, i]) => { const t = ell(x + 5, y + 10, B * 1.02, B * .9, '#01200f', 'opacity=".42"') + top(no, x, y, B, '', donen.includes(no) ? `class="bn-t" style="animation-name:bn-d${no}"` : ''), ic = no === 8 ? `<g ${an('sekizb')}>${t}</g>` : t; return yollar[i] ? `<g class="bn-t" style="animation-name:bn-b${no}">${ic}</g>` : ic; }).join('');
body += `<g ${an('pat')} opacity="0">${path(star(VUR[0] + 12, VUR[1], 52, .42, 9, 8), '#fff6cf') + path(star(VUR[0] + 12, VUR[1], 30, .5, 9, 28), SARI)}</g>`;
// 8 girince: cep parlar, halka açılır, pullar saçılır
body += `<g ${an('cep')} opacity="0">${glow(...CEP8, 104, 'bn-isik') + circ(...CEP8, 31, 'none', 'stroke="#fff6cf" stroke-width="6"') + piril(CEP8[0] - 44, CEP8[1] + 34, 20, '#fff6cf') + piril(CEP8[0] + 30, CEP8[1] - 34, 15, '#fff6cf')}</g><g ${an('halka')} opacity="0">${circ(...CEP8, 34, 'none', `stroke="${SARI}" stroke-width="6"`)}</g>`;
body += many(7, i => { const a = -3.3 + i * .48, u = 92 + (i % 3) * 34; return rect(CEP8[0] - 7, CEP8[1] - 7, 13, 13, i % 2 ? 7 : 3, [SARI, KIR, '#6fd3ff', FIL][i % 4], `class="bn-e" opacity="0" style="animation-name:bn-kon;--a:${n(Math.cos(a) * u)}px;--b:${n(Math.sin(a) * u * .8)}px"`); });
// ıstakalar: ilki açılışta, ikincisi 8'in arkasında
const ISTAK = (ad, a, aci, x2) => { const d = aci * 180 / Math.PI + 90, dx = Math.cos(aci), dy = Math.sin(aci); return `<g ${x2}>${at(a[0] - 30 * dx + 10, a[1] - 30 * dy + 20, rect(-7, 0, 14, 372, 6, '#01160b', 'opacity=".32"'), { r: d })}${at(a[0] - 30 * dx, a[1] - 30 * dy, ista(ad, 380, 1.35), { r: d })}</g>`; };
body += ISTAK('mercan', BEYAZ, A1, 'class="bn-t" style="animation-name:bn-i1"') + ISTAK('mercan', W2, A2, 'class="bn-t" opacity="0" style="animation-name:bn-i2"');
body += at(1046, 212, g(`<g stroke="${MUR}" stroke-width="20" stroke-linejoin="round" paint-order="stroke">${text(0, 20, 78, SARI, 'Tak!')}</g>`, `${an('tak')} opacity="0"`), { r: -8 });

// ---------- masanın üç lambası ----------
body += g(line('M640 20V44M960 20V44', '#3a2208', 7) + rect(520, 32, 560, 15, 7, 'url(#bn-pirinc)') + rect(528, 34, 544, 3, 1.5, '#fff6d0', 'opacity=".8"') + [610, 800, 990].map(x => circ(x, 40, 12, 'url(#bn-pirinc)') + path(`M${x - 80} 94Q${x - 68} 46 ${x - 18} 42H${x + 18}Q${x + 68} 46 ${x + 80} 94Q${x} 80 ${x - 80} 94Z`, 'url(#bn-abajur)') + path(`M${x + 18} 42Q${x + 68} 46 ${x + 80} 94Q${x + 62} 90 ${x + 44} 88Q${x + 42} 60 ${x + 18} 42Z`, '#042a1b', 'opacity=".4"') + line(`M${x - 60} 78Q${x - 48} 56 ${x - 24} 51`, '#b9ffd9', 5, 'opacity=".75"') + ell(x, 93, 70, 9, '#fff6cf') + ell(x, 93, 40, 6, '#fff') + path(`M${x - 80} 94Q${x} 80 ${x + 80} 94L${x + 78} 99Q${x} 86 ${x - 78} 99Z`, 'url(#bn-pirinc)')).join(''), 'class="bn-sal"') + [610, 800, 990].map(x => lamba(x, 96, 104, 'bn-vamp')).join('');

// ---------- neon 8 ----------
body += line('M1270 20L1278 148M1342 20L1334 148', '#3a2208', 3) + circ(1312, 220, 76, '#1c0a04', 'opacity=".4"') + circ(1306, 208, 76, '#0e0b14') + circ(1306, 208, 74, 'none', 'stroke="#3b3346" stroke-width="3"') + path('M1242 184Q1262 140 1306 138Q1274 152 1262 196Z', '#fff', 'opacity=".09"')
  + g(neon(halka(1306, 208, 60), '#ffb52e', 5) + neon(halka(1306, 187, 16) + halka(1306, 229, 22), '#ff3f72', 8), 'class="bn-titre"') + rect(1258, 300, 96, 36, 9, '#0e0b14') + line('M1274 282V300M1338 282V300', '#3a2208', 3) + text(1306, 326, 23, '#d5fbff', 'AÇIK', 'stroke="#2fd0ff" stroke-width="5" paint-order="stroke" letter-spacing="2"') + text(1306, 326, 23, '#f2feff', 'AÇIK', 'letter-spacing="2"');

// ---------- müzik kutusu ----------
body += shadow(JX, 906, 116, 13, .45) + JUKE + at(JX, JY, g(neon('M-80 -22V-212Q-80 -304 0 -304Q80 -304 80 -212V-22', '#ff7a2a', 9)) + g(neon('M-65 -22V-209Q-65 -290 0 -290Q65 -290 65 -209V-22', '#ffd23f', 7)) + g(line('M-80 -60V-212Q-80 -304 0 -304Q80 -304 80 -212V-60', '#ff3f72', 9), 'class="bn-vg"') + g(line('M-65 -60V-209Q-65 -290 0 -290Q65 -290 65 -209V-60', '#5affb0', 7), 'class="bn-vg2"')
  + g(at(0, -184, `<g class="bn-plak">${circ(0, 0, 44, '#15121a') + circ(0, 0, 36, 'none', 'stroke="#2f2a38" stroke-width="2"') + circ(0, 0, 28, 'none', 'stroke="#2f2a38" stroke-width="2"') + path('M0 0L-16 -41A44 44 0 0 1 14 -41.700ZM0 0L16 41A44 44 0 0 1 -14 41.700Z', '#fff', 'opacity=".2"') + circ(0, 0, 15, KIR) + path('M-15 0A15 15 0 0 1 15 0Z', SARI) + circ(0, 0, 3, '#15121a')}</g>`) + line('M40 -250Q42 -214 20 -200', '#e8edf5', 5) + rect(12, -206, 13, 10, 3, '#e8edf5') + path('M-48 -140L10 -272H34L-30 -122H-48Z', '#fff', 'opacity=".12"'), 'clip-path="url(#bn-plak)"'));
const nota = 'M0 0a8 6.500 -20 1 1 -5 -5V-31l21 -6v25a8 6.500 -20 1 1 -5 -5v-12l-11 3Z';
body += [[JX + 18, 584, SARI, 0], [JX + 60, 586, '#ff7aa2', 3]].map(([x, y, c, a]) => at(x, y, g(path(nota, c, 'stroke="#2b1204" stroke-width="1.5"'), `class="bn-nota" opacity="0" style="animation-delay:-${a}s"`))).join('');

// ---------- taburede beyaz top ----------
const glv = (x, y, a = 0) => g(ell(0, 0, 17, 14, '#fff', 'stroke="#d8c9a4" stroke-width="3"') + line('M-5 6v7M3 7v7', '#d8c9a4', 3), `transform="translate(${n(x)} ${n(y)}) rotate(${a})"`);
const cam = (x, y, R, s = 1) => circ(x, y, R, '#fff') + g(circ(x, y, R * .56, MUR) + circ(x - R * .18, y - R * .2, R * .18, '#fff'), `class="goz" data-r="${n(R * .24)}"`) + circ(x, y, R, 'none', `stroke="${MUR}" stroke-width="${5 * s}"`) + line(`M${n(x - R * .7)} ${n(y - R * .5)}a${R} ${R} 0 0 1 ${n(R * .7)} ${n(-R * .42)}`, '#fff', 1.8, 'opacity=".7"');
body += shadow(330, 902, 62, 11, .4) + TABURE(330, 742, 62) + `<g ${an('sevin', ';animation-delay:.12s;transform-origin:50% 100%')}><g class="bn-alk">${at(330, 674, circ(0, 0, 64, FIL) + '<use href="#bn-kure" transform="scale(.64)"/>' + cam(-22, -8, 20) + cam(25, -8, 20) + line('M-3 -11q4 -5 8 0', MUR, 5) + path('M-16 25Q1 38 19 25Q17 42 1 42Q-14 42 -16 25Z', '#7a1f35') + ell(1, 38, 9, 4, '#ff7d92') + circ(-40, 23, 9, '#ff7d92', 'opacity=".5"') + circ(43, 23, 9, '#ff7d92', 'opacity=".5"') + circ(18, -47, 5, KIR) + glv(70, 28, -30) + glv(-66, 34, 30))}</g></g>`;

// ---------- top piramidi, tepesinde gözlüklü 8 ----------
body += shadow(PX, 918, 188, 15, .5) + pir.map(([no, x, k]) => top(no, x, py[k], PB)).join('');
body += `<g ${an('sevin', ';transform-origin:50% 100%')}><g class="bn-alk">${top(0, PX, py[2], 0.1) + circ(PX, py[2], PB, '#1a1d28') + at(PX, py[2], '<use href="#bn-kure" transform="scale(.53)"/>') + cam(PX - 20, py[2] - 2, 19) + cam(PX + 20, py[2] - 2, 19) + [PX - 20, PX + 20].map(x => circ(x, py[2] - 2, 20.5, 'none', `stroke="${PIRINC}" stroke-width="5"`)).join('') + line(`M${PX - 14} ${py[2] + 28}q14 9 28 0`, FIL, 5) + bowT(PX, py[2] + 46)}</g></g>`;
function bowT(x, y) { return path(`M${x} ${y}l-20 -11v22ZM${x} ${y}l20 -11v22Z`, KIR) + circ(x, y, 6, dark(KIR, .25)); }
// sehpa: ince belli çay ve tebeşir
body += shadow(1516, 912, 74, 10, .4) + line('M1516 796V904', '#4d1c08', 16) + line('M1512 800V900', '#a9521f', 4) + ell(1516, 798, 82, 17, '#38140a') + ell(1516, 790, 82, 17, AHSAP) + ell(1516, 788, 70, 12, '#c46a30') + ell(1494, 786, 50, 5, '#fff', 'opacity=".2"') + ell(1488, 785, 30, 8, '#c9d8e6') + ell(1488, 783, 26, 6, '#fff') + path('M1469 730Q1475 750 1472 762Q1470 783 1488 784Q1506 783 1504 762Q1501 750 1507 730Z', '#b8330f') + path('M1471 742H1505Q1502 752 1504 762Q1506 783 1488 784Q1482 784 1478 781Q1492 768 1490 742Z', '#ff8a3a', 'opacity=".55"') + path('M1467 720H1509Q1507 738 1506 742H1470Z', '#fff', 'opacity=".4"') + line('M1475 726Q1480 750 1477 764', '#fff', 3.4, 'opacity=".9"') + line('M1480 712q-9 -13 0 -25t0 -22M1498 708q9 -13 0 -25t0 -18', '#fff', 6, 'opacity=".6" class="bn-buhar"') + slab(1532, 758, 34, 30, 5, TEB) + ell(1549, 760, 11, 4, '#1c4f8c');

// ---------- Nerdy, yuvarlak halının üstünde ----------
const NX = 760, NY = 900, NS = 2.42;
body += ell(NX, 936, 312, 42, '#3a0a0c', 'opacity=".5"') + ell(NX, 928, 304, 42, '#6d1018') + ell(NX, 922, 304, 42, 'url(#bn-hali)') + ell(NX, 922, 274, 35, 'none', `stroke="${SARI}" stroke-width="5"`) + ell(NX, 922, 258, 32, 'none', `stroke="${FIL}" stroke-width="2" opacity=".6" stroke-dasharray="10 9"`) + ell(NX, 920, 228, 26, '#8f161c') + lamba(NX, 916, 260, 'bn-isik', 'opacity=".5" transform="translate(0 788) scale(1 .14)"');
body += derin(4, glow(NX, 700, 320, 'bn-vhale', 'opacity=".4"') + at(NX, NY, `<g ${an('sevin', ';animation-delay:.05s;transform-origin:50% 100%')}>${g(KISI, `transform="scale(${NS}) translate(-80 -146)"`)}</g>`, { x2: 'class="kisi"' }));
body += many(22, () => circ(r() * 1200 + 200, 120 + r() * 620, 1.4 + r() * 2, '#fff3c4', `opacity="${n(.2 + r() * .4)}"`)) + rect(0, 0, 1600, 1000, 0, 'url(#bn-kenar)');

// ---------- en önde: odayı yansıtan koyu bir top ve ıstaka ucu ----------
const yay = (R, a, b) => { const q = t => [Math.cos(t * Math.PI / 180) * R, Math.sin(t * Math.PI / 180) * R].map(n).join(' '); return `M${q(a)}A${R} ${R} 0 0 1 ${q(b)}`; };
body += derin(5, at(1486, 1078, circ(0, 0, 184, 'url(#bn-onk)') + ell(-84, -112, 66, 34, 'url(#bn-parla)', 'transform="rotate(-36 -84 -112)"') + ell(-8, -72, 74, 60, '#cdbb96') + ell(-8, -72, 74, 60, 'url(#bn-kg)', 'opacity=".6"') + line(yay(158, -150, -98), '#2fc574', 9, 'opacity=".3"') + [-133, -121, -109].map(a => at(Math.cos(a * Math.PI / 180) * 161, Math.sin(a * Math.PI / 180) * 161, ell(0, 0, 10, 3.6, '#fff6cf'), { r: a + 90 })).join('') + line(yay(181, -168, -84), '#ffcf8a', 4, 'opacity=".7"'))
  + at(252, 900, path('M-12 0H12L44 420H-44Z', '#3a2415') + path('M-12 0H-3L-18 420H-44Z', '#e0a868', 'opacity=".6"') + path('M-22 118H22L24 140H-24Z', 'url(#bn-pirinc)') + rect(-13, 0, 26, 30, 3, '#d8cdb8') + rect(-13, 0, 8, 30, 3, '#fff', 'opacity=".8"') + path('M-13 2V-9Q0 -22 13 -9V2Z', '#1d5596') + path('M-13 2V-9Q-8 -16 -3 -17V2Z', '#7ab8f5', 'opacity=".7"'), { r: 63, s: 1.3 }) + [[1180, 640, 44, .4], [470, 700, 34, .45], [1420, 690, 30, .35]].map(([x, y, R, a]) => circ(x, y, R, 'url(#bn-vbok)', `opacity="${a}"`)).join(''));

// ---------- ışık kapanınca: ceplerde birileri yaşıyormuş ----------
let ortu = rect(0, 0, 1600, 1000, 0, '#070b1c', 'opacity=".88"') + g(SOKAK + rect(60, 112, 108, 350, 0, '#070b1c', 'opacity=".4"'), 'clip-path="url(#bn-cam)"') + line('M114 112V462M60 192H168M60 326H168', '#150f1c', 6) + rect(TX - 18, TY - 18, TW + 36, TH + 36, 14, '#071a33', 'opacity=".96"') + rect(TX - 18, TY - 18, TW + 36, TH + 36, 14, 'none', 'stroke="#6fe3ff" stroke-width="5"');
ortu += g(circ(752, 336, 46, 'none', 'stroke="#6fe3ff" stroke-width="7"') + circ(862, 336, 46, 'none', 'stroke="#6fe3ff" stroke-width="7"') + line('M798 330q9 -9 18 0M706 326q-26 -20 -46 -4M908 326q26 -20 46 -4', '#6fe3ff', 7), 'opacity=".9"') + glow(1020, 332, 150, 'bn-neon', 'opacity=".3"') + ILK.slice(1).map(([no, x, y]) => circ(x, y, B - 3, 'none', `stroke="${lite(RENK[no === 8 ? 1 : (no < 9 ? no : no - 8) - 1], .45)}" stroke-width="4.500"`) + `<text class="bn-no" x="${n(x)}" y="${n(y + 6)}" font-size="17" style="fill:#fff">${no}</text>`).join('');
ortu += cepler.map(([x, y], i) => glow(x, y, 74, 'bn-isik', 'opacity=".55"') + circ(x, y, 29, '#05060c') + g(circ(x - 10, y, 8.5, '#ffe58a') + circ(x + 10, y, 8.5, '#ffe58a') + circ(x - 10 + (i % 3 - 1) * -3, y + 1, 3.8, '#05060c') + circ(x + 10 + (i % 3 - 1) * -3, y + 1, 3.8, '#05060c'), `class="bn-goz" style="animation-delay:-${n(i * .73)}s"`)).join('');
ortu += at(950, 212, g(rect(-104, -30, 208, 58, 12, FIL) + path('M58 -28L176 -58L94 -26Z', FIL) + text(0, 10, 27, MUR, 'Top atmayın!')), { r: 3 });
ortu += glow(1306, 208, 190, 'bn-pembe', 'opacity=".7"') + neon(halka(1306, 208, 60), '#ffb52e', 5) + neon(halka(1306, 187, 16) + halka(1306, 229, 22), '#ff3f72', 8) + at(1522, 176, rect(-6, 0, 12, 404, 6, ISTAKA.neon.orta, 'opacity=".9"') + rect(-2.5, 6, 5, 394, 3, '#fff') + rect(-9, 250, 18, 14, 3, ISTAKA.neon.sus)) + glow(1522, 380, 170, 'bn-neon', 'opacity=".3"')
  + glow(JX, 740, 230, 'bn-tur', 'opacity=".8"') + at(JX, JY, neon('M-80 -22V-212Q-80 -304 0 -304Q80 -304 80 -212V-22', '#ff7a2a', 9) + neon('M-65 -22V-209Q-65 -290 0 -290Q65 -290 65 -209V-22', '#5affb0', 7));
const gz = x => at(NX + (x - 80) * NS, NY + (76 - 146) * NS, circ(0, 0, 38, '#0a1024') + `<circle r="40" fill="none" stroke="${SARI}" stroke-width="8"/>` + ell(0, 0, 23, 26, '#fff') + g(circ(0, 0, 13, '#0d1117'), 'class="goz" data-r="9"'));
ortu += gz(61) + gz(99) + [[308, 666], [355, 666], [PX - 20, py[2] - 2], [PX + 20, py[2] - 2]].map(([x, y]) => circ(x, y, 17, '#fff') + circ(x, y, 8, '#070b1c')).join('') + g(text(268, 226, 31, '#6fe3ff', 'Sıra sende') + line('M194 242q74 13 148 0', '#ff2fa0', 5), 'transform="rotate(-1.6 269 215)"');

save('ballnerd', { defs, css, body, ortu });
