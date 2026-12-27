// Atış Okulu'nda bir atışın hedefi ve tutup tutmadığı. Hem sayfa hem üretici kullanır.
import { uzak } from './fizik.js?v=14';
/** h: { sok: [no], cep: id, ilk: no, bant: beyazın değmeden önce bant sayısı, topBant: topun bant sayısı, bolge: [x, y, r], degme: [no], carp: [no] } → null ya da olmayan şartın adı */
export function eksik(h, ol, l) {
  const cep = ol.filter(e => e.t === 'cep'), i = ol.findIndex(e => e.t === 'top' && (!e.a || !e.b)), ilk = i < 0 ? null : ol[i].a || ol[i].b, var2 = n => cep.some(e => e.a === n); if (i < 0) return 'bos';
  if (h.degme?.some(n => ol.some(e => e.t === 'top' && (e.a === n || e.b === n)))) return 'degme'; if (h.ilk && ilk !== h.ilk) return 'ilk'; if (h.bant && ol.slice(0, i).filter(e => e.t === 'bant' && !e.a).length < h.bant) return 'bant';
  if (h.sok && !h.sok.every(var2)) return 'sok'; if (h.cep !== undefined && cep.find(e => e.a === h.sok[0]).c !== h.cep) return 'cep'; if (h.topBant) { const k = ol.findIndex(e => e.t === 'cep' && e.a === h.sok[0]); if (ol.slice(0, k).filter(e => e.t === 'bant' && e.a === h.sok[0]).length < h.topBant) return 'topBant'; }
  if (h.carp && !h.carp.every(n => ol.some(e => e.t === 'top' && (!e.a && e.b === n || !e.b && e.a === n)))) return 'carp'; const b = l.find(t => !t.no); if (var2(0)) return 'beyaz'; if (h.bolge && uzak(b.x, b.y, h.bolge[0], h.bolge[1]) > h.bolge[2]) return 'bolge'; return null;
}
