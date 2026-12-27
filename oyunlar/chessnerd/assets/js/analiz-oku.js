// PGN'deki yasal hamleleri ve varyant konumlarını sayfayı bekletmeden çıkar.
import { Konum, pgnOku } from './satranc.js?v=19';

self.onmessage = ({ data: m }) => {
  try {
    const fen = /^[pnbrqkPNBRQK1-8/]+\s+[wb]\b/.test(m);
    const g = fen ? { fen: new Konum(m).fen(), yol: [], etiket: {}, yorum: '' } : pgnOku(m);
    if (!fen && !g.yol.length && !g.etiket.FEN && !g.yorum) throw new Error('PGN');
    self.postMessage({ g });
  } catch (e) { self.postMessage({ hamle: e.hamle }); }
};
