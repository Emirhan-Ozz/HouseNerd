// Dil: her metin kullanıldığı yerde iki dilde yazılır, T(türkçe, ingilizce) o anki dilin metnini verir.
export const dil = () => (document.documentElement.lang === 'en' ? 'en' : 'tr');
export const T = (tr, en) => (dil() === 'en' ? en : tr);
const TAS = { K: ['Şah', 'King'], Q: ['Vezir', 'Queen'], R: ['Kale', 'Rook'], B: ['Fil', 'Bishop'], N: ['At', 'Knight'], P: ['Piyon', 'Pawn'] };
export const tasAdi = t => T(...TAS[t]);
/** Ekranda Nf3 yerine ♞f3: taş harfi iki dilde de aynı anlaşılsın */
const SEKIL = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞' };
export const figur = san => san.replace(/[KQRBN]/g, c => `<span class="fg">${SEKIL[c]}</span>`);
/** Ekran okuyucu için: "At f3, şah" */
export const oku = san => (/^O-O-O/.test(san) ? T('Uzun rok', 'Castles queenside') : /^O-O/.test(san) ? T('Kısa rok', 'Castles kingside')
  : (/^[KQRBN]/.test(san) ? tasAdi(san[0]) + ' ' : '') + san.replace(/^[KQRBN]/, '').replace('x', T(' alır ', ' takes ')).replace(/=([QRBN])/, (_, t) => ' ' + tasAdi(t)).replace(/[+#]/, '')) + (san.endsWith('#') ? T(', mat', ', checkmate') : san.endsWith('+') ? T(', şah', ', check') : '');
