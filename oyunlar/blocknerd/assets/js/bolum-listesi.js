// Profildeki 100 bölüm: her birinde yıldız ve en az hamle. Bölüme dokununca o bölümün sıralaması açılır.
import { T } from './dil.js?v=23';
import { BOLUMLER } from './bolumler.js?v=23';

/** bolum: { 12: { y, h } }. Eski kayıtlarda h olmayabilir. */
export function bolumListesi(bolum) {
  const l = BOLUMLER.map((b, i) => {
    const q = bolum[i + 1], y = Math.max(0, Math.min(3, q?.y | 0)), h = q && Number.isFinite(q.h) ? q.h : null;
    const hamle = h === null ? '–' : `${h} ${T('hamle', h === 1 ? 'move' : 'moves')}`;
    const anlat = `${T(`${i + 1}. bölüm`, `Level ${i + 1}`)}: ${q ? `${y} ${T('yıldız', y === 1 ? 'star' : 'stars')}, ${hamle}` : T('geçilmedi', 'not cleared')}`;
    return `<li${q ? '' : ' class="bos"'}><a href="#/siralama?bolum=${i + 1}" title="${anlat}" aria-label="${anlat}"><b>${i + 1}</b><i>${'★'.repeat(y)}${'☆'.repeat(3 - y)}</i><small>${hamle}</small></a></li>`;
  });
  const biten = BOLUMLER.filter((_, i) => bolum[i + 1]).length, top = BOLUMLER.reduce((a, _, i) => a + (bolum[i + 1]?.y | 0), 0);
  return `<p>${T(`${biten} / ${BOLUMLER.length} bölüm · ${top} yıldız`, `${biten} / ${BOLUMLER.length} levels · ${top} ${top === 1 ? 'star' : 'stars'}`)}</p><ol class="bolum-l">${l.join('')}</ol>`;
}
