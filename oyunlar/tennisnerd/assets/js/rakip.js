// Rakip aklı: insanla aynı düğmelere basar (nereye, ne zaman, ne kadar güçlü). Kolay rakip geç görür, zamanı kaçırır, hep ortaya vurur.
import { SAHA, kis, kar, rast, gauss, dusus, icerde } from './fizik.js?v=16'; import { gy } from './motor.js?v=16';
/** z: ustalık 0..1. huy: { saldir, file, aci, kisa, lob, kes } 0..1 */
export class Beyin {
  constructor(m, i, { z = .5, huy = {}, tohum = 7 } = {}) { this.m = m; this.i = i; this.z = z; this.huy = { saldir: .5, file: .2, aci: .5, kisa: .1, lob: .1, kes: .25, ...huy }; this.r = rast(tohum * 31 + i); this.sonN = -1; this.k = null; m.beyin[i] = this; m.o[i].oto = true; }
  dusun() {
    const m = this.m, i = this.i, o = m.o[i], r = this.r, z = this.z; if (m.faz === 'servis' && m.servisci === i) { this.sv ??= m.t + .5 + r() * .7; if (m.t >= this.sv) { this.sv = null; this.svE = gauss(r) * kar(.075, .018, z); m.vur(i, {}); } return; }
    if (m.faz === 'atis' && m.servisci === i) { if (!o.niyet && m.fazT >= m.atT + this.svE - m.K.ts * .55) m.vur(i, this.servis()); return; } if (m.faz !== 'ralli') { this.sonN = -1; return; }
    if (m.sonV === i) return; if (this.sonN !== m.vurusN) { this.sonN = m.vurusN; this.k = null; const b = m.top, hiz = Math.hypot(b.vx, b.vz); o.bek = m.t + kar(.46, .15, z) * (m.oyun === 'masa' ? .5 : 1) * (hiz > 28 ? 1.15 : 1); this.birak = this.disariMi(); this.e = gauss(r) * kar(.165, .034, Math.pow(z, .8)) * (1 + Math.max(0, m.vurusN - 4) * .035); }
    if (this.birak || !o.plan || o.niyet) { if (this.birak) o.bek = m.t + .1; return; } const ts = m.K.ts; if (m.t < o.plan.t - ts + this.e) return; const d = Math.hypot(o.plan.sx - o.x, o.plan.sz - o.z); m.vur(i, this.sec(d));
  }
  /** Top dışarı gidiyorsa bırakır; usta daha ince farkları görür */
  disariMi() { const m = this.m, S = m.S, d = dusus(m.top, S, m.Z), i = this.i; if (!d || d.ag || m.vurusN === 1 && m.oyun === 'masa') return false; const pay = kar(S.W * .4, S.W * .03, this.z), x = Math.abs(d.x), zz = d.z * gy(i); if (icerde(S, i, d.x, d.z, m.vurusN === 1 ? m.kutu : 0)) return false; return x > S.W + pay || zz > S.L + pay * 1.4 || (m.vurusN === 1 && (Math.abs(d.z) > S.servis + pay || d.x * m.kutu < -pay)); }
  servis() { const m = this.m, z = this.z, r = this.r, h = this.huy, tn = m.oyun === 'tenis', iki = m.iki; if (tn) { const q = m.kutu, x = r() < h.aci ? (r() < .5 ? .12 : .92) : .5 + gauss(r) * .12; return { tur: iki ? 'lob' : r() < h.kes ? 'kes' : 'ust', hx: q * kis(x + gauss(r) * .06, .06, .95), hz: kar(.35, .85, r() * .4 + z * .5), guc: iki ? .4 : kis(kar(.25, .95, z) * (.7 + .5 * h.saldir) + gauss(r) * .08, .1, 1) }; } const t = r(); return { tur: t < h.kes ? 'kes' : t < h.kes + .25 * z ? 'lob' : t < h.kes + .25 * z + .1 ? 'kisa' : 'ust', hx: kis((r() * 2 - 1) * kar(.35, .95, z), -1, 1), hz: r(), guc: kis(z * .8 + r() * .2, 0, 1), yan: (r() * 2 - 1) * z }; }
  sec(uzak) {
    const m = this.m, i = this.i, o = m.o[i], k = m.o[1 - i], z = this.z, r = this.r, h = this.huy, tn = m.oyun === 'tenis', S = m.S, b = m.top, kz = Math.abs(k.z), W = S.W, zorda = uzak > (tn ? 1 : .35), yuksek = b.y > (tn ? 1.75 : .4), g = gy(i), hg = Math.hypot(b.vx, b.vz) || 1, gu = (b.wx * b.vz - b.wz * b.vx) / hg / S.ust; o.file = false;
    // açık köşe: rakibin uzağı
    const acik = k.x > .1 * W ? -1 : k.x < -.1 * W ? 1 : r() < .5 ? -1 : 1; let hx = r() < kar(.2, .9, z) * (.5 + .6 * h.aci) ? acik * kar(.45, .93, z * (.5 + .5 * h.aci)) * (.85 + r() * .15) : gauss(r) * .3, hz = kis(kar(.35, .92, z) + gauss(r) * .12, 0, 1), guc = kis(kar(.12, .8, z) * (.55 + .7 * h.saldir) + gauss(r) * .1, 0, 1), tur = 'ust', yan = 0;
    if (zorda) { guc *= .5; hx *= .5; if (r() < .4 + h.lob * .5) tur = r() < h.lob + .15 ? 'lob' : 'kes'; } else if (yuksek) { guc = kis(.55 + z * .5, 0, 1); hz = .75; } else if (tn && kz < 6.5 && r() < .25 + h.lob * z) tur = 'lob'; else if (tn && kz > S.L + 1.6 && r() < h.kisa * z * 1.2) { tur = 'kisa'; } else if (!tn && gu < -.2) { tur = r() < h.saldir * z ? 'ust' : 'kes'; if (tur === 'ust') guc = Math.max(guc, .5 + z * .4); } else if (r() < h.kes * .7) tur = 'kes'; else if (!tn && r() < h.kisa * .5) tur = 'kisa';
    if (o.cos >= 1 && !zorda && z > .3) { tur = 'ust'; guc = 1; } if (tn && !zorda && (Math.abs(o.z) < 7.5 || r() < h.file * .45) && tur !== 'kisa') o.file = true; if (!tn) yan = (r() * 2 - 1) * z * .7; return { tur, hx: kis(hx, -1, 1), hz, guc, yan };
  }
}
