// Tarayıcı konsolunda: const t = await import('/oyunlar/tikirti/test/dene.js'); await t.oyna()
// Oyunu gerçek düğmelere basarak oynar: Müzeyyen gibi en çok şey öğreten daireyi dinler, yeri belli olanın kapısını çalar.
import { uret, gunNo, dinle } from '../assets/js/bulmaca.js';
const bekle = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s);
export const basOda = r => $(`[data-oda="${r}"]`).click(), basKomsu = k => $(`.komsu[data-k="${k}"]`).click();
export async function oyna({ no = gunNo(), b = 2, hamle = 99, yanlis = 0 } = {}) {
  const p = uret(no, b), c = p.cozucu; let ids = c.hepsi; const bul = new Set(), bak = new Set(), kayit = [];
  for (let n = 0; n < hamle && bul.size < p.odalar.length; n++) {
    const j = p.odalar.findIndex((r, j) => !bul.has(r) && ids.every(i => c.l[i][j] === c.l[ids[0]][j]));
    if (j >= 0) { basOda(p.odalar[j]); await bekle(60); basKomsu(c.l[ids[0]][j]); bul.add(p.odalar[j]); kayit.push('k' + p.odalar[j]); await bekle(1100); continue; }
    const r = [...Array(p.dolu.length).keys()].filter(r => !bak.has(r)).sort((x, y) => c.bilgi(ids, y) - c.bilgi(ids, x))[0];
    basOda(r); await bekle(60); basOda(r); bak.add(r); ids = c.ele(ids, r, dinle(p.ev, p.dolu, r)); kayit.push('d' + r); await bekle(1700);
  }
  return { kayit: kayit.join(' '), derece: p.derece, laf: $('#laf').textContent, saat: $('#vakit').innerText };
}
