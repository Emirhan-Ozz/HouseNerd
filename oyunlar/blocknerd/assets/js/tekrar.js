import { Oyun, GUC, N } from './motor.js?v=10';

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

function uygula(g, h) {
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
    case 'devam': return h.length === 1 && g.bitti === 'sikisti' && !g.devam && g.hamle > 2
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
