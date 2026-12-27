// Sayfanın motorla konuştuğu yer. Puanlar burada hep beyaz açısındandır (artı: beyaz iyi). mat: kaç hamlede, işaretiyle.
import { BASLANGIC } from './satranc.js?v=26';
const surum = new URL(import.meta.url).search;
export class Beyin {
  constructor() { this.no = 0; this.is = null; this.w = null; }
  ac() {
    this.w = new Worker(new URL('./isci.js' + surum, import.meta.url), { type: 'module' });
    this.w.onmessage = ({ data }) => { const i = this.is; if (!i || data.no !== i.no) return; if (data.son) { this.is = null; i.bilgi?.(data); i.ok(data); } else i.bilgi?.(data); };
    this.w.onerror = e => { if (e.target !== this.w) return; this.w.terminate(); this.w = null; const i = this.is; this.is = null; i?.no_(e); };
  }
  dur() { if (!this.is) return; this.w.terminate(); this.w = null; this.is.ok(null); this.is = null; }
  /** null dönerse iş yarıda kesilmiştir */
  gonder(m, bilgi) { this.dur(); return new Promise((ok, no_) => { if (!this.w) this.ac(); this.is = { no: ++this.no, ok, no_, bilgi }; this.w.postMessage({ ...m, no: this.no }); }); }
  hamle(fen, gecmis, seviye, enCok = 3000) { return this.gonder({ is: 'rakip', fen: fen || BASLANGIC, gecmis, seviye, enCok }); }
  bak(fen, sec = { sure: 1000 }, bilgi = null) { return this.gonder({ is: 'bak', fen, sec, canli: !!bilgi }, bilgi); }
  sil() { this.dur(); this.w?.terminate(); this.w = null; }
}
/** Puan yazısı: +1.4, -0.3, #3 */
export const puanYaz = y => (y.mat !== null && y.mat !== undefined ? (y.mat < 0 ? '-#' : '#') + Math.abs(y.mat) : (y.puan > 0 ? '+' : '') + (y.puan / 100).toFixed(1));
/** Kazanma ihtimali, 0-100, beyaz için. Lichess'in yayımladığı formül */
export const kazanma = y => (y.mat ? (y.mat > 0 ? 100 : 0) : 50 + 50 * (2 / (1 + Math.exp(-.00368208 * Math.max(-1000, Math.min(1000, y.puan)))) - 1));
/** Tek hamlenin isabeti, 0-100: kazanma ihtimali ne kadar düştü (Lichess'in yayımladığı formül) */
export const isabet = (once, sonra) => (sonra >= once ? 100 : Math.max(0, Math.min(100, 103.1668 * Math.exp(-.04354 * (once - sonra)) - 3.1669)));
