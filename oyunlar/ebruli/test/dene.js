// Tarayıcı konsolunda dokunmatik oyunu dener: günün bulmacasını üreticinin çözümüyle oynar.
// await import('/oyunlar/ebruli/test/dene.js').then(m => m.oyna(1))
import { uret, gunNo } from '../assets/js/bulmaca.js';
export const w = ms => new Promise(r => setTimeout(r, ms));
export async function dok(x, y, { birak = true, tur = 'touch' } = {}) {
  const su = document.querySelector('#su'), r = su.getBoundingClientRect(), k = r.width / 720; su.setPointerCapture = () => { };
  const o = (t, a, b) => su.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, pointerType: tur, button: 0, clientX: r.left + a * k + (tur === 'touch' ? 26 : 0), clientY: r.top + b * k + (tur === 'touch' ? 46 : 0) }));
  o('pointerdown', x - 60, y - 40); await w(120); o('pointermove', x - 20, y); await w(120); o('pointermove', x, y); if (birak) { o('pointerup', x, y); await w(1700); }
}
/** hata: her damlaya eklenecek kayma, son: son damlayı bırakma */
export async function oyna(k, { hata = 0, son = true, tur = 'touch' } = {}) { const b = uret(gunNo(), k); for (const [i, d] of b.entries()) if (son || i < b.length - 1) await dok(d.cozum[0] + hata, d.cozum[1], { tur }); await w(b.length * 330 + 900); }
