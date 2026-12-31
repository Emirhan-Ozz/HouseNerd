// Rating hesabı: Glickman'ın makalesindeki örnek ve temel özellikler.   node test/glicko.mjs
import assert from 'node:assert/strict';
import { glicko2, isle, sapmaZamanla, YENI } from '../assets/js/glicko.js';
const yakin = (a, b, h) => assert.ok(Math.abs(a - b) <= h, `${a} ≠ ${b}`);
const y = glicko2({ puan: 1500, sapma: 200, oynaklik: .06 }, [[1400, 30, 1], [1550, 100, 0], [1700, 300, 0]]);
yakin(y.puan, 1464.06, .02); yakin(y.sapma, 151.52, .02); yakin(y.oynaklik, .05999, .00002);
const k = glicko2(YENI, [[1500, 350, 1]]), z = glicko2(YENI, [[1500, 350, 0]]);
yakin(k.puan + z.puan, 3000, 1e-6); yakin(k.puan, 1662.3, .2); // eşitler arasında kazanç ve kayıp aynı
yakin(glicko2(YENI, [[1500, 350, .5]]).puan, 1500, 1e-6);
yakin(sapmaZamanla(60, .06, 365.25 * 864e5), 110, .3); assert.equal(sapmaZamanla(349, .06, 1e13), 350);
// Bilinen gücü 1700 olan oyuncu 1000'den başlasa da oraya varır
let t = 7; const r = () => (t = (t * 16807) % 2147483647) / 2147483647, o = { puan: 1000, rd: 350, oyn: .06 };
for (let i = 0; i < 400; i++) { const rp = o.puan + (r() - .5) * 300; isle(o, rp, 50, r() < 1 / (1 + 10 ** ((rp - 1700) / 400)) ? 1 : 0, i); }
yakin(o.puan, 1700, 110); assert.ok(o.rd < 80);
console.log('glicko: tamam', Math.round(o.puan), Math.round(o.rd));
