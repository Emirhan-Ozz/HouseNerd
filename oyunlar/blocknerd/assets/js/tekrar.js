import { Oyun, GUC, N } from './motor.js?v=22';
import { BOLUMLER } from './bolumler.js?v=22';

export const SURUM = 1, HAMLE_SINIRI = 2048;
export const tohumMu = n => Number.isInteger(n) && n >= 0 && n <= 0xffffffff;
export const sonsuzOyun = tohum => new Oyun({ tohum, guc: { cekic: 1, dondur: 1, yenile: 1 } });

// Her 20 çizgide bir güç. Görsel ve ses rastgeleliği oyun dizisini etkilemez.
export function cizgiOdulu(g) {
  const od = Math.floor(g.cizgi / 20);
  if (od <= (g.ist.od || 0) || g.bitti) return null;
  g.ist.od = od;
  const guc = GUC[Math.floor(g.r() * GUC.length)];
  g.guc[guc]++;
  return guc;
}

export function hamleKaydi(o) {
  switch (o.tur) {
    case 'koy': return ['koy', o.i, o.x, o.y, o.no];
    case 'cekic': return ['cekic', o.j];
    case 'dondur': return ['dondur', o.i];
    case 'yenile': return ['yenile'];
    case 'devam': return ['devam'];
    default: return null;
  }
}

const aralik = (v, n) => Number.isInteger(v) && v >= 0 && v < n;

function uygula(g, h, bolumde = false) {
  if (!Array.isArray(h)) return null;
  const [ad, a, x, y, parca] = h;
  switch (ad) {
    case 'koy': return h.length === 5 && aralik(a, 3) && aralik(x, N) && aralik(y, N)
      && g.tepsi[a] && g.tepsi[a].no === parca ? g.oyna(a, x, y) : null;
    case 'cekic': return h.length === 2 && aralik(a, N * N) ? g.cekic(a) : null;
    case 'dondur': return h.length === 2 && aralik(a, 3) ? g.dondur(a) : null;
    case 'yenile': return h.length === 1 ? g.yenile() : null;
    case 'pes':
      if (h.length !== 1 || g.bitti || !g.sikisti()) return null;
      g.bitti = 'sikisti';
      return { tur: ad };
    // Bölümde hamle ya da bomba yüzünden kaybedilen oyun da bir kez sürdürülebilir.
    case 'devam': return h.length === 1 && (bolumde ? g.bitti && g.bitti !== 'kazandi' : g.bitti === 'sikisti') && !g.devam && g.hamle > 2
      ? g.devamEt() : null;
    default: return null;
  }
}

export function yenidenOyna(tohum, hamleler, sonZaman = Infinity) {
  if (!tohumMu(tohum) || !Array.isArray(hamleler) || hamleler.length > HAMLE_SINIRI) return null;
  const g = sonsuzOyun(tohum);
  for (const h of hamleler) {
    if (performance.now() >= sonZaman || !uygula(g, h)) return null;
    cizgiOdulu(g);
  }
  return performance.now() < sonZaman ? g : null;
}

/* ---------- bölümler ---------- */
export const GUC_SINIRI = 200;
export const yildiz = (b, hamle) => hamle <= b.y[0] ? 3 : hamle <= b.y[1] ? 2 : 1;
/** Oyuna girerken eldeki güçler, kayda geçecek biçimde */
export const gucKaydi = g => GUC.map(k => Math.min(GUC_SINIRI, g.guc[k] | 0));

/** Bir bölümün hamle kaydını oynatır; yalnızca kazanılan oyun döner. kullanilan: harcanan güç sayısı. */
export function bolumOyna(no, tohum, guc, hamleler, sonZaman = Infinity) {
  if (!Number.isInteger(no) || no < 1 || no > BOLUMLER.length || !tohumMu(tohum) || !Array.isArray(hamleler) || hamleler.length > HAMLE_SINIRI
    || !Array.isArray(guc) || guc.length !== GUC.length || !guc.every(n => aralik(n, GUC_SINIRI + 1))) return null;
  const b = BOLUMLER[no - 1], g = new Oyun({ tohum, mod: 'bolum', b, guc: Object.fromEntries(GUC.map((k, i) => [k, guc[i]])) });
  for (const h of hamleler) if (performance.now() >= sonZaman || !uygula(g, h, true)) return null;
  if (g.bitti !== 'kazandi' || performance.now() >= sonZaman) return null;
  return { g, yildiz: yildiz(b, g.hamle), kullanilan: g.ist.guc };
}
