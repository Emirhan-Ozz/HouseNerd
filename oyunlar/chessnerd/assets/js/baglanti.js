// Bir oyunun ya da konumun başka yere taşınması: bağlantı ve PGN.
import { pgnYaz, Konum } from './satranc.js?v=13';
import { T } from './dil.js?v=13';
import { D } from './kayit.js?v=13';
import { adresi, kopyala } from './parca.js?v=13';
import { rakipAdi } from './rakipler.js?v=13';
export const analizYolu = (fen, hamleler = [], yon = 'w') => 'analiz?' + new URLSearchParams({ ...(fen ? { fen } : {}), ...(hamleler.length ? { h: hamleler.join('') } : {}), ...(yon === 'b' ? { yon } : {}) });
export const analizBag = (...a) => adresi(analizYolu(...a));
/** "e2e4e7e8q" gibi bitişik yazılmış hamleler */
export const hamleAyir = h => (h || '').match(/[a-h][1-8][a-h][1-8][nbrq]?(?![1-8])/g) || [];
export function oyunPgn(o) {
  const k = new Konum(o.bas), s = o.hamleler.map(u => { const m = k.uciOku(u), y = k.san(m); k.yap(m); return y; }), ben = D.ad || T('Oyuncu', 'Player'), rakip = o.tur === 'bot' ? rakipAdi(o.seviye) : o.ad || T('Oyuncu 2', 'Player 2'), t = new Date(o.zaman);
  const [w, b] = o.ben === 'b' ? [rakip, ben] : [ben, rakip], r = !o.sonuc ? '*' : o.sonuc.kazanan === null ? '1/2-1/2' : o.sonuc.kazanan === 0 ? '1-0' : '0-1';
  const tc = o.sure ? o.sure.split('+').map(Number) : null;
  return pgnYaz({ Event: 'ChessNerd', Site: location.origin === 'null' ? '?' : location.host, Date: `${t.getFullYear()}.${String(t.getMonth() + 1).padStart(2, '0')}.${String(t.getDate()).padStart(2, '0')}`, Round: '-', White: w, Black: b, TimeControl: tc ? `${tc[0] * 60}${tc[1] ? '+' + tc[1] : ''}` : '-' }, s, o.bas, r);
}
export const pgnKopyala = o => kopyala(oyunPgn(o), T('PGN kopyalandı', 'PGN copied'));
export const konumKur = fen => 'kur?' + new URLSearchParams({ fen });
