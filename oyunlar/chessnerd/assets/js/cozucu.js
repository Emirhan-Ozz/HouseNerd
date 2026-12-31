// Bir bulmacayı tahtada oynatan parça: rakibin hatasını gösterir, senin hamlelerini denetler, karşılığını oynar.
import { Konum, uci } from './satranc.js?v=35';
import { Tahta } from './tahta.js?v=35';
import { hamleSesi, cal, titre } from './ses.js?v=35';
import { bekle } from './parca.js?v=35';
import { T } from './dil.js?v=35';
export const KONU = { mat1: ['1 hamlede mat', 'Mate in 1'], mat2: ['2 hamlede mat', 'Mate in 2'], mat3: ['3 hamlede mat', 'Mate in 3'], mat4: ['4 hamlede mat', 'Mate in 4'], catal: ['Çatal', 'Fork'], feda: ['Feda', 'Sacrifice'], sessiz: ['Sessiz hamle', 'Quiet move'], terfi: ['Terfi', 'Promotion'], acarak: ['Açarak saldırı', 'Discovered attack'], asili: ['Boşta taş', 'Hanging piece'], bogma: ['Boğma mat', 'Smothered mate'], sonsira: ['Son sıra matı', 'Back rank mate'], acilis: ['Açılış', 'Opening'], ortaoyun: ['Oyun ortası', 'Middlegame'], oyunsonu: ['Oyun sonu', 'Endgame'] };
export const konuAdi = k => T(...(KONU[k] || [k, k]));

export class Cozucu {
  /** dogru(i), yanlis(uci), bitti() — hepsi sayfanın işi; yanlis "true" dönerse bulmaca kapanır, yeniden denenmez */
  constructor(yer, o) { this.o = o; this.tahta = new Tahta(yer, { onHamle: u => this.oyna(u), onsoz: false }); this.no = 0; }
  sil() { this.no++; this.tahta.sil(); }
  async yukle(b, { hizli = false } = {}) {
    const n = ++this.no; this.b = b; this.k = new Konum(b.fen); this.i = 0; this.bitik = false; this.yardimAdim = 0; this.ben = this.k.sira ? 'w' : 'b'; this.gecmis = [[b.fen, null]];
    const t = this.tahta; t.izin = null; t.onsoz = null; t.oklar([]); t.isaretle([]); t.cizimler = []; t.cevir(this.ben); t.kur(this.k, { animasyon: false });
    await bekle(hizli ? 220 : 650); if (n !== this.no || this.bitik) return; // süre bu arada bitmiş olabilir: tahta açılmasın
    this.yap(b.hamleler[0], true); t.izin = this.ben; t.sesli?.(this.ben === 'w' ? T('Beyaz oynar', 'White to move') : T('Siyah oynar', 'Black to move'));
  }
  yap(u, rakip = false) { const m = this.k.uciOku(u), san = this.k.san(m); this.k.yap(m); this.i++; this.gecmis.push([this.k.fen(), uci(m)]); hamleSesi(san, rakip); this.tahta.isaretle([]); this.tahta.oklar([]); this.tahta.kur(this.k, { son: uci(m), birak: !rakip && this.tahta.birakildi }); this.tahta.birakildi = false; return san; }
  async oyna(u) {
    if (this.bitik) return; const n = this.no, dogru = this.b.hamleler[this.i]; let olur = u === dogru;
    if (!olur) { const m = this.k.uciOku(u); this.k.yap(m); olur = this.k.sonuc()?.tur === 'mat'; this.k.geri(); } // başka bir mat da kabul
    if (!olur) { this.tahta.geriKoy(); this.tahta.isaretle([[u.slice(2, 4), 'yanlis']]); this.tahta.salla(); cal('yanlis'); titre(60); if (this.o.yanlis(u)) { globalThis.dispatchEvent?.(new Event('nerd:tur')); this.bitik = true; this.tahta.izin = null; } return; }
    this.yap(u); this.yardimAdim = 0; this.tahta.isaretle([[u.slice(2, 4), 'dogru']]); this.tahta.izin = null;
    if (this.i >= this.b.hamleler.length || u !== dogru) { this.bitik = true; this.tahta.patlat(u.slice(2, 4), ['#63c05f', '#ffcf3d', '#fff'], 16); cal('dogru'); globalThis.dispatchEvent?.(new Event('nerd:tur')); this.o.bitti(); return; }
    this.o.dogru?.(this.i);
    await bekle(this.o.hizli ? 170 : 480); if (n !== this.no || this.bitik) return;
    this.yap(this.b.hamleler[this.i], true); this.tahta.izin = this.ben;
  }
  /** İlk basışta taşı, ikincide hamleyi gösterir */
  ipucu() { if (this.bitik || !this.tahta.izin) return; const h = this.b.hamleler[this.i], a = h.slice(0, 2), b = h.slice(2, 4); this.yardimAdim++; this.tahta.isaretle(this.yardimAdim > 1 ? [[a, 'ipucu'], [b, 'ipucu']] : [[a, 'ipucu']]); if (this.yardimAdim > 1) this.tahta.oklar([{ a, b, renk: 'iyi' }]); }
  /** Çözümü baştan sona oynatır */
  async goster() { const n = ++this.no; this.bitik = true; this.tahta.izin = null; this.tahta.geriKoy(); while (this.i < this.b.hamleler.length) { await bekle(620); if (n !== this.no) return; this.yap(this.b.hamleler[this.i], this.i % 2 === 0); } }
  adim(i) { const g = this.gecmis[i]; if (g) this.tahta.kur(g[0], { son: g[1] }); }
}
