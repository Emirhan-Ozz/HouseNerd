export const analizYolu = (fen, hamleler = [], yon = 'w') => 'analiz?' + new URLSearchParams({
  ...(fen ? { fen } : {}), ...(hamleler.length ? { h: hamleler.join('') } : {}), ...(yon === 'b' ? { yon } : {}),
});
