import { BASLANGIC, Konum, uci, pgnBaslik, NAG } from './satranc.js?v=30';

// Bir düğümden geçmişe ve seçili dalın sonuna. İlk çocuk her zaman ana devamdır.
export function yol(d) {
  const l = [];
  for (let x = d; x; x = x.p) l.push(x);
  l.reverse();
  while (d.c.length) l.push(d = d.c[0]);
  return l;
}

export function anaYap(d) {
  for (; d.p; d = d.p) {
    const l = d.p.c, i = l.indexOf(d);
    if (i > 0) l.unshift(...l.splice(i, 1));
  }
}

export function tehditFen(k, sonuc = k.sonuc()) {
  if (k.sahta() || sonuc) return null;
  const f = k.fen().split(' ');
  f[1] = k.sira ? 'w' : 'b';
  f[3] = '-'; // Boş hamleden sonra geçerken alma hakkı kalmaz.
  if (k.sira) f[5] = String(k.tam + 1);
  return f.join(' ');
}

export class Agac {
  constructor(fen = BASLANGIC, hamleler = []) {
    this.dugumler = new Map();
    this.say = 0;
    this.kok = this.dugum(null, new Konum(fen).fen(), null, '');
    let d = this.kok;
    for (const u of hamleler) {
      const y = this.ekle(d, u);
      if (!y) break;
      d = y;
    }
  }

  dugum(p, fen, u, san) {
    const d = { id: ++this.say, p, fen, u, san, c: [], yorum: '', nag: 0, ev: null };
    this.dugumler.set(d.id, d);
    if (p) p.c.push(d);
    return d;
  }

  ekle(p, u) {
    const k = new Konum(p.fen), m = k.uciOku(u);
    if (!m) return null;
    const h = uci(m), eski = p.c.find(x => x.u === h);
    if (eski) return eski;
    const san = k.san(m);
    k.yap(m);
    return this.dugum(p, k.fen(), h, san);
  }

  sil(d) {
    if (!d.p) return;
    d.p.c.splice(d.p.c.indexOf(d), 1);
    const alt = [d];
    for (const x of alt) {
      this.dugumler.delete(x.id);
      alt.push(...x.c);
    }
  }

  static aktar(g) {
    const agac = new Agac(g.fen);
    agac.kok.yorum = g.yorum;
    function ekle(d, liste) {
      for (const h of liste) {
        const yeni = d.c.find(x => x.u === h.uci) || agac.dugum(d, h.fen, h.uci, h.san);
        yeni.yorum = h.yorum || yeni.yorum;
        yeni.nag = h.nag || yeni.nag;
        for (const v of h.varyant) ekle(d, v);
        d = yeni;
      }
    }
    ekle(agac.kok, g.yol);
    return agac;
  }

  pgn(etiket, sonuc = '*') {
    const yorum = d => d.yorum ? ' {' + d.yorum.replaceAll('}', ']') + '}' : '';
    function yaz(d, yan = false) {
      const satir = [];
      let noGerek = true;
      for (; d; d = d.c[0]) {
        const [, renk, , , , no] = d.p.fen.split(' ');
        const on = renk === 'w' ? no + '. ' : noGerek ? no + '... ' : '';
        satir.push(on + d.san + (NAG[d.nag] ? ' $' + d.nag : '') + yorum(d));
        noGerek = !!d.yorum;
        if (!yan) for (const v of d.p.c.slice(1)) {
          satir.push('(' + yaz(v, true) + ')');
          noGerek = true;
        }
        yan = false;
      }
      return satir.join(' ');
    }
    const govde = [yorum(this.kok).trim(), yaz(this.kok.c[0]), sonuc].filter(Boolean).join(' ');
    return pgnBaslik(etiket, this.kok.fen, sonuc) + govde + '\n';
  }
}
